-- Tách "nhận hồi âm" (accepting) khỏi "công khai thiệp" (published); chủ thiệp xoá được thiệp và lời chúc.
-- Quyền như các migration trước: chỉ service_role gọi được hàm; máy chủ ứng dụng tự xác thực phiên rồi truyền owner_id.
-- Áp được trước khi đưa mã mới lên: mã cũ gọi create/update_invitation không có p_accepting vẫn chạy.

-- Trước đây accepting của thiệp cặp đôi chỉ chép theo published, chưa ai tự khoá: mở lại cho thiệp chưa công khai.
-- Thiệp chưa công khai vẫn không nhận hồi âm nhờ điều kiện mới trong submit_wish và submit_rsvp.
update public.invitations set accepting = true where theme is not null and not published;

create or replace function public.submit_wish(p_slug text, p_name text, p_message text)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint;
  v_accepting boolean;
begin
  -- thiệp cũ không có mẫu (theme null) chỉ xét accepting
  select i.id, i.accepting and (i.theme is null or i.published) into v_id, v_accepting
    from public.invitations i where i.slug = p_slug for no key update;
  if v_id is null then return 'not_found'; end if;
  if not v_accepting then return 'closed'; end if;
  return public.add_wish(v_id, p_name, p_message);
end;
$$;

create or replace function public.submit_rsvp(
  p_slug text, p_guest_key text, p_name text, p_attending boolean, p_guests integer,
  p_side text default '', p_events text default '', p_note text default '', p_wish text default ''
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint;
  v_accepting boolean;
begin
  select i.id, i.accepting and (i.theme is null or i.published) into v_id, v_accepting
    from public.invitations i where i.slug = p_slug for no key update;
  if v_id is null then return 'not_found'; end if;
  if not v_accepting then return 'closed'; end if;

  -- hạn mức chỉ tính khách mới; khách cũ sửa hồi âm luôn được nhận
  if not exists (select 1 from public.rsvps r where r.invitation_id = v_id and r.guest_key = p_guest_key)
     and ((select count(*) from public.rsvps r where r.invitation_id = v_id and r.created_at > now() - interval '1 minute') >= 60
          or (select count(*) from public.rsvps r where r.invitation_id = v_id) >= 3000) then
    return 'rate_limited';
  end if;

  insert into public.rsvps as r (invitation_id, guest_key, name, attending, guests, side, events, note)
  values (v_id, p_guest_key, p_name, p_attending, p_guests, p_side, p_events, p_note)
  on conflict (invitation_id, guest_key) do update
    set name = excluded.name, attending = excluded.attending, guests = excluded.guests,
        side = excluded.side, events = excluded.events, note = excluded.note, updated_at = now();

  -- hồi âm đã lưu thì vẫn báo thành công, kể cả khi lời chúc kèm theo bị hạn mức chặn
  if p_wish <> '' then perform public.add_wish(v_id, p_name, p_wish); end if;
  return 'ok';
end;
$$;

-- Thêm tham số thì phải bỏ hàm cũ, nếu không sẽ có hai hàm trùng tên và lời gọi thiếu p_accepting bị mơ hồ.
drop function public.create_invitation(uuid, text, text, text, jsonb, boolean);
drop function public.update_invitation(uuid, text, text, text, jsonb, boolean);

-- p_accepting bỏ trống: thiệp mới thì nhận hồi âm, thiệp đang sửa thì giữ nguyên lựa chọn đã lưu
create function public.create_invitation(
  p_owner uuid, p_slug text, p_theme text, p_palette text, p_content jsonb, p_published boolean,
  p_accepting boolean default null
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_inserted int;
begin
  if p_owner is null then return 'invalid'; end if;
  -- slug do người dùng nhập: kiểm lại ở đây, đồng thời hạn tối thiểu 3 ký tự
  if p_slug is null or char_length(p_slug) < 3 or p_slug !~ '^[a-z0-9]([a-z0-9-]{0,62}[a-z0-9])?$' then
    return 'invalid_slug';
  end if;
  -- hai lượt tạo cùng lúc của một người không được vượt hạn mức
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text, 0));
  if (select count(*) from public.invitations i where i.owner_id = p_owner) >= 5 then
    return 'limit_reached';
  end if;
  insert into public.invitations (slug, owner_id, theme, palette, content, published, accepting)
  values (p_slug, p_owner, p_theme, coalesce(p_palette, ''), p_content, p_published, coalesce(p_accepting, true))
  on conflict (slug) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then return 'slug_taken'; end if;
  return 'ok';
end;
$$;

create function public.update_invitation(
  p_owner uuid, p_slug text, p_theme text, p_palette text, p_content jsonb, p_published boolean,
  p_accepting boolean default null
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_updated int;
begin
  update public.invitations i
     set theme = p_theme, palette = coalesce(p_palette, ''), content = p_content,
         published = p_published, accepting = coalesce(p_accepting, i.accepting), updated_at = now()
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
  get diagnostics v_updated = row_count;
  return case when v_updated = 1 then 'ok' else 'not_found' end;
end;
$$;

-- Ba hàm đọc trả thêm accepting (create or replace giữ nguyên quyền đã cấp)
create or replace function public.list_my_invitations(p_owner uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(s.item order by s.created desc), '[]'::jsonb)
    from (
      select i.created_at as created,
             jsonb_build_object(
               'slug', i.slug, 'theme', i.theme, 'palette', i.palette, 'content', i.content,
               'published', i.published, 'accepting', i.accepting, 'updated_at', i.updated_at,
               'rsvp_count', (select count(*) from public.rsvps r where r.invitation_id = i.id),
               'wish_count', (select count(*) from public.wishes w where w.invitation_id = i.id)
             ) as item
        from public.invitations i
       where i.owner_id = p_owner and p_owner is not null and i.theme is not null
    ) s;
$$;

create or replace function public.get_my_invitation(p_owner uuid, p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object('slug', i.slug, 'theme', i.theme, 'palette', i.palette, 'content', i.content, 'published', i.published, 'accepting', i.accepting)
    from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null and i.theme is not null;
$$;

create or replace function public.get_public_invitation(p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object('slug', i.slug, 'theme', i.theme, 'palette', i.palette, 'content', i.content, 'accepting', i.accepting)
    from public.invitations i
   where i.slug = p_slug and i.published and i.theme is not null;
$$;

-- Xoá thiệp của chính chủ; hồi âm và lời chúc đi theo nhờ on delete cascade
create function public.delete_invitation(p_owner uuid, p_slug text)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_deleted int;
begin
  delete from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
  get diagnostics v_deleted = row_count;
  return case when v_deleted = 1 then 'ok' else 'not_found' end;
end;
$$;

-- Xoá vĩnh viễn một lời chúc trên thiệp của chính chủ
create function public.delete_wish(p_owner uuid, p_slug text, p_wish_id bigint)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_deleted int;
begin
  delete from public.wishes w
   using public.invitations i
   where w.id = p_wish_id and w.invitation_id = i.id and i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
  get diagnostics v_deleted = row_count;
  return case when v_deleted = 1 then 'ok' else 'not_found' end;
end;
$$;

revoke execute on function
  public.create_invitation(uuid, text, text, text, jsonb, boolean, boolean),
  public.update_invitation(uuid, text, text, text, jsonb, boolean, boolean),
  public.delete_invitation(uuid, text),
  public.delete_wish(uuid, text, bigint)
from public, anon, authenticated;

grant execute on function
  public.create_invitation(uuid, text, text, text, jsonb, boolean, boolean),
  public.update_invitation(uuid, text, text, text, jsonb, boolean, boolean),
  public.delete_invitation(uuid, text),
  public.delete_wish(uuid, text, bigint)
to service_role;

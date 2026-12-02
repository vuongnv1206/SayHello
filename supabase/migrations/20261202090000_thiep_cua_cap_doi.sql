-- Thiệp do cặp đôi tự tạo: lưu mẫu, bảng màu và nội dung ngay trong bảng invitations.
--
-- Ai chạm được gì (giữ tinh thần migration trước):
--   khách và người chưa đăng nhập : không có quyền nào trên bảng và hàm;
--   máy chủ ứng dụng              : service_role gọi các hàm bên dưới, sau khi tự xác thực phiên và truyền owner_id;
--   chủ thiệp (authenticated)     : vẫn chỉ đọc được thiệp của mình qua chính sách RLS đã có.
-- Giới hạn khớp với packages/engine/src/invite-input.js.

alter table public.invitations
  add column theme text check (theme is null or theme ~ '^[a-z0-9-]{1,40}$'),
  add column palette text not null default '' check (palette ~ '^[a-z0-9-]{0,40}$'),
  add column content jsonb not null default '{}'::jsonb
    check (jsonb_typeof(content) = 'object' and pg_column_size(content) <= 12000),
  add column published boolean not null default false,
  add column updated_at timestamptz not null default now();

-- Thiệp của cặp đôi chỉ nhận hồi âm khi đang công khai (accepting đi theo published);
-- thiệp cũ không có mẫu (theme null) giữ nguyên hành vi.
create function public.create_invitation(
  p_owner uuid, p_slug text, p_theme text, p_palette text, p_content jsonb, p_published boolean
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
  values (p_slug, p_owner, p_theme, coalesce(p_palette, ''), p_content, p_published, p_published)
  on conflict (slug) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then return 'slug_taken'; end if;
  return 'ok';
end;
$$;

-- Chỉ sửa được thiệp của chính chủ; địa chỉ (slug) không đổi vì hồi âm đã gắn theo slug
create function public.update_invitation(
  p_owner uuid, p_slug text, p_theme text, p_palette text, p_content jsonb, p_published boolean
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
         published = p_published, accepting = p_published, updated_at = now()
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
  get diagnostics v_updated = row_count;
  return case when v_updated = 1 then 'ok' else 'not_found' end;
end;
$$;

create function public.list_my_invitations(p_owner uuid)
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
               'published', i.published, 'updated_at', i.updated_at,
               'rsvp_count', (select count(*) from public.rsvps r where r.invitation_id = i.id),
               'wish_count', (select count(*) from public.wishes w where w.invitation_id = i.id)
             ) as item
        from public.invitations i
       where i.owner_id = p_owner and p_owner is not null and i.theme is not null
    ) s;
$$;

-- Một thiệp của chủ (dùng khi sửa và khi chủ xem thử thiệp chưa công khai)
create function public.get_my_invitation(p_owner uuid, p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object('slug', i.slug, 'theme', i.theme, 'palette', i.palette, 'content', i.content, 'published', i.published)
    from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null and i.theme is not null;
$$;

-- Nội dung công khai của khách: chỉ thiệp đã published, không lộ owner_id
create function public.get_public_invitation(p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object('slug', i.slug, 'theme', i.theme, 'palette', i.palette, 'content', i.content)
    from public.invitations i
   where i.slug = p_slug and i.published and i.theme is not null;
$$;

revoke execute on function
  public.create_invitation(uuid, text, text, text, jsonb, boolean),
  public.update_invitation(uuid, text, text, text, jsonb, boolean),
  public.list_my_invitations(uuid),
  public.get_my_invitation(uuid, text),
  public.get_public_invitation(text)
from public, anon, authenticated;

grant execute on function
  public.create_invitation(uuid, text, text, text, jsonb, boolean),
  public.update_invitation(uuid, text, text, text, jsonb, boolean),
  public.list_my_invitations(uuid),
  public.get_my_invitation(uuid, text),
  public.get_public_invitation(text)
to service_role;

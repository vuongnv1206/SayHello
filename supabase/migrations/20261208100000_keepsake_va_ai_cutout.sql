-- Keepsake lưu niệm (chữ ký SVG / dấu triện) cho lời chúc và quota tách nền AI cho từng thiệp.

alter table public.invitations
  add column if not exists ai_cutout_used integer not null default 0
  check (ai_cutout_used >= 0 and ai_cutout_used <= 20);

alter table public.wishes
  add column if not exists keepsake jsonb
  check (keepsake is null or pg_column_size(keepsake) <= 3072);

create function public.consume_ai_cutout(p_owner uuid, p_slug text, p_limit integer default 5)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint;
  v_used integer;
begin
  if p_owner is null or p_limit is null or p_limit < 1 then
    return 'not_found';
  end if;
  select i.id, i.ai_cutout_used into v_id, v_used
    from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner
   for update;
  if v_id is null then
    return 'not_found';
  end if;
  if v_used >= p_limit then
    return 'limit_reached';
  end if;
  update public.invitations
     set ai_cutout_used = ai_cutout_used + 1
   where id = v_id;
  return 'ok';
end;
$$;

drop function public.add_wish(bigint, text, text);
create function public.add_wish(p_invitation_id bigint, p_name text, p_message text, p_keepsake jsonb default null)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if exists (select 1 from public.wishes w where w.invitation_id = p_invitation_id and w.name = p_name and w.message = p_message) then
    return 'ok';
  end if;
  if (select count(*) from public.wishes w where w.invitation_id = p_invitation_id and w.created_at > now() - interval '1 minute') >= 20
     or (select count(*) from public.wishes w where w.invitation_id = p_invitation_id) >= 2000 then
    return 'rate_limited';
  end if;
  insert into public.wishes (invitation_id, name, message, keepsake)
  values (p_invitation_id, p_name, p_message, p_keepsake);
  return 'ok';
end;
$$;

drop function public.submit_wish(text, text, text);
create function public.submit_wish(p_slug text, p_name text, p_message text, p_keepsake jsonb default null)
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
  return public.add_wish(v_id, p_name, p_message, p_keepsake);
end;
$$;

drop function public.list_wishes(text);
create function public.list_wishes(p_slug text)
returns table (name text, message text, keepsake jsonb)
language sql
stable
security invoker
set search_path = ''
as $$
  select w.name, w.message, w.keepsake
    from public.wishes w
    join public.invitations i on i.id = w.invitation_id
   where i.slug = p_slug and not w.hidden
   order by w.created_at desc, w.id desc
   limit 60;
$$;

create or replace function public.list_guests(p_owner uuid, p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'rsvps', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', r.id, 'name', r.name, 'attending', r.attending, 'guests', r.guests,
               'side', r.side, 'events', r.events, 'note', r.note, 'created_at', r.created_at, 'updated_at', r.updated_at
             ) order by r.created_at desc, r.id desc)
        from public.rsvps r where r.invitation_id = i.id), '[]'::jsonb),
    'wishes', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', w.id, 'name', w.name, 'message', w.message, 'keepsake', w.keepsake, 'hidden', w.hidden, 'created_at', w.created_at
             ) order by w.created_at desc, w.id desc)
        from public.wishes w where w.invitation_id = i.id), '[]'::jsonb)
  )
    from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
$$;

revoke execute on function
  public.consume_ai_cutout(uuid, text, integer),
  public.add_wish(bigint, text, text, jsonb),
  public.submit_wish(text, text, text, jsonb),
  public.list_wishes(text),
  public.list_guests(uuid, text)
from public, anon, authenticated;

grant execute on function
  public.consume_ai_cutout(uuid, text, integer),
  public.add_wish(bigint, text, text, jsonb),
  public.submit_wish(text, text, text, jsonb),
  public.list_wishes(text),
  public.list_guests(uuid, text)
to service_role;

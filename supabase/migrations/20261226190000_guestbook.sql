-- Old messages and RSVP notes have no recorded permission for publication.
alter table public.wishes add column consent boolean not null default false;
alter table public.wishes alter column hidden set default true;
update public.wishes set hidden=true where not hidden;
alter table public.wishes add constraint wishes_private check (hidden or consent);

-- Serialize against submit_wish and RSVP. A retry must never upgrade an old private message.
create function public.send_wish(p_slug text, p_name text, p_message text, p_consent boolean)
returns text language plpgsql security invoker set search_path='' as $$
declare
  target bigint;
  enabled boolean;
  result text;
begin
  select id, content->'guestbook'='true'::jsonb into target, enabled
    from public.invitations where slug=p_slug for no key update;
  if not found then return 'not_found'; end if;
  if p_consent and enabled and not exists (
    select from public.wishes where invitation_id=target and name=p_name and message=p_message
  ) then
    result := public.submit_wish(p_slug,p_name,p_message,null);
    if result='ok' then
      update public.wishes set consent=true where invitation_id=target and name=p_name and message=p_message;
    end if;
    return result;
  end if;
  return public.submit_wish(p_slug,p_name,p_message,null);
end $$;
revoke execute on function public.send_wish(text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.send_wish(text,text,text,boolean) to service_role;

create or replace function public.list_wishes(p_slug text)
returns table (name text, message text, keepsake jsonb)
language sql
stable
security invoker
set search_path = ''
as $$
  select w.name, w.message, w.keepsake
    from public.wishes w
    join public.invitations i on i.id = w.invitation_id
   where i.slug = p_slug and not w.hidden and w.consent
     and i.published and i.content->'guestbook'='true'::jsonb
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
               'id', w.id, 'name', w.name, 'message', w.message, 'keepsake', w.keepsake, 'hidden', w.hidden, 'consent', w.consent, 'created_at', w.created_at
             ) order by w.created_at desc, w.id desc)
        from public.wishes w where w.invitation_id = i.id), '[]'::jsonb)
  )
    from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
$$;

create or replace function public.set_wish_hidden(p_owner uuid, p_slug text, p_wish_id bigint, p_hidden boolean)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_updated int;
begin
  if p_owner is null or p_hidden is null then return 'not_found'; end if;
  update public.wishes w
     set hidden = p_hidden
    from public.invitations i
   where (p_hidden or w.consent) and w.id = p_wish_id and w.invitation_id = i.id and i.slug = p_slug and i.owner_id = p_owner;
  get diagnostics v_updated = row_count;
  return case when v_updated = 1 then 'ok' else 'not_found' end;
end;
$$;

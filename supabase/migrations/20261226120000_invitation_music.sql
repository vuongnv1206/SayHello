create table public.invitation_music (
  invitation_id bigint references public.invitations(id) on delete cascade,
  id uuid,
  audio bytea not null check (octet_length(audio) between 1 and 4194304),
  primary key(invitation_id,id)
);
alter table public.invitation_music enable row level security;
revoke all on public.invitation_music from public, anon, authenticated;
grant select, insert, delete on public.invitation_music to service_role;

create function public.stage_music(p_owner uuid,p_slug text,p_id uuid,p_audio text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare target bigint; active text;
begin
  select id, content->>'music' into target, active from public.invitations
    where owner_id=p_owner and slug=p_slug for update;
  if not found or length(p_audio)>5592408 then return false; end if;
  -- Retrying a published id must never overwrite its bytes.
  if active = 'upload-'||p_id::text then
    return exists(select from public.invitation_music where invitation_id=target and id=p_id and audio=decode(p_audio,'base64'));
  end if;
  delete from public.invitation_music where invitation_id=target and active is distinct from ('upload-'||id::text);
  insert into public.invitation_music values(target,p_id,decode(p_audio,'base64'));
  return true;
end $$;

create function public.read_music(p_owner uuid,p_slug text,p_id uuid)
returns text language sql stable security invoker set search_path='' as $$
  select encode(m.audio,'base64') from public.invitations i
    join public.invitation_music m on m.invitation_id=i.id
    where i.slug=p_slug and m.id=p_id and i.content->>'music'='upload-'||m.id::text
      and (i.owner_id=p_owner or (p_owner is null and i.published))
$$;

create function public.check_invitation_music() returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if new.content->>'music' like 'upload-%' and not exists (
    select from public.invitation_music where invitation_id=new.id and 'upload-'||id::text=new.content->>'music'
  ) then raise exception 'Missing invitation audio'; end if;
  if tg_op='UPDATE' and old.content->>'music' is distinct from new.content->>'music' then
    delete from public.invitation_music where invitation_id=new.id and 'upload-'||id::text=old.content->>'music';
  end if;
  return new;
end $$;
create trigger check_invitation_music before insert or update of content on public.invitations
  for each row execute function public.check_invitation_music();
revoke execute on function public.check_invitation_music(), public.stage_music(uuid,text,uuid,text), public.read_music(uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.stage_music(uuid,text,uuid,text), public.read_music(uuid,text,uuid) to service_role;

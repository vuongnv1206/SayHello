-- Only the server can access a preview. A reader never receives the separate write key.
create table public.studio_previews (
  id uuid primary key,
  editor uuid not null,
  active uuid,
  pending uuid,
  page text,
  staged text,
  expected integer,
  expires timestamptz not null default now()+interval '1 hour'
);
create index studio_previews_expiry on public.studio_previews(expires);
create table public.studio_files (
  preview uuid references public.studio_previews(id) on delete cascade,
  version uuid,
  slot int,
  bytes bytea not null check (octet_length(bytes) between 1 and 4194304),
  primary key(preview,version,slot)
);
alter table public.studio_previews enable row level security;
alter table public.studio_files enable row level security;
revoke all on public.studio_previews,public.studio_files from public,anon,authenticated;
grant select,insert,update,delete on public.studio_previews,public.studio_files to service_role;

create function public.studio_preview(p_action text,p_id uuid,p_editor uuid,p_version uuid,p_slot int,p_data text)
returns text language plpgsql security invoker set search_path='' as $$
declare
  item public.studio_previews;
begin
  if p_action='page' then
    return (select page from public.studio_previews where id=p_id and expires>now());
  elsif p_action='file' then
    return (select encode(f.bytes,'base64') from public.studio_files f
      join public.studio_previews s on s.id=f.preview and s.active=f.version
      where s.id=p_id and s.expires>now() and f.version=p_version and f.slot=p_slot);
  end if;
  if p_editor is null or p_editor=p_id then return null; end if;
  if p_action='create' then
    delete from public.studio_previews where expires<=now();
    insert into public.studio_previews(id,editor) values(p_id,p_editor);
  end if;
  select * into item from public.studio_previews
    where id=p_id and editor=p_editor and expires>now() for update;
  if not found then return null; end if;
  if p_action='remove' then
    delete from public.studio_previews where id=p_id;
  elsif p_action in ('create','stage') and p_version is not null and p_version is distinct from item.active then
    delete from public.studio_files where preview=p_id and version is distinct from item.active;
    update public.studio_previews set pending=p_version,staged=p_data,expected=p_slot where id=p_id;
  elsif p_version is null or p_version is distinct from item.pending then
    return null;
  elsif p_action='upload' and p_slot>=0 and p_slot<item.expected then
    insert into public.studio_files values(p_id,p_version,p_slot,decode(p_data,'base64'))
      on conflict(preview,version,slot) do update set bytes=excluded.bytes;
  elsif p_action='commit' and item.expected=(select count(*) from public.studio_files where preview=p_id and version=p_version) then
    update public.studio_previews set active=p_version,pending=null,page=staged,staged=null,
      expires=now()+interval '24 hours' where id=p_id;
    delete from public.studio_files where preview=p_id and version<>p_version;
  else
    return null;
  end if;
  return 'ok';
end $$;
revoke execute on function public.studio_preview(text,uuid,uuid,uuid,int,text) from public,anon,authenticated;
grant execute on function public.studio_preview(text,uuid,uuid,uuid,int,text) to service_role;

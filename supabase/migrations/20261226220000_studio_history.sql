-- Published content only. Never retain bank details, uploaded music or guest responses.
create table public.studio_history (
  invitation_id bigint not null references public.invitations(id) on delete cascade,
  revision uuid primary key,
  released_at timestamptz not null,
  archived_at timestamptz not null default clock_timestamp(),
  theme text not null,
  palette text not null,
  content jsonb not null
);
create index studio_history_recent on public.studio_history(invitation_id,archived_at desc);
alter table public.studio_history enable row level security;
revoke all on table public.studio_history from public,anon,authenticated;
grant select,insert,delete on table public.studio_history to service_role;

create function public.archive_studio_release() returns trigger
language plpgsql security invoker set search_path='' as $$
declare omitted text[] := array['accounts','music','musicOptions','musicStart','guestbook','wishMotion'];
begin
  if old.published and old.theme is not null and old.content is not null and
     (not new.published or (old.theme,old.palette,old.content-omitted)
       is distinct from (new.theme,new.palette,new.content-omitted)) then
    insert into public.studio_history(invitation_id,revision,released_at,theme,palette,content)
      values(old.id,old.studio_revision,coalesce(old.updated_at,old.created_at,now()),old.theme,coalesce(old.palette,''),old.content-omitted);
    delete from public.studio_history where revision in (
      select revision from public.studio_history where invitation_id=old.id
      order by archived_at desc,revision desc offset 10
    );
  end if;
  return new;
end;
$$;
revoke execute on function public.archive_studio_release() from public,anon,authenticated;
create trigger archive_studio_release after update of theme,palette,content,published on public.invitations
for each row execute function public.archive_studio_release();

create function public.studio_history_for_owner(p_owner uuid,p_slug text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('theme',i.theme,'items',coalesce((
    select jsonb_agg(jsonb_build_object('id',h.revision,'savedAt',h.released_at,'theme',h.theme,
      'palette',h.palette,'content',h.content) order by h.archived_at desc,h.revision desc)
    from public.studio_history h where h.invitation_id=i.id
  ),'[]'::jsonb))
  from public.invitations i where i.owner_id=p_owner and i.slug=p_slug and p_owner is not null;
$$;
revoke execute on function public.studio_history_for_owner(uuid,text) from public,anon,authenticated;
grant execute on function public.studio_history_for_owner(uuid,text) to service_role;

alter table public.studio_history add column photos jsonb, add column layout jsonb;
create index studio_history_objects on public.studio_history using gin (photos jsonb_path_ops);
drop trigger archive_studio_release on public.invitations;

create or replace function public.archive_studio_release() returns trigger
language plpgsql security invoker set search_path='' as $$
declare omitted text[] := array['accounts','music','musicOptions','musicStart','guestbook','wishMotion'];
begin
  if old.published and old.theme is not null and old.content is not null and
     (not new.published or exists(select from public.studio_photo_release where invitation_id=old.id) or (old.theme,old.palette,old.content-omitted)
       is distinct from (new.theme,new.palette,new.content-omitted)) then
    insert into public.studio_history(invitation_id,revision,released_at,theme,palette,content,photos,layout)
      values(old.id,old.studio_revision,coalesce(old.updated_at,old.created_at,now()),old.theme,coalesce(old.palette,''),old.content-omitted,
        public.get_photos(null,old.slug),public.photo_layout(null,old.slug,old.theme))
      on conflict(revision) do nothing;
    delete from public.studio_history where revision in (
      select revision from public.studio_history where invitation_id=old.id
      order by archived_at desc,revision desc offset 10
    );
  end if;
  return new;
end;
$$;
revoke execute on function public.archive_studio_release() from public,anon,authenticated;
create trigger archive_studio_release before update of theme,palette,content,published on public.invitations
for each row execute function public.archive_studio_release();

create or replace function public.studio_history_for_owner(p_owner uuid,p_slug text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('theme',i.theme,'items',coalesce((
    select jsonb_agg(jsonb_build_object('id',h.revision,'savedAt',h.released_at,'theme',h.theme,
      'photoCount',case when i.published and i.theme=h.theme then jsonb_array_length(h.photos) end,
      'palette',h.palette,'content',h.content) order by h.archived_at desc,h.revision desc)
    from public.studio_history h where h.invitation_id=i.id
  ),'[]'::jsonb))
  from public.invitations i where i.owner_id=p_owner and i.slug=p_slug and p_owner is not null;
$$;
revoke execute on function public.studio_history_for_owner(uuid,text) from public,anon,authenticated;
grant execute on function public.studio_history_for_owner(uuid,text) to service_role;

create or replace function public.pending_photo_cleanup() returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(object_key),'[]'::jsonb) from (
    select c.object_key from public.photo_cleanup c where c.available_at <= now()
      and not exists(select from public.studio_photo_release r where r.photos @> jsonb_build_array(jsonb_build_object('object_key',c.object_key)))
      and not exists(select from public.studio_history r where r.photos @> jsonb_build_array(jsonb_build_object('object_key',c.object_key)))
    order by c.object_key limit 100
  ) q;
$$;

create or replace function public.reserve_photo_upload(p_owner uuid,p_slug text,p_id uuid) returns text
language plpgsql security invoker set search_path='' as $$
begin
  perform id from public.invitations where slug=p_slug and owner_id=p_owner for update;
  if not found then return 'not_found'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text,1));
  if (select count(*) from public.photo_cleanup c where c.object_key like p_owner::text || '/%'
    and not exists(select from public.studio_photo_release r where r.photos @> jsonb_build_array(jsonb_build_object('object_key',c.object_key)))
      and not exists(select from public.studio_history r where r.photos @> jsonb_build_array(jsonb_build_object('object_key',c.object_key)))) >= 30
    then return 'limit_reached'; end if;
  insert into public.photo_cleanup values(p_owner::text || '/' || p_id::text || '.webp',now()+interval '1 hour');
  return 'ok';
end $$;

create function public.restore_studio_photos(p_owner uuid,p_slug text,p_revision uuid,p_release uuid)
returns text language plpgsql security invoker set search_path='' as $$
declare card public.invitations%rowtype; saved public.studio_history%rowtype; arrangement jsonb;
begin
  select * into card from public.invitations where slug=p_slug and owner_id=p_owner for update;
  if not found then return 'not_found'; end if;
  select * into saved from public.studio_history where invitation_id=card.id and revision=p_release;
  if not found or coalesce(jsonb_array_length(saved.photos),0)=0 then return 'not_found'; end if;
  if not card.published or card.theme is distinct from saved.theme or card.studio_revision is distinct from p_revision
     or exists(select from public.studio_photo_release where invitation_id=card.id) then return 'conflict'; end if;

  insert into public.studio_photo_release values(card.id,card.theme,
    public.working_photos(null,p_slug),public.working_photo_layout(null,p_slug,card.theme));

  -- Move displaced photos into the private library. Never accept object keys from the client.
  update public.invitation_photos p set slot='library-'||gen_random_uuid()::text
    where invitation_id=card.id and (slot not like 'library-%' or
      exists(select from jsonb_array_elements(saved.photos) x where x->>'slot'=p.slot));
  insert into public.invitation_photos(invitation_id,slot,id,object_key)
    select card.id,x.slot,x.id,x.object_key from jsonb_to_recordset(saved.photos) x(slot text,id uuid,object_key text)
    on conflict(id) do update set slot=excluded.slot
      where public.invitation_photos.invitation_id=card.id and public.invitation_photos.object_key=excluded.object_key;
  delete from public.photo_cleanup c where exists(
    select from public.invitation_photos p where p.invitation_id=card.id and p.object_key=c.object_key);

  arrangement := nullif(saved.layout->'data','null'::jsonb);
  if arrangement is null then
    select jsonb_build_object('roles','{}'::jsonb,'focus','{}'::jsonb,'palette','',
      'order',coalesce(jsonb_agg(x->>'id' order by x->>'slot') filter(where x->>'slot' like 'album-%'),
        jsonb_agg(x->>'id' order by x->>'slot'))) into arrangement from jsonb_array_elements(saved.photos) x;
  end if;
  insert into public.photo_layouts(invitation_id,theme,data) values(card.id,card.theme,arrangement)
    on conflict(invitation_id,theme) do update set data=excluded.data,revision=public.photo_layouts.revision+1;
  return 'ok';
end $$;
revoke execute on function public.restore_studio_photos(uuid,text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.restore_studio_photos(uuid,text,uuid,uuid) to service_role;

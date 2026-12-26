-- Keep the last published photo references while the owner edits the working library.
create table public.studio_photo_release (
  invitation_id bigint primary key references public.invitations(id) on delete cascade,
  theme text not null,
  photos jsonb not null,
  layout jsonb not null
);
alter table public.studio_photo_release enable row level security;
revoke all on public.studio_photo_release from public,anon,authenticated;
grant select,insert,delete on public.studio_photo_release to service_role;

create index studio_release_objects on public.studio_photo_release using gin (photos jsonb_path_ops);

create or replace function public.get_my_invitation(p_owner uuid,p_slug text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('slug',i.slug,'theme',i.theme,'palette',i.palette,'content',i.content,
    'published',i.published,'accepting',i.accepting,'studioRevision',i.studio_revision,
    'photoDraft',exists(select from public.studio_photo_release r where r.invitation_id=i.id))
  from public.invitations i where i.slug=p_slug and i.owner_id=p_owner and p_owner is not null and i.theme is not null;
$$;

alter function public.get_photos(uuid,text) rename to working_photos;
alter function public.photo_layout(uuid,text,text,jsonb,integer) rename to working_photo_layout;

create function public.get_photos(p_owner uuid,p_slug text) returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(
    (select r.photos from public.studio_photo_release r join public.invitations i on i.id=r.invitation_id
       where p_owner is null and i.slug=p_slug and i.published),
    public.working_photos(p_owner,p_slug));
$$;

create function public.photo_layout(p_owner uuid,p_slug text,p_theme text,p_data jsonb default null,p_revision integer default 0)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare frozen jsonb;
begin
  if p_owner is null and p_data is null then
    select r.layout into frozen from public.studio_photo_release r join public.invitations i on i.id=r.invitation_id
      where i.slug=p_slug and i.published and i.theme=p_theme and r.theme=p_theme;
    if found then return frozen; end if;
  end if;
  return public.working_photo_layout(p_owner,p_slug,p_theme,p_data,p_revision);
end $$;

create function public.studio_edit_photo(p_owner uuid,p_slug text,p_revision uuid,p_action text,p_input jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare card public.invitations%rowtype; previous jsonb; layout jsonb; result jsonb;
begin
  select * into card from public.invitations where slug=p_slug and owner_id=p_owner for update;
  if not found or card.studio_revision is distinct from p_revision then
    return '{"status":"conflict","conflict":true}'::jsonb;
  end if;
  if card.published and not exists(select from public.studio_photo_release where invitation_id=card.id) then
    previous := public.working_photos(null,p_slug);
    layout := public.working_photo_layout(null,p_slug,card.theme);
  end if;
  if p_action='slot' then
    result := public.set_photo(p_owner,p_slug,p_input->>'slot',(p_input->>'id')::uuid,(p_input->>'expected')::uuid);
    if result->>'status' is distinct from 'ok' then return result; end if;
  elsif p_action='layout' then
    result := public.working_photo_layout(p_owner,p_slug,p_input->>'theme',p_input->'data',(p_input->>'revision')::integer);
    if result is null or result ? 'conflict' then return result; end if;
  else raise exception 'Invalid photo action'; end if;
  if previous is not null then
    insert into public.studio_photo_release values(card.id,card.theme,previous,layout);
  end if;
  return result;
end $$;

-- Both the queue reader and the upload quota exclude objects still serving the live page.
create or replace function public.pending_photo_cleanup() returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(object_key),'[]'::jsonb) from (
    select c.object_key from public.photo_cleanup c where c.available_at <= now()
      and not exists(select from public.studio_photo_release r where r.photos @> jsonb_build_array(jsonb_build_object('object_key',c.object_key)))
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
    and not exists(select from public.studio_photo_release r where r.photos @> jsonb_build_array(jsonb_build_object('object_key',c.object_key)))) >= 30
    then return 'limit_reached'; end if;
  insert into public.photo_cleanup values(p_owner::text || '/' || p_id::text || '.webp',now()+interval '1 hour');
  return 'ok';
end $$;

-- Releasing new photos alone must invalidate stale tabs too. Rollback restores the previous snapshot.
create or replace function public.update_studio_invitation(
  p_owner uuid,p_slug text,p_theme text,p_palette text,p_content jsonb,
  p_published boolean,p_accepting boolean default null,p_revision uuid default null
) returns text language plpgsql security invoker set search_path='' as $$
declare card public.invitations%rowtype; outcome text;
begin
  select * into card from public.invitations where slug=p_slug and owner_id=p_owner for update;
  if not found then return 'not_found'; end if;
  if p_revision is distinct from card.studio_revision then return 'conflict'; end if;
  outcome := public.update_invitation(p_owner,p_slug,p_theme,p_palette,p_content,p_published,p_accepting);
  if outcome='ok' then
    delete from public.studio_photo_release where invitation_id=card.id;
    if found then
      update public.invitations set studio_revision=gen_random_uuid() where id=card.id and studio_revision=p_revision;
    end if;
  end if;
  return outcome;
end $$;

revoke execute on function public.get_photos(uuid,text), public.photo_layout(uuid,text,text,jsonb,integer),
  public.studio_edit_photo(uuid,text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.get_photos(uuid,text), public.photo_layout(uuid,text,text,jsonb,integer),
  public.studio_edit_photo(uuid,text,uuid,text,jsonb) to service_role;

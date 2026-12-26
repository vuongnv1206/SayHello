-- Only a change to the editable invitation invalidates open editors.
alter table public.invitations add column studio_revision uuid not null default gen_random_uuid();

create function public.rotate_studio_revision() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if (old.theme,old.palette,old.content,old.published,old.accepting)
      is distinct from (new.theme,new.palette,new.content,new.published,new.accepting) then
    new.studio_revision := gen_random_uuid();
  end if;
  return new;
end;
$$;
revoke execute on function public.rotate_studio_revision() from public, anon, authenticated;
create trigger studio_revision_before_update before update of theme,palette,content,published,accepting
on public.invitations for each row execute function public.rotate_studio_revision();

create or replace function public.get_my_invitation(p_owner uuid,p_slug text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('slug',i.slug,'theme',i.theme,'palette',i.palette,'content',i.content,
    'published',i.published,'accepting',i.accepting,'studioRevision',i.studio_revision)
  from public.invitations i
  where i.slug=p_slug and i.owner_id=p_owner and p_owner is not null and i.theme is not null;
$$;

create function public.update_studio_invitation(
  p_owner uuid,p_slug text,p_theme text,p_palette text,p_content jsonb,
  p_published boolean,p_accepting boolean default null,p_revision uuid default null
) returns text language plpgsql security invoker set search_path='' as $$
declare current_revision uuid;
begin
  select i.studio_revision into current_revision from public.invitations i
    where i.slug=p_slug and i.owner_id=p_owner and p_owner is not null for update;
  if not found then return 'not_found'; end if;
  if p_revision is distinct from current_revision then return 'conflict'; end if;
  return public.update_invitation(p_owner,p_slug,p_theme,p_palette,p_content,p_published,p_accepting);
end;
$$;
revoke execute on function public.update_studio_invitation(uuid,text,text,text,jsonb,boolean,boolean,uuid) from public, anon, authenticated;
grant execute on function public.update_studio_invitation(uuid,text,text,text,jsonb,boolean,boolean,uuid) to service_role;

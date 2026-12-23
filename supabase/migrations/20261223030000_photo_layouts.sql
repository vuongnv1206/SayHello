-- Keep the original slot and object keys. Additional library items are private until selected.
alter table public.invitation_photos add column added_at timestamptz not null default now();
alter table public.invitation_photos drop constraint invitation_photos_slot_check;
alter table public.invitation_photos add constraint invitation_photos_slot_check check (
  slot in ('hero','groom','bride','hero-cutout','groom-cutout','bride-cutout')
  or slot ~ '^album-[1-8]$' or slot ~ '^library-[a-f0-9-]{36}$'
);
create table public.photo_layouts (
  invitation_id bigint references public.invitations(id) on delete cascade,
  theme text check (theme ~ '^[a-z0-9-]{1,40}$'),
  data jsonb not null check (jsonb_typeof(data)='object' and octet_length(data::text)<=64000),
  revision integer not null default 1,
  primary key (invitation_id,theme)
);
alter table public.photo_layouts enable row level security;
revoke all on public.photo_layouts from public, anon, authenticated;
grant all on public.photo_layouts to service_role;

create function public.photo_layout(p_owner uuid,p_slug text,p_theme text,p_data jsonb default null,p_revision integer default 0)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_id bigint; rev integer; saved jsonb;
begin
  select id into v_id from public.invitations where slug=p_slug and
    (owner_id=p_owner or (p_owner is null and p_data is null and published and theme=p_theme));
  if v_id is null then return null; end if;
  if p_data is not null then
    perform 1 from public.invitations where id=v_id for update;
    if coalesce((select revision from public.photo_layouts where invitation_id=v_id and theme=p_theme),0)<>p_revision
      then return '{"conflict":true}'::jsonb; end if;
    insert into public.photo_layouts values(v_id,p_theme,p_data,1)
    on conflict(invitation_id,theme) do update set data=p_data,revision=public.photo_layouts.revision+1;
  end if;
  select data,revision into saved,rev from public.photo_layouts where invitation_id=v_id and theme=p_theme;
  return jsonb_build_object('data',saved,'revision',coalesce(rev,0));
end $$;
revoke all on function public.photo_layout(uuid,text,text,jsonb,integer) from public,anon,authenticated;
grant execute on function public.photo_layout(uuid,text,text,jsonb,integer) to service_role;

create or replace function public.get_photos(p_owner uuid,p_slug text) returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slot',p.slot,'id',p.id,'object_key',p.object_key) order by case when p.slot like 'library-%' then p.added_at end nulls first,p.slot)
    filter(where p.id is not null),'[]'::jsonb)
  from public.invitations i
  left join public.photo_layouts l on l.invitation_id=i.id and l.theme=i.theme
  left join public.invitation_photos p on p.invitation_id=i.id and (
    p_owner is not null or p.slot not like 'library-%' or (l.data->'order') ? p.id::text
    or exists(select from jsonb_each_text(l.data->'roles') role where role.value=p.id::text))
  where i.slug=p_slug and (i.owner_id=p_owner or (p_owner is null and i.published)) group by i.id;
$$;

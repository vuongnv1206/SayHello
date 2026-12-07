-- Chỉ máy chủ đã kiểm tra phiên được gọi RPC; không mở quyền bảng cho trình duyệt.
create table public.invitation_contacts (
  invitation_id bigint primary key references public.invitations(id) on delete cascade,
  text text not null default '' check (octet_length(text) <= 100000),
  revision integer not null default 0 check (revision >= 0)
);
create table public.invitation_photos (
  invitation_id bigint not null references public.invitations(id) on delete cascade,
  slot text not null check (slot in ('hero', 'groom', 'bride', 'hero-cutout', 'groom-cutout', 'bride-cutout') or slot ~ '^album-[1-8]$'),
  id uuid not null unique,
  object_key text not null unique check (object_key ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}\.webp$'),
  primary key (invitation_id, slot)
);
alter table public.invitation_contacts enable row level security;
alter table public.invitation_photos enable row level security;
revoke all on public.invitation_contacts, public.invitation_photos from public, anon, authenticated;
grant all on public.invitation_contacts, public.invitation_photos to service_role;
create table public.photo_cleanup (object_key text primary key, available_at timestamptz not null default now());
alter table public.photo_cleanup enable row level security;
revoke all on public.photo_cleanup from public, anon, authenticated;
grant all on public.photo_cleanup to service_role;
create function public.queue_photo_cleanup() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if TG_OP = 'DELETE' or old.object_key is distinct from new.object_key then
    insert into public.photo_cleanup (object_key) values (old.object_key) on conflict do nothing;
  end if;
  return null;
end;
$$;
create trigger photo_cleanup after update or delete on public.invitation_photos
  for each row execute function public.queue_photo_cleanup();
revoke execute on function public.queue_photo_cleanup() from public, anon, authenticated;
grant execute on function public.queue_photo_cleanup() to service_role;
create function public.pending_photo_cleanup() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(object_key), '[]'::jsonb) from (select object_key from public.photo_cleanup where available_at <= now() order by object_key limit 100) q;
$$;
create function public.complete_photo_cleanup(p_keys text[]) returns void
language sql security invoker set search_path = '' as $$
  delete from public.photo_cleanup where object_key = any(p_keys);
$$;
revoke execute on function public.pending_photo_cleanup(), public.complete_photo_cleanup(text[]) from public, anon, authenticated;
grant execute on function public.pending_photo_cleanup(), public.complete_photo_cleanup(text[]) to service_role;
-- Ghi trước khi upload để file không gắn được vào thiệp vẫn được dọn sau một giờ.
create function public.reserve_photo_upload(p_owner uuid, p_slug text, p_id uuid) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  perform id from public.invitations where slug = p_slug and owner_id = p_owner for update;
  if not found then return 'not_found'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text, 1));
  if (select count(*) from public.photo_cleanup where object_key like p_owner::text || '/%') >= 30 then return 'limit_reached'; end if;
  insert into public.photo_cleanup values (p_owner::text || '/' || p_id::text || '.webp', now() + interval '1 hour');
  return 'ok';
end;
$$;
revoke execute on function public.reserve_photo_upload(uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.reserve_photo_upload(uuid,text,uuid) to service_role;

create function public.get_contacts(p_owner uuid, p_slug text) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('text', coalesce(c.text, ''), 'revision', coalesce(c.revision, 0))
  from public.invitations i left join public.invitation_contacts c on c.invitation_id = i.id
  where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
$$;
create function public.save_contacts(p_owner uuid, p_slug text, p_text text, p_revision integer) returns text
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint; v_revision integer;
begin
  select id into v_id from public.invitations where slug = p_slug and owner_id = p_owner for update;
  if v_id is null then return 'not_found'; end if;
  if p_text is null or octet_length(p_text) > 100000 or p_revision is null then return 'invalid'; end if;
  select revision into v_revision from public.invitation_contacts where invitation_id = v_id;
  if coalesce(v_revision, 0) <> p_revision then return 'conflict'; end if;
  insert into public.invitation_contacts values (v_id, p_text, 1)
  on conflict (invitation_id) do update set text = excluded.text, revision = invitation_contacts.revision + 1;
  return 'ok';
end;
$$;
-- p_owner NULL chỉ đọc ảnh của thiệp công khai, dùng sau khi kiểm tra phiên ở máy chủ.
create function public.get_photos(p_owner uuid, p_slug text) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slot', p.slot, 'id', p.id, 'object_key', p.object_key) order by p.slot)
    filter (where p.id is not null), '[]'::jsonb)
  from public.invitations i left join public.invitation_photos p on p.invitation_id = i.id
  where i.slug = p_slug and (i.owner_id = p_owner or (p_owner is null and i.published)) group by i.id;
$$;
create function public.set_photo(p_owner uuid, p_slug text, p_slot text, p_id uuid, p_expected uuid) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint; v_old public.invitation_photos;
begin
  select id into v_id from public.invitations where slug = p_slug and owner_id = p_owner for update;
  if v_id is null then return jsonb_build_object('status', 'not_found'); end if;
  select * into v_old from public.invitation_photos where invitation_id = v_id and slot = p_slot;
  if v_old.id is distinct from p_expected then return jsonb_build_object('status', 'conflict'); end if;
  if p_id is null then
    delete from public.invitation_photos where invitation_id = v_id and slot = p_slot;
  else
    insert into public.invitation_photos values (v_id, p_slot, p_id, p_owner::text || '/' || p_id::text || '.webp')
    on conflict (invitation_id, slot) do update set id = excluded.id, object_key = excluded.object_key;
    delete from public.photo_cleanup where object_key = p_owner::text || '/' || p_id::text || '.webp';
  end if;
  return jsonb_build_object('status', 'ok', 'old_key', v_old.object_key);
end;
$$;
revoke execute on function public.get_contacts(uuid,text), public.save_contacts(uuid,text,text,integer),
  public.get_photos(uuid,text), public.set_photo(uuid,text,text,uuid,uuid) from public, anon, authenticated;
grant execute on function public.get_contacts(uuid,text), public.save_contacts(uuid,text,text,integer),
  public.get_photos(uuid,text), public.set_photo(uuid,text,text,uuid,uuid) to service_role;

-- PGlite không có Storage; gateway cục bộ cung cấp API tương đương cho kiểm thử.
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('wedding-photos', 'wedding-photos', false, 4194304, array['image/webp'])
    on conflict (id) do nothing;
  end if;
end $$;

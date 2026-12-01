-- Nơi nhận hồi âm và lời chúc của khách mời.
--
-- Ai chạm được gì:
--   khách mời  : không có quyền nào trên database; gửi qua API của ứng dụng web (khoá bí mật, chỉ ở máy chủ);
--   chủ thiệp  : đăng nhập, chỉ đọc thiệp của mình, ẩn hoặc xoá lời chúc;
--   máy chủ    : service_role, ghi qua ba hàm bên dưới.
-- Giới hạn độ dài khớp với packages/engine/src/guest-input.js.

create table public.invitations (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{0,62}[a-z0-9])?$'),
  owner_id uuid references auth.users (id) on delete cascade,
  accepting boolean not null default true,
  created_at timestamptz not null default now()
);
create index invitations_owner_id_idx on public.invitations (owner_id);

create table public.rsvps (
  id bigint generated always as identity primary key,
  invitation_id bigint not null references public.invitations (id) on delete cascade,
  -- mã ngẫu nhiên lưu trên máy khách: gửi lại thì cập nhật, hai người trùng tên không bị gộp
  guest_key text not null check (char_length(guest_key) between 1 and 40),
  name text not null check (char_length(name) between 1 and 60),
  attending boolean not null,
  guests smallint not null check (guests between 0 and 20),
  side text not null default '' check (char_length(side) <= 60),
  events text not null default '' check (char_length(events) <= 300),
  note text not null default '' check (char_length(note) <= 160),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (invitation_id, guest_key)
);
create index rsvps_invitation_created_idx on public.rsvps (invitation_id, created_at desc);

create table public.wishes (
  id bigint generated always as identity primary key,
  invitation_id bigint not null references public.invitations (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 500),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index wishes_invitation_created_idx on public.wishes (invitation_id, created_at desc);

-- Quyền trên bảng: thu hết rồi cấp lại đúng phần cần, không dựa vào mặc định của dự án
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;

revoke all on table public.invitations, public.rsvps, public.wishes from anon, authenticated;
grant select, insert, update, delete on table public.invitations, public.rsvps, public.wishes to service_role;
grant select on table public.invitations, public.rsvps, public.wishes to authenticated;
grant update (hidden) on table public.wishes to authenticated;
grant delete on table public.wishes to authenticated;

-- Người dùng ẩn danh cũng mang vai authenticated, nên mọi chính sách đều so chủ sở hữu
create policy "Chủ thiệp xem thiệp của mình" on public.invitations
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Chủ thiệp xem hồi âm" on public.rsvps
  for select to authenticated
  using (invitation_id in (select i.id from public.invitations i where i.owner_id = (select auth.uid())));

create policy "Chủ thiệp xem lời chúc" on public.wishes
  for select to authenticated
  using (invitation_id in (select i.id from public.invitations i where i.owner_id = (select auth.uid())));

create policy "Chủ thiệp ẩn lời chúc" on public.wishes
  for update to authenticated
  using (invitation_id in (select i.id from public.invitations i where i.owner_id = (select auth.uid())))
  with check (invitation_id in (select i.id from public.invitations i where i.owner_id = (select auth.uid())));

create policy "Chủ thiệp xoá lời chúc" on public.wishes
  for delete to authenticated
  using (invitation_id in (select i.id from public.invitations i where i.owner_id = (select auth.uid())));

-- Thêm một lời chúc, dùng chung cho ô lời chúc và ô lời chúc trong form hồi âm.
-- Người gọi phải đang khoá dòng thiệp, để hai lượt gửi cùng lúc không vượt hạn mức.
create function public.add_wish(p_invitation_id bigint, p_name text, p_message text)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- gửi lại y hệt (mạng chậm, bấm hai lần) thì coi như đã nhận
  if exists (select 1 from public.wishes w where w.invitation_id = p_invitation_id and w.name = p_name and w.message = p_message) then
    return 'ok';
  end if;
  -- chặn gửi dồn: 20 lời mỗi phút và 2000 lời mỗi thiệp
  if (select count(*) from public.wishes w where w.invitation_id = p_invitation_id and w.created_at > now() - interval '1 minute') >= 20
     or (select count(*) from public.wishes w where w.invitation_id = p_invitation_id) >= 2000 then
    return 'rate_limited';
  end if;
  insert into public.wishes (invitation_id, name, message) values (p_invitation_id, p_name, p_message);
  return 'ok';
end;
$$;

create function public.submit_wish(p_slug text, p_name text, p_message text)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint;
  v_accepting boolean;
begin
  select i.id, i.accepting into v_id, v_accepting
    from public.invitations i where i.slug = p_slug for no key update;
  if v_id is null then return 'not_found'; end if;
  if not v_accepting then return 'closed'; end if;
  return public.add_wish(v_id, p_name, p_message);
end;
$$;

create function public.submit_rsvp(
  p_slug text, p_guest_key text, p_name text, p_attending boolean, p_guests integer,
  p_side text default '', p_events text default '', p_note text default '', p_wish text default ''
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint;
  v_accepting boolean;
begin
  select i.id, i.accepting into v_id, v_accepting
    from public.invitations i where i.slug = p_slug for no key update;
  if v_id is null then return 'not_found'; end if;
  if not v_accepting then return 'closed'; end if;

  -- hạn mức chỉ tính khách mới; khách cũ sửa hồi âm luôn được nhận
  if not exists (select 1 from public.rsvps r where r.invitation_id = v_id and r.guest_key = p_guest_key)
     and ((select count(*) from public.rsvps r where r.invitation_id = v_id and r.created_at > now() - interval '1 minute') >= 60
          or (select count(*) from public.rsvps r where r.invitation_id = v_id) >= 3000) then
    return 'rate_limited';
  end if;

  insert into public.rsvps as r (invitation_id, guest_key, name, attending, guests, side, events, note)
  values (v_id, p_guest_key, p_name, p_attending, p_guests, p_side, p_events, p_note)
  on conflict (invitation_id, guest_key) do update
    set name = excluded.name, attending = excluded.attending, guests = excluded.guests,
        side = excluded.side, events = excluded.events, note = excluded.note, updated_at = now();

  -- hồi âm đã lưu thì vẫn báo thành công, kể cả khi lời chúc kèm theo bị hạn mức chặn
  if p_wish <> '' then perform public.add_wish(v_id, p_name, p_wish); end if;
  return 'ok';
end;
$$;

create function public.list_wishes(p_slug text)
returns table (name text, message text)
language sql
stable
security invoker
set search_path = ''
as $$
  select w.name, w.message
    from public.wishes w
    join public.invitations i on i.id = w.invitation_id
   where i.slug = p_slug and not w.hidden
   order by w.created_at desc, w.id desc
   limit 60;
$$;

-- Postgres mặc định cho mọi người gọi hàm mới: thu lại, chỉ máy chủ được gọi
revoke execute on function
  public.add_wish(bigint, text, text),
  public.submit_wish(text, text, text),
  public.submit_rsvp(text, text, text, boolean, integer, text, text, text, text),
  public.list_wishes(text)
from public, anon, authenticated;

grant execute on function
  public.add_wish(bigint, text, text),
  public.submit_wish(text, text, text),
  public.submit_rsvp(text, text, text, boolean, integer, text, text, text, text),
  public.list_wishes(text)
to service_role;

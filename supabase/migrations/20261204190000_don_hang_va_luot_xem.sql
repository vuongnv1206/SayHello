-- Đếm lượt mở thiệp ẩn danh (views_count) và nền tảng thanh toán từng thiệp qua VietQR (bảng orders + activated_at).
-- Giữ nguyên tương thích ngược với mọi hàm RPC cũ; chỉ service_role được gọi các hàm mới.

alter table public.invitations
  add column if not exists views_count integer not null default 0 check (views_count >= 0),
  add column if not exists activated_at timestamptz;

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  invitation_id bigint not null references public.invitations(id) on delete cascade,
  owner_id uuid not null,
  code text not null unique check (code ~ '^SH[A-Z0-9]{6}$'),
  amount integer not null check (amount > 0 and amount <= 50000000),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  promo_code text not null default '' check (char_length(promo_code) <= 32),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists orders_owner_idx on public.orders (owner_id, created_at desc);
create index if not exists orders_invitation_idx on public.orders (invitation_id, status);

alter table public.orders enable row level security;
revoke all on table public.orders from public, anon, authenticated;
grant all on table public.orders to service_role;

-- Tăng lượt xem ẩn danh cho thiệp đã công khai (không lưu IP hay dữ liệu cá nhân)
create or replace function public.increment_invitation_view(p_slug text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.invitations i
     set views_count = i.views_count + 1
   where i.slug = p_slug and i.published and i.theme is not null;
end;
$$;

-- Tạo đơn thanh toán VietQR (hoặc trả lại đơn pending hiện có của cùng thiệp và cùng số tiền)
create or replace function public.create_order(
  p_owner uuid, p_slug text, p_amount integer, p_promo text default ''
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_inv_id bigint;
  v_activated timestamptz;
  v_existing record;
  v_code text;
  v_promo text := upper(btrim(coalesce(p_promo, '')));
  v_try int := 0;
begin
  if p_owner is null or p_amount is null or p_amount <= 0 or p_amount > 50000000 then
    return jsonb_build_object('status', 'invalid');
  end if;

  select i.id, i.activated_at into v_inv_id, v_activated
    from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner and i.theme is not null;
  if v_inv_id is null then
    return jsonb_build_object('status', 'not_found');
  end if;
  if v_activated is not null then
    return jsonb_build_object('status', 'already_activated', 'activated_at', v_activated);
  end if;

  select o.code, o.amount, o.promo_code, o.created_at into v_existing
    from public.orders o
   where o.invitation_id = v_inv_id and o.status = 'pending' and o.amount = p_amount and o.promo_code = v_promo
   order by o.created_at desc
   limit 1;
  if found then
    return jsonb_build_object('status', 'ok', 'code', v_existing.code, 'amount', v_existing.amount, 'promo_code', v_existing.promo_code);
  end if;

  -- sinh mã ngắn 8 ký tự dễ đọc (SH + 6 ký tự từ bảng không nhầm 0/O, 1/I)
  loop
    v_try := v_try + 1;
    v_code := 'SH' || upper(substr(md5(p_slug || ':' || clock_timestamp()::text || ':' || random()::text || ':' || v_try::text), 1, 6));
    begin
      insert into public.orders (invitation_id, owner_id, code, amount, promo_code)
      values (v_inv_id, p_owner, v_code, p_amount, left(v_promo, 32));
      exit;
    exception when unique_violation then
      if v_try >= 8 then return jsonb_build_object('status', 'conflict'); end if;
    end;
  end loop;

  return jsonb_build_object('status', 'ok', 'code', v_code, 'amount', p_amount, 'promo_code', left(v_promo, 32));
end;
$$;

-- Kích hoạt đơn hàng (dùng cho webhook SePay/Casso hoặc trang duyệt tay của chủ dự án)
create or replace function public.activate_order(p_code text, p_paid_amount integer default null)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order record;
begin
  select o.id, o.invitation_id, o.amount, o.status into v_order
    from public.orders o
   where o.code = upper(btrim(coalesce(p_code, '')))
   for update;
  if not found then return 'not_found'; end if;
  if v_order.status = 'paid' then return 'already_paid'; end if;
  if v_order.status <> 'pending' then return 'invalid_status'; end if;
  if p_paid_amount is not null and p_paid_amount < v_order.amount then return 'underpaid'; end if;

  update public.orders set status = 'paid', paid_at = now() where id = v_order.id;
  update public.invitations set activated_at = coalesce(activated_at, now()), updated_at = now() where id = v_order.invitation_id;
  return 'ok';
end;
$$;

-- Cập nhật list_my_invitations trả thêm views_count và activated_at
create or replace function public.list_my_invitations(p_owner uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(s.item order by s.created desc), '[]'::jsonb)
    from (
      select i.created_at as created,
             jsonb_build_object(
               'slug', i.slug, 'theme', i.theme, 'palette', i.palette, 'content', i.content,
               'published', i.published, 'accepting', i.accepting, 'updated_at', i.updated_at,
               'views_count', i.views_count, 'activated_at', i.activated_at,
               'rsvp_count', (select count(*) from public.rsvps r where r.invitation_id = i.id),
               'wish_count', (select count(*) from public.wishes w where w.invitation_id = i.id)
             ) as item
        from public.invitations i
       where i.owner_id = p_owner and p_owner is not null and i.theme is not null
    ) s;
$$;

-- Liệt kê đơn thanh toán đang chờ duyệt (chỉ dùng cho trang quản trị /admin/ qua service_role)
create or replace function public.list_pending_orders()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(s.item order by s.created desc), '[]'::jsonb)
    from (
      select o.created_at as created,
             jsonb_build_object(
               'code', o.code, 'slug', i.slug, 'amount', o.amount,
               'promo_code', o.promo_code, 'status', o.status, 'created_at', o.created_at
             ) as item
        from public.orders o
        join public.invitations i on i.id = o.invitation_id
       where o.status = 'pending'
       limit 100
    ) s;
$$;

revoke execute on function
  public.increment_invitation_view(text),
  public.create_order(uuid, text, integer, text),
  public.activate_order(text, integer),
  public.list_pending_orders()
from public, anon, authenticated;

grant execute on function
  public.increment_invitation_view(text),
  public.create_order(uuid, text, integer, text),
  public.activate_order(text, integer),
  public.list_pending_orders()
to service_role;

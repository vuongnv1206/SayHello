-- Chủ thiệp xem danh sách hồi âm, lời chúc (kể cả lời đã ẩn) và ẩn/hiện từng lời chúc.
-- Như các hàm trước: chỉ service_role gọi được; máy chủ ứng dụng tự xác thực phiên rồi truyền owner_id.
-- Mọi hàm đều so owner_id với chủ của thiệp, nên chủ thiệp A không đọc hay sửa được dữ liệu thiệp B.

-- Trả null khi thiệp không tồn tại hoặc không thuộc chủ này
create function public.list_guests(p_owner uuid, p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'rsvps', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', r.id, 'name', r.name, 'attending', r.attending, 'guests', r.guests,
               'side', r.side, 'events', r.events, 'note', r.note, 'created_at', r.created_at, 'updated_at', r.updated_at
             ) order by r.created_at desc, r.id desc)
        from public.rsvps r where r.invitation_id = i.id), '[]'::jsonb),
    'wishes', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', w.id, 'name', w.name, 'message', w.message, 'hidden', w.hidden, 'created_at', w.created_at
             ) order by w.created_at desc, w.id desc)
        from public.wishes w where w.invitation_id = i.id), '[]'::jsonb)
  )
    from public.invitations i
   where i.slug = p_slug and i.owner_id = p_owner and p_owner is not null;
$$;

create function public.set_wish_hidden(p_owner uuid, p_slug text, p_wish_id bigint, p_hidden boolean)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_updated int;
begin
  if p_owner is null or p_hidden is null then return 'not_found'; end if;
  update public.wishes w
     set hidden = p_hidden
    from public.invitations i
   where w.id = p_wish_id and w.invitation_id = i.id and i.slug = p_slug and i.owner_id = p_owner;
  get diagnostics v_updated = row_count;
  return case when v_updated = 1 then 'ok' else 'not_found' end;
end;
$$;

revoke execute on function
  public.list_guests(uuid, text),
  public.set_wish_hidden(uuid, text, bigint, boolean)
from public, anon, authenticated;

grant execute on function
  public.list_guests(uuid, text),
  public.set_wish_hidden(uuid, text, bigint, boolean)
to service_role;

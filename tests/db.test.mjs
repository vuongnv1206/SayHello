// Kiểm tra migration trong supabase/migrations/ trên Postgres chạy trong Node: hàm nhận hồi âm,
// giới hạn gửi dồn và quyền của từng vai.   node --test tests/db.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createLocalDb, callAsServer } from '../supabase/local.mjs';

const OWNER = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
let db;

before(async () => {
  db = await createLocalDb();
  await db.exec(`
    insert into auth.users (id) values ('${OWNER}'), ('${OTHER}');
    insert into public.invitations (slug, owner_id) values ('cua-toi', '${OWNER}'), ('cua-ho', '${OTHER}'), ('don-dap', null);
    insert into public.invitations (slug, accepting) values ('da-dong', false);
  `);
});
after(() => db.close());

const rsvp = (extra = {}) => callAsServer(db, 'submit_rsvp', {
  p_slug: 'cua-toi', p_guest_key: 'khach1', p_name: 'Chị Lan', p_attending: true, p_guests: 2,
  p_side: '', p_events: '', p_note: '', p_wish: '', ...extra,
});
const wish = (slug, name, message) => callAsServer(db, 'submit_wish', { p_slug: slug, p_name: name, p_message: message });
const list = slug => callAsServer(db, 'list_wishes', { p_slug: slug });
const rows = async sql => (await db.query(sql)).rows;
const as = (role, uid, sql) => db.transaction(async tx => {
  await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [uid || '']);
  await tx.exec(`set local role ${role}`);
  return tx.query(sql);
});

test('khách gửi lại thì cập nhật, không thêm dòng và không lặp lời chúc', async () => {
  assert.equal(await rsvp({ p_wish: 'Trăm năm hạnh phúc' }), 'ok');
  assert.equal(await rsvp({ p_attending: false, p_guests: 0, p_wish: 'Trăm năm hạnh phúc' }), 'ok');
  assert.deepEqual(await rows('select name, attending, guests from public.rsvps'), [{ name: 'Chị Lan', attending: false, guests: 0 }]);
  assert.deepEqual(await list('cua-toi'), [{ name: 'Chị Lan', message: 'Trăm năm hạnh phúc' }]);
});

test('thiệp không tồn tại hoặc đã đóng', async () => {
  assert.equal(await rsvp({ p_slug: 'khong-co' }), 'not_found');
  assert.equal(await rsvp({ p_slug: 'da-dong' }), 'closed');
  assert.equal(await wish('da-dong', 'A', 'B'), 'closed');
  assert.deepEqual(await list('khong-co'), []);
});

test('chặn gửi dồn lời chúc và khách mới; khách cũ vẫn sửa được', async () => {
  for (let i = 0; i < 20; i++) assert.equal(await wish('don-dap', 'A', `Lời ${i}`), 'ok');
  assert.equal(await wish('don-dap', 'A', 'Lời thứ 21'), 'rate_limited');
  assert.equal(await wish('don-dap', 'A', 'Lời 0'), 'ok');
  for (let i = 0; i < 60; i++) assert.equal(await rsvp({ p_slug: 'don-dap', p_guest_key: `k${i}` }), 'ok');
  assert.equal(await rsvp({ p_slug: 'don-dap', p_guest_key: 'moi' }), 'rate_limited');
  assert.equal(await rsvp({ p_slug: 'don-dap', p_guest_key: 'k0', p_name: 'Sửa tên', p_wish: 'Lời mới' }), 'ok');
  assert.equal((await rows("select count(*)::int as n from public.wishes where message = 'Lời mới'"))[0].n, 0);
});

test('giới hạn độ dài được database giữ', async () => {
  await assert.rejects(wish('cua-toi', 'x'.repeat(61), 'B'), /check constraint/);
  await assert.rejects(wish('cua-toi', 'A', 'x'.repeat(501)), /check constraint/);
});

test('khách chưa đăng nhập không đọc, không ghi, không gọi hàm', async () => {
  for (const sql of [
    'select * from public.invitations', 'select * from public.rsvps', 'select * from public.wishes',
    "insert into public.wishes (invitation_id, name, message) values (1, 'a', 'b')",
    "select public.submit_wish('cua-toi', 'a', 'b')", "select * from public.list_wishes('cua-toi')",
  ]) await assert.rejects(as('anon', '', sql), /permission denied/, sql);
});

test('chủ thiệp chỉ thấy thiệp của mình', async () => {
  await wish('cua-ho', 'B', 'Của nhà khác');
  assert.deepEqual((await as('authenticated', OWNER, 'select slug from public.invitations')).rows, [{ slug: 'cua-toi' }]);
  assert.equal((await as('authenticated', OWNER, 'select * from public.rsvps')).rows.length, 1);
  assert.deepEqual((await as('authenticated', OWNER, 'select message from public.wishes')).rows, [{ message: 'Trăm năm hạnh phúc' }]);
  assert.equal((await as('authenticated', '', 'select * from public.wishes')).rows.length, 0);
});

test('chủ thiệp chỉ ẩn hoặc xoá lời chúc của mình, không sửa nội dung và không tự ghi', async () => {
  assert.equal((await as('authenticated', OTHER, "update public.wishes set hidden = true where message = 'Trăm năm hạnh phúc'")).affectedRows, 0);
  assert.equal((await as('authenticated', OTHER, "delete from public.wishes where message = 'Trăm năm hạnh phúc'")).affectedRows, 0);
  await assert.rejects(as('authenticated', OWNER, "update public.wishes set message = 'sửa'"), /permission denied/);
  await assert.rejects(as('authenticated', OWNER, "insert into public.rsvps (invitation_id, guest_key, name, attending, guests) values (1, 'z', 'z', true, 1)"), /permission denied/);
  await assert.rejects(as('authenticated', OWNER, "select public.submit_wish('cua-toi', 'a', 'b')"), /permission denied/);
  assert.equal((await as('authenticated', OWNER, 'update public.wishes set hidden = true')).affectedRows, 1);
  assert.deepEqual(await list('cua-toi'), []);
});

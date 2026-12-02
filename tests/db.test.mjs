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

// ---- Thiệp do cặp đôi tạo ----
const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const call = (name, args) => callAsServer(db, name, args);
const make = (owner, slug, published = false, content = { groom: { short: 'Minh' } }) =>
  call('create_invitation', { p_owner: owner, p_slug: slug, p_theme: 'hy-khoi', p_palette: '', p_content: content, p_published: published });

test('tạo thiệp: slug trùng và slug sai bị từ chối', async () => {
  await db.exec(`insert into auth.users (id) values ('${A}'), ('${B}')`);
  assert.equal(await make(A, 'minh-truc'), 'ok');
  assert.equal(await make(B, 'minh-truc'), 'slug_taken');
  assert.equal(await make(A, 'cua-toi'), 'slug_taken'); // trùng cả thiệp cũ
  for (const bad of ['ab', 'Có-dấu', '-dau', 'cuoi-', 'a b', 'x'.repeat(65)]) assert.equal(await make(A, bad), 'invalid_slug', bad);
  assert.equal(await make(null, 'khong-chu'), 'invalid');
});

test('mỗi người tạo tối đa 5 thiệp', async () => {
  for (let i = 2; i <= 5; i++) assert.equal(await make(A, `thiep-a-${i}`), 'ok');
  assert.equal(await make(A, 'thiep-a-6'), 'limit_reached');
  assert.equal(await make(B, 'thiep-b-1'), 'ok');
});

test('chủ thiệp A không đọc hay sửa được thiệp của B', async () => {
  assert.equal(await call('update_invitation', { p_owner: A, p_slug: 'thiep-b-1', p_theme: 'thap-ly', p_palette: '', p_content: { x: 1 }, p_published: true }), 'not_found');
  assert.equal(await call('get_my_invitation', { p_owner: A, p_slug: 'thiep-b-1' }), null);
  assert.equal(await call('get_my_invitation', { p_owner: A, p_slug: 'cua-toi' }), null);
  assert.deepEqual((await call('list_my_invitations', { p_owner: B })).map(i => i.slug), ['thiep-b-1']);
  assert.equal((await call('list_my_invitations', { p_owner: A })).length, 5);
  assert.deepEqual(await call('list_my_invitations', { p_owner: null }), []);
  assert.equal((await rows("select theme from public.invitations where slug = 'thiep-b-1'"))[0].theme, 'hy-khoi');
});

test('thiệp chưa công khai không lộ cho khách; sửa và công khai thì lộ đúng phần cần', async () => {
  assert.equal(await call('get_public_invitation', { p_slug: 'minh-truc' }), null);
  assert.equal(await wish('minh-truc', 'A', 'Chưa mở'), 'closed');
  assert.equal(await call('update_invitation', { p_owner: A, p_slug: 'minh-truc', p_theme: 'thap-ly', p_palette: 'x', p_content: { groom: { short: 'Mới' } }, p_published: true }), 'ok');
  assert.deepEqual(await call('get_public_invitation', { p_slug: 'minh-truc' }), { slug: 'minh-truc', theme: 'thap-ly', palette: 'x', content: { groom: { short: 'Mới' } } });
  assert.equal(await wish('minh-truc', 'A', 'Đã mở'), 'ok');
  assert.equal(await call('get_public_invitation', { p_slug: 'cua-toi' }), null); // thiệp cũ không có mẫu
  const mine = await call('list_my_invitations', { p_owner: A });
  assert.equal(mine.find(i => i.slug === 'minh-truc').wish_count, 1);
});

test('khách chưa đăng nhập và chủ thiệp không gọi được hàm tạo thiệp, không đọc nội dung thiệp người khác', async () => {
  for (const sql of [
    `select public.create_invitation('${A}', 'tu-tao', 'hy-khoi', '', '{}', true)`,
    `select public.update_invitation('${A}', 'minh-truc', 'hy-khoi', '', '{}', true)`,
    `select public.list_my_invitations('${A}')`, `select public.get_my_invitation('${A}', 'minh-truc')`,
    "select public.get_public_invitation('minh-truc')", 'select content from public.invitations',
  ]) await assert.rejects(as('anon', '', sql), /permission denied/, sql);
  await assert.rejects(as('authenticated', A, `select public.list_my_invitations('${B}')`), /permission denied/);
  assert.deepEqual((await as('authenticated', B, 'select slug from public.invitations')).rows, [{ slug: 'thiep-b-1' }]);
  await assert.rejects(as('authenticated', A, "update public.invitations set published = true where slug = 'thiep-b-1'"), /permission denied/);
});

test('nội dung thiệp phải là object và không quá lớn', async () => {
  await assert.rejects(make(B, 'qua-lon', false, { x: 'y'.repeat(13000) }), /check constraint/);
  await assert.rejects(call('create_invitation', { p_owner: B, p_slug: 'khong-obj', p_theme: 'hy-khoi', p_palette: '', p_content: '[]', p_published: false }), /check constraint/);
});

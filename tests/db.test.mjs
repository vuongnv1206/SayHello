// Kiểm tra migration trong supabase/migrations/ trên Postgres chạy trong Node: hàm nhận hồi âm,
// giới hạn gửi dồn và quyền của từng vai.   node --test tests/db.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLocalDb, callAsServer } from '../supabase/local.mjs';
import { parseInvitationInput } from '../packages/engine/src/index.js';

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

test('danh sách gửi khách: quyền chủ, phiên bản xung đột, UTF-8 và xoá dây chuyền', async () => {
  const slug = 'test-contacts';
  await callAsServer(db, 'create_invitation', { p_owner: OWNER, p_slug: slug, p_theme: 'hop-nhan', p_palette: '', p_content: {}, p_published: false });
  const get = owner => callAsServer(db, 'get_contacts', { p_owner: owner, p_slug: slug });
  const save = (owner, revision, text) => callAsServer(db, 'save_contacts', { p_owner: owner, p_slug: slug, p_revision: revision, p_text: text });
  assert.deepEqual(await get(OWNER), { text: '', revision: 0 });
  assert.equal(await get(OTHER), null);
  assert.equal(await save(OTHER, 0, 'A'), 'not_found');
  assert.deepEqual(await Promise.all([save(OWNER, 0, 'Khách, Nhà gái'), save(OWNER, 0, 'B')]).then(s => s.sort()), ['conflict', 'ok']);
  assert.equal((await get(OWNER)).revision, 1);
  assert.equal(await save(OWNER, 1, 'ế'.repeat(40000)), 'invalid');
  assert.equal(await save(OWNER, 1, ''), 'ok');
  assert.deepEqual(await get(OWNER), { text: '', revision: 2 });
  for (const role of ['anon', 'authenticated']) {
    await assert.rejects(as(role, OWNER, 'select * from public.invitation_contacts'), /permission denied/);
    await assert.rejects(as(role, OWNER, `select public.get_contacts('${OWNER}', '${slug}')`), /permission denied/);
    await assert.rejects(as(role, OWNER, `select public.save_contacts('${OWNER}', '${slug}', 'A', 0)`), /permission denied/);
  }
  await callAsServer(db, 'delete_invitation', { p_owner: OWNER, p_slug: slug });
  assert.equal(await get(OWNER), null);
  assert.equal((await db.query('select count(*)::int as n from public.invitation_contacts')).rows[0].n, 0);
});

test('ảnh riêng: riêng tư, kiểm chủ, thay thế có CAS, dọn file sau xoá và RLS', async () => {
  const slug = 'test-photos', first = 'aaaaaaaa-1111-4111-8111-111111111111', second = 'bbbbbbbb-2222-4222-8222-222222222222';
  await callAsServer(db, 'create_invitation', { p_owner: OWNER, p_slug: slug, p_theme: 'hop-nhan', p_palette: '', p_content: {}, p_published: false });
  const get = owner => callAsServer(db, 'get_photos', { p_owner: owner, p_slug: slug });
  const set = (owner, id, expected, slot = 'hero') => callAsServer(db, 'set_photo', { p_owner: owner, p_slug: slug, p_slot: slot, p_id: id, p_expected: expected });
  assert.deepEqual(await get(OWNER), []);
  assert.equal(await get(null), null);
  assert.equal((await set(OTHER, first, null)).status, 'not_found');
  assert.equal((await set(OWNER, first, null)).status, 'ok');
  assert.equal((await set(OWNER, second, null)).status, 'conflict');
  assert.equal((await get(OWNER))[0].id, first);
  await assert.rejects(set(OWNER, second, null, 'album-9'), /check constraint/);
  assert.equal((await set(OWNER, second, first)).status, 'ok');
  assert.ok((await callAsServer(db, 'pending_photo_cleanup', {})).includes(`${OWNER}/${first}.webp`));
  await db.query('update public.invitations set published = true where slug = $1', [slug]);
  assert.equal((await get(null))[0].id, second);
  assert.equal(await get(OTHER), null);
  for (const role of ['anon', 'authenticated']) {
    for (const table of ['invitation_photos', 'photo_cleanup']) await assert.rejects(as(role, OWNER, `select * from public.${table}`), /permission denied/);
    for (const sql of [`select public.get_photos('${OWNER}', '${slug}')`, `select public.set_photo('${OWNER}', '${slug}', 'hero', null, '${second}')`, 'select public.pending_photo_cleanup()', "select public.complete_photo_cleanup('{}')"])
      await assert.rejects(as(role, OWNER, sql), /permission denied/);
  }
  await callAsServer(db, 'delete_invitation', { p_owner: OWNER, p_slug: slug });
  assert.equal(await get(null), null);
  const pending = await callAsServer(db, 'pending_photo_cleanup', {});
  assert.ok(pending.includes(`${OWNER}/${second}.webp`));
  await callAsServer(db, 'complete_photo_cleanup', { p_keys: pending });
  assert.deepEqual(await callAsServer(db, 'pending_photo_cleanup', {}), []);
});

test('upload bị gián đoạn được dọn sau một giờ, ảnh đã gắn thì ra khỏi hàng đợi', async () => {
  const slug = 'test-pending-upload', id = 'cccccccc-3333-4333-8333-333333333333';
  await callAsServer(db, 'create_invitation', { p_owner: OWNER, p_slug: slug, p_theme: 'hop-nhan', p_palette: '', p_content: {}, p_published: false });
  const reserve = owner => callAsServer(db, 'reserve_photo_upload', { p_owner: owner, p_slug: slug, p_id: id });
  assert.equal(await reserve(OTHER), 'not_found');
  assert.equal(await reserve(OWNER), 'ok');
  assert.deepEqual(await callAsServer(db, 'pending_photo_cleanup', {}), []);
  await db.query("update public.photo_cleanup set available_at = now() - interval '1 hour'");
  assert.deepEqual(await callAsServer(db, 'pending_photo_cleanup', {}), [`${OWNER}/${id}.webp`]);
  assert.equal((await callAsServer(db, 'set_photo', { p_owner: OWNER, p_slug: slug, p_slot: 'hero', p_id: id, p_expected: null })).status, 'ok');
  assert.deepEqual(await callAsServer(db, 'pending_photo_cleanup', {}), []);
  await assert.rejects(as('authenticated', OWNER, `select public.reserve_photo_upload('${OWNER}', '${slug}', '${id}')`), /permission denied/);
  await callAsServer(db, 'delete_invitation', { p_owner: OWNER, p_slug: slug });
  await callAsServer(db, 'complete_photo_cleanup', { p_keys: [`${OWNER}/${id}.webp`] });
});

test('migration tạo bucket riêng tư khi môi trường có Storage', async () => {
  const existing = await createLocalDb(undefined, { upTo: '20261207' });
  try {
    await existing.exec('create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[])');
    await existing.exec(readFileSync(new URL('../supabase/migrations/20261207033705_anh_cuoi_va_danh_sach_gui_khach.sql', import.meta.url), 'utf8'));
    const [bucket] = (await existing.query('select id, public, file_size_limit::integer, allowed_mime_types from storage.buckets')).rows;
    assert.deepEqual(bucket, { id: 'wedding-photos', public: false, file_size_limit: 4194304, allowed_mime_types: ['image/webp'] });
  } finally { await existing.close(); }
});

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
  assert.deepEqual(await list('cua-toi'), []);
  assert.deepEqual(await rows('select name,message,hidden,consent from public.wishes'), [{name:'Chị Lan',message:'Trăm năm hạnh phúc',hidden:true,consent:false}]);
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
  call('create_invitation', { p_owner: owner, p_slug: slug, p_theme: 'gio-lanh', p_palette: '', p_content: content, p_published: published });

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
  assert.equal((await rows("select theme from public.invitations where slug = 'thiep-b-1'"))[0].theme, 'gio-lanh');
});

test('thiệp chưa công khai không lộ cho khách; sửa và công khai thì lộ đúng phần cần', async () => {
  assert.equal(await call('get_public_invitation', { p_slug: 'minh-truc' }), null);
  assert.equal(await wish('minh-truc', 'A', 'Chưa mở'), 'closed');
  assert.equal(await call('update_invitation', { p_owner: A, p_slug: 'minh-truc', p_theme: 'thap-ly', p_palette: 'x', p_content: { groom: { short: 'Mới' } }, p_published: true }), 'ok');
  assert.deepEqual(await call('get_public_invitation', { p_slug: 'minh-truc' }), { slug: 'minh-truc', theme: 'thap-ly', palette: 'x', content: { groom: { short: 'Mới' } }, accepting: true });
  await db.exec(`update public.invitations set content=content||'{"guestbook":true}' where slug='minh-truc'`);
  assert.equal(await call('send_wish',{p_slug:'minh-truc',p_name:'A',p_message:'Đã mở',p_consent:true}),'ok');
  assert.equal(await call('get_public_invitation', { p_slug: 'cua-toi' }), null); // thiệp cũ không có mẫu
  const mine = await call('list_my_invitations', { p_owner: A });
  assert.equal(mine.find(i => i.slug === 'minh-truc').wish_count, 1);
});

test('khách chưa đăng nhập và chủ thiệp không gọi được hàm tạo thiệp, không đọc nội dung thiệp người khác', async () => {
  for (const sql of [
    `select public.create_invitation('${A}', 'tu-tao', 'gio-lanh', '', '{}', true)`,
    `select public.update_invitation('${A}', 'minh-truc', 'gio-lanh', '', '{}', true)`,
    `select public.list_my_invitations('${A}')`, `select public.get_my_invitation('${A}', 'minh-truc')`,
    "select public.get_public_invitation('minh-truc')", 'select content from public.invitations',
  ]) await assert.rejects(as('anon', '', sql), /permission denied/, sql);
  await assert.rejects(as('authenticated', A, `select public.list_my_invitations('${B}')`), /permission denied/);
  assert.deepEqual((await as('authenticated', B, 'select slug from public.invitations')).rows, [{ slug: 'thiep-b-1' }]);
  await assert.rejects(as('authenticated', A, "update public.invitations set published = true where slug = 'thiep-b-1'"), /permission denied/);
});

test('nội dung thiệp phải là object và không quá lớn', async () => {
  await assert.rejects(make(B, 'qua-lon', false, { x: 'y'.repeat(13000) }), /check constraint/);
  await assert.rejects(call('create_invitation', { p_owner: B, p_slug: 'khong-obj', p_theme: 'gio-lanh', p_palette: '', p_content: '[]', p_published: false }), /check constraint/);
});

test('thiệp đầy mọi ô qua được kiểm tra thì database cũng nhận (jsonb nặng hơn JSON)', async () => {
  for (const [slug, c] of [['day-chu-viet', 'ệ'], ['day-emoji', '💍']]) {
    const s = n => c.repeat(n);
    const input = parseInvitationInput({
      slug, theme: 'gio-lanh', published: false, groom: s(30), bride: s(30), groomFull: s(60), brideFull: s(60), city: s(40), order: 'bride-first',
      events: Array(4).fill({ title: s(40), date: '2027-10-24T09:00', venue: s(80), address: s(120), lunar: s(40) }),
      families: ['Nhà trai', 'Nhà gái'].map(side => ({ side, father: s(40), mother: s(40), address: s(80) })),
      accounts: Array(2).fill({ bankCode: 'VCB', number: '0'.repeat(20), name: s(40) }),
      voice: 'trang-trong', music: 'binh-minh', rsvpLead: s(200), thanks: s(200),
    });
    assert.ok(input.ok, input.error);
    assert.equal(await make(B, slug, false, input.value.content), 'ok');
    const [{ n }] = await rows(`select pg_column_size(content) as n from public.invitations where slug = '${slug}'`);
    assert.ok(n <= 12000, String(n));
  }
  await db.exec("delete from public.invitations where slug in ('day-chu-viet', 'day-emoji')");
});

// ---- Chủ thiệp xem khách ----
test('chủ thiệp xem hồi âm và lời chúc (kể cả lời ẩn) của đúng thiệp mình', async () => {
  const own = await call('list_guests', { p_owner: A, p_slug: 'minh-truc' });
  assert.deepEqual(own.wishes.map(w => [w.name, w.message, w.hidden]), [['A', 'Đã mở', true]]);
  assert.deepEqual(own.rsvps, []);
  const rsvpSent = await callAsServer(db, 'submit_rsvp', { p_slug: 'minh-truc', p_guest_key: 'g1', p_name: 'Cô Hoa', p_attending: true, p_guests: 3, p_side: 'Nhà gái', p_events: 'Tiệc cưới', p_note: 'Ăn chay', p_wish: '' });
  assert.equal(rsvpSent, 'ok');
  const again = await call('list_guests', { p_owner: A, p_slug: 'minh-truc' });
  assert.deepEqual(again.rsvps.map(r => [r.name, r.attending, r.guests, r.side, r.events, r.note]), [['Cô Hoa', true, 3, 'Nhà gái', 'Tiệc cưới', 'Ăn chay']]);
  // thiệp của người khác, thiệp không có, chủ rỗng: đều null
  assert.equal(await call('list_guests', { p_owner: B, p_slug: 'minh-truc' }), null);
  assert.equal(await call('list_guests', { p_owner: A, p_slug: 'thiep-b-1' }), null);
  assert.equal(await call('list_guests', { p_owner: A, p_slug: 'khong-co' }), null);
  assert.equal(await call('list_guests', { p_owner: null, p_slug: 'cua-toi' }), null);
});

test('ẩn và hiện lời chúc: chỉ chủ thiệp, lời ẩn biến khỏi list_wishes công khai', async () => {
  const [{ id }] = (await call('list_guests', { p_owner: A, p_slug: 'minh-truc' })).wishes;
  assert.equal(await call('set_wish_hidden', { p_owner: B, p_slug: 'minh-truc', p_wish_id: id, p_hidden: true }), 'not_found');
  assert.equal(await call('set_wish_hidden', { p_owner: B, p_slug: 'thiep-b-1', p_wish_id: id, p_hidden: true }), 'not_found'); // đổi slug cũng không qua được
  assert.equal(await call('set_wish_hidden', { p_owner: A, p_slug: 'thiep-b-1', p_wish_id: id, p_hidden: true }), 'not_found');
  assert.equal(await call('set_wish_hidden', { p_owner: null, p_slug: 'minh-truc', p_wish_id: id, p_hidden: true }), 'not_found');
  assert.equal(await call('set_wish_hidden', { p_owner: A, p_slug: 'minh-truc', p_wish_id: 999999, p_hidden: true }), 'not_found');
  assert.deepEqual(await list('minh-truc'), []);
  assert.equal(await call('set_wish_hidden', { p_owner: A, p_slug: 'minh-truc', p_wish_id: id, p_hidden: false }), 'ok');
  assert.equal((await list('minh-truc')).length, 1);
  assert.equal(await call('set_wish_hidden', { p_owner: A, p_slug: 'minh-truc', p_wish_id: id, p_hidden: true }), 'ok');
  assert.deepEqual(await list('minh-truc'), []);
  assert.equal((await call('list_guests', { p_owner: A, p_slug: 'minh-truc' })).wishes[0].hidden, true);
  assert.equal(await call('set_wish_hidden', { p_owner: A, p_slug: 'minh-truc', p_wish_id: id, p_hidden: false }), 'ok');
  assert.equal((await list('minh-truc')).length, 1);
});

test('khách và chủ thiệp đăng nhập trực tiếp không gọi được hàm xem khách', async () => {
  for (const role of ['anon', 'authenticated'])
    for (const sql of [`select public.list_guests('${A}', 'minh-truc')`, `select public.set_wish_hidden('${A}', 'minh-truc', 1, true)`])
      await assert.rejects(as(role, A, sql), /permission denied/, `${role}: ${sql}`);
});

// ---- Tách nhận hồi âm khỏi công khai; xoá thiệp và lời chúc ----
const C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const save = (name, slug, published, accepting) =>
  call(name, { p_owner: C, p_slug: slug, p_theme: 'gio-lanh', p_palette: '', p_content: { x: 1 }, p_published: published, p_accepting: accepting });
const accepting = async slug => (await call('get_my_invitation', { p_owner: C, p_slug: slug })).accepting;

test('khoá nhận hồi âm mà thiệp vẫn công khai; không gửi p_accepting thì giữ lựa chọn đã lưu', async () => {
  await db.exec(`insert into auth.users (id) values ('${C}')`);
  assert.equal(await save('create_invitation', 'khoa-so', true, false), 'ok');
  assert.equal((await call('get_public_invitation', { p_slug: 'khoa-so' })).accepting, false);
  assert.equal(await wish('khoa-so', 'A', 'B'), 'closed');
  assert.equal(await rsvp({ p_slug: 'khoa-so' }), 'closed');
  assert.equal(await save('update_invitation', 'khoa-so', true, undefined), 'ok'); // mã cũ: 6 tham số
  assert.equal(await accepting('khoa-so'), false);
  assert.equal((await call('list_my_invitations', { p_owner: C }))[0].accepting, false);
  assert.equal(await save('update_invitation', 'khoa-so', true, true), 'ok');
  assert.equal(await rsvp({ p_slug: 'khoa-so', p_wish: 'Mừng' }), 'ok');
});

test('thiệp chưa công khai không nhận hồi âm dù đang bật nhận; công khai lên là nhận ngay', async () => {
  assert.equal(await save('create_invitation', 'ban-nhap', false, undefined), 'ok');
  assert.equal(await accepting('ban-nhap'), true);
  assert.equal(await rsvp({ p_slug: 'ban-nhap' }), 'closed');
  assert.equal(await wish('ban-nhap', 'A', 'B'), 'closed');
  assert.equal(await save('update_invitation', 'ban-nhap', true, undefined), 'ok');
  assert.equal(await wish('ban-nhap', 'A', 'B'), 'ok');
});

test('xoá vĩnh viễn lời chúc: chỉ chủ thiệp, đúng thiệp', async () => {
  const [{ id }] = (await call('list_guests', { p_owner: C, p_slug: 'khoa-so' })).wishes;
  for (const args of [{ p_owner: B, p_slug: 'khoa-so' }, { p_owner: B, p_slug: 'thiep-b-1' }, { p_owner: C, p_slug: 'ban-nhap' }, { p_owner: null, p_slug: 'khoa-so' }]) {
    assert.equal(await call('delete_wish', { ...args, p_wish_id: id }), 'not_found', JSON.stringify(args));
  }
  assert.equal(await call('delete_wish', { p_owner: C, p_slug: 'khoa-so', p_wish_id: id }), 'ok');
  assert.equal(await call('delete_wish', { p_owner: C, p_slug: 'khoa-so', p_wish_id: id }), 'not_found');
  assert.deepEqual(await list('khoa-so'), []);
});

test('xoá thiệp: chỉ chủ, kéo theo hồi âm và lời chúc, trả lại một chỗ trong hạn mức', async () => {
  for (let i = 3; i <= 5; i++) assert.equal(await save('create_invitation', `thiep-c-${i}`, false), 'ok');
  assert.equal(await save('create_invitation', 'thiep-c-6', false), 'limit_reached');
  await wish('ban-nhap', 'C', 'Sẽ bị xoá cùng thiệp');
  const count = async table => (await rows(`select count(*)::int as n from public.${table} t join public.invitations i on i.id = t.invitation_id where i.slug = 'khoa-so'`))[0].n;
  assert.ok(await count('rsvps'));
  const total = async () => (await rows('select (select count(*) from public.rsvps)::int as r, (select count(*) from public.wishes)::int as w'))[0];
  const before = await total();
  assert.equal(await call('delete_invitation', { p_owner: B, p_slug: 'khoa-so' }), 'not_found');
  assert.equal(await call('delete_invitation', { p_owner: null, p_slug: 'don-dap' }), 'not_found'); // thiệp không chủ
  assert.equal(await call('delete_invitation', { p_owner: C, p_slug: 'khoa-so' }), 'ok');
  assert.equal(await call('delete_invitation', { p_owner: C, p_slug: 'khoa-so' }), 'not_found');
  assert.deepEqual(await total(), { r: before.r - 1, w: before.w });
  assert.equal(await call('get_public_invitation', { p_slug: 'khoa-so' }), null);
  assert.equal(await save('create_invitation', 'thiep-c-6', false), 'ok');
});

test('khách và chủ thiệp đăng nhập trực tiếp không gọi được hàm lưu mới và hàm xoá', async () => {
  for (const role of ['anon', 'authenticated'])
    for (const sql of [
      `select public.create_invitation('${C}', 'tu-tao', 'gio-lanh', '', '{}', true, true)`,
      `select public.update_invitation('${C}', 'ban-nhap', 'gio-lanh', '', '{}', true, false)`,
      `select public.delete_invitation('${C}', 'ban-nhap')`, `select public.delete_wish('${C}', 'ban-nhap', 1)`,
    ]) await assert.rejects(as(role, C, sql), /permission denied/, `${role}: ${sql}`);
});

test('nâng cấp database đang chạy: bản nháp được mở lại nhận hồi âm, thiệp cũ không mẫu giữ nguyên', async () => {
  const old = await createLocalDb(undefined, { upTo: '20261203130820' });
  try {
    await old.exec(`
      insert into public.invitations (slug, theme, published, accepting) values ('nhap', 'gio-lanh', false, false), ('mo', 'gio-lanh', true, true);
      insert into public.invitations (slug, accepting) values ('cu-dong', false);
    `);
    const sql = readFileSync(new URL('../supabase/migrations/20261203130820_nhan_hoi_am_rieng_va_xoa.sql', import.meta.url), 'utf8');
    await old.exec(sql);
    assert.deepEqual((await old.query('select slug, accepting from public.invitations order by slug')).rows,
      [{ slug: 'cu-dong', accepting: false }, { slug: 'mo', accepting: true }, { slug: 'nhap', accepting: true }]);
  } finally {
    await old.close();
  }
});

test('đếm lượt xem ẩn danh và tạo/kích hoạt đơn hàng VietQR: kiểm đủ tiền, không kích hoạt hai lần', async () => {
  assert.equal(await call('create_invitation', { p_owner: B, p_slug: 'don-vietqr', p_theme: 'gio-lanh', p_palette: '', p_content: {}, p_published: true }), 'ok');
  await call('increment_invitation_view', { p_slug: 'don-vietqr' });
  await call('increment_invitation_view', { p_slug: 'don-vietqr' });
  await call('increment_invitation_view', { p_slug: 'ban-nhap' }); // chưa công khai không tăng

  const o1 = await call('create_order', { p_owner: B, p_slug: 'don-vietqr', p_amount: 199000, p_promo: '' });
  assert.equal(o1.status, 'ok');
  assert.match(o1.code, /^SH[A-Z0-9]{6}$/);
  // gọi lại cùng thiệp và số tiền trả lại cùng mã đơn pending
  const o2 = await call('create_order', { p_owner: B, p_slug: 'don-vietqr', p_amount: 199000, p_promo: '' });
  assert.equal(o2.code, o1.code);
  // chủ khác không tạo được đơn cho thiệp của B
  assert.equal((await call('create_order', { p_owner: C, p_slug: 'don-vietqr', p_amount: 199000, p_promo: '' })).status, 'not_found');

  // chuyển thiếu tiền bị từ chối; đủ tiền thì kích hoạt; gọi lại lần 2 trả already_paid
  const pending = await call('list_pending_orders', {});
  assert.ok(pending.some(o => o.code === o1.code && o.slug === 'don-vietqr'));
  assert.equal(await call('activate_order', { p_code: o1.code, p_paid_amount: 100000 }), 'underpaid');
  assert.equal(await call('activate_order', { p_code: o1.code, p_paid_amount: 199000 }), 'ok');
  assert.equal(await call('activate_order', { p_code: o1.code, p_paid_amount: 199000 }), 'already_paid');
  assert.equal((await call('list_pending_orders', {})).some(o => o.code === o1.code), false);
  assert.equal((await call('create_order', { p_owner: B, p_slug: 'don-vietqr', p_amount: 199000, p_promo: '' })).status, 'already_activated');

  const list = await call('list_my_invitations', { p_owner: B });
  const item = list.find(x => x.slug === 'don-vietqr');
  assert.equal(item.views_count, 2);
  assert.ok(item.activated_at);
});

test('khách và chủ thiệp không đọc trực tiếp bảng orders hoặc tự gọi hàm đơn hàng', async () => {
  for (const role of ['anon', 'authenticated'])
    for (const sql of [
      'select * from public.orders',
      `select public.create_order('${C}', 'don-vietqr', 199000, '')`,
      `select public.activate_order('SH000000', 199000)`,
      `select public.increment_invitation_view('don-vietqr')`,
      `select public.list_pending_orders()`,
    ]) await assert.rejects(as(role, C, sql), /permission denied/, `${role}: ${sql}`);
});

test('Photo library is private until assigned, with independent theme revisions', async () => {
  const slug='layout-test', id='ddaabbcc-1111-4111-8111-111111111111';
  await callAsServer(db,'create_invitation',{p_owner:OWNER,p_slug:slug,p_theme:'gio-lanh',p_palette:'',p_content:{},p_published:true});
  const layout=(owner,theme,data=null,revision=0)=>callAsServer(db,'photo_layout',{p_owner:owner,p_slug:slug,p_theme:theme,p_data:data,p_revision:revision});
  const photos=()=>callAsServer(db,'get_photos',{p_owner:null,p_slug:slug});
  await callAsServer(db,'set_photo',{p_owner:OWNER,p_slug:slug,p_slot:'library-'+id,p_id:id,p_expected:null});
  assert.deepEqual(await photos(),[]);
  const data={order:[id],roles:{}};
  assert.equal(await layout(OTHER,'gio-lanh',data),null);
  assert.equal(await layout(null,'gio-lanh',data),null);
  assert.equal((await layout(OWNER,'thu-tay',data)).revision,1);
  assert.deepEqual(await photos(),[]);
  assert.equal((await layout(OWNER,'gio-lanh',data)).revision,1);
  assert.equal((await layout(OWNER,'gio-lanh',data)).conflict,true);
  assert.equal((await photos())[0].id,id);
  assert.equal((await layout(OWNER,'gio-lanh',{order:[],roles:{}},1)).revision,2);
  assert.deepEqual(await photos(),[]);
  assert.deepEqual((await layout(OWNER,'thu-tay')).data,data);
});

test('nhạc riêng chỉ phát sau khi lưu đúng thiệp', async () => {
  const slug = 'test-audio';
  await callAsServer(db,'create_invitation',{p_owner:OWNER,p_slug:slug,p_theme:'hop-nhan',p_palette:'',p_content:{},p_published:false});
  const args = { p_owner:OWNER, p_slug:slug, p_id:OTHER };
  const stage = (opts={}) => callAsServer(db,'stage_music',{...args,p_audio:'AQI=',...opts});
  const read = p_owner => callAsServer(db,'read_music',{...args,p_owner});
  assert.equal(await stage({p_owner:OTHER}),false);
  assert.equal(await stage(),true);
  assert.equal(await read(OWNER),null);
  await db.exec(`update public.invitations set content='{"music":"upload-${OTHER}"}' where slug='test-audio'`);
  assert.equal(await read(OWNER),'AQI=');
  assert.equal(await read(OTHER),null);
  assert.equal(await read(null),null);
  await db.exec("update public.invitations set published=true where slug='test-audio'");
  assert.equal(await stage({p_audio:'AwQ='}),false);
  assert.equal(await stage({p_id:OWNER}),true);
  assert.equal(await read(null),'AQI=');
  await db.exec("update public.invitations set content='{}' where slug='test-audio'");
  assert.equal(await read(null),null);
});

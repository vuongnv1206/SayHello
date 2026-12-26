import { publishedSources, listThemeSources } from '../../theme-catalog.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calendarOptions, toStr, countdown, parseInvitationInput, buildInviteData, buildContext, renderDocument, MUSIC_TRACKS, MAX_CONTENT_BYTES } from '../src/index.js';
import { fitsContent } from '../src/invite-input.js';

const body = {
  slug: 'Minh-Truc', theme: 'gio-lanh', palette: '', published: true, groom: '  Nhật   Minh ', bride: 'Thanh Trúc', city: 'Huế',
  events: [{ title: 'Lễ thành hôn', date: '2027-10-24T09:00', venue: 'Tư gia', address: '12 Lê Lợi' }, { title: 'Tiệc cưới', date: '2027-10-24T17:30', venue: 'Nhà hàng' }],
  main: 1, accounts: [{ who: 'Cô dâu', bankCode: 'VCB', number: '0000000000', name: 'Huỳnh Thanh Trúc' }, { who: 'Chú rể', number: '', name: '' }],
};

test('mốc đếm ngược độc lập với ngày chính và chỉ nhận một buổi', () => {
  const theme = { id: 't', voice: 'trang-trong', scenes: [], defaults: {} };
  for (const flag of [true, 'true', false]) {
    const { value } = parseInvitationInput({ ...body, events: body.events.map(e => ({ ...e, countdown: flag })) });
    const ctx = buildContext(theme, buildInviteData({}, value.content, value.slug));
    assert.equal(ctx.date, '2027-10-24T17:30:00+07:00');
    assert.equal(ctx.events.filter(e => e.countdown).length, flag === true ? 1 : 0);
    const target = flag === true ? ctx.events[0].date : ctx.date;
    assert.ok(toStr(countdown(ctx)).includes('data-target="' + target + '"'));
  }
});

test('thiệp hợp lệ được chuẩn hoá', () => {
  const { ok, value } = parseInvitationInput(body);
  assert.ok(ok);
  assert.equal(value.slug, 'minh-truc');
  assert.equal(value.content.groom.short, 'Nhật Minh');
  assert.equal(value.content.date, '2027-10-24T17:30:00+07:00');
  assert.deepEqual(value.content.events.map(e => !!e.main), [false, true]);
  assert.deepEqual(value.content.accounts, [{ who: 'Cô dâu', bank: 'Vietcombank', bankCode: 'VCB', number: '0000000000', name: 'HUYNH THANH TRUC' }]);
});

test('từ chối dữ liệu sai', () => {
  const bad = patch => parseInvitationInput({ ...body, ...patch });
  assert.equal(bad({ slug: 'ab' }).ok, false);
  assert.equal(bad({ slug: 'có dấu' }).ok, false);
  assert.equal(bad({ groom: '' }).ok, false);
  assert.equal(bad({ events: [] }).ok, false);
  assert.equal(bad({ events: Array(5).fill(body.events[0]) }).ok, false);
  assert.equal(bad({ events: [{ ...body.events[0], date: '2027-02-30T09:00' }] }).ok, false);
  assert.equal(bad({ events: [{ ...body.events[0], date: 'mai' }] }).ok, false);
  assert.equal(bad({ accounts: [{ bankCode: 'XXX', number: '123456', name: 'A' }] }).ok, false);
  assert.equal(bad({ accounts: [{ bankCode: 'VCB', number: '12ab', name: 'A' }] }).ok, false);
  assert.equal(parseInvitationInput(null).ok, false);
});

test('ghép lên mẫu: bỏ người thân và lời của thiệp demo, trỏ hồi âm về thiệp', () => {
  const { value } = parseInvitationInput(body);
  const data = buildInviteData({ families: [{ side: 'x' }], images: { hero: 'a.jpg' }, guestGroups: [{ id: 'a' }] }, value.content, value.slug);
  assert.deepEqual([data.families, data.guestGroups, data.images.hero], [[], [], 'a.jpg']);
  assert.equal(data.slug, 'minh-truc');
  assert.equal(data.apiUrl, '/api/thiep');
  assert.equal(data.places.length, 2);
});

const full = {
  ...body, order: 'bride-first', groomFull: 'Đoàn Nhật Minh', brideFull: 'Huỳnh Thị Thanh Trúc',
  events: [{ ...body.events[0], lunar: 'Nhằm ngày 25 tháng 9 năm Đinh Mùi' }, body.events[1]],
  families: [{ side: 'Nhà trai', father: 'Ông Đoàn Quang Hải', mother: 'Bà Tôn Nữ Minh Tâm', address: 'Phường Vỹ Dạ' }, { side: 'Nhà gái', father: 'Huỳnh Văn Phước', mother: '', address: '' }],
  voice: 'than-mat', music: 'dao-buoc', rsvpLead: 'Bạn báo sớm giúp hai đứa nhé.', thanks: 'Cảm ơn cả nhà đã thương hai đứa.',
};

test('trường tuỳ chọn: họ tên, thứ tự, hai gia đình, âm lịch, giọng, nhạc và lời riêng', () => {
  const { ok, value, error } = parseInvitationInput(full);
  assert.ok(ok, error);
  const c = value.content;
  assert.deepEqual([c.groom, c.bride], [{ short: 'Nhật Minh', full: 'Đoàn Nhật Minh' }, { short: 'Thanh Trúc', full: 'Huỳnh Thị Thanh Trúc' }]);
  assert.equal(c.order, 'bride-first');
  // nhà gái đứng trước khi cô dâu đứng trước; danh xưng gõ thừa được bỏ vì mẫu tự thêm
  assert.deepEqual(c.families, [{ side: 'Nhà gái', father: 'Huỳnh Văn Phước', mother: '', address: '' }, { side: 'Nhà trai', father: 'Đoàn Quang Hải', mother: 'Tôn Nữ Minh Tâm', address: 'Phường Vỹ Dạ' }]);
  assert.deepEqual(c.events.map(e => e.lunar), ['Nhằm ngày 25 tháng 9 năm Đinh Mùi', undefined]);
  assert.deepEqual([c.voice, c.music, c.texts], ['than-mat', 'dao-buoc', { rsvpLead: full.rsvpLead, thanks: full.thanks }]);
});

test('bỏ trống trường tuỳ chọn thì nội dung lưu như trước', () => {
  const { value } = parseInvitationInput({ ...body, order: 'groom-first', groomFull: ' ', families: [{ side: 'Nhà trai', father: '' }], voice: '', music: '', rsvpLead: '', thanks: '' });
  assert.deepEqual(Object.keys(value.content).sort(), ['accounts', 'bride', 'city', 'date', 'events', 'groom']);
  assert.deepEqual(value.content.groom, { short: 'Nhật Minh', full: 'Nhật Minh' });
});

test('trường tuỳ chọn: cắt theo giới hạn, từ chối giá trị lạ, không dính __proto__', () => {
  const { value } = parseInvitationInput({
    ...body, groomFull: 'a'.repeat(99), rsvpLead: 'b'.repeat(999), thanks: 'c'.repeat(999), order: '__proto__',
    events: [{ ...body.events[0], lunar: 'd'.repeat(99) }],
    families: [{ side: '__proto__', father: 'x' }, { side: 'Nhà trai', father: 'e'.repeat(99), mother: 'f'.repeat(99), address: 'g'.repeat(999) }, { side: 'Nhà trai', father: 'trùng' }, null],
  });
  const c = value.content;
  assert.deepEqual([c.groom.full.length, c.texts.rsvpLead.length, c.texts.thanks.length, c.events[0].lunar.length], [60, 200, 200, 40]);
  assert.equal(c.order, undefined);
  assert.equal(c.families.length, 1);
  assert.equal(c.families[0].father.length + c.families[0].mother.length + c.families[0].address.length, 160);
  for (const patch of [{ voice: '__proto__' }, { voice: 'suong-sa' }, { music: '__proto__' }, { music: 'https://x.vn/a.mp3' }]) {
    assert.equal(parseInvitationInput({ ...body, ...patch }).ok, false, JSON.stringify(patch));
  }
  const evil = parseInvitationInput(JSON.parse('{"__proto__":{"voice":"x"},"slug":"abc","groom":"A","bride":"B","events":[{"title":"L","date":"2027-10-24T09:00","venue":"V"}]}'));
  assert.ok(evil.ok);
  assert.equal(evil.value.content.voice, undefined);
  assert.equal(parseInvitationInput({ ...body, groomFull: 'A\ud800B' }).value.content.groom.full, 'AB'); // nửa cặp thay thế làm Postgres từ chối
  const withStart = parseInvitationInput({ ...body, music: 'binh-minh', musicStart: 45 });
  assert.ok(withStart.ok);
  assert.equal(withStart.value.content.musicStart, 45);
  assert.equal(buildInviteData({}, withStart.value.content, 'abc').musicStart, 45);
});

// Mọi trường đầy tối đa, mỗi ký tự chiếm `unit` byte trong JSON
const maxBody = c => {
  const s = n => c.repeat(n);
  return {
    ...body, groom: s(30), bride: s(30), groomFull: s(60), brideFull: s(60), city: s(40), order: 'bride-first',
    events: Array(4).fill({ title: s(40), date: '2027-10-24T09:00', venue: s(80), address: s(120), lunar: s(40) }),
    families: ['Nhà trai', 'Nhà gái'].map(side => ({ side, father: s(40), mother: s(40), address: s(80) })),
    accounts: Array(2).fill({ bankCode: 'VCB', number: '0'.repeat(20), name: s(40) }),
    voice: 'trang-trong', music: 'binh-minh', rsvpLead: s(200), thanks: s(200),
  };
};
const bytes = value => new TextEncoder().encode(JSON.stringify(value)).length;

test('trần dung lượng: mọi ô đầy tối đa vẫn dưới 9800 byte UTF-8; nội dung vượt trần bị chặn', () => {
  for (const c of ['ệ', '💍']) {
    const result = parseInvitationInput(maxBody(c));
    assert.ok(result.ok, result.error);
    assert.ok(bytes(result.value.content) <= MAX_CONTENT_BYTES, `${c}: ${bytes(result.value.content)}`);
  }
  // đo theo byte, không theo số ký tự: {"x":"…"} chiếm 8 byte cộng phần chữ
  assert.equal(fitsContent({ x: 'a'.repeat(MAX_CONTENT_BYTES - 8) }), true);
  assert.equal(fitsContent({ x: 'a'.repeat(MAX_CONTENT_BYTES - 7) }), false);
  assert.equal(fitsContent({ x: 'ệ'.repeat(3300) }), false);
});

test('ghép lên mẫu: giọng, nhạc, lời riêng; thiệp lưu trước đây giữ nguyên mặc định của mẫu', () => {
  const demo = { music: '/assets/music/hop-nhac.mp3', texts: { thanks: 'mẫu' }, order: 'bride-first' };
  const old = buildInviteData(demo, parseInvitationInput(body).value.content, 'abc');
  assert.deepEqual([old.music, old.texts, old.order, old.voice, old.families], [demo.music, demo.texts, 'groom-first', undefined, []]);
  const { content } = parseInvitationInput(full).value;
  const data = buildInviteData(demo, content, 'abc');
  assert.deepEqual([data.order, data.voice, data.music, data.families.length], ['bride-first', 'than-mat', '/assets/music/dao-buoc.mp3', 2]);
  assert.deepEqual(data.texts, { thanks: 'mẫu', rsvpLead: full.rsvpLead, thanksCustom: full.thanks });
  assert.equal(buildInviteData(demo, { ...content, music: 'off' }, 'abc').music, '');
});

test('invite.voice hợp lệ ghi đè theme.voice cả khi dựng HTML lẫn trong dữ liệu gửi trình duyệt', () => {
  const theme = { id: 't', voice: 'trang-trong', scenes: [], defaults: {} };
  const invite = { groom: { short: 'A' }, bride: { short: 'B' }, date: '2027-10-24T09:00:00+07:00' };
  assert.equal(buildContext(theme, { ...invite, voice: 'than-mat' }).say('guest'), 'bạn');
  for (const voice of [undefined, '__proto__', 'la']) assert.equal(buildContext(theme, { ...invite, voice }).say('guest'), 'quý khách');
  assert.match(renderDocument(theme, { ...invite, voice: 'than-mat' }), /"voice":"than-mat"/);
  assert.match(renderDocument(theme, invite), /"voice":"trang-trong"/);
});

test('mọi mẫu hiện đủ họ tên, hai gia đình, âm lịch, nhạc, lời riêng và thứ tự nhà gái trước', async () => {
  const root = new URL('../../themes/', import.meta.url);
  const { content } = parseInvitationInput(full).value;
  for (const {id, entry} of listThemeSources()) {
    const theme = (await import(new URL(`${id}/${entry}`, root))).default;
    const demo = JSON.parse(readFileSync(new URL(`${id}/demo.json`, root), 'utf8'));
    const page = renderDocument(theme, buildInviteData(demo, content, 'abc'), { assetBase: `/_e/themes/${id}/` });
    const text = page.slice(page.indexOf('<body'), page.indexOf('<script type="application/json"'));
    for (const part of ['Đoàn Nhật Minh', 'Huỳnh Thị Thanh Trúc', 'Đoàn Quang Hải', 'Tôn Nữ Minh Tâm', 'Huỳnh Văn Phước', 'Nhằm ngày 25 tháng 9 năm Đinh Mùi', '/assets/music/dao-buoc.mp3', full.rsvpLead, full.thanks]) {
      assert.ok(text.includes(part), `${id}: thiếu ${part}`);
    }
    assert.ok(text.indexOf('Huỳnh Văn Phước') < text.indexOf('Đoàn Quang Hải'), `${id}: nhà gái đứng trước`);
    assert.doesNotMatch(text, /Ông (<b>)?Ông|ông ông|bà bà|undefined/i, id);
  }
  for (const [id] of MUSIC_TRACKS) assert.ok(readFileSync(new URL(`../../../apps/web/public/assets/music/${id}.mp3`, import.meta.url)).length, id);
});

test('accepting tách khỏi published: không gửi thì để trống, để database giữ lựa chọn cũ', () => {
  const of = patch => parseInvitationInput({ ...body, ...patch }).value;
  assert.equal(of({}).accepting, undefined);
  assert.equal(of({ accepting: 'false' }).accepting, undefined);
  assert.deepEqual([of({ accepting: false }).accepting, of({ accepting: false }).published, of({ accepting: true, published: false }).accepting], [false, true, true]);
  assert.equal(of({ accepting: false }).content.accepting, undefined);
});

test('thiệp đã khoá hồi âm: form báo ngay trên trang, dữ liệu trình duyệt biết; địa điểm và mừng cưới còn nguyên', async () => {
  const theme = (await import('../../themes/gio-lanh/premium/theme.js')).default;
  const demo = JSON.parse(readFileSync(new URL('../../themes/gio-lanh/demo.json', import.meta.url), 'utf8'));
  const { content } = parseInvitationInput(body).value;
  const page = options => renderDocument(theme, buildInviteData(demo, content, 'abc', options));
  for (const open of [page(), page({ accepting: true })]) {
    assert.match(open, /"accepting":true/);
    assert.doesNotMatch(open, /is-closed|ngừng nhận hồi âm/);
  }
  const closed = page({ accepting: false });
  assert.match(closed, /"accepting":false/);
  const forms = closed.match(/<form class="sh-form [^"]*" data-sh="(rsvp|wish)"/g);
  assert.ok(forms.length >= 2);
  assert.ok(forms.every(f => f.includes('is-closed')), forms.join('\n'));
  assert.equal(closed.match(/class="sh-closed"[^>]*>Thiệp đã ngừng nhận hồi âm mới\./g).length, forms.length + 1); // thêm một ở Thông tin nhanh
  assert.doesNotMatch(closed, /class="sh-btn" href="#xac-nhan"/);
  for (const kept of ['Chỉ đường', 'img.vietqr.io', 'Nhà hàng']) assert.ok(closed.includes(kept), kept);
});

test('kiểu hiệu ứng và kiểu xuất hiện: lưu khi hợp lệ, bỏ khi mặc định, từ chối khi lạ', () => {
  const ok = patch => parseInvitationInput({ ...body, ...patch });
  const r = ok({ fxPreset: 'anh-sao', revealStyle: 'truot-len' });
  assert.ok(r.ok);
  assert.equal(r.value.content.fxPreset, 'anh-sao');
  assert.equal(r.value.content.revealStyle, 'truot-len');
  const mac = ok({ fxPreset: 'auto', revealStyle: 'auto' });
  assert.ok(!('fxPreset' in mac.value.content) && !('revealStyle' in mac.value.content));
  assert.equal(ok({ revealStyle: 'bay-loan' }).ok, false);
  assert.equal(ok({ fxPreset: 'bay-loan' }).ok, false);
});

test('kiểu xuất hiện đi tới data-reveal trong tài liệu thiệp', async () => {
  const theme = (await import('../../themes/gio-lanh/premium/theme.js')).default;
  const demo = JSON.parse(readFileSync(new URL('../../themes/gio-lanh/demo.json', import.meta.url), 'utf8'));
  const html = renderDocument(theme, { ...demo, revealStyle: 'phong-nhe' });
  assert.match(html, /data-reveal="phong-nhe"/);
  assert.doesNotMatch(renderDocument(theme, { ...demo, revealStyle: 'auto' }), /data-reveal=/);
});

test('section layout is constrained to the selected theme and survives publication', async () => {
  const sectionLayout = ['hide:bia', 'hide:lich', 'hide:rsvp', 'hide:album', 'hide:album', 'swap:chuyen', 'swap:bia'];
  const { value } = parseInvitationInput({ ...body, theme: 'stitch', sectionLayout });
  assert.deepEqual(value.content.sectionLayout, ['hide:album', 'swap:chuyen']);
  assert.equal(parseInvitationInput({ ...body, sectionLayout }).value.content.sectionLayout, undefined);
  const theme = (await import('../../themes/stitch/basic/theme.js')).default;
  const data = buildInviteData({}, value.content, 'test');
  data.images = { hero: 'images/a.jpg', album: ['images/b.jpg'] };
  data.story = [{ title: 'Kỷ niệm', text: 'Ngày đầu' }];
  const output = renderDocument(theme, data);
  assert.doesNotMatch(output, /data-scene="album"|data-hidden-scene|data-edit-optional/);
  assert.match(output, /data-scene="lich"/);
  const order = sectionLayout => [...renderDocument(theme, { ...data, sectionLayout }).matchAll(/data-scene="(album|chuyen)"/g)].map(m => m[1]);
  assert.deepEqual(order(['swap:chuyen']), ['album', 'chuyen']);
  assert.deepEqual(order([]), ['chuyen', 'album']);
});

async function publishedInvites() {
  const { STANDARD_THEMES, STANDARD_DEMOS } = await import('../../standard-kit/src/index.js');
  const entries = Object.entries(STANDARD_THEMES).map(([id, theme]) => ({ id, theme, demo: STANDARD_DEMOS[id] }));
  for (const {id, family, entry, demoFile} of publishedSources()) {
    const root = new URL('../../themes/' + family + '/', import.meta.url);
    const theme = (await import(new URL(entry, root))).default;
    const demo = JSON.parse(readFileSync(new URL(demoFile, root), 'utf8'));
    entries.push({id,theme,demo});
  }
  return entries;
}

test('chỉ nhận đường dẫn Maps và không nhúng bản đồ trên các mẫu', async () => {
  const events = body.events.map((e, i) => ({ ...e, mapLink: 'https://maps.app.goo.gl/Place' + i }));
  for (const mapLink of ['javascript:alert(1)', 'https://google.com.evil/maps', 'https://maps.app.goo.gl@evil.com/a','https://www.google.com/url?q=x', 'https://www.google.com/maps/embed']) {
    assert.equal(parseInvitationInput({ ...body, events: [{ ...events[0], mapLink }], main: 0 }).ok, false);
  }
  const { content } = parseInvitationInput({ ...body, events }).value;
  const problems = [];
  for (const {id, theme, demo} of await publishedInvites()) {
    const page = renderDocument(theme, buildInviteData(demo, content, 'abc'));
    assert.doesNotMatch(page, /output=embed|<iframe[^>]+google[^>]+maps/i, id);
    if (!theme.features.map || theme.features.map === 'off') continue;
    const links = [...page.matchAll(/href="(https:\/\/(?:maps.app.goo.gl|www.google.com\/maps)[^"]+)"/g)].map(m => m[1]);
    if (!events.every(e => links.includes(e.mapLink)) || links.some(link => !events.some(e => e.mapLink === link))) problems.push([id,links]);
  }
  assert.deepEqual(problems, []);
});

test('mốc giờ riêng từng buổi, kiểm tra giờ, sắp xếp và escape trên thiệp', async () => {
  const parse = milestones => parseInvitationInput({ ...body, events: [{ ...body.events[0], milestones }, body.events[1]] });
  for (const time of ['25:30','12:60','-1:00','9:30']) assert.equal(parse([{ time, label: 'Đón khách' }]).ok, false);
  assert.equal(parse([{ time: '09:30', label: '  ' }]).ok, false);
  const { content } = parse([{ time: '10:15', label: 'Nghi lễ <img>' }, { time: '08:30', label: 'Đón khách sớm' }]).value;
  assert.equal(content.date, '2027-10-24T17:30:00+07:00');
  assert.equal(content.events[1].milestones, undefined);
  const inline = [];
  for (const {id, theme, demo} of await publishedInvites()) {
    const page = renderDocument(theme, buildInviteData(demo, content, 'abc'));
    if (id === 'tin-hy') {
      assert.doesNotMatch(page, /class="sh-milestones"/);
      continue;
    }
    const quick = page.split('class="sh-quick-events"')[1]?.split('</ul>')[0] || '';
    assert.match(quick, /08:30.*Đón khách sớm.*10:15.*Nghi lễ &lt;img&gt;/s, id);
    assert.equal(quick.split('class="sh-milestones"').length, 2, id);
    if (page.split('id="sh-quick"')[0].includes('class="sh-milestones"')) inline.push(id);
  }
  for (const id of ['stitch','heritage','korean']) assert.ok(inline.includes(id), id);
});

test('tùy chỉnh lịch chỉ ẩn thành phần mẫu hỗ trợ, giữ ngày và địa điểm', async () => {
  const markers = { countdown: 'data-sh="countdown"', calendar: 'class="sh-cal ', lunar: 'Nhằm ngày thử' };
  const events = body.events.map(e => ({ ...e, lunar: markers.lunar }));
  const all = Object.keys(markers).map(part => 'omit:' + part);
  const checked = [];
  for (const {id, theme, demo} of await publishedInvites()) {
    const parts = calendarOptions(id);
    const parse = sectionLayout => parseInvitationInput({ ...body, events, theme: id, sectionLayout }).value.content;
    const hidden = parse(all);
    assert.deepEqual(hidden.sectionLayout || [], parts.map(part => 'omit:' + part), id);
    if (!parts.length) continue;
    checked.push(id);
    const render = content => renderDocument(theme, buildInviteData(demo, content, 'abc')).split('<script type="application/json"')[0];
    const initial = render(parse([]));
    const minimal = render(hidden);
    for (const part of parts) {
      assert.ok(initial.includes(markers[part]), id + ' missing ' + part);
      assert.ok(!minimal.includes(markers[part]), id + ' still has ' + part);
    }
    assert.ok(minimal.includes('Nhà hàng') && minimal.includes('17:30'), id);
    assert.equal(hidden.events[1].lunar, markers.lunar);
  }
  assert.ok(checked.includes('stitch'));
});

test('một bên có người đại diện và thứ bậc, không tự thêm danh xưng cha mẹ', async () => {
  const families = [{ side: 'Nhà gái', representative: 'Đại diện: Dì Mai <An>', rank: 'Trưởng nữ' }];
  const {content} = parseInvitationInput({ ...body, families, order: 'bride-first' }).value;
  assert.equal(content.families.length, 1);
  assert.equal(content.families[0].representative, 'Dì Mai <An>');
  const missing = [];
  for (const {id, theme, demo} of await publishedInvites()) {
    const page = renderDocument(theme, buildInviteData(demo, content, 'abc'));
    const text = page.slice(page.indexOf('<body'), page.indexOf('<script type="application/json"'));
    if (!text.includes('Đại diện · Dì Mai &lt;An&gt;') || !text.includes('Trưởng nữ')) missing.push(id);
    assert.doesNotMatch(text, /Ông Dì Mai|Bà Dì Mai|Dì Mai <An>/, id);
  }
  assert.deepEqual(missing, []);
});

test('người mời, giọng văn và lời tự viết độc lập', () => {
  const theme = { id: 'stitch', voice: 'than-mat', scenes: [], defaults: {} };
  function make(patch) {
    const { value } = parseInvitationInput({ ...body, wording: {host:'bride',region:'south'}, ...patch });
    return buildContext(theme, buildInviteData({}, value.content, 'abc'));
  }
  const formal = make({voice:'trang-trong'});
  assert.equal(formal.invitation.greeting, 'Gia đình nhà gái trân trọng kính mời');
  assert.match(formal.invitation.ending, /nâng ly/);
  assert.match(formal.texts.rsvpLead, /gia đình nhà gái/);
  assert.equal(make({}).invitation.greeting, 'Gia đình nhà gái thân mời');
  const custom = make({rsvpLead:'Xác nhận nhé',thanks:'Cảm ơn nhiều'});
  assert.equal(custom.texts.rsvpLead,'Xác nhận nhé');
  assert.equal(custom.texts.thanksCustom,'Cảm ơn nhiều');
  assert.equal(make({wording:{host:'__proto__',region:'invalid'}}).invitation,null);
});

test('người mời xuất hiện trong thân thiệp, độc lập với bìa và thông tin nhanh', async () => {
  for (const {id, theme, demo} of await publishedInvites()) {
    const { content } = parseInvitationInput({ ...body, theme:id, voice:'trang-trong',
      thanks:'Cảm ơn riêng', rsvpLead:'Hẹn riêng',
      wording:{host:'bride', region:'south'} }).value;
    if (id === 'tin-hy') {
      assert.equal(content.wording, undefined);
      continue;
    }
    const page = renderDocument(theme, buildInviteData(demo, content, 'abc'));
    const scenes = page.slice(page.indexOf('<section'), page.indexOf('class="sh-quick-btn"'));
    assert.ok(scenes.includes('Gia đình nhà gái trân trọng kính mời'), id);
    assert.ok(scenes.includes('Cảm ơn riêng'), id + ' thiếu cảm ơn');
    assert.ok(scenes.includes('Hẹn riêng'), id + ' thiếu lời xác nhận');
  }
});

test('đổi giọng giữ chủ thể theo mẫu hoặc case, ưu tiên lựa chọn và câu tự viết', () => {
  const theme = { id:'sample', voice:'than-mat', defaults:{}, topics:[{id:'classic',host:'families'},{id:'blue'}] };
  const make = (topic, patch = {}) => {
    const {content} = parseInvitationInput({...body, voice:'trang-trong', rsvpLead:'Hẹn gặp cả nhà', ...patch}).value;
    return buildContext(theme, buildInviteData({}, content, 'abc'), {topic});
  };
  assert.equal(make('classic').invitation.greeting,'Hai gia đình trân trọng kính mời');
  assert.equal(make('blue').invitation.greeting,'Chúng tôi trân trọng kính mời');
  assert.equal(make('classic',{wording:{host:'bride'}}).invitation.greeting,'Gia đình nhà gái trân trọng kính mời');
  assert.equal(make('blue').texts.rsvpLead,'Hẹn gặp cả nhà');
  assert.equal(make('classic',{voice:''}).invitation,null);
});

test('music preferences are bounded and disabled tracks carry no playback settings', () => {
  const input = { ...body, music:'dao-buoc', musicStart:7, musicOptions:{end:15,volume:0,fade:false,loop:false} };
  const read = patch => parseInvitationInput({...input,...patch}).value.content;
  assert.deepEqual(buildInviteData({},read({}),'abc').musicOptions,input.musicOptions);
  assert.deepEqual(read({musicOptions:{end:7,volume:110,loop:'false'}}).musicOptions,{end:0,volume:100,fade:true,loop:true});
  assert.deepEqual(read({musicOptions:{end:1000,volume:'90'}}).musicOptions,{end:0,volume:60,fade:true,loop:true});
  assert.equal(read({music:'off'}).musicOptions,undefined);
  assert.equal(read({music:'off'}).musicStart,undefined);
});

test("wedding video accepts supported sources and limits poster roles", () => {
  for (const video of ["https://youtu.be/abcdefghijk", "https://vimeo.com/1234", "https://example.org/our.mp4?x=1", "https://example.org/our.webm"]) {
    const parsed = parseInvitationInput({...body,video,videoPoster:"thanks"});
    assert.equal(parsed.ok,true);
    const data = buildInviteData({},parsed.value.content,'abc');
    assert.equal(data.video,video);
    assert.equal(data.videoPoster,"thanks");
  }
  for (const video of ["http://example.org/f.mp4","javascript:void(0)","https://vimeo.com/not-video","https://youtube.com/watch?v=oops","https://example.org/file.html"]) {
    assert.equal(parseInvitationInput({...body,video}).ok,false);
  }
  assert.equal(parseInvitationInput({...body,video:"https://example.org/a.mp4",videoPoster:"unlisted"}).value.content.videoPoster,"hero");
});

test('giữ xuống dòng lời cảm ơn và RSVP, lọc ký tự điều khiển và giới hạn tổng', () => {
  const { content } = parseInvitationInput({ ...full,
    thanks: '  Hẹn gặp\r\n  bạn\u0000 nhé! ', rsvpLead: 'A\n' + '🍀'.repeat(210) }).value;
  assert.equal(content.texts.thanks, 'Hẹn gặp\nbạn nhé!');
  assert.equal(content.texts.rsvpLead, 'A\n' + '🍀'.repeat(198));
});

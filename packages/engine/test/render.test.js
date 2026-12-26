import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defineTheme, renderDocument, buildContext, graphemes, html, toStr, plain, qrUrl, pickMotion, measureFps, bindContextLoss, fmt, VOICES, rsvpForm } from '../src/index.js';

const invite = {
  slug: 'thu', date: '2027-11-20T18:00:00+07:00', city: 'Hà Nội',
  groom: { short: 'Gia Huy' }, bride: { short: 'Khánh Linh' },
  events: [{ title: 'Lễ Vu Quy', date: '2027-11-20T08:30:00+07:00' }, { title: 'Tiệc Cưới', date: '2027-11-20T18:00:00+07:00', main: true, venue: 'Nhà hàng A' }],
  places: [{ label: 'Tiệc', address: 'Số 1 phố B' }],
  images: { hero: 'images/a.jpg', album: ['images/b.jpg'] },
};
const theme = defineTheme({
  id: 'thu-nghiem', name: 'Thử', version: '1.0.0',
  scenes: [
    { id: 'bia', kind: 'gate', render: ctx => ctx.html`<h1>${ctx.names.pair}</h1><p>Gửi ${ctx.guest()}</p>` },
    { id: 've', provides: ['when', 'where', 'rsvp'], render: ctx => ctx.html`<p>${ctx.main.title}</p><img src="${ctx.img('hero')}">` },
  ],
});

test('graphemes giữ nguyên dấu tiếng Việt kể cả dạng tổ hợp (NFD)', () => {
  assert.deepEqual(graphemes('Khánh'.normalize('NFD')), ['K', 'h', 'á', 'n', 'h']);
  assert.equal(graphemes('Ngọc Ánh').length, 8);
});

test('html`` thoát ký tự của dữ liệu khách nhập', () => {
  assert.equal(toStr(html`<p>${'<script>alert(1)</script>'}</p>`), '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>');
});

test('dữ liệu nhúng trong <script> không thoát ra được khỏi thẻ', async () => {
  const { jsonScript } = await import('../src/html.js');
  const out = toStr(jsonScript({ slug: '</script><script>alert(1)</script>' }));
  assert.doesNotMatch(out, /<\/script>/i);
  assert.equal(JSON.parse(out).slug, '</script><script>alert(1)</script>');
  const doc = renderDocument(theme, { ...invite, slug: '</script><img src=x onerror=alert(1)>' });
  assert.equal((doc.match(/<\/script>/g) || []).length, (doc.match(/<script/g) || []).length);
});

test('fmt đọc giờ ghi trong chuỗi, không đổi theo múi giờ máy chủ', () => {
  assert.equal(fmt.time('2027-11-20T18:00:00+07:00'), '18:00');
  assert.equal(fmt.long('2027-11-20T18:00:00+07:00'), 'Thứ Bảy · 20 tháng 11 năm 2027');
});

test('buildContext: thứ tự tên, ảnh tuyệt đối, buổi lễ chính, link lịch', () => {
  const ctx = buildContext(theme, { ...invite, order: 'bride-first' }, { assetBase: '/demo/' });
  assert.equal(ctx.names.pair, 'Khánh Linh & Gia Huy');
  assert.equal(ctx.img('hero'), '/demo/images/a.jpg');
  assert.equal(ctx.img('groom', 0), '/demo/images/b.jpg'); // thiếu ô thì lấy album
  assert.equal(ctx.main.title, 'Tiệc Cưới');
  assert.match(ctx.events[0].gcal, /^https:\/\/calendar\.google\.com\//);
  assert.throws(() => buildContext(theme, { groom: {} }), /Thiếu tên/);
});

test('renderDocument: trang đủ, có bìa khoá cuộn, Thông tin nhanh, import map, không lộ dữ liệu thừa', () => {
  const doc = renderDocument(theme, { ...invite, groom: { short: 'Gia <b>Huy</b>' } }, { assetBase: '/demo/', url: 'https://x.vn/thu/' });
  assert.match(doc, /^<!doctype html>/);
  assert.match(doc, /<html lang="vi" class="sh-locked"/);
  assert.match(doc, /data-scene="bia" data-kind="gate"/);
  assert.match(doc, /id="sh-quick"/);
  assert.match(doc, /"@sayhello\/engine":"\/_e\/engine\/index.js"/);
  assert.match(doc, /Gia &lt;b&gt;Huy&lt;\/b&gt;/);
  assert.doesNotMatch(doc, /Gia <b>Huy<\/b>/);
  assert.match(doc, /<span data-guest data-fallback="bạn">bạn<\/span>/);
  assert.match(doc, /href="#ve"/); // nút xác nhận trong Thông tin nhanh nhảy tới cảnh có rsvp
  // Dữ liệu cho trình duyệt nhúng an toàn trong thẻ script
  const json = /<script type="application\/json" id="sh-data">(.*?)<\/script>/s.exec(doc)[1];
  assert.equal(JSON.parse(json).theme, 'thu-nghiem');
});

test('renderDocument: mẫu không có cảnh rsvp thì Thông tin nhanh chứa sẵn form xác nhận', () => {
  const t = defineTheme({ id: 'toi-gian', name: 'Tối giản', version: '1.0.0', scenes: [{ id: 'a', render: () => '' }] });
  const doc = renderDocument(t, invite);
  assert.match(doc, /form class="sh-form sh-quick-rsvp" data-sh="rsvp"/);
  assert.doesNotMatch(doc, /class="sh-locked"/);
});

test('bảng màu: chỉ nhận id của mẫu và biến CSS hợp lệ, không chèn được CSS lạ', () => {
  const t = defineTheme({ id: 'mau', name: 'M', version: '1.0.0', scenes: [{ id: 'a', provides: ['when', 'where', 'rsvp'], render: () => '' }],
    palettes: [{ id: 'xanh', vars: { '--velvet': '#14574a', 'color': 'red', '--x': 'red;}body{display:none' } }] });
  const doc = renderDocument(t, { ...invite, palette: 'xanh' });
  assert.match(doc, /style="--velvet:#14574a" data-palette="xanh"/);
  assert.doesNotMatch(doc, /body{display/);
  assert.doesNotMatch(renderDocument(t, { ...invite, palette: 'khong-co' }), /data-palette/);
});

test('nhạc nền và nhóm khách: dựng nút nhạc, gửi nhóm cho trình duyệt, đánh dấu buổi lễ', () => {
  const doc = renderDocument(theme, { ...invite, music: 'nhac/a.mp3', guestGroups: [{ id: 'Nha-Gai', events: [1], greeting: 'Kính mời họ nhà gái' }, { label: 'thiếu id' }] }, { assetBase: '/demo/' });
  assert.match(doc, /<audio id="sh-audio" src="\/demo\/nhac\/a.mp3" preload="none" loop>/);
  const data = JSON.parse(/id="sh-data">(.*?)<\/script>/s.exec(doc)[1]);
  assert.deepEqual(data.groups, [{ id: 'nha-gai', events: [1], greeting: 'Kính mời họ nhà gái', note: '' }]);
  assert.match(doc, /<li data-ev="0">/);
});

test('pickMotion: tôn trọng giảm chuyển động, hạ mức máy yếu, thận trọng trong Zalo', () => {
  assert.equal(pickMotion({ reducedMotion: true, webgl2: true, deviceMemory: 8, cores: 8 }), 'lite');
  assert.equal(pickMotion({ saveData: true }), 'lite');
  assert.equal(pickMotion({ deviceMemory: 1, cores: 8 }), 'lite');
  assert.equal(pickMotion({ webgl2: true, deviceMemory: 8, cores: 8 }), 'cinematic');
  assert.equal(pickMotion({ webgl2: true, deviceMemory: 8, cores: 4, inApp: true }), 'standard');
  assert.equal(pickMotion({ webgl2: true, deviceMemory: 8, cores: 8, fps: 38 }), 'standard');
  assert.equal(pickMotion({ override: 'lite', webgl2: true, deviceMemory: 8, cores: 8 }), 'lite');
  // màn 30Hz (tiết kiệm pin, iPhone Low Power) không phải máy yếu: giữ standard, chỉ < 20fps mới về lite
  assert.equal(pickMotion({ webgl2: true, deviceMemory: 8, cores: 8, fps: 29 }), 'standard');
  assert.equal(pickMotion({ webgl2: true, deviceMemory: 8, cores: 8, fps: 17 }), 'lite');
});

test('measureFps: dùng trung vị khoảng cách khung, một lần khựng lúc tải không kéo số đo xuống', async () => {
  let t = 0, k = 0;
  const win = { performance: { now: () => t }, requestAnimationFrame: cb => { k++; t += k === 6 ? 200 : 1000 / 60; queueMicrotask(() => cb(t)); return k; } };
  const fps = await measureFps(600, win);
  assert.ok(fps >= 58 && fps <= 62, 'fps=' + fps);
});

test('renderDocument: import map khai báo three và three/addons/ cho nạp động sau khi mở bìa', () => {
  const doc = renderDocument(theme, invite);
  const mapJson = /<script type="importmap">(.*?)<\/script>/s.exec(doc)[1];
  const { imports } = JSON.parse(mapJson);
  assert.equal(imports['three'], 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  assert.equal(imports['three/addons/'], 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/');
});

test('renderDocument: gắn data-tier lên html và data-sh-foil khi mẫu Premium/VIP chọn ép nhũ', () => {
  const make = tier => defineTheme({
    decorations: ['foil'], id: `mau-${tier}`, name: tier, version: '1.0.0', tier,
    scenes: [{ id: 'bia', kind: 'gate', render: () => '<button data-open>Mở</button>' }, { id: 've', provides: ['when', 'where', 'rsvp'], render: () => '' }],
  });
  const basicDoc = renderDocument(make('basic'), invite);
  assert.match(basicDoc, /data-tier="basic"/);
  assert.doesNotMatch(basicDoc, /data-sh-foil/);

  assert.doesNotMatch(renderDocument({...make('premium'), decorations: []}, invite), /data-sh-foil/);
  const premDoc = renderDocument(make('premium'), invite);
  assert.match(premDoc, /data-tier="premium"/);
  assert.match(premDoc, /class="sh-gate"[^>]*data-sh-foil/);

  const sigDoc = renderDocument(make('signature'), invite);
  assert.match(sigDoc, /data-tier="signature"/);
  assert.match(sigDoc, /class="sh-gate"[^>]*data-sh-foil/);
});

test('bindContextLoss: gọi preventDefault + callback khi mất ngữ cảnh WebGL và gỡ bỏ sạch', () => {
  assert.doesNotThrow(() => bindContextLoss(null, () => {})());
  const listeners = new Map();
  const canvas = {
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type, fn) { if (listeners.get(type) === fn) listeners.delete(type); },
  };
  let lostCount = 0;
  let prevented = false;
  const unbind = bindContextLoss(canvas, () => { lostCount++; });
  assert.ok(listeners.has('webglcontextlost'));
  listeners.get('webglcontextlost')({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(lostCount, 1);
  unbind();
  assert.equal(listeners.has('webglcontextlost'), false);
});

test('lib: từ chối thư viện không khai báo', async () => {
  const { lib } = await import('../src/client/lib.js');
  await assert.rejects(() => lib('khong-ton-tai'), /Không có thư viện/);
});

test('plain: bỏ dấu tiếng Việt (kể cả đ/Đ và NFD) và lọc ký tự đặc biệt', () => {
  assert.equal(plain('Đặng Minh Đức & Khánh Linh!'), 'Dang Minh Duc  Khanh Linh');
  assert.equal(plain('Trần Gia Huy'.normalize('NFD')), 'Tran Gia Huy');
  assert.equal(plain('  Đoàn — 2027  '), 'Doan  2027');
  assert.equal(plain(''), '');
  assert.equal(plain(null), '');
});

test('qrUrl: ưu tiên qr sẵn có, dựng VietQR khi đủ bankCode/number, rỗng khi thiếu', () => {
  assert.equal(qrUrl(null, 'test'), '');
  assert.equal(qrUrl({ qr: 'https://example.com/qr.png', bankCode: 'VCB', number: '123' }, 'note'), 'https://example.com/qr.png');
  assert.equal(qrUrl({ bankCode: 'VCB' }, 'note'), '');
  assert.equal(
    qrUrl({ bankCode: 'VCB', number: '0123456789', name: 'TRAN GIA HUY' }, 'Mung cuoi'),
    'https://img.vietqr.io/image/VCB-0123456789-qr_only.png?accountName=TRAN%20GIA%20HUY&addInfo=Mung%20cuoi'
  );
});

test('VOICES: không chứa emoji bị cấm và không chứa sáo ngữ/chữ Anh R1', () => {
  const forbiddenEmoji = /[\u{1F300}-\u{1FAFF}\u2764\u2665]/u;
  const bannedPhrases = /(SAVE THE DATE|OUR LOVE STORY|Đạo diễn|Duyên Số|Thời lượng|Trọn đời|hạnh phúc mãi mãi|hai đầu thương nhớ|RSVP|Wedding)/i;
  for (const tone of ['than-mat', 'trang-trong']) {
    const dict = VOICES[tone];
    assert.ok(dict, `Thiếu giọng ${tone}`);
    for (const [key, value] of Object.entries(dict)) {
      assert.doesNotMatch(value, forbiddenEmoji, `VOICES['${tone}'].${key} chứa emoji bị cấm`);
      assert.doesNotMatch(value, bannedPhrases, `VOICES['${tone}'].${key} chứa cụm bị cấm R1`);
    }
  }
});

test('rsvpForm: hỗ trợ noteLabel và notePlaceholder tuỳ chỉnh và giữ mặc định tiếng Việt', () => {
  const ctx = buildContext(theme, invite);
  const custom = toStr(rsvpForm(ctx, { noteLabel: 'Bài hát yêu cầu', notePlaceholder: 'Tên bài hát…' }));
  assert.match(custom, /<span>Bài hát yêu cầu<\/span>/);
  assert.match(custom, /placeholder="Tên bài hát…"/);

  const fallback = toStr(rsvpForm(ctx));
  assert.match(fallback, /<span>Ghi chú<\/span>/);
  assert.match(fallback, /placeholder="Ăn chay, đi cùng em bé, cần xe đưa đón…"/);
});

test('icsUrl() dựng tệp lịch đúng giờ, thoát dấu phẩy và bỏ qua ngày sai', async () => {
  const { icsUrl } = await import('../src/date.js');
  const ics = decodeURIComponent(icsUrl({ title: 'Lễ thành hôn · An & Bình', date: '2027-01-10T17:30:00+07:00', place: 'Nhà hàng A, Quận 1; TP' }));
  assert.ok(ics.startsWith('data:text/calendar;charset=utf-8,BEGIN:VCALENDAR\r\n'));
  assert.match(ics, /DTSTART:20270110T103000Z\r\nDTEND:20270110T133000Z/);
  assert.ok(ics.includes('LOCATION:Nhà hàng A\\, Quận 1\\; TP'));
  assert.equal(icsUrl({ title: 'x', date: 'sai' }), '');
});

test('case music inherits the demo unless explicitly selected or disabled', () => {
  const choices = { ...theme, defaultTopic:'morning', topics:[
    { id:'morning', musicTrack:'binh-minh' }, { id:'quiet', musicTrack:'off' },
    { id:'plain' }, { id:'bad', musicTrack:'https://example.org/track.mp3' }
  ] };
  const demo = { ...invite, music:'/assets/music/dao-buoc.mp3' };
  const track = (topic, patch = {}) => renderDocument(choices,{...demo,...patch},{topic}).match(/<audio id="sh-audio" src="([^"]+)"/)?.[1];
  assert.equal(track(''),'/assets/music/binh-minh.mp3');
  assert.equal(track('plain'),demo.music);
  assert.equal(track('bad'),demo.music);
  assert.equal(track('quiet'),undefined);
  assert.equal(track('morning',{musicSelected:true,music:''}),undefined);
  assert.equal(track('quiet',{musicSelected:true}),demo.music);
});

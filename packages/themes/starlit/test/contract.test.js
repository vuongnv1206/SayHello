import test from 'node:test';
import assert from 'node:assert/strict';
import { buildContext, buildInviteData, parseInvitationInput, renderDocument } from '@sayhello/engine';
import theme, { photosOf } from '../basic/theme.js';
import { buildConstellation, initialLetter } from '../basic/night.js';
import { STANDARD_DEMOS } from '../../../standard-kit/src/index.js';

const demo = STANDARD_DEMOS.starlit;
const render = data => renderDocument(theme, data, { assetBase: '/_e/themes/starlit/' });

test('Starlit: initialLetter normalizes Vietnamese diacritics and Đ', () => {
  assert.equal(initialLetter('Đỗ Hoàng Minh'), 'M');
  assert.equal(initialLetter('Đức'), 'D');
  assert.equal(initialLetter('Ánh'), 'A');
  assert.equal(initialLetter('Lê Tú An'), 'A');
  assert.equal(initialLetter(''), '');
});

test('Starlit: constellation handles pairs, duplicate initials and fallback', () => {
  const pair = buildConstellation('Minh', 'An');
  assert.equal(pair.code, 'MA');
  assert.ok(pair.stars.length > 6 && pair.segs.length > 3);

  const dup = buildConstellation('Anh', 'An');
  assert.equal(dup.code, 'AA');
  assert.ok(dup.stars.some(s => s.sep));

  const fallback = buildConstellation('★', '');
  assert.equal(fallback.code, 'dipper');
  assert.equal(fallback.stars.length, 7);
});

test('Starlit: photosOf deduplicates hero, album and thanks across 0/1/3/8/15', () => {
  for (const count of [0, 1, 3, 8, 15]) {
    const album = Array.from({ length: count }, (_, i) => `/images/${i}.jpg`);
    const data = { ...demo, images: { album, personal: true } };
    const doc = render(data);
    const out = photosOf(buildContext(theme, data));
    assert.equal(out.album.length, Math.max(0, count - 1));
    assert.equal(doc.includes('id="album"'), count > 1);
    for (const src of album) {
      assert.equal(doc.split(`src="${src}"`).length, 2, `Expected ${src} once`);
    }
  }
});

test('Starlit: blank invitation omits optional demo sections', () => {
  const raw = {
    theme: 'starlit',
    slug: 'starlit-blank',
    groom: 'Minh',
    bride: 'An',
    events: [{ title: 'Lễ cưới', date: '2027-04-18T18:00', venue: 'Sảnh Sao' }],
  };
  const parsed = parseInvitationInput(raw);
  assert.ok(parsed.ok);
  const data = buildInviteData(demo, parsed.value.content, raw.slug);
  const doc = render(data);
  assert.doesNotMatch(doc, /id="album"|id="chuyen"|id="loi-nhan"|data-paper-choice|<img[^>]*src="\/_e\//);
  assert.match(doc, /Lễ cưới/);
  assert.match(doc, /Google Calendar/);
  assert.match(doc, /download="lich-cuoi\.ics"/);
});

test('Starlit giữ nội dung riêng sau khi lưu và không thay bằng nội dung demo', () => {
  const vows = {
    program: '17:00 | Đón khách tại sảnh Trăng', tips: 'Gửi xe | Cổng phía Nam',
    privateNote: 'Hẹn bạn ở bàn số bảy.', paperInvite: true,
    contacts: 'Minh | 0912345678', deadline: 'Trước ngày thứ sáu',
  };
  const parsed = parseInvitationInput({
    theme: 'starlit', slug: 'dem-sao-moi', groom: 'Minh', bride: 'An', vows,
    events: [{ title: 'Lễ cưới', date: '2027-04-18T18:00', venue: 'Sảnh Sao' }],
  });
  assert.ok(parsed.ok);
  const data = buildInviteData(demo, parsed.value.content, 'dem-sao-moi');
  for (const [key, value] of Object.entries(vows)) assert.equal(data[key], value, key);
  const doc = render(data);
  assert.match(doc, /Hẹn bạn ở bàn số bảy/);
  assert.match(doc, /Đón khách tại sảnh Trăng/);
  assert.doesNotMatch(doc, /Giữa bầu trời đêm rộng lớn/);
});

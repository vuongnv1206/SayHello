import test from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument } from '@sayhello/engine';
import vip from '../signature/theme.js';
import demo from '../vip.json' with { type: 'json' };

test('Sơn Mài VIP đặt ảnh cưới cặp đôi ở bìa, đủ 8 ảnh album và giờ từng buổi trong hồi âm', () => {
  assert.equal(vip.id, 'son-mai-vip');
  assert.equal(vip.tier, 'signature');
  assert.deepEqual([...vip.fallback], []);
  const page = renderDocument(vip, demo);
  assert.match(page, /class="portrait"><img src="\/_e\/standard-kit\/assets\/hero\.webp"/);
  assert.equal(demo.images.album.length, 8);
  assert.doesNotMatch(page, /class="paint (birds|fish|lake)"|class="bridge"/);
  assert.match(page, /class="week"/);
  for (const event of demo.events) {
    assert.ok(page.includes(event.title + '<time>' + event.date.slice(11, 16) + '</time>'));
  }
});

test('Sơn Mài VIP dự phòng tranh trăng tròn khi thiếu ảnh bìa, không gộp lịch khác ngày hay tự thêm ảnh mẫu', () => {
  const data = structuredClone(demo);
  data.events[0].date = '2027-10-23T07:00:00+07:00';
  data.images = {};
  data.accounts = [];
  const page = renderDocument(vip, data);
  assert.match(page, /class="paint moon"/);
  assert.doesNotMatch(page, /class="week"|class="prints"|class="gifts"|standard-kit\/assets/);
  assert.match(page, /23\/10\/2027/);
});

test('Sơn Mài VIP nhận ảnh riêng và lọc ảnh trùng trong album', () => {
  const page = renderDocument(vip, {
    ...demo,
    images: { hero: '/couple.jpg', album: ['/first.jpg', '/first.jpg', '/second.jpg'] },
  });
  assert.match(page, /class="portrait"><img src="\/couple\.jpg"/);
  assert.equal(page.match(/<img src="\/first\.jpg"/g)?.length, 1);
});

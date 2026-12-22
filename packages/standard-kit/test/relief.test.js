import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument } from '@sayhello/engine';
import { STANDARD_DEMOS, STANDARD_THEMES } from '../src/index.js';
import theme from '../src/relief/theme.js';

const demo = STANDARD_DEMOS['thiep-noi-vip'];
test('Ảnh đôi độc lập với bìa cũ, dùng đúng ảnh thật của thiệp ở hai cảnh', () => {
  const old = renderDocument(STANDARD_THEMES['thiep-noi-vip'], demo);
  assert.match(old, /garden-cut/);
  assert.doesNotMatch(old, /paper-stage/);
  for (const topic of theme.topics) {
    const page = renderDocument(theme, demo, {topic:topic.id});
    assert.match(page, /paper-stage/);
    assert.doesNotMatch(page, /garden-cut/);
    assert.ok(page.split('src="' + demo.images.hero + '"').length >= 3);
    assert.match(page, /class="ed-gifts"/);
    assert.match(page, /data-sh="rsvp"/);
  }
});
test('Ảnh đôi dùng ảnh album khi thiếu bìa và chữ lồng khi thiếu toàn bộ ảnh', () => {
  const [first] = demo.images.album;
  const doc = images => renderDocument(theme, {...demo, images});
  assert.ok(doc({album:[first]}).includes('src="' + first + '"'));
  assert.match(doc({album:[]}), /class="emboss"/);
  for (const kind of ['bao-hy', 'an-hoi', 'cam-on']) {
    const page = renderDocument(theme, {...demo, kind, events:kind === 'an-hoi' ? [demo.engagementEvent] : demo.events, images:{album:[]}});
    assert.ok(page.includes('data-loai="' + kind + '"'));
    assert.doesNotMatch(page, /src="(?:undefined|null)"/);
  }
});

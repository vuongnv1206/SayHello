import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anhSang, LIGHT_TONES } from '../src/index.js';

function setup() {
  const make = () => ({ className: '', props: {}, attrs: {}, kids: [], on: {},
    style: { setProperty(k, v) { this.p[k] = v; }, removeProperty(k) { delete this.p[k]; }, p: {} },
    setAttribute(k, v) { this.attrs[k] = v; }, append(k) { this.kids.push(k); }, addEventListener(k, fn) { this.on[k] = fn; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }) });
  globalThis.document = { createElement: make };
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.requestAnimationFrame = fn => { fn(); return 1; };
  return make();
}

test('anhSang thêm lớp sáng ẩn với trình đọc và theo con trỏ', () => {
  const el = setup();
  const layer = anhSang({ reduced: false }, el, { tone: 'vang' });
  assert.equal(el.kids[0], layer);
  assert.equal(layer.className, 'sh-sang sh-sang-vang');
  assert.equal(layer.attrs['aria-hidden'], 'true');
  el.on.pointermove({ clientX: 100, clientY: 50 });
  assert.equal(layer.style.p['--sx'], '50.0%');
  assert.equal(layer.style.p['--sy'], '50.0%');
  el.on.pointerleave();
  assert.equal(layer.style.p['--sx'], undefined);
});

test('anhSang đứng yên khi giảm chuyển động và nhận tông lạ về mặc định', () => {
  const el = setup();
  const layer = anhSang({ reduced: true }, el, { tone: 'tim' });
  assert.equal(layer.className, 'sh-sang sh-sang-am');
  assert.equal(el.on.pointermove, undefined);
  assert.deepEqual(LIGHT_TONES, ['am', 'vang', 'lanh']);
});

import { canhCuon } from '../src/index.js';

test('canhCuon: giảm chuyển động đặt cảnh đứng yên, không gắn sự kiện cuộn', () => {
  const el = { classList: { add(c) { (this.l ||= []).push(c); }, remove() {} }, style: { p: {}, setProperty(k, v) { this.p[k] = v; } } };
  globalThis.document = { documentElement: { dataset: {} } };
  const huy = canhCuon({ reduced: true }, el, { giu: 2, dung: 0.5 });
  assert.ok(el.classList.l.includes('sh-canh') && el.classList.l.includes('sh-canh-tinh'));
  assert.equal(el.style.p['--cuon'], '0.5');
  assert.equal(el.style.p['--giu'], '2');
  assert.equal(typeof huy, 'function');
});

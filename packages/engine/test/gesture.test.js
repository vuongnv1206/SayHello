import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dragOpen } from '../src/index.js';

function setup() {
  const win = {};
  globalThis.addEventListener = (k, fn) => { win[k] = fn; };
  globalThis.removeEventListener = k => { delete win[k]; };
  const node = () => {
    const on = {};
    const classes = new Set();
    return {
      on, vars: {}, classes, clicks: 0,
      style: { setProperty(k, v) { this.owner.vars[k] = v; } },
      classList: { add: c => classes.add(c), remove: c => classes.delete(c) },
      addEventListener: (k, fn) => { on[k] = fn; },
      append() {}, setAttribute() {}, remove() {},
      click() { this.clicks++; },
    };
  };
  const gate = node(), grip = node(), button = node();
  gate.style.owner = gate; grip.style.owner = grip;
  gate.querySelector = sel => (sel === '[data-open]' ? button : null);
  globalThis.document = { createElement: node };
  const ctx = { reduced: false, opened: false, on() {} };
  const drag = (dx, dy) => {
    grip.on.pointerdown({ pointerId: 1, button: 0, clientX: 100, clientY: 300 });
    win.pointermove({ pointerId: 1, clientX: 100 + dx, clientY: 300 + dy });
    win.pointerup({ pointerId: 1, type: 'pointerup' });
  };
  return { gate, grip, button, ctx, drag };
}

test('dragOpen: kéo đủ xa đúng hướng thì bấm nút mở, chưa đủ thì bật về', () => {
  const { gate, grip, button, ctx, drag } = setup();
  dragOpen(ctx, gate, { handle: grip, direction: 'up', distance: 100 });
  drag(0, -30);
  assert.equal(button.clicks, 0);
  assert.equal(gate.vars['--keo'], '0.000');
  drag(0, 90);
  assert.equal(button.clicks, 0, 'kéo ngược hướng không mở');
  drag(0, -80);
  assert.equal(button.clicks, 1);
});

test('dragOpen: sau cú kéo thì chỉ chặn click do trình duyệt phát', () => {
  const { gate, grip, ctx, drag } = setup();
  dragOpen(ctx, gate, { handle: grip, direction: 'side', distance: 100 });
  drag(-30, 0);
  let blocked = 0;
  const click = isTrusted => grip.on.click({ isTrusted, preventDefault() { blocked++; }, stopImmediatePropagation() {} });
  click(false);
  assert.equal(blocked, 0);
  click(true);
  assert.equal(blocked, 1);
  click(true);
  assert.equal(blocked, 1, 'cú chạm bình thường sau đó vẫn mở');
});

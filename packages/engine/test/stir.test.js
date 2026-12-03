import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stir } from '../src/index.js';

function fake() {
  const on = {};
  let now = 0;
  Object.assign(globalThis, { innerHeight: 800, scrollY: 0, addEventListener: (n, f) => { on[n] = f; }, removeEventListener: n => { delete on[n]; } });
  globalThis.document = { body: { animate() {} }, querySelectorAll: () => [] };
  Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => now } });
  const el = (left, top) => {
    const moves = [];
    return { moves, getBoundingClientRect: () => ({ left, top, right: left + 100, bottom: top + 100, width: 100, height: 100 }), animate: (frames, opts) => moves.push({ frames, opts }) };
  };
  const events = {};
  const ctx = { reduced: false, on: (name, fn) => { events[name] = fn; } };
  return { on, el, ctx, events, tick: ms => { now += ms; } };
}

test('stir: chỉ vật bị lướt trúng mới khẽ dạt ra, nghỉ lâu rồi mới đung đưa tiếp', () => {
  const { on, el, ctx, tick } = fake();
  const near = el(100, 100), far = el(500, 500), touches = [];
  stir(ctx, [near, far], { onTouch: (x, y) => touches.push([x, y]) });
  on.touchmove({ touches: [{ clientX: 300, clientY: 300 }] });
  assert.deepEqual(touches, [], 'lướt chỗ trống thì không có gì');
  on.touchmove({ touches: [{ clientX: 110, clientY: 150 }] });
  assert.equal(near.moves.length, 1);
  assert.equal(far.moves.length, 0);
  assert.equal(near.moves[0].opts.composite, 'add');
  assert.match(near.moves[0].frames[1].transform, /translate\(4\.0px/);
  tick(1000);
  on.touchmove({ touches: [{ clientX: 110, clientY: 150 }] });
  assert.equal(near.moves.length, 1);
  assert.deepEqual(touches, [[110, 150]]);
  tick(1500);
  on.pointermove({ pointerType: 'mouse', clientX: 190, clientY: 150 });
  assert.match(near.moves[1].frames[1].transform, /translate\(-4\.0px/);
});

test('stir: cuộn trang không làm vật rung; chuyển sang bản nhẹ thì gỡ hết', () => {
  const { on, el, ctx, events } = fake();
  stir(ctx, [el(0, 100)]);
  assert.equal(on.scroll, undefined);
  events.motion({ motion: 'lite' });
  assert.deepEqual(Object.keys(on), []);
});

test('stir: bản nhẹ hoặc không có trình duyệt thì không làm gì', () => {
  const { on, ctx } = fake();
  ctx.reduced = true;
  assert.doesNotThrow(() => stir(ctx, '.x')());
  assert.deepEqual(Object.keys(on), []);
});

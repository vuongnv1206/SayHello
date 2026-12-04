import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reveal } from '../src/index.js';

// Dựng tối thiểu những gì reveal() cần từ trình duyệt
function fake() {
  const observers = [];
  globalThis.IntersectionObserver = class {
    constructor(cb, options) { this.cb = cb; this.options = options; this.seen = []; observers.push(this); }
    observe(el) { this.seen.push(el); }
    disconnect() { this.seen = []; }
  };
  globalThis.document = { activeElement: null, documentElement: { scrollHeight: 5000 } };
  Object.assign(globalThis, { innerHeight: 800, scrollY: 0, addEventListener() {}, removeEventListener() {} });
  const el = () => {
    const classes = new Set();
    const vars = {};
    return {
      vars,
      classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: c => classes.has(c) },
      style: { setProperty: (k, v) => { vars[k] = v; } },
      contains: () => false,
    };
  };
  const events = {};
  const ctx = { reduced: false, opened: false, on: (name, fn) => { events[name] = fn; } };
  return { observers, el, events, ctx };
}

test('reveal: chờ mở bìa, vào so le, rút khi ra xa rồi vào lại đúng phía', () => {
  const { observers, el, events, ctx } = fake();
  const a = el(); const b = el();
  reveal(ctx, [a, b], { step: 100 });
  const [enter, leave] = observers;
  assert.ok(a.classList.contains('sh-cho'));
  assert.equal(enter.seen.length, 0, 'chưa mở bìa thì chưa quan sát');
  events.open();
  assert.equal(enter.seen.length, 2);

  enter.cb([{ isIntersecting: true, target: a }, { isIntersecting: true, target: b }]);
  assert.ok(a.classList.contains('sh-hien') && b.classList.contains('sh-hien'));
  assert.deepEqual([a.vars['--tre'], b.vars['--tre']], ['0ms', '100ms']);

  leave.cb([{ isIntersecting: false, target: a, boundingClientRect: { top: -500 } }]);
  assert.ok(!a.classList.contains('sh-hien'));
  assert.equal(a.vars['--tu'], '-1', 'đi lên trên thì lần sau vào từ trên');
  leave.cb([{ isIntersecting: false, target: b, boundingClientRect: { top: 900 } }]);
  assert.equal(b.vars['--tu'], '1');

  enter.cb([{ isIntersecting: true, target: a }]);
  assert.ok(a.classList.contains('sh-hien'), 'lướt lại thì hiện lại');
});

test('reveal: khối đang được gõ chữ thì không rút; chuyển bản nhẹ thì gỡ hết', () => {
  const { observers, el, events, ctx } = fake();
  const a = el(); a.contains = () => true;
  ctx.opened = true;
  reveal(ctx, [a]);
  const [enter, leave] = observers;
  enter.cb([{ isIntersecting: true, target: a }]);
  leave.cb([{ isIntersecting: false, target: a, boundingClientRect: { top: 900 } }]);
  assert.ok(a.classList.contains('sh-hien'));
  events.motion({ motion: 'lite' });
  assert.ok(!a.classList.contains('sh-cho') && !a.classList.contains('sh-hien'));
});

test('reveal: bản nhẹ hoặc giảm chuyển động thì không đụng vào trang', () => {
  const { observers, el, ctx } = fake();
  const a = el(); ctx.reduced = true;
  reveal(ctx, [a]);
  assert.equal(observers.length, 0);
  assert.ok(!a.classList.contains('sh-cho'));
});

test('reveal: khối còn trên màn hình nhưng bị clip-path che thì không rút', () => {
  const { observers, el, ctx } = fake();
  globalThis.innerWidth = 1440;
  const a = el(); ctx.opened = true;
  reveal(ctx, [a]);
  const [enter, leave] = observers;
  enter.cb([{ isIntersecting: true, target: a }]);
  leave.cb([{ isIntersecting: false, target: a, boundingClientRect: { top: 150, bottom: 230, left: 470, right: 970, height: 80 } }]);
  assert.ok(a.classList.contains('sh-hien'));
  leave.cb([{ isIntersecting: false, target: a, boundingClientRect: { top: 1200, bottom: 1280, left: 470, right: 970, height: 80 } }]);
  assert.ok(!a.classList.contains('sh-hien'));
});

test('reveal: lúc mở bìa đã là bản nhẹ thì gỡ lớp chờ, không để nội dung bị ẩn', () => {
  const { observers, el, events, ctx } = fake();
  const a = el();
  reveal(ctx, [a]);
  assert.ok(a.classList.contains('sh-cho'));
  ctx.reduced = true;
  events.open();
  assert.ok(!a.classList.contains('sh-cho'));
  assert.equal(observers[0].seen.length, 0);
});

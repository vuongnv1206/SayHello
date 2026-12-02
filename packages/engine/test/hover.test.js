import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hoverFx, burst } from '../src/index.js';

test('hoverFx và burst: bản nhẹ hoặc giảm chuyển động thì không làm gì, không lỗi', () => {
  const ctx = { reduced: true, on() {} };
  assert.equal(typeof hoverFx(ctx, []), 'function');
  assert.doesNotThrow(() => burst(ctx, 10, 10));
});

test('hoverFx: máy không có chuột thì không gắn gì', () => {
  const ctx = { reduced: false, on() {} };
  globalThis.matchMedia = () => ({ matches: false });
  let added = 0;
  const el = { addEventListener() { added++; } };
  hoverFx(ctx, [el]);
  assert.equal(added, 0);
});

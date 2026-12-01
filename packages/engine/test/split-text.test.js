import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitText, toStr } from '../src/index.js';

test('splitText gói từng từ để không bẻ đôi tên, giữ thứ tự --i và nhãn đọc màn hình', () => {
  const out = toStr(splitText('Trung Kiên & Hải'));
  assert.match(out, /^<span class="split" aria-label="Trung Kiên &amp; Hải">/);
  assert.equal(out.match(/class="split-w"/g).length, 4);
  assert.equal(out.match(/class="ch"/g).length, 13);
  const indexes = [...out.matchAll(/--i:(\d+)/g)].map(m => Number(m[1]));
  assert.deepEqual(indexes, [0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 13, 14, 15]);
  assert.match(out, /<\/span><\/span> <span class="split-w">/);
});

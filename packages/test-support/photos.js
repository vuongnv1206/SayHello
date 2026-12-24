import { sharedPhotos } from '../shared-photos.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export function checkSharedPhotos({ captions, ...slots }, expected) {
  const paths = Object.values(slots).flat();
  assert.equal(paths.length, expected);
  const hashes = paths.map(src => {
    assert.match(src, /^\/_e\/(standard-kit\/assets|themes\/bien-som\/images\/coast)\/[a-z0-9-]+\.(webp|jpg)$/);
    const bytes = readFileSync(sharedPhotos.get(src) ?? new URL('../' + src.slice(4), import.meta.url));
    if (src.endsWith('.jpg')) {
      assert.equal(bytes[0], 0xff);
      assert.equal(bytes[1], 0xd8);
    } else {
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    }
    return createHash('sha256').update(bytes).digest('hex');
  });
  assert.equal(new Set(hashes).size, expected);
}

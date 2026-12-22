import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export function checkSharedPhotos({ captions, ...slots }, expected) {
  const paths = Object.values(slots).flat();
  assert.equal(paths.length, expected);
  const hashes = paths.map(src => {
    assert.match(src, /^\/_e\/(standard-kit\/assets|themes\/bien-som\/images\/coast)\/[a-z-]+\.webp$/);
    const bytes = readFileSync(new URL('../' + src.slice(4), import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    return createHash('sha256').update(bytes).digest('hex');
  });
  assert.equal(new Set(hashes).size, expected);
}

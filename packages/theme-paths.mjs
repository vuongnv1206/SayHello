import files from './theme-files.json' with { type: 'json' };
import { posix } from 'node:path';

const originals = new Map(Object.entries(files).map(([url, source]) => [source, url]));
if (originals.size !== Object.keys(files).length) throw new Error('Trùng nguồn phiên bản');

export const sourcePath = path => files[path] ?? path;
export const publicFiles = Object.entries(files);
for (const [url, source] of publicFiles) {
  if (!/^(?:themes|standard-kit\/src)\/[a-z0-9/-]+\.(js|css)$/.test(url) ||
      !/^themes\/[a-z0-9-]+\/(basic|premium|signature)\/[a-z0-9/-]+\.(js|css)$/.test(source)) {
    throw new Error('Ánh xạ tệp mẫu không hợp lệ: ' + url + ' → ' + source);
  }
}
export const themeFile = (family, name = 'theme.js') =>
  sourcePath('themes/' + family + '/' + name).slice(('themes/' + family + '/').length);

// The browser still loads the published module graph. Resolve relative references
// against the physical source, then express them from the old public location.
const browserPath = path => path.replace(/^standard-kit\/src\//, 'standard-kit/');

export function publicSource(source, text) {
  const original = originals.get(source) ?? source;
  return text.replace(/(["'])(\.{1,2}\/[\w./-]+\.(?:js|css))\1/g, (value, quote, path) => {
    const target = posix.join(posix.dirname(source), path);
    if (source === original && !originals.has(target)) return value;
    const relative = posix.relative(posix.dirname(browserPath(original)), browserPath(originals.get(target) ?? target));
    return quote + (relative.startsWith('.') ? relative : './' + relative) + quote;
  });
}

import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

export const COLLECTIONS = Object.freeze([
  { id: 'claude', label: 'Claude đã duyệt', creator: 'Claude', folder: 'themes' },
]);

// WIP và prototype được tách riêng, không đưa vào danh mục bán.
export function listThemeSources() {
  const sources = COLLECTIONS.flatMap(collection => {
    const base = join(root, collection.folder);
    if (!existsSync(base)) return [];
    return readdirSync(base)
      .filter(id => existsSync(join(base, id, 'theme.js')) && existsSync(join(base, id, 'demo.json')))
      .map(id => ({ id, dir: join(base, id), collection }));
  }).sort((a, b) => a.id.localeCompare(b.id));

  const seen = new Set();
  for (const source of sources) {
    if (seen.has(source.id)) {
      throw new Error(`Duplicate theme id: ${source.id}`);
    }
    seen.add(source.id);
  }
  return sources;
}

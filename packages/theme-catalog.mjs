import {themeFile} from './theme-paths.mjs';
import { existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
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
      .filter(id => existsSync(join(base, id, themeFile(id))) && existsSync(join(base, id, 'demo.json')))
      .map(id => ({ id, entry: themeFile(id), dir: join(base, id), collection }));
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

export const ARCHIVED_BASE = new Set(['dam-sen', 'son-mai', 'thap-ly']);

export function publishedSources(rawSources = listThemeSources()) {
  const sources = rawSources.filter(source => !ARCHIVED_BASE.has(source.id));
  // Các phiên bản dùng chung ảnh và dữ liệu mẫu, nhưng có module và hạng riêng.
  for (const [baseId, edition, alias] of [['gio-lanh','standard'], ['gio-lanh','nhat-quang/theme','gio-lanh-nhat-quang'], ['son-mai','vip'], ['dam-sen','v2'], ['thap-ly','da-yen','da-yen']]) {
    const base = rawSources.find(source => source.id === baseId);
    if (base) sources.push({ ...base, id: alias || baseId + '-' + edition, edition });
  }
  return sources.map(source => {
    const family = basename(source.dir);
    const name = source.edition;
    const entry = themeFile(family, name ? name + '.js' : 'theme.js');
    const demoFile = name && existsSync(join(source.dir, name + '.json')) ? name + '.json' : 'demo.json';
    return { ...source, family, entry, demoFile };
  });
}

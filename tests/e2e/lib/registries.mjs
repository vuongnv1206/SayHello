// Danh sách mẫu để kiểm thử: đọc thẳng từ packages/themes/* (giống scripts/sync-engine.mjs).
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { listThemeSources } from '../../../packages/theme-catalog.mjs';
import { STANDARD_CATALOG, STANDARD_THEMES, STANDARD_DEMOS } from '../../../packages/standard-kit/src/index.js';

export const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));

const ARCHIVED_BASE = new Set(['dam-sen', 'son-mai', 'thap-ly']);

export async function discoverThemes() {
  const disk = await Promise.all(listThemeSources().filter(({ id }) => !ARCHIVED_BASE.has(id)).map(async ({id,dir,collection}) => {
    const themeJs = join(dir, 'theme.js');
    const mod = (await import(pathToFileURL(themeJs).href)).default;
    return {
      id,
      collection: collection.id,
      name: mod.name || id,
      layout: mod.layout || '',
      tier: mod.tier || '',
      gateMs: mod.gateMs,
      palettes: mod.palettes || [],
      topics: (mod.topics || []).map(t => (typeof t === 'string' ? { id: t } : t)).filter(t => t?.id),
      features: mod.features || {},
      demo: JSON.parse(readFileSync(join(dir, 'demo.json'), 'utf8')),
      themeJs,
      ritual: readFileSync(themeJs, 'utf8').includes('data-ritual'),
      assetBase: `/_e/themes/${id}/`,
    };
  }));
  const kit = STANDARD_CATALOG.map(({id}) => {
    const theme = STANDARD_THEMES[id];
    return {id,collection:'standard-kit',name:theme.name,layout:theme.layout,tier:theme.tier,gateMs:theme.gateMs,palettes:theme.palettes||[],topics:theme.topics||[],features:theme.features||{},demo:STANDARD_DEMOS[id],themeJs:join(ROOT,'packages/standard-kit/src/catalog.js'),ritual:false,assetBase:`/_e/themes/${id}/`};
  });
  const all=[...disk,...kit].sort((a,b)=>a.id.localeCompare(b.id));
  if(new Set(all.map(theme=>theme.id)).size!==all.length)throw new Error('Duplicate theme ids in test registry');
  return all;
}

export async function loadTheme(entry) {
  return entry.collection === 'standard-kit' ? STANDARD_THEMES[entry.id] : (await import(pathToFileURL(entry.themeJs).href)).default;
}

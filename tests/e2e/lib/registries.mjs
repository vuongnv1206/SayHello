// Danh sách mẫu để kiểm thử: đọc thẳng từ packages/themes/* (giống scripts/sync-engine.mjs).
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderDocument } from '../../../packages/engine/src/render.js';
import { publishedSources } from '../../../packages/theme-catalog.mjs';
import { STANDARD_CATALOG, STANDARD_THEMES, STANDARD_DEMOS } from '../../../packages/standard-kit/src/index.js';

export const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));

export async function discoverThemes() {
  const disk = await Promise.all(publishedSources().map(async ({id,dir,entry,collection,family,demoFile,edition}) => {
    const themeJs = join(dir, entry);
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
      demo: { ...JSON.parse(readFileSync(join(dir, demoFile), 'utf8')), ...(edition ? {slug:'demo-'+id} : {}) },
      themeJs,
      assetBase: `/_e/themes/${family}/`,
    };
  }));
  const kit = STANDARD_CATALOG.map(({id}) => {
    const theme = STANDARD_THEMES[id];
    return {
      id, collection: 'standard-kit', name: theme.name, layout: theme.layout,
      tier: theme.tier, gateMs: theme.gateMs, palettes: theme.palettes || [],
      topics: theme.topics || [], features: theme.features || {}, demo: STANDARD_DEMOS[id],
      themeJs: join(ROOT, 'packages/standard-kit/src/catalog.js'),
      assetBase: `/_e/themes/${id}/`,
    };
  });
  const all = [...disk, ...kit].sort((a, b) => a.id.localeCompare(b.id));
  if (new Set(all.map(theme => theme.id)).size !== all.length) throw new Error('Duplicate theme ids in test registry');
  // A variant may inherit or replace its parent's opening.
  for (const entry of all) {
    const markup = renderDocument(await loadTheme(entry), entry.demo, {
      engineUrl: '/_e/engine/', themeUrl: '/_e/themes/' + entry.id + '/', assetBase: entry.assetBase,
    });
    entry.ritual = /<[^>]+\sdata-ritual(?:\s|=|>)/.test(markup);
  }
  return all;
}

export async function loadTheme(entry) {
  return entry.collection === 'standard-kit' ? STANDARD_THEMES[entry.id] : (await import(pathToFileURL(entry.themeJs).href)).default;
}

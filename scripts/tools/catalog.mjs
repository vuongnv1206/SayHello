import { readFileSync } from 'node:fs';

const file = new URL('../../apps/web/public/_e/manifest.json', import.meta.url);
const { themes } = JSON.parse(readFileSync(file, 'utf8'));
console.table(themes.map(({ id, name, tier, sourceGroup, gateMs, topics, palettes }) => ({
  id, name, tier, sourceGroup, gateMs,
  colors: (topics?.length ? topics : palettes ?? []).map(item => item.id).join(', '),
})));

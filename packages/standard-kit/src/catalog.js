import { defineTheme } from '@sayhello/engine';
import { CARD_VARIANTS } from './helpers.js';
import { buildLookbookLayout } from './layouts/lookbook.js';
import { buildFolioLayout } from './layouts/folio.js';
import { buildSplitLayout } from './layouts/split.js';
import { luaNgaTopic } from './topics/lua-nga.js';

const LAYOUT_BUILDERS = {
  lookbook: buildLookbookLayout,
  folio: buildFolioLayout,
  split: buildSplitLayout,
};

export function createStandardTheme({ id, name, tagline, layoutId, topic }) {
  const build = LAYOUT_BUILDERS[layoutId];
  if (!build) throw new Error(`Layout "${layoutId}" không tồn tại trong standard-kit`);
  const built = build(topic);
  return defineTheme({
    id,
    name,
    version: '1.0.0',
    tier: 'basic',
    category: 'hien-dai',
    layout: { id: built.layout },
    voice: topic.voice || 'trang-trong',
    themeColor: topic.themeColor || '#FBF7F0',
    fonts: topic.fonts,
    tagline,
    gateMs: built.gateMs,
    moment: built.moment,
    topics: topic.topics,
    defaultTopic: topic.id,
    scenes: built.scenes,
    ...CARD_VARIANTS,
  });
}

export const STANDARD_CATALOG = [
  {
    id: 'lua-nga-tap-chi',
    name: 'Lụa Ngà · Tạp Chí',
    layoutId: 'lookbook',
    topic: luaNgaTopic,
    tagline: 'Ảnh đôi tràn viền kiểu tạp chí, chữ serif bất đối xứng và nhịp sáng tối hiện đại.',
  },
  {
    id: 'lua-nga-co-dien',
    name: 'Lụa Ngà · Cổ Điển',
    layoutId: 'folio',
    topic: luaNgaTopic,
    tagline: 'Khung vòm viền chỉ đôi ép kim cân xứng, trang trọng cho hai gia đình.',
  },
  {
    id: 'lua-nga-thanh-lich',
    name: 'Lụa Ngà · Thanh Lịch',
    layoutId: 'split',
    topic: luaNgaTopic,
    tagline: 'Bố cục chia đôi ảnh và chữ sắc nét trên mọi kích thước màn hình.',
  },
];

export const STANDARD_THEMES = Object.fromEntries(
  STANDARD_CATALOG.map((entry) => [entry.id, createStandardTheme(entry)])
);

export const STANDARD_DEMOS = Object.fromEntries(
  STANDARD_CATALOG.map((entry) => [entry.id, { ...entry.topic.demo, slug: `demo-${entry.id}` }])
);

export function getStandardTheme(id) {
  const theme = STANDARD_THEMES[id];
  if (!theme) throw new Error(`Không tìm thấy mẫu standard-kit "${id}"`);
  return theme;
}

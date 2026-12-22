import { buildPages } from './layouts/keepsake-pages.js';
import { buildRelief } from './relief/build.js';
import { buildCeremony } from './layouts/ceremony.js';
import { buildKeepsake } from './layouts/keepsakes.js';
import { buildCorrespondence } from './layouts/correspondence.js';
import { buildEdition } from './layouts/edition.js';
import { STANDARD_CATALOG } from './collection.js';
import { defineTheme } from '@sayhello/engine';
import { CARD_VARIANTS } from './helpers.js';
import { buildLookbookLayout } from './layouts/lookbook.js';
import { buildFolioLayout } from './layouts/folio.js';
import { buildSplitLayout } from './layouts/split.js';

import { buildPaperLayout } from './layouts/paper.js';

const LAYOUT_BUILDERS = {
  desk: () => buildPages(true),
  pressed: () => buildPages(false),
  relief: buildRelief,
  program: () => buildCeremony("program"),
  hall: () => buildCeremony("hall"),
  popup: () => buildCeremony("popup"),
  journal: () => buildKeepsake(true),
  route: () => buildKeepsake(false),
  postcard: () => buildCorrespondence(true),
  mono: () => buildCorrespondence(false),
  aodai: () => buildEdition('aodai'),
  rose: () => buildEdition('rose'),
  aisle: () => buildEdition('aisle'),
  ivory: () => buildEdition('ivory'),
  film: () => buildEdition('film'),
  canopy: () => buildEdition('canopy'),
  scarlet: () => buildPaperLayout('scarlet'),
  letter: () => buildPaperLayout('letter'),
  lookbook: buildLookbookLayout,
  folio: buildFolioLayout,
  split: buildSplitLayout,
};

export function createStandardTheme({ id, name, tagline, layoutId, topic, tier = 'basic' }) {
  const build = LAYOUT_BUILDERS[layoutId];
  if (!build) throw new Error(`Layout "${layoutId}" không tồn tại trong standard-kit`);
  const built = build(topic);
  return defineTheme({
    id,
    name,
    version: '1.0.0',
    tier,
    touch: built.touch,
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

export { STANDARD_CATALOG };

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

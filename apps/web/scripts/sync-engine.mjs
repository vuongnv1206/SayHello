import { dirname, relative } from 'node:path';
import { publicFiles, publicSource, sourcePath, themeFile } from '../../../packages/theme-paths.mjs';
// Chép mã chạy trên trình duyệt của bộ máy thiệp và các mẫu vào public/_e/ để phục vụ tĩnh (CDN của Vercel).
// Tự động quét packages/themes/* để sinh public/_e/manifest.json và src/lib/themes.generated.ts (xoá nút thắt đăng ký 5 file).
// Chạy tự động trước `next dev` và `next build` (predev/prebuild).
import { createRequire } from 'node:module';
import { sharedArtwork, sharedPhotos } from '../../../packages/shared-photos.mjs';
import { cpSync, rmSync, mkdirSync, readdirSync, existsSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ARCHIVED_BASE, publishedSources, listThemeSources } from '../../../packages/theme-catalog.mjs';
import { STANDARD_CATALOG, STANDARD_THEMES, STANDARD_DEMOS } from '../../../packages/standard-kit/src/index.js';

const WEB = fileURLToPath(new URL('..', import.meta.url));
// Studio-only worker assets. Keep these out of the invitation engine and its manifest.
const facePackage = createRequire(import.meta.url).resolve('@mediapipe/face_detection/package.json');
const faceDir = join(facePackage, '..');
const facePublic = join(WEB, 'public', 'studio-face');
mkdirSync(facePublic, { recursive: true });
for (const file of readdirSync(faceDir)) {
  if (/^face_detection.*\.(?:js|data|binarypb|tflite|wasm)$/.test(file) && !file.includes('_full')) {
    if (file === 'face_detection.js') {
      // Worker path in the pinned release omits the active GL context and imports binary data as JS.
      const source = readFileSync(join(faceDir, file), 'utf8');
      const patched = source.replace('importScripts.apply(null,D(d))', 'importScripts(...d.filter(url=>url.endsWith(".js")))')
        .replace('a.h.GL.makeContextCurrent(g);', 'a.h.GL.makeContextCurrent(g);a.G=a.h.GL.currentContext.GLctx;');
      if (!patched.includes('a.G=a.h.GL.currentContext.GLctx') || patched.includes('importScripts.apply(null,D(d))')) {
        throw new Error('Review the MediaPipe worker adapter before updating face_detection');
      }
      writeFileSync(join(facePublic, file), '// Modified for SayHello: worker asset and WebGL context fixes.\n' + patched);
    } else cpSync(join(faceDir, file), join(facePublic, file));
  }
}
const PKG = join(WEB, '..', '..', 'packages');
const OUT = join(WEB, 'public', '_e');
const GENERATED_TS = join(WEB, 'src', 'lib', 'themes.generated.ts');
const MANIFEST_JSON = join(OUT, 'manifest.json');
const ALLOWED = new Set(['.js', '.css', '.svg', '.png', '.jpg', '.webp', '.woff2']);

const copy = (src, dest) => {
  cpSync(src, dest, {
    recursive: true,
    filter: p => {
      if (statSync(p).isDirectory()) {
        const name = basename(p);
        return !['test', 'tools', 'node_modules', 'review', 'reference', 'basic', 'premium', 'signature', 'drafts'].includes(name);
      }
      return ALLOWED.has(extname(p)) || /(?:garamond|vibes|playfairdisplay)\.ttf$|(?:ebgaramond|greatvibes|cormorantgaramond|playfairdisplay)-OFL\.txt$/.test(basename(p));
    },
  });

  // Shared modules can import a relocated implementation.
  for (const file of readdirSync(dest, { recursive: true })) {
    if (!/\.(js|css)$/.test(file)) continue;
    const path = join(dest, file);
    const text = readFileSync(path, 'utf8');
    const source = relative(PKG, join(src, file)).replaceAll('\\', '/');
    const output = publicSource(source, text);
    if (output !== text) writeFileSync(path, output);
  }
};

const toIdent = id =>
  id.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase()).replace(/[^a-zA-Z0-9_$]/g, '_');

const resolvePreview = (id, demo) => {
  const raw = demo?.images?.preview || demo?.images?.hero || demo?.images?.album?.[0] || '';
  if (!raw) return '';
  if (/^(https?:|\/)/.test(raw)) return raw;
  return `/_e/themes/${id}/${raw.replace(/^\.\//, '')}`;
};

try {
  rmSync(OUT, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
} catch {
  if (existsSync(OUT)) {
    for (const sub of readdirSync(OUT)) {
      rmSync(join(OUT, sub), { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
    }
  }
}
mkdirSync(OUT, { recursive: true });
copy(join(PKG, 'engine', 'src'), join(OUT, 'engine'));
if (existsSync(join(PKG, 'standard-kit', 'src'))) {
  copy(join(PKG, 'standard-kit', 'src'), join(OUT, 'standard-kit'));
  // Same relative module path for cross-theme imports in Node and browser previews.
  const bridge = join(OUT, 'standard-kit', 'src', 'editions');
  mkdirSync(bridge, { recursive: true });
  writeFileSync(join(bridge, 'pages.js'), "export {withPages} from '../../editions/pages.js';\n");
}
if (existsSync(join(PKG, 'standard-kit', 'assets'))) {
  copy(join(PKG, 'standard-kit', 'assets'), join(OUT, 'standard-kit', 'assets'));
}

for (const [url, source] of [...sharedPhotos, ...sharedArtwork]) {
  cpSync(source, join(WEB, 'public', url));
}

const rawSources = listThemeSources();
// Giữ tài sản tĩnh cho các thư mục chứa phiên bản mới (dam-sen-v2, son-mai-vip, da-yen),
// chỉ đăng ký các mã đang mở bán vào manifest và themes.generated.ts.
for (const baseId of ARCHIVED_BASE) {
  const base = rawSources.find(source => source.id === baseId);
  if (base) copy(base.dir, join(OUT, 'themes', baseId));
}
const sources = publishedSources(rawSources);
const themeIds = [...sources.map(source => source.id), ...STANDARD_CATALOG.map(entry => entry.id)];

if (new Set(themeIds).size !== themeIds.length) throw new Error('Trùng ID mẫu thiệp');
const serializeTopics = list =>
  (Array.isArray(list) ? list : []).map(t => ({
    id: t.id,
    name: t.name || t.id,
    ...(t.desc ? { desc: t.desc } : {}),
    ...(t.swatch ? { swatch: [...t.swatch] } : {}),
    ...(t.themeColor ? { themeColor: t.themeColor } : {}),
  }));

const manifestThemes = [];
const tsImports = [];
const tsEntries = [];
if (STANDARD_CATALOG.length) {
  tsImports.push('import { getStandardTheme, STANDARD_DEMOS } from "../../../../packages/standard-kit/src/index.js";');
}

for (const {id,dir:srcDir,collection,edition,entry:entryFile,demoFile} of sources) {
  const dest = join(OUT, 'themes', id);
  const sourceId = basename(srcDir);
  const moduleName = edition ? edition + '.js' : 'theme.js';
  if (edition) {
    mkdirSync(dest, { recursive: true });
    writeFileSync(join(dest, 'theme.js'), "export { default } from '../" + sourceId + "/" + moduleName + "';\n");
    writeFileSync(join(dest, 'theme.css'), `@import "../${sourceId}/${existsSync(join(srcDir, themeFile(sourceId, edition + ".css"))) ? edition : "theme"}.css";\n`);
  } else {
    copy(srcDir, dest);
  }
  rmSync(join(dest, 'node_modules'), { recursive: true, force: true });

  const mod = (await import(pathToFileURL(join(srcDir, entryFile)).href)).default;
  if (!['basic', 'premium', 'signature'].includes(mod.tier)) throw new Error(`Mẫu ${id} cần khai tier basic, premium hoặc signature`);
  const collectionOf = mod.tier === 'signature' ? 'signature' : mod.tier === 'premium' ? 'premium' : 'standard';
  const demo = JSON.parse(readFileSync(join(srcDir, demoFile), 'utf8'));
  if (edition) demo.slug = "demo-" + id;
  const assetBase = `/_e/themes/${sourceId}/`;
  const preview = resolvePreview(sourceId, demo);

  manifestThemes.push({
    id: mod.id || id,
    collection: collectionOf,
    sourceGroup: collection.id,
    creator: collection.creator,
    name: mod.name || id,
    version: mod.version || '1.0.0',
    layout: mod.layout || 'scroll',
    tier: mod.tier || 'basic',
    category: mod.category || 'doc-ban',
    gateMs: mod.gateMs ?? 450,
    ...(mod.tagline ? { tagline: mod.tagline } : {}),
    ...(mod.moment ? { moment: { ...mod.moment } } : {}),
    topics: serializeTopics(mod.topics),
    palettes: serializeTopics(mod.palettes),
    assetBase,
    preview,
    demo: {
      groom: demo?.groom?.short || '',
      bride: demo?.bride?.short || '',
      date: demo?.date || '',
      city: demo?.city || '',
    },
  });

  const ident = toIdent(id);
  tsImports.push(
    `import ${ident}Theme from "../../../../packages/${collection.folder}/${sourceId}/${entryFile}";`,
    `import ${ident}Demo from "../../../../packages/${collection.folder}/${sourceId}/${demoFile}";`
  );
  tsEntries.push(
    `  "${id}": {\n    id: "${id}",\n    collection: "${collectionOf}",\n    creator: "${collection.creator}",\n    theme: ${ident}Theme as unknown as ThemeSpec,\n    demo: ${edition ? `{ ...${ident}Demo, slug: "demo-${id}" }` : ident + "Demo"} as unknown as ThemeDemoData,\n    assetBase: "${assetBase}",\n    preview: "${preview}",\n  },`
  );
}

// Publish only registered tier files. Preserve URLs used by existing invitations.
for (const [original, source] of publicFiles) {
  const target = join(OUT, original.replace('standard-kit/src/', 'standard-kit/'));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, publicSource(source, readFileSync(join(PKG, source), 'utf8')));
}
for (const entry of STANDARD_CATALOG) {
  const { id, layoutId } = entry;
  const dest = join(OUT, 'themes', id);
  mkdirSync(dest, { recursive: true });
  writeFileSync(join(dest, 'theme.js'), `import { getStandardTheme } from '@sayhello/standard-kit';\nexport default getStandardTheme(${JSON.stringify(id)});\n`, 'utf8');
  const cssTarget = existsSync(join(PKG, sourcePath(`standard-kit/src/editions/${id}.css`)))
    ? `editions/${id}.css`
    : id === 'trau-cau-premium'
      ? 'editions/trau-cau.css'
      : layoutId === 'relief'
        ? 'relief/theme.css'
        : `layouts/${layoutId}.css`;
  if (themeFile(id, 'theme.css') === 'theme.css') {
    writeFileSync(join(dest, 'theme.css'), `@import "../../standard-kit/${cssTarget}";\n`, 'utf8');
  }

  const mod = STANDARD_THEMES[id];
  const demo = STANDARD_DEMOS[id];
  const assetBase = `/_e/themes/${id}/`;
  const preview = resolvePreview(id, demo);
  manifestThemes.push({
    id,
    collection: mod.tier === 'basic' ? 'standard' : mod.tier,
    sourceGroup: 'standard-kit',
    creator: 'Standard Kit',
    name: mod.name || id,
    version: mod.version || '1.0.0',
    layout: mod.layout || 'scroll',
    tier: mod.tier,
    category: mod.category || 'hien-dai',
    gateMs: mod.gateMs ?? 480,
    ...(mod.tagline ? { tagline: mod.tagline } : {}),
    ...(mod.moment ? { moment: { ...mod.moment } } : {}),
    topics: serializeTopics(mod.topics),
    palettes: serializeTopics(mod.palettes),
    assetBase,
    preview,
    demo: {
      groom: demo?.groom?.short || '',
      bride: demo?.bride?.short || '',
      date: demo?.date || '',
      city: demo?.city || '',
    },
  });

  tsEntries.push(
    `  "${id}": {\n    id: "${id}",\n    collection: "${mod.tier === 'basic' ? 'standard' : mod.tier}",\n    creator: "Standard Kit",\n    theme: getStandardTheme(${JSON.stringify(id)}) as unknown as ThemeSpec,\n    demo: STANDARD_DEMOS[${JSON.stringify(id)}] as unknown as ThemeDemoData,\n    assetBase: "${assetBase}",\n    preview: "${preview}",\n  },`
  );
}

writeFileSync(
  MANIFEST_JSON,
  JSON.stringify({ version: 1, themes: manifestThemes }, null, 2) + '\n',
  'utf8'
);

const generatedTs = [
  '// Auto-generated by apps/web/scripts/sync-engine.mjs — do not edit manually.',
  'import type { ThemeDemoData, ThemeRegistryEntry, ThemeSpec } from "./theme-types";',
  '',
  ...tsImports,
  '',
  'export const THEMES: Record<string, ThemeRegistryEntry> = {',
  ...tsEntries,
  '};',
  '',
  'export const THEME_LIST: ThemeRegistryEntry[] = Object.values(THEMES);',
  '',
].join('\n');

writeFileSync(GENERATED_TS, generatedTs, 'utf8');
console.log(`✓ Đã đồng bộ bộ máy thiệp và ${themeIds.length} mẫu vào public/_e/ & themes.generated.ts (${themeIds.join(', ')})`);

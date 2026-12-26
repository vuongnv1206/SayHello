// Only adjacent, independent scenes can trade places.
const layouts = new Map([
  ['phong-thu', { optional: ['album'] }],
  ['stitch', { optional: ['chuyen', 'album', 'mau', 'loi-nhan'], pair: ['chuyen', 'album'] }],
  ['hiyori-b', { optional: ['chuyen', 'album', 'trang-phuc', 'luu-y'], pair: ['trang-phuc', 'luu-y'] }],
]);

// Only standalone scenes are optional. Grouped sections move or hide as a unit.
function register(ids, optional, pair) {
  for (const id of ids) layouts.set(id, { optional, pair });
}
const storyAlbum = ['chuyen', 'album'];
const editorial = [...storyAlbum, 'luu-y', 'loi-nhan'];
register(['tin-hy'], ['album']);
register(['vows'], storyAlbum, storyAlbum);
register(['heritage'], [...storyAlbum, 'thu', 'luu-y'], storyAlbum);
register(['starlit'], [...storyAlbum, 'loi-nhan'], storyAlbum);
register(['exhibit', 'xitie-chinese', 'hiyori-winter', 'herbier', 'kappan', 'hiyori-a'], editorial, storyAlbum);
register(['papercloud', 'jardim'], editorial, ['album', 'chuyen']);
register(['botanical-pressed-wildflower', 'wild-stems'],
  [...storyAlbum, 'chuong-trinh', 'loi-nhan', 'luu-tru', 'di-lai'], storyAlbum);
register(['korean'], [...editorial, 'dan-do'], storyAlbum);
register(['omniweb'], editorial, ['luu-y', 'loi-nhan']);
register(['a-good-day', 'alwaysus', 'ecardgarden'], [...editorial, 'lich-trinh'], ['luu-y', 'loi-nhan']);
register(['chi-hong', 'moc-ban', 'sao-roi', 'trang-non', 'but-nghien', 'gam-son'],
  [...editorial, 'lich-trinh'], ['album', 'loi-nhan']);
register(['everafter', 'lanna'], editorial, ['album', 'loi-nhan']);

// Only offer switches where the surrounding scene still makes sense without the block.
const dateParts = new Map([
  ['stitch', ['calendar', 'lunar', 'countdown']],
  ['vows', ['calendar', 'lunar', 'countdown']],
  ['korean', ['calendar', 'countdown']],
  ['starlit', ['calendar', 'countdown']],
  ...['heritage', 'exhibit', 'everafter', 'hiyori-a', 'hiyori-b', 'botanical-pressed-wildflower', 'wild-stems']
    .map(id => [id, ['countdown']]),
]);

export function calendarOptions(theme) {
  return [...(dateParts.get(theme) || [])];
}

export function readLayout(theme, input) {
  const rule = layouts.get(theme);
  if (!Array.isArray(input)) return [];
  const allowed = (rule?.optional || []).map(id => 'hide:' + id);
  if (rule?.pair) allowed.push('swap:' + rule.pair[0]);
  allowed.push(...calendarOptions(theme).map(part => "omit:" + part));
  return allowed.filter(token => input.includes(token));
}

export function arrangeScenes(theme, input) {
  const layout = readLayout(theme.id, input);
  const rule = layouts.get(theme.id);
  const scenes = theme.scenes.slice();
  const pair = rule?.pair;
  const i = pair ? scenes.findIndex(s => s.id === pair[0]) : -1;
  const swap = i >= 0 && scenes[i + 1]?.id === pair[1] ? 'swap:' + pair[0] : '';
  if (swap && layout.includes(swap)) [scenes[i], scenes[i + 1]] = [scenes[i + 1], scenes[i]];
  return scenes.map(scene => ({
    scene,
    optional: rule?.optional.includes(scene.id),
    hidden: layout.includes('hide:' + scene.id),
    swap: pair?.includes(scene.id) ? swap : '',
  }));
}

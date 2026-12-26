// Only adjacent, independent scenes can trade places.
const layouts = new Map([
  ['phong-thu', { optional: ['album'] }],
  ['stitch', { optional: ['chuyen', 'album', 'mau', 'loi-nhan'], pair: ['chuyen', 'album'] }],
  ['hiyori-b', { optional: ['chuyen', 'album', 'trang-phuc', 'luu-y'], pair: ['trang-phuc', 'luu-y'] }],
]);

export function readLayout(theme, input) {
  const rule = layouts.get(theme);
  if (!rule || !Array.isArray(input)) return [];
  const allowed = rule.optional.map(id => 'hide:' + id);
  if (rule.pair) allowed.push('swap:' + rule.pair[0]);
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

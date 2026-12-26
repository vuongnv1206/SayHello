// Preserve each design's choice of the first or last word in the short name.
const positions = new Map([
  ['stitch', 0], ['jardim', 0], ['heritage', 0], ['korean', 0],
  ['phong-thu', -1], ['hiyori-b', -1], ['dao-xuan', -1],
]);

export const hasMonogram = theme => positions.has(theme);

export function initialLetter(value) {
  if (typeof value !== 'string') return '';
  const letter = value.normalize('NFC').match(/\p{L}\p{M}*/u)?.[0];
  if (!letter || letter.length > 8) return '';
  const upper = letter.toLocaleUpperCase('vi');
  return /^\p{L}\p{M}*$/u.test(upper) ? upper : letter;
}

export function monogram(theme, groom, bride, order, groomInitial = '', brideInitial = '') {
  const auto = name => initialLetter(String(name || '').trim().split(/\s+/).at(positions.get(theme) ?? 0));
  const g = initialLetter(groomInitial) || auto(groom);
  const b = initialLetter(brideInitial) || auto(bride);
  const [first, second] = order === 'bride-first' ? [b, g] : [g, b];
  return { groom: g, bride: b, first, second };
}

// Small, curated sets. Quiet editorial layouts keep a single optional toast.
const airy = new Set(['bien-som','linh-lan','starlit','wild-stems','dam-sen-v2','botanical-pressed-wildflower','tan-cay-chang-vang','sao-roi','lanna','jardim','hoa-ep','stitch']);
const festive = new Set(['xitie-chinese','hong-thiep','hong-thiep-premium','dao-xuan','da-yen','gam-son','mam-qua','tin-hy','ao-dai','ao-dai-premium','trau-cau-premium','son-mai-vip']);
/** @param {string} theme @param {string} [palette] */
export function wishStyles(theme, palette = '') {
  if (theme === 'phong-thu') {
    if (palette === 'nau-tram') return ['toast'];
    return ['toast',palette === 'reu-sau' ? 'bubble' : 'fly'];
  }
  if (airy.has(theme)) return ['toast','bubble'];
  if (festive.has(theme)) return ['toast','fly'];
  return ['toast'];
}

/** @param {string} theme @param {string} palette @param {unknown} value */
export function wishStyle(theme, palette, value) {
  return typeof value === 'string' && wishStyles(theme,palette).includes(value) ? value : 'off';
}

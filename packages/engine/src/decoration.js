// Frozen compatibility list at 36563b4. Never regenerate from the live catalog.
const legacy = new Set([
  'bien-som', 'cua-dong-duong', 'dam-sen', 'dao-xuan', 'gio-lanh',
  'hop-nhan', 'khan-voan', 'mam-qua', 'phong-thu', 'son-mai',
  'thap-ly', 'trau-cau', 'gio-lanh-standard', 'gio-lanh-vip', 'gio-lanh-nhat-quang',
  'son-mai-vip', 'dam-sen-v2', 'da-yen', 'lich-ban', 'hoa-ep',
  'le-duong-premium', 'le-duong-vip', 'thiep-noi-anh-vip', 'thiep-noi-vip', 'so-luu-niem',
  'ban-do-hen-uoc', 'buu-thiep-que-nha', 'den-trang', 'ao-dai', 'hong-trang',
  'le-duong', 'trang-nga', 'cuon-phim', 'tiec-duoi-tan-cay', 'hong-thiep',
  'thu-tay', 'linh-lan', 'tap-chi-cuoi', 'den-trang-bac', 'cuon-phim-am-ban',
  'tan-cay-chang-vang', 'tap-chi-an-pham', 'hai-mien', 'phong-su-cuoi', 'tin-hy',
  'hong-thiep-premium', 'trau-cau-premium', 'ao-dai-premium',
]);

export function decorationsFor(theme) {
  const premium = ['premium', 'signature'].includes(theme.tier);
  const vip = theme.tier === 'signature';
  const enabled = key => theme.decorations == null ? legacy.has(theme.id) : theme.decorations.includes(key);
  return {
    foil: premium && enabled('foil'),
    depth: enabled('depth'),
    progress: premium && enabled('progress'),
    sheen: vip && enabled('sheen'),
    bloom: vip && enabled('bloom'),
    album: enabled('album') ? theme.tier || 'basic' : 'basic',
    petals: enabled('petals') ? theme.tier || 'basic' : 'basic',
    touch: enabled('touch') ? theme.touch : { mode: 'minimal' },
  };
}

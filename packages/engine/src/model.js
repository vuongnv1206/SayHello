// Biến dữ liệu thiệp (invite.json hoặc bản ghi Supabase) thành ctx mà các cảnh dùng để dựng HTML.
// Chạy được trên máy chủ: không đọc location/window. Tên khách mời (?k=) do trình duyệt điền vào chỗ [data-guest].
import { html, br, splitText } from './html.js';
import { fmt, gcalUrl, icsUrl } from './date.js';
import { createVoice, VOICES } from './voice.js';

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Gộp mặc định của mẫu với dữ liệu thiệp: object gộp sâu, mảng và giá trị đơn thì dữ liệu thiệp thắng
export function merge(base, over) {
  if (Array.isArray(over) || typeof over !== 'object' || over === null) return over === undefined ? base : over;
  const out = { ...(base && typeof base === 'object' && !Array.isArray(base) ? base : {}) };
  for (const k of Object.keys(over)) {
    if (UNSAFE_KEYS.has(k)) continue;
    const baseVal = base && typeof base === 'object' && Object.hasOwn(base, k) ? base[k] : undefined;
    out[k] = merge(baseVal, over[k]);
  }
  return out;
}

export const mapUrl = p => p ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.coords || p.address || p.label || '') : '';

const safeQrUrl = u => {
  if (typeof u !== 'string') return '';
  const s = u.trim();
  return /^(?:https?:\/\/|\/(?!\/))[^\s"'<>]+$/i.test(s) ? s : '';
};

export const qrUrl = (a, note = '') => {
  if (!a) return '';
  const customQr = typeof a.qr === 'string' ? a.qr.trim() : '';
  if (customQr) return safeQrUrl(customQr);
  return a.bankCode && a.number
    ? `https://img.vietqr.io/image/${encodeURIComponent(a.bankCode)}-${encodeURIComponent(a.number)}-qr_only.png?accountName=${encodeURIComponent(a.name || '')}&addInfo=${encodeURIComponent(note || '')}`
    : '';
};

// Ảnh trong dữ liệu ghi tương đối ("images/anh1.jpg"): gắn vào gốc ảnh của thiệp
const absolutize = (src, base) => !src || /^(https?:|data:|\/)/.test(src) ? src || '' : base.replace(/\/?$/, '/') + src.replace(/^\.\//, '');

// Buổi lễ được báo tin: thành hôn (tân hôn) trước, rồi vu quy và các tên lễ khác. Buổi tiệc, lễ đính hôn không tính
export function announceEvent(events) {
  const ten = e => String(e?.title || '').normalize('NFC').trim().toLocaleLowerCase('vi');
  // tên có chữ "tiệc" chỉ được nhận khi mở đầu bằng "lễ", và xếp sau buổi thuần lễ
  const coTiec = e => ten(e).includes('tiệc');
  const le = (events || []).filter(e => !coTiec(e) || ten(e).startsWith('lễ')).sort((a, b) => coTiec(a) - coTiec(b));
  return le.find(e => /thành hôn|tân hôn/.test(ten(e))) || le.find(e => /vu quy|hằng thuận|hôn phối|hôn lễ|lễ cưới/.test(ten(e))) || null;
}

export function buildContext(theme, invite, { assetBase = '' } = {}) {
  const d = merge(theme.defaults || {}, invite || {});
  // Thiệp báo hỷ (kind: 'bao-hy'): báo tin cho người không mời tiệc. Cùng mẫu, đổi lời; không hồi âm, mừng cưới, đếm ngược
  // Thiệp chỉ có buổi tiệc thì không có gì để báo: không dựng thiệp báo hỷ, để giờ tiệc không lộ ra
  const le = announceEvent(d.events);
  const announce = d.kind === 'bao-hy' && !!theme.announce && (!!le || !d.events?.length);
  if (announce) {
    d.texts = { ...d.texts, ...theme.announce.texts };
    // Lời riêng cặp đôi viết cho thiệp mời không dùng lại ở thiệp báo tin
    delete d.texts.rsvpLead; delete d.texts.thanksCustom;
    d.accounts = []; d.guestGroups = [];
    delete d.title; delete d.description;
    // Người không mời tiệc chỉ được báo một mốc: lễ thành hôn (hoặc vu quy), không ghi giờ tiệc
    if (le) { d.events = [{ ...le, main: true }]; d.date = le.date || d.date; d.places = (d.places || []).filter(p => p.address && p.address === le.address); }
    if (/vu quy/i.test(le?.title || '')) {
      for (const [k, v] of Object.entries(d.texts || {})) if (typeof v === 'string') d.texts[k] = v.replace(/lễ thành hôn/g, 'lễ vu quy').replace(/Lễ thành hôn/g, 'Lễ vu quy');
    }
  }
  if (!d.groom?.short || !d.bride?.short) throw new TypeError('Thiếu tên cô dâu hoặc chú rể (groom.short, bride.short)');
  const [first, second] = d.order === 'bride-first' ? [d.bride, d.groom] : [d.groom, d.bride];
  // Thiệp được chọn giọng riêng (invite.voice); giá trị lạ thì theo mẫu
  const voice = Object.hasOwn(VOICES, d.voice) ? d.voice : theme.voice;
  const say = createVoice(voice, theme.voiceText);
  const images = d.images || {};
  const album = (images.album || []).map(s => absolutize(s, assetBase)).filter(Boolean);
  const events = (d.events || []).map(e => {
    const cal = { title: `${e.title} · ${first.short} & ${second.short}`, date: e.date, place: [e.venue, e.address].filter(Boolean).join(', ') };
    return { ...e, gcal: gcalUrl(cal), ics: icsUrl(cal) };
  });
  const main = events.find(e => e.main) || events[events.length - 1] || null;

  return {
    theme, data: d, voice, say, html, br, fmt, splitText, announce,
    texts: d.texts || {},
    names: { groom: d.groom.short, bride: d.bride.short, first: first.short, second: second.short, pair: `${first.short} & ${second.short}`, firstFull: first.full || first.short, secondFull: second.full || second.short },
    date: d.date, city: d.city || '',
    events, main,
    places: (d.places || []).map(p => ({ ...p, url: mapUrl(p) })),
    story: d.story || [], families: d.families || [], accounts: d.accounts || [],
    album, captions: images.captions || [],
    // Ảnh theo ô (hero, groom, bride, thanks...), thiếu thì lấy ảnh thứ i trong album
    img(slot, i = 0) { return absolutize(images[slot], assetBase) || album[i % Math.max(1, album.length)] || ''; },
    // Cặp ảnh nền + lớp tách người 2.5D (fallback mượt về fg: '' nếu không có ảnh tách)
    imgPair(slot, i = 0) {
      const slotSrc = typeof images[slot] === 'string' ? absolutize(images[slot], assetBase) : '';
      const bg = slotSrc || album[i % Math.max(1, album.length)] || '';
      const rawFg = images.cutouts?.[slot] || images[`${slot}Cutout`] || (Array.isArray(images.albumCutouts) ? images.albumCutouts[i] : '') || '';
      const fg = typeof rawFg === 'string' && rawFg ? absolutize(rawFg, assetBase) : '';
      return { bg, fg };
    },
    // Chỗ điền tên khách: máy chủ để chữ mặc định, trình duyệt thay bằng ?k= nếu có
    guest(fallback = say('guest')) { return html`<span data-guest data-fallback="${fallback}">${fallback}</span>`; },
    has(feature) {
      if (theme.features?.[feature] === 'off') return false;
      if (announce && ['rsvp', 'gift', 'countdown'].includes(feature)) return false;
      if (feature === 'gift') return !!(d.accounts || []).length;
      if (feature === 'map') return !!(d.places || []).length;
      if (feature === 'story') return !!(d.story || []).length;
      if (feature === 'album') return album.length > 0;
      return true;
    },
  };
}

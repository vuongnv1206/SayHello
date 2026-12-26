// Biến dữ liệu thiệp (invite.json hoặc bản ghi Supabase) thành ctx mà các cảnh dùng để dựng HTML.
// Chạy được trên máy chủ: không đọc location/window. Tên khách mời (?k=) do trình duyệt điền vào chỗ [data-guest].
import { readLayout } from './section-layout.js';
import { defaultHost, invitationCopy } from './invitation-copy.js';
import { monogram } from './monogram.js';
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

export { mapUrl } from './maps.js';
import { mapUrl } from './maps.js';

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
export const absolutize = (src, base) => !src || /^(https?:|data:|\/)/.test(src) ? src || '' : base.replace(/\/?$/, '/') + src.replace(/^\.\//, '');

// Buổi lễ được báo tin: thành hôn (tân hôn) trước, rồi vu quy và các tên lễ khác. Buổi tiệc, lễ đính hôn không tính
export function announceEvent(events) {
  const ten = e => String(e?.title || '').normalize('NFC').trim().toLocaleLowerCase('vi');
  // tên có chữ "tiệc" chỉ được nhận khi mở đầu bằng "lễ", và xếp sau buổi thuần lễ
  const coTiec = e => ten(e).includes('tiệc');
  const le = (events || []).filter(e => !coTiec(e) || ten(e).startsWith('lễ')).sort((a, b) => coTiec(a) - coTiec(b));
  return le.find(e => /thành hôn|tân hôn/.test(ten(e))) || le.find(e => /vu quy|hằng thuận|hôn phối|hôn lễ|lễ cưới/.test(ten(e))) || null;
}

// Buổi của nhà gái trước ngày cưới: chỉ thiệp ăn hỏi dùng
export function engagementEvents(events) {
  return (events || []).filter(e => /ăn hỏi|đính hôn|dạm ngõ|nạp tài/.test(String(e?.title || '').normalize('NFC').toLocaleLowerCase('vi')));
}

// Loại thiệp ngoài thiệp mời: invite.kind -> khối mẫu phải khai và những tính năng không dùng
export const CARD_KINDS = {
  'bao-hy': { key: 'announce', off: ['rsvp', 'gift', 'countdown'] },
  'an-hoi': { key: 'engagement', off: ['rsvp', 'gift'] },
  'cam-on': { key: 'thankyou', off: ['rsvp', 'gift', 'countdown', 'map'] },
};

// Dữ liệu dựng được loại thiệp này không: báo hỷ cần buổi lễ (thiệp chưa khai buổi nào thì cho qua), ăn hỏi cần buổi ăn hỏi
export function kindReady(kind, events) {
  if (kind === 'bao-hy') return !!announceEvent(events) || !events?.length;
  if (kind === 'an-hoi') return engagementEvents(events).length > 0;
  return Object.hasOwn(CARD_KINDS, kind);
}

const placesAt = (places, events) => (places || []).filter(p => events.some(e => (p.address && p.address === e.address) || (p.label && p.label === e.title)));

export function buildContext(theme, invite, { assetBase = '', topic = '' } = {}) {
  const d = merge(theme.defaults || {}, invite || {});
  // Thiệp theo loại (kind): báo hỷ, ăn hỏi, cảm ơn. Cùng mẫu, đổi lời, bỏ phần không dùng.
  // Mẫu chưa khai hoặc dữ liệu chưa đủ thì dựng như thiệp mời (báo hỷ chỉ có buổi tiệc thì không dựng, để giờ tiệc không lộ ra)
  const spec = Object.hasOwn(CARD_KINDS, d.kind) ? CARD_KINDS[d.kind] : null;
  const kind = spec && theme[spec.key] && kindReady(d.kind, d.events) ? d.kind : '';
  const announce = kind === 'bao-hy';
  if (kind) {
    d.texts = { ...d.texts, ...theme[spec.key].texts };
    // Lời riêng cặp đôi viết cho thiệp mời không dùng lại ở thiệp khác
    delete d.texts.letter; delete d.texts.rsvpLead; delete d.texts.thanksCustom;
    d.accounts = []; d.guestGroups = [];
    delete d.title; delete d.description;
    const le = announceEvent(d.events);
    if (kind === 'an-hoi') {
      const hoi = engagementEvents(d.events);
      d.events = hoi.map((e, i) => ({ ...e, main: i === 0 }));
      d.date = hoi[0].date || d.date;
      d.places = placesAt(d.places, hoi);
    } else {
      // Báo hỷ và cảm ơn chỉ giữ một mốc: lễ thành hôn (hoặc vu quy), không ghi giờ tiệc.
      // Thiệp cảm ơn gửi người đã dự nên khi không có buổi lễ thì lấy buổi chính
      const moc = le || (announce ? null : (d.events || []).find(e => e.main) || (d.events || []).at(-1));
      if (moc) {
        d.events = [{ ...moc, main: true }]; d.date = moc.date || d.date;
        d.places = announce ? (d.places || []).filter(p => p.address && p.address === moc.address) : [];
        // thiệp cảm ơn không mời ai tới đâu nữa: bỏ nơi tổ chức
        if (!announce) {
          delete d.events[0].venue; delete d.events[0].address; d.city = '';
          // chỉ giữ ngày: giờ làm lễ không còn ý nghĩa sau ngày cưới
          d.date = String(d.date || '').slice(0, 10); d.events[0].date = d.date;
        }
      }
      if (/vu quy/i.test(moc?.title || '')) {
        for (const [k, v] of Object.entries(d.texts || {})) if (typeof v === 'string') d.texts[k] = v.replace(/lễ thành hôn/g, 'lễ vu quy').replace(/Lễ thành hôn/g, 'Lễ vu quy');
      }
    }
  }
  if (!d.groom?.short || !d.bride?.short) throw new TypeError('Thiếu tên cô dâu hoặc chú rể (groom.short, bride.short)');
  const [first, second] = d.order === 'bride-first' ? [d.bride, d.groom] : [d.groom, d.bride];
  // Thiệp được chọn giọng riêng (invite.voice); giá trị lạ thì theo mẫu
  const voice = Object.hasOwn(VOICES, d.voice) ? d.voice : theme.voice;
  const selected = topic || d.topic || d.palette;
  const variant = theme.topics?.find(t => t.id === selected) || theme.palettes?.find(t => t.id === selected);
  const host = defaultHost(theme, variant || theme.topics?.[0] || theme.palettes?.[0]);
  const wording = d.wording || (d.useVoiceDefaults ? { host } : null);
  const invitation = kind || theme.id === 'tin-hy' ? null : invitationCopy(wording, voice, host);
  if (invitation) {
    d.texts = { ...d.texts, inviteKicker: invitation.greeting, kinhMoi: invitation.greeting, inviteLine: invitation.ending, giftLead: invitation.giftLead, rsvpLead: d.customLead || d.texts?.rsvpLeadCustom || invitation.rsvpLead,
      thanksCustom: d.texts?.thanksCustom || invitation.thanksCustom };
  }
  const say = createVoice(voice, theme.voiceText);
  const images = d.images || {};
  const album = (images.album || []).map(s => absolutize(s, assetBase)).filter(Boolean);
  const layout = readLayout(theme.id, d.sectionLayout);
  const events = (d.events || []).map(e => {
    const cal = { title: `${e.title} · ${first.short} & ${second.short}`, date: e.date, place: [e.venue, e.address].filter(Boolean).join(', ') };
    return { ...e, ...(layout.includes('omit:lunar') ? { lunar: '' } : {}), gcal: gcalUrl(cal), ics: icsUrl(cal) };
  });
  const main = events.find(e => e.main) || events[events.length - 1] || null;

  return {
    theme, data: d, invitation, voice, say,
    invitationLine() {
      return invitation ? html`${invitation.greeting} ${this.guest()} ${invitation.ending}` : '';
    }, html, br, fmt, splitText, announce, kind,
    texts: d.texts || {},
    monogram: monogram(theme.id, d.groom.short, d.bride.short, d.order, d.groomInitial, d.brideInitial),
    names: { groom: d.groom.short, bride: d.bride.short, first: first.short, second: second.short, pair: `${first.short} & ${second.short}`, firstFull: first.full || first.short, secondFull: second.full || second.short },
    date: d.date, city: d.city || '',
    events, main,
    places: (d.places || []).map(p => {
      const stop = events.find(e => e.arrival && e.venue && e.address && e.address === p.address && e.title === p.label);
      return { ...p, url: mapUrl(stop ? { ...p, address: [stop.venue, p.address].join(', ') } : p) };
    }),
    story: d.story || [], families: d.families || [], accounts: d.accounts || [],
    album, captions: images.captions || [],
    // Ảnh theo ô (hero, groom, bride, thanks...), thiếu thì lấy ảnh thứ i trong album
    img(slot, i = 0) { if (images.personal && ["bride","groom"].includes(slot) && !images[slot]) return ""; return absolutize(images[slot], assetBase) || album[i % Math.max(1, album.length)] || ''; },
    // Cặp ảnh nền + lớp tách người 2.5D (fallback mượt về fg: '' nếu không có ảnh tách)
    imgPair(slot, i = 0) {
      const slotSrc = typeof images[slot] === 'string' ? absolutize(images[slot], assetBase) : '';
      const bg = slotSrc || album[i % Math.max(1, album.length)] || '';
      const rawFg = images.cutouts?.[slot] || images[`${slot}Cutout`] || (Array.isArray(images.albumCutouts) ? images.albumCutouts[i] : '') || '';
      const fg = typeof rawFg === 'string' && rawFg ? absolutize(rawFg, assetBase) : '';
      return { bg, fg };
    },
    // Chỗ điền tên khách: máy chủ để chữ mặc định, trình duyệt thay bằng ?k= nếu có
    guest(fallback = say('guest')) { return html`<span data-guest data-fallback="${invitation?.guest || fallback}">${invitation?.guest || fallback}</span>`; },
    has(feature) {
      if (layout.includes('omit:' + feature)) return false;
      if (theme.features?.[feature] === 'off') return false;
      if (kind && spec.off.includes(feature)) return false;
      if (feature === 'gift') return !!(d.accounts || []).length;
      if (feature === 'map') return !!(d.places || []).length;
      if (feature === 'story') return !!(d.story || []).length;
      if (feature === 'album') return album.length > 0;
      return true;
    },
  };
}

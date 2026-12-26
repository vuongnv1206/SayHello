import { videoSource } from "./video.js";
import { wishStyle } from "./wish-motion.js";
import { MUSIC_TRACKS, uploadId, musicOptions } from './music.js';
import { readMilestones } from './milestones.js';
import { googleMapsLink } from './maps.js';
import { initialLetter } from './monogram.js';
import { readLayout } from './section-layout.js';
const paperThemes=['botanical-pressed-wildflower','wild-stems'];
// Kiểm tra dữ liệu cặp đôi nhập khi tạo hoặc sửa thiệp, và ghép nó lên dữ liệu mặc định của mẫu.
// Dùng ở máy chủ; giới hạn khớp với ràng buộc trong supabase/migrations/.
import { isInviteSlug } from './guest-input.js';
import { readWording } from './invitation-copy.js';
import { VOICES } from './voice.js';

// Mã ngân hàng theo VietQR (img.vietqr.io)
/** @type {[string, string][]} */
export const BANKS = [
  ['VCB', 'Vietcombank'], ['TCB', 'Techcombank'], ['MB', 'MB Bank'], ['ACB', 'ACB'], ['BIDV', 'BIDV'],
  ['ICB', 'VietinBank'], ['VPB', 'VPBank'], ['TPB', 'TPBank'], ['STB', 'Sacombank'], ['VIB', 'VIB'],
  ['VBA', 'Agribank'], ['OCB', 'OCB'], ['MSB', 'MSB'], ['SHB', 'SHB'], ['HDB', 'HDBank'],
];
export const MAX_EVENTS = 4;
export const MAX_INVITATIONS = 5;
export { MUSIC_TRACKS } from "./music.js";
// Tuỳ chọn hiệu ứng Animation tổng hợp cho thiệp
/** @type {[string, string][]} */
export const FX_PRESETS = [
  ['auto', 'Mặc định theo mẫu'],
  ['hoa-roi', 'Hoa rơi lãng mạn'],
  ['anh-sao', 'Ánh sao lấp lánh'],
  ['kim-tuyen', 'Giấy kim tuyến'],
  ['em-diu', 'Êm dịu tối giản'],
];
// Kiểu xuất hiện của từng khối khi khách lướt tới
/** @type {[string, string][]} */
export const REVEAL_STYLES = [
  ['auto', 'Mặc định theo mẫu'],
  ['mo-dan', 'Mờ dần'],
  ['truot-len', 'Trượt lên'],
  ['phong-nhe', 'Phóng nhẹ'],
  ['vien-sang', 'Sáng dần'],
];
// Database chặn pg_column_size(content) > 12000; jsonb nặng hơn JSON UTF-8 chừng 6-10% nên chặn sớm hơn ở đây
export const MAX_CONTENT_BYTES = 9800;
const SIDES = ['Nhà trai', 'Nhà gái'];
// TextEncoder chứ không dùng Buffer: bộ máy còn chạy trên trình duyệt
export const fitsContent = content => new TextEncoder().encode(JSON.stringify(content)).length <= MAX_CONTENT_BYTES;

const clean = (v, max) => {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  // nửa cặp thay thế đứng lẻ (\p{Surrogate}) không lưu được vào jsonb
  const s = String(v).normalize('NFC').replace(/\p{Surrogate}/gu, '').replace(/[\u0000-\u001f\u007f-\u009f‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, max).join('').trim();
};

// Chỉ lời văn được giữ xuống dòng. Lọc từng dòng trước khi giới hạn tổng số ký tự.
const cleanMessage = value => {
  if (typeof value !== 'string') return clean(value, 200);
  const lines = value.replace(/\r\n?/g, '\n').split('\n').map(line => clean(line, 200));
  return [...lines.join('\n').trim()].slice(0, 200).join('').trim();
};

// "2027-10-24T09:00" (giờ Việt Nam) -> "2027-10-24T09:00:00+07:00"; ngày không có thật (30/02) bị từ chối
const parseLocal = v => {
  const m = typeof v === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v);
  if (!m) return '';
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const t = new Date(Date.UTC(y, mo - 1, d, h, mi));
  const ok = y >= 2020 && y <= 2100 && t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d && h < 24 && mi < 60;
  return ok ? `${v}:00+07:00` : '';
};

// Tên chủ tài khoản VietQR viết hoa không dấu
const accountName = v => clean(v, 40).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toUpperCase();

// Nhà trai, nhà gái: mỗi bên một mục, bỏ mục trống; mẫu tự thêm "Ông", "Bà" nên bỏ danh xưng gõ thừa
const parseFamilies = list => {
  const out = [];
  for (const side of SIDES) {
    const f = (Array.isArray(list) ? list : []).find(x => x && typeof x === 'object' && x.side === side);
    if (!f) continue;
    const father = clean(f.father, 40).replace(/^ông\s+/i, '');
    const mother = clean(f.mother, 40).replace(/^bà\s+/i, '');
    const address = clean(f.address, 80);
    const representative = clean(f.representative, 60).replace(/^đại diện\s*[:·–-]\s*/iu, '');
    const rank = clean(f.rank, 24);
    if (father || mother || address || representative || rank) {
      out.push({ side, father, mother, address, ...(representative ? { representative } : {}), ...(rank ? { rank } : {}) });
    }
  }
  return out;
};

/** @param {string} error */
const fail = error => /** @type {{ ok: false, error: string, value?: undefined }} */ ({ ok: false, error });

/**
 * @returns {{ ok: true, value: any, error?: undefined } | { ok: false, error: string, value?: undefined }}
 * @param {any} body  { slug, theme, palette, published, groom, bride, city, events: [{title,date,venue,address}], main, accounts: [{who,bankCode,number,name}] }
 *   tuỳ chọn: groomFull, brideFull, order ('bride-first'), families: [{side,father,mother,address}], events[].lunar,
 *   voice, music (mã nhạc hoặc 'off'), effects (false: tắt hiệu ứng theo chuột và chạm), rsvpLead, thanks, accepting (nhận hồi âm; không gửi thì giữ như đã lưu)
 * @param {{ slug?: string }} [opts]  khi sửa thiệp, slug lấy từ đường dẫn
 */
export function parseInvitationInput(body, { slug: fixedSlug } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Dữ liệu không đúng định dạng');
  const slug = fixedSlug ?? (typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '');
  if (!isInviteSlug(slug) || slug.length < 3) return fail('Địa chỉ thiệp gồm 3 đến 64 ký tự: chữ không dấu, số và dấu gạch ngang');

  const groom = clean(body.groom, 30);
  const bride = clean(body.bride, 30);
  if (!groom) return fail('Thiếu tên chú rể');
  if (!bride) return fail('Thiếu tên cô dâu');

  const news = body.theme === 'tin-hy';
  if (news) {
    const date = body.events?.[body.main || 0]?.date;
    body = { ...body, main: 0, accounts: [], events: date ? [{title: 'Lễ thành hôn', date}] : [] };
  }
  if (!Array.isArray(body.events) || (!news && body.events.length < 1) || body.events.length > MAX_EVENTS) return fail(`Thiệp cần từ 1 đến ${MAX_EVENTS} buổi lễ`);
  const main = Number.isInteger(body.main) && body.main >= 0 && body.main < body.events.length ? body.main : 0;
  const events = [];
  const countdownIndex = body.events.findIndex(e => e?.countdown === true);
  for (const [i, raw] of body.events.entries()) {
    const e = raw && typeof raw === 'object' ? raw : {};
    const title = clean(e.title, 40);
    const date = parseLocal(e.date);
    const venue = clean(e.venue, 80);
    if (!title) return fail(`Buổi ${i + 1} thiếu tên buổi lễ`);
    if (!date) return fail(`Buổi ${i + 1} có ngày giờ không hợp lệ`);
    if (!news && !venue) return fail(`Buổi ${i + 1} thiếu địa điểm`);
    const lunar = clean(e.lunar, 40);
    const milestones = readMilestones(e.milestones);
    if (e.milestones != null && (!Array.isArray(e.milestones) || milestones.length !== e.milestones.length))
      return fail(`Kiểm tra giờ và tên hoạt động của buổi ${i + 1}`);
    const mapLink = googleMapsLink(e.mapLink);
    if (e.mapLink && !mapLink) return fail(`Buổi ${i + 1} cần liên kết Google Maps hợp lệ`);
    const arrival = body.theme === 'bien-som' ? clean(e.arrival, 240) : '';
    const region = body.theme === 'hai-mien' && clean(e.region, 36);
    const familyRole = body.theme === 'hai-mien' && ['bride','groom'].includes(e.familyRole) && e.familyRole;
    events.push({ title, date, venue, ...(milestones.length ? { milestones } : {}), ...(mapLink ? { mapLink } : {}), ...(i === countdownIndex ? { countdown: true } : {}), ...(region ? {region} : {}), ...(familyRole ? {familyRole} : {}), ...(arrival ? { arrival } : {}), address: clean(e.address, 120), ...(lunar ? { lunar } : {}), ...(i === main ? { main: true } : {}) });
  }

  const accounts = [];
  for (const raw of Array.isArray(body.accounts) ? body.accounts.slice(0, 2) : []) {
    const a = raw && typeof raw === 'object' ? raw : {};
    const number = clean(a.number, 20);
    if (!number && !clean(a.name, 40)) continue; // dòng bỏ trống
    const bank = BANKS.find(([code]) => code === a.bankCode);
    if (!bank) return fail('Chưa chọn ngân hàng cho tài khoản mừng cưới');
    if (!/^\d{6,20}$/.test(number)) return fail('Số tài khoản gồm 6 đến 20 chữ số');
    const name = accountName(a.name);
    if (!name) return fail('Thiếu tên chủ tài khoản');
    accounts.push({ who: a.who === 'Tài khoản chung' ? a.who : a.who === 'Cô dâu' ? 'Cô dâu' : 'Chú rể', bank: bank[1], bankCode: bank[0], number, name });
  }

  const wording = news ? undefined : readWording(body.wording);
  const voice = clean(body.voice, 20);
  if (voice && !Object.hasOwn(VOICES, voice)) return fail('Giọng lời mời không hợp lệ');
  const video = typeof body.video === 'string' ? body.video.trim() : '';
  if (video && !videoSource(video)) return fail('Liên kết video chưa được hỗ trợ. Dùng YouTube, Vimeo hoặc tệp MP4, WebM qua HTTPS.');
  const music = clean(body.music, 64);
  if (music && music !== 'off' && !uploadId(music) && !MUSIC_TRACKS.some(([id]) => id === music)) return fail('Bản nhạc không hợp lệ');
  const wishMotion = wishStyle(body.theme,body.palette,body.wishMotion);
  const fxPreset = clean(body.fxPreset, 20);
  if (fxPreset && !FX_PRESETS.some(([id]) => id === fxPreset)) return fail('Kiểu hiệu ứng không hợp lệ');
  const revealStyle = clean(body.revealStyle, 20);
  if (revealStyle && !REVEAL_STYLES.some(([id]) => id === revealStyle)) return fail('Kiểu xuất hiện không hợp lệ');
  const brideFirst = body.order === 'bride-first';
  const families = parseFamilies(body.families);
  if (brideFirst) families.reverse();
  const letter = (body.theme === 'thu-tay' || news) && typeof body.letter === 'string'
    ? body.letter.slice(0, 1600).split(/\r?\n/).map(line => clean(line, 800)).join('\n').trim()
    : '';
  const rsvpLead = cleanMessage(body.rsvpLead);
  const thanks = cleanMessage(body.thanks);
  const rawStart = Number.parseInt(body.musicStart, 10);
  const musicStart = music && music !== 'off' && Number.isInteger(rawStart) && rawStart > 0 ? Math.min(300, rawStart) : 0;

  // Trường tuỳ chọn chỉ lưu khi có điền
  const chapters = body.theme === 'phong-su-cuoi' ? Object.fromEntries(
    Array.from({length:8}, (_,i) => ['album-'+(i+1), clean(body.chapters?.['album-'+(i+1)], 60)]).filter(([,v])=>v)
  ) : {};
  const rows = value => typeof value === 'string' ? value.split('\n').map(line=>clean(line,240)).filter(Boolean).slice(0,12).join('\n') : '';
  const vows = ['vows','herbier','a-good-day','papercloud','kappan','omniweb','alwaysus','ecardgarden','everafter','chi-hong','moc-ban','sao-roi','trang-non','but-nghien','gam-son','korean','jardim','lanna','hiyori-a','hiyori-b','exhibit',...paperThemes,'heritage','xitie-chinese','hiyori-winter','stitch','starlit'].includes(body.theme) ? {
    ...(paperThemes.includes(body.theme)?{stays:rows(body.vows?.stays),travel:rows(body.vows?.travel)}:{}),
    ...(['exhibit','vows','stitch','starlit','korean',...paperThemes].includes(body.theme)?{contacts:rows(body.vows?.contacts),paperInvite:body.vows?.paperInvite===true}:{}),
    ...(['herbier','a-good-day','papercloud','kappan','omniweb','alwaysus','ecardgarden','everafter','chi-hong','moc-ban','sao-roi','trang-non','but-nghien','gam-son','korean','jardim','lanna','hiyori-a','hiyori-b','exhibit','vows','xitie-chinese','hiyori-winter','heritage','stitch','starlit',...paperThemes].includes(body.theme)?{program:rows(body.vows?.program),tips:rows(body.vows?.tips),deadline:clean(body.vows?.deadline,150)}:{}),
    story: (Array.isArray(body.vows?.story) ? body.vows.story : []).slice(0, 6).map(row=>({
      ...(body.theme==='vows' && Number.isSafeInteger(row?.photo) && row.photo>0 ? {photo:row.photo} : {}),
      date:clean(row?.date, 7),title:clean(row?.title, 64),text:clean(row?.text, 300)
    })).filter(row=>row.title||row.text),
    privateNote:clean(body.vows?.privateNote, 400),
    dressCode:clean(body.vows?.dressCode, 200),
    dressColors:(Array.isArray(body.vows?.dressColors)?body.vows.dressColors:[]).slice(0,4)
      .filter(color=>typeof color==='string' && /^#[a-f0-9]{6}$/i.test(color))
  } : null;
  const groomInitial = initialLetter(body.groomInitial);
  const brideInitial = initialLetter(body.brideInitial);
  const sectionLayout = readLayout(body.theme, body.sectionLayout);
  const content = {
    ...(sectionLayout.length ? { sectionLayout } : {}),
    ...(vows ? {vows} : {}),
    ...(Object.keys(chapters).length ? {chapters} : {}),
    groom: { short: groom, full: clean(body.groomFull, 60) || groom }, bride: { short: bride, full: clean(body.brideFull, 60) || bride },
    city: clean(body.city, 40), date: events[main]?.date || '', events, accounts,
    ...(groomInitial ? { groomInitial } : {}),
    ...(brideInitial ? { brideInitial } : {}),
    ...(brideFirst ? { order: 'bride-first' } : {}),
    ...(wording ? { wording } : {}),
    ...(families.length ? { families } : {}),
    ...(voice ? { voice } : {}),
    ...(video ? { video, videoPoster: ['thanks','none'].includes(body.videoPoster) ? body.videoPoster : 'hero' } : {}),
    ...(body.guestbook === true ? { guestbook: true, ...(wishMotion !== "off" ? {wishMotion} : {}) } : {}),
    ...(music ? { music } : {}),
    ...(musicStart ? { musicStart } : {}),
    ...(music && music !== 'off' && body.musicOptions ? { musicOptions: musicOptions(body.musicOptions,musicStart) } : {}),
    ...(body.shareTextOnly === true ? { shareTextOnly: true } : {}),
    ...(body.effects === false ? { effects: false } : {}),
    ...(fxPreset && fxPreset !== 'auto' ? { fxPreset } : {}),
    ...(revealStyle && revealStyle !== 'auto' ? { revealStyle } : {}),
    ...(letter || rsvpLead || thanks ? { texts: { ...(letter ? { letter: [...letter].slice(0, 800).join('') } : {}), ...(rsvpLead ? { rsvpLead } : {}), ...(thanks ? { thanks } : {}) } } : {}),
  };
  if (!fitsContent(content)) return fail('Nội dung thiệp quá dài, bạn rút gọn bớt lời văn hoặc địa chỉ');

  return {
    ok: /** @type {const} */ (true),
    value: {
      slug,
      theme: clean(body.theme, 40),
      palette: clean(body.palette, 40),
      published: body.published === true,
      accepting: typeof body.accepting === 'boolean' ? body.accepting : undefined,
      content,
    },
  };
}

/** Dữ liệu cho renderDocument: mặc định của mẫu, thay phần của cặp đôi; bỏ tên người thân và lời mẫu của thiệp demo */
export function buildInviteData(demo, content, slug, { accepting = true } = {}) {
  const events = Array.isArray(content?.events) ? content.events : [];
  const { voice, music, texts } = content;
  const hasStoryFields = demo.vowsDemo || demo.hiyoriDemo || ['demo-herbier', 'demo-a-good-day', 'demo-papercloud', 'demo-kappan', 'demo-omniweb', 'demo-alwaysus', 'demo-ecardgarden', 'demo-everafter', 'demo-chi-hong', 'demo-moc-ban', 'demo-sao-roi', 'demo-trang-non', 'demo-but-nghien', 'demo-gam-son', 'demo-korean', 'demo-jardim', 'demo-lanna', 'demo-hiyori-a', 'demo-xitie-chinese', 'demo-hiyori-winter', 'demo-heritage', 'demo-stitch', 'demo-starlit'].includes(demo.slug);
  return {
    ...demo,
    ...(demo.images?.albumSlots ? {images: {...demo.images, chapterStarts:demo.images.albumSlots.map(slot=>content.chapters?.[slot] || '')}} : {}),
    ...(hasStoryFields || ['demo-exhibit',...paperThemes.map(id=>'demo-'+id)].includes(demo.slug) ? {program:content.vows?.program||'',tips:content.vows?.tips||'',deadline:content.vows?.deadline||''} : {}),
    ...(hasStoryFields ? {
      story:content.vows?.story || [],privateNote:content.vows?.privateNote || '',
      dressCode:content.vows?.dressCode || '',dressColors:content.vows?.dressColors || [],
      ...(!demo.images?.personal && !demo.images?.albumSlots ? {images:{album:[]}} : {})
    } : {}),
    ...(paperThemes.includes(demo.slug?.replace(/^demo-/,''))?{stays:content.vows?.stays||'',travel:content.vows?.travel||'',privateNote:content.vows?.privateNote||'',dressCode:content.vows?.dressCode||'',dressColors:content.vows?.dressColors||[],contacts:content.vows?.contacts||''}:{}),
    ...(demo.vowsDemo || ['demo-exhibit', 'demo-stitch', 'demo-starlit', 'demo-korean'].includes(demo.slug) ? {privateNote:content.vows?.privateNote||'',contacts:content.vows?.contacts||'',paperInvite:content.vows?.paperInvite===true} : {}),
    ...(['exhibit',...paperThemes].includes(demo.slug?.replace(/^demo-/, '')) ? { story: content.vows?.story || [], ...(!demo.images?.personal && !demo.images?.albumSlots ? { images: { album: [] } } : {}) } : {}),
    slug, apiUrl: '/api/thiep', guestbook: content.guestbook === true, wishMotion: content.wishMotion, accepting: accepting !== false, order: content.order === 'bride-first' ? 'bride-first' : 'groom-first',
    ...(content.groomInitial ? { groomInitial: content.groomInitial } : {}),
    ...(content.brideInitial ? { brideInitial: content.brideInitial } : {}),
    groom: content.groom, bride: content.bride, city: content.city || '', date: content.date,
    events,
    places: events.filter(e => e.address || e.venue).map(e => ({ label: e.title, address: e.address || e.venue, ...(e.mapLink ? { mapLink: e.mapLink } : {}) })),
    accounts: Array.isArray(content.accounts) ? content.accounts : [],
    ...(content.wording ? { wording: content.wording } : {}),
    ...(content.voice && !content.wording ? { useVoiceDefaults: true, customLead: texts?.rsvpLead || "" } : {}),
    families: Array.isArray(content.families) ? content.families : [], guestGroups: [],
    ...(voice ? { voice } : {}),
    effects: content.effects !== false,
    ...(content.fxPreset ? { fxPreset: content.fxPreset } : {}),
    ...(content.sectionLayout ? { sectionLayout: content.sectionLayout } : {}),
    ...(content.revealStyle ? { revealStyle: content.revealStyle } : {}),
    ...(content.video ? {video:content.video,videoPoster:content.videoPoster} : {}),
    ...(music ? { musicSelected: true, music: uploadId(music) ? "/api/thiep/" + encodeURIComponent(slug) + "/nhac/" + uploadId(music) + "/" : MUSIC_TRACKS.some(([id]) => id === music) ? `/assets/music/${music}.mp3` : '' } : {}),
    ...(content.musicOptions && music !== 'off' ? { musicOptions: musicOptions(content.musicOptions,content.musicStart) } : {}),
    ...(Number.isInteger(content.musicStart) && content.musicStart > 0 ? { musicStart: content.musicStart } : {}),
    // Lời cảm ơn của cặp đôi là câu trọn vẹn; texts.thanks của nhiều mẫu chỉ là vế sau lời chào nên để khoá riêng
    ...(texts ? { texts: { ...demo.texts, ...(texts.letter ? { letter: texts.letter } : {}), ...(texts.rsvpLead ? { rsvpLead: texts.rsvpLead, ...(content.wording ? { rsvpLeadCustom: texts.rsvpLead } : {}) } : {}), ...(texts.thanks ? { thanksCustom: texts.thanks } : {}) } } : {}),
  };
}

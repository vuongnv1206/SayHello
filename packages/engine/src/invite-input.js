// Kiểm tra dữ liệu cặp đôi nhập khi tạo hoặc sửa thiệp, và ghép nó lên dữ liệu mặc định của mẫu.
// Dùng ở máy chủ; giới hạn khớp với ràng buộc trong supabase/migrations/.
import { isInviteSlug } from './guest-input.js';

// Mã ngân hàng theo VietQR (img.vietqr.io)
/** @type {[string, string][]} */
export const BANKS = [
  ['VCB', 'Vietcombank'], ['TCB', 'Techcombank'], ['MB', 'MB Bank'], ['ACB', 'ACB'], ['BIDV', 'BIDV'],
  ['ICB', 'VietinBank'], ['VPB', 'VPBank'], ['TPB', 'TPBank'], ['STB', 'Sacombank'], ['VIB', 'VIB'],
  ['VBA', 'Agribank'], ['OCB', 'OCB'], ['MSB', 'MSB'], ['SHB', 'SHB'], ['HDB', 'HDBank'],
];
export const MAX_EVENTS = 4;
export const MAX_INVITATIONS = 5;

const clean = (v, max) => {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  const s = String(v).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, max).join('').trim();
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

/** @param {string} error */
const fail = error => /** @type {{ ok: false, error: string, value?: undefined }} */ ({ ok: false, error });

/**
 * @returns {{ ok: true, value: any, error?: undefined } | { ok: false, error: string, value?: undefined }}
 * @param {any} body  { slug, theme, palette, published, groom, bride, city, events: [{title,date,venue,address}], main, accounts: [{who,bankCode,number,name}] }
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

  if (!Array.isArray(body.events) || body.events.length < 1 || body.events.length > MAX_EVENTS) return fail(`Thiệp cần từ 1 đến ${MAX_EVENTS} buổi lễ`);
  const main = Number.isInteger(body.main) && body.main >= 0 && body.main < body.events.length ? body.main : 0;
  const events = [];
  for (const [i, raw] of body.events.entries()) {
    const e = raw && typeof raw === 'object' ? raw : {};
    const title = clean(e.title, 40);
    const date = parseLocal(e.date);
    const venue = clean(e.venue, 80);
    if (!title) return fail(`Buổi ${i + 1} thiếu tên buổi lễ`);
    if (!date) return fail(`Buổi ${i + 1} có ngày giờ không hợp lệ`);
    if (!venue) return fail(`Buổi ${i + 1} thiếu địa điểm`);
    events.push({ title, date, venue, address: clean(e.address, 120), ...(i === main ? { main: true } : {}) });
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
    accounts.push({ who: a.who === 'Cô dâu' ? 'Cô dâu' : 'Chú rể', bank: bank[1], bankCode: bank[0], number, name });
  }

  return {
    ok: /** @type {const} */ (true),
    value: {
      slug,
      theme: clean(body.theme, 40),
      palette: clean(body.palette, 40),
      published: body.published === true,
      content: {
        groom: { short: groom, full: groom }, bride: { short: bride, full: bride },
        city: clean(body.city, 40), date: events[main].date, events, accounts,
      },
    },
  };
}

/** Dữ liệu cho renderDocument: mặc định của mẫu, thay phần của cặp đôi; bỏ tên người thân và lời mẫu của thiệp demo */
export function buildInviteData(demo, content, slug) {
  const events = Array.isArray(content?.events) ? content.events : [];
  return {
    ...demo,
    slug, apiUrl: '/api/thiep', order: 'groom-first',
    groom: content.groom, bride: content.bride, city: content.city || '', date: content.date,
    events,
    places: events.filter(e => e.address || e.venue).map(e => ({ label: e.title, address: e.address || e.venue })),
    accounts: Array.isArray(content.accounts) ? content.accounts : [],
    families: [], guestGroups: [],
  };
}

// Kiểm tra dữ liệu khách gửi (hồi âm, lời chúc). Dùng ở máy chủ; giới hạn khớp với ràng buộc trong supabase/migrations/.

const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
export const isInviteSlug = slug => typeof slug === 'string' && SLUG.test(slug);

// Bỏ ký tự điều khiển và ký tự đảo chiều chữ; giữ xuống dòng chỉ cho lời chúc
const clean = (v, max, { lines = false } = {}) => {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  let s = String(v).normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f‪-‮⁦-⁩]/g, '');
  s = lines ? s.replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  // Cắt theo code point để không bẻ đôi emoji; Postgres cũng đếm char_length theo code point
  return [...s.trim()].slice(0, max).join('').trim();
};

/** @param {unknown} value */
export function guestDisplayName(value) {
  return typeof value === 'string' ? clean(value.replace(/\s+/g,' ').replace(/[\ud800-\udfff]/gu,''),60) : '';
}

const fail = error => ({ ok: false, error });

/**
 * @typedef {{ type: 'wish', name: string, message: string, consent?: boolean }} GuestWish
 * @typedef {{ type: 'rsvp', name: string, guestKey: string, attending: boolean, guests: number, side: string, events: string, note: string, wish: string }} GuestRsvp
 * @param {any} body
 * @returns {{ ok: true, value: GuestWish | GuestRsvp, error?: undefined } | { ok: false, error: string, value?: undefined }}
 */
export function parseGuestInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Dữ liệu không đúng định dạng');
  const name = guestDisplayName(body.name);
  if (!name) return fail('Thiếu tên');

  if (body.type === 'wish') {
    const message = clean(body.message, 500, { lines: true });
    if (!message) return fail('Thiếu lời chúc');
    return { ok: true, value: { type: 'wish', name, message, ...(body.consent === true ? { consent: true } : {}) } };
  }

  if (body.type !== 'rsvp') return fail('Loại dữ liệu không hợp lệ');
  if (body.attend !== 'Có' && body.attend !== 'Không') return fail('Chưa chọn tham dự hay không');
  const guestKey = clean(body.gid, 40);
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(guestKey)) return fail('Thiếu mã khách');
  const attending = body.attend === 'Có';
  const count = Number.parseInt(body.guests, 10);
  return {
    ok: true,
    value: {
      type: 'rsvp', name, guestKey, attending,
      guests: attending ? Math.min(20, Math.max(1, Number.isNaN(count) ? 1 : count)) : 0,
      side: clean(body.side, 60), events: clean(body.events, 300), note: clean(body.note, 160),
      wish: clean(body.wish, 500, { lines: true }),
    },
  };
}

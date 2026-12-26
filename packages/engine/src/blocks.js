// Khối dùng chung dựng sẵn (chạy được trên máy chủ). Mẫu dùng nguyên hoặc tự vẽ markup riêng:
// dịch vụ phía trình duyệt chỉ cần form có data-sh="rsvp" / "wish" và các trường đúng tên dưới đây.
//   rsvp: name, attend (Có|Không), guests, side, ev (nhiều ô, chỉ số buổi lễ), note, wish
//   wish: name, message
import { html, br } from './html.js';
import { fmt, parts } from './date.js';

// Ô ghi chú mặc định gập lại cho form gọn; mẫu đặt nhãn riêng (vd. xin bài hát) thì để mở
function noteField(label, placeholder) {
  const field = html`<label class="sh-field"><span>${label || 'Ghi chú'}</span><input name="note" maxlength="160" placeholder="${placeholder || 'Ăn chay, đi cùng em bé, cần xe đưa đón…'}"></label>`;
  return label ? field : html`<details class="sh-more"><summary>Thêm ghi chú (không bắt buộc)</summary>${field}</details>`;
}

// Thiệp đã khoá hồi âm (data.accepting === false): form vẫn dựng đủ để cảnh của mẫu không gãy,
// base.css ẩn các ô và chỉ còn lời báo
const isClosed = ctx => ctx.data?.accepting === false;
const closedNote = ctx => (isClosed(ctx) ? html`<p class="sh-closed" role="status">${ctx.say('closed')}</p>` : '');

// note/wish: false để bỏ ô ghi chú, ô lời chúc (mẫu có chỗ viết lời chúc riêng, form gọn còn ≤ 3 ô chính)
export function rsvpForm(ctx, { yes, no, submit, eventLabel, cls = '', maxGuests, sides, note = true, wish = true, noteLabel, notePlaceholder } = {}) {
  const { say, data: d, events } = ctx, r = d.rsvp || {};
  const max = maxGuests || r.maxGuests || 5;
  const sideList = sides || r.sides || ['Khách nhà trai', 'Khách nhà gái'];
  return html`
  <form class="sh-form ${cls}${isClosed(ctx) ? ' is-closed' : ''}" data-sh="rsvp" novalidate>
    ${closedNote(ctx)}
    <label class="sh-field"><span>${say('namePh')}</span><input name="name" required maxlength="60" autocomplete="name" data-guest-value></label>
    <fieldset class="sh-choice"><legend class="sh-sr">${say('submitRsvp')}</legend>
      <label><input type="radio" name="attend" value="Có" checked><span>${yes || say('attendYes')}</span></label>
      <label><input type="radio" name="attend" value="Không"><span>${no || say('attendNo')}</span></label>
    </fieldset>
    <div class="sh-row" data-when-attend>
      <label class="sh-field"><span>Số người</span><select name="guests">${Array.from({ length: max }, (_, i) => html`<option value="${i + 1}">${i + 1} người${i + 1 === max ? ' trở lên' : ''}</option>`)}</select></label>
      <label class="sh-field"><span>${say('sideLabel')}</span><select name="side">${sideList.map(s => html`<option>${s}</option>`)}</select></label>
    </div>
    ${events.length > 1 && r.pickEvents !== false ? html`
    <fieldset class="sh-pick" data-when-attend><legend>${say('pickEvents')}</legend>
      ${events.map((e, i) => html`<label data-ev="${i}"><input type="checkbox" name="ev" value="${i}" checked><span>${eventLabel ? eventLabel(e) : e.title}</span></label>`)}
    </fieldset>` : ''}
    ${r.note !== false && note ? noteField(noteLabel, notePlaceholder) : ''}
    ${wish ? html`<label class="sh-field"><span>Lời chúc (không bắt buộc)</span><textarea name="wish" maxlength="500" rows="2" placeholder="${say('wishPh')}"></textarea></label>` : ''}
    <button class="sh-btn" type="submit">${submit || say('submitRsvp')}</button>
    <p class="sh-msg" role="status" aria-live="polite"></p>
  </form>`;
}

export function wishForm(ctx, { submit, placeholder, cls = '' } = {}) {
  const { say } = ctx;
  return html`
  <form class="sh-form ${cls}${isClosed(ctx) ? ' is-closed' : ''}" data-sh="wish" novalidate>
    ${closedNote(ctx)}
    <label class="sh-field"><span>${say('namePh')}</span><input name="name" required maxlength="60" autocomplete="name" data-guest-value></label>
    <label class="sh-field"><span>Lời chúc</span><textarea name="message" required maxlength="500" rows="3" placeholder="${placeholder || say('wishPh')}"></textarea></label>
    ${ctx.data.guestbook === true ? html`<label class="sh-consent"><input type="checkbox" name="consent" value="yes"><span>Cho phép hiện tên và lời chúc của tôi sau khi được duyệt</span></label>` : ''}
    <button class="sh-btn" type="submit">${submit || say('submitWish')}</button>
    <p class="sh-msg" role="status" aria-live="polite"></p>
  </form>`;
}

// Danh sách lời chúc: trình duyệt đổ dữ liệu vào; mẫu tự trang trí .sh-wish
export const wishList = (ctx, { cls = '' } = {}) => html`<div class="sh-wishes ${cls}" data-sh="wishes" data-empty="${ctx.say('firstWish')}"></div>`;

export function familyDetails(f) {
  if (!f?.representative && !f?.rank) return '';
  return html`${f.rank ? html`<p class="sh-family-rank">${f.rank}</p>` : ''}
    ${f.representative ? html`<p class="sh-family-rep">Đại diện · ${f.representative}</p>` : ''}`;
}

export function eventTimes(ctx, event) {
  if (ctx.announce || ctx.kind === 'cam-on' || !event.milestones?.length) return '';
  return html`<div class="sh-milestones">${event.milestones.map(row =>
    html`<div><span>${row.time}</span> · ${row.label}</div>`)}</div>`;
}

// Đếm ngược: trình duyệt cập nhật các ô [data-u]
export const countdown = (ctx, { labels = ['Ngày', 'Giờ', 'Phút', 'Giây'], done } = {}) => html`
  <div class="sh-cd" data-sh="countdown" data-target="${ctx.events?.find(e => e.countdown)?.date || ctx.date}" data-done="${done || ctx.say('countdownDone')}" role="timer">
    ${labels.map((l, i) => html`<div class="u"><b data-u="${i}">00</b><span>${l}</span></div>`)}
  </div>`;

// Lịch tháng đánh dấu ngày cưới. Dựng trên máy chủ; mẫu tô .sh-cal .is-day theo kiểu riêng.
export function calendar(ctx, { date = ctx.date, cls = '' } = {}) {
  const p = parts(date);
  if (!p) return '';
  const lead = (new Date(Date.UTC(p.y, p.mo - 1, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(p.y, p.mo, 0)).getUTCDate();
  return html`
  <figure class="sh-cal ${cls}">
    <figcaption>Tháng ${p.mo} năm ${p.y}</figcaption>
    <div class="sh-cal-grid">
      ${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => html`<b>${d}</b>`)}
      ${Array.from({ length: lead }, () => html`<span></span>`)}
      ${Array.from({ length: total }, (_, i) => i + 1 === p.d
        ? html`<span class="is-day" aria-label="${ctx.kind === 'an-hoi' ? 'Ngày ăn hỏi' : 'Ngày cưới'}, ${p.d} tháng ${p.mo}"><i>${i + 1}</i></span>`
        : html`<span>${i + 1}</span>`)}
    </div>
  </figure>`;
}

// Chỉ số các buổi lễ diễn ra tại một địa điểm (khớp địa chỉ hoặc tên), để lọc theo nhóm khách
function eventsAt(events, place) {
  // Nhiều điểm đón có thể nằm trên cùng một đường. Ưu tiên khớp cả tên lẫn địa chỉ.
  const exact = [], fallback = [];
  events.forEach((e, i) => {
    const sameAddress = place.address && place.address === (e.address || e.venue);
    const sameTitle = place.label && place.label === e.title;
    if (sameAddress && sameTitle) exact.push(i);
    if (sameAddress || sameTitle) fallback.push(i);
  });
  return (exact.length ? exact : fallback).join(' ');
}

// Ngăn kéo "Thông tin nhanh": luôn có trên mọi thiệp, kể cả mẫu lạ nhất. Người lớn tuổi, trình đọc màn hình
// và người bật giảm chuyển động vẫn xem được giờ, đường đi và xác nhận ngay.
export function quickInfo(ctx, { rsvpScene } = {}) {
  const { say, events, places, names } = ctx;
  return html`
  <button class="sh-quick-btn" type="button" data-sh="quick-open" aria-haspopup="dialog" aria-controls="sh-quick">${say('quickInfo')}</button>
  <dialog class="sh-quick" id="sh-quick" aria-labelledby="sh-quick-t">
    <div class="sh-quick-in">
      <header><h2 id="sh-quick-t">${say(ctx.has('rsvp') ? 'quickTitle' : 'quickInfo')}</h2><button type="button" class="sh-x" data-sh="quick-close" aria-label="${say('close')}">×</button></header>
      ${ctx.invitation ? html`<p class="sh-invitation">${ctx.invitationLine()}</p>` : ''}
      <p class="sh-quick-names">${names.pair}</p>
      <ul class="sh-quick-events">
        ${events.map((e, i) => html`<li data-ev="${i}">
          <b>${e.title}</b>
          <span>${fmt.full(e.date)}</span>
          ${e.lunar ? html`<span class="sh-dim">${e.lunar}</span>` : ''}
          ${eventTimes(ctx, e)}
          ${e.venue ? html`<span>${e.venue}</span>` : ''}
          ${e.address ? html`<span class="sh-dim">${br(e.address)}</span>` : ''}
          ${e.arrival && !ctx.kind ? html`<span>${e.arrival}</span>` : ''}
          <span class="sh-links">${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">${say('addCalendar')}</a>` : ''}${e.ics ? html`<a href="${e.ics}" download="le-cuoi-${i + 1}.ics" data-sh="ics">${say('saveIcs')}</a>` : ''}</span>
        </li>`)}
      </ul>
      ${places.length ? html`<p class="sh-links">${places.map(p => html`<a data-evs="${eventsAt(events, p)}" href="${p.url}" target="_blank" rel="noopener">${say('openMap')}: ${p.label}</a>`)}</p>` : ''}
      ${!ctx.has('rsvp') ? '' : rsvpScene ? closedNote(ctx) || html`<a class="sh-btn" href="#${rsvpScene}" data-sh="quick-close">${say('submitRsvp')}</a>` : rsvpForm(ctx, { cls: 'sh-quick-rsvp' })}
    </div>
  </dialog>`;
}

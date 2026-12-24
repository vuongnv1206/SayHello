import {
  html,
  br,
  rsvpForm,
  wishForm,
  wishList,
  calendar,
  countdown,
  mapUrl,
  qrUrl,
  parts,
} from '@sayhello/engine';

export const pad2 = (n) => String(n).padStart(2, '0');
export const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
export const ngayDu = (p) => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
export const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : '';
};

export function chiaAnh(ctx) {
  const rieng = (k) => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = (s) => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album || [])].filter((s) => !dung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 0) thanks = kho.pop();
  const album = kho;
  return { hero, groom, bride, thanks, album };
}

export function giaDinh(ctx, vai) {
  const ben = (x) => String(x?.side || '').normalize('NFC');
  if (ctx.families.some((x) => /trai|gái/i.test(ben(x)))) {
    return ctx.families.find((x) => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  }
  const thuTu = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
  return ctx.families[thuTu.indexOf(vai)] || null;
}

export const CARD_VARIANTS = {
  announce: {
    drop: ['rsvp', 'mung-cuoi'],
    texts: { ceremony: 'Báo hỷ', inviteKicker: 'Trân trọng báo tin tới' },
  },
  engagement: {
    drop: ['rsvp', 'mung-cuoi'],
    texts: { ceremony: 'Lễ ăn hỏi' },
  },
  thankyou: {
    drop: ['su-kien', 'rsvp', 'mung-cuoi'],
    texts: { ceremony: 'Lời cảm ơn', inviteKicker: 'Gửi tới' },
  },
};

export function renderFamilies(ctx, cls) {
  const fams = ctx.families || [];
  if (!fams.length) return '';
  return html`
    <div class="${cls}-fams">
      ${fams.slice(0, 2).map((f, i) => html`
        <article class="${cls}-card ${cls}-r">
          <p class="${cls}-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
          ${f.father ? html`<p class="${cls}-parent">Ông <strong>${f.father}</strong></p>` : ''}
          ${f.mother ? html`<p class="${cls}-parent">Bà <strong>${f.mother}</strong></p>` : ''}
          ${f.address ? html`<p class="${cls}-addr">${br(f.address)}</p>` : ''}
        </article>
      `)}
    </div>
  `;
}

export function renderCouplePortraits(ctx, anh, cls) {
  const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
  return html`
    <div class="${cls}-couple-grid">
      ${ds.map((role) => {
        const isGroom = role === 'groom';
        const src = isGroom ? anh.groom : anh.bride;
        const person = (isGroom ? ctx.data?.groom : ctx.data?.bride) || {};
        const displayName = person.full || person.short || (isGroom ? ctx.names.groom : ctx.names.bride) || '';
        const fam = cls === 'sk-fl' ? giaDinh(ctx, role) : null;
        return html`
          <figure class="${cls}-card ${cls}-portrait ${cls}-r">
            ${src ? html`<div class="${cls}-portrait-img"><img src="${src}" alt="${displayName}" loading="lazy" /></div>` : ''}
            <figcaption>
              <p class="${cls}-kicker">${isGroom ? 'Chú rể' : 'Cô dâu'}</p>
              <h3 class="${cls}-portrait-name">${displayName}</h3>
              ${fam?.father || fam?.mother ? html`
                <p class="${cls}-addr"> ${[fam.father && 'Ông ' + fam.father, fam.mother && 'Bà ' + fam.mother].filter(Boolean).join(' & ')}</p>
              ` : ''}
            ${fam?.address ? html`<p class="${cls}-addr">${br(fam.address)}</p>` : ''}
            </figcaption>
          </figure>
        `;
      })}
    </div>
  `;
}

export function renderEvents(ctx, cls, marker) {
  const list = ctx.events || [];
  return html`
    <div class="${cls}-events">
      ${list.map((e, index) => {
        const p = parts(e.date);
        const gio = ctx.announce || ctx.kind === 'cam-on' ? '' : gioCua(e.date);
        const addr = motDong(e.address);
        const href = addr || e.venue || e.coords ? mapUrl({ ...e, label: e.venue }) : '';
        return html`
          <article class="${cls}-card ${cls}-ev ${cls}-r" data-ev="${index}">
            ${marker?.(e,index) || ''}
            <p class="${cls}-kicker">${e.title || 'Lễ cưới'}</p>
            ${p ? html`<p class="${cls}-ev-time">${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}${gio && cls === 'ed' ? html`<strong class="ed-hour">${gio}</strong>` : gio ? ` · ${gio}` : ''}</p>` : ''}
            ${e.lunar ? html`<p class="${cls}-ev-lunar">${e.lunar}</p>` : ''}
            ${e.venue ? html`<p class="${cls}-ev-venue">${e.venue}</p>` : ''}
            ${addr ? html`<p class="${cls}-addr">${addr}</p>` : ''}
            ${href ? html`<a class="${cls}-link" href="${href}" target="_blank" rel="noopener">Xem bản đồ →</a>` : ''}
            ${e.ics && !ctx.announce ? html`<a class="${cls}-link" href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>` : ''}
          </article>
        `;
      })}
    </div>
  `;
}

export function renderCountdownAndCal(ctx, cls) {
  if (!ctx.has('countdown')) return "";
  return html`
    <div class="${cls}-cal-grid ${cls}-r">
      <div class="${cls}-card">${countdown(ctx, { date: ctx.main?.date || ctx.date })}</div>
      <div class="${cls}-card">${calendar(ctx, { date: ctx.main?.date || ctx.date })}</div>
    </div>
  `;
}

export function renderRsvpBlock(ctx, cls) {
  return html`
    <div class="${cls}-card ${cls}-form-box ${cls}-r">
      <p class="${cls}-lead">${ctx.texts?.rsvpLead || 'Sự hiện diện của bạn là niềm vinh hạnh lớn của hai gia đình.'}</p>
      ${rsvpForm(ctx)}
    </div>
  `;
}

export function renderGuestbookBlock(ctx, cls) {
  return html`
    <div class="${cls}-card ${cls}-form-box ${cls}-r">
      ${wishForm(ctx)}
      <div class="${cls}-wishes">${wishList(ctx)}</div>
    </div>
  `;
}

export function renderGiftBlock(ctx, cls) {
  const accounts = ctx.accounts || [];
  if (!accounts.length) return '';
  return html`
    <div class="${cls}-gifts">
      ${accounts.map((a) => {
        const qr = qrUrl(a);
        return html`
          <article class="${cls}-card ${cls}-gift ${cls}-r">
            <p class="${cls}-kicker">${a.who || 'Mừng cưới'}</p>
            <p class="${cls}-bank">${a.bank || a.bankCode || ''}</p>
            <p class="${cls}-acc">${a.number || ''}</p>
            <p class="${cls}-addr">${a.name || ''}</p>
            ${a.number ? html`<button type="button" class="${cls}-copy" data-sh="copy" data-copy="${a.number}">Sao chép số tài khoản</button>` : ''}
            ${qr ? html`<details class="sk-transfer">
              <summary>Xem mã QR${a.who ? ' · ' + a.who : ''}</summary>
              <div data-qr-panel>
                <img data-sh="qr" class="${cls}-qr" src="${qr}" alt="Mã QR ${a.who || ''}" width="176" height="176" loading="lazy" />
                <p role="status" hidden>Chưa tải được mã QR. Bạn có thể sao chép số tài khoản ở trên.</p>
              </div>
            </details>` : ''}
          </article>
        `;
      })}
    </div>
  `;
}

// Keep validation, entered values and submission on the one original form.
export function bindReplyDialog(el,c,choices) {
  const form=c.scene('rsvp')?.querySelector('form[data-sh="rsvp"]');
  if (!form) return;
  const dialog=el.querySelector('dialog');
  const home=form.parentNode, next=form.nextSibling;
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>home.insertBefore(form,next));
  choices.addEventListener('click',event=>{
    const answer=event.target.closest('[data-answer]');
    if (!answer || dialog.open) return;
    const radio=form.elements.attend;
    if (radio && !form.classList.contains('is-closed')) {
      radio.value=answer.dataset.answer;
      form.querySelector('[name=attend]:checked')?.dispatchEvent(new Event('change',{bubbles:true}));
    }
    dialog.append(form);
    dialog.showModal();
  });
}

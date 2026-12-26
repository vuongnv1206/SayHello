import { br, familyDetails } from '@sayhello/engine';
import base from '../theme.js';
import { defineTheme, html, parts, mapUrl, ambient, rsvpForm, wishForm, wishList, qrUrl, countdown } from '@sayhello/engine';

function photo(src, alt = '') {
  return src ? html`<img src="${src}" alt="${alt}" loading="lazy">` : '';
}

function dates(ctx) {
  return ctx.events.map((e, i) => {
    const d = parts(e.date);
    return d ? html`<time data-ev="${i}" data-main="${e === ctx.main}">${d.dd} · ${d.mm} · ${d.y}</time>` : '';
  });
}

function painting(id, label) {
  return html`<div class="paint ${id}" role="img" aria-label="${label}"><i></i><i></i></div>`;
}

const rule = () => html`<div class="lacquer-rule" aria-hidden="true"><span></span><i></i><span></span></div>`;

function scene(id, render, provides = [], when) {
  return { id, kind: 'content', provides, when, render: c => html`<div class="${id}">${render(c)}</div>` };
}

const family = scene('hai-nha', ctx => html`
  <div class="section-in">
    <small class="kicker">Song thân hai họ</small>
    <h2>Hai gia đình</h2>
    <div class="houses">${ctx.families.map(f => html`<article><h3>${f.side}</h3><p>${f.father}</p><p>${f.mother}</p>${familyDetails(f)}<small>${f.address}</small></article>`)}</div>
  </div>`, [], ctx => ctx.families.length);

const album = scene('album', ctx => {
  const unique = [...new Set(ctx.album)];
  return html`
    <small class="kicker light">Lưu giữ khoảnh khắc</small>
    <h2>${ctx.texts.albumTitle || 'Album ảnh cưới'}</h2>
    <div class="prints">${unique.map(src => {
      const caption = ctx.captions[ctx.album.indexOf(src)];
      return html`<figure>${photo(src, caption || 'Ảnh cưới')}${caption ? html`<figcaption>${caption}</figcaption>` : ''}</figure>`;
    })}</div>`;
}, ['album'], ctx => ctx.album.length);

const [reply, gift, wishes] = [
  scene('xac-nhan', ctx => html`
    <small class="kicker">Trân trọng hồi âm</small>
    <h2>${ctx.texts.rsvpTitle || 'Xác nhận tham dự'}</h2>
    ${ctx.texts.rsvpLead?html`<p>${br(ctx.texts.rsvpLead)}</p>`:''}${rsvpForm(ctx, {
      eventLabel: e => {
        const d = parts(e.date);
        return d && e.date.includes('T') && !ctx.announce ? html`${e.title}<time>${d.h}:${d.mi}</time>` : e.title;
      },
    })}`, ['rsvp'], ctx => ctx.has('rsvp')),
  scene('mung-cuoi', ctx => html`
    <small class="kicker">Tấm lòng thơm gửi đôi uyên ương</small>
    <h2>Mừng cưới</h2>
    ${ctx.accounts.map(a => html`<details><summary>${a.who || a.name || a.bank}</summary>
      <p>${[a.bank, a.number].filter(Boolean).join(' · ')}</p><p>${a.name}</p>
      ${qrUrl(a) ? html`<img data-sh="qr" src="${qrUrl(a)}" alt="Mã QR mừng cưới" loading="lazy">` : ''}
      ${a.number ? html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}</details>`)}`, ['gift'], ctx => ctx.has('gift')),
  scene('loi-chuc', ctx => html`<h2>Sổ lời chúc</h2>${wishForm(ctx)}${wishList(ctx)}`, ['guestbook']),
];

export default defineTheme({
  ...base,
  id: 'son-mai-vip',
  baseTheme: base.id,
  name: 'Sơn Mài · VIP',
  tagline: 'Nền giấy ngà ấm, viền chỉ son vàng tinh tế tôn trọn ảnh cưới của hai bạn.',
  moment: { ...base.moment, id: 'lacquer-ivory', verb: 'tap', trigger: 'tap', verbLabel: 'Mở thiệp', durationMs: 650 },
  fonts: '',
  topics: [],
  palettes: [],
  slots: {
    images: {
      ...base.slots.images,
      hero: { aspect: '3:4', label: 'Ảnh bìa chính của đôi uyên ương' },
      groom: { aspect: '3:4', label: 'Chân dung chú rể' },
      bride: { aspect: '3:4', label: 'Chân dung cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh cuối thiệp' },
    },
  },
  touch: false,
  gateMs: 420,
  scenes: [
    {
      id: 'bia',
      kind: 'gate',
      render: c => html`<div class="front">
        <small>${c.texts.moiCuoi || 'Thiệp mời cưới'}</small>
        ${c.data.images?.hero
          ? html`<div class="portrait"><img src="${c.img('hero')}" alt="${c.names.pair}" fetchpriority="high"></div>`
          : painting('moon', 'Đôi uyên ương dưới vầng trăng dát vàng')}
        <div class="inscription">
          <h1>${c.names.first} <em>&amp;</em> ${c.names.second}</h1>
          ${dates(c)}
          <p>Trân trọng kính mời · <b>${c.guest('Quý khách')}</b></p>
          <button data-open type="button">Mở thiệp</button>
        </div>
      </div>`,
      mount(el, c) {
        ambient(c, { shape: 'canh', count: 14, size: 0.85, colors: ['#e7b052', '#ffde91'] });
        const front = el.querySelector('.front');
        const times = [...front.querySelectorAll('time:not([hidden])')];
        const main = times.find(t => t.dataset.main === 'true') || times[0];
        times.forEach(t => { t.hidden = t !== main; });
        front.querySelector('button').addEventListener('click', () => {
          if (c.reduced) return c.open();
          front.classList.add('opening');
          setTimeout(c.open, 650);
        }, { once: true });
      },
    },
    {
      id: 'loi-moi',
      kind: 'content',
      render: c => html`<div class="oath">
        <div class="oath-in">
          <div class="oath-copy">
            <small>${c.texts.inviteKicker || 'Trân trọng kính mời'}</small>
            <h2>${c.guest('Quý khách')}</h2>
            <p>${c.texts.inviteLine || 'Đến dự lễ thành hôn và chung vui cùng hai gia đình trong ngày trọng đại.'}</p>
            <h3>${c.names.firstFull}<em>&amp;</em>${c.names.secondFull}</h3>
            ${!c.announce && c.kind !== 'cam-on' && c.events.length ? html`<a href="#thoi-gian">Xem lịch &amp; địa điểm ↓</a>` : ''}
          </div>
          ${['bride', 'groom'].every(role => c.data.images?.[role]) && c.img('bride') !== c.img('groom') ? couple(c) : ''}
        </div>
      </div>${rule()}`,
    },
    family,
    scene('chuyen', c => html`<div class="section-in"><small class="kicker">Hành trình yêu thương</small><h2>Chuyện đôi mình</h2><ol class="story-list">${c.story.map(s => html`<li>${s.date ? html`<small>${s.date}</small>` : ''}${s.title ? html`<h3>${s.title}</h3>` : ''}${s.text ? html`<p>${s.text}</p>` : ''}</li>`)}</ol></div>`, ['story'], c => c.story.length),
    { id: 'thoi-gian', kind: 'content', provides: ['when', 'where', 'map', 'countdown'], when: c => c.events.length, render: programme },
    album,
    { ...reply, render: c => html`${reply.render(c)}` },
    { ...gift, render: c => html`<div class="gifts">${gift.render(c)}</div>` },
    { ...wishes, render: c => html`<div class="letter"><div class="dedication">Gửi ${c.names.pair}</div>${wishes.render(c)}</div>` },
    {
      id: 'cam-on',
      kind: 'finale',
      render: c => html`<div class="farewell">
        <div class="farewell-in">
          ${c.data.images?.thanks && c.img('thanks') !== c.img('hero')
            ? html`<figure class="last-frame"><img class="last-photo" src="${c.img('thanks')}" alt="${c.names.pair}" loading="lazy"></figure>`
            : rule()}
          <div class="farewell-copy">
            <small class="kicker light">Lời kết</small>
            <h2>Lời cảm ơn</h2>
            <p>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : html`Cảm ơn ${c.guest('quý khách')} đã dành thời gian đến chung vui và gửi lời chúc tốt đẹp tới gia đình chúng tôi.`}</p>
            <h3>${c.names.pair}</h3>
          </div>
        </div>
      </div>`,
    },
  ],
});

function programme(c) {
  const first = c.events[0];
  const day = parts(first.date);
  const same = day && c.events.every(e => e.date?.slice(0, 10) === first.date.slice(0, 10) && e.lunar === first.lunar);
  return html`<div class="suite panel thoi-gian">
    <div class="prog-grid">
      <div class="prog-lead">
        <small class="kicker">Ngày lành tháng tốt</small>
        <h2>${c.texts.eventsTitle || 'Thời gian & địa điểm'}</h2>
        ${same ? html`${week(first.date)}<div class="stamp"><span>Tháng ${day.mm}</span><b>${day.dd}</b><span>Năm ${day.y}</span></div>
          <p class="lunar">${first.lunar}</p>` : ''}
        ${!c.announce && c.kind !== 'cam-on' ? html`<div class="vip-cd">${countdown(c)}</div>` : ''}
      </div>
      <div class="route">${c.events.map((e, i) => {
        const d = parts(e.date);
        const url = e.address || e.venue || e.coords ? mapUrl({ ...e, label: e.venue }) : '';
        return html`<article data-ev="${i}">
          <header>${!same && d ? html`<small>${d.dd}/${d.mm}/${d.y}</small>` : ''}
          ${d && e.date.includes('T') && !c.announce && c.kind !== 'cam-on' ? html`<b>${d.h}:${d.mi}</b>` : ''}</header>
          <div><h3>${e.title}</h3>${!same ? html`<p>${e.lunar}</p>` : ''}
          <strong>${e.venue}</strong><p>${e.address}</p>
          ${url ? html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường ↗</a>` : ''}
          ${e.ics && !c.announce ? html`<a href="${e.ics}" download="lich.ics">Lưu lịch</a>` : ''}</div>
        </article>`;
      })}</div>
    </div>
  </div>`;
}

function couple(c) {
  const roles = c.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
  const labels = roles.map(role => role === 'groom' ? 'Chú rể' : 'Cô dâu');
  const names = [c.names.firstFull, c.names.secondFull];
  return html`<div class="duet">${roles.map((role, i) => html`<figure>
    <img src="${c.img(role)}" alt="${names[i]}" loading="lazy">
    <figcaption><small>${labels[i]}</small>${names[i]}</figcaption></figure>`)}</div>`;
}

function week(date) {
  const value = new Date(date.slice(0, 10) + 'T00:00:00Z');
  if (!Number.isFinite(value.getTime())) return '';
  const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const selected = (value.getUTCDay() + 6) % 7;
  return html`<div class="week" aria-label="Tuần lễ cưới">${days.map((name, i) => {
    const d = new Date(value);
    d.setUTCDate(d.getUTCDate() + i - selected);
    return html`<span class="${i === selected ? 'wedding' : ''}">${name}<b>${d.getUTCDate()}</b></span>`;
  })}</div>`;
}

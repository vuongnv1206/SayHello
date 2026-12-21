import { html, parts, mapUrl, ambient, rsvpForm, wishForm, wishList, calendar, qrUrl } from '@sayhello/engine';

export const directions = {
  'cua-dong-duong': ['house','family','portraits','events','album'],
  'dam-sen': ['pond','events','portraits','family','album'],
  'hop-nhan': ['promise','portraits','family','album','events'],
  'khan-voan': ['veil','portraits','album','family','events'],
  'son-mai': ['panel','family','album','portraits','events'],
  'thap-ly': ['night','events','album','portraits','family'],
  'trau-cau': ['ritual','family','events','portraits','album'],
};

function photo(src, alt = '') {
  return src ? html`<img src="${src}" alt="${alt}" loading="lazy">` : '';
}

function dates(ctx) {
  return ctx.events.map((e,i) => {
    const d = parts(e.date);
    return d ? html`<time data-ev="${i}" data-main="${e === ctx.main}">${d.dd} · ${d.mm} · ${d.y}</time>` : '';
  });
}

function mountCover(el, ctx) {
  const dates = [...el.querySelectorAll('time:not([hidden])')];
  const main = dates.find(t => t.dataset.main === 'true') || dates[0];
  dates.forEach(t => t.hidden = t !== main);
  ambient(ctx, { shape: 'canh', count: 9, size: 1.1, colors: ['#edc5ab','#ffefdc'] });
  el.querySelector('button').onclick = () => {
    if (ctx.reduced || el.classList.contains('unfold')) return ctx.open();
    el.classList.add('unfold');
    setTimeout(ctx.open, 560);
  };
}

function events(ctx, style) {
  return html`<h2>${style === 'night' ? 'Lịch đón khách' : ctx.texts.eventsTitle || 'Ngày hẹn'}</h2>
    ${style === 'pond' && ctx.date ? calendar(ctx) : ''}
    <div class="route">${ctx.events.map((e,i) => {
      const d = parts(e.date);
      const url = e.address || e.venue || e.coords ? mapUrl({...e, label:e.venue}) : '';
      return html`<article data-ev="${i}">
        <header>${d ? html`<small>${d.dd} / ${d.mm} / ${d.y}</small>` : ''}
        ${d && e.date.includes('T') && !ctx.announce && ctx.kind !== 'cam-on' ? html`<b>${d.h}:${d.mi}</b>` : ''}</header>
        <div><h3>${e.title}</h3><p>${e.lunar}</p><strong>${e.venue}</strong><p>${e.address}</p>
        ${url ? html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường ↗</a>` : ''}
        ${e.ics && !ctx.announce ? html`<a href="${e.ics}" download="lich.ics">Lưu lịch</a>` : ''}</div>
      </article>`;
    })}</div>`;
}

export function remake(theme) {
  const [style,...order] = directions[theme.id];
  const scene = (id, render, provides = [], when) => ({
    id, kind:'content', provides, when,
    render: ctx => html`<div class="suite ${style} ${id}">${render(ctx)}</div>`,
  });
  const chapters = {
    family: scene('hai-nha', ctx => html`
      <h2>${style === 'house' ? 'Hai mái nhà' : 'Hai gia đình'}</h2>
      <div class="houses">${ctx.families.map(f => html`<article><h3>${f.side}</h3><p>${f.father}</p><p>${f.mother}</p><small>${f.address}</small></article>`)}</div>`, [], ctx => ctx.families.length),
    portraits: scene('doi-lua', ctx => {
      const roles = ctx.data.order === 'bride-first' ? ['bride','groom'] : ['groom','bride'];
      return html`<div class="pair">${roles.map((role,i) => html`<figure>
        ${photo(ctx.img(role),ctx.names[role])}
        <figcaption>${i ? ctx.names.secondFull : ctx.names.firstFull}</figcaption>
      </figure>`)}</div>`;
    }),
    events: scene('thoi-gian', ctx => events(ctx,style), ['when','where','map'], ctx => ctx.events.length),
    album: scene('album', ctx => html`<h2>${ctx.texts.albumTitle || 'Ảnh cưới'}</h2>
      <div class="prints" data-album-layout="editorial">${[...new Set(ctx.album)].map(src => {
        const caption = ctx.captions[ctx.album.indexOf(src)];
        return html`<figure>${photo(src,caption || 'Ảnh cưới')}${caption ? html`<figcaption>${caption}</figcaption>` : ''}</figure>`;
      })}</div>`, ['album'],ctx => ctx.album.length),
  };
  const cover = scene('bia', ctx => html`
    ${photo(style === 'promise' ? ctx.img('bride') || ctx.img('groom') : ctx.img('hero',0))}
    <div class="title"><p>${ctx.texts.coverTitle || 'Thiệp mời'}</p>
    <h1>${ctx.names.first} <i>&amp;</i> ${ctx.names.second}</h1>
    ${dates(ctx)}<p>Kính mời <strong>${ctx.guest('Quý khách')}</strong></p>
    <button type="button" data-open>Mở thiệp</button></div>`);
  const scenes = [
    {...cover,kind:'gate',mount:mountCover},
    scene('loi-moi',ctx => html`<p>${ctx.texts.inviteKicker || 'Trân trọng kính mời'}</p>
      <h2>${ctx.guest('Quý khách')}</h2><p>${ctx.texts.inviteTitle || 'Lễ thành hôn'}</p>
      <h3>${ctx.names.pair}</h3>
      ${ctx.events.length ? html`<a href="#thoi-gian">Xem lịch và địa điểm ↓</a>` : ''}`),
    ...order.map(id => chapters[id]),
    scene('xac-nhan',ctx => html`<h2>${ctx.texts.rsvpTitle || 'Hồi âm'}</h2>${rsvpForm(ctx)}`,['rsvp'],ctx => ctx.has('rsvp')),
    scene('mung-cuoi',ctx => html`<h2>Mừng cưới</h2>${ctx.accounts.map(a => html`<details><summary>${a.who || a.name || a.bank}</summary>
      <p>${a.bank} · ${a.number}</p><p>${a.name}</p>
      ${photo(qrUrl(a),'Mã QR mừng cưới')}
      <button type="button" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button></details>`)}`,['gift'],ctx => ctx.has('gift')),
    scene('loi-chuc',ctx => html`<h2>Sổ lời chúc</h2>${wishForm(ctx)}${wishList(ctx)}`,['guestbook']),
    {...scene('cam-on',ctx => html`${photo(ctx.img('thanks') || ctx.album.at(-1),ctx.names.pair)}
      <div><h2>Lời cảm ơn</h2><p>${ctx.texts.thanksCustom || 'Cảm ơn quý khách đã chung vui cùng hai gia đình.'}</p>
      <h3>${ctx.names.pair}</h3></div>`), kind:'finale'},
  ];
  return {...theme, scenes, touch:false, gateMs:450};
}

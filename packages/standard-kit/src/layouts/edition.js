import { familyDetails } from '@sayhello/engine';
import { html, parts, br, reveal, ambient, qrUrl, rsvpForm, wishForm, wishList } from '@sayhello/engine';
import { giaDinh, ngayDu, gioCua, renderEvents, renderCountdownAndCal } from '../helpers.js';

function whiteRose() {
  return html`<svg class="rose-line" viewBox="0 0 108 144" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.25" fill="var(--sk-bg)">
    <path fill="none" d="M24 140Q61 104 54 49M42 116Q65 99 80 93M50 95L30 74"/>
    <path d="M48 98Q16 92 15 77L11 78Q10 67 3 60Q42 60 48 98ZM54 107Q61 76 83 76L82 79L104 72Q92 108 54 107Z"/>
    <path fill="none" stroke-width=".8" d="M9 64Q28 72 47 97M23 68L29 79L18 77M36 79L39 88L28 85M56 105Q76 88 97 78M75 85L70 94L85 93M85 90L92 85"/>
    <path d="M57 66Q30 66 25 44C9 23 21 19 30 19Q32 2 51 8Q65 -2 75 13Q94 11 90 29C105 45 76 68 57 66Z"/>
    <path d="M29 20Q31 38 62 42Q72 50 57 66Q33 59 28 38L20 31M90 29Q75 27 62 42M64 59Q85 52 85 36Q75 35 66 44M39 53Q48 56 60 50Q40 47 34 35"/>
    <path d="M34 29Q35 16 49 14Q66 8 76 24L79 31Q61 31 57 41Q42 34 47 25Q55 13 69 26Q54 24 57 34M47 25Q40 20 38 33M74 19Q83 13 85 28"/>
  </svg>`;
}

export function pictures(ctx, style) {
  const used = new Set();
  const unique = src => src && !used.has(src) ? (used.add(src), src) : '';
  const pick = key => unique(ctx.data.images?.[key] && ctx.img(key));
  const hero = pick('hero'), bride = pick('bride'), groom = pick('groom'), thanks = pick('thanks');
  const album = ctx.album.filter(unique);
  const front = hero || album.shift();
  // Keep the cover in the photo sequence after the envelope has closed.
  const lead = style && style !== 'ivory' && album.length > 1 ? album.shift() : front;
  if (lead !== front) album.splice(1, 0, front);
  return { hero:front, lead, bride, groom, thanks, album };
}

const photo = (src, alt, kind, caption) => src ? html`<figure class="ed-photo ${kind}">
  <img src="${src}" alt="${alt}" loading="${kind === 'front' ? 'eager' : 'lazy'}">
  ${caption ? html`<figcaption>${caption}</figcaption>` : ''}
</figure>` : '';
const pair = n => html`<span>${n.first}</span> <i>&amp;</i> <span>${n.second}</span>`;
const label = ctx => ({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind] || ctx.texts.ceremony || 'Lễ thành hôn';
const date = ctx => ngayDu(parts(ctx.main?.date || ctx.date));
const index = i => String(i + 1).padStart(2, '0');

// Draw each leaf along a branch. The lower branches recede behind the portrait.
function branches() {
  return html`<svg class="sprig" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
    ${[0,1,2,3].map(j => html`<g transform="rotate(${j*26-9} 0 0) scale(${[1,.7,.92,.64][j]})">
      <path d="M-8 0Q70 0 194 54" fill="none" stroke="currentColor" stroke-width="1.2"/>
      ${Array.from({length:10},(_,i) => {
        const t = (i+1)/11;
        const x = -8+156*t+46*t*t;
        return html`<path transform="translate(${x} ${54*t*t}) rotate(${i%2 ? -39+i*2 : 80-i*3}) scale(${1.1-t*.48})"
          d="M0 0 Q21 -17 54 -3 Q30 13 0 0" opacity="${.52+(i%3)*.17}"/>`;
      })}
    </g>`)}
  </svg>`;
}

function cover(ctx, style) {
  const n = ctx.names, t = ctx.texts, {hero} = pictures(ctx);
  const ivory = style === 'ivory', garden = style === 'canopy';
  const initials = [n.first,n.second].map(name => Array.from(String(name).trim().split(/\s+/).pop())[0]);
  const motif = style === 'aodai' ? photo(hero, n.pair, 'front') : style === 'rose' ? html`<div class="rose-locket">
    ${hero ? photo(hero, n.pair, 'front') : ''}
    ${whiteRose()}
  </div>` : ivory ? html`<div class="press-mark" aria-hidden="true"><span>${initials[0]}</span><span>${initials[1]}</span></div>` :
    photo(hero, n.pair, 'front');
  return html`<div class="ed-cover ${hero ? '' : 'no-photo'}">
    ${garden ? html`<div class="leaves">${branches()}${branches()}</div>` : ''}
    <div class="ed-front">
      <p class="ed-kicker">${ctx.kind ? label(ctx) : 'Thiệp mời cưới'}</p>
      ${motif}
      <h1>${pair(n)}</h1>
      <p class="ed-date" data-ev="${ctx.events.indexOf(ctx.main)}">${date(ctx)}</p>
      <p class="ed-to">${t.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
      <button type="button" data-open>Mở thiệp</button>
    </div>
  </div>`;
}

function invitation(ctx, style) {
  const {names:n, texts:t, main} = ctx;
  const image = pictures(ctx, style).lead;
  const message = ctx.kind ? ({'bao-hy':'Hai gia đình trân trọng báo tin vui.', 'cam-on':'Cảm ơn quý khách đã chung vui cùng chúng tôi.', 'an-hoi':'Hai gia đình trân trọng báo tin lễ ăn hỏi.'})[ctx.kind]
    : t.letter || 'Hai gia đình trân trọng kính mời quý khách đến chung vui cùng';
  return html`<div class="ed-intro">
    ${image ? photo(image,n.pair,'lead ed-in') : ''}
    <div class="ed-in">
      <p class="ed-kicker">${label(ctx)}</p>
      <p class="ed-invite">${ctx.invitationLine() || br(message || '')}</p>
      <h2>${pair(n)}</h2>
      <div data-ev="${ctx.events.indexOf(main)}">
        <p class="ed-date">${date(ctx)}</p>
        ${(!ctx.kind || ctx.kind === 'an-hoi') && main ? html`<p>${gioCua(main.date)} ${main.venue ? ' · '+main.venue : ''}</p>` : ''}
      </div>
      ${ctx.kind !== 'cam-on' ? html`<nav><a href="#su-kien">Xem lịch</a>${ctx.has('rsvp') ? html`<a href="#rsvp">Hồi âm</a>` : ''}</nav>` : ''}
    </div>
  </div>`;
}

export function people(ctx) {
  const pics = pictures(ctx);
  const roles = ctx.data.order === 'bride-first' ? ['bride','groom'] : ['groom','bride'];
  return html`<div class="ed-pair">${roles.map(role => {
    const f = giaDinh(ctx,role), p = ctx.data[role] || {};
    const name = p.full || p.short;
    return html`<article class="ed-in">
      ${photo(pics[role],name,'portrait')}
      <div><p class="ed-kicker">${role === 'bride' ? 'Cô dâu' : 'Chú rể'}</p>
      <h3>${name}</h3>
      ${f?.side ? html`<em>${f.side}</em>` : ''}
      ${f?.father ? html`<p>Ông ${f.father}</p>` : ''}
      ${f?.mother ? html`<p>Bà ${f.mother}</p>` : ''}
      ${familyDetails(f)}${f?.address ? html`<p>${br(f.address)}</p>` : ''}</div>
    </article>`;
  })}</div>`;
}

export function gifts(ctx) {
  return html`<div class="ed-gifts">${ctx.accounts.map(a => {
    const qr = qrUrl(a,'Mung cuoi');
    return html`<details name="ed-recipient"><summary>${a.who || a.name || a.bank || 'Người nhận'}</summary>
      <div class="ed-slip">
        ${qr ? html`<div data-qr-panel><img data-sh="qr" src="${qr}" loading="lazy" alt="Mã QR của ${a.name || a.who}" width="224" height="224"><p role="status" hidden>Chưa tải được mã QR.</p></div>` : ''}
        <p>${a.bank}</p><strong>${a.number}</strong><p>${a.name}</p>
        ${a.number ? html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}
      </div></details>`;
  })}</div>`;
}

export function buildEdition(style) {
  const formal = style === 'aodai', rose = style === 'rose', aisle = style === 'aisle';
  const film = style === 'film', garden = style === 'canopy';
  const durationMs = aisle ? 1000 : formal ? 850 : rose ? 800 : garden ? 980 : film ? 760 : 700;
  const section = (id, title, render, options={}) => ({
    id, label:title, ...options, render:ctx => html`<div class="ed-page">
      ${garden && id === 'su-kien' ? branches() : ''}
      <h2 class="ed-in">${title}</h2>
      ${rose && ['rsvp','luu-but'].includes(id) ? html`<div class="rose-divider" aria-hidden="true"><span></span>${whiteRose()}<span></span></div>` : ''}
      ${aisle && id === 'rsvp' && ctx.main ? html`<p class="ed-note" data-ev="${ctx.events.indexOf(ctx.main)}">${ctx.main.venue}<br>${gioCua(ctx.main.date)} · ${date(ctx)}</p>` : ''}
      ${render(ctx)}</div>`,
  });
  const album = section('album','Album ảnh cưới',ctx => html`
    <div class="ed-album" data-album-layout="editorial">
      ${pictures(ctx, style).album.map((src,i) => photo(src,'Ảnh cưới '+(i+1),'ed-in',ctx.captions[ctx.album.indexOf(src)] || (film ? index(i) : '')))}
    </div>`, {provides:['album'],when:ctx=>pictures(ctx, style).album.length>0});
  const schedule = section('su-kien',aisle ? 'Ngày thành hôn' : 'Lịch cưới',ctx => html`
    ${renderEvents(ctx,'ed')}
    <div data-ev="${ctx.events.indexOf(ctx.main)}">${renderCountdownAndCal(ctx,'ed')}</div>`,
    {provides:['when','where','map','countdown']});
  const family = section('doi-lua',formal ? 'Hai họ nên duyên' : 'Đôi uyên ương',people);
  return {
    layout:'scroll', touch:false, gateMs:durationMs+30,
    moment:{id:style,verb:'open',verbLabel:aisle?'Mở lối vào lễ':formal?'Mở lời mời hai họ':rose?'Mở thiệp hoa':film?'Mở màn trập':garden?'Vén tán lá':'Mở nếp giấy',trigger:'click',durationMs},
    scenes:[
      {id:'bia',kind:'gate',label:'Bìa thiệp',render:ctx=>cover(ctx,style),
        mount(el,ctx){el.querySelector('[data-open]').addEventListener('click',()=>ctx.open());}},
      {id:'mo-man',label:'Lời mời',provides:['when','where'],render:ctx=>invitation(ctx,style),
        mount(el,ctx){
          ambient(ctx,{shape:'canh',colors:garden?['#b39954','#fff8e2']:['#c6a875','#fffaf0'],count:garden?7:3,size:.65});
          reveal(ctx,'.ed-in, .ed-r, .ed-page .sh-form, .ed-gifts details, .ed-end p:not(.ed-sign)',{step:50});
          el.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',e=>{
            const target=ctx.scene(a.hash.slice(1));
            if(!target)return;
            e.preventDefault();
            target.scrollIntoView({behavior:ctx.reduced?'auto':'smooth'});
            target.focus({preventScroll:true});
          }));
        }},
      ...(film?[album,family,schedule]:aisle?[schedule,album,family]:garden?[schedule,family,album]:rose?[family,album,schedule]:[family,schedule,album]),
      section('rsvp','Xác nhận tham dự',ctx=>html`
        ${garden && ctx.main ? html`<div class="ed-rsvp-info ed-in" data-ev="${ctx.events.indexOf(ctx.main)}">
          <strong>${ctx.main.venue}</strong>${gioCua(ctx.main.date)} · ${date(ctx)}
        </div>` : ''}
        <p class="ed-note">${ctx.texts.rsvpLead ? br(ctx.texts.rsvpLead) : 'Xin quý khách hồi âm để hai gia đình đón tiếp chu đáo.'}</p>
        ${rsvpForm(ctx,{wish:false,eventLabel:e=>html`${gioCua(e.date)} ${e.title}`})}`,{provides:['rsvp']}),
      section('mung-cuoi','Mừng cưới',gifts,{provides:['gift'],when:ctx=>ctx.accounts.length>0}),
      section('luu-but','Sổ lời chúc',ctx=>html`${wishForm(ctx)}${wishList(ctx)}`,{provides:['guestbook']}),
      {id:'cam-on',kind:'finale',label:'Lời cảm ơn',render:ctx=>html`<div class="ed-page ed-end">
        ${garden ? branches() : ''}
        ${photo(pictures(ctx).thanks,ctx.names.pair,'ed-in')}
        <h2 class="ed-in">${ctx.texts.thankHeading || 'Lời cảm ơn'}</h2>
        <p>${ctx.texts.thanksCustom ? br(ctx.texts.thanksCustom) : 'Hai gia đình trân trọng cảm ơn quý khách đã dành thời gian chung vui.'}</p>
        <p class="ed-sign ed-in">${pair(ctx.names)}</p></div>`},
    ],
  };
}

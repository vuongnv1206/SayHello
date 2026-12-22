import { html, parts } from '@sayhello/engine';
import { ngayDu, gioCua } from '../helpers.js';
import { pictures } from '../layouts/edition.js';
import { buildCeremony } from '../layouts/ceremony.js';

function cover(ctx) {
  const { hero } = pictures(ctx);
  const { first, second, pair } = ctx.names;
  const label = ({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[ctx.kind]
    || ctx.texts.ceremony || 'Lễ thành hôn';
  const initials = [first, second].map(name => Array.from(name.trim().split(/\s+/).pop())[0]);
  return html`<div class="ed-cover">
    <div class="ed-front ${first.length + second.length > 28 ? 'long-pair' : ''}">
      <p class="ed-kicker">${label}</p>
      <div class="paper-stage">
        <div class="support" aria-hidden="true"></div>
        <div class="paper-print">
          ${hero ? html`<img src="${hero}" alt="${pair}" fetchpriority="high">` :
            html`<span class="emboss">${initials[0]} &amp; ${initials[1]}</span>`}
        </div>
        <div class="shutter left" aria-hidden="true"></div>
        <div class="shutter right" aria-hidden="true"></div>
      </div>
      <h1><span>${first}</span><i>&amp;</i><span>${second}</span></h1>
      <p class="ed-date">${ngayDu(parts(ctx.main?.date || ctx.date))}</p>
      <p class="ed-to">${ctx.texts.inviteKicker || 'Trân trọng kính mời'} <b>${ctx.guest('Quý khách')}</b></p>
      <button type="button" data-open>Mở thiệp</button>
    </div>
  </div>`;
}

// The print arrives at the exact position of the real portrait, even with long names.
function mountCover(el, ctx) {
  const print = el.querySelector('.paper-print');
  const img = print.querySelector('img');
  if (img) {
    const fit = () => print.classList.toggle('landscape', img.naturalWidth > img.naturalHeight);
    if (img.complete) fit();
    else img.addEventListener('load', fit, { once:true });
  }
  el.querySelector('[data-open]').addEventListener('click', () => {
    const target = ctx.scene('mo-man')?.querySelector('.lead');
    if (!ctx.reduced && target && img) {
      const from = print.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (to.width && to.height) {
        // Match the bottom hinge even when the two print sizes differ.
        print.style.setProperty('--travel-x',(to.left+to.width/2-from.left-from.width/2)+'px');
        print.style.setProperty('--travel',(to.bottom-from.bottom)+'px');
        print.style.setProperty('--fit',String(to.width/from.width));
      }
    }
    ctx.open();
  }, { once:true });
}

export function buildRelief() {
  const base = buildCeremony('relief');
  const durationMs = 1580;
  // Open a pair of prints at the transition from the register to the closing portrait.
  const keepsake=ctx=>pictures(ctx).album.slice(1,3);
  base.scenes.splice(-1,0,{
    id:'trang-doi',kind:'content',label:'Ảnh cưới',provides:[],
    when:ctx=>pictures(ctx).album.length>=4,
    render:ctx=>html`<div class="foldout">
      ${keepsake(ctx).map((src,i)=>html`<figure>
        <img src="${src}" alt="${ctx.captions[ctx.album.indexOf(src)]||'Ảnh cưới '+(i+2)}" loading="lazy">
        ${ctx.captions[ctx.album.indexOf(src)]?html`<figcaption>${ctx.captions[ctx.album.indexOf(src)]}</figcaption>`:''}
      </figure>`)}
    </div>`
  });
  const reply = base.scenes.find(s=>s.id==='rsvp');
  const replyForm = reply.render;
  reply.render = ctx=>html`<div class="fold-reply">
    <header><p>${ctx.texts.kinhMoi || 'Trân trọng kính mời'}</p>
      <strong>${ctx.guest('Quý khách')}</strong>
      ${ctx.events.map((event,i)=>html`<div data-ev="${i}">
        <span>${event.title}</span>
        <time datetime="${event.date}">${gioCua(event.date)} · ${ngayDu(parts(event.date))}</time>
        <span>${event.venue || ''}</span>
      </div>`)}
    </header>${replyForm(ctx)}
  </div>`;
  const gate = base.scenes.find(s => s.kind === 'gate');
  Object.assign(gate, { render:cover, mount:mountCover });
  const intro = base.scenes.find(s => s.id === 'mo-man');
  const mountIntro = intro.mount;
  intro.mount = (el, ctx) => {
    const img = el.querySelector('.lead img');
    if (img) {
      const fit = () => img.parentElement.classList.toggle('wide', img.naturalWidth > img.naturalHeight);
      img.addEventListener('load', fit, { once:true });
      if (img.complete) fit();
    }
    return mountIntro(el, ctx);
  };
  return { ...base, gateMs:durationMs + 40,
    moment:{...base.moment, verbLabel:'Dựng ảnh đôi', durationMs} };
}

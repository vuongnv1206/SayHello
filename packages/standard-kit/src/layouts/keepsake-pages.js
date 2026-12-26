import {html,br,parts,calendar,countdown} from '@sayhello/engine';
import {buildEdition,pictures} from './edition.js';
import {ngayDu,gioCua,renderEvents} from '../helpers.js';
import {prints,bindPrints} from '../editions/shared.js';
import {posy} from './posy.js';

const number=n=>String(n).padStart(2,'0');
const pair=n=>html`<span>${n.first}</span><i>&amp;</i><span>${n.second}</span>`;
const rings=()=>html`<span class="loops" aria-hidden="true">${Array.from({length:10},()=>html`<i></i>`)}</span>`;
const title=c=>({'bao-hy':'Báo hỷ','an-hoi':'Lễ ăn hỏi','cam-on':'Lời cảm ơn'})[c.kind]||'Thiệp mời cưới';
function dates(c,format){
  const main=c.events.indexOf(c.main);
  const items=c.events.length?c.events:[{date:c.date}];
  return items.map((e,i)=>{
    const date=parts(e.date);
    return date?html`<time datetime="${e.date}" data-stamp="${i}" ${c.events.length?html`data-ev="${i}"`:''}
      ${i===main?html`data-primary`:''}>${format(date,e)}</time>`:'';
  });
}
function selectDate(root){
  const visible=[...root.querySelectorAll('[data-stamp]')].filter(t=>!t.hidden);
  const choice=visible.find(t=>t.hasAttribute('data-primary'))||visible[0];
  visible.forEach(t=>{t.hidden=t!==choice});
}
function cover(c,desk){
  const {hero}=pictures(c);
  const img=hero?html`<img src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:'';
  return html`<div class="ed-cover"><div class="ed-front">
    <p class="ed-kicker">${title(c)}</p>
    ${desk?html`<div class="tear-off">${rings()}${img}
      ${dates(c,d=>html`<b>${number(d.d)}</b><span>${d.weekday}<br>Tháng ${d.mo} · ${d.y}</span>`)}
    </div>`:html`<div class="press">${img}${posy()}<i aria-hidden="true"></i></div>`}
    <h1>${pair(c.names)}</h1>
    ${desk?'':dates(c,ngayDu)}
    <p class="ed-to">${c.texts.inviteKicker||'Trân trọng kính mời'} <b>${c.guest('Quý khách')}</b></p>
    <button type="button" data-open>${c.texts.open||'Mở thiệp'}</button>
  </div></div>`;
}
function days(c){
  return html`<div class="ed-page days">
    <h2>${c.kind==='an-hoi'?'Lễ ăn hỏi':'Lịch cưới'}</h2>
    <div class="tabs" role="group" aria-label="Chọn buổi lễ">${c.events.map((e,i)=>{
      const d=parts(e.date);
      return html`<button type="button" data-ev="${i}" ${e===c.main?html`data-primary`:''}>
        ${d?number(d.d)+' / '+number(d.mo):''}<span>${e.title}</span></button>`;
    })}</div>
    <div class="desk">${rings()}
      <div class="sheets">${c.events.map((e,i)=>html`<div data-sheet="${i}" hidden>
        ${calendar(c,{date:e.date})}
        ${c.has('countdown')?countdown({...c,date:e.date}):''}
      </div>`)}</div>
      ${renderEvents(c,'ed')}
    </div>
  </div>`;
}
function mountDays(el,c){
  const buttons=[...el.querySelectorAll('.tabs button:not([hidden])')];
  const pages=[...el.querySelectorAll('[data-sheet],.ed-ev')];
  el.querySelector('.tabs').hidden=buttons.length<2;
  function choose(btn,turn){
    if(!btn||btn.getAttribute('aria-pressed')==='true')return;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
    for(const page of pages){
      page.hidden=(page.dataset.sheet??page.dataset.ev)!==btn.dataset.ev;
      if(!page.hidden&&turn&&!c.reduced){
        page.getAnimations().forEach(a=>a.cancel());
        page.animate([{transform:'perspective(950px) rotateX(-25deg)',opacity:.35},{transform:'none',opacity:1}],
          {duration:480,easing:'cubic-bezier(.2,.7,.2,1)'});
      }
    }
  }
  buttons.forEach(b=>b.onclick=()=>choose(b,true));
  choose(buttons.find(b=>b.hasAttribute('data-primary'))||buttons[0],false);
}
function photoPage(c,src){
  const caption=c.captions[c.album.indexOf(src)];
  return html`<figure><img src="${src}" alt="${caption||c.names.pair}" loading="lazy">
    ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`;
}
export function buildPages(desk){
  const base=buildEdition('paper');
  const sections=Object.fromEntries(base.scenes.map(s=>[s.id,s]));
  const intro=sections['mo-man'];
  const mountIntro=intro.mount;
  intro.mount=(el,c)=>{selectDate(el);mountIntro(el,c)};
  intro.render=c=>{
    const lead=pictures(c,'paper').lead;
    return html`<div class="ed-intro">
      ${lead?html`<figure class="ed-photo lead ed-in"><img src="${lead}" alt="${c.names.pair}"></figure>`:''}
      <div class="ed-in">
        <p class="ed-kicker">${title(c)}</p>
        <h2>${pair(c.names)}</h2>
        <p class="ed-invite">${c.invitationLine() || br(c.texts.letter||({'bao-hy':'Hai gia đình trân trọng báo tin vui.', 'cam-on':'Cảm ơn quý khách đã chung vui cùng hai gia đình.', 'an-hoi':'Hai gia đình trân trọng báo tin lễ ăn hỏi.'})[c.kind]||'Hai gia đình trân trọng kính mời quý khách đến chung vui trong ngày thành hôn của chúng tôi.')}</p>
        ${c.kind==='cam-on'?'':dates(c,(d,e)=>html`<b>${ngayDu(d)}</b>${c.announce?'':html`<span>${[gioCua(e.date),e.venue].filter(Boolean).join(' · ')}</span>`}`)}
        <nav>${c.events.length&&!c.announce&&c.kind!=='cam-on'?html`<a href="#su-kien">Xem lịch</a>`:''}
          ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}</nav>
      </div></div>`;
  };
  sections.bia.render=c=>cover(c,desk);
  sections.bia.mount=(el,c)=>{
    selectDate(el);
    el.querySelector('[data-open]').addEventListener('click',()=>c.open(),{once:true});
  };
  if(desk){
    sections['su-kien'].render=days;
    sections['su-kien'].mount=mountDays;
  }else{
    // Choose the invited event before showing a date or countdown.
    sections['su-kien'].render=c=>html`<div class="ed-page">
      <h2>${c.kind==='an-hoi'?'Lễ ăn hỏi':'Lịch cưới'}</h2>
      ${renderEvents(c,'ed')}
      ${c.events.map((e,i)=>html`<div class="ed-cal-grid" data-stamp="${i}" data-ev="${i}" ${e===c.main?html`data-primary`:''}>
        ${c.has('countdown')?countdown({...c,date:e.date}):''}
        ${calendar(c,{date:e.date})}
      </div>`)}
    </div>`;
    sections['su-kien'].mount=selectDate;
  }
  sections['su-kien'].when=c=>c.events.length>0&&!c.announce&&c.kind!=='cam-on';
  const gallery=c=>{
    const {hero,album}=pictures(c);
    return album.length>1?[hero,...album.slice(1),album[0]].filter(Boolean):album;
  };
  sections.album.when=c=>gallery(c).length>0;
  sections.album.render=c=>{
    const images=gallery(c);
    return html`<div class="collection">
      ${desk?rings():posy()}
      ${prints(images,c.texts.albumTitle||'Ảnh cưới','',images.map(src=>c.captions[c.album.indexOf(src)]))}
      <p class="legend" aria-live="polite"></p>
    </div>`;
  };
  sections.album.mount=(el,c)=>{
    const list=el.querySelectorAll('.rail img');
    bindPrints(el,c,i=>{
      const count=list.length>1?number(i+1)+' / '+number(list.length):'';
      el.querySelector('.legend').textContent=[count,list[i].dataset.caption].filter(Boolean).join('   ·   ');
    });
  };
  const insert={id:'trang-anh',kind:'content',provides:[],label:'Ảnh cưới',when:c=>gallery(c).length>=3,
    render:c=>html`<div class="pair-print">${pictures(c).album.slice(-2).map(src=>photoPage(c,src))}${desk?'':posy()}</div>`};
  for(const id of ['rsvp','mung-cuoi','luu-but','cam-on']){
    const render=sections[id].render;
    sections[id].render=c=>html`<div class="station">
      ${desk&&id==='rsvp'?html`<div class="stub">${c.events.map((e,i)=>html`<p data-ev="${i}">
        <b>${gioCua(e.date)}</b> ${e.title} · ${ngayDu(parts(e.date))}</p>`)}</div>`:''}
      ${!desk&&id==='luu-but'?posy():''}
      ${desk&&id==='luu-but'?rings():''}
      ${render(c)}
      ${!desk&&id==='cam-on'?posy():''}
    </div>`;
  }
  const durationMs=desk?970:1080;
  const order=desk?['bia','mo-man','su-kien','doi-lua','album','rsvp','mung-cuoi','trang-anh','luu-but','cam-on']:
    ['bia','mo-man','doi-lua','album','su-kien','trang-anh','rsvp','mung-cuoi','luu-but','cam-on'];
  return {...base,gateMs:durationMs+30,moment:{...base.moment,id:desk?'turn-date':'lift-vellum',durationMs,
    verbLabel:desk?'Lật tờ lịch':'Mở lớp giấy can'},scenes:order.map(id=>id===insert.id?insert:sections[id])};
}

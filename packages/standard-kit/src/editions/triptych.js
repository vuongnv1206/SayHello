import {eventTimes,defineTheme,html,br,parts,calendar,countdown,mapUrl} from '@sayhello/engine';
import {STANDARD_THEMES} from '../catalog.js';
import {buildEdition,pictures} from '../layouts/edition.js';
import {gioCua,ngayDu} from '../helpers.js';
import {prints,bindPrints} from './shared.js';

const num=n=>String(n+1).padStart(2,'0');
const pair=c=>html`<span>${c.names.first}</span> <i>&amp;</i> <span>${c.names.second}</span>`;
const day=date=>parts(date)?ngayDu(parts(date)):'';
const caption=(c,src)=>c.captions[c.album.indexOf(src)]||'';
const photo=(src,alt,cls='')=>src?html`<figure class="${cls}"><img src="${src}" alt="${alt}" loading="lazy"></figure>`:'';
const title=c=>({'bao-hy':'Báo hỷ','cam-on':'Lời cảm ơn','an-hoi':'Lễ ăn hỏi'})[c.kind]||'Thiệp mời cưới';
function stamps(c){
  if(!c.events.length)return day(c.date);
  return c.events.map((e,i)=>html`<span data-ev="${i}">${c.theme.id==='hai-mien'&&e.region?html`<b>${e.region}</b>`:''}${day(e.date)}</span>`);
}

function cover(c,mode){
  const {hero}=pictures(c);
  const lead=hero?html`<div class="window"><img fetchpriority="high" src="${hero}" alt="${c.names.pair}"></div>`:'';
  return html`<div class="ed-cover"><div class="ed-front">
    <p class="ed-kicker">${title(c)}</p>
    ${mode==='news'?html`<h1>${pair(c)}</h1>`:''}
    ${lead}
    ${mode!=='news'?html`<h1>${pair(c)}</h1>`:''}
    <div class="stamps">${stamps(c)}</div>
    <p class="ed-to">${c.announce||c.kind==='cam-on'?'Kính gửi':c.invitation?.greeting||'Trân trọng kính mời'} <b>${c.guest('Quý khách')}</b></p>
    <button type="button" data-open>Mở thiệp</button>
  </div></div>`;
}

function opening(c,mode){
  const {hero}=pictures(c);
  const letter=c.texts.letter||(c.announce?'Hai gia đình trân trọng báo tin lễ thành hôn của':c.kind==='cam-on'?'Trân trọng cảm ơn quý khách đã chung vui cùng hai gia đình.':'Hai gia đình trân trọng kính mời quý khách đến chung vui cùng');
  return html`<div class="ed-page introduction">
    ${mode==='news'?html`<p class="ed-kicker">${title(c)}</p>`:photo(hero,c.names.pair,'lead ed-in')}
    <p class="ed-in">${c.invitationLine() || br(letter)}</p>
    <h2 class="ed-in">${pair(c)}</h2>
    <div class="stamps">${stamps(c)}</div>
    ${mode==='news'?photo(hero,c.names.pair,'lead ed-in'):''}
    <nav>${c.events.length&&!c.announce&&c.kind!=='cam-on'?html`<a href="#su-kien">Lịch cưới</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
      ${c.has('guestbook')?html`<a href="#luu-but">Gửi lời chúc</a>`:''}</nav>
  </div>`;
}

// The selected venue is a reading preference only. Guest permissions and RSVP stay separate.
function places(c){
  return html`<div class="ed-page atlas">
    <h2 class="ed-in">Lịch cưới</h2>
    <div class="towns" hidden>${c.events.map((e,i)=>html`<button type="button" data-ev="${i}" aria-controls="place-${i}">${e.venue||e.title} <small>${gioCua(e.date)}</small></button>`)}</div>
    ${c.events.map((e,i)=>{
      const href=e.address||e.coords||e.venue?mapUrl({...e,label:e.venue}):'';
      return html`<article data-ev="${i}" id="place-${i}" class="leaf">
        <p class="ed-kicker">${e.title}</p>
        <h3>${gioCua(e.date)}</h3><p>${day(e.date)}</p>
        ${e.lunar?html`<p>${e.lunar}</p>`:''}
        ${['bride','groom'].includes(e.familyRole)?photo(pictures(c)[e.familyRole],c.data[e.familyRole]?.full||e.venue,'host'):''}
        ${eventTimes(c,e)}<address><strong>${e.venue}</strong><br>${br(e.address||'')}</address>
        ${href?html`<a class="ed-link" target="_blank" rel="noopener" href="${href}">Chỉ đường ↗</a>`:''}
        ${e.ics?html`<a class="ed-link" href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}
        <div class="ed-cal-grid">${calendar(c,{date:e.date})}${c.has('countdown')?countdown({...c,date:e.date}):''}</div>
      </article>`;
    })}
  </div>`;
}
function switchPlace(el){
  const tabs=[...el.querySelectorAll('.towns button:not([hidden])')];
  if(tabs.length<2)return;
  el.querySelector('.towns').hidden=false;
  const choose=button=>tabs.forEach(t=>{
    t.setAttribute('aria-pressed',String(button===t));
    el.querySelector('#'+t.getAttribute('aria-controls')).hidden=button!==t;
  });
  tabs.forEach((t,index)=>t.addEventListener('click',()=>{
    const current=tabs.findIndex(tab=>tab.getAttribute('aria-pressed')==='true');
    if(index===current)return;
    el.dataset.direction=index>current?'next':'prev';
    choose(t);
  }));
  choose(tabs[0]);
}

// The editor can use the last album frame as a fallback closing photo.
// Keep all uploaded frames in the story and preserve chapter boundaries.
function sequence(c){
  return c.data.images?.albumSlots?.length ? [...new Set(c.album)] : pictures(c).album;
}
function album(c,mode){
  const list=sequence(c);
  if(mode==='fold')return html`<div class="binding">${prints(list,'Ảnh cưới','',list.map(src=>caption(c,src)))}<p aria-live="polite"></p></div>`;
  const story=mode==='story';
  const size=story?3:5;
  // A chapter starts on the photo chosen by the couple. Keep the original order.
  const starts=story?c.data.images?.chapterStarts:null;
  const groups=[];
  list.forEach((src,index)=>{
    const heading=starts?.[c.album.indexOf(src)];
    const current=groups.at(-1);
    if(!current||heading||(!current.title&&current.photos.length===size)){
      groups.push({title:typeof heading==='string'?heading:'',index,photos:[]});
    }
    groups.at(-1).photos.push(src);
  });
  return html`<div class="ed-page essay" data-album-layout="editorial">
    <h2 class="ed-in">Ảnh cưới</h2>
    ${story&&groups.length>1?html`<div class="proofs" data-no-zoom>${groups.map(({photos,title},i)=>html`<a href="#spread-${i}" aria-label="Đến nhóm ảnh ${title||i+1}"><img src="${photos[0]}" alt="" loading="lazy">${title||num(i)}</a>`)}</div>`:''}
    ${story&&list.length>1?html`<div class="frames" data-no-zoom>
      ${list.map((src,i)=>html`<button type="button" aria-label="Xem ảnh ${i+1}"><img src="${src}" loading="lazy" alt=""></button>`)}
    </div>`:''}
    ${groups.map(({photos:group,title,index},i)=>html`<div class="spread" id="spread-${i}" tabindex="-1">
      ${title?html`<h3>${title}</h3>`:''}
      ${group.map((src,j)=>html`<figure class="ed-in">
        <img src="${src}" alt="${caption(c,src)||'Ảnh cưới '+(index+j+1)}" loading="lazy">
        <figcaption>${story?html`<small>${num(index+j)}</small>`:''}${caption(c,src)}</figcaption>
      </figure>`)}
    </div>`)}
  </div>`;
}

export function pilot(id,name,mode,source,durationMs){
  const base=STANDARD_THEMES[source];
  const scenes=Object.fromEntries(buildEdition('paper').scenes.map(s=>[s.id,s]));
  scenes.bia.render=c=>cover(c,mode);
  scenes['mo-man'].render=c=>opening(c,mode);
  if(mode==='fold'){
    const gate=scenes.bia.mount;
    scenes.bia.mount=(el,c)=>{
      gate(el,c);
      el.querySelector('[data-open]').addEventListener('click',()=>{
        if(c.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        const original=el.querySelector('.ed-front');
        for(const side of ['left','right']){
          const wing=original.cloneNode(true);
          wing.classList.add('wing',side);
          wing.inert=true;
          wing.setAttribute('aria-hidden','true');
          wing.querySelector('button').removeAttribute('data-open');
          original.after(wing);
        }
        original.style.visibility='hidden';
      },{once:true});
    };
  }
  const schedule=scenes['su-kien'];
  schedule.when=c=>!!c.events.length&&!c.announce&&c.kind!=='cam-on';
  if(mode==='fold')Object.assign(schedule,{render:places,mount:switchPlace});
  if(mode==='story'){
    const render=schedule.render;
    schedule.render=c=>html`<div class="itinerary">${render(c)}</div>`;
  }
  scenes.album.when=c=>sequence(c).length>0;
  scenes.album.render=c=>album(c,mode);
  scenes.album.mount=(el,c)=>{
    if(mode==='fold')bindPrints(el,c,(i,fig)=>{
      el.querySelector('.binding p').textContent=[num(i)+' / '+num(fig.parentElement.children.length-1),fig.querySelector('img').dataset.caption].filter(Boolean).join('   ·   ');
    });
    const frames=el.querySelectorAll('.frames button');
    el.querySelectorAll('.spread figure img').forEach((img,i)=>{
      frames[i]?.addEventListener('click',()=>img.click());
      const fit=()=>img.closest('figure').classList.toggle('wide',img.naturalWidth>img.naturalHeight*1.18);
      if(img.complete)fit();else img.addEventListener('load',fit,{once:true});
    });
  };
  for(const key of ['rsvp','mung-cuoi','luu-but','cam-on']){
    const render=scenes[key].render;
    scenes[key].render=c=>html`<div class="closing ${key}">
      ${mode==='story'&&key!=='cam-on'?html`<header class="chapter-rule" aria-hidden="true"><span>${c.names.pair}</span><i></i>${day(c.date)}</header>`:''}
      ${mode==='fold'&&key==='rsvp'?html`<div class="reply">${c.events.map((e,i)=>html`<p data-ev="${i}"><b>${e.title} · ${gioCua(e.date)}</b>${e.venue}<br>${day(e.date)}</p>`)}</div>`:''}
      ${mode==='story'&&key==='luu-but'&&c.data.images?.interlude?
        photo(c.img('interlude'),'Ảnh cưới','epilogue ed-in'):''}
      ${render(c)}</div>`;
  }
  if(mode==='news'){
    const end=scenes['cam-on'].render;
    scenes['cam-on'].render=c=>end({...c,texts:{...c.texts,
      thanksCustom:c.texts.thanksCustom||'Hai gia đình trân trọng cảm ơn tình cảm và những lời chúc của quý khách.'}});
  }
  const middle=mode==='story'?['su-kien','doi-lua']:['doi-lua','su-kien'];
  const order=['bia','mo-man',...middle,'album','rsvp','mung-cuoi','luu-but','cam-on'];
  return defineTheme({...base,id,name,tier:mode==='news'?'basic':'premium',gateMs:durationMs+30,
    moment:{...base.moment,id,verbLabel:'Mở thiệp',durationMs},scenes:order.map(key=>scenes[key])});
}

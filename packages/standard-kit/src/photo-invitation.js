import {html,br,toStr,calendar,parts,mapUrl} from '@sayhello/engine';
import {pictures,weddingDate} from './season-scenes.js';
import {renderFamilies} from './helpers.js';

export function invite(c){
  return html`<h2>Be Our Guest</h2>
    <p>Trân trọng kính mời<br>${c.guest()}<br>${c.texts.letter?br(c.texts.letter):html`đến chung vui cùng hai gia đình<br>trong ngày thành hôn của chúng mình.`}</p>
    <strong>${c.names.pair}</strong>`;
}
export function portraits(c){
  const pair=c.names.first===c.names.bride?['bride','groom']:['groom','bride'];
  return html`<div class="ag-pair">${pair.map((key,i)=>html`<figure>
    ${c.data.images?.[key]?html`<img loading="lazy" src="${c.img(key)}" alt="${c.names[key]}">`:''}
    <figcaption>${c.names[key]}</figcaption><p>${i?c.names.secondFull:c.names.firstFull}</p>
  </figure>`)}<i aria-hidden="true">♥</i></div>`;
}
export function day(c){
  const d=parts(c.main.date);
  return html`<h2>Wedding Day</h2><div class="ag-calendar" data-date="${c.main.date}">
      <button type="button" aria-label="Tháng trước">‹</button>
      <div aria-live="polite">${calendar(c,{date:c.main.date})}</div>
      <button type="button" aria-label="Tháng sau">›</button>
    </div>
    <div class="ag-date">${weddingDate(c)}${!c.announce&&c.kind!=='cam-on'&&d?html`<br>${d.h}:${d.mi}`:''}</div>
    ${c.main.ics&&!c.announce&&c.kind!=='cam-on'?html`<a class="ag-link" href="${c.main.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}`;
}
export function changeMonth(el,c){
  const box=el.querySelector('.ag-calendar'),date=parts(box.dataset.date);
  if(!date)return;
  const target=box.querySelector('[aria-live]');
  let offset=0;
  const wedding=target.firstElementChild;
  box.querySelectorAll('button').forEach((btn,i)=>{
    btn.onclick=()=>{
      offset+=i?1:-1;
      if(!offset){target.replaceChildren(wedding);return}
      const first=new Date(Date.UTC(date.y,date.mo-1+offset,1)).toISOString().slice(0,10);
      // Only insert output from the escaped calendar renderer. No wedding marker on other months.
      const tpl=document.createElement('template');
      tpl.innerHTML=toStr(calendar(c,{date:first}));
      const mark=tpl.content.querySelector('.is-day');
      if(mark){
        mark.textContent=mark.textContent.trim();
        mark.removeAttribute('aria-label');
        mark.classList.remove('is-day');
      }
      target.replaceChildren(tpl.content);
    };
  });
}
export function agenda(c){
  return html`<h2>Agenda</h2><dl>${c.data.program.split('\n').filter(Boolean).map(line=>{
    const [time,...text]=line.split('|');
    return html`<div><dt>${time}</dt><dd>${text.join(' · ')}</dd></div>`;
  })}</dl>`;
}
export function places(c){
  return html`<h2>Location</h2>${c.events.map((e,i)=>{
    const q=e.address||e.coords||e.venue;
    const d=parts(e.date);
    return html`<article data-ev="${i}">
      ${q?html`<iframe loading="lazy" title="Bản đồ ${e.venue||e.title}" referrerpolicy="no-referrer" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&amp;output=embed"></iframe>`:''}
      <h3>${e.title}</h3>
      ${d&&!c.announce&&c.kind!=='cam-on'?html`<time>${d.dd}/${d.mm}/${d.y} · ${d.h}:${d.mi}</time>`:''}
      <p>${e.venue}<br>${e.address}</p>
      ${e.note?html`<p>${br(e.note)}</p>`:''}
      ${q?html`<a class="ag-link" href="${mapUrl({...e,label:e.venue})}" target="_blank" rel="noopener">Chỉ đường ↗</a>`:''}
    </article>`;
  })}${renderFamilies(c,'ag')}`;
}
export function gallery(c){
  return html`<h2>Gallery</h2><div class="ag-grid" data-album-layout="editorial">
    ${pictures(c).album.map(({src,caption},i)=>html`<figure data-photo-index="${i}"><img loading="lazy" src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}">
      ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}
  </div>`;
}
export function mount(el,c){
  const quick=document.querySelector('.sh-quick-btn');
  if(quick){
    quick.setAttribute('aria-label',quick.textContent);
    quick.title=quick.textContent;
    quick.textContent='ⓘ';
  }
  const side=document.querySelector('.ag-side');
  const photo=document.querySelector('.au-detail img')||document.querySelector('.ag-grid img')||document.querySelector('.ag-photo');
  if(side&&photo){
    const img=new Image();
    img.alt='';img.src=photo.src;side.append(img);
  }
  const items=document.querySelectorAll('.sh-scene > :is(h2,p,.ag-pair,.sh-cd,dl), #chuyen article, .ag-grid figure');
  let observer;
  function sync(){
    observer?.disconnect();
    if(c.reduced||c.effectsOff||!window.IntersectionObserver){
      items.forEach(node=>node.classList.remove('ag-wait'));
      return;
    }
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.remove('ag-wait');observer.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px -4%'});
    items.forEach(node=>{
      if(node.getBoundingClientRect().top>=innerHeight){
        node.classList.add('ag-wait');observer.observe(node);
      }
    });
  }
  c.on('effects',sync);c.on('motion',sync);sync();
}

import {html,br,toStr,calendar,countdown,parts,mapUrl} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {renderFamilies} from '../../../standard-kit/src/helpers.js';

function flower(){
  return html`<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M51 86Q43 54 60 20M53 79Q72 57 76 39M49 72Q26 51 25 35M40 82Q54 74 61 82"/>
    ${[[59,26,-20],[36,44,-36],[71,53,30],[49,62,-50],[59,68,25]].map(([x,y,r])=>html`<g transform="translate(${x} ${y}) rotate(${r})">
      <path d="M0 0Q-11-6-6-17Q3-13 0 0ZM0 0Q11-6 6-17Q-2-13 0 0Z"/></g>`)}
    <circle cx="28" cy="32" r="3"/><circle cx="77" cy="35" r="3"/>
  </svg>`;
}
function cover(){
  return html`<button type="button" data-open data-ritual aria-label="Chạm dấu sáp để mở thiệp">
    <span class="ag-stage"><span class="ag-hint">Tap the seal to open</span>
      <span class="ag-env">
        <span class="ag-letter">YOU’RE <em>Invited</em><i>✧</i></span>
        <span class="ag-pocket"></span>
        <span class="ag-flap"><span class="ag-wax">${flower()}</span></span>
      </span>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function bind(button,c,start){
  const gate=button.closest('.sh-gate');
  button.onclick=()=>{if(!gate.classList.contains('ss-opening'))start()};
  function quiet(){
    if((c.effectsOff||c.reduced)&&gate.classList.contains('ss-opening'))gate.querySelector('[data-skip]').click();
  }
  c.on('motion',quiet);c.on('effects',quiet);
}
function hero(c){
  const {hero:src}=pictures(c);
  return html`<div class="ag-side" aria-hidden="true"></div>
    ${src?html`<img class="ag-photo" fetchpriority="high" src="${src}" alt="${c.names.pair}">`:''}
    <div class="ag-title"><span>The</span>Wedding<small>OF</small></div>
    <h1 class="ag-names"><span>${c.names.first}</span><b>✧</b><span>${c.names.second}</span></h1>`;
}
function invite(c){
  return html`<h2>Be Our Guest</h2>
    <p>Trân trọng kính mời<br>${c.guest()}<br>${c.texts.letter?br(c.texts.letter):html`đến chung vui cùng hai gia đình<br>trong ngày thành hôn của chúng mình.`}</p>
    <strong>${c.names.pair}</strong>`;
}
function portraits(c){
  const pair=c.names.first===c.names.bride?['bride','groom']:['groom','bride'];
  return html`<div class="ag-pair">${pair.map((key,i)=>html`<figure>
    ${c.data.images?.[key]?html`<img loading="lazy" src="${c.img(key)}" alt="${c.names[key]}">`:''}
    <figcaption>${c.names[key]}</figcaption><p>${i?c.names.secondFull:c.names.firstFull}</p>
  </figure>`)}<i aria-hidden="true">♥</i></div>`;
}
function day(c){
  const d=parts(c.main.date);
  return html`<h2>Wedding Day</h2><div class="ag-calendar" data-date="${c.main.date}">
      <button type="button" aria-label="Tháng trước">‹</button>
      <div aria-live="polite">${calendar(c,{date:c.main.date})}</div>
      <button type="button" aria-label="Tháng sau">›</button>
    </div>
    <div class="ag-date">${weddingDate(c)}${!c.announce&&c.kind!=='cam-on'&&d?html`<br>${d.h}:${d.mi}`:''}</div>
    ${c.main.ics&&!c.announce&&c.kind!=='cam-on'?html`<a class="ag-link" href="${c.main.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}`;
}
function changeMonth(el,c){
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
function agenda(c){
  return html`<h2>Agenda</h2><dl>${c.data.program.split('\n').filter(Boolean).map(line=>{
    const [time,...text]=line.split('|');
    return html`<div><dt>${time}</dt><dd>${text.join(' · ')}</dd></div>`;
  })}</dl>`;
}
function places(c){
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
function gallery(c){
  return html`<h2>Gallery</h2><div class="ag-grid" data-album-layout="editorial">
    ${pictures(c).album.map(({src,caption},i)=>html`<figure data-photo-index="${i}"><img loading="lazy" src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}">
      ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}
  </div>`;
}
function mount(el,c){
  const quick=document.querySelector('.sh-quick-btn');
  if(quick){
    quick.setAttribute('aria-label',quick.textContent);
    quick.title=quick.textContent;
    quick.textContent='ⓘ';
  }
  const side=document.querySelector('.ag-side');
  const photo=document.querySelector('.ag-grid img')||document.querySelector('.ag-photo');
  if(photo){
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
export default seasonTheme({
  id:'a-good-day',name:'A Good Day',tagline:'Chạm dấu sáp màu rượu vang để mở phong bì hồng và trang ảnh viết tay.',
  colors:['#f8f8f7','#833a49','#494541'],hero,mark:()=>'',autoReveal:false,
  fonts:'https://fonts.googleapis.com/css2?family=Italianno&family=Noto+Sans:wght@400;500;600&display=swap',
  gate:{id:'blush-seal',duration:4300,render:cover,bind},
  sections:s=>[
    {...s.invite,render:invite,mount},
    {id:'chan-dung',label:'Đôi mình',when:c=>!!(c.data.images?.bride||c.data.images?.groom),render:portraits},
    s.story,
    {id:'dem-nguoc',label:'Đếm ngược',provides:['countdown'],when:c=>!!c.main?.date&&c.has('countdown'),
      render:c=>html`<div class="ag-sprig">${flower()}</div><h2>Countdown to our Wedding</h2>${countdown(c)}`},
    {...s.day,provides:[],render:day,mount:changeMonth},
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!c.data.program,render:agenda},
    {...s.events,render:places},
    {...s.details,when:c=>!!(c.data.dressCode||c.data.dressColors?.length||c.data.tips),
      render:c=>s.details.render({...c,data:{...c.data,program:''}})},
    s.note,s.reply,s.gift,s.book,{...s.album,render:gallery,mount:undefined},s.end
  ],
});
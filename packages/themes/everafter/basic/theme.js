import {html,countdown,parts,br} from '@sayhello/engine';
import {seasonTheme,pictures,storyPhotos,portraits} from '../../../standard-kit/src/season-scenes.js';
import {renderEvents,renderRsvpBlock} from '../../../standard-kit/src/helpers.js';
import {scrollEntry} from '../../../standard-kit/src/scroll-entry.js';

function flourish(){
  return html`<svg class="ea-bloom" viewBox="0 0 220 300" width="220" height="300" aria-hidden="true" fill="none" stroke="#b59064" stroke-width=".9">
    <path d="M-4 302Q85 151 50 45M32 208Q62 107 149 96M30 216Q61 125 177 171M46 158Q22 136 16 97M53 178Q79 147 114 215"/>
    ${[[50,48,1],[151,94,.72],[176,172,.85],[17,100,.48],[113,213,.56]].map(([x,y,k])=>html`<g transform="translate(${x} ${y}) scale(${k})">
      ${[0,60,120,180,240,300].map(r=>html`<path transform="rotate(${r})" d="M0 0C-32-15-8-55 1-43C11-60 29-12 0 0L3-31"/>`)}
    </g>`)}
  </svg>`;
}
function nav(c){
  const links=[
    ['doi-uyen-uong','⌂','Bìa'],
    ['doi-minh','♡','Đôi mình'],
    c.main?.date&&[c.data.program?'lich-trinh':'ngay','◷','Lịch'],
    c.sceneVisible('album')&&['album','▧','Ảnh'],
    c.has('rsvp')?['rsvp','✉','Hồi âm']:['su-kien','⌖','Địa chỉ']
  ].filter(Boolean);
  return html`<div class="ea-paper" aria-hidden="true">${flourish()}${flourish()}</div><header class="ea-bar">
    <a href="#doi-uyen-uong">${c.names.pair}</a>
    <button type="button" aria-label="Mục lục" aria-expanded="false" aria-controls="ea-list">☰</button>
    <nav id="ea-list" aria-label="Mục lục"></nav>
  </header>
  <nav class="ea-nav" aria-label="Đi tới các phần thiệp">
    ${links.map(([id,icon,label])=>html`<a href="#${id}"><span aria-hidden="true">${icon}</span>${label}</a>`)}
  </nav>`;
}
function hero(c){
  const {hero}=pictures(c),d=parts(c.main?.date);
  return html`${hero?html`<img class="ea-photo" data-contrast-photo="${c.data.images?.personal?'personal':'demo'}" src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:''}
    <div class="ea-shell"><div class="ea-panel" data-contrast-zone="panel">
      <h1>${c.names.first}<i>&amp;</i>${c.names.second}</h1>
      ${d?html`<p class="ea-date">${d.d} tháng ${d.mo} năm ${d.y}</p>`:''}
      ${c.main?.venue?html`<p class="ea-venue">${c.main.venue}</p>`:''}
      ${d&&c.has('countdown')?countdown(c):''}
      ${c.has('rsvp')?html`<a class="ea-button" href="#rsvp">Will You Attend? →</a>`:html`<a class="ea-button" href="#su-kien">Xem địa điểm →</a>`}
    </div></div>${nav(c)}`;
}
function mount(el,c){
  const bar=document.querySelector('.ea-bar'),btn=bar.querySelector('button'),list=bar.querySelector('nav');
  const targets={'doi-minh':'Bride & Groom',chuyen:'Our Story','lich-trinh':'Schedule',ngay:'Lịch', 'su-kien':'Location',album:'Gallery','luu-but':'Guestbook',rsvp:'Hồi âm →'};
  for(const [id,label] of Object.entries(targets)){
    if(!document.getElementById(id)||id==='ngay'&&c.data.program)continue;
    const a=document.createElement('a');a.href='#'+id;a.textContent=label;list.append(a);
  }
  const close=()=>btn.setAttribute('aria-expanded','false');
  btn.onclick=()=>btn.setAttribute('aria-expanded',String(btn.getAttribute('aria-expanded')!=='true'));
  bar.onfocusout=e=>{if(!bar.contains(e.relatedTarget))close()};
  bar.onkeydown=e=>{if(e.key==='Escape'){close();btn.focus()}};
  document.addEventListener('click',e=>{if(e.target!==btn)close()});
  const quick=document.querySelector('.sh-quick-btn');
  if(quick){quick.setAttribute('aria-label',quick.textContent);quick.title=quick.textContent;quick.textContent='ⓘ'}
  const links=[...document.querySelectorAll('.ea-nav a')];
  const update=()=>{
    let current=links[0];
    for(const a of links)if(document.querySelector(a.hash)?.getBoundingClientRect().top<=innerHeight*.4)current=a;
    for(const a of links)if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  };
  window.addEventListener('scroll',update,{passive:true});update();
  scrollEntry(c,'.ea-head,.ea-portrait,#chuyen article,#lich-trinh li,#luu-y>div,.ea-location,.ea-grid,.ea-extra,.ea-reply,#luu-but .sh-form,#mung-cuoi .ss-card',{once:true,offset:120});
}
function heading(label,title,subtitle){
  return html`<div class="ea-head"><small>${label}</small><h2>${title}</h2><p>${subtitle}</p></div>`;
}
function photo(c,role){
  const src=c.data.images?.[role]&&c.img(role);
  const {hero,thanks}=pictures(c);
  return src&&![hero,thanks,...c.album,c.data.images?.bride,c.data.images?.groom].includes(src)?src:'';
}
function story(c){
  const photos=storyPhotos(c);
  return html`${heading('Chuyện tình','Our Love Story','From the first chapter to forever')}
    ${c.story.map((s,i)=>html`<article>
      ${photos[i]}
      <div><small>Chapter 0${i+1} · ${s.date}</small><h3>${s.title}</h3><p>${br(s.text)}</p></div>
    </article>`)}`;
}
function agenda(c){
  return html`${heading('Ngày chung đôi','Schedule','Good things happen in bloom')}
    <ol>${c.data.program.split('\n').filter(x=>x.trim()).map((line,i)=>{
      const [time,title,...more]=line.split('|').map(t=>t.trim());
      return html`<li><b>${String(i+1).padStart(2,'0')}</b><time>◷ ${time}</time><strong>${title||''}</strong>${more.join(' · ')}</li>`;
    })}</ol>`;
}
function gallery(c){
  const images=pictures(c).album.map(({src,caption})=>html`<figure><img loading="lazy" src="${src}" alt="${caption||c.names.pair}">${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`);
  return html`${heading('Kỷ niệm','Gallery','A little glimpse of us')}
    <div class="ea-grid" data-album-layout="editorial">${images.slice(0,5)}</div>
    ${images.length>5?html`<div class="ea-extra">${images.slice(5)}</div>`:''}`;
}
function location(c){
  const src=photo(c,'venue');
  return html`${heading('Địa điểm','Location','Where our memories begin')}
    <div class="ea-location">${src?html`<img src="${src}" loading="lazy" alt="${c.main?.venue||''}">`:''}${renderEvents(c,'ss')}</div>`;
}
export default seasonTheme({
  id:'everafter',name:'eCard Demo',tagline:'Ảnh phủ màn hình, chữ trắng trên tấm kính mờ và thanh điều hướng nổi.',
  fonts:'https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600;700&family=Montserrat:wght@500;600&display=swap',
  colors:['#fffdfb','#91584e','#5d4037'],hero,mark:()=>'',autoReveal:false,
  sections:s=>[
    {id:'doi-minh',label:'Đôi mình',mount,render:c=>html`${heading('Đôi uyên ương','Bride & Groom','Two lives, one beautiful story')}${portraits(c,()=>'','ea')}`},
    {...s.story,render:story},s.invite,
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!c.data.program,render:agenda},
    {...s.day,when:c=>!!c.main?.date&&!c.data.program,render:c=>s.day.render({...c,has:key=>key!=='countdown'&&c.has(key)})},
    {...s.details,when:c=>s.details.when({...c,data:{...c.data,program:''}}),render:c=>html`${heading('Trang phục','Dress Code','Wear your best smile & color')}${s.details.render({...c,data:{...c.data,program:''}})}`},
    {...s.events,render:location},{...s.album,render:gallery,mount:undefined},s.note,
    {...s.reply,render:c=>html`<div class="ea-reply">${heading(c.data.deadline||'Xác nhận tham dự','Will You Attend?','We’d love to have you with us')}${renderRsvpBlock(c,'ss')}</div>`},
    s.book,s.gift,{...s.end,render:c=>html`${pictures(c).thanks?html`<img class="ss-end" src="${pictures(c).thanks}" loading="lazy" alt="${c.names.pair}">`:''}<h2>${c.names.pair}</h2><small>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Same love · A brighter tomorrow'}</small>`}
  ],
});

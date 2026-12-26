import {html,countdown,br,parts} from '@sayhello/engine';
import {seasonTheme,pictures,portraits,weddingDate} from '../../../standard-kit/src/season-scenes.js';

function branch(){
  return html`<svg viewBox="0 0 170 170" width="170" height="170" aria-hidden="true">
    <path d="M6 5Q76 10 151 66M6 5Q6 91 57 154M6 5Q27 44 80 81" stroke="#556b45" fill="none" stroke-width="2"/>
    ${[[6,6,6],[6,6,78],[16,22,35]].map(([x,y,r],i)=>html`<g transform="translate(${x} ${y}) rotate(${r}) scale(${i===2?.58:1})">
      ${[0,1,2,3,4,5,6].map(j=>html`<g transform="translate(${14+j*17} ${j*j*.96}) rotate(${j*6+(j%2?32:-48)})">
        <path d="M0 0Q6-16 34-3Q18 10 0 0" fill="${['#759069','#465f42','#97a67b'][j%3]}"/>
        <path d="M0 0L28-3" stroke="#dce1b8" stroke-width=".8"/></g>`)}
    </g>`)}
    ${[0,1,2,3,4].map(i=>html`<ellipse rx="6" ry="11" fill="#fffdf7" stroke="#d6c49d" cx="32" cy="19" transform="rotate(${72*i} 32 29)"/>`)}
    <circle cx="32" cy="29" r="5" fill="#c5a880"/>
  </svg>`;
}
function sprig(){return html`<span class="eg-mark">${branch()}</span>`}

function filigree(){
  return html`<svg class="eg-gold" viewBox="0 0 300 300" width="300" height="300" fill="none" stroke="#c99c52" aria-hidden="true">
    <path d="M-6 217Q11 93 82 60T286 -15M18 130C93 100 90 7 161 20S174 78 141 57S99 23 83 49M22 122C105 33 212 66 188 96S120 41 94 71M78 60C58 84 9 4 26 -4M4 171C18 88 111 87 122 137S47 88 31 118"/>
    ${Array.from({length:68},(_,i)=>html`<circle cx="${i*47%290}" cy="${(i*53%86)*(1-i/96)}" r="${.4+i%4*.46}" fill="#c99c52" stroke="none"/>`)}
  </svg>`;
}
function garland(){
  return html`<svg viewBox="0 0 170 170" width="180" height="180" aria-hidden="true">
    <path d="M14 162Q28 45 153 8" stroke="#836a49" fill="none" stroke-width="2"/>
    ${[0,1,2,3,4,5,6,7,8,9,10].map(i=>{
      const t=(i+.3)/11,x=14+28*t+111*t*t,y=162-234*t+80*t*t;
      return html`<g transform="translate(${x} ${y}) rotate(${-80+t*64+(i%2?48:-49)}) scale(${.6+.45*Math.sin(t*Math.PI)})">
        <path d="M0 0Q15-22 42-3Q24 13 0 0" fill="${['#67836b','#708465','#879b75'][i%3]}"/>
        <path d="M0 0Q20-3 42-3Q24 13 0 0" fill="#304331" opacity=".28"/>
        <path d="M0 0L36-3" stroke="#cad6bc" stroke-width=".8"/>
      </g>`;
    })}
  </svg>`;
}
function hero(c){
  const date=parts(c.main?.date);
  const {hero,album}=pictures(c);
  const schedule=c.data.program?'lich-trinh':'su-kien';
  const links=[
    [c.story.length?'chuyen':'doi-minh','Our Story','Chuyện đôi mình'],
    [schedule,'Wedding Day','Lịch trình ngày cưới'],
    ...(album.length?[['album','Gallery','Xem ảnh cưới']]:[])
  ];
  return html`<div class="eg-back" aria-hidden="true">${branch()}${branch()}${filigree()}${filigree()}
    ${Array.from({length:10},(_,i)=>html`<i style="left:${3+i*10}%;animation-duration:${16+i*7%10}s;animation-delay:${i*5%12}s"></i>`)}
    </div>
    <nav class="eg-nav" aria-label="Mục lục thiệp">
      <a href="#doi-uyen-uong">${c.names.pair}</a>
      <button type="button" aria-expanded="false" aria-controls="eg-links" aria-label="Mục lục">☰</button>
      <div id="eg-links"></div>
    </nav>
    <div class="eg-arch">${garland()}${garland()}
    ${hero?html`<div class="eg-frame"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></div>`:''}
    <div class="eg-card">
      <small>We're Getting Married</small>
      <h1>${c.names.pair}</h1>
      <p>${date?html`<span>${date.d} tháng ${date.mo} năm ${date.y}</span>`:''}${c.main?.venue?html`<span>${c.main.venue}</span>`:''}</p>
      ${c.main?.date&&c.has('countdown')?countdown(c):''}
      <div class="eg-actions">${c.has('rsvp')?html`<a href="#rsvp">Xác nhận tham dự</a>`:''}<a href="#su-kien">Địa điểm và chỉ đường</a></div>
    </div></div>
    <div class="eg-trio">${links.map(([id,title,label])=>html`<a href="#${id}">${sprig()}<strong>${title}</strong><span>${label} →</span></a>`)}</div>`;
}
function mount(el,c){
  const quick=document.querySelector('.sh-quick-btn');
  if(quick){
    quick.setAttribute('aria-label',quick.textContent);
    quick.title=quick.textContent;
    quick.textContent='ⓘ';
  }
  const nav=document.querySelector('.eg-nav'),menu=nav.querySelector('button'),links=nav.querySelector('#eg-links');
  for(const [id,title] of Object.entries({'doi-minh':'Đôi mình',chuyen:'Câu chuyện','lich-trinh':'Lịch trình',album:'Ảnh cưới','su-kien':'Địa điểm',rsvp:'Hồi âm','luu-but':'Lời chúc'})){
    if(!document.getElementById(id))continue;
    const a=document.createElement('a');
    a.href='#'+id;a.textContent=title;links.append(a);
  }
  const close=()=>menu.setAttribute('aria-expanded','false');
  menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))close()});
  nav.onkeydown=e=>{if(e.key==='Escape'){close();menu.focus()}};
  nav.onfocusout=e=>{if(!nav.contains(e.relatedTarget))close()};
  const nodes=document.querySelectorAll('.eg-trio a,.sh-scene h2,.eg-portrait,#chuyen article,#lich-trinh li,.eg-gallery figure,.ss-events,.sh-form,.ss-end');
  let observer;
  function sync(){
    observer?.disconnect();
    nodes.forEach(n=>n.classList.remove('eg-wait'));
    if(c.reduced||c.effectsOff||!window.IntersectionObserver)return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('eg-wait',!entry.isIntersecting);
    },{rootMargin:'-60px 0px'});
    nodes.forEach(n=>observer.observe(n));
  }
  c.on('motion',sync);c.on('effects',sync);sync();
}
function agenda(c){
  return html`${sprig()}<h2>Schedule</h2><p>${weddingDate(c)} · ${c.main?.venue}</p>
    <ol>${c.data.program.split('\n').filter(line=>line.trim()).map(line=>{
      const [time,title,...rest]=line.split('|').map(v=>v.trim());
      return html`<li><time>${time}</time><strong>${title||''}</strong>${rest.join(' · ')}</li>`;
    })}</ol>`;
}
function gallery(c){
  return html`${sprig()}<h2>Gallery</h2><div class="eg-gallery" data-album-layout="editorial">
    ${pictures(c).album.map(({src,caption})=>html`<figure><img src="${src}" loading="lazy" alt="${caption||c.names.pair}">${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}
  </div>`;
}
export default seasonTheme({
  id:'ecardgarden',name:'eCard Botanical',tagline:'Khung vòm xanh lá, lịch trình dọc và những nhành hoa trắng.',
  fonts:'https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600;700&display=swap',
  colors:['#f6f2e8','#537053','#304331'],mark:sprig,hero,autoReveal:false,
  sections:s=>[
    {...s.invite,mount},{id:'doi-minh',label:'Đôi uyên ương',render:c=>portraits(c,sprig,'eg')},
    {...s.story,render:c=>html`${sprig()}<h2>Our Love Story</h2>${c.story.map(item=>html`<article><time>${item.date}</time><h3>${item.title}</h3><p>${br(item.text)}</p></article>`)}`},
    {...s.day,render:c=>s.day.render({...c,has:key=>key!=='countdown'&&c.has(key)})},
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!c.data.program,render:agenda},
    {...s.album,render:gallery,mount:undefined},s.events,{...s.details,when:c=>s.details.when({...c,data:{...c.data,program:''}}),
      render:c=>s.details.render({...c,data:{...c.data,program:''}})},
    s.note,s.reply,s.book,s.gift,{...s.end,render:c=>html`${branch()}${branch()}
      ${pictures(c).thanks?html`<img class="ss-end" src="${pictures(c).thanks}" alt="${c.names.pair}" loading="lazy">`:''}
      <h2>${c.names.pair}</h2><p>${weddingDate(c)} · ${c.main?.venue}</p>
      ${c.texts.thanksCustom?html`<p>${br(c.texts.thanksCustom)}</p>`:''}` },
  ],
});

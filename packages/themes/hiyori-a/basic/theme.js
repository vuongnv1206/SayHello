import {html,br,calendar,countdown} from '@sayhello/engine';
import {renderFamilies,renderEvents,renderRsvpBlock} from '../../../standard-kit/src/helpers.js';
import {photoStrip} from '../../../standard-kit/src/photo-strip.js';
import {seasonTheme,pictures} from '../../../standard-kit/src/season-scenes.js';

function flower(x,y,k,tone){
  return html`<g class="ha-poppy" transform="translate(${x} ${y}) scale(${k})">
    <path fill="${tone}" d="M-9-10C-10-25 9-27 11-12C26-15 29 4 15 7C20 22 2 26-4 14C-17 26-29 9-16 1C-30-7-19-21-9-10Z"/>
    <circle r="7" fill="#fffcf2"/><path fill="none" d="M4 0A4 4 0 1 0 0 4Q4 4 2 1L0 0"/>
  </g>`;
}
function bouquet(){
  return html`<svg class="ha-spray" viewBox="0 0 140 240" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <path d="M73 235Q22 123 105 12M67 219Q68 155 124 127M60 175Q15 132 18 92"/>
    ${[0,1,2,3,4,5].map(i=>html`<g transform="translate(${62+i*i*1.3} ${190-i*31}) rotate(${i*8})">
      <path fill="#ebe6be" d="M0 0Q-21-3-22-22Q-9-21 0 0Q6-23 24-21Q20-5 0 0Z"/>
    </g>`)}
    ${flower(48,176,.85,'#f5bea7')}${flower(84,138,.65,'#fffdf6')}
    ${flower(60,102,.94,'var(--ha-yellow)')}${flower(18,95,.55,'#fffdf6')}
    ${flower(82,53,.6,'#fff')}${flower(107,16,.52,'#f2ae94')}
  </svg>`;
}
function mark(){
  return html`<svg class="ha-flower" viewBox="0 0 60 60" stroke="currentColor" stroke-width="2" aria-hidden="true">${flower(30,30,1,'#f9ce75')}</svg>`;
}
function dateLine(c){
  return (c.main?.date||'').slice(0,10).split('-').join('.');
}
function cover(c){
  const {first,second,pair}=c.names;
  return html`<button data-open data-ritual type="button">
    <em>To. ${c.guest()}</em><span>${c.invitation&&c.voice==='trang-trong'?'Kính gửi thiệp mời':'Bạn có một tấm thiệp cưới'}</span>
    <span class="ha-mail"><svg class="ha-twigs" viewBox="0 0 320 240" stroke="currentColor" stroke-width="2.1" fill="none" aria-hidden="true">
      <path d="M-8 200Q-26 137 30 92M330 72Q349 37 312 4M300 238Q340 239 354 188"/>
      <g transform="translate(-8 199) rotate(-76) scale(.96)">${vine(11)}</g>
      <g transform="translate(332 75) rotate(-104) scale(.86)">${vine(9)}</g>
      <g transform="translate(301 238) rotate(-38) scale(.9)">${vine(8)}</g>
    </svg>
      <svg viewBox="0 0 320 240" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
        <rect x="10" y="40" width="300" height="190" rx="12" fill="var(--sh-soft)"/>
        <path class="ha-back" fill="var(--sh-soft)" d="M12 48L160 150L308 48"/>
        <g class="ha-card"><rect x="32" y="58" width="256" height="160" rx="8" fill="white"/>
          <g text-anchor="middle" stroke="none" fill="currentColor"><text class="ha-script" x="160" y="96" font-size="22">Save the Date</text>
          <text x="160" y="134" font-weight="700" font-size="${Math.min(28,337/pair.length)}">${pair}</text>
          <text x="160" y="164" letter-spacing="3" font-size="15">${dateLine(c)}</text></g></g>
        <path fill="var(--ha-pink)" d="M10 52L160 160L310 52V218Q310 230 298 230H22Q10 230 10 218Z"/>
        <path d="M10 226L128 136M310 226L192 136" opacity=".45"/>
        <path class="ha-front" fill="var(--sh-soft)" d="M10 52Q10 40 22 40H298Q310 40 310 52L160 160Z"/>
        <g class="ha-seal"><circle cx="160" cy="156" r="26" fill="var(--ha-gold)"/>
          <circle cx="160" cy="156" r="19" stroke="white" fill="none" stroke-dasharray="3 4"/>
          <text x="160" y="164" text-anchor="middle" font-family="Caveat,Season" stroke="none" font-size="21">${Array.from(first)[0]}&amp;${Array.from(second)[0]}</text></g>
      </svg>
    </span><span>Chạm để mở thư</span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function borderGarden(){
  return html`<svg class="ha-garden" viewBox="0 0 260 560" stroke="currentColor" stroke-width="1.9" fill="none" aria-hidden="true">
    <path data-stem="11 28 22 .22 .4 2" d="M60 580C70 440 30 320 90 160C110 110 140 80 170 60"/>
    <path data-stem="11 24 18 .25 .7 1.4" d="M80 580C120 470 170 420 220 360"/>
  </svg>`;
}
// Sample the actual curve in SVG units. A stable seed keeps each side consistent on resize.
function growStems(root){
  const model=root.querySelector('.ha-frame .ha-poppy')||root.querySelector('.ha-wreath .ha-poppy');
  if(!model)return;
  let seed=41;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(const stem of root.querySelectorAll('[data-stem]')){
    const [step,leaf,radius,chance,delay,span]=stem.dataset.stem.split(' ').map(Number);
    const length=stem.getTotalLength(),n=Math.max(1,Math.round(length/step));
    const leaves=document.createDocumentFragment(),flowers=document.createDocumentFragment();
    for(let i=1;i<=n;i++){
      const distance=i*length/n;
      const p=stem.getPointAtLength(distance),q=stem.getPointAtLength(distance-2);
      const angle=Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI;
      const side=i%2?1:-1;
      const t=delay+span*i/n;
      const blade=document.createElementNS(stem.namespaceURI,'path');
      const size=leaf*(.75+random()*.5);
      blade.setAttribute('d','M0 0Q9 -10 20 0Q10 10 0 0M0 0L14 0');
      blade.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle+side*(32+random()*34)}) scale(${size/20})`);
      blade.setAttribute('fill',random()<.4?'#fff':'#ced6b8');
      blade.setAttribute('class','ha-leaf');
      blade.style.setProperty('--delay',t+'s');
      leaves.append(blade);
      if(i<n&&random()>chance)continue;
      const bloom=model.cloneNode(true);
      const scale=radius*(.7+random()*.6)/22;
      bloom.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${random()*80}) scale(${scale})`);
      bloom.style.setProperty('--delay',(t+.15)+'s');
      bloom.firstElementChild.setAttribute('fill',['#fff','var(--ha-yellow)','var(--ha-pink)'][Math.floor(random()*3)]);
      flowers.append(bloom);
    }
    stem.after(leaves,flowers);
  }
}
function crown(){
  return html`<svg class="ha-frame" viewBox="0 96 400 512" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
    <path pathLength="1" d="M64 596V264a136 136 0 0 1 272 0V596"/>
    <path pathLength="1" d="M78 596V266a122 122 0 0 1 244 0V596"/>
    <path pathLength="1" d="M25 596Q197 590 375 596"/>
    ${[1,-1].map(k=>html`<g transform="translate(${200-200*k} 0) scale(${k} 1)">
      <path d="M110 160Q130 115 200 128"/>
      ${[0,1,2,3,4].map(i=>html`<path fill="#b9c6a3" transform="translate(${119+i*13} ${148-i*9+i*i*.85}) rotate(${-25+i*9})" d="M0 0Q-14 0-14-9Q-6-10 0 0Q-3-12 2-16Q8-10 0 0Z"/>`)}
      ${flower(143,122,.45,'#fff')}${flower(166,133,.61,k===1?'#fff':'#f6bfb1')}
      <path data-stem="13 19 10 .18 .6 .9" d="M50 600C36 540 56 480 46 430"/>
      <path data-stem="13 16 9 .15 .7 .6" d="M56 600C90 570 96 540 90 506"/>
      ${flower(68,576,.92,k===1?'var(--ha-yellow)':'#f6bfb1')}${flower(93,588,.54,'#fff')}
      <path fill="#f9ce75" d="M36 340l3 6 4 2-4 2-3 6-2-6-5-2 5-2Z"/>
    </g>`)}
    ${flower(200,123,1.08,'var(--ha-yellow)')}
  </svg>`;
}
function hero(c){
  const {hero:src}=pictures(c);
  const {first,second,pair}=c.names;
  let i=0;
  const letters=name=>Array.from(name.normalize('NFC')).map(ch=>html`<span style="--i:${i++}">${ch}</span>`);
  return html`<div class="ha-side">${borderGarden()}${borderGarden()}</div>
    <div class="ha-air" aria-hidden="true">
      ${[0,1].map(()=>html`<svg viewBox="0 0 86 44"><path d="M11 41C1 41 1 22 12 21C11 5 30-3 42 10Q55 1 66 17C85 14 89 41 76 41Z" fill="#fff" stroke="currentColor" stroke-width="1.6"/></svg>`)}
    </div>
    <em>We're getting married!</em>
    <h1 aria-label="${pair}" style="--size:${Math.min(12,137/pair.length)}vw;--cap:${Math.min(52,661/pair.length)}px"><b>${letters(first)}</b> <i style="--i:${i++}">&amp;</i> <b>${letters(second)}</b></h1>
    <time>${dateLine(c)}</time>
    ${src?html`<figure class="ha-arch"><img src="${src}" fetchpriority="high" alt="${pair}">${crown()}</figure>`:mark()}`;
}
// Flower clusters use a local coordinate system so each bloom can open independently.
function vine(count,radius=0){
  return html`${Array.from({length:count},(_,i)=>{
    const angle=i*360/count;
    const pos=radius?`rotate(${angle}) translate(0 ${-radius}) rotate(90)`:`translate(${i*12} ${Math.sin(i*.7)*4})`;
    return html`<g transform="${pos}"><g class="ha-bud" style="--delay:${.24+i*.045}s">
      <path fill="${i%2?'#cad5bd':'var(--ha-yellow)'}" transform="scale(1 ${i%2?1:-1})" d="M0 0Q-10-4-10-15Q2-12 0 0Z"/>
      ${(i%3===1||(radius&&i%5===2))?flower(1,1,.48+(i%4)*.045,['#fff','var(--ha-pink)','var(--ha-yellow)','#fff'][i%4]):''}
    </g></g>`;
  })}`;
}
function wreath(c){
  return html`<svg class="ha-wreath" viewBox="-100 -100 200 200" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true">
    <ellipse rx="70" ry="77" pathLength="1" class="ha-trace"/>
    ${flower(0,76,.68,'var(--ha-pink)')}${flower(-20,71,.39,'#fff')}${flower(20,71,.39,'var(--ha-yellow)')}
    ${vine(34,73)}
    <text y="14" font-size="44" text-anchor="middle" font-family="Caveat,Season" stroke="none" fill="currentColor">${Array.from(c.names.first)[0]}<tspan fill="var(--sh-accent)" font-size="32">&amp;</tspan>${Array.from(c.names.second)[0]}</text>
  </svg>`;
}
function heading(title,label){
  return html`<header class="ha-head">
    <em>${title}</em><h2>${label}</h2>
    <svg viewBox="0 0 130 34" stroke="currentColor" fill="none" stroke-width="1.4" aria-hidden="true">
      <path class="ha-trace" pathLength="1" d="M5 24Q65 14 125 24"/>
      ${[1,-1].map(k=>html`<g transform="translate(${65-k*65} 0) scale(${k} 1)">
        <path fill="#c3cfb0" d="M26 21Q13 22 16 10Q25 11 26 21M31 21Q32 10 42 12Q41 22 31 21"/>
        ${flower(49,15,.3,'#fff')}</g>`)}
      ${flower(65,18,.53,'var(--ha-petal)')}
    </svg>
  </header>`;
}
function trim(band){
  if(band)return html`${['top','bottom'].map(side=>html`<svg class="ha-wave ${side}" viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 12Q25 2 50 12T100 12T150 12T200 12T250 12T300 12T350 12T400 12V24H0Z" fill="var(--ha-band)"/>
    <path d="M0 12Q25 2 50 12T100 12T150 12T200 12T250 12T300 12T350 12T400 12" stroke="currentColor" stroke-width="1.6" fill="none" opacity=".7"/>
  </svg>`)}`;
  return html`<div class="ha-corners" aria-hidden="true">${bouquet()}${bouquet()}</div>`;
}
const icons=[
  'M13 21H40V33Q37 49 26 47Q13 46 13 33ZM40 24Q54 23 47 32L40 35M22 16V10M31 16V8',
  'M7 28L51 9L38 51L27 35ZM27 35L51 9L21 32V44L27 35',
  'M8 30L30 10L52 30M15 25V50H45V25M25 50V35H35V50',
  'M30 50C-12 25 18 1 30 21C44 1 70 24 30 50Z',
  'M25 30a11 11 0 1 0 0 1M36 30a11 11 0 1 1 0 1M28 16L22 9H34ZM32 24L26 17H38Z',
  'M10 30H50Q45 48 30 48Q15 47 10 30ZM22 24L25 11M31 24L36 10M40 24L49 11',
  'M8 19H19L24 13H36L41 19H52V46H8ZM40 32a10 10 0 1 1-20 0a10 10 0 1 1 20 0',
  'M10 25L16 15H44L50 25V40H10ZM11 25H49M16 40V46H21V40M39 40V46H44V40M15 32H21M39 32H45',
];
function badge(i){
  return html`<svg class="ha-badge" viewBox="0 0 60 60" aria-hidden="true">
    <path fill="var(--ha-chip)" d="M4 26C5-7 54-4 58 23S37 66 15 55Q0 48 4 26"/>
    <path d="${icons[i%icons.length]}" fill="${['#fff','#fff','#fff','var(--ha-pink)','var(--ha-yellow)','#fff'][i%6]}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"/>
  </svg>`;
}
function venue(){
  return html`<svg class="ha-house" viewBox="0 0 340 230" stroke="currentColor" stroke-linejoin="round" stroke-width="2" fill="none" aria-hidden="true">
    <g class="ha-bud"><circle cx="305" cy="34" r="15" fill="#f8ce75"/>
    ${Array.from({length:8},(_,i)=>html`<path transform="rotate(${i*45} 305 34)" d="M305 7v6"/>`)}</g>
    <path fill="#fff" d="M16 53Q-1 42 15 32Q25 8 41 29Q60 21 66 41Q71 53 59 53Z"/>
    <path fill="#fffefb" d="M76 79H264V207H76Z"/>
    <path fill="#f6c1b0" d="M63 79L170 27L277 79ZM151 207V161A19 19 0 0 1 189 161V207"/>
    <circle cx="170" cy="60" r="9" fill="#d0e3f4"/>
    <path fill="#f8ce75" d="M90 105H250V117Q240 130 230 117T210 117T190 117T170 117T150 117T130 117T110 117T90 117Z"/>
    ${[99,214].map(x=>html`<g transform="translate(${x} 133)"><path fill="var(--sh-soft)" d="M0 40V14A13 13 0 0 1 26 14V40Z"/><path d="M13 0V40M0 19H26"/></g>`)}
    <path d="M281 206V116M270 120H321L315 134L321 146H270Z"/>
    <text x="279" y="138" stroke="none" fill="currentColor" font-family="Caveat,Season">here!</text>
    <path d="M4 207Q163 188 336 207V225H4Z" fill="#eef0dc"/>
    <g transform="translate(8 204) scale(.56)">${vine(11)}</g>
    ${flower(134,199,.5,'var(--ha-yellow)')}${flower(204,199,.5,'var(--ha-pink)')}
  </svg>`;
}
function garland(){
  return html`<svg class="ha-garland" viewBox="0 0 400 230" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
    <path fill="#eef0dc" d="M-10 190Q100 168 200 182T410 178V234H-10Z"/>
    <g transform="translate(2 186) rotate(-3)">${vine(12)}</g>
    <g transform="translate(268 177)">${vine(12)}</g>
  </svg>`;
}
function lines(value){
  return (value||'').split('\n').map(line=>line.split('|').map(s=>s.trim())).filter(row=>row.some(Boolean));
}
function details(c){
  const {program,tips,dressCode,dressColors=[]}=c.data;
  const colors=dressColors.filter(hex=>/^#[a-f0-9]{6}$/i.test(hex));
  return html`
    ${program?html`<div class="ha-part ha-band">${trim(true)}${heading('Order of the Day','Lịch trình')}
      <div class="ha-schedule">${lines(program).map(([time,title,...rest],i)=>html`<article>
        ${badge([0,4,5,3,6,1][i%6])}<div><time>${time}</time><h3>${title}</h3><p>${rest.join(' · ')}</p></div>
      </article>`)}</div></div>`:''}
    ${dressCode||colors.length?html`<div class="ha-part">${trim(false)}${heading('Dress Code','Trang phục')}
      ${dressCode?html`<p class="ha-dress">${br(dressCode)}</p>`:''}
      <div class="ha-swatches">${colors.map((hex,i)=>html`<div>
        <svg viewBox="0 0 74 88" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="${hex}" aria-hidden="true">
          ${i%2?html`<path d="M25 9L11 18L3 35L15 41L20 32V79H54V32L59 41L71 35L63 18L49 9Z"/><path d="M25 9L37 24L49 9M37 24V79M25 9L21 20L29 19M49 9L53 20L45 19"/>`:html`<path d="M30 8L37 24L44 8M37 24L22 35L26 79H48L52 35Z"/><path d="M22 35H52"/>`}
        </svg><small>${hex}</small></div>`)}</div></div>`:''}
    ${tips?html`<div class="ha-part ha-band">${trim(true)}${heading('For Our Guests','Lưu ý')}
      <div class="ha-tips">${lines(tips).map(([title,...copy],i)=>html`<article>${badge([7,6,0,3][i%4])}<h3>${title}</h3><p>${copy.join(' · ')}</p></article>`)}</div></div>`:''}`;
}
function mountGallery(el,c){
  const track=el.querySelector('.photo-strip-track');
  const slides=[...track.children], bar=el.querySelector('.photo-strip-nav');
  if(slides.length<2){bar.hidden=true;return}
  const [prev,count,next]=bar.children;
  let active=0;
  const padded=n=>String(n).padStart(2,'0');
  function select(i){
    slides[active].classList.remove('is-active');
    active=i;slides[i].classList.add('is-active');
    count.textContent=padded(i+1)+' / '+padded(slides.length);
    prev.disabled=i===0;next.disabled=i===slides.length-1;
  }
  function go(step){
    const target=slides[active+step];
    if(target)track.scrollTo({left:target.offsetLeft+(target.offsetWidth-track.clientWidth)/2,
      behavior:c.reduced||c.effectsOff?'instant':'smooth'});
  }
  const io=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.intersectionRatio>=.6)select(slides.indexOf(entry.target));
  },{root:track,threshold:.6});
  slides.forEach(slide=>io.observe(slide));
  prev.onclick=()=>go(-1);next.onclick=()=>go(1);
  track.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();go(e.key==='ArrowLeft'?-1:1);
  });
  select(0);
}
function colors(c){
  if(c.data.slug!=='demo-hiyori-a'||window.self!==window.top)return;
  const picker=document.createElement('div');
  picker.className='ha-picker';picker.setAttribute('role','group');picker.setAttribute('aria-label','Màu thiệp mẫu');
  const choices=[
    ['honey','Mật ong','#f6c873'],['candy','Kẹo hồng','#f7b8c8'],['mint','Bạc hà','#9fd3bb'],
    ['lavender','Oải hương','#cdbdf0'],['sakura','Hoa anh đào','#f9c6d4'],['sea','Biển hè','#a9d6ec'],['maple','Lá phong','#f3a98f']
  ];
  const set=key=>{
    document.documentElement.dataset.haColor=key;
    c.emit('ha-color');
    for(const button of picker.children)button.setAttribute('aria-pressed',String(button.value===key));
  };
  for(const [key,label,color] of choices){
    const b=document.createElement('button');
    b.type='button';b.title=label;b.setAttribute('aria-label',label);b.value=key;b.style.background=color;
    b.onclick=()=>set(key);picker.append(b);
  }
  document.body.append(picker);
  const initial=new URLSearchParams(location.search).get('theme');
  set(choices.some(([key])=>key===initial)?initial:'honey');
}
function sections(s){
  return [
    {...s.invite,render:c=>html`${trim(false)}${wreath(c)}
      <div class="ha-letter"><p>${c.invitation?.greeting||'Trân trọng kính mời'} ${c.guest()}</p>
        <p>${br(c.invitation?.ending||c.texts.letter||'Đến chung vui cùng hai gia đình trong ngày chúng mình thành hôn.')}</p>
        <p>${c.names.firstFull} &amp; ${c.names.secondFull}</p></div>${renderFamilies(c,'ss')}`},
    {...s.day,render:c=>html`${trim(true)}${heading('Save the Date','Ngày cưới')}
      <div style="--month:'${new Intl.DateTimeFormat('en',{month:'long',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(c.main.date))}'">${calendar(c,{date:c.main.date})}</div>${c.has('countdown')?html`<p class="ha-count">Cùng đếm ngược</p>${countdown(c)}`:''}`},
    {...s.story,render:c=>html`${trim(false)}${heading('Our Story','Chuyện đôi mình')}
      <div class="ha-story">${c.story.map((item,i)=>html`<article>${badge(i)}<div><time>${item.date}</time>
        <h3>${item.title}</h3><p>${br(item.text)}</p></div></article>`)}</div>`},
    {...s.album,mount:mountGallery,render:c=>html`${heading('All About Love','Ảnh cưới')}<div data-album-layout="editorial">${photoStrip(pictures(c).album)}</div>`},
    {...s.details,render:details},
    {...s.events,render:c=>html`${trim(false)}${heading('Where','Địa điểm')}${venue()}${renderEvents(c,'ss')}`},
    s.note,
    {...s.reply,render:c=>html`${trim(true)}${heading('R.S.V.P.','Hồi âm')}
      <div class="ha-post"><div class="ha-stamp" aria-hidden="true">${badge(3)}LOVE</div>
        ${c.data.deadline?html`<p>${c.data.deadline}</p>`:''}${renderRsvpBlock(c,'ss')}</div>`},
    s.gift,s.book,
    {...s.end,render:c=>html`<em class="ha-thanks">Thank you</em>
      <h2>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p>
      <div class="ha-last">${pictures(c).thanks?html`<img class="ss-end" src="${pictures(c).thanks}" loading="lazy" alt="${c.names.pair}">`:''}${garland()}</div>`},
  ];
}
function petals(c){
  const canvas=document.createElement('canvas');
  canvas.className='ha-petals';
  canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);
  const pen=canvas.getContext('2d');
  if(!pen)return;
  let width,height,raf,last,flakes=[];
  const rand=Math.random;
  const style=getComputedStyle(document.documentElement);
  let palette;
  function recolor(){palette=[style.getPropertyValue('--ha-pink'),style.getPropertyValue('--ha-yellow'),'#fff']}
  recolor();
  c.on('ha-color',recolor);
  function seed(top){
    return {x:width*rand(),y:top?-20-height*.4*rand():height*rand(),r:3+3*rand(),
      speed:7.2+12*rand(),angle:rand()*6.28,spin:.072+.12*rand(),phase:rand()*6.28,
      sway:18+rand()*26,color:Math.floor(rand()*3)};
  }
  function size(){
    const d=Math.min(devicePixelRatio||1,2);
    width=innerWidth;height=innerHeight;
    canvas.width=d*width;canvas.height=d*height;
    pen.setTransform(d,0,0,d,0,0);
    flakes=Array.from({length:width>900?16:10},()=>seed(false));
  }
  function paint(t){
    const dt=Math.min(.06,(t-(last||t))/1000);
    last=t;pen.clearRect(0,0,width,height);
    for(const f of flakes){
      f.y+=dt*f.speed;f.angle+=dt*f.spin;
      if(f.y>height+20)Object.assign(f,seed(true));
      pen.save();
      pen.translate(f.x+Math.sin(t/2600+f.phase)*f.sway,f.y);
      pen.rotate(f.angle+.6*Math.sin(t/3000+f.phase));
      pen.scale(1,.5+.5*Math.abs(Math.cos(t/2400+f.phase)));
      pen.beginPath();pen.moveTo(0,-f.r);
      pen.quadraticCurveTo(f.r,0,0,f.r);pen.quadraticCurveTo(-f.r,0,0,-f.r);
      pen.fillStyle=palette[f.color];pen.fill();pen.strokeStyle='#2f2b28';pen.lineWidth=.8;pen.stroke();pen.restore();
    }
    raf=requestAnimationFrame(paint);
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;
    removeEventListener('resize',size);
    canvas.hidden=c.reduced||c.effectsOff||document.hidden;
    if(canvas.hidden)return;
    size();addEventListener('resize',size);raf=requestAnimationFrame(paint);
  }
  c.on('motion',sync);c.on('effects',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
}
function startReading(c){
  colors(c);
  const blocks=document.querySelectorAll('.sh-scene:not(#doi-uyen-uong,#luu-y),.ha-part');
  if(!c.reduced&&!c.effectsOff&&window.IntersectionObserver){
    const io=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.add('ha-in');io.unobserve(entry.target);
      }
    },{threshold:.15,rootMargin:'0px 0px -8% 0px'});
    for(const block of blocks){
      block.classList.add('ha-watch');
      block.querySelectorAll(':scope > :not(.ha-wave,.ha-corners),.ha-story article,.ha-schedule article,.ha-tips article').forEach((node,i)=>node.style.setProperty('--row',Math.min(i,9)));
      io.observe(block);
    }
    const show=()=>{
      if(!c.reduced&&!c.effectsOff)return;
      io.disconnect();blocks.forEach(block=>block.classList.add('ha-in'));
    };
    c.on('effects',show);c.on('motion',show);
  }
  const clouds=document.querySelectorAll('.ha-air svg');
  function drift(){
    if(scrollY>1000)return;
    clouds.forEach((cloud,i)=>cloud.style.transform=c.reduced||c.effectsOff?'':`translateY(${scrollY*(i ? .35 : .22)}px)`);
  }
  addEventListener('scroll',drift,{passive:true});
  c.on('effects',drift);c.on('motion',drift);
  petals(c);
}

function bind(button,c,start){
  const root=button.ownerDocument.documentElement;
  growStems(root);
  const img=root.querySelector('.ha-arch img');
  if(img){
    const fit=()=>img.classList.toggle('ha-wide',img.naturalWidth>img.naturalHeight);
    img.addEventListener('load',fit);
    if(img.complete)fit();
  }
  let timer,begun=false;
  function begin(){
    if(begun)return;
    begun=true;
    startReading(c);
  }
  button.onclick=()=>{
    if(c.effectsOff){c.open();return}
    start();
    if(!c.opened&&!timer)timer=setTimeout(()=>{root.classList.add('ha-play');begin()},1850);
  };
  c.on('open',()=>{clearTimeout(timer);begin()});
  c.on('motion',()=>{if(timer&&c.reduced&&!c.opened)c.open()});
  if(c.opened)begin();
}
export default seasonTheme({
  id:'hiyori-a',name:'Hiyori · Vòm Hoa',tagline:'Mở phong thư màu đào, gặp nhau dưới vòm hoa vẽ tay.',
  fonts:'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=LXGW+WenKai+TC:wght@400;700&display=swap',
  colors:['#fffdf8','#d99936','#362a27'],gate:{id:'peach-letter',render:cover,bind,duration:3000},hero,mark,
  sections,autoReveal:false,
});

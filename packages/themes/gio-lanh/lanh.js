// Three independent review editions. Published theme ids remain unchanged.
import {html,parts} from '@sayhello/engine';
import {study,photos,names,dateChoices,firstVisible,mountCover,timetable,day} from './study.js';

function landscape(iso){
  const p=parts(iso);
  const hour=p ? +p.h + +p.mi/60 : 12;
  const x=Math.round(70+280*Math.min(1,Math.max(0,(hour-6)/14)));
  const dark=hour>=18 || hour<6;
  return html`<svg class="river" viewBox="0 0 420 140" aria-hidden="true" fill="currentColor">
    <circle cx="${x}" cy="67" r="36" fill="${dark?'#f1d8aa':'#dc9254'}"/>
    ${[43,48,57].map(r=>html`<circle cx="${x}" cy="67" r="${r}" fill="none" stroke="currentColor" stroke-width=".45"/>`)}
    <path opacity=".25" d="M0 72Q45 46 70 57T160 64T225 79T319 68T420 44V98H0Z"/>
    <path opacity=".5" d="M0 37Q56 48 102 76T218 91L260 98H0ZM420 58Q385 62 342 79L281 98H420Z"/>
    <path d="M0 79Q58 86 95 94L225 99H0ZM420 80L300 99H420Z"/>
    ${Array.from({length:10},(_,i)=>html`<path stroke="currentColor" stroke-width=".7" opacity=".65" d="M${i*12} ${100+i*4}h${230-i*9}m${65-i*5} 0H${420-i*9}"/>`)}
  </svg>`;
}
function vipCover(c){
  return html`<div class="paper panorama"><small>${c.texts.coverTitle}</small>
    <h1>${names(c)}</h1>
    ${photos(c).hero?html`<img class="cameo" src="${photos(c).hero}" alt="${c.names.pair}" fetchpriority="high">`:''}
    ${dateChoices(c,(e,le,gio)=>html`<div class="horizon">
      ${landscape(e.date)}
      <div class="inscription"><b>${gio}</b> ${le}<br>${day(e.date)}</div>
    </div>`)}
    <p>${c.texts.kinhMoi}<strong>${c.guest('Quý khách')}</strong></p>
    <button data-open type="button">${c.texts.open}</button>
    <button data-skip type="button">Giờ và địa điểm</button></div>`;
}
function dedication(c){
  return html`<div class="invitation dedication">
    <small>${c.texts.kinhMoi}</small><h2>${c.guest('Quý khách')}</h2>
    ${dateChoices(c,(e,le,gio)=>html`<p>Đến chung vui cùng hai gia đình<br>trong ${le.toLocaleLowerCase('vi')} của</p>
      ${names(c)}
      <div class="double"><b>${gio}</b></div>
      <p>${day(e.date)}</p><p>${e.venue||e.address}</p>`)}
    <nav><a href="#thoi-gian">Giờ và địa điểm</a>${c.has('rsvp')?html`<a href="#xac-nhan">Hồi âm</a>`:''}</nav>
  </div>`;
}
function opening(c){
  const {hero}=photos(c);
  return html`<div class="invitation"><p>${c.texts.kinhMoi}</p><h2>${c.guest('Quý khách')}</h2>
    ${hero?html`<img class="opening-print" src="${hero}" alt="${c.names.pair}">`:''}
    ${dateChoices(c,(e,le,gio)=>html`<p>Đến dự ${le.toLocaleLowerCase('vi')} của</p>
      ${names(c)}<p class="hourline"><b>${gio}</b> ${day(e.date)}</p><p>${e.venue||e.address}</p>`)}
    <nav><a href="#thoi-gian">Giờ và địa điểm</a>${c.has('rsvp')?html`<a href="#xac-nhan">Hồi âm</a>`:''}</nav>
    </div>`;
}
// Animate only decorative layers. Content remains visible if motion is disabled.
function stage(el,c){
  if(c.reduced || c.effectsOff || !window.IntersectionObserver)return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const node=entry.target;
      observer.unobserve(node);
      if(c.effectsOff || c.reduced)continue;
      const side=node.closest('.gl-gai')?1:-1;
      node.animate([{opacity:.66,transform:`translate(${side*9}px,18px)`},
        {opacity:1,transform:'none'}],{duration:630,easing:'cubic-bezier(.2,.7,.3,1)'});
    }
  },{threshold:.12});
  el.querySelectorAll('.gl-chan-dung,.together,.prints figure,.portfolio figure,.last-print,.stamp strong').forEach(n=>observer.observe(n));
}

function appointments(original,premium,vip){
  const dial=timetable(original,false);
  return {...dial,mount(el,c){
    dial.mount(el,c);
    const buttons=[...el.querySelectorAll('.gl-chon button:not([hidden])')];
    const cards=[...el.querySelectorAll('.gl-buoi')];
    for(const b of buttons){
      const card=cards.find(a=>a.dataset.ev===b.dataset.ev);
      if(!card)continue;
      const venue=card.querySelector('.gl-noi')?.textContent;
      const date=card.querySelector('.gl-the-gio span')?.textContent;
      if(premium){
        const detail=document.createElement('small');
        detail.textContent=[date,venue].filter(Boolean).join(' · ');
        b.querySelector('span').append(detail);
      }
      if(vip){
        const update=()=>{
          const hour=parseInt(b.dataset.gio,10);
          el.dataset.sky=hour<11?'dawn':hour<16?'day':hour<18?'dusk':'night';
        };
        b.addEventListener('click',update);
        if(b.getAttribute('aria-pressed')==='true')update();
      }
    }
  }};
}

// Export only the couple, their chosen image and the visible invitation date.
// Draw the full image, never crop it or copy RSVP, guest names or bank data.
async function savePrint(el){
  const canvas=document.createElement('canvas');
  canvas.width=1440; canvas.height=1920;
  const ctx=canvas.getContext('2d');
  const img=document.querySelector('#mo-dau .opening-print')||el.querySelector('.last-print');
  await document.fonts.ready;
  const paper=ctx.createLinearGradient(0,0,0,1920);
  paper.addColorStop(0,'#fffaf0');paper.addColorStop(1,'#f7dfc2');
  ctx.fillStyle=paper;ctx.fillRect(0,0,1440,1920);
  ctx.strokeStyle='#ae7943';ctx.lineWidth=2;
  ctx.strokeRect(48,48,1344,1824);
  ctx.textAlign='center';
  function line(text,y,size){
    ctx.fillStyle='#4d3026';
    do {ctx.font=`600 ${size--}px "Cormorant Garamond",Georgia,serif`;}
    while(size>32 && ctx.measureText(text).width>1170);
    ctx.fillText(text,720,y,1170);
  }
  const [a,b]=el.querySelectorAll('.pair span');
  const date=el.querySelector('.choice:not([hidden])');
  line(date?.querySelector('small')?.textContent||'',167,55);
  const hour=date?.querySelector('p')?.textContent||'';
  const match=hour.match(/(\d{1,2}):(\d\d)/);
  const angle=match?Math.PI*(+match[1]+ +match[2]/60)/24:Math.PI/2;

  ctx.beginPath();ctx.arc(720,816,600,Math.PI,Math.PI*2);ctx.stroke();
  const markX=720-600*Math.cos(angle),markY=816-600*Math.sin(angle);
  ctx.fillStyle='#ce783a';ctx.beginPath();
  ctx.arc(markX,markY,26,0,Math.PI*2);ctx.fill();

  if(img){
    await img.decode();
    const scale=Math.min(1020/img.naturalWidth,738/img.naturalHeight);
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
    const top=Math.min(1180-h,Math.max(790-h/2,markY+38));
    ctx.drawImage(img,720-w/2,top,w,h);
  }
  ctx.beginPath();ctx.moveTo(130,1210);ctx.lineTo(1310,1210);ctx.stroke();
  line(a.textContent,1360,120);line('&',1450,76);line(b.textContent,1580,120);
  line(hour,1770,62);
  const link=document.createElement('a');
  link.download='gio-lanh.png';link.href=canvas.toDataURL('image/png');link.click();
}
function mountEnd(el,c){
  firstVisible(el);
  stage(el,c);
  const save=el.querySelector('.save-print');
  if(save)save.onclick=async()=>{
    save.disabled=true;
    try {await savePrint(el);save.textContent='Lưu lại ảnh kỷ niệm';}
    catch {save.textContent='Không thể lưu ảnh · Thử lại';}
    finally {save.disabled=false;}
  };
}

function close(c,vip,basic){
  const {hero,thanks}=photos(c);
  const image=thanks||(vip?hero:'');
  return html`<div class="farewell">
    ${image?html`<img class="last-print" src="${image}" loading="lazy" alt="${c.names.pair}">`:''}
    ${basic||vip?(image?'':dateChoices(c,e=>landscape(e.date))):html`<div class="double" aria-hidden="true">&amp;</div>`}
    <h2>${c.texts.thanksTitle}</h2>
    <p>${c.texts.thanksCustom||c.texts.thanks||'Cảm ơn quý khách đã dành thời gian chung vui cùng hai gia đình chúng tôi.'}</p>
    ${names(c)}
    ${dateChoices(c,(e,le,gio)=>html`<small>${day(e.date)}</small>${vip?html`<p>${le} · ${gio}</p>`:''}`)}
    ${vip&&image?html`<button type="button" class="save-print">Lưu ảnh kỷ niệm</button>`:''}
  </div>`;
}
export function lanh(base){
  const common=study(base);
  const basic=base.tier==='basic', vip=base.tier==='signature', premium=!basic&&!vip;
  const byId=Object.fromEntries(common.scenes.map(s=>[s.id,s]));
  const scene=(id,render,mount=firstVisible)=>({...byId[id],render,mount});
  const gate=vip?scene('bia',vipCover,mountCover):byId.bia;
  const invite=basic?byId['mo-dau']:scene('mo-dau',vip?opening:dedication);
  const family=byId['hai-nguoi'];
  const people=basic?family:{...family,mount(el,c){
    stage(el,c);
    if(!premium)return;
    for(const img of el.querySelectorAll('.gl-tron img')){
      const fit=()=>img.classList.toggle('landscape',img.naturalWidth>1.15*img.naturalHeight);
      img.addEventListener('load',fit);fit();
    }
  }};
  const time=appointments(base.scenes.find(s=>s.id==='thoi-gian'),premium,vip);
  const date=byId['lich-cuoi'];
  const calendar=vip?{...date,render:c=>html`<div class="dateline">${dateChoices(c,e=>{
    const p=parts(e.date);
    return p?html`<strong>${p.dd}</strong><span>Tháng ${p.mo}<br>${p.y}</span>`:'';
  })}</div>${date.render(c)}`,mount(el,c){
    const header=el.querySelector('.dateline');
    header.querySelectorAll('.choice').forEach(row=>row.classList.replace('choice','stamp'));
    const stamps=[...header.querySelectorAll('.stamp:not([hidden])')];
    date.mount(el,c);stage(el,c);
    const sync=()=>{
      const current=el.querySelector('.choice:not([hidden])');
      for(const row of stamps)row.hidden=row.dataset.ev!==current?.dataset.ev;
    };
    document.querySelector('.gl-chon')?.addEventListener('click',sync);sync();
  }}:date;
  // Prints belong to the story. Only album-cuoi is upgraded to the engine rail.
  const selection=c=>photos(c).remaining.slice(basic?0:1,basic?7:5);
  const moments={
    id:'khoanh-khac',kind:'content',provides:[],label:'Khoảnh khắc',
    mount:basic?undefined:stage,when:c=>selection(c).length>0,
    render:c=>html`<h2>Khoảnh khắc</h2>
      <div class="${vip?'portfolio':premium?'prints':'memories'}">
        ${selection(c).map((src,i)=>{
          const note=c.captions[c.album.indexOf(src)];
          return html`<figure><img src="${src}" alt="${note||'Ảnh cưới '+(i+1)}" loading="lazy">
            ${note?html`<figcaption>${note}</figcaption>`:''}</figure>`;
        })}
      </div>`
  };
  const library=c=>[...new Set([...c.album,...['hero','groom','bride','thanks']
    .filter(k=>c.data.images?.[k]).map(k=>c.img(k))].filter(Boolean))];
  const gallery={...byId['album-cuoi'],mount:undefined,when:c=>library(c).length>1,
    render:c=>html`<h2>${c.texts.albumTitle}</h2>
      ${library(c).map(src=>html`<figure><img src="${src}" alt="Ảnh cưới" loading="lazy"></figure>`)}`};
  const body=basic?[time,people,moments,date]:premium?[people,calendar,moments,time]:[people,time,moments,calendar];
  const scenes=[gate,invite,...body,
    gallery,byId['xac-nhan'],byId['mung-cuoi'],byId['loi-chuc'],
    scene('cam-on',c=>close(c,vip,basic),basic?firstVisible:mountEnd)];
  return {...common,scenes,gateMs:vip?720:500};
}

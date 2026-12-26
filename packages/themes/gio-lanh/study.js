// Only loaded by tests/theme-review.mjs?study. No mutation of the published theme.
import { br, html, parts, calendar, countdown, wishForm, wishList, ambient} from '@sayhello/engine';
import {cacLe, buoiMoi, gioPhut} from './premium/theme.js';

const day = iso => {
  const p = parts(iso);
  return p ? `${p.weekday} · ${p.dd}.${p.mm}.${p.y}` : '';
};
const events = c => cacLe(c).sort((a,b) => String(a.e.date).localeCompare(String(b.e.date)));
const names = c => html`<span class="pair"><span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span></span>`;
function photos(c) {
  const explicit = k => c.data.images?.[k] ? c.img(k) : '';
  const hero = explicit('hero') || c.album[0];
  const groom = explicit('groom'), bride = explicit('bride');
  const pair = groom && bride && groom !== bride && ![groom,bride].includes(hero);
  const thanks = explicit('thanks');
  const remaining = [...new Set(c.album)].filter(x=>![hero,thanks,...(pair?[groom,bride]:[])].includes(x));
  return {hero,pair,thanks:thanks!==hero?thanks:'',remaining};
}

// Engraved dial geometry is independent of names, photos and actual event time.
function watch(face, iso, inscription='') {
  const p=parts(iso);
  const h=p ? (+p.h%12)*30 + +p.mi/2 : 0, m=p ? +p.mi*6 : 0;
  const dial=face==='dial';
  return html`<div class="watch ${face}" ${face==='back'?'':html`aria-hidden="true"`}>
    <svg viewBox="-120 -120 240 240" fill="none" stroke="currentColor">
      ${[117,114,110,104,101,96,92].map(r=>html`<circle r="${r}" stroke-width="${r===104?2:.6}"/>`)}
      ${Array.from({length:120},(_,i)=>html`<path transform="rotate(${3*i})" d="M-2 -106Q0 -114 2 -106" stroke-width=".65"/>`)}
      ${dial?html`
        ${Array.from({length:60},(_,i)=>html`<path transform="rotate(${6*i})" d="M0 -90V${i%5?-86:-82}" stroke-width="${i%5?.7:2}"/>`)}
        ${Array.from({length:12},(_,i)=>html`<text x="${70*Math.sin(i*Math.PI/6)}" y="${5-70*Math.cos(i*Math.PI/6)}" text-anchor="middle" fill="#263944" stroke="none" font-family="Georgia,serif" font-size="17">${i||12}</text>`)}
        <circle r="51" stroke-width=".6"/><circle r="48" stroke-dasharray="1 3"/>
        <g fill="#162e43" stroke="#162e43">
          <path class="hours" style="transform:rotate(${h}deg)" d="M0 12L-2 -28Q-9 -35 0 -54Q9 -35 2 -28Z"/>
          <path class="minutes" style="transform:rotate(${m}deg)" d="M0 15L-1.5 -58L0 -84L1.5 -58Z"/>
          <circle r="5"/><circle r="2" fill="#d5b883"/>
        </g>`:html`
        ${Array.from({length:48},(_,i)=>html`<ellipse rx="${face==='lid'?32:14}" ry="88" transform="rotate(${i*3.75})" stroke-width=".35"/>`)}
        <circle r="65" fill="#f7f1e5"/><circle r="61" fill="none"/>
        ${[0,180].map(a=>html`<g transform="rotate(${a})" stroke-width=".85">
          <path d="M-38 -31Q0 -62 38 -31M-36 -30Q0 -55 36 -30"/>
          ${[-1,1].map(d=>html`<g transform="scale(${d},1)">
            <path d="M4 -46Q12 -55 18 -48Q11 -46 4 -46M15 -43Q25 -49 30 -42Q22 -44 15 -43M19 -41Q22 -32 32 -33Q24 -40 19 -41M5 -45Q9 -36 17 -38Z"/>
          </g>`)}
          <path d="M0 -53L4 -47L0 -41L-4 -47Z" fill="currentColor"/>
        </g>`)}`}
    </svg>
    ${dial?'':html`<div class="engraving">${inscription}</div>`}
  </div>`;
}
function dateChoices(c, content) {
  return events(c).map(({e,i,chinh,le,gio})=>html`<div class="choice" data-ev="${i}" ${chinh?html`data-chinh`:''}>${content(e,le,gio)}</div>`);
}
function firstVisible(el) {
  const list=[...el.querySelectorAll('.choice')];
  const selected=buoiMoi(null,list);
  for(const row of list) row.hidden=row.hidden || row!==selected;
}
function cover(c,basic,vip) {
  const {hero}=photos(c);
  const initials=[c.names.first,c.names.second].map(n=>n.trim().split(/\s+/).pop()?.[0]).join(' · ');
  const portrait=hero?html`<img class="hero" src="${hero}" alt="${c.names.pair}" fetchpriority="high">`:'';
  const date=dateChoices(c,e=>day(e.date));
  return html`<div class="paper">
    <small>${c.texts.coverTitle}</small>
    ${basic?portrait:''}
    <h1>${names(c)}</h1>
    ${vip?watch('lid',null,initials):basic?'':html`<div class="double">${date}</div>${portrait}`}
    ${basic||vip?date:''}
    ${basic?html`<ul class="slots">${events(c).map(({i,gio,le})=>html`<li data-ev="${i}"><b>${gio}</b>${le}</li>`)}</ul>`:''}
    <p>${c.texts.kinhMoi}<strong>${c.guest('Quý khách')}</strong></p>
    <button data-open type="button">${c.texts.open}</button>
    <button data-skip type="button">Xem giờ và địa điểm</button>
  </div>`;
}
function mountCover(el,ctx){
  firstVisible(el);
  el.querySelector('[data-open]').onclick=()=>ctx.open();
  el.querySelector('[data-skip]').onclick=()=>{
    ctx.open();
    requestAnimationFrame(()=>document.getElementById('thoi-gian')?.scrollIntoView({behavior:'instant'}));
  };
}
function invitation(c,vip){
  const {hero}=photos(c);
  return html`<div class="invitation">
    ${vip&&hero?html`<figure class="locket"><img src="${hero}" alt="${c.names.pair}"></figure>`:''}
    <p>${c.texts.kinhMoi}</p><h2>${c.guest('Quý khách')}</h2>
    ${dateChoices(c,(e,le,gio)=>html`
      <p>Đến dự ${le.toLocaleLowerCase('vi')} của</p>
      ${names(c)}
      <p><b>${gio}</b> ${day(e.date)}</p>
      <p>${e.venue || e.address}</p>`)}
    <nav><a href="#thoi-gian">Giờ và địa điểm</a>${c.has('rsvp')?html`<a href="#xac-nhan">Hồi âm</a>`:''}</nav>
  </div>`;
}
function timetable(scene,vip){
  return {...scene,render:c=>html`
    ${vip?dateChoices(c,e=>gioPhut(e.date)?watch('dial',e.date):''):''}
    ${scene.render(c)}`,
    mount(el,c){
      scene.mount(el,c);
      const buttons=[...el.querySelectorAll('.gl-chon button:not([hidden])')];
      const cards=[...el.querySelectorAll('.gl-buoi:not([hidden])')];
      if(vip) for(const card of cards)card.querySelector('.gl-the-gio')?.setAttribute('aria-live','polite');
      const dials=[...el.querySelectorAll('.choice:not([hidden])')];
      const sync=()=>{
        const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true')||cards[0];
        for(const row of [...cards,...dials]) row.hidden=!!active && active.dataset.ev!==row.dataset.ev;
        const chosen=dials.find(d=>!d.hidden);
        if(chosen&&!c.reduced&&c.root.dataset.fx!=='off'){
          for(const hand of chosen.querySelectorAll('path[style]')){
            const key=hand.getAttribute('class');
            const from=el.dataset[key];
            if(from) hand.animate([{transform:from},{transform:hand.style.transform}],{duration:420,easing:'ease-out'});
            el.dataset[key]=hand.style.transform;
          }
        }
      };
      if(buttons.length<2) el.querySelector('.gl-chon')?.setAttribute('hidden','');
      else el.querySelector('.gl-chon').style.setProperty('--so',Math.min(3,buttons.length));
      buttons.forEach(b=>b.addEventListener('click',sync));
      sync();
    }};
}
function month(c,premium){
  return dateChoices(c,(e,le)=>{
    const p=parts(e.date);
    return p?html`<div class="month">
      <small>${c.texts.dateTitle}</small>
      ${premium?html`<div class="double"><strong>${p.dd}</strong></div>`:''}
      <h2>${p.weekday}, ${p.d} tháng ${p.mo}</h2>
      <p>${le} · ${p.y}</p>
      ${e.lunar?html`<p class="lunar">${e.lunar}</p>`:''}
      ${calendar(c,{date:e.date})}
      ${countdown({...c,date:e.date},{done:c.texts.cdDone})}
    </div>`:'';
  });
}
function album(c, basic,vip){
  const {remaining}=photos(c);
  if(basic)return html`<h2>${c.texts.albumTitle}</h2>${remaining.map(src=>html`<figure><img src="${src}" alt="${c.captions[c.album.indexOf(src)]||'Ảnh cưới'}" loading="lazy"></figure>`)}`;
  const images=remaining.slice(1);
  return html`<h2 data-album-layout="editorial">${c.texts.albumTitle}</h2>
    <div class="prints">${images.slice(0,vip?4:5).map((src,i)=>{
      const note=c.captions[c.album.indexOf(src)];
      return html`<figure><img src="${src}" alt="${note||'Ảnh cưới '+(i+1)}" loading="lazy">
        ${note?html`<figcaption>${note}</figcaption>`:''}</figure>`;
    })}</div>
    <button class="all-photos" type="button">Xem tất cả ảnh</button>`;
}
function reply(scene) {
  return {...scene,mount(el,c){
    scene.mount(el,c);
    const form=el.querySelector('form');
    if(!form)return;
    const options=[...form.querySelectorAll('label[data-ev]:not([hidden]) input[name=ev]')];
    if(options.length>1) for(const option of options) option.checked=false;
    const status=document.createElement('p');
    status.className='reply-status';
    status.setAttribute('role','status');
    form.after(status);
    let chosen=[];
    form.addEventListener('change',()=>{status.textContent='';});
    form.addEventListener('submit',e=>{
      if(form.elements.attend?.value==='Không')return;
      chosen=options.filter(x=>x.checked).map(x=>x.parentElement.textContent.trim());
      if(options.length && !chosen.length){
        e.preventDefault();
        e.stopImmediatePropagation();
        status.textContent='Xin chọn buổi quý khách sẽ tham dự.';
        options[0].focus();
      }
    },true);
    c.on('rsvp',response=>{
      status.textContent=response.attend==='Có'&&chosen.length ? 'Hẹn gặp quý khách · '+chosen.join(' · ') : '';
    });
  }};
}

function finale(c,vip){
  const {thanks}=photos(c);
  return html`<div class="farewell">
    ${vip?dateChoices(c,(e,le,gio)=>html`<figure class="souvenir">
      ${watch('back',null,html`<span>${day(e.date).split(' · ').pop()}</span><b>${gio}</b>`)}
      ${names(c)}<figcaption>${le} · ${gio}</figcaption>
    </figure>`):html`${thanks?html`<img src="${thanks}" alt="${c.names.pair}" loading="lazy">`:''}${names(c)}`}
    <h2>${c.texts.thanksTitle}</h2>
    <p>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : c.texts.thanks || html`Cảm ơn ${c.guest('quý khách')} đã dành thời gian chung vui cùng chúng tôi.`}</p>
  </div>`;
}
export function study(base) {
  const basic=base.tier==='basic', vip=base.tier==='signature', premium=!basic&&!vip;
  const originals=Object.fromEntries(base.scenes.map(s=>[s.id,s]));
  const use=(id,render,mount=firstVisible)=>({...originals[id],render,mount});
  const time=timetable(originals['thoi-gian'],vip);
  const people=use('hai-nguoi',c=>{
    const {pair,remaining}=photos(c);
    const clean={...c,img:k=>pair && ['groom','bride'].includes(k)?c.img(k):''};
    const joint=!basic && remaining[0];
    return html`${originals['hai-nguoi'].render(clean)}
      ${joint?html`<figure class="together">
        <img src="${joint}" alt="${c.names.pair}" loading="lazy">
        <figcaption>${c.captions[c.album.indexOf(joint)]||c.names.pair}</figcaption>
      </figure>`:''}`;
  });
  if(premium) people.mount=el=>{
    const families=[...el.querySelectorAll('.gl-nha')];
    if(families.length!==2)return;
    const leaf=document.createElement('div');
    leaf.className='households';
    leaf.append(...families);
    const photo=el.querySelector('.together');
    if(photo) photo.before(leaf);
    else el.append(leaf);
  };
  const date=use('lich-cuoi',c=>month(c,premium),el=>{
    const choices=[...el.querySelectorAll('.choice:not([hidden])')];
    const sync=()=>{
      const active=document.querySelector('.gl-chon button[aria-pressed=true]:not([hidden])');
      const chosen=choices.find(x=>x.dataset.ev===active?.dataset.ev)||buoiMoi(null,choices);
      choices.forEach(x=>{x.hidden=x!==chosen;});
    };
    // Premium mounts the calendar before the dial. Read selection after the button handler.
    document.querySelector('.gl-chon')?.addEventListener('click',sync);
    sync();
  });
  const gallery={...use('album-cuoi',c=>album(c,basic,vip),el=>{
    if(basic)return;
    queueMicrotask(()=>{
      const more=document.querySelector('.sh-xem-het'), all=el.querySelector('.all-photos');
      if(more){all.replaceWith(more);}
      else all.onclick=()=>el.querySelector('img')?.click();
    });
  }),when:c=>photos(c).remaining.length>(basic?0:1)};
  const scenes=[
    use('bia',c=>cover(c,basic,vip),mountCover),
    use('mo-dau',c=>invitation(c,vip),(el,c)=>{
      firstVisible(el);
      if(basic) ambient(c,{shape:'canh',colors:['#bf7138','#ce8950'],count:5,size:.7});
      const img=el.querySelector('img');
      if(img){const fit=()=>img.parentElement.classList.toggle('wide',img.naturalWidth>img.naturalHeight*1.18);
        img.onload=fit;fit();}
    }),
    ...(basic?[time,date,people]:vip?[time,people,date]:[people,date,time]),
    gallery, reply(originals['xac-nhan']), originals['mung-cuoi'],
    use('loi-chuc',c=>html`<div class="gl-khoi"><h2>${c.texts.wishTitle}</h2>${wishForm(c,{keepsake:false})}${wishList(c)}</div>`),
    use('cam-on',c=>finale(c,vip),el=>{
      firstVisible(el);
      if(!vip)return;
      const mark=el.querySelector('.choice:not([hidden]) .souvenir');
      if(!mark)return;
      const save=document.createElement('button');
      save.type='button';
      save.className='all-photos';
      save.textContent='Lưu kỷ vật';
      save.onclick=()=>saveMemento(mark,save).catch(()=>{save.textContent='Thử lưu lại';});
      el.querySelector('.farewell').append(save);
    })
  ];
  return {...base,scenes,gateMs:vip?680:450,decorations:basic?['petals']:['progress']};
}

// Export only the visible appointment and couple's names, never guest details.
async function saveMemento(mark,button) {
  button.disabled=true;
  const svg=mark.querySelector('svg').cloneNode(true);
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
  svg.setAttribute('width','840');
  svg.setAttribute('height','840');
  svg.setAttribute('color','#81643b');
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
  try {
    const image=new Image();
    image.src=url;
    await Promise.all([image.decode(),document.fonts.ready]);
    const canvas=document.createElement('canvas');
    canvas.width=1200;
    canvas.height=1500;
    const g=canvas.getContext('2d');
    g.fillStyle='#f8f6ef';
    g.fillRect(0,0,1200,1500);
    g.strokeStyle='#9e8051';
    g.lineWidth=3;
    g.strokeRect(36,36,1128,1428);
    const portrait=document.querySelector('.locket img');
    if(portrait) {
      await portrait.decode();
      const ratio=Math.min(660/portrait.naturalWidth,360/portrait.naturalHeight);
      const w=portrait.naturalWidth*ratio, h=portrait.naturalHeight*ratio;
      g.drawImage(portrait,600-w/2,255-h/2,w,h);
      g.strokeRect(592-w/2,247-h/2,w+16,h+16);
      g.save();
      g.translate(600,430);
      g.scale(.6,.6);
      g.translate(-600,0);
    }
    g.beginPath();
    g.arc(600,126,53,0,2*Math.PI);
    g.stroke();
    g.fillStyle='#f6efdf';
    g.beginPath();
    g.arc(600,574,412,0,2*Math.PI);
    g.fill();
    g.drawImage(image,180,154);
    g.textAlign='center';
    const line=(value,y,size,width)=>{
      do {g.font=`600 ${size--}px "Cormorant Garamond",Georgia,serif`;}
      while(g.measureText(value).width>width && size>20);
      g.fillText(value,600,y,width);
    };
    g.fillStyle='#203747';
    line(mark.querySelector('.engraving span').textContent,542,55,360);
    line(mark.querySelector('.engraving b').textContent,648,94,350);
    if(portrait){g.restore();g.fillStyle='#203747';g.textAlign='center';}
    const [a,b]=mark.querySelectorAll('.pair span');
    line(a.textContent,1130,100,1020);
    line('&',1220,68,200);
    line(b.textContent,1340,100,1020);
    const aLink=document.createElement('a');
    aLink.download='gio-lanh-ky-vat.png';
    aLink.href=canvas.toDataURL('image/png');
    aLink.click();
  } finally {
    URL.revokeObjectURL(url);
    button.disabled=false;
  }
}
export {photos,names,dateChoices,firstVisible,mountCover,timetable,day};

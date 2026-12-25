import {html,br,calendar,bindScratch} from '@sayhello/engine';
import {renderEvents,renderFamilies} from '../../../standard-kit/src/helpers.js';

function rows(text) {
  return String(text||'').split('\n').filter(Boolean).map(row=>{
    const [first,...rest]=row.split('|').map(s=>s.trim());
    return html`<div class="ex-row">${rest.length?html`<strong>${first}</strong>`:''}<span>${rest.length?rest.join(' · '):first}</span></div>`;
  });
}

function calendars(c) {
  // Share a calendar only for the same ceremony date; group filtering still applies.
  const dates=new Map();
  c.events.forEach((e,i)=>{
    const key=String(e.date).slice(0,10);
    if (!dates.has(key)) dates.set(key,{event:e,indices:[]});
    dates.get(key).indices.push(i);
  });
  return [...dates.values()].map(({event,indices})=>html`<div class="ex-calendar" data-evs="${indices.join(' ')}">${calendar(c,{date:event.date})}</div>`);
}

export function schedule(c) {
  return html`<h2>${c.texts.ceremony||'Lịch cưới'}</h2>
    ${calendars(c)}${renderEvents(c,'ex')}${rows(c.data.program)}${renderFamilies(c,'ex')}`;
}

export function tips(c) {
  return html`<h2>Trước khi đến</h2>${rows(c.data.tips)}`;
}

export function note(c) {
  return html`<h2>Đôi lời gửi bạn</h2>
    <div class="ex-note ex-frame">
      <p>${c.guest()},<br><br>${br(c.data.privateNote)}</p>
      <canvas width="560" height="700" hidden aria-hidden="true"></canvas>
    </div>
    <button class="ex-unseal" type="button" hidden>Mở ngay</button>`;
}

export function mountNote(el,c) {
  const canvas=el.querySelector('canvas'), open=el.querySelector('button');
  const g=canvas.getContext('2d');
  if (!g || c.reduced || c.effectsOff) return;
  const show=()=>{canvas.hidden=open.hidden=true;};
  const wash=g.createLinearGradient(0,0,560,110);
  for(let i=0;i<=10;i++) wash.addColorStop(i/10,i%2?'#ddd2bb':'#eee6d6');
  g.fillStyle=wash;
  g.fillRect(0,0,560,700);
  for(let i=0;i<26000;i++){
    g.fillStyle=i%2?'#452f1812':'#fff4';
    g.fillRect(Math.random()*560,Math.random()*700,1,2);
  }
  g.fillStyle='#41372b';
  g.textAlign='center';
  g.font='30px Georgia';
  g.fillText('Chà nhẹ để đọc thư',280,356);
  bindScratch(canvas,g,show,{brush:44,coverage:.6});
  open.addEventListener('click',show);
  c.on('effects',({on})=>{if(!on)show();});
  c.on('motion',({motion})=>{if(motion==='lite')show();});
  canvas.hidden=open.hidden=false;
}


// An ephemeral drawing on the guest's device. Never included in the reply or guestbook.
export function signBook(el,c){
  const paper=el.querySelector('.ex-paper'),clear=el.querySelector('.ex-clear');
  const sheet=paper.querySelector('canvas'),pen=sheet.getContext('2d');
  const stamp=paper.querySelector('time'),name=paper.querySelector('span');
  const wall=el.querySelector('.ex-signed'),frame=wall.querySelector('.ex-autograph div');
  const hero=document.querySelector('.ex-hero img');
  let last,idle,hangTimer;
  function hang(){
    const visible=paper.getBoundingClientRect().bottom>0&&paper.getBoundingClientRect().top<innerHeight;
    if(hero?.naturalWidth&&!wall.querySelector('img')){
      const picture=hero.cloneNode();
      picture.className='ex-frame';
      picture.alt='';
      wall.prepend(picture);
    }
    frame.append(name.hidden?sheet:name);
    wall.querySelector('time').textContent=stamp.textContent;
    paper.hidden=true;
    wall.hidden=false;
    if(visible&&!c.reduced&&!c.effectsOff)wall.scrollIntoView({block:'center',behavior:'smooth'});
  }
  function seal(){
    const today=new Date();
    stamp.textContent=[today.getFullYear(),today.getMonth()+1,today.getDate()].map(v=>String(v).padStart(2,'0')).join('.');
    stamp.hidden=false;
    hangTimer=setTimeout(hang,1500);
    clear.hidden=false;
  }
  clear.onclick=()=>{
    clearTimeout(hangTimer);
    wall.hidden=true;
    paper.prepend(sheet,name);
    paper.hidden=false;
    clearTimeout(idle);
    last=null;
    pen?.clearRect(0,0,sheet.width,sheet.height);
    stamp.hidden=name.hidden=clear.hidden=true;
    paper.focus({preventScroll:true});
  };
  paper.onclick=e=>{
    if((!e.detail||!pen)&&stamp.hidden&&!last){
      clearTimeout(idle);
      name.hidden=false;
      seal();
    }
  };
  if(!pen)return;
  pen.strokeStyle='#372d25';
  pen.lineCap='round';
  function draw(e){
    const r=sheet.getBoundingClientRect();
    const x=e.clientX-r.left,y=e.clientY-r.top,t=performance.now();
    const speed=last?Math.hypot(x-last.x,y-last.y)/Math.max(8,t-last.t):0;
    pen.setTransform(sheet.width/r.width,0,0,sheet.height/r.height,0,0);
    pen.lineWidth=2.9-1.9*Math.min(1,speed/1.15);
    pen.beginPath();
    pen.moveTo(last?.x??x-.1,last?.y??y);
    pen.lineTo(x,y);
    pen.stroke();
    pen.resetTransform();
    last={x,y,t,id:e.pointerId};
  }
  paper.onpointerdown=e=>{
    if(!stamp.hidden||!e.isPrimary||e.button!==0)return;
    clearTimeout(idle);
    paper.setPointerCapture(e.pointerId);
    clear.hidden=false;
    draw(e);
  };
  paper.onpointermove=e=>{if(last?.id===e.pointerId)draw(e);};
  paper.onpointercancel=paper.onlostpointercapture=paper.onpointerup=e=>{
    if(last?.id!==e.pointerId)return;
    last=null;
    idle=setTimeout(seal,1000);
  };
}

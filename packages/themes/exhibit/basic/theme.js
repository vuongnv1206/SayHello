import {defineTheme,html,br,parts,countdown,reveal,pinGallery} from '@sayhello/engine';
import {bindCoverPull,contacts,mountPaperChoice,paperChoice,bindReplyDialog,ngayDu,gioCua,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock,CARD_VARIANTS} from '../../../standard-kit/src/helpers.js';

import {mountCloth} from './cloth.js';
import {schedule,tips,note,mountNote,signBook} from './visit.js';

export function photographs(c) {
  const seen=new Set();
  const take=src=>src&&!seen.has(src)?(seen.add(src),src):'';
  const hero=take(c.data.images?.hero?c.img('hero'):c.album[0]);
  const album=c.album.map((src,i)=>({src:take(src),caption:c.captions[i]||''})).filter(p=>p.src);
  const thanks=take(c.data.images?.thanks?c.img('thanks'):'');
  return {hero,album,thanks};
}
// Use surplus photographs along the timeline while keeping eight works on the wall.
function exhibition(c) {
  const {album}=photographs(c);
  const count=Math.min(c.story.length,Math.max(0,album.length-8));
  return {timeline:album.slice(0,count),wall:album.slice(count)};
}
function memories(c) {
  const {timeline}=exhibition(c);
  return html`<h2>Chuyện đôi mình</h2><div class="ex-timeline">${c.story.map((s,i)=>html`
    <article><time>${s.date}</time>
      ${timeline[i]?html`<figure class="ex-frame" data-no-zoom><img src="${timeline[i].src}" alt="${timeline[i].caption||s.title}" loading="lazy"></figure>`:''}
      <h3>${s.title}</h3><p>${br(s.text)}</p>
    </article>`)}</div>`;
}
function cover(c) {
  return html`<div class="ex-wall">
    <button type="button" data-open data-ritual><canvas class="ex-cloth" aria-hidden="true"></canvas><span class="ex-open-label">Chạm để mở màn</span></button>
    <button class="ex-skip" type="button" data-skip>Bỏ qua</button>
    <div class="ex-shortcuts"><button type="button" data-go="su-kien">Lịch &amp; địa điểm</button>
      ${c.has('rsvp')?html`<button type="button" data-go="rsvp">Hồi âm</button>`:''}
    </div></div>`;
}
// A continuous weave with uneven pleats and a lifted lower corner.
function paintCloth(canvas,w,h) {
  const ctx=canvas.getContext('2d');
  if (!ctx || !w || !h) return;
  if (canvas.width===Math.ceil(w*1.5) && canvas.height===Math.ceil(h*1.5)) return;
  canvas.width=Math.ceil(w*1.5);
  canvas.height=Math.ceil(h*1.5);
  const grain=ctx.createImageData(canvas.width,canvas.height);
  let seed=42;
  for(let x=0;x<canvas.width;x++) {
    const u=x/canvas.width;
    for(let y=0;y<canvas.height;y++) {
      const v=y/canvas.height;
      const edge=u+Math.pow(v,4)*(.08*u+.013*Math.sin(15*u));
      if (edge>1 || v<.009+.004*Math.sin(28*u)+.003*Math.cos(51*u) ||
          v>.99-.08*Math.pow(u,8)+.004*Math.sin(18*u)) continue;
      const i=4*(y*canvas.width+x);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const weave=(seed/4294967296-.5)*19+2*Math.cos(y*2.4)+Math.cos(x*2);
      const fold=28*edge+1.1*Math.sin(9*edge+v)+.5*Math.cos(16*edge);
      const light=224+weave+7*Math.sin(fold)-4*Math.cos(2*fold)-7*Math.pow(u,3)+6*v;
      grain.data[i]=light;
      grain.data[i+1]=light-8;
      grain.data[i+2]=light-20;
      grain.data[i+3]=255;
    }
  }
  ctx.putImageData(grain,0,0);
}

// Draw the cloth in strips so that the two corners release at different
// times and the hem bunches up before falling below the picture.
function dropCloth(canvas) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  const sheet=document.createElement('canvas');
  const w=sheet.width=canvas.width, h=sheet.height=canvas.height;
  sheet.getContext('2d').drawImage(canvas,0,0);
  const start=performance.now();
  const rect=canvas.getBoundingClientRect();
  const floor=Math.max(1,(innerHeight*.9-rect.top)/rect.height);
  // A moving canvas keeps the hem visible below the original frame.
  const strip=Math.ceil(w/100);
  function fold(now) {
    if (canvas.closest('[hidden]') || document.documentElement.dataset.fx==='off') return;
    const seconds=Math.max(0,(now-start)/1000);
    function fall(delay){
      const t=Math.max(0,(seconds-delay)/.9);
      return 2.6*t*t*(.6+.4*Math.min(1,t));
    }
    const pile=y=>y-.72*Math.max(0,y-floor+.2);
    const offset=pile(fall(.13));
    canvas.style.translate='0 '+offset*100+'%';
    ctx.clearRect(0,0,w,h);
    for(let x=0;x<w;x+=strip){
      const release=.13-.1*x/w;
      const top=pile(fall(release))-offset;
      const hem=pile(1+fall(release+.05))-offset;
      ctx.drawImage(sheet,x,0,strip,h,x,top*h,strip,Math.max(.01,hem-top)*h);
    }
    if(seconds<1.32) requestAnimationFrame(fold);
  }
  requestAnimationFrame(fold);
}

// The upper edge stays pinned. A gust reaches the lower hem later than the centre.
function breeze(canvas,c,pull) {
  const sheet=document.createElement('canvas');
  const g=canvas.getContext('2d');
  if (!g || c.reduced || c.effectsOff) return ()=>{};
  sheet.width=canvas.width;
  sheet.height=canvas.height;
  sheet.getContext('2d').drawImage(canvas,0,0);
  const pleat=g.createLinearGradient(0,0,sheet.width,0);
  pleat.addColorStop(0,'#38261655');
  pleat.addColorStop(.12,'#fff9ed77');
  pleat.addColorStop(.27,'#26190866');
  pleat.addColorStop(.46,'#fff9ed33');
  pleat.addColorStop(.69,'#21160888');
  pleat.addColorStop(.83,'#fff9ed55');
  pleat.addColorStop(1,'#20140733');
  let frame, last=-100, push=0;
  function gust(e) {
    if(e.pointerType==='mouse') push=Math.max(-1,Math.min(1,push+e.movementX/180));
  }
  function wave(now){
    if(c.opened || c.reduced || c.effectsOff || canvas.closest('[hidden]')) return;
    frame=requestAnimationFrame(wave);
    if(now-last<(pull.value?14:33)) return;
    last=now;
    const t=now/1000, w=sheet.width, h=sheet.height;
    const strength=.15+.85*Math.pow(.5+.5*Math.sin(t*1.6),3);
    g.clearRect(0,0,w,h);
    const step=pull.value?1:Math.ceil(h/120);
    for(let y=0;y<h;y+=step){
      const v=y/h, lift=v*v*(strength*Math.sin(3*t-3*v)+push);
      const pinch=pull.value*Math.min(1,v/.25)*Math.exp(-7*(v-pull.grab)**2);
      const fold=.048*w*Math.max(0,lift)+w*.77*pinch;
      const left=-.032*w*lift+fold*(.5+.48*pull.x);
      const rise=Math.round(pull.value*v*v*h*(.07-.2*pull.y));
      g.drawImage(sheet,0,y,w,step,left,y-rise,w-fold,step+1);
      if(pinch>.02){
        g.save();
        g.translate(left,y-rise);
        g.scale(1-fold/w,1);
        g.globalAlpha=pinch;
        g.fillStyle=pleat;
        g.fillRect(0,0,w,step);
        g.restore();
      }
    }
    push*=.87;
  }
  canvas.parentElement.addEventListener('pointermove',gust);
  frame=requestAnimationFrame(wave);
  return ()=>{
    cancelAnimationFrame(frame);
    canvas.parentElement.removeEventListener('pointermove',gust);
    if(c.opened)return;
    g.clearRect(0,0,canvas.width,canvas.height);
    g.drawImage(sheet,0,0);
  };
}

function mountCover(el,c) {
  const canvas=el.querySelector('canvas');
  const work=document.querySelector('.ex-hero') || document.querySelector('.ex-ticket');
  let surface,stopWind=()=>{};
  const pull={value:0,x:0,y:0,grab:.5};
  const handle=el.querySelector('[data-open]');
  handle.addEventListener('pointerdown',event=>{
    const box=canvas.getBoundingClientRect();
    if(box.height) pull.grab=Math.max(.25,Math.min(.9,(event.clientY-box.top)/box.height));
  });
  bindCoverPull(handle,c,(value,x,y)=>{Object.assign(pull,{value,x,y});},()=>{
    if(c.opened)return;
    if(c.effectsOff||c.reduced)el.hidden=true;
    c.open();
    if(!el.hidden && !surface)dropCloth(canvas);
  },{radial:true});
  const align=()=>{
    if(c.opened) return;
    stopWind();
    const box=work.getBoundingClientRect();
    const pad=Math.min(box.width*.045,box.left*.8);
    const width=box.width+2*pad, height=box.height*1.05;
    Object.assign(canvas.style,{left:(box.left-pad)+'px',top:(box.top-box.height*.014)+'px',width:width+'px',height:height+'px'});
    if(surface){surface.resize();return;}
    paintCloth(canvas,width,height);
    stopWind=breeze(canvas,c,pull);
  };
  align();
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(align):null;
  observer?.observe(work);
  observer?.observe(document.querySelector('.ex-heading'));
  window.addEventListener('resize',align);
  function fallback(){
    surface?.dispose();
    surface=null;
    stopWind();
    if(c.opened){el.hidden=true;return;}
    canvas.style.visibility='';
    align();
  }
  function upgrade(){
    if(c.opened||c.reduced||c.effectsOff||!window.WebGL2RenderingContext)return;
    c.lib('three').then(({THREE})=>{
      if(surface||c.opened||c.reduced||c.effectsOff||!el.isConnected||!canvas.offsetWidth)return;
      surface=mountCloth(THREE,handle,work,fallback,pull);
      if(surface){
        stopWind();
        canvas.style.visibility='hidden';
      }
    }).catch(()=>{/* Keep the painted cover when the CDN or WebGL is unavailable. */});
  }
  upgrade();
  c.on('motion',()=>{if(c.reduced)fallback();});
  c.on('effects',({on})=>{if(!on)fallback();else upgrade();});
  c.on('open',({instant})=>{
    if(instant||el.hidden||c.reduced||c.effectsOff)surface?.dispose();
    else surface?.play();
    stopWind();
    observer?.disconnect();
    window.removeEventListener('resize',align);
  });
  el.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button || button===handle || c.opened) return;
    el.hidden=true;
    c.open();

    const target=button.dataset.go && c.scene(button.dataset.go);
    if (target) {
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({behavior:'instant'});
    }
  });
}

function mountTicket(el,c) {
  const button=el.querySelector('[data-tear]');
  if (!button) return;
  const stub=button.parentElement, choices=stub.querySelector('.ex-answers');
  bindReplyDialog(el,c,choices);
  const showChoices=()=>{
    const returnFocus=document.activeElement===button;
    button.hidden=true;
    choices.hidden=false;
    if(returnFocus)
      choices.querySelector('button').focus({preventScroll:true});
  };
  let tear,start,dragged=false;
  const vertical=()=>getComputedStyle(button).getPropertyValue('--tear-axis').trim()==='y';
  const finish=()=>{if(tear?.playState==='running')tear.finish();};
  c.on('effects',({on})=>{if(!on)finish();});
  c.on('motion',()=>{if(c.reduced)finish();});
  function detach(){
    if(tear||button.hidden)return;
    if(c.effectsOff||c.reduced||!button.animate)return showChoices();
    const down=vertical();
    tear=button.animate([
      {transform:down?'rotate(3deg)':'rotate(-4deg)'},
      {transform:down?'translate(3px,8px) rotate(8deg)':'translate(5px,2px) rotate(-10deg)',offset:.18},
      {transform:down?'translate(28px,13rem) rotate(20deg)':'translate(18px,11rem) rotate(16deg)',opacity:0}
    ],{duration:950,easing:'cubic-bezier(.45,0,.8,.55)',fill:'forwards'});
    tear.onfinish=showChoices;
  }
  button.onpointerdown=e=>{
    if(tear||!e.isPrimary||e.button!==0)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    dragged=false;
    button.setPointerCapture(e.pointerId);
  };
  function distance(e){return vertical()?e.clientY-start.y:e.clientX-start.x;}
  button.onpointermove=e=>{
    if(start?.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)dragged=true;
    if(c.effectsOff||c.reduced)return;
    const d=Math.max(0,distance(e)),angle=Math.min(9,d/7);
    button.style.transform=vertical()?'translateY('+d*.12+'px) rotate('+angle+'deg)':'translateX('+d*.12+'px) rotate(-'+angle+'deg)';
  };
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
    if(start?.id!==e.pointerId)return;
    if(e.type==='pointerup'&&distance(e)>44)detach();
    start=null;
    button.style.transform='';
  };
  button.onclick=e=>{if(!e.detail||!dragged)detach();};
}
function ticket(c) {
  const date=parts(c.main?.date);
  return html`<div class="ex-ticket">
    <div class="ex-ticket-copy"><p>Vé mời <small>№ ${date?.dd}${date?.mm}</small></p><p>${c.invitation?.greeting||'Kính mời'} ${c.guest()}</p>
    ${c.texts.letter?html`<p>${br(c.texts.letter)}</p>`:''}
    ${c.events.map((e,i)=>html`<div class="ex-ticket-event" data-ev="${i}"><p>${gioCua(e.date)} · ${e.venue}</p></div>`)}</div>
    <div class="ex-ticket-stub">${c.has('rsvp')?html`
      <button type="button" data-tear aria-label="Xé vé để xem lựa chọn hồi âm"><span>${date?.dd}.${date?.mm}</span><span>Xé vé</span></button>
      <div class="ex-answers" hidden><button type="button" data-answer="Có">Sẽ đến</button><button type="button" data-answer="Không">Vắng mặt</button></div>
    `:html`<a href="#su-kien">Xem ngày</a>`}</div>
    </div>${c.has('rsvp')?html`<dialog class="ex-reply" aria-label="Hồi âm"><button type="button">Đóng</button><h2>Hồi âm</h2></dialog>`:''}`;
}
function introduction(c) {
  const {hero}=photographs(c);
  return html`<header class="ex-heading"><h1><span>${c.names.first}</span> <em>&amp;</em> <span>${c.names.second}</span></h1>${c.main?html`<time>${ngayDu(parts(c.main.date))}</time>`:""}</header>${hero?html`<figure class="ex-hero ex-frame"><img src="${hero}" alt="${c.names.pair}" width="900" height="1120" fetchpriority="high"></figure>`:''}${ticket(c)}${c.has('countdown')?countdown(c):''}`;
}
function gallery(c) {
  const {wall:album}=exhibition(c);
  return html`<div class="ex-room" data-album-layout="editorial"><div class="ex-track"><h2>Ảnh cưới</h2><div class="ex-gallery">${album.map(({src,caption},i)=>html`<figure><div class="ex-frame"><img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy" width="900" height="1000"></div>${album.length>1||caption?html`<figcaption>${album.length>1?html`<span>${String(i+1).padStart(2,'0')}</span>`:''}${caption}</figcaption>`:''}</figure>`)}</div></div></div>`;
}
function mountGallery(el,c) {
  return pinGallery(c,el,el.querySelector('.ex-track'),'(min-width: 960px) and (min-height: 560px)');
}
function reply(c) {
  return html`<header>
    <h2>Xác nhận tham dự</h2>
    ${paperChoice(c)}
    ${c.data.deadline?html`<p>${c.data.deadline}</p>`:''}
  </header>${renderRsvpBlock(c,'ex')}`;
}

export default defineTheme({
  id:'exhibit',name:'Exhibit · Phòng Ảnh',version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',
  tagline:'Một phòng ảnh nhỏ, một tấm vé mời dành riêng cho bạn.',gateMs:1700,decorations:['touch'],touch:{mode:'dust',shape:'tron',colors:['#97603d','#c4a172','#57463c']},
  moment:{id:'unveil',verbLabel:'Mở tấm phủ',durationMs:1700},
  topics:[{id:'gallery',name:'Giấy Ngà · Mực Than',themeColor:'#efeee8',swatch:['#efeee8','#44413b','#9c4032']}],
  features:{album:'optional',story:'optional',countdown:'optional',gift:'optional',guestbook:'optional',map:'optional'},
  ...CARD_VARIANTS,
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount:mountCover},
    {id:'loi-moi',label:'Lời mời',provides:['countdown'],render:introduction,mount:mountTicket,motion:{standard(el,c){reveal(c,'.ex-timeline article,.ex-calendar,.ex-ticket,#luu-y article,#cam-on figure',{step:65});
      if(!matchMedia('(min-width:960px) and (min-height:560px)').matches)reveal(c,'.ex-gallery figure',{step:100});}}},
    {id:'chuyen',label:'Chuyện đôi mình',provides:['story'],when:c=>c.story.length>0,render:memories},
    {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>photographs(c).album.length>0,render:gallery,mount:mountGallery},
    {id:'su-kien',label:'Lịch cưới',provides:['when','where','map'],render:schedule},
    {id:'luu-y',label:'Lưu ý',when:c=>!!c.data.tips,render:tips},
    {id:'loi-nhan',label:'Lời nhắn',when:c=>!!c.data.privateNote,render:note,mount:mountNote},
    {id:'rsvp',label:'Xác nhận tham dự',provides:['rsvp'],mount:mountPaperChoice,when:c=>c.has('rsvp'),render:reply},
    {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.has('gift'),render:c=>html`<h2>Mừng cưới</h2>${renderGiftBlock(c,'ex')}`},
    {id:'luu-but',label:'Sổ lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<div class="ex-guest-page"><h2>Sổ lời chúc</h2><p>Mời ${c.guest()} để lại đôi lời.</p>${renderGuestbookBlock(c,'ex')}</div>`},
    {id:'cam-on',kind:'finale',label:'Cảm ơn',mount:signBook,render:c=>html`
      <div class="ex-register">
        <h3>Sổ khách tham quan</h3>
        <p>Ký tên trên giấy để nhận dấu ngày ghé thăm. Nét bút chỉ hiện trên máy bạn.</p>
        <button class="ex-paper" type="button" aria-label="Ký tên, hoặc nhấn Enter để in tên khách">
          <canvas width="960" height="320" aria-hidden="true"></canvas>
          <span hidden>${c.guest('Khách mời')}</span><time hidden></time>
        </button>
        <div class="ex-signed" hidden>
          <div class="ex-autograph ex-frame"><div></div></div>
          <p><strong>${c.guest('Khách mời')}</strong><br>Chữ ký ngày <time></time><br>Trưng bày cùng ${c.names.pair}</p>
        </div>
        <button class="ex-clear" type="button" hidden>Ký lại</button>
      </div>${photographs(c).thanks?html`<figure class="ex-closing ex-frame"><img src="${photographs(c).thanks}" alt="${c.names.pair}" loading="lazy" width="900" height="680"></figure>`:''}<h2>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Cảm ơn bạn đã chung vui.'}</h2><p>${c.names.pair}</p>${contacts(c)}<a class="ex-top" href="#loi-moi">Về đầu thiệp ↑</a>`},
  ],
});

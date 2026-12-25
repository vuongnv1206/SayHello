import {defineTheme,html,calendar,bindScratch,countdown,mapUrl,parts,lunarText} from '@sayhello/engine';
import {contacts,paperChoice,mountPaperChoice,guestDetails,hasGuestDetails,renderFamilies,ngayDu,gioCua,renderRsvpBlock,renderGiftBlock,renderGuestbookBlock} from '../../../standard-kit/src/helpers.js';

function flower(){
  const rows=['  x',' xxx   x','xxxxx xxx',' xxx xxxxx','  x x xxx',' x  xx x','xxx   x',' x     x','        x'];
  return html`<svg aria-hidden="true" viewBox="0 0 54 54">${rows.map((row,y)=>[...row].map((v,x)=>v==='x'?html`<path d="M${6*x} ${6*y}l5 5m0 -5l-5 5"/>`:''))}</svg>`;
}
function monogram(c) {
  return html`${c.names.first.slice(0,1)} &amp; ${c.names.second.slice(0,1)}`;
}
function cover(c){
  const day=parts(c.main?.date||c.date);
  return html`<button class="seam" aria-label="Mở thiệp">
    <i>${flower()}${flower()}</i><i>${flower()}${flower()}</i>
    <small>${day?html`${day.y} · ${day.mm} · ${day.dd}`:""}</small>
    <span>${c.names.first} <em>×</em> ${c.names.second}</span><b>${monogram(c)}</b>
    <svg viewBox="0 0 40 240" aria-hidden="true">${Array.from({length:18},(_,i)=>html`<path d="M10 ${i*10+3}l20 ${i%2?4:-3}" pathLength="1"/>`)}
    <path d="M20 175c14 34 -15 42 0 59"/><circle cx="20" cy="234" r="3"/></svg>
    <span>Chạm hoặc kéo chỉ lên để mở</span></button><button class="st-skip" type="button" data-skip>Bỏ qua</button>`;
}
function openSeam(el,c){
  const button=el.querySelector('.seam');
  const stitches=[...button.querySelectorAll('svg > path[pathLength]')].reverse();

  // Follow the finger at a consistent rate across refresh rates. Commit on release.
  let origin, shown=0, target=0, frame=0, last=0, cut=0;
  function paint(count){
    if(count===cut) return;
    button.style.setProperty('--cut',count);
    button.style.setProperty('--pull',-count*10+'px');
    while(cut<count) stitches[cut++].style.strokeDashoffset='1';
    while(cut>count) stitches[--cut].style.strokeDashoffset='0';
  }
  function follow(now){
    const dt=Math.max(0,Math.min(now-last,64));
    last=now;
    const next=target+(shown-target)*Math.exp(-dt/45);
    const value=Math.abs(next-target)<.002?target:next;
    shown=value;
    button.style.setProperty('--progress',value);
    paint(Math.floor(value<.35?value*8/.35:8+(value-.35)*6/.65));
    frame=value===target?0:requestAnimationFrame(follow);
  }
  function track(value){
    target=value;
    if(!frame && !c.reduced && !c.effectsOff){
      last=performance.now();
      frame=requestAnimationFrame(follow);
    }
  }
  button.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || c.opened) return;
    button.classList.add('touched');
    origin={x:e.clientX,y:e.clientY,id:e.pointerId};
    button.setPointerCapture(e.pointerId);
  };
  function distance(e){
    const d=Math.max(0,Math.min(1,(origin.y-e.clientY)/(.28*window.innerHeight)));
    return 1-(1-d)**1.5;
  }
  button.onpointermove=e=>{
    if(origin?.id===e.pointerId) track(distance(e));
  };
  button.onpointerup=e=>{
    if(origin?.id!==e.pointerId) return;
    const tap=Math.hypot(origin.x-e.clientX,origin.y-e.clientY)<=8;
    const open=tap || distance(e)>.35;
    origin=null;
    if(open) commit(); else track(0);
  };
  button.onlostpointercapture=button.onpointercancel=e=>{
    if(origin?.id!==e.pointerId) return;
    origin=null;
    track(0);
  };
  button.onclick=e=>{if(!e.detail) commit();};
  function commit(){
    if(c.opened) return;
    cancelAnimationFrame(frame);
    if(c.reduced || c.effectsOff){el.hidden=true;c.open();return;}
    const mono=button.querySelector('b');
    const from=mono.getBoundingClientRect();
    const pulled=cut;
    const time=performance.now();
    const tag=document.querySelector('.st-tag');
    const to=tag.getBoundingClientRect();
    mono.style.setProperty('--dx',to.left+to.width/2-from.left-from.width/2+'px');
    mono.style.setProperty('--dy',to.top+to.height/2-from.top-from.height/2+'px');
    mono.style.setProperty('--ratio',parseFloat(getComputedStyle(tag).fontSize)/parseFloat(getComputedStyle(mono).fontSize));
    document.querySelector('.st-intro').classList.add('st-landing');
    c.open();
    function unravel(now){
      const t=Math.max(0,Math.min(1,(now-time)/260));
      paint(Math.round(pulled+(stitches.length-pulled)*t));
      if(t<1) requestAnimationFrame(unravel);
      else button.classList.add('parted');
    }
    requestAnimationFrame(unravel);
  }
  el.querySelector('[data-skip]').onclick=()=>{cancelAnimationFrame(frame);el.hidden=true;c.open();};
}
// Start only after the gate opens. Each seam stays sewn when scrolling back.
const threadMotion = {
  standard(el,c){
    if(c.reduced || c.effectsOff || !window.IntersectionObserver) return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting) continue;
        entry.target.classList.add('st-sewn');
        observer.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px -5% 0px'});
    el.querySelectorAll('figure,h2,#chuyen article,#lich article,.st-names h1,.st-date,.guest-details h3,.guest-details dl>div,.guest-details i,.st-patch,.st-form-box,.hoop').forEach(node=>{
      node.classList.add('st-thread');
      observer.observe(node);
    });
    function finish(){
      observer.disconnect();
      el.querySelectorAll('.st-thread').forEach(node=>node.classList.remove('st-thread','st-sewn'));
    }
    c.on('effects',({on})=>{if(!on)finish();});
    c.on('motion',()=>{if(c.reduced)finish();});
  }
};
function invite(c){
  const e=c.main||c.events[0];
  const tag=html`<span class="st-tag">${monogram(c)}</span>`;
  return html`<div class="st-intro">
    <small><em>sewn with love</em>Trân trọng kính mời ${c.guest('bạn')}</small>
    ${c.data.images?.hero?html`<figure><img src="${c.img('hero')}" alt="${c.names.pair}"></figure>`:''}
    ${tag}
    <div class="st-names">
      <h1><span>${c.names.first}</span><em>×</em><span>${c.names.second}</span></h1>
      ${e?html`<p class="st-date">${ngayDu(parts(e.date))}</p><p>${e.lunar||lunarText(e.date)}</p>
        <strong>${gioCua(e.date)} · ${e.venue}</strong>`:''}
      ${c.has('countdown')?countdown(c):''}
      ${c.has('rsvp')?html`<a href="#rsvp">Xác nhận tham dự</a>`:''}
    </div>
  </div>${renderFamilies(c,'st')}`;
}

function patch(el,c) {
  const canvas=el.querySelector('canvas');
  const brush=canvas.getContext('2d');
  if (!brush || c.reduced || c.effectsOff) return;
  const open=el.querySelector('button');
  const show=()=>{
    canvas.hidden=open.hidden=true;
    el.querySelector('.st-patch').classList.add('st-uncovered');
  };
  brush.fillStyle='#ebddc6';
  brush.fillRect(0,0,canvas.width,canvas.height);
  brush.fillStyle='#a871431a';
  for(let x=0;x<canvas.width;x+=6) brush.fillRect(x,0,2,canvas.height);
  for(let y=0;y<canvas.height;y+=6) brush.fillRect(0,y,canvas.width,2);
  brush.strokeStyle='#a94333';
  brush.lineWidth=2;
  brush.setLineDash([12,6]);
  brush.strokeRect(22,22,676,226);
  brush.fillStyle='#813329';
  brush.font='36px Georgia';
  brush.textAlign='center';
  brush.fillText('Chà nhẹ để mở lời nhắn',360,132);
  brush.beginPath();
  brush.moveTo(292,178);
  brush.lineTo(428,178);
  brush.stroke();
  bindScratch(canvas,brush,show);
  open.onclick=show;
  canvas.hidden=open.hidden=false;
  c.on('effects',({on})=>{if(!on)show();});
  c.on('motion',()=>{if(c.reduced)show();});
}

// Sample the actual guest lettering on a grid so accents follow the stitched name.
function embroider(el,c) {
  const box=el.querySelector('details:last-child');
  box.ontoggle=()=>{if(box.open)box.scrollIntoView({block:"nearest",behavior:c.reduced||c.effectsOff?"instant":"smooth"});};
  const button=el.querySelector('.hoop');
  const label=button.querySelector('[data-guest]');
  const canvas=button.querySelector('canvas');
  const pen=canvas.getContext('2d');
  const name=label.textContent.trim();
  button.setAttribute('aria-label','Thêu tên '+name);
  if(!pen || !name || name.length>18 || c.reduced || c.effectsOff) return;
  const hint=el.querySelector('.st-hint');
  const mask=document.createElement('canvas');
  mask.width=56;
  mask.height=28;
  const ink=mask.getContext('2d');
  if(!ink) return;
  ink.font='24px Georgia';
  const size=Math.min(23,24*46/ink.measureText(name).width);
  if(size<7) return;
  ink.font=size+'px Georgia';
  ink.textAlign='center';
  const bounds=ink.measureText(name);
  ink.fillText(name,28,14+(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2);
  const pixels=ink.getImageData(0,0,mask.width,mask.height).data;
  const stitches=[];
  for(let y=0;y<mask.height;y++){
    for(let i=0;i<mask.width;i++){
      const x=y%2 ? mask.width-1-i : i;
      if(pixels[(y*mask.width+x)*4+3]>75) stitches.push([x*12+6,y*12+6]);
    }
  }
  if(!stitches.length) return;
  canvas.hidden=false;
  button.disabled=false;
  label.classList.add('sh-sr');
  hint.hidden=false;
  el.querySelector('.st-invite-sew').hidden=false;
  const needle=button.querySelector('.st-needle');
  function point([x,y]){
    needle.style.left=x/canvas.width*100+'%';
    needle.style.top=y/canvas.height*100+'%';
  }
  point(stitches[0]);
  button.classList.add('st-active');
  needle.removeAttribute('hidden');
  pen.lineWidth=2;
  pen.lineCap='round';
  function sew([x,y]){
    pen.beginPath();
    pen.moveTo(x-4,y-4); pen.lineTo(x+4,y+4);
    pen.moveTo(x+4,y-4); pen.lineTo(x-4,y+4);
    pen.stroke();
  }
  pen.fillStyle='#c15948';
  for(const [x,y] of stitches) pen.fillRect(x-1.5,y-1.5,3,3);
  pen.strokeStyle='#9c2d23';
  let done=0,frame=0;
  function pause(){
    cancelAnimationFrame(frame);
    frame=0;
  }
  function advance(end){
    while(done<end) sew(stitches[done++]);
    if(done<stitches.length) point(stitches[done]);
    if(done===stitches.length){
      pause();
      needle.setAttribute('hidden','');
      button.classList.add('st-finished');
      el.querySelector('.st-sign').hidden=false;
      hint.textContent='Cảm ơn '+name+' đã thêu cùng chúng mình!';
      button.disabled=true;
    }
  }
  function hold(){
    if(frame || button.disabled) return;
    const start=performance.now();
    const from=done;
    function tick(now){
      advance(Math.min(stitches.length,from+Math.floor((now-start)*stitches.length/1800)));
      if(!button.disabled) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  button.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    button.setPointerCapture(e.pointerId);
    hold();
  };
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=pause;
  button.onclick=e=>{if(e.detail===0) advance(stitches.length);};
  c.on('motion',()=>{if(c.reduced)advance(stitches.length);});
  c.on('effects',({on})=>{if(!on)advance(stitches.length);});
}
export default defineTheme({
 id:'stitch',version:'1.0.0',name:'Stitch',layout:'scroll',category:'hien-dai',tier:'basic',decorations:[],gateMs:1500,
 topics:[{id:'linen',name:'Chỉ son',themeColor:'#f6efe2',swatch:['#f6efe2','#973327','#42332a']}],
 features:{album:'optional',countdown:'optional',story:'optional',gift:'optional',guestbook:'optional',map:'optional'},
 scenes:[
 {id:'bia',kind:'gate',render:cover,mount:openSeam},
 {id:'loi-moi',motion:threadMotion,label:'Lời mời',provides:['countdown'],render:invite},
 {id:'chuyen',motion:threadMotion,label:'Chuyện đôi mình',provides:['story'],when:c=>!!c.story.length,render:c=>html`<h2>Chuyện đôi mình</h2>${c.story.map(s=>html`<article><time>${s.date}</time><h3>${s.title}</h3>${s.text}</article>`)}`},
 {id:'album',motion:threadMotion,label:'Ảnh cưới',provides:['album'],when:c=>c.album.length>0,render:c=>html`<h2>Ảnh cưới</h2><div class="st-grid" data-album-layout="editorial">${c.album.map((src,i)=>html`<figure><img loading="lazy" src="${src}" alt="${c.captions[i]||"Ảnh cưới "+(i+1)}">${c.captions[i]?html`<figcaption>${c.captions[i]}</figcaption>`:""}</figure>`)}</div>`},
 {id:'lich',motion:threadMotion,label:'Lịch lễ',provides:['when','where','map'],render:c=>html`<h2>Lịch lễ</h2>${calendar(c,{date:c.main?.date||c.date})}${c.events.map((e,i)=>html`<article data-ev="${i}"><time>${gioCua(e.date)} · ${ngayDu(parts(e.date))}</time><h3>${e.title}</h3>${e.lunar||lunarText(e.date)}<p>${e.venue}<br>${e.address}</p>${e.address||e.venue?html`<a target="_blank" rel="noopener" href="${mapUrl({...e,label:e.venue})}">Mở bản đồ ↗</a>`:''}${e.ics?html` <a href="${e.ics}" download="lich-cuoi.ics">Lưu lịch</a>`:''}</article>`)}`},
 {id:'mau',motion:threadMotion,label:'Đón khách',when:hasGuestDetails,render:guestDetails},
 {id:'loi-nhan',motion:threadMotion,label:'Lời nhắn',when:c=>!!c.data.privateNote,render:c=>html`<h2>Đôi lời gửi ${c.guest('bạn')}</h2>
   <div class="st-patch"><p>${c.data.privateNote}</p><canvas width="720" height="270" hidden aria-hidden="true"></canvas></div>
   <button type="button" hidden>Mở ngay</button>`,mount:patch},
 {id:'rsvp',motion:threadMotion,label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<h2>Bạn sẽ đến chứ?</h2>${c.data.deadline?html`<p>${c.data.deadline}</p>`:""}${paperChoice(c,'st')}${renderRsvpBlock(c,'st')}`,mount:mountPaperChoice},
 {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.accounts.length>0,render:c=>renderGiftBlock(c,'st')},
 {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`<details><summary>Gửi lời chúc</summary>${renderGuestbookBlock(c,'st')}</details>`},
 {id:'cam-on',motion:threadMotion,kind:'finale',label:'Cảm ơn',render:c=>html`
    <em class="st-farewell">Hẹn gặp nhau</em>
    <p>${c.texts.thanksCustom||'Cảm ơn bạn đã chung vui cùng hai gia đình.'}</p>
    <h2>${c.names.pair}</h2>
    <p class="st-invite-sew" hidden>Thêu tên bạn vào tấm vải kỷ niệm</p>
    <button type="button" class="hoop" disabled aria-label="Thêu tên trên vải">
      ${c.guest('Hỷ')}<canvas width="672" height="336" hidden aria-hidden="true"></canvas>
      <svg class="st-needle" aria-hidden="true" hidden viewBox="0 0 48 64">
        <path d="M1 63L15 14" stroke="#827566" stroke-width="4" stroke-linecap="round"/>
        <path d="M2 59L15 15" stroke="white" stroke-width="1"/>
        <path d="M15 14C24 4 35 14 42 1" stroke="#a43529" fill="none"/>
      </svg>
    </button>
    <span class="st-sign" hidden>${c.guest('Hỷ')} · ${parts(c.main?.date||c.date)?.dd}.${parts(c.main?.date||c.date)?.mm}</span>
    <p class="st-hint" aria-live="polite" hidden>Nhấn giữ để thêu tên bạn</p>
    ${contacts(c,'st')}
    <details><summary><i aria-hidden="true"></i>Mở hộp kim chỉ</summary><div class="st-thimble" aria-hidden="true"></div><p>${c.guest('Bạn')} ơi, hẹn gặp nhau trong tấm ảnh chung ngày cưới nhé!</p></details>`,mount:embroider}
 ]});

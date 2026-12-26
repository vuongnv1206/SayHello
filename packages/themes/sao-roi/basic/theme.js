import {html,br} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {redPaperSections} from '../../../standard-kit/src/red-paper.js';

const seam=()=>html`<span class="gs-seam" aria-hidden="true">◆</span>`;
const names=c=>html`<span class="sr-names">${c.names.first}<i>&amp;</i>${c.names.second}</span>`;
const date=c=>c.main?.date?html`<span class="gs-date"><small>Ngày lành</small>${weddingDate(c)}</span>`:'';
function cover(c){
  return html`<button type="button" data-open data-ritual>
    <canvas aria-hidden="true"></canvas>
    <span class="sr-letter">
      <span class="gs-label">◆ Thiệp mời lễ thành hôn ◆</span>
      ${names(c)}${date(c)}
      <em>Giữa trời sao, mình tìm thấy nhau.</em>
      <span class="gs-recipient"><small>Trân trọng kính mời</small>${c.guest()}</span>
      <span class="sr-open">✦ Mở thiệp</span><em>Chạm để một ngôi sao rơi xuống</em>
    </span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}
function bind(button,c,start){
  const canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d');
  // Paint the still sky once. Only the falling star needs a frame loop.
  if(ctx){
    canvas.width=780;canvas.height=1688;
    for(let n=0;n<680;n++){
      const x=Math.random()*780,y=Math.random()*1688;
      const near=n>555,size=near?5+Math.random()*20:Math.random()*2+.6;
      const py=near?1688-Math.random()*260:y;
      ctx.globalAlpha=.18+Math.random()*.55;
      if(near){
        const haze=ctx.createRadialGradient(x,py,0,x,py,size);
        haze.addColorStop(0,'#a6bdff66');haze.addColorStop(1,'#859cf000');
        ctx.fillStyle=haze;ctx.fillRect(x-size,py-size,2*size,2*size);
      }
      ctx.fillStyle='#c7d4ff';ctx.beginPath();ctx.arc(x,py,near?1.5:size,0,Math.PI*2);ctx.fill();
    }
  }
  let frame,opening=false;
  c.on('open',()=>cancelAnimationFrame(frame));
  button.onclick=()=>{
    if(opening)return;
    opening=true;
    start();
    if(!ctx||c.opened||c.reduced||c.effectsOff||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const box=button.getBoundingClientRect(),r=button.querySelector('.sr-names').getBoundingClientRect();
    const w=box.width,h=box.height,dpr=Math.min(devicePixelRatio,2);
    const sky=document.createElement('canvas');
    sky.width=canvas.width;sky.height=canvas.height;sky.getContext('2d')?.drawImage(canvas,0,0);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
    const rand=Math.random,offset=(rand()-.5)*w*.16,tail=70+rand()*50;
    const dust=Array.from({length:240},()=>({
      x:r.left-box.left+rand()*r.width,y:r.top-box.top+rand()*r.height,
      vx:36*(rand()-.5),vy:-30-rand()*70,start:rand()*260,life:1300+rand()*800,size:1+rand()*1.6
    }));
    const begin=performance.now();
    function draw(now){
      if(c.opened||c.effectsOff||button.closest('[hidden]'))return;
      const t=now-begin,u=Math.min(1,t/1050),f=u*u*(3-2*u);
      ctx.clearRect(0,0,w,h);ctx.globalAlpha=1;ctx.drawImage(sky,0,0,w,h);
      ctx.fillStyle='#edf1ff';
      for(const p of dust){
        const age=t-p.start;
        if(age<0||age>=p.life)continue;
        ctx.globalAlpha=(1-age/p.life)*.85;
        ctx.beginPath();ctx.arc(p.x+p.vx*age/1000,p.y+p.vy*age/1000,p.size*.55,0,Math.PI*2);ctx.fill();
      }
      const x=w/2+offset*(1-f),y=h*(.94*f-.06),fade=Math.max(0,(t-1050)/650);
      ctx.globalAlpha=1-fade;
      const beam=ctx.createLinearGradient(x,y-tail,x,y);
      beam.addColorStop(0,'#a3baff00');beam.addColorStop(1,'#ffffff');
      ctx.strokeStyle=beam;ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x+offset*tail/(h*.94),y-tail);ctx.lineTo(x,y);ctx.stroke();
      const radius=22+fade*190,light=ctx.createRadialGradient(x,y,0,x,y,radius);
      light.addColorStop(0,'white');light.addColorStop(.22,'#98adffc9');light.addColorStop(1,'#7389ff00');
      ctx.fillStyle=light;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
      if(t<1700)frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  };
}
function hero(c){
  const {hero}=pictures(c);
  return html`<p class="gs-label">◆ Dưới một trời sao ◆</p>
    ${hero?html`<figure class="sr-orbit"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"><figcaption>Khoảnh khắc có nhau</figcaption></figure>`:''}
    <h1>${names(c)}</h1>${date(c)}
    <nav aria-label="Thông tin nhanh">
      ${c.events.length?html`<a href="#su-kien">Ngày giờ và chỉ đường</a>`:''}
      ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
    </nav>`;
}
function grid(c){
  return html`<h2>Những đêm sao</h2><div data-album-layout="editorial">
    ${pictures(c).album.map(({src,caption},i)=>html`<figure><img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy">${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}
  </div>`;
}
// Hai nhóm sao gặp nhau ở giữa trang, tách khỏi ảnh cảm ơn.
function constellation(){
  const stars=[[10,48],[34,22],[56,32],[73,10],[89,38],[111,38],[127,10],[144,32],[166,22],[190,48]];
  return html`<svg class="sr-constellation" viewBox="0 0 200 60" aria-hidden="true">
    <polyline points="${stars.map(pair=>pair.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width=".7" opacity=".65"/>
    ${stars.map(([x,y],i)=>html`<circle cx="${x}" cy="${y}" r="${i%3?1.4:2.2}" fill="currentColor"/>`)}
  </svg>`;
}
function closing(c){
  const {thanks}=pictures(c);
  return html`${seam()}<h2>Cảm ơn ${c.invitation?.guest||'bạn'}</h2>
    ${thanks?html`<img class="ss-end" src="${thanks}" alt="${c.names.pair}" loading="lazy">`:''}
    <p>${br(c.texts.thanksCustom||'Cảm ơn bạn đã đến chung vui và cùng chúng mình ghi dấu ngày này.')}</p>${constellation()}${names(c)}`;
}
export default seasonTheme({
  id:'sao-roi',name:'Sao Rơi Đúng Hẹn',tagline:'Tên đôi mình tan thành bụi sao dưới vòm trời xanh thẫm.',
  colors:['#0a0f24','#8b9cf5','#f6f7ff'],hero,mark:seam,
  fonts:'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:wght@400;500;600;700&display=swap',
  gate:{id:'falling-star',render:cover,duration:1700,bind},
  sections:s=>redPaperSections({...s,album:{...s.album,render:grid,mount:undefined}},seam,closing)
});

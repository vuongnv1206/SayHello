import {withPages} from '../../standard-kit/src/editions/pages.js';
import { html } from '@sayhello/engine';
import pond from './premium/theme.js';

// Sample only the reflected portion. The source photograph is never distorted.
function reflection(el,ctx){
  const source=el.querySelector('img');
  const surface=el.querySelector('canvas');
  if(!source || !surface)return;
  const pen=surface.getContext('2d');
  if(!pen)return;
  let frame=0,origin=.5,started=0;
  const draw=now=>{
    if(!source.naturalWidth)return;
    const t=(now-started)/1000;
    const amp=ctx.reduced?0:Math.max(0,1-t/2.4);
    const w=surface.width,h=surface.height;
    const scale=source.naturalWidth/w;
    const depth=Math.min(source.naturalHeight*.42,h*scale*1.5);
    pen.fillStyle='#163b38';pen.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=2){
      const d=y/h;
      const v=source.naturalHeight-1-depth*d;
      const slope=amp*(2+7*d)*Math.sin(37*Math.sqrt(d)-8*t);
      pen.globalAlpha=.58*(1-d);
      pen.drawImage(source,0,Math.max(0,v),source.naturalWidth,2*depth/h,slope-10,y,w+20,2);
    }
    pen.globalAlpha=1;
    if(amp>0){
      for(let i=0;i<3;i++){
        const r=t*118-i*22;
        if(r<0)continue;
        pen.strokeStyle='rgba(255,221,169,'+amp*.52+')';
        pen.beginPath();pen.ellipse(origin*w,h*.38,r,r*.18,0,0,2*Math.PI);pen.stroke();
      }
      frame=requestAnimationFrame(draw);
    }
  };
  const stir=e=>{
    cancelAnimationFrame(frame);
    origin=e?.clientX!=null ? (e.clientX-surface.getBoundingClientRect().left)/surface.clientWidth : .5;
    started=performance.now();
    draw(started);
  };
  if(source.complete)draw(3000);
  else source.addEventListener('load',()=>draw(3000),{once:true});
  if(!ctx.reduced){
    surface.addEventListener('pointerdown',stir);
    const watch=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting)stir();
      else cancelAnimationFrame(frame);
    });
    watch.observe(surface);
    ctx.on('motion',()=>{if(ctx.reduced){watch.disconnect();cancelAnimationFrame(frame);draw(3000);}});
  }
}

function spread(c){
  const src=key=>c.data.images?.[key] && c.img(key);
  const list=[...new Set([src('hero'),...c.album,src('bride'),src('groom'),src('thanks')].filter(Boolean))];
  return html`<div class="pond-album" data-album-layout="editorial">
   <h2>${c.texts.albumTitle || 'Ảnh cưới'}</h2>
   <div class="shores" tabindex="0" aria-label="Ảnh bên hồ">${list.map((src,i)=>html`<figure>
     <img alt="${c.captions[c.album.indexOf(src)] || 'Ảnh cưới '+(i+1)}" src="${src}" loading="lazy">
     <canvas aria-hidden="true" width="480" height="104"></canvas>
   </figure>`)}</div>
   <div class="lotus-prints" data-no-zoom>${list.map((src,i)=>html`<button type="button" aria-label="Ảnh ${i+1}"><img alt="" src="${src}" loading="lazy"></button>`)}</div>
  </div>`;
}
function lakeAlbum(el,ctx){
  const row=el.querySelector('.shores');
  const buttons=[...el.querySelectorAll('.lotus-prints button')];
  for(const photo of row.children)reflection(photo,ctx);
  buttons.forEach((btn,i)=>btn.onclick=()=>row.scrollTo({
    left:row.children[i].offsetLeft-row.children[0].offsetLeft,behavior:ctx.reduced?'instant':'smooth'
  }));
  const select=()=>{
    const step=row.children[1]?.offsetLeft-row.children[0].offsetLeft;
    const n=step?Math.round(row.scrollLeft/step):0;
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===i)));
  };
  row.addEventListener('scroll',select,{passive:true});
  select();
}

function waterGate(scene){
  return {...scene,mount(el,c){
    scene.mount(el,c);
    const water=el.querySelector('.water');
    const open=el.querySelector('[data-open]');
    if(!water)return;
    water.addEventListener('pointerup',e=>{
      if(c.reduced)return;
      const rect=water.getBoundingClientRect();
      const ring=document.createElement('span');
      ring.className='surface-ring';
      ring.style.left=(e.clientX-rect.left)+'px';
      ring.style.top=(e.clientY-rect.top)+'px';
      water.append(ring);
      ring.addEventListener('animationend',()=>ring.remove(),{once:true});
    });
    open.addEventListener('click',()=>water.classList.add('sail'));
  }};
}
export default withPages({...pond,id:'dam-sen-mat-ho',name:'Đầm Sen · Mặt hồ',tier:'signature',
  tagline:'Mở mặt hồ ban mai, ngắm ảnh đôi phản chiếu trên nước và gửi lời chúc khi lên đèn.',
  scenes:pond.scenes.map(s=>{
    if(s.id==='bia')return waterGate(s);
    if(s.id==='album')return {...s,render:spread,mount:lakeAlbum};
    if(s.id==='cam-on')return {...s,render:c=>html`<div class="afterglow">${s.render(c)}</div>`};
    return s;
  })});

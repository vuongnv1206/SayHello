import {eventTimes,html,br,parts,calendar,countdown,mapUrl,bindHoldAction,bindScratch} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {bindCoverPull,renderFamilies,guestDetails,renderRsvpBlock,contacts} from '../../../standard-kit/src/helpers.js';

function seal(c){
  return html`<i class="kr-wax" aria-hidden="true">${c.monogram.first}·${c.monogram.second}</i>`;
}
function cover(c){
  return html`<button type="button" data-open data-ritual aria-label="Chạm hoặc vuốt lên để mở thư">
    <span class="kr-back"></span>
    <span class="kr-slide"><span class="kr-clip"><span class="kr-copy" aria-hidden="true"></span></span></span>
    <span class="kr-pocket">
      <svg viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="kr-fold" x2="1" y2="0">
            <stop stop-color="#c6bbad"/><stop offset=".56" stop-color="#f0e8dc"/><stop offset="1" stop-color="#c2b5a6"/>
          </linearGradient>
          <linearGradient id="kr-lip" x1=".2" x2=".7" y2="1">
            <stop stop-color="#e5d9c9"/><stop offset=".7" stop-color="#faf4e9"/><stop offset="1" stop-color="#ddd2c2"/>
          </linearGradient>
        </defs>
        <path fill="url(#kr-fold)" d="M0 0 150 169 300 0V300H0Z"/>
        <path stroke="#fffaf1" fill="none" d="M1 2 150 171 299 2"/>
        <path fill="url(#kr-lip)" stroke="#b7aa99" stroke-width=".6" d="M1 300Q75 247 142 141Q150 130 158 141Q225 247 299 300Z"/>
      </svg>
    </span>
    <span class="kr-flap"><i></i>${seal(c)}</span>
    <span class="kr-light"><i></i></span>
    <span class="kr-guide">Chạm hoặc vuốt lên để mở thư</span>
  </button><button type="button" data-skip>Bỏ qua</button>`;
}

// The paper cropped by the pocket expands into the first viewport.
function bind(button,c,start){
  const gate=button.closest('.sh-gate'),back=button.querySelector('.kr-back');
  const copy=button.querySelector('.kr-copy'),pocket=button.querySelector('.kr-pocket svg');
  let progress=0,committed=false;
  const set=(k,v)=>button.style.setProperty('--'+k,v);
  function fit(){
    if(committed||gate.hidden)return;
    const w=button.clientWidth,h=button.clientHeight,ew=back.offsetWidth,eh=back.offsetHeight;
    if(!ew||!w)return;
    const wide=ew>eh;
    const [side,edge,lip]=pocket.querySelectorAll('path');
    const tip=wide?186:169,fold=wide?154:141;
    side.setAttribute('d',`M0 0 150 ${tip} 300 0V300H0Z`);
    edge.setAttribute('d',`M1 2 150 ${tip+2} 299 2`);
    lip.setAttribute('d',`M1 300Q75 247 142 ${fold}Q150 ${fold-11} 158 ${fold}Q225 247 299 300Z`);
    const scale=.91*ew/w,tuck=ew<eh ? .62 : .2;
    const y=Math.max(h*.035,(h-h*scale-eh*(1-tuck))/2);
    set('scale',scale);
    set('cut',Math.max(0,h-eh*.9/scale)+'px');
    set('start',back.offsetTop+eh*.055+'px');
    set('lift',y+'px');
    set('drop',y+h*scale-eh*tuck-back.offsetTop+'px');
  }
  // Separate the two faces at the hinge, including during a reversible pull.
  const wax=button.querySelector('.kr-flap .kr-wax');
  const lower=wax.cloneNode(true);
  lower.setAttribute('aria-hidden','true');
  pocket.parentElement.append(lower);
  function split(active){
    if(button.classList.contains('kr-cracked')===active)return;
    button.classList.toggle('kr-cracked',active);
    if(!active||c.reduced||c.effectsOff)return;
    for(let i=0;i<11;i++){
      const chip=document.createElement('i');
      chip.className='kr-chip';
      chip.style.setProperty('--dx',(i-5)*9+'px');
      chip.style.setProperty('--dy',(-5-(i*17)%32)+'px');
      lower.parentElement.append(chip);
      chip.onanimationend=chip.onanimationcancel=()=>chip.remove();
    }
  }
  function move(p){
    if(committed)return;
    progress=p;
    split(p>.016);
    set('p',p);
    button.classList.toggle('kr-flipped',p>.5);
  }
  function commit(){
    if(committed)return;
    committed=true;
    set('p',progress);
    if(!c.reduced&&!c.effectsOff&&progress<=.016)setTimeout(()=>{if(!c.opened)split(true)},175);
    start();
  }
  if(!c.opened){
    const page=document.querySelector('.kr-page').cloneNode(true);
    page.querySelectorAll('[data-sh]').forEach(el=>el.removeAttribute('data-sh'));
    page.querySelectorAll('img').forEach(el=>{el.alt='';el.removeAttribute('tabindex')});
    page.inert=true;
    copy.replaceChildren(page);
    fit();
    addEventListener('resize',fit);
    bindCoverPull(button,c,move,commit,{reset:()=>move(0)});
    c.on('open',()=>{removeEventListener('resize',fit);copy.replaceChildren()});
    const quiet=()=>{if(committed&&(c.reduced||c.effectsOff)&&!c.opened)gate.querySelector('[data-skip]').click()};
    c.on('effects',quiet);c.on('motion',quiet);
    if(!c.reduced&&!c.effectsOff)paper(button,c,()=>committed);
  }
}

function hero(c){
  const src=pictures(c).hero,d=parts(c.main?.date),{first,second}=c.names;
  const roman=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'D');
  return html`<div class="kr-page">
    <div class="kr-hi">${c.invitation?html`${c.invitation.greeting} ${c.guest()}`:html`Gửi ${c.guest('bạn')}, đến chung vui nhé!`}</div>
    ${d?html`<div class="kr-num">${d.mm}<i></i>${d.dd}</div>`:''}
    ${src?html`<img class="kr-photo" src="${src}" alt="${c.names.pair}" fetchpriority="high">`:''}
    <h1 class="${Math.max(first.length,second.length)>10?'kr-long':''}"><span>${first}</span><i>&amp;</i><span>${second}</span></h1>
    <div class="kr-roman" aria-hidden="true"><span>${roman(first)}</span><span>${roman(second)}</span></div>
    ${d?html`<time>${d.dd} · ${d.mm} · ${d.y}<span>${d.weekday}</span></time>`:''}
    ${d&&c.has('countdown')?countdown(c):''}
    <em><button type="button" class="kr-echo">with love<span hidden> · Gửi ${c.guest('bạn')}</span></button></em>
  </div>`;
}

function gallery(c){
  const {album}=pictures(c);
  const notes=c.data.images?.photoNotes;
  const note=src=>notes?.[c.album.indexOf(src)];
  return html`<h2>Ảnh cưới</h2><div class="kr-gallery" data-album-layout="editorial">
    ${album.map(({src,caption},i)=>html`<figure data-photo-index="${i}">
      <img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy">
      ${caption||note(src)?html`<figcaption><span>${caption||'Giữ ảnh để đọc lời nhắn'}</span>${note(src)?html`<span class="kr-margin" hidden>${note(src)}</span>`:''}</figcaption>`:''}
    </figure>`)}
  </div>`;
}
// Group by intrinsic ratios, leaving the last image for the window reveal.
function book(el){
  const grid=el.querySelector('.kr-gallery'),figs=[...grid.children];
  if(figs.length>2)figs.at(-1).classList.add('kr-last');
  let hold=0,pressed,origin,shownAt=0;
  const release=()=>{clearTimeout(hold);pressed=null;origin=null};
  grid.addEventListener('pointerdown',e=>{
    release();
    pressed=e.target.closest('figure');
    if(!pressed?.querySelector('.kr-margin')||pressed.classList.contains('kr-noted')||!e.isPrimary)return release();
    origin=[e.clientX,e.clientY];
    hold=setTimeout(()=>{
      pressed.classList.add('kr-noted');
      pressed.querySelector('.kr-margin').hidden=false;
      shownAt=performance.now();
    },550);
  });
  grid.addEventListener('pointermove',e=>{
    if(origin&&Math.abs(e.clientX-origin[0])+Math.abs(e.clientY-origin[1])>10)release();
  });
  grid.addEventListener('pointerup',()=>{
    if(pressed?.classList.contains('kr-noted'))shownAt=performance.now();
    release();
  });
  for(const event of ['pointercancel','pointerleave'])grid.addEventListener(event,release);
  grid.addEventListener('contextmenu',e=>{
    if(e.target.closest('figure')?.querySelector('.kr-margin')&&matchMedia('(pointer:coarse)').matches)e.preventDefault();
  });
  grid.addEventListener('click',e=>{
    const fig=e.target.closest('.kr-noted');
    if(!fig)return;
    e.preventDefault();e.stopPropagation();
    if(performance.now()-shownAt<400)return;
    fig.classList.remove('kr-noted');
    fig.querySelector('.kr-margin').hidden=true;
  },true);
  const wide=matchMedia('(min-width:1024px)');
  let pending;
  function layout(){
    const rows=[],last=figs.length>2?figs.at(-1):null;
    const ratio=f=>+f.dataset.ratio||.75;
    const sum=row=>row.reduce((n,f)=>n+ratio(f),0);
    figs.forEach(f=>{f.style.marginLeft=''});
    if(wide.matches){
      for(const f of figs){
        if(f===last)break;
        if(!rows.length||sum(rows.at(-1))>=1.9)rows.push([]);
        rows.at(-1).push(f);
      }
      if(rows.length>1&&rows.at(-1).length===1&&sum(rows.at(-1))<1){
        const tail=rows.pop();
        rows.at(-1).push(...tail);
      }
      rows.forEach((row,i)=>{
        const total=Math.max(1.9,sum(row));
        row.forEach(f=>f.style.width='calc((100% - '+(row.length-1)*20+'px) * '+ratio(f)/total+')');
        if(i%2===0&&sum(row)<1.9)row[0].style.marginLeft='auto';
      });
    }else{
      figs.forEach(f=>{f.style.width='';f.style.marginLeft=''});
      let run=[];
      const flush=()=>{
        while(run.length>7){
          rows.push(run.splice(0,Math.min(6,run.length-4)),[run.shift()]);
        }
        if(run.length)rows.push(run);
        run=[];
      };
      for(let i=0;i<figs.length;i++){
        const f=figs[i];
        if(f===last)break;
        if(!i||ratio(f)>1.05){flush();rows.push([f])}
        else if(figs.length>=7)run.push(f);
        else if(i%3===2&&i+1<figs.length-1&&ratio(figs[i+1])<=1.05)rows.push([f,figs[++i]]);
        else rows.push([f]);
      }
      flush();
    }
    if(last)rows.push([last]);
    const signature=wide.matches+':'+rows.map(row=>row.length).join();
    if(grid.dataset.groups===signature)return;
    grid.dataset.groups=signature;
    grid.replaceChildren(...rows.map(row=>{
      const div=document.createElement('div');
      div.className=row[0]===last?'kr-window':wide.matches?'kr-row':row.length>2?'kr-strip':row.length===2?'kr-pair':'kr-single';
      div.append(...row);
      return div;
    }));
  }
  const repaint=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(layout)};
  for(const f of figs){
    const img=f.querySelector('img');
    function mark(){
      if(!img.naturalWidth)return;
      f.dataset.ratio=img.naturalWidth/img.naturalHeight;
      f.style.setProperty('--ratio',f.dataset.ratio);
      repaint();
    }
    if(img.complete)mark();else img.addEventListener('load',mark,{once:true});
  }
  wide.addEventListener('change',repaint);
  layout();
}
function schedule(c){
  return html`<h2>Thông tin lễ cưới</h2><p>${weddingDate(c)}</p>
    ${c.has('calendar')&&c.main?.date?calendar(c,{date:c.main.date}):''}
    <div class="kr-times">${c.events.map((e,i)=>{
      const d=parts(e.date);
      return html`<article data-ev="${i}">
        <div>${d&&!c.announce&&c.kind!=='cam-on'?html`<time>${d.h}:${d.mi}</time>`:''}
          <div><h3>${e.title}</h3>${e.date?.slice(0,10)!==c.main?.date?.slice(0,10)&&d?html`<small>${d.dd}/${d.mm}/${d.y}</small>`:''}
          ${e.venue||e.address||e.coords?html`<a href="#kr-place-${i}">${e.venue||e.address||'Địa điểm'}</a>`: ''}
          ${e.note?html`<p>${br(e.note)}</p>`: ''}</div></div>
        ${eventTimes(c,e)}${!c.announce&&c.kind!=='cam-on'&&e.gcal?html`<a target="_blank" rel="noopener" href="${e.gcal}">Thêm vào Google Calendar ↗</a>`:''}
        ${!c.announce&&c.kind!=='cam-on'&&e.ics?html`<a href="${e.ics}" download="lich-${i+1}.ics" data-sh="ics">Thêm vào Outlook / Apple Calendar ↓</a>`:''}
      </article>`;
    })}</div>${renderFamilies(c,'kr')}`;
}
function venue(c){
  return html`${c.events.map((e,i)=>{
    const q=e.address||e.coords||e.venue;
    return html`<article data-ev="${i}" id="kr-place-${i}"><h2>${e.venue||e.title}</h2><p>${e.address}</p>
      ${q?html`<a class="kr-link" target="_blank" rel="noopener" href="${mapUrl({...e,label:e.venue})}">Chỉ đường ↗</a>`:''}
    </article>`;
  })}`;
}

// A subdivided flap follows the CSS hinge. Keep the pocket and live letter in the DOM.
async function paper(button,c,busy){
  if(!window.WebGL2RenderingContext||navigator.connection?.saveData||navigator.deviceMemory<3)return;
  let renderer,mesh,frame,texture,lining,wax,engraving;
  const stop=()=>{
    cancelAnimationFrame(frame);
    button.classList.remove('kr-gl');
    if(!renderer)return;
    wax?.geometry.dispose();wax?.material.dispose();engraving?.dispose();
    mesh?.geometry.dispose();mesh?.material.dispose();texture?.dispose();lining?.dispose();
    renderer.domElement.remove();renderer.dispose();renderer.forceContextLoss();
    renderer=null;
  };
  try{
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true});
    if(!context)return;
    const {THREE:T}=await c.lib('three');
    if(busy()||c.opened||c.reduced||c.effectsOff){context.getExtension('WEBGL_lose_context')?.loseContext();return}
    renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    const flap=button.querySelector('.kr-flap'),scene=new T.Scene();
    const camera=new T.PerspectiveCamera(45,1,300,1900);
    camera.position.z=1300;
    const geo=new T.PlaneGeometry(1,1,32,28),pos=geo.attributes.position;
    const image=document.createElement('canvas');
    image.width=image.height=256;
    const g=image.getContext('2d');
    g.fillStyle='#f9f3e9';g.fillRect(0,0,256,256);
    for(let i=0;i<24000;i++){g.fillStyle=i%2?'#927b6012':'#ffffff39';g.fillRect(Math.random()*256,Math.random()*256,1,1)}
    texture=new T.CanvasTexture(image);texture.colorSpace=T.SRGBColorSpace;
    // Compensate for the narrowing mesh so the paper rim stays even.
    const liner=document.createElement('canvas');
    liner.width=liner.height=1024;
    const ink=liner.getContext('2d');
    ink.fillStyle='#dacfc1';
    ink.fillRect(0,0,1024,1024);
    ink.fillStyle='#695b4e';
    for(let row=36;row<982;row++){
      const inset=26/(1-.975*row/1024);
      ink.fillRect(inset,row,1024-2*inset,1);
    }
    lining=new T.CanvasTexture(liner);
    lining.colorSpace=T.SRGBColorSpace;
    mesh=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,map:texture,roughness:.94}));
    mesh.material.bumpMap=texture;
    mesh.material.bumpScale=.27;
    mesh.frustumCulled=false;

    // A pressed face, raised rim and uneven outer bead, in seal radii.
    const relief=new T.PlaneGeometry(2,2,96,96);
    const points=relief.attributes.position;
    const cut=document.createElement('canvas');
    cut.width=cut.height=256;
    const face=cut.getContext('2d');
    face.fillStyle='#aaa';face.fillRect(0,0,256,256);
    face.fillStyle='#111';face.font='italic 54px Georgia';face.textAlign='center';
    face.fillText(flap.querySelector('.kr-wax').textContent,128,145,150);
    engraving=new T.CanvasTexture(cut);
    for(let i=0;i<points.count;i++){
      const px=points.getX(i),py=points.getY(i);
      const u=px*Math.sqrt(1-py*py/2),v=py*Math.sqrt(1-px*px/2);
      const r=Math.hypot(u,v),a=Math.atan2(v,u);
      const edge=1+r*r*(.025*Math.sin(5*a)+.018*Math.sin(8*a+.4));
      const bead=Math.exp(-(((r-.845)/.096)**2));
      const height=.09+bead*(.105+.016*Math.cos(4*a))-.04*Math.exp(-(((r-.695)/.038)**2))-.085*r**24;
      points.setXYZ(i,u*edge,v*edge,height);
    }
    relief.computeVertexNormals();
    wax=new T.Mesh(relief,new T.MeshPhysicalMaterial({
      color:0xc28a79,roughness:.5,clearcoat:1,clearcoatRoughness:.1,bumpMap:engraving,bumpScale:.055,
    }));
    wax.frustumCulled=false;
    scene.add(wax);
    const light=new T.DirectionalLight(0xfff6e9,1.95);
    light.position.set(2,3,5);
    scene.add(mesh,light,new T.AmbientLight(0xfffaf4,1.65));
    canvas.className='kr-3d';
    button.append(canvas);
    let last='',previous=0,lag=0;
    function draw(){
      if(c.opened||c.reduced||c.effectsOff||!button.isConnected||context.isContextLost())return stop();
      if(last&&!busy()&&previous===0&&!Number(button.style.getPropertyValue('--p'))&&
          renderer.domElement.width===Math.floor(button.clientWidth*renderer.getPixelRatio())&&
          renderer.domElement.height===Math.floor(button.clientHeight*renderer.getPixelRatio())){
        frame=requestAnimationFrame(draw);
        return;
      }
      const style=getComputedStyle(flap),matrix=new DOMMatrix(style.transform);
      const a=Math.abs(Math.atan2(matrix.m23,matrix.m22));
      const w=button.clientWidth,h=button.clientHeight,x=flap.offsetWidth,y=flap.offsetHeight;
      const key=[w,h,a,style.translate,button.classList.contains('kr-cracked')].join();
      if(last!==key||Math.abs(lag)>.001){
        if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())||!last){
          camera.fov=360/Math.PI*Math.atan(h/2600);camera.aspect=w/h;camera.updateProjectionMatrix();
          renderer.setSize(w,h,false);
        }
        last=key;
        lag=lag*.74+(a-previous)*.86;
        previous=a;
        const tip=x>y ? .62 : .565;
        const dy=parseFloat(style.translate.split(' ')[1])||0;
        for(let i=0;i<pos.count;i++){
          const v=Math.floor(i/33)/28,u=i%33/16-1;
          const bend=a-Math.sin(a)*v*Math.min(.32,lag+.085);
          const length=v*y*tip;
          pos.setXYZ(i,u*x*.5*(1-v*.975),h/2-flap.offsetTop-dy-length*Math.cos(bend),
            length*Math.sin(bend)+Math.sin(v*Math.PI)*2);
        }
        // Move the top half with the paper. The lower one stays on the pocket.
        const radius=x*(x>y ? .065 : .1075);
        const angle=a-Math.sin(a)*Math.min(.32,lag+.085);
        wax.scale.setScalar(radius);
        wax.rotation.x=-angle;
        wax.position.set(0,h/2-flap.offsetTop-dy-y*tip*Math.cos(angle),y*tip*Math.sin(angle)+2);
        wax.visible=angle<Math.PI/2;
        const split=button.classList.contains('kr-cracked');
        if(split!==!!wax.material.clippingPlanes){
          renderer.localClippingEnabled=split;
          wax.material.clippingPlanes=split?[new T.Plane()]:null;
        }
        if(split)wax.material.clippingPlanes[0].setFromNormalAndCoplanarPoint(
          new T.Vector3(0,Math.cos(angle),-Math.sin(angle)),wax.position);
        light.position.set(2+Math.sin(a),3,5-2*Math.sin(a));
        geo.computeVertexNormals();
        pos.needsUpdate=true;
        mesh.material.map=a>Math.PI/2?lining:texture;
        canvas.style.zIndex=a>1.57?'2':'6';
        renderer.render(scene,camera);
        button.classList.add('kr-gl');
      }
      frame=requestAnimationFrame(draw);
    }
    c.on('open',stop);
    draw();
  }catch{stop()}
}

function scratch(el,c){
  const canvas=el.querySelector('canvas'),btn=el.querySelector('button');
  const g=canvas.getContext('2d');
  function show(){canvas.hidden=btn.hidden=true;el.classList.add('kr-read')}
  btn.onclick=show;
  if(!g||c.reduced||c.effectsOff)return show();
  const photo=document.querySelector('#doi-uyen-uong .kr-photo');
  if(photo)canvas.parentElement.style.setProperty('--portrait','url("'+photo.src+'")');
  const tint=()=>{
    g.fillStyle='#dfd8ce';
    g.fillRect(0,0,480,680);
    g.fillStyle='#44392d';g.textAlign='center';g.font='22px Georgia';
    g.fillText('Chà nhẹ để đọc thư',240,615);
    // The guided pass and manual wiping share five overlapping fingertip tracks.
    let distance=0,nx=0,ny=1;
    function paintStroke(ctx,from,to,rect){
      const size=rect.width>700?210:118;
      if(!from){from=to;distance=0;nx=0;ny=1}
      const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy);
      const steps=Math.max(1,Math.ceil(len*14/size));
      ctx.globalCompositeOperation='destination-out';
      for(let step=1;step<=steps;step++){
        const x=from.x+dx*step/steps,y=from.y+dy*step/steps;
        nx=.9*nx-.1*dy/(len||1);
        ny=.9*ny+.1*dx/(len||1);
        const norm=Math.hypot(nx,ny)||1;
        distance+=len/steps;
        for(let finger=-2;finger<=2;finger++){
          const wave=Math.sin(distance/(size*(.81+finger*.13))+finger*2.1);
          const offset=size*(finger*.19+.025*wave)/norm;
          const radius=size*(.125+.028*wave-(Math.abs(finger)===2?.02:0));
          ctx.beginPath();
          ctx.arc(x+nx*offset,y+ny*offset,radius,0,Math.PI*2);
          ctx.fill();
        }
      }
    }
    bindScratch(canvas,g,show,{brush:118,coverage:.38,paintStroke});
    if(!window.IntersectionObserver)return;
    let used=false;
    canvas.addEventListener('pointerdown',()=>{used=true},{once:true});
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio<.5)return;
      observer.disconnect();
      setTimeout(()=>{
        const start=performance.now();
        let previous;
        function wipe(now){
          if(used||canvas.hidden||c.reduced||c.effectsOff)return;
          const t=Math.min(1,(now-start)/1150),u=t*t*(3-2*t);
          const rect=canvas.getBoundingClientRect();
          if(!rect.width||!rect.height)return;
          const point={x:rect.width*(.13+.76*u),y:rect.height*((rect.width>700?.46:.5)-.11*Math.sin(u*2.5))};
          g.save();
          g.scale(canvas.width/rect.width,canvas.height/rect.height);
          paintStroke(g,previous,point,rect);
          g.restore();
          previous=point;
          if(t<1)requestAnimationFrame(wipe);
        }
        requestAnimationFrame(wipe);
      },500);
    },{threshold:.5});
    observer.observe(canvas);
  };
  tint();
  c.on('effects',()=>{if(c.effectsOff)show()});
  c.on('motion',()=>{if(c.reduced)show()});
}

// The reply is a stationary sheet. Only the pool of wax accepts a hold.
function replyPaper(){
  return html`<svg class="kr-reply-paper" aria-hidden="true" viewBox="0 0 600 410">
    <defs>
      <linearGradient id="kr-ivory" x2=".87" y2="1">
        <stop stop-color="#f8eede"/><stop offset=".54" stop-color="#ebdac2"/><stop offset="1" stop-color="#dfcdb6"/>
      </linearGradient>
      <linearGradient id="kr-folded" x1=".1" x2=".8" y2="1">
        <stop stop-color="#f7edde"/><stop offset=".6" stop-color="#eadac5"/><stop offset="1" stop-color="#faebd6"/>
      </linearGradient>
      <filter id="kr-fibre"><feTurbulence baseFrequency=".62" numOctaves="3" seed="11" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
      <filter id="kr-soft"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="kr-crease"><feGaussianBlur stdDeviation="2.3"/></filter>
      <path id="kr-leaf" d="M0 0Q3 -32 46 -39Q36 -8 0 0Z"/>
    </defs>
    <rect width="600" height="410" fill="url(#kr-ivory)"/>
    <path d="M0 410Q148 357 300 222Q440 344 600 410" fill="url(#kr-folded)" stroke="#fff7ec" stroke-width="2"/>
    <path d="M-2 2Q136 131 300 259Q468 127 602 1" stroke="#724f35" stroke-width="7" fill="none" filter="url(#kr-crease)" opacity=".63"/>
    <path d="M0 0H600Q466 124 310 249Q300 257 290 249Q135 125 0 0" fill="url(#kr-folded)" stroke="#fff7ea" stroke-width="2"/>
    <rect width="600" height="410" filter="url(#kr-fibre)" opacity=".23" style="mix-blend-mode:multiply"/>
    <g fill="#523720" filter="url(#kr-soft)" opacity=".4">
      <path fill-rule="evenodd" d="M-10 -10H610V420H-10Z M34 -4L514 -4L529 366L53 437Z"/>
      <path d="M268 -12L286 -12L311 429H294Z M-8 181L610 -54V-32L-8 203Z"/>
      <g transform="translate(500 -12) rotate(-16)">
        <path d="M0 0Q-93 16 -235 42M-92 13Q-72 55 -110 111M-172 28L-217 106" fill="none" stroke="#523720" stroke-width="6"/>
        ${[[-28,6,92],[-61,13,137],[-98,17,83],[-135,24,166],[-172,32,236],[-199,35,137],[-226,42,213],[-207,86,146],[-212,100,188],[-193,70,81],[-87,63,102],[-95,89,164],[-91,49,212]].map(([x,y,r])=>html`<use href="#kr-leaf" transform="translate(${x} ${y}) rotate(${r})"/>`)}
      </g>
    </g>
  </svg>`;
}
function finish(c){
  const src=pictures(c).thanks;
  return html`<div class="kr-sign"><p>${br(c.texts.thanksCustom||'Cảm ơn bạn đã chung vui cùng chúng mình.')}</p>
    <h2>${c.names.pair}</h2><p>Thân mến</p><em>yours, always</em>
    ${contacts(c,'kr')}</div>
    <div class="kr-bless">
    <p>${c.invitation&&c.voice==='trang-trong'?'Xin để lại dấu ấn trên lá thư này':'Để lại dấu của bạn trên lá thư này nhé'}</p>
    <button type="button" class="kr-stamp" aria-label="Giữ để đóng dấu kỷ niệm">
      ${replyPaper()}${seal(c)}<i class="kr-drip" aria-hidden="true"></i>
    </button>
    <p class="kr-hold-hint">Giữ để đóng dấu kỷ niệm</p>
    <output hidden>Thư đã có dấu của ${c.guest('bạn')}.</output></div>
    <button type="button" class="kr-ps" aria-expanded="false">P.S.</button>
    <div hidden><p>${c.invitation?html`Mong được chụp một tấm ảnh cùng ${c.guest()}!`:html`${c.guest('Bạn')} ơi, nhớ chụp cùng chúng mình một tấm ảnh nhé!`}</p>
    ${src?html`<img class="ss-end" src="${src}" loading="lazy" alt="${c.names.pair}">`:''}</div>`;
}
function burst(c,left,top,count){
  if(c.effectsOff||c.reduced)return;
  for(let i=0;i<count;i++){
    const petal=document.createElement('i');
    petal.className='kr-petal';
    petal.style.left=left+'px';petal.style.top=top+'px';
    document.body.append(petal);
    const x=(i-(count-1)/2)*18,y=30+Math.random()*80;
    const anim=petal.animate([{transform:'scale(.4)'},{transform:'translate('+x+'px,-'+y+'px) rotate(125deg)'},{opacity:0,transform:'translate('+x*1.5+'px,62px) rotate(310deg)'}],{duration:960+i*42,easing:'ease-out'});
    anim.onfinish=()=>petal.remove();
  }
}
function stamp(el,c){
  const button=el.querySelector('.kr-stamp'),ps=el.querySelector('.kr-ps');
  let nudge,pressing=false;
  bindHoldAction(button,c,{duration:900,onStart(){
    pressing=true;
    clearTimeout(nudge);
    button.classList.remove('kr-nudge');
  },onCancel(){
    if(!pressing)return;
    pressing=false;
    button.classList.add('kr-nudge');
    nudge=setTimeout(()=>button.classList.remove('kr-nudge'),1600);
  },onComplete(){
    pressing=false;
    button.disabled=true;
    const imprint=()=>{
      el.querySelector('output').hidden=false;
      const box=button.querySelector('.kr-wax').getBoundingClientRect();
      burst(c,box.left+box.width/2,box.top+box.height/2,12);
    };
    if(c.reduced||c.effectsOff)imprint();else setTimeout(imprint,270);
  }});
  ps.onclick=()=>{
    const box=ps.nextElementSibling;
    box.hidden=!box.hidden;
    ps.setAttribute('aria-expanded',String(!box.hidden));
  };
}

function effects(el,c){
  const hero=document.querySelector('#doi-uyen-uong');
  const quick=document.querySelector('.sh-quick-btn');
  if(quick){
    const bar=document.createElement('nav');
    bar.className='kr-quick';
    bar.setAttribute('aria-label','Đi nhanh');
    quick.before(bar);
    bar.append(quick);
    quick.setAttribute('aria-label',quick.textContent);
    const indicator=new IntersectionObserver(([entry])=>bar.classList.toggle('kr-at-top',entry.isIntersecting));
    indicator.observe(hero.querySelector('.kr-hi'));
    for(const [id,label] of [['dia-diem','Địa điểm'],['rsvp','Hồi âm']]){
      if(!document.getElementById(id))continue;
      const link=document.createElement('a');
      link.href='#'+id;link.textContent=label;bar.append(link);
    }
  }
  const echo=hero.querySelector('.kr-echo');
  if(echo)echo.onclick=()=>{echo.querySelector('span').hidden=false};
  hero.addEventListener('click',e=>{
    if(!e.target.closest('a,button'))burst(c,e.clientX,e.clientY,9);
  });

  const final=document.querySelector('.kr-last');
  const cloth=document.querySelector('#luu-y .guest-details');
  const scenes=[...document.querySelectorAll('.sh-scene:not(#doi-uyen-uong)')];
  let observer,frame;
  function paint(){
    frame=0;
    const vh=innerHeight;
    for(const scene of scenes){
      const r=scene.getBoundingClientRect();
      if(r.bottom<0||r.top>vh)continue;
      const p=(vh/2-r.top-Math.min(vh,r.height)/2)/vh;
      scene.style.setProperty('--light-x',(-7*p).toFixed(2)+'vw');
      scene.style.setProperty('--light-y',(5*p).toFixed(2)+'vh');
    }
    if(cloth){
      const r=cloth.getBoundingClientRect();
      cloth.style.setProperty('--glint',(100*(vh-r.top)/(vh+r.height))+'%');
    }
    if(final&&final.querySelector('img').offsetHeight){
      const img=final.querySelector('img');
      const top=Math.max(0,(vh-img.offsetHeight)/2);
      final.style.setProperty('--pin',top+'px');
      final.style.setProperty('--photo-height',img.offsetHeight+'px');
      if(!final.classList.contains('kr-developed')){
        const k=Math.min(1,Math.max(0,(top-final.getBoundingClientRect().top)/(.46*vh)));
        final.style.setProperty('--reveal',String(k*k*(3-2*k)));
        if(k===1)final.classList.add('kr-developed');
      }
    }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint)}
  function sync(){
    observer?.disconnect();
    cancelAnimationFrame(frame);frame=0;
    removeEventListener('scroll',queue);
    removeEventListener('resize',queue);
    document.querySelectorAll('.kr-wait').forEach(node=>node.classList.remove('kr-wait'));
    if(!c.opened||c.effectsOff||c.reduced)return;
    addEventListener('scroll',queue,{passive:true});
    addEventListener('resize',queue);
    paint();
    if(!window.IntersectionObserver)return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        const node=entry.target;
        node.classList.remove('kr-wait');
        node.classList.add('kr-shown');
        observer.unobserve(node);
      }
    },{threshold:.15,rootMargin:'0px 0px -8% 0px'});
    const targets=document.querySelectorAll('#chuyen article,.sh-scene h2,.kr-gallery figure:not(.kr-last),.kr-times article,#dia-diem iframe,.guest-details>*,.kr-note,.kr-rsvp,.kr-sign>*,.kr-stamp');
    for(const node of targets){
      if(node.classList.contains('kr-shown')||node.getBoundingClientRect().top<innerHeight*.9)continue;
      node.classList.add('kr-enter','kr-wait');
      observer.observe(node);
    }
  }
  c.on('open',sync);c.on('motion',sync);c.on('effects',sync);
  if(c.opened)sync();
}

export default seasonTheme({
  id:'korean',name:'Korean · Dấu Sáp',tagline:'Vén nắp thư màu ngà, đóng dấu kỷ niệm bên lời cảm ơn.',
  fonts:'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@300;400;500&display=swap',
  colors:['#e8e0d5','#8d7255','#2b2622'],hero,mark:()=>'',autoReveal:false,
  gate:{id:'wax-letter',render:cover,duration:2800,bind},
  sections:s=>[
    s.story,{...s.album,render:gallery,mount:book},
    {...s.events,provides:['when','where','map','countdown'],render:schedule,mount:effects},
    {...s.details,when:c=>!!(c.data.dressCode||c.data.dressColors?.length),render:c=>guestDetails({data:{dressCode:c.data.dressCode,dressColors:c.data.dressColors}})},
    {id:'dia-diem',label:'Địa điểm',when:c=>c.events.some(e=>e.venue||e.address||e.coords),render:venue},
    {id:'dan-do',label:'Dặn dò',when:c=>!!(c.data.tips||c.data.program),render:c=>guestDetails({data:{tips:c.data.tips,program:c.data.program}})},
    {...s.note,mount:scratch,render:c=>html`<h2>Đôi lời gửi bạn</h2>
      <div class="kr-note"><p>${br(c.data.privateNote)}</p><canvas width="480" height="680" aria-hidden="true"></canvas></div>
      <button type="button" class="kr-link">Đọc thư ngay</button>`},
    {...s.reply,render:c=>html`<h2>Xác nhận tham dự</h2><p>${c.data.deadline}</p>
      <div class="kr-rsvp">${renderRsvpBlock(c,'kr')}</div>`},
    s.gift,s.book,{...s.end,mount:stamp,render:finish},
  ],
});

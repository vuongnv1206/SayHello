import {bindCoverPull} from '../../../standard-kit/src/helpers.js';

const duration=820;
const pageEase='cubic-bezier(.55,0,.3,1)';
const bendEase='cubic-bezier(.3,.1,.3,1)';
const flightEase='cubic-bezier(.55,0,.2,1)';

// Reflect the lower right corner across the crease. The distance from
// the crease controls the contact shadow and moving highlight.
export function crease(width,height,progress){
  const rise=Math.min(width,height)*.62*progress;
  const run=rise*1.25;
  const depth=progress ? run*rise/Math.hypot(run,rise) : 0;
  const dx=progress ? 2*depth*depth/run : 0;
  const dy=progress ? 2*depth*depth/rise : 0;
  const edge=(width-run)+'px '+height+'px,'+width+'px '+(height-rise)+'px';
  return {
    depth,
    paper:'polygon(0 0,100% 0,100% '+(height-rise)+'px,'+(width-run)+'px 100%,0 100%)',
    corner:'polygon('+edge+','+(width-dx)+'px '+(height-dy)+'px)',
  };
}

function block(parent,cls){
  const node=document.createElement('div');
  node.className=cls;
  node.setAttribute('aria-hidden','true');
  parent.append(node);
  return node;
}

function play(node,frames,easing,ms=duration){
  return node.animate(frames,{duration:ms,easing,fill:'both'});
}

function prepareFlight(sheet,selector,name){
  const src=sheet.querySelector(selector);
  const dest=document.querySelector('.cover '+selector);
  if(!dest || !dest.offsetWidth) return null;
  const a=src.getBoundingClientRect(), b=dest.getBoundingClientRect();
  if(!a.width||!b.width) return null;
  const style=getComputedStyle(src);
  const lift=src.cloneNode(true);
  lift.classList.add('v-flight-'+name);
  lift.setAttribute('aria-hidden','true');
  for(const key of ['fontFamily','fontWeight','fontStyle','fontSize','letterSpacing','lineHeight','textTransform','textAlign']){
    lift.style[key]=style[key];
  }
  Object.assign(lift.style,{position:'absolute',margin:'0',left:a.x+'px',top:a.y+'px',width:a.width+'px',height:a.height+'px',zIndex:'4',whiteSpace:'nowrap'});
  const x=b.x+b.width/2-a.x-a.width/2;
  const y=b.y+b.height/2-a.y-a.height/2;
  const transform='translate('+x+'px,'+y+'px) scale('+b.width/a.width+')';
  const frames=[
    {color:style.color,transform:'none',opacity:1,textShadow:'none'},
    {color:getComputedStyle(dest).color,transform,opacity:name==='kicker' ? .9 : 1,textShadow:getComputedStyle(dest).textShadow}
  ];
  return {selector,dest,lift,frames};
}

function flip(host,sheet,shape,corner,shadow){
  // Measure all text before any DOM writes. Each line has its own destination.
  const flights=[prepareFlight(sheet,'.mast small','kicker'),prepareFlight(sheet,'.mast strong','title'),prepareFlight(sheet,'.barcode','code')].filter(Boolean);
  const w=host.clientWidth;
  const scene=block(host,'v-scene');
  scene.inert=true;
  const spine=block(scene,'v-spine');
  const turn=block(scene,'v-turn');
  const flat=crease(w,host.clientHeight,0);
  const cuts=[0,Math.round(w*.58),Math.round(w*.58)+Math.round(w*.21),w];
  let joint=turn;
  for(let i=0;i<3;i++){
    const x=cuts[i];
    joint=block(joint,'v-seg');
    joint.style.width=(cuts[i+1]-x)+'px';
    const front=block(joint,'v-front');
    const mask=block(front,'v-mask');
    mask.style.left=-x+'px';
    mask.style.width=w+'px';
    const printed=sheet.cloneNode(true);
    printed.style.cssText='width:'+w+'px;clip-path:none;visibility:visible';
    printed.removeAttribute('aria-label');
    for(const {selector} of flights) printed.querySelector(selector).style.visibility='hidden';
    mask.append(printed);
    const glossy=block(mask,'v-gloss');
    const shade=block(mask,'v-shade');
    const back=block(joint,'v-back');
    const angle=n=>'rotateY('+(-n*i/2)+'deg)';
    play(joint,[{transform:angle(0)},{offset:.34,transform:angle(26)},{offset:.72,transform:angle(12)},{transform:angle(0)}].map(key=>({...key,easing:bendEase})),'linear');
    play(glossy,[{opacity:0},{offset:.16,opacity:1},{offset:.66,opacity:.85},{opacity:0}],'linear');
    play(glossy,[{transform:'translateX(100%) skewX(-8deg)'},{transform:'translateX(-46%) skewX(-8deg)'}],'cubic-bezier(.4,0,.4,1)');
    play(shade,[{opacity:0,easing:'ease-in'},{offset:.55,opacity:.3,easing:'ease-in'},{opacity:.54}],'linear');
    play(back,[{opacity:.1},{opacity:.4}],'ease-in');
    // Clip the full-size printed layer, including the light and the shade.
    if(shape.depth){
      play(mask,[{clipPath:shape.paper},{clipPath:flat.paper}],'ease-out',200);
    }
  }
  play(turn,[{transform:'rotateY(0deg)'},{transform:'rotateY(-118deg)'}],pageEase);
  play(spine,[{opacity:0,easing:'ease-in-out'},{opacity:.9,offset:.4,easing:'ease-in-out'},{opacity:0}],'linear');
  if(shape.depth){
    play(corner,[{clipPath:shape.corner,opacity:1},{clipPath:flat.corner,opacity:0}],'ease-out',200);
    play(shadow,[{opacity:1},{opacity:0}],'ease-out',200);
  }
  for(const {dest,lift,frames} of flights){
    host.append(lift);
    dest.style.visibility='hidden';
    lift.animate(frames,{duration:800,delay:40,easing:flightEase,fill:'both'});
  }
  function finish(){
    scene.remove();
    for(const {dest,lift} of flights){dest.style.visibility='';lift.remove();}
    corner.parentElement.remove();
    shadow.remove();
  }
  setTimeout(finish,840);
}

export function mountCover(el,ctx){
  const sheet=el.querySelector('.sheet');
  const shade=block(el,'v-contact');
  const corner=block(block(el,'v-fold-shadow'),'v-fold');
  let progress=0;
  function draw(value){
    progress=value;
    const shape=crease(el.clientWidth,el.clientHeight,value);
    sheet.style.clipPath=shape.paper;
    corner.style.clipPath=shape.corner;
    el.style.setProperty('--depth',shape.depth+'px');
    el.style.setProperty('--gleam',shape.depth*(1.28+.34*value)+'px');
  }
  // A partial pull springs back. CSS transitions can be interrupted by another pull.
  function reset(){
    el.classList.add('v-return');
    draw(0);
  }
  sheet.addEventListener('pointerdown',()=>el.classList.remove('v-return'));
  // Opening on pointerup removes the hit target before mobile's synthetic click.
  sheet.addEventListener('touchend',event=>{
    if(event.cancelable)event.preventDefault();
  },{passive:false});
  bindCoverPull(sheet,ctx,draw,()=>ctx.open(),{horizontal:true,reset});
  ctx.on('open',({instant})=>{
    if(instant||el.hidden||ctx.reduced||ctx.effectsOff||!sheet.animate)return;
    flip(el,sheet,crease(el.clientWidth,el.clientHeight,progress),corner,shade);
  });
  sheet.onwheel=e=>{if(e.deltaY>8)ctx.open();};
  el.querySelector('[data-skip]').onclick=()=>{el.hidden=true;ctx.open();};
}

import {buildCourtyard,buildSky} from './night.js';
import {defineTheme,html,parts,reveal} from '@sayhello/engine';
import {CARD_VARIANTS,ngayDu,bindCoverPull} from '../../../standard-kit/src/helpers.js';
import {pictures,scenes,openScene} from '../../../standard-kit/src/season-scenes.js';

function lamp(){
  return html`<i class="cn-lamp" aria-hidden="true"><b>囍</b></i>`;
}
const sections=scenes(lamp);
function cover(){
  return html`<div class="cn-yard" aria-hidden="true">
    <div class="cn-roof"><b>囍</b></div>
    <div class="cn-doors">${[-1,1].map(side=>html`<div class="cn-panel" style="--side:${side}"><i></i></div>`)}</div>
    <div class="cn-pair">${lamp()}${lamp()}</div>
  </div>
  <button data-open data-ritual type="button"><span>Chạm hoặc đẩy cửa sang hai bên</span></button>
  <button type="button" data-skip>Bỏ qua</button>`;
}
function canRender(c){
  return !c.reduced && !c.effectsOff && !navigator.connection?.saveData &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    new URLSearchParams(location.search).get('gate3d')!=='0' && !!window.WebGL2RenderingContext;
}
function mount(el,c){
  const openCSS=openScene(el,c,1100);
  const doors=el.querySelector('.cn-doors');
  let scene,started=false,expired=false,watch;
  function clean(){
    expired=true;
    clearTimeout(watch);
    scene?.dispose();
    scene=null;
    el.classList.remove('cn-ready','cn-walk');
  }
  function finish(){
    clean();
    if(!c.opened)c.open();
  }
  function fallback(){
    if(started && scene)finish();
    else clean();
  }
  c.on('open',clean);
  c.on('motion',()=>{if(c.reduced)fallback()});
  c.on('effects',({on})=>{if(!on)fallback()});
  if(canRender(c)){
    watch=setTimeout(clean,4000);
    c.lib('three').then(({THREE})=>{
      if(expired || started || c.opened || !canRender(c))return;
      clearTimeout(watch);
      scene=buildCourtyard(THREE,el,fallback,finish);
      if(scene && !expired)el.classList.add('cn-ready');
      else clean();
    }).catch(clean);
  }
  bindCoverPull(el.querySelector('[data-open]'),c,p=>{
    scene?.pull(p);
    doors.style.setProperty('--turn',p*102+'deg');
  },()=>{
    if(started || c.opened)return;
    started=true;
    if(!scene){clean();openCSS();return}
    el.classList.add('cn-walk');
    scene.play();
    watch=setTimeout(finish,7000);
  },{
    radial:true,reset:()=>{scene?.pull(0);doors.style.removeProperty('--turn')},
  });
}
function hall(c){
  const {hero}=pictures(c);
  return html`<div class="cn-hall">
    <div class="cn-lights" aria-hidden="true">${[3,5,7].map(n=>html`<div>${Array.from({length:n},lamp)}</div>`)}</div>
    ${hero?html`<figure class="cn-scroll"><img src="${hero}" alt="${c.names.pair}"></figure>`:''}
    <p>Hỷ sự</p><h1>${c.names.first} <i>囍</i> ${c.names.second}</h1>
    ${c.main?html`<p>${ngayDu(parts(c.main.date))}</p>`:''}
  </div>`;
}
function light(el,c){
  const btn=el.querySelector('.cn-light');
  const done=el.querySelector('output');
  let timer;
  function stop(){clearTimeout(timer);btn.classList.remove('holding')}
  let sky,end;
  function clearSky(){
    clearTimeout(end);
    sky?.dispose();
    sky=null;
    el.classList.remove('cn-flying');
  }
  c.on('effects',({on})=>{if(!on)clearSky()});
  c.on('motion',()=>{if(c.reduced)clearSky()});
  function ignite(){
    if(btn.disabled)return;
    if(canRender(c)){
      const start=performance.now();
      c.lib('three').then(({THREE})=>{
        if(!canRender(c)||performance.now()-start>300)return;
        sky=buildSky(THREE,el.querySelector('.cn-lake'),clearSky);
        if(sky){el.classList.add('cn-flying');end=setTimeout(clearSky,12000)}
      }).catch(clearSky);
    }
    stop();btn.disabled=true;done.hidden=false;el.querySelector(".cn-instant").hidden=true;btn.classList.add('lit')}
  btn.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    if(c.reduced)return ignite();
    btn.classList.add('holding');
    timer=setTimeout(ignite,900);
  };
  window.addEventListener('blur',stop);
  btn.onpointercancel=btn.onpointerleave=btn.onpointerup=stop;
  el.querySelector('.cn-instant').onclick=ignite;
  btn.onclick=e=>{if(e.detail===0)ignite()};
}
export default defineTheme({
  id:'xitie-chinese',name:'Song Hỷ · Đèn Hoa',tagline:'Đẩy cửa son, mở tranh cưới và thắp đèn mừng.',
  version:'1.0.0',tier:'basic',layout:'scroll',category:'hien-dai',voice:'trang-trong',gateMs:0,
  decorations:[],touch:false,...CARD_VARIANTS,
  features:{album:'optional',story:'optional',countdown:'optional',guestbook:'optional',gift:'optional',map:'optional'},
  moment:{id:'double-doors',verbLabel:'Mở cửa hỷ',durationMs:4500},
  topics:[{id:'vermilion',name:'Son thếp vàng',themeColor:'#711812',swatch:['#711812','#efc884','#fff5dd']}],
  scenes:[
    {id:'bia',kind:'gate',render:cover,mount},
    {id:'sanh',label:'Sảnh cưới',render:hall,
      motion:{standard(el,c){reveal(c, "section:not(.sh-gate) > h2, #loi-moi > p, #chuyen article, #su-kien article, #cam-on > p, .ss-end", {step:90})}}},
    sections.invite,sections.story,sections.album,sections.day,sections.details,sections.events,
    sections.note,sections.reply,sections.gift,sections.book,
    {...sections.end,render:c=>html`<div class="cn-lake">
      <button type="button" class="cn-light">${lamp()}<span>Giữ để thắp đèn</span></button>
      <button type="button" class="cn-instant">Thắp ngay</button>
      <output hidden>${c.guest('Bạn')} đã thắp một ngọn đèn mừng.</output>
    </div>${sections.end.render(c)}`,mount:light},
  ],
});

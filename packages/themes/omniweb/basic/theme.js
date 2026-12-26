import {html} from '@sayhello/engine';
import {seasonTheme,pictures,portraits,weddingDate} from '../../../standard-kit/src/season-scenes.js';


function cord(){
  return html`<svg class="oj-cord" width="120" height="30" viewBox="0 0 120 30" fill="none" stroke-width="1.5" aria-hidden="true">
    <path d="M0 15q15 -13 30 0t30 0t30 0t30 0" stroke="#a97109"/>
    <path d="M0 18q15 -13 30 0t30 0t30 0t30 0" stroke="#b74845"/>
  </svg>`;
}
function hero(c){
  const {hero}=pictures(c);
  return html`${hero?html`<div class="oj-bg"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></div>`:''}
    <div class="oj-title">
      ${cord()}<p class="oj-kicker">Trân trọng kính mời</p>
      <h1><span>${c.names.first}</span><i lang="ja" aria-label="và">寿</i><span>${c.names.second}</span></h1>
      <p>${weddingDate(c)}</p><div class="oj-flowers" aria-hidden="true">❀ <small>❀</small> ❀</div>
    </div>`;
}
function album(c){
  const {album}=pictures(c);
  return html`<h2>Khoảnh khắc</h2><div data-album-layout="editorial">
    <div class="oj-window"><div class="oj-track">
      ${album.map(({src,caption},i)=>html`<img loading="lazy" alt="${caption||'Ảnh cưới '+(i+1)}" src="${src}">`)}
    </div></div>
    ${album.length>1?html`<button class="oj-toggle" type="button">Dừng dải ảnh</button>`:''}
  </div>`;
}
function mountAlbum(el,c){
  const track=el.querySelector('.oj-track'),button=el.querySelector('.oj-toggle');
  if(!button)return;
  const photos=[...track.children];
  for(const img of photos){
    const copy=img.cloneNode();
    copy.dataset.clone='1';
    copy.setAttribute('aria-hidden','true');
    track.append(copy);
  }
  // Keep one keyboard target per photograph. The engine opens either copy by URL.
  const stop=()=>{
    if(track.classList.contains('oj-paused'))return;
    const offset=track.parentElement.getBoundingClientRect().left-track.getBoundingClientRect().left;
    track.classList.add('oj-paused');
    track.parentElement.scrollLeft=offset;
    button.textContent='Cho ảnh chạy';
  };
  button.onclick=()=>{
    if(!track.classList.contains('oj-paused'))return stop();
    const elapsed=track.parentElement.scrollLeft/track.offsetWidth*56000;
    track.classList.remove('oj-paused');
    const loop=track.getAnimations()[0];
    if(loop)loop.currentTime=elapsed;
    track.parentElement.scrollLeft=0;
    button.textContent='Dừng dải ảnh';
  };
  track.addEventListener('focusin',e=>{
    if(document.documentElement.classList.contains('sh-dang-xem')||!e.target.matches(':focus-visible')||c.reduced||c.effectsOff)return;
    stop();
    e.target.scrollIntoView({inline:'center',block:'nearest'});
  });
}
function revealSections(){
  const portrait=document.querySelector('.oj-bg img');
  if(portrait)portrait.parentElement.style.backgroundImage='url("'+portrait.src+'")';
  if(!globalThis.IntersectionObserver)return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.intersectionRatio>=.15){
      entry.target.classList.remove('oj-wait');
      observer.unobserve(entry.target);
    }
  },{threshold:.15});
  for(const el of document.querySelectorAll('.theme-omniweb .sh-scene:not(#doi-uyen-uong)>:not(.sh-form)')){
    el.classList.add('oj-wait');observer.observe(el);
  }
}
export default seasonTheme({
  id:'omniweb',name:'OMNIWEB Japanese',tagline:'Dây kết đỏ vàng, chữ Thọ và chân dung tròn trên giấy hoa văn Nhật.',
  fonts:'https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500&family=Spectral:wght@400;500;600&display=swap',
  colors:['#f7f2ea','#795016','#3d2e1e'],hero,mark:cord,autoReveal:false,
  sections:s=>[
    {...s.invite,mount:revealSections},
    {id:'doi-minh',label:'Đôi uyên ương',render:c=>portraits(c,cord,'oj')},
    s.story,s.day,s.events,s.details,s.note,
    {...s.album,render:album,mount:mountAlbum},s.reply,s.gift,s.book,s.end
  ]
});

import {bindScratch,defineTheme,html,calendar,countdown,parts,mapUrl} from '@sayhello/engine';
import {turnPaper,bindCoverPull,contacts,mountPaperChoice,paperChoice,ngayDu,gioCua,renderFamilies,renderRsvpBlock,renderGuestbookBlock,renderGiftBlock} from '../../../standard-kit/src/helpers.js';

const two=n=>String(n).padStart(2,'0');
const date=c=>parts(c.main?.date||c.date);
const issue=c=>date(c)?date(c).y+'.'+two(date(c).mo):'';
const front=c=>c.img('hero')||c.img('thanks');
const endSrc=c=>c.data.images?.thanks && c.img('thanks')!==front(c)?c.img('thanks'):'';
// Use explicit, one-based album positions. A photo belongs to its first placement.
export function spread(c){
  const available=new Set(c.album.filter(src=>src && src!==front(c) && src!==endSrc(c)));
  const portraits=new Map();
  stories(c).forEach((row,i)=>{
    const src=c.album[row.photo-1];
    if(available.delete(src)) portraits.set(i,src);
  });
  return {album:[...available],portraits};
}
const album=c=>spread(c).album;
function rows(value){
  return (value||'').split('\n').filter(Boolean).map(line=>{
    const [label,...text]=line.split('|').map(x=>x.trim());
    return html`<p class="v-row">${text.length?html`<strong>${label}</strong>`:''}${text.length?text.join(' · '):label}</p>`;
  });
}
function dates(c){
  const byDate=new Map();
  c.events.forEach((e,i)=>{
    const key=String(e.date||'').slice(0,10);
    if(!byDate.has(key)) byDate.set(key,{date:e.date,ids:[]});
    byDate.get(key).ids.push(i);
  });
  return [...byDate.values()].map(({date,ids})=>html`<div data-evs="${ids.join(' ')}"><h3 class="day-line">${ngayDu(parts(date))}</h3>${calendar(c,{date})}</div>`);
}
const mast=()=>html`<div class="mast"><small>THE WEDDING ISSUE</small><strong>VOWS</strong></div>`;
const fern=(type=0)=>html`<svg class="sprig s${type}" viewBox="0 0 140 66" aria-hidden="true">
  <path d="M3 61Q55 29 136 16" fill="none" stroke="currentColor"/>
  ${Array.from({length:type%2?7:15},(_,i)=>[1,-1].map(d=>html`<path opacity="${.54+i%3*.13}" transform="translate(${19+i*(type%2?15:7.6)} ${53-i*(type%2?6:3.5)+i*i*.075}) rotate(-18) scale(${1-i*.042} ${d*(1-i*.05)})" d="${type%2?'M0 0Q0 -27 20 -23Q25 -9 0 0':'M0 0Q7 -16 29 -28Q15 -7 0 0'}"/>`))}
</svg>`;
function heading(en,title,leaf=0){
  return html`<header class="chapter">${leaf===2?floret('#f1e4c7'):fern(leaf)}<div class="rule"><span class="no">NO.</span>${en}</div><h2>${title}</h2></header>`;
}
const bouquet=()=>html`<svg class="pressed" viewBox="0 0 300 270" aria-hidden="true">
 <g fill="none" stroke="#7d8d6c" stroke-width="1.6" stroke-linecap="round"><path d="M150 244C146 200 140 160 132 110"/><path d="M150 244C120 214 74 190 44 150"/><path d="M152 244C180 210 226 170 262 110"/><path d="M152 244C198 218 238 190 258 128"/><path d="M150 244C160 190 170 140 176 72"/><path d="M148 244C138 190 120 130 112 62"/></g>
 <g fill="#7f9774" opacity=".9">${Array.from({length:11},(_,i)=>[1,-1].map(d=>html`<path transform="translate(${44+i*9.5} ${150+i*8.6}) rotate(${d>0?-56:62}) scale(${1-i*.04})" d="M0 0Q8 -5 26 -2Q10 7 0 0"/>`))}</g>
 <path fill="#d9b585" opacity=".92" d="M106 188C84 166 98 134 128 138C150 142 150 176 140 198Q122 206 106 188"/>
 <g fill="#a9c2bb" stroke="#85a39b" stroke-width="1"><ellipse cx="122" cy="52" rx="48" ry="42" transform="rotate(-18 122 52)"/><ellipse cx="190" cy="78" rx="44" ry="38" transform="rotate(14 190 78)"/><ellipse cx="136" cy="152" rx="40" ry="34" transform="rotate(-24 136 152)"/><ellipse cx="200" cy="168" rx="26" ry="30" opacity=".9"/><ellipse cx="124" cy="214" rx="20" ry="18"/></g>
 <g stroke="#e9efe9" stroke-width="1" opacity=".7" fill="none"><path d="M86 70Q122 50 160 34"/><path d="M158 92Q190 80 226 62"/></g>
 <g>${[[100,100,-14],[134,92,0],[168,100,14]].map(([x,y,r])=>html`<g transform="rotate(${r} ${x} ${y})"><path stroke="#c7a66a" stroke-width="1.5" d="M${x} ${y+138}V${y+10}"/><g fill="#e7c28d" stroke="#c99a5c" stroke-width=".7">${Array.from({length:6},(_,i)=>[-1,1].map(d=>html`<ellipse cx="${x+d*3.6}" cy="${y+i*12+d*3}" rx="2.8" ry="7" transform="rotate(${d*20} ${x+d*3.6} ${y+i*12})"/>`))}</g><g stroke="#e6e4d5" stroke-width=".8">${Array.from({length:8},(_,i)=>html`<path d="M${x} ${y} l${(i-3.5)*5} -${30+i%3*6}"/>`)}</g></g>`)}</g>
 <g transform="translate(78 70) scale(.78)">${Array.from({length:8},(_,i)=>html`<path transform="rotate(${i*45})" fill="#d9718f" opacity="${.62+i%3*.12}" d="M0 0C-16 -6 -17 -30 0 -32C17 -30 16 -6 0 0"/>`)}<circle r="9" fill="#a94a68"/><path fill="none" stroke="#f3b7c8" d="M-6 0a6 6 0 1 1 6 6"/></g>
 <g transform="translate(205 84)">${Array.from({length:12},(_,i)=>html`<path transform="rotate(${i*30})" fill="#f6f8f4" stroke="#cdd9d6" stroke-width=".8" d="M0 -4C-8 -14 -6 -30 0 -32C6 -30 8 -14 0 -4"/>`)}<circle r="9" fill="#e8bd2f"/><circle r="4" fill="#c68f1f"/></g>
 <g stroke="#a99f8a" stroke-width="1" fill="none"><path d="M232 112Q250 70 270 44"/><path d="M226 132Q256 96 282 70"/><path d="M214 152Q250 128 286 112"/></g>
 <g fill="#f0c9a0">${[[270,44],[262,56],[276,64],[282,70],[268,84],[286,112],[274,120],[258,128],[246,98],[256,110],[240,126],[290,92],[236,70],[250,60],[278,100]].map(([x,y])=>html`<circle cx="${x}" cy="${y}" r="4.4"/>`)}</g>
 <g transform="rotate(-6 150 252)"><rect x="124" y="240" width="52" height="24" fill="#c7aa76"/><path d="M124 240h52" stroke="#dcc79a"/></g>
</svg>`;const floret=(tint)=>html`<svg class="floret" viewBox="0 0 100 65" aria-hidden="true">
 <path d="M5 56Q44 55 75 21M34 48Q55 14 60 15M45 41L81 44" fill="none" stroke="#828457" stroke-width="1.4"/>
 <path fill="#74804e" d="M23 52Q21 31 36 30Q37 41 23 52M38 47Q56 48 64 59Q51 62 38 47M48 24Q39 21 44 10Q56 20 48 24"/>
 ${[[74,21,1],[58,13,.58],[80,45,.5]].map(([x,y,z])=>html`<g transform="translate(${x} ${y}) scale(${z})">
 ${Array.from({length:14},(_,i)=>html`<path transform="rotate(${i*25.7})" fill="${tint}" opacity="${.44+(i%4)*.13}" d="M0 0C-5 -5 -9 -19 0 -18Q9 -16 0 0"/>`)}
 <circle r="4" fill="#bf8e44"/></g>`)}
</svg>`;
const botanical=i=>i===0||i===3?fern(i%2):floret(({1:'#c6ad78',2:'#ce8936',4:'#9fa6bf'})[i]);
const stories=c=>c.story.filter(x=>x?.text||x?.title);
function year(x){return String(x.date||x.year||'').match(/\d{4}/)?.[0]||''}

function scratch(el,ctx){
  const canvas=el.querySelector('canvas');
  if(!canvas)return;
  const reveal=()=>{
    el.querySelector('.scratcher').classList.add('v-read');
    canvas.hidden=true;
    el.querySelector('.scratcher p').style.visibility='visible';
    el.querySelector('.unseal').hidden=true;
  };
  el.querySelector('.unseal').onclick=reveal;
  if(ctx.reduced||ctx.effectsOff){reveal();return}
  ctx.on('effects',({on})=>{if(!on)reveal();});
  ctx.on('motion',({motion})=>{if(motion==='lite')reveal();});
  const g=canvas.getContext('2d');
  if(!g){reveal();return}
  const width=canvas.width=Math.max(600,Math.round(canvas.clientWidth*2));
  const height=canvas.height=Math.max(300,Math.round(canvas.clientHeight*2));
  const wash=g.createLinearGradient(0,0,width,height);
  wash.addColorStop(0,'#d4bf9e');
  wash.addColorStop(.5,'#f4e7ce');
  wash.addColorStop(1,'#d3bea0');
  g.fillStyle=wash;g.fillRect(0,0,width,height);
  g.fillStyle='#433c2e';g.textAlign='center';g.font='34px Georgia';
  g.fillText('Chà nhẹ để đọc thư',width/2,height/2+12);
  bindScratch(canvas,g,reveal);
}
const stamp=(el,ctx)=>{
  let selected=0,timer;
  const seal=el.querySelector('.seal');
  const pick=i=>{
    selected=i;
    el.querySelectorAll('.choices button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    seal.classList.remove('printed');
    el.querySelector('.signed').hidden=true;
    prompt();
  };
  el.querySelectorAll('.choices button').forEach((b,i)=>b.onclick=()=>pick(i));
  function print(){
    clearTimeout(timer);
    seal.classList.remove('pressing');
    seal.classList.add('printed');
    el.querySelector('.signed').hidden=false;
    seal.querySelector('[aria-live]').textContent=['Dương xỉ','Cúc kem','Cúc vàng','Bạch đàn','Thạch thảo'][selected]+' · '+el.querySelector('[data-guest]').textContent;
    seal.querySelector('b').replaceChildren(el.querySelectorAll('.choices button')[selected].firstElementChild.cloneNode(true));
  }
  seal.onpointerdown=e=>{
    if(ctx.reduced||ctx.effectsOff||!e.isPrimary||e.button!==0)return;
    clearTimeout(timer);timer=setTimeout(print,650);seal.classList.add('pressing');
  };
  seal.onpointercancel=seal.onpointerleave=seal.onpointerup=()=>{clearTimeout(timer);seal.classList.remove('pressing')};
  const prompt=()=>{if(!seal.classList.contains('printed'))seal.querySelector('span').textContent=ctx.reduced||ctx.effectsOff?'Đóng dấu':'Giữ để đóng dấu';};
  ctx.on('motion',prompt);ctx.on('effects',prompt);prompt();
  seal.onclick=e=>{if(!e.detail||ctx.reduced||ctx.effectsOff)print()};
};
export default defineTheme({
 id:'vows',version:'1.0.0',name:'VOWS',layout:'scroll',category:'hien-dai',tier:'basic',gateMs:840,decorations:[],
 topics:[{id:'olive',name:'Giấy ngà · Ô liu',swatch:['#f8f7f2','#3e503b','#242722'],themeColor:'#f8f7f2'}],
 moment:{id:'page-turn',verb:'flip',verbLabel:'Lật bìa',trigger:'tap',durationMs:820,reducedFallback:'instant'},
 features:{album:'optional',countdown:'optional',story:'optional',guestbook:'optional',gift:'optional',map:'optional'},
 scenes:[
  {id:'bia',kind:'gate',render:()=>html`<button class="sheet" type="button" aria-label="Mở thiệp">
   ${mast()}<em>Chuyện tình trên trang giấy</em>
   <span class="gesture">Chạm hoặc vuốt lên để mở<i></i></span>
   <span class="barcode">FOREVER EDITION</span></button><button data-skip>Bỏ qua</button>`,
   mount(el,ctx){
     const sheet=el.querySelector('.sheet');
     const title=sheet.querySelector('.mast');
     bindCoverPull(sheet,ctx,value=>{
       sheet.style.setProperty('--fold',value*Math.min(innerWidth*.62,230)+'px');
     },()=>ctx.open());
     ctx.on('open',({instant})=>{
       if(instant || el.hidden || ctx.reduced || ctx.effectsOff || !sheet.animate)return;
       const target=document.querySelector('.cover .mast');
       const a=title.getBoundingClientRect(),b=target.getBoundingClientRect();
       const fly=title.cloneNode(true);
       fly.setAttribute('aria-hidden','true');
       fly.style.cssText='position:absolute;z-index:2;top:'+a.top+'px;left:'+a.left+'px;width:'+a.width+'px;pointer-events:none';
       fly.querySelector('strong').style.fontSize=getComputedStyle(title.querySelector('strong')).fontSize;
       title.style.visibility='hidden';
       turnPaper(sheet,ctx);
       el.append(fly);
       target.style.visibility='hidden';
       const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
       const end='translate('+dx+'px,'+dy+'px) scale('+b.width/a.width+')';
       const flight=fly.animate([{transform:'none',color:getComputedStyle(sheet).color},
         {transform:end,color:getComputedStyle(target).color}],{duration:790,easing:'cubic-bezier(.38,0,.17,1)',fill:'both'});
       flight.onfinish=flight.oncancel=()=>{target.style.visibility='';fly.remove();};
     });
     sheet.onwheel=e=>{if(e.deltaY>8)ctx.open()};
     el.querySelector('[data-skip]').onclick=()=>{el.hidden=true;ctx.open()};
   }},
  {id:'loi-moi',label:'Lời mời',provides:['countdown'],render:c=>html`
   <div class="cover ${front(c)?'':'bare'}">
    ${front(c)?html`<img class="portrait" src="${front(c)}" fetchpriority="high" alt="${c.names.pair}">`:''}
    ${mast()}<span class="barcode" aria-hidden="true">FOREVER EDITION</span>
    <div class="covertext">
      <p>Trân trọng kính mời ${c.guest('bạn')}</p>
      <h1>${c.names.first} <i>&amp;</i> ${c.names.second}</h1>
      <em>${c.texts.ceremony||'Lễ thành hôn'}</em>
      <p class="when">${ngayDu(date(c))}</p>
      ${c.has('countdown')?countdown(c):''}
    </div>
   </div>
   <nav class="v-nav" aria-label="Đi nhanh">
     ${c.has('rsvp')?html`<a href="#rsvp">Hồi âm</a>`:''}
     ${c.events.some(e=>e.address||e.venue)?html`<a href="#dia-diem">Chỉ đường</a>`:''}
     ${c.events.length?html`<a href="#lich">Lịch cưới</a>`:''}
   </nav>`,mount(el,ctx){
     const nav=el.querySelector('.v-nav');
     const update=()=>nav.classList.toggle('visible',!!nav.children.length && scrollY>innerHeight*.72 && scrollY+innerHeight<document.documentElement.scrollHeight-120);
     window.addEventListener('scroll',update,{passive:true});
     update();
     if(!ctx.reduced && !ctx.effectsOff && 'IntersectionObserver' in window){
       const watch=new IntersectionObserver(entries=>{
         for(const entry of entries)if(entry.isIntersecting){
           entry.target.classList.add('in-view');watch.unobserve(entry.target);
         }
       },{threshold:.08});
       document.querySelectorAll('.chapter,.plates figure,.memory,.fabric i,.slot,.venue,.letter,.choices,.credits,.bouquet,.sh-cal,.v-form-box').forEach(node=>watch.observe(node));
     }
     const im=el.querySelector('.portrait');
     if(!im){el.querySelector('h1').classList.toggle('stacked',el.querySelector('h1').textContent.length>26);return;}
     // Keep long Vietnamese names out of the portrait, including personalized links.
     const names=el.querySelector('h1');
     const fit=()=>{
       const long=names.textContent.trim().length>26;
       const guest=el.querySelector('[data-guest]').textContent.length>20;
       el.querySelector('.cover').classList.toggle('wide',long||guest);
       el.querySelector('.cover').classList.toggle('landscape',im.naturalWidth>im.naturalHeight*1.15);
       names.classList.toggle('stacked',long);
     };
     im.onload=fit;if(im.complete)fit();
   }},
  {id:'chuyen',label:'Chuyện chúng mình',provides:['story'],when:c=>stories(c).length>0,
   render(c){
     const items=stories(c), {portraits}=spread(c);
     const years=items.map(year).filter(Boolean);
     return html`<div class="v-side">${heading('Our story','Chuyện chúng mình')}
      ${years.length?html`<p class="range">${[...new Set([years[0],years.at(-1)])].join(' — ')}</p>`:''}
      </div><div class="v-column">
      ${items.length>1?html`<div class="years">${items.map((s,i)=>html`<button type="button">${year(s)||two(i+1)}</button>`)}</div>`:''}
      ${items.map((s,i)=>html`<article class="memory"><div>${year(s)}<sup>${String(s.date||'').match(/^[0-9]{4}[.-](\d\d)/)?.[1]?.replace(/^/,'.')}</sup></div>
        <section><h3>${s.title}</h3>${portraits.has(i)?html`<img loading="lazy" src="${portraits.get(i)}" alt="${s.title}">`:''}<p>${s.text}</p></section></article>`)}</div>`;
   },mount(el,ctx){
     const sections=[...el.querySelectorAll('.memory')],tabs=[...el.querySelectorAll('.years button')];
     if(!tabs.length)return;
     tabs.forEach((b,i)=>b.onclick=()=>sections[i].scrollIntoView({block:'start',behavior:ctx.reduced||ctx.effectsOff?'instant':'smooth'}));
     const update=()=>{
       const current=sections.reduce((n,row,i)=>row.getBoundingClientRect().top<innerHeight*.5?i:n,0);
       if(tabs[current].getAttribute('aria-current')==='true')return;
       tabs.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
       const tab=tabs[current],ruler=tab.parentNode;
       ruler.scrollLeft=tab.offsetLeft-(ruler.clientWidth-tab.offsetWidth)/2;
     };
     window.addEventListener('scroll',update,{passive:true});update();
   }},
  {id:'album',provides:['album'],label:'Ảnh cưới',when:c=>album(c).length>0,
   render(c){
    const list=album(c);
    return html`${heading('The gallery','Ảnh cưới',1)}
    <div class="plates" data-album-layout="editorial">
     <em>Fig. 01 — ${two(list.length)}</em>
     ${list.map((src,i)=>html`<figure><div class="v-window"><img src="${src}" loading="lazy" alt="${c.captions[c.album.indexOf(src)]||'Ảnh cưới '+(i+1)}"></div>
       <figcaption>Fig. ${two(i+1)} ${c.captions[c.album.indexOf(src)]||''}</figcaption></figure>`)}
    </div>`;
   }},
  {id:'lich',label:'Ngày cưới',provides:['when'],when:c=>c.events.length>0,
   render:c=>html`<div class="v-side">${heading('The day','Ngày cưới')}</div><div class="v-column">
    ${dates(c)}
    ${c.events.map((e,i)=>html`<article class="slot" data-ev="${i}"><em>${gioCua(e.date)}</em><div><h3>${e.title}</h3>${ngayDu(parts(e.date))}<p>${e.lunar||''}</p>${e.gcal?html`<a target="_blank" rel="noopener noreferrer" href="${e.gcal}">Google Calendar ↗</a>`:''}${e.ics?html`<a href="${e.ics}" download="lich-cuoi.ics">Tải lịch .ics ↓</a>`:''}</div></article>`)}
    ${rows(c.data.program)}${renderFamilies(c,'v')}
    ${(c.data.dressCode||c.data.dressColors?.length)?html`<aside class="fabric">
     <header class="supplement">${floret('#c76383')}<small>Phụ lục · Dress code</small></header>
     <h3>Trang phục</h3><p>${c.data.dressCode||''}</p>
     ${c.data.dressColors?.length?html`<div>${c.data.dressColors.filter(hex=>/^#[a-f0-9]{6}$/i.test(hex)).map((hex,i)=>html`<i style="--swatch:${hex}"><span>${two(i+1)}<br>${hex.slice(1).toUpperCase()}</span></i>`)}</div>`:''}
    </aside>`:''}</div>`},
  {id:'dia-diem',provides:['where','map'],label:'Địa điểm',when:c=>c.events.some(e=>e.address||e.venue),
   render:c=>html`${heading('The venue','Nơi đón khách',1)}
    ${c.events.map((e,i)=>e.address||e.venue?html`<article class="venue" data-ev="${i}"><small>${e.title}</small><h3>${e.venue}</h3><p>${e.address}</p>
    <a target="_blank" rel="noopener" href="${mapUrl({...e,label:e.venue})}">Mở bản đồ ↗</a></article>`:'')}
    ${c.data.tips?html`<aside class="v-notes"><header class="supplement">${fern(1)}<small>Phụ lục · Notes</small></header><h3>Lưu ý cho khách</h3>${rows(c.data.tips)}</aside>`:''}
    ${c.data.privateNote?html`<aside class="letter"><header class="supplement">${floret('#b2bfd7')}<small>Phụ lục · Lời nhắn</small></header><h3>Lời nhắn gửi ${c.guest('bạn')}</h3><div class="scratcher"><p>${c.data.privateNote}</p><canvas width="600" height="300" aria-hidden="true"></canvas></div><button type="button" class="unseal">Mở thư ngay</button></aside>`:''}`,mount:scratch},
  {id:'rsvp',label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<div class="v-side">${heading('R.S.V.P.','Hồi âm',2)}</div><div class="v-column">${c.data.deadline?html`<p class="v-deadline">${c.data.deadline}</p>`:''}${paperChoice(c,'v')}${renderRsvpBlock(c,'v')}</div>`,mount:mountPaperChoice},
  {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.accounts.length>0,render:c=>html`${heading('Wedding gift','Mừng cưới',1)}${renderGiftBlock(c,'v')}`},
  {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`${heading('Guest book','Lời chúc')}${renderGuestbookBlock(c,'v')}`},
  {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`
   ${endSrc(c)?html`<img class="closing" src="${endSrc(c)}" loading="lazy" alt="${c.names.pair}">`:''}
   <div class="bouquet" aria-hidden="true">${bouquet()}</div>
   <h2>Trân trọng cảm ơn</h2><p>${c.texts.thanksCustom||c.texts.thankBody||'Cảm ơn bạn đã dành thời gian cho ngày vui của chúng mình.'}</p>
   <h3>${c.names.pair}</h3><em>${ngayDu(date(c))}</em>
   <div class="credits"><p>Thực hiện <i>${c.names.pair}</i></p>
    <p>Ngày cưới <i>${ngayDu(date(c))}</i></p>
    <p>Độc giả <i>${c.guest('Bạn')}</i></p><p>Số phát hành <i>Vol. ${issue(c)}</i></p></div>
   <em>Reader’s Stamp</em><p>Chọn một dấu cho trang cuối</p>
   <div class="choices">${[0,1,2,3,4].map((x,i)=>html`<button type="button" aria-label="Dấu ${i+1}" aria-pressed="${i===0?'true':'false'}">${botanical(i)}<small>${i+1}</small></button>`)}</div>
   <button class="seal" type="button"><b></b><span aria-live="polite">Giữ để đóng dấu</span><small>${issue(c)}</small></button>
   <p class="signed" hidden>Cảm ơn ${c.guest('bạn')} đã đọc đến trang cuối.</p>${contacts(c,'v')}<div class="last">VOWS</div>`,mount:stamp}
 ]
});


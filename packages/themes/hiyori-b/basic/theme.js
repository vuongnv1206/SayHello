import { br, defineTheme,html,calendar,countdown,parts,mapUrl} from '@sayhello/engine';
import {bindReplyDialog,ngayDu,gioCua,renderFamilies,renderRsvpBlock,renderGuestbookBlock,renderGiftBlock} from '../../../standard-kit/src/helpers.js';

const topics=[
 ['rose','Hồng sương','#fcf7f4','#b47a73','#dcb8af','#483f3c'],
 ['sage','Xanh xô thơm','#fafaf4','#798b73','#b6c0aa','#404841'],
 ['blue','Lam khói','#f5f8fb','#71889d','#b2c2d5','#384653'],
 ['tea','Trà sữa','#fcf8f0','#9e7959','#dec3a3','#524637']
].map(([id,name,paper,ink,tint,dark])=>({id,name,themeColor:paper,swatch:[paper,tint,dark],vars:{'--hy-paper':paper,'--hy-ink':ink,'--hy-tint':tint,'--hy-dark':dark}}));
const photos=c=>{
 const used=['hero','thanks'].filter(slot=>c.data.images?.personal&&c.data.images[slot]).map(slot=>c.img(slot));
 return [...new Set(c.album)].filter(src=>!used.includes(src));
};
const two=n=>String(n).padStart(2,'0');
const date=c=>parts(c.main?.date||c.date);
const stamp=c=>html`<span class="hy-stamp" aria-hidden="true">${[c.monogram.first,c.monogram.second].map(n=>html`<span>${n}</span>`)}</span>`;
const heading=(vi,en)=>html`<header class="hy-head"><span></span><h2>${vi}</h2><em>${en}</em></header>`;
const range=n=>Array.from({length:n},(_,i)=>i);
const vine=(x,y,angle,n)=>html`<g transform="translate(${x} ${y}) rotate(${angle})">
 <path d="M0 0 Q-31 ${-n*9} 0 ${-n*17}" stroke="#969580" fill="none" pathLength="1" class="hy-line"/>
 ${range(n).map(i=>html`<g transform="translate(${-54*(i/n)*(1-i/n)} ${-i*17}) scale(${i%2?-1:1} 1)">
 <path d="M0 0 Q-19 -3 -17 -20 Q0 -14 0 0" fill="${i%3?'#8f9f83':'#c0c4ac'}" opacity=".68" stroke="#85947e" stroke-width=".5"/>
 ${i%4===0||i===1?html`<g transform="scale(${.52+(i%3)*.22})" stroke="#837c66" stroke-width=".65">
 ${range(6).map(j=>html`<ellipse rx="10" ry="13" cy="-10" transform="rotate(${j*60})" fill="${['var(--hy-tint)','#bed3cd','#c8d3b8'][i%3]}" fill-opacity=".62"/>`)}
 <circle r="4" fill="#e2bd81"/></g>`:''}</g>`)}</g>`;
function portrait(c,end=false){
 const src=c.data.images?.personal?(end?(c.data.images.thanks&&c.data.images.thanks!==c.data.images.hero?c.img('thanks'):''):c.data.images.hero?c.img('hero'):''):'';
 return html`<div class="hy-art ${src?'photo':''}">
 <svg viewBox="0 0 390 440" aria-hidden="true">
 ${(end?[]:[vine(68,412,3,20),vine(316,163,12,8)]).concat([vine(58,410,93,6),vine(266,405,95,6)]).map((v,i)=>html`<g class="hy-bloom" style="--i:${i}">${v}</g>`)}
 </svg>
 ${src||c.data.slug==='demo-hiyori-b'?html`<img src="${src||'/_e/standard-kit/assets/garden-couple.webp'}" alt="${src?c.names.pair:'Tranh minh họa đôi uyên ương'}">` : stamp(c)}
 ${end?'':html`<small>Trân<br>trọng<br>kính<br>mời<br><br>${c.invitation?html`đến<br>chung<br>vui`:html`chung<br>vui<br>cùng<br>chúng<br>mình`}</small>`}</div>`;
}
const icons=[
 'M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 9q8 1 0 6M8 2l1 3m4-3v3',
 'M2 10L22 3l-7 18-4-7-9-4M11 14L22 3',
 'M2 11L12 2l10 9M5 9v12h14V9M10 21v-7h4v7',
 'M14 14a6 6 0 1 1-12 0a6 6 0 1 1 12 0M22 14a6 6 0 1 1-12 0a6 6 0 1 1 12 0M14 4l2-2 2 2-2 3Z',
 'M12 21Q-3 9 4 5Q8 2 12 8Q16 2 20 5Q27 9 12 21Z',
 'M4 3v5q3 6 6 0V3M7 3v18M18 21V3q-5 4-4 11h4',
 'M7 3h10l-1 8q-4 6-8 0ZM12 14v7m-4 0h8M8 8h8',
 'M2 17v-6l4-7h12l4 7v6H2ZM2 11h20M5 17v3m14-3v3M6 14h1m10 0h1',
 'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0'
];
const icon=i=>html`<svg class="hy-icon" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" class="hy-line" d="${icons[i%icons.length]}"/></svg>`;
const row=(i,title,note,time='')=>html`<div class="hy-row">${time?html`<time>${time}</time>`:''}${icon(i)}<div>${title}<small>${note}</small></div></div>`;
const lines=s=>(s||'').split('\n').filter(Boolean).map(line=>line.split('|').map(x=>x.trim()));
// Canvas petals, timed at the reference's 60 Hz so a fast screen keeps the same speed.
function petals(canvas,ctx){
 const g=canvas.getContext('2d');
 if(!g)return;
 const palettes={
   rose:['#f2d4cd','#dbe5d0','#d6e2ec'],sage:['#dbe6cf','#f0d8d0','#d4e2dc'],
   blue:['#d3e0eb','#eedadd','#dde6d8'],tea:['#eedcc6','#e9d5cc','#e2e2cf']
 };
 let items=[],frame=0,last=0,opened=ctx.opened;
 const random=Math.random;
 function create(reset){
   return {x:random()*innerWidth,y:reset?-20-random()*innerHeight*.6:random()*innerHeight,
     radius:3+random()*3,speed:7.2+10.8*random(),sway:18+random()*26,
     angle:random()*6.28,phase:random()*6.28,color:Math.floor(random()*3)};
 }
 function size(){
   const ratio=Math.min(devicePixelRatio,2);
   canvas.width=innerWidth*ratio;
   canvas.height=innerHeight*ratio;
   g.setTransform(ratio,0,0,ratio,0,0);
   items=range(innerWidth>900?14:9).map(()=>create(false));
 }
 function paint(now){
   const dt=last?Math.min(.1,(now-last)/1000):1/60;
   last=now;
   const colors=palettes[document.documentElement.dataset.topic||ctx.topic?.id]||palettes.rose;
   g.clearRect(0,0,innerWidth,innerHeight);
   for(const p of items){
     p.y+=dt*p.speed;
     p.angle+=dt*.18;
     if(p.y>innerHeight+20)Object.assign(p,create(true));
     g.save();
     g.translate(p.x+p.sway*Math.sin(p.phase+now/2800),p.y);
     g.rotate(p.angle+.6*Math.sin(p.phase+now/3200));
     g.scale(1,.5+.5*Math.abs(Math.cos(p.phase+now/2600)));
     g.beginPath();
     g.ellipse(0,0,p.radius,.6*p.radius,0,0,Math.PI*2);
     g.fillStyle=colors[p.color];
     g.globalAlpha=.9;
     g.fill();
     g.strokeStyle='#8d847e';
     g.globalAlpha=.35;
     g.lineWidth=.6;
     g.stroke();
     g.restore();
   }
   frame=requestAnimationFrame(paint);
 }
 function sync(){
   cancelAnimationFrame(frame);
   removeEventListener('resize',size);
   last=0;
   if(!opened||ctx.reduced||ctx.effectsOff||document.hidden)return;
   size();
   addEventListener('resize',size);
   frame=requestAnimationFrame(paint);
 }
 ctx.on('open',()=>{opened=true;sync();});
 ctx.on('motion',sync);
 ctx.on('effects',sync);
 document.addEventListener('visibilitychange',sync);
 sync();
}

function mount(el,ctx){
 const root=document.documentElement;
 petals(el.querySelector('.hy-fall'),ctx);

 const buttons=el.querySelectorAll('.hy-colors button');
 buttons.forEach((button,i)=>button.onclick=()=>{
   for(const [k,v] of Object.entries(topics[i].vars))root.style.setProperty(k,v);
   root.dataset.topic=topics[i].id;
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   const toast=el.querySelector('output');
   toast.textContent=topics[i].name;
   clearTimeout(toast.timer);
   toast.timer=setTimeout(()=>toast.textContent='',1900);
 });
 if(ctx.reduced||ctx.effectsOff||!window.IntersectionObserver)return;
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){e.target.classList.add('hy-in');observer.unobserve(e.target)}
 },{rootMargin:'0px 0px -8%',threshold:.15});
 document.querySelectorAll('.hy-head,.hy-row,.hy-clothes,.hy-chapel,.hy-reply,.hy-end,.hy-note,.hy-fams,.sh-cal,.sh-cd,.hy-place,#album figure').forEach(node=>{
   node.classList.add('hy-wait');observer.observe(node);
 });
 const showAll=()=>{
   observer.disconnect();
   document.querySelectorAll('.hy-wait').forEach(node=>node.classList.remove('hy-in','hy-wait'));
 };
 ctx.on('effects',({on})=>{if(!on)showAll();});
 ctx.on('motion',()=>{if(ctx.reduced)showAll();});
}
export default defineTheme({
 id:'hiyori-b',version:'1.0.0',name:'Hiyori B',layout:'scroll',category:'hien-dai',tier:'basic',gateMs:1900,decorations:[],topics,
 moment:{id:'paper-doors',verb:'slide',verbLabel:'Mở cửa giấy',trigger:'tap',durationMs:1600,reducedFallback:'instant'},
 features:{album:'optional',countdown:'optional',story:'optional',guestbook:'optional',gift:'optional',map:'optional'},
 scenes:[
 {id:'bia',kind:'gate',render:c=>html`<button class="hy-open" aria-label="Mở thiệp"><i></i><i></i>
 <span class="hy-address">Kính<br>gửi<br>${c.guest('bạn hiền')}${stamp(c)}<small>Chạm để mở</small></span></button><button type="button" class="hy-skip" data-skip>Bỏ qua</button>`,
 mount(el,ctx){
   el.querySelector('.hy-open').onclick=()=>ctx.open();
   el.querySelector('.hy-skip').onclick=()=>{el.hidden=true;ctx.open();};
 }},
 {id:'loi-moi',label:'Lời mời',render:c=>html`<div class="hy-top">
 <em>Wedding Invitation</em><p>${date(c)?[date(c).y,two(date(c).mo),two(date(c).d)].join(' . '):''}</p>
 ${portrait(c)}<h1>${c.names.first}${stamp(c)}${c.names.second}</h1></div>
 <div class="hy-note">${c.data.privateNote||c.texts?.letter||c.invitationLine()||'Trân trọng kính mời bạn đến chung vui cùng hai gia đình trong ngày thành hôn của chúng mình.'}</div>
 ${renderFamilies(c,'hy')}
 <div class="hy-margins" aria-hidden="true"><svg viewBox="0 0 280 620">${vine(133,586,-13,23)}${vine(136,584,39,8)}</svg><svg viewBox="0 0 280 620">${vine(168,598,14,24)}${vine(168,587,-29,9)}</svg></div>
 <canvas class="hy-fall" aria-hidden="true"></canvas>
 <aside class="hy-colors"><output></output>Màu ${topics.map(t=>html`<button type="button" title="${t.name}" aria-label="${t.name}" aria-pressed="${t.id===(c.topic?.id||'rose')?'true':'false'}" style="background:${t.swatch[1]}"></button>`)}</aside>`,mount},
 {id:'ngay',label:'Ngày cưới',provides:['countdown'],when:c=>!!date(c),render:c=>html`${heading('Ngày cưới','Save the Date')}
 <div class="hy-month">${new Intl.DateTimeFormat('en',{month:'long'}).format(new Date(2020,date(c).mo-1,1))}</div>
 ${calendar(c,{date:c.main?.date||c.date})}${c.has('countdown')?countdown(c):''}`},
 {id:'chuyen',label:'Chuyện chúng mình',provides:['story'],when:c=>!!c.story.length,render:c=>html`${heading('Chuyện chúng mình','Our Story')}
 ${c.story.map((s,i)=>html`<div class="hy-row">${icon(i)}<div><time>${s.date}</time>${s.title}<small>${s.text}</small></div></div>`)}`},
 {id:'lich',label:'Lịch trình',provides:['when'],when:c=>!!c.events.length,render:c=>html`${heading('Lịch trình','Order of the Day')}
 ${c.events.map((e,i)=>html`<div data-ev="${i}">${row(3+i,e.title,ngayDu(parts(e.date)),gioCua(e.date))}
 ${e===c.main?lines(c.data.program).map(([time,title,note],j)=>row(j+4,title,note,time)):''}</div>`)}`},
 {id:'trang-phuc',label:'Trang phục',when:c=>!!(c.data.dressCode||c.data.dressColors?.length),render:c=>html`${heading('Trang phục','Dress Code')}
 <p>${c.data.dressCode}</p><div class="hy-clothes">${c.data.dressColors.map((color,i)=>html`<figure><svg viewBox="0 0 70 96" fill="${color}" stroke="#53463866">
 <path d="${i%2?'M25 5L6 14L1 65L12 67L18 32V88H52V32L58 67L69 65L64 14L45 5L35 13Z':'M23 4L10 16L17 25L21 22L24 37L5 86Q35 96 65 86L46 37L49 22L53 25L60 16L47 4Q35 24 23 4Z'}"/>
 <path fill="none" d="${i%2?'M25 5L28 20L35 13L42 20L45 5M35 13V88':'M24 37H46M30 38L21 84M40 38L49 84'}"/></svg>${color}</figure>`)}</div>`},
 {id:'luu-y',label:'Lưu ý',when:c=>!!c.data.tips,render:c=>html`${heading('Gửi khách mời','For Our Guests')}${lines(c.data.tips).map(([a,b],i)=>row(5+i,a,b))}`},
 {id:'dia-diem',label:'Địa điểm',provides:['where','map'],when:c=>c.events.length>0,render:c=>html`${heading('Địa điểm','Venue')}
 <svg class="hy-chapel" viewBox="0 0 390 160" aria-hidden="true">
 <path fill="var(--hy-tint)" opacity=".3" d="M12 141Q84 36 206 134Q318 59 378 141Z"/>
 ${vine(108,136,-31,4)}${vine(275,136,35,4)}
 <path class="hy-line" pathLength="1" d="M49 141H343M132 141V91L195 42L258 91V141M122 95L195 35L268 95M195 35V15L217 21L195 27M177 141V111A18 18 0 0 1 213 111V141M195 141V94M205 72A10 10 0 1 1 185 72A10 10 0 1 1 205 72M151 110V126M239 110V126" stroke="currentColor" fill="none"/></svg>
 ${c.events.map((e,i)=>html`<article class="hy-place" data-ev="${i}"><em>${e.title} · ${gioCua(e.date)}</em><h3>${e.venue}</h3><p>${e.address}</p>
 ${e.address||e.venue?html`<a target="_blank" rel="noopener" href="${mapUrl({...e,label:e.venue})}">Mở bản đồ ↗</a>`:''}
 ${e.ics&&!c.announce?html`<div><a href="${e.gcal}" target="_blank" rel="noopener">Google Calendar</a><a href="${e.ics}" download="lich-cuoi.ics">Lịch iPhone</a></div>`:''}</article>`)}`},
 {id:'album',label:'Ảnh cưới',provides:['album'],when:c=>photos(c).length>0,render:c=>html`${heading('Ảnh cưới','Wedding Album')}<div class="hy-prints" data-album-layout="editorial">${photos(c).map((src,i)=>html`<figure><img src="${src}" alt="Ảnh cưới ${i+1}" width="400" height="480" loading="lazy"><figcaption>${c.captions[c.album.indexOf(src)]||''}</figcaption></figure>`)}</div>`},
 {id:'rsvp',label:'Hồi âm',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`${heading('Hồi âm','R.S.V.P.')}<div class="hy-reply">${stamp(c)}<p>${c.names.pair}</p><p>${c.invitation ? br(c.texts.rsvpLead) : 'Mong được gặp bạn trong ngày vui.'}</p>${c.data.deadline?html`<p class="hy-deadline">${c.data.deadline}</p>`:''}<div class="hy-answers"><button type="button" data-answer="Có">Sẽ tham dự</button><button type="button" data-answer="Không">Xin phép vắng</button></div><dialog aria-label="Xác nhận tham dự"><button type="button" aria-label="Đóng">×</button><h3>Hồi âm</h3></dialog></div><div class="hy-inline">${renderRsvpBlock(c,'hy')}</div>`,mount(el,c){bindReplyDialog(el,c,el.querySelector('.hy-answers'));el.classList.add('hy-dialog-ready');}},
 {id:'mung-cuoi',label:'Mừng cưới',provides:['gift'],when:c=>c.accounts.length>0,render:c=>html`${heading('Mừng cưới','Wedding Gift')}${renderGiftBlock(c,'hy')}`},
 {id:'luu-but',label:'Lời chúc',provides:['guestbook'],when:c=>c.has('guestbook'),render:c=>html`${heading('Lời chúc','Guest Book')}${renderGuestbookBlock(c,'hy')}`},
 {id:'cam-on',kind:'finale',label:'Cảm ơn',render:c=>html`<div class="hy-end"><em>Thank you</em><p>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Cảm ơn bạn đã là một phần trong câu chuyện của chúng mình.'}</p>${portrait(c,true)}${c.names.pair}<small>${date(c)?ngayDu(date(c)):''}</small></div>`}
 ]
});

import {defineTheme,html,rsvpForm,wishForm,wishList,calendar,countdown,ambient,reveal,perform,hoverFx,dragOpen,burst} from '@sayhello/engine';
import {cover,invitation,people,thanks,eventList,allocatePhotos,photoPause} from './render.js';
import {giftScene,bindGift} from './gift.js';
const colors=['#a53935','#d3b780','#fff8ed'];
const topic=(id,name,paper,ink,accent)=>({id,name,desc:`${name}: giấy in và chữ tương phản rõ.`,swatch:[paper,ink,accent],themeColor:paper,vars:{'--sh-bg':paper,'--sh-surface':paper,'--sh-panel':paper,'--sh-ink':ink,'--sh-accent':accent,'--sh-accent-ink':'#fffaf1','--sh-foil':accent,'--sh-soft':'#a99b8770','--press-paper':paper,'--press-ink':ink,'--press-accent':accent}});
const scene=(id,label,render,extra={})=>({id,label,render,...extra});
export default defineTheme({id:'bao-chi',name:'Thiệp Cưới Giấy Ngà',version:'1.0.0',tier:'basic',category:'hien-dai',layout:{id:'folio'},voice:'trang-trong',gateMs:160,
 fonts:'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
 themeColor:'#f6f1e7',tagline:'Ấn phẩm cưới trên giấy ngà, nếp gấp mềm và ảnh lớn; lời mời trang trọng từ hai gia đình.',
 topics:[topic('giay-bao','Giấy ngà','#f6f1e7','#292724','#873b34'),topic('vogue-do','Trắng son','#fffdf8','#292529','#9b3039'),topic('monochrome','Mực xanh','#edf0eb','#25383b','#35585d')],defaultTopic:'giay-bao',touch:{shape:'canh',colors},
 features:{when:'required',where:'required',rsvp:'required',album:'optional',gift:'optional',guestbook:'optional',countdown:'optional',story:'off'},
 slots:{images:{hero:{aspect:'3:4',label:'Ảnh đôi trang mở'},groom:{aspect:'3:4',label:'Ảnh chú rể'},bride:{aspect:'3:4',label:'Ảnh cô dâu'},thanks:{aspect:'3:4',label:'Ảnh cảm ơn'},album:{min:0,ideal:4,max:16}}},
 moment:{id:'mo-an-pham-cuoi',verb:'unfold',verbLabel:'Mở nếp thiệp',trigger:'click',durationMs:620,reducedFallback:'instant-fade'},
 announce:{texts:{moiCuoi:'Thiệp báo hỷ'},drop:['lich-cuoi']},engagement:{texts:{moiCuoi:'Thiệp ăn hỏi',ceremony:'Lễ ăn hỏi'},drop:[]},thankyou:{texts:{moiCuoi:'Thiệp cảm ơn'},drop:['loi-moi','lich-cuoi']},
 scenes:[
 scene('bia','Bìa ấn phẩm',cover,{kind:'gate',mount(el,ctx){const sheet=el.querySelector('.press-cover-sheet');dragOpen(ctx,sheet,{direction:'up',distance:90});let opening=false;el.querySelectorAll('[data-open],[data-skip]').forEach(button=>button.addEventListener('click',()=>{if(ctx.opened||opening)return;if(ctx.reduced||button.hasAttribute('data-skip'))return ctx.open();opening=true;el.classList.add('press-unfold');const r=button.getBoundingClientRect();burst(ctx,r.x+r.width/2,r.y,{colors,count:22});setTimeout(()=>ctx.open(),460);}));const fit=()=>{if(ctx.opened)return;const h=sheet.querySelector('h1');h.style.fontSize='';let size=parseFloat(getComputedStyle(h).fontSize);while(size>24&&sheet.scrollHeight>innerHeight-32){size-=2;h.style.fontSize=`${size}px`;}};document.fonts.ready.then(fit);addEventListener('resize',fit);}}),
 scene('loi-moi','Lời mời',invitation,{provides:['when','where'],mount(el,ctx){ambient(ctx,{shape:'canh',colors,count:16});reveal(ctx,'.theme-bao-chi .reveal',{step:80});perform(ctx,'.theme-bao-chi',{colors});hoverFx(ctx,document.querySelectorAll('.theme-bao-chi .photo-button,.press-envelope'),{tilt:4});}}),
 scene('hai-nguoi','Hai gia đình',people),
 scene('anh-cung-nhau','Ảnh cùng nhau',ctx=>photoPause(ctx),{when:ctx=>!!allocatePhotos(ctx).pauseOne}),
 scene('lich-cuoi','Thời gian và địa điểm',ctx=>html`<div class="press-events"><header><h2>Thời gian và địa điểm</h2></header>${eventList(ctx)}<div class="press-calendar">${calendar(ctx)}${countdown(ctx,{done:ctx.kind==='an-hoi'?'Hai họ đã trao lễ ăn hỏi':ctx.say('countdownDone')})}</div></div>`),
 scene('anh-ngay-chung-doi','Ngày chung đôi',ctx=>photoPause(ctx,true),{when:ctx=>!!allocatePhotos(ctx).pauseTwo}),
 scene('album','Album ảnh cưới',ctx=>html`<div class="press-album"><header><p class="eyebrow">${ctx.names.pair}</p><h2>Album ảnh cưới</h2></header><div>${allocatePhotos(ctx).album.map(src=>html`<img src="${src}" alt="Ảnh cưới của ${ctx.names.pair}" loading="lazy">`)}</div></div>`,{provides:['album'],when:ctx=>allocatePhotos(ctx).album.length>0}),
 scene('xac-nhan','Xác nhận tham dự',ctx=>html`<div class="press-response"><header><h2>Xác nhận tham dự</h2>${ctx.texts.rsvpLead?html`<p>${ctx.texts.rsvpLead}</p>`:''}</header>${rsvpForm(ctx,{wish:false})}</div>`,{provides:['rsvp']}),
 scene('loi-chuc','Sổ lời chúc',ctx=>html`<div class="press-response"><header><h2>Sổ lời chúc</h2>${wishList(ctx)}</header>${wishForm(ctx)}</div>`,{provides:['guestbook']}),
 scene('mung-cuoi','Mừng cưới',giftScene,{provides:['gift'],when:ctx=>ctx.has('gift'),mount(el,ctx){bindGift(el,ctx,colors);}}),
 scene('cam-on','Lời cảm ơn',thanks,{kind:'finale'})
 ]});

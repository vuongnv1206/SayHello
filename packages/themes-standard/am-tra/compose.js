import {defineTheme,html,raw,toStr,fmt,rsvpForm,wishForm,wishList,calendar,countdown,ambient,reveal,perform,hoverFx,parallax,dragOpen,burst,noiCanh} from '@sayhello/engine';
import {giftScene,bindGift} from './gift.js';
import {topics,bindTeaArt} from './topics.js';
import {cover,invitation,people,eventList,thanks,allocatePhotos,photoPause as renderPhotoPause} from './render.js';

// Only theme composition lives here. All interaction/effect implementations are
// imported from the same engine used by packages/themes, never copied or forked.
export function makeTheme({id,name,markup,jade}){
  const colors=jade?['#e4c991','#f6eddb','#d6e5d2']:['#f6c4c5','#efd5a4','#fff1df'];
  const scenes=markup.map((scene,index)=>({
    id:scene.id,kind:index===0?'gate':scene.finale?'finale':'content',label:scene.label,provides:scene.provides,
    ...(scene.id==='mung-cuoi'?{when:ctx=>ctx.has('gift')}:scene.id==='album'?{when:ctx=>allocatePhotos(ctx).album.length>0}:scene.id==='anh-cung-nhau'?{when:ctx=>!!allocatePhotos(ctx).pauseOne}:scene.id==='anh-ngay-chung-doi'?{when:ctx=>!!allocatePhotos(ctx).pauseTwo}:{}),
    render(ctx){
      if(scene.id==='bia')return cover(ctx);
      if(scene.id==='xac-nhan')return html`<div class="reply-section"><div class="reply-inner section-wrap"><header class="reply-intro reveal"><h2 class="section-title">Xác nhận tham dự</h2>${ctx.texts.rsvpLead?html`<p>${ctx.texts.rsvpLead}</p>`:''}</header>${rsvpForm(ctx,{wish:false})}</div></div>`;
      if(scene.id==='anh-cung-nhau')return renderPhotoPause(ctx,false);
      if(scene.id==='anh-ngay-chung-doi')return renderPhotoPause(ctx,true);
      if(scene.id==='loi-moi')return invitation(ctx);
      if(scene.id==='hai-nguoi')return people(ctx);
      if(scene.id==='cam-on')return thanks(ctx);
      if(scene.id==='lich-cuoi')return html`<div class="ceremony-section"><div class="section-wrap ceremony-inner"><header class="ceremony-heading reveal"><p class="eyebrow">Trân trọng kính mời</p><h2 class="section-title">Thời gian và địa điểm</h2></header>${eventList(ctx)}</div><div class="engine-calendar">${calendar(ctx)}${countdown(ctx,{done:ctx.kind==='an-hoi'?'Hai họ đã trao lễ ăn hỏi':ctx.say('countdownDone')})}</div></div>`;
      if(scene.id==='album'){const images=allocatePhotos(ctx).album;return html`<div class="wedding-album"><div class="album-intro reveal"><p class="eyebrow">${ctx.names.pair}</p><h2 class="section-title">Album ảnh cưới</h2></div><div class="album-stage">${images.map(src=>html`<img src="${src}" alt="Ảnh cưới của ${ctx.names.pair}" loading="lazy">`)}</div></div>`;}
      let text=scene.html;
      const photoPause=(src,second)=>html`<div class="photo-pause ${second?'photo-pause-dark':'photo-pause-light'}"><div class="photo-pause-heading reveal"><p class="eyebrow">${ctx.names.pair}</p><h2 class="section-title">${second?'Ngày chung đôi':'Cùng nhau'}</h2><p>${fmt.short(ctx.date)}</p></div><figure class="photo-pause-frame photo-button reveal"><img src="${src}" alt="Ảnh minh hoạ cặp đôi trong ngày cưới" loading="lazy"></figure></div>`;
      const blocks={'[[RSVP]]':()=>rsvpForm(ctx,{wish:false}),'[[WISH]]':()=>wishForm(ctx),'[[WISHES]]':()=>wishList(ctx),'[[CALENDAR]]':()=>calendar(ctx),'[[COUNTDOWN]]':()=>countdown(ctx,{done:ctx.kind==='an-hoi'?'Hai họ đã trao lễ ăn hỏi':ctx.say('countdownDone')}),'[[GIFT]]':()=>giftScene(ctx),'[[PHOTO_ONE]]':()=>photoPause(ctx.album[0]||ctx.img('hero'),false),'[[PHOTO_TWO]]':()=>photoPause(ctx.img('thanks')||ctx.album[1],true)};
      for(const [key,render] of Object.entries(blocks))if(text.includes(key))text=text.replace(key,toStr(render()));
      return raw(text); // exclusively source-controlled prototype markup + escaped engine blocks
    },
    mount(el,ctx){
      if(index===0){
        bindTeaArt(ctx);
        document.body.classList.add(jade?'tea-invitation':'red-invitation');
        const cover=el.querySelector('.cover');parallax(ctx,cover);
        hoverFx(ctx,el.querySelectorAll('.cover-paper'),{tilt:4});
        dragOpen(ctx,cover,{handle:cover.querySelector('.cover-paper, .double-happiness'),direction:'up',distance:100});
        const fit=()=>{if(ctx.opened)return;cover.classList.remove('is-compact');const h=cover.querySelector('h1');h.style.fontSize='';let size=parseFloat(getComputedStyle(h).fontSize);while(size>26&&cover.scrollHeight>cover.clientHeight+1){size-=2;h.style.fontSize=`${size}px`;}if(cover.scrollHeight>cover.clientHeight+1)cover.classList.add('is-compact');};
        document.fonts.ready.then(fit);addEventListener('resize',fit);
        let opening=false,timer=0,cancelHandoff=()=>{};
        el.querySelectorAll('[data-open],[data-skip]').forEach(b=>b.addEventListener('click',()=>{
          if(ctx.opened)return;
          if(ctx.reduced||b.hasAttribute('data-skip')){clearTimeout(timer);cancelHandoff();ctx.open();return;}
          if(opening)return;opening=true;
          cover.classList.add('is-pouring');const r=b.getBoundingClientRect();burst(ctx,r.x+r.width/2,r.y,{colors,count:24,size:8,spread:130});
          const source=cover.querySelector(jade?'.cover-names':'.double-happiness'),target=document.querySelector(jade?'.couple-names':'.hero-copy .small-hy');
          cancelHandoff=noiCanh(cover,source,target,{tre:0,lau:450});
          timer=setTimeout(()=>ctx.open(),480);
        }));
        return;
      }
      if(index===1){
        // Same orchestration as approved Ngoc Bich, Men Lam and Phong Thu.
        ambient(ctx,{shape:'canh',colors,count:16,size:.95});
        reveal(ctx,'.sh-scene .reveal',{step:85});
        perform(ctx,`.theme-${id}`,{colors});
        hoverFx(ctx,document.querySelectorAll('.sh-scene .photo-button,.sh-scene .depth-stage,.sh-scene .intro-couple,.envelope-art'),{tilt:5});
        ctx.on('open',()=>document.body.classList.add('is-open'));
      }
      bindGift(el,ctx,colors);
      el.querySelector('[data-clink]')?.addEventListener('click',event=>{
        const b=event.currentTarget,on=b.classList.toggle('is-clinking');b.setAttribute('aria-pressed',String(on));
        const r=b.getBoundingClientRect();burst(ctx,r.left+r.width/2,r.top+r.height*.3,{colors,count:28,size:8,spread:140});
      });
    },
  }));
  return defineTheme({id,name,version:'1.0.0',tier:'basic',category:jade?'doc-ban':'hien-dai',layout:{id:jade?'split':'scroll'},voice:'trang-trong',gateMs:140,
    fonts:'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
    themeColor:jade?'#163d34':'#8b252d',touch:{shape:'canh',colors},
    features:{when:'required',where:'required',rsvp:'required',album:'optional',gift:'optional',guestbook:'optional',countdown:'optional',story:'off'},
    topics,defaultTopic:'tra-sen',tagline:'Thiệp giấy nhiều lớp và khung men ngọc, ảnh cưới lớn, phong bao mừng cưới.',
    slots:{images:{hero:{aspect:'3:4',label:'Ảnh đôi mở đầu'},groom:{aspect:'3:4',label:'Ảnh chú rể'},bride:{aspect:'3:4',label:'Ảnh cô dâu'},thanks:{aspect:'3:4',label:'Ảnh cảm ơn'},album:{min:0,ideal:4,max:16}}},
    announce:{texts:{moiCuoi:'Thiệp báo hỷ'},drop:['lich-cuoi']},engagement:{texts:{moiCuoi:'Thiệp mời lễ ăn hỏi',ceremony:'Lễ ăn hỏi'},drop:[]},thankyou:{texts:{moiCuoi:'Thiệp cảm ơn'},drop:['loi-moi','lich-cuoi']},
    moment:{id:jade?'nghieng-am-tra':'mo-thiep-hy',verb:'unveil',verbLabel:'Nghiêng ấm, mở lời mời',trigger:'click',durationMs:620,reducedFallback:'instant-fade'},scenes});
}

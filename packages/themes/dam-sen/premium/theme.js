import { br, familyDetails } from '@sayhello/engine';
import base from '../theme.js';
import {defineTheme,wishForm,wishList,html,parts,mapUrl,rsvpForm,ambient,qrUrl,countdown} from '@sayhello/engine';

const lotus=()=>html`<svg class="flower" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true">
 <path d="M50 54Q24 32 50 4Q76 32 50 54M50 54Q16 53 15 15Q37 20 39 29M50 54Q84 53 85 15Q63 20 61 29M50 54Q16 64 2 31L19 34M50 54Q84 64 98 31L81 34"/>
</svg>`;

function initials(c){
  const pick=s=>Array.from(String(s||'').trim().split(/\s+/).pop()||'')[0]||'';
  return html`<div class="lotus-cipher" aria-hidden="true"><span>${pick(c.names.first)}</span><i>&amp;</i><span>${pick(c.names.second)}</span></div>`;
}

function curate(c){
  const slot=name=>c.data.images?.[name]?c.img(name):'';
  const portraits=(c.data.order==='bride-first'?['bride','groom']:['groom','bride']).map(slot);
  const all=[...new Set([slot('hero'),...c.album,...portraits,slot('thanks')].filter(Boolean))];
  const cover=all.shift()||'';
  const last=all.includes(slot('thanks'))?slot('thanks'):all.length>=3?all.at(-1):'';
  return {cover,last,album:all.filter(src=>src!==last)};
}

function calendarDay(date,lunar){
  const d=parts(date);
  if(!d)return '';
  const day=new Date(date.slice(0,10)+'T00:00:00Z');
  if(!Number.isFinite(day.getTime()))return '';
  const selected=(day.getUTCDay()+6)%7;
  const labels=['Hai','Ba','Tư','Năm','Sáu','Bảy','Chủ nhật'];
  return html`<div class="almanac">
    <div class="day"><span>${selected===6?'Chủ nhật':'Thứ '+labels[selected]}</span>
      <b>${d.dd}</b><span>${d.mm} · ${d.y}</span></div>
    <div class="week">${labels.map((label,i)=>{
      const cell=new Date(day);
      cell.setUTCDate(day.getUTCDate()+i-selected);
      return html`<div class="${i===selected?'chosen':''}"><small>${i===6?'CN':'T'+(i+2)}</small>
        <time datetime="${cell.toISOString().slice(0,10)}">${cell.getUTCDate()}</time></div>`;
    })}</div>
    ${lunar?html`<i>${lunar}</i>`:''}
  </div>`;
}

function giftsAtNight(c){
  return html`<div class="gifts">${lotus()}<h2>Mừng cưới</h2>
    <p>Sự hiện diện của quý khách là món quà quý nhất với hai gia đình.</p>
    <div class="lanterns">${c.accounts.map(a=>{
      const qr=qrUrl(a);
      const who=a.who||a.name||a.bank;
      return html`<details name="lotus-gift">
        <summary><span class="petals" aria-hidden="true">${[0,1,2,3,4].map(()=>html`<i></i>`)}</span>
          <span>${who}</span><small>Thông tin mừng cưới</small></summary>
        <div class="bank"><strong>${a.name}</strong>
          <p>${a.bank}</p><b>${a.number}</b>
          ${qr?html`<img data-sh="qr" src="${qr}" loading="lazy" width="180" height="180" alt="Mã QR của ${who}">`:''}
          ${a.number?html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>`:''}
        </div></details>`;
    })}</div></div>`;
}

function schedule(c){
  const d=parts(c.events[0].date);
  const same=d&&c.events.every(e=>e.date?.slice(0,10)===c.events[0].date.slice(0,10)&&e.lunar===c.events[0].lunar);
  return html`<div class="hours"><h2>Ngày chung đôi</h2>
    <div class="schedule-grid">
      <div class="schedule-lead">
        ${same?calendarDay(c.events[0].date,c.events[0].lunar):''}
        ${!c.announce&&c.kind!=='cam-on'?html`<div class="ds-cd">${countdown(c)}</div>`:''}
      </div>
      <div class="flow">${c.events.map((e,i)=>{
        const t=parts(e.date);
        const url=e.address||e.coords||e.venue?mapUrl({...e,label:e.venue}):'';
        return html`<article data-ev="${i}" class="${t&&Number(t.h)>=16?'late':'early'}">
          <header>${!same&&t?html`<small>${t.dd}/${t.mm}/${t.y}</small>`:''}
          ${t&&e.date.includes('T')&&!c.announce?html`<time>${t.h}:${t.mi}</time>`:''}</header>
          <div>${lotus()}<h3>${e.title}</h3><strong>${e.venue}</strong><p>${e.address}</p>
          ${!same?html`<i>${e.lunar}</i>`:''}
          ${url?html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường ↗</a>`:''}
          ${e.ics?html`<a href="${e.ics}" download="lich.ics">Lưu lịch</a>`:''}</div>
        </article>`;
      })}</div>
    </div></div>`;
}

function open(el,c){
  const cover=el.querySelector('.dawn');
  const times=[...cover.querySelectorAll('.dawn-dates time:not([hidden])')];
  const main=times.find(t=>t.dataset.main==='true')||times.at(-1);
  cover.querySelectorAll('.dawn-dates time').forEach(t=>{ t.hidden=t!==main; });
  const hourEl=cover.querySelector('.dawn-hour');
  if(hourEl&&main?.dataset.hour){
    hourEl.textContent=main.dataset.hour;
    hourEl.hidden=false;
  }
  const portrait=cover.querySelector('.lotus-portrait');
  const img=portrait?.querySelector('img');
  if(img){
    const fit=()=>portrait.classList.toggle('is-wide',img.naturalWidth>img.naturalHeight*1.15);
    if(img.complete)fit();
    else img.addEventListener('load',fit,{once:true});
  }
  ambient(c,{shape:'canh',count:10,size:.8,colors:['#e4a699','#f6d2b2']});
  let timer,done=false;
  function finish(){
    if(done)return;
    done=true;
    clearTimeout(timer);
    c.open();
  }
  const button=cover.querySelector('button[data-open]');
  button.onclick=()=>{
    if(c.reduced||timer)return finish();
    button.textContent='Xem ngay';
    cover.classList.add('opening');
    timer=setTimeout(finish,680);
  };
}

function dates(c){
  const showHour=!c.announce&&c.kind!=='bao-hy'&&c.kind!=='cam-on';
  return (c.events.length?c.events:[{date:c.date}]).map((e,i)=>{
    const d=parts(e.date);
    const hour=showHour&&d&&String(e.date||'').includes('T')?`${d.h}:${d.mi}`:'';
    return d?html`<time data-ev="${i}" data-main="${c.main===e}" data-hour="${hour}">${d.dd} · ${d.mm} · ${d.y}</time>`:'';
  });
}

function album(c){
  const list=curate(c).album;
  return html`<div class="album">
    <div class="album-head">${lotus()}<h2>${c.texts.albumTitle||'Ảnh cưới'}</h2></div>
    <div class="ds-reel" data-album-layout="editorial" tabindex="0" aria-label="Album ảnh cưới">
      ${list.map((src,i)=>{
        const caption=c.captions[c.album.indexOf(src)];
        return html`<figure class="ds-slide"><img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy">${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`;
      })}
    </div>
    ${list.length>1?html`
      <div class="ds-thumbs" data-no-zoom aria-label="Chọn ảnh cưới"></div>
      <div class="ds-nav" data-no-zoom>
        <button type="button" class="ds-prev" aria-label="Ảnh trước">‹</button>
        <output aria-live="polite">1 / ${list.length}</output>
        <button type="button" class="ds-next" aria-label="Ảnh sau">›</button>
      </div>`:''}
  </div>`;
}

function mountAlbum(el,ctx){
  const stage=el.querySelector('.ds-reel');
  const thumbsWrap=el.querySelector('.ds-thumbs');
  const slides=[...el.querySelectorAll('.ds-slide')];
  const out=el.querySelector('.ds-nav output');
  if(!stage||slides.length<2)return;
  const thumbs=slides.map((fig,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.setAttribute('aria-label','Xem ảnh '+(i+1));
    const srcImg=fig.querySelector('img');
    const thumb=document.createElement('img');
    thumb.src=srcImg.getAttribute('src');
    thumb.alt='';
    thumb.loading='lazy';
    thumb.draggable=false;
    btn.append(thumb);
    thumbsWrap.append(btn);
    return btn;
  });
  const ctrl=ctx.bindFilmstrip(stage,thumbsWrap,ctx);
  const {allSlides,n,loopable}=ctrl;
  let active=-1,activeDom=-1;
  const syncUI=(idx,domIdx=loopable?n+idx:idx)=>{
    const next=Math.max(0,Math.min(n-1,idx));
    if(next!==active){
      active=next;
      thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
      const sel=thumbs[active];
      if(sel&&thumbsWrap&&!thumbsWrap.classList.contains('dragging')){
        ctx.centerThumb?.(thumbsWrap, sel);
      }
      if(out)out.textContent=`${active+1} / ${n}`;
    }
    activeDom=domIdx;
    ctrl.syncClasses(domIdx);
  };
  const findNearestDom=()=>{
    const center=stage.scrollLeft+stage.clientWidth/2;
    let best=0,bestDist=Infinity;
    allSlides.forEach((fig,i)=>{
      const d=Math.abs(fig.offsetLeft+fig.offsetWidth/2-center);
      if(d<bestDist){ bestDist=d; best=i; }
    });
    return best;
  };
  const jumpTo=(idx,instant=false)=>{
    const targetIdx=((idx%n)+n)%n;
    let domIdx=loopable?n+targetIdx:targetIdx;
    if(loopable&&!instant&&activeDom>=0){
      const cands=[targetIdx,n+targetIdx,2*n+targetIdx];
      domIdx=cands.reduce((b,c)=>Math.abs(c-activeDom)<Math.abs(b-activeDom)?c:b,cands[1]);
    }
    const fig=allSlides[domIdx];
    const left=fig.offsetLeft-(stage.clientWidth-fig.offsetWidth)/2;
    stage.scrollTo({left:Math.max(0,left),behavior:ctx.reduced||instant?'instant':'smooth'});
    syncUI(targetIdx,domIdx);
  };
  ctrl.measureLoop();
  ctrl.setVisible(()=>{ const best=findNearestDom(); syncUI(best%n,best); });
  thumbs.forEach((b,i)=>b.addEventListener('click',()=>{ ctrl.pause(); jumpTo(i); }));
  el.querySelector('.ds-prev')?.addEventListener('click',()=>{ ctrl.pause(); jumpTo(active-1); });
  el.querySelector('.ds-next')?.addEventListener('click',()=>{ ctrl.pause(); jumpTo(active+1); });
  stage.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    ctrl.pause();
    jumpTo(active+(e.key==='ArrowRight'?1:-1));
  });
  jumpTo(0,true);
}

function family(c){
  return html`<div class="hai-nha"><h2>Hai gia đình</h2><div class="houses">
    ${c.families.map(f=>html`<article><h3>${f.side}</h3><p>${f.father}</p><p>${f.mother}</p>${familyDetails(f)}<small>${f.address}</small></article>`)}
  </div></div>`;
}

export default defineTheme({
  ...base,id:'dam-sen-v2',baseTheme:base.id,name:'Đầm Sen · Bình minh',
  tagline:'Khung ảnh cưới trên giấy sương mai, điểm nhành sen màu nước và dải album vuốt ngang.',
  moment:{...base.moment,id:'pond-ripple',verb:'tap',trigger:'tap',verbLabel:'Mở thiệp sớm mai',durationMs:680},
  fonts:'',topics:[],palettes:[],
  slots:{images:{...base.slots.images,hero:{label:'Ảnh bìa',aspect:'3:4'},thanks:{label:'Ảnh cuối thiệp',aspect:'3:4'}}},
  gateMs:380,touch:false,scenes:[
    {id:'bia',kind:'gate',mount:open,render:c=>{
      const {cover}=curate(c);
      const kicker=({'bao-hy':'Thiệp báo hỷ','an-hoi':'Thiệp mời lễ ăn hỏi','cam-on':'Lời cảm ơn'})[c.kind]||(c.announce?'Thiệp báo hỷ':c.texts.moiCuoi||'Thiệp mời thành hôn');
      const longPair=c.names.first.length+c.names.second.length>26;
      return html`<div class="dawn ${cover?'':'no-photo'}">
        <div class="dawn-card ${longPair?'long-pair':''}">
          <header class="dawn-head">
            ${lotus()}
            <small>${kicker}</small>
            <span class="dawn-hour" hidden></span>
          </header>
          <div class="dawn-stage water">
            <div class="lotus-portrait">
              ${cover?html`<img src="${cover}" alt="${c.names.pair}" fetchpriority="high">`:initials(c)}
            </div>
            <span class="lotus-sprig" aria-hidden="true"></span>
            <i aria-hidden="true"></i>
          </div>
          <div class="dawn-copy">
            <h1><span>${c.names.first}</span><em>&amp;</em><span>${c.names.second}</span></h1>
            <div class="dawn-dates">${dates(c)}</div>
            <p class="dawn-guest">${c.texts.inviteKicker||'Trân trọng kính mời'} <b>${c.guest('Quý khách')}</b></p>
            <button data-open type="button">Mở thiệp</button>
          </div>
        </div>
      </div>`;
    }},
    {id:'loi-moi',kind:'content',render:c=>html`<div class="invite">${lotus()}<small>${c.texts.inviteKicker}</small>
      <h2>${c.guest('Quý khách')}</h2><p>${c.kind?c.texts.inviteLine:'đến dự lễ thành hôn của'}</p>
      <h3>${c.names.firstFull}<em>&amp;</em>${c.names.secondFull}</h3>
      ${!c.announce&&c.kind!=='cam-on'&&c.events.length?html`<a href="#thoi-gian">Giờ lễ và đường đi ↓</a>`:''}</div>`},
    {id:'hai-nha',kind:'content',render:family,when:c=>c.families.length},
    {id:'thoi-gian',kind:'content',render:schedule,provides:['when','where','map'],when:c=>c.events.length},
    {id:'album',kind:'content',render:album,mount:mountAlbum,provides:['album'],when:c=>curate(c).album.length},
    {id:'xac-nhan',kind:'content',provides:['rsvp'],when:c=>c.has('rsvp'),render:c=>html`<div class="reply-wrap"><div class="reply">
      ${lotus()}<h2>Hồi âm</h2>${c.texts.rsvpLead?html`<p>${br(c.texts.rsvpLead)}</p>`:''}${rsvpForm(c,{eventLabel:e=>{
        const d=parts(e.date);
        return d&&e.date.includes('T')?html`<time>${d.h}:${d.mi}</time> ${e.title}`:e.title;
      }})}</div></div>`},
    {id:'mung-cuoi',kind:'content',provides:['gift'],when:c=>c.has('gift'),render:giftsAtNight,mount(el,c){
      for(const card of el.querySelectorAll('.lanterns details')){
        card.addEventListener('toggle',()=>{
          if(card.open&&card.getBoundingClientRect().bottom>innerHeight){
            card.scrollIntoView({block:'center',behavior:c.reduced?'instant':'smooth'});
          }
        });
      }
    }},
    {id:'loi-chuc',kind:'content',provides:['guestbook'],render:c=>html`<div class="book-wrap"><div class="book">
      <div class="ink">${lotus()}</div><i>Gửi ${c.names.pair}</i><h2>Sổ lời chúc</h2>
      ${wishForm(c)}${wishList(c)}</div></div>`,
      mount(el){
        const field=el.querySelector('textarea');
        if(!field)return;
        const update=()=>el.style.setProperty('--ink-length',String(Math.max(0,360-field.value.trim().length*9)));
        field.addEventListener('input',update);
        field.form?.addEventListener('reset',()=>setTimeout(update,0));
        update();
      }},
    {id:'cam-on',kind:'finale',render:c=>{
      const {last}=curate(c);
      return html`<div class="close">
        ${last?html`<figure class="close-photo"><img src="${last}" alt="${c.names.pair}" loading="lazy"></figure>`:html`<span class="lotus-end" aria-hidden="true"></span>`}
        <h2>Cảm ơn</h2>
        <p>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : html`Cảm ơn ${c.guest('quý khách')} ${c.texts.thanks}`}</p>
        <h3>${c.names.pair}</h3>
        ${lotus()}
      </div>`;
    }}
  ]});

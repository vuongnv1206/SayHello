import {html,br,countdown} from '@sayhello/engine';
import {seasonTheme,pictures,weddingDate} from '../../../standard-kit/src/season-scenes.js';
import {renderCouplePortraits,renderFamilies,renderEvents,renderGiftBlock,renderGuestbookBlock,renderRsvpBlock,gioCua} from '../../../standard-kit/src/helpers.js';

function heading(kicker,title,sub=''){
  return html`<header class="ln-heading ln-rise"><p class="ln-label">${kicker}</p><h2>${title}</h2>${sub?html`<p>${sub}</p>`:''}</header>`;
}
function navigation(c){
  const links=[
    ['loi-moi','Lời mời'],['doi-minh','Đôi mình'],['chuyen','Chuyện tình',c.sceneVisible('chuyen')],
    ['lich-le','Lịch lễ',!!(c.events.length||c.data.program)],['su-kien','Địa điểm',!!c.events.length],
    ['album','Album',c.sceneVisible('album')],['luu-but','Lời chúc',c.has('guestbook')],['rsvp','Hồi âm',c.has('rsvp')]
  ].filter(([, ,show=true])=>show);
  const bottom=[['doi-uyen-uong','Bìa','⌂'],['doi-minh','Đôi mình','♡'],
    c.sceneVisible('chuyen')?['chuyen','Chuyện','❦']:['loi-moi','Lời mời','❦'],
    c.main?['lich-le','Lịch lễ','◷']:['cam-on','Cảm ơn','✧'],
    c.has('rsvp')?['rsvp','Hồi âm','✉']:['loi-moi','Lời mời','✉']].filter(([id],i,all)=>all.findIndex(item=>item[0]===id)===i);
  return html`<div class="ln-top">
    <a class="ln-brand" href="#doi-uyen-uong">${c.names.pair}</a>
    <nav id="ln-menu" aria-label="Các phần thiệp">${links.map(([id,name])=>html`<a href="#${id}">${name}</a>`)}</nav>
    <button class="ln-toggle" type="button" aria-label="Mở mục lục" aria-controls="ln-menu" aria-expanded="false"><span></span><span></span></button>
  </div>
  <nav class="ln-mobile" style="--links:${bottom.length}" aria-label="Lối tắt">${bottom.map(([id,name,icon])=>html`<a href="#${id}"><span aria-hidden="true">${icon}</span>${name}</a>`)}</nav>`;
}
function hero(c){
  const {hero:src}=pictures(c);
  return html`${src?html`<img class="ln-photo${c.data.slug==='demo-lanna'?' ln-sunrise':''}" src="${src}" alt="${c.names.pair}" fetchpriority="high">`:''}
    <div class="ln-copy">
      <p>${c.invitation?.greeting||'Trân trọng mời'} ${c.guest()}</p>
      <h1>${c.names.first}<span><i>&amp;</i> ${c.names.second}</span></h1>
      <p class="ln-note">Hai trái tim · Một lời hẹn</p>
      <time>${weddingDate(c)}</time>
      ${c.main?.venue?html`<p>${c.main.venue}</p>`:''}
      <a class="ln-link" href="${c.has('rsvp')?'#rsvp':'#loi-moi'}">${c.has('rsvp')?'Xác nhận tham dự':'Đọc lời mời'} ↗</a>
    </div>${navigation(c)}`;
}
function mount(el,c){
  // Fixed controls stay outside the hero's stacking context and the reveal transforms.
  const top=document.querySelector('.ln-top'),mobile=document.querySelector('.ln-mobile');
  document.body.append(top,mobile);
  if(c.data.slug==='demo-lanna')document.querySelector('#album')?.classList.add('ln-demo');
  const quick=document.querySelector('.sh-quick-btn');
  if(quick){
    const label=quick.textContent;
    const narrow=matchMedia('(max-width:900px)');
    const resize=()=>{quick.textContent=narrow.matches?'ⓘ':label};
    quick.setAttribute('aria-label',label);
    quick.title=label;
    narrow.addEventListener('change',resize);
    resize();
  }
  const button=top.querySelector('button');
  function toggle(open){
    top.classList.toggle('ln-expanded',open);
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?'Đóng mục lục':'Mở mục lục');
  }
  button.onclick=()=>toggle(!top.classList.contains('ln-expanded'));
  document.addEventListener('click',e=>{if(!top.contains(e.target)||e.target.closest('a'))toggle(false)});
  top.addEventListener('focusout',e=>{if(e.relatedTarget&&!top.contains(e.relatedTarget))toggle(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&top.classList.contains('ln-expanded')){toggle(false);button.focus()}
  });
  const items=document.querySelectorAll('.ln-rise,.ln-portrait,.ss-ev');
  if(c.effectsOff||c.reduced||!window.IntersectionObserver)return;
  const watcher=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('ln-visible');watcher.unobserve(entry.target);
    }
  },{threshold:.1});
  items.forEach(node=>{node.classList.add('ln-watch');watcher.observe(node)});
  function sync(){
    if(c.reduced||c.effectsOff){
      watcher.disconnect();items.forEach(node=>node.classList.add('ln-visible'));
    }
  }
  c.on('effects',sync);c.on('motion',sync);
}
function invite(c){
  return html`<div class="ln-wrap ln-welcome">
    ${heading('Wedding invitation',c.invitation?'Ngày chung đôi':'Chung vui cùng chúng mình')}
    <div class="ln-letter ln-rise"><p>${c.invitation?.greeting||'Thân mời'} ${c.guest()} đến dự lễ cưới của ${c.names.first} và ${c.names.second}.</p>
      <p>${br(c.invitation?.ending||c.texts.letter||'Chúng mình rất mong được gặp bạn trong ngày thành hôn. Mời bạn đến dùng bữa và cùng hai gia đình nâng ly mừng ngày vui.')}</p>
      <div class="ln-sign">${c.names.pair}</div>
    </div></div>`;
}
function couple(c){
  const photos={};
  const {hero,thanks}=pictures(c);
  const used=new Set([hero,thanks,...c.album]);
  for(const slot of ['groom','bride']){
    const src=c.data.images?.[slot]?c.img(slot):'';
    if(src&&!used.has(src)){photos[slot]=src;used.add(src)}
  }
  return html`<div class="ln-wrap">${heading('Bride & Groom','Cô dâu và chú rể')}
    ${renderCouplePortraits(c,photos,'ln')}${renderFamilies(c,'ln')}</div>`;
}
function illustration(c,slot){
  const src=c.data.images?.[slot]?c.img(slot):'';
  if(!src||c.album.includes(src)||[pictures(c).hero,pictures(c).thanks].includes(src))return '';
  return html`<img class="ln-${slot} ln-rise" src="${src}" alt="${slot==='venue'?c.main?.venue||'Địa điểm':c.names.pair}" loading="lazy">`;
}
function story(c){
  return html`${illustration(c,'storyPhoto')}
    <div class="ln-story-card ln-rise"><p class="ln-label">Our Story</p><h2>Ngày mình gặp nhau</h2>
      ${c.story.map(item=>html`<p>${item.date||item.title?html`<strong>${[item.date,item.title].filter(Boolean).join(' · ')}</strong> `:''}${br(item.text)}</p>`)}
      <blockquote>${c.names.pair}</blockquote>
    </div>`;
}
function rows(input){
  return (input||'').split('\n').filter(line=>line.trim()).map(line=>line.split('|').map(v=>v.trim()));
}
function schedule(c){
  const program=rows(c.data.program);
  const entries=program.length?program:c.events.map(e=>[c.announce||c.kind==='cam-on'?'':gioCua(e.date),e.title,e.venue]);
  return html`<div class="ln-wrap">${heading('Wedding Day','Lịch trình ngày cưới',weddingDate(c))}
    <div class="ln-schedule">${entries.map(([time,title,...note])=>html`<article class="ln-rise">
      <time>${time}</time><i aria-hidden="true"></i><div><small>Wedding</small><h3>${title}</h3><p>${note.join(' · ')}</p></div>
    </article>`)}</div></div>`;
}
function details(c){
  const {tips,dressCode,dressColors=[]}=c.data;
  const colors=dressColors.filter(s=>/^#[a-f0-9]{6}$/i.test(s));
  return html`<div class="ln-wrap">
    ${dressCode||colors.length?html`<div class="ln-dress">
      ${heading('Dress Code','Trang phục dự tiệc',dressCode)}
      ${colors.length?html`<div class="ln-palette ln-rise">${colors.map(color=>html`<span role="img" aria-label="${color}" style="background:${color}"></span>`)}</div>`:''}
    </div>`:''}
    ${tips?html`<dl class="ln-tips ln-rise">${rows(tips).map(([label,...info])=>html`<div><dt>${label}</dt><dd>${info.join(' · ')}</dd></div>`)}</dl>`:''}
  </div>`;
}
function gallery(c){
  return html`${heading('Our Gallery','Khoảnh khắc bên nhau','Chạm vào ảnh để xem toàn màn hình')}
    <div class="ln-grid" data-album-layout="editorial">${pictures(c).album.map(({src,caption},i)=>html`<figure class="ln-rise">
      <img src="${src}" alt="${caption||'Ảnh cưới '+(i+1)}" loading="lazy">
      ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}</div>`;
}
function sections(s){
  return [
    {...s.invite,render:invite,mount},
    {...s.day,when:c=>!!c.main?.date&&c.has('countdown'),render:c=>html`<div class="ln-wrap ln-count">
      <div><p class="ln-label">Đếm ngược</p><h2>Until our day</h2><p>${weddingDate(c)}</p></div>${countdown(c)}</div>`},
    {id:'doi-minh',label:'Đôi mình',render:couple},
    {...s.story,render:story},
    {id:'lich-le',label:'Lịch lễ',when:c=>!!(c.events.length||c.data.program),render:schedule},
    {...s.events,when:c=>!!c.events.length,render:c=>html`${illustration(c,'venue')}<div class="ln-panel ln-rise">
      <p class="ln-label">The Venue</p><h2>${c.main?.venue||'Địa điểm'}</h2>${renderEvents(c,'ss')}</div>`},
    {...s.details,when:c=>!!(c.data.dressCode||c.data.dressColors?.length||c.data.tips),render:details},
    {...s.album,render:gallery,mount:undefined},s.note,
    {...s.reply,render:c=>html`<div class="ln-wrap ln-reply">${heading('R.S.V.P.',c.invitation&&c.voice==='trang-trong'?'Xác nhận tham dự':'Bạn sẽ đến chứ?',c.data.deadline)}
      <div class="ln-rise">${renderRsvpBlock(c,'ss')}</div></div>`},
    {...s.book,render:c=>html`<div class="ln-wrap">${heading('Digital Guestbook','Sổ lưu bút')}${renderGuestbookBlock(c,'ss')}</div>`},
    {...s.gift,render:c=>html`<div class="ln-wrap">${heading('Gift Registry','Mừng cưới')}${renderGiftBlock(c,'ss')}</div>`},
    {...s.end,render:c=>html`${pictures(c).thanks?html`<img class="ln-end${c.data.slug==='demo-lanna'?' ln-demo-end':''}" src="${pictures(c).thanks}" alt="${c.names.pair}" loading="lazy">`:''}
      <div class="ln-footer"><p>${c.names.first} <i>&amp;</i> ${c.names.second}</p><small>${c.texts.thanksCustom ? br(c.texts.thanksCustom) : 'Cảm ơn bạn đã đến chung vui cùng chúng mình.'}</small></div>`},
  ];
}
export default seasonTheme({
  id:'lanna',name:'Lanna · Nâu Trầm',tagline:'Ảnh đôi tràn trang, đường dệt vàng và những khoảng giấy màu kem.',
  fonts:'https://fonts.googleapis.com/css2?family=Lobster&family=Charmonman&family=Pridi:wght@300;400;500;600&family=Sarabun:wght@300;400;500;600;700&family=Bai+Jamjuree:wght@400;500;600;700&display=swap',
  colors:['#f4eddf','#7c5946','#3a281f'],hero,sections,autoReveal:false,
});

import base from './theme.js';
import { defineTheme, html, parts, mapUrl, ambient, rsvpForm, wishForm, wishList, qrUrl } from '@sayhello/engine';
function photo(src, alt = '') {
  return src ? html`<img src="${src}" alt="${alt}" loading="lazy">` : '';
}

function dates(ctx) {
  return ctx.events.map((e,i) => {
    const d = parts(e.date);
    return d ? html`<time data-ev="${i}" data-main="${e === ctx.main}">${d.dd} · ${d.mm} · ${d.y}</time>` : '';
  });
}


function painting(id, label) {
  return html`<div class="paint ${id}" role="img" aria-label="${label}"><i></i><i></i></div>`;
}


function scene(id, render, provides=[], when) {
  return {id,kind:'content',provides,when,render:c=>html`<div class="${id}">${render(c)}</div>`};
}
const family = scene('hai-nha', ctx => html`
      <h2>Hai gia đình</h2>
      <div class="houses">${ctx.families.map(f => html`<article><h3>${f.side}</h3><p>${f.father}</p><p>${f.mother}</p><small>${f.address}</small></article>`)}</div>`, [], ctx => ctx.families.length);
const album = scene('album', ctx => html`<h2>${ctx.texts.albumTitle || 'Ảnh cưới'}</h2>
      <div class="prints" data-album-layout="editorial">${[...new Set(ctx.album)].map(src => {
        const caption = ctx.captions[ctx.album.indexOf(src)];
        return html`<figure>${photo(src,caption || 'Ảnh cưới')}${caption ? html`<figcaption>${caption}</figcaption>` : ''}</figure>`;
      })}</div>`, ['album'],ctx => ctx.album.length);
const [reply,gift,wishes]=[
scene('xac-nhan',ctx => html`<h2>${ctx.texts.rsvpTitle || 'Hồi âm'}</h2>${rsvpForm(ctx,{eventLabel:e=>{
      const d=parts(e.date);
      return d && e.date.includes('T') && !ctx.announce ? html`${e.title}<time>${d.h}:${d.mi}</time>` : e.title;
    }})}`,['rsvp'],ctx => ctx.has('rsvp')),
    scene('mung-cuoi',ctx => html`<h2>Mừng cưới</h2>${ctx.accounts.map(a => html`<details><summary>${a.who || a.name || a.bank}</summary>
      <p>${[a.bank,a.number].filter(Boolean).join(' · ')}</p><p>${a.name}</p>
      ${photo(qrUrl(a),'Mã QR mừng cưới')}
      ${a.number ? html`<button type="button" data-sh="copy" data-copy="${a.number}">Chép số tài khoản</button>` : ''}</details>`)}`,['gift'],ctx => ctx.has('gift')),
    scene('loi-chuc',ctx => html`<h2>Sổ lời chúc</h2>${wishForm(ctx)}${wishList(ctx)}`,['guestbook']),
];
export default defineTheme({
  ...base, id:'son-mai-vip', baseTheme:base.id, name:'Sơn Mài · VIP',
  tagline:'Dưới trăng vàng, đôi uyên ương và những cánh hạc nối lời mời trên nền son.',
  moment:{...base.moment,id:'lacquer-moon',verb:'tap',trigger:'tap',verbLabel:'Mở tranh dưới trăng',durationMs:850},
  fonts:'',topics:[],palettes:[],
  slots:{images:{...base.slots.images,hero:{aspect:'3:4',label:'Ảnh bìa thay tranh đôi dưới trăng'}}},
   touch:false, gateMs:420, scenes:[
    {id:"bia",kind:"gate", render:c=>html`<div class="front">
      <small>${c.texts.moiCuoi}</small>
      ${c.data.images?.hero ? html`<div class="portrait"><img src="${c.img('hero')}" alt="${c.names.pair}" fetchpriority="high"></div>` : painting('moon','Đôi uyên ương dưới vầng trăng dát vàng')}
      <div class="inscription"><h1>${c.names.first} <em>&amp;</em> ${c.names.second}</h1>
      ${dates(c)}<p>Kính mời · ${c.guest('Quý khách')}</p>
      <button data-open type="button">Mở thiệp</button></div></div>`,
      mount(el,c){
        ambient(c,{shape:'canh',count:5,size:0.65,colors:['#e7b052','#ffde91']});
        const front=el.querySelector('.front');

        const times=[...front.querySelectorAll('time:not([hidden])')];
        const main=times.find(t=>t.dataset.main==='true') || times[0];
        times.forEach(t=>t.hidden=t!==main);
        front.querySelector('button').addEventListener('click',()=>{
          if(c.reduced) return c.open();
          front.classList.add('opening');
          setTimeout(c.open,850);
        },{once:true});
      }},
    {id:"loi-moi",kind:"content",render:c=>html`<div class="oath">
      <small>${c.texts.inviteKicker}</small><h2>${c.guest('Quý khách')}</h2>
      <p>${c.texts.inviteLine}</p>
      ${couple(c)}

      ${!c.announce && c.kind!=='cam-on' && c.events.length ? html`<a href="#thoi-gian">Ngày giờ &amp; địa điểm ↓</a>` : ''}
      </div>${painting('birds','Đôi hạc qua sông lúc chiều tà')}`},
    family, {id:'thoi-gian',kind:'content',provides:['when','where','map'],when:c=>c.events.length,render:programme}, album,
    {...reply,render:c=>html`${painting('fish','Song ngư giữa sen vàng')}${reply.render(c)}`},
    {...gift,render:c=>html`<div class="gifts">${gift.render(c)}</div>`},
    {...wishes,render:c=>html`<div class="letter"><div class="dedication">Gửi ${c.names.pair}</div>${wishes.render(c)}</div>`},
    {id:"cam-on",kind:"finale",render:c=>html`${c.data.images?.thanks && c.img('thanks')!==c.img('hero') ? html`<img class="last-photo" src="${c.img('thanks')}" alt="${c.names.pair}">` : painting('lake','Hai người bên hồ dưới tán mai')}<div class="farewell">
      <h2>Cảm ơn</h2><p>${c.texts.thanksCustom || html`Cảm ơn ${c.guest('quý khách')} ${c.texts.thanks}`}</p>
      <h3>${c.names.pair}</h3></div>`}
  ]});

function programme(c) {
  const first=c.events[0];
  const day=parts(first.date);
  const same=day && c.events.every(e=>e.date?.slice(0,10)===first.date.slice(0,10) && e.lunar===first.lunar);
  return html`<div class="bridge"></div><div class="suite panel thoi-gian">
    <h2>${c.texts.eventsTitle || 'Ngày hẹn'}</h2>
    ${same ? html`${week(first.date)}<div class="stamp"><span>Tháng ${day.mm}</span><b>${day.dd}</b><span>Năm ${day.y}</span></div>
      <p class="lunar">${first.lunar}</p>` : ''}
    <div class="route">${c.events.map((e,i)=>{
      const d=parts(e.date);
      const url=e.address || e.venue || e.coords ? mapUrl({...e,label:e.venue}) : '';
      return html`<article data-ev="${i}">
        <header>${!same && d ? html`<small>${d.dd}/${d.mm}/${d.y}</small>` : ''}
        ${d && e.date.includes('T') && !c.announce && c.kind!=='cam-on' ? html`<b>${d.h}:${d.mi}</b>` : ''}</header>
        <div><h3>${e.title}</h3>${!same ? html`<p>${e.lunar}</p>` : ''}
        <strong>${e.venue}</strong><p>${e.address}</p>
        ${url ? html`<a href="${url}" target="_blank" rel="noopener">Chỉ đường ↗</a>` : ''}
        ${e.ics && !c.announce ? html`<a href="${e.ics}" download="lich.ics">Lưu lịch</a>` : ''}</div>
      </article>`;
    })}</div></div>`;
}

function couple(c) {
  const roles=c.data.order==='bride-first'?['bride','groom']:['groom','bride'];
  const names=[c.names.firstFull,c.names.secondFull];
  if(!roles.every(role=>c.data.images?.[role]) || c.img('bride')===c.img('groom'))
    return html`<h3>${names[0]}<em>&amp;</em>${names[1]}</h3>`;
  return html`<div class="duet">${roles.map((role,i)=>html`<figure>
    <img src="${c.img(role)}" alt="${names[i]}">
    <figcaption>${names[i]}</figcaption></figure>`)}</div>`;
}

function week(date) {
  const value=new Date(date.slice(0,10)+'T00:00:00Z');
  if(!Number.isFinite(value.getTime())) return '';
  const days=['T2','T3','T4','T5','T6','T7','CN'];
  const selected=(value.getUTCDay()+6)%7;
  return html`<div class="week" aria-label="Tuần lễ cưới">${days.map((name,i)=>{
    const d=new Date(value);
    d.setUTCDate(d.getUTCDate()+i-selected);
    return html`<span class="${i===selected?'wedding':''}">${name}<b>${d.getUTCDate()}</b></span>`;
  })}</div>`;
}

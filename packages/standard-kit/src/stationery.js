import {html,parts,br} from '@sayhello/engine';
import {ngayDu,gioCua,bindReplyDialog} from './helpers.js';


const duration=2450;
export function stationery(art,liner=art){
  return {cover:c=>cover(c,art),invitation:c=>invitation(c,art,liner),stays:c=>stays(c,art)};
}
function cover(c,art) {
  const when=c.main&&parts(c.main.date)?ngayDu(parts(c.main.date)):'';
  return html`<div class="bf-cover">
    <div class="bf-face">
      ${art()}
      <p class="bf-face-kicker">Trân trọng kính mời</p>
      <h1 class="bf-face-names"><span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span></h1>
      ${when?html`<p class="bf-face-date">${when}</p>`:''}
      <p class="bf-face-hint">Chạm để mở thiệp</p>
    </div>
    <button type="button" data-open data-ritual aria-label="Mở thiệp"></button>
    <button type="button" data-skip>Bỏ qua</button>
  </div>`;
}

function card(c,art) {
  const long=Math.max(c.names.first.length,c.names.second.length)>13;
  return html`<div class="bf-invitation${long?' bf-long':''}">
    ${art(true)}
    <div class="bf-copy">
      <h1 class="bf-names"><span>${c.names.first}</span><i>&amp;</i><span>${c.names.second}</span></h1>
      <div class="bf-print">
        <p>Trân trọng kính mời<br>${c.guest()}</p>
        ${c.events.map((e,i)=>html`<div data-ev="${i}" class="bf-date ${e===c.main?'is-main':''}">
          <p>${parts(e.date)?ngayDu(parts(e.date)):''}</p>
          ${!c.announce&&c.kind!=='cam-on'?html`<p>${gioCua(e.date)}</p>`:''}
          <p>${e.venue}</p>
        </div>`)}
        <em>${c.texts.ceremony||'Lễ thành hôn'}</em>
      </div>
    </div>
  </div>`;
}

function invitation(c,art,liner) {
  return html`<div class="bf-stage">
    <div class="bf-ribbon" aria-hidden="true"></div>
    <div class="bf-set">
      <div class="bf-mail" aria-hidden="true">
        <div class="bf-lid"><div class="bf-silk">${liner()}</div></div>
      </div>
      ${card(c,art)}
      <div class="bf-pocket" aria-hidden="true"></div>
      <div class="bf-flap" aria-hidden="true"></div>
    </div>
    <button type="button" class="bf-replay" aria-label="Xem lại mở thiệp" title="Xem lại mở thiệp" hidden>↻</button>
  </div>
  <div class="bf-intro">
    <h2>${c.texts.ceremony||'Ngày chúng mình thành đôi'}</h2>
    <p>Kính gửi ${c.guest()}</p>
    ${c.has('rsvp')?html`<div class="bf-answers">
      <button type="button" data-answer="Có">Sẽ tham dự</button>
      <button type="button" data-answer="Không">Xin phép vắng</button>
    </div>
    <dialog aria-label="Xác nhận tham dự"><button type="button" aria-label="Đóng">×</button><h2>Hồi âm</h2></dialog>`:''}
    <p class="bf-label">Lời mời từ</p>
    <p>${c.names.firstFull} &amp; ${c.names.secondFull}</p>
    <p class="bf-letter">${br(c.texts.letter||(c.kind==='cam-on'?'Cảm ơn bạn đã cùng chúng mình lưu lại những khoảnh khắc đáng nhớ.':c.announce?'Chúng mình xin được báo tin vui đến bạn.':'')||"Chúng mình mong được cùng bạn nâng ly, kể nhau nghe những câu chuyện cũ và lưu lại một kỷ niệm mới trong ngày thành hôn.")}</p>
  </div>
  ${c.has('guestbook')?html`<nav class="bf-tabs" aria-label="Trong thiệp"><a href="#su-kien">Lịch cưới</a><a href="#luu-but">Lời chúc</a></nav>`: ''}`;
}

// The original card stays in the first scene. The gate only intercepts taps during playback.
export function mountCover(el,c) {
  const scene=c.scene('loi-moi');
  const stage=scene.querySelector('.bf-stage');
  const replay=stage.querySelector('.bf-replay');
  const tabs=scene.querySelector('.bf-tabs');
  if(tabs) {
    scene.after(tabs);
    const wishes=c.scene('luu-but');
    let selected;
    const mark=()=>{
      const active=wishes.getBoundingClientRect().top<innerHeight/2?1:0;
      if(selected===active) return;
      selected=active;
      [...tabs.children].forEach((a,i)=>a.setAttribute('aria-current',i===active?'location':'false'));
    };
    window.addEventListener('scroll',mark,{passive:true});
    mark();
  }
  let timer;
  const finish=()=>{
    clearTimeout(timer);
    stage.classList.remove('bf-playing');
    el.hidden=true;
    if(!c.opened) c.open();
  };
  const play=()=>{
    if(c.reduced) return finish();
    if(stage.classList.contains('bf-playing')) return finish();
    stage.classList.add('bf-playing');
    el.querySelector('.bf-cover').classList.add('bf-opening');
    timer=setTimeout(finish,duration);
  };
  const update=()=>{
    replay.hidden=c.reduced;
    if(replay.hidden) finish();
  };
  el.querySelector('[data-skip]').onclick=finish;
  el.querySelector('[data-open]').onclick=play;
  replay.onclick=play;
  c.on('motion',update);
  c.on('open',({instant})=>{if(instant)finish();});
  const choices=scene.querySelector('.bf-answers');
  if(choices) bindReplyDialog(scene,c,choices);
  requestAnimationFrame(()=>{
    update();
  });
}

function stay(line,art) {
  const [name,info,link]=line.split('|').map(s=>s.trim());
  let href='';
  if(link) {
    try {
      const url=new URL(link);
      if(url.protocol==='https:'&&!url.username&&!url.password) href=url.href;
    } catch { /* Keep the address even when a link is invalid. */ }
  }
  return html`<article>
    <div class="bf-medallion" aria-hidden="true">${art()}</div>
    <div><h3>${name}</h3><p>${info||''}</p>
      ${href?html`<a class="bf-link" href="${href}" target="_blank" rel="noopener noreferrer">Xem nơi ở ↗</a>`:''}
    </div>
  </article>`;
}

function stays(c,art) {
  const lines=c.data.stays.split('\n').filter(Boolean);
  return html`<h2>Nơi lưu trú</h2>
    <div class="bf-stays" tabindex="0" role="region" aria-label="Gợi ý lưu trú">${lines.map(line=>stay(line,art))}</div>
    ${lines.length>1?html`<div class="bf-dots">${lines.map((_,i)=>html`<button type="button" aria-label="Nơi ở ${i+1}"></button>`)}</div>`:''}`;
}

export function mountStays(el,c) {
  const track=el.querySelector('.bf-stays');
  const dots=[...el.querySelectorAll('.bf-dots button')];
  if(!dots.length) return;
  function sync() {
    const middle=track.scrollLeft+track.clientWidth/2;
    dots.forEach((dot,i)=>{
      const item=track.children[i];
      dot.setAttribute('aria-current',String(Math.abs(item.offsetLeft+item.offsetWidth/2-middle)<item.offsetWidth/2+8));
    });
  }
  dots.forEach((button,i)=>button.onclick=()=>{
    const item=track.children[i];
    track.scrollTo({left:item.offsetLeft-(track.clientWidth-item.offsetWidth)/2,behavior:c.reduced||c.effectsOff?'instant':'smooth'});
  });
  track.addEventListener('scroll',sync,{passive:true});
  sync();
}

export function travel(c) {
  return html`<h2>Đường đến tiệc</h2>${c.data.travel.split('\n').filter(Boolean).map(row=>{
    const [name,...details]=row.split('|');
    return html`<article><h3>${name}</h3>${details.length?html`<p>${details.join(' · ')}</p>`:''}</article>`;
  })}`;
}

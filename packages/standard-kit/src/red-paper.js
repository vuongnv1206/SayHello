import {html,br,reveal} from '@sayhello/engine';
import {renderCouplePortraits,renderFamilies} from './helpers.js';
import {pictures} from './season-scenes.js';

function portraits(c,seam){
  const {hero,thanks}=pictures(c);
  const seen=new Set([hero,thanks,...c.album]);
  const people={};
  for(const role of ['groom','bride']){
    const src=c.data.images?.[role]?c.img(role):'';
    if(src&&!seen.has(src)){people[role]=src;seen.add(src);}
  }
  return html`${seam()}<h2>Đôi uyên ương</h2>${renderCouplePortraits(c,people,'gs')}`;
}
function lines(value){
  return (value||'').split('\n').map(row=>row.split('|').map(s=>s.trim()).filter(Boolean)).filter(row=>row.length);
}

export function redPaperSections(s,seam,closing){
  return [
    {...s.invite,mount(el,c){
      reveal(c,'.gs-seam,.gs-portrait,.ss-fams article,#lich-trinh li,.sh-scene h2:not(#cam-on h2)',{step:75,classes:['gs-wait','gs-visible']});
    },render:c=>html`${seam()}<h2>Trân trọng kính mời</h2><p class="gs-script">${c.guest()}</p>
      <p>${br(c.texts.letter||'Đến chung vui cùng chúng mình và hai gia đình trong ngày thành hôn.')}</p>`},
    {id:'gia-dinh',label:'Hai gia đình',when:c=>!!c.families?.length,render:c=>html`${seam()}<h2>Hai gia đình</h2>${renderFamilies(c,'ss')}`},
    {id:'doi-minh',label:'Đôi uyên ương',render:c=>portraits(c,seam)},
    s.story,s.day,{...s.events,when:c=>c.events.length>0},
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!lines(c.data.program).length,render:c=>html`${seam()}<h2>Lịch trình</h2>
      <ol>${lines(c.data.program).map(([key,...detail])=>html`<li><strong>${key}</strong>${detail.join(' · ')}</li>`)}</ol>`},
    s.album,s.note,s.reply,s.gift,s.book,
    {id:'luu-y',label:'Điều cần biết',when:c=>!!lines(c.data.tips).length,render:c=>html`${seam()}<h2>Điều cần biết</h2>
      ${lines(c.data.tips).map(([key,...detail])=>detail.length?html`<details><summary>${key}</summary><p>${detail.join(' · ')}</p></details>`:html`<p>${key}</p>`)}`},
    {...s.end,render:closing}
  ];
}

export function doubleHappiness(){
  return html`<svg viewBox="0 0 82 72" fill="none" stroke="currentColor" stroke-width="3">
      ${[0,38].map(x=>html`<path transform="translate(${x})" d="M22 3V17M4 9H40M9 16H35M10 22H34V32H10ZM15 33L19 41M30 33L26 41M9 48H35V65H9Z"/>`)}
      <path d="M2 41H80"/>
    </svg>`;
}

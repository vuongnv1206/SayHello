import {html,countdown} from '@sayhello/engine';
import {seasonTheme,pictures,portraits,weddingDate} from '../../../standard-kit/src/season-scenes.js';

function branch(){
  return html`<svg viewBox="0 0 170 170" width="170" height="170" aria-hidden="true">
    <path d="M6 5Q76 10 151 66M6 5Q6 91 57 154M6 5Q27 44 80 81" stroke="#556b45" fill="none" stroke-width="2"/>
    ${[[6,6,6],[6,6,78],[16,22,35]].map(([x,y,r],i)=>html`<g transform="translate(${x} ${y}) rotate(${r}) scale(${i===2?.58:1})">
      ${[0,1,2,3,4,5,6].map(j=>html`<g transform="translate(${14+j*17} ${j*j*.96}) rotate(${j*6+(j%2?32:-48)})">
        <path d="M0 0Q6-16 34-3Q18 10 0 0" fill="${['#759069','#465f42','#97a67b'][j%3]}"/>
        <path d="M0 0L28-3" stroke="#dce1b8" stroke-width=".8"/></g>`)}
    </g>`)}
    ${[0,1,2,3,4].map(i=>html`<ellipse rx="6" ry="11" fill="#fffdf7" stroke="#d6c49d" cx="32" cy="19" transform="rotate(${72*i} 32 29)"/>`)}
    <circle cx="32" cy="29" r="5" fill="#c5a880"/>
  </svg>`;
}
function sprig(){return html`<span class="eg-mark">${branch()}</span>`}
function hero(c){
  const {hero}=pictures(c);
  return html`<div class="eg-arch">${branch()}${branch()}
    ${hero?html`<div class="eg-frame"><img src="${hero}" alt="${c.names.pair}" fetchpriority="high"></div>`:''}
    <div class="eg-card">
      <small>We're Getting Married</small>
      <h1>${c.names.pair}</h1>
      <p>${weddingDate(c)}${c.main?.venue?html`<br>${c.main.venue}`:''}</p>
      ${c.main?.date&&c.has('countdown')?countdown(c):''}
    </div>
  </div>`;
}
function agenda(c){
  return html`<h2>Lịch trình</h2><ol>${c.data.program.split('\n').filter(line=>line.trim()).map(line=>html`<li>${line}</li>`)}</ol>`;
}
export default seasonTheme({
  id:'ecardgarden',name:'eCard Botanical',tagline:'Khung vòm xanh lá, lịch trình dọc và những nhành hoa trắng.',
  colors:['#f6f2e8','#526b55','#304331'],mark:sprig,hero,
  sections:s=>[
    s.invite,{id:'doi-minh',label:'Đôi uyên ương',render:c=>portraits(c,sprig,'eg')},
    s.story,{...s.day,render:c=>s.day.render({...c,has:key=>key!=='countdown'&&c.has(key)})},
    {id:'lich-trinh',label:'Lịch trình',when:c=>!!c.data.program,render:agenda},
    s.album,s.events,{...s.details,when:c=>s.details.when({...c,data:{...c.data,program:''}}),
      render:c=>s.details.render({...c,data:{...c.data,program:''}})},
    s.note,s.reply,s.book,s.gift,{...s.end,render:c=>html`${branch()}${branch()}${s.end.render(c)}`}
  ],
});

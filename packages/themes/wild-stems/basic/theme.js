import {html} from '@sayhello/engine';
import {paperInvitation} from '../../../standard-kit/src/paper-invitation.js';

const inks=['#89749b','#cb9187','#a16658','#ae98ae'];
function sprig(x,y,rotation,ink,scale){
  const bloom=(x,y,r)=>html`<g transform="translate(${x} ${y}) rotate(${r})">
    <path d="M-2 1Q-10-1-9-7Q-5-9-3-6Q-5-14 1-11Q6-11 4-6Q9-10 10-4Q10 0 3 2L1 6Z" fill="${inks[ink]}" opacity=".76"/>
    <path d="M0 4Q-2-4-7-6M0 4L1-9M1 3Q3-3 8-4" fill="none" stroke="${inks[ink]}" stroke-width=".7"/>
    <path d="M-5 0L0 6 6 1 2 1 1-2 0 2Z" fill="#586341"/>
    <circle r="1.5" fill="#cfad62"/>
  </g>`;
  return html`<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">
    <path d="M0 0Q-5-39 6-74M-1-16Q-3-46-21-51M0-26Q6-48 19-55" stroke="#626c44" stroke-width="1.1" fill="none"/>
    <path d="M-2-11Q-14-20-11-33Q-3-27-2-11M-1-23Q4-37 14-37Q10-25-1-23M3-55Q-6-69-15-66Q-9-57 3-55M4-58Q19-62 15-72Q5-65 4-58" fill="#758050" opacity=".83"/>
    ${bloom(7,-77,10)}${bloom(-23,-54,-52)}${bloom(22,-58,33)}
  </g>`;
}
function stems(full){
  if(!full)return html`<svg class="bf-sprig" viewBox="-44 -100 88 110" aria-hidden="true">${sprig(-9,0,12,0,1)}${sprig(5,0,-25,1,.8)}</svg>`;
  const border=[[30,42,-45,2,.76],[117,23,-14,1,.68],[254,71,-70,3,1.12],[369,96,-23,0,.94],[47,139,34,1,.78],[59,280,-27,0,.82],[351,344,9,1,.85],[357,185,-25,2,.5],[22,361,-41,3,.75],[75,450,-28,2,.8],[330,464,24,0,.75],[378,430,33,1,.93],[147,520,-70,1,.84],[246,544,-24,0,.82],[36,560,-4,3,.94],[360,555,15,2,1]];
  return html`<svg class="ws-border" viewBox="0 0 400 560" aria-hidden="true">${border.map(args=>sprig(...args))}</svg>`;
}
function liner(){
  return html`<svg viewBox="0 0 480 260" aria-hidden="true">
    ${[0,1,2].map(row=>[0,1,2,3,4,5].map(col=>sprig(
      32+col*82+row%2*22,80+row*86,(row+col)%2?25:-20,(col+row)%4,.9
    )))}
  </svg>`;
}
export default paperInvitation({
  id:'wild-stems',name:'Wild Stems',art:stems,liner,
  tagline:'Những nhành hoa nhỏ trên giấy trắng, mở giữa nền vải lanh.',
  topics:[{id:'linen',name:'Hoa dại · Vải lanh',themeColor:'#eeebdf',swatch:['#eeebdf','#867491','#50543e']}],
  fx:{
    touch:{mode:'dust',shape:'tron',colors:['#89749b','#cb9187','#758050']},
    strokeDraw:true,
    depth:true,
    closingRitual:{kind:'bloom',label:'Gửi lời chúc hoa nở',hint:'Nhấn giữ để thắp nhành hoa lưu niệm',done:'Nhành hoa dại đã nở rộ cùng lời chúc của bạn.',duration:750},
  },
});

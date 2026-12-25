import {html} from '@sayhello/engine';
import {paperInvitation} from '../../../standard-kit/src/paper-invitation.js';

const blues=['#89aeca','#a7c5df','#6793b6','#aecddb','#739cbd'];
function cascade(x,y,length){
  const petals=Array.from({length:Math.ceil(length/3)},(_,i)=>{
    const t=i*3/length,side=i%2?1:-1;
    return html`<path transform="translate(${side*(2+i*7%5)*(1-t)} ${i*3}) rotate(${side*(i*17%38-8)}) scale(${1.1-.68*t})"
      d="M0 0C-7-4-11 1-6 5Q-7 10 0 8Q5 12 8 5Q11-1 4-3Z" fill="${blues[(x+i*3)%5]}" opacity="${.55+(i%4)*.09}"/>`;
  });
  return html`<g transform="translate(${x} ${y})"><path d="M0 0v${length}" stroke="#708666" stroke-width=".75"/>${petals}</g>`;
}
function leaves(x,y,angle){
  return html`<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="M0 0Q4 12 0 46" stroke="#798338" fill="none"/>
    ${Array.from({length:10},(_,i)=>html`<path fill="${['#a8ac34','#c3b749','#8c9b37','#d5c451'][i%4]}" opacity=".83"
       transform="translate(2 ${i*4}) scale(${i%2?1:-1} 1)" d="M0 0Q13 1 10 16Q4 14 0 0"/>`)}
  </g>`;
}
function canopy(full){
  if(!full)return html`<svg class="bf-sprig" viewBox="0 0 90 126" aria-hidden="true">${leaves(39,0,-20)}${cascade(31,7,110)}${cascade(65,31,71)}</svg>`;
  return html`<svg class="wc-bough" viewBox="0 0 400 142" aria-hidden="true">
    ${[[5,12,68],[43,27,51],[62,32,93],[84,15,42],[185,13,47],[243,29,43],[271,25,70],[321,21,36],[359,22,57],[387,16,80],[401,2,69]].map(a=>cascade(...a))}
    <g fill="none" stroke="#473626" stroke-linecap="round">
      <path d="M-7 12Q40 42 103 20T247 33Q314 47 358-5M69-6Q77 15 107 21M196 22Q234 15 255-4" stroke-width="3.8"/>
      <path d="M-8 60Q29 28 41-5M102 21L72 46 51 55M120 20Q170 30 180-9M212 29L223 58M300 37Q346 22 408 39M306-7Q293 20 331 25" stroke-width="1.8"/>
    </g>
    ${[[10,13,-26],[92,15,29],[140,-16,-24],[166,16,-31],[227,24,14],[259,-18,-21],[294,30,-16],[342,13,28],[375,-11,17]].map(a=>leaves(...a))}
  </svg>`;
}
export default paperInvitation({
  id:'wisteria-canopy',name:'Wisteria Canopy',art:canopy,canopyArt:canopy,
  tagline:'Hoa tử đằng xanh rủ trên giấy ngà, đặt trên mặt gỗ ấm.',
  topics:[{id:'wisteria',name:'Tử đằng · Gỗ mật',themeColor:'#efe8da',swatch:['#efe8da','#769cbe','#704727']}],
});

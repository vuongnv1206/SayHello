import {html} from '@sayhello/engine';

const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i));
function flower(x,y,r){
  return html`<g transform="translate(${x} ${y}) scale(${r/10})">
    ${repeat(8,i=>html`<path pathLength="1" transform="rotate(${45*i})" d="M0 -1Q-4 -6 0 -10Q4 -6 0 -1Z"/>`)}
    <circle r="2" fill="currentColor"/>
  </g>`;
}

function dome(x,y,scale){
  return html`<g transform="translate(${x} ${y}) scale(${scale})">
    <path pathLength="1" d="M-25 0C-42 -25 -9 -29 0 -44C9 -29 42 -25 25 0ZM-28 0H28V4H-28ZM0 -44V-57M-4 -47H4"/>
    <circle cy="-51" r="1.7"/>
    <g stroke-width=".55">${[-20,-10,0,10,20].map(n=>html`<path pathLength="1" d="M0 -43Q${n*1.65} -18 ${n} 0"/>`)}
      <path pathLength="1" d="M-24 -2Q-18 -14 -12 -2Q-6 -14 0 -2Q6 -14 12 -2Q18 -14 24 -2"/>
    </g></g>`;
}
function arcade(x,y,count,width,height){
 return html`<g transform="translate(${x} ${y})">
  ${repeat(count,i=>html`<g transform="translate(${i*width} 0) scale(${width/20} ${height/32})">
   <path pathLength="1" d="M0 32V0H20V32M2 32V15Q0 10 5 10Q4 7 10 4Q16 7 15 10Q20 10 18 15V32M0 17H3M17 17H20M0 29H3M17 29H20"/>
   <path pathLength="1" d="M5 31V15Q5 12 10 9Q15 12 15 15V31Z" fill="currentColor" fill-opacity=".12" stroke-width=".6"/>
  </g>`)}
 </g>`;
}
function tower(x,y,s){
 return html`<g transform="translate(${x} ${y}) scale(${s})">
  ${dome(0,-80,.31)}
  <path pathLength="1" d="M-8 -79V-61H8V-79M-4 -61L-7 0H7L4 -61M-10 -61H10L5 -56H-5ZM-8 -33H8V-29H-8ZM-10 0H10M-3 -79V-61M3 -79V-61M0 -56V0"/>
 </g>`;
}
function palace(kind){
 if(kind===2)return html`<g>
  ${tower(38,144,.95)}${tower(282,144,.95)}
  ${repeat(5,i=>html`<path pathLength="1" d="M${40+i*48} 144q24 -65 48 0"/>`)}
  <path pathLength="1" d="M38 105H282M38 110H282M38 100H282"/>
  ${repeat(30,i=>html`<path pathLength="1" d="M${44+i*8} 100v5"/>`)}
  ${dome(160,74,.72)}${arcade(130,77,3,20,23)}
 </g>`;
 const grand=kind===1;
 return html`<g>
  ${[28,292].map(x=>tower(x,144,grand?1.25:.83))}
  ${[48,212].map(x=>html`<g>
    ${dome(x+30,grand?85:94,grand ? .77 : .45)}
    ${arcade(x,grand?88:96,3,20,grand?56:48)}
    <path pathLength="1" d="M${x-4} 101h68M${x-3} 105h66"/>
  </g>`)}
  ${grand?dome(160,65,1.08):html`<path pathLength="1" d="M104 83L160 52L216 83ZM117 76L160 60L203 76ZM160 52V35M155 40H165"/>${flower(160,70,6)}`}
  ${arcade(112,grand?70:84,1,20,grand?74:60)}
  ${arcade(188,grand?70:84,1,20,grand?74:60)}
  ${arcade(132,grand?70:84,1,56,grand?74:60)}
  <path pathLength="1" d="M108 144V${grand?66:80}H212V144M6 144H314M31 148H289M118 152H202"/>
  ${[110,210].map(x=>tower(x,144,.91))}
 </g>`;
}
export function drawing(i){
 return html`<svg class="hr-palace" viewBox="0 0 320 160" aria-hidden="true">${palace(i%3)}</svg>`;
}
function cypress(x,y,size){
  return html`<g transform="translate(${x} ${y}) scale(${size})" fill="#466255" stroke="none">
    <path d="M0 0Q-17 -5 -5 -44L0 -64Q13 -17 7 -5Z"/>
    <path d="M0 4V-44M0 -11L5 -24M0 -22L-3 -32" stroke="#ead3aa" fill="none"/>
  </g>`;
}

export function skyline(){
 return html`<div class="hr-sky"><svg class="hr-panorama" viewBox="0 0 560 314" aria-hidden="true">
   <defs>
     <linearGradient id="hr-sunset" x2="0" y2="1">
       <stop stop-color="#d89056"/><stop offset="1" stop-color="#f3dba8"/>
     </linearGradient>
     <linearGradient id="hr-fade" x2="0" y2="1">
       <stop stop-color="white"/><stop offset="1" stop-color="black"/>
     </linearGradient>
     <mask id="hr-reflection"><rect y="202" width="560" height="110" fill="url(#hr-fade)"/></mask>
   </defs>
   <circle cx="280" cy="113" r="100" fill="url(#hr-sunset)" opacity=".46" stroke="none"/>
   <circle cx="280" cy="113" r="108" stroke-width=".8" opacity=".48"/>
   <path d="M8 166Q92 79 182 143T370 131T552 159V201H8Z" fill="#b3ad8c" opacity=".29" stroke="none"/>
   <path d="M60 86q9 -5 16 2q4 -10 15 -9M99 68q7 -3 11 2q4 -7 10 -6M435 84q10 -4 16 3q4 -11 16 -10" stroke-width="1.6"/>
   <g id="hr-shore">
     ${[18,42,126,157,407,437,524,542].map((x,i)=>cypress(x,197,[1.4,.96,1.25,1.62,1.54,1.15,1.3,.82][i]))}
     <g transform="translate(22 127) scale(.46)" fill="none">${palace(0)}</g>
     <g transform="translate(388 127) scale(.46)">${palace(2)}</g>
     <g transform="translate(104 39) scale(1.1)">${palace(1)}</g>
     <path d="M4 199H556M22 203H538"/>
   </g>
   <g mask="url(#hr-reflection)" opacity=".42">
     <use href="#hr-shore" transform="translate(0 332) scale(1 -.64)"/>
   </g>
   ${repeat(36,i=>html`<path d="M${24+(i*71)%455} ${208+(i*17)%85}h${14+i%6*11}" stroke="#f2e7d2" stroke-width="3"/>`)}
   <path d="M66 210H240M265 214H430M134 226H184M192 236H308M334 245H420M208 276H329M262 292H303" opacity=".4"/>
 </svg></div>`;
}

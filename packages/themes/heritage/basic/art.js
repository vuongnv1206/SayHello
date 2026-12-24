import {html} from '@sayhello/engine';

const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i));
function flower(x,y,r){
  return html`<g transform="translate(${x} ${y}) scale(${r/10})">
    ${repeat(8,i=>html`<path pathLength="1" transform="rotate(${45*i})" d="M0 -1Q-4 -6 0 -10Q4 -6 0 -1Z"/>`)}
    <circle r="2" fill="currentColor"/>
  </g>`;
}

export function door(){
  return html`<i><svg class="hr-carving" viewBox="0 0 160 640" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="640" fill="url(#hr-timber)" stroke="none"/>
    <rect width="160" height="640" filter="url(#hr-grain)" opacity=".12" stroke="none"/>
    <path d="M4 636V4H156M11 629V11H149" stroke="#f0b472" opacity=".55"/>
    <path d="M4 636H156V4M11 629H149V11" stroke="#320e0a" stroke-width="3"/>
    <rect x="5" y="5" width="150" height="630" stroke-width=".65"/>
    <rect x="10" y="10" width="140" height="620" stroke-width="1.3"/>
    <path pathLength="1" d="M16 494V115Q16 83 35 81Q33 59 55 55Q58 36 80 21Q102 36 105 55Q127 59 125 81Q144 83 144 115V494Z" fill="url(#hr-bevel)"/>
    <path pathLength="1" d="M22 487V114Q22 89 42 85Q40 63 61 60Q61 44 80 31Q99 44 99 60Q120 63 118 85Q138 89 138 114V487Z" fill="url(#hr-jali)"/>
    ${[139,449].map(y=>html`<g transform="translate(80 ${y})">
      <path pathLength="1" fill="url(#hr-medallion)" d="M0 -45Q9 -26 25 -26Q24 -8 40 0Q24 8 25 26Q9 26 0 45Q-9 26 -25 26Q-24 8 -40 0Q-24 -8 -25 -26Q-9 -26 0 -45Z"/>
      <circle r="21"/>${flower(0,0,17)}</g>`)}
    <rect x="16" y="506" width="128" height="116" fill="url(#hr-bevel)"/>
    <rect x="21" y="511" width="118" height="106" fill="url(#hr-timber)" stroke="#43150f"/>
    <rect x="22" y="512" width="116" height="104" filter="url(#hr-grain)" opacity=".14"/>
    <path pathLength="1" d="M24 530Q40 530 40 514H120Q120 530 136 530V598Q120 598 120 614H40Q40 598 24 598ZM36 564Q80 509 124 564Q80 619 36 564Z"/>
    ${flower(80,564,21)}
    ${[18,142].map(x=>[19,617].map(y=>html`<circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>`))}
  </svg></i>`;
}
export const lattice=()=>html`<svg width="0" height="0" aria-hidden="true"><defs>
 <linearGradient id="hr-timber" x2="1" y2=".16">
   <stop stop-color="#40150e"/><stop offset=".1" stop-color="#813821"/>
   <stop offset=".43" stop-color="#a5502e"/><stop offset=".75" stop-color="#722a19"/><stop offset="1" stop-color="#40160f"/>
 </linearGradient>
 <filter id="hr-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
   <feTurbulence type="fractalNoise" baseFrequency=".42 .016" numOctaves="3" seed="8"/>
   <feColorMatrix values="3 0 0 0 -1  2 0 0 0 -.7  1 0 0 0 -.35  0 0 0 0 1"/>
 </filter>
 <linearGradient id="hr-bevel" x2=".3" y2="1">
   <stop stop-color="#310e0b"/><stop offset=".76" stop-color="#652216"/><stop offset="1" stop-color="#c27a49"/>
 </linearGradient>
 <radialGradient id="hr-medallion" cx=".36" cy=".28" r=".7">
   <stop stop-color="#ad6037"/><stop offset=".64" stop-color="#762819"/><stop offset="1" stop-color="#3e130c"/>
 </radialGradient>
 <pattern id="hr-jali" width="32" height="44" patternUnits="userSpaceOnUse">
  <rect width="32" height="44" fill="#632517" stroke="none"/>
  <path transform="translate(1 1.6)" d="M16 0L32 22L16 44L0 22ZM0 0L32 44M0 44L32 0" fill="none" stroke="#300b06" stroke-width="2.5"/>
  <path pathLength="1" d="M16 0L32 22L16 44L0 22ZM0 0L32 44M0 44L32 0" fill="none" stroke="#d7985a" stroke-width=".8"/>
  <path pathLength="1" d="M16 14L20 22L16 30L12 22Z" stroke="#e5b982" fill="#451411"/>
 </pattern>
</defs></svg>`;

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

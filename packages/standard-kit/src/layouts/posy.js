import {html} from '@sayhello/engine';

// Pressed cosmos. Individual petals and veins stay sharp on a phone at any zoom.
function cosmos(x,y,size,angle,colour){
  return html`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})" color="${colour}">
    ${[0,43,87,135,178,225,266,316].map((a,i)=>html`<g transform="rotate(${a}) scale(${1-i%3*.045} ${.91+(i%4)*.037})">
      <path fill="currentColor" opacity="${.72+i%3*.1}" d="M0 3C-6 -6 -21 -20 -14 -34Q-11 -40 -6 -37Q-1 -43 3 -38Q9 -41 13 -35C20 -24 11 -10 0 3"/>
      <path d="M0 -3Q-7 -17 -9 -32M0 -4L0 -34M2 -5Q9 -20 8 -32" fill="none" stroke="#fff4e6" stroke-width=".65" opacity=".48"/>
      <path d="M0 0L-6 -16L2 -8L6 -14Z" fill="#8e482f" opacity=".28"/>
    </g>`)}
    <circle r="8" fill="#926224"/>
    ${Array.from({length:29},(_,i)=>html`<circle transform="rotate(${i*137.5})" cx="${Math.sqrt(i)*1.41}" r="1.22" fill="${i%3?'#e7af50':'#ffdb8c'}"/>`)}
  </g>`;
}
export function posy(){
  return html`<svg class="posy" viewBox="0 0 210 305" aria-hidden="true" focusable="false">
    <g stroke="#596849" fill="none" stroke-width="1.8">
      <path d="M170 299Q70 205 72 68M155 302Q126 197 156 114M175 296Q77 218 37 163M134 255Q106 190 114 130"/>
      ${[[105,222,-54],[145,266,21],[77,140,-27],[135,191,49],[89,190,-63],[137,229,72],[84,211,-78]].map(([x,y,a])=>html`<g transform="translate(${x} ${y}) rotate(${a})">
        <path d="M0 0Q-6 -42 0 -68"/>
        ${[0,1,2,3,4].map(i=>html`<path transform="translate(-2 ${-9*i}) scale(${1-i*.1})" fill="#637252" stroke="none" d="M0 -9Q-16 -22 -17 -39Q-11 -23 0 -15Q13 -28 17 -39Q15 -21 0 -9"/>`)}
      </g>`)}
    </g>
    ${cosmos(114,129,.37,19,'#e5ab83')}
    ${cosmos(36,163,.76,-22,'var(--petal)')}
    ${cosmos(154,109,1.07,13,'#dfa383')}
    ${cosmos(72,66,1.4,-12,'var(--petal)')}
  </svg>`;
}

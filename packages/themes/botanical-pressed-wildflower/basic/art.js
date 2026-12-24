import {html} from '@sayhello/engine';

// Original line illustration. No tracing or assets from the reference product.
export function wildflower() {
  const leaves=[
    [65,435,-38,1],[84,405,34,.85],[77,373,-48,1],[102,345,28,.8],
    [86,319,-40,.85],[115,285,35,.9],[100,258,-55,.8],
    [133,230,26,.8],[115,198,-47,.75],[136,170,40,.7],
    [115,140,-25,.68],[137,107,45,.65],[88,223,-88,.8],
    [62,195,-55,.65],[53,161,-39,.65],[47,127,-65,.6],
    [83,287,-85,.8],[52,263,-50,.65],[152,320,52,.7],
  ];
  const flowers=[[50,70,.8,-15],[82,106,.7,16],[117,60,.85,5],[148,135,.8,28],[95,170,.7,-12],[43,215,.75,-25],[153,243,.8,18],[126,365,.8,8],[48,330,.7,-20]];
  return html`<svg class="bf-sprig" viewBox="0 0 200 520" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <g stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M35 502C98 468 64 407 88 341S139 234 123 160 113 99 117 60M80 395C153 369 125 313 153 243M89 342C52 321 53 279 43 215M102 298C73 267 95 222 95 170M117 240C48 213 54 145 50 70M119 174C157 174 161 153 148 135M120 138C89 141 88 118 82 106M85 375C56 372 43 350 48 330"/>
      ${leaves.map(([x,y,rotation,scale])=>html`<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})"><path d="M0 0C-7 -11 -7 -24 -2 -36C8 -26 13 -12 0 0Z" fill="currentColor" fill-opacity=".2"/><path d="M0 -1L-2 -31" stroke-width=".7"/></g>`)}
      ${flowers.map(([x,y,scale,rotation])=>html`<g transform="translate(${x} ${y}) scale(${scale}) rotate(${rotation})"><path d="M0 12C-1 4 -18 -2 -13 -10C-9 -17 -2 -7 0 -6C-4 -15 0 -23 6 -19C12 -17 6 -9 5 -6C14 -15 22 -10 18 -4C15 1 10 4 6 8L4 13Z" fill="var(--bf-paper)"/><path d="M0 10L-7 -5M3 10L4 -10M5 10L14 -3" stroke-width=".75"/><path d="M-1 13Q2 18 6 12M2 16L4 26"/></g>`)}
      <path d="M127 106Q157 91 163 70M122 217Q168 204 169 181M78 416Q45 405 39 388M112 278Q145 268 153 282"/>
      <g fill="currentColor" stroke-width=".7"><ellipse cx="163" cy="68" rx="2.5" ry="5" transform="rotate(23 163 68)"/><ellipse cx="170" cy="178" rx="2.5" ry="5" transform="rotate(15 170 178)"/><ellipse cx="38" cy="385" rx="2" ry="4"/><ellipse cx="154" cy="283" rx="3" ry="4" transform="rotate(-30 154 283)"/></g>
    </g></svg>`;
}

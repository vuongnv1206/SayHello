import {html} from '@sayhello/engine';
import {STANDARD_THEMES} from '../../../standard-kit/src/catalog.js';
import {coverFirst} from '../../../standard-kit/src/editions/shared.js';
import {edition,scene,prints,bindPrints} from '../../../standard-kit/src/editions/shared.js';
const base=STANDARD_THEMES['tiec-duoi-tan-cay'];
function garland(){
  return html`<svg class="lights" viewBox="0 0 400 100" aria-hidden="true">
    <path d="M0 0Q200 144 400 0" fill="none" stroke="currentColor" stroke-width=".8"/>
    ${Array.from({length:11},(_,i)=>{
      const t=(i+.5)/11;
      return html`<g transform="translate(${t*400},${288*t*(1-t)})">
        <path d="M0 0v9" stroke="currentColor"/><circle cy="12" r="3.4" fill="#ffecbb"/>
      </g>`;
    })}
  </svg>`;
}
const eventScene=scene(base,'su-kien');
const reception=scene(base,'rsvp');
export default edition(base,'tan-cay-chang-vang','Dưới Tán Cây · Chạng vạng','premium',{
 'su-kien':{
   render:ctx=>html`<div class="grove">${eventScene.render(ctx)}
   </div>`
 },
 album:{render:ctx=>html`<div class="twilight">${garland()}${prints(coverFirst(ctx,'canopy'),ctx.texts.albumTitle || 'Ảnh cưới')}</div>`,mount:bindPrints},
 rsvp:{render:ctx=>html`<div class="terrace">${garland()}${reception.render(ctx)}</div>`},
 'cam-on':{render:ctx=>html`<div class="nightfall">${garland()}${scene(base,'cam-on').render(ctx)}</div>`}
});

import {html} from '@sayhello/engine';
import {chiaAnh} from '../helpers.js';
import {STANDARD_THEMES} from '../catalog.js';
import {edition,scene,prints,bindPrints,tickets} from './shared.js';

const base=STANDARD_THEMES['hong-thiep'];
function door(side) {
  return html`<div class="leaf ${side}" aria-hidden="true">
    <svg viewBox="0 0 164 460" preserveAspectRatio="none" stroke="currentColor" stroke-width=".85" fill="none">
      <path d="M163 8H30Q30 30 8 30V430Q30 430 30 452H163M163 14H36Q36 36 14 36V424Q36 424 36 446H163"/>
      ${[0,1].map(i=>html`<g transform="translate(0 ${460*i}) scale(1 ${i?-1:1})">
        <path d="M35 80Q35 35 80 35Q38 46 35 80M35 35Q34 51 21 53M35 35Q51 34 53 21"/>
        <circle cx="30" cy="30" r="3"/>
      </g>`)}
    </svg>
  </div>`;
}
export default edition(base,'hong-thiep-song-hy','Hồng Thiệp · Song Hỷ','premium',{
  bia:{render:ctx=>html`<div class="two-leaves">${door('left')}${door('right')}${scene(base,'bia').render(ctx)}</div>`},
  album:{render:ctx=>prints(chiaAnh(ctx).album,ctx.texts.albumTitle || 'Ảnh cưới'),mount:bindPrints},
  rsvp:{render:ctx=>html`<div class="reply-leaf">${tickets(ctx)}${scene(base,'rsvp').render(ctx)}</div>`},
  'cam-on':{render:ctx=>html`<div class="two-leaves">${door('left')}${door('right')}${scene(base,'cam-on').render(ctx)}</div>`}
},{gateMs:1240,moment:{...base.moment,id:'double-leaf',durationMs:1200,verbLabel:'Mở hai cánh hồng thiệp'}});

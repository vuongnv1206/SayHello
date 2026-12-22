import {html} from '@sayhello/engine';
import {STANDARD_THEMES} from '../catalog.js';
import {pictures} from '../layouts/edition.js';
import {edition,scene,schedule,tickets,prints,bindPrints} from './shared.js';
const base=STANDARD_THEMES['le-duong-premium'];
const original=scene(base,'rsvp');
export default edition(base,'le-duong-nghi-le','Lễ Đường · Chương trình lễ','premium',{
  'su-kien':{render:ctx=>schedule(ctx,ctx.kind==='an-hoi'?'Lễ ăn hỏi':'Chương trình ngày cưới'),
    mount(el){
      const entries=[...el.querySelectorAll('.ed-ev:not([hidden])')];
      entries.forEach((item,i)=>{
        const title=item.querySelector('.ed-kicker');
        if(title)title.dataset.step=String(i+1).padStart(2,'0');
      });
    }},
  album:{render:ctx=>prints(pictures(ctx).album,ctx.texts.albumTitle||'Ảnh cưới'),mount:bindPrints},
  rsvp:{render:ctx=>html`<div class="reply-program">${tickets(ctx)}${original.render(ctx)}</div>`},
  'cam-on':{render:ctx=>html`<div class="recessional">${scene(base,'cam-on').render(ctx)}</div>`}
});

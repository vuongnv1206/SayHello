import {html} from '@sayhello/engine';
import {STANDARD_THEMES} from '../catalog.js';
import {coverFirst} from './shared.js';
import {edition,scene,prints,bindPrints} from './shared.js';
const base=STANDARD_THEMES['den-trang'];
export default edition(base,'den-trang-bac','Đen Trắng · Bạc ảnh','premium',{
  bia:{render:ctx=>html`<div class="proof-cover">${scene(base,'bia').render(ctx)}</div>`},
  album:{
    render:ctx=>html`<div class="darkroom">
      ${prints(coverFirst(ctx,'mono'),ctx.texts.albumTitle || 'Ảnh cưới')}
      <label class="exposure">Đen trắng <input type="range" min="0" max="100" value="0"
        aria-label="Phần ảnh hiện màu gốc"> Màu gốc</label>
      <button class="colour" type="button" aria-pressed="false">Xem ảnh màu</button>
    </div>`,
    mount(el,ctx){
      const slide=el.querySelector('.exposure input');
      const button=el.querySelector('.colour');
      const colour=document.createElement('img');
      colour.alt='';
      colour.setAttribute('data-no-zoom','');
      colour.className='silver-print';
      function apply(){
        const value=slide.valueAsNumber;
        el.style.setProperty('--exposed',value+'%');
        slide.setAttribute('aria-valuetext',value+'% màu gốc');
        button.setAttribute('aria-pressed',String(value===100));
        button.textContent=value===100?'Xem ảnh đen trắng':'Xem ảnh màu';
      }
      bindPrints(el,ctx,(_,frame)=>{
        colour.src=frame.querySelector('img').src;
        frame.append(colour);
      });
      slide.oninput=apply;
      button.onclick=()=>{
        slide.value=slide.value==='100'?'0':'100';
        apply();
      };
      apply();
    }
  }
});

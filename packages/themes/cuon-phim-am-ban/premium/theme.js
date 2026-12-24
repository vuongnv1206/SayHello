import {html} from '@sayhello/engine';
import {STANDARD_THEMES} from '../../../standard-kit/src/catalog.js';
import {coverFirst} from '../../../standard-kit/src/editions/shared.js';
import {edition,scene,prints,bindPrints} from '../../../standard-kit/src/editions/shared.js';
const base=STANDARD_THEMES['cuon-phim'];
const reel=ctx=>coverFirst(ctx,'film');
export default edition(base,'cuon-phim-am-ban','Cuộn Phim · Bản in','premium',{
  album:{
    render:ctx=>html`<div class="negative">${prints(reel(ctx),ctx.texts.albumTitle || 'Ảnh cưới')}
       <div class="frame-number"><output aria-live="polite"></output>
       <button data-choose type="button">Chọn làm ảnh kết</button></div>
    </div>`,
    mount(el,ctx){
      const output=el.querySelector('output'), choose=el.querySelector('[data-choose]');
      const end=ctx.scene('cam-on')?.querySelector('.ed-photo img');
      let chosen, current;
      if(!end)choose.hidden=true;
      const update=()=>{
        choose.textContent=chosen===current?'Đã chọn làm ảnh kết':'Chọn làm ảnh kết';
      };
      bindPrints(el,ctx,(i,frame)=>{
        current=frame.querySelector('img');
        output.textContent=String(i+1).padStart(2,'0')+' / '+el.querySelectorAll('.rail figure').length;
        update();
      });
      choose.onclick=()=>{
        if(!end||!current)return;
        chosen=current;
        end.src=current.src;
        end.alt=current.alt;
        update();
      };
    }
  }
});

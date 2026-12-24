import {palette} from '../../../standard-kit/src/collection.js';
import {html} from '@sayhello/engine';
import {STANDARD_THEMES} from '../../../standard-kit/src/catalog.js';
import {coverFirst,edition,scene,prints,bindPrints} from '../../../standard-kit/src/editions/shared.js';
const base=STANDARD_THEMES['den-trang'];
const topics=[
  palette('ngoc-trai','Ngọc Trai','#795341','#996e58','#fffcf6','#493c35'),
  palette('hong-phan','Hồng Phấn','#864758','#aa6376','#fff4f5','#603844'),
  palette('la-oi','Lá Ổi','#435e4e','#627f68','#f5f9f1','#344c40'),
  palette('su-xanh','Sứ Xanh','#405f77','#547c93','#f2f8fc','#354c5d'),
];
export default edition(base,'den-trang-bac','Sắc Ảnh','basic',{
  bia:{render:ctx=>html`<div class="proof-cover">${scene(base,'bia').render(ctx)}</div>`},
  album:{
    render(ctx){
      const images=coverFirst(ctx,'mono');
      return html`<div class="photo-book">
        ${prints(images,ctx.texts.albumTitle || 'Ảnh cưới','',images.map(src=>ctx.captions[ctx.album.indexOf(src)]))}
        <p class="print-caption" aria-live="polite"></p>
      </div>`;
    },
    mount(el,ctx){
      const label=el.querySelector('.print-caption');
      const images=el.querySelectorAll('.rail img');
      bindPrints(el,ctx,i=>{
        const caption=images[i].dataset.caption;
        const count=images.length>1 ? (i+1)+' / '+images.length : '';
        label.textContent=[caption,count].filter(Boolean).join('  ·  ');
      });
    }
  }
}, {topics,defaultTopic:topics[0].id,themeColor:topics[0].themeColor});

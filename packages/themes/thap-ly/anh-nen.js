import {withPages} from '../../standard-kit/src/editions/pages.js';
import {html,parts} from '@sayhello/engine';
import original from './signature/theme.js';

const lighting = (count=7) => html`<div aria-hidden="true" class="tapers">
  ${Array.from({length:count},(_,i)=>html`<i style="--height:${[42,60,33,78,38,57,46][i]}px;--order:${i}"></i>`)}
</div>`;

const pass = ctx => html`<div class="seat-letter">
 <small>Trân trọng kính mời</small>
 <h3>${ctx.guest('Quý khách')}</h3>
 ${ctx.events.map((e,i)=>{
   const d=parts(e.date);
   return html`<p data-ev="${i}">${d && e.date.includes('T') ? d.h+':'+d.mi+' · ':''}${e.title}${e.venue?' · '+e.venue:''}</p>`;
 })}
</div>`;
const wrap = s => {
  switch(s.id){
    case 'bia':return {...s,render:c=>html`<div class="soir">${s.render(c)}${lighting()}</div>`};
    case 'loi-moi':return {...s,render:c=>html`${lighting(3)}${s.render(c)}`};
    case 'album':return {...s,mount(el,c){
      const photos=[...el.querySelectorAll('.prints figure')];
      const strip=el.querySelector('.prints');
      if(!strip || photos.length<2)return;
      const bar=document.createElement('div');
      bar.className='frames';
      bar.setAttribute('data-no-zoom','');
      photos.forEach((item,i)=>{
        const button=document.createElement('button');
        const img=item.querySelector('img').cloneNode();
        img.alt='';
        button.type='button';
        button.setAttribute('aria-label','Ảnh cưới '+(i+1));
        button.append(img);
        button.onclick=()=>strip.scrollTo({left:item.offsetLeft-photos[0].offsetLeft,behavior:c.reduced?'instant':'smooth'});
        bar.append(button);
      });
      strip.after(bar);
      function align(){
        const current=Math.round(strip.scrollLeft/(photos[1].offsetLeft-photos[0].offsetLeft));
        [...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
      }
      strip.addEventListener('scroll',align,{passive:true});
      align();
    }};
    case 'xac-nhan':return {...s,render:c=>html`<div class="place-setting">${lighting()}${pass(c)}${s.render(c)}</div>`};
    case 'loi-chuc':return {...s,render:c=>html`${lighting(3)}${s.render(c)}`};
    case 'cam-on':return {...s,render:c=>html`${s.render(c)}${lighting()}`};
    default:return s;
  }
};
export default withPages({...original,id:'da-yen-anh-nen',name:'Dạ Yến · Ánh nến',tier:'premium',
 tagline:'Từ ngọn nến đầu tiên đến lời hẹn tại bàn tiệc.', scenes:original.scenes.map(wrap)});

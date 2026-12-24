import {html} from '@sayhello/engine';

// Presentation glue only. Dragging, looping, motion and the viewer belong to engine.
export function photoStrip(photos) {
  if (!photos.length) return '';
  return html`<div class="photo-strip">
    <div class="photo-strip-track" tabindex="0" role="region" aria-label="Album ảnh cưới, dùng phím trái phải để chọn ảnh">
      ${photos.map(({src,caption},i)=>html`<figure data-photo-index="${i}"><img src="${src}" alt="${caption || 'Ảnh cưới '+(i+1)}" loading="lazy" width="900" height="680">${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`)}
    </div>
    <div class="photo-strip-thumbs" role="group" aria-label="Chọn ảnh" data-no-zoom></div>
    <nav class="photo-strip-nav" aria-label="Điều khiển album" data-no-zoom><button type="button" data-photo-prev aria-label="Ảnh trước">←</button><output aria-live="polite">1 / ${photos.length}</output><button type="button" data-photo-next aria-label="Ảnh sau">→</button></nav>
    <p class="photo-strip-hint">Vuốt để xem · Chạm ảnh để phóng lớn</p>
  </div>`;
}

export function mountPhotoStrip(el,ctx) {
  const stage=el.querySelector('.photo-strip-track');
  if (!stage) return;
  const originals=[...stage.children];
  const strip=el.querySelector('.photo-strip-thumbs');
  const output=el.querySelector('output');
  let at=0;
  const buttons=originals.map((figure,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label','Ảnh '+(i+1));
    const image=figure.querySelector('img').cloneNode();
    image.alt=''; image.removeAttribute('width'); image.removeAttribute('height');
    button.append(image); strip.append(button);
    button.addEventListener('click',()=>jump(i));
    return button;
  });
  const sync=()=>{
    at=Number(stage.querySelector('.is-active')?.dataset.photoIndex || 0);
    buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===at)));
    output.textContent=`${at+1} / ${originals.length}`;
  };
  const film=ctx.bindFilmstrip(stage,strip,sync,ctx);
  function jump(i) {
    film.pause();
    const figure=originals[(i+originals.length)%originals.length];
    stage.scrollTo({left:figure.offsetLeft-(stage.clientWidth-figure.offsetWidth)/2,behavior:ctx.reduced||ctx.effectsOff?'instant':'smooth'});
  }
  el.querySelector('[data-photo-prev]').addEventListener('click',()=>jump(at-1));
  el.querySelector('[data-photo-next]').addEventListener('click',()=>jump(at+1));
  stage.addEventListener('keydown',event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault(); jump(at+(event.key==='ArrowRight'?1:-1));
  });
  sync();
}

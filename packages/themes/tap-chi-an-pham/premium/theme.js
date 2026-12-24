import {html} from '@sayhello/engine';
import {STANDARD_THEMES} from '../../../standard-kit/src/catalog.js';
import {chiaAnh} from '../../../standard-kit/src/helpers.js';
import {edition,scene} from '../../../standard-kit/src/editions/shared.js';
const base=STANDARD_THEMES['tap-chi-cuoi'];
const sections=[['hai-gia-dinh','Hai gia đình'],['album','Bộ ảnh'],['su-kien','Lịch cưới'],['rsvp','Hồi âm']];
const wedding=edition(base,'tap-chi-an-pham','Tạp Chí Cưới · Ấn phẩm','premium',{
  'mo-man':{render:ctx=>html`${scene(base,'mo-man').render(ctx)}
    <nav class="contents" aria-label="Mục lục">
      ${sections.filter(([id])=>id==='album'?chiaAnh(ctx).album.length:id==='rsvp'?ctx.has('rsvp'):id==='su-kien'?!ctx.announce&&ctx.kind!=='cam-on':true).map(([id,label],i)=>html`<a href="#${id}"><small>0${i+1}</small> ${label}</a>`)}
    </nav>`},
  album:{render:ctx=>{
    const {album}=chiaAnh(ctx);
    // Editorial pages are read vertically. Keep each photograph on exactly one page.
    const spreadPhotos=album.length>=3?album.filter((_,i)=>i===0||i>=4):album;
    return html`<div class="spreads" data-album-layout="editorial">
      <header><span>${ctx.names.pair}</span><i>Ảnh cưới</i></header>
      ${spreadPhotos.map((src,i)=>html`<figure class="spread sk-lb-r">
        <img src="${src}" alt="${ctx.captions[ctx.album.indexOf(src)] || 'Ảnh cưới '+(i+1)}" loading="lazy">
        <figcaption><i>${String(i+1).padStart(2,'0')}</i> ${ctx.captions[ctx.album.indexOf(src)] || ''}</figcaption>
      </figure>`)}
    </div>`;
  }}
});
const order=['bia','mo-man','hai-gia-dinh','ky-niem','album','su-kien','rsvp','mung-cuoi','anh-doi','luu-but','cam-on'];
wedding.scenes.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
export default wedding;

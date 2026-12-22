import {chiaAnh} from '../helpers.js';
import {html} from '@sayhello/engine';

// Feature selected photos in the reading flow while keeping the complete swipe album.
function photos(c){
 if(c.theme.id==='tap-chi-an-pham')return chiaAnh(c).album;
 const reserved=['hero','bride','groom','thanks'].map(k=>c.data.images?.[k] && c.img(k));
 return [...new Set(c.album)].filter(src=>src&&!reserved.includes(src));
}
const memories=c=>c.story.filter(s=>s?.title||s?.text);
function print(c,src){
 const caption=c.captions[c.album.indexOf(src)];
 return html`<figure><img loading="lazy" src="${src}" alt="${caption||'Ảnh cưới'}">
   ${caption?html`<figcaption>${caption}</figcaption>`:''}</figure>`;
}
export function withPages(theme){
 const scenes=theme.scenes.slice();
 const before=(ids,page)=>{
   const i=scenes.findIndex(s=>ids.includes(s.id));
   if(i>=0)scenes.splice(i,0,{kind:'content',provides:[],...page});
 };
 before(['su-kien','thoi-gian','album'],{
  id:'ky-niem',label:'Kỷ niệm',
  when:c=>photos(c).length>=3||memories(c).length>0,
  render:c=>{
   const list=photos(c);
   return html`<div class="wedding-print keepsake">
   ${list.length>=3?print(c,list[1]):''}
   ${memories(c).map(s=>html`<article>
     ${s.date?html`<small>${s.date}</small>`:''}
     ${s.title?html`<h2>${s.title}</h2>`:''}
     ${s.text?html`<p>${s.text}</p>`:''}
   </article>`)}
   </div>`;
  }
 });
 before(['luu-but','loi-chuc','cam-on'],{
  id:'anh-doi',label:'Ảnh cưới',
  when:c=>photos(c).length>=3,
  render:c=>{
   const list=photos(c);
   return html`<div class="wedding-print diptych">${list.slice(2,4).map(src=>print(c,src))}</div>`;
  }
 });
 return {...theme,scenes};
}

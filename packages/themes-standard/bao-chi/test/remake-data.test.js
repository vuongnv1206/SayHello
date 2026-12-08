import test from 'node:test';
import assert from 'node:assert/strict';
import {buildContext,toStr,renderDocument} from '@sayhello/engine';
import theme from '../theme.js';
import demo from '../demo.json' with {type:'json'};
import {invitation,familyNotes,eventList,allocatePhotos,cover,people,thanks,photoPause,pairedPhoto} from '../render.js';
const ctx=data=>buildContext(theme,data,{assetBase:'/_e/themes/bao-chi/'});
test('approved invitation binds names, order, events and escapes content',()=>{
 const data={...demo,order:'bride-first',groom:{short:'Nam',full:'Nam <script>alert(1)</script>'},bride:{short:'An',full:'An & Bình'},events:[{title:'Tiệc riêng',date:'2028-06-11T18:45:00+07:00',venue:'Sảnh <img src=x>'}]};
 const text=toStr(invitation(ctx(data)));assert(text.indexOf('An &amp; Bình')<text.indexOf('Nam &lt;script&gt;'));assert(text.includes('18:45'));assert(text.includes('Sảnh &lt;img'));assert(!text.includes('<script>'));
});
test('family order follows labels even when the input array is shuffled',()=>{
 const data={...demo,order:'bride-first',families:[{side:'Nhà gái',father:'Bên gái'},{side:'Nhà trai',mother:'Bên trai'}]};const text=toStr(familyNotes(ctx(data)));assert(text.indexOf('Bên gái')<text.indexOf('Bên trai'));assert(!text.includes('undefined'));
});
test('image allocation does not repeat sources or invent an image when empty',()=>{
 for(const images of [{},{album:['a.jpg','a.jpg','b.jpg']},{hero:'a.jpg',groom:'a.jpg',album:['a.jpg','b.jpg','c.jpg','d.jpg','e.jpg','e.jpg']}]){
  const p=allocatePhotos(ctx({...demo,images})),all=[p.hero,p.groom,p.bride,p.thanks,p.pauseOne,p.pauseTwo,...p.album].filter(Boolean);assert.equal(new Set(all).size,all.length);
 }
 assert(!toStr(invitation(ctx({...demo,images:{}}))).includes('<img'));
});
test('two photo pauses precede album and gracefully disappear for a short photo set',()=>{
 const c=ctx(demo),photos=allocatePhotos(c);assert(photos.pauseOne&&photos.pauseTwo&&photos.album.length);assert(toStr(photoPause(c)).includes(photos.pauseOne));assert(toStr(photoPause(c,true)).includes(photos.pauseTwo));
 const ids=theme.scenes.map(s=>s.id);assert(ids.indexOf('anh-cung-nhau')<ids.indexOf('album'));assert(ids.indexOf('anh-ngay-chung-doi')<ids.indexOf('album'));
 const short=ctx({...demo,images:{album:['only.jpg']}});assert.equal(toStr(photoPause(short)),'');assert.equal(toStr(photoPause(short,true)),'');
});
test('event cards retain group indices and independent calendar links',()=>{
 const text=toStr(eventList(ctx(demo)));assert.equal((text.match(/data-ev=/g)||[]).length,demo.events.length);assert.equal((text.match(/data-sh="ics"/g)||[]).length,demo.events.length);
});
test('cover and profiles use full names, reversed order and supplied photos',()=>{
 const data={...demo,order:'bride-first',groom:{short:'Nam',full:'Nguyễn <Nam>'},bride:{short:'An',full:'Trần An'},images:{hero:'/private/pair.webp',groom:'/private/groom.webp',bride:'/private/bride.webp',thanks:'/private/thanks.webp',album:[]}};
 const c=ctx(data),gate=toStr(cover(c)),profiles=toStr(people(c));assert(gate.indexOf('Trần An')<gate.indexOf('Nguyễn &lt;Nam&gt;'));assert(gate.includes('data-guest'));assert(profiles.indexOf('Trần An')<profiles.indexOf('Nguyễn &lt;Nam&gt;'));assert(profiles.includes('/private/bride.webp'));assert(profiles.includes('/private/groom.webp'));assert(!profiles.includes('images/anh'));
});
test('custom thanks is escaped and absent optional images stay absent',()=>{
 const text=toStr(thanks(ctx({...demo,texts:{thanksCustom:'Xin cảm ơn <b>gia đình</b>'},images:{}})));assert(text.includes('Xin cảm ơn &lt;b&gt;gia đình&lt;/b&gt;'));assert(!text.includes('class="thanks-portrait'));assert(!text.includes('undefined'));
});
test('cutout uses the matching private photo and is decorative; plain photo remains the fallback',()=>{
 const c=ctx({...demo,images:{hero:'/private/pair.webp',cutouts:{hero:'/private/people.webp'},album:[]}});const text=toStr(invitation(c));assert(text.includes('photo-pair-fg'));assert(text.includes('/private/people.webp'));assert(text.includes('aria-hidden="true" data-no-zoom'));assert(!text.includes('images/anh'));
 assert(!toStr(pairedPhoto(c,'hero','/private/other.webp','Other')).includes('photo-pair-fg'));
 assert(!toStr(invitation(ctx({...demo,images:{hero:'/private/pair.webp'}}))).includes('photo-pair-fg'));
});
test('personal RSVP lead and closed forms survive full document rendering',()=>{
 const page=renderDocument(theme,{...demo,accepting:false,texts:{rsvpLead:'Xin hồi âm trước <ngày cưới>'}});assert(page.includes('Xin hồi âm trước &lt;ngày cưới&gt;'));assert(page.includes('is-closed'));assert(page.includes('data-sh="rsvp"'));
});

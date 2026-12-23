import test from 'node:test';
import assert from 'node:assert/strict';
import {renderDocument} from '../packages/engine/src/index.js';
import {STANDARD_DEMOS} from '../packages/standard-kit/src/index.js';
import story from '../packages/standard-kit/src/editions/phong-su-cuoi.js';
import fold from '../packages/standard-kit/src/editions/hai-mien.js';
import news from '../packages/standard-kit/src/editions/tin-hy.js';

const data=()=>structuredClone(STANDARD_DEMOS['lich-ban']);
const body=(theme,d)=>renderDocument(theme,d,{themeUrl:'/editions/'+theme.id+'/'}).split('id="sh-data"')[0];

for(const count of [1,3,12,30]){
  test('Phóng Sự Cưới giữ đúng thứ tự và chú thích của '+count+' ảnh',()=>{
    const d=data();
    d.images.album=Array.from({length:count},(_,i)=>'/sample/'+i+'.webp');
    d.images.captions=d.images.album.map((_,i)=>'Ảnh số '+i);
    d.images.chapterStarts={0:'Gia đình',3:'Bạn bè',9:'<img src=x onerror=alert(1)>'};
    const page=body(story,d);
    const photos=[...page.matchAll(/<img src="\/sample\/(\d+)\.webp" alt="Ảnh số (\d+)"/g)];
    assert.deepEqual(photos.map(m=>m.slice(1)),d.images.album.map((_,i)=>[String(i),String(i)]));
    assert(!page.includes('<img src=x onerror=alert(1)>'));
    assert.equal(page.includes('id="spread-1"'),count>3);
  });
}
test('Hai Miền giữ mọi mốc khi có ba lễ khác tháng',()=>{
  const d=data();
  d.events.push({...d.events[0],date:'2027-05-01T10:00:00+07:00',venue:'Địa điểm thứ ba'});
  const page=body(fold,d);
  for(const [i,e] of d.events.entries()){
    assert(page.includes('id="place-'+i+'"'));
    assert(page.includes(e.venue));
  }
  assert(page.includes('Tháng 5'));
});
test('Tin Hỷ vẫn nhận lời chúc khi không có lịch',()=>{
  const d=data();
  const page=body(news,{...d,kind:'bao-hy',events:[],date:''});
  assert(page.includes('data-sh="wish"'));
  assert(!/data-sh="(rsvp|qr|countdown)"/.test(page));
});

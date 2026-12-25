import test from 'node:test';
import assert from 'node:assert/strict';
import {buildContext,buildInviteData,parseInvitationInput,renderDocument} from '@sayhello/engine';
import theme,{spread} from '../basic/theme.js';
import demo from '../basic/demo.js';
import {crease} from '../basic/cover.js';

test('VOWS · góc gập khép kín và phản chiếu qua nếp giấy',()=>{
  const flat=crease(320,568,0);
  assert.equal(flat.depth,0);
  assert.equal(flat.corner,'polygon(320px 568px,320px 568px,320px 568px)');
  const folded=crease(400,500,1);
  const [x,y]=folded.corner.match(/[\d.]+/g).slice(-2).map(Number);
  assert.ok(Math.abs(Math.hypot(x-90,y-500)-310)<1e-6);
  assert.ok(Math.abs(Math.hypot(x-400,y-252)-248)<1e-6);
  assert.ok(Math.abs(Math.hypot(x-400,y-500)-2*folded.depth)<1e-6);
});

const render=data=>renderDocument(theme,data,{assetBase:'/_e/standard-kit/src/editions/'});
const saved=vows=>{
  const raw={theme:'vows',slug:'vows-test',groom:'Minh',bride:'An',events:[{title:'Lễ cưới',date:'2027-04-18T09:00',venue:'Tư gia'}],vows};
  const input=parseInvitationInput(raw);
  assert.ok(input.ok);
  return buildInviteData(demo,input.value.content,raw.slug);
};
test('VOWS: gallery and story use each selected photo once',()=>{
  const result=spread(buildContext(theme,demo));
  assert.equal(result.album.length,8);
  assert.equal(result.portraits.size,3);
  assert.equal(new Set([...result.album,...result.portraits.values()]).size,11);
  for(const count of [0,1,3,8,15]){
    const album=Array.from({length:count},(_,i)=>'/images/'+i+'.jpg');
    const data={...demo,images:{album,personal:true},story:[{title:'A',photo:2},{title:'B',photo:2},{title:'C',photo:29}]};
    const doc=render(data);
    for(const src of album) assert.equal(doc.split('src="'+src+'"').length,2);
    assert.equal(doc.includes('id="album"'),count>2);
  }
});
test('VOWS: blank invitation has no sample extras',()=>{
  assert.doesNotMatch(render(saved({})),/data-paper-choice|10 tháng 4 năm 2027|class="letter"|class="v-notes"|Nâng ly chúc mừng|<img[^>]*src="\/_e\//);
});
test('VOWS: editor retains explicit story positions and validated contact links',()=>{
  const data=saved({paperInvite:true,tips:'Gửi xe | Cổng sau',program:'11:45 | Khai tiệc',deadline:'Hẹn ngày mai',story:[{title:'Kỷ niệm',photo:3}],contacts:'Tin nhắn | https://zalo.me/example\nLạ | javascript:alert(1)'});
  assert.equal(data.story[0].photo,3);
  const doc=render(data);
  for(const value of ['data-paper-choice','Cổng sau','Khai tiệc','Hẹn ngày mai','href="https://zalo.me/example"']) assert.ok(doc.includes(value),value);
  assert.doesNotMatch(doc,/href="javascript:/);
});
test('VOWS: distinct calendars per day, maps open externally',()=>{
  const doc=render(demo);
  assert.match(doc,/data-evs="0 1"/);
  assert.match(doc,/Google Calendar/);
  assert.match(doc,/download="lich-cuoi.ics"/);
  assert.doesNotMatch(doc,/<iframe/);
  const events=structuredClone(demo.events);
  events[1].date='2027-05-01T12:00:00+07:00';
  assert.equal((render({...demo,events}).match(/class="day-line"/g)||[]).length,2);
});

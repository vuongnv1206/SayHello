import test from 'node:test';
import assert from 'node:assert/strict';
import {buildContext,parseInvitationInput,buildInviteData,renderDocument,toStr} from '@sayhello/engine';
import theme,{photographs} from '../basic/theme.js';
import {STANDARD_DEMOS} from '../../../standard-kit/src/index.js';

const demo=STANDARD_DEMOS[theme.id];
const render=data=>renderDocument(theme,data,{assetBase:'/_e/themes/'+theme.id+'/'});
test('Botanical: long Vietnamese names keep words intact and use the compact cover',()=>{
  const doc=render({...demo,groom:{short:'Trần Minh Khôi'},bride:{short:'Nguyễn Hoàng Phương Thảo'}});
  assert.match(doc,/bf-invitation bf-long/);
  assert.match(doc,/Nguyễn Hoàng Phương Thảo/);
  assert.doesNotMatch(doc,/class="split/);
  assert.deepEqual([...theme.fallback],[]);
});
test('Botanical: customer photos have one placement, empty albums collapse',()=>{
  for (const n of [0,1,3,8,15]) {
    const album=Array.from({length:n},(_,i)=>`/photos/${i}.jpg`);
    const c=buildContext(theme,{...demo,images:{hero:album[0],thanks:album.at(-1),album}});
    const p=photographs(c), placed=[p.hero,...p.album.map(p=>p.src),p.thanks].filter(Boolean);
    assert.equal(placed.length,n);
    assert.equal(new Set(placed).size,n);
    if (n<2) assert.equal(theme.scenes.find(s=>s.id==='album').when(c),false);
  }
});
test('Botanical: photos are separate from decoration, names/captions are escaped',()=>{
  const c=buildContext(theme,demo);
  for (const id of ['anh-doi','album']) {
    const doc=toStr(theme.scenes.find(s=>s.id===id).render(c));
    assert.doesNotMatch(doc,/<svg/);
  }
  const evil='<script>alert(1)</script>';
  assert.ok(!render({...demo,groom:{short:evil},images:{album:['/a.jpg','/b.jpg'],captions:[evil,evil]}}).includes(evil));
});
test('Botanical: card kinds remove invitation-only actions and retain wishes',()=>{
  for (const kind of ['bao-hy','cam-on']) {
    const doc=render({...demo,kind});
    assert.doesNotMatch(doc,/<form[^>]*data-sh="rsvp"/);
    assert.doesNotMatch(doc,/id="mung-cuoi"/);
    assert.match(doc,/id="luu-but"/);
  }
});

test('Botanical: one RSVP form for both answers and the inline section',()=>{
  const doc=render(demo);
  assert.equal((doc.match(/<form[^>]*data-sh="rsvp"/g)||[]).length,1);
  assert.equal((doc.match(/<button[^>]*data-answer=/g)||[]).length,2);
  assert.doesNotMatch(render({...demo,kind:'bao-hy'}),/data-answer=/);
});
test('Botanical: optional travel rows, safe links and no sample content',()=>{
  const build=vows=>{
    const input=parseInvitationInput({slug:'botanical-test',theme:theme.id,groom:'Minh',bride:'An',events:[{title:'Lễ thành hôn',date:'2027-04-18T09:00',venue:'Nhà trai'}],vows});
    assert.ok(input.ok);
    return buildInviteData(demo,input.value.content,'botanical-test');
  };
  assert.doesNotMatch(render(build({})),/id="(?:luu-tru|di-lai|album)"|<img[^>]*src="\/_e\//);
  const data=build({stays:'Nhà A | Đặt phòng | https://example.com/room\nNhà B | <img> | javascript:alert(1)',travel:Array(15).fill('Xe | Cổng sau').join('\n')});
  assert.equal(data.travel.split('\n').length,12);
  const doc=render(data);
  assert.match(doc,/Cổng sau/);
  assert.match(doc,/href="https:\/\/example.com\/room"/);
  assert.doesNotMatch(doc,/href="javascript:|<img>/);
});

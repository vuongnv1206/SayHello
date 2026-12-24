import test from 'node:test';
import assert from 'node:assert/strict';
import {buildContext,buildInviteData,parseInvitationInput,renderDocument,toStr} from '@sayhello/engine';
import theme,{photographs} from '../basic/theme.js';
import {STANDARD_DEMOS} from '../../../standard-kit/src/index.js';

const demo=STANDARD_DEMOS.exhibit;
const render=data=>renderDocument(theme,data,{assetBase:'/_e/themes/exhibit/'});
test('Exhibit: repeated ceremony dates share a calendar, different dates keep their own',()=>{
  const scene=theme.scenes.find(s=>s.id==='su-kien');
  const markup=data=>toStr(scene.render(buildContext(theme,data)));
  assert.equal((markup(demo).match(/class="ex-calendar"/g)||[]).length,1);
  assert.match(markup(demo),/data-evs="0 1"/);
  const events=structuredClone(demo.events);
  events[1].date='2027-05-19T11:30:00+07:00';
  assert.equal((markup({...demo,events}).match(/class="ex-calendar"/g)||[]).length,2);
});
test('Exhibit: 0/1/3/8 customer photos do not gain demo photos or repeated placements',()=>{
  for (const n of [0,1,3,8]) {
    const album=Array.from({length:n},(_,i)=>`/photos/${i}.jpg`);
    const c=buildContext(theme,{...demo,images:{hero:album[0],thanks:album.at(-1),album,personal:true}});
    const chosen=photographs(c);
    const all=[chosen.hero,...chosen.album.map(p=>p.src),chosen.thanks].filter(Boolean);
    assert.equal(all.length,n);
    assert.equal(new Set(all).size,n);
    assert.ok(all.every(src=>src.startsWith('/photos/')));
  }
});
test('Exhibit: Vietnamese names and captions are escaped; announce has no RSVP/gift',()=>{
  const evil='<img src=x onerror=alert(1)>';
  const doc=render({...demo,groom:{short:evil},images:{album:['/photos/a.jpg'],captions:[evil]}});
  assert.ok(!doc.includes(evil));
  assert.ok(doc.includes('&lt;img'));
  const announce=render({...demo,kind:'bao-hy'});
  assert.doesNotMatch(announce,/<form[^>]*data-sh="rsvp"/);
  assert.doesNotMatch(announce,/id="mung-cuoi"/);
  assert.match(announce,/Báo hỷ/);
  assert.deepEqual([...theme.fallback],[]);
});
test('Exhibit: editor input can be saved and composed without inheriting demo story or images',()=>{
  const input=parseInvitationInput({slug:'exhibit-test',theme:'exhibit',groom:'Minh',bride:'An',events:[{title:'Lễ thành hôn',date:'2027-04-18T09:00',venue:'Nhà trai'}]});
  assert.equal(input.ok,true,JSON.stringify(input));
  const data=buildInviteData(demo,input.value?.content||input.content,'exhibit-test');
  const doc=render(data);
  assert.doesNotMatch(doc,/<img[^>]*src="\/_e\//);
  assert.doesNotMatch(doc,/Một chỗ ngồi cạnh cửa/);
  const savedStory = { story: [{ date: '2026.01', title: 'Kỷ niệm của chúng tôi', text: 'Ảnh ngày đầu' }] };
  assert.match(render(buildInviteData(demo, { ...input.value.content, vows: savedStory }, 'exhibit-test')), /Kỷ niệm của chúng tôi/);
});

test('Exhibit keeps every frame on the wall or timeline, including albums over eight',()=>{
  for(const n of [1,2,7,8,9,12,17]){
    const album=Array.from({length:n},(_,i)=>'/photos/plate-'+i+'.jpg');
    const doc=render({...demo,images:{hero:'/photos/cover.jpg',album}});
    assert.doesNotMatch(doc,/photo-strip/);
    assert.match(doc,/data-album-layout="editorial"/);
    for (const src of album) assert.equal(doc.split('src="'+src+'"').length-1,1);
    assert.match(doc,/data-skip/);
  }
});

test('Exhibit: tear reveals choices, no jump or second RSVP form',()=>{
  const page=render(demo);
  assert.match(page,/data-tear/);
  assert.match(page,/class="ex-answers" hidden/);
  assert.match(page,/data-answer="Có"/);
  assert.match(page,/data-answer="Không"/);
  assert.doesNotMatch(page.split('class="ex-ticket-stub"')[1].split('</div>')[0],/href="#rsvp"/);
  assert.equal((page.match(/<form[^>]*data-sh="rsvp"/g)||[]).length,1);
  assert.doesNotMatch(render({...demo,kind:'bao-hy'}),/data-tear/);
});

test('Exhibit: optional visits survive editing and cannot leak demo content into a real invitation',()=>{
  const vows={tips:'Gửi xe | Cổng số 2',program:'17:00 | Đón khách',privateNote:'Lời riêng <script>test</script>',deadline:'Trước thứ Bảy',contacts:'An | +84900000000\nB | https://www.instagram.com/example/\nX | javascript:alert(2)',paperInvite:true};
  const base={slug:'thu-nghiem',theme:'exhibit',groom:'An',bride:'Bình',events:[{title:'Lễ cưới',date:'2027-08-01T10:00',venue:'Sảnh A'}]};
  const parsed=parseInvitationInput({...base,vows});
  assert.equal(parsed.ok,true);
  const data=buildInviteData(demo,parsed.value.content,base.slug);
  const doc=render(data);
  assert.equal(data.paperInvite,true);
  assert.match(doc,/data-paper-choice/);
  assert.match(doc,/class="ex-ev-venue">Sảnh A/);
  assert.match(doc,/Cổng số 2/);
  assert.match(doc,/Trước thứ Bảy/);
  assert.match(doc,/17:00/);
  assert.match(doc,/ex-unseal/);
  assert.match(doc,/tel:\+84900000000/);
  assert.match(doc,/href="https:\/\/www.instagram.com\/example\/"/);
  assert.doesNotMatch(doc,/href="javascript:|<script>test/);
  const empty=buildInviteData(demo,parseInvitationInput(base).value.content,base.slug);
  assert.equal(empty.paperInvite,false);
  assert.doesNotMatch(render(empty),/ex-unseal|ex-contacts|data-paper-choice|id="luu-y"|10 tháng 4 năm 2027|Sau này, khi giở/);
});

test('Exhibit: event links open externally, without a map embed',()=>{
  const doc=render(demo);
  assert.doesNotMatch(doc,/<iframe|data-map=|output=embed|id="dia-diem"/);
  for(const [i,event] of demo.events.entries()){
    const start=doc.indexOf('class="ex-card ex-ev ex-r" data-ev="'+i+'"');
    assert.ok(start>=0);
    const card=doc.slice(start,doc.indexOf('</article>',start));
    assert.ok(card.includes(event.venue));
    assert.match(card,/class="ex-link" href="https:\/\/www.google.com\/maps\/search[^"]+" target="_blank"/);
    assert.match(card,/download="lich-cuoi.ics"/);
  }
});

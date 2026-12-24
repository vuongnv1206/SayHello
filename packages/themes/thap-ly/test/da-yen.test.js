import test from 'node:test';
import assert from 'node:assert/strict';
import {renderDocument} from '@sayhello/engine';
import theme from '../signature/theme.js';
import demo from '../da-yen.json' with {type:'json'};

test('Dạ Yến có bìa nhung, thẻ tên và dải ảnh cưới, không ép khách dùng hình ly hay nến',()=>{
  const page=renderDocument(theme,demo);
  assert.equal(theme.id,'da-yen');
  assert.equal(theme.tier,'signature');
  assert.deepEqual([...theme.fallback],[]);
  for(const cls of ['cover-crest','cipher','place-name','dy-reel','farewell'])assert.ok(page.includes('class="'+cls+'"'));
  assert.doesNotMatch(page,/class="(tower|cheers|candles|chandelier)"|thap-day.webp|ly-trai.webp/);
});
test('Không lặp ảnh và giữ thứ tự bìa, album, ảnh kết',()=>{
  const page=renderDocument(theme,{...demo,images:{hero:'/portrait.jpg',album:['/portrait.jpg','/album.jpg','/end.jpg'],thanks:'/end.jpg'}});
  for(const path of ['portrait','album','end'])assert.equal(page.split('src="/'+path+'.jpg"').length,2);
  assert.match(page,/class="farewell" src="\/end.jpg"/);
});
test('Thiệp không ảnh dùng chữ lồng và không chèn ảnh mẫu',()=>{
  const page=renderDocument(theme,{...demo,images:{},accounts:[]});
  assert.doesNotMatch(page,/class="prints"|standard-kit\/assets|class="gifts"/);
  assert.match(page,/class="portrait"><div class="cipher"/);
});

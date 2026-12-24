import test from 'node:test';
import assert from 'node:assert/strict';
import {renderDocument} from '@sayhello/engine';
import theme from '../premium/theme.js';
import data from '../v2.json' with {type:'json'};

test('Đầm Sen V2 giữ hạng và có đủ lịch, đèn sen, sổ lời chúc',()=>{
  const page=renderDocument(theme,data);
  assert.equal(theme.id,'dam-sen-v2');
  assert.equal(theme.tier,'premium');
  assert.deepEqual([...theme.fallback],[]);
  assert.match(page,/Chủ nhật/);
  assert.match(page,/class="ink"/);
  assert.equal(page.match(/name="lotus-gift"/g).length,data.accounts.length);
  for(const e of data.events) assert.ok(page.includes('<time>'+e.date.slice(11,16)+'</time>'));
});

test('Tuần nhuận và các buổi khác ngày',()=>{
  const demo=structuredClone(data);
  for(const e of demo.events)e.date='2028-02-29T07:00:00+07:00';
  assert.match(renderDocument(theme,demo),/datetime="2028-03-01"/);
  demo.events[0].date='2028-03-02T09:00:00+07:00';
  const page=renderDocument(theme,demo);
  assert.doesNotMatch(page,/class="week"/);
  assert.match(page,/02\/03\/2028/);
});

test('Ảnh riêng không lặp, không thêm tài khoản mẫu',()=>{
  const page=renderDocument(theme,{...data,accounts:[],images:{hero:'/a.jpg',album:['/a.jpg','/b.jpg']}});
  assert.equal(page.match(/<img src="\/a.jpg"/g).length,1);
  assert.doesNotMatch(page,/class="lanterns"|standard-kit\/assets/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderDocument } from '@sayhello/engine';
import solar from '../signature/theme.js';
import premium from '../premium/theme.js';
import oldVip from '../vip.js';

const demo = JSON.parse(readFileSync(new URL('../demo.json',import.meta.url),'utf8'));
test('Nhật Quang dùng trục chọn giờ riêng, giữ bản đã phát hành',()=>{
  const page=renderDocument(solar,demo);
  assert.match(page,/class="sun-arm"/);
  assert.match(page,/data-album-layout="editorial"/);
  assert.equal((page.match(/data-hour="/g)||[]).length,demo.events.length);
  assert.ok(page.indexOf('class="hours"')<page.indexOf('id="hai-nguoi"'));
  assert.match(page,/data-hour="17:30"/);
  for(const old of [premium,oldVip]){
    assert.doesNotMatch(renderDocument(old,demo),/class="sun-arm"/);
  }
});
test('Nhật Quang không mời chọn giờ khi chỉ báo hỷ hoặc cảm ơn',()=>{
  for(const kind of ['bao-hy','cam-on']){
    const page=renderDocument(solar,{...demo,kind});
    assert.doesNotMatch(page,/class="hours"/);
    assert.doesNotMatch(page,/data-sh="rsvp"/);
  }
  const engagement=renderDocument(solar,{...demo,kind:'an-hoi',events:[demo.engagementEvent]});
  assert.match(engagement,/data-hour="09:00"/);
  assert.doesNotMatch(engagement,/href="#xac-nhan"/);
});
test('Nhật Quang vẫn đọc được khi thiếu ảnh và lịch phụ',()=>{
  const page=renderDocument(solar,{...demo,images:{album:[]},accounts:[],events:[]});
  assert.doesNotMatch(page,/class="reel"|src="undefined"|class="sun-gift"/);
  assert.match(page,/class="daylight"/);
});

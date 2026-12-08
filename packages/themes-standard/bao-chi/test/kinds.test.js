import test from 'node:test';
import assert from 'node:assert/strict';
import {renderDocument} from '@sayhello/engine';
import theme from '../theme.js';
import demo from '../demo.json' with {type:'json'};
const render=data=>renderDocument(theme,data,{themeUrl:'/_e/themes/bao-chi/',engineUrl:'/_e/engine/'});
const visible=html=>html.slice(html.indexOf('<body'),html.indexOf('<script type="application/json"')).replace(/<(svg|style)\b[\s\S]*?<\/\1>/g,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
test('legacy engagement rendering retains the correct ceremony and removes wedding actions',()=>{
 const event=demo.engagementEvent,page=render({...demo,events:[event],date:event.date,places:[],kind:'an-hoi'});
 assert.match(visible(page),/ăn hỏi/i);
 assert.doesNotMatch(visible(page),/thành hôn|vu quy|tiệc cưới|Xác nhận tham dự|Mừng cưới|Thiệp mời cưới/i);
 assert.doesNotMatch(page,/data-sh="rsvp"|href="#xac-nhan"/);
});
test('legacy thank-you rendering has no invitation or event actions',()=>{
 const page=render({...demo,kind:'cam-on'});
 assert.match(visible(page),/Thiệp cảm ơn/);
 assert.doesNotMatch(visible(page),/kính mời|Xác nhận tham dự|Mừng cưới|Tiệc cưới|Nhà hàng|Lưu vào lịch/i);
 assert.doesNotMatch(page,/data-sh="(rsvp|countdown)"|href="#xac-nhan"|sh-quick/);
});

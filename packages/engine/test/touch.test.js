import test from 'node:test';
import assert from 'node:assert/strict';
import { bindScratch, touchFx, parseInvitationInput, buildInviteData } from '../src/index.js';

const body = { slug: 'an-binh', theme: 'x', groom: 'An', bride: 'Bình', events: [{ title: 'Tiệc cưới', date: '2027-10-24T17:30', venue: 'Nhà hàng' }] };

test('cặp đôi tắt được hiệu ứng chạm; mặc định là bật', () => {
  const on = parseInvitationInput(body).value.content;
  const off = parseInvitationInput({ ...body, effects: false }).value.content;
  assert.equal('effects' in on, false);
  assert.equal(off.effects, false);
  assert.equal(buildInviteData({}, on, 'an-binh').effects, true);
  assert.equal(buildInviteData({}, off, 'an-binh').effects, false);
});

test('bản nhẹ hoặc đã tắt thì không gắn gì vào trang', () => {
  let bound = 0;
  const before = globalThis.addEventListener;
  globalThis.addEventListener = () => { bound++; };
  try {
    touchFx({ reduced: true, data: {}, on() {} });
    touchFx({ reduced: false, data: { effects: false }, on() {} });
  } finally { globalThis.addEventListener = before; }
  assert.equal(bound, 0);
});

test('Chà liên tục mở theo diện tích đã xóa, kể cả khi thả tay giữa hai lần đo',()=>{
  let count=0,opened=0;
  const mask={
    clearRect(){},drawImage(){},
    getImageData(){
      const data=new Uint8ClampedArray(32*18*4).fill(255);
      data.fill(0,0,count*4);
      return {data};
    }
  };
  const canvas={
    width:600,height:300,ownerDocument:{createElement:()=>({getContext:()=>mask})},
    getBoundingClientRect:()=>({left:0,top:0,width:300,height:150}),setPointerCapture(){}
  };
  const lines=[];
  const pen={save(){},restore(){},scale(){},beginPath(){},moveTo(x,y){lines.push([x,y]);},lineTo(){},stroke(){}};
  const event={pointerId:2,isPrimary:true,button:0,clientX:10,clientY:50};
  bindScratch(canvas,pen,()=>opened++,{brush:44,coverage:.6});
  canvas.onpointerdown(event);
  canvas.onpointermove({...event,clientX:270});
  assert.deepEqual(lines.at(-1),[10,50]);
  assert.equal(pen.lineWidth,44);
  count=345;
  canvas.onpointerup(event);
  assert.equal(opened,0);
  canvas.onpointerdown(event);
  count=346;
  canvas.onpointerup(event);
  canvas.onlostpointercapture(event);
  assert.equal(opened,1);
});

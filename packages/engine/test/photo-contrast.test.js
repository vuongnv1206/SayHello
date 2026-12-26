import {test} from 'node:test';
import assert from 'node:assert/strict';
import {zoneAlpha} from '../src/client/photo-contrast.js';

const linear = Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
const luminance = (r,g,b)=>.2126*linear[r]+.7152*linear[g]+.0722*linear[b];

test('A Good Day keeps dark names legible on neutral and saturated photo colours',()=>{
  const ink = luminance(57,52,47);
  const pixel = new Uint8Array([0,0,0,255]);
  for(let r=0;r<=255;r+=5) for(let g=0;g<=255;g+=5) for(let b=0;b<=255;b+=5){
    pixel[0]=r;
    pixel[1]=g;
    pixel[2]=b;
    const alpha = zoneAlpha(pixel,false);
    // Round down each channel to test the darker of the two possible results.
    const bg = luminance(Math.floor(r*(1-alpha)+248*alpha),Math.floor(g*(1-alpha)+248*alpha),
      Math.floor(b*(1-alpha)+247*alpha));
    if ((bg+.05)/(ink+.05)<4.5) assert.fail('Insufficient contrast over rgb('+r+','+g+','+b+')');
  }
  assert.equal(zoneAlpha([255,255,255,255],false),0);
});

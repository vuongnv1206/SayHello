import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decorationsFor} from '../src/decoration.js';

test('New templates start without decorative effects and keep their own tier',()=>{
  const fx=decorationsFor({id:'new-study',tier:'signature'});
  assert.deepEqual(fx,{foil:false,depth:false,progress:false,sheen:false,bloom:false,album:'basic',petals:'basic',touch:{mode:'minimal'}});
});
test('Explicit empty selection overrides legacy effects',()=>{
  const theme={id:'gio-lanh-vip',tier:'signature'};
  assert.equal(decorationsFor(theme).foil,true);
  assert.equal(decorationsFor({...theme,decorations:[]}).foil,false);
  const fx=decorationsFor({...theme,decorations:['progress','album']});
  assert.equal(fx.album,'signature');
  assert.equal(fx.progress,true);
  assert.equal(fx.bloom,false);
  assert.equal(decorationsFor({tier:'basic',decorations:['foil','sheen']}).foil,false);
});

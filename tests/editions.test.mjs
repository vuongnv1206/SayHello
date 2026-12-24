import {sourcePath} from '../packages/theme-paths.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {renderDocument} from '../packages/engine/src/index.js'
import {STANDARD_DEMOS} from '../packages/standard-kit/src/index.js'

const editions = [
 ['den-trang-bac', 'den-trang-bac'],
 ['cuon-phim-am-ban', 'cuon-phim-am-ban'],
 ['tan-cay-chang-vang', 'tan-cay-chang-vang'],
 ['tap-chi-an-pham', 'tap-chi-an-pham'],
 ['hai-mien', 'hai-mien'],
 ['phong-su-cuoi', 'phong-su-cuoi'],
 ['tin-hy', 'tin-hy'],
 ['hong-thiep-premium', 'hong-thiep-premium'],
 ['trau-cau-premium', 'trau-cau-premium'],
 ['ao-dai-premium', 'ao-dai-premium'],
 ['da-yen', 'packages/themes/thap-ly/demo.json'],
 ['dam-sen-v2', 'packages/themes/dam-sen/v2.json'],
 ['son-mai-vip', 'packages/themes/son-mai/vip.json'],
];
const customFiles = new Map([
 ['trau-cau-premium', 'standard-kit/src/editions/trau-cau'],
 ['da-yen', 'themes/thap-ly/da-yen'],
 ['dam-sen-v2', 'themes/dam-sen/v2'],
 ['son-mai-vip', 'themes/son-mai/vip'],
]);

for(const [id,source] of editions){
 const path=customFiles.get(id)||'standard-kit/src/editions/'+id
 const theme=(await import('../packages/'+sourcePath(path+'.js'))).default
 const demo=STANDARD_DEMOS[source]||JSON.parse(readFileSync(source,'utf8'))
 for(const kind of ['cuoi','an-hoi','bao-hy','cam-on']){
  test(id+' / '+kind,()=>{
   const data=structuredClone(demo)
   data.kind=kind
   if(kind==='bao-hy')Object.assign(data,{events:[],images:{album:[]},accounts:[]})
   const page=renderDocument(theme,data,{themeUrl:'/editions/'+id+'/'})
   assert.equal(theme.id,id)
   assert.equal(new Set(theme.scenes.map(s=>s.id)).size,theme.scenes.length)
   assert.match(page,/data-open/)
   assert.doesNotMatch(page,/src="(?:undefined|null)"/)
   if(kind==='cuoi'){
    assert.match(page,/data-sh="rsvp"/)
    assert.match(page,/data-sh="wish"/)
   }
  })
 }
}

for(const [id,source] of editions.slice(0,4)){
 test(id+' / personal pages',async()=>{
  const path=customFiles.get(id)||'standard-kit/src/editions/'+id
  const theme=(await import('../packages/'+sourcePath(path+'.js'))).default
  const data=structuredClone(STANDARD_DEMOS[source]||JSON.parse(readFileSync(source,'utf8')))
  const render=()=>renderDocument(theme,data,{themeUrl:'/editions/'+id+'/'})
  data.images={album:[]}
  data.story=[]
  assert.doesNotMatch(render(),/id="(?:ky-niem|anh-doi)"/)
  data.story=[{title:'Kỷ niệm của chúng mình',text:'Chiều tháng tư <b>năm ấy</b>'}]
  assert.match(render(),/Chiều tháng tư &lt;b&gt;/)
  data.images.album=Array.from({length:9},(_,i)=>'/photo-'+i+'.webp')
  const page=render()
  assert.match(page,/id="ky-niem"/)
  assert.match(page,/id="anh-doi"/)
  assert.doesNotMatch(page,/Hẹn nhau dưới tán cây/)
 })
}

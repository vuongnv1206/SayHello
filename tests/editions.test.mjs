import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {renderDocument} from '../packages/engine/src/index.js'
import {STANDARD_DEMOS} from '../packages/standard-kit/src/index.js'
import {editions,customFiles} from './edition-list.mjs'

for(const [id,source] of editions){
 const path=customFiles.get(id)||'standard-kit/src/editions/'+id
 const theme=(await import('../packages/'+path+'.js')).default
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

for(const [id,source] of editions){
 test(id+' / personal pages',async()=>{
  const path=customFiles.get(id)||'standard-kit/src/editions/'+id
  const theme=(await import('../packages/'+path+'.js')).default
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

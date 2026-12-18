// node tests/collection-board.mjs test-results/current [test-results/before]
import {relative,resolve} from 'node:path'
import sharp from 'sharp'
import {readdirSync,existsSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [, ,dir,before]=process.argv
const rows=[]
for(const id of readdirSync(dir).filter(x=>/^[a-z0-9-]+$/.test(x)&&existsSync(join(dir,x,'cover-390.png')))){
 const cells=[]
 for(const part of ['cover','body']){
  const file=id+'/'+part+'-390.png'
  const now=join(dir,file)
  const old=before&&existsSync(join(before,file))&&join(before,file)
  if(old){
   const pixels=p=>sharp(p).resize(390,undefined).removeAlpha().raw().toBuffer()
   const a=await pixels(now), b=await pixels(old)
   let changes=Math.abs(a.length-b.length)/3
   for(let i=0;i<Math.min(a.length,b.length);i+=3)
    if([0,1,2].some(k=>Math.abs(a[i+k]-b[i+k])>20)) changes++
   const src=relative(resolve(dir),resolve(old)).split(/[\\/]/).map(encodeURIComponent).join('/')
   cells.push('<figure class="'+part+'">Trước<img src="'+src+'"></figure>', '<span class="'+part+'">'+ (300*changes/Math.max(a.length,b.length)).toFixed(2)+'% pixel đổi</span>')
  }
  cells.push('<figure class="'+part+'">'+(old?'Sau · ':'')+part+'<a href="'+file+'"><img src="'+file+'"></a></figure>')
 }
 rows.push('<article><h2>'+id+'</h2>'+cells.join('')+'</article>')
}
if(!rows.length)throw Error('Thiếu ảnh 390px')
writeFileSync(join(dir,'index.html'),`<!doctype html><meta charset=utf-8><title>SayHello · Đối chiếu</title>
<style>body{background:#eeeae3;color:#342b21;font:16px system-ui}main{display:flex;gap:16px;align-items:start}article{min-width:260px}img{width:100%;display:block}figure{margin:8px 0}header{position:sticky;top:0;background:white;padding:12px;z-index:2}body:has(#mono:checked) img{filter:grayscale(1)}body:has(#hide:checked) h2,body:has(#body:checked) .cover{display:none}</style>
<header><label><input id=mono type=checkbox>Đen trắng</label> <label><input id=hide type=checkbox>Ẩn nhãn</label> <label><input id=body type=checkbox>Ẩn bìa</label></header><main>${rows.join('')}</main>`)

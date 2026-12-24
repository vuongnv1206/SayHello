import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='test-results/common/'
const registry=fs.readFileSync('apps/web/src/lib/themes.generated.ts','utf8')
const active=JSON.parse(fs.readFileSync('apps/web/src/lib/themes.ts','utf8').match(/const activeThemeIds = (\[.*?\])/)[1])
const rows=fs.readFileSync('docs/CATALOG-AUDIT.md','utf8').split('\n')
 .filter(line=>/^\| [a-z]/.test(line))
 .map(line=>{
 const [,id,name,decision,reason]=line.split('|').map(t=>t.trim())
 const stats=JSON.parse(fs.readFileSync(dir+id+'.json'))
 assert.equal(stats.photos.filter(x=>['thap-day','thap-rong','hoa-a','hoa-b','chai','den','ly-phai','ly-trai','no-xanh-ruou-nut'].includes(x.replace(/\.webp$/, ''))).length,9,id)
 assert.deepEqual(stats.errors,[],id)
 const tier=registry.split('id: "'+id+'"')[1].match(/collection: "(\w+)"/)[1]
 return {id,name,decision,reason,tier:{standard:'Standard',premium:'Premium',signature:'VIP'}[tier],live:active.includes(id)}
 })
assert.deepEqual(rows.map(r=>r.id).sort(),[...registry.matchAll(/^    id: "([^"]+)"/gm)].map(m=>m[1]).sort())
const options=rows.map(r=>`<option value="${r.id}">${r.name} · ${r.tier}${r.live?'':' · lưu trữ'}</option>`).join('')
fs.writeFileSync(dir+'index.html',`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SayHello · So sánh 34 phiên bản</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1040px;background:#f7f4ec;color:#31291f;font:16px/1.55 system-ui;padding:16px}h1,h2{font:normal 34px/1.1 Georgia;margin:.6em 0}h2{font-size:24px}
nav{position:sticky;top:0;background:#f7f4ec;padding:10px 0;border-block:1px solid #d5c9b5;z-index:1}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
select{font:inherit;max-width:100%;padding:7px;width:100%;color:#382722;background:white;border:1px solid #ad9f88}
label{display:inline-block;margin:6px 12px 0 0}img{width:100%;max-width:390px;display:block;margin:0 auto 6px}
.mono img{filter:grayscale(1)}.hide .gate{display:none}.gate{display:grid;grid-template-columns:1fr 1fr;gap:4px}
small{color:#815536;font-weight:600}article{margin:16px auto 40px;max-width:390px}
@media(max-width:600px){body{font-size:13px;padding:8px}h1{font-size:25px}.grid{gap:6px}h2{font-size:19px}}
</style>
<h1>Cùng bộ ảnh, thiệp nào còn bản sắc?</h1>
<p>27 bản đang cho chọn và 7 bản lưu trữ. Ảnh minh họa AI Giấy Ngà dùng nội bộ. Chữ và lịch theo từng demo. Mỗi cột có bìa, lúc mở và toàn bộ thân ở chế độ giảm chuyển động. Nhấn ảnh để xem lớn.</p>
<nav><div class="grid"><select aria-label="Mẫu trái">${options}</select><select aria-label="Mẫu phải">${options}</select></div>
<label><input type="checkbox" id="hide"> Ẩn bìa</label><label><input type="checkbox" id="mono"> Bỏ màu</label><label><input type="checkbox" id="notes" checked> Nhận xét</label></nav>
<div class="grid" id="summary"></div><div class="grid" id="shots"></div>
<script>
const data=${JSON.stringify(rows)},sel=[...document.querySelectorAll('select')]
const params=new URLSearchParams(location.search)
sel[0].value=params.get('a')||'thiep-noi-vip'
sel[1].value=params.get('b')||'so-luu-niem'
function image(file){return '<a href="'+file+'"><img alt="Ảnh kiểm tra '+file+'" src="'+file+'"></a>'}
function update(){
const pair=sel.map(s=>data.find(r=>r.id===s.value)||data[0])
document.querySelector('#summary').innerHTML=pair.map(r=>'<article><small>'+r.decision+' · '+r.tier+'</small><h2>'+r.name+'</h2>'+r.reason+'</article>').join('')
document.querySelector('#shots').innerHTML=pair.map(r=>'<div><div class="gate">'+image(r.id+'-cover.jpg')+image(r.id+'-open.jpg')+'</div>'+image(r.id+'.jpg')+'</div>').join('')
}
sel.forEach(s=>s.onchange=update)
for(const key of ['hide','mono'])document.getElementById(key).onchange=e=>document.body.classList.toggle(key,e.target.checked)
document.getElementById('notes').onchange=e=>document.getElementById('summary').style.display=e.target.checked?'grid':'none'
update()
</script></html>`)

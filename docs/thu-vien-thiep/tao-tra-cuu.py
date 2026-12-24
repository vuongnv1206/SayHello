from pathlib import Path
import re,json
p=Path(__file__).resolve().parent
items=[]
for f in sorted(p.glob('de-tai-*.md')):
 for line in f.read_text(encoding='utf-8-sig').splitlines():
  if re.match(r'^\|\s*[AHVK]\d\d\s*\|',line):
   row=[c.strip().replace('**','') for c in line.strip('|').split('|')]
   assert len(row)==5,(f,row)
   items.append(row+[f.name])
ids=[r[0] for r in items]
assert sorted(ids)==[f'{c}{i:02}' for c in 'AHKV' for i in range(1,61)],len(ids)
refs={}
for file in sorted(p.glob('ref-*.txt')):
 for line in file.read_text(encoding='utf8').splitlines():
  code,*fields=line.split('|')
  assert code not in refs and len(fields)==7 and all(fields) and fields[4].startswith('https://'),line
  refs[code]=fields
assert set(ids)==set(refs)
examples={}
for line in (p/'doi-chieu-anh.txt').read_text(encoding='utf8').splitlines():
 code,topic,image,title,url=line.split('|')
 assert code not in examples and image and url.startswith('https://www.paperlesspost.com/card/')
 examples[code]=[topic,image,title,url]
assert set(examples)==set(ids)
print(len(set(r[4] for r in refs.values())), 'URLs')
s=r'''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SayHello · Kho đề tài</title>
<style>*{box-sizing:border-box}body{margin:auto;max-width:1280px;padding:4vw;background:#faf7ef;color:#24382e;font:16px/1.5 system-ui}header{border-top:3px solid;padding-top:16px}small,b{color:#84442e;font-weight:600}h1,h2{font:normal clamp(32px,5vw,70px)/1.14 Georgia,serif;margin:14px 0}h2{font-size:26px}nav,footer{display:flex;gap:8px;flex-wrap:wrap;align-items:center}button,input,select{font:inherit;max-width:100%;padding:10px;border:1px solid #9e9d86;color:inherit;background:#fffdf8;border-radius:6px}button{cursor:pointer}button[aria-pressed=true],button:hover{background:#28493a;color:white}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px}article{background:#fffdf8;padding:20px;border-top:3px solid #b26c49;overflow-wrap:anywhere}article button{float:right}article p{margin:10px 0}summary{cursor:pointer}a{color:#345a48}footer{margin:18px 0}#msg{overflow-wrap:anywhere}input{flex:1;min-width:min(210px,100%)}.board{float:none;display:block;padding:0;width:100%;border:none;overflow:hidden;margin-bottom:16px}.board:hover{outline:2px solid #28493a}svg{display:block;width:100%}article{border:1px solid #ded9cc;border-radius:6px;padding:14px}article h2{margin-top:6px}article p:last-child{font-size:14px;border-top:1px solid #ded9cc;padding-top:10px}dialog{width:min(640px,95vw);color:inherit;border:0;background:#fffdf8;padding:18px;border-radius:6px}dialog::backdrop{background:#10241eca}dialog button:last-child{margin-left:auto}dialog small{display:block;margin-top:10px}body{padding:2vw}h1{font-size:clamp(32px,4vw,52px)}</style>
<header><small>SAYHELLO　 /　 NGHIÊN CỨU THIẾT KẾ</small><h1>Kho đề tài thiệp cưới</h1><p>Chạm vào tranh để so bố cục và bảng màu. Tranh mẫu dùng chung từ Mâm Quả và Giờ Lành. Mở nguồn để xem thiết kế gốc.</p></header>
<nav><input id="q" aria-label="Tìm đề tài" placeholder="Tìm tên, mã, ý tưởng hoặc mẫu dễ trùng"><select id="group" aria-label="Nhóm"><option value="">Tất cả nhóm</option><option value="A">Ảnh và ấn phẩm</option><option value="H">Hoa và thiên nhiên</option><option value="K">Ánh sáng và không gian</option><option value="V">Chất Việt</option></select><button id="fav" aria-pressed="false">Đã chọn</button><button id="reset">Bỏ lọc</button></nav>
<footer><span id="count" aria-live="polite"></span><button id="save">Tải danh sách đã chọn</button></footer><p id="msg"></p><main id="grid"></main>
<script>
const data=/*DATA*/[],el=id=>document.getElementById(id),q=el('q'),g=el('group'),fav=el('fav'),grid=el('grid'),key='sayhello-research-240',norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
let selected=new Set(),only=false;
try{selected=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function make(tag,t){let a=document.createElement(tag);a.textContent=t;return a}
/*VISUAL*/
function count(n){el('count').textContent=n+' / '+data.length+' phương án · Đã chọn '+selected.size;el('msg').textContent=[...selected].join(' · ')}
function show(){grid.replaceChildren();let words=norm(q.value).split(/\s+/);fav.setAttribute('aria-pressed',only);
for(let [id,name,why,how,risk,file] of data){if(!id.startsWith(g.value)||(only&&!selected.has(id))||!words.every(w=>/^[ahkv]\d\d$/.test(w)?id.toLowerCase()===w:norm([id,name,why,how,risk,examples[id][0].replaceAll('_',' '),examples[id][2]].join(' ')).includes(w)))continue;
let a=make('article',''),b=make('button',''),d=make('details',''),link=make('a','Hồ sơ nguồn');link.href=file;
function mark(){b.textContent=selected.has(id)?'Đã chọn':'Chọn';b.setAttribute('aria-pressed',selected.has(id));b.setAttribute('aria-label',b.textContent+' '+id)}
b.onclick=()=>{if(selected.has(id))selected.delete(id);else selected.add(id);try{localStorage.setItem(key,JSON.stringify([...selected]))}catch{}mark();if(only)show();else count(grid.children.length)};mark();
d.append(make('summary','Điểm dễ trùng'),make('p',risk),link);a.append(b,make('small',id),make('h2',name),make('b',why),make('p',how),d);visual(a,id,name);grid.append(a)}
count(grid.children.length);if(!grid.children.length)grid.append(make('p','Chưa có kết quả. Thử bỏ lọc hoặc chọn thẻ khác.'))}
q.oninput=g.onchange=show;fav.onclick=()=>{only=!only;show()};el('reset').onclick=()=>{only=false;q.value=g.value='';show()};el('save').onclick=()=>{if(!selected.size){el('msg').textContent='Chọn ít nhất một thẻ để tải.';return}
let a=make('a','');a.href=URL.createObjectURL(new Blob([data.filter(r=>selected.has(r[0])).map(r=>r.slice(0,5).join(' — ')).join('\n')],{type:'text/plain;charset=utf-8'}));a.download='sayhello-da-chon.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};show()
</script></html>'''
s=s.replace('/*VISUAL*/','const examples='+json.dumps(examples,ensure_ascii=False)+';const refs='+json.dumps(refs,ensure_ascii=False)+';'+(p/'visual.js').read_text(encoding='utf8'))
s=s.replace('</header>', '<p><a href="nghien-cuu-07.md">Đọc phân tích và hướng mới ↗</a> · Tìm theo tên mẫu hoặc từ khóa ảnh, ví dụ Film Strip, Wisteria. Ảnh tư liệu và thiệp đối chiếu mở ở trang gốc, có cả thiệp sự kiện ngoài cưới.</p></header>')
(p/'tra-cuu.html').write_text(s.replace('/*DATA*/[]',json.dumps(items,ensure_ascii=False).replace('<','\\u003c')),encoding='utf8')
print(len(items))

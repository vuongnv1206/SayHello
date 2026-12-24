const colors={
 sage:'e0e6d6 294734',rose:'f5dfdc 872f45',ink:'e8e6df 222320',indigo:'283556 e5eaff',clay:'eedac6 853d26',amber:'faebcb 754019',night:'20222c f3d8ab',jade:'cbe3d8 134e42',lilac:'eee4f0 604565',sky:'dcebf1 254761'
}
const marks={
 flower:'❀',branch:'⚘',fan:'◒',film:'▥',frame:'▣',fold:'◩',lace:'❖',leaf:'❧',lotus:'❦',moon:'☾',ribbon:'∞',ring:'◎',seal:'囍',star:'✧',sun:'☼',thread:'∿',wave:'≈',window:'⊞',arch:'∩',house:'⌂'
}
const layouts={
 solo:[[157,20,181,202]],
 wide:[[18,16,324,145]],
 pair:[[142,22,92,161],[240,59,101,161]],
 grid:[[144,20,95,98],[245,20,95,98],[144,124,95,98],[245,124,95,98]],
 strip:[[130,19,208,135],[130,161,65,61],[201,161,66,61],[273,161,65,61]],
 arch:[[144,17,197,207]],
 stack:[[130,17,170,139],[181,98,157,126]],
 letter:[[189,23,142,151]],
 steps:[[132,18,96,112],[239,109,99,115]],
 calendar:[[157,16,181,142]]
}
function preview(id){
 const [tone,motif,layout,type]=refs[id], [bg,ink]=colors[tone].split(' ').map(x=>'#'+x)
 const wide=layout==='wide', x=wide?180:layout==='letter'?94:69
 const face={sans:'Arial',mono:'monospace',italic:'Georgia',serif:'Georgia'}[type]
 const label=(x,y,size,str,font=face)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="'+font+'">'+str+'</text>'
 const path='../../packages/themes/'
 const photos=['hero','street','tea','table','thanks','gate','bride','groom',1,2,3,4,5,6,7,8]
 const start=({house:1,window:14,flower:4,leaf:1,branch:9,lotus:13,wave:10,sun:13,moon:8,seal:3,lace:6,thread:6,ribbon:7,arch:5,fan:3,ring:3,star:15})[motif]??(Number(id.slice(1))%6)
 const order=layout==='pair'&&[0,6,7,8].includes(start)?[6,7]:[start,...[0,10,3,4].filter(v=>v!==start)]
 if(wide && [0,4,5,6,7,8,10].includes(start)) order[0]=9
 let s='<svg aria-hidden="true" viewBox="0 0 360 242" fill="'+ink+'" text-anchor="middle" style="background:'+bg+'">'
 if(layout==='arch') s+='<clipPath id="arc'+id+'"><path d="M144 224V116a98.5 98.5 0 0 1 197 0V224Z"/></clipPath>'
 layouts[layout].forEach(([a,b,w,h],i)=>{
 const pic=photos[order[i]],src=path+(typeof pic==='number'?'gio-lanh/images/sunrise/anh'+pic+'.jpg':'mam-qua/images/'+pic+'.webp')
 if(layout==='stack')s+='<rect x="'+(a-5)+'" y="'+(b-5)+'" width="'+(w+10)+'" height="'+(h+10)+'" fill="'+bg+'"/>'
 const align=wide&&pic===6?'xMidYMax':'xMidYMid'
 s+='<image '+(layout==='arch'?'clip-path="url(#arc'+id+')" ':'')+'href="'+src+'" x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" preserveAspectRatio="'+align+' slice"/>'
 })
 if(layout==='calendar')s+=label(247,190,12,'T H Á N G　 1 0','Arial')+label(247,214,15,'16   17   ⑱   19   20','Georgia')
 if(layout==='letter')s+=label(260,202,14,'Trân trọng kính mời')
 s+=label(wide?53:x,wide?210:64,30,marks[motif],'Segoe UI Symbol, serif')
 s+='<g font-style="'+(type==='italic'?'italic':'normal')+'">'+(wide?label(164,207,24,'Minh & An'):label(x,107,26,'Minh')+label(x,132,18,'&')+label(x,161,26,'An'))+'</g>'
 return s+label(wide?293:x,wide?205:199,11,'18 · 10 · 2027','Arial')+'</svg>'
}
const dialog=document.createElement('dialog')
document.body.append(dialog)
function visual(a,id,name){
 const [tone,motif,layout,type,url,detail,motion]=refs[id]
 const zoom=make('button',''),source=make('a','Xem nguồn ↗')
 zoom.className='board'
 zoom.setAttribute('aria-label','Phóng to '+id+' '+name)
 zoom.innerHTML=preview(id)
 source.href=url
 source.target='_blank'
 source.rel='noopener noreferrer'
 const caption=make('p','Gợi ý quan sát · '+detail)
 const [topic,file,title,card]=examples[id]
 const photo=source.cloneNode()
 photo.href='https://en.wikipedia.org/wiki/File:'+file
 photo.textContent='Ảnh tư liệu · '+topic.replaceAll('_',' ')+' ↗'
 const sample=source.cloneNode()
 sample.href=card
 sample.textContent='Mẫu · '+title+' ↗'
 source.textContent='Nguồn ý tưởng ↗'
 const context=source.cloneNode()
 context.href='https://en.wikipedia.org/wiki/'+topic
 context.textContent='Xem trong bài có ảnh ↗'
 for(const item of [source,photo,context,sample]){
   item.style.display='block'
   item.style.paddingBlock='5px'
   caption.append(item)
 }
 zoom.onclick=()=>{
 const close=make('button','Đóng'),prev=make('button','← Trước'),next=make('button','Sau →')
 close.onclick=()=>dialog.close()
 const go=step=>{
 const buttons=[...grid.querySelectorAll('.board')]
 buttons[(buttons.indexOf(zoom)+step+buttons.length)%buttons.length].click()
 }
 prev.onclick=()=>go(-1)
 next.onclick=()=>go(1)
 dialog.onkeydown=e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)}
 const art=make('div','')
 art.innerHTML=preview(id).replaceAll('arc'+id,'zoom'+id)
 const bar=make('nav','')
 bar.append(prev,next,close)
 dialog.replaceChildren(bar,make('h2',id+' · '+name),art,make('small',tone+' · '+type+' · #'+colors[tone].replace(' ',' / #')),caption.cloneNode(true),make('p','Gợi ý triển khai · '+motion),make('p',data.find(r=>r[0]===id)[3]))
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 close.focus()
 }
 a.prepend(zoom)
 a.append(caption)
}

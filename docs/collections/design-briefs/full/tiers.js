const edition=new URLSearchParams(location.search).get('edition')
const vip=edition==='vip'
// Six spans over the river, repeated at the dial and at dusk.
function river(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 480 110')
 svg.setAttribute('aria-hidden','true')
 svg.classList.add('gl-river')
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 svg.innerHTML=`<path class="far" d="M0 26Q22 18 50 32T112 35Q130 25 158 39T245 35Q279 20 306 31T369 24T433 21T480 12V61H0Z"/>
 <path class="bank" d="M0 39Q24 32 64 46L113 49Q157 39 200 47L280 50Q320 39 370 46L412 41Q455 29 480 33V60H0Z"/>
 <g class="span" stroke="currentColor" fill="none" stroke-width="1.6">
 <path d="M0 55H480M0 58H480"/>
 ${repeat(6,i=>`<g transform="translate(${i*80} 0)">
 <path d="M0 55Q40 -3 80 55M0 58Q40 7 80 58"/>
 ${repeat(9,j=>`<path stroke-width=".85" d="M${(j+1)*8} 55V${55-102*(j+1)*(9-j)/100}"/>`)}
 <path stroke-width="3" d="M0 58v12M80 58v12"/>
 </g>`)}
 </g>
 <g class="ripples" fill="none" stroke="currentColor" stroke-linecap="round">
 ${repeat(32,i=>`<path d="M${i*89%449} ${71+i*23%36}h${7+i*17%36}" opacity="${.14+(i%5)*.08}"/>`)}
 </g>`
 return svg
}
const scene=document.createElement('section')
scene.className='gl-story '+(vip?'premium vip':edition)
const invitation='<p>Chúng mình xin mời bạn đến Huế, cùng hai gia đình uống chén trà buổi sáng và nâng ly trong tiệc chiều.</p>'
scene.innerHTML='<h2>Chuyện đôi mình</h2>'+invitation
if(edition!=='standard'){
 scene.innerHTML+='<div class="gl-diptych"><figure><div class="gl-paint tea"></div><figcaption>Nhật Minh</figcaption><p>Mong sáng hôm ấy, cả nhà mình có thể ngồi thật lâu bên ấm trà.</p></figure><figure><div class="gl-paint walk"></div><figcaption>Thanh Trúc</figcaption><p>Mình mong có một tấm hình chung với tất cả những người thân yêu.</p></figure></div>'
}
document.querySelector('#hai-nguoi').after(scene)
const root=document.documentElement
root.dataset.glEdition=edition
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const still=()=>reduced.matches||root.dataset.motion==='lite'
const clamp=n=>Math.min(1,Math.max(0,n))
const ease=n=>{const x=clamp(n);return x*x*(3-2*x)}
const q=s=>document.querySelector(s)
const set=(el,name,n)=>el.style.setProperty('--'+name,n.toFixed(4))
const cover=q('#bia')
const inlay='/_e/themes/gio-lanh/art/hac-kham.webp'
function bird(cls){
 const img=new Image()
 img.src=inlay
 img.alt=''
 img.className='inlaid '+cls
 return img
}
if(vip){
 for(const group of cover.querySelectorAll('.gl-khac .hac')){
  const image=document.createElementNS('http://www.w3.org/2000/svg','image')
  image.setAttribute('href',inlay)
  image.setAttribute('width','212')
  image.setAttribute('height','106')
  image.setAttribute('y','7')
  group.replaceChildren(image)
 }
 const ornament=q('.hac-moi')
 if(ornament)ornament.replaceWith(bird('hac-moi'))
}
const clock=q('.gl-dong-ho')
if(vip){
 const backdrop=river()
 clock.closest('.gl-gio-lanh').append(backdrop)
 clock.classList.add('vip-dial')
}
const arc=clock.querySelector('.vien').cloneNode()
arc.setAttribute('class','time-trace')
arc.setAttribute('pathLength','1')
clock.querySelector('svg').prepend(arc)
const title=q('.gl-tam')
function choose(){
 const angle=parseFloat(clock.style.getPropertyValue('--goc'))
 set(clock,'hour',1-angle/180)
 if(edition==='standard')return
 const selected=q('.gl-chon [aria-pressed=true]')
 if(!selected)return
 const hour=parseInt(selected.dataset.gio,10)
 clock.closest('#thoi-gian').dataset.light=hour<10?'early':hour<15?'noon':'late'
 if(still())return
 title.getAnimations().forEach(a=>a.cancel())
 title.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
}
const choices=q('.gl-chon')
if(choices)new MutationObserver(choose).observe(choices,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
choose()

// Artwork remains readable before the observer and when motion is disabled.
const reveal=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');reveal.unobserve(e.target)}
},{threshold:.15})

function motif(selector,cls){
 const node=q(selector).cloneNode(true)
 node.setAttribute('class',cls)
 node.removeAttribute('style')
 return node
}
if(edition!=='standard'){
 // A second hand on the cover becomes the moving light on the two scrolls.
 const bezel=document.createElement('div')
 bezel.className='hour-bezel'
 bezel.setAttribute('aria-hidden','true')
 bezel.innerHTML='<div class="hour-runner"><i></i></div><div class="hour-flare"></div>'
 if(!vip)cover.querySelector('.gl-cua').append(bezel)
 const sheets=[...scene.querySelectorAll('figure')]
 for(const [i,sheet] of sheets.entries()){
  const image=sheet.querySelector('.gl-paint')
  const scroll=document.createElement('div')
  scroll.className='silk-scroll'
  image.before(scroll)
  scroll.append(image)
  const roller=document.createElement('i')
  roller.className='silk-rod'
  roller.setAttribute('aria-hidden','true')
  scroll.append(roller)
  const time=document.createElement('small')
  time.textContent=i?'Nắng chiều':'Trà sớm'
  sheet.prepend(time)
 }
 const scenes=[...sheets,clock]
 const closing=q('#cam-on .gl-lan')
 if(closing){
  closing.classList.add('silk-dusk')
  closing.setAttribute('aria-hidden','true')
  closing.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 400 130" preserveAspectRatio="none">
    <path fill="var(--gl-son)" d="M0 15 Q40 5 96 51 T187 72 T296 44 T400 15 V130 H0Z"/>
    <path fill="var(--gl-nau)" d="M0 43 Q46 32 100 76 T231 87 T400 31 V130 H0Z"/>
    <path fill="var(--gl-nau-sau)" d="M0 62 Q95 93 132 106 T280 97 T400 60 V130 H0Z"/>
    <path stroke="var(--gl-mat-sang)" fill="none" d="M142 93h118m-95 6h61m-24 7h37m-49 7h20"/>
  </svg>`)
  for(let i=0;i<2;i++)closing.append(vip?bird('dusk-bird'):motif('svg.gl-hac','gl-hac dusk-bird'))
  if(vip)closing.querySelector('svg').replaceWith(river())
  new IntersectionObserver(([entry])=>{
   root.classList.toggle('reading-dusk',entry.isIntersecting)
  }).observe(closing)
  scenes.push(closing)
 }
 const reply=q('#xac-nhan form[data-sh="rsvp"]')
 if(reply){
  reveal.observe(reply.parentElement)
  new IntersectionObserver(([entry])=>{
   root.classList.toggle('reading-reply',entry.isIntersecting)
  }).observe(reply)
  const stamp=document.createElement('div')
  stamp.className='silk-post'
  stamp.setAttribute('aria-hidden','true')
  stamp.innerHTML='<i><span>囍</span></i>'
  if(vip){
   stamp.innerHTML='<div class="return-seal"><span>囍</span></div>'
   stamp.append(bird('return-bird'))
  }
  reply.querySelector('[type=submit]').after(stamp)
  // The engine marks success only after the backend resolves.
  const reset=()=>{
   stamp.classList.remove('sealed')
   reply.classList.remove('is-sent','sh-xong')
  }
  reply.addEventListener('submit',reset,true)
  new MutationObserver(()=>{
   if(reply.classList.contains('is-sent')){
    stamp.classList.add('sealed')
   }
  }).observe(reply,{attributes:true,attributeFilter:['class']})
  reply.querySelectorAll('input[type=radio],input[type=checkbox]').forEach(input=>{
   input.addEventListener('change',()=>{
    if(!still()&&input.checked)input.closest('label')?.animate([
     {transform:'scale(.98)'},{transform:'scale(1)'}
    ],{duration:260,easing:'ease-out'})
   })
  })
 }
 // The engine builds the viewer after the original album markup is mounted.
 function decorateAlbum(){
  const viewer=q('#album-cuoi .sh-album-lon')
  if(!viewer)return
  const photos=[...viewer.querySelectorAll('img')]
  if(photos.length<2)return
  const rail=document.createElement('div')
  rail.className='silk-track'
  rail.innerHTML='<i aria-hidden="true"></i><span></span>'
  viewer.after(rail)
  function sync(){
   const index=photos.findIndex(img=>img.classList.contains('on'))
   if(index<0)return
   set(rail,'position',index/(photos.length-1))
   rail.lastElementChild.textContent=(index+1)+' / '+photos.length
  }
  sync()
  new MutationObserver(sync).observe(viewer,{subtree:true,attributes:true,attributeFilter:['class']})
 }
 const album=q('#album-cuoi')
 if(album?.querySelector('.sh-album-lon'))decorateAlbum()
 else if(album){
  const ready=new MutationObserver(()=>{
   if(!album.querySelector('.sh-album-lon'))return
   ready.disconnect()
   decorateAlbum()
  })
  ready.observe(album,{childList:true,subtree:true})
 }
 const active=new Set()
 let scheduled=false
 function paint(){
  scheduled=false
  const instant=still()
  const h=innerHeight
  const bounds=[...active].map(el=>[el,el.getBoundingClientRect()])
  for(const [el,rect] of bounds){
   // Start after the upper rod enters and finish before the caption is read.
   const t=instant?1:el===closing
    ?ease((h-rect.top)/rect.height)
    :ease((h*.86-rect.top)/Math.min(h*.58,rect.height*.88))
   set(el,'unfold',t)
   set(el,'beam',instant?1:clamp((h-rect.top)/(h+rect.height)))
  }
 }
 function queue(){
  if(!scheduled&&active.size){scheduled=true;requestAnimationFrame(paint)}
 }
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting)active.add(entry.target)
   else active.delete(entry.target)
  }
  queue()
 },{rootMargin:'120px'})
 scenes.forEach(el=>observer.observe(el))
 addEventListener('scroll',queue,{passive:true})
 addEventListener('resize',queue)
 reduced.addEventListener('change',queue)
 new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['data-motion']})
}
if(vip){
 const crane=()=>bird('crane')
 const cloud=()=>motif('.gl-cua .gl-may','gl-may cloud')
 const frame=document.createElement('section')
 frame.className='gl-passage'
 frame.innerHTML=`<div class="gl-stage">
 <div class="gl-theatre">
 <div class="gl-day"><div class="gl-disc"></div></div>
 <div class="vista" aria-hidden="true"></div>
 <div class="gl-window">
 <div class="gl-paint kiss"></div>
 <div class="leaf west"></div><div class="leaf east"></div>
 <div class="ring"></div></div>
 <div class="gl-sky" aria-hidden="true"></div>
 <div class="gl-inscription"><span>Huế  ·  24 tháng 10 năm 2027</span><em>Ngày mình chung đôi</em><strong>Nhật Minh <i>&</i> Thanh Trúc</strong></div>
 <svg class="gl-hills" viewBox="0 0 400 120" aria-hidden="true">
 <path fill="#9b502b" d="M0 24Q22 44 47 37T137 65T225 71T330 47T400 24V120H0"/>
 <path fill="#6d261b" d="M0 45Q38 36 98 75T255 88T400 36V120H0"/>
 <path fill="var(--gl-nau)" d="M0 69Q34 58 114 92T276 93T400 72V120H0"/>
 </svg></div></div>`
 q('#lich-cuoi').before(frame)
 const sky=frame.querySelector('.gl-sky')
 const vista=frame.querySelector('.vista')
 vista.append(river())
 for(const side of ['left','right']){
  const screen=document.createElement('div')
  screen.className='lattice '+side
  screen.setAttribute('aria-hidden','true')
  sky.after(screen)
 }
 const branch=()=>motif('.gl-cua .gl-nhanh','gl-nhanh branch')
 sky.append(cloud(),cloud(),crane(),crane(),branch(),branch())
 const stage=frame.firstElementChild
 const theatre=frame.querySelector('.gl-theatre')
 const album=q('#album-cuoi .sh-album-lon')
 if(album)album.classList.add('vip-album')
 let raf=0
 function render(){
  raf=0
  const rect=frame.getBoundingClientRect()
  if(rect.bottom<0||rect.top>innerHeight)return
  const t=still()?1:clamp(-rect.top/Math.max(1,rect.height-stage.offsetHeight))
  set(theatre,'travel',t)
  set(frame,'open',ease((t-.12)/.64))
  set(frame,'sign',ease((t-.58)/.32))
  set(frame,'rise',Math.sin(t*Math.PI))
  set(frame,'approach',ease(t/.42))
  set(frame,'beyond',ease((t-.52)/.48))
 }
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(render)}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 reduced.addEventListener('change',schedule)
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['data-motion']})
 render()
}

// Premium keeps the engine's original family order, bank details and wish nodes.
if(edition!=='standard'){
 const make=(tag,cls,text)=>{
  const node=document.createElement(tag)
  node.className=cls
  if(text)node.textContent=text
  return node
 }
 const families=document.querySelectorAll('#hai-nguoi .gl-nha')
 for(const family of families){
  const thread=make('div','kin-thread')
  thread.setAttribute('aria-hidden','true')
  thread.innerHTML='<i></i><i></i>'
  family.prepend(thread)
  reveal.observe(family)
 }
 const gift=q('#mung-cuoi .accounts')
 if(gift){
  const tray=make('div','lacquer-tray')
  const options=make('div','recipient-picker')
  if(vip){
   tray.append(options)
   gift.prepend(tray)
  }
  for(const [i,card] of [...gift.querySelectorAll('.gl-tk')].entries()){
   const recipient=card.querySelector('h3')?.textContent||card.querySelector('.gl-stk')?.textContent||String(i+1)
   const button=make('button','packet')
   button.type='button'
   const seal=make('span','packet-seal','囍')
   seal.setAttribute('aria-hidden','true')
   const hint=make('span','packet-action')
   button.append(seal,make('span','packet-name',recipient),hint)
   const details=make('div','packet-details')
   details.id='premium-account-'+i
   button.setAttribute('aria-controls',details.id)
   const header=card.querySelector('header')
   for(const el of [...card.children])if(el!==header)details.append(el)
   header.hidden=true
   card.append(button,details)
   if(vip){
    const owner=make('p','tray-owner',recipient)
    details.prepend(owner)
   }
   const setOpen=open=>{
    button.setAttribute('aria-expanded',String(open))
    details.hidden=!open
    hint.textContent=open?'Thu gọn ↑':'Mở phong bao ↓'
   }
   setOpen(false)
   button.onclick=()=>setOpen(details.hidden)
   if(vip){
    button.replaceChildren(make('span','packet-name',recipient))
    options.append(button)
    tray.append(card)
    card.hidden=true
    button.onclick=()=>{
     const open=details.hidden
     for(const other of tray.querySelectorAll('.gl-tk')){
      other.hidden=true
      other.querySelector('.packet-details').hidden=true
     }
     for(const option of options.children)option.setAttribute('aria-expanded','false')
     card.hidden=!open
     setOpen(open)
    }
   }
   const qr=details.querySelector('img[data-sh=qr]')
   if(qr){
    const note=make('p','qr-note')
    note.setAttribute('role','status')
    qr.after(note)
    const refresh=()=>{
     qr.hidden=qr.complete&&!qr.naturalWidth
     note.hidden=qr.complete&&qr.naturalWidth>0
     note.textContent=qr.complete?'Chưa tải được mã QR.':'Đang tải mã QR…'
    }
    qr.addEventListener('error',refresh)
    qr.addEventListener('load',refresh)
    refresh()
   }
  }
 }
 const list=q('#loi-chuc [data-sh=wishes]')
 if(list){
  const book=list.parentElement
  book.classList.add('silk-book')
  const ribbon=make('span','book-ribbon','囍')
  ribbon.setAttribute('aria-hidden','true')
  book.prepend(ribbon)
  const nav=make('div','book-nav')
  const prev=make('button','','← Trước')
  const next=make('button','','Sau →')
  prev.type=next.type='button'
  const number=make('span','')
  number.setAttribute('aria-live','polite')
  nav.append(prev,number,next)
  list.after(nav)
  let current=0
  let turn
  function page(n,direction){
   const pages=[...list.querySelectorAll('.sh-wish')]
   const total=pages.length
   nav.hidden=total<2
   current=Math.min(Math.max(n,0),Math.max(0,total-1))
   pages.forEach((el,i)=>el.hidden=i!==current)
   prev.disabled=current===0
   next.disabled=current>=total-1
   number.textContent=total?(current+1)+' / '+total:''
   turn?.cancel()
   if(direction&&total&&!still()&&typeof pages[current].animate==='function'){
    const sheet=pages[current]
    sheet.style.transformOrigin=direction>0?'left':'right'
    turn=sheet.animate(vip?[
     {transform:'translateX('+(direction*30)+'%)',opacity:0},
     {transform:'translateX(0)',opacity:1}
    ]:[
     {transform:'perspective(850px) rotateY('+(direction*57)+'deg)',opacity:.25},
     {transform:'perspective(850px) rotateY(0deg)',opacity:1}
    ],{duration:540,easing:'cubic-bezier(.18,.64,.26,1)'})
   }
  }
  prev.onclick=()=>page(current-1,-1)
  next.onclick=()=>page(current+1,1)
  page(0,0)
  new MutationObserver(()=>page(0,-1)).observe(list,{childList:true})
  if(vip){
   book.classList.add('wish-scroll')
   list.addEventListener('keydown',e=>{
    if(e.target!==list)return
    if(e.key==='ArrowRight')next.click()
    if(e.key==='ArrowLeft')prev.click()
   })
   list.tabIndex=0
   list.setAttribute('aria-label','Lời chúc, dùng phím trái và phải để chuyển')
   let start
   list.addEventListener('pointerdown',e=>{start=e.clientX})
   list.addEventListener('pointercancel',()=>{start=null})
   list.addEventListener('pointerup',e=>{
    if(start!=null&&Math.abs(e.clientX-start)>45){
     const dir=e.clientX<start?1:-1
     if(dir>0?!next.disabled:!prev.disabled)page(current+dir,dir)
    }
    start=null
   })
  }
 }
 const reading=new IntersectionObserver(entries=>{
  for(const e of entries)e.target.classList.toggle('in-reading',e.isIntersecting)
 })
 document.querySelectorAll('#mung-cuoi .accounts,#loi-chuc .gl-khoi').forEach(el=>reading.observe(el))
}

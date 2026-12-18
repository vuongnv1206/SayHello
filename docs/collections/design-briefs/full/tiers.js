const edition=new URLSearchParams(location.search).get('edition')
const vip=edition==='vip'
const scene=document.createElement('section')
scene.className='gl-story '+edition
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
const clock=q('.gl-dong-ho')
const arc=clock.querySelector('.vien').cloneNode()
arc.setAttribute('class','time-trace')
arc.setAttribute('pathLength','1')
clock.querySelector('svg').prepend(arc)
const title=q('.gl-tam')
function choose(){
 const angle=parseFloat(clock.style.getPropertyValue('--goc'))
 set(clock,'hour',1-angle/180)
 if(edition==='standard'||still())return
 const selected=q('.gl-chon [aria-pressed=true]')
 if(!selected)return
 const hour=parseInt(selected.dataset.gio,10)
 clock.closest('#thoi-gian').dataset.light=hour<10?'early':hour<15?'noon':'late'
 title.getAnimations().forEach(a=>a.cancel())
 title.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
}
new MutationObserver(choose).observe(q('.gl-chon'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
choose()

// Artwork remains readable before the observer and when motion is disabled.
const reveal=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');reveal.unobserve(e.target)}
},{threshold:.15})
scene.querySelectorAll('figure').forEach(figure=>reveal.observe(figure))
function motif(selector,cls){
 const node=q(selector).cloneNode(true)
 node.setAttribute('class',cls)
 node.removeAttribute('style')
 return node
}
if(vip){
 const crane=()=>motif('svg.gl-hac','gl-hac crane')
 const cloud=()=>motif('.gl-cua .gl-may','gl-may cloud')
 const fly=document.createElement('div')
 fly.className='gl-flight'
 fly.setAttribute('aria-hidden','true')
 fly.append(crane(),crane())
 cover.append(fly)
 const frame=document.createElement('section')
 frame.className='gl-passage'
 frame.innerHTML=`<div class="gl-stage">
 <div class="gl-theatre">
 <div class="gl-day"><div class="gl-disc"></div></div>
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
 const branch=()=>motif('.gl-cua .gl-nhanh','gl-nhanh branch')
 sky.append(cloud(),cloud(),crane(),crane(),branch(),branch())
 const end=q('#cam-on .gl-khoi')
 if(end){
  const pair=document.createElement('div')
  pair.className='gl-return'
  pair.append(crane(),crane())
  end.prepend(pair)
  reveal.observe(pair)
 }
 const stage=frame.firstElementChild
 let raf=0
 function render(){
  raf=0
  const rect=frame.getBoundingClientRect()
  if(rect.bottom<0||rect.top>innerHeight)return
  const t=still()?1:clamp(-rect.top/Math.max(1,rect.height-stage.offsetHeight))
  set(frame,'travel',t)
  set(frame,'open',ease((t-.12)/.64))
  set(frame,'sign',ease((t-.58)/.32))
  set(frame,'rise',Math.sin(t*Math.PI))
 }
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(render)}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 reduced.addEventListener('change',schedule)
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['data-motion']})
 render()
}

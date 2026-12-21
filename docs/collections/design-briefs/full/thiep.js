const kind=document.body.className
const letter=kind==='thu', sun=kind==='gio'
const base='../../../../packages/themes/'
const ornament=(file,cls='')=>'<img alt="" class="'+cls+'" src="'+base+(letter?'phong-thu':'mam-qua')+'/art/'+file+'.webp">'
const hy=ornament('hy','hy')
const flower=letter?'hoa-goc':'cum-trai'
const pair=ornament(flower,'left')+ornament(letter?'hoa-doi':'cum-phai','right')
const title='Minh Anh <i>&amp;</i> <span style="white-space:nowrap">Quang Huy</span>'
const names='<h1>Minh Anh<i>&amp;</i>Quang Huy</h1>'
const day='Chủ nhật, 18 tháng 4 năm 2027'
const art=n=>'<button class="art a'+n+'" data-pic="'+n+'" aria-label="Xem tranh '+['đôi uyên ương','qua cổng cưới','mời trà','dưới tán hoa'][n]+'"></button>'
const dial='<div class="dial"><div class="ticks"></div>'+art(1)+'<span>09 : 00</span></div>'
const guest='<p>Trân trọng kính mời<br><b>Gia đình anh chị</b></p>'
const open='<button class="open">Mở thiệp</button>'
const cover=letter?
'<small>Hà Nội &nbsp; · &nbsp; 18 tháng 4, 2027</small><div class="paper">'+ornament('hoa-ngang','sprig')+'<em>Thư mời</em>'+names+'</div><div class="flap">'+ornament('sap','seal')+'<strong>M & H</strong>'+guest+open+'</div>'+pair:
sun?'<small>Lễ thành hôn</small>'+dial+names+'<b>18 · 04 · 2027</b>'+guest+open:
pair+'<small>Thiệp mời cưới</small>'+hy+names+'<b>18 &nbsp;·&nbsp; 04 &nbsp;·&nbsp; 2027</b>'+guest+open+ornament('tua','tassel')
const family='<div class="family"><div><small>Nhà gái</small>Ông Nguyễn Minh Đức<br>Bà Lê Thanh Mai<br><i>Hà Nội</i></div><div><small>Nhà trai</small>Ông Trần Quốc Hùng<br>Bà Phạm Thu Hà<br><i>Hà Nội</i></div></div>'
const intro=letter?
'<section class="note">'+ornament('nhanh','branch')+'<h2>Gửi anh chị,</h2><p>Chủ nhật này, chúng em tổ chức lễ cưới tại Hà Nội. Chúng em xin mời anh chị đến dùng bữa cùng hai gia đình.</p><p>Tiệc bắt đầu lúc 11 giờ 30. Nếu đến sớm một chút, mình sẽ có thêm thời gian trò chuyện và chụp ảnh cùng nhau.</p><div class="signature">Minh Anh & Quang Huy</div></section><section class="fold">'+art(0)+family+'</section>':
sun?'<section class="dawn"><small>Buổi sáng · Lễ gia tiên</small><h2>Chín giờ sáng</h2>'+art(2)+'<p>Hai gia đình trân trọng báo tin<br>lễ thành hôn của</p><h3>'+title+'</h3>'+family+'</section>':
'<section class="parents">'+family+'<p>Trân trọng báo tin lễ thành hôn<br>của hai con chúng tôi</p>'+art(0)+'<h2>'+title+'</h2><small>'+day+'</small></section>'
const event=(time,label,venue,address)=>'<div class="event"><time>'+time+'</time><div><h3>'+label+'</h3><b>'+venue+'</b><p>'+address+'</p><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address)+'">Chỉ đường ↗</a></div></div>'
const events=event('09:00','Lễ thành hôn','Tư gia nhà trai','18 Phan Đình Phùng, Hà Nội')+event('11:30','Tiệc cưới','Khách sạn Melia Hà Nội','44 Lý Thường Kiệt, Hà Nội')
const calendar='<div class="month"><b>Tháng Tư &nbsp; 2027</b><div class="days">'+['T2','T3','T4','T5','T6','T7','CN','','','',...Array.from({length:30},(_,i)=>i+1)].map(n=>'<span class="'+(n===18?'chosen':'')+'">'+n+'</span>').join('')+'</div></div>'
const countdown='<p id="remaining"></p>'
const schedule='<section id="lich"><small>'+day+'</small><h2>'+(letter?'Hẹn anh chị':sun?'Từ lễ đến tiệc':'Lời mời dự tiệc')+'</h2>'+(sun?'<div class="orbit"><span>☀</span></div>':'')+(letter?calendar:'')+events+'<a class="save" download="le-cuoi.ics">Lưu lịch cưới</a></section>'
const date=letter?'':'<section class="date">'+(sun?art(0):ornament('trau-cau','fruit'))+calendar+countdown+'</section>'
const album='<section class="album"><h2>'+(letter?'Ảnh gửi kèm':sun?'Dưới nắng tháng Tư':'Ngày chúng mình')+'</h2><div class="prints">'+(letter?[2,1]:sun?[3]:[1,2]).map(art).join('')+'</div><button class="link" data-pic="0">Xem cả bộ tranh &nbsp; ↗</button></section>'
const reply='<section id="reply"><small>'+day+'</small><h2>'+(letter?'Thư hồi âm':'Xác nhận tham dự')+'</h2><form><label>Họ và tên<input name="guest" required maxlength="80" placeholder="Tên của anh chị"></label><label>Tham dự tiệc<select name="join"><option value="yes">Sẽ đến chung vui</option><option value="no">Rất tiếc, không thể đến</option></select></label><label id="count">Số người<select name="number">'+[1,2,3,4,5,6].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Lời chúc<textarea name="wish" rows="3" maxlength="500" placeholder="Gửi đôi lời tới Minh Anh và Quang Huy"></textarea></label><button>Gửi hồi âm</button><output aria-live="polite"></output></form><details><summary>Mừng cưới</summary><p>Minh Anh & Quang Huy</p>Đây là bản xem thử, chưa có thông tin chuyển khoản.</details></section>'
const end='<footer>'+(sun?'<svg viewBox="0 0 400 210" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#ffd886"/><stop offset="1" stop-color="#c34516"/></linearGradient></defs><circle cx="200" cy="130" r="99" fill="url(#sky)"/><path fill="#a04626" d="M0 138Q60 80 127 132T300 123T400 130V210H0"/><path fill="#77301a" d="M0 93Q48 83 149 154T400 105V210H0"/><path fill="#482318" d="M0 126Q65 155 155 175T400 136V210H0"/><path fill="none" stroke="#54241a" stroke-width="2" d="M151 72q11 0 16 7q7-10 22-13M186 88q9 0 13 5q6-8 17-10"/><path stroke="#ffe2a6" d="M150 155h99m-71 6h75m-53 6h25m-19 6h12"/></svg>':art(3))+'<div><h2>Cảm ơn anh chị</h2><p>Hẹn gặp anh chị trong ngày vui<br>của hai gia đình.</p><h3>'+title+'</h3></div></footer>'
document.querySelector('main').innerHTML='<header>'+cover+'</header><div id="inside"><nav><a href="#lich">Giờ & địa điểm</a><a href="#reply">Hồi âm</a></nav>'+intro+(sun?schedule+album+date:letter?album+schedule:date+schedule+album)+reply+end+'</div><dialog><button aria-label="Đóng" id="close">×</button><div class="art"></div><button id="prev">← Trước</button><button id="next">Sau →</button></dialog>'
const $=s=>document.querySelector(s)
const form=$('form')
form.elements.join.onchange=()=>$('#count').hidden=form.elements.join.value==='no'
form.onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(form)
 $('output').textContent='Bản thử · '+data.get('guest')+' · '+(data.get('join')==='yes'?data.get('number')+' người':'Không tham dự')+'. Hồi âm chỉ hiển thị trên thiết bị này.'
}
$('.open').onclick=()=>{
 $('header').classList.add('opened')
 $('#inside').scrollIntoView()
}
const modal=$('dialog')
let index=0
function show(n){
 index=(n+4)%4
 $('dialog .art').className='art a'+index
 if(!modal.open)modal.showModal()
}
document.querySelectorAll('[data-pic]').forEach(el=>el.onclick=()=>show(+el.dataset.pic))
$('#prev').onclick=()=>show(index-1)
$('#next').onclick=()=>show(index+1)
$('#close').onclick=()=>modal.close()
modal.onkeydown=e=>{if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1)}
const days=Math.ceil((Date.parse('2027-04-18T09:00:00+07:00')-Date.now())/86400000)
if($('#remaining'))$('#remaining').textContent=days>0?'Còn '+days+' ngày tới lễ thành hôn':day
$('.save').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SayHello//Demo//VI',...['020000','043000'].flatMap((t,i)=>['BEGIN:VEVENT','UID:demo-'+i+'@sayhello.local','DTSTAMP:20261218T000000Z','DTSTART:20270418T'+t+'Z','DURATION:PT'+(i?120:60)+'M','SUMMARY:'+(i?'Tiệc cưới':'Lễ thành hôn')+' Minh Anh và Quang Huy','LOCATION:'+(i?'44 Lý Thường Kiệt':'18 Phan Đình Phùng')+' Hà Nội','END:VEVENT']),'END:VCALENDAR',''].join('\r\n'))
if(sun){
 const orbit=$('.orbit')
 const update=()=>orbit.style.setProperty('--pos',Math.max(0,Math.min(1,1-orbit.getBoundingClientRect().top/innerHeight)))
 addEventListener('scroll',update,{passive:true})
 update()
}

// Album dùng chung trong bản thử, không tự chuyển khi khách đang xem kỹ.
const strip=document.createElement('div')
strip.className='reader'
strip.innerHTML='<button class="art a0" aria-label="Mở toàn màn hình"></button><div>'+[0,1,2,3].map(n=>'<button class="art a'+n+'" aria-label="Ảnh '+(n+1)+'"></button>').join('')+'</div><output aria-live="polite"></output>'
$('.prints').after(strip)
let at=0
const slide=n=>{
 at=(n+4)%4
 strip.firstElementChild.className='art a'+at
 strip.querySelectorAll('div button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)))
 strip.lastElementChild.textContent=(at+1)+' / 4'
}
strip.querySelectorAll('div button').forEach((b,i)=>b.onclick=()=>slide(i))
strip.firstElementChild.onclick=()=>show(at)
$('.link').onclick=()=>show(at)
modal.onclose=()=>slide(index)
for(const [target,move] of [[strip.firstElementChild,d=>slide(at+d)],[$('dialog .art'),d=>show(index+d)]]){
 let start,swiped=false
 target.onpointerdown=e=>{start=e.clientX;swiped=false;target.setPointerCapture(e.pointerId)}
 target.onpointercancel=()=>{start=null}
 target.onpointerup=e=>{
  if(start!=null&&Math.abs(e.clientX-start)>40){swiped=true;move(e.clientX<start?1:-1)}
  start=null
 }
 target.addEventListener('click',e=>{if(swiped&&e.detail){swiped=false;e.stopImmediatePropagation()}},true)
}
slide(sun ? 0 : letter ? 2 : 1)
const voices=document.createElement('section')
voices.className='voices'
voices.innerHTML='<h2>'+ (letter?'Đôi dòng gửi nhau':sun?'Trước giờ lành':'Lời của đôi mình')+'</h2><blockquote>“Em mong trong album cưới, mình có một tấm ảnh thật đông đủ với cả hai nhà.”<cite>Minh Anh</cite></blockquote><blockquote>“Anh muốn được cùng em đi từng bàn, chào từng người đã đến với chúng mình.”<cite>Quang Huy</cite></blockquote>'
$('.album').before(voices)
if (!sun) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const header = $('header')
  const inside = $('#inside')
  const album = $('.album')
  $('.prints').remove()
  $('.link').textContent = 'Xem toàn màn hình'
  $('.open').onclick = async () => {
    if (header.classList.contains('opening')) return
    header.classList.add('opening')
    if (!reduced.matches) {
      const timing = {duration: 760, easing: 'cubic-bezier(.35,0,.16,1)'}
      const movements = letter ? [
        ['.paper', 'translateY(-21%) rotate(0deg)'],
        ['.flap', 'translateY(32%)'],
        ['.seal', 'translate(-50%,-50%) rotate(-18deg)']
      ] : [
        ['.left', 'translateX(-70%)'],
        ['.right', 'translateX(70%)'],
        ['.hy', 'perspective(420px) rotateY(85deg)']
      ]
      await Promise.all(movements.map(([selector, transform]) => {
        const target = $(selector)
        return target.animate([{transform:getComputedStyle(target).transform}, {transform}], timing).finished
      }))
    }
    header.classList.remove('opening')
    inside.scrollIntoView({behavior:'instant'})
    $('nav a').focus({preventScroll:true})
  }

  const book = document.createElement('section')
  book.className = 'guestbook'
  book.innerHTML = '<h2>' + (letter ? 'Thư gửi đôi mình' : 'Sổ lời chúc') +
    '</h2><details><summary>Viết lời chúc riêng</summary><form><label>Tên người gửi<input required maxlength="80" name="author"></label>' +
    '<label>Lời chúc<textarea name="message" required maxlength="500" rows="3"></textarea></label>' +
    '<button>Gửi lời chúc</button></form></details><div aria-live="polite"></div>'
  $('#reply').after(book)
  const wishes = book.querySelector('form')
  const notes = book.querySelector('div')
  function addWish(author, message) {
    const note = document.createElement('blockquote')
    note.textContent = message
    const signature = document.createElement('cite')
    signature.textContent = author
    note.append(signature)
    notes.prepend(note)
    if (!reduced.matches) note.animate([
      {transform:letter ? 'rotate(-4deg) translateY(-16px)' : 'scaleY(.85)',opacity:0},
      {transform:'none',opacity:1}
    ],{duration:460,easing:'ease-out'})
  }
  function validate(field) {
    field.setCustomValidity(field.value.trim() ? '' : 'Vui lòng nhập nội dung.')
    field.oninput = () => field.setCustomValidity('')
    return field.reportValidity()
  }
  wishes.onsubmit = event => {
    event.preventDefault()
    const {author,message} = wishes.elements
    if (!validate(author) || !validate(message)) return
    addWish(author.value.trim(),message.value.trim())
    message.value = ''
    wishes.closest('details').open = false
  }
  const confirm = form.onsubmit
  form.onsubmit = event => {
    event.preventDefault()
    const {guest,wish} = form.elements
    if (!validate(guest)) return
    confirm(event)
    wishes.elements.author.value = guest.value
    if (wish.value.trim()) {
      addWish(guest.value.trim(),wish.value.trim())
      wish.value = ''
    }
    form.classList.add('answered')
  }
  form.oninput = () => {
    form.classList.remove('answered')
    form.querySelector('output').textContent = ''
  }
  $('nav').insertAdjacentHTML('beforeend','<a href="#album">Album</a>')
  album.id = 'album'
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      if (reduced.matches) continue
      const first = letter ? {transform:'perspective(800px) rotateX(-12deg) translateY(14px)'} :
        {clipPath:'inset(0 46% 0 46%)'}
      entry.target.animate([first, {transform:'none',clipPath:'inset(0)'}],{duration:680,easing:'ease-out'})
    }
  },{threshold:.15})
  document.querySelectorAll('.reader > .art, .month, footer .art, .parents .art, .note p').forEach(node => observer.observe(node))
}

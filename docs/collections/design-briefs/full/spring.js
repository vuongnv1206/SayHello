const edition = new URLSearchParams(location.search).get('mau')
const lily = edition === 'linh-lan'
const magazine = edition === 'tap-chi'
document.body.classList.add(lily ? 'lily' : magazine ? 'press' : 'ivory')
document.title = (lily ? 'Linh Lan' : magazine ? 'Tạp Chí Cưới' : 'Trắng Ngà') + ' · Minh Anh & Quang Huy'
const bouquet = '<img class="bouquet" src="linh-lan.webp" alt="">'
const invitation = '<small>Thiệp mời lễ thành hôn</small>'
const masthead = '<div class="mast">Ngày cưới</div>'
const heading = $('header')
heading.innerHTML = (lily ? invitation + bouquet + names :
  magazine ? '<small>Hà Nội · 18 tháng 4 năm 2027</small>' + masthead + art(0) + names :
  invitation + '<div class="engraved">M<i>H</i></div>' + names) +
  (magazine ? '' : '<time>18 &nbsp; / &nbsp; 04 &nbsp; / &nbsp; 2027</time>') + guest + open
const parents = $('.parents')
const photos = $('.album')
const vows = $('.voices')
const calendarPage = $('.date')
$('.fruit').remove()
$('.parents .art').className = 'art a3'
$('.parents .art').dataset.pic = '3'
$('.parents .art').setAttribute('aria-label','Xem ảnh dưới tán hoa')
$('.album h2').textContent = magazine ? 'Chuyện qua ảnh' : lily ? 'Dưới tán hoa' : 'Ảnh cưới'
$('.voices h2').textContent = magazine ? 'Hai lời hẹn' : 'Đôi lời gửi nhau'
$('#lich h2').textContent = magazine ? 'Ngày hẹn' : 'Lễ và tiệc'
$('#reply h2').textContent = lily ? 'Hẹn gặp anh chị' : 'Hồi âm'
$('footer .art').replaceWith($( '.parents .art').cloneNode(true))
$('footer .art').onclick = () => show(3)
if (magazine) {
  $('.parents .art').remove()
  parents.prepend($('.parents h2'))
  parents.insertBefore($('.parents p'), $('.family'))
  $('.parents p').textContent = 'Hai gia đình trân trọng kính mời anh chị đến chung vui cùng hai con chúng tôi.'
  parents.after(vows, photos)
  $('#lich').prepend(calendarPage)
  $('.month').remove()
  $('.date').insertAdjacentHTML('afterbegin','<time>18.04</time>')
  $('header .art').onclick = () => show(0)
  $('.voices h2').after($('.reader').firstElementChild.cloneNode())
  $('.voices .art').onclick = () => show(1)
  slide(2)
} else if (lily) {
  parents.after(vows, photos)
  $('#lich').prepend(calendarPage)
  $('.guestbook').insertAdjacentHTML('beforeend',bouquet)
  $('footer .art').remove()
  $('.date').insertAdjacentHTML('beforeend',bouquet)
  slide(2)
} else {
  parents.after($('#lich'))
  $('.date').prepend($('.date .month'))
  $('.parents .art').remove()
  $('.voices').prepend(artNode(0))
  slide(1)
}
function artNode(n) {
  const button = document.createElement('button')
  button.className = 'art a' + n
  button.setAttribute('aria-label','Xem ảnh cưới')
  button.onclick = () => show(n)
  return button
}
$('.open').onclick = async event => {
  const button = event.currentTarget
  if (button.disabled) return
  button.disabled = true
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const target = $(lily ? 'header .bouquet' : magazine ? 'header .art' : '.engraved')
    const endFrame = lily ? {transform:'rotate(-19deg) translate(-45%,12%)',opacity:0} :
      magazine ? {transform:'perspective(850px) rotateY(-85deg)',opacity:.25} :
      {letterSpacing:'1em',opacity:0}
    await target.animate([{},endFrame],{duration:700,easing:'cubic-bezier(.4,0,.2,1)'}).finished
  }
  $('#inside').scrollIntoView({behavior:'instant'})
  $('nav a').focus({preventScroll:true})
  button.disabled = false
}
const trial = document.createElement('aside')
trial.innerHTML = '<p>Bản thử trên máy · Hồi âm và lời chúc chỉ hiện trong lần xem này.</p><label>Thử bộ 4 ảnh của bạn<input type="file" accept="image/*" multiple></label><output aria-live="polite"></output>'
$('main').after(trial)
let uploaded = []
trial.querySelector('input').onchange = async event => {
  const files = Array.from(event.target.files)
  const message = trial.querySelector('output')
  if (files.length !== 4) {
    message.textContent = 'Chọn cùng lúc 4 ảnh để thay bộ tranh.'
    return
  }
  const urls = files.map(file => URL.createObjectURL(file))
  try {
    await Promise.all(urls.map(url => {
      const image = new Image()
      image.src = url
      return image.decode()
    }))
  } catch {
    urls.forEach(url => URL.revokeObjectURL(url))
    message.textContent = 'Có ảnh không đọc được. Vui lòng chọn lại.'
    return
  }
  uploaded.forEach(url => URL.revokeObjectURL(url))
  uploaded = urls
  urls.forEach((url,i) => document.body.style.setProperty('--photo'+i,'url('+url+')'))
  document.body.classList.add('custom')
  message.textContent = 'Đã thay 4 ảnh trong lần xem này.'
  heading.scrollIntoView()
}

const journey = document.createElement('section')
journey.className = 'journey'
const chapters = [
  [3,'Hà Nội, tháng Ba','Buổi hẹn đầu tiên của chúng mình là một chiều đi bộ qua phố cũ. Ba năm sau, chúng mình chọn chính con phố ấy để chụp ảnh cưới.'],
  [5,'Áo dài ngày cưới','Minh Anh chọn áo dài đỏ như màu áo mẹ mặc trong tấm ảnh cưới vẫn đặt ở phòng khách.'],
  [4,'Trước giờ đón dâu','Quang Huy chọn áo gấm xanh. Bố nhận phần cài chiếc khuy cổ áo cho con trai trước khi sang nhà gái.']
]
journey.innerHTML = '<h2>' + (magazine ? 'Phía sau bộ ảnh' : lily ? 'Mùa chúng mình gặp nhau' : 'Chuyện của hai đứa') + '</h2>'
for (const [number,title,copy] of chapters) {
  const figure = document.createElement('figure')
  figure.innerHTML = '<img src="' + base + 'gio-lanh/images/anh' + number + '.jpg" alt=""><figcaption><h3>' + title + '</h3><p>' + copy + '</p></figcaption>'
  journey.append(figure)
}
vows.before(journey)
const reception = document.createElement('section')
reception.className = 'reception'
reception.innerHTML = '<img alt="" src="' + base + 'gio-lanh/images/anh6.jpg"><h2>Ngày sum họp</h2><dl><dt>11:00</dt><dd>Đón khách và chụp ảnh cùng hai gia đình</dd><dt>11:30</dt><dd>Trao nhẫn và nâng ly khai tiệc</dd><dt>12:00</dt><dd>Dùng bữa cùng cô dâu, chú rể</dd></dl><p>Xin mời anh chị đến sảnh chính. Người nhà sẽ đón và hướng dẫn anh chị đến bàn tiệc.</p>'
$('#reply').before(reception)
const sceneMotion = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!isIntersecting || matchMedia('(prefers-reduced-motion: reduce)').matches) continue
    sceneMotion.unobserve(target)
    const start = magazine ? {transform:'perspective(900px) rotateY(-52deg)',transformOrigin:'left'} :
      lily ? {clipPath:'ellipse(10% 10% at 50% 90%)'} : {clipPath:'inset(0 0 95%)'}
    target.animate([start,{transform:'none',clipPath:lily ? 'ellipse(110% 110% at 50% 90%)' : 'inset(0)'}],{duration:1100,easing:'cubic-bezier(.21,.65,.25,1)'})
  }
},{threshold:.16})
document.querySelectorAll('.journey img,.reception img,.event,.voices blockquote,footer h2').forEach(node => sceneMotion.observe(node))

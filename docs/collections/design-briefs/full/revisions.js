const revisions = [
  ['bien-som','Biển Sớm','#214d63','#f3fafb','Dọc bờ biển','Chúng mình chọn một buổi sáng nhiều gió để đi dọc bãi cát. Tấm ảnh đầu tiên của ngày hôm ấy vẫn còn dính một vệt nước trên ống kính.'],
  ['cua-dong-duong','Cửa Đông Dương','#234e3e','#f9f1df','Căn nhà của ngoại','Cánh cửa này từng mở ra đón cả nhà mỗi dịp Tết. Tháng Tư này, ngoại lại chờ chúng mình ở bậc thềm để đón thêm một người cháu.'],
  ['dam-sen','Đầm Sen','#405942','#fcf6ef','Sáng trên đầm','Mẹ dậy sớm chọn sen khi hoa vừa hé. Một bó để trên bàn đón khách, một bó để mình cầm lúc bước vào lễ đường.'],
  ['khan-voan','Khăn Voan','#744538','#fff8f1','Chiếc khăn của mẹ','Chiếc khăn voan mẹ đã cất từ ngày cưới được sửa lại phần viền. Mẹ sẽ tự tay cài khăn cho con trước giờ làm lễ.'],
  ['mam-qua','Mâm Quả','#791a18','#fff0d3','Lễ vật hai nhà','Bố mẹ chọn từng chùm quả, chúng mình buộc nơ và xếp tráp. Hai nhà hẹn nhau từ sáng sớm để kịp giờ thưa chuyện.'],
  ['phong-thu','Phong Thư','#1d504d','#f6efda','Một lá thư về nhà','Từ những ngày ở xa, chúng mình vẫn gửi bưu thiếp cho nhau. Lần này, hai đứa cùng ký tên trên một tấm thiệp gửi về gia đình.'],
  ['son-mai','Sơn Mài','#281717','#f9e6b9','Bức tranh ngày cưới','Bố tặng chúng mình bức tranh đôi cá vào ngày dọn nhà. Bức tranh được treo ngay cạnh bàn trà, nơi hai gia đình cùng ngồi lại.'],
  ['thap-ly','Tháp Ly','#591e24','#fff2d5','Ly đầu tiên','Ly đầu tiên chúng mình xin dành cho bố mẹ. Ly tiếp theo xin mời tất cả những người đã đi thật xa để có mặt hôm nay.'],
  ['trau-cau','Trầu Cau','#38522d','#fff6dc','Miếng trầu đầu lễ','Sáng ngày cưới, bà sẽ têm trầu cùng các dì. Mâm trầu được đặt bên ấm trà để chúng mình mời ông bà và bố mẹ hai bên.']
]
const position = revisions.findIndex(([id]) => id === edition)
if (position >= 0) {
  const [id,title,ink,paper,chapter,paragraph] = revisions[position]
  document.title = title + ' · Minh Anh và Quang Huy'
  const body = document.body
  body.classList.remove('ivory')
  body.classList.add('revision',id)
  body.style.setProperty('--dark',ink)
  body.style.setProperty('--ink',ink)
  body.style.setProperty('--paper',paper)
  body.style.setProperty('--column',(position % 3)*50 + '%')
  body.style.setProperty('--row',Math.floor(position / 3)*50 + '%')
  const plate = '<div class="plate" role="img" aria-label="'+title+'"></div>'
  const stamp = '<time>18 &nbsp;·&nbsp; 04 &nbsp;·&nbsp; 2027</time>'
  const layouts = [
    plate+invitation+names+stamp, invitation+plate+names+stamp, invitation+names+plate+stamp,
    plate+names+invitation+stamp, invitation+plate+stamp+names, plate+stamp+invitation+names,
    invitation+names+plate+stamp, names+plate+invitation+stamp, invitation+plate+names+stamp
  ]
  heading.innerHTML = layouts[position] + guest + open
  const art = heading.querySelector('.plate')
  const reveal = [
    {transform:'translateX(-18%) scale(1.5)'},{transform:'perspective(700px) rotateY(-84deg)'},
    {clipPath:'circle(8% at 50% 55%)'},{transform:'translateY(-70%) skewX(-8deg)'},
    {transform:'translateY(-34%) scale(.9)'},{transform:'rotate(14deg) translate(50%,-42%)'},
    {transform:'rotate(-35deg) scale(1.5)'},{clipPath:'inset(0 0 100%)'},
    {transform:'rotate(22deg) translateY(-22%)'}
  ]
  $('.open').onclick = async event => {
    const button = event.currentTarget
    button.disabled = true
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await art.animate([{}, {...reveal[position],opacity:0}],{duration:940,easing:'cubic-bezier(.48,0,.2,1)'}).finished
    }
    $('#inside').scrollIntoView({behavior:'instant'})
    $('nav a').focus({preventScroll:true})
    button.disabled = false
  }
  const story = document.createElement('section')
  story.className = 'keepsake'
  story.innerHTML = plate + '<h2>'+chapter+'</h2><p>'+paragraph+'</p>'
  journey.replaceWith(story)
  const ceremony = $('#lich')
  const albumPage = $('.album')
  const schedule = $('.date')
  const statements = $('.voices')
  const plan = [
    [parents,story,albumPage,ceremony,schedule,statements,reception],
    [story,parents,ceremony,statements,albumPage,schedule,reception],
    [parents,statements,story,schedule,ceremony,albumPage,reception],
    [story,statements,albumPage,parents,ceremony,schedule,reception],
    [parents,story,ceremony,schedule,statements,reception,albumPage],
    [story,parents,statements,schedule,ceremony,albumPage,reception],
    [parents,albumPage,story,statements,ceremony,schedule,reception],
    [parents,ceremony,reception,story,statements,schedule,albumPage],
    [parents,story,statements,ceremony,schedule,albumPage,reception]
  ]
  $('#reply').before(...plan[position])
  sceneMotion.observe(story.querySelector('.plate'))
  $('footer').insertAdjacentHTML('beforeend',plate)
}

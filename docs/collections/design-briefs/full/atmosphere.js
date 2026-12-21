// Shared preview controls. Audio starts only after a deliberate guest action.
function mountAtmosphere() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const audio = document.createElement('audio')
  const track = document.body.matches('.lily,.thu') ? 'dao-buoc' : document.body.matches('.press,.gio') ? 'binh-minh' : 'hop-nhac'
  audio.src = '../../../../apps/web/public/assets/music/' + track + '.mp3'
  audio.loop = true
  audio.volume = .32
  audio.preload = 'none'
  const controls = document.createElement('div')
  controls.className = 'atmosphere'
  controls.innerHTML = '<button aria-label="Nhạc nền">♫</button><button aria-label="Hoa rơi">✿</button>'
  const [music, petals] = controls.children
  const garden = document.createElement('div')
  garden.className = 'petals'
  garden.setAttribute('aria-hidden','true')
  for (let i = 0; i < 11; i++) {
    const petal = document.createElement('i')
    petal.style.left = (i * 37 % 96) + '%'
    petal.style.animationDuration = (9 + i % 6) + 's'
    petal.style.animationDelay = -i * 1.7 + 's'
    garden.append(petal)
  }
  document.body.append(audio,garden,controls)
  function sync() {
    music.setAttribute('aria-pressed',String(!audio.paused))
    petals.setAttribute('aria-pressed',String(!garden.hidden))
  }
  function play() {
    audio.play().catch(() => { music.title = 'Chạm để thử phát lại' })
  }
  garden.hidden = reduced.matches
  reduced.onchange = () => { garden.hidden = reduced.matches; sync() }
  audio.onplay = audio.onpause = sync
  let manual = false
  music.onclick = () => {
    manual = true
    if (audio.paused) play()
    else audio.pause()
  }
  petals.onclick = () => { garden.hidden = !garden.hidden; sync() }
  document.querySelector('.open').addEventListener('click',() => {
    if (!manual) play()
  },{once:true})
  sync()
}
mountAtmosphere()
function mountGiftPreview() {
  const gift = document.querySelector('#reply details')
  if (!gift) return
  const accounts = [
    ['Minh Anh','Vietcombank','0000 0000 01'],
    ['Quang Huy','Techcombank','0000 0000 02']
  ]
  gift.innerHTML = '<summary>Mừng cưới</summary><div class="recipients"></div><output aria-live="polite"></output><small>Thông tin minh họa</small>'
  const output = gift.querySelector('output')
  const group = gift.querySelector('.recipients')
  for (const [name,bank,number] of accounts) {
    const button = document.createElement('button')
    button.textContent = name
    button.onclick = () => {
      for (const item of group.children) item.setAttribute('aria-pressed',String(item === button))
      output.textContent = name + ' · ' + bank + ' · ' + number
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        output.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350})
      }
    }
    group.append(button)
  }
  group.firstChild.click()
}
mountGiftPreview()

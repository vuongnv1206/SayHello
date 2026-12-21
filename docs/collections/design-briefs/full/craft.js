/* Stage each opening on the same invitation controls as the other previews. */
const craft = {
  'theu-tay': ['thread','Thêu Tay'],
  'hop-nhan': ['velvet','Hộp Nhẫn'],
  'thiep-noi': ['folded','Thiệp Nổi']
}[edition]
if (craft) {
  const [style, label] = craft
  document.body.classList.remove('ivory')
  document.body.classList.add(style)
  document.title = label + ' · Minh Anh & Quang Huy'
  const ringArt = name => '<img alt="" src="' + base + 'hop-nhan/art/' + name + '-luc-bao.webp">'
  const hoop = '<div class="hoop"><img alt="" src="theu.webp"><i></i></div>'
  const box = '<div class="case">' + ringArt('hop-than') +
    '<div class="pair">' + ringArt('nhan-doi') + '</div><div class="lid">' +
    ringArt('hop-nap') + ringArt('nap-trong') + '</div></div>'
  const theatre = '<div class="theatre"><div class="scenery"><div class="gatefold"></div><div class="couple"></div><div class="step"></div></div><div class="leaf verso"></div><div class="leaf recto"></div></div>'
  const object = style === 'thread' ? hoop : style === 'velvet' ? box : theatre
  heading.innerHTML = invitation + names + object + '<time>18 · 04 · 2027</time>' + guest + open
  const hero = heading.querySelector('.hoop,.case,.theatre')
  const opening = heading.querySelector('.open')
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  opening.onclick = async () => {
    if (opening.disabled) return
    opening.disabled = true
    if (!preference.matches) {
      hero.classList.add('unfold')
      await Promise.allSettled(hero.getAnimations({subtree:true}).filter(animation =>
        animation.effect.getTiming().iterations === 1).map(animation => animation.finished))
    }
    $('#inside').scrollIntoView({behavior:'instant'})
    $('nav a').focus({preventScroll:true})
    hero.classList.remove('unfold')
    opening.disabled = false
  }
  const bridge = document.createElement('section')
  bridge.className = 'bridge'
  const still = hero.cloneNode(true)
  still.classList.add('unfold')
  bridge.append(still)
  const headingText = document.createElement('h2')
  bridge.append(headingText)
  if (style === 'thread') {
    headingText.textContent = 'Một nhà'
    $('.parents').append(artNode(2))
    $('.journey h2').textContent = 'Chuyện áo ngày cưới'
    $('.journey figure').remove()
    $('.journey').after(bridge)
    $('.voices').before($('.album'))
    $('.voices .art').remove()
    slide(0)
  } else if (style === 'velvet') {
    headingText.textContent = 'Giây phút trao nhẫn'
    $('.reception').before(bridge)
    $('.voices h2').textContent = 'Lời hẹn của hai đứa'
    $('.voices .art').replaceWith(artNode(2))
    $('.parents').after($('.voices'))
    $('footer').insertAdjacentHTML('afterbegin',ringArt('nhan-long'))
    $('.journey figure:first-of-type').remove()
  } else {
    headingText.textContent = 'Qua cổng nhà mình'
    $('.parents').before(bridge)
    $('.journey').after($('#lich'))
    $('.journey figure:first-of-type').remove()
    $('.voices').after($('.date'))
    $('footer .art').replaceWith(artNode(2))
    slide(3)
  }
  const scenes = [bridge,...document.querySelectorAll('.journey figure,.voices blockquote,.family,.reader,.reception,footer')]
  const enter = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view',entry.isIntersecting)
    }
  }, {threshold:.13})
  for (const scene of scenes) enter.observe(scene)
  function updateDepth() {
    if (preference.matches) {
      bridge.style.setProperty('--progress',1)
      return
    }
    const rect = bridge.getBoundingClientRect()
    const value = Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight*.76)))
    bridge.style.setProperty('--progress',value.toFixed(3))
  }
  addEventListener('scroll',updateDepth,{passive:true})
  addEventListener('resize',updateDepth)
  preference.addEventListener('change',updateDepth)
  updateDepth()
}

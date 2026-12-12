// Mạch chuyện chạy suốt thiệp: dải bờ biển ở mép trên. Chú rể đi từ đầu này, cô dâu đi từ đầu kia,
// gặp nhau đúng đoạn giới thiệu hai người, rồi cùng đi tới cổng hoa ở đoạn cuối; mặt trời đi theo.
// Lướt ngược thì hai người đi ngược. Chỉ để ngắm: không chặn chạm, bản đứng yên không dựng.

const RE = '<svg viewBox="0 0 30 50" aria-hidden="true"><defs><radialGradient id="bs-ng-re" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#5f9bd6"/><stop offset="1" stop-color="#12457d"/></radialGradient></defs><circle cx="15" cy="38" r="9" fill="url(#bs-ng-re)" stroke="#d9b96a" stroke-width="1.4"/></svg>';
const DAU = '<svg viewBox="0 0 36 50" aria-hidden="true"><defs><radialGradient id="bs-ng-dau" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e7dcc0"/></radialGradient></defs><circle cx="18" cy="38" r="9" fill="url(#bs-ng-dau)" stroke="#d9b96a" stroke-width="1.4"/></svg>';
const KHACH = '<svg viewBox="0 0 26 50" aria-hidden="true"><circle cx="13" cy="40" r="6" fill="#7fc3d0" stroke="#d9b96a" stroke-width="1.2"/></svg>';

const kep = v => Math.min(1, Math.max(0, v));
const SO_DAU = 22;

export function duongDi(ctx) {
  if (ctx.reduced || typeof document === 'undefined') return;
  const goc = document.createElement('div');
  goc.className = 'bs-duong';
  goc.setAttribute('aria-hidden', 'true');
  goc.setAttribute('data-no-zoom', '');
  const dau = c => Array.from({ length: SO_DAU }, (_, i) => `<i class="bs-vet ${c}${i % 2 ? ' le' : ''}"></i>`).join('');
  goc.innerHTML = `<div class="troi"></div><i class="chieu"></i><i class="nang"></i><div class="bien"></div><div class="cat"></div>
<i class="cong a-cong"></i>${dau('re')}${dau('dau')}
<div class="nguoi re">${RE}</div><div class="nguoi dau">${DAU}</div><b class="tim">♥</b>`;
  document.body.append(goc);

  const $ = s => goc.querySelector(s);
  const re = $('.nguoi.re'), co = $('.nguoi.dau'), tim = $('.tim'), nang = $('.nang'), chieu = $('.chieu'), cong = $('.cong');
  const vetRe = [...goc.querySelectorAll('.bs-vet.re')], vetCo = [...goc.querySelectorAll('.bs-vet.dau')];

  // vị trí giữa của một cảnh theo cuộn trang; thiếu cảnh (thiệp cảm ơn, báo hỷ) thì lấy phần trăm cả trang
  const giua = (id, macDinh) => {
    const el = ctx.scene(id), het = document.documentElement.scrollHeight - innerHeight;
    if (!el) return het * macDinh;
    const r = el.getBoundingClientRect();
    return Math.min(het - 4, Math.max(1, r.top + scrollY + r.height / 2 - innerHeight / 2));
  };

  let cho = 0, nghi = 0, cu = scrollY;
  const ve = () => {
    cho = 0;
    const gap = giua('hai-nguoi', .3), toi = Math.max(gap + 1, giua('cam-on', 1));
    const y = scrollY, p = kep(y / gap), q = kep((y - gap) / (toi - gap));
    goc.classList.toggle('hien', y > innerHeight * .35);
    const w = goc.clientWidth, to = re.offsetWidth || 30;
    const tam = w - (cong.offsetWidth || 76) / 2 - 6;
    const hop = w * .4;
    // tâm hai người: trước khi gặp thì tiến lại từ hai đầu, sau đó sánh bước tới cổng
    const xRe = q > 0 ? hop + (tam - to * .45 - hop) * q : to * .7 + (hop - to * .7) * p;
    const xaCo = w * .8;
    const xCo = q > 0 ? xRe + to * .92 : xaCo + (hop + to * .92 - xaCo) * p;
    re.style.translate = `${(xRe - to / 2).toFixed(1)}px 0`;
    co.style.translate = `${(xCo - to / 2).toFixed(1)}px 0`;
    goc.classList.toggle('gap', p >= 1);
    goc.classList.toggle('toi', q >= .985);
    tim.style.translate = `${((xRe + xCo) / 2 - 8).toFixed(1)}px 0`;
    const t = (p * gap + q * (toi - gap)) / toi;
    nang.style.translate = `${(w * (.06 + .8 * t)).toFixed(1)}px ${(26 - Math.sin(Math.PI * (.12 + .76 * t)) * 22).toFixed(1)}px`;
    chieu.style.opacity = kep((t - .62) / .38).toFixed(2);
    cong.style.scale = (.58 + .42 * q).toFixed(3);
    // dấu chân hiện sau lưng người đi
    vetRe.forEach((v, i) => {
      const x = w * (i + .5) / SO_DAU;
      v.style.left = `${x.toFixed(1)}px`;
      v.classList.toggle('in', x < xRe - to * .45 && x > to * .5);
    });
    vetCo.forEach((v, i) => {
      const x = w * (i + .5) / SO_DAU;
      v.style.left = `${(x + 5).toFixed(1)}px`;
      v.classList.toggle('in', q > 0 ? (x > hop && x < xCo - to * .45) || (x > hop + to && x < xaCo) : x > xCo + to * .35 && x < xaCo);
    });
  };
  const hen = () => {
    if (Math.abs(scrollY - cu) > 1) {
      goc.classList.add('di');
      clearTimeout(nghi);
      nghi = setTimeout(() => goc.classList.remove('di'), 260);
      cu = scrollY;
    }
    cho ||= requestAnimationFrame(ve);
  };
  addEventListener('scroll', hen, { passive: true });
  addEventListener('resize', hen, { passive: true });
  ve();

  // khách nhận lời thì có thêm một người đứng chờ bên cổng hoa; gửi lời chúc thì một cánh chai nổi ngoài biển
  ctx.on('rsvp', p => {
    if (p?.attend === 'Không' || goc.querySelector('.nguoi.khach')) return;
    const k = document.createElement('div');
    k.className = 'nguoi khach';
    k.innerHTML = KHACH;
    goc.append(k);
  });
  ctx.on('wish', () => {
    if (goc.querySelectorAll('.chai').length >= 5) return;
    const c = document.createElement('i');
    c.className = 'chai';
    c.style.left = `${14 + goc.querySelectorAll('.chai').length * 13}%`;
    goc.append(c);
  });
  ctx.on('motion', ({ motion }) => {
    if (motion !== 'lite') return;
    removeEventListener('scroll', hen);
    removeEventListener('resize', hen);
    goc.remove();
  });
}

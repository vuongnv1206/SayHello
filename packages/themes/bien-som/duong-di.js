// Mạch chuyện chạy suốt thiệp: dải bờ biển ở mép trên. Chú rể đi từ đầu này, cô dâu đi từ đầu kia,
// gặp nhau đúng đoạn giới thiệu hai người, rồi cùng đi tới cổng hoa ở đoạn cuối; mặt trời đi theo.
// Lướt ngược thì hai người đi ngược. Chỉ để ngắm: không chặn chạm, bản đứng yên không dựng.

const RE = '<svg viewBox="0 0 30 50" aria-hidden="true"><path class="chan a" d="M13 31L10 47"/><path class="chan b" d="M17 31L20 47"/><path d="M8.5 16Q15 11.5 21.5 16L20.5 33H9.5Z" fill="#2f4a6b"/><path d="M12.5 14L15 22L17.5 14Z" fill="#fff"/><path d="M15 17.5V23" stroke="#c24b3a" stroke-width="1.6"/><path d="M20 18L25 28" stroke="#2f4a6b" stroke-width="3.4" stroke-linecap="round"/><circle cx="15.5" cy="8" r="5.8" fill="#f1c9a5"/><path d="M9.6 8C9 1 20 0 21.6 5C18 5.5 14 4.6 12.6 7C11.8 8.6 11.4 10 10.4 11Z" fill="#2b2320"/></svg>';
const DAU = '<svg viewBox="0 0 36 50" aria-hidden="true"><path class="voan" d="M17 3C7 5 1 17 2 37C8 33 12 24 15 14Z" fill="rgba(255,255,255,.88)" stroke="#7fa9c9" stroke-width=".9"/><path d="M15 17Q19 14.5 23 17C23 25 27 36 34 47Q20 51 6 47C13 38 15 26 15 17Z" fill="#fff" stroke="#5d8fb8" stroke-width="1.1"/><path d="M15.6 25.5Q19 27 22.8 25.5" stroke="#e7b85c" stroke-width="1.6" fill="none"/><circle cx="19.5" cy="9" r="5.6" fill="#f6d2b2"/><path d="M14 10C12 2 22 0 25 6C21 6 18 5.6 17 8C16.4 10 16 12 15 13Z" fill="#2b2320"/><circle cx="13.6" cy="6" r="3" fill="#2b2320"/><g><circle cx="26" cy="24" r="3.2" fill="#f48fa4"/><circle cx="29" cy="26.5" r="2.6" fill="#ffd45c"/><circle cx="25.4" cy="28" r="2.4" fill="#fff" stroke="#f48fa4" stroke-width=".8"/></g></svg>';
const KHACH = '<svg viewBox="0 0 26 50" aria-hidden="true"><path d="M17 30C20 22 20 17 20 14" stroke="#8a6a4a" stroke-width=".8" fill="none"/><ellipse cx="20" cy="8" rx="5.5" ry="7" fill="#f48fa4"/><path d="M9 36L8 47M13 36L14 47" stroke="#3d5a52" stroke-width="3" stroke-linecap="round"/><path d="M6 25Q11 20 16 25L17 38H5Z" fill="#7cc4b4"/><circle cx="11" cy="17" r="5" fill="#f1c9a5"/><path d="M6 16C6 10 16 10 16 16C13 13.5 9 13.5 6 16Z" fill="#4a362c"/></svg>';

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

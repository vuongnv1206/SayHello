// Hai chi tiết "sống" dùng chung cho bản thử: lịch tháng đánh dấu ngày cưới và một đợt rơi khi mở thiệp.
// Đợt rơi chạy một lần rồi tự dọn; mỗi bản thử chọn hình, màu và hướng riêng qua thuộc tính trên <body>.
(() => {
  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches;

  for (const el of document.querySelectorAll('[data-lich]')) {
    const [y, m, d] = el.dataset.lich.split('-').map(Number);
    const lech = (new Date(y, m - 1, 1).getDay() + 6) % 7, soNgay = new Date(y, m, 0).getDate();
    const o = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(t => `<b>${t}</b>`);
    for (let i = 0; i < lech; i++) o.push('<span></span>');
    for (let n = 1; n <= soNgay; n++) o.push(n === d ? `<span class="cuoi" aria-label="Ngày cưới, ${n} tháng ${m}"><i>${n}</i></span>` : `<span>${n}</span>`);
    el.innerHTML = `<p class="thang">Tháng ${m} năm ${y}</p><div class="o-ngay">${o.join('')}</div>`;
  }

  const { rung = 'canh', mau = '#f4a7b3', huong = 'xuong' } = document.body.dataset;
  const mauSac = mau.split(',');
  let dangRung = false;
  function tha(soHat = 36) {
    if (giam || dangRung) return;
    dangRung = true;
    const lop = document.createElement('div');
    lop.className = 'lop-rung';
    lop.setAttribute('aria-hidden', 'true');
    document.body.append(lop);
    const chay = [];
    for (let i = 0; i < soHat; i++) {
      const hat = document.createElement('i');
      const co = 6 + Math.random() * 10;
      hat.className = rung;
      hat.style.cssText = `left:${Math.random() * 100}%;width:${co}px;height:${rung === 'canh' ? co * 1.35 : co}px;--mau:${mauSac[i % mauSac.length]}`;
      lop.append(hat);
      const [tu, den] = huong === 'len' ? [innerHeight + 30, -40] : [-40, innerHeight + 30];
      const lac = (Math.random() - .5) * 120;
      chay.push(hat.animate(
        [{ transform: `translate(0, ${tu}px) rotate(0deg)`, opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .8 },
          { transform: `translate(${lac}px, ${den}px) rotate(${rung === 'bot' ? 0 : lac * 4}deg)`, opacity: 0 }],
        { duration: 2200 + Math.random() * 1800, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'both' }).finished);
    }
    Promise.allSettled(chay).then(() => { lop.remove(); dangRung = false; });
  }

  document.querySelector('[data-mo-thiep]')?.addEventListener('click', () => tha(), { once: true });
  const cuoi = document.querySelector('.cam-on');
  if (cuoi) {
    const quanSat = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { tha(26); quanSat.disconnect(); } }, { threshold: .35 });
    quanSat.observe(cuoi);
  }
})();

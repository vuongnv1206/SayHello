'use strict';
/* Mâm Quả: bản thử. Dữ liệu ở THIEP, markup sinh từ dữ liệu, hiệu ứng là các hàm dùng chung. */

const ANH = n => `../../assets/anh-minh-hoa/song-hy/anh${n}.jpg`;
const THIEP = {
  re: { goi: 'Nhật Minh', ten: 'Đoàn Nhật Minh', vai: 'Chú rể', anh: ANH(1) },
  dau: { goi: 'Thanh Trúc', ten: 'Huỳnh Thanh Trúc', vai: 'Cô dâu', anh: ANH(3) },
  ngay: '2027-10-24T17:30:00+07:00',
  amLich: 'Nhằm ngày 25 tháng 9 năm Đinh Mùi',
  anhDau: ANH(2), anhCuoi: ANH(6),
  album: [{ anh: ANH(4), chu: 'Ngày mình hẹn' }, { anh: ANH(5), chu: 'Về chung một nhà' }],
  nha: [
    { ben: 'Nhà trai', cha: 'Đoàn Quang Hải', me: 'Tôn Nữ Minh Tâm', que: 'Phường Thuận Hóa, Thành phố Huế', vao: 'ban-le-trai' },
    { ben: 'Nhà gái', cha: 'Huỳnh Văn Phước', me: 'Lê Thị Ngọc Lan', que: 'Phường Kim Long, Thành phố Huế', vao: 'ban-le-phai' },
  ],
  buoi: [
    { ten: 'Lễ vu quy', gio: '2027-10-24T07:00:00+07:00', noi: 'Tư gia nhà gái', dc: 'Phường Kim Long, Thành phố Huế', hinh: 'la-trau' },
    { ten: 'Lễ thành hôn', gio: '2027-10-24T09:30:00+07:00', noi: 'Tư gia nhà trai', dc: 'Phường Thuận Hóa, Thành phố Huế', hinh: 'qua-cau' },
    { ten: 'Tiệc cưới', gio: '2027-10-24T17:30:00+07:00', noi: 'Nhà hàng Bên Sông', dc: '12 Lê Lợi, Thành phố Huế', hinh: 'bong-do', chinh: true },
  ],
  dienThoai: '0000000000',
};

/* ---------- Tiện ích ---------- */
const $ = (s, g = document) => g.querySelector(s);
const $$ = (s, g = document) => [...g.querySelectorAll(s)];
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const NGAY = new Date(THIEP.ngay);
const TINH = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KHACH = (new URLSearchParams(location.search).get('k') || '').trim().slice(0, 60) || 'Quý khách';
const phan = iso => {
  const [, y, mo, d, h, mi] = iso.match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);
  const thu = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][new Date(Date.UTC(+y, mo - 1, +d)).getUTCDay()];
  return { y: +y, mo: +mo, d: +d, h: +h, mi, thu, gio: mi === '00' ? `${+h} giờ` : `${+h} giờ ${mi}` };
};
const P = phan(THIEP.ngay);
const NGAY_CHAM = `${P.d} . ${P.mo} . ${P.y}`;
const BUOI_CHINH = THIEP.buoi.find(b => b.chinh);

/* ---------- Mảnh markup dùng chung ---------- */
const art = (ten, cls = '', them = '') => `<img class="${cls}" src="art/${ten}.webp" alt="" draggable="false" ${them}>`;
const lop = (cls, noi = '', them = '') => `<div class="${cls}" ${them}>${noi}</div>`;
// vao: tên kiểu xuất hiện khi lướt tới (định nghĩa trong CSS); tre: thứ tự trễ
const vao = (kieu, tre = 0) => `data-vao="${kieu}" style="--tre:${tre}"`;
const ten2 = cls => `<span class="ten ${cls}"><span>${THIEP.re.goi}</span> <i>&amp;</i> <span>${THIEP.dau.goi}</span></span>`;
const dauMuc = (nho, to, kieu) => `<header class="dau-muc"><p class="nho" ${vao('gian-chu')}>${nho}</p><h2 ${vao(kieu, 1)}><span>${to}</span></h2><div class="gach" ${vao('keo-gach', 2)}><i></i></div></header>`;
const khungAnh = (anh, alt, cls) => `<figure class="khung ${cls}"><div class="long"><img src="${anh}" alt="${alt}" loading="lazy" data-sau="-0.05"></div></figure>`;
const gau = (tren = false) => `<div class="gau${tren ? ' nguoc' : ''}" aria-hidden="true"><i></i></div>`;
const phanThiep = (id, cls, noi) => `<section id="${id}" class="phan ${cls}" aria-labelledby="${id}-h">${noi.replace('<h2 ', `<h2 id="${id}-h" `)}</section>`;
const tuaTreo = ds => lop('day-tua', ds.map(([x, dai, tre]) => `<span style="--x:${x}%;--dai:${dai}px;--tre:${tre}s"><i></i>${art('tua')}</span>`).join(''), 'aria-hidden="true"');

/* ---------- Tráp: một cấu trúc nhiều lớp, dùng cho bìa, phần hồi âm và lời cảm ơn ---------- */
const MIENG = (() => { // đường cắt theo nửa dưới miệng tráp để trầu cau nằm trong lòng
  const nua = Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI; return `${((650 + 456 * Math.cos(a)) / 13).toFixed(1)}% ${((455 + 217 * Math.sin(a)) / 12).toFixed(1)}%`; });
  return `polygon(-30% -80%, 130% -80%, 130% 37.9%, ${nua.join(', ')}, -30% 37.9%)`;
})();
function trap({ ruot = '', khan = true, nap = true } = {}) {
  return `<div class="trap" aria-hidden="true">
    ${lop('t-bong')}
    ${art('trap-sau', 't-lop t-sau')}
    ${lop('t-loe', '<i></i><i></i>')}
    ${lop('t-ruot', ruot, `style="clip-path:${MIENG}"`)}
    ${art('trap-truoc', 't-lop t-truoc')}
    ${lop('t-loe tren', '<i></i>')}
    ${nap ? lop('t-nap', art('trap-nap', 't-lop') + lop('anh-loang', '<i></i>')) : ''}
    ${khan ? lop('t-khan', lop('t-tho', art('trap-khan', 't-lop') + lop('anh-loang', '<i></i>') + lop('lap-lanh', lap(14, () => '<b></b>')))) : ''}
  </div>`;
}
const LAP_LANH = [[50, 38], [44, 33], [57, 42], [23, 47], [30, 41], [77, 47], [70, 40], [36, 57], [64, 57], [50, 62], [15, 62], [85, 61], [50, 14], [38, 22]];
const datLapLanh = g => $$('.lap-lanh', g).forEach(l => [...l.children].forEach((b, i) => { b.style.cssText = `left:${LAP_LANH[i][0]}%;top:${LAP_LANH[i][1]}%;--tre:${(i * 1.37) % 4.6}s`; }));

/* ---------- Bìa ---------- */
function veBia() {
  return `
  ${lop('nen-gam', '', 'data-chuot="-6"')}
  ${lop('tia', '', 'aria-hidden="true"')}
  ${['trai', 'phai'].map(b => lop(`canh ${b}`, art('canh'), 'aria-hidden="true" data-chuot="18"')).join('')}
  ${tuaTreo([[6, 70, 0], [94, 70, -2.1], [30, 24, -1.2], [70, 24, -3]])}
  <header class="b-dau">
    <p class="nho">Thiệp mời cưới</p>
    <h1>${ten2('lon')}</h1>
    <p class="b-ngay"><span>${P.thu}</span><b>${NGAY_CHAM}</b></p>
  </header>
  <div class="b-san">
    <div class="san" data-chuot="8">
      ${lop('vang-trang', '<i></i>', 'aria-hidden="true"')}
      ${art('vong', 'vong')}
      ${trap({ ruot: art('trau-cau', 'trau') })}
      ${art('cum-trai', 'cum trai', 'data-chuot="14"')}
      ${art('cum-phai', 'cum phai', 'data-chuot="14"')}
      <button type="button" class="cham" data-mo aria-label="Chạm vào tráp để mở thiệp"><span>Chạm để mở tráp</span></button>
    </div>
  </div>
  <div class="b-chan">
    <p class="b-moi">Trân trọng kính mời</p>
    <p class="b-khach" data-khach></p>
    <p class="b-noi">${BUOI_CHINH.ten} ${phan(BUOI_CHINH.gio).gio}, ${BUOI_CHINH.noi}, Huế</p>
    <div class="b-nut">
      <button type="button" class="nut vang dai" data-mo>Mở thiệp</button>
      <button type="button" class="nut chu" data-bo>Xem thiệp ngay</button>
    </div>
  </div>
  ${lop('chop', '', 'aria-hidden="true"')}`;
}

/* ---------- Các phần trong thiệp ---------- */
function lich() {
  const dau = (new Date(Date.UTC(P.y, P.mo - 1, 1)).getUTCDay() + 6) % 7;
  const so = new Date(Date.UTC(P.y, P.mo, 0)).getUTCDate();
  return `<div class="lich" ${vao('lat-lich')}><p class="lich-ten">Tháng ${P.mo} năm ${P.y}</p><div class="o">
    ${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(t => `<b>${t}</b>`).join('')}${lap(dau, () => '<span></span>')}
    ${lap(so, i => `<span style="--i:${i}"${i + 1 === P.d ? ' class="chon" aria-label="ngày cưới"' : ''}>${i + 1}</span>`)}
  </div>${art('bong-cuc', 'goc')}</div>`;
}
const lienKet = b => {
  const bd = new Date(b.gio), f = d => d.toISOString().replace(/[-:]|\.\d+/g, ''), noi = `${b.noi}, ${b.dc}`;
  const q = encodeURIComponent;
  return `<p class="lk"><a class="nut vang" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q(noi)}">Chỉ đường</a>
  <a class="nut vien" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${q(`${b.ten} ${THIEP.re.goi} & ${THIEP.dau.goi}`)}&dates=${f(bd)}/${f(new Date(+bd + 72e5))}&location=${q(noi)}">Lưu vào lịch</a></p>`;
};
const theBuoi = (b, i) => { const p = phan(b.gio); return `<article class="buoi${b.chinh ? ' chinh' : ''}" ${vao('mo-nap', i)}><div class="the">
  <span class="vat">${art(b.hinh)}</span>
  <h3>${b.ten}</h3>
  <p class="gio">${p.gio}</p><p class="thu">${p.thu}, ${p.d} tháng ${p.mo}, ${p.y}</p>
  <p class="noi">${b.noi}</p><p>${b.dc}</p>${lienKet(b)}
</div></article>`; };

function veThiep() {
  const { re, dau } = THIEP;
  return [
    phanThiep('mo-dau', 'dem', `
      ${lop('nen-gam', '', 'data-sau="0.12"')}${lop('tia')}
      ${lop('canh trai', art('canh'), 'data-sau="0.22" aria-hidden="true"')}${lop('canh phai', art('canh'), 'data-sau="0.3" aria-hidden="true"')}
      <div class="md">
        <div class="md-anh" ${vao('mo-tron')}>
          ${lop('vien-mam', '<i></i>', 'aria-hidden="true"')}
          ${khungAnh(THIEP.anhDau, `Ảnh cưới của ${re.goi} và ${dau.goi}`, 'tron')}
          ${art('cum-trai', 'cum trai', 'data-sau="-0.07"')}${art('cum-phai', 'cum phai', 'data-sau="-0.12"')}
        </div>
        <div class="md-chu">
          <p class="nho" ${vao('gian-chu', 1)}>Lễ thành hôn</p>
          <h2 ${vao('viet', 2)}>${ten2('lon')}</h2>
          <p class="md-ngay" ${vao('dong-dau', 3)}><span>${P.thu}</span><b>${P.d}</b><span>Tháng ${P.mo}, ${P.y}</span></p>
          <p class="md-am" ${vao('noi-len', 4)}>${THIEP.amLich}</p>
          <p class="md-moi" ${vao('noi-len', 5)}>Thân mời <b data-khach></b> đến chung vui cùng hai gia đình</p>
          <p ${vao('noi-len', 6)}><a class="nut vang" href="#hoi-am">Xác nhận tham dự</a></p>
        </div>
      </div>`),
    phanThiep('hai-nha', 'son', `${gau()}
      ${lop('nen-gam', '', 'data-sau="0.1"')}
      ${lop('canh trai', art('canh'), 'data-sau="0.2" aria-hidden="true"')}${lop('canh phai', art('canh'), 'data-sau="0.14" aria-hidden="true"')}
      ${dauMuc('Trân trọng báo tin', 'Hai họ nên duyên', 'viet')}
      <div class="nha-luoi">
        ${THIEP.nha.map(n => `<article class="nha" ${vao(n.vao)}><div class="bang">
          <h3>${n.ben}</h3><p>Ông <b>${n.cha}</b></p><p>Bà <b>${n.me}</b></p><p class="que">${n.que}</p></div></article>`).join(`<div class="hy" ${vao('xoay-an', 1)} aria-hidden="true">${lop('vien-mam', '<i></i>')}${art('hy')}</div>`)}
      </div>
      <p class="loi" ${vao('noi-len', 1)}>Lễ thành hôn của con chúng tôi được cử hành đúng ngày lành. Sự hiện diện của <b data-khach></b> là niềm vinh hạnh của hai gia đình.</p>`),
    phanThiep('doi-ta', 'nga', `${gau()}
      ${lop('canh trai', art('canh'), 'data-sau="0.18" aria-hidden="true"')}
      ${dauMuc('Hai chúng mình', 'Chú rể và cô dâu', 'hoa-no')}
      <div class="doi">
        ${[re, dau].map((x, i) => `<article class="nguoi">
          <div class="nguoi-anh" ${vao('keo-khan', i)}>${khungAnh(x.anh, `Ảnh ${x.vai.toLowerCase()} ${x.ten}`, 'vom')}
            <div class="man" aria-hidden="true"></div>
            ${art(i ? 'cum-phai' : 'cum-trai', 'cum', 'data-sau="-0.08"')}</div>
          <p class="nho" ${vao('gian-chu', i)}>${x.vai}</p>
          <h3 ${vao('viet', i + 1)}><span>${x.goi}</span></h3>
          <p class="ho" ${vao('noi-len', i + 2)}>${x.ten}</p>
        </article>`).join('')}
      </div>`),
    phanThiep('thoi-gian', 'ngoc', `${gau()}
      ${lop('nen-gam', '', 'data-sau="0.1"')}
      ${tuaTreo([[5, 90, -.4], [95, 120, -2.4]])}
      ${dauMuc('Ngày lành tháng tốt', 'Thời gian và địa điểm', 'tha-xuong')}
      <div class="tg">
        <div class="tg-lich">${lich()}
          <div class="dem-nguoc" ${vao('noi-len', 1)} role="timer" aria-label="Đếm ngược tới tiệc cưới">${['ngày', 'giờ', 'phút', 'giây'].map(d => `<p><b data-dem>0</b><span>${d}</span></p>`).join('')}</div>
        </div>
        <div class="cac-buoi">${THIEP.buoi.map(theBuoi).join('')}</div>
      </div>`),
    phanThiep('album', 'son', `${gau()}
      ${lop('tia')}
      ${dauMuc('Kỷ niệm', 'Những ngày thương', 'viet')}
      <div class="album">${THIEP.album.map((a, i) => `<div class="tam" ${vao(i ? 'xoe-phai' : 'xoe-trai', i)}><figure>${khungAnh(a.anh, `Ảnh cưới ${i + 1}`, 'vuong')}<figcaption>${a.chu}</figcaption></figure>${art(i ? 'bong-dao' : 'bong-do', 'ghim')}</div>`).join('')}</div>`),
    phanThiep('hoi-am', 'ngoc', `${gau()}
      ${lop('canh phai', art('canh'), 'data-sau="0.16" aria-hidden="true"')}
      ${dauMuc('Hồi âm', 'Xác nhận tham dự', 'hoa-no')}
      <div class="ha">
        <div class="ha-trap" ${vao('khui-trap')}>${trap({ ruot: art('trau-cau', 'trau'), khan: false })}</div>
        <div class="ha-to" ${vao('rut-thiep', 1)}><form class="phieu" novalidate>
          <p class="phieu-dan">Xin vui lòng báo trước ngày ${phan('2027-10-10T00:00').d} tháng ${P.mo} để hai gia đình đón tiếp chu đáo.</p>
          <label>Quý danh<input name="ten" required maxlength="60" autocomplete="name"></label>
          <fieldset><legend>Quý khách sẽ đến chứ?</legend><div class="chon-2">
            ${[['co', 'Sẽ đến chung vui'], ['khong', 'Xin cáo lỗi']].map(([v, t], i) => `<label class="the-chon"><input type="radio" name="den" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
          <label>Số người đi cùng<select name="so">${lap(5, i => `<option value="${i}">${i ? `${i} người` : 'Đi một mình'}</option>`)}</select></label>
          <label>Lời chúc<textarea name="chuc" rows="3" maxlength="300"></textarea></label>
          <button class="nut vang dai" type="submit">Gửi xác nhận</button>
          <p class="phieu-loi" role="status" aria-live="polite"></p>
        </form></div>
      </div>`),
    phanThiep('cam-on', 'dem', `${gau()}
      ${lop('tia')}
      <div class="co">
        <figure class="co-anh" ${vao('mo-tron')}>${khungAnh(THIEP.anhCuoi, `Ảnh cưới của ${re.goi} và ${dau.goi}`, 'vom')}</figure>
        <div class="co-chu">
          <h2 ${vao('viet', 1)}><span>Lời cảm ơn</span></h2>
          <p ${vao('noi-len', 2)}>Cảm ơn <b data-khach></b> đã dành thời gian chung vui. Hẹn gặp nhau bên mâm trầu, chén rượu hồng.</p>
          <p class="ky" ${vao('noi-len', 3)}>${re.goi} &amp; ${dau.goi}</p>
          <p class="lien-he" ${vao('noi-len', 4)}>Liên hệ gia đình: ${THIEP.dienThoai}</p>
        </div>
        <div class="co-trap" ${vao('day-trap')}><div class="san">${art('vong', 'vong')}${trap({ nap: true })}</div></div>
        <button type="button" class="nut chu" data-lai>Xem lại cảnh mở tráp</button>
      </div>`),
  ].join('');
}

/* ---------- Hạt: một bộ máy canvas cho cánh hoa rơi, bụi vàng và pháo hoa giấy ---------- */
const Hat = (() => {
  const c = $('#hat'), x = c.getContext('2d'), ds = [];
  let W = 0, H = 0, chay = false, truoc = 0, nen = 0;
  const co = () => { const k = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * k; c.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); };
  addEventListener('resize', co); co();
  const R = (a, b) => a + Math.random() * (b - a);
  const LOAI = {
    canh: { mau: ['#e8343c', '#c9101f', '#ffb7a8', '#fff0d2', '#f58a7e'], r: [5, 10], g: 9, can: .6, ve(p) { x.beginPath(); x.moveTo(0, -p.r); x.bezierCurveTo(p.r * 1.1, -p.r * .8, p.r * .9, p.r * .7, 0, p.r); x.bezierCurveTo(-p.r * .9, p.r * .5, -p.r, -p.r * .8, 0, -p.r); x.fill(); } },
    la: { mau: ['#8fc23e', '#5d9a2c', '#c3de6a'], r: [6, 10], g: 12, can: .6, ve(p) { x.beginPath(); x.moveTo(0, -p.r * 1.3); x.quadraticCurveTo(p.r * 1.1, -p.r * .2, p.r * .4, p.r * .8); x.quadraticCurveTo(0, p.r * .5, -p.r * .4, p.r * .8); x.quadraticCurveTo(-p.r * 1.1, -p.r * .2, 0, -p.r * 1.3); x.fill(); } },
    vang: { mau: ['#ffe9a8', '#f4c85a', '#fff8e0'], r: [1.4, 3.6], g: -4, can: .9, ve(p) { const k = .55 + .45 * Math.sin(p.t * 7 + p.pha); x.globalAlpha *= k; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? p.r * .45 : p.r * 2.2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); } },
    giay: { mau: ['#f4c85a', '#fff0bd', '#d9101f'], r: [3, 6], g: 150, can: 1.4, ve(p) { x.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); } },
  };
  const them = (loai, o) => { const l = LOAI[loai]; ds.push({ l, mau: l.mau[Math.random() * l.mau.length | 0], r: R(...l.r), x: 0, y: 0, vx: 0, vy: 0, t: 0, song: 99, goc: R(0, 6.3), quay: R(-2, 2), pha: R(0, 6.3), a: 1, ...o }); bat(); };
  function buoc(t) {
    const dt = Math.min(.04, (t - truoc) / 1000 || .016); truoc = t;
    x.clearRect(0, 0, W, H);
    if (nen && ds.filter(p => p.nen).length < nen && Math.random() < .12) {
      const k = Math.random(), loai = k < .52 ? 'canh' : k < .62 ? 'la' : 'vang';
      them(loai, { nen: true, x: R(0, W), y: loai === 'vang' ? R(H * .3, H) : -16, vx: R(-14, 14), vy: loai === 'vang' ? R(-26, -8) : R(28, 60), song: loai === 'vang' ? R(3, 6) : 30, a: .85 });
    }
    for (let i = ds.length - 1; i >= 0; i--) {
      const p = ds[i]; p.t += dt;
      if (p.t < 0) continue;
      if (!p.nen) { const m = Math.exp(-p.l.can * dt * 2); p.vx *= m; p.vy *= m; p.vy += (p.l.g + 40) * dt; }
      p.x += (p.vx + Math.sin(p.t * 1.7 + p.pha) * 16) * dt; p.y += p.vy * dt; p.goc += p.quay * dt;
      if (p.t > p.song || p.y > H + 30 || p.y < -60) { ds.splice(i, 1); continue; }
      x.save(); x.translate(p.x, p.y); x.rotate(p.goc);
      x.globalAlpha = p.a * Math.min(1, p.t * 3, (p.song - p.t) * 1.5);
      if (p.l !== LOAI.vang) x.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 2.4 + p.pha)));
      x.fillStyle = p.mau; p.l.ve(p); x.restore();
    }
    if (ds.length || nen) requestAnimationFrame(buoc); else chay = false;
  }
  function bat() { if (!chay && !TINH) { chay = true; truoc = performance.now(); requestAnimationFrame(buoc); } }
  return {
    nen(n) { if (TINH) return; nen = n; bat(); },
    bung(px, py, { so = 40, loai = ['vang', 'canh'], luc = 360, tre = 0 } = {}) {
      if (TINH) return;
      for (let i = 0; i < so; i++) { const a = R(0, 6.283), v = R(.25, 1) * luc, l = loai[i % loai.length]; them(l, { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - luc * .35, song: R(1.1, 2.6), t: -tre - R(0, .18), quay: R(-7, 7), r: R(...LOAI[l].r) }); }
    },
  };
})();
const tamCua = (el, fx = .5, fy = .5) => { const r = el.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; };

/* ---------- Hiệu ứng lướt: xuất hiện (diễn lại mỗi lần tới), trôi nhiều lớp, rê chuột ---------- */
function xuatHien(goc) {
  const ds = $$('[data-vao]', goc);
  if (TINH || !('IntersectionObserver' in window)) return ds.forEach(e => e.classList.add('hien'));
  const io = new IntersectionObserver(m => m.forEach(e => {
    if (e.intersectionRatio >= .18) {
      if (!e.target.classList.contains('hien')) { e.target.classList.add('hien'); NO[e.target.dataset.vao]?.(e.target); }
    } else if (!e.isIntersecting) e.target.classList.remove('hien');
  }), { threshold: [0, .18] });
  ds.forEach(e => io.observe(e));
}
// kiểu vào nào có thêm hạt bung
const bungTai = (tre, fx, fy, o) => el => setTimeout(() => { if (el.classList.contains('hien')) Hat.bung(...tamCua(el, fx, fy), o); }, tre);
const NO = {
  'khui-trap': bungTai(900, .5, .4, { so: 46, luc: 330 }),
  'dong-dau': bungTai(650, .5, .5, { so: 18, loai: ['vang'], luc: 200 }),
  'hoa-no': bungTai(500, .5, .5, { so: 16, loai: ['canh', 'vang'], luc: 220 }),
  'day-trap': bungTai(1500, .5, .45, { so: 34, loai: ['vang', 'canh', 'la'], luc: 280 }),
};
function troi() {
  if (TINH) return;
  const ds = $$('#thiep [data-sau]').map(el => [el, +el.dataset.sau, el.closest('.khung, .phan')]);
  let cho = false;
  const ve = () => {
    cho = false;
    for (const [el, k, cha] of ds) {
      const r = cha.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) continue;
      el.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * k).toFixed(1)}px`;
    }
  };
  const nghe = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', nghe, { passive: true }); addEventListener('resize', nghe); nghe();
}
function reChuot(g) {
  if (TINH || !matchMedia('(pointer: fine)').matches) return;
  const ds = $$('[data-chuot]', g).map(el => [el, +el.dataset.chuot]);
  g.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    ds.forEach(([el, k]) => { el.style.translate = `${(x * k).toFixed(1)}px ${(y * k * .7).toFixed(1)}px`; });
  });
}

// phần nằm ngoài màn hình thì tạm dừng chuyển động lặp cho nhẹ máy
function nghiNgoi(goc) {
  if (TINH || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(m => m.forEach(e => e.target.classList.toggle('ngoai', !e.isIntersecting)), { rootMargin: '120px' });
  $$('.phan', goc).forEach(e => io.observe(e));
}

/* ---------- Mở thiệp ---------- */
const bia = $('#bia'), thiep = $('#thiep');
let hen = [];
const sau = (ms, f) => hen.push(setTimeout(f, ms));
function vaoThiep() {
  hen.forEach(clearTimeout); hen = [];
  if (bia.classList.contains('xong')) return;
  bia.classList.add('xong');
  thiep.inert = false; document.body.classList.remove('khoa'); scrollTo(0, 0);
  thiep.classList.add('mo');
  xuatHien(thiep); dispatchEvent(new Event('scroll'));
  Hat.nen(innerWidth > 900 ? 26 : 11);
  sau(TINH ? 0 : 800, () => { bia.hidden = true; $('#mo-dau').setAttribute('tabindex', '-1'); $('#mo-dau').focus({ preventScroll: true }); });
}
function moTrap(e) {
  if (TINH) return vaoThiep();
  if (bia.classList.contains('mo')) return;
  bia.classList.add('mo');
  const t = $('.trap', bia);
  if (e?.clientX) Hat.bung(e.clientX, e.clientY, { so: 16, loai: ['vang'], luc: 220 });
  sau(250, () => Hat.bung(...tamCua(t, .5, .4), { so: 26, loai: ['vang'], luc: 260 }));
  sau(1250, () => { Hat.bung(...tamCua(t, .5, .4), { so: 110, loai: ['vang', 'canh', 'vang', 'giay', 'la'], luc: Math.min(620, innerWidth * .9 + 180) }); });
  sau(1750, () => Hat.bung(...tamCua(t, .5, .3), { so: 40, loai: ['canh', 'vang'], luc: 300 }));
  sau(3150, vaoThiep);
}
function xemLai() {
  hen.forEach(clearTimeout); hen = [];
  Hat.nen(0);
  thiep.inert = true; thiep.classList.remove('mo');
  $$('[data-vao]', thiep).forEach(e => e.classList.remove('hien'));
  scrollTo(0, 0); document.body.classList.add('khoa');
  bia.hidden = false; bia.className = '';
  Hat.nen(10);
  $('.nut.dai', bia).focus({ preventScroll: true });
}

/* ---------- Đếm ngược, hồi âm ---------- */
function demNguoc() {
  const o = $$('[data-dem]');
  const ve = () => {
    const s = Math.max(0, (NGAY - Date.now()) / 1000 | 0);
    [s / 86400 | 0, s / 3600 % 24 | 0, s / 60 % 60 | 0, s % 60].forEach((v, i) => {
      const t = String(v).padStart(2, '0');
      if (o[i].textContent === t) return;
      o[i].textContent = t;
      if (!TINH) o[i].animate([{ transform: 'rotateX(-80deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1.3)' });
    });
  };
  ve(); setInterval(ve, 1000);
}
function hoiAm() {
  const f = $('form.phieu'), loi = $('.phieu-loi', f);
  if (KHACH !== 'Quý khách') f.ten.value = KHACH;
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.ten.value.trim()) { loi.textContent = 'Xin cho biết quý danh.'; f.ten.focus(); return; }
    loi.textContent = f.den.value === 'co' ? 'Cảm ơn quý khách. Hẹn gặp trong ngày vui. (Bản thử: chưa gửi đi đâu.)' : 'Cảm ơn quý khách đã hồi âm. (Bản thử: chưa gửi đi đâu.)';
    Hat.bung(...tamCua($('button[type=submit]', f)), { so: 50, loai: ['giay', 'vang', 'canh'], luc: 330 });
  });
}

/* ---------- Khởi tạo ---------- */
document.documentElement.classList.toggle('tinh', TINH);
bia.innerHTML = veBia();
thiep.innerHTML = veThiep();
$$('[data-khach]').forEach(e => { e.textContent = KHACH; });
datLapLanh(document);
reChuot(bia);
bia.addEventListener('click', e => {
  if (e.target.closest('[data-bo]')) return vaoThiep();
  const mo = e.target.closest('[data-mo]');
  if (mo) moTrap(e);
});
thiep.addEventListener('click', e => {
  if (e.target.closest('[data-lai]')) return xemLai();
  const a = e.target.closest('a[href^="#"]');
  if (a) { e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: TINH ? 'auto' : 'smooth' }); }
});
troi(); nghiNgoi(thiep); demNguoc(); hoiAm();
Hat.nen(10);

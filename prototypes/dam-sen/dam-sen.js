/* Đầm Sen Trăng: dữ liệu giả, dựng các phần từ dữ liệu, bìa sống động, cảnh sen nở và thân thiệp. */
(function () {
  'use strict';
  const { tinh, kep, lerp, em, doan, ngau, moiNhip, veKhiThay, khiThay, boHat, matNuoc, senSong, vaoCanh, thiSai } = window.HU;
  const $ = (s, g = document) => g.querySelector(s);
  const $$ = (s, g = document) => [...g.querySelectorAll(s)];

  /* ================= Dữ liệu mẫu (giả) ================= */
  const ANH = '../../assets/anh-minh-hoa/';
  const DL = {
    re: { ten: 'Gia Khang', day: 'Trần Gia Khang', vai: 'Chú rể', nha: 'Nhà trai', thu: 'Trưởng nam', cha: 'Trần Văn Phúc', me: 'Lê Thị Hạnh', que: '12 đường Hàng Sen, phường Thuận Hoà, Huế', anh: 'thu-tay/anh4.jpg' },
    dau: { ten: 'Ngọc Liên', day: 'Phạm Ngọc Liên', vai: 'Cô dâu', nha: 'Nhà gái', thu: 'Út nữ', cha: 'Phạm Quốc Bảo', me: 'Võ Thị Thanh', que: '45 đường Bến Trăng, phường Vỹ Dạ, Huế', anh: 'thu-tay/anh5.jpg' },
    ngay: new Date(2027, 2, 21, 17, 30),
    amLich: 'Nhằm ngày 14 tháng 2 năm Đinh Mùi',
    noi: { ten: 'Sảnh Sen Vàng', nha: 'Nhà hàng Hồ Tịnh', diaChi: '08 đường Đầm Sen, Huế', anh: 'cuon-phim/anh5.jpg' },
    le: [
      { ten: 'Lễ vu quy', gio: '08:00', noi: 'Tư gia nhà gái', chu: 'Nhà gái đón họ, trao duyên', sen: 'sen-ho' },
      { ten: 'Lễ thành hôn', gio: '10:30', noi: 'Tư gia nhà trai', chu: 'Hai họ chứng giám trước gia tiên', sen: 'sen-nghieng' },
      { ten: 'Tiệc cưới', gio: '17:30', noi: 'Sảnh Sen Vàng', chu: 'Đón khách từ 17:00, khai tiệc 18:00', sen: 'sen-no', chinh: true },
    ],
    khoanh: [
      { anh: 'den-long/anh4.jpg', chu: 'Ngày đầu quen' },
      { anh: 'den-long/anh6.jpg', chu: 'Đêm trăng hẹn ước' },
      { anh: 've-may-bay/anh4.jpg', chu: 'Chuyến đi chung' },
    ],
    anhDau: 'den-long/anh2.jpg',
    anhCam: 'khoa-tinh/anh2.jpg',
    dienThoai: '0000000000',
  };
  const N = DL.ngay;
  const so2 = n => String(n).padStart(2, '0');
  const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const ngayCham = `${so2(N.getDate())}.${so2(N.getMonth() + 1)}.${N.getFullYear()}`;
  const KHACH = (new URLSearchParams(location.search).get('k') || '').trim().slice(0, 60) || 'Quý khách';
  const sach = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const lap = (ds, fn) => ds.map(fn).join('');

  /* ================= Mảnh dựng dùng chung ================= */
  /* Các dáng khung ảnh thếp vàng, cùng một hàm dựng; toạ độ trong ô 300 x 400 (tròn: 300 x 300) */
  const DANG = {
    vom: { o: '0 0 300 400', sao: [[150, 10], [288, 210], [34, 388]], d: 'M150 10C170 52 214 60 248 92C276 118 288 150 288 190V372Q288 388 272 388H28Q12 388 12 372V190C12 150 24 118 52 92C86 60 130 52 150 10Z' },
    trang: { o: '0 0 300 300', sao: [[52, 52], [276, 192]], d: 'M150 12A138 138 0 1 1 149.9 12Z' },
    ngang: { o: '0 0 400 300', sao: [[356, 12], [12, 200], [250, 288]], d: 'M44 12H356C356 30 370 44 388 44V256C370 256 356 270 356 288H44C44 270 30 256 12 256V44C30 44 44 30 44 12Z' },
    canh: { o: '0 0 300 400', sao: [[150, 10], [286, 266]], d: 'M150 10C234 70 290 150 290 244C290 334 226 388 150 388C74 388 10 334 10 244C10 150 66 70 150 10Z' },
  };
  let soKhung = 0;
  function khungAnh(anh, dang, nhan, them = '') {
    const { o, d, sao } = DANG[dang], id = `k${++soKhung}`, [, , w, h] = o.split(' ').map(Number);
    const net = (rong, mau, ty = 1, kieu = '') => `<path d="${d}" fill="none" stroke="${mau}" stroke-width="${rong}" ${kieu} transform="translate(${w / 2} ${h / 2}) scale(${ty}) translate(${-w / 2} ${-h / 2})"/>`;
    return `<figure class="khung k-${dang} ${them}" style="aspect-ratio:${w}/${h}">
      <div class="khung-long" style="clip-path:url(#${id})"><img src="${ANH + anh}" alt="${nhan}"></div>
      <svg viewBox="${o}" aria-hidden="true">
      <clipPath id="${id}" clipPathUnits="objectBoundingBox"><path d="${d}" transform="scale(${1 / w} ${1 / h})"/></clipPath>
      <clipPath id="${id}-t"><path d="${d}"/></clipPath>
      <g clip-path="url(#${id}-t)">${net(30, 'rgba(24,8,48,.35)')}</g>
      ${net(13, '#3a2150')}${net(10, 'url(#vang)')}${net(1.4, '#fff8dc', 1.022)}${net(2.6, 'url(#vang)', .925)}${net(3.4, '#fff0be', 1, 'stroke-dasharray="0.1 11" stroke-linecap="round"')}
    </svg>${lap(sao, ([x, y], i) => `<i class="lap-lanh" style="left:${x / w * 100}%;top:${y / h * 100}%;--i:${i}"></i>`)}</figure>`;
  }
  const hinh = (ten, cls, them = '') => `<img class="${cls}" src="art/${ten}.webp" alt="" aria-hidden="true" ${them}>`;
  const hoaVan = '<span class="hoa-van" data-vao="keo" aria-hidden="true"><i></i><img src="art/sen-no.webp" alt=""><i></i></span>';
  const dauPhan = (nhan, ten) => `<header class="dau-phan"><p class="kicker" data-vao="gian">${nhan}</p><h2 data-vao="viet">${ten}</h2>${hoaVan}</header>`;
  const bonGoc = () => lap(['tl', 'tr', 'bl', 'br'], g => `<i class="goc ${g}" aria-hidden="true"></i>`);
  const phan = (id, noi) => `<section class="phan" id="${id}" aria-labelledby="">${noi}</section>`;
  const nut = (chu, thuoc, the = 'button') => `<${the} class="nut" ${thuoc}><span>${chu}</span></${the}>`;

  /* ================= Thân thiệp ================= */
  function lich() {
    const y = N.getFullYear(), m = N.getMonth(), dau = (new Date(y, m, 1).getDay() + 6) % 7, so = new Date(y, m + 1, 0).getDate();
    const o = Array.from({ length: dau + so }, (_, i) => {
      const d = i - dau + 1;
      if (d < 1) return '<span></span>';
      const chon = d === N.getDate();
      return `<span class="o${chon ? ' chon' : ''}" data-vao="suong" style="--i:${(i % 7) + Math.floor(i / 7)}"${chon ? ' aria-label="Ngày cưới"' : ''}>${chon ? hinh('sen-no', 'o-sen') : ''}<b>${d}</b></span>`;
    });
    return `<div class="lich bang"><p class="lich-thang">Tháng ${m + 1} · ${y}</p><div class="lich-luoi">${lap(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], t => `<em>${t}</em>`)}${o.join('')}</div></div>`;
  }
  const nguoi = (p, huong) => `
    <article class="nguoi">
      <div class="chan-dung" data-vao="${huong}" data-nghieng>
        <i class="vong-quay" aria-hidden="true"></i>${khungAnh(p.anh, 'trang', `${p.vai} ${p.day}`)}
        ${hinh('sen-nghieng', 'dinh-sen a')}${hinh('sen-bup', 'dinh-sen b')}
      </div>
      <div class="ly-lich" data-so-le="len">
        <p class="kicker">${p.nha}</p>
        <p class="cha-me">Ông ${p.cha}<br>Bà ${p.me}</p>
        <p class="thu">${p.thu} · ${p.vai}</p>
        <p class="ho-ten">${p.day}</p>
        <p class="que">${p.que}</p>
      </div>
    </article>`;

  const PHAN = [
    phan('thiep', `
      <div class="tam-thiep" data-vao="nang">
        ${bonGoc()}
        <p class="kicker" data-vao="gian">Lễ thành hôn</p>
        <h2 class="ten">
          <span data-vao="viet">${DL.re.ten}</span><i data-vao="no">&amp;</i><span data-vao="viet" style="--i:3">${DL.dau.ten}</span>
        </h2>
        ${hoaVan}
        <p class="loi" data-vao="len">Trân trọng kính mời</p>
        <p class="khach" data-vao="no">${sach(KHACH)}</p>
        <p class="loi" data-vao="len">đến dự tiệc chung vui trong ngày thành hôn của chúng tôi</p>
        <div data-vao="troi-len" class="anh-dau" data-nghieng>${khungAnh(DL.anhDau, 'vom', `${DL.re.ten} và ${DL.dau.ten}`)}${hinh('sen-ho', 'dinh-sen a')}${hinh('sen-no', 'dinh-sen b')}</div>
        <div class="ngay-lon" data-so-le="lat">
          <p><span>${THU[N.getDay()]}</span><span>${so2(N.getHours())}:${so2(N.getMinutes())}</span></p>
          <p class="so">${so2(N.getDate())}</p>
          <p><span>Tháng ${so2(N.getMonth() + 1)}</span><span>${N.getFullYear()}</span></p>
        </div>
        <p class="am-lich" data-vao="len">${DL.amLich}</p>
        ${hinh('cum', 'cum', 'data-vao="moc-len"')}
      </div>
      <p class="luot" aria-hidden="true">Lướt xuống</p>`),

    phan('hai-nha', `${dauPhan('Hai họ hân hoan báo tin', 'Hai nhà chung vui')}<div class="doi">${nguoi(DL.re, 'quay-trai')}<span class="hy" data-vao="no" aria-hidden="true">&amp;</span>${nguoi(DL.dau, 'quay-phai')}</div>`),

    phan('ngay-le', `${dauPhan('Thời gian', 'Giờ lành dưới trăng')}
      <canvas class="gon" aria-hidden="true"></canvas>
      <ol class="le">${lap(DL.le, (l, i) => `
        <li class="le-muc${l.chinh ? ' chinh' : ''}" data-vao="noi" style="--i:${i}">
          <div class="den">${hinh('la-noi', 'den-la')}${hinh(l.sen, 'den-sen')}</div>
          <div class="bang"><p class="gio">${l.gio}</p><h3>${l.ten}</h3><p>${l.noi}</p><p class="nho">${l.chu}</p></div>
        </li>`)}</ol>
      <div class="lich-dem">
        ${lich()}
        <div class="dem" role="timer" aria-label="Đếm ngược đến ngày cưới">${lap(['Ngày', 'Giờ', 'Phút', 'Giây'], (t, i) => `<p data-vao="lat" style="--i:${i}"><b data-dem="${i}">00</b><span>${t}</span></p>`)}</div>
      </div>`),

    phan('noi-den', `${dauPhan('Địa điểm', DL.noi.ten)}
      <div class="noi">
        <div data-vao="gon" class="noi-anh" data-nghieng>${khungAnh(DL.noi.anh, 'ngang', `Nơi tổ chức tiệc cưới`)}${hinh('sen-nghieng', 'dinh-sen a')}</div>
        <div class="bang" data-vao="mo-cua">
          ${bonGoc()}
          <p class="noi-nha">${DL.noi.nha}</p><p>${DL.noi.diaChi}</p><p class="nho">Có bãi giữ xe. Liên hệ nhà cưới: ${DL.dienThoai}</p>
          <div class="hang">${nut('Chỉ đường', `href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DL.noi.nha + ' ' + DL.noi.diaChi)}" target="_blank" rel="noopener"`, 'a')}<a class="nut-chu" href="tel:${DL.dienThoai}">Gọi nhà cưới</a></div>
        </div>
      </div>`),

    phan('khoanh-khac', `${dauPhan('Chuyện hai đứa', 'Những mùa trăng')}
      <div class="quat" data-vao="xoe">${lap(DL.khoanh, (k, i) => `<div class="tam" style="--k:${i - 1}" data-nghieng>${khungAnh(k.anh, 'canh', k.chu)}<p>${k.chu}</p></div>`)}</div>`),

    phan('xac-nhan', `${dauPhan('Xin hồi âm trước ngày 10.03', 'Xác nhận tham dự')}
      <div class="bang don" data-vao="mo-thu">
        ${bonGoc()}
        <form novalidate>
          <label>Tên của bạn<input name="ten" autocomplete="name" required maxlength="60" value="${KHACH === 'Quý khách' ? '' : sach(KHACH)}"></label>
          <fieldset><legend>Bạn sẽ đến chung vui chứ?</legend>
            <div class="chon-hang">${lap([['co', 'Tôi sẽ đến', 'sen-no'], ['khong', 'Tiếc quá, hẹn dịp khác', 'sen-bup']], ([v, t, a], i) => `<label class="chon"><input type="radio" name="den" value="${v}"${i ? '' : ' checked'}><span>${hinh(a, '')}${t}</span></label>`)}</div>
          </fieldset>
          <label>Số người đi cùng<select name="so">${lap([1, 2, 3, 4], n => `<option>${n} người</option>`)}</select></label>
          <label>Lời chúc gửi đôi trẻ<textarea name="chuc" rows="3" maxlength="300" placeholder="Chúc hai bạn trăm năm hạnh phúc"></textarea></label>
          <p class="loi-nhap" role="alert"></p>
          ${nut('Gửi xác nhận', 'type="submit"')}
          <p class="nho">Bản thử: thông tin chỉ hiện trên máy bạn, chưa gửi đi đâu.</p>
        </form>
        <div class="xong" hidden tabindex="-1">${hinh('sen-no', 'xong-sen')}<p class="xong-ten"></p><p class="xong-loi"></p><button type="button" class="nut-chu" data-sua>Sửa hồi âm</button></div>
      </div>`),

    phan('cam-on', `${dauPhan('Hẹn gặp dưới trăng', 'Cảm ơn bạn')}
      <div class="ket">
        <i class="trang-ket" data-vao="trang-moc" aria-hidden="true"></i>
        <div data-vao="troi-len">${khungAnh(DL.anhCam, 'vom', `${DL.re.ten} và ${DL.dau.ten} gửi lời cảm ơn`)}</div>
      </div>
      <p class="loi" data-vao="len">Sự hiện diện của bạn là niềm vui trọn vẹn của gia đình chúng tôi.</p>
      <p class="ky" data-vao="viet">${DL.re.ten} &amp; ${DL.dau.ten}</p>
      <div class="dam-cuoi"><canvas class="gon" aria-hidden="true"></canvas><canvas class="sen" aria-hidden="true"></canvas>${hinh('la-noi', 'la a')}${hinh('la-noi-2', 'la b')}${hinh('goc-sen', 'bui a')}${hinh('goc-sen', 'bui b')}</div>
      <button type="button" class="nut-chu" id="xem-lai">Xem lại cảnh sen nở</button>`),
  ];
  const than = $('#than');
  than.innerHTML = `<div class="nen-than" aria-hidden="true"><i class="troi" data-sau=".05"></i></div><div class="khung-vien" aria-hidden="true"></div>${PHAN.join('')}`;
  $$('.phan', than).forEach(p => { const h = $('h2', p); h.id = `h-${p.id}`; p.setAttribute('aria-labelledby', h.id); });
  /* vật trang trí trôi riêng trong từng phần */
  const TROI = { 'hai-nha': [['lieu', 'l', .35], ['la-dung', 'r', .6]], 'ngay-le': [['la-dung-2', 'l', .5]], 'noi-den': [['sen-chum', 'r', .55]], 'khoanh-khac': [['sen-bup', 'l', .7], ['lieu', 'r lat', .3]], 'xac-nhan': [['la-dung', 'l', .45], ['sen-chum', 'r', .65]] };
  for (const [id, ds] of Object.entries(TROI)) $(`#${id}`).insertAdjacentHTML('afterbegin', lap(ds, ([a, vt, s]) => `<span class="troi-vat ${vt} v-${a}" data-sau="${s}" aria-hidden="true">${hinh(a, '')}</span>`));

  /* ================= Chữ trên bìa ================= */
  $('#bia .ten').innerHTML = `<span>${DL.re.ten}</span> <i>&amp;</i> <span>${DL.dau.ten}</span>`;
  $('#bia .ngay').textContent = `${THU[N.getDay()]} · ${ngayCham}`;
  $('#bia .buoi').textContent = `Tiệc cưới lúc 17:30 · ${DL.noi.ten}, Huế`;
  $('[data-khach]').textContent = KHACH;
  $('#bia .khung-vien').innerHTML = $('#than .khung-vien').innerHTML = bonGoc();

  /* ================= Bìa: bày cảnh theo vị trí búp sen ================= */
  const bia = $('#bia'), san = $('.bia-san'), lan = $('#lan');
  /* [ảnh, lệch x, lệch y, rộng (đơn vị theo búp), góc, lật] */
  const LA = {
    sau: [['la-dung', -.50, -.10, .60, -10, 1], ['la-dung-2', .52, -.16, .56, 11, 1], ['sen-bup', -.60, -.30, .20, -17, 1], ['sen-chum', .57, -.34, .21, 19, -1], ['la-noi-2', -.36, -.02, .72, -3, 1], ['la-noi', .40, .00, .68, 4, -1]],
    truoc: [['la-noi', -.47, .17, .82, 5, 1], ['la-noi-2', .50, .19, .80, -6, 1], ['sen-nghieng', .56, .10, .42, 8, 1], ['sen-ho', -.55, .08, .31, -10, 1], ['la-noi-2', .02, .34, .92, 1, -1]],
  };
  for (const [lop, ds] of Object.entries(LA)) $(`.lop-la.${lop}`, bia).innerHTML = lap(ds, ([a, dx, dy, w, g, l], i) => `<span class="vat v-${a}" style="--dx:${dx};--dy:${dy};--w:${w};--g:${g}deg;--l:${l};--i:${i};--huong:${dx < 0 ? -1 : 1}">${hinh(a, '')}</span>`);

  const cSen = $('canvas.sen', bia);
  const sen = senSong(cSen, 'art/sen-bup.webp');
  const G = { W: 0, H: 0, bx: 0, by: 0, don: 300 };
  function bay() {
    const r = san.getBoundingClientRect(), b = bia.getBoundingClientRect();
    G.W = bia.clientWidth; G.H = bia.clientHeight;
    const ngang = G.W >= 900 && G.W / G.H >= 1.2;
    G.don = Math.max(130, Math.min(r.height * .95, r.width * .9, G.H * (ngang ? .6 : .64)));
    G.bx = r.left - b.left + r.width / 2;
    G.by = r.top - b.top + r.height / 2 + G.don * (ngang ? .46 : .40);
    G.trang = Math.min(G.don * 1.22, G.W * (ngang ? .5 : .98));
    /* máy dọc: trăng không leo lên sau tên; máy ngang: trăng lệch phải để búp nổi rõ */
    const tx = G.bx + (ngang ? G.don * .24 : 0), ty = Math.max(G.by - G.don * (ngang ? .6 : .53), (ngang ? 24 : r.top - b.top + 2) + G.trang / 2);
    const v = { '--bx': G.bx, '--by': G.by, '--don': G.don, '--trang': G.trang, '--tx': tx, '--ty': ty, '--chan': G.by - G.don * .27 };
    for (const [k, x] of Object.entries(v)) bia.style.setProperty(k, `${x.toFixed(1)}px`);
    const anh = $('.sen-thay', bia);
    if (anh) anh.style.cssText = `left:${G.bx - G.don * .477}px;top:${G.by - G.don * 1.057}px;height:${G.don * 2.045}px`;
    veBia(0);
  }

  /* ---------- Trạng thái đoá sen: đứng yên thở nhẹ, mở thì nở ---------- */
  const MO = { net: 1.8, nang: .016, truoc: 0, chay: false, t: 0, gan: 0, ganDich: 0, sinh: tinh ? 9 : 0 };
  function veBia(gio) {
    if (!sen || !G.W) return;
    const t = MO.chay ? MO.t : 0;
    const no = doan(t, .15, 3.1), may = doan(t, .2, 3.0), moc = tinh ? 1 : em(kep((MO.sinh - .5) / 1.9, 0, 1));
    const tho = tinh ? 0 : Math.sin(gio * 1.25);
    const don1 = Math.min(G.W / 1.72, G.H / 1.75);
    const don = lerp(G.don, don1, may) * (1 + tho * .006 * (1 - no));
    const x = lerp(G.bx, G.W / 2, may), y = lerp(G.by + (1 - moc) * G.don * .55 + tho * 2.2, G.H * .62, may);
    const nghieng = lerp(.09, .86, may);
    const nghi = tinh ? 0 : (.012 + .012 * Math.sin(gio * .9) + MO.gan * .075) * (1 - may);
    sen.ve({
      no: Math.max(nghi * moc, no), co: [G.W, G.H], dpr: Math.min(MO.net, devicePixelRatio || 1), tam: [x, y], don, nghieng,
      xoay: .22 + (tinh ? 0 : Math.sin(gio * .42) * .17 * (1 - may)) + may * .75,
      sang: doan(t, .9, 3.2) * 1.05 + (1 - no) * (.1 + .08 * tho + MO.gan * .3), gio, cuong: .2, guong: lerp(-.17, -.09, may),
    });
    bia.style.setProperty('--nhuy-x', `${x.toFixed(1)}px`);
    bia.style.setProperty('--nhuy-y', `${(y - don * .18 * Math.cos(nghieng)).toFixed(1)}px`);
  }

  const hat = boHat($('#hat'), Object.assign(new Image(), { src: 'art/canh.webp' }));
  const nhoRong = innerWidth < 700;
  hat.them('dom', tinh ? 26 : nhoRong ? 34 : 62);
  if (!tinh) hat.them('canh', nhoRong ? 7 : 14);
  else hat.veTinh();
  if (tinh) addEventListener('resize', () => requestAnimationFrame(hat.veTinh));

  const gonBia = matNuoc($('canvas.gon', bia), { trang: () => G.bx / (G.W || 1), tuGon: 1.3, diem: () => [G.bx + ngau(-.6, .6) * G.don, ngau(.22, .57) * G.don] });

  const doBia = new ResizeObserver(() => !bia.hidden && bay());
  doBia.observe(san); doBia.observe(bia);
  document.fonts && document.fonts.ready.then(() => !bia.hidden && bay());

  let boBia = null, cho = 4, choSao = 2.5, demKhung = 0;
  function nhipBia(gio, dt) {
    /* máy yếu thì giảm độ nét đoá sen */
    const bayGio = performance.now();
    if (MO.truoc) MO.nang += (Math.min(.3, (bayGio - MO.truoc) / 1000) - MO.nang) * .05;
    MO.truoc = bayGio;
    if (MO.nang > .038 && MO.net > 1) { MO.net = Math.max(1, MO.net - .4); MO.nang = .016; }
    MO.sinh += dt;
    MO.gan += (MO.ganDich - MO.gan) * Math.min(1, dt * 3);
    if (MO.chay) tienMo();
    /* khi đứng yên chỉ cần vẽ cách khung */
    if (MO.chay || MO.sinh < 3 || ++demKhung % 2 === 0) veBia(gio);
    if ((cho -= dt) < 0 && !MO.chay) { cho = ngau(.14, .4); hat.them('tia', 1, { x: G.bx + ngau(-.2, .2) * G.don, y: G.by - ngau(.15, .85) * G.don, luc: 22, nang: -26 }); }
    if ((choSao -= dt) < 0) { choSao = ngau(5, 11); hat.them('sao', 1); }
  }
  const chayBia = () => { if (!tinh && !boBia) boBia = moiNhip(nhipBia); };
  const dungBia = () => { boBia && boBia(); boBia = null; MO.truoc = 0; };

  /* Rê hay chạm vào nút thì búp hé thêm */
  for (const ev of ['pointerenter', 'focus']) $('#mo').addEventListener(ev, () => { MO.ganDich = 1; });
  for (const ev of ['pointerleave', 'blur']) $('#mo').addEventListener(ev, () => { MO.ganDich = 0; });

  /* Gợn nước mở màn */
  if (!tinh) [900, 1500, 2100].forEach((ms, i) => setTimeout(() => gonBia.gon(G.bx, G.don * .32, 1.2 + i * .3), ms));

  /* ================= Cảnh mở: nở từng lớp, ánh nhụy lan ra thành tấm thiệp ================= */
  const MOC = [
    [0, () => { hat.them('tia', 46, { x: G.bx, y: $('#mo').getBoundingClientRect().top + 26, luc: 320 }); hat.huong((h, t) => [G.bx + Math.cos(t * 2.4 + h.pha) * G.don * .62, G.by - G.don * .35 + Math.sin(t * 2.4 + h.pha) * G.don * .3, 1.6]); gonBia.gon(G.bx, G.don * .3, 1.8); }],
    [.55, () => gonBia.gon(G.bx, G.don * .32, 2.2, .1)],
    [1.35, () => { const a = $('.sen-thay', bia); if (a) { a.src = 'art/sen-no.webp'; a.style.cssText = `left:5%;top:${G.H * .34}px;width:90%`; a.animate([{ scale: .4, opacity: 0 }, { scale: 1.1, opacity: 1 }], { duration: 1600, fill: 'both', easing: 'ease-out' }); } gonBia.gon(G.bx, G.don * .34, 2.8); hat.them('tia', 60, { x: G.W / 2, y: G.H * .5, luc: 340, goc: -1.57, xoe: 1.5, nang: 90 }); hat.them('canh', 8, { x: G.W / 2, y: G.H * .55 }); }],
    [2.35, () => { gonBia.gon(G.W / 2, G.H * .66 - (G.by - G.don * .27), 3.4); hat.them('tia', 90, { x: G.W / 2, y: G.H * .52, luc: 520 }); }],
    [3.75, vaoThan],
  ];
  const HET = 4.9;
  let daVao = false, oThiep = null;
  function tienMo() {
    /* theo đồng hồ thật, nhưng một khung giật không được nhảy cóc qua cả đoạn nở */
    const bayGio = performance.now();
    MO.t += Math.min(.12, (bayGio - MO.luc) / 1000);
    MO.luc = bayGio;
    const t = MO.t;
    while (MO.buoc < MOC.length && t >= MOC[MO.buoc][0]) MOC[MO.buoc++][1]();
    bia.style.setProperty('--no', doan(t, .9, 3).toFixed(3));
    bia.style.setProperty('--sang', doan(t, 1.1, 3.1).toFixed(3));
    lan.style.setProperty('--q', kep((t - 2.85) / 2, 0, 1).toFixed(3));
    if (t >= 2.85 && t < 3.75) {
      const p = doan(t, 2.85, 3.72), x = bia.style.getPropertyValue('--nhuy-x'), y = bia.style.getPropertyValue('--nhuy-y');
      lan.style.opacity = Math.min(1, p * 2.4);
      lan.style.setProperty('--x', x); lan.style.setProperty('--y', y);
      lan.style.clipPath = `circle(${(p * p * 150).toFixed(2)}% at ${x} ${y})`;
    } else if (t >= 3.75) {
      /* vầng sáng thu về đúng khuôn tấm thiệp rồi tan */
      const p = doan(t, 3.78, 4.55), q = doan(t, 4.3, HET), r = oThiep;
      lan.style.clipPath = `inset(${(r.top * p).toFixed(1)}px ${((innerWidth - r.right) * p).toFixed(1)}px ${(Math.max(0, innerHeight - r.bottom) * p).toFixed(1)}px ${(r.left * p).toFixed(1)}px round ${(22 * p).toFixed(1)}px)`;
      lan.style.opacity = 1 - q;
    }
    if (t >= HET) ketMo();
  }
  function vaoThan() {
    if (daVao) return;
    daVao = true;
    bia.hidden = true;
    document.body.classList.remove('khoa');
    than.inert = false;
    document.body.classList.add('da-mo');
    scrollTo(0, 0);
    const e = $('.tam-thiep'), s = $('#thiep').getBoundingClientRect(), trai = s.left + e.offsetLeft, tren = s.top + e.offsetTop;
    oThiep = { left: trai, right: trai + e.offsetWidth, top: Math.max(0, tren), bottom: tren + e.offsetHeight };
    hat.huong(null);
    hat.bo(h => h.loai === 'canh' && !h.mai || h.loai === 'tia');
    if (!tinh) hat.them('tia', 50, { x: (oThiep.left + oThiep.right) / 2, y: oThiep.top + 40, luc: 380 });
  }
  function ketMo() {
    MO.chay = false; dungBia();
    lan.removeAttribute('style');
    than.focus({ preventScroll: true });
  }
  $('#mo').addEventListener('click', () => {
    if (MO.chay) return;
    if (tinh) { vaoThan(); than.focus({ preventScroll: true }); return; }
    MO.chay = true; MO.t = 0; MO.luc = performance.now(); MO.buoc = 0; MO.sinh = Math.max(MO.sinh, 3);
    bia.classList.add('dang-mo');
    chayBia();
  });
  $('#xem-ngay').addEventListener('click', () => { vaoThan(); ketMo(); });
  than.tabIndex = -1;
  $('#xem-lai').addEventListener('click', () => {
    daVao = false; MO.chay = false; MO.t = 0; MO.sinh = tinh ? 9 : 0;
    bia.hidden = false; bia.classList.remove('dang-mo'); bia.removeAttribute('data-lai');
    bia.style.setProperty('--no', 0); bia.style.setProperty('--sang', 0);
    document.body.classList.add('khoa'); document.body.classList.remove('da-mo'); than.inert = true; scrollTo(0, 0);
    const anh = $('.sen-thay', bia); if (anh) { anh.getAnimations().forEach(x => x.cancel()); anh.src = 'art/sen-bup.webp'; }
    bay(); chayBia(); $('#mo').focus({ preventScroll: true });
  });
  chayBia();

  /* ================= Thân thiệp: chuyển động ================= */
  vaoCanh(than);
  thiSai(document.body);

  /* đèn sen hạ xuống mặt nước thì nước gợn */
  const phanLe = $('#ngay-le'), cLe = $('canvas.gon', phanLe);
  const gonLe = matNuoc(cLe, { trang: () => .78, tuGon: 1.8 });
  $$('.le-muc', than).forEach((el, i) => el.addEventListener('vaocanh', () => setTimeout(() => {
    const a = $('.den', el).getBoundingClientRect(), b = cLe.getBoundingClientRect();
    gonLe.gon(a.left + a.width / 2 - b.left, a.bottom - 14 - b.top, 1);
    gonLe.gon(a.left + a.width / 2 - b.left, a.bottom - 14 - b.top, .6, .35);
  }, 520 + i * 160)));

  const tung = (el, so = 36) => el.addEventListener('vaocanh', () => { const r = el.getBoundingClientRect(); hat.them('tia', so, { x: r.left + r.width / 2, y: r.top + r.height / 2, luc: 260 }); });
  tung($('.tam-thiep .khach'), 30); tung($('.quat'), 40); tung($('.hy'), 28);

  /* đếm ngược */
  const oDem = $$('[data-dem]');
  const dem = () => {
    const s = Math.max(0, Math.floor((N - Date.now()) / 1000));
    [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach((v, i) => {
      const x = so2(Math.floor(v));
      if (oDem[i].textContent !== x) { oDem[i].textContent = x; if (!tinh) oDem[i].animate([{ transform: 'translateY(-45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    });
  };
  dem(); setInterval(dem, 1000);

  /* đầm sen cuối thiệp: nở theo đà cuộn, đom đóm tụ thành trái tim */
  const ket = $('#cam-on'), dam = $('.dam-cuoi', ket), cKet = $('canvas.sen', dam);
  const senKet = senSong(cKet, 'art/sen-no.webp');
  const gonKet = matNuoc($('canvas.gon', dam), { trang: () => .5, tuGon: 1.1, diem: () => [dam.clientWidth / 2 + ngau(-120, 120), dam.clientHeight * ngau(.3, .62)] });
  let noKet = tinh ? 1 : 0;
  function veKet(gio, dt) {
    if (!senKet) return;
    const r = dam.getBoundingClientRect(), dich = tinh ? 1 : kep((innerHeight - r.top) / (r.height * .98), 0, 1);
    noKet += (dich - noKet) * Math.min(1, dt * 2.4);
    const w = cKet.clientWidth, h = cKet.clientHeight, don = Math.min(w / 2.25, h / 1.72);
    senKet.ve({ no: .06 + noKet * .94, co: [w, h], dpr: Math.min(1.8, devicePixelRatio || 1), tam: [w / 2, h * .63], don, nghieng: .2 + noKet * .55, xoay: gio * .09, sang: noKet * .85 + .08 * Math.sin(gio * 1.6), gio, guong: -.08 });
  }
  veKhiThay(dam, veKet);
  if (tinh) new ResizeObserver(() => veKet(1, 1)).observe(cKet);
  const anhKet = $('.ket', ket);
  if (!tinh) khiThay(anhKet, () => hat.huong(h => {
    const r = anhKet.getBoundingClientRect(), a = h.pha, co = Math.min(innerWidth, 560) / 38;
    return [r.left + r.width / 2 + 16 * Math.pow(Math.sin(a), 3) * co, r.top + r.height / 2 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * co, 1.5];
  }), () => hat.huong(null));

  /* ================= Xác nhận tham dự ================= */
  const don = $('.don'), form = $('form', don), xong = $('.xong', don);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ten = form.ten.value.trim(), loi = $('.loi-nhap', form);
    if (!ten) { loi.textContent = 'Bạn cho đôi trẻ xin tên nhé.'; form.ten.focus(); return; }
    loi.textContent = '';
    const den = form.den.value === 'co';
    $('.xong-ten', xong).textContent = `Cảm ơn ${ten}!`;
    $('.xong-loi', xong).textContent = den ? `Hẹn gặp bạn tại ${DL.noi.ten} lúc 17:30 ngày ${ngayCham}. Đã ghi nhận ${form.so.value}.` : 'Đôi trẻ đã nhận được lời nhắn và mong sớm gặp lại bạn.';
    form.hidden = true; xong.hidden = false; xong.focus({ preventScroll: true });
    const r = don.getBoundingClientRect();
    if (!tinh) { hat.them('tia', 80, { x: r.left + r.width / 2, y: r.top + r.height * .35, luc: 420 }); hat.them('canh', 34, { x: r.left + r.width / 2, y: r.top + r.height * .35 }); }
  });
  $('[data-sua]', don).addEventListener('click', () => { form.hidden = false; xong.hidden = true; form.ten.focus(); });
})();

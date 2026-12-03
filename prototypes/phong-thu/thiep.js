// Phong Thư Dấu Sáp: dựng trang từ DU_LIEU rồi dàn cảnh. Mảnh dùng lại: phongBi, dauSap, hoa, tieuDe, anh.
(() => {
const D = window.DU_LIEU, { chuRe: A, coDau: B } = D;
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const noi = (ds, ve) => ds.map(ve).join('');
const hai = n => String(n).padStart(2, '0');
const chuDau = ten => ten.trim().split(/\s+/).at(-1)[0];
const khach = esc((new URLSearchParams(location.search).get('k') || '').trim().slice(0, 40) || D.khachMacDinh);
const ngaySo = `${hai(D.d)} · ${hai(D.thang)} · ${D.nam}`;

/* ---------- Mảnh dùng lại ---------- */
const hoa = (loai, cls = '') => `<span class="hoa hoa-${loai} ${cls}" aria-hidden="true"><i></i></span>`;
const chuLong = () => `<span class="chu-long"><b>${chuDau(A.ten)}</b><i>&amp;</i><b>${chuDau(B.ten)}</b></span>`;
// Dấu sáp. tach = true: hai nửa để bẻ đôi khi mở
const dauSap = (cls = '', { tach = false, nut = false } = {}) => {
  const mat = k => `<span class="sap-mat ${k}">${chuLong()}<span class="sap-sang"></span></span>`;
  const tag = nut ? 'button' : 'span';
  return `<${tag} class="sap ${cls}" ${nut ? 'type="button" data-mo aria-label="Bẻ dấu sáp để mở thiệp"' : 'aria-hidden="true"'}>${tach ? mat('nua-t') + mat('nua-p') : mat('')}</${tag}>`;
};
// Phong bì: lớp lót, thư (nội dung tuỳ chỗ), túi trước, chữ trên túi, nắp lật 3D, phần phụ (ruy băng, dấu)
const phongBi = ({ cls = '', thu = '', mat = '', phu = '' }) => `
  <div class="pb ${cls}">
    <span class="pb-long" aria-hidden="true"></span>
    <div class="pb-thu">${thu}</div>
    <span class="pb-tui" aria-hidden="true"></span>
    <div class="pb-mat">${mat}</div>
    <div class="pb-nap" aria-hidden="true"><span class="nap-ngoai"><i></i></span><span class="nap-trong"></span></div>
    ${phu}
  </div>`;
const anh = (src, alt, cls = '') => `<span class="anh ${cls}"><img src="${src}" alt="${esc(alt)}"></span>`;
const tieuDe = (chu, phu) => `<header class="tieu" data-vao="viet"><p class="tieu-nho">${phu}</p><h2><span>${chu}</span></h2><span class="chi" aria-hidden="true"><i></i></span></header>`;
const daiHoa = () => `<div class="ngan" data-vao="keo" data-canh aria-hidden="true"><span class="ngan-lua"></span>${hoa('ngang')}</div>`;
const tenDoi = cls => `<span class="${cls}"><span class="ten ten-1">${A.ten}</span> <span class="ten ten-2"><i>&amp;</i> ${B.ten}</span></span>`;
const khoiNgay = () => `<div class="khoi-ngay" data-so-le><span>${D.thu}</span><b>${D.d}</b><span>Tháng ${D.thang}<br>${D.nam}</span></div>`;

/* ---------- Bìa ---------- */
const bia = () => `
  <div class="bia" data-canh>
    <span class="tia" aria-hidden="true"></span>
    <span class="vien-bia" aria-hidden="true"></span>
    <header class="b-dau">
      <p class="kicker">Thiệp mời cưới</p>
      <h1>${tenDoi('doi')}</h1>
      <p class="b-ngay">${D.thu} · ${ngaySo}</p>
    </header>
    <div class="b-khu">
      <div class="bo">
        <div class="lop lop-sau">${hoa('nhanh', 'h1')}${hoa('nhanh', 'h2')}${hoa('cau', 'h3')}</div>
        <div class="noi-len">
          ${phongBi({
            cls: 'pb-bia',
            thu: `<div class="the">${hoa('nhanh', 'the-hoa')}<p>Lễ thành hôn</p>${tenDoi('the-ten')}<p class="the-ngay">${ngaySo}</p></div>`,
            mat: `<p class="moi"><span>Trân trọng kính mời</span><b style="--dai:${Math.max(10, khach.length)}">${khach}</b></p>`,
            phu: `<span class="lua lua-t" aria-hidden="true"></span><span class="lua lua-p" aria-hidden="true"></span><span class="no" aria-hidden="true"></span><span class="chan-dong" aria-hidden="true"></span>${dauSap('sap-bia', { tach: true, nut: true })}`,
          })}
        </div>
        <div class="lop lop-truoc">${hoa('goc', 'f1')}${hoa('doi', 'f2')}${hoa('hong', 'f3')}${hoa('cau', 'f4')}</div>
      </div>
    </div>
    <footer class="b-chan">
      <p class="b-noi">Tiệc cưới lúc <b>${D.gio}</b><span>${D.noi}, ${D.thanhPho}</span></p>
      <button type="button" class="nut" data-mo><span>Mở thiệp</span></button>
      <button type="button" class="nut-chu" data-qua>Xem thiệp ngay</button>
    </footer>
  </div>
  <div class="phu-giay" aria-hidden="true"></div>`;

/* ---------- Các phần của thiệp ---------- */
const PHAN = {
  dau: () => `
    <section class="p-dau" data-canh>
      <span class="tia" aria-hidden="true"></span>
      <div class="dau-bi" data-vao="bi" data-troi>
        ${phongBi({
          cls: 'pb-anh da-mo',
          thu: `<figure class="khung-anh">${anh(D.anh.dau, `Ảnh cưới của ${A.ten} và ${B.ten}`)}</figure>`,
          mat: `<p class="mat-le"><span>Lễ thành hôn</span><b>${ngaySo}</b></p>`,
          phu: hoa('goc', 'd1') + hoa('doi', 'd2'),
        })}
      </div>
      <div class="dau-chu" data-vao="ten">
        <p class="kicker">Trân trọng báo tin vui</p>
        <h2 class="dau-ten">${tenDoi('doi')}</h2>
        <p class="dau-noi">${D.gio}, ${D.thu} ngày ${D.d} tháng ${D.thang} năm ${D.nam}<br>${D.noi}, ${D.thanhPho}</p>
        <a class="nut" href="#xac-nhan"><span>Xác nhận tham dự</span></a>
      </div>
      <span class="moi-luot" aria-hidden="true"></span>
    </section>`,

  moi: () => `
    <section class="p-moi" data-canh>
      <div class="gap" data-vao="gap">
        <article class="to-giay">
          ${hoa('nhanh', 'g1')}${hoa('nhanh', 'g2')}
          <p class="tieu-nho">Trân trọng kính mời</p>
          <p class="ten-khach">${khach}</p>
          <p>đến dự lễ thành hôn của con chúng tôi</p>
          <h2 class="ho-ten"><span>${A.hoTen}</span><i>cùng</i><span>${B.hoTen}</span></h2>
          ${khoiNgay()}
          <p>Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.</p>
        </article>
      </div>
      <div class="dem" data-vao="dem" data-so-le>
        ${noi([['ngay', 'Ngày'], ['gio', 'Giờ'], ['phut', 'Phút'], ['giay', 'Giây']], ([k, n]) => `<p class="o-dem"><b data-dem="${k}">00</b><span>${n}</span></p>`)}
      </div>
    </section>`,

  nha: () => `
    <section class="p-nha" data-canh>
      ${tieuDe('Hai họ', 'Hai nhà chung một niềm vui')}
      <div class="nha-luoi">
        ${noi([A, B], (p, i) => `
          <article class="nguoi" data-vao="lat" style="--huong:${i ? 1 : -1}">
            <div class="chan-dung" data-troi>
              <figure class="bau">${anh(p.anh, `${p.vai} ${p.hoTen}`)}</figure>
              ${hoa('nhanh', 'c1')}${hoa(i ? 'hong' : 'cau', 'c2')}
              ${dauSap('sap-vai')}
            </div>
            <div class="ly-lich" data-so-le>
              <p class="tieu-nho">${p.vai} · ${p.ben}</p>
              <h3>${p.ten}</h3>
              <p class="day-du">${p.hoTen}</p>
              <p>Con ông <b>${p.cha}</b><br>và bà <b>${p.me}</b></p>
              <p class="que">${p.que}</p>
            </div>
          </article>`)}
      </div>
    </section>`,

  lich: () => `
    ${daiHoa()}
    <section class="p-lich" data-canh>
      ${tieuDe('Thời gian và địa điểm', 'Hẹn gặp bạn ở Đà Lạt')}
      <ol class="buoi">
        ${noi(D.buoi, b => `
          <li data-vao="dong" class="${b.chinh ? 'chinh' : ''}">
            <article class="buu-thiep">
              <p class="tem"><span><b>${b.gio}</b><small>${hai(D.d)}.${hai(D.thang)}</small></span></p>
              <h3>${b.ten}</h3>
              <p><b>${b.noi}</b><br>${b.diaChi}</p>
              <p><a class="lien" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.noi} ${b.diaChi}`)}">Chỉ đường</a></p>
              <span class="dau-buu" aria-hidden="true"><b>${D.thanhPho}</b><small>${ngaySo}</small></span>
            </article>
          </li>`)}
      </ol>
      <div class="lich-noi">
        <div class="to-lich" data-vao="lich">
          <p class="lich-thang">Tháng ${D.thang} · ${D.nam}</p>
          <div class="luoi-ngay">${luoiNgay()}</div>
          <button type="button" class="nut nut-nho" data-lich><span>Lưu vào lịch</span></button>
        </div>
        <figure class="noi-anh" data-vao="rem" data-troi>
          <div class="cua-so">${anh(D.anh.noi, `Nơi tổ chức: ${D.noi}`)}</div>
          <figcaption><b>${D.noi}</b>${D.buoi.at(-1).diaChi}<br>Liên hệ: <a href="tel:${D.dienThoai}">${D.dienThoai}</a></figcaption>
          ${hoa('doi', 'n1')}
        </figure>
      </div>
    </section>`,

  album: () => `
    <section class="p-album" data-canh>
      ${tieuDe('Khoảnh khắc của chúng mình', 'Gửi bạn đôi con tem kỷ niệm')}
      <div class="tem-anh" data-vao="xoe" data-so-le>
        ${noi(D.anh.album, a => `<figure class="con-tem"><div>${anh(a.src, a.chu)}<figcaption>${a.chu}</figcaption></div></figure>`)}
      </div>
    </section>`,

  rsvp: () => `
    ${daiHoa()}
    <section class="p-rsvp" id="xac-nhan" data-canh>
      ${tieuDe('Xác nhận tham dự', 'Mong sớm nhận hồi âm của bạn')}
      <div class="tui-thu" data-vao="rut">
        <form class="to-giay phieu" novalidate>
          <label>Tên của bạn<input name="ten" autocomplete="name" value="${khach === D.khachMacDinh ? '' : khach}"></label>
          <fieldset><legend>Bạn sẽ đến chứ?</legend>
            ${noi([['co', 'Mình sẽ đến'], ['khong', 'Rất tiếc, mình bận']], ([v, n], i) => `<label class="chon"><input type="radio" name="den" value="${v}" ${i ? '' : 'checked'}><span>${n}</span></label>`)}
          </fieldset>
          <label>Số người đi cùng<select name="so">${noi([1, 2, 3, 4], n => `<option>${n}</option>`)}</select></label>
          <label>Lời chúc<textarea name="chuc" rows="3" maxlength="300"></textarea></label>
          <p class="loi" role="alert"></p>
          <button class="nut" type="submit"><span>Gửi hồi âm</span></button>
          <div class="xong" role="status" hidden>
            ${dauSap('sap-xong')}
            <h3>Đã nhận hồi âm</h3>
            <p data-cam></p>
            <button type="button" class="nut-chu" data-sua>Sửa lại</button>
          </div>
        </form>
        <span class="tui-mieng" aria-hidden="true"></span>
      </div>
    </section>`,

  camOn: () => `
    <section class="p-cam-on" data-canh>
      <div class="gap-bi" data-vao="khep" data-troi>
        ${phongBi({
          cls: 'pb-cuoi',
          thu: `<figure class="khung-anh">${anh(D.anh.camOn, `${A.ten} và ${B.ten}`)}</figure>`,
          phu: `<span class="lua lua-t" aria-hidden="true"></span><span class="lua lua-p" aria-hidden="true"></span>${dauSap('sap-cuoi')}${hoa('goc', 'e1')}${hoa('doi', 'e2')}`,
        })}
      </div>
      <div class="loi-cam" data-vao="ten">
        <p class="tieu-nho">Xin cảm ơn</p>
        <h2 class="dau-ten">${tenDoi('doi')}</h2>
        <p>đã được bạn dành thời gian đến chung vui.</p>
        <button type="button" class="nut-chu" data-lai>Xem lại từ phong bì</button>
      </div>
    </section>`,
};

function luoiNgay() {
  const dau = (new Date(Date.UTC(D.nam, D.thang - 1, 1)).getUTCDay() + 6) % 7;
  const so = new Date(Date.UTC(D.nam, D.thang, 0)).getUTCDate();
  const o = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(t => `<b>${t}</b>`);
  for (let i = 0; i < dau; i++) o.push('<span></span>');
  for (let n = 1; n <= so; n++) o.push(n === D.d ? `<span class="ngay-cuoi" style="--i:${n}" aria-label="Ngày cưới ${n}">${dauSap('sap-ngay')}<em>${n}</em></span>` : `<span style="--i:${n}">${n}</span>`);
  return o.join('');
}

$('#bia').innerHTML = bia();
$('#thiep').innerHTML = noi(Object.values(PHAN), ve => ve());
document.body.append($('.phu-giay'));
// dấu ngày trong lịch quá nhỏ cho chữ lồng: chỉ giữ số ngày
$('.sap-ngay .chu-long')?.remove();

/* ---------- Bìa: vào cảnh, mở thư ---------- */
const khoiBia = $('#bia'), canhBia = $('.bia'), thiep = $('#thiep'), goc = document.documentElement;
const phongBiBia = $('.pb-bia'), sapBia = $('.sap-bia');
let hen = [], dangMo = false;
const sau = (ms, f) => hen.push(setTimeout(f, ms));
const xoaHen = () => { hen.forEach(clearTimeout); hen = []; };

function vaoBia() {
  xoaHen();
  canhBia.classList.remove('vao', 'mo');
  void canhBia.offsetWidth;
  canhBia.classList.add('vao');
  // dấu sáp đóng xuống: hạt vàng bắn ra đúng lúc chạm giấy
  sau(1750, () => HU.bungTai(sapBia, { so: 22, loai: ['sang', 'sang', 'manh'], luc: 230, roi: 90, co: [6, 15], doi: [.5, 1.2] }));
}
function vaoThiep(e, quaGiay = false) {
  xoaHen(); dangMo = false;
  goc.classList.remove('dang-bia');
  thiep.inert = false; khoiBia.inert = true;
  khoiBia.classList.add('da-qua');
  khoiBia.classList.toggle('ngay', quaGiay);
  scrollTo(0, 0);
  goiTroi();
  thiep.focus({ preventScroll: true });
}
function veBia() {
  goc.classList.add('dang-bia');
  khoiBia.classList.remove('da-qua'); khoiBia.inert = false; thiep.inert = true;
  $('.phu-giay').getAnimations().forEach(a => a.cancel());
  khoiBia.scrollTo(0, 0);
  vaoBia();
}
// Tờ thiệp vừa rút lên lớn dần che kín màn hình, rồi tan vào trang thiệp
function phuGiay() {
  const the = $('.pb-bia .the').getBoundingClientRect(), p = $('.phu-giay');
  Object.assign(p.style, { left: `${the.left}px`, top: `${the.top}px`, width: `${the.width}px`, height: `${the.height}px` });
  const k = Math.max(innerWidth / the.width, innerHeight / the.height) * 1.35;
  const dx = innerWidth / 2 - the.left - the.width / 2, dy = innerHeight / 2 - the.top - the.height / 2;
  HU.dien(p, [{ opacity: 0, transform: 'none' }, { opacity: 1, offset: .18 }, { opacity: 1, transform: `translate(${dx}px,${dy}px) scale(${k})`, offset: .72 }, { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(${k * 1.04})` }], { duration: 1150, fill: 'both', easing: 'cubic-bezier(.6,0,.2,1)' });
}
function moThu() {
  if (HU.tinh() || dangMo) return vaoThiep();
  dangMo = true; xoaHen();
  canhBia.classList.add('vao', 'mo');
  HU.dien($('.b-chan .nut'), [{ scale: 1 }, { scale: .93 }, { scale: 1 }], { duration: 320 });
  sau(240, () => { HU.bungTai(sapBia, { so: 34, loai: ['manh', 'manh', 'sang'], luc: 360, roi: 520, co: [7, 18], doi: [.6, 1.3] }); navigator.vibrate?.(18); });
  sau(1080, () => HU.bungTai(phongBiBia, { so: 52, luc: 520, roi: 190, goc0: 3.5, quet: 2.4, co: [11, 26], doi: [1.4, 3] }));
  sau(1750, () => HU.bungTai($('.pb-bia .the'), { so: 30, loai: ['sang'], luc: 300, roi: 20, co: [8, 24], doi: [.6, 1.5] }));
  sau(2500, phuGiay);
  sau(3320, () => vaoThiep(null, true));
}
$$('[data-mo]', khoiBia).forEach(n => n.addEventListener('click', e => { e.stopPropagation(); moThu(); }));
phongBiBia.addEventListener('click', () => { if (!dangMo) moThu(); });
$('[data-qua]').addEventListener('click', vaoThiep);
$('[data-lai]').addEventListener('click', veBia);

/* ---------- Đếm ngược: số mới lật xuống ---------- */
const dich = new Date(D.ngay).getTime();
function demNguoc() {
  const s = Math.max(0, Math.floor((dich - Date.now()) / 1000));
  const v = { ngay: Math.floor(s / 86400), gio: Math.floor(s / 3600) % 24, phut: Math.floor(s / 60) % 60, giay: s % 60 };
  for (const [k, n] of Object.entries(v)) {
    const el = $(`[data-dem="${k}"]`), chu = hai(n);
    if (el.textContent === chu) continue;
    el.textContent = chu;
    HU.dien(el, [{ transform: 'rotateX(-90deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 });
  }
}
demNguoc(); setInterval(demNguoc, 1000);

/* ---------- Lịch ---------- */
$('[data-lich]').addEventListener('click', () => {
  const g = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SayHello//Phong Thu//VI', 'BEGIN:VEVENT', `UID:phong-thu-${dich}@thiep`, `DTSTAMP:${g(Date.now())}`, `DTSTART:${g(dich)}`, `DTEND:${g(dich + 3 * 36e5)}`, `SUMMARY:Tiệc cưới ${A.ten} và ${B.ten}`, `LOCATION:${D.noi}\\, ${D.thanhPho}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'tiec-cuoi.ics' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

/* ---------- Hồi âm (bản thử: không gửi đi đâu) ---------- */
const phieu = $('.phieu'), xong = $('.xong'), loi = $('.loi');
phieu.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(phieu), ten = String(f.get('ten')).trim();
  loi.textContent = ten ? '' : 'Bạn cho chúng mình xin tên nhé.';
  if (!ten) return phieu.elements.ten.focus();
  $('[data-cam]').textContent = f.get('den') === 'co' ? `Cảm ơn ${ten}. Hẹn gặp bạn ngày ${D.d} tháng ${D.thang}!` : `Cảm ơn ${ten} đã hồi âm. Chúng mình sẽ nhớ bạn.`;
  xong.hidden = false; phieu.classList.add('da-gui');
  setTimeout(() => HU.bungTai($('.sap-xong'), { so: 40, luc: 340, loai: ['nga', 'lam', 'sang', 'manh'] }), 430);
  $('[data-sua]').focus({ preventScroll: true });
});
$('[data-sua]').addEventListener('click', () => { xong.hidden = true; phieu.classList.remove('da-gui'); phieu.elements.ten.focus({ preventScroll: true }); });

/* ---------- Chuyển động chung ---------- */
HU.hat($('#hat'));
HU.luot(thiep);
const goiTroi = HU.troi(thiep);
HU.nghieng(khoiBia, $('.bo'));
HU.nghieng($('.p-dau'), $('.dau-bi'));
$$('.con-tem, .buu-thiep').forEach(el => HU.nghieng(el));
// Khi một phần diễn vào: vài phần kèm hạt đúng nhịp
const kem = (chon, tre, o) => $$(chon).forEach(el => el.addEventListener('vao', e => { if (e.detail) setTimeout(() => el.classList.contains('hien') && HU.bungTai($(o.tai, el) || el, o), tre); }));
kem('[data-vao="dong"].chinh', 620, { tai: '.dau-buu', so: 18, loai: ['sang', 'manh'], luc: 170, roi: 120, co: [5, 12], doi: [.5, 1] });
kem('[data-vao="khep"]', 1500, { tai: '.sap-cuoi', so: 36, loai: ['sang', 'manh', 'nga', 'lam'], luc: 320 });
kem('[data-vao="lich"]', 1100, { tai: '.sap-ngay', so: 16, loai: ['sang'], luc: 150, roi: 40, co: [6, 14], doi: [.5, 1.1] });
// Chạm vào đâu trên thiệp cũng toé chút bụi vàng
addEventListener('pointerdown', e => { if (!e.target.closest('input, textarea, select, label, #bia')) HU.bung(e.clientX, e.clientY, { so: 7, loai: ['sang'], luc: 90, roi: 40, co: [5, 12], doi: [.4, .9] }); }, { passive: true });

thiep.inert = true;
if (location.hash === '#thiep') vaoThiep(); else vaoBia();
})();

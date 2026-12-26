import { bindPhotoProfile, familyDetails } from '@sayhello/engine';
// Mẫu "Giờ Lành": giờ lành ngày cưới, nắng vàng sum vầy, Á Đông đương đại.
//   Bìa: đĩa mặt trời thếp vàng khép kín trong cửa trăng, chạm đôi hạc, hoa và mây; ấn song hỷ ở giữa.
//   Mở thiệp (khoảng 1,8 giây): vành đồng hồ quay đưa giờ lễ lên đỉnh, ấn xoay rời ra, tám cánh vàng xoáy mở
//   để lộ ảnh cưới, rồi vòng tròn nở rộng toả sáng thành màn đầu. Nút "Xem thiệp ngay" bỏ qua nghi thức.
//   Thiệp: ảnh lớn, lời mời, chú rể, cô dâu, mặt trời trên cung giờ, lịch, album, xác nhận, mừng cưới, lời chúc, cảm ơn.
// Chuyển động: CSS, reveal() chạy lại mỗi lần lướt tới, vài phần đi theo cuộn. lite: đứng yên, đọc được ngay.
// Ảnh dùng: images.hero, groom, bride, thanks, album[] (mỗi ảnh một chỗ).
import { defineTheme, html, br, raw, rsvpForm, wishForm, wishList, countdown, calendar, ambient, reveal, qrUrl, mapUrl, parts, burst, hoverFx, perform, dragOpen, parallax } from '@sayhello/engine';

/* ---------- Bảng màu: nâu đỏ sâu, đỏ san hô, cam đào, vàng mật, kem ---------- */
const isVip = () => document.body.classList.contains('theme-gio-lanh-vip') ||
  document.documentElement.dataset.glEdition === 'vip';
const bang = m => Object.fromEntries(Object.entries(m).map(([k, v]) => [`--gl-${k}`, v]));
const NANG_MAT = bang({ 'nau': '#4a1a12', 'nau-sau': '#2a0d08', 'son': '#ac3520', 'san': '#dd6544', 'dao': '#f6b189', 'dao-nhat': '#fce0ca', 'mat': '#e8aa42', 'mat-sang': '#fbdc96', 'mat-dam': '#74480a', 'kem': '#fdf2e1', 'kem-sang': '#fffaf0' });
const SON_THAM = bang({ 'nau': '#420d0c', 'nau-sau': '#230505', 'son': '#951a16', 'san': '#c93629', 'dao': '#f0a68c', 'dao-nhat': '#fbdbcd', 'mat': '#dca23a', 'mat-sang': '#f7d88c', 'mat-dam': '#734305', 'kem': '#fcefdf', 'kem-sang': '#fff8ee' });
const DAO_PHAI = bang({ 'nau': '#4d1e29', 'nau-sau': '#2d0f17', 'son': '#9a2f42', 'san': '#d96a7c', 'dao': '#f5b4a8', 'dao-nhat': '#fbdfd9', 'mat': '#dca766', 'mat-sang': '#f8dcb0', 'mat-dam': '#6a3a14', 'kem': '#fdf0ec', 'kem-sang': '#fffaf7' });

/* ---------- Giờ lễ ---------- */
const so2 = n => Math.round(n * 10) / 10;
const gioSo = iso => { const p = parts(iso); return p && /T\d{2}/.test(iso) ? +p.h + +p.mi / 60 : 12; };
export const gioPhut = iso => { const p = parts(iso); return p && /T\d{2}/.test(iso) ? `${p.h}:${p.mi}` : ''; };
// Góc mặt trời trên cung giờ: 6 giờ ở chân trái (180 độ), 22 giờ ở chân phải (0 độ)
export const gocCung = iso => so2(Math.max(4, Math.min(176, 180 - ((gioSo(iso) - 6) / 16) * 180)));
// Góc dấu mặt trời trên vành đĩa, đọc như kim giờ
export const gocVanh = iso => so2(((gioSo(iso) % 12) / 12) * 360);

const ngayDu = iso => { const p = parts(iso); return p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : ''; };
const ngayCham = iso => { const p = parts(iso); return p ? `${p.weekday} · ${p.dd}.${p.mm}.${p.y}` : ''; };
const hoa = s => s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);
const tenMoc = s => hoa(String(s || '').replace(/^lễ\s+/i, '').trim());

export function cacLe(ctx) {
  const nguon = ctx.events.length ? ctx.events : [{ title: 'Lễ thành hôn', date: ctx.date }];
  const chinh = ctx.events.length ? ctx.events.indexOf(ctx.main) : 0;
  return nguon.map((e, i) => ({ e, i, chinh: i === Math.max(0, chinh), le: e.title || 'Lễ thành hôn', gio: gioPhut(e.date) }));
}
const theoGio = ds => [...ds].sort((a, b) => String(a.e.date).localeCompare(String(b.e.date)));
// Nhóm khách (?n=): lấy buổi chính nếu được mời, không thì buổi muộn nhất trong các buổi được mời
export const buoiMoi = (ctx, phanTu) => {
  const hien = phanTu.filter(x => !x.hidden);
  return hien.find(x => x.hasAttribute('data-chinh')) || hien[hien.length - 1] || phanTu[0];
};

/* ---------- Ảnh: mỗi ảnh một chỗ ---------- */
export function chiaAnh(ctx) {
  const daDung = new Set();
  const lay = s => { if (!s || daDung.has(s)) return ''; daDung.add(s); return s; };
  const hero = lay(ctx.img('hero', 0));
  const groom = lay(ctx.img('groom', 1));
  const bride = lay(ctx.img('bride', 2));
  const thanks = lay(ctx.img('thanks', ctx.album.length - 1));
  const tamAnh = [...([...new Set(ctx.album)].filter(s => !daDung.has(s)).slice(0, 12))];
  // Giữ cách chia ảnh của thiệp khách. Demo dành tối thiểu 8 ảnh cho album.
  const soXen = ctx.data?.images?.personal ? Math.floor(tamAnh.length / 2) : Math.max(0, tamAnh.length - 8);
  const xen = tamAnh.splice(0, Math.min(3, soXen)); // ảnh xen giữa các mục, mỗi ảnh một chỗ
  return { hero, groom, bride, thanks, xen, album: tamAnh };
}

/* ---------- Nét vẽ (chuỗi tĩnh tự dựng) ---------- */
const TAU = Math.PI * 2;
const f1 = n => n.toFixed(1);
const diem = (a, r, c = 200) => `${f1(c + r * Math.cos(a))} ${f1(c + r * Math.sin(a))}`;
const vong = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

// Chữ song hỷ vẽ bằng nét, khung 84 x 62
const HY_D = [0, 44].map(x => [
  `M${x + 2} 9H${x + 38}`, `M${x + 20} 2V18`, `M${x + 8} 18H${x + 32}`,
  `M${x + 10} 24H${x + 30}V32H${x + 10}Z`, `M${x + 12} 36L${x + 15} 41`, `M${x + 28} 36L${x + 25} 41`, `M${x + 2} 44.5H${x + 38}`,
  `M${x + 9} 50H${x + 31}V60H${x + 9}Z`,
].join('')).join('') + 'M38 9H46M32 18H52M38 44.5H46';
const SVG_HY = `<svg class="gl-hy" viewBox="-3 -2 90 66" aria-hidden="true" focusable="false"><path d="${HY_D}" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

// Mây lành
const MAY_D = 'M10 72C4 58 20 47 36 53C32 36 50 24 66 33C68 12 102 8 112 32C128 22 150 34 144 50C162 48 170 70 152 76C180 74 204 82 236 76C206 90 170 86 146 86L34 86C20 88 6 84 10 72Z';
const MAY_XOAN = 'M36 53C50 50 60 62 52 71C45 77 35 72 37 65C39 60 46 61 46 65M66 33C84 32 94 48 86 59C79 68 66 62 68 53C70 47 79 48 79 53M112 32C100 36 96 50 106 56C114 60 122 54 119 48C117 44 111 45 112 49M144 50C132 52 126 62 134 69C141 74 150 68 147 62';
const mayVe = (id, cls) => `<svg class="gl-may ${cls}" viewBox="0 0 240 96" aria-hidden="true" focusable="false"><path d="${MAY_D}" fill="url(#${id})" stroke="var(--gl-mat-dam)" stroke-opacity=".7" stroke-width="1.6"/><path d="${MAY_XOAN}" fill="none" stroke="var(--gl-mat-dam)" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/></svg>`;

// Hạc bay, khung 200 x 120
const HAC = `<g stroke-linecap="round" stroke-linejoin="round">
<path class="canh-sau" d="M112 70C116 46 130 24 160 8C153 21 155 24 148 29C154 32 149 38 142 40C145 47 137 52 133 54C134 62 126 68 120 72Z"/>
<path class="chan" d="M74 82C54 89 34 94 6 100M76 86C60 96 42 104 18 114"/>
<path class="duoi" d="M72 78C55 69 42 72 22 64C36 76 40 78 36 82C50 84 58 86 72 85Z"/>
<path class="than" d="M66 80C84 63 116 62 134 72C150 70 150 55 168 48C175 46 179 50 177 55C164 58 160 70 146 78C136 84 122 88 104 89C88 90 74 86 66 80Z"/>
<path class="than" d="M94 74C80 46 58 18 16 2C28 16 29 20 23 23C36 28 36 34 29 36C44 40 45 46 40 49C56 52 58 59 53 61C70 68 90 76 112 74Z"/>
<path class="duoi" d="M16 2C28 16 29 20 23 23C36 28 36 34 29 36C44 40 45 46 40 49C56 52 58 59 53 61C60 56 56 46 52 41C44 28 32 12 16 2Z"/>
<path class="long" d="M94 70C80 52 66 36 40 18M90 72C76 60 66 52 48 40M98 72C88 54 80 42 62 26"/>
<path class="mo" d="M178 51L196 48"/><circle class="mao" cx="171" cy="49" r="3.4"/></g>`;

// Hoa năm cánh và cành hoa
const bong = (x, y, r, xoay = 0) => `<g class="bong" transform="translate(${x} ${y}) rotate(${xoay})">${vong(5, i => `<path class="canh" transform="rotate(${i * 72})" d="M0 0C${f1(-r * .8)} ${f1(-r * .3)} ${f1(-r * .66)} ${f1(-r * 1.16)} 0 ${f1(-r * .94)}C${f1(r * .66)} ${f1(-r * 1.16)} ${f1(r * .8)} ${f1(-r * .3)} 0 0Z"/>`)}<circle class="nhuy" r="${f1(r * .26)}"/>${vong(7, i => `<circle class="phan" cx="${f1(Math.cos(i * TAU / 7) * r * .44)}" cy="${f1(Math.sin(i * TAU / 7) * r * .44)}" r="${f1(r * .065)}"/>`)}</g>`;
const NHANH = `<path class="canh-go" d="M4 112C30 96 44 74 66 66S104 52 118 18M46 80C40 66 42 52 34 40M80 60C96 64 106 76 124 74"/>${bong(34, 38, 12, 14)}${bong(70, 62, 17, -20)}${bong(116, 22, 14, 30)}${bong(122, 76, 11, 8)}${bong(26, 94, 9, 40)}<g class="nu"><circle cx="100" cy="42" r="4.5"/><circle cx="52" cy="56" r="3.5"/><circle cx="104" cy="9" r="3"/><circle cx="48" cy="26" r="2.8"/></g>`;
const SVG_NHANH = cls => `<svg class="gl-nhanh ${cls}" viewBox="0 0 136 120" aria-hidden="true" focusable="false">${NHANH}</svg>`;

// Gradient dùng chung trong một cảnh (tiền tố id khác nhau cho bìa và thân thiệp)
const dinhMau = p => `<svg class="gl-dinh" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<linearGradient id="${p}-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="s-trang"/><stop offset=".3" class="s-sang"/><stop offset=".62" class="s-mat"/><stop offset="1" class="s-sam"/></linearGradient>
<linearGradient id="${p}-b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" class="s-sang"/><stop offset=".45" class="s-mat"/><stop offset=".7" class="s-sang"/><stop offset="1" class="s-mat"/></linearGradient>
<linearGradient id="${p}-v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="s-sam"/><stop offset=".2" class="s-sang"/><stop offset=".34" class="s-trang"/><stop offset=".52" class="s-mat"/><stop offset=".68" class="s-sam"/><stop offset=".84" class="s-sang"/><stop offset="1" class="s-mat"/></linearGradient>
<linearGradient id="${p}-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s-trang"/><stop offset=".6" class="s-sang"/><stop offset="1" class="s-dao"/></linearGradient>
</defs></svg>`;

// Tám cánh vàng ghép kín mặt đĩa, mỗi cánh một lớp riêng để xoáy mở
const SO_CANH = 8;
const CANH = vong(SO_CANH, k => {
  const a0 = (k * TAU) / SO_CANH - TAU / 4, a1 = a0 + TAU / SO_CANH, huong = (a0 + a1) / 2 - .42;
  const mep = a => `Q${diem(a - .74, 118)} ${diem(a, 216)}`;
  const nguoc = a => `Q${diem(a - .74, 118)} 200 200`;
  const hinh = `M200 200${mep(a0)}A216 216 0 0 1 ${diem(a1, 216)}${nguoc(a1)}Z`;
  const chi = d => `M200 200Q${diem(a0 + d - .74, 118)} ${diem(a0 + d, 216)}`;
  return `<span class="gl-canh" style="--i:${k};--x:${so2(Math.cos(huong) * 68)}%;--y:${so2(Math.sin(huong) * 68)}%"><svg viewBox="0 0 400 400" aria-hidden="true" focusable="false"><path d="${hinh}" transform="translate(5 6)" class="bong-do"/><path d="${hinh}" fill="url(#glb-${k % 2 ? 'b' : 'a'})"/><path d="${chi(0)}" class="gon-sang"/><path d="${chi(.11)}" class="gon-sam"/><path d="${chi(.2)}" class="gon-mo"/></svg></span>`;
});

// Mặt chạm tinh giản trên đĩa: vòng tròn đồng tâm và vạch chia giờ mảnh, bỏ hạc/mây rườm rà
const MAT_CHAM = `<svg class="gl-khac" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
<g class="net"><circle cx="200" cy="200" r="167"/><circle cx="200" cy="200" r="161" class="cham"/><circle cx="200" cy="200" r="79"/><circle cx="200" cy="200" r="73" class="cham"/>
<path d="${vong(48, i => `M${diem((i * TAU) / 48, 80)}L${diem((i * TAU) / 48, i % 2 ? 88 : 96)}`)}"/></g>
</svg>`;

// Vành đồng hồ thếp vàng quanh cửa trăng
const vanh = goc => `<svg class="gl-vanh" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
<circle cx="200" cy="200" r="186" fill="none" stroke="url(#glb-v)" stroke-width="25"/>
<circle cx="200" cy="200" r="198.4" fill="none" class="vien-sang" stroke-width="2.4"/>
<path class="vach" d="${vong(60, i => `M${diem((i * TAU) / 60, i % 5 ? 191 : 188)}L${diem((i * TAU) / 60, 196)}`)}"/>
<circle cx="200" cy="200" r="179" fill="none" class="son-mai" stroke-width="9.5"/>
${vong(40, i => `<circle class="hat-vang" cx="${diem((i * TAU) / 40, 179).split(' ')[0]}" cy="${diem((i * TAU) / 40, 179).split(' ')[1]}" r="1.7"/>`)}
<circle cx="200" cy="200" r="173" fill="none" stroke="url(#glb-b)" stroke-width="3.4"/>
<g class="gl-dau-gio" style="--goc:${goc}deg"><circle cx="200" cy="14" r="13" class="dau-nen"/><path class="dau-tia" d="${vong(8, i => `M${f1(200 + Math.cos(i * TAU / 8) * 9.5)} ${f1(14 + Math.sin(i * TAU / 8) * 9.5)}L${f1(200 + Math.cos(i * TAU / 8) * 12.5)} ${f1(14 + Math.sin(i * TAU / 8) * 12.5)}`)}"/><circle cx="200" cy="14" r="6.5" class="dau-tam"/></g>
</svg>`;

const AN = `<span class="gl-an"><svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path d="${vong(16, i => `${i ? '' : `M${diem(0, 55, 60)}`}Q${diem(((i + .5) * TAU) / 16, 64, 60)} ${diem(((i + 1) * TAU) / 16, 55, 60)}`)}Z" fill="url(#glb-v)"/><circle cx="60" cy="60" r="49" class="an-son"/><circle cx="60" cy="60" r="43" fill="none" stroke="url(#glb-b)" stroke-width="1.6"/><g transform="translate(60 60) scale(.76) translate(-42 -31)"><path d="${HY_D}" fill="none" stroke="url(#glb-a)" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/></g></svg></span>`;

// Tia nắng sau đĩa, vẽ bằng SVG để quay mượt
const TIA = `<i class="gl-tia"><svg viewBox="0 0 400 400" aria-hidden="true" focusable="false"><defs><radialGradient id="glb-t" gradientUnits="userSpaceOnUse" cx="200" cy="200" r="200"><stop offset=".5" stop-opacity="1"/><stop offset=".97" stop-opacity="0"/></radialGradient></defs><path fill="url(#glb-t)" d="${vong(30, i => `M200 200L${diem((i * TAU) / 30 - .04, 204)}L${diem((i * TAU) / 30 + .04, 204)}Z`)}"/></svg></i>`;


/* ---------- Tên hai người ---------- */
const coTen = ctx => `--n:${Math.max(7, ctx.names.first.length, ctx.names.second.length)}`;
const tenHai = ctx => html`<span class="gl-t1">${ctx.names.first}</span> <i class="gl-va">&amp;</i> <span class="gl-t2">${ctx.names.second}</span>`;

/* ---------- Khung ảnh màn đầu (bìa dùng lại đúng khung này để vòng tròn nở ra khớp) ---------- */
const khungDau = (ctx, src, alt) => html`
  <figure class="gl-dau-anh${src ? '' : ' gl-ve'}">
    ${src ? html`<img src="${src}" alt="${alt}">` : raw(`<span class="gl-ve-troi" aria-hidden="true">${SVG_HY}</span>`)}
  </figure>`;

/* ---------- Chữ của màn đầu: dùng cho màn đầu thật và cho bản sao trong lớp nở ra (tinh = bản sao đứng yên) ---------- */
const lop = (tinh, co, x) => (tinh ? co : `${co} ${x}`);
function chuDau(ctx, ds, tinh) {
  const hen = ds.map(m => {
    const noi = [m.e.venue, ctx.city || String(m.e.address || '').split(/[,\n]/)[0]].map(s => (s || '').trim()).filter(Boolean);
    return html`
    <div class="${lop(tinh, 'gl-hen', 'gl-x')}" data-ev="${m.i}"${m.chinh ? html` data-chinh` : html` hidden`}>
      ${ctx.announce ? '' : html`<p class="gl-hen-le">${m.le}</p>`}
      ${m.gio ? html`<p class="gl-hen-gio"><span>${m.gio}</span></p>` : ''}
      <p class="gl-hen-ngay">${ngayDu(m.e.date)}</p>
      ${noi.length ? html`<p class="gl-hen-noi">${[...new Set(noi)].join(', ')}</p>` : ''}
    </div>`;
  });
  return html`
    <i class="gl-vanh-lon"${tinh ? '' : html` data-cuon="xoay"`} aria-hidden="true"></i>
    <span class="${lop(tinh, 'gl-an-nho', 'gl-x x-xoay')}" aria-hidden="true">${raw(SVG_HY)}</span>
    <p class="${lop(tinh, 'gl-nhan', 'gl-x')}">${ctx.texts.inviteTitle}</p>
    ${tinh ? html`<p class="gl-ten" style="${coTen(ctx)}">` : html`<h1 class="gl-ten" style="${coTen(ctx)}">`}
      <span class="${lop(tinh, 'gl-t1', 'gl-x x-trai')}">${ctx.names.first}</span> <i class="${lop(tinh, 'gl-va', 'gl-x x-phong')}">&amp;</i> <span class="${lop(tinh, 'gl-t2', 'gl-x x-phai')}">${ctx.names.second}</span>
    ${tinh ? html`</p>` : html`</h1>`}
    ${hen}
    ${!ctx.has('rsvp') ? '' : tinh ? html`<span class="gl-nut">${ctx.texts.rsvpTitle}</span>` : html`<a class="gl-nut gl-x x-phong" href="#xac-nhan">${ctx.texts.rsvpTitle}</a>`}`;
}
const hoaKhung = raw(`<span class="gl-dau-hoa" aria-hidden="true">${SVG_NHANH('')}</span>`);

/* ---------- Chuyển động theo cuộn (chỉ transform) ---------- */
function theoCuon(ctx, ds) {
  if (ctx.reduced || typeof requestAnimationFrame === 'undefined' || !ds.length) return;
  let hen = false;
  const kieu = {
    dau: el => `translate3d(0, ${so2(Math.min(scrollY, innerHeight) * .22)}px, 0)`,
    anh: (el, p) => `translate3d(0, ${so2(p * -6)}%, 0)`,
    xoay: (el, p) => `rotate(${so2(p * 70)}deg)`,
    len: (el, p) => `translate3d(0, ${so2(p * 46)}px, 0)`,
    lan: (el, p) => `translate3d(0, ${so2((1 - Math.max(0, p)) * 56)}%, 0)`,
  };
  const ve = () => {
    hen = false;
    if (ctx.reduced) return;
    const cao = innerHeight;
    for (const el of ds) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -120 || r.top > cao + 120) continue;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - cao / 2) / ((cao + r.height) / 2)));
      el.style.transform = kieu[el.dataset.cuon]?.(el, p) || '';
    }
  };
  const goi = () => { if (!hen) { hen = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi);
  ctx.on('open', goi);
  ctx.on('motion', ({ motion }) => {
    if (motion !== 'lite') return;
    removeEventListener('scroll', goi);
    removeEventListener('resize', goi);
    ds.forEach(el => { el.style.transform = ''; });
  });
  goi();
}
const hien = (el, ctx, o) => reveal(ctx, el.querySelectorAll('.gl-x'), { step: 70, ...o });

/* ---------- Nghi thức mở ---------- */
// Phép dời và thu nhỏ để khung ảnh ở màn đầu bắt đầu trùng khít ảnh đang hiện trong cửa trăng.
// Ảnh không phóng quá cỡ: ở trạng thái cuối khung nằm đúng chỗ, tỉ lệ 1:1 với màn đầu.
const laMay = () => typeof matchMedia === 'function' && matchMedia('(min-width: 900px) and (min-height: 521px), (min-width: 1100px)').matches;
function khopAnh(lo, cua) {
  // Laptop: khung ảnh dọc nét, không phóng. Điện thoại: cả khung ảnh tròn đáy, phóng 1,1 như trước
  const may = laMay();
  const khungLo = lo.querySelector('.gl-dau-khung'), troi = may ? lo.querySelector('.gl-dau-troi') : khungLo, hop = may ? troi?.querySelector('.gl-dau-anh') : khungLo;
  const anh = khungLo?.querySelector('img'), trong = cua.querySelector('img.gl-trong');
  if (!anh?.naturalWidth || !trong?.naturalWidth) return null;
  const tiLe = anh.naturalHeight / anh.naturalWidth;
  // Vị trí ảnh thật sự được vẽ trong một khung object-fit: cover, object-position 50% 38%, đã phóng quanh tâm khung
  const ve = (r, phong) => {
    const rong = Math.max(r.width, r.height / tiLe), cao = rong * tiLe;
    const tamX = r.left + r.width / 2, tamY = r.top + r.height / 2;
    return { x: tamX, y: tamY + ((r.height - cao) * .38 + cao / 2 - r.height / 2) * phong, rong: rong * phong };
  };
  const k = hop.getBoundingClientRect(), o = troi.getBoundingClientRect(), c = cua.getBoundingClientRect(), t = trong.getBoundingClientRect();
  const phong = t.width / c.width;
  const dich = ve({ left: t.left + t.width / 2 - c.width / 2, top: t.top + t.height / 2 - c.height / 2, width: c.width, height: c.height }, phong);
  const nguon = ve(k, may ? 1 : 1.1);
  const s = Math.max(dich.rong / nguon.rong, c.width * 1.08 / k.width, c.width * 1.08 / k.height);
  const dx = dich.x - o.left - s * (nguon.x - o.left), dy = dich.y - o.top - s * (nguon.y - o.top);
  return { khung: troi, tu: `translate(${so2(dx)}px, ${so2(dy)}px) scale(${s.toFixed(4)})` };
}
function toaSang(el, ctx) {
  if (ctx.opened) return;
  const lo = el.querySelector('.gl-lo'), cua = el.querySelector('.gl-long'), hat = el.querySelector('.gl-hat');
  const r = cua.getBoundingClientRect(), g = el.getBoundingClientRect();
  const x = r.left - g.left + r.width / 2, y = r.top - g.top + r.height / 2, r0 = r.width / 2;
  const xa = Math.hypot(Math.max(x, g.width - x), Math.max(y, g.height - y)) + 8;
  el.style.setProperty('--tx', `${x}px`);
  el.style.setProperty('--ty', `${y}px`);
  el.style.setProperty('--tr', `${r0}px`);
  el.classList.add('dang-toa');
  const nhip = { duration: 680, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' };
  const khop = khopAnh(lo, cua);
  if (khop) {
    khop.khung.style.transformOrigin = '0 0';
    khop.khung.animate?.([{ transform: khop.tu }, { transform: 'translate(0px, 0px) scale(1)' }], nhip);
  }
  // Màn đầu laptop đã có sẵn trong lớp nở ra: chữ hiện dần theo vòng, rồi màn đầu thật hiện tức thì ở dưới (không diễn lại)
  lo.querySelector('.gl-dau-chu')?.animate?.([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], nhip);
  if (laMay()) document.querySelectorAll('#mo-dau .gl-x').forEach(x => x.classList.add('sh-hien'));
  if (isVip()) {
    // Crossfade the aligned photograph, without a second expanding aperture.
    lo.style.clipPath = 'none';
    lo.animate?.([{ opacity: 0 }, { opacity: 1, offset: .72 }, { opacity: 1 }], nhip);
    return;
  }
  lo.animate?.([
    { clipPath: `circle(${r0 * .94}px at ${x}px ${y}px)`, opacity: 0 },
    { clipPath: `circle(${r0 * 1.1}px at ${x}px ${y}px)`, opacity: 1, offset: .2 },
    { clipPath: `circle(${xa}px at ${x}px ${y}px)`, opacity: 1 },
  ], nhip);
  el.querySelector('.gl-vong-sang').animate?.([
    { transform: 'scale(.94)', opacity: 0 },
    { transform: 'scale(1.1)', opacity: 1, offset: .2 },
    { transform: `scale(${so2(xa / r0 + .06)})`, opacity: .5 },
  ], nhip);
  // Cánh hoa và bụi vàng bung ra từ cửa trăng
  for (let i = 0; i < 34; i++) {
    const m = document.createElement('i');
    const goc = (i / 34) * TAU + ((i * 37) % 11) / 20, xaBay = r0 * (1.05 + ((i * 53) % 17) / 14);
    m.className = i % 3 ? 'canh' : 'bui';
    m.style.left = `${x}px`;
    m.style.top = `${y}px`;
    hat.append(m);
    m.animate?.([
      { transform: `translate(-50%, -50%) translate(${Math.cos(goc) * r0 * .5}px, ${Math.sin(goc) * r0 * .5}px) rotate(0deg) scale(.3)`, opacity: 0 },
      { opacity: 1, offset: .18 },
      { transform: `translate(-50%, -50%) translate(${Math.cos(goc) * xaBay}px, ${Math.sin(goc) * xaBay + 40}px) rotate(${(i % 2 ? 1 : -1) * (200 + (i % 7) * 40)}deg) scale(1.15)`, opacity: 0 },
    ], { duration: 900 + (i % 5) * 80, easing: 'cubic-bezier(.15,.7,.35,1)', fill: 'both' });
  }
}

/* ---------- Gia đình ---------- */
function nhaCua(families, ben, thuTu) {
  const re = ben === 'trai' ? /trai/i : /gái/i;
  const coGhiBen = families.some(x => /trai|gái/i.test(x.side || ''));
  return families.find(x => re.test(x.side || '')) || (coGhiBen ? null : families[thuTu]) || null;
}
const boDanhXung = s => String(s || '').replace(/^(ông|bà)\s+/i, '').trim();
function nguoi(ctx, ben, anh) {
  const chuRe = ben === 'trai';
  const d = chuRe ? ctx.data.groom : ctx.data.bride;
  const nha = nhaCua(ctx.families, ben, chuRe ? 0 : 1);
  const cha = boDanhXung(nha?.father), me = boDanhXung(nha?.mother);
  const tieuDe = chuRe ? ctx.texts.groomTitle : ctx.texts.brideTitle;
  const benNha = chuRe ? 'Nhà trai' : 'Nhà gái';
  return html`
  <div class="gl-nguoi ${chuRe ? 'gl-trai' : 'gl-gai'}${anh ? '' : ' gl-khong-anh'}">
    ${anh ? html`
    <div class="gl-chan-dung">
      <i class="gl-hao" data-cuon="xoay" aria-hidden="true"></i>
      <figure class="gl-tron gl-x x-no"><span class="gl-lot"><img src="${anh}" alt="${tieuDe} ${d.short}" loading="lazy"></span></figure>
      ${raw(SVG_NHANH(`gl-x x-hoa ${chuRe ? 'trai' : 'phai'}`))}
    </div>` : ''}
    <div class="gl-chu">
      <h2 class="gl-nhan gl-x">${tieuDe}</h2>
      <p class="gl-ten-rieng gl-x ${chuRe ? 'x-trai' : 'x-phai'}" style="--n:${Math.max(7, d.short.length)}">${d.short}</p>
      ${d.full && d.full !== d.short ? html`<p class="gl-ho-ten gl-x">${d.full}</p>` : ''}
      ${nha && (cha || me || nha.address || nha.rank || nha.representative) ? html`
      <div class="gl-nha gl-x x-phong">
        <h3>${nha.side || benNha}</h3>
        ${cha ? html`<p>Ông <b>${cha}</b></p>` : ''}
        ${me ? html`<p>Bà <b>${me}</b></p>` : ''}
        ${familyDetails(nha)}${nha.address ? html`<p class="gl-dia-chi">${br(nha.address)}</p>` : ''}
      </div>` : ''}
    </div>
  </div>`;
}

/* ---------- Cung giờ ---------- */
function cungGio(ds) {
  const t = (gio, r) => { const a = Math.PI * (1 - (gio - 6) / 16); return `${f1(180 + r * Math.cos(a))} ${f1(184 - r * Math.sin(a))}`; };
  const vach = vong(33, i => `M${t(6 + i / 2, 164)}L${t(6 + i / 2, i % 6 === 0 ? 152 : i % 2 ? 160 : 157)}`);
  const nhan = [6, 9, 12, 15, 18, 21].map(g => { const [x, y] = t(g, 124).split(' '); return `<text x="${x}" y="${Math.min(179, +y + 5).toFixed(1)}">${g}h</text>`; }).join('');
  return html`<svg class="gl-cung" viewBox="0 0 360 200" aria-hidden="true" focusable="false">
    ${raw(`<path class="nen" d="M16 184A164 164 0 0 1 344 184Z"/><path class="vien" d="M16 184A164 164 0 0 1 344 184"/><path class="vien trong" d="M${t(6, 106)}A106 106 0 0 1 ${t(22, 106)}"/><path class="vach" d="${vach}"/>${nhan}<path class="chan-troi" d="M0 184.5H360"/>`)}
    ${ds.map(m => { const [x, y] = t(6 + ((180 - gocCung(m.e.date)) / 180) * 16, 164).split(' '); return html`<circle class="gl-diem" data-ev="${m.i}" cx="${x}" cy="${y}" r="6"/>`; })}
  </svg>`;
}

// Cảnh ảnh tràn màn xen giữa các mục: thiệp dài hơn và ảnh cưới xuất hiện đều suốt lúc lướt
const canhAnh = i => ({
  id: `anh-${i + 1}`, label: 'Ảnh cưới', when: ctx => Boolean(chiaAnh(ctx).xen[i]),
  render: ctx => html`<figure class="thx-xen"><img src="${chiaAnh(ctx).xen[i]}" alt="Ảnh cưới ${i + 1}" loading="lazy"></figure>`,
});

export default defineTheme({
  touch: false,
  id: 'gio-lanh',
  name: 'Giờ Lành',
  version: '2.0.0',
  tier: 'premium',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#2a0d08',
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap',
  tagline: 'Từ ánh bình minh đến chiều muộn, cung mặt trời đánh dấu giờ đón khách của từng buổi lễ.',
  gateMs: 700,
  moment: {
    id: 'open-moon-gate',
    verb: 'open',
    verbLabel: 'Mở thiệp',
    trigger: 'click',
    durationMs: 460,
    easing: 'cubic-bezier(.6,0,.3,1)',
    reducedFallback: 'instant-fade',
  },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh lớn ở màn đầu' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 12 },
    },
  },
  palettes: [
    { id: 'nang-mat', name: 'Nắng mật', swatch: ['#4a1a12', '#dd6544', '#e8aa42'], themeColor: '#2a0d08', vars: NANG_MAT },
    { id: 'son-tham', name: 'Son thắm', swatch: ['#420d0c', '#c93629', '#dca23a'], themeColor: '#230505', vars: SON_THAM },
    { id: 'dao-phai', name: 'Đào phai', swatch: ['#4d1e29', '#d96a7c', '#dca766'], themeColor: '#2d0f17', vars: DAO_PHAI },
  ],
  defaults: {
    texts: {
      coverTitle: 'Thiệp mời cưới',
      kinhMoi: 'Trân trọng kính mời',
      open: 'Mở thiệp',
      skip: 'Xem thiệp ngay',
      inviteTitle: 'Lễ thành hôn',
      groomTitle: 'Chú rể',
      brideTitle: 'Cô dâu',
      eventsTitle: 'Thời gian và địa điểm',
      dateTitle: 'Ngày cưới',
      albumTitle: 'Album ảnh cưới',
      rsvpTitle: 'Xác nhận tham dự',
      rsvpSubmit: 'Gửi xác nhận',
      giftTitle: 'Mừng cưới',
      wishTitle: 'Sổ lời chúc',
      thanksTitle: 'Lời cảm ơn',
    },
  },

  // Thiệp báo hỷ: cùng bìa và hình, lời mời đổi thành lời báo tin
  announce: {
    texts: {
      coverTitle: 'Thiệp báo hỷ',
      kinhMoi: 'Trân trọng báo tin tới',
    },
    drop: ['thoi-gian', 'lich-cuoi'],
  },

  // Thiệp ăn hỏi: mời dự lễ ăn hỏi, chưa có hồi âm và mừng cưới
  engagement: {
    texts: {
      coverTitle: 'Thiệp ăn hỏi',
      inviteTitle: 'Lễ ăn hỏi',
      dateTitle: 'Ngày ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
    },
    drop: [],
  },

  // Thiệp cảm ơn: gửi sau ngày cưới, còn ảnh, lời cảm ơn và sổ lời chúc
  thankyou: {
    texts: {
      coverTitle: 'Thiệp cảm ơn',
      kinhMoi: 'Trân trọng cảm ơn',
    },
    drop: ['thoi-gian', 'lich-cuoi'],
  },

  scenes: [
    /* ===== 1. Bìa: cửa trăng khép kín ===== */
    {
      id: 'bia', kind: 'gate',
      render: ctx => {
        const t = ctx.texts, ds = theoGio(cacLe(ctx)), chinh = ds.find(m => m.chinh) || ds[0];
        const dai = ctx.names.first.length + ctx.names.second.length + 3;
        return html`
        ${raw(dinhMau('glb'))}
        <div class="gl-bia">
          <p class="gl-bia-tua">${t.coverTitle}</p>
          <div class="gl-cua" role="button" tabindex="0" aria-label="${t.open}">
            ${raw(TIA)}
            <span class="gl-quang"></span>
            <div class="gl-long">
              ${chiaAnh(ctx).hero ? html`<img class="gl-trong" src="${chiaAnh(ctx).hero}" alt="">` : raw(`<span class="gl-trong gl-ve-troi">${SVG_HY}</span>`)}
              ${raw(CANH)}
              ${raw(MAT_CHAM)}
              <i class="gl-vet-sang"></i>
            </div>
            <div class="gl-vanh-xoay">${raw(vanh(gocVanh(chinh.e.date)))}</div>
            ${raw(AN)}
            ${raw(mayVe('glb-m', 'may-1') + mayVe('glb-m', 'may-2') + SVG_NHANH('nhanh-1'))}
          </div>
          <p class="gl-ten-bia${dai > 30 ? ' rat-dai' : ''}" style="${coTen(ctx)};--m:${Math.max(14, dai)}">${tenHai(ctx)}</p>
          <div class="gl-bia-chan">
            <p class="gl-bia-ngay">${ngayCham(chinh.e.date)}</p>
            <ul class="gl-gio" aria-label="Giờ làm lễ">
              ${ds.map(m => m.gio ? html`<li data-ev="${m.i}"${m.chinh ? html` data-chinh class="la-chinh"` : ''} data-ngay="${ngayCham(m.e.date)}" data-cung="${90 - gocCung(m.e.date)}" data-goc="${gocVanh(m.e.date)}"><b>${m.gio}</b> <span>${tenMoc(m.le)}</span></li>` : '')}
            </ul>
            <p class="gl-khach"><span>${t.kinhMoi}</span> <b>${ctx.guest('Quý khách')}</b></p>
            <div class="gl-bia-nut">
              <button type="button" class="gl-nut gl-mo" data-open data-ritual>${t.open}</button>
              <button type="button" class="gl-bo" data-skip>${t.skip}</button>
            </div>
          </div>
        </div>
        <div class="gl-lo" aria-hidden="true"><div class="gl-dau"><div class="gl-dau-khung"><div class="gl-dau-troi">${khungDau(ctx, chiaAnh(ctx).hero, '')}</div>${hoaKhung}</div><div class="gl-dau-chu">${chuDau(ctx, theoGio(cacLe(ctx)), true)}</div></div></div>
        <i class="gl-vong-sang" aria-hidden="true"></i>
        <div class="gl-hat" aria-hidden="true"></div>`;
      },
      mount(el, ctx) {
        if (document.body.classList.contains('theme-gio-lanh') && !document.documentElement.dataset.glEdition) {
          bindPhotoProfile(el.querySelector('img.gl-trong'), el.querySelector('.gl-bia'));
        }
        const chip = [...el.querySelectorAll('.gl-gio li')];
        if (chip.length) {
          const duoc = buoiMoi(ctx, chip);
          chip.forEach(x => x.classList.toggle('la-chinh', x === duoc));
          el.querySelector('.gl-cua').style.setProperty('--gl-sun-angle', duoc.dataset.cung + 'deg');
          el.querySelector('.gl-bia-ngay').textContent = duoc.dataset.ngay;
          el.querySelector('.gl-dau-gio')?.style.setProperty('--goc', `${duoc.dataset.goc}deg`);
          el.querySelector('.gl-vanh-xoay').style.setProperty('--ve-dinh', `${360 - duoc.dataset.goc}deg`);
        }
        const loHen = [...el.querySelectorAll('.gl-lo .gl-hen')];
        if (loHen.length) { const d = buoiMoi(ctx, loHen); loHen.forEach(x => { x.hidden = x !== d; }); }
        const cua = el.querySelector('.gl-cua'), nut = el.querySelector('[data-open]');
        const MAU = ['#fbdc96', '#e8aa42', '#f6b189', '#dd6544', '#fffaf0'];
        let dang = false;
        // Bấm vào nút hoặc chính đĩa mặt trời: hạt vàng bung từ đúng điểm bấm, đĩa lún rồi bật, nút lún
        const mo = e => {
          if (ctx.reduced) return ctx.open();
          if (dang || ctx.opened) return;
          dang = true;
          if (!isVip() && document.documentElement.dataset.glEdition !== 'premium') {
            el.classList.add('gl-quick-open');
            setTimeout(() => ctx.open(), 460);
            return;
          }
          if (isVip()) {
            el.classList.add('dang-mo');
            setTimeout(() => toaSang(el, ctx), 1220);
            setTimeout(() => ctx.open(), 1900);
            return;
          }
          const r = (e?.currentTarget || cua).getBoundingClientRect();
          const x = e?.clientX || r.left + r.width / 2, y = e?.clientY || r.top + r.height / 2;
          burst(ctx, x, y, { colors: MAU, count: 22, size: 10, spread: 150 });
          cua.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(.93)', offset: .3 }, { transform: 'scale(1.04)', offset: .7 }, { transform: 'scale(1)' }], { duration: 460, easing: 'cubic-bezier(.3,0,.3,1)' });
          nut.animate?.([{ filter: 'brightness(1)' }, { filter: 'brightness(1.28)', offset: .35 }, { filter: 'brightness(1)' }], { duration: 520 });
          el.classList.add('dang-mo');
          setTimeout(() => toaSang(el, ctx), 1120);
          setTimeout(() => ctx.open(), 1800);
        };
        nut.addEventListener('click', mo);
        cua.addEventListener('click', mo);
        cua.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo(e); } });
        hoverFx(ctx, '#bia .gl-cua', { tilt: 6 });
        el.querySelector('[data-skip]').addEventListener('click', () => ctx.open());
        parallax(ctx, el);
        dragOpen(ctx, el, { handle: '.gl-cua', direction: 'up' });
      },
    },

    /* ===== 2. Màn đầu: ảnh lớn, tên, giờ lành ===== */
    {
      id: 'mo-dau', label: 'Thiệp cưới', provides: ['when', 'where'],
      render: ctx => {
        const ds = cacLe(ctx), { hero } = chiaAnh(ctx);
        const venue = ctx.data.images?.venue ? ctx.img('venue') : '';
        return html`
        ${raw(dinhMau('glh'))}
        <div class="gl-dau">
          <div class="gl-dau-khung gl-x x-dau">
            <div class="gl-dau-troi" data-cuon="dau">${khungDau(ctx, venue || hero, venue ? 'Nơi tổ chức lễ cưới' : `Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}`)}</div>
            ${hoaKhung}
          </div>
          <div class="gl-dau-chu">${chuDau(ctx, ds, false)}</div>
        </div>`;
      },
      mount(el, ctx) {
        const hen = [...el.querySelectorAll('.gl-hen')];
        const duoc = buoiMoi(ctx, hen);
        hen.forEach(x => { x.hidden = x !== duoc; });
        hien(el, ctx, { step: 130 });
        theoCuon(ctx, [...document.querySelectorAll('.theme-gio-lanh .sh-scene [data-cuon]')]);
        ambient(ctx, { shape: 'canh', colors: ['var(--gl-san)', 'var(--gl-mat)', '#e9785a', 'var(--gl-dao)'], direction: 'down', count: 15, size: 1.6 });
        perform(ctx, '.theme-gio-lanh', { colors: ['#fbdc96', '#e8aa42', '#f6b189', '#dd6544'] });
      },
    },

    /* ===== 3. Lời mời ===== */
    {
      id: 'loi-moi', label: 'Lời mời', provides: ['when'],
      render: ctx => {
        const p = parts(ctx.date), am = ctx.main?.lunar || ctx.events.find(e => e.lunar)?.lunar || '';
        return html`
        ${raw(SVG_NHANH('goc tren-trai gl-x x-hoa trai') + SVG_NHANH('goc tren-phai gl-x x-hoa phai'))}
        <div class="gl-khoi">
          <span class="gl-hy-lon gl-x x-xoay" aria-hidden="true">${raw(SVG_HY)}</span>
          <p class="gl-nhan gl-x">${ctx.kind === 'cam-on' ? 'Trân trọng cảm ơn' : 'Trân trọng báo tin'}</p>
          <h2 class="gl-x x-phong">${ctx.texts.inviteTitle}</h2>
          <p class="gl-doi" style="${coTen(ctx)}"><span class="gl-t1 gl-x x-trai">${ctx.names.first}</span> <i class="gl-va gl-x x-phong">&amp;</i> <span class="gl-t2 gl-x x-phai">${ctx.names.second}</span></p>
          ${ctx.texts.letter ? html`<p class="gl-loi gl-x">${br(ctx.texts.letter)}</p>` : ''}
          <p class="gl-loi gl-x">${ctx.invitationLine() || (ctx.announce ? html`Xin được chia sẻ niềm vui cùng ${ctx.guest('quý khách')}.` : ctx.kind === 'cam-on' ? html`Tình cảm của ${ctx.guest('quý khách')} là niềm hạnh phúc của chúng tôi.` : html`Sự hiện diện của ${ctx.guest('quý khách')} là niềm vinh hạnh cho ${ctx.families.length > 1 ? 'hai gia đình chúng tôi' : ctx.families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`)}</p>
          ${p ? html`
          <div class="gl-to-ngay gl-x x-phong" data-ev="${ctx.events.indexOf(ctx.main)}">
            <span>${p.weekday}</span>
            <b>${p.dd}</b>
            <span>Tháng ${p.mo} · ${p.y}</span>
          </div>` : ''}
          ${am ? html`<p class="gl-am gl-x" data-ev="${ctx.events.indexOf(ctx.main)}">${am}</p>` : ''}
        </div>`;
      },
      mount(el, ctx) { hien(el, ctx); },
    },

    canhAnh(0),

    /* ===== 4. Chú rể, cô dâu và hai nhà ===== */
    {
      id: 'hai-nguoi', label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const trai = nguoi(ctx, 'trai', anh.groom), gai = nguoi(ctx, 'gai', anh.bride);
        return html`${ctx.data.order === 'bride-first' ? [gai, trai] : [trai, gai]}`;
      },
      mount(el, ctx) { hien(el, ctx); },
    },

    canhAnh(1),

    /* ===== 5. Thời gian và địa điểm: mặt trời trên cung giờ ===== */
    {
      id: 'thoi-gian', label: 'Thời gian và địa điểm', provides: ['when', 'where', 'map'],
      render: ctx => {
        const ds = cacLe(ctx), xep = theoGio(ds), chinh = ds.find(m => m.chinh) || ds[0];
        return html`
        <div class="gl-khoi">
          <h2 class="gl-x">${ctx.texts.eventsTitle}</h2>
          <div class="gl-gio-lanh">
            <div class="gl-dong-ho gl-x x-cung" style="--goc:${gocCung(chinh.e.date)}">
              ${cungGio(ds)}
              <div class="gl-kim" aria-hidden="true"><i class="gl-mat-troi"></i></div>
              <div class="gl-tam" aria-live="polite"><p class="gl-tam-gio">${chinh.gio || '♥'}</p><p class="gl-tam-le">${chinh.le}</p></div>
            </div>
            ${ctx.events.length > 1 ? html`
            <div class="gl-chon gl-x" role="group" aria-label="Chọn buổi lễ" style="--so:${Math.min(ds.length, 4)}">
              ${xep.map(m => html`<button type="button" data-ev="${m.i}"${m.chinh ? html` data-chinh` : ''} aria-pressed="${m.chinh ? 'true' : 'false'}" data-goc="${gocCung(m.e.date)}" data-gio="${m.gio || '♥'}" data-le="${m.le}"><b>${m.gio}</b><span>${tenMoc(m.le)}</span></button>`)}
            </div>` : ''}
          </div>
          <div class="gl-ds">
            ${ctx.events.map((e, i) => {
              const noi = e.address && ctx.places.find(p => !p.mapLink && p.address === e.address);
              const dich = [e.venue, e.address].filter(Boolean).join(', ');
              const duong = e.mapLink ? mapUrl(e) : noi ? noi.url : dich ? mapUrl({ address: dich }) : '';
              const p = parts(e.date);
              return html`
              <article class="gl-buoi gl-x ${i % 2 ? 'x-phai' : 'x-trai'}" data-ev="${i}">
                <div class="gl-the-gio"><b>${gioPhut(e.date)}</b>${p ? html`<span>${p.dd}.${p.mm}</span>` : ''}</div>
                <div class="gl-the-chu">
                  <h3>${e.title}</h3>
                  <p class="gl-ngay-buoi">${ngayDu(e.date)}</p>
                  ${e.lunar ? html`<p class="gl-am">${e.lunar}</p>` : ''}
                  ${e.venue ? html`<p class="gl-noi">${e.venue}</p>` : ''}
                  ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                </div>
                <p class="gl-lien">
                  ${duong ? html`<a href="${duong}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a href="${e.gcal}" target="_blank" rel="noopener">Lưu vào lịch</a>` : ''}
                </p>
              </article>`;
            })}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        hien(el, ctx);
        const nut = [...el.querySelectorAll('.gl-chon button')], the = [...el.querySelectorAll('.gl-buoi')];
        const ho = el.querySelector('.gl-dong-ho'), gio = el.querySelector('.gl-tam-gio'), le = el.querySelector('.gl-tam-le');
        if (!nut.length) return;
        let current;
        const chon = b => {
          if (current === b) return;
          if (current && !ctx.reduced) {
            const travel = Math.abs(Number(current.dataset.goc) - Number(b.dataset.goc));
            ho.style.setProperty('--flight', Math.round(Math.min(950, 360 + travel * 6)) + 'ms');
            ho.classList.add('gl-selected');
          }
          current = b;
          const hour = parseInt(b.dataset.gio, 10);
          if (Number.isFinite(hour) && isVip()) {
            ho.parentElement.style.backgroundColor = hour < 12 ? 'var(--gl-nau)' : 'var(--gl-nau-sau)';
          }
          ho.style.setProperty('--goc', b.dataset.goc);
          gio.textContent = b.dataset.gio;
          le.textContent = b.dataset.le;
          nut.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          the.forEach(x => x.classList.toggle('dang', x.dataset.ev === b.dataset.ev));
          el.querySelectorAll('.gl-diem').forEach(x => x.classList.toggle('dang', x.dataset.ev === b.dataset.ev));
        };
        nut.forEach(b => b.addEventListener('click', () => chon(b)));
        the.forEach(x => x.addEventListener('click', ev => {
          if (ev.target.closest('a')) return;
          const b = nut.find(n => n.dataset.ev === x.dataset.ev);
          if (b) chon(b);
        }));
        chon(buoiMoi(ctx, nut));
      },
    },

    canhAnh(2),

    /* ===== 6. Ngày cưới: lịch và đếm ngược ===== */
    {
      id: 'lich-cuoi', label: 'Ngày cưới', provides: ['when', 'countdown'], when: ctx => !!parts(ctx.date),
      render: ctx => {
        const i = ctx.events.indexOf(ctx.main);
        return html`
        <i class="gl-mat-moc" data-cuon="len" aria-hidden="true"></i>
        <div class="gl-khoi" data-ev="${i}">
          <h2 class="gl-x">${ctx.texts.dateTitle}</h2>
          <p class="gl-loi gl-x">${ngayDu(ctx.date)}</p>
          <div class="gl-to-lich gl-x x-lich">${calendar(ctx)}</div>
          <div class="gl-dem gl-x x-phong">${countdown(ctx, { done: ctx.texts.cdDone })}</div>
          ${ctx.main?.gcal ? html`<a class="gl-nut gl-x" data-ev="${i}" href="${ctx.main.gcal}" target="_blank" rel="noopener">${ctx.say('addCalendar')}</a>` : ''}
        </div>`;
      },
      mount(el, ctx) { hien(el, ctx); },
    },

    /* ===== 7. Album ===== */
    {
      id: 'album-cuoi', label: 'Album ảnh cưới', provides: ['album'], when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
        <h2 class="gl-x" data-album-layout="editorial">${ctx.texts.albumTitle}</h2>
        ${chiaAnh(ctx).album.map((src, i) => html`
        <div class="gl-trang-anh k${i % 3}">
          <figure class="gl-print"><img src="${src}" alt="${ctx.captions[ctx.album.indexOf(src)] || `Ảnh cưới ${i + 1}`}" loading="lazy">
            ${ctx.captions[ctx.album.indexOf(src)] ? html`<figcaption>${ctx.captions[ctx.album.indexOf(src)]}</figcaption>` : ''}
          </figure>
        </div>`)}`,
      mount(el, ctx) { hien(el, ctx); },
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan', label: 'Xác nhận tham dự', provides: ['rsvp'],
      render: ctx => html`
        <div class="gl-khoi">
          <div class="gl-tua">

            <h2 class="gl-x">${ctx.texts.rsvpTitle}</h2>
            <p class="gl-loi gl-x">${ctx.texts.rsvpLead ? br(ctx.texts.rsvpLead) : html`Xin ${ctx.guest('quý khách')} cho chúng tôi biết trước để được đón tiếp chu đáo.`}</p>
          </div>
          <div class="gl-to gl-x x-phong">${rsvpForm(ctx, { eventLabel: e => html`<b>${gioPhut(e.date)}</b> ${e.title}${parts(e.date) ? html` · ${parts(e.date).dd}/${parts(e.date).mm}` : ''}`, submit: ctx.texts.rsvpSubmit, wish: false })}</div>
        </div>`,
      mount(el, ctx) { hien(el, ctx); },
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi', label: 'Mừng cưới', provides: ['gift'], when: ctx => ctx.has('gift'),
      render: ctx => html`
        <div class="gl-khoi">
          <h2 class="gl-x">${ctx.texts.giftTitle}</h2>
          <div class="accounts">
            ${ctx.accounts.map(a => {
              const qr = qrUrl(a, 'Mung cuoi');
              return html`
              <article class="sun-gift">
                <h3>${a.who || a.name || a.bank || 'Người nhận'}</h3>
                <div class="pay-bank">${a.bank ? html`<p>${a.bank}</p>` : ''}${a.number ? html`<strong>${a.number}</strong>` : ''}${a.name ? html`<p>${a.name}</p>` : ''}</div>
                ${a.number ? html`<button type="button" aria-label="Chép số tài khoản ${a.who || a.name || a.bank}" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
                ${qr ? html`<details name="sun-qr"><summary>Xem mã QR</summary>${qr ? html`<div data-qr-panel><img data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" width="224" height="224" loading="lazy"><p role="status" hidden>Chưa tải được mã QR.</p></div>` : ''}</details>` : ''}
              </article>`;
            })}
          </div>
        </div>`,
      mount(el, ctx) { hien(el, ctx); },
    },

    /* ===== 10. Sổ lời chúc ===== */
    {
      id: 'loi-chuc', label: 'Sổ lời chúc', provides: ['guestbook'],
      render: ctx => html`
        ${raw(SVG_NHANH('goc tren-phai gl-x x-hoa phai'))}
        <div class="gl-khoi">
          <h2 class="gl-x">${ctx.texts.wishTitle}</h2>
          <div class="gl-to gl-x x-trai">${wishForm(ctx)}</div>
          <div class="gl-so-chuc gl-x x-phai">${wishList(ctx)}</div>
        </div>`,
      mount(el, ctx) { hien(el, ctx); },
    },

    /* ===== 11. Lời cảm ơn ===== */
    {
      id: 'cam-on', kind: 'finale', label: 'Lời cảm ơn',
      render: ctx => {
        const { thanks } = chiaAnh(ctx);
        return html`
        ${thanks
          ? html`<div class="gl-cuoi-anh gl-x x-dau"><figure><img src="${thanks}" alt="Ảnh cưới của ${ctx.names.first} và ${ctx.names.second}" loading="lazy" data-cuon="anh"></figure></div>`
          : raw(`<div class="gl-cuoi-anh gl-ve" aria-hidden="true"><span class="gl-ve-troi">${SVG_HY}</span></div>`)}
        <div class="gl-khoi">
          <h2 class="gl-x">${ctx.texts.thanksTitle}</h2>
          <p class="gl-loi gl-x">${ctx.texts.thanksCustom ? br(ctx.texts.thanksCustom) : ctx.texts.thanks || html`Cảm ơn ${ctx.guest('quý khách')} ${ctx.announce || ctx.kind === 'cam-on' ? 'đã chung niềm vui' : 'đã dành thời gian chung vui'} cùng ${ctx.families.length ? 'gia đình chúng tôi' : 'chúng tôi'}.`}</p>
          <p class="gl-doi" style="${coTen(ctx)}"><span class="gl-t1 gl-x x-trai">${ctx.names.first}</span> <i class="gl-va gl-x x-phong">&amp;</i> <span class="gl-t2 gl-x x-phai">${ctx.names.second}</span></p>
          <p class="gl-ngay-cuoi gl-x" data-ev="${ctx.events.indexOf(ctx.main)}">${ngayDu(ctx.date)}</p>
        </div>
        <div class="gl-lan" aria-hidden="true"><i data-cuon="lan"></i></div>`;
      },
      mount(el, ctx) { hien(el, ctx); },
    },
  ],
});

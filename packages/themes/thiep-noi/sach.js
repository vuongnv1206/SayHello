// Mạch chuyện của Thiệp Nổi: một cuốn sách nổi nằm ở mép trên (máy tính: nửa trái) đi theo suốt thiệp.
// Tới mỗi mục, một tờ giấy lật qua gáy: cảnh cũ gập xuống, cảnh mới dựng lên. Lướt ngược thì lật ngược.
// Bản đứng yên: không dựng sách, mỗi mục giữ cảnh nổi của mình.

const lop = (ten, x, w, z, i, y = 0, cls = '') => `<span class="tn-lop ${cls}" style="--x:${x};--w:${w};--z:${z};--i:${i};--y:${y}"><span class="tn-a a-${ten}"></span></span>`;
const canh = (cls, noi) => `<div class="tn-noi ${cls}"><div class="tn-hop">${noi}<div class="tn-de"></div></div></div>`;

// Mỗi mục một trang sách: lấy lại cảnh nổi sẵn có của mục, mục chưa có cảnh thì dựng thêm
const TRANG = [
  ['loi-moi', '.tn-hy'],
  ['hai-nguoi', canh('tn-s-doi', lop('giay', 120, 760, 2, 1) + lop('cau', -10, 200, 5, 2) + lop('doi', 300, 400, 10, 3, 0, 'l-doi') + lop('bui-t', -30, 380, 16, 4) + lop('bui-p', 650, 380, 17, 5))],
  ['thoi-gian', '.tn-cong'],
  ['lich', canh('tn-s-lich', lop('nha', 250, 500, 3, 1) + lop('den', 0, 1000, 9, 3, 560, 'l-den') + lop('su', 720, 290, 8, 2) + lop('cau', 20, 220, 7, 2) + lop('bui-t', -20, 380, 15, 4))],
  ['album', canh('tn-s-album', lop('binh', 300, 400, 6, 2, 0, 'l-binh') + lop('goc', -40, 460, 10, 3) + lop('chim', 700, 170, 12, 4, 520, 'l-chim c1') + lop('chim', 160, 120, 11, 5, 640, 'l-chim c2') + lop('bui-p', 600, 400, 14, 4))],
  ['xac-nhan', '.tn-thu'],
  ['mung-cuoi', canh('tn-s-mung', lop('hy', 170, 660, 3, 1, 0, 'l-hy') + lop('binh', -30, 330, 9, 2) + lop('binh', 700, 330, 10, 3) + lop('bui-t', 120, 360, 15, 4))],
  ['loi-chuc', '.tn-hoa-chuc'],
  ['cam-on', '.tn-pho-ket'],
];

export function sachNoi(ctx) {
  if (ctx.reduced || typeof document === 'undefined' || typeof requestAnimationFrame !== 'function') return;
  const body = document.body;
  const san = document.createElement('div');
  san.className = 'tn-san';
  san.setAttribute('aria-hidden', 'true');
  san.setAttribute('data-no-zoom', '');
  san.innerHTML = '<div class="tn-quyen"><div class="tn-mat-sach"><i></i><i></i></div><div class="tn-cac-trang"></div><div class="tn-to"><i></i></div></div>';
  const kho = san.querySelector('.tn-cac-trang'), to = san.querySelector('.tn-to');

  const trang = [], giau = [], gop = [];
  for (const [id, nguon] of TRANG) {
    const muc = ctx.scene(id);
    if (!muc) continue;
    const goc = nguon.startsWith('.') ? muc.querySelector(`.tn-noi${nguon}`) : null;
    if (nguon.startsWith('.') && !goc) continue;
    const o = document.createElement('div');
    o.className = 'tn-mot-trang';
    if (goc) o.append(goc.cloneNode(true)); else o.innerHTML = nguon;
    const noi = o.firstElementChild;
    noi.classList.remove('tn-dang-dung', 'tn-khuat');
    noi.style.cssText = '';
    noi.style.setProperty('--dung', '0');
    kho.append(o);
    trang.push({ muc, o, noi });
    if (goc) {
      // cảnh đã chuyển vào sách thì ẩn chỗ cũ, trang đôi còn lại một cột
      const khung = goc.parentElement.matches('.tn-trang-hinh') ? goc.parentElement : goc;
      giau.push(khung);
      const doi = khung.closest('.tn-doi-trang');
      if (doi && !doi.classList.contains('mot')) gop.push(doi);
    }
  }
  if (trang.length < 2) return;
  body.append(san);
  body.classList.add('tn-co-sach');
  giau.forEach(x => x.classList.add('tn-vao-sach'));
  gop.forEach(x => x.classList.add('mot'));

  const kep = v => Math.min(1, Math.max(0, v));
  let cho = false, song = true;
  const ve = () => {
    cho = false;
    if (!song) return;
    const H = innerHeight || 1;
    const day = scrollY + H >= document.documentElement.scrollHeight - 4;
    const tien = trang.map(t => (day ? 1 : kep((H * .98 - t.muc.getBoundingClientRect().top) / (H * .52))));
    let k = -1;
    tien.forEach((v, i) => { if (v > 0) k = i; });
    san.classList.toggle('hien', ctx.opened && k >= 0);
    const t = k >= 0 ? tien[k] : 0;
    const lat = k > 0 && t < 1;
    trang.forEach((x, i) => {
      let dung = 0;
      if (i === k) dung = k === 0 ? kep(t * 1.4) : kep(t * 2 - 1);
      else if (lat && i === k - 1) dung = kep(1 - t * 2);
      const hien = i === k || (lat && i === k - 1);
      x.o.classList.toggle('on', hien && dung > .001);
      x.noi.style.setProperty('--dung', dung.toFixed(3));
    });
    to.classList.toggle('dang-lat', lat);
    if (lat) {
      to.style.setProperty('--goc', `${(-180 * t).toFixed(1)}deg`);
      to.style.setProperty('--toi', Math.sin(Math.PI * t).toFixed(3));
    }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  const tat = () => {
    if (!song) return;
    song = false;
    removeEventListener('scroll', goi);
    removeEventListener('resize', goi);
    san.remove();
    body.classList.remove('tn-co-sach');
    giau.forEach(x => x.classList.remove('tn-vao-sach'));
    gop.forEach(x => x.classList.remove('mot'));
  };
  addEventListener('scroll', goi, { passive: true });
  addEventListener('resize', goi, { passive: true });
  ctx.on('open', () => setTimeout(goi, 120));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') tat(); });
  goi();
}

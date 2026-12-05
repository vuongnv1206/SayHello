// Mạch chuyện của Hộp Nhẫn Nhung: bàn thợ kim hoàn ở mép trên (máy tính: nửa trái), đi theo suốt thiệp.
// Hai sợi vàng thô được uốn thành vòng, khắc tên nhau, khắc ngày cưới, đính đá, đánh bóng, rồi lồng vào nhau.
// Lướt ngược thì công đoạn lùi lại. Không có WebGL, WebGL vẽ bằng phần mềm, tải thư viện lỗi hoặc bản đứng
// yên: không dựng, thiệp giữ nguyên bố cục thường.
import { bindContextLoss } from '@sayhello/engine';

// WebGL phần mềm làm đứng trang mỗi khung (nút bấm không ăn); cờ failIfMajorPerformanceCaveat không bắt được hết.
function veBangPhanMem() {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return true;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const may = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(may);
}

const kep = v => Math.min(1, Math.max(0, v));
const em = t => t * t * (3 - 2 * t);
const SEG = 200, MAT = 30;

// Điểm trên đai nhẫn đang uốn: bend 0 là sợi thẳng, 1 là vòng kín. Trả tâm tiết diện và pháp tuyến ra ngoài.
function truc(s, bend, R) {
  const l = (s - .5) * Math.PI * 2 * R, k = bend / R;
  if (k < 1e-3) return { x: l * .56, y: 0, nx: 0, ny: -1, keo: .56 };
  const a = k * l, keo = .56 + .44 * bend;
  return { x: Math.sin(a) / k * keo, y: (1 - Math.cos(a)) / k * keo - R * bend, nx: Math.sin(a), ny: -Math.cos(a), keo };
}

function uon(geo, bend, R, day, rong) {
  const p = geo.attributes.position.array, n = geo.attributes.normal.array;
  let i = 0;
  for (let u = 0; u <= SEG; u++) {
    const s = u / SEG, c = truc(s, bend, R);
    // đầu sợi thuôn khi vòng chưa khép
    const thuon = bend > .995 ? 1 : Math.min(1, .15 + Math.min(s, 1 - s) * 40);
    for (let v = 0; v <= MAT; v++) {
      const f = (v / MAT - .5) * Math.PI * 2, cf = Math.cos(f), sf = Math.sin(f);
      // tiết diện bầu dục hơi vuông: mặt ngoài đủ phẳng để khắc
      const a = Math.sign(cf) * Math.abs(cf) ** .55 * day * thuon, b = Math.sign(sf) * Math.abs(sf) ** .75 * rong * thuon;
      p[i] = c.x + c.nx * a; p[i + 1] = c.y + c.ny * a; p[i + 2] = b;
      const na = Math.sign(cf) * Math.abs(cf) ** 1.45 / day, nb = Math.sign(sf) * Math.abs(sf) ** 1.25 / rong, d = Math.hypot(na, nb) || 1;
      n[i] = c.nx * na / d; n[i + 1] = c.ny * na / d; n[i + 2] = nb / d;
      i += 3;
    }
  }
  geo.attributes.position.needsUpdate = true;
  geo.attributes.normal.needsUpdate = true;
  geo.computeBoundingSphere();
}

function daiNhan(THREE) {
  const geo = new THREE.BufferGeometry(), so = (SEG + 1) * (MAT + 1);
  const uv = new Float32Array(so * 2), ix = [];
  for (let u = 0, i = 0; u <= SEG; u++) for (let v = 0; v <= MAT; v++, i += 2) { uv[i] = u / SEG; uv[i + 1] = v / MAT; }
  for (let u = 0; u < SEG; u++) for (let v = 0; v < MAT; v++) {
    const a = u * (MAT + 1) + v, b = a + MAT + 1;
    ix.push(a, b, a + 1, b, b + 1, a + 1);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(so * 3), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(so * 3), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(ix);
  return geo;
}

// Mặt khắc: nền trắng (giữ nguyên màu vàng), nét khắc sẫm. Tên khắc trước, ngày khắc sau, từ trái sang.
function matKhac(THREE, ten, ngay) {
  const cv = document.createElement('canvas');
  cv.width = 2048; cv.height = 256;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  let cu = '';
  const ve = (p1, p2) => {
    const khoa = `${Math.round(p1 * 120)}|${Math.round(p2 * 120)}`;
    if (khoa === cu) return;
    cu = khoa;
    g.fillStyle = '#fff'; g.fillRect(0, 0, 2048, 256);
    g.textBaseline = 'middle';
    const fTen = "104px 'Great Vibes', cursive", fNgay = "600 52px 'Cormorant Garamond', serif";
    g.font = fTen; const wTen = Math.min(470, g.measureText(ten).width);
    g.font = fNgay; const wNgay = ngay ? g.measureText(ngay).width : 0;
    const dau = 1024 - (wTen + (ngay ? 60 + wNgay : 0)) / 2;
    const khac = (chu, font, x, w, p) => {
      if (p <= 0) return;
      g.save(); g.beginPath(); g.rect(x - 10, 0, (w + 20) * p, 256); g.clip();
      g.font = font;
      g.fillStyle = '#fff6d8'; g.fillText(chu, x, 133, w);
      g.fillStyle = '#4a2c06'; g.fillText(chu, x, 129, w);
      g.restore();
    };
    khac(ten, fTen, dau, wTen, p1);
    if (ngay) khac(ngay, fNgay, dau + wTen + 60, wNgay, p2);
    tex.needsUpdate = true;
  };
  ve(0, 0);
  return { tex, ve, lamLai: () => { cu = ''; } };
}

export async function banTho(ctx) {
  if (ctx.reduced || typeof document === 'undefined' || veBangPhanMem()) return;
  const body = document.body;
  const ban = document.createElement('div');
  ban.className = 'hn-ban';
  ban.setAttribute('aria-hidden', 'true');
  ban.setAttribute('data-no-zoom', '');
  ban.innerHTML = '<canvas></canvas><i class="hn-ban-tia"></i>';
  let THREE, RoomEnvironment, renderer;
  try {
    [{ THREE }, { RoomEnvironment }] = await Promise.all([ctx.lib('three'), import('three/addons/environments/RoomEnvironment.js')]);
    if (ctx.reduced) return;
    renderer = new THREE.WebGLRenderer({ canvas: ban.querySelector('canvas'), antialias: true, alpha: true });
  } catch { return; }

  body.append(ban);
  body.classList.add('hn-co-ban');
  document.getElementById('hn-ray-nhan')?.remove();
  const tia = ban.querySelector('.hn-ban-tia');

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const san = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const moi = pm.fromScene(new RoomEnvironment(), .04).texture;
  san.environment = moi;
  const may = new THREE.PerspectiveCamera(26, 1, .1, 60);
  const den = new THREE.DirectionalLight(0xfff2d0, 2.2);
  den.position.set(-3, 4, 5);
  san.add(den);

  // tên và ngày máy chủ đã ghi sẵn ở màn đầu
  const ghi = document.querySelector('#mo-man [data-re]')?.dataset || {};
  const ngay = (ghi.ngay || '').replace(/ \. /g, ' · ');
  const vang = new THREE.Color('#e8bb58'), tho = new THREE.Color('#b58a45');

  const lamNhan = (R, day, rong, ten) => {
    const khac = matKhac(THREE, ten, ngay);
    const mat = new THREE.MeshStandardMaterial({ color: tho.clone(), metalness: 1, roughness: .55, map: khac.tex, envMapIntensity: 1.15 });
    const geo = daiNhan(THREE);
    const luoi = new THREE.Mesh(geo, mat);
    luoi.frustumCulled = false;
    const nghieng = new THREE.Group(), quay = new THREE.Group();
    quay.add(luoi); nghieng.add(quay); san.add(nghieng);
    let bend = -1;
    return {
      R, nghieng, quay, luoi, mat, khac,
      uon(b) { if (b > .985) b = 1; if (Math.abs(b - bend) > .002 || (b === 1 && bend !== 1)) { bend = b; uon(geo, b, R, day, rong); } },
    };
  };
  // mỗi người đeo nhẫn khắc tên người kia
  const re = lamNhan(1, .1, .2, ghi.dau || '');
  const dau = lamNhan(.9, .085, .165, ghi.re || '');

  // viên đá và ổ chấu trên nhẫn cô dâu
  const da = new THREE.Group();
  const vien = new THREE.Mesh(new THREE.OctahedronGeometry(.17, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: .02, flatShading: true, envMapIntensity: 2.4, emissive: '#9fc4ff', emissiveIntensity: .12 }));
  vien.scale.set(1, .85, 1);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(.13, .08, .12, 8, 1, true), new THREE.MeshStandardMaterial({ color: vang, metalness: 1, roughness: .2, side: THREE.DoubleSide }));
  o.position.y = -.12;
  da.add(vien, o);
  dau.luoi.add(da);

  // lấp lánh quanh bàn
  const hatGeo = new THREE.BufferGeometry();
  const toa = new Float32Array(60 * 3);
  for (let i = 0; i < 60; i++) { toa[i * 3] = ((i * 37) % 97 / 97 - .5) * 7; toa[i * 3 + 1] = ((i * 53) % 89 / 89 - .5) * 3.6; toa[i * 3 + 2] = ((i * 71) % 83 / 83 - .5) * 2; }
  hatGeo.setAttribute('position', new THREE.BufferAttribute(toa, 3));
  const hat = new THREE.Points(hatGeo, new THREE.PointsMaterial({ color: '#ffe6a8', size: .045, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }));
  san.add(hat);

  /* ---------- tiến trình theo lượt lướt ---------- */
  const MOC = [['loi-moi', { bend: 1, bong: .15 }], ['doi-lua', { ten: 1, bong: .4 }], ['thoi-gian', { ngay: 1, bong: .55 }], ['lich-ngay', {}], ['album', { da: 1, bong: .75 }], ['xac-nhan', { bong: 1 }], ['loi-chuc', {}], ['cam-on', { long: 1 }]];
  const dich = () => {
    const het = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const ds = [[innerHeight * .5, { bend: 0, bong: 0, ten: 0, ngay: 0, da: 0, long: 0 }]];
    for (const [id, doi] of MOC) {
      const el = ctx.scene(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const y = Math.max(ds.at(-1)[0] + 40, Math.min(het - 2, r.top + scrollY + Math.min(r.height / 2 - innerHeight * .3, r.height * .45)));
      ds.push([y, { ...ds.at(-1)[1], ...doi }]);
    }
    const y = scrollY;
    if (y <= ds[0][0]) return ds[0][1];
    for (let i = 1; i < ds.length; i++) if (y <= ds[i][0]) {
      const [a, va] = ds[i - 1], [b, vb] = ds[i], t = (y - a) / (b - a);
      return Object.fromEntries(Object.keys(va).map(k => [k, va[k] + (vb[k] - va[k]) * kep(t * 1.25)]));
    }
    return ds.at(-1)[1];
  };

  let rong = 0, cao = 0;
  const co = () => {
    const w = ban.clientWidth, h = ban.clientHeight;
    if (!w || (w === rong && h === cao)) return;
    rong = w; cao = h;
    renderer.setSize(w, h, false);
    may.aspect = w / h;
    const t = Math.tan(may.fov * Math.PI / 360);
    may.position.set(0, 0, Math.max(2.35 / (t * may.aspect), 1.5 / t));
    may.updateProjectionMatrix();
  };

  const nay = { bend: 0, bong: 0, ten: 0, ngay: 0, da: 0, long: 0 };
  let truoc = 0, khung = 0, song = true, bongThem = 0;
  const diem = new THREE.Vector3();
  const ve = now => {
    khung = 0;
    if (!song || document.hidden) return;
    // 30 khung mỗi giây là đủ, đỡ tốn pin
    if (now - truoc < 30) { khung = requestAnimationFrame(ve); return; }
    const dt = Math.min(.1, (now - truoc) / 1000 || .033);
    truoc = now;
    const hien = ctx.opened && scrollY > innerHeight * .55;
    ban.classList.toggle('hien', hien);
    if (!hien) return;
    co();
    const d = dich(), k = 1 - Math.exp(-dt / .18);
    for (const key of Object.keys(nay)) nay[key] += (d[key] - nay[key]) * k;
    const t = now / 1000, b = em(kep(nay.bend)), l = em(kep(nay.long));

    for (const [i, n] of [re, dau].entries()) {
      const phia = i ? 1 : -1;
      n.uon(b);
      // sợi thẳng nằm trên dưới; thành vòng thì đứng cạnh nhau; cuối thiệp lồng vào nhau
      const x = phia * (1.18 * b * (1 - l) + .46 * l), y = -phia * .55 * (1 - b) + Math.sin(t * 1.1 + i * 2) * .04 * b;
      n.nghieng.position.set(x, y, i * .02);
      n.nghieng.rotation.set((-Math.PI / 2 + .5) * b * (1 - l) + (i ? -1.15 : -.12) * l, phia * .12 * b + (i ? .35 : -.35) * l, phia * -.1 * b + (1 - b) * phia * .03);
      // lúc khắc, vòng xoay để chỗ đang khắc quay ra trước; xong thì đung đưa nhẹ
      const dangKhac = nay.ngay > .02 && nay.ngay < .98 ? nay.ngay : nay.ten > .02 && nay.ten < .98 ? nay.ten : null;
      // đung đưa đủ rộng để đọc được cả tên lẫn ngày
      const lac = Math.sin(t * .5 + i * 1.7) * .4 * b * (1 - l);
      n.quay.rotation.set(0, 0, 0);
      const theo = dangKhac === null ? lac : nay.ngay > .02 ? (.5 - dangKhac) * .5 - .45 : (.5 - dangKhac) * .8 + .15;
      n.quay.rotation.z = theo + l * t * .25 * (i ? -1 : 1);
      n.khac.ve(kep(nay.ten), kep(nay.ngay));
      const sang = kep(nay.bong + bongThem);
      n.mat.roughness = .56 - .43 * sang;
      n.mat.color.copy(tho).lerp(vang, sang);
    }
    // đá đính ở mặt ngoài nhẫn cô dâu
    const c = truc(.24, b, dau.R), ra = .085 + .15;
    da.position.set(c.x + c.nx * ra, c.y + c.ny * ra, 0);
    da.rotation.z = Math.atan2(c.ny, c.nx) - Math.PI / 2;
    const to = em(kep(nay.da));
    da.scale.setScalar(to * (1 + Math.sin(t * 5) * .03));
    da.visible = to > .02;
    vien.rotation.y = t * .9;

    hat.rotation.y = t * .05;
    hat.material.opacity = .25 + .5 * nay.bong;
    bongThem *= .96;

    renderer.render(san, may);
    // tia chạm khắc bám theo đầu nét đang khắc
    const p2 = nay.ngay > .02 && nay.ngay < .98, p1 = nay.ten > .02 && nay.ten < .98;
    tia.classList.toggle('bat', p1 || p2);
    if (p1 || p2) {
      const s = p2 ? .56 + .12 * nay.ngay : .36 + .2 * nay.ten, q = truc(s, b, re.R);
      diem.set(q.x + q.nx * .11, q.y + q.ny * .11, 0);
      re.luoi.localToWorld(diem).project(may);
      tia.style.translate = `${((diem.x + 1) / 2 * rong).toFixed(1)}px ${((1 - diem.y) / 2 * cao).toFixed(1)}px`;
    }
    khung = requestAnimationFrame(ve);
  };
  const chay = () => { khung ||= requestAnimationFrame(ve); };

  const tat = () => {
    if (!song) return;
    song = false;
    cancelAnimationFrame(khung);
    removeEventListener('scroll', chay);
    removeEventListener('resize', chay);
    document.removeEventListener('visibilitychange', chay);
    ban.remove();
    body.classList.remove('hn-co-ban');
    moi.dispose(); pm.dispose(); renderer.dispose();
  };
  addEventListener('scroll', chay, { passive: true });
  addEventListener('resize', chay, { passive: true });
  document.addEventListener('visibilitychange', chay);
  bindContextLoss(renderer.domElement, tat);
  ctx.on('open', () => setTimeout(chay, 150));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') tat(); });
  ctx.on('rsvp', () => { bongThem = 1; });
  ctx.on('wish', () => { bongThem = 1; });
  document.fonts?.load("112px 'Great Vibes'").then(() => { re.khac.lamLai(); dau.khac.lamLai(); chay(); }).catch(() => {});
  chay();
}

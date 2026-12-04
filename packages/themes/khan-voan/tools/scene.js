// Ảnh minh hoạ chú rể: ngực áo vest xanh than trên móc, nơ, hoa cài áo trắng. Toạ độ theo điểm ảnh 900x1200.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const VONG = location.search.includes('vong');
const W = 900, H = VONG ? 315 : 1200;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const X = px => px - 450, Y = py => H / 2 - py;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.22;

/* ---------- vân vải ---------- */
function van(size, base, amp, twill) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const d = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    const t = twill ? (((x + y) % 4 < 2) ? 1 : -1) * amp * .6 : (((x % 3 === 0) ? 1 : 0) - ((y % 3 === 0) ? 1 : 0)) * amp * .4;
    const v = base + t + (rnd() - .5) * amp * 1.6;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  const tx = new THREE.CanvasTexture(c);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.anisotropy = 8;
  return tx;
}
const vanLen = van(256, 232, 22, true); vanLen.repeat.set(1 / 300, 1 / 300); vanLen.colorSpace = THREE.SRGBColorSpace;
const vanGiay = van(256, 246, 9, false); vanGiay.colorSpace = THREE.SRGBColorSpace;

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .85, metalness: 0, side: THREE.DoubleSide, ...o });
const len = (color, o = {}) => mat(color, { map: vanLen, bumpMap: vanLen, bumpScale: .6, sheen: .5, sheenColor: new THREE.Color('#8ea0bd'), sheenRoughness: .55, envMapIntensity: .6, ...o });
const NAVY = len('#233253');
const NAVY_AO = len('#1b2743');
const VE = mat('#1e2a48', { roughness: .46, map: vanLen, sheen: .7, sheenColor: new THREE.Color('#8797bd'), sheenRoughness: .4, envMapIntensity: 1.1 });
const SATIN = mat('#151d33', { roughness: .36, sheen: .6, sheenColor: new THREE.Color('#7f93bb'), sheenRoughness: .35, envMapIntensity: 1.4 });
const SOMI = mat('#fbf8f4', { roughness: .9, map: vanGiay, emissive: '#1b1916' });
const NGA = mat('#fffaf1', { roughness: .8, emissive: '#2a251d' });
const VANG = mat('#d9ae62', { metalness: .92, roughness: .3, envMapIntensity: 2.4 });
const GO = mat('#a97c55', { roughness: .5, envMapIntensity: 1 });

const them = (geo, m, { cast = true, recv = true } = {}) => {
  const o = new THREE.Mesh(geo, m); o.castShadow = cast; o.receiveShadow = recv; scene.add(o); return o;
};

/* ---------- đường cong ---------- */
function duong(pts) { // mỗi đoạn là một đường Catmull; mảng lồng nhau = gãy góc
  const segs = Array.isArray(pts[0][0]) ? pts : [pts];
  const path = new THREE.CurvePath();
  for (const s of segs) {
    const v = s.map(p => new THREE.Vector3(X(p[0]), Y(p[1]), 0));
    path.add(v.length === 2 ? new THREE.LineCurve3(v[0], v[1]) : new THREE.CatmullRomCurve3(v, false, 'centripetal'));
  }
  return path;
}
// mặt vải nối hai đường biên a (u=0) và b (u=1)
function mang(a, b, z, nu = 80, nv = 220, uvTheoDiem = true) {
  const ca = typeof a === 'function' ? a : t => duong(a).getPointAt(t);
  const cb = typeof b === 'function' ? b : t => duong(b).getPointAt(t);
  const A = [], B = [];
  const pa = duong(a), pb = duong(b);
  for (let j = 0; j <= nv; j++) { A.push(pa.getPointAt(j / nv)); B.push(pb.getPointAt(j / nv)); }
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv;
    const x = A[j].x + (B[j].x - A[j].x) * u, y = A[j].y + (B[j].y - A[j].y) * u;
    pos.push(x, y, z(u, v, x, y)); uv.push(x, y);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const k = j * (nu + 1) + i;
    idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const ong = (pts, r, m, o) => them(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, r, 14, false), m, o);
const vien = (path, z, r, m, n = 120) => {
  const p = duong(path); const pts = [];
  for (let j = 0; j <= n; j++) { const q = p.getPointAt(j / n); pts.push(new THREE.Vector3(q.x, q.y, z(j / n, q.x, q.y))); }
  return ong(pts, r, m);
};

/* ---------- phông voan ngà ngả xám xanh ---------- */
{
  const g = new THREE.PlaneGeometry(1500, 1900, 300, 120);
  const p = g.attributes.position, col = [];
  const tren = new THREE.Color('#e3ded8'), duoi = new THREE.Color('#aaabb2');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const s = x * (1 + y / 6000);
    p.setZ(i, Math.sin(s / 41 + Math.sin(s / 97) * 1.6) * 17 + Math.sin(s / 23 + 2) * 4);
    const c = duoi.clone().lerp(tren, THREE.MathUtils.smoothstep(y, -650, 650));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  them(g, mat('#ffffff', { vertexColors: true, roughness: .95, emissive: '#0c0d0f' }), { cast: false }).position.z = -190;
}

/* ---------- móc gỗ ---------- */
{
  const moc = [[452, 352], [452, 300], [454, 268], [474, 245], [478, 218], [458, 196], [430, 198], [416, 218]]
    .map(p => new THREE.Vector3(X(p[0]), Y(p[1]), -6));
  ong(moc, 7.5, VANG);
  them(new THREE.SphereGeometry(10.5, 32, 24), VANG).position.set(X(416), Y(218), -6);
  them(new THREE.CylinderGeometry(15, 19, 22, 40), VANG).position.set(X(452), Y(337), -6);
  const thanh = [[168, 505], [258, 438], [360, 370], [452, 352], [544, 370], [646, 438], [736, 505]]
    .map(p => new THREE.Vector3(X(p[0]), Y(p[1]), -22));
  ong(thanh, 17, GO);
}

/* ---------- sơ mi ---------- */
them(mang(
  [[372, 372], [350, 470], [330, 640], [372, 900]],
  [[532, 372], [554, 470], [574, 640], [532, 900]],
  (u, v) => -14 + Math.sin(Math.PI * u) * 24 + Math.sin(u * 17 + v * 5) * 1.4 * v,
), SOMI);
// nẹp áo và khuy
them(mang([[437, 440], [437, 870]], [[467, 440], [467, 870]], (u) => 13 + Math.sin(Math.PI * u) * 2.5, 12, 80), SOMI);
for (const y of [560, 655, 752]) {
  const v = them(new THREE.TorusGeometry(10, 3.4, 16, 40), VANG); v.position.set(X(452), Y(y), 20);
  const d = them(new THREE.SphereGeometry(9, 32, 20), mat('#1c2438', { roughness: .15, envMapIntensity: 2 })); d.scale.z = .55; d.position.set(X(452), Y(y), 19);
}

/* ---------- thân áo vest ---------- */
const phong = (u, v, x, y) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, u * .75 + .03))), .45) * 54 - 30;
function than(trai) {
  const m = p => trai ? p : p.map(q => Array.isArray(q[0]) ? m(q) : [904 - q[0], q[1]]);
  const ngoai = m([
    [[384, 348], [322, 396], [232, 440], [162, 482]],
    [[162, 482], [126, 520], [104, 600], [92, 720]],
    [[92, 720], [104, 860], [122, 960], [112, 1290]],
  ]);
  const trong = m([
    [[384, 348], [366, 420], [370, 520], [394, 660], [428, 800], [458, 890]],
    [[458, 890], [478, 930], [482, 1060], [470, 1150], [432, 1290]],
  ]);
  const z = (u, v, x, y) => {
    const nep = Math.sin((x * .9 + y * .35) / 38) * 3.2 * THREE.MathUtils.smoothstep(v, .25, .7) * Math.sin(Math.PI * u)
      + Math.exp(-(((u - .3) / .05) ** 2)) * -9 * THREE.MathUtils.smoothstep(v, .38, .55); // đường ráp tay áo
    return phong(u, v, x, y) + nep + (trai ? -1 : 1.5) + (trai ? 0 : THREE.MathUtils.smoothstep(u, .8, 1) * 7 * THREE.MathUtils.smoothstep(v, .48, .6));
  };
  them(mang(ngoai, trong, z, 140, 260), NAVY);
  if (!trai) vien(trong.slice(1), (t, x, y) => phong(1, 0, x, y) + 8, 2.4, NAVY_AO);
  vien(ngoai, (t) => -28, 6, NAVY_AO);
  // đường may vai và tay áo
  vien(m([[214, 462], [226, 570], [212, 720], [226, 900], [214, 1220]]), (t, x, y) => 19, 2.2, NAVY_AO);
}
than(true); than(false);

/* ---------- ve áo ---------- */
function veAo(trai) {
  const m = p => trai ? p : p.map(q => Array.isArray(q[0]) ? m(q) : [904 - q[0], q[1]]);
  const trong = m([
    [[384, 350], [367, 420], [371, 520], [395, 660], [429, 800], [459, 892]],
  ]);
  const ngoai = m([
    [[384, 349], [338, 404], [304, 470], [270, 548]],
    [[270, 548], [322, 574]],
    [[322, 574], [282, 604]],
    [[282, 604], [306, 690], [362, 780], [459, 893]],
  ]);
  const z = (u, v) => 36 + Math.sin(Math.PI * u) * 9 + (1 - u) * 5 + (trai ? 0 : 1);
  them(mang(trong, ngoai, z, 60, 360), VE);
  vien(ngoai, (t) => z(1, t) - 1, 2.6, VE, 400);
  vien(trong, (t) => z(0, t) - 2, 4.2, VE, 260);
  // đường chỉ chìm chạy song song mép ve
  const chi = m([[373, 385], [335, 432], [308, 490], [288, 540]]);
  vien(chi, () => 45, 1.1, mat('#586a94', { roughness: .7 }));
  vien(m([[301, 610], [323, 688], [372, 766], [446, 866]]), () => 45, 1.1, mat('#586a94', { roughness: .7 }));
}
veAo(true); veAo(false);

/* ---------- khuy áo vest ---------- */
function khuy(px, py, r, z) {
  const d = them(new THREE.CylinderGeometry(r, r, 11, 56), VANG); d.rotation.x = Math.PI / 2; d.position.set(X(px), Y(py), z);
  const v = them(new THREE.TorusGeometry(r - 3.5, 3.6, 16, 56), VANG); v.position.set(X(px), Y(py), z + 6);
  const l = them(new THREE.SphereGeometry(r * .36, 24, 16), VANG); l.scale.z = .4; l.position.set(X(px), Y(py), z + 7);
}
khuy(464, 922, 22, 31);
khuy(468, 1046, 22, 27);

/* ---------- cổ sơ mi ---------- */
{
  // chân cổ
  them(mang([[382, 350], [418, 368], [452, 374], [486, 368], [522, 350]], [[384, 388], [420, 414], [452, 424], [484, 414], [520, 388]],
    (u, v) => 24 + Math.sin(Math.PI * v) * 16, 14, 80), SOMI);
  for (const trai of [true, false]) {
    const m = p => trai ? p : p.map(q => [904 - q[0], q[1]]);
    const a = m([[385, 348], [412, 392], [438, 428], [453, 446]]);
    const b = m([[368, 366], [358, 420], [356, 466], [362, 506]]);
    const mep = m([[362, 506], [406, 484], [453, 446]]);
    const z = (u, v) => 50 + Math.sin(Math.PI * u) * 5 - v * 2 + (1 - u) * 2;
    them(mang(a, b, z, 40, 80), SOMI);
    // vạt nhọn dưới cổ
    them(mang(m([[362, 506], [358, 486], [358, 470]]), mep, (u) => 49 + u * 3, 20, 40), SOMI);
    vien(mep, () => 51, 2, SOMI);
    vien(b, (t) => 50, 2, SOMI);
  }
}

/* ---------- nơ lụa xanh đêm ---------- */
{
  const cx = 452, cy = 468;
  for (const s of [-1, 1]) {
    const nu = 90, nv = 60, pos = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv * 2 - 1;
      const nua = 15 + 37 * Math.pow(THREE.MathUtils.smoothstep(u, 0, .86), 1) - 5 * THREE.MathUtils.smoothstep(u, .9, 1);
      const x = u * 122 - (u > .9 ? (1 - Math.abs(v)) * 0 + v * v * 9 * (u - .9) * 10 : 0);
      const y = v * nua + u * u * 3;
      const xep = Math.sin(v * 7.2) * 7 * Math.exp(-u * 2.6) + Math.sin(v * 3.1) * 2.5 * (1 - u);
      const z = 66 + Math.sqrt(Math.max(0, 1 - v * v)) * (8 + 15 * Math.sin(Math.PI * Math.min(1, u * .9 + .06))) + xep;
      pos.push(X(cx + s * (8 + x)), Y(cy + y * (1 + s * .02) - s * u * 5), z);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = j * (nu + 1) + i;
      if (s > 0) idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
      else idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    them(g, SATIN);
    const bien = v => { const p = []; for (let i = 0; i <= nu; i++) { const k = ((v < 0 ? 0 : nv) * (nu + 1) + i) * 3; p.push(new THREE.Vector3(pos[k], pos[k + 1], pos[k + 2])); } return p; };
    ong(bien(-1), 2.4, SATIN); ong(bien(1), 2.4, SATIN);
    const dau = []; for (let j = 0; j <= nv; j++) { const k = (j * (nu + 1) + nu) * 3; dau.push(new THREE.Vector3(pos[k], pos[k + 1], pos[k + 2])); }
    ong(dau, 2.4, SATIN);
  }
  const nut = new THREE.SphereGeometry(1, 80, 60);
  const p = nut.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const sq = a => Math.sign(a) * Math.pow(Math.abs(a), .55);
    x = sq(x) * 22 * (1 + .12 * y * y); y = sq(y) * 29; z = z * 19 + Math.sin(x / 4.6) * 1.8 * (1 - Math.abs(y) / 40);
    p.setXYZ(i, x, y, z);
  }
  nut.computeVertexNormals();
  them(nut, SATIN).position.set(X(cx), Y(cy + 1), 86);
}

/* ---------- túi ngực và khăn ---------- */
{
  const goc = (pts, z, m) => {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(X(p[0]), Y(p[1]))));
    const g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1.5, bevelSegments: 2 });
    const o = them(g, m); o.position.z = z; return o;
  };
  goc([[592, 790], [604, 748], [642, 724], [660, 752], [690, 736], [698, 790]], 25, NGA);
  goc([[606, 790], [650, 746], [684, 790]], 30, mat('#f1e9da', { emissive: '#1e1a14' }));
  them(mang([[576, 778], [576, 802]], [[712, 768], [712, 792]], (u) => 34 + Math.sin(Math.PI * u) * 2, 20, 8), VE);
  vien([[576, 778], [712, 768]], () => 36, 2.4, VE);
}

/* ---------- hoa cài áo ---------- */
function la(px, py, goc, dai, rong, color, z, cong = 10) {
  const nu = 24, nv = 40, pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = j / nv, u = i / nu * 2 - 1;
    const w = Math.pow(Math.sin(Math.PI * Math.pow(v, .78)), .85) * rong / 2;
    pos.push(v * dai, u * w + Math.sin(v * 3) * 3, Math.sin(Math.PI * v) * cong + Math.abs(u) * w * .32 - (Math.abs(u) < .06 ? 2 : 0));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const o = them(g, mat(color, { roughness: .75, emissive: new THREE.Color(color).multiplyScalar(.04) }));
  o.position.set(X(px), Y(py), z); o.rotation.z = goc * Math.PI / 180; return o;
}
function hong(px, py, R, z) {
  const nhom = new THREE.Group(); nhom.position.set(X(px), Y(py), z); nhom.rotation.set(.12, -.16, 0); scene.add(nhom);
  const tang = [ // số cánh, bán kính, độ dựng, độ cao
    [6, 1.0, .20, 0], [6, .90, .34, 6], [5, .76, .50, 12], [5, .62, .66, 18], [5, .48, .82, 23], [4, .35, .98, 27], [4, .23, 1.12, 30], [3, .13, 1.24, 33],
  ];
  tang.forEach(([n, r, dung, cao], t) => {
    for (let k = 0; k < n; k++) {
      const a0 = k / n * Math.PI * 2 + t * .83 + (rnd() - .5) * .22;
      const span = Math.PI * 2 / n * 1.5;
      const nu = 30, nv = 20, pos = [], col = [], idx = [];
      const ngoai = new THREE.Color(VONG ? '#fcf2dc' : '#fffdf8'), loi = new THREE.Color(VONG ? (t > 4 ? '#d9bf8e' : '#e8d6b2') : t > 4 ? '#e9dcc0' : '#efe5d2');
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const v = j / nv, u = i / nu * 2 - 1;
        const a = a0 + u * span / 2 * (.25 + .75 * Math.sin(Math.min(1, v * 1.15) * Math.PI / 2));
        const mep = 1 - Math.pow(Math.abs(u), 2.6) * .24 + Math.sin(u * 8 + k) * .022;
        const rr = R * r * v * mep * Math.cos(dung * v * .9);
        const zz = R * r * v * Math.sin(dung * v) + cao * R / 75 + Math.abs(u) * u * u * 2 + (v > .86 ? -(v - .86) * R * r * .5 : 0) + k * .35;
        pos.push(Math.cos(a) * rr, Math.sin(a) * rr, zz);
        const c = loi.clone().lerp(ngoai, Math.pow(v, 1.4)); col.push(c.r, c.g, c.b);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const o = new THREE.Mesh(g, mat('#ffffff', { vertexColors: true, roughness: .8, emissive: '#211d17' }));
      o.castShadow = o.receiveShadow = true; nhom.add(o);
    }
  });
}
function hoaNho(px, py, r, z) {
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * 360 + rnd() * 25;
    la(px, py, a, r, r * .85, '#fffcf6', z + k * .2, 2);
  }
  them(new THREE.SphereGeometry(r * .22, 16, 12), VANG).position.set(X(px), Y(py), z + 4);
}
function canh(pts, z, r = 2.2, color = '#7d8c72') {
  ong(pts.map((p, i) => new THREE.Vector3(X(p[0]), Y(p[1]), Array.isArray(z) ? z[i] : z)), r, mat(color));
}
{
  const cx = 600, cy = 626;
  // cành khuynh diệp
  canh([[606, 640], [630, 586], [648, 535], [676, 492]], 58);
  [[622, 603, 160, 34], [628, 590, 12, 36], [640, 560, 138, 33], [645, 546, -4, 32], [657, 522, 118, 29], [664, 510, 16, 27], [676, 492, 58, 28]]
    .forEach(([x, y, g, d], i) => la(x, y, g, d, d * .86, i % 2 ? '#9fb2a4' : '#879d91', 56 + i, 4));
  la(588, 628, 152, 112, 54, '#647a65', 50, 14);
  la(604, 640, -22, 108, 50, '#718772', 50, 12);
  la(590, 640, 214, 82, 38, '#8a9f8e', 52, 8);
  // cuống buộc ruy băng
  for (const [dx, ex] of [[-9, -36], [1, -20], [10, -4]]) canh([[cx + dx * .6, cy + 20], [cx + dx - 8, cy + 76], [cx + ex, cy + 138]], [54, 60, 52], 4.4, '#687a58');
  const q = [[566, 692], [601, 700]];
  them(mang([[570, 683], [564, 712]], [[606, 691], [600, 720]], u => 60 + Math.sin(Math.PI * u) * 11, 24, 10), mat('#d8c29a', { roughness: .38, metalness: .25, envMapIntensity: 1.6 }));
  them(new THREE.SphereGeometry(6.5, 32, 20), VANG).position.set(X(586), Y(702), 74);
  hong(cx, cy, 66, 66);
  hong(548, 668, 29, 68);
  // hoa li ti
  const chum = [[536, 566], [552, 548], [570, 562], [556, 580], [534, 592], [578, 540], [520, 574], [660, 664], [678, 676], [664, 690], [690, 654]];
  canh([[582, 606], [560, 580], [556, 552]], 62, 1.4); canh([[560, 580], [530, 584]], 62, 1.2); canh([[620, 646], [648, 668], [682, 668]], 62, 1.4);
  chum.forEach(([x, y]) => hoaNho(x, y, 10 + rnd() * 3, 66 + rnd() * 10));
}

/* ---------- nhành lá phía sau ---------- */
function nhanh(pts, z, d, mau) {
  canh(pts, z, 2.4, '#8b9a8c');
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)));
  for (let i = 1; i <= 8; i++) {
    const p = c.getPoint(i / 8), t = c.getTangent(i / 8);
    const goc = -Math.atan2(t.y, t.x) * 180 / Math.PI;
    la(p.x, p.y, goc + (i === 8 ? 0 : i % 2 ? 58 : -58), d * (1 - i * .035), d * .7 * (1 - i * .035), mau[i % mau.length], z + i, 5);
  }
}
nhanh([[40, 520], [105, 420], [150, 330], [215, 262]], -105, 62, ['#8fa397', '#a9bab0']);
nhanh([[880, 470], [790, 400], [740, 300], [668, 232]], -110, 58, ['#8fa397', '#a9bab0']);
nhanh([[868, 530], [820, 430], [826, 330], [792, 262]], -130, 40, ['#b79a62', '#cdb27a']);
for (const [x, y] of [[196, 330], [222, 342], [208, 365], [186, 352], [236, 318]]) hoaNho(x, y, 11, -80);
canh([[150, 420], [190, 380], [208, 352]], -84, 1.3);

/* ---------- vòng hoa dưới ảnh chú rể: hoa ngà, khuynh diệp, quả xanh than ---------- */
if (VONG) {
  for (const o of [...scene.children]) scene.remove(o);
  const xanh = ['#7f968a', '#97ab9f'], dam = ['#566f58', '#6c846a'], vang = ['#a8884f', '#c2a66c'];
  const berry = mat('#2c3f63', { roughness: .35, envMapIntensity: 1.4 });
  for (const s of [-1, 1]) {
    const m = pts => pts.map(([x, y]) => [450 + s * x, y]);
    nhanh(m([[70, 168], [170, 190], [285, 170], [405, 122]]), -6, 54, xanh);
    nhanh(m([[80, 195], [150, 232], [240, 248], [345, 232]]), -16, 38, vang);
    nhanh(m([[60, 128], [128, 92], [215, 82], [298, 96]]), -22, 36, vang);
    nhanh(m([[90, 160], [180, 140], [268, 128], [350, 142]]), 2, 42, dam);
    la(450 + s * 62, 150, s > 0 ? 26 : 154, 140, 74, '#5d7660', -2, 18);
    la(450 + s * 52, 175, s > 0 ? -24 : 204, 128, 64, '#7f968a', 4, 14);
    canh(m([[80, 170], [150, 196], [205, 200]]), 20, 1.8);
    for (const [x, y, r] of [[190, 188, 9], [207, 202, 11], [186, 208, 8], [222, 187, 8], [250, 112, 8], [266, 100, 10]]) them(new THREE.SphereGeometry(r, 28, 20), berry).position.set(X(450 + s * x), Y(y), 24 + r);
    for (const [x, y] of [[150, 128], [164, 114], [172, 134], [112, 168], [98, 156], [300, 200], [315, 213]]) hoaNho(450 + s * x, y, 9 + rnd() * 3, 22 + rnd() * 6);
  }
  hong(358, 176, 49, 24);
  hong(544, 174, 46, 24);
  hong(450, 158, 70, 36);
  hong(298, 165, 25, 20);
  hong(606, 170, 22, 20);
  for (const [x, y] of [[386, 106], [401, 94], [411, 112], [511, 214], [526, 203], [534, 221]]) hoaNho(x, y, 10, 62 + rnd() * 8);
}

/* ---------- ánh sáng ---------- */
const nen = new THREE.HemisphereLight('#fffaf4', '#9aa3b5', 1.55); scene.add(nen);
const chinh = new THREE.DirectionalLight('#fff3e4', 2.15);
chinh.castShadow = true; chinh.shadow.mapSize.set(2048, 2048);
Object.assign(chinh.shadow.camera, { left: -800, right: 800, top: 900, bottom: -900, near: 100, far: 3500 });
chinh.shadow.bias = -.0004; chinh.shadow.normalBias = 1.2; chinh.shadow.radius = 4;
scene.add(chinh);
const phu = new THREE.DirectionalLight('#dfe8ff', .8); phu.position.set(700, 100, 500); scene.add(phu);
const vienSang = new THREE.DirectionalLight('#ffffff', .7); vienSang.position.set(200, 800, 80); scene.add(vienSang);

const D = 3400;
const cam = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / D) * 180 / Math.PI, W / H, 100, 6000);

window.veAnh = (N = 64) => {
  const gl = renderer.getContext();
  const tong = new Float32Array(W * H * 4), buf = new Uint8Array(W * H * 4);
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const net = 55; // mặt phẳng nét
  for (let i = 0; i < N; i++) {
    const a = halton(i + 1, 5) * Math.PI * 2, rr = Math.sqrt(halton(i + 1, 7));
    chinh.position.set(-620 + Math.cos(a) * rr * 210, 760 + Math.sin(a) * rr * 210, 1050);
    const b = halton(i + 1, 11) * Math.PI * 2, s = Math.sqrt(halton(i + 1, 13)) * 38;
    const ox = Math.cos(b) * s, oy = Math.sin(b) * s;
    cam.position.set(ox, oy, D); cam.rotation.set(0, 0, 0);
    cam.setViewOffset(W, H, halton(i + 1, 2) - .5 - ox * D / (D - net), halton(i + 1, 3) - .5 + oy * D / (D - net), W, H);
    renderer.render(scene, cam);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    for (let k = 0; k < buf.length; k++) tong[k] += buf[k];
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); const d = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = ((H - 1 - y) * W + x) * 4, t = (y * W + x) * 4;
    const vg = 1 - .16 * Math.pow(Math.hypot((x - 450) / 640, (y - 560) / 820), 2.4);
    if (VONG) {
      const al = tong[s + 3] / N;
      for (let k = 0; k < 3; k++) d.data[t + k] = al > .5 ? Math.min(255, tong[s + k] / N * 255 / al) : 0;
      d.data[t + 3] = al; continue;
    }
    const hat = (rnd() - .5) * 5.5;
    for (let k = 0; k < 3; k++) {
      let v = tong[s + k] / N / 255;
      v = .025 + v * .975;                       // nhấc vùng tối cho mềm như giấy
      d.data[t + k] = Math.max(0, Math.min(255, v * vg * 255 + hat));
    }
    d.data[t + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  if (VONG) return c.toDataURL('image/png');
  // quầng sáng mờ phía trên bên trái
  const q = g.createRadialGradient(150, 140, 0, 150, 140, 760);
  q.addColorStop(0, 'rgba(255,240,226,.3)'); q.addColorStop(1, 'rgba(255,246,232,0)');
  g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(0, 0, W, H);
  return c.toDataURL('image/png');
};
window.sanSang = true;

// Khăn voan dựng bằng WebGL2: hai tấm vải tuyn bán trong suốt, nếp rủ, ren hoa và ngọc trai may ở mép.
// Vải là một lưới (s: từ mép ngoài tới mép giữa, t: từ trên xuống). Vén voan = kéo mép giữa về hai bên theo
// từng hàng, hàng thắt eo đi trước, gấu đi sau, nên cả tấm lượn sóng. Ảnh tĩnh trong trang-tri/ cũng xuất từ đây.
// Không đọc window/document ở mức mô-đun: theme.js được nạp cả trên máy chủ.

const TAU = Math.PI * 2;

// Dãy số cố định để hoa thêu luôn nằm đúng chỗ
const day = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* ---------- Nét ren vẽ trên canvas 2D ---------- */
const trang = a => `rgba(255, 252, 248, ${a})`;

function ngoc(g, x, y, r) {
  const m = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r);
  m.addColorStop(0, '#ffffff'); m.addColorStop(.38, '#fdf4ee'); m.addColorStop(.78, '#e9d2c8'); m.addColorStop(1, '#c9a79c');
  g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

// Một bông hoa ren: cánh có viền đôi, gân toả, nhuỵ hạt
function hoaRen(g, x, y, r, quay, dam = 1) {
  g.save(); g.translate(x, y); g.rotate(quay);
  const canh = (k, he) => {
    g.save(); g.rotate(k * TAU / he);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(r * .35, -r * .62, r * .92, -r * .58, r, -r * .14);
    g.quadraticCurveTo(r * .9, 0, r, r * .14);
    g.bezierCurveTo(r * .92, r * .58, r * .35, r * .62, 0, 0);
    g.closePath();
  };
  for (let k = 0; k < 6; k++) {
    canh(k, 6); g.fillStyle = trang(.2 * dam); g.fill(); g.strokeStyle = trang(.95 * dam); g.lineWidth = Math.max(.8, r * .075); g.stroke();
    g.save(); g.scale(.7, .7); g.beginPath(); g.moveTo(r * .2, 0); g.bezierCurveTo(r * .45, -r * .45, r * .9, -r * .35, r * .9, 0); g.bezierCurveTo(r * .9, r * .35, r * .45, r * .45, r * .2, 0);
    g.lineWidth = Math.max(.5, r * .05); g.strokeStyle = trang(.7 * dam); g.stroke(); g.restore();
    g.lineWidth = Math.max(.4, r * .028); g.strokeStyle = trang(.6 * dam);
    for (const a of [-.28, 0, .28]) { g.beginPath(); g.moveTo(r * .22, 0); g.lineTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); g.stroke(); }
    g.restore();
  }
  g.fillStyle = trang(.9 * dam); g.beginPath(); g.arc(0, 0, r * .2, 0, TAU); g.fill();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.beginPath(); g.arc(Math.cos(a) * r * .32, Math.sin(a) * r * .32, r * .055, 0, TAU); g.fill(); }
  ngoc(g, 0, 0, r * .13);
  g.restore();
}

function laRen(g, x, y, d, quay, dam = 1) {
  g.save(); g.translate(x, y); g.rotate(quay);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * .5, -d * .42, d, 0); g.quadraticCurveTo(d * .5, d * .42, 0, 0);
  g.fillStyle = trang(.24 * dam); g.fill(); g.strokeStyle = trang(.9 * dam); g.lineWidth = Math.max(.6, d * .05); g.stroke();
  g.lineWidth = Math.max(.4, d * .028); g.beginPath(); g.moveTo(0, 0); g.lineTo(d * .86, 0);
  for (let i = 1; i < 5; i++) { const p = i / 5 * d * .8; g.moveTo(p, 0); g.lineTo(p + d * .14, -d * .13); g.moveTo(p, 0); g.lineTo(p + d * .14, d * .13); }
  g.stroke(); g.restore();
}

// Lưới tổ ong của nền ren, chỉ trong đường bao đang cắt
function luoi(g, x0, y0, x1, y1, o, a) {
  g.strokeStyle = trang(a); g.lineWidth = .55;
  g.beginPath();
  const dai = (x1 - x0) + (y1 - y0);
  for (let k = 0; k < dai; k += o) {
    g.moveTo(x0 + k, y0); g.lineTo(x0 + k - (y1 - y0), y1);
    g.moveTo(x1 - k, y0); g.lineTo(x1 - k + (y1 - y0), y1);
  }
  g.stroke();
}

// Dải ren có mép vỏ sò. Toạ độ: x chạy dọc mép, y từ trong (0) ra mép ngoài (rong)
export function daiRen(g, dai, rong, { buoc = rong * .74, hat = true, nen = .34 } = {}) {
  const n = Math.max(1, Math.round(dai / buoc)), b = dai / n, sau = b * .36, day0 = rong - sau;
  const bien = () => { g.moveTo(0, day0); for (let i = 0; i < n; i++) g.quadraticCurveTo((i + .5) * b, day0 + sau * 1.86, (i + 1) * b, day0); };
  // nền lưới nhạt trong dải
  g.save(); g.beginPath(); g.moveTo(0, rong * .05); g.lineTo(dai, rong * .05); g.lineTo(dai, day0);
  for (let i = n - 1; i >= 0; i--) g.quadraticCurveTo((i + .5) * b, day0 + sau * 1.86, i * b, day0);
  g.closePath(); g.fillStyle = trang(nen * .35); g.fill(); g.clip(); luoi(g, 0, 0, dai, rong, Math.max(4, rong * .085), nen); g.restore();
  // hai đường chỉ trong
  g.strokeStyle = trang(.9);
  for (const [y, w] of [[rong * .06, 1.6], [rong * .14, .8]]) { g.lineWidth = w; g.beginPath(); g.moveTo(0, y); g.lineTo(dai, y); g.stroke(); }
  for (let x = b / 8; x < dai; x += b / 4) ngoc(g, x, rong * .1, Math.max(.9, rong * .018));
  // dây leo
  g.lineWidth = 1; g.beginPath(); g.moveTo(0, rong * .34);
  for (let i = 0; i < n; i++) g.bezierCurveTo((i + .25) * b, rong * .16, (i + .75) * b, rong * .54, (i + 1) * b, rong * .34);
  g.stroke();
  for (let i = 0; i <= n; i++) {
    const x = i * b;
    laRen(g, x + b * .02, rong * .34, b * .36, -.75); laRen(g, x - b * .02, rong * .34, b * .36, Math.PI + .75);
    hoaRen(g, x, rong * .33, rong * .085, .3, .9);
  }
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * b;
    hoaRen(g, x, rong * .53, Math.min(b * .36, rong * .25), -Math.PI / 2);
    laRen(g, x - b * .24, rong * .6, b * .3, 2.35); laRen(g, x + b * .24, rong * .6, b * .3, .8);
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(x + k * b * .13, day0 + sau * (.5 - k * k * .09), Math.max(1, b * .028), 0, TAU); g.lineWidth = .9; g.stroke(); }
  }
  // mép: viền đậm, viền phụ và móc chỉ
  g.lineWidth = Math.max(1.4, rong * .028); g.strokeStyle = trang(1); g.beginPath(); bien(); g.stroke();
  g.lineWidth = .8; g.save(); g.translate(0, -rong * .055); g.beginPath(); bien(); g.stroke(); g.restore();
  for (let i = 0; i < n; i++) for (let k = 1; k < 10; k++) {
    const t = k / 10, x = (i + t) * b, y = day0 + 2 * t * (1 - t) * sau * 1.86;
    const nx = -(2 - 4 * t) * sau * 1.86, ny = b, l = Math.hypot(nx, ny);
    g.beginPath(); g.arc(x + nx / l * rong * .028, y + ny / l * rong * .028, Math.max(.9, rong * .024), 0, TAU); g.lineWidth = .8; g.stroke();
  }
  if (hat) for (let i = 0; i <= n; i++) { ngoc(g, i * b, day0 + rong * .05, Math.max(1.8, rong * .052)); ngoc(g, i * b, day0 - rong * .045, Math.max(1, rong * .026)); }
  return () => { g.beginPath(); g.moveTo(0, -2); g.lineTo(dai, -2); g.lineTo(dai, day0); for (let i = n - 1; i >= 0; i--) g.quadraticCurveTo((i + .5) * b, day0 + sau * 1.86 + 1, i * b, day0); g.closePath(); };
}

// Ảnh vật liệu của một tấm voan (rong x cao theo px CSS): lớp thêu và lớp hình dạng vải
export function hoaTietVoan(taoCanvas, rong, cao, k) {
  const ren = Math.max(46, Math.min(92, cao * .078));
  const lop = () => { const c = taoCanvas(Math.ceil(rong * k), Math.ceil(cao * k)); const g = c.getContext('2d'); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round'; return [c, g]; };
  const [theu, g] = lop();
  const [hinh, m] = lop();
  const rnd = day(1234);
  const duoi = cao - ren * .32;
  // hoa thêu rải: thưa ở trên, dày dần xuống gấu và về mép giữa
  const o = Math.max(58, ren * 1.05);
  for (let hang = 0, y = o * 1.4; y < cao - ren * 1.15; y += o * .86, hang++) {
    const v = y / cao;
    for (let x = (hang % 2 ? o * .5 : 0) + o * .3; x < rong - ren * 1.15; x += o) {
      const px = x + (rnd() - .5) * o * .5, py = y + (rnd() - .5) * o * .5;
      const gan = Math.pow(v, 1.6) * .85 + Math.pow(px / rong, 3) * .35;
      if (rnd() > gan * 1.15 + .03) { if (rnd() > .45) ngoc(g, px, py, 1 + rnd() * .9); continue; }
      const r = ren * (.09 + .13 * gan * rnd() + .04);
      hoaRen(g, px, py, r, rnd() * TAU, .5 + .5 * Math.min(1, gan));
      for (let i = 0; i < 3; i++) laRen(g, px + Math.cos(i * 2.1 + rnd()) * r * .9, py + Math.sin(i * 2.1 + rnd()) * r * .9, r * 1.1, i * 2.1 + rnd(), .45 + .45 * Math.min(1, gan));
    }
  }
  // dải hoa lớn phía trên gấu
  for (let x = ren * .5; x < rong - ren; x += ren * 1.25) {
    const y = cao - ren * 1.45 - rnd() * ren * .45;
    g.strokeStyle = trang(.7); g.lineWidth = .9; g.beginPath(); g.moveTo(x - ren * .65, y + ren * .35); g.bezierCurveTo(x - ren * .2, y - ren * .5, x + ren * .2, y + ren * .6, x + ren * .65, y + ren * .2); g.stroke();
    hoaRen(g, x, y, ren * (.27 + rnd() * .1), rnd() * TAU);
    laRen(g, x + ren * .2, y + ren * .05, ren * .5, -.5 + rnd() * .4); laRen(g, x - ren * .2, y + ren * .05, ren * .5, 3.5 + rnd() * .4);
    hoaRen(g, x + ren * .55, y - ren * .5, ren * .13, rnd() * TAU, .8);
  }
  // gấu ren (dưới) và ren mép giữa
  g.save(); g.translate(0, cao - ren); const catDay = daiRen(g, rong - ren * .22, ren); g.restore();
  g.save(); g.translate(rong - ren, 0); g.rotate(-Math.PI / 2); g.translate(-(cao - ren * .22), 0); const catMep = daiRen(g, cao - ren * .22, ren); g.restore();
  // hình dạng vải: cắt theo hai mép vỏ sò
  m.fillStyle = '#000'; m.fillRect(0, 0, rong, cao);
  m.fillStyle = '#fff'; m.fillRect(0, 0, rong - ren + 1, cao - ren + 1);
  m.save(); m.translate(0, cao - ren); catDay(); m.fill(); m.restore();
  m.save(); m.translate(rong - ren, 0); m.rotate(-Math.PI / 2); m.translate(-(cao - ren * .22), 0); catMep(); m.fill(); m.restore();
  return { theu, hinh, ren, duoi };
}

// Dải ren lặp ngang dùng làm mặt nạ ở đường chuyển giữa các phần (chỉ lấy độ trong của nét)
export function veDaiChuyen(canvas, rong, cao) {
  const g = canvas.getContext('2d');
  g.scale(canvas.width / rong, canvas.height / cao); g.lineCap = 'round'; g.lineJoin = 'round';
  const so = 5, b = rong / so, sau = b * .36, day0 = cao - sau;
  g.fillStyle = trang(.62); g.beginPath(); g.moveTo(0, 0); g.lineTo(rong, 0); g.lineTo(rong, day0);
  for (let i = so - 1; i >= 0; i--) g.quadraticCurveTo((i + .5) * b, day0 + sau * 1.86, i * b, day0);
  g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < so; i++) {
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc((i + .5) * b + k * b * .15, day0 + sau * (.46 - k * k * .085), b * .043, 0, TAU); g.fill(); }
    g.beginPath(); g.ellipse((i + .5) * b, cao * .45, b * .3, cao * .22, 0, 0, TAU); g.globalAlpha = .6; g.fill(); g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'source-over';
  daiRen(g, rong, cao, { buoc: b, nen: .5 });
  g.fillStyle = trang(1); g.fillRect(0, 0, rong, cao * .075);
}

/* ---------- WebGL ---------- */
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aS;
uniform vec2 uKhung; uniform float uBen, uGio, uMo, uRong, uCao, uLe, uNep;
out vec2 vS; out float vNen, vBien;
const float TAU = 6.2831853;
float em(float x){ return x < .5 ? 4.*x*x*x : 1. - pow(-2.*x + 2., 3.) / 2.; }
void main(){
  float s = aS.x, t = aS.y, W = uKhung.x, H = uKhung.y, nua = W * .5;
  float tre = .20 * abs(t - .55) + .10 * t;
  float p = clamp((uMo - tre) / (1. - .22), 0., 1.);
  float e = em(p);
  float song = sin(3.14159 * p);
  float ngoai = -uLe;
  // mép giữa: khép (hơi hé ở chân) -> vén (thắt eo ở khoảng giữa)
  float khep = ngoai + uRong - uLe * 0. - (nua * .17) * smoothstep(.66, 1.02, t) + 4. * sin(t * 5.2 + 1.);
  float vai = min(nua, 380.);
  float mo9 = vai * (.06 + .78 * pow(abs(t - .56), 1.6));
  float mep = mix(khep, mo9, e);
  float x = ngoai + s * (mep - ngoai);
  float hep = (khep - ngoai) / max(mep - ngoai, 1.);
  float y = -uLe + t * (H + uLe * 1.4);
  float bien = mix(.42, 1., smoothstep(.0, .42, t));
  float pha = s * uNep + .32 * sin(s * 7.3 + t * 2.1) + t * .32 + .025 * sin(uGio * .7 + t * 3.);
  x += cos(TAU * pha) * 9. * bien * sin(3.14159 * clamp(s, 0., 1.) * .93);
  // sóng vải lúc kéo và nhịp thở khi đứng yên
  x += song * nua * .085 * sin(t * 8.5 - uMo * 15. + s * 2.) * s;
  x += sin(uGio * .85 + t * 3.4 + s * 2.2) * 3.2 * s * t;
  y -= e * pow(s, 2.) * smoothstep(.45, 1., t) * H * .075;
  y += sin(TAU * pha) * 6. * pow(t, 4.) + song * sin(s * 9. - uMo * 17.) * 14. * s * t;
  if (uBen > 0.) x = W - x;
  vS = aS; vNen = hep; vBien = bien;
  gl_Position = vec4(x / W * 2. - 1., 1. - y / H * 2., 0., 1.);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 vS; in float vNen, vBien; out vec4 o;
uniform sampler2D uTheu, uHinh; uniform vec3 uSang, uToi, uHong; uniform float uBen, uGio, uMo, uRong, uCao, uLe, uNep;
const float TAU = 6.2831853;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float s = vS.x, t = vS.y;
  float song = sin(3.14159 * clamp(uMo, 0., 1.));
  float pha = s * uNep + .32 * sin(s * 7.3 + t * 2.1) + t * .32 + .025 * sin(uGio * .7 + t * 3.);
  float dpha = uNep + .32 * 7.3 * cos(s * 7.3 + t * 2.1);
  float p2 = s * uNep * 2.13 + .3 - t * .55 + .4 * sin(t * 4. + s * 3.);
  float p3 = s * uNep * 4.3 + t * 1.4;
  float goc = exp(-t * 11.);
  // độ dốc của nếp theo phương ngang
  float dz = cos(TAU * pha) * dpha / uNep * .9
           + cos(TAU * p2) * .42 * (1. - .4 * t)
           + cos(TAU * p3) * .13
           + cos(TAU * s * uNep * 6.) * .9 * goc
           + song * cos(TAU * (s * uNep * 1.6 + t * 2.4 - uMo * 2.6)) * .7;
  float k = dz * vBien * mix(1., sqrt(vNen), .75) * 1.05;
  vec3 n = normalize(vec3(-k, .12 * sin(TAU * p2), 1.));
  if (uBen > 0.) n.x = -n.x;
  vec3 L = normalize(vec3(-.55, .42, .72));
  float sang = dot(n, L);
  // vải chồng lớp: nhìn xiên qua nếp thì đặc hơn
  float lop = (1. / max(n.z, .28)) * mix(1., vNen, .62);
  float goc0 = mix(.30, .46, smoothstep(.75, 0., t)) ;
  float a = 1. - pow(1. - goc0, lop);
  vec3 mau = mix(uToi, uSang, smoothstep(.05, .93, sang));
  mau = mix(mau, uHong, .35 * smoothstep(.75, .1, sang) * (.5 + .5 * sin(TAU * p2 * .5)));
  vec3 H0 = normalize(L + vec3(0., 0., 1.));
  float bong = pow(max(dot(n, H0), 0.), 22.);
  mau += vec3(1., .97, .94) * bong * .26;
  a = clamp(a + bong * .12 + smoothstep(.55, 1., 1. - n.z) * .12, 0., .93);
  // mắt lưới tuyn
  vec2 q = vec2(s * uRong, t * uCao) / 4.6;
  vec2 r = vec2(1., 1.732), hr = r * .5;
  vec2 c1 = mod(q, r) - hr, c2 = mod(q - hr, r) - hr;
  vec2 gv = dot(c1, c1) < dot(c2, c2) ? c1 : c2;
  vec2 ab = abs(gv);
  float canh = .5 - max(ab.x, dot(ab, normalize(r)));
  float net = fwidth(q.x) + fwidth(q.y);
  float luoi = (1. - smoothstep(.02, .02 + net * .7, canh)) * clamp(1.25 - net * 1.25, 0., 1.);
  a = clamp(a + (luoi - .22 * clamp(1.25 - net * 1.25, 0., 1.)) * .17, 0., .95);
  mau = mix(mau, uSang * 1.04, luoi * .4);
  vec2 uv = vec2(s, t);
  float hinh = texture(uHinh, uv).r;
  vec4 th = texture(uTheu, uv);
  vec3 mauTheu = th.a > .001 ? th.rgb / th.a : vec3(0.);
  mauTheu *= mix(.84, 1.05, smoothstep(0., .9, sang));
  float al = a * hinh;
  vec3 col = mau * al;
  float at = th.a * .94;
  col = mauTheu * at + col * (1. - at);
  al = at + al * (1. - at);
  // đốm sáng li ti trên vải
  vec2 o9 = floor(vec2(s * uRong, t * uCao) / 9.);
  float hs = h(o9);
  if (hs > .982) {
    vec2 f = fract(vec2(s * uRong, t * uCao) / 9.) - .5;
    float nhay = pow(max(0., sin(uGio * (1.2 + hs) + hs * 90. + uMo * 14.)), 8.);
    float cham = smoothstep(.2, .0, length(f)) + .45 * (smoothstep(.06, .0, abs(f.x)) + smoothstep(.06, .0, abs(f.y))) * smoothstep(.5, .05, length(f));
    float v = cham * nhay * hinh;
    col += vec3(1., .96, .9) * v; al = clamp(al + v, 0., 1.);
  }
  o = vec4(col, al);
}`;

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);

/**
 * Gắn bộ vẽ voan vào một canvas. Trả về null nếu máy không dựng được (mẫu giữ voan ảnh tĩnh).
 * mau: { sang, toi, hong } dạng #rrggbb
 */
export function dungVoan(canvas, mau, { giuAnh = false, mienDong = true } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: giuAnh, failIfMajorPerformanceCaveat: mienDong });
  if (!gl) return null;
  // GPU mềm (SwiftShader, llvmpipe...) vẽ voan quá chậm và làm khựng cả trang: dùng voan ảnh tĩnh
  if (mienDong) {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const may = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(may)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
  }
  const prog = gl.createProgram();
  for (const [loai, ma] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(loai); gl.shaderSource(sh, ma); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const NX = 96, NY = 132, dinh = [], chiSo = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) dinh.push(i / NX, j / NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; chiSo.push(a, a + 1, b, a + 1, b + 1, b); }
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dinh), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(chiSo), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = {};
  for (const ten of ['uKhung', 'uBen', 'uGio', 'uMo', 'uRong', 'uCao', 'uLe', 'uNep', 'uTheu', 'uHinh', 'uSang', 'uToi', 'uHong']) u[ten] = gl.getUniformLocation(prog, ten);
  const dang = [gl.createTexture(), gl.createTexture()];
  const taoCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  let W = 0, H = 0, le = 14;

  function mauVai(m) {
    gl.uniform3fv(u.uSang, hex(m.sang)); gl.uniform3fv(u.uToi, hex(m.toi)); gl.uniform3fv(u.uHong, hex(m.hong));
  }

  function co(rongCss, caoCss, dpr = 1) {
    W = rongCss; H = caoCss;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const rong = W * .5 + Math.min(26, W * .045) + le, cao = H + le * 1.4;
    const max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    const k = Math.min(dpr, max / cao, max / rong, 2);
    const h = hoaTietVoan(taoCanvas, rong, cao, k);
    [h.theu, h.hinh].forEach((anh, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, dang[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, anh);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
    gl.uniform1i(u.uTheu, 0); gl.uniform1i(u.uHinh, 1);
    gl.uniform2f(u.uKhung, W, H); gl.uniform1f(u.uRong, rong); gl.uniform1f(u.uCao, cao); gl.uniform1f(u.uLe, le);
    // số nếp lớn: mỗi nếp rộng khoảng 70-110px
    gl.uniform1f(u.uNep, Math.max(2.6, Math.min(7.5, rong / (W < 700 ? 66 : 108))));
  }

  // mo: 0 khép, 1 vén hẳn. ben: danh sách tấm cần vẽ (-1 trái, 1 phải)
  function ve(gio, mo, ben = [-1, 1]) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(u.uGio, gio); gl.uniform1f(u.uMo, mo);
    for (const b of ben) { gl.uniform1f(u.uBen, b); gl.drawElements(gl.TRIANGLES, chiSo.length, gl.UNSIGNED_SHORT, 0); }
  }

  mauVai(mau);
  return { co, ve, mau: mauVai, huy: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}

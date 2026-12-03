/* Đoá sen dựng khối bằng WebGL: mỗi cánh là một mặt cong có gân, mép thếp vàng, ánh trăng và ánh nhụy.
   Dùng chung cho thiệp (nở trực tiếp) và công cụ vẽ tools/ve.mjs (chụp thành ảnh trong art/). Không cần ảnh ngoài. */

  const PI = Math.PI, TAU = PI * 2;
  const kep = (x, a, b) => Math.min(b, Math.max(a, x));
  const tron = x => { x = kep(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Các lớp cánh từ ngoài vào trong. khep/no = [góc gốc, độ ôm theo chiều dài, độ vểnh đầu cánh, độ khum ngang] */
  const LOP = [
    { so: 6, dai: 0.95, rong: 0.285, y: 0.000, r: 0.060, khep: [1.04, -1.94, -0.02, 3.1], no: [1.86, -0.42, -0.62, 1.7], lech: 0.10, tre: 0.00, sac: 0.00 },
    { so: 7, dai: 1.08, rong: 0.285, y: 0.012, r: 0.048, khep: [0.95, -1.80, -0.02, 3.35], no: [1.46, -0.22, -0.52, 2.0], lech: 0.52, tre: 0.09, sac: 0.22 },
    { so: 7, dai: 0.99, rong: 0.250, y: 0.028, r: 0.044, khep: [0.85, -1.66, 0.00, 3.6], no: [1.12, -0.30, -0.40, 2.35], lech: 0.07, tre: 0.19, sac: 0.46 },
    { so: 8, dai: 0.85, rong: 0.195, y: 0.050, r: 0.070, khep: [0.72, -1.46, 0.00, 4.1], no: [0.82, -0.34, -0.26, 2.8], lech: 0.33, tre: 0.29, sac: 0.68 },
    { so: 9, dai: 0.66, rong: 0.135, y: 0.075, r: 0.098, khep: [0.56, -1.20, 0.00, 4.8], no: [0.56, -0.46, -0.08, 3.4], lech: 0.02, tre: 0.38, sac: 0.90 },
  ];
  /* lá đài ôm gốc búp, xanh ngả tía */
  const DAI = [{ so: 5, dai: 0.37, rong: 0.15, y: -0.014, r: 0.078, khep: [1.13, -1.62, 0.0, 3.3], no: [2.12, -0.35, -0.2, 1.8], lech: 0.8, tre: 0, sac: 0 }];

  const NU = 26, NV = 14, BUOC = 11;

  const VS = `
  attribute vec3 aP; attribute vec3 aN; attribute vec2 aU; attribute vec3 aM;
  uniform vec2 uTam; uniform vec2 uCo; uniform float uDon, uNghieng, uXoay, uGuong, uNuoc, uGio, uD;
  varying vec3 vN, vP, vW, vM; varying vec2 vU; varying float vSau;
  vec3 quay(vec3 p) {
    float c = cos(uXoay), s = sin(uXoay);
    p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
    c = cos(uNghieng); s = sin(uNghieng);
    return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  }
  void main() {
    vec3 w = aP; vec3 n = aN;
    vSau = 0.0;
    if (uGuong > 0.5) {
      vSau = max(0.0, w.y - uNuoc);
      w.y = 2.0 * uNuoc - w.y; n.y = -n.y;
      w.x += sin(w.y * 38.0 + uGio * 2.2) * 0.012 * (1.0 + vSau * 3.0);
    }
    vec3 p = quay(w);
    float s = uD / (uD - p.z);
    float x = uTam.x + p.x * uDon * s, y = uTam.y - p.y * uDon * s;
    float q = 1.0 / s;
    gl_Position = vec4((x / uCo.x * 2.0 - 1.0) * q, (1.0 - y / uCo.y * 2.0) * q, (-p.z / 3.2) * q, q);
    vN = quay(n); vP = p; vW = aP; vU = aU; vM = aM;
  }`;

  const FS = `
  precision highp float;
  varying vec3 vN, vP, vW, vM; varying vec2 vU; varying float vSau;
  uniform float uGuong, uSang, uGio, uD, uNghieng, uTrang;
  float bam(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float nhieu(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(bam(i), bam(i + vec2(1, 0)), f.x), mix(bam(i + vec2(0, 1)), bam(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    float u = vU.x, v = vU.y, loai = vM.x, sac = vM.y, hat = vM.z;
    vec3 V = normalize(vec3(0.0, 0.0, uD) - vP);
    vec3 N = normalize(vN);
    float trong = step(0.0, dot(N, V));
    if (trong < 0.5) N = -N;
    vec3 L = normalize(vec3(-0.55, 0.72, 0.52));
    vec3 Ls = normalize(vec3(0.35, 0.45, -0.82));
    vec3 col; float a = 1.0;
    float xa = length(vW - vec3(0.0, 0.22, 0.0));
    if (loai < 0.5) {
      vec3 goc = mix(vec3(1.0, 0.95, 0.88), vec3(1.0, 0.92, 0.68), sac);
      vec3 giua = mix(vec3(0.97, 0.66, 0.72), vec3(1.0, 0.79, 0.80), sac);
      vec3 dau = mix(vec3(0.70, 0.13, 0.36), vec3(0.91, 0.38, 0.54), sac);
      float t = u + step(sac, 0.1) * 0.09 + (abs(v) * abs(v)) * 0.12 + (nhieu(vec2(v * 5.0 + hat, u * 4.0)) - 0.5) * 0.13;
      col = mix(goc, giua, smoothstep(0.16, 0.72, t));
      col = mix(col, dau, smoothstep(0.62, 1.04, t));
      if (trong > 0.5) col = mix(col, goc, 0.20 * (1.0 - u));
      float gan = pow(1.0 - abs(sin(v * (15.0 + 3.0 * (1.0 - u)) + sin(u * 6.0 + hat * 7.0) * 0.45 + hat)), 5.0);
      float gan2 = pow(1.0 - abs(sin(v * 43.0 + sin(u * 11.0 + hat) * 0.6)), 8.0);
      float manh = smoothstep(0.06, 0.34, u) * (1.0 - smoothstep(0.9, 1.0, u));
      col = mix(col, dau * 0.86, (gan * 0.42 + gan2 * 0.17) * manh);
      col += vec3(1.0, 0.92, 0.94) * exp(-v * v * 160.0) * 0.12 * manh;
      float d = max(dot(N, L), 0.0);
      float bao = dot(N, L) * 0.5 + 0.5;
      vec3 sang = vec3(0.54, 0.33, 0.34) + vec3(0.70, 0.66, 0.62) * (bao * bao * 0.66 + d * 0.28);
      float oi = mix(0.56, 1.0, smoothstep(0.0, 0.46, u + abs(v) * 0.12));
      if (trong > 0.5) oi *= mix(0.82, 1.0, smoothstep(0.1, 0.8, u));
      col *= sang * mix(vec3(0.82, 0.62, 0.82), vec3(1.0), (oi - 0.5) * 2.0);
      col *= 0.45 + 0.55 * oi;
      float xuyen = pow(max(dot(-N, Ls), 0.0), 1.4);
      col += vec3(0.95, 0.40, 0.52) * xuyen * 0.20 * u;
      float vien = pow(1.0 - max(dot(N, V), 0.0), 2.6);
      col += vec3(1.0, 0.76, 0.62) * vien * 0.30;
      vec3 H = normalize(L + V);
      col += vec3(1.0, 0.96, 0.98) * pow(max(dot(N, H), 0.0), 34.0) * 0.20;
      float mep = smoothstep(0.875, 0.985, abs(v));
      col = mix(col, vec3(1.0, 0.80, 0.84), mep * 0.46);
      float vang = smoothstep(0.945, 0.995, abs(v)) * smoothstep(0.30, 0.75, u) + smoothstep(0.972, 1.0, u);
      float lap = 0.72 + 0.28 * sin(u * 31.0 + v * 4.0 + uGio * 1.4 + hat * 9.0);
      col = mix(col, vec3(1.0, 0.82, 0.43) * lap * 1.12, clamp(vang, 0.0, 1.0) * 0.82);
      if (sac < 0.1) col *= vec3(0.95, 0.86, 0.94);
      float am = uSang * (trong > 0.5 ? 1.0 : 0.28) / (1.0 + xa * xa * 5.5);
      col = mix(col, col + vec3(1.05, 0.66, 0.17), am * (0.78 - u * 0.30));
      /* giọt sương đọng trên cánh ngoài */
      if (hat > 0.4 && sac < 0.5 && uTrang < 0.99) {
        for (int k = 0; k < 3; k++) {
          float fk = float(k);
          vec2 c = vec2(0.30 + 0.45 * bam(vec2(hat, fk)), (bam(vec2(fk, hat * 3.0)) - 0.5) * 1.15);
          float R = 0.017 + 0.019 * bam(vec2(hat * 5.0, fk));
          vec2 q = vec2((u - c.x), (v - c.y) * 0.27) / R;
          float rr = length(q);
          if (rr < 1.6) {
            float than = 1.0 - smoothstep(0.82, 1.0, rr);
            col *= 1.0 - 0.28 * (1.0 - smoothstep(0.9, 1.6, length(q - vec2(-0.45, 0.35)))) * (1.0 - than);
            vec3 giot = col * (0.88 + 0.55 * smoothstep(-0.2, 0.9, -q.x * 0.8 + q.y * -0.2));
            giot = mix(giot, vec3(1.0), 1.0 - smoothstep(0.12, 0.34, length(q - vec2(0.34, -0.36))));
            col = mix(col, giot, than * (1.0 - uTrang));
          }
        }
      }
    } else if (loai < 1.5) {
      /* đài sen */
      float d = max(dot(N, L), 0.0);
      col = mix(vec3(0.58, 0.55, 0.16), vec3(0.98, 0.80, 0.28), smoothstep(0.0, 1.0, u));
      if (hat > 0.5) {
        vec2 p = vW.xz / 0.112;
        col = vec3(0.96, 0.78, 0.26) - 0.14 * length(p);
        float g = 9.0; vec2 gv = vec2(0.0);
        for (int k = 0; k < 13; k++) {
          float fk = float(k), r = k == 0 ? 0.0 : (k < 6 ? 0.36 : 0.69);
          float an = k < 6 ? fk * 1.2566 : (fk - 6.0) * 0.8976 + 0.4;
          vec2 e = p - r * vec2(cos(an), sin(an));
          if (length(e) < g) { g = length(e); gv = e; }
        }
        col = mix(vec3(0.50, 0.47, 0.10) + vec3(0.52, 0.45, 0.2) * (1.0 - smoothstep(0.02, 0.09, length(gv + vec2(0.03)))), col, smoothstep(0.085, 0.12, g));
        col = mix(col, vec3(1.0, 0.92, 0.55), (1.0 - smoothstep(0.0, 0.035, abs(g - 0.135))) * 0.65);
        col = mix(col, vec3(1.0, 0.88, 0.45), smoothstep(0.84, 0.99, length(p)));
      } else {
        col *= 0.9 + 0.1 * sin(v * 70.0);
      }
      col *= 0.62 + 0.52 * d;
      col += vec3(1.0, 0.72, 0.2) * uSang * 0.42;
    } else if (loai < 2.5) {
      /* nhị vàng */
      col = mix(vec3(1.0, 0.93, 0.70), vec3(1.0, 0.74, 0.18), smoothstep(0.55, 0.8, u));
      col *= 0.82 + 0.3 * (1.0 - abs(v)) + uSang * 0.35;
    } else if (loai < 3.5) {
      /* cuống */
      float d = max(dot(N, L), 0.0);
      col = mix(vec3(0.07, 0.19, 0.17), vec3(0.25, 0.46, 0.30), u) * (0.55 + 0.75 * d);
      col += vec3(1.0, 0.72, 0.5) * pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.28;
      col *= 1.0 - 0.35 * step(0.86, bam(floor(vec2(u * 44.0, v * 11.0))));
    } else {
      /* lá đài */
      float d = dot(N, L) * 0.5 + 0.5;
      col = mix(vec3(0.30, 0.46, 0.30), vec3(0.62, 0.62, 0.40), smoothstep(0.0, 0.6, u));
      col = mix(col, vec3(0.62, 0.22, 0.38), smoothstep(0.45, 0.95, u + abs(v) * 0.18));
      col *= 0.42 + 0.78 * d * d;
      col += vec3(1.0, 0.88, 0.7) * pow(1.0 - abs(sin(v * 12.0 + hat)), 7.0) * 0.12;
      col += vec3(1.0, 0.76, 0.56) * pow(1.0 - max(dot(N, V), 0.0), 2.5) * 0.3;
      col = mix(col, vec3(0.95, 0.76, 0.42), smoothstep(0.94, 1.0, abs(v)) * 0.6);
    }
    if (uGuong > 0.5) {
      a = 0.34 * (1.0 - smoothstep(0.0, 0.85, vSau));
      a *= 0.72 + 0.28 * sin(vSau * 90.0 - uGio * 3.0);
      col = mix(col, MAU_NUOC, 0.34);
    }
    gl_FragColor = vec4(min(col, 1.0) * a, a);
  }`;

  function dungCanh(ra, ix, lop, i, k, p, chum, kieu) {
    const hat = ((Math.sin(i * 91.7 + k * 47.3) * 43758.5) % 1 + 1) % 1;
    const th = lop.lech + k * TAU / lop.so + (hat - 0.5) * 0.16;
    const Rx = Math.sin(th), Rz = Math.cos(th), Tx = Math.cos(th), Tz = -Math.sin(th);
    const mo = tron(p + (hat - 0.5) * 0.10 * Math.sin(p * PI));
    const kh = lop.khep, no = lop.no;
    const le = (hat - 0.5) * 0.17 * mo;
    const a0 = lerp(kh[0], no[0], mo) + le, a1 = lerp(kh[1], no[1], mo), a2 = lerp(kh[2], no[2], mo), cong = lerp(kh[3], no[3], mo);
    const so_le = i === 0 ? lerp(0.87 + 0.2 * ((k * 0.618) % 1), 0.95 + hat * 0.1, mo) : 0.95 + hat * 0.1;
    const dai = lop.dai * so_le, rong = lop.rong * (0.94 + hat * 0.12);
    const luoi = [];
    let r = lop.r * (1 + mo * 0.25), y = lop.y;
    for (let a = 0; a <= NU; a++) {
      const u = a / NU;
      const phi = a0 + a1 * u + a2 * u * u * u + (hat - 0.5) * 0.22 * u * u * mo + chum * u;
      const cp = Math.cos(phi), sp = Math.sin(phi);
      if (a) { const um = (a - 0.5) / NU; const pm = a0 + a1 * um + a2 * um * um * um + (hat - 0.5) * 0.22 * um * um * mo + chum * um; r += Math.sin(pm) * dai / NU; y += Math.cos(pm) * dai / NU; }
      const nx = -Rx * cp, ny = sp, nz = -Rz * cp;
      let w = rong * Math.pow(Math.max(0, Math.sin(PI * Math.pow(u, 0.80))), 0.74) + 0.034 * (1 - u) * (1 - u);
      if (u > 0.999) w = 0.0015;
      const hang = [];
      for (let b = 0; b <= NV; b++) {
        const v = b / NV * 2 - 1;
        const goc = v * w * cong * (1 - 0.35 * u * mo);
        const kk = cong * (1 - 0.35 * u * mo);
        const ngang = Math.sin(goc) / kk;
        let nang = (1 - Math.cos(goc)) / kk;
        nang -= 0.012 * Math.exp(-v * v * 22) * Math.sin(PI * u) * (0.4 + mo);
        nang += Math.sin(u * 17 + hat * 20 + v * 3) * 0.008 * mo * v * v;
        /* cánh cùng lớp so le nhau chút để không cắt xuyên */
        nang += v * 0.006 * (1 - mo * 0.5);
        hang.push([Rx * r + Tx * ngang + nx * nang, y + ny * nang, Rz * r + Tz * ngang + nz * nang, u, v]);
      }
      luoi.push(hang);
    }
    luoiVaoMang(ra, ix, luoi, [kieu || 0, lop.sac, hat]);
  }

  function luoiVaoMang(ra, ix, g, m) {
    const goc = ra.length / BUOC, H = g.length, C = g[0].length;
    for (let a = 0; a < H; a++) for (let b = 0; b < C; b++) {
      const p = g[a][b];
      const t = g[Math.min(H - 1, a + 1)][b], d = g[Math.max(0, a - 1)][b], q = g[a][Math.min(C - 1, b + 1)], l = g[a][Math.max(0, b - 1)];
      const ux = t[0] - d[0], uy = t[1] - d[1], uz = t[2] - d[2], vx = q[0] - l[0], vy = q[1] - l[1], vz = q[2] - l[2];
      let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux;
      const n = Math.hypot(nx, ny, nz) || 1;
      ra.push(p[0], p[1], p[2], nx / n, ny / n, nz / n, p[3], p[4], m[0], m[1], m[2]);
    }
    for (let a = 0; a < H - 1; a++) for (let b = 0; b < C - 1; b++) {
      const i = goc + a * C + b;
      ix.push(i, i + 1, i + C, i + 1, i + C + 1, i + C);
    }
  }

  function dungOng(ra, ix, duong, banKinh, canhOng, m) {
    const g = duong.map((p, a) => {
      const u = a / (duong.length - 1), hang = [], rr = banKinh(u);
      for (let b = 0; b <= canhOng; b++) {
        const t = -b / canhOng * TAU;
        hang.push([p[0] + Math.cos(t) * rr, p[1], p[2] + Math.sin(t) * rr, u, b / canhOng * 2 - 1]);
      }
      return hang;
    });
    luoiVaoMang(ra, ix, g, m);
  }

  function dungHinh(no, tuyChon) {
    const ra = [], ix = [];
    LOP.forEach((lop, i) => {
      const p = kep((no - lop.tre) / (1 - 0.38), 0, 1);
      for (let k = 0; k < lop.so; k++) dungCanh(ra, ix, lop, i, k, p, 0);
    });
    const dp = kep(no / 0.45, 0, 1);
    DAI.forEach(lop => { for (let k = 0; k < lop.so; k++) dungCanh(ra, ix, lop, 7, k, dp, 0, 4); });
    const mo = tron((no - 0.25) / 0.7);
    if (mo > 0.001) {
      /* đài sen: thân nón và mặt trên */
      const cao = 0.10 + 0.12 * mo, day = 0.05, mat = 0.112;
      const than = [];
      for (let a = 0; a <= 8; a++) { const u = a / 8; than.push([0, 0.03 + (cao - 0.03) * u, 0]); }
      dungOng(ra, ix, than, u => day + (mat - day) * Math.pow(u, 0.8), 34, [1, 0, 0]);
      const dinh = [];
      for (let a = 0; a <= 4; a++) { const u = a / 4; dinh.push([0, cao + 0.016 * (1 - Math.pow(1 - u, 2)), 0]); }
      dungOng(ra, ix, dinh, u => Math.max(0.001, mat * (1 - u)), 34, [1, 0, 1]);
      /* nhị: sợi mảnh toả quanh đài, đầu bao phấn */
      for (let i = 0; i < 96; i++) {
        const h = ((Math.sin(i * 57.31) * 9631.7) % 1 + 1) % 1;
        const th = i * 2.39996, Rx = Math.sin(th), Rz = Math.cos(th), Tx = Rz, Tz = -Rx;
        const dai = (0.17 + 0.11 * h) * (0.55 + 0.45 * mo);
        const g = [];
        let r = 0.07, y = 0.05;
        for (let a = 0; a <= 9; a++) {
          const u = a / 9, phi = lerp(0.15, 0.60 + h * 0.5, mo) - u * 0.55 * mo;
          if (a) { r += Math.sin(phi) * dai / 9; y += Math.cos(phi) * dai / 9; }
          const w = u > 0.7 ? 0.0085 * Math.sin(PI * kep((u - 0.68) / 0.34, 0.05, 0.98)) : 0.0022;
          g.push([[Rx * r - Tx * w, y, Rz * r - Tz * w, u, -1], [Rx * r, y + w * 0.4, Rz * r, u, 0], [Rx * r + Tx * w, y, Rz * r + Tz * w, u, 1]]);
        }
        luoiVaoMang(ra, ix, g, [2, 0, h]);
      }
    }
    if (tuyChon.cuong) {
      const g = [];
      for (let a = 0; a <= 30; a++) { const u = a / 30; g.push([Math.sin((1 - u) * 2.6) * 0.07, -tuyChon.cuong * (1 - u) + 0.03 * u, 0]); }
      dungOng(ra, ix, g, u => 0.026 + 0.04 * Math.pow(u, 7), 16, [3, 0, 0]);
    }
    return { v: new Float32Array(ra), i: new Uint16Array(ix) };
  }

  function tao(canvas, tuyChonGL) {
    const { nuoc, ...tuyChon } = tuyChonGL || {};
    const gl = canvas.getContext('webgl', Object.assign({ alpha: true, antialias: true, premultipliedAlpha: true }, tuyChon));
    if (!gl) return null;
    let pr, loc, uni, bv, bi, khoa = '', so = 0;
    function dung() {
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS.replace('MAU_NUOC', tuyChonGL?.nuoc || 'vec3(0.55, 0.74, 0.68)')));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      loc = ['aP', 'aN', 'aU', 'aM'].map(n => gl.getAttribLocation(pr, n));
      uni = {};
      for (const n of ['uTam', 'uCo', 'uDon', 'uNghieng', 'uXoay', 'uGuong', 'uNuoc', 'uGio', 'uD', 'uSang', 'uTrang']) uni[n] = gl.getUniformLocation(pr, n);
      bv = gl.createBuffer(); bi = gl.createBuffer(); khoa = '';
    }
    try { dung(); } catch (e) { console.warn('sen3d', e); return null; }

    /* s: no 0..1, tam [x,y] theo px CSS, don px/đơn vị, nghieng, xoay, sang, gio, cuong, guong (mức nước), co [w,h], dpr */
    function ve(s) {
      const w = s.co[0], h = s.co[1], dpr = s.dpr || 1;
      const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      gl.viewport(0, 0, cw, ch);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const k = s.no.toFixed(4) + '|' + (s.cuong || 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi);
      if (k !== khoa) {
        const hinh = dungHinh(s.no, s);
        gl.bufferData(gl.ARRAY_BUFFER, hinh.v, gl.DYNAMIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, hinh.i, gl.DYNAMIC_DRAW);
        so = hinh.i.length; khoa = k;
      }
      [[3, 0], [3, 3], [2, 6], [3, 8]].forEach(([n, o], j) => { gl.enableVertexAttribArray(loc[j]); gl.vertexAttribPointer(loc[j], n, gl.FLOAT, false, BUOC * 4, o * 4); });
      gl.uniform2f(uni.uTam, s.tam[0], s.tam[1]); gl.uniform2f(uni.uCo, w, h);
      gl.uniform1f(uni.uDon, s.don); gl.uniform1f(uni.uNghieng, s.nghieng); gl.uniform1f(uni.uXoay, s.xoay || 0);
      gl.uniform1f(uni.uGio, s.gio || 0); gl.uniform1f(uni.uD, 4.6); gl.uniform1f(uni.uSang, s.sang || 0);
      gl.uniform1f(uni.uTrang, tron((s.no - 0.15) / 0.4));
      if (s.guong != null) {
        gl.uniform1f(uni.uGuong, 1); gl.uniform1f(uni.uNuoc, s.guong);
        gl.drawElements(gl.TRIANGLES, so, gl.UNSIGNED_SHORT, 0);
        gl.clear(gl.DEPTH_BUFFER_BIT);
      }
      gl.uniform1f(uni.uGuong, 0);
      gl.drawElements(gl.TRIANGLES, so, gl.UNSIGNED_SHORT, 0);
    }
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => dung());
    return { ve, gl };
  }

  export { tao as taoSen };

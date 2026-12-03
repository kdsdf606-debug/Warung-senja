// Toples kerupuk di meja tengah (tampilan DEPAN), sisi kiri. Isinya mengikuti stok kerupuk (0 sampai 1 = 0 sampai 100 persen).
// Bagian "desain" di bawah (hanya `drawCracker` ikut diekspor).
// Bagian "game" di bawahnya: sprite per persen isi (disimpan), area ketuk, dan gambar satu kerupuk untuk di piring / terbang dari toples.
// Dipanggil dari ambient.room (gambar toples, di belakang jam meja) dan cooking.js (pelanggan menambah kerupuk).
const Krupuk = (() => {
const root = {};
// ---------- desain (dari preview) ----------
// Desain toples kerupuk baru (EVARICK, meja tengah kiri). Sprite 48 x 60. render(fill) -> Buf, fill 0..1 (persen isi).
(function (root) {
'use strict';
const W = 48, H = 60, CX = 24;
const _rgb = {};
const rgb = c => _rgb[c] || (_rgb[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * t).toString(16).padStart(2, '0')).join(''); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (a, b) => { const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return t - Math.floor(t); };

function Buf(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
Buf.prototype.px = function (x, y, c, a) {
  x = Math.round(x); y = Math.round(y); if (a === undefined) a = 1;
  if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
  const q = rgb(c), i = (y * this.w + x) * 4, d = this.d, da = d[i + 3] / 255, oa = a + da * (1 - a);
  d[i] = (q[0] * a + d[i] * da * (1 - a)) / oa; d[i + 1] = (q[1] * a + d[i + 1] * da * (1 - a)) / oa; d[i + 2] = (q[2] * a + d[i + 2] * da * (1 - a)) / oa; d[i + 3] = oa * 255;
};
Buf.prototype.rect = function (x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, a); };
Buf.prototype.ell = function (cx, cy, rx, ry, c, a) {
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; if (u * u + v * v <= 1) this.px(x, y, c, a);
  }
};
Buf.prototype.over = function (o, mask) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (mask && !mask(x, y)) continue; const i = (y * o.w + x) * 4, a = o.d[i + 3]; if (a) this.px(x, y, '#' + [0, 1, 2].map(k => o.d[i + k].toString(16).padStart(2, '0')).join(''), a / 255); } };

// ---------- bentuk toples ----------
const hw = y => (y <= 19 ? 14 : y === 20 ? 15 : y === 21 ? 16 : y <= 23 ? 17 : y <= 52 ? 18 : y === 53 ? 17 : y === 54 ? 16 : 15);
const outer = (x, y) => y >= 16 && y <= 55 && x >= CX - hw(y) && x < CX + hw(y);
const inner = (x, y) => y >= 18 && y <= 52 && x >= CX - hw(y) + 2 && x < CX + hw(y) - 2;
const IX0 = 8, IW = 32, FLOOR = 53, TOP_LIMIT = 21;

// ---------- simulasi tumpukan kerupuk (jatuh satu per satu, yang di atas diambil duluan) ----------
function ellipseSpan(rx, ry, ang, dx) {
  const c = Math.cos(ang), s = Math.sin(ang);
  const A = (s / rx) ** 2 + (c / ry) ** 2, B = 2 * dx * c * s * (1 / (rx * rx) - 1 / (ry * ry)), C = dx * dx * ((c / rx) ** 2 + (s / ry) ** 2) - 1;
  const disc = B * B - 4 * A * C; if (disc < 0) return null;
  const q = Math.sqrt(disc); return { top: (-B - q) / (2 * A), bot: (-B + q) / (2 * A) };
}
let SIM = null;
function simulate() {
  if (SIM) return SIM;
  const r = rng(31), surf = new Array(IW).fill(FLOOR), out = []; let leans = 0, fails = 0;
  for (let n = 0; n < 90; n++) {
    const t = r(); let kind, rx, ryD, ryS, ang;
    if (out.length >= 6 && leans < 2 && t > 0.82) kind = 'lean'; else kind = t < 0.66 ? 'flat' : 'slope';
    if (kind === 'flat') { rx = 11.2 + r() * 2.2; ryD = 3.2 + r() * 0.5; ryS = 0.95; ang = (r() - 0.5) * 0.1; }
    else if (kind === 'slope') { rx = 11 + r() * 2; ryD = 3.0 + r() * 0.4; ryS = 1.05; ang = (r() < 0.5 ? -1 : 1) * (0.14 + r() * 0.14); }
    else { leans++; rx = 10 + r() * 1.5; ryD = 4.4 + r() * 0.9; ryS = 1.5; ang = (r() < 0.5 ? -1 : 1) * (1.2 + r() * 0.18); }
    const c = Math.cos(ang), s = Math.sin(ang), bw = 2 * Math.sqrt((rx * c) ** 2 + (ryS * s) ** 2);
    let best = null;
    for (let k = 0; k < 8; k++) {
      let cx;
      if (kind === 'lean') cx = r() < 0.5 ? IX0 + bw / 2 + r() * 2 : IX0 + IW - bw / 2 - r() * 2; else cx = IX0 + bw / 2 + r() * (IW - bw);
      let cy = 1e9; const cols = [];
      for (let col = 0; col < IW; col++) { const dx = IX0 + col + 0.5 - cx, sp = ellipseSpan(rx, ryS, ang, dx); if (!sp) continue; cols.push([col, sp]); cy = Math.min(cy, surf[col] - sp.bot); }
      if (!cols.length) continue;
      const score = cy + r() * 1.0; if (!best || score > best.score) best = { cx, cy, cols, score };
    }
    const top = Math.min(...best.cols.map(([, sp]) => best.cy + sp.top)) - (ryD - ryS) * (kind === 'lean' ? 0.4 : 1);
    if (top < TOP_LIMIT) { if (kind === 'lean') leans--; if (++fails > 8) break; continue; }
    best.cols.forEach(([col, sp]) => { surf[col] = Math.min(surf[col], best.cy + sp.top); });
    out.push({ kind, cx: best.cx, cy: best.cy, rx, ry: ryD, ang, top, seed: Math.floor(r() * 1e6) });
  }
  SIM = { pieces: out, hmax: FLOOR - Math.min(...out.map(p => p.top)) };
  return SIM;
}
function visibleCount(fill) {
  if (fill <= 0.001) return 0; return Math.min(simulate().pieces.length, Math.max(1, Math.ceil(fill * 10 - 1e-9)));
}
function visibleCountByHeight(fill) {
  const { pieces, hmax } = simulate(); if (fill <= 0.001) return 0;
  const target = FLOOR - fill * hmax; let n = 0;
  for (const p of pieces) { if (p.top < target - 3.4 && n > 0) break; n++; }
  return Math.max(1, n);
}

// ---------- satu kerupuk: cakram tipis bergelombang di tepi ----------
const RAMPS = { putih: ['#b79a68', '#d2b684', '#e4d0a2', '#f1e4be', '#fbf3d9'], udang: ['#b87a56', '#d49b72', '#e6b992', '#f2d1ae', '#fbe6cc'] };
function crackerColor(t, ramp) { const k = clamp(t, 0, 0.999) * (ramp.length - 1), i = Math.floor(k); return mix(ramp[i], ramp[Math.min(ramp.length - 1, i + 1)], k - i); }
function drawCracker(b, p) {
  const c = Math.cos(p.ang), s = Math.sin(p.ang), R = Math.max(p.rx, p.ry) + 3, ph1 = (p.seed % 628) / 100, ph2 = (p.seed % 311) / 50;
  const halfW = 2 * 0 + Math.sqrt((p.rx * c) ** 2 + (p.ry * s) ** 2), halfH = Math.sqrt((p.rx * s) ** 2 + (p.ry * c) ** 2);
  const tone = (p.seed % 7) / 7 - 0.5, udang = p.seed % 5 < 2, ramp = RAMPS[udang ? 'udang' : 'putih'], rim = udang ? '#d4733f' : '#cf9a5e';
  for (let y = Math.floor(p.cy - R); y <= Math.ceil(p.cy + R); y++) for (let x = Math.floor(p.cx - R); x <= Math.ceil(p.cx + R); x++) {
    const u = x + 0.5 - p.cx, v = y + 0.5 - p.cy, a = u * c + v * s, bb = -u * s + v * c, th = Math.atan2(bb / p.ry, a / p.rx);
    const wob = 1 + 0.075 * Math.sin(4 * th + ph1) + 0.04 * Math.sin(7 * th + ph2);
    const pw = p.kind === 'lean' ? 2.3 : 2.7, d = Math.pow(Math.pow(Math.abs(a / p.rx), pw) + Math.pow(Math.abs(bb / p.ry), pw), 1 / pw) / wob;
    if (d > 1.22) continue;
    if (d > 1) { if (v > 0.2 && d < 1.2) b.px(x, y, '#5b3d1f', 0.32); continue; }
    const vn = v / halfH, un = u / halfW;
    let sh = 0.56 - 0.34 * vn - 0.12 * un + tone * 0.1 + 0.05 * Math.sin(a * 1.3 + ph2) + (hash(x, y) - 0.5) * 0.06;
    let col = crackerColor(sh, ramp);
    if (d > 0.8) col = mix(col, rim, 0.30 + (d - 0.8) * 0.6);
    if (d > 0.88) col = v > 0 ? mix(col, '#7e5328', 0.45) : mix(col, '#fff6dc', 0.45);
    if (hash(x * 3.1, y * 1.7 + p.seed) > 0.945 && d < 0.85) col = mix(col, '#8f5d2c', 0.55);
    b.px(x, y, col);
  }
}

// ---------- font kecil 3 x 5 ----------
const FONT = { K: ['101', '101', '110', '101', '101'], E: ['111', '100', '110', '100', '111'], R: ['110', '101', '110', '101', '101'], U: ['101', '101', '101', '101', '111'], P: ['110', '101', '110', '100', '100'],
  O: ['010', '101', '101', '101', '010'], C: ['011', '100', '100', '100', '011'], A: ['010', '101', '111', '101', '101'], S: ['011', '100', '010', '001', '110'] };
// Tulisan di tutup toples mengikuti bahasa, ditaruh di tengah tutup (lebar tutup 34 px, titik tengah x 24).
const JAR_WORD = typeof pickL === 'function' ? pickL({ id: 'KERUPUK', en: 'CRACKERS', fil: 'KROPEK', ms: 'KEROPOK' }) : 'KERUPUK';
const JAR_X = Math.round(24 - (JAR_WORD.length * 4 - 1) / 2);

const RED = ['#3a100f', '#5c1a18', '#7c2622', '#9d322b', '#bf4339', '#dc6556'];
const PEW = ['#4b4850', '#7d7a82', '#a9a6ab', '#d3d0d1'];

function paintLid(b) {
  const x0 = 7, x1 = 41;                                    // sisi tutup 34 px
  const shade = x => { const t = (x - x0) / (x1 - x0 - 1), d = Math.abs(t - 0.3) / 0.7; return clamp(1 - d, 0, 1); };
  // sisi tutup: baris 8..15, enamel merah mengilap, bawahnya sedikit membulat
  for (let y = 8; y <= 15; y++) for (let x = x0; x < x1; x++) {
    if (y === 15 && (x === x0 || x === x1 - 1)) continue;
    const base = 1 + Math.round(shade(x) * 3.1), vy = y <= 10 ? 0.4 : y >= 14 ? -0.9 : 0;
    b.px(x, y, RED[clamp(Math.round(base + vy), 0, 5)]);
  }
  for (let x = x0 + 1; x < x1 - 1; x++) b.px(x, 15, RED[0]);                       // lipit bawah gelap
  b.rect(x0 + 2, 11, 1, 3, RED[5], 0.55); b.rect(x0 + 3, 10, 1, 4, RED[5], 0.3);  // kilau kiri
  // permukaan atas: elips tipis di atas sisi
  b.ell(24, 7.5, 17, 2.6, RED[2]); b.ell(24, 7, 16, 2.2, RED[3]); b.ell(23, 6.6, 13.5, 1.5, RED[4]);
  b.rect(10, 6, 6, 1, RED[5], 0.65); b.rect(8, 7, 2, 1, RED[5], 0.4);
  for (let x = 8; x < 40; x++) { const dy = Math.round(2.6 * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - 24) / 17) ** 2))); b.px(x, 8 + dy, RED[1], 0.75); }
  // tulisan KERUPUK (sesuai bahasa), krem dengan sedikit bayangan (baris 10..14)
  JAR_WORD.split('').forEach((ch, i) => (FONT[ch] || []).forEach((row, j) => row.split('').forEach((bit, k) => {
    if (bit !== '1') return; const x = JAR_X + i * 4 + k, y = 10 + j, sh = shade(x);
    b.px(x, y + 1, RED[0], 0.35); b.px(x, y, mix('#c9b88e', '#f5e8c4', sh));
  })));
  // kenop kecil
  b.ell(24, 4.2, 4, 2.4, RED[2]); b.ell(24, 3.7, 3.4, 1.9, RED[3]); b.px(22, 3, RED[5]); b.px(23, 2, RED[5], 0.8); b.rect(21, 5, 6, 1, RED[1], 0.7);
}

function render(fill, opt) {
  opt = opt || {}; fill = clamp(fill, 0, 1);
  const b = new Buf(W, H);
  // bayangan di meja
  b.ell(24, 57, 21, 2.7, '#140a06', 0.30); b.ell(24, 56.5, 18, 1.9, '#140a06', 0.34);

  // isi (lapisan sendiri, dipotong bentuk dalam toples)
  const lay = new Buf(W, H);
  // remah di dasar: selalu ada, tertutup tumpukan kalau penuh
  const rr = rng(5);
  for (let i = 0; i < 16; i++) { const x = IX0 + 1 + Math.floor(rr() * (IW - 2)), y = 51 + (rr() < 0.3 ? 1 : 0) - (rr() < 0.25 ? 1 : 0), big = rr() < 0.3; lay.px(x, y, rr() < 0.5 ? '#e2c691' : '#cf9a5e'); if (big) lay.px(x + 1, y, '#cfa972'); }
  const n = visibleCount(fill), { pieces } = simulate();
  for (let i = 0; i < n; i++) drawCracker(lay, pieces[i]);
  if (fill <= 0.001) { // habis: sepotong pecahan kecil dan debu tipis di dasar
    lay.rect(IX0 + 2, 52, IW - 4, 1, '#d9bf8a', 0.35);
    [[14, 51], [15, 51], [27, 51], [28, 50], [28, 51], [32, 51]].forEach(([x, y]) => lay.px(x, y, '#e2c691'));
    lay.px(21, 51, '#cf9a5e'); lay.px(22, 51, '#cf9a5e');
  }
  // kaca belakang + isi
  for (let y = 18; y <= 52; y++) for (let x = 0; x < W; x++) if (inner(x, y)) b.px(x, y, '#a9d6d0', 0.10);
  b.over(lay, inner);
  // bayangan silinder dekat dinding dan kedalaman leher
  for (let y = 18; y <= 52; y++) for (let x = 0; x < W; x++) {
    if (!inner(x, y)) continue; const e = Math.min(x - (CX - hw(y) + 2), CX + hw(y) - 3 - x);
    if (e < 3) b.px(x, y, '#0e2a2c', [0.30, 0.17, 0.07][e]);
    if (y < 21) b.px(x, y, '#0e2a2c', 0.10);
    if (y === 52) b.px(x, y, '#0e2a2c', 0.18);
  }
  b.rect(8, 18, 32, 1, '#0e2a2c', 0.18);

  // dinding kaca (2 px) dan dasar tebal (3 baris)
  for (let y = 16; y <= 55; y++) for (let x = 0; x < W; x++) {
    if (!outer(x, y) || inner(x, y)) continue;
    if (y <= 17) continue;
    b.px(x, y, y >= 53 ? '#a9d6d0' : '#8cc3be', y >= 53 ? 0.58 : 0.5);
  }
  b.rect(CX - 16, 53, 32, 1, '#e7f6f3', 0.5); b.rect(CX - 14, 54, 28, 1, '#7fb4af', 0.3); b.rect(CX - 14, 55, 28, 1, '#1c403d', 0.5);
  // garis tepi luar
  for (let y = 16; y <= 55; y++) for (let x = 0; x < W; x++) {
    if (!outer(x, y) || y < 18) continue;
    if (!outer(x - 1, y) || !outer(x + 1, y) || !outer(x, y + 1) || (y === 18)) b.px(x, y, '#183432', 0.92);
  }
  // kilau kaca
  b.rect(9, 25, 1, 24, '#ffffff', 0.50); b.rect(11, 27, 1, 14, '#ffffff', 0.20); b.rect(12, 21, 3, 1, '#ffffff', 0.45); b.rect(10, 23, 2, 1, '#ffffff', 0.4);
  b.rect(38, 29, 1, 11, '#ffffff', 0.24); b.rect(37, 24, 1, 3, '#ffffff', 0.18); b.rect(13, 19, 2, 2, '#ffffff', 0.35);

  // cincin leher pewter
  for (let x = 9; x < 39; x++) { b.px(x, 16, PEW[3], 0.95); b.px(x, 17, PEW[1]); }
  b.rect(9, 16, 5, 1, '#ffffff', 0.5); b.rect(34, 17, 5, 1, PEW[0], 0.7); b.px(9, 17, PEW[0]); b.px(38, 17, PEW[0]);
  b.rect(10, 18, 28, 1, '#183432', 0.0);
  paintLid(b);
  return b;
}

function toCanvas(buf, doc) {
  const c = (doc || document).createElement('canvas'); c.width = buf.w; c.height = buf.h;
  const g = c.getContext('2d'), id = g.createImageData(buf.w, buf.h); id.data.set(buf.d); g.putImageData(id, 0, 0); return c;
}
const api = { W, H, CX, render, toCanvas, visibleCount, simulate, Buf, drawCracker };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Krupuk = api;
})(root);

// ---------- game ----------
const core = root.Krupuk;
const X = 30, Y = 160;                                   // sprite 48 x 60; dasar kaca sejajar y 216 (toples lama)
const key = f => Math.max(0, Math.min(100, Math.round((f || 0) * 100)));
const cache = {};
const sprite = f => { const k = key(f); return cache[k] || (cache[k] = core.toCanvas(core.render(k / 100))); };
// Satu kerupuk (cakram datar, 28 x 16): 0 = putih krem, 1 = udang. Versi separuh = sudah digigit sekali.
const singles = {};
function single(kind, half) {
  const id = kind + (half ? 'h' : '');
  if (singles[id]) return singles[id];
  const b = new core.Buf(28, 16);
  core.drawCracker(b, { kind: 'flat', cx: 14, cy: 8, rx: 9.5, ry: 3.8, ang: -0.06, seed: kind ? 1 : 3 });
  const c = core.toCanvas(b);
  if (half) { const g = c.getContext('2d'); g.clearRect(15, 0, 13, 16); g.clearRect(14, 0, 1, 5); g.clearRect(14, 11, 1, 5); }
  return (singles[id] = c);
}
return {
  X, Y, W: core.W, H: core.H,
  MOUTH: [X + 24, Y + 12],                                // celah leher toples: tempat kerupuk keluar
  HIT: { x: 34, y: 162, w: 38, h: 54 },
  sprite, single,
  draw(g, fill, hop = 0) { g.imageSmoothingEnabled = false; g.drawImage(sprite(fill), X, Y + hop); },
  // Kerupuk tunggal: (x, y) = titik tengahnya. rot dalam radian.
  drawSingle(g, kind, x, y, rot = 0, half = false) {
    const c = single(kind, half);
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (rot) g.rotate(rot);
    g.drawImage(c, -14, -8); g.restore();
  },
  render: core.render, toCanvas: core.toCanvas,
};
})();

// Penggambar pelanggan versi baru (V9): tetap diacak dari LOOK di customers.js,
// tapi digambar per piksel dengan cahaya lampu dari kiri atas, garis tepi berwarna,
// rambut bergumpal, dan wajah yang lebih hidup. Ukuran tetap CHAR_W x CHAR_H (72 x 84).

const NPC_W = 72, NPC_H = 84;

function npcHex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function npcMix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
// Lima tingkat warna: bayangan bergeser ke ungu-cokelat, sorotan ke krem hangat.
function npcRamp(hex) {
  const c = typeof hex === 'string' ? npcHex(hex) : hex, cool = [58, 34, 58], warm = [255, 240, 210];
  return [npcMix(c, cool, 0.62), npcMix(c, cool, 0.34), c, npcMix(c, warm, 0.24), npcMix(c, warm, 0.5)];
}

// Kanvas piksel kecil: tiap piksel tahu warna dan "bagian" (baju, kepala, rambut, ...).
const NP = { CLOTH: 1, BACK: 2, FACE: 3, COLLAR: 4, NECK: 5, EAR: 6, HAIR: 7, HAT: 8, ACC: 9, HIJAB: 10 };
function npcCanvas() {
  const buf = new Array(NPC_W * NPC_H).fill(null), part = new Array(NPC_W * NPC_H).fill(0);
  const inb = (x, y) => x >= 0 && y >= 0 && x < NPC_W && y < NPC_H;
  const set = (x, y, c, p) => { x = Math.round(x); y = Math.round(y); if (!inb(x, y)) return; buf[y * NPC_W + x] = c; if (p !== undefined) part[y * NPC_W + x] = p; };
  const get = (x, y) => (inb(x, y) ? buf[y * NPC_W + x] : null);
  const partAt = (x, y) => (inb(Math.round(x), Math.round(y)) ? part[Math.round(y) * NPC_W + Math.round(x)] : 0);
  const L = [-0.55, -0.62, 0.56];
  const lightOf = (nx, ny, nz) => { const d = Math.hypot(nx, ny, nz) || 1; return (nx * L[0] + ny * L[1] + nz * L[2]) / d; };
  const BAYER = [[0, 0.5], [0.75, 0.25]];
  // mask(x, y) -> null atau normal [nx, ny, nz]; warna dipilih dari tingkat terang.
  function fill(mask, ramp, p, bias = 0) {
    for (let y = 0; y < NPC_H; y++) for (let x = 0; x < NPC_W; x++) {
      const n = mask(x + 0.5, y + 0.5);
      if (!n) continue;
      const t = lightOf(n[0], n[1], n[2]) + bias + (BAYER[y & 1][x & 1] - 0.4) * 0.025;
      set(x, y, ramp[t < -0.05 ? 0 : t < 0.28 ? 1 : t < 0.62 ? 2 : t < 0.86 ? 3 : 4], p);
    }
  }
  // Garis tepi berwarna. against: 'bg' hanya tepi luar, 'any' semua batas bagian.
  function outline(p, color, against = 'bg') {
    const out = [];
    for (let y = 0; y < NPC_H; y++) for (let x = 0; x < NPC_W; x++) {
      if (partAt(x, y) !== p) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => partAt(x + a, y + b));
      if (against === 'any' ? nb.some(q => q !== p) : nb.some(q => q === 0)) out.push([x, y]);
    }
    out.forEach(([x, y]) => set(x, y, color));
  }
  const dot = (x, y, c) => set(x, y, c);
  const rect = (x, y, w, h, c, p) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c, p); };
  const line = (x0, y0, x1, y1, c, p) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, p); };
  const blend = (x, y, c, a) => { const o = get(x, y); if (o) set(x, y, npcMix(o, c, a)); };
  function toCanvas() {
    const cv = document.createElement('canvas'); cv.width = NPC_W; cv.height = NPC_H;
    const g = cv.getContext('2d'), img = g.createImageData(NPC_W, NPC_H);
    buf.forEach((c, i) => { if (!c) return; img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255; });
    g.putImageData(img, 0, 0);
    return cv;
  }
  return { set, get, partAt, fill, outline, dot, rect, line, blend, toCanvas };
}

// Bentuk dasar.
const npcEllipse = (cx, cy, rx, ry) => (x, y) => {
  const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
  return d > 1 ? null : [u, v, Math.sqrt(1 - d) + 0.15];
};
// Kepala: dahi bulat, pipi penuh, dagu meruncing (jaw besar = dagu lebih lancip).
const npcHead = (cx, top, w, h, jaw) => (x, y) => {
  const cy = top + h * 0.46, v = (y - cy) / (h * 0.54);
  if (v < -0.86 || v > 1) return null;
  let rx = w / 2;
  if (v > 0.15) rx *= 1 - jaw * Math.pow((v - 0.15) / 0.85, 1.7);
  if (v < -0.5) rx *= Math.sqrt(Math.max(0, 1 - Math.pow((-v - 0.5) / 0.36, 2) * 0.55));
  const u = (x - cx) / rx;
  if (Math.abs(u) > 1) return null;
  return [u * 0.9, v * 0.7, Math.sqrt(Math.max(0.05, 1 - u * u)) + 0.1];
};
// Badan: bahu landai membulat, dada sedikit maju.
const npcTorso = (cx, top, neckW, shoulderW) => (x, y) => {
  if (y < top) return null;
  const k = Math.min(1, (y - top) / 16), e = 1 - Math.pow(1 - k, 2.2);
  const half = neckW / 2 + (shoulderW / 2 - neckW / 2) * e, u = (x - cx) / half;
  if (Math.abs(u) > 1) return null;
  return [u * 0.95, -0.2 - (1 - k) * 0.9, Math.sqrt(Math.max(0.05, 1 - u * u * 0.9)) + 0.15];
};

const NPC_FEMININE = ['BOB', 'PANJANG', 'KUNCIR', 'SANGGUL', 'HIJAB'];
const NPC_FRAMES = [[176, 136, 70], [34, 28, 34], [120, 52, 40]];
const NPC_INK = [40, 24, 30];
const NPC_CREAM = [240, 228, 204];

// ===== Rambut =====
function npcHair(c, look, h, layer) {
  const style = LOOK.hair[look.hair], ramp = npcRamp(LOOK.hairColor[look.hairColor][0]);
  const { cx, top, w } = h, hw = w / 2, rnd = seededRandom(look.seed * 7 + 3);
  const jag = (x, amp, f = 0.8, ph = 0) => Math.round(Math.abs(Math.sin((x - cx) * f + ph)) * amp);
  // Normal rambut dengan gelombang helai supaya ada gumpalan terang-gelap.
  const strands = (n, x, y, k = 0.3) => (n ? [n[0] + Math.sin((x - cx) * 0.8 + y * 0.18) * k, n[1], n[2]] : null);
  const capMask = (rx, ry, oy, hairline, side) => (x, y) => {
    const n = npcEllipse(cx, top + oy, rx, ry)(x, y);
    if (!n) return null;
    if (y < hairline(x) || (Math.abs(x - cx) > hw - 3 && y < side)) return strands(n, x, y);
    return null;
  };
  const B = layer === 'back', F = !B;
  const back = mask => { if (B) c.fill((x, y) => strands(mask(x, y), x, y, 0.4), ramp, NP.BACK, -0.12); };
  const front = (mask, bias = 0) => { if (F) c.fill(mask, ramp, NP.HAIR, bias); };
  const shine = pts => { if (F) pts.forEach(([a, b, d, e]) => c.line(a, b, d, e, ramp[4])); };
  const flow = (y0, y1, halfAt) => (x, y) => {
    if (y < y0 || y > y1) return null;
    // Di bawah dagu rambut hanya jatuh di kiri-kanan leher, bukan menutupi dada.
    if (y > top + 29 && Math.abs(x - cx) < 8 + (y - top - 29) * 0.15) return null;
    const half = halfAt(y), u = (x - cx) / half;
    return Math.abs(u) > 1 ? null : [u * 0.9, 0.1, Math.sqrt(1 - u * u) * 0.6 + 0.2];
  };

  if (style === 'CEPAK') {
    front(capMask(hw + 1.5, 12, 10, x => top + 4 + jag(x, 1, 1.3), top + 13), 0.05);
    if (F) for (let i = 0; i < 26; i++) { const x = cx - hw + Math.floor(rnd() * w), y = top - 1 + Math.floor(rnd() * 6); if (c.partAt(x, y) === NP.HAIR) c.dot(x, y, ramp[3]); }
  } else if (style === 'PENDEK') {
    front(capMask(hw + 2.5, 13, 10, x => top + 7 + (x < cx ? 2 : 0) + jag(x, 2, 0.7), top + 15));
    shine([[cx - 8, top + 1, cx - 3, top - 1], [cx + 3, top, cx + 6, top + 1]]);
  } else if (style === 'BELAH TENGAH' || style === 'GONDRONG') {
    if (style === 'GONDRONG') back(flow(top + 8, 64, y => hw + 4 - Math.max(0, y - 54) ** 2 * 0.1));
    front(capMask(hw + 3, 13, 10, x => Math.min(top + 15, top + 4 + Math.abs(x - cx) * 0.6 + jag(x, 1, 1.1)), top + 22));
    if (F) c.line(cx, top - 2, cx, top + 4, ramp[0]);
    shine([[cx - 9, top + 2, cx - 4, top], [cx + 4, top, cx + 8, top + 2]]);
  } else if (style === 'KERITING') {
    const pts = [];
    for (let a = Math.PI * 0.92; a < Math.PI * 2.08; a += 0.32) pts.push([cx + Math.cos(a) * (hw + 1), top + 11 + Math.sin(a) * 12, 4.6 + rnd() * 1.4]);
    pts.push([cx - 4, top + 2, 6], [cx + 4, top + 1, 6], [cx, top - 2, 5]);
    front((x, y) => { for (const [a, b, r] of pts) { const n = npcEllipse(a, b, r, r * 0.92)(x, y); if (n && (y < top + 8 + jag(x, 2, 0.9) || Math.abs(x - cx) > hw - 2)) return n; } return null; }, 0.05);
  } else if (style === 'BOB') {
    back(flow(top + 6, top + 29, y => hw + 4.5 - Math.max(0, y - top - 24) * 0.6));
    front(capMask(hw + 3.5, 13, 10, x => top + 10 + jag(x, 1, 1.6), top + 28));
    shine([[cx - 9, top + 1, cx - 3, top - 1], [cx - 13, top + 8, cx - 13, top + 14]]);
  } else if (style === 'PANJANG') {
    back(flow(top + 6, 80, y => hw + 5 + Math.sin((y - top) / 60 * Math.PI) * 2 - Math.max(0, y - 72) * 0.9));
    front(capMask(hw + 3, 13, 10, x => top + 5 + Math.max(0, x - cx + 3) * 0.55 + jag(x, 1, 1.2), top + 30));
    shine([[cx - 8, top + 1, cx - 2, top - 1], [cx - 14, top + 10, cx - 14, top + 20]]);
  } else if (style === 'KUNCIR') {
    // Ekor kuda di belakang kanan kepala.
    if (B) for (let i = 0; i <= 30; i++) { const t = i / 30, x = cx + 11 + Math.sin(t * 2.2) * 7, y = top + 3 + t * 38, r = 5 - t * 2.4; c.fill(npcEllipse(x, y, r, r), ramp, NP.BACK, -0.08); }
    front(capMask(hw + 1.8, 12, 10, x => top + 6 + Math.abs(x - cx) * 0.22 + jag(x, 1, 1.4), top + 14));
    if (F) c.rect(cx + 10, top + 2, 3, 3, npcHex('#c0473f'));
    shine([[cx - 8, top + 1, cx - 2, top - 1]]);
  } else if (style === 'SANGGUL') {
    if (B) { c.fill(npcEllipse(cx + 1, top - 4, 8, 6.5), ramp, NP.BACK, 0.05); c.line(cx - 3, top - 8, cx + 2, top - 7, ramp[4]); c.line(cx + 6, top - 9, cx + 11, top - 3, npcHex('#c9a24a')); }
    front(capMask(hw + 1.8, 12, 10, x => top + 6 + Math.abs(x - cx) * 0.22 + jag(x, 1, 1.4), top + 14));
  } else if (style === 'PECI') {
    front((x, y) => (y >= top + 6 && y <= top + 15 && Math.abs(Math.abs(x - cx) - (hw - 0.5)) < 2.2 ? [x < cx ? -0.8 : 0.8, 0, 0.5] : null));
    const peci = npcRamp('#2e2a30'), pw = hw + 1.5;
    if (F) {
      c.fill((x, y) => { if (y < top - 6 || y > top + 6) return null; const dx = Math.abs(x - cx), half = pw - (y < top - 4 ? (top - 4 - y) * 1.2 : 0); return dx > half ? null : [(x - cx) / pw * 0.8, y < top - 4 ? -0.8 : -0.1, 0.7]; }, peci, NP.HAT);
      c.line(cx - pw + 1, top + 5, cx + pw - 1, top + 5, [22, 18, 24]);
      c.line(cx - pw + 3, top - 5, cx - 3, top - 5, [110, 104, 118]);
      c.line(cx - pw + 1, top - 3, cx - pw + 1, top + 3, [74, 68, 82]);
    }
    if (F) c.outline(NP.HAT, [18, 14, 20]);
  }
  if (B) c.outline(NP.BACK, npcMix(ramp[0], [10, 6, 10], 0.5));
  else c.outline(NP.HAIR, npcMix(ramp[0], [10, 6, 10], 0.45), 'any');
}

// ===== Hijab =====
function npcHijabBack(c, look, h) {
  const { cx, top } = h, scarves = [1, 2, 4, 5, 6, 8, 9, 10], ramp = npcRamp(LOOK.clothColor[scarves[look.scarf % scarves.length]][0]);
  c.fill((x, y) => {
    const head = npcEllipse(cx, top + 13, 19, 21)(x, y);
    if (head) return head;
    if (y > top + 18) {
      const t = y - top - 18, half = 18 + t * 0.95 - Math.max(0, t - 14) * 0.55, dx = Math.abs(x - cx), hem = 80 - Math.pow(dx / 30, 2) * 10;
      if (dx < half && y < hem) return [(x - cx) / (half + 2) * 0.9, -0.35 + Math.min(0.5, t / 50), 0.7];
    }
    return null;
  }, ramp, NP.HIJAB);
  return ramp;
}
function npcHijabFront(c, look, h, ramp) {
  const { cx, top } = h;
  [[cx - 16, 48, cx - 12, 74], [cx + 14, 49, cx + 11, 75], [cx - 4, 56, cx + 2, 77], [cx + 22, 60, cx + 20, 72]].forEach(([a, b, d, e]) => c.line(a, b, d, e, ramp[1]));
  [[cx - 18, 46, cx - 15, 66], [cx - 24, 58, cx - 22, 70]].forEach(([a, b, d, e]) => c.line(a, b, d, e, ramp[3]));
  // Ciput (dalaman) di dahi.
  const inner = npcRamp('#5a3540');
  for (let y = top + 1; y <= top + 4; y++) for (let x = cx - 14; x <= cx + 14; x++) if (c.partAt(x, y) === NP.FACE) c.set(x, y, inner[y === top + 4 ? 1 : 2]);
  // Bros kecil.
  [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b], i) => c.dot(cx - 7 + a, 56 + b, i ? [196, 150, 70] : [255, 244, 200]));
  c.outline(NP.HIJAB, ramp[0]);
}

// ===== Baju =====
function npcClothes(c, look, h) {
  const type = LOOK.clothes[look.clothes], { cx } = h;
  let base = LOOK.clothColor[look.clothColor][0];
  if (type === 'BATIK') base = ['#8a5530', '#6c3f2a', '#3f4a66', '#7a3a2e'][look.clothColor % 4];
  const ramp = npcRamp(base);
  c.fill(npcTorso(cx, 54, 24, 66), ramp, NP.CLOTH);
  // Lipatan lengan: memisahkan lengan dari dada.
  [-1, 1].forEach(s => { for (let y = 64; y < NPC_H; y++) c.dot(cx + s * (21 + (y - 64) * 0.08), y, ramp[s < 0 ? 1 : 0]); });
  if (type === 'KAOS GARIS') {
    for (let y = 56; y < NPC_H; y++) for (let x = 0; x < NPC_W; x++) if (c.partAt(x, y) === NP.CLOTH && (y - 56) % 6 < 2) c.set(x, y, npcMix(c.get(x, y), NPC_CREAM, 0.7));
  }
  if (type === 'BATIK') {
    for (let y = 56; y < NPC_H; y++) for (let x = 0; x < NPC_W; x++) {
      if (c.partAt(x, y) !== NP.CLOTH) continue;
      const d = (x + y + 90) % 8, wv = Math.sin((x - y) * 0.7) > 0.6;
      if (d === 0) c.set(x, y, npcMix(c.get(x, y), [232, 200, 140], 0.55));
      else if (d === 1) c.set(x, y, ramp[0]);
      else if (d === 4 && wv) c.set(x, y, npcMix(c.get(x, y), [222, 176, 100], 0.6));
    }
  }
  if (type === 'JAKET') {
    // Kaos dalam terlihat di tengah, ritsleting di kedua tepi.
    const inner = npcRamp(look.clothColor === 5 ? '#3a3840' : '#ece4d4');
    c.fill((x, y) => (y >= 55 && Math.abs(x - cx) < 4 + (y - 55) * 0.22 ? [(x - cx) / 10, 0, 0.8] : null), inner, NP.CLOTH);
    [-1, 1].forEach(s => { for (let y = 56; y < NPC_H; y++) { const x = cx + s * (4 + (y - 55) * 0.22); c.dot(x, y, ramp[0]); c.dot(x + s, y, (y & 1) ? [190, 186, 180] : ramp[1]); } });
  }
  if (type === 'KEMEJA' || type === 'BAJU MELAYU') {
    c.line(cx, 58, cx, NPC_H, ramp[1]);
    for (let y = 61; y < NPC_H; y += 6) { c.dot(cx - 1, y, NPC_CREAM); c.dot(cx - 1, y + 1, ramp[1]); }
  }
  if (type === 'KEMEJA') { // Saku dada.
    c.line(cx - 17, 66, cx - 10, 66, ramp[1]); c.line(cx - 17, 66, cx - 17, 73, ramp[1]); c.line(cx - 10, 66, cx - 10, 73, ramp[1]); c.line(cx - 16, 73, cx - 11, 73, ramp[1]); c.line(cx - 16, 67, cx - 11, 67, ramp[3]);
  }
  return ramp;
}
function npcCollar(c, look, h, ramp) {
  const type = LOOK.clothes[look.clothes], { cx } = h;
  if (type === 'KEMEJA' || type === 'BATIK') {
    const cr = npcRamp(type === 'BATIK' ? npcMix(ramp[2], [40, 20, 20], 0.25) : npcMix(ramp[2], [255, 250, 240], 0.25));
    c.fill((x, y) => (y >= 53 && y <= 60 && Math.abs(x - cx) <= 11 - (y - 53) * 1.1 && Math.abs(x - cx) >= 1 + (y - 53) * 0.2 ? [x < cx ? -0.6 : 0.6, -0.3, 0.7] : null), cr, NP.COLLAR);
    c.outline(NP.COLLAR, cr[0], 'any');
  } else if (type === 'BAJU MELAYU') {
    const cr = npcRamp(ramp[2]);
    c.fill((x, y) => (y >= 52 && y <= 56 && Math.abs(x - cx) <= 7.5 ? [(x - cx) / 8, -0.2, 0.7] : null), cr, NP.COLLAR, 0.1);
    c.outline(NP.COLLAR, cr[0], 'any');
    c.dot(cx, 55, [236, 200, 110]); c.dot(cx, 54, [255, 240, 180]);
  } else if (type === 'HOODIE') {
    c.fill((x, y) => (y >= 50 && y <= 60 && Math.abs(x - cx) < 17 - (y - 50) * 0.4 && Math.abs(x - cx) > 5 + Math.max(0, y - 56) ? [(x - cx) / 17, -0.4, 0.6] : null), ramp, NP.COLLAR, 0.1);
    c.outline(NP.COLLAR, ramp[0], 'any');
    c.line(cx - 4, 58, cx - 5, 70, NPC_CREAM); c.line(cx + 4, 58, cx + 5, 71, NPC_CREAM);
    c.dot(cx - 5, 71, [180, 170, 150]); c.dot(cx + 5, 72, [180, 170, 150]);
  } else if (type === 'JAKET') {
    [-1, 1].forEach(s => c.fill((x, y) => (y >= 49 && y <= 57 && (x - cx) * s >= 6 && (x - cx) * s <= 11 - (y - 49) * 0.3 ? [s * 0.7, -0.3, 0.6] : null), ramp, NP.COLLAR, 0.08));
    c.outline(NP.COLLAR, ramp[0], 'any');
  } else {
    // Kerah bulat kaos: rusuk terang lalu bayangan.
    for (let y = 54; y < 62; y++) for (let x = cx - 9; x <= cx + 9; x++) {
      if (c.partAt(x, y) !== NP.CLOTH) continue;
      if (c.partAt(x, y - 1) === NP.NECK) c.set(x, y, ramp[3]); else if (c.partAt(x, y - 2) === NP.NECK) c.set(x, y, ramp[1]);
    }
  }
}

// ===== Wajah =====
function npcFace(c, look, h, skin) {
  const { cx, eyeY: ey } = h, eye = LOOK.eyes[look.eyes], mouth = LOOK.mouth[look.mouth], nose = LOOK.nose[look.nose];
  const fem = NPC_FEMININE.includes(LOOK.hair[look.hair]), hc = LOOK.hairColor[look.hairColor];
  const brow = LOOK.hair[look.hair] === 'HIJAB' ? [70, 40, 36] : npcMix(npcHex(hc[0]), [20, 12, 16], 0.25);
  const ink = NPC_INK, white = [250, 244, 236], iris = [[70, 42, 30], [92, 56, 38], [52, 34, 30]][look.seed % 3];
  // Alis.
  [[-1, cx - 9], [1, cx + 4]].forEach(([s, x0]) => {
    for (let i = 0; i < 5; i++) {
      let lift = i === 0 || i === 4 ? 0 : 0.5;
      if (eye === 'TAJAM') lift = s < 0 ? (i < 2 ? 1 : 0) : (i > 2 ? 1 : 0);
      if (eye === 'BESAR' || eye === 'RAMAH') lift += i > 0 && i < 4 ? 0.5 : 0;
      c.dot(x0 + i, ey - 5 - Math.round(lift), brow);
    }
    if (!fem) for (let i = 1; i < 4; i++) c.dot(x0 + i, ey - 4, brow);
  });
  // Mata.
  [[cx - 8, -1], [cx + 4, 1]].forEach(([x0, s]) => {
    if (eye === 'RAMAH') {
      c.dot(x0, ey + 1, ink); c.dot(x0 + 1, ey, ink); c.dot(x0 + 2, ey, ink); c.dot(x0 + 3, ey, ink); c.dot(x0 + 4, ey + 1, ink);
      c.dot(x0 + 1, ey + 2, skin[1]); c.dot(x0 + 3, ey + 2, skin[1]);
      return;
    }
    const hgt = eye === 'SIPIT' ? 2 : eye === 'BESAR' ? 4 : 3, oy = eye === 'BESAR' ? -1 : 0;
    c.rect(x0, ey + oy, 5, hgt, white);
    c.rect(x0 + 1, ey + oy, 3, hgt, iris); c.rect(x0 + 2, ey + oy + 1, 1, hgt - 1, [24, 14, 16]);
    c.dot(x0 + 1, ey + oy, [255, 255, 255]);
    if (eye === 'BESAR') c.dot(x0 + 3, ey + oy + 2, [210, 200, 196]);
    for (let i = -1; i <= 5; i++) c.dot(x0 + i, ey + oy - 1, i === -1 || i === 5 ? (fem ? ink : skin[1]) : ink);
    if (fem) c.dot(s < 0 ? x0 - 1 : x0 + 5, ey + oy - 2, ink);
    if (eye === 'TAJAM') c.dot(s < 0 ? x0 + 4 : x0, ey, ink);
    if (eye === 'MENGANTUK') { c.rect(x0, ey, 5, 1, skin[1]); c.line(x0, ey - 1, x0 + 4, ey - 1, skin[0]); c.line(x0 + 1, ey, x0 + 3, ey, ink); }
    if (eye === 'SIPIT') c.line(x0 - 1, ey - 2, x0 + 5, ey - 2, skin[1]);
    c.dot(x0 + 1, ey + oy + hgt, skin[1]); c.dot(x0 + 3, ey + oy + hgt, skin[1]);
  });
  // Hidung: bayangan di sisi kanan karena lampu dari kiri.
  const ny = ey + 4, wide = nose === 'LEBAR' ? 1 : 0;
  if (nose === 'MANCUNG') { c.line(cx, ny - 2, cx, ny + 1, skin[3]); c.line(cx + 1, ny - 2, cx + 1, ny + 2, skin[1]); }
  else { c.dot(cx + 1, ny, skin[1]); c.dot(cx + 1, ny + 1, skin[1]); c.dot(cx - 1, ny + 1, skin[3]); }
  c.dot(cx - 1 - wide, ny + 3, skin[0]); c.dot(cx + 2 + wide, ny + 3, skin[0]);
  if (nose !== 'KECIL') { c.dot(cx, ny + 3, skin[1]); c.dot(cx + 1, ny + 3, skin[1]); }
  if (nose === 'SEGITIGA') c.dot(cx + 2, ny + 2, skin[1]);
  if (nose === 'BULAT') { c.dot(cx, ny + 2, skin[4]); c.dot(cx + 1, ny + 2, skin[3]); }
  // Pipi merona.
  if (look.skin < 4 || fem) [[cx - 10, ey + 5], [cx + 6, ey + 5]].forEach(([x, y]) => { for (let i = 0; i < 4; i++) { c.blend(x + i, y, [226, 104, 96], fem ? 0.34 : 0.22); c.blend(x + i, y + 1, [226, 104, 96], fem ? 0.18 : 0.1); } });
  // Mulut.
  const my = ey + 10, lip = look.skin > 3 ? [92, 40, 38] : fem ? [170, 72, 70] : [140, 64, 56], lipLite = npcMix(lip, [240, 170, 160], 0.45), deep = [70, 28, 30];
  if (mouth === 'TERTAWA') {
    c.line(cx - 4, my, cx + 4, my, deep); c.dot(cx - 5, my - 1, deep); c.dot(cx + 5, my - 1, deep);
    c.rect(cx - 3, my + 1, 7, 2, [92, 36, 40]); c.rect(cx - 3, my + 1, 7, 1, [252, 246, 236]); c.rect(cx - 1, my + 2, 3, 1, [200, 92, 90]);
    c.line(cx - 2, my + 3, cx + 2, my + 3, skin[1]);
  } else if (mouth === 'SENYUM') {
    c.line(cx - 3, my, cx + 3, my, lip); c.dot(cx - 4, my - 1, lip); c.dot(cx + 4, my - 1, lip); c.line(cx - 2, my + 1, cx + 2, my + 1, lipLite);
  } else if (mouth === 'DATAR') {
    c.line(cx - 3, my, cx + 3, my, lip); c.line(cx - 1, my + 1, cx + 1, my + 1, lipLite);
  } else if (mouth === 'KECIL') {
    c.line(cx - 1, my, cx + 1, my, lip); c.dot(cx - 2, my - 1, lip); c.dot(cx + 2, my - 1, lip); c.dot(cx, my + 1, lipLite);
  } else if (mouth === 'MIRING') {
    c.line(cx - 3, my, cx + 2, my, lip); c.dot(cx + 3, my - 1, lip); c.dot(cx + 4, my - 2, lip); c.line(cx - 1, my + 1, cx + 1, my + 1, lipLite); c.dot(cx + 5, my - 2, skin[1]);
  } else { // BIBIR PENUH
    c.line(cx - 3, my - 1, cx + 3, my - 1, npcMix(lip, [255, 255, 255], 0.1)); c.line(cx - 4, my, cx + 4, my, deep); c.rect(cx - 3, my + 1, 7, 1, lip); c.line(cx - 1, my + 1, cx, my + 1, lipLite);
  }
  if (mouth !== 'TERTAWA') c.line(cx - 1, my + 3, cx + 1, my + 3, skin[1]);
}

// ===== Tambahan =====
function npcExtra(c, look, h) {
  const type = LOOK.extra[look.extra], { cx, eyeY: ey } = h, hc = npcRamp(LOOK.hairColor[look.hairColor][0]);
  if (type === 'JENGGOT') {
    for (let y = ey + 7; y < NPC_H; y++) for (let x = cx - 14; x <= cx + 14; x++) {
      if (c.partAt(x, y) !== NP.FACE) continue;
      const dx = x - cx;
      if (Math.abs(dx) < 5 && y >= ey + 9 && y <= ey + 12) continue;
      const dense = Math.min(1, (y - ey - 7) / 5) * (Math.abs(dx) > 9 ? 0.75 : 1);
      if ((x * 3 + y * 5) % 7 < 7 * dense) c.set(x, y, (x + y) % 3 ? hc[1] : hc[2]);
    }
  }
  if (type === 'KUMIS' || type === 'JENGGOT') {
    for (let i = -5; i <= 5; i++) { c.dot(cx + i, ey + 8 + (Math.abs(i) > 3 ? 1 : 0), i % 2 ? hc[2] : hc[1]); if (Math.abs(i) < 4) c.dot(cx + i, ey + 7, hc[i < 0 ? 3 : 1]); }
  }
  if (type === 'HEADPHONE') {
    const hp = npcRamp('#4a4a54'), pad = npcRamp(['#e0683a', '#3d8a8a', '#d9d3c8'][look.seed % 3]);
    for (let a = 0.15; a < Math.PI - 0.15; a += 0.02) { const x = cx + Math.cos(a) * 14, y = 53 + Math.sin(a) * 5; c.set(x, y, hp[2], NP.ACC); c.set(x, y + 1, hp[1], NP.ACC); }
    c.fill(npcEllipse(cx - 14, 55, 3.5, 4.5), pad, NP.ACC); c.fill(npcEllipse(cx + 14, 55, 3.5, 4.5), pad, NP.ACC);
    c.outline(NP.ACC, [26, 22, 30]);
  }
  if (type === 'KACAMATA') {
    const fr = NPC_FRAMES[look.seed % NPC_FRAMES.length];
    [[cx - 10, ey - 2], [cx + 2, ey - 2]].forEach(([x, y]) => {
      c.line(x + 1, y, x + 7, y, fr); c.line(x + 1, y + 5, x + 7, y + 5, fr); c.line(x, y + 1, x, y + 4, fr); c.line(x + 8, y + 1, x + 8, y + 4, fr);
      c.blend(x + 2, y + 1, [255, 255, 255], 0.5); c.blend(x + 3, y + 1, [255, 255, 255], 0.3);
    });
    c.line(cx - 2, ey - 1, cx + 1, ey - 1, fr); c.line(cx - 12, ey, cx - 10, ey, fr); c.line(cx + 10, ey, cx + 12, ey, fr);
  }
}

// ===== Rakit satu pelanggan =====
const NPC_FACES = { OVAL: [27, 32, 0.42], BULAT: [29, 31, 0.3], KOTAK: [28, 32, 0.24] };
function npcSprite(look) {
  const c = npcCanvas(), cx = 36, top = 20, [w, hh, jaw] = NPC_FACES[LOOK.face[look.face]];
  const h = { cx, top, w, eyeY: top + 15 }, skin = npcRamp(LOOK.skin[look.skin][0]), hijab = LOOK.hair[look.hair] === 'HIJAB';
  const ear = Math.floor(w / 2);
  let hijabRamp = null, cloth;
  if (hijab) {
    // Blus terang di bawah kerudung.
    cloth = npcRamp(npcMix(npcHex(LOOK.clothColor[look.clothColor][0]), [240, 230, 210], 0.55));
    c.fill(npcTorso(cx, 54, 24, 66), cloth, NP.CLOTH);
    hijabRamp = npcHijabBack(c, look, h);
  } else {
    cloth = npcClothes(c, look, h);
    npcHair(c, look, h, 'back');
    c.fill((x, y) => (y >= top + 25 && Math.abs(x - cx) < 6 && y < 56 + 2.5 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 6) ** 2)) ? [(x - cx) / 6, 0.3, 0.6] : null), skin, NP.NECK, -0.28);
    npcCollar(c, look, h, cloth);
    c.fill(npcEllipse(cx - ear - 0.5, top + 16, 3, 4.5), skin, NP.EAR); c.fill(npcEllipse(cx + ear + 0.5, top + 16, 3, 4.5), skin, NP.EAR);
  }
  c.fill(npcHead(cx, top + 1, w, hh, jaw), skin, NP.FACE, 0.1);
  if (!hijab) { c.outline(NP.EAR, skin[0]); c.dot(cx - ear - 1, top + 16, skin[1]); c.dot(cx + ear + 1, top + 16, skin[0]); c.outline(NP.NECK, skin[0]); }
  c.outline(NP.FACE, skin[0], hijab ? 'any' : 'bg');
  if (!hijab) for (let x = cx - 4; x <= cx + 4; x++) if (c.partAt(x, top + 31) === NP.NECK) c.dot(x, top + 31, skin[0]);
  if (hijab) npcHijabFront(c, look, h, hijabRamp);
  npcFace(c, look, h, skin);
  if (!hijab) npcHair(c, look, h, 'front');
  npcExtra(c, look, h);
  c.outline(NP.CLOTH, cloth[0]);
  return c.toCanvas();
}

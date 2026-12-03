// Art bersama untuk ruangan dapur: cahaya, lampu, sisi depan, dan makanan.

const place = (g, art, dx = 0, dy = 0) => { g.save(); g.translate(dx, dy); art(g); g.restore(); };

function applyLight(g, lamps, extra = []) {
  const img = g.getImageData(0, 0, 640, 360), d = img.data;
  const fall = (x, y, lx, ly, r, a) => a / (1 + ((x - lx) ** 2 + ((y - ly) * 0.9) ** 2) / (r * r));
  for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) {
    const i = (y * 640 + x) * 4;
    if (!d[i + 3]) continue;
    let L = 0;
    for (const [lx, ly] of lamps) L += fall(x, y, lx, ly, 145, 0.92);
    for (const [lx, ly, r, a] of extra) L += fall(x, y, lx, ly, r, a);
    L *= Math.max(0.28, 1 - 0.62 * ((x - 320) / 320) ** 2 - 0.34 * (Math.max(0, y - 190) / 170) ** 2 - 0.3 * (Math.max(0, 70 - y) / 70) ** 2);
    const q = Math.floor(L * 11 + BAYER[y & 3][x & 3] / 16) / 11;
    d[i] = Math.min(255, d[i] * (0.3 + q * 1.1));
    d[i + 1] = Math.min(255, d[i + 1] * (0.27 + q * 0.92));
    d[i + 2] = Math.min(255, d[i + 2] * (0.37 + q * 0.62));
  }
  g.putImageData(img, 0, 0);
}

function pendant(g, x, y) {
  px(g, x, 0, 1, y - 14, '#17121a');
  px(g, x - 3, y - 15, 7, 5, '#2b2529');
  poly(g, [[x - 7, y - 11], [x + 8, y - 11], [x + 25, y + 5], [x - 24, y + 5]], '#2f4139');
  poly(g, [[x - 7, y - 11], [x - 1, y - 11], [x - 9, y + 5], [x - 24, y + 5]], '#4f6a5a');
  poly(g, [[x + 3, y - 11], [x + 8, y - 11], [x + 25, y + 5], [x + 13, y + 5]], '#1e2c28');
  px(g, x - 24, y + 5, 50, 2, '#c7a776');
  ell(g, x, y + 9, 10, 4, '#ffd98f'); ell(g, x, y + 9, 6, 2, '#fff5cf');
}

function glowLayer(lights) {
  return layer(640, 260, g => {
    for (let y = 0; y < 260; y++) for (let x = 0; x < 640; x++) {
      let v = 0;
      for (const [lx, ly, r] of lights) v = Math.max(v, 1 - Math.hypot(x - lx, (y - ly) * 1.1) / r);
      if (v > 0 && v * 0.62 > (BAYER[y & 3][x & 3] + 1) / 17) px(g, x, y, 1, 1, v > 0.72 ? '#8a5a2c' : '#4a2c1e');
    }
  });
}

function woodShelf(g, x, y, w) {
  px(g, x, y, w, 4, '#7c5338'); px(g, x, y, w, 1, '#a57a54'); px(g, x, y + 4, w, 2, '#2c1d1b');
  px(g, x + 8, y + 5, 3, 7, '#3d281f'); px(g, x + w - 11, y + 5, 3, 7, '#3d281f');
}

function paintCabinetBank(g, x0, x1) {
  const count = 1, width = x1 - x0;
  for (let i = 0; i < count; i++) {
    const x = Math.round(x0 + i * width), w = Math.round(width);
    px(g, x + 3, 278, w - 6, 17, '#3f5a4e'); px(g, x + 3, 278, w - 6, 1, '#5d7a68'); px(g, x + 3, 294, w - 6, 1, '#2a3f35');
    px(g, x + (w >> 1) - 14, 284, 28, 3, '#1f2d27'); px(g, x + (w >> 1) - 14, 284, 28, 2, '#c29a5c'); px(g, x + (w >> 1) - 12, 284, 8, 1, '#ecd08f');
    const door = (w - 8) >> 1;
    [x + 3, x + 5 + door].forEach((dx, side) => {
      px(g, dx, 298, door, 62, '#3f5a4e'); px(g, dx, 298, door, 1, '#5d7a68');
      px(g, dx + 6, 304, door - 12, 56, '#32493f'); px(g, dx + 6, 304, door - 12, 1, '#26382f'); px(g, dx + 6, 305, 1, 55, '#26382f');
      px(g, side ? dx + 3 : dx + door - 6, 328, 3, 7, '#c29a5c');
    });
  }
}

// Meja tengah dipangkas: bibir depan naik ke y 264, sisa ruang dipakai laci uang yang lebih dalam.
function paintFrontBase(g) {
  px(g, 0, 264, 640, 3, '#b08660'); px(g, 0, 267, 640, 6, '#664230'); px(g, 0, 273, 640, 2, '#1c1416');
  px(g, 0, 275, 640, 85, '#26382f');
  paintCabinetBank(g, 0, 320);
  paintCabinetBank(g, 320, 640);
  px(g, 319, 275, 2, 85, '#1c2a24');
}

// Papan saji: lempeng slate hijau gelap berbingkai kuningan, sedikit mengilap di tepi belakang.
// Lingkaran tipis di tengah menandai tempat piring (tanpa kotak-kotak, tanpa warna permen).
function paintServingMat(g) {
  shadow(g, 320, 262, 96, 4, 0.42);
  const top = 224, bottom = 259, LEFT_TOP = 241, RIGHT_TOP = 399;
  for (let y = top; y < bottom; y++) {
    const k = (y - top) / (bottom - top - 1), l = Math.round(LEFT_TOP - k * 8), r = Math.round(RIGHT_TOP + k * 8);
    const inset = y === top || y === bottom - 1 ? 2 : y === top + 1 || y === bottom - 2 ? 1 : 0;
    for (let x = l + inset; x <= r - inset; x++) {
      const u = (x - l) / (r - l), edge = Math.min(u, 1 - u), rowE = Math.min(y - top, bottom - 1 - y);
      let c;
      if (edge < 0.016 || rowE < 1) c = rowE < 1 && y === top ? '#e8c878' : '#a8803a';          // bingkai kuningan
      else if (edge < 0.03 || rowE < 2) c = '#1d2a24';                                          // alur gelap di dalam bingkai
      else {
        // Muka slate: lebih terang di belakang, ada butiran halus dan goresan tipis.
        const base = mixHexMat('#41584f', '#2d3f38', k);
        const grain = noise(x * 1.7, y * 2.3), streak = noise(Math.floor(x / 9), y * 0.35);
        c = grain > 0.95 ? mixHexMat(base, '#5f7a6f', 0.35) : grain < 0.04 ? mixHexMat(base, '#1d2a24', 0.35) : base;
        if (streak > 0.8) c = mixHexMat(c, '#4c6358', 0.35);
      }
      px(g, x, y, 1, 1, c);
    }
  }
  // Sisi tebal papan di depan, supaya terlihat punya ketebalan.
  for (let x = 233; x <= 407; x++) { px(g, x, bottom, 1, 1, '#141c18'); if (x > 234 && x < 406) px(g, x, bottom - 1, 1, 1, '#8e6a2c'); }
  // Pantulan lampu: pita diagonal samar.
  g.globalAlpha = 0.09; poly(g, [[262, 226], [284, 226], [262, 256], [248, 256]], '#ffffff'); poly(g, [[300, 226], [308, 226], [286, 256], [278, 256]], '#ffffff'); g.globalAlpha = 1;
  // Tanda tempat piring: cincin tipis berukir dan dasar cekung yang sedikit lebih gelap.
  g.globalAlpha = 0.28; ell(g, 320, 242, 37, 10, '#101814'); g.globalAlpha = 1;
  g.globalAlpha = 0.5; ell(g, 320, 242, 33, 8, '#26372f'); g.globalAlpha = 1;
  for (let a = 0; a < 6.28; a += 0.02) {
    const x = 320 + Math.cos(a) * 36, y = 242 + Math.sin(a) * 9.4;
    px(g, x, y, 1, 1, Math.sin(a) < 0 ? '#6c8a7c' : '#16221c');
  }
  for (let a = 0; a < 6.28; a += 0.05) px(g, 320 + Math.cos(a) * 33, 242 + Math.sin(a) * 8.2, 1, 1, Math.sin(a) < 0 ? '#16221c' : '#5a7669');
  // Empat paku kuningan di sudut.
  [[247, 228], [393, 228], [243, 254], [397, 254]].forEach(([x, y]) => { px(g, x, y, 2, 2, '#8e6a2c'); px(g, x, y, 1, 1, '#f0d68a'); });
}
const mixHexMat = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * t).toString(16).padStart(2, '0')).join(''); };

// Buku resep: sampul kulit merah tua berhias emas dan lambang matahari terbenam, sama dengan buku tamu kos.
// Tertutup di tengah meja (paintRecipeBook); versi terbuka saat diklik memakai paintOpenRecipeBook.
const BK = { ink: '#1b0b0d', leather: '#5b2326', leatherDark: '#3a1315', speck1: '#4a1a1e', speck2: '#6e2c2d', gold: '#c9a24a', goldHi: '#f1d98c', goldLo: '#8a6a2a', sun1: '#d8574a', sun2: '#e8a05a', sun3: '#f6d28a', sunDark: '#7a2e28', ribbon: '#a8322a' };
function bkRR(g, x, y, w, h, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let j = 0; j < h; j++) {
    const d = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
    const inset = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
    px(g, x + inset, y + j, w - inset * 2, 1, c);
  }
}
const bkAlpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
// Sampul depan dilihat dari atas (datar), spine di kiri.
function paintBookCoverFlat(q, W, D) {
  bkRR(q, 0, 0, W, D, 3, BK.ink); bkRR(q, 1, 1, W - 2, D - 2, 2, BK.leather);
  for (let i = 0; i < 260; i++) px(q, 2 + noise(i, 2.3) * (W - 4), 2 + noise(i, 6.7) * (D - 4), 1, 1, i % 2 ? BK.speck1 : BK.speck2);
  px(q, 0, 1, 9, D - 2, BK.leatherDark); px(q, 8, 0, 1, D, BK.ink); bkAlpha(q, 0.7, () => px(q, 9, 3, 1, D - 6, '#8a3a36'));
  [5, 12, 19].forEach(y => { px(q, 0, y, 8, 2, BK.gold); px(q, 0, y, 8, 1, BK.goldHi); });
  const x0 = 13, x1 = W - 4, y0 = 3, y1 = D - 4;
  [[x0, y0, x1 - x0 + 1, y1 - y0 + 1, BK.gold], [x0 + 2, y0 + 2, x1 - x0 - 3, y1 - y0 - 3, BK.goldLo]].forEach(([x, y, w, h, c]) => { px(q, x, y, w, 1, c); px(q, x, y + h - 1, w, 1, c); px(q, x, y, 1, h, c); px(q, x + w - 1, y, 1, h, c); });
  [[x0 + 1, y0 + 1], [x1 - 2, y0 + 1], [x0 + 1, y1 - 2], [x1 - 2, y1 - 2]].forEach(([x, y]) => px(q, x, y, 1, 1, BK.goldHi));
  const cx = Math.round(9 + (W - 9) / 2), pw = textW('BUKU RESEP') + 8, px0 = cx - Math.round(pw / 2);
  // Lambang matahari terbenam (setengah lingkaran) di bawah plat nama.
  q.save(); q.beginPath(); q.rect(0, 0, W, 23); q.clip();
  ell(q, cx, 23, 6, 6, BK.ink); ell(q, cx, 23, 5, 5, BK.sunDark); ell(q, cx, 23, 4, 4, BK.sun1); ell(q, cx, 23, 3, 3, BK.sun2); ell(q, cx, 23, 1, 1, BK.sun3);
  q.restore();
  px(q, x0 + 3, y1, x1 - x0 - 5, 1, BK.gold);
  // Plat nama emas.
  bkRR(q, px0, 5, pw, 11, 2, BK.ink); bkRR(q, px0 + 1, 6, pw - 2, 9, 1, BK.gold); px(q, px0 + 2, 7, pw - 4, 7, '#2a1214');
  txtC(q, 'BUKU RESEP', cx, 8, '#e8c872');
}
// Buku tertutup di tengah meja tengah (tampilan DEPAN): dilihat miring dari depan, spine di kiri, ujung pita merah menyembul di kanan.
function paintRecipeBook(g) {
  const CX = 320, W = 84, D = 28, Y0 = 225, BACK = 72, FW = 86;
  const cover = layer(W, D, q => paintBookCoverFlat(q, W, D));
  shadow(g, CX, Y0 + D + 7, 49, 3, 0.4);
  g.save(); g.imageSmoothingEnabled = false;
  for (let j = 0; j < D; j++) {
    const k = j / (D - 1), w = Math.round(BACK + (FW - BACK) * k), l = Math.round(CX - w / 2);
    g.drawImage(cover, 0, j, W, 1, l, Y0 + j, w, 1);
    px(g, l - 1, Y0 + j, 1, 1, BK.ink); px(g, l + w, Y0 + j, 1, 1, BK.ink);
  }
  g.restore();
  px(g, CX - BACK / 2, Y0 - 1, BACK, 1, BK.ink);
  bkAlpha(g, 0.1, () => poly(g, [[300, Y0 + 1], [316, Y0 + 1], [304, Y0 + D - 2], [288, Y0 + D - 2]], '#ffffff'));
  // Sisi depan yang tebal: sampul atas, tumpukan halaman, sampul bawah.
  const fl = CX - FW / 2, fy = Y0 + D;
  for (let r = 0; r < 8; r++) {
    for (let x = 0; x < FW; x++) {
      const spine = x < 9;
      let c;
      if (r === 0) c = spine ? '#5a2a2a' : '#8a3a36';
      else if (r === 1) c = BK.leather;
      else if (r < 6) c = spine ? BK.leatherDark : (r % 2 ? '#bfae88' : '#ebe0c4');
      else if (r === 6) c = BK.leatherDark;
      else c = BK.ink;
      px(g, fl + x, fy + r, 1, 1, c);
    }
    px(g, fl - 1, fy + r, 1, 1, BK.ink); px(g, fl + FW, fy + r, 1, 1, BK.ink);
  }
  bkAlpha(g, 0.2, () => px(g, fl + 44, fy + 2, 40, 4, '#120a08'));
  // Ujung pita pembatas merah yang menyembul di sisi kanan.
  const rx = fl + FW + 1;
  px(g, rx, fy - 7, 9, 3, BK.ink); px(g, rx, fy - 7, 8, 2, BK.ribbon); px(g, rx, fy - 7, 8, 1, '#d8574a'); px(g, rx + 8, fy - 6, 1, 1, BK.ink);
}
// Buku terbuka (saat diklik): kerangka kulit merah dengan halaman krem, tumpukan kertas, bayangan lipatan, dan pita merah.
// Area halaman: x 172-468, y 72-286 di layar 640 x 360. Isi daftar resep digambar terpisah di cooking.js.
function paintOpenRecipeBook(q) {
  const C = { x: 160, y: 62, w: 320, h: 236 }, SP = 320, L = { x: 172, y: 72, w: 148, h: 214 }, R = { x: 320, y: 72, w: 148, h: 214 };
  bkAlpha(q, 0.34, () => bkRR(q, C.x + 5, C.y + 7, C.w, C.h, 8, '#050303'));
  bkRR(q, C.x, C.y, C.w, C.h, 7, BK.ink); bkRR(q, C.x + 1, C.y + 1, C.w - 2, C.h - 2, 6, BK.leather);
  for (let i = 0; i < 900; i++) px(q, C.x + 2 + noise(i, 2.3) * (C.w - 4), C.y + 2 + noise(i, 6.7) * (C.h - 4), 1, 1, i % 2 ? BK.speck1 : BK.speck2);
  bkAlpha(q, 0.6, () => { px(q, C.x + 6, C.y + 1, C.w - 12, 1, '#8a3a36'); px(q, C.x + 1, C.y + 6, 1, C.h - 12, '#7a3230'); });
  // Tumpukan halaman di sisi dan di bawah.
  [[L.x - 3, L.y + 2, 3, L.h - 2], [R.x + R.w, R.y + 2, 3, R.h - 2]].forEach(([x, y, w, h]) => { px(q, x, y, w, h, '#bfae88'); px(q, x + (x < SP ? 1 : 0), y, 1, h, '#ebe0c4'); });
  for (let i = 0; i < 5; i++) px(q, L.x - 3, L.y + L.h + i, L.w + R.w + 6, 1, i % 2 ? '#bfae88' : '#ebe0c4');
  px(q, L.x, L.y, L.w, L.h, '#f2e8cf'); px(q, R.x, R.y, R.w, R.h, '#f5ecd6');
  for (let i = 0; i < 700; i++) { const x = L.x + noise(i, 1.1) * (L.w + R.w), y = L.y + noise(i, 4.4) * L.h; bkAlpha(q, 0.3, () => px(q, x, y, 1, 1, i % 3 ? '#d3c4a0' : '#e8dcc0')); }
  px(q, L.x, L.y, L.w, 1, '#fffaf0'); px(q, R.x, R.y, R.w, 1, '#fffaf0');
  // Lengkung halaman di lipatan.
  for (let d = 0; d < 16; d++) { const a = 0.34 * (1 - d / 16) ** 2; bkAlpha(q, a, () => { px(q, SP - 1 - d, L.y, 1, L.h, '#5a4a30'); px(q, SP + d, R.y, 1, R.h, '#5a4a30'); }); }
  bkAlpha(q, 0.7, () => px(q, SP - 1, L.y, 2, L.h, '#4a3a24'));
  // Pita pembatas merah yang menjuntai keluar dari bawah buku.
  const ry = L.y + L.h + 4;
  px(q, SP - 3, ry, 7, 20, '#6a1b18'); px(q, SP - 2, ry, 5, 20, BK.ribbon); px(q, SP - 2, ry, 1, 20, '#d8574a'); px(q, SP + 1, ry, 1, 20, '#7a2420');
  poly(q, [[SP - 3, ry + 20], [SP + 4, ry + 20], [SP + 4, ry + 27], [SP, ry + 23], [SP - 3, ry + 27]], BK.ribbon);
}

// =====================================================================
//  KALENDER MEJA: kalender kecil di meja tengah + lembar besar saat diklik
// =====================================================================
const calRp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
const CAL_RED = '#d9382c';
const DAY_NAMES = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU'];
const DAY_ABBR = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];
const MOON_NAMES = ['SABIT MUDA', 'SABIT', 'SEPARUH', 'CEMBUNG', 'PURNAMA', 'CEMBUNG', 'SEPARUH', 'SABIT TUA'];
const FULL_MOON = 4;                       // (hari - 1) % 8 === 4, sama dengan bulan di langit (world.js)
const calPageOf = day => Math.floor((day - 1) / 28);

// Bulan dengan algoritma yang sama dengan World.drawSky: piringan bayangan menutupi sebagian bulan.
function paintMoonDisc(g, cx, cy, r, cycle, c) {
  const off = cycle <= 4 ? cycle / 4 : (8 - cycle) / 4;
  const sx = off < 1 ? (cycle <= 4 ? -1 : 1) * r * (0.35 + off * 1.5) : 999;
  const lit = (x, y) => (x * x + y * y <= (r + 0.35) ** 2) && !((x - sx) ** 2 + y * y <= r * r);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (x * x + y * y > (r + 0.35) ** 2) continue;
    if (!lit(x, y)) { if (c.dark) px(g, cx + x, cy + y, 1, 1, c.dark); continue; }
    px(g, cx + x, cy + y, 1, 1, x * x + y * y > (r - 1.1) ** 2 ? c.rim : c.lit);
  }
  if (c.crater) [[-0.4, -0.3, 2], [0.3, 0.35, 2], [0.5, -0.55, 1]].forEach(([a, b, s]) => {
    const x = Math.round(a * r), y = Math.round(b * r);
    if (lit(x, y) && lit(x + s - 1, y + s - 1)) px(g, cx + x, cy + y, s, s, c.crater);
  });
}
const MOON_SMALL = { lit: '#f6e9c0', rim: '#d9c88f', dark: '#7a2420' };
const MOON_TINY = { lit: '#f6e9c0', rim: '#d9c88f', dark: '#46537c' };
const MOON_BIG = { lit: '#f3e8c2', rim: '#d8c98f', dark: '#33406a', crater: '#cfc29a' };

// Sprite 48 x 42 (dulu 44 x 40). Dipakai dengan cache per hari di ambient.js (drawDeskCalendar).
// Letak kalender di meja tengah: sisi KIRI, di sela alas piring pelanggan 1 dan 2 (x 183 sampai 229), dan SEJAJAR dengan toples tip:
// alas kayunya satu garis dengan dasar kaca toples dan bayangan keduanya jatuh di baris yang sama (y 207; sprite toples 52 x 62 di y 149).
// Gambar, area ketuk (SPOTS), dan penghalang barang semuanya membaca DESK_CAL.
const DESK_CAL = { x: 182, y: 167, w: 48, h: 42 };
// due = hari jatuh tempo hutang (0 kalau tidak ada). Aturan penanda hutang SAMA dengan versi lama:
//  - jatuh tempo di pekan ini: kotak hari itu dilingkari merah
//  - jatuh tempo hari ke-1 atau ke-2 pekan depan: pita merah bernomor 1 atau 2 di tepi kanan kertas
function paintDeskCalendar(q, day, due) {
  const RED = CAL_RED;
  // bayangan, kaki, dan alas kayu berskrup kuningan
  bkAlpha(q, 0.34, () => ell(q, 24, 39, 23, 2, '#120a08'));
  px(q, 3, 38, 4, 2, '#2c1d1b'); px(q, 41, 38, 4, 2, '#2c1d1b');
  px(q, 1, 32, 46, 6, '#4a2c1f'); px(q, 1, 32, 46, 1, '#a57a54'); px(q, 1, 33, 46, 1, '#82593c');
  px(q, 1, 37, 46, 1, '#2c1d1b'); px(q, 1, 34, 1, 3, '#5f3d2c'); px(q, 46, 34, 1, 3, '#2c1d1b');
  for (let x = 4; x < 45; x += 5) px(q, x, 35, 3, 1, '#3d281f');
  [[4, 34], [43, 34]].forEach(([x, y]) => { px(q, x, y, 2, 2, '#8e6a32'); px(q, x, y, 1, 1, '#f3d891'); });
  // kartu: tepi, kertas, bayangan sisi kanan dan lipatan bawah
  px(q, 4, 3, 40, 30, '#b9a883'); px(q, 5, 4, 38, 28, '#f4ebd2');
  for (let i = 0; i < 34; i++) { const x = 5 + Math.floor(noise(i, 2.1) * 38), y = 13 + Math.floor(noise(i, 5.7) * 19); px(q, x, y, 1, 1, i % 2 ? '#eadfc0' : '#fbf5e2'); }
  px(q, 42, 13, 1, 19, '#e4d7b6'); px(q, 5, 31, 38, 1, '#dccfab'); px(q, 5, 32, 38, 1, '#bfae88');
  // kepala merah: "HARI KE" dan ikon fase bulan
  px(q, 5, 4, 38, 9, '#a8322a'); px(q, 5, 4, 38, 1, '#d8574a'); px(q, 5, 12, 38, 1, '#6a1b18'); px(q, 5, 13, 38, 1, '#e0b86a');
  txt(q, 'HARI', 9, 6, '#f7ecd1');
  ell(q, 39, 8, 4, 4, '#6a1b18'); paintMoonDisc(q, 39, 8, 3, (day - 1) % 8, MOON_SMALL);
  // angka hari, bertimbul
  const t = String(day), sc = textW(t, 2) <= 34 ? 2 : 1, ty = sc === 2 ? 15 : 18;
  txtC(q, t, 25, ty + 1, '#d6c8a2', sc); txtC(q, t, 24, ty, '#3a2822', sc);
  // strip 7 hari: lewat pudar, hari ini emas, sisanya krem
  const idx = (day - 1) % 7, weekStart = day - idx;
  for (let i = 0; i < 7; i++) {
    const x = 7 + i * 5;
    if (i < idx) { px(q, x, 27, 4, 4, '#cdbd96'); px(q, x, 27, 4, 1, '#bfae88'); }
    else if (i === idx) { px(q, x, 27, 4, 4, '#3a2822'); px(q, x + 1, 28, 2, 2, '#e8b45a'); px(q, x + 1, 28, 1, 1, '#fff0b8'); }
    else { px(q, x, 27, 4, 4, '#e2d5b3'); px(q, x + 1, 28, 2, 2, '#efe5c8'); }
  }
  // spiral logam
  for (let i = 0; i < 7; i++) { const x = 6 + i * 6; px(q, x, 3, 2, 2, '#2c2a30'); px(q, x, 0, 2, 4, '#9a9ca3'); px(q, x, 0, 2, 1, '#e5e7ea'); px(q, x + 1, 1, 1, 3, '#7b7d85'); }
  if (!due) return;
  if (due >= weekStart && due <= weekStart + 6) {
    const x = 7 + (due - weekStart) * 5;
    px(q, x, 26, 4, 1, RED); px(q, x, 31, 4, 1, RED); px(q, x - 1, 27, 1, 4, RED); px(q, x + 4, 27, 1, 4, RED);
  } else if (due === weekStart + 7 || due === weekStart + 8) {
    poly(q, [[41, 17], [48, 17], [48, 29], [44.5, 26], [41, 29]], RED);
    px(q, 41, 17, 1, 11, '#ee6a5a'); px(q, 47, 17, 1, 12, '#8f1f17');
    txt(q, String(due - weekStart - 6), 43, 20, '#fff5df');
  }
}

// ---------------------------------------------------------------------
//  LEMBAR BESAR (dibuka saat kalender diklik). Kanvas 640 x 360, tata letak:
// ---------------------------------------------------------------------
const CAL_L = {
  board: { x: 130, y: 32, w: 380, h: 296 },
  paper: { x: 140, y: 46, w: 360, h: 272 },
  band: { x: 140, y: 52, w: 360, h: 34 },
  prev: { x: 148, y: 59, w: 20, h: 20 }, next: { x: 472, y: 59, w: 20, h: 20 },
  gx: 290, gy: 107, cw: 28, ch: 28, gap: 1,
  jump: { x: 156, y: 232, w: 102, h: 13 },
  note: { x: 148, y: 248, w: 344, h: 58 },
};
const calCellRect = i => ({ x: CAL_L.gx + (i % 7) * (CAL_L.cw + CAL_L.gap), y: CAL_L.gy + Math.floor(i / 7) * (CAL_L.ch + CAL_L.gap), w: CAL_L.cw, h: CAL_L.ch });

function paintCalBase(g) {
  const B = CAL_L.board;
  bkAlpha(g, 0.5, () => px(g, B.x + 4, B.y + 7, B.w, B.h, '#0c0810'));
  px(g, B.x, B.y, B.w, B.h, '#2c1a12'); px(g, B.x + 1, B.y + 1, B.w - 2, B.h - 2, '#5a3826');
  for (let y = B.y + 3; y < B.y + B.h - 2; y += 3) px(g, B.x + 2, y, B.w - 4, 1, noise(y, 7.3) > 0.5 ? '#4d2f20' : '#63402c');
  px(g, B.x + 1, B.y + 1, B.w - 2, 1, '#946a48'); px(g, B.x + 1, B.y + 2, B.w - 2, 1, '#7c5338');
  px(g, B.x + 1, B.y + B.h - 3, B.w - 2, 2, '#3d281f');
  [[B.x + 6, B.y + 6], [B.x + B.w - 10, B.y + 6], [B.x + 6, B.y + B.h - 10], [B.x + B.w - 10, B.y + B.h - 10]].forEach(([x, y]) => {
    px(g, x, y, 4, 4, '#6d4b22'); px(g, x, y, 3, 3, '#c9a24a'); px(g, x, y, 2, 1, '#f3d891'); px(g, x + 1, y + 1, 2, 1, '#8a6a2a');
  });
}
function paintCalRings(g) {
  for (let i = 0; i < 14; i++) {
    const cx = 164 + i * 24;
    ell(g, cx, 49, 4, 2, '#2c1d1b'); px(g, cx - 3, 48, 6, 1, '#1b1114');
    px(g, cx - 2, 36, 4, 13, '#9a9ca3'); px(g, cx - 2, 36, 1, 13, '#e5e7ea'); px(g, cx + 1, 36, 1, 13, '#5d5f66');
    px(g, cx - 1, 35, 2, 1, '#cfd1d6'); px(g, cx - 1, 36, 1, 2, '#ffffff');
  }
}

// Isi satu lembar (cache per hari, lembar, dan tanggal hutang).
function paintCalPage(g, S) {
  const { day, loan, page } = S, P = CAL_L.paper, d0 = page * 28 + 1, B = CAL_L.band, RED = CAL_RED;
  const curWk = Math.floor((day - 1) / 7);
  // kertas + serat halus + bayangan bawah
  px(g, P.x, P.y, P.w, P.h, '#b9a883'); px(g, P.x + 1, P.y + 1, P.w - 2, P.h - 2, '#f4ebd2');
  for (let i = 0; i < 520; i++) { const x = P.x + 2 + Math.floor(noise(i, 1.3) * (P.w - 4)), y = P.y + 36 + Math.floor(noise(i, 9.1) * (P.h - 40)); px(g, x, y, 1, 1, i % 2 ? '#ede2c3' : '#faf3de'); }
  px(g, P.x + 1, P.y + P.h - 3, P.w - 2, 2, '#e4d7b6');
  // kepala merah dengan judul dan subjudul
  px(g, B.x, B.y, B.w, B.h, '#a8322a'); px(g, B.x, B.y, B.w, 1, '#d8574a'); px(g, B.x, B.y + B.h - 1, B.w, 1, '#6a1b18');
  for (let x = B.x + 2; x < B.x + B.w; x += 4) px(g, x, B.y + 2, 1, B.h - 4, '#9c2d26');
  px(g, B.x, B.y + B.h, B.w, 2, '#c9a24a'); px(g, B.x, B.y + B.h, B.w, 1, '#f1d98c');
  txtC(g, 'KALENDER WARUNG', 321, 57, '#6a1b18', 2); txtC(g, 'KALENDER WARUNG', 320, 56, '#f7ecd1', 2);
  px(g, 252, 70, 58, 1, '#e0b86a'); px(g, 330, 70, 58, 1, '#e0b86a'); px(g, 319, 68, 3, 5, '#f1d98c'); px(g, 318, 69, 5, 3, '#f1d98c'); px(g, 320, 67, 1, 7, '#c9a24a');
  txtC(g, 'MINGGU ' + (page * 4 + 1) + '-' + (page * 4 + 4) + '  -  HARI ' + d0 + '-' + (d0 + 27), 320, 78, '#f1d98c');

  // ---- kolom kiri: kartu hari ini, nama hari, bulan ----
  const col = 207, idx = (day - 1) % 7;
  px(g, 148, 95, 118, 54, '#bfae88'); px(g, 149, 96, 116, 52, '#fffaf0'); px(g, 149, 96, 116, 1, '#fff'); px(g, 149, 147, 116, 1, '#eadfc0');
  txtC(g, 'HARI KE', col, 100, '#8a6a50');
  const t = String(day); let z = 5; while (z > 2 && textW(t, z) > 108) z--;
  txtC(g, t, col + 1, 113 + (5 - z) * 2 + 1, '#e2d5b3', z); txtC(g, t, col, 113 + (5 - z) * 2, '#3a2822', z);
  txtC(g, LANG === 'id' ? DAY_NAMES[idx] : dayName(idx), col, 155, idx === 6 ? '#a8322a' : '#8f3a2e', 2);
  txtC(g, 'MINGGU ' + (curWk + 1), col, 169, '#7a5a42');
  px(g, 160, 180, 94, 1, '#d6c8a2'); px(g, 160, 181, 94, 1, '#fffaf0');
  const cyc = (day - 1) % 8;
  ell(g, col, 196, 11, 11, '#c9a24a'); ell(g, col, 196, 10, 10, '#1f2a44'); paintMoonDisc(g, col, 196, 8, cyc, MOON_BIG);
  txtC(g, 'BULAN ' + MOON_NAMES[cyc], col, 211, '#5c2f28');
  const toFull = (FULL_MOON - cyc + 8) % 8;
  txtC(g, toFull === 0 ? 'PURNAMA HARI INI' : 'PURNAMA ' + toFull + ' HARI LAGI', col, 221, '#8a6a50');

  // ---- kolom kanan: judul hari + grid 4 pekan ----
  DAY_ABBR.forEach((n, i) => txtC(g, n, CAL_L.gx + i * (CAL_L.cw + CAL_L.gap) + CAL_L.cw / 2, 96, i === 6 ? '#a8322a' : '#7a5a42'));
  px(g, CAL_L.gx, 103, 7 * (CAL_L.cw + CAL_L.gap) - 1, 1, '#c9b88f');
  for (let r = 0; r < 4; r++) {
    const wk = page * 4 + r, y = CAL_L.gy + r * (CAL_L.ch + CAL_L.gap), cur = wk === curWk;
    if (cur) { px(g, 274, y - 1, 7 * (CAL_L.cw + CAL_L.gap) + 15, CAL_L.ch + 2, '#f6dfa6'); px(g, 274, y - 1, 2, CAL_L.ch + 2, '#c9783a'); }
    { const lb = pickL({ id: 'M', en: 'W', fil: 'L', ms: 'M' }) + (wk + 1); if (textWRaw(lb) <= 14) txtCRaw(g, lb, 282, y + 11, cur ? '#5c2f28' : '#a8977a'); else txtCRaw(g, String(wk + 1).slice(-3), 282, y + 11, cur ? '#5c2f28' : '#a8977a'); }   // M = Minggu, W = Week, L = Linggo
  }
  for (let i = 0; i < 28; i++) paintCalCell(g, calCellRect(i), d0 + i, S);
  // legenda
  let lx = CAL_L.gx; const ly = 229;
  const bookIcon = (x, y, a = 1) => bkAlpha(g, a, () => { px(g, x, y, 7, 6, '#7a2e28'); px(g, x + 1, y + 1, 5, 4, '#f2e8cf'); px(g, x + 3, y + 1, 1, 4, '#c9b88f'); px(g, x, y + 5, 7, 1, '#4a1a1e'); });
  bookIcon(lx, ly); txt(g, 'BUKU BARU', lx + 10, ly, '#7a5a42'); lx += 10 + textW('BUKU BARU') + 14;
  px(g, lx, ly, 7, 6, RED); px(g, lx + 1, ly + 1, 5, 4, '#fffaf0'); txt(g, 'TEMPO HUTANG', lx + 10, ly, '#7a5a42'); lx += 10 + textW('TEMPO HUTANG') + 14;
  ell(g, lx + 3, ly + 3, 4, 4, '#2b3552'); paintMoonDisc(g, lx + 3, ly + 3, 3, FULL_MOON, MOON_TINY); txt(g, 'PURNAMA', lx + 10, ly, '#7a5a42');

  // ---- kertas catatan (isinya dinamis) ----
  const N = CAL_L.note;
  px(g, N.x, N.y, N.w, N.h, '#c9b88f'); px(g, N.x + 1, N.y + 1, N.w - 2, N.h - 2, '#fffaf0');
  for (const yy of [14, 25, 36, 47]) px(g, N.x + 2, N.y + yy, N.w - 4, 1, '#e6dbbd');
  px(g, N.x + 16, N.y + 1, 1, N.h - 2, '#e7a79a');
  for (const yy of [10, 30, 50]) { ell(g, N.x + 7, N.y + yy, 2, 2, '#c9b88f'); ell(g, N.x + 7, N.y + yy, 1, 1, '#8a7a5a'); }
  // sudut kertas terlipat
  poly(g, [[484, 318], [500, 302], [500, 318]], '#d9ccaa'); poly(g, [[484, 318], [500, 302], [486, 304]], '#fffaf0');
  px(g, 485, 317, 14, 1, '#bfae88');
}

function paintCalCell(g, c, d, S) {
  const { day, loan } = S, RED = CAL_RED;
  const past = d < day, today = d === day, wk = Math.floor((d - 1) / 7), curWk = Math.floor((day - 1) / 7);
  const dueHere = !!loan && d === loan.due, startHere = !!loan && d === loan.start && !dueHere;
  const overdue = !!loan && d > loan.due && d <= day;
  const fill = today ? '#3a2822' : overdue ? '#f0d2c6' : past ? '#ece2c6' : wk === curWk ? '#fff3d2' : '#fffaf0';
  px(g, c.x, c.y, c.w, c.h, today ? '#c9a24a' : '#d3c4a0'); px(g, c.x + 1, c.y + 1, c.w - 2, c.h - 2, fill);
  if (today) { px(g, c.x + 1, c.y + 1, c.w - 2, 1, '#5c4a3e'); px(g, c.x + 2, c.y + 2, c.w - 4, 1, '#4a382f'); }
  if (past) for (let i = 0; i < c.w - 9; i++) { g.globalAlpha = 0.34; px(g, c.x + 4 + i, c.y + 4 + i, 1, 1, '#a8977a'); px(g, c.x + c.w - 5 - i, c.y + 4 + i, 1, 1, '#a8977a'); g.globalAlpha = 1; }
  const t = String(d), z = textW(t, 2) <= c.w - 5 ? 2 : 1;
  txt(g, t, c.x + 3, c.y + 3, today ? '#fff0d0' : dueHere ? '#b8281e' : past ? '#a99a7a' : '#3a2822', z);
  if ((d - 1) % 7 === 0 && textW(t, z) <= 14) {            // awal pekan (dilewati kalau angka hari terlalu lebar): buku baru tiba di perpustakaan
    const x = c.x + c.w - 10, y = c.y + 3; g.globalAlpha = past && !today ? 0.55 : 1;
    px(g, x, y, 7, 6, '#7a2e28'); px(g, x + 1, y + 1, 5, 4, '#f2e8cf'); px(g, x + 3, y + 1, 1, 4, '#c9b88f'); px(g, x, y + 5, 7, 1, '#4a1a1e'); g.globalAlpha = 1;
  }
  const label = dueHere ? ['TEMPO', today ? '#ff9a8a' : RED] : startHere ? ['PINJAM', today ? '#a6dcb8' : '#3f6a55'] : null;
  if (label) txtC(g, label[0], c.x + c.w / 2 + 0.5, c.y + c.h - 8, label[1]);
  else if ((d - 1) % 8 === FULL_MOON) { ell(g, c.x + c.w - 7, c.y + c.h - 7, 4, 4, '#2b3552'); paintMoonDisc(g, c.x + c.w - 7, c.y + c.h - 7, 3, FULL_MOON, MOON_TINY); }
  if (dueHere) { px(g, c.x, c.y, c.w, 2, RED); px(g, c.x, c.y + c.h - 2, c.w, 2, RED); px(g, c.x, c.y, 2, c.h, RED); px(g, c.x + c.w - 2, c.y, 2, c.h, RED); }
}

// Catatan hari yang dipilih (dipakai kertas catatan di bawah grid).
function calNote(d, S) {
  const { day, loan } = S, out = [], RED = CAL_RED, INK = '#3a2822';
  if (loan) {
    const late = loanLateDays(loan, day);
    if (d === day) {
      const left = loan.due - day;
      if (late > 0) out.push(['HUTANG TELAT ' + late + ' HARI - DENDA ' + calRp(loanFee(loan, day)) + ' - TOTAL ' + calRp(loanOwed(loan, day)), RED]);
      else out.push(['HUTANG KOPERASI ' + calRp(loanOwed(loan, day)) + (left === 0 ? ' - JATUH TEMPO HARI INI' : ' - ' + left + ' HARI LAGI'), left <= 2 ? RED : '#8f3a2e']);
    } else if (d === loan.due) out.push(['JATUH TEMPO HUTANG KOPERASI - TAGIHAN ' + calRp(loan.amount + loan.interest - loan.paid), RED]);
    if (d === loan.start) out.push(['PINJAM DI KOPERASI ' + calRp(loan.amount) + ' UNTUK ' + loan.days + ' HARI', '#3f6a55']);
  }
  if (d === day) out.push(['HASIL HARI INI ' + calRp(S.earned) + ' - TERSAJI ' + S.served + ' PORSI', '#3f6a55']);
  if ((d - 1) % 7 === 0) out.push(['BUKU BARU TIBA DI PERPUSTAKAAN - MINGGU ' + ((d - 1) / 7 + 1), '#5c2f28']);
  if ((d - 1) % 8 === FULL_MOON) out.push(['BULAN PURNAMA MALAM INI', '#34507a']);
  if (!out.length) out.push([d < day ? 'TIDAK ADA CATATAN' : 'BELUM ADA CATATAN', '#a99a7a']);
  return out.slice(0, 4).map(([t, c]) => [t, c || INK]);
}

const _pageCache = new Map();
function calPageLayer(S) {
  const key = [S.day, S.page, S.loan ? S.loan.start + ',' + S.loan.due : '-'].join('|');
  if (!_pageCache.has(key)) { if (_pageCache.size > 8) _pageCache.clear(); _pageCache.set(key, layer(640, 360, g => paintCalPage(g, S))); }
  return _pageCache.get(key);
}
let _baseL = null, _ringL = null;

// Bagian dinamis: panah, tombol, sorotan hari, dan isi catatan.
function drawCalDynamic(g, S) {
  const [mx, my] = S.mouse, d0 = S.page * 28 + 1;
  const arrow = (r, dir, on) => {
    const hot = on && inRect(r, mx, my);
    px(g, r.x, r.y, r.w, r.h, on ? '#2c1d1b' : '#7a4a44'); px(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, on ? (hot ? '#d8574a' : '#6a1b18') : '#8c5a52');
    if (on) px(g, r.x + 1, r.y + 1, r.w - 2, 1, hot ? '#f08a7a' : '#8f2f28');
    const cx = r.x + 10, cy = r.y + 10, col = on ? '#fff0d0' : '#b99a90';
    for (let i = 0; i < 5; i++) px(g, dir < 0 ? cx - 3 + i : cx + 3 - i, cy - i, 1, i * 2 + 1, col);
  };
  arrow(CAL_L.prev, -1, S.page > 0); arrow(CAL_L.next, 1, true);
  if (S.page !== calPageOf(S.day)) {
    const r = CAL_L.jump, hot = inRect(r, mx, my);
    px(g, r.x, r.y, r.w, r.h, '#5c2f28'); px(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, hot ? '#d9b77a' : '#e6d9bd');
    txtC(g, 'KE HARI INI', r.x + r.w / 2, r.y + 4, '#5c2f28');
  }
  let hover = null;
  for (let i = 0; i < 28; i++) if (inRect(calCellRect(i), mx, my)) hover = d0 + i;
  const mark = (d, strong) => {
    if (d < d0 || d > d0 + 27) return; const c = calCellRect(d - d0), today = d === S.day;
    g.globalAlpha = strong ? 0.2 : 0.12; px(g, c.x, c.y, c.w, c.h, '#fff'); g.globalAlpha = 1;
    const col = today ? '#f1d98c' : '#8a6a2a';
    px(g, c.x, c.y, c.w, 1, col); px(g, c.x, c.y + c.h - 1, c.w, 1, col); px(g, c.x, c.y, 1, c.h, col); px(g, c.x + c.w - 1, c.y, 1, c.h, col);
    if (strong) { px(g, c.x + 1, c.y + 1, c.w - 2, 1, col); px(g, c.x + 1, c.y + c.h - 2, c.w - 2, 1, col); px(g, c.x + 1, c.y + 1, 1, c.h - 2, col); px(g, c.x + c.w - 2, c.y + 1, 1, c.h - 2, col); }
  };
  if (S.sel) mark(S.sel, true);
  if (hover) mark(hover, false);
  // catatan
  const view = hover || S.sel || S.day, N = CAL_L.note, rel = view - S.day;
  const relT = rel === 0 ? 'HARI INI' : rel === 1 ? 'BESOK' : rel === -1 ? 'KEMARIN' : rel > 0 ? rel + ' HARI LAGI' : -rel + ' HARI LALU';
  const head = 'HARI KE-' + view + ' - ' + DAY_NAMES[(view - 1) % 7];
  txt(g, head, N.x + 22, N.y + 3, view === S.day ? '#8f3a2e' : '#3a2822', 2);
  // Keterangan kanan: kalau terjemahannya terlalu panjang dan hampir menabrak judul, nomor pekan dilepas.
  let right = 'MINGGU ' + (Math.floor((view - 1) / 7) + 1) + ' - ' + relT;
  if (N.x + N.w - 6 - textW(right) - (N.x + 22 + textW(head, 2)) < 8) right = relT;
  txt(g, right, N.x + N.w - 6 - textW(right), N.y + 6, '#7a5a42');
  calNote(view, S).forEach(([t, c], i) => {
    while (textW(t) > N.w - 30) t = t.slice(0, -2);
    txt(g, t, N.x + 22, N.y + 17 + i * 11, c);
  });
}

// Satu pemanggilan untuk menggambar seluruh lembar (S.t = detik sejak dibuka).
function calDrawSheet(g, S) {
  if (!_baseL) { _baseL = layer(640, 360, paintCalBase); _ringL = layer(640, 360, paintCalRings); }
  const pop = Math.min(1, S.t / 0.18);
  g.globalAlpha = 0.58 * pop; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = pop;
  g.save(); g.translate(0, Math.round((1 - pop) * 10));
  g.drawImage(_baseL, 0, 0);
  if (S.flip) {
    const k = Math.min(1, S.flip.t / 0.3), half = k < 0.5, s0 = half ? 1 - k * 2 : (k - 0.5) * 2, s = s0 * s0 * (3 - 2 * s0);
    g.save(); g.translate(0, CAL_L.paper.y); g.scale(1, Math.max(0.03, s)); g.translate(0, -CAL_L.paper.y);
    g.drawImage(half ? S.flip.from : calPageLayer(S), 0, 0); g.restore();
    g.globalAlpha = 0.25 * (1 - s) * pop; px(g, CAL_L.paper.x, CAL_L.paper.y, CAL_L.paper.w, CAL_L.paper.h, '#2c1d1b'); g.globalAlpha = pop;
  } else { g.drawImage(calPageLayer(S), 0, 0); }
  g.drawImage(_ringL, 0, 0);
  if (!S.flip) drawCalDynamic(g, S);
  g.restore(); g.globalAlpha = pop;
  txtC(g, 'KLIK DI LUAR LEMBAR UNTUK MENUTUP', 320, 337, '#d8c8aa');
  g.globalAlpha = 1;
}


// ---- API untuk cooking.js: state c = { t, page, sel, flip }; info = { day, loan, earned, served } ----
const calState = (c, info, mouse) => ({ day: info.day, loan: info.loan || null, earned: info.earned || 0, served: info.served || 0, t: c.t, page: c.page, sel: c.sel, flip: c.flip, mouse: mouse || [-1, -1] });
const calendarOpen = day => ({ t: 0, page: calPageOf(day), sel: null, flip: null });
function calendarTick(c, dt) { c.t += dt; if (c.flip) { c.flip.t += dt; if (c.flip.t >= 0.3) c.flip = null; } }
function drawCalendarSheet(g, c, info, mouse) { calDrawSheet(g, calState(c, info, mouse)); }
function calFlipTo(c, info, page) { if (page === c.page || page < 0) return false; c.flip = { t: 0, from: calPageLayer(calState(c, info)) }; c.page = page; c.sel = null; return true; }
// Mengembalikan 'close' | 'turn' | 'pick' | null.
function calendarClick(c, x, y, info) {
  if (c.flip) return null;
  if (c.page > 0 && inRect(CAL_L.prev, x, y)) return calFlipTo(c, info, c.page - 1) ? 'turn' : null;
  if (inRect(CAL_L.next, x, y)) return calFlipTo(c, info, c.page + 1) ? 'turn' : null;
  if (c.page !== calPageOf(info.day) && inRect(CAL_L.jump, x, y)) return calFlipTo(c, info, calPageOf(info.day)) ? 'turn' : null;
  for (let i = 0; i < 28; i++) if (inRect(calCellRect(i), x, y)) { const d = c.page * 28 + 1 + i; c.sel = c.sel === d ? null : d; return 'pick'; }
  return inRect(CAL_L.board, x, y) ? null : 'close';
}
function calendarHot(c, x, y, info) {
  if (c.flip) return false;
  return (c.page > 0 && inRect(CAL_L.prev, x, y)) || inRect(CAL_L.next, x, y) || (c.page !== calPageOf(info.day) && inRect(CAL_L.jump, x, y)) || [...Array(28).keys()].some(i => inRect(calCellRect(i), x, y));
}


// Nampan bumbu di depan buku resep (tampilan DEPAN), hanya hiasan: nampan walnut berlis kuningan berisi jambangan keramik
// dengan sendok kayu, penggiling merica, toples garam kaca, botol minyak zaitun, botol kecap, dan toples bumbu kecil.
// Area ketuk dan penghalang barang tetap SPOTS[FRONT].caddy (x 270-370, y 186-224); tepi nampan tidak berubah.
function paintCondimentTray(g) {
  const BASE = 216;
  const BRASS = ['#4a3416', '#7a5a24', '#a67f32', '#d2aa55', '#f3d78a'];
  const GLASS_SALT = ['#6f7d80', '#9aa8a8', '#c4cfcb', '#e6ebe4', '#ffffff'];
  const OIL = ['#1f2410', '#343d16', '#52601f', '#7d8a30', '#b6bd5e'];
  const SOY = ['#120b0d', '#1f1315', '#2f1d1d', '#43292a', '#6e4a46'];
  const GLAZE = ['#7d6a52', '#a8947a', '#cbb799', '#e4d6b8', '#f6ecd4'];
  const SAGE = ['#2c3f35', '#3f5a4b', '#587a6d', '#78998a', '#a3bfae'];
  const WOODS = { oak: ['#7a5232', '#8e6240', '#a3744c', '#b5865a', '#d6ad7c'], olive: ['#3a2a1c', '#4e3826', '#664a31', '#7f5e3f', '#a07c55'] };
  const line = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c);
  };
  // Pita warna melingkar mengikuti lengkung silinder (d = jarak dari bibir atas).
  const band = (cx, top, rx, ry, d, bh, ramp) => {
    for (let i = -rx; i <= rx; i++) {
      const n = i / (rx + 0.5), yo = Math.round(ry * Math.sqrt(1 - n * n));
      px(g, cx + i, top + d + yo, 1, bh, pick(ramp, 0.66 - n * 0.42 - n * n * 0.3 + (i === -Math.round(rx * 0.45) ? 0.2 : 0)));
    }
  };
  // Benda putar (penggiling): setengah lebar per baris, dibayang per kolom.
  const turned = (cx, top, prof, ramp, brassRows = []) => {
    prof.forEach((hw, j) => {
      for (let i = -hw; i <= hw; i++) {
        const n = i / (hw + 0.5), b = brassRows.includes(j);
        px(g, cx + i, top + j, 1, 1, pick(b ? BRASS : ramp, 0.7 - n * 0.46 - n * n * 0.2 + (i === -Math.round(hw * 0.5) ? 0.16 : 0)));
      }
    });
  };
  // Botol: badan silinder, bahu landai dua baris, leher ramping.
  const bottle = (cx, bodyTop, bodyH, rx, neckTop, neckHw, ramp, cap) => {
    const prof = [];
    for (let y = neckTop; y < bodyTop - 2; y++) prof.push(neckHw);
    prof.push(Math.max(neckHw + 1, rx - 3), rx - 1);
    turned(cx, neckTop, prof, ramp);
    cyl(g, cx, bodyTop, rx, 2, bodyH, ramp, cap);
  };
  const label = (cx, y, w, h, ink) => {
    px(g, cx - (w >> 1), y, w, h, '#ecdfc2'); px(g, cx - (w >> 1), y, 1, h, '#c3ac8a'); px(g, cx - (w >> 1) + w - 1, y, 1, h, '#b39b78'); px(g, cx - (w >> 1), y, w, 1, '#f8efd8');
    px(g, cx - (w >> 1) + 2, y + 2, w - 4, 1, ink); if (h > 5) px(g, cx - (w >> 1) + 3, y + 4, w - 6, 1, ink);
  };

  // Nampan: papan walnut berserat, bibir belakang menonjol, lis kuningan di tepi depan dan ujung bersudut kuningan.
  shadow(g, 320, 226, 54, 3, 0.4);
  trapRows(g, 212, 226, 272, 368, 268, 372, '#2c1b15');
  trapRows(g, 211, 222, 273, 367, 270, 370, (k, y) => (y === 211 ? '#b08660' : y === 212 ? '#8e6240' : (y * 7 + Math.round(k * 31)) % 5 === 0 ? '#5f3d2c' : y % 3 === 0 ? '#744c35' : '#82593c'));
  for (let x = 276; x < 366; x += 3) { const v = noise(x, 5); if (v > 0.55) px(g, x, 213 + Math.floor(v * 7), 2 + Math.floor(v * 3), 1, '#6b4631'); }
  trapRows(g, 222, 224, 270, 370, 269, 371, (k, y) => (y === 222 ? '#f3d78a' : '#a67f32'));
  trapRows(g, 224, 226, 269, 371, 268, 372, '#4a3416');
  [[270, 222], [366, 222]].forEach(([x, y]) => { px(g, x, y, 5, 4, '#7a5a24'); px(g, x, y, 5, 1, '#f3d78a'); px(g, x + 1, y + 1, 3, 2, '#d2aa55'); px(g, x + 2, y + 2, 1, 1, '#4a3416'); });
  // Alas bayangan lembut di bawah tiap benda.
  [[287, 10], [303, 6], [317, 6], [331, 6], [345, 6], [359, 6]].forEach(([x, r]) => shadow(g, x, BASE + 1, r, 2, 0.34));

  // 1) Jambangan keramik berisi sendok kayu (tempat sendok).
  const cx1 = 287, T1 = 201;
  cyl(g, cx1, T1, 9, 3, BASE - T1, GLAZE, '#eadcbc');
  band(cx1, T1, 9, 3, 5, 3, SAGE); band(cx1, T1, 9, 3, 9, 1, BRASS);
  ell(g, cx1, T1, 8, 2, '#c9b794'); ell(g, cx1, T1, 7, 2, '#2b1d18'); ell(g, cx1 - 1, T1 - 1, 4, 1, '#3a2822');
  px(g, cx1 - 6, T1 + 1, 1, 2, '#f6ecd4');
  // tiga perkakas kayu dengan tinggi berbeda supaya tidak menumpuk: centong pendek di belakang, sendok bulat di kiri, sutil di kanan
  line(cx1, T1, cx1, T1 - 8, '#2a1c14', 3); line(cx1, T1, cx1, T1 - 8, WOODS.olive[2], 2); px(g, cx1 - 1, T1 - 8, 1, 7, WOODS.olive[4]);
  ell(g, cx1, T1 - 11, 3, 3, '#2a1c14'); ell(g, cx1, T1 - 11, 2, 2, WOODS.olive[3]); ell(g, cx1, T1 - 10, 1, 1, WOODS.olive[0]);
  line(cx1 - 2, T1, cx1 - 7, T1 - 10, '#2a1c14', 3); line(cx1 - 2, T1, cx1 - 7, T1 - 10, WOODS.oak[2], 2); line(cx1 - 3, T1, cx1 - 8, T1 - 10, WOODS.oak[4]);
  ell(g, cx1 - 8, T1 - 15, 3, 5, '#2a1c14'); ell(g, cx1 - 8, T1 - 15, 2, 4, WOODS.oak[2]); ell(g, cx1 - 8, T1 - 14, 1, 2, WOODS.oak[0]); px(g, cx1 - 9, T1 - 18, 1, 2, WOODS.oak[4]);
  line(cx1 + 2, T1, cx1 + 6, T1 - 9, '#2a1c14', 3); line(cx1 + 2, T1, cx1 + 6, T1 - 9, WOODS.olive[3], 2); line(cx1 + 1, T1 - 1, cx1 + 5, T1 - 9, WOODS.olive[4]);
  px(g, cx1 + 4, T1 - 19, 7, 10, '#2a1c14'); px(g, cx1 + 5, T1 - 18, 5, 8, WOODS.olive[3]); px(g, cx1 + 5, T1 - 18, 1, 8, WOODS.olive[4]); px(g, cx1 + 9, T1 - 18, 1, 8, WOODS.olive[1]); px(g, cx1 + 7, T1 - 16, 1, 4, WOODS.olive[0]);
  ell(g, cx1, T1, 7, 1, '#2b1d18'); px(g, cx1 - 6, T1 + 1, 13, 1, '#e4d6b8');   // bibir depan menutup pangkal sendok

  // 2) Penggiling merica kayu bertutup kuningan.
  const cx2 = 303;
  turned(cx2, 195, [1, 2, 2, 1, 3, 3, 3, 3, 2, 2, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 3], WOODS.olive, [0, 1, 2, 4]);
  px(g, cx2 - 3, 205, 7, 1, '#2a1c14'); px(g, cx2 - 4, 209, 9, 1, BRASS[3]); px(g, cx2 - 4, 210, 9, 1, BRASS[1]);
  px(g, cx2 - 4, 215, 9, 1, '#2a1c14'); px(g, cx2 - 3, 216, 7, 1, '#1d130d');

  // 3) Toples garam kaca bertutup kuningan.
  const cx3 = 317;
  cyl(g, cx3, 205, 5, 2, 11, GLASS_SALT, '#dfe6e0');
  band(cx3, 205, 5, 2, 0, 1, ['#5f6e70', '#7c8c8c', '#9fb0ad', '#cdd9d4', '#f2f6f0']);
  px(g, cx3 - 3, 204, 7, 2, '#cdd9d4'); ell(g, cx3, 205, 3, 1, '#ffffff');
  cyl(g, cx3, 202, 5, 1, 2, BRASS, BRASS[4]); px(g, cx3 - 5, 204, 11, 1, BRASS[0]);
  px(g, cx3 - 1, 200, 3, 2, BRASS[3]); px(g, cx3 - 1, 200, 3, 1, BRASS[4]);
  px(g, cx3 - 3, 208, 1, 6, '#ffffff');

  // 4) Botol minyak zaitun: kaca bening berisi minyak keemasan, sumbat gabus.
  const cx4 = 331;
  bottle(cx4, 200, 16, 5, 190, 2, OIL, OIL[4]);
  ell(g, cx4, 200, 4, 1, OIL[3]);
  px(g, cx4 - 2, 186, 5, 4, '#b48a52'); px(g, cx4 - 2, 186, 5, 1, '#e0bc7c'); px(g, cx4 + 2, 186, 1, 4, '#7c5a30'); px(g, cx4 - 1, 188, 3, 1, '#94703e');
  label(cx4, 204, 7, 6, '#52601f');
  px(g, cx4 - 4, 203, 1, 8, OIL[4]);

  // 5) Botol kecap: kaca cokelat gelap, label krem, tutup hitam berlis kuningan.
  const cx5 = 345;
  bottle(cx5, 205, 11, 5, 196, 2, SOY, '#3a2426');
  cyl(g, cx5, 192, 3, 1, 3, ['#0c0a0e', '#17141a', '#26212a', '#3b3540', '#524c55'], '#3b3540');
  px(g, cx5 - 3, 195, 7, 1, BRASS[2]); px(g, cx5 - 3, 196, 7, 1, BRASS[0]);
  label(cx5, 207, 7, 6, '#5a2a22'); px(g, cx5 - 1, 209, 3, 2, '#8c3a2e');
  px(g, cx5 - 4, 206, 1, 8, SOY[4]);

  // 6) Toples bumbu kecil: keramik krem, tutup gabus, label.
  const cx6 = 359;
  cyl(g, cx6, 207, 5, 2, 9, GLAZE, '#eadcbc');
  band(cx6, 207, 5, 2, 6, 2, SAGE);
  label(cx6, 209, 5, 4, '#6b5a3e');
  cyl(g, cx6, 204, 4, 1, 3, ['#6b4a2a', '#8a6238', '#a97f4e', '#c79c66', '#e0bd88'], '#d9b57e');
  px(g, cx6 - 1, 201, 3, 3, '#8a6238'); px(g, cx6 - 1, 201, 1, 3, '#c79c66'); px(g, cx6, 200, 2, 1, '#a97f4e');
}

function paintFrontMug(g) {
  g.save(); g.translate(0, -12); paintFrontMugAt(g); g.restore();
}
function paintFrontMugAt(g) {
  shadow(g, 434, 263, 22, 4, 0.36);
  ell(g, 432, 260, 21, 6, '#4e3126'); ell(g, 432, 258, 20, 5, '#946a48'); ell(g, 432, 258, 15, 3, '#7c5338');
  cyl(g, 432, 231, 14, 4, 25, RAMP.cream, '#efe2c5');
  ell(g, 432, 231, 13, 3, '#3f5a53'); ell(g, 432, 232, 11, 2, '#2a1a17'); ell(g, 429, 231, 4, 1, '#6a4634');
  curve(g, 446, 238, 459, 243, 446, 252, '#6f5c4b', 4); curve(g, 446, 237, 457, 242, 446, 250, '#d8c6a4', 2);
}

function paintCashBox(g) {
  shadow(g, 536, 276, 54, 4, 0.42);
  trapRows(g, 228, 258, 494, 578, 486, 586, (k, y) => (y === 228 ? '#b08660' : y % 8 === 0 ? '#5f3d2c' : y % 8 === 4 ? '#744c35' : '#6b4631'));
  px(g, 486, 258, 101, 3, '#a57a54'); px(g, 486, 261, 101, 13, '#49301f'); px(g, 486, 273, 101, 2, '#24170f');
  [[486, 258], [581, 258], [486, 268], [581, 268]].forEach(([x, y]) => { px(g, x, y, 6, 6, '#8e6a32'); px(g, x, y, 5, 1, '#e3bf72'); });
  px(g, 529, 254, 15, 12, '#6d4b22'); px(g, 530, 255, 13, 10, '#d0aa64'); px(g, 530, 255, 13, 1, '#f3d891'); px(g, 535, 258, 3, 4, '#2c1d1b');
  px(g, 516, 239, 42, 3, '#2f1e15'); px(g, 516, 239, 42, 1, '#1a100b');
}

function paintFrontPlant(g) {
  g.save(); g.translate(0, -14); paintFrontPlantAt(g); g.restore();
}
function paintFrontPlantAt(g) {
  shadow(g, 208, 270, 15, 3, 0.36);
  cyl(g, 206, 251, 12, 3, 17, RAMP.clay, '#3f2720');
  [[-9, -2], [-6, -9], [0, -13], [7, -8], [10, -2], [1, -5], [-3, -3]].forEach(([a, b], i) => {
    ell(g, 206 + a, 249 + b, 4, 3, i % 2 ? '#456048' : '#5d7a56'); px(g, 205 + a, 248 + b, 2, 1, '#88a374');
  });
}

// Empat tempat pelanggan di bibir jendela.
const CUSTOMER_SEATS = [150, 263, 377, 490];
function paintCustomerSeats(g) {
  CUSTOMER_SEATS.forEach(x => {
    ell(g, x, 179, 31, 4, '#3d281f'); ell(g, x, 178, 30, 3, '#b99a68');
    for (let i = -27; i <= 27; i += 3) px(g, x + i, 177 + (i % 2 ? 1 : 0), 2, 2, i % 6 === 0 ? '#8a6a42' : '#d7bd8a');
    ell(g, x, 178, 14, 2, '#e8d9b8'); ell(g, x, 178, 11, 1, '#c9b48c');
  });
}
function paintInnerDecor(g) {
  const at = (dx, dy, paint) => { g.save(); g.translate(dx, dy); paint(); g.restore(); };
  // Toples kerupuk: tidak digambar di sini lagi. Isinya berubah menurut stok, jadi digambar dinamis (Krupuk di src/krupuk.js, dipanggil ambient.room).
  // Radio tua.
  at(120, 42, () => {
    shadow(g, 450, 176, 24, 3);
    px(g, 428, 146, 44, 29, '#4e3126'); px(g, 428, 146, 44, 2, '#82593c'); px(g, 432, 151, 21, 19, '#2c1d1b');
    for (let y = 152; y < 169; y += 2) px(g, 433, y, 19, 1, '#524036');
    ell(g, 462, 157, 4, 4, '#c3ac8a'); ell(g, 462, 167, 2, 2, '#82593c'); px(g, 437, 124, 1, 22, '#2f2c36');
  });
  // Bunga pot.
  at(122, 42, () => {
    shadow(g, 500, 176, 15, 3);
    cyl(g, 500, 156, 13, 4, 18, RAMP.clay, '#3a2a24');
    [[-12, -10, 'leaf'], [-3, -23, 'dark'], [8, -18, 'leaf'], [15, -6, 'dark'], [-20, 1, 'dark'], [21, 5, 'leaf']].forEach(([a, b, t]) => {
      curve(g, 500, 156, 500 + a * 0.4, 156 + b, 500 + a, 156 + b * 0.4, '#34493a');
      ell(g, 500 + a, 154 + b * 0.5, 5, 3, t === 'leaf' ? '#5d7a56' : '#34493a');
    });
  });
}

function paintFrontRoom(g) {
  paintShell(g);
  ['frame', 'ledge', 'shelfLeft', 'hanging'].forEach(k => ART[k](g));
  DecorArt.paintWalls(g, ROOM_STATE.decor);   // hiasan dinding kiri/kanan dari EDIT WARUNG (src/decor.js)
  DecorArt.paintLamps(g, ROOM_STATE.decor);
  paintCustomerSeats(g);
  paintFrontBase(g);
  DecorArt.paintCounter(g, ROOM_STATE.decor);   // radio, pot, vas, tisu (src/decor.js)
  paintKainMeja(g, DecorArt.kainStyle(ROOM_STATE.decor));   // kain meja pilihan (src/kain-meja.js)
  paintCondimentTray(g);
  paintRecipeBook(g);
  paintCashDrawers(g);
}

// Level 2: meja depan setelah renovasi. Bibir meja marmer dengan list kuningan, meja tengah end-grain.
function paintFrontRoom2(g) {
  paintShell(g, 2);
  ['frame', 'ledge', 'shelfLeft', 'hanging'].forEach(k => ART[k](g));
  DecorArt.paintWalls(g, ROOM_STATE.decor);   // hiasan dinding kiri/kanan dari EDIT WARUNG (src/decor.js)
  DecorArt.paintLamps(g, ROOM_STATE.decor);
  paintMarbleLedge(g);
  paintCustomerSeats(g);
  paintFrontBase(g);
  // List kuningan di tepi depan meja tengah.
  px(g, 0, 262, 640, 2, '#8a6a32'); px(g, 0, 262, 640, 1, '#e8c878');
  DecorArt.paintCounter(g, ROOM_STATE.decor);   // radio, pot, vas, tisu (src/decor.js)
  paintKainMeja(g, DecorArt.kainStyle(ROOM_STATE.decor));   // kain meja pilihan (src/kain-meja.js)
  paintCondimentTray(g);
  paintRecipeBook(g);
  paintCashDrawers(g);
}
function paintMarbleLedge(g) {
  for (let y = 174; y < 184; y++) for (let x = 78; x < 562; x++) {
    const vein = Math.abs(Math.sin(x * 0.045 + Math.sin(y * 0.7 + x * 0.013) * 2.2 + noise(x >> 4, 2) * 3));
    px(g, x, y, 1, 1, vein < 0.05 ? '#a79f94' : vein < 0.12 ? '#c9c1b4' : y === 174 ? '#fbf7ef' : (x + y) % 7 === 0 ? '#e2dbcf' : '#ece6db');
  }
  px(g, 78, 184, 484, 2, '#c9a050'); px(g, 78, 184, 484, 1, '#f2d68a'); px(g, 78, 186, 484, 4, '#3a2618'); px(g, 78, 190, 484, 1, '#21161a');
}
// Lampu gantung kuningan (level 2), lebih pendek supaya ruang makan terlihat.
function pendantBrass(g, x, y) {
  px(g, x, 0, 1, y - 10, '#17121a');
  px(g, x - 2, y - 11, 5, 3, '#6a5020');
  for (let j = 0; j < 12; j++) {
    const half = Math.round(4 + Math.sqrt(j / 11) * 14);
    px(g, x - half, y - 8 + j, half * 2 + 1, 1, j < 2 ? '#f2d68a' : pick(['#e0b85e', '#c79a44', '#a57a30', '#7d5a22'], j / 12));
    px(g, x - half, y - 8 + j, 2, 1, '#f6e2a4');
  }
  px(g, x - 18, y + 4, 37, 1, '#5a4018');
  ell(g, x, y + 6, 9, 2, '#ffd98f'); ell(g, x, y + 6, 5, 1, '#fff5cf');
}

function scatter(g, cx, cy, rx, ry, count, colors, seed = 1) {
  for (let i = 0; i < count; i++) {
    const a = noise(i, seed) * 6.28, r = Math.sqrt(noise(seed, i + 3));
    px(g, cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 2, 1, colors[i % colors.length]);
  }
}
const RICE = ['#e9dfc8', '#d7cbb1', '#f5eddb'];
const FRIED = ['#8e5532', '#a9683b', '#6f3f28', '#c08a5c', '#a83c32', '#5d7a56'];

function miniCup(g, x, y, fill) {
  const height = 20, top = y - height, clear = fill === '#b9d8dc' || fill === '#8fb4ba',
    juice = !!fill && !clear && !['#2a1a17', '#5f4032', '#5a3a2d'].includes(fill),
    level = fill === '#2a1a17' || fill === '#b9d8dc' || juice ? 0.84 : fill === '#5f4032' || fill === '#8fb4ba' ? 0.48 : fill ? 0.16 : 0;
  const halfAt = j => {
    const k = j / height;
    let half = Math.round(9 - k * 2.4);
    if (j >= height - 1) half -= 2; else if (j >= height - 2) half -= 1;
    return half;
  };
  const liquidTop = level ? Math.round(top + 2 + (height - 4) * (1 - level)) : y + 1;
  for (let j = 1; j <= height; j++) {
    const row = top + j, half = halfAt(j), wet = row >= liquidTop && j < height - 1;
    g.globalAlpha = wet ? (clear ? 0.55 : 1) : 0.34;
    px(g, x - half, row, half * 2 + 1, 1, wet ? fill : '#d8ebe7');
    g.globalAlpha = 1;
    if (wet && clear) { px(g, x - half + 1, row, 2, 1, '#e4f4f3'); px(g, x + half - 2, row, 2, 1, '#7fa5ab'); }
    else if (wet && juice) { px(g, x - half + 1, row, 2, 1, 'rgba(255,255,235,.55)'); px(g, x + half - 2, row, 2, 1, 'rgba(40,20,15,.35)'); }
    else if (wet) { px(g, x - half + 1, row, 2, 1, fill === '#2a1a17' ? '#57382b' : '#8a6248'); px(g, x + half - 2, row, 2, 1, '#1b100e'); }
    px(g, x - half - 1, row, 1, 1, '#50656a'); px(g, x + half + 1, row, 1, 1, '#3f5358');
  }
  if (level) { ell(g, x, liquidTop, halfAt(liquidTop - top) - 1, 1, clear ? '#dff2f2' : juice ? 'rgba(255,255,235,.65)' : fill === '#2a1a17' ? '#6d4633' : '#94694c'); px(g, x - 3, liquidTop, 3, 1, clear || juice ? '#ffffff' : '#c79b72'); }
  for (let j = 3; j < height - 4; j++) px(g, x - halfAt(j) + 1, top + j, 1, 1, 'rgba(255,255,255,.72)');
  for (let j = 6; j < height - 7; j++) px(g, x + halfAt(j) - 2, top + j, 1, 1, 'rgba(255,255,255,.3)');
  ell(g, x, y, 6, 2, '#5a6f73'); ell(g, x, y - 1, 5, 1, '#c9dfdc');
  ell(g, x, top, 10, 3, '#50656a'); ell(g, x, top, 9, 2, '#e5f3ef'); ell(g, x, top, 7, 1, juice ? fill : level >= 0.8 && !clear ? '#4a2f24' : clear && level >= 0.8 ? '#b9d8dc' : '#8ea6a7');
  px(g, x - 6, top - 1, 4, 1, '#ffffff');
}

function miniBowl(g, x, y, colors) {
  ell(g, x, y, 17, 8, '#6e3f30'); ell(g, x, y - 2, 16, 6, '#94563c'); ell(g, x, y - 3, 13, 4, '#3f2720');
  if (colors) scatter(g, x, y - 3, 12, 3, 46, colors, 4);
}
function friedRice(g, x, y, rx = 32, ry = 11) {
  ell(g, x, y, rx, ry, '#6f3f28'); ell(g, x - 1, y - 2, rx - 3, ry - 2, '#9b6038');
  scatter(g, x, y - 1, rx - 3, ry - 2, 130, FRIED, 2);
}
function fritters(g, x, y, gold) {
  [[-15, 2], [0, -3], [15, 2]].forEach(([a, b], i) => {
    ell(g, x + a, y + b, 11, 6, gold ? '#7c4a22' : '#b8a78a');
    ell(g, x + a - 1, y + b - 1, 9, 4, gold ? '#c9812f' : '#e9dfc8');
    scatter(g, x + a, y + b - 1, 8, 3, 12, gold ? ['#e9ac55', '#a8652a'] : ['#f5eddb', '#d7cbb1'], i + 7);
  });
}

// ===== Level 2: ruang makan di balik meja depan =====
// Tiga meja kayu, masing-masing dua kursi. Pelanggan meja tampil lebih kecil karena lebih jauh.
const TABLE_X = [206, 320, 434];
const TABLE_SEATS = [186, 226, 300, 340, 414, 454];
const TABLE_SCALE = 0.55, TABLE_TOP = 104;
const seatCount = () => (typeof storageLevel === 'function' && storageLevel() >= 2 ? 10 : 4);
const isTableSeat = i => i >= 4;
const seatX = i => (i < 4 ? CUSTOMER_SEATS[i] : TABLE_SEATS[i - 4]);

function paintDiningBack(g) {
  const o = OPENING;
  // Dinding belakang krem dengan panel kayu bawah.
  for (let y = o.y; y < 100; y++) px(g, o.x, y, o.w, 1, pick(['#e9d6b2', '#e3cfa9', '#ddc8a0'], (y - o.y) / (100 - o.y)));
  for (let i = 0; i < 160; i++) px(g, o.x + noise(i, 31) * o.w, o.y + noise(31, i) * 44, 2, 1, '#d6c096');
  px(g, o.x, 84, o.w, 16, '#7a5234'); px(g, o.x, 84, o.w, 1, '#a87a52'); px(g, o.x, 99, o.w, 1, '#4a301e');
  for (let x = o.x + 6; x < o.x + o.w; x += 24) px(g, x, 86, 1, 12, '#5e3e26');
  // Dua jendela lebar ke jalan (bagian dalamnya dibiarkan bening supaya jalan terlihat).
  [[112, 84], [444, 84]].forEach(([wx, ww]) => {
    px(g, wx - 3, 46, ww + 6, 40, '#4a301e'); px(g, wx - 2, 47, ww + 4, 38, '#a87a52');
    g.clearRect(wx, 49, ww, 34);
    px(g, wx + ww / 2 - 1, 49, 2, 34, '#a87a52'); px(g, wx, 65, ww, 2, '#a87a52');
    px(g, wx - 4, 83, ww + 8, 3, '#e8d2a8'); px(g, wx - 4, 86, ww + 8, 1, '#6a4a2e');
  });
  // Papan menu kapur di tengah.
  px(g, 262, 46, 116, 34, '#4a301e'); px(g, 264, 48, 112, 30, '#2f3a34');
  txtC(g, 'MENU HARI INI', 320, 52, '#f2efe2');
  for (let i = 0; i < 3; i++) { px(g, 272, 62 + i * 5, 46 + (i % 2) * 14, 1, '#c9d8cc'); px(g, 352, 62 + i * 5, 14, 1, '#e8c86a'); }
  // Lampu dinding kecil.
  [236, 404].forEach(x => { px(g, x, 56, 5, 8, '#3a2614'); px(g, x + 1, 57, 3, 6, '#ffd27a'); });
  // Lantai tegel kotak-kotak.
  for (let y = 100; y < o.y + o.h; y++) {
    const row = Math.floor((y - 100) / 9), sh = (y - 100) / (o.y + o.h - 100);
    for (let x = o.x; x < o.x + o.w; x += 18) px(g, x, y, 18, 1, (Math.floor((x - o.x) / 18) + row) % 2 ? pick(['#c9a27a', '#b98f66'], sh) : pick(['#efe2c8', '#e2d2b4'], sh));
  }
  // Pot tanaman di sudut.
  [[o.x + 10, 100], [o.x + o.w - 22, 100]].forEach(([x, y]) => {
    px(g, x, y - 8, 14, 10, '#8a4a2a'); px(g, x + 1, y - 8, 12, 2, '#b06a3e');
    for (let i = 0; i < 6; i++) ell(g, x + 3 + (i % 3) * 4, y - 14 - Math.floor(i / 3) * 6, 4, 4, i % 2 ? '#4f7a4a' : '#3f6a3a');
  });
  // Sandaran kursi kayu di belakang tiap kursi.
  TABLE_SEATS.forEach(x => {
    px(g, x - 10, 72, 20, 34, '#3a2414'); px(g, x - 9, 73, 18, 3, '#8a5a36'); px(g, x - 9, 73, 18, 1, '#b07a4e');
    [x - 8, x - 3, x + 2, x + 7].forEach(sx => px(g, sx, 76, 2, 28, '#7a4e2e'));
  });
}
function paintDiningTables(g) {
  TABLE_X.forEach(x => {
    const t = TABLE_TOP;
    g.globalAlpha = 0.3; ell(g, x, t + 30, 40, 5, '#2a1a12'); g.globalAlpha = 1;
    // Empat kaki kayu: dua belakang lebih gelap dan pendek, dua depan lebih panjang.
    [[-24, 24, '#3a2414', '#5a3a22'], [24, 24, '#3a2414', '#5a3a22'], [-32, 30, '#4a301e', '#7a4e30'], [32, 30, '#4a301e', '#7a4e30']].forEach(([dx, len, dark, lite]) => {
      for (let j = 0; j < len; j++) { const w = j > len - 4 ? 3 : 4; px(g, x + dx - 2, t + 3 + j, w, 1, dark); px(g, x + dx - 2, t + 3 + j, 1, 1, lite); }
      px(g, x + dx - 2, t + 2 + len, 4, 1, '#1e140e');
    });
    // Palang penguat di antara kaki depan.
    px(g, x - 30, t + 20, 60, 2, '#4a301e'); px(g, x - 30, t + 20, 60, 1, '#6a4428');
    // Daun meja lebar dengan bibir tebal.
    ell(g, x, t + 3, 41, 8, '#3a2414');
    px(g, x - 40, t + 1, 81, 4, '#5a3a22'); px(g, x - 40, t + 4, 81, 1, '#3a2414');
    ell(g, x, t + 1, 40, 7, '#4a2e1c'); ell(g, x, t, 39, 6, '#a8744a'); ell(g, x - 5, t - 1, 29, 3, '#c48a5a');
    px(g, x - 34, t + 2, 68, 1, '#7a4e30');
  });
}

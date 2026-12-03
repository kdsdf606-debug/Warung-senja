// Pasar Besar (tujuan bus ke tengah kota): alun-alun pasar yang dikelilingi toko.
// Dari kiri ke kanan: Toko Alat, Toko Rempah dan Jamu, gerbang pasar dengan menara jam,
// Toko Bibit dan Tanaman, Toko Pakaian, Toko Perabot. Halte untuk pulang ada di kiri depan.
// Lapisan diam digambar sekali lalu diwarnai jam (World.litStreet); orang, merpati, bendera, dan jarum jam digambar tiap frame.
// Toko yang bisa dimasuki: ALAT (src/alat.js, pancing, panci, pisau), BIBIT (src/bibit.js, benih sayur), dan PERABOT (src/perabot.js, alat makan dan hiasan warung).
// Toko lain hanya hiasan: tidak ada tanda, tidak disorot, tidak bisa diketuk.

function createPasar(shop, onLeave, onShop) {
  // Papan nama toko: lebarnya tetap, jadi bahasa Filipino memakai nama papan yang lebih pendek (teks lain tetap lewat kamus).
  const SIGN = (id, fil) => (LANG === 'fil' ? fil : id);
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const BY = 190;                                   // garis tanah semua bangunan
  const HALTE_R = { x: 6, y: 270, w: 92, h: 52 };
  const SHOPS = [
    { id: 'alat', open: true, label: 'ALAT', name: 'TOKO ALAT', x: 6, w: 112, h: 94 },
    { id: 'rempah', label: 'REMPAH', name: 'TOKO REMPAH DAN JAMU', x: 119, w: 97, h: 84 },
    { id: 'bibit', open: true, label: 'BIBIT', name: 'TOKO BIBIT DAN TANAMAN', x: 312, w: 124, h: 88 },
    { id: 'baju', label: 'PAKAIAN', name: 'TOKO PAKAIAN', x: 436, w: 98, h: 88 },
    { id: 'perabot', open: true, label: 'PERABOT', name: 'TOKO PERABOT', x: 534, w: 100, h: 82 },
  ];
  SHOPS.forEach(s => { s.r = { x: s.x, y: BY - s.h - 14, w: s.w, h: s.h + 14 }; });
  const GATE = { x: 216, w: 96 }, CLOCK = { x: 264, y: BY - 112 };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
  const dot = (q, x, y, c) => px(q, x, y, 1, 1, c);
  const sh = c => World.shade(c);

  let t = 0, T = 0, mouse = [320, 180], note = '', noteT = 0, back = false;   // back: baru keluar dari dalam toko, jadi spanduk nama tempat tidak muncul lagi
  const shopAt = (x, y) => SHOPS.find(s => s.open && inRect(s.r, x, y));

  // ---------- permukaan dinding ----------
  function brick(q, x, y, w, h, c1, c2) { px(q, x, y, w, h, c1); for (let j = 0; j < h; j += 4) { px(q, x, y + j + 3, w, 1, c2); for (let i = ((j >> 2) % 2) * 4; i < w; i += 8) px(q, x + i, y + j, 1, 4, c2); } }
  function planks(q, x, y, w, h, c1, c2) { px(q, x, y, w, h, c1); for (let i = 0; i < w; i += 5) px(q, x + i, y, 1, h, c2); for (let i = 0; i < w; i += 5) if (noise(i, y) > 0.55) px(q, x + i + 2, y + Math.floor(noise(y, i) * (h - 3)), 1, 2, c2); }
  function plaster(q, x, y, w, h, c1, c2) { px(q, x, y, w, h, c1); for (let i = 0; i < w * h / 12; i++) dot(q, x + noise(i, 5) * w, y + noise(5, i) * h, c2); }
  function tiles(q, x, y, w, h, c1, c2) { px(q, x, y, w, h, c1); for (let j = 0; j < h; j += 5) px(q, x, y + j, w, 1, c2); for (let i = 0; i < w; i += 5) px(q, x + i, y, 1, h, c2); }
  function win(q, x, y, w, h) {
    px(q, x - 1, y - 1, w + 2, h + 2, C.ink); px(q, x, y, w, h, '#ffd27a'); px(q, x, y + h - 2, w, 2, '#e9a95f'); px(q, x + 1, y + 1, Math.max(1, w - 3), 1, '#fff0b8');
    if (w > 7) px(q, x + (w >> 1), y, 1, h, C.ink); px(q, x - 2, y + h + 1, w + 4, 1, '#c9b8a0');
  }
  function door(q, x, y, w, h, c) { px(q, x - 1, y - 1, w + 2, h + 1, C.ink); px(q, x, y, w, h, c); px(q, x, y, w, 1, 'rgba(255,255,255,.25)'); px(q, x + 2, y + 3, w - 4, h * 0.4, '#ffd27a'); px(q, x + w - 4, y + (h >> 1) + 2, 2, 2, '#e8c24a'); }
  function awning(q, x, y, w, h, a, b) {
    px(q, x, y, w, h + 2, C.ink);
    for (let i = 0; i < w - 2; i++) px(q, x + 1 + i, y + 1, 1, h - 1, (i >> 2) % 2 ? b : a);
    for (let i = 0; i < w - 2; i += 4) px(q, x + 1 + i, y + h, 3, 1, (i >> 2) % 2 ? b : a);
    px(q, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.35)');
  }
  function sign(q, x, y, w, h, bg, fg, s) { px(q, x, y, w, h, C.ink); px(q, x + 1, y + 1, w - 2, h - 2, bg); px(q, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.28)'); txtC(q, s, x + w / 2, y + ((h - 5) >> 1), fg); }
  function cornice(q, x, y, w, c, c2) { px(q, x - 3, y - 6, w + 6, 7, C.ink); px(q, x - 2, y - 5, w + 4, 5, c); px(q, x - 2, y - 5, w + 4, 1, 'rgba(255,255,255,.3)'); for (let i = 0; i < w + 2; i += 6) px(q, x - 1 + i, y - 1, 3, 2, c2); }
  function shadowBase(q, x, w) { alpha(q, 0.28, () => px(q, x, BY, w, 3, '#2a2230')); }

  // ---------- benda-benda kecil ----------
  function pot(q, x, y, w, h, c) { px(q, x, y - h, w, h, C.ink); px(q, x + 1, y - h + 1, w - 2, h - 2, c); px(q, x + 1, y - h + 1, 1, h - 2, 'rgba(255,255,255,.3)'); px(q, x - 1, y - h, w + 2, 2, C.ink); px(q, x, y - h, w, 1, '#d8d0c0'); }
  function pan(q, x, y, r, c) { ell(q, x, y, r, r, C.ink); ell(q, x, y, r - 1, r - 1, c); ell(q, x - 1, y - 1, Math.max(1, r - 3), Math.max(1, r - 3), '#8e949c'); px(q, x + r - 1, y, 5, 1, '#5a3d28'); px(q, x + r + 3, y, 2, 2, '#c8a060'); }
  function sack(q, x, y, w, h, c, fill) { px(q, x, y - h, w, h, C.ink); px(q, x + 1, y - h + 1, w - 2, h - 1, c); px(q, x + 1, y - h + 1, 1, h - 1, 'rgba(255,255,255,.25)'); ell(q, x + w / 2, y - h, (w >> 1) - 1, 2, fill); px(q, x + 2, y - h * 0.5, w - 4, 1, 'rgba(0,0,0,.18)'); }
  function plant(q, x, y, kind) {
    pot(q, x - 3, y, 7, 5, '#b8603c');
    if (kind === 0) { for (let i = 0; i < 5; i++) { px(q, x - 2 + i, y - 12 + Math.abs(i - 2) * 2, 1, 7 - Math.abs(i - 2) * 2, i % 2 ? '#4f9a46' : '#76b858'); } }
    else if (kind === 1) { px(q, x, y - 12, 1, 8, '#3f7a34'); ell(q, x, y - 13, 3, 3, '#e8708a'); dot(q, x, y - 13, '#ffd95a'); ell(q, x - 3, y - 8, 2, 1, '#4f9a46'); ell(q, x + 3, y - 7, 2, 1, '#4f9a46'); }
    else { ell(q, x, y - 9, 4, 4, '#3f8a3a'); ell(q, x - 1, y - 10, 3, 3, '#5fae4c'); dot(q, x + 2, y - 8, '#e03a28'); dot(q, x - 2, y - 7, '#e03a28'); }
  }
  function jar(q, x, y, c) { px(q, x, y - 6, 5, 6, C.ink); px(q, x + 1, y - 5, 3, 4, c); px(q, x + 1, y - 7, 3, 1, '#c8a060'); }
  function fish(q, x, y, c) { ell(q, x, y, 5, 2, c); px(q, x + 5, y - 2, 2, 5, c); dot(q, x - 3, y - 1, '#1c1519'); px(q, x - 1, y + 1, 4, 1, 'rgba(255,255,255,.35)'); }

  // ---------- toko-toko ----------
  // Toko Alat (desain baru): ukuran, letak, dan area ketuk sama dengan yang lama.
  // Warna kaca yang menyala malam: LIT, LIT2, LITHI (dibaca World.extractLights).
  const LIT = '#ffd27a', LIT2 = '#e9a95f', LITHI = '#fff0b8';
  // ---------- BARU ----------
  // Warna kaca yang menyala malam hanya LIT, LIT2, LITHI (di atas); warna lain tidak boleh sama dengan itu.
  const BRASS = '#d8b45a', BRASS_D = '#8a6a2e', STEEL = '#aeb4bc', STEEL_D = '#6a707c', WOOD = '#b8905e', WOOD_D = '#6b4630', CREAM = '#efe3c6', STONE = '#a89c86';

  function brickWall(q, x, y, w, h) {
    px(q, x, y, w, h, '#7a3e2f');
    const BR = ['#a8573c', '#b0604a', '#9c4e36', '#b56a4c', '#a05039'];
    for (let r = 0; r * 4 < h; r++) {
      const yy = y + r * 4, hh = Math.min(3, h - r * 4);
      for (let c = -1; c * 8 < w + 8; c++) {
        const xx = x + c * 8 + ((r & 1) ? 4 : 0), x0 = Math.max(xx, x), x1 = Math.min(xx + 7, x + w);
        if (x1 <= x0) continue;
        px(q, x0, yy, x1 - x0, hh, BR[Math.floor(noise(c + r * 7, r + 3) * BR.length)]);
        px(q, x0, yy, x1 - x0, 1, 'rgba(255,205,175,.16)');
        if (noise(c * 3, r * 5) > 0.82) px(q, x0 + 1 + Math.floor(noise(r, c) * 3), yy + 1, 2, 1, 'rgba(60,20,15,.28)');
      }
    }
  }
  function steelPost(q, x, y, h) {
    px(q, x - 1, y, 7, h, C.ink); px(q, x, y, 5, h, '#4b4f5a');
    px(q, x, y, 1, h, '#7a808e'); px(q, x + 1, y, 1, h, '#5f6572'); px(q, x + 4, y, 1, h, '#2f323b');
    for (let j = 5; j < h - 6; j += 8) dot(q, x + 2, y + j, '#b4bac6');
    px(q, x - 1, y + h - 4, 7, 4, '#3a3d46'); px(q, x - 1, y + h - 4, 7, 1, '#7a808e');
    px(q, x - 1, y, 7, 2, '#3a3d46'); px(q, x - 1, y, 7, 1, '#7a808e');
  }
  function gear(q, cx, cy) {
    const B = BRASS;
    px(q, cx - 1, cy - 3, 3, 1, B); px(q, cx - 1, cy + 3, 3, 1, B); px(q, cx - 3, cy - 1, 1, 3, B); px(q, cx + 3, cy - 1, 1, 3, B);
    dot(q, cx - 2, cy - 2, B); dot(q, cx + 2, cy - 2, B); dot(q, cx - 2, cy + 2, B); dot(q, cx + 2, cy + 2, B);
    ell(q, cx, cy, 2, 2, B); dot(q, cx, cy, '#27446f'); dot(q, cx - 1, cy - 1, '#f0d890');
  }
  function awningNew(q, x, y, w, h, a, b) {
    px(q, x - 1, y - 2, w + 2, 2, BRASS_D); px(q, x - 1, y - 2, w + 2, 1, BRASS);
    px(q, x, y, w, h + 2, C.ink);
    for (let i = 0; i < w - 2; i++) px(q, x + 1 + i, y + 1, 1, h - 1, (i >> 2) % 2 ? b : a);
    for (let i = 0; i < w - 2; i += 4) { px(q, x + 1 + i, y + 1, 1, h - 1, 'rgba(0,0,0,.14)'); px(q, x + 2 + i, y + 2, 1, h - 2, 'rgba(255,255,255,.07)'); }
    px(q, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.38)'); px(q, x + 1, y + h - 2, w - 2, 1, 'rgba(0,0,0,.14)');
    for (let i = 0; i < w - 2; i += 4) { const c = (i >> 2) % 2 ? b : a; px(q, x + 1 + i, y + h, 3, 1, c); dot(q, x + 2 + i, y + h + 1, c); }
    alpha(q, 0.3, () => px(q, x + 2, y + h + 2, w - 4, 3, C.ink));
  }
  function pot2(q, x, yb, w, h, c, hi, rim) {
    const y = yb - h;
    px(q, x - 1, y - 1, w + 2, h + 1, C.ink); px(q, x, y, w, h, c); px(q, x, y, 1, h, hi); px(q, x + w - 2, y + 1, 1, h - 1, 'rgba(0,0,0,.22)');
    px(q, x, y, w, 2, rim); px(q, x - 2, y + 2, 2, 3, C.ink); px(q, x + w, y + 2, 2, 3, C.ink); dot(q, x - 1, y + 3, STEEL_D); dot(q, x + w, y + 3, STEEL_D);
    px(q, x + 1, yb - 1, w - 2, 1, 'rgba(0,0,0,.25)');
  }
  function pegTool(q, k, cx, y, sh) {
    const c = col => (sh ? 'rgba(12,18,20,.5)' : col);
    if (k === 0) { px(q, cx - 3, y, 7, 3, c(STEEL)); px(q, cx + 4, y + 1, 2, 1, c(STEEL)); px(q, cx - 3, y, 7, 1, c('#d6dbe0')); px(q, cx, y + 3, 2, 10, c(WOOD)); px(q, cx, y + 3, 1, 10, c('#d8b07c')); }
    if (k === 1) { px(q, cx - 2, y, 6, 3, c(STEEL)); px(q, cx, y, 2, 2, c('#3c4a4f')); px(q, cx, y + 3, 2, 9, c('#8e949c')); px(q, cx, y + 3, 1, 9, c('#c4cad2')); ell(q, cx + 1, y + 13, 2, 1, c('#8e949c')); }
    if (k === 2) { px(q, cx - 7, y + 2, 12, 4, c('#bcc2ca')); for (let i = 0; i < 12; i += 2) dot(q, cx - 7 + i, y + 6, c('#6a707c')); px(q, cx - 7, y + 2, 12, 1, c('#e8ecef')); px(q, cx + 5, y, 4, 8, c('#8a5a38')); dot(q, cx + 6, y + 2, c('#3c4a4f')); px(q, cx + 5, y, 4, 1, c('#b8905e')); }
    if (k === 3) { px(q, cx, y, 1, 10, c('#8e949c')); ell(q, cx, y + 12, 3, 2, c(STEEL)); ell(q, cx, y + 12, 2, 1, c('#4e5a60')); }
    if (k === 4) { px(q, cx - 1, y, 3, 5, c(STEEL)); dot(q, cx, y + 2, c('#4e5a60')); px(q, cx - 2, y + 5, 1, 8, c('#c9524a')); px(q, cx + 2, y + 5, 1, 8, c('#c9524a')); px(q, cx - 1, y + 5, 3, 1, c(STEEL_D)); }
    if (k === 5) { px(q, cx, y, 3, 9, c('#d0d6dc')); px(q, cx, y, 1, 9, c('#f0f4f6')); dot(q, cx + 2, y, c('#8e949c')); px(q, cx, y + 9, 3, 5, c('#5a3d28')); dot(q, cx + 1, y + 11, c(BRASS)); }
    if (k === 6) { ell(q, cx, y + 6, 5, 5, c('#2c2a30')); ell(q, cx, y + 6, 4, 4, c('#4a4e56')); ell(q, cx - 1, y + 5, 2, 2, c('#70767e')); px(q, cx, y + 11, 2, 4, c('#8a5a38')); }
  }
  function tokoAlat(q, s) {
    const { x, w, h } = s, top = BY - h, R = x + w;                  // x 6, R 118, top 96
    // ---- dinding bata, bertekstur ----
    px(q, x - 1, top - 1, w + 2, h + 1, C.ink);
    brickWall(q, x, top, w, h);
    alpha(q, 0.2, () => { px(q, x, top, w, 4, C.ink); px(q, x, top + 4, w, 4, '#3a2230'); });         // jelaga di bawah kornis
    alpha(q, 0.1, () => px(q, x, top + 8, w, 6, C.ink));
    // ---- kornis krem bergigi, ukuran sama dengan lama (tinggi 6, selebar gedung + 3) ----
    px(q, x - 3, top - 6, w + 6, 7, C.ink);
    px(q, x - 2, top - 5, w + 4, 2, CREAM); px(q, x - 2, top - 5, w + 4, 1, '#fff8e4'); px(q, x - 2, top - 3, w + 4, 1, '#b8a888');
    px(q, x - 2, top - 2, w + 4, 2, '#8a4430');
    for (let i = 0; i < w + 3; i += 6) { px(q, x - 2 + i, top - 2, 4, 2, '#e4d6b4'); px(q, x - 2 + i, top - 2, 4, 1, '#f4ead0'); }
    alpha(q, 0.3, () => px(q, x, top + 1, w, 2, C.ink));
    // ---- tiang baja di kedua sisi ----
    steelPost(q, x, top, h - 10); steelPost(q, R - 5, top, h - 10);
    // ---- papan nama: pelat enamel biru bertepi kuningan, dua roda gigi ----
    const sx = x + 12, sy = top + 6, sw = w - 24, sh = 13;
    px(q, sx - 1, sy - 1, sw + 2, sh + 2, C.ink); px(q, sx, sy, sw, sh, BRASS_D); px(q, sx, sy, sw, 1, '#ecd080'); px(q, sx, sy + sh - 1, sw, 1, '#5e4616');
    px(q, sx + 2, sy + 2, sw - 4, sh - 4, '#27446f'); px(q, sx + 2, sy + 2, sw - 4, 1, '#3d6296'); px(q, sx + 2, sy + sh - 3, sw - 4, 1, '#1b3254');
    [[sx + 1, sy + 1], [sx + sw - 2, sy + 1], [sx + 1, sy + sh - 2], [sx + sw - 2, sy + sh - 2]].forEach(([a, b]) => dot(q, a, b, '#f0dc98'));
    gear(q, sx + 10, sy + 6); gear(q, sx + sw - 11, sy + 6);
    txtC(q, SIGN('TOKO ALAT', 'GAMIT-KUSINA'), sx + sw / 2, sy + 4, '#f6ecce');
    alpha(q, 0.3, () => px(q, sx + 1, sy + sh + 1, sw - 2, 2, C.ink));
    // ---- lampu dinding kuningan (menyala malam) ----
    [x + 7, R - 9].forEach(lx => { px(q, lx - 1, top + 22, 5, 1, BRASS_D); px(q, lx - 1, top + 23, 5, 5, C.ink); px(q, lx, top + 24, 3, 3, LIT); dot(q, lx, top + 24, LITHI); px(q, lx - 1, top + 28, 5, 1, BRASS_D); px(q, lx + 1, top + 29, 1, 2, C.ink); });
    // ---- panel papan berlubang berisi perkakas ----
    const pbx = x + 14, pby = top + 22, pbw = w - 28, pbh = 19;
    px(q, pbx - 1, pby - 1, pbw + 2, pbh + 2, C.ink); px(q, pbx, pby, pbw, pbh, WOOD_D); px(q, pbx, pby, pbw, 1, '#8f6444'); px(q, pbx, pby + pbh - 1, pbw, 1, '#4a2f1e');
    px(q, pbx + 2, pby + 2, pbw - 4, pbh - 4, '#3c4a4f');
    for (let j = pby + 4; j < pby + pbh - 3; j += 3) for (let i = pbx + 4; i < pbx + pbw - 3; i += 3) dot(q, i, j, '#2b363a');
    alpha(q, 0.35, () => px(q, pbx + 2, pby + 2, pbw - 4, 2, '#0e1618'));
    const cxs = [0.1, 0.26, 0.42, 0.575, 0.72, 0.84, 0.94].map(f => Math.round(pbx + f * pbw));
    cxs.forEach((cx, k) => { pegTool(q, k, cx + 1, pby + 4, true); });
    cxs.forEach((cx, k) => { pegTool(q, k, cx, pby + 3, false); dot(q, cx, pby + 2, '#8a8f98'); });
    // ---- kanopi garis biru-krem dengan batang kuningan ----
    awningNew(q, x + 4, top + 46, w - 8, 8, '#2c4f86', '#f6ecce');
    // ---- jendela etalase berbingkai kayu ----
    const gx = x + 10, gy = top + 60, gw = 40, gh = 21;
    px(q, gx - 3, gy - 3, gw + 6, gh + 6, C.ink); px(q, gx - 2, gy - 2, gw + 4, gh + 4, '#5a3d28'); px(q, gx - 2, gy - 2, gw + 4, 1, '#8a6a48'); px(q, gx - 2, gy - 2, 1, gh + 4, '#7a5a3a');
    px(q, gx, gy, gw, gh, LIT); px(q, gx, gy + gh - 2, gw, 2, LIT2);
    for (let i = 0; i < 6; i++) dot(q, gx + 1 + i, gy + 1 + (i >> 1), LITHI); px(q, gx + gw - 8, gy + 1, 3, 1, LITHI); px(q, gx + gw - 6, gy + 2, 2, 1, LITHI);
    // rak atas: ketel enamel, panci merah, balok pisau, kaleng
    const b1 = gy + 9;
    ell(q, gx + 7, b1 - 3, 4, 3, C.ink); ell(q, gx + 7, b1 - 3, 3, 2, '#d9dde2'); px(q, gx + 3, b1 - 5, 2, 1, C.ink); dot(q, gx + 11, b1 - 4, C.ink); px(q, gx + 6, b1 - 7, 3, 1, C.ink); dot(q, gx + 7, b1 - 7, '#8e949c'); px(q, gx + 6, b1 - 4, 1, 2, '#ffffff');
    px(q, gx + 14, b1 - 7, 10, 7, C.ink); px(q, gx + 15, b1 - 5, 8, 5, '#c9524a'); px(q, gx + 14, b1 - 7, 10, 2, '#8e949c'); px(q, gx + 18, b1 - 9, 2, 2, C.ink); px(q, gx + 15, b1 - 5, 1, 5, '#e8786a');
    px(q, gx + 27, b1 - 8, 8, 8, C.ink); px(q, gx + 28, b1 - 7, 6, 7, '#8a5a38'); [29, 31, 33].forEach(o => px(q, gx + o, b1 - 11, 1, 3, C.ink)); px(q, gx + 28, b1 - 7, 6, 1, '#b8905e');
    px(q, gx + 36, b1 - 5, 4, 5, C.ink); px(q, gx + 37, b1 - 4, 2, 3, '#e8b64c'); px(q, gx + 36, b1 - 5, 4, 1, STEEL);
    px(q, gx, b1, gw, 2, '#6b4a2e'); px(q, gx, b1, gw, 1, '#9a7448');
    // rak bawah: kotak perkakas, kaleng cat, gulungan tali, kotak paku
    const b2 = gy + gh - 3;
    px(q, gx + 2, b2 - 6, 14, 7, C.ink); px(q, gx + 3, b2 - 4, 12, 4, '#c9524a'); px(q, gx + 3, b2 - 5, 12, 1, '#e8786a'); px(q, gx + 6, b2 - 8, 6, 2, STEEL_D); px(q, gx + 9, b2 - 4, 2, 2, BRASS);
    px(q, gx + 18, b2 - 7, 8, 8, C.ink); px(q, gx + 19, b2 - 6, 6, 7, STEEL); px(q, gx + 19, b2 - 4, 6, 3, '#2c4f86'); px(q, gx + 19, b2 - 6, 6, 1, '#d8dde2');
    ell(q, gx + 31, b2 - 3, 5, 3, C.ink); ell(q, gx + 31, b2 - 3, 4, 2, '#a8884a'); ell(q, gx + 31, b2 - 3, 1, 1, '#4a3a22'); px(q, gx + 28, b2 - 4, 4, 1, '#c8a870');
    px(q, gx + 37, b2 - 5, 4, 5, C.ink); px(q, gx + 38, b2 - 4, 2, 3, '#f6ecce'); px(q, gx + 38, b2 - 3, 2, 1, '#c9524a');
    px(q, gx + (gw >> 1), gy, 1, 9, '#5a3d28');                                         // pilar tengah kaca atas
    px(q, gx - 4, gy + gh + 1, gw + 8, 3, '#cfc4aa'); px(q, gx - 4, gy + gh + 1, gw + 8, 1, '#efe6d0'); px(q, gx - 4, gy + gh + 3, gw + 8, 1, C.ink);
    // ---- papan pisau di dinding ----
    const rx = x + 55, ry = top + 61, rw = 16, rh = 21;
    px(q, rx - 1, ry - 1, rw + 2, rh + 2, C.ink); px(q, rx, ry, rw, rh, WOOD_D); px(q, rx, ry, rw, 1, '#8f6444'); px(q, rx, ry + 9, rw, 1, '#4e3322'); px(q, rx, ry + 17, rw, 1, '#4e3322');
    px(q, rx + 2, ry + 3, rw - 4, 2, '#8e949c'); px(q, rx + 2, ry + 3, rw - 4, 1, '#c4cad2');
    [3, 6, 9, 12].forEach((o, i) => { const bl = [7, 5, 6, 4][i]; px(q, rx + o, ry + 5, 2, bl, '#d0d6dc'); px(q, rx + o, ry + 5, 1, bl, '#f0f4f6'); px(q, rx + o, ry + 5 + bl, 2, 3, '#2a1a12'); });
    px(q, rx + 2, ry + 12, rw - 4, 2, '#8e949c'); px(q, rx + 2, ry + 12, rw - 4, 1, '#c4cad2');
    [4, 8, 12].forEach(o => { px(q, rx + o, ry + 14, 1, 4, WOOD); ell(q, rx + o, ry + 18, 1, 1, WOOD); });
    
    // ---- pintu kayu jati berkaca ----
    const dx = R - 32, dw = 20, dy = BY - 40;
    px(q, dx - 3, dy - 2, dw + 6, 42, C.ink); px(q, dx - 2, dy - 1, dw + 4, 41, '#d8ccb0'); px(q, dx - 2, dy - 1, 1, 41, '#efe6d0'); px(q, dx + dw + 1, dy - 1, 1, 41, '#b8a888');
    px(q, dx, dy + 1, dw, 39, C.ink); px(q, dx + 1, dy + 2, dw - 2, 38, '#4a3022');
    px(q, dx + 2, dy + 4, dw - 4, 17, '#6a4630'); px(q, dx + 3, dy + 5, dw - 6, 15, LIT); px(q, dx + 3, dy + 18, dw - 6, 2, LIT2);
    px(q, dx + (dw >> 1), dy + 5, 1, 15, '#2a1a12'); px(q, dx + 3, dy + 11, dw - 6, 1, '#2a1a12'); px(q, dx + 4, dy + 6, 3, 1, LITHI); dot(q, dx + 4, dy + 7, LITHI);
    px(q, dx + 3, dy + 23, dw - 6, 11, '#3a2418'); px(q, dx + 3, dy + 23, dw - 6, 1, '#6a4630'); px(q, dx + 3, dy + 23, 1, 11, '#6a4630'); px(q, dx + dw - 4, dy + 24, 1, 10, '#241610');
    px(q, dx + dw - 6, dy + 20, 4, 8, BRASS_D); px(q, dx + dw - 5, dy + 21, 2, 6, BRASS); dot(q, dx + dw - 5, dy + 21, '#f0d890');
    px(q, dx + 2, dy + 35, dw - 4, 4, '#b08a3a'); px(q, dx + 2, dy + 35, dw - 4, 1, '#e4c470');
    // ---- plint batu ----
    px(q, x, BY - 11, w, 1, C.ink); px(q, x, BY - 10, w, 10, STONE); px(q, x, BY - 10, w, 1, '#d8ccb0');
    px(q, x, BY - 5, w, 1, '#8a7e68');
    for (let r = 0; r < 2; r++) for (let i = (r ? 7 : 0); i < w; i += 14) px(q, x + i, BY - 10 + r * 5, 1, 5, '#8a7e68');
    for (let i = 0; i < 40; i++) dot(q, x + noise(i, 9) * w, BY - 9 + noise(9, i) * 8, i % 2 ? '#b8ac96' : '#968a74');
    px(q, dx - 3, BY - 3, dw + 6, 3, '#cfc4aa'); px(q, dx - 3, BY - 3, dw + 6, 1, '#efe6d0'); px(q, dx - 3, BY - 1, dw + 6, 1, '#a89c86');
    steelPost(q, x, top, h - 10); steelPost(q, R - 5, top, h - 10);                                    // tiang digambar lagi di atas plint
    shadowBase(q, x, w);
    // ---- depan toko: panci bertumpuk, peti sendok, wajan, ember pancing ----
    pot2(q, x + 3, BY, 18, 9, '#7a8490', '#a8b2bc', '#c4cad2'); pot2(q, x + 5, BY - 9, 14, 7, '#c9524a', '#e8786a', '#f6ecce');
    ell(q, x + 12, BY - 17, 5, 2, C.ink); ell(q, x + 12, BY - 17, 4, 1, '#c4cad2'); px(q, x + 9, BY - 17, 4, 1, '#eef2f4'); px(q, x + 11, BY - 20, 3, 2, C.ink); dot(q, x + 12, BY - 19, '#6a707c');
    [0, 1, 2, 3, 4].forEach(i => { const hh = [14, 18, 12, 17, 13][i]; px(q, x + 27 + i * 3, BY - hh, 1, hh, i % 2 ? '#8a6a48' : '#b8905e'); });
    ell(q, x + 30, BY - 18, 2, 1, STEEL); ell(q, x + 36, BY - 17, 2, 1, STEEL_D);
    px(q, x + 24, BY - 12, 20, 12, C.ink);
    [0, 1, 2].forEach(i => { px(q, x + 25, BY - 11 + i * 4, 18, 3, i % 2 ? '#9a7648' : '#b08a58'); px(q, x + 25, BY - 11 + i * 4, 18, 1, i % 2 ? '#b08a58' : '#c8a470'); });
    px(q, x + 26, BY - 11, 2, 11, 'rgba(0,0,0,.2)'); px(q, x + 40, BY - 11, 2, 11, 'rgba(0,0,0,.2)');
    [[27, 10], [27, 3], [41, 10], [41, 3]].forEach(([a, b]) => dot(q, x + a, BY - b, '#4a3a22'));
    ell(q, x + 53, BY - 5, 9, 5, C.ink); ell(q, x + 53, BY - 5, 8, 4, '#3e3e48'); ell(q, x + 53, BY - 6, 6, 3, '#1f1f26'); px(q, x + 48, BY - 9, 4, 1, '#70707e');
    px(q, x + 61, BY - 6, 7, 3, C.ink); px(q, x + 61, BY - 5, 6, 1, '#b8905e'); px(q, x + 61, BY - 4, 6, 1, '#8a5a38'); px(q, x + 43, BY - 6, 2, 3, C.ink);
    px(q, x + 48, BY - 1, 10, 1, C.ink);
    ['#d8b878', '#c8a868', '#d8b878', '#c8a868'].forEach((c, i) => { const bx = x + 71 + i * 2, tx = x + 72 + i * 2; for (let t = 0; t <= 26; t++) { const ratio = t / 26; dot(q, bx + (tx - bx) * ratio, BY - 6 - t - (i % 2) * 2, t % 6 === 3 ? '#8a6a30' : c); } });
    px(q, x + 69, BY - 10, 10, 10, C.ink); px(q, x + 70, BY - 9, 8, 9, '#9aa4ac'); px(q, x + 69, BY - 10, 10, 2, '#6a747c'); px(q, x + 71, BY - 8, 1, 8, '#c4ccd2'); px(q, x + 74, BY - 8, 1, 8, '#7a848c'); px(q, x + 76, BY - 8, 1, 8, '#6a747c');
  }
  // Toko Rempah dan Jamu (desain baru): menempel ke Toko Alat tanpa celah (x 119 sampai 216).
  function tokoRempah(q, s) {
    const { x, w, h } = s, top = BY - h, R = x + w;                  // x 119, R 216, top 106
    const TEAK = '#5a3523', TEAK_H = '#8a5a3a', TEAK_D = '#3a2216', GREEN = '#2f6b4f', GREEN_L = '#4a8a68';
    // ---- dinding plester ocher bertekstur (kiri menempel ke tiang Toko Alat, tanpa celah) ----
    px(q, x, top, w, h, '#d89a54');
    for (let i = 0; i < w * h / 7; i++) { const n = noise(i, 11); dot(q, x + noise(i, 5) * w, top + noise(5, i) * h, n > 0.5 ? '#c4843e' : '#e4ae68'); }
    for (let k = 9; k < h - 6; k += 11) px(q, x, top + k, w, 1, 'rgba(150,90,40,.13)');
    alpha(q, 0.24, () => px(q, x, top, w, 4, C.ink)); alpha(q, 0.1, () => px(q, x, top + 4, w, 5, C.ink));
    px(q, R, top - 1, 1, h + 1, C.ink);
    // ---- atap genteng terakota bersisik, tidak melewati tembok bersama di kiri ----
    const rt = top - 14, rb = top + 1;
    for (let yy = rt; yy <= rb; yy++) {
      const k = (yy - rt) / (rb - rt), l = Math.round(x + 9 - 7 * k), r = Math.round(R - 9 + 13 * k), row = yy - rt;
      px(q, l, yy, r - l, 1, row % 3 === 0 ? '#b04a33' : row % 3 === 1 ? '#9c3f2b' : '#862f22');
      for (let xx = l + ((row >> 1) % 2 ? 3 : 0); xx < r; xx += 6) { px(q, xx, yy, 1, 1, '#6e281d'); if (row % 3 === 0) px(q, xx + 1, yy, 1, 1, '#c8603f'); }
      px(q, l - 1, yy, 1, 1, C.ink); px(q, r, yy, 1, 1, C.ink);
    }
    px(q, x + 7, rt - 3, w - 14, 3, C.ink); px(q, x + 8, rt - 2, w - 16, 1, '#c8603f'); px(q, x + 8, rt - 1, w - 16, 1, '#7a2f22');
    for (let i = x + 8; i < R - 8; i += 7) px(q, i, rt - 2, 3, 1, '#d97a55');
    // ---- balok atap jati dengan gigi kuningan ----
    px(q, x + 1, top, w + 3, 1, C.ink); px(q, x + 1, top + 1, w + 3, 3, TEAK); px(q, x + 1, top + 1, w + 3, 1, TEAK_H);
    for (let i = 0; i < w + 2; i += 6) px(q, x + 2 + i, top + 4, 2, 2, BRASS_D);
    alpha(q, 0.28, () => px(q, x, top + 6, w, 3, C.ink));
    // ---- tiang jati di kedua sisi ----
    const post = (px0) => { px(q, px0, top + 4, 5, h - 8, TEAK_D); px(q, px0, top + 4, 1, h - 8, TEAK_H); px(q, px0 + 1, top + 4, 1, h - 8, TEAK); px(q, px0 + 4, top + 4, 1, h - 8, '#24140c'); for (let j = 9; j < h - 14; j += 9) px(q, px0 + 2, top + j, 1, 2, '#6b4630'); px(q, px0 - 1, top + 4, 7, 2, BRASS_D); px(q, px0 - 1, top + 4, 7, 1, BRASS); px(q, px0 - 1, BY - 8, 7, 2, TEAK_D); };
    post(x); post(R - 6);
    // ---- papan nama jati bertepi kuningan ----
    const sx = x + 8, sy = top + 7, sw = w - 16, sh2 = 13;
    px(q, sx - 1, sy - 1, sw + 2, sh2 + 2, C.ink); px(q, sx, sy, sw, sh2, BRASS_D); px(q, sx + 1, sy + 1, sw - 2, sh2 - 2, BRASS); px(q, sx + 2, sy + 2, sw - 4, sh2 - 4, TEAK);
    for (let j = 0; j < sh2 - 4; j += 3) px(q, sx + 2, sy + 2 + j, sw - 4, 1, 'rgba(30,15,8,.35)');
    px(q, sx + 2, sy + 2, sw - 4, 1, TEAK_H);
    { const t = SIGN('REMPAH DAN JAMU', 'REKADO AT HERBAL'); txtC(q, t, sx + sw / 2, sy + 5, '#1e0f08'); txtC(q, t, sx + sw / 2, sy + 4, '#f2dfa6'); }
    [[sx + 3, sy + 3], [sx + sw - 4, sy + 3], [sx + 3, sy + sh2 - 4], [sx + sw - 4, sy + sh2 - 4]].forEach(([a, b]) => dot(q, a, b, '#f3d98a'));
    [[sx + 6, sy + 6], [sx + sw - 7, sy + 6]].forEach(([cx, cy]) => { dot(q, cx, cy, '#6fae54'); dot(q, cx + 1, cy - 1, '#4a8a68'); dot(q, cx - 1, cy + 1, '#4a8a68'); });
    // ---- rel gantung dengan cabai, bawang, rempah kering ----
    px(q, x + 10, top + 22, w - 20, 2, TEAK); px(q, x + 10, top + 22, w - 20, 1, TEAK_H); px(q, x + 10, top + 20, 1, 4, TEAK_D); px(q, R - 11, top + 20, 1, 4, TEAK_D);
    for (let i = 0, bx = x + 16; bx < R - 12; i++, bx += 10) {
      const t = i % 4, len = 3 + (i * 5) % 3, by = top + 24 + len;
      px(q, bx, top + 24, 1, len, '#5a3d28');
      if (t === 0) { [-2, 0, 2].forEach((k, n) => { ell(q, bx + k, by + 3, 1, 3, ['#c0392b', '#e04a36', '#a82c20'][n]); dot(q, bx + k, by - 1, '#4f7a34'); }); }
      else if (t === 1) { ell(q, bx, by + 3, 3, 3, '#a35a78'); dot(q, bx - 1, by + 2, '#d49ab0'); px(q, bx, by - 1, 1, 2, '#6a4a2a'); ell(q, bx + 3, by + 5, 2, 2, '#8a4a68'); }
      else if (t === 2) { poly(q, [[bx - 3, by], [bx + 4, by], [bx + 1, by + 8]], '#6f8f4a'); dot(q, bx, by + 2, '#9fbf6a'); dot(q, bx + 2, by + 3, '#4f6f34'); dot(q, bx - 1, by + 4, '#9fbf6a'); }
      else { ell(q, bx, by + 3, 3, 3, '#ece0c4'); dot(q, bx - 1, by + 2, '#fff8e4'); dot(q, bx + 1, by + 5, '#c9b88e'); px(q, bx, by - 1, 1, 2, '#c9b88e'); }
    }
    // ---- kanopi garis hijau-krem berlipat dengan batang kuningan ----
    const ax = x + 3, ay = top + 36, aw = w - 6, ah = 8;
    px(q, ax, ay, aw, ah + 3, C.ink);
    for (let i = 0; i < aw - 2; i++) { const c = (i >> 2) & 1 ? CREAM : GREEN; px(q, ax + 1 + i, ay + 1, 1, ah - 1, c); if (i % 4 === 3) px(q, ax + 1 + i, ay + 1, 1, ah - 1, 'rgba(0,0,0,.18)'); }
    for (let i = 0; i < aw - 2; i += 4) { const c = (i >> 2) & 1 ? CREAM : GREEN; px(q, ax + 1 + i, ay + ah, 3, 1, c); px(q, ax + 2 + i, ay + ah + 1, 1, 1, c); }
    px(q, ax + 1, ay + 1, aw - 2, 1, 'rgba(255,255,255,.35)'); px(q, ax + 1, ay + 4, aw - 2, 1, 'rgba(0,0,0,.12)');
    px(q, ax - 1, ay - 1, aw + 2, 1, BRASS); px(q, ax - 1, ay - 1, 2, 2, BRASS_D); px(q, ax + aw - 1, ay - 1, 2, 2, BRASS_D);
    alpha(q, 0.3, () => px(q, ax + 2, ay + ah + 3, aw - 4, 5, C.ink));
    // ---- etalase berbingkai jati: dua rak toples rempah dan jamu ----
    const wx = x + 10, wy = BY - 34, ww = 46, wh = 22;
    px(q, wx - 2, wy - 2, ww + 4, wh + 4, C.ink); px(q, wx - 1, wy - 1, ww + 2, wh + 2, TEAK); px(q, wx - 1, wy - 1, ww + 2, 1, TEAK_H);
    px(q, wx, wy, ww, wh, LIT); px(q, wx, wy + wh - 3, ww, 3, LIT2); px(q, wx + 1, wy + 1, ww - 4, 1, LITHI);
    const jarN = (jx, jy, jw, jh, c) => { px(q, jx, jy - jh, jw, jh, C.ink); px(q, jx + 1, jy - jh + 2, jw - 2, jh - 3, c); px(q, jx + 1, jy - jh + 2, 1, jh - 3, 'rgba(255,255,255,.3)'); px(q, jx, jy - jh, jw, 2, BRASS_D); px(q, jx + 1, jy - jh, jw - 2, 1, BRASS); };
    const JC = ['#b8302a', '#dca326', '#7a4a2a', '#4f7a34', '#e8dcc0', '#a35a78', '#6a3a1e'];
    px(q, wx, wy + 9, ww, 2, TEAK_H); px(q, wx, wy + 11, ww, 1, TEAK_D); px(q, wx, wy + 18, ww, 2, TEAK_H); px(q, wx, wy + 20, ww, 1, TEAK_D);
    for (let i = 0, jx = wx + 2; i < 7; i++, jx += 6 + (i % 2)) jarN(jx, wy + 9, 5 + (i % 2), 6 + ((i * 3) % 3), JC[i % 7]);
    for (let i = 0, jx = wx + 3; i < 6; i++, jx += 7 + (i % 2)) jarN(jx, wy + 18, 6, 6 + ((i * 2) % 3), JC[(i + 3) % 7]);
    px(q, wx + 15, wy, 1, wh, TEAK_D); px(q, wx + 31, wy, 1, wh, TEAK_D);
    px(q, wx - 3, wy + wh + 2, ww + 6, 1, '#d9ccb0'); px(q, wx - 3, wy + wh + 3, ww + 6, 1, '#8a7c64');
    // panel kayu di bawah etalase
    px(q, wx - 2, wy + wh + 4, ww + 4, 4, TEAK); for (let i = 0; i < ww + 4; i += 11) px(q, wx - 2 + i, wy + wh + 4, 1, 4, TEAK_D);
    // ---- lampu dinding kuningan di antara etalase dan pintu ----
    const lx = x + 60, ly = BY - 32;
    px(q, lx - 1, ly - 2, 5, 1, BRASS_D); px(q, lx - 2, ly - 1, 7, 1, C.ink); px(q, lx - 1, ly, 5, 8, C.ink); px(q, lx, ly + 1, 3, 6, LIT); px(q, lx, ly + 1, 3, 1, LITHI); px(q, lx, ly + 5, 3, 2, LIT2); px(q, lx - 2, ly + 8, 7, 1, BRASS_D); px(q, lx + 1, ly + 9, 1, 3, BRASS_D);
    // ---- pintu jati berkaca, bingkai batu krem, satu anak tangga ----
    const dx = R - 29, dw = 20, dy = BY - 36, dh = 36;
    px(q, dx - 3, dy - 3, dw + 6, dh + 3, C.ink); px(q, dx - 2, dy - 2, dw + 4, dh + 2, CREAM); px(q, dx - 2, dy - 2, dw + 4, 1, '#fff8e4'); px(q, dx - 2, dy - 1, 1, dh + 1, '#b8a888'); px(q, dx + dw + 1, dy - 1, 1, dh + 1, '#b8a888');
    px(q, dx, dy, dw, dh, TEAK); px(q, dx, dy, 1, dh, TEAK_H); px(q, dx + dw - 1, dy, 1, dh, TEAK_D);
    px(q, dx + 2, dy + 2, dw - 4, 14, LIT); px(q, dx + 2, dy + 13, dw - 4, 3, LIT2); px(q, dx + 2, dy + 2, dw - 4, 1, LITHI);
    px(q, dx + dw / 2, dy + 2, 1, 14, TEAK_D); px(q, dx + 2, dy + 8, dw - 4, 1, TEAK_D);
    px(q, dx + 2, dy + 18, dw - 4, dh - 24, TEAK_D); px(q, dx + 3, dy + 19, dw - 6, dh - 26, '#6b4630'); px(q, dx + 3, dy + 19, dw - 6, 1, TEAK_H);
    px(q, dx + 2, dy + dh - 5, dw - 4, 3, BRASS); px(q, dx + 2, dy + dh - 5, dw - 4, 1, '#f3d98a');
    px(q, dx + dw - 6, dy + 20, 2, 4, BRASS); dot(q, dx + dw - 6, dy + 20, '#f3d98a');
    // ---- plint batu bersusun ----
    px(q, x, BY - 4, dx - 3 - x, 4, STONE); px(q, dx + dw + 3, BY - 4, R - (dx + dw + 3), 4, STONE);
    px(q, x, BY - 4, w, 1, '#c9bda4');
    for (let i = 0; i < w; i += 10) { px(q, x + i, BY - 4, 1, 4, '#8a7c64'); px(q, x + i + 5, BY - 2, 1, 2, '#8a7c64'); } px(q, x, BY - 2, w, 1, 'rgba(0,0,0,.12)');
    px(q, dx - 4, BY - 2, dw + 8, 2, STONE); px(q, dx - 4, BY - 2, dw + 8, 1, '#d9ccb0');
    shadowBase(q, x, w);
    // ---- depan toko: karung rempah, peti jamu ----
    const spice = (sx0, sw0, sh0, body, mound, kind) => {
      px(q, sx0, BY - sh0, sw0, sh0, C.ink); px(q, sx0 + 1, BY - sh0 + 1, sw0 - 2, sh0 - 1, body); px(q, sx0 + 1, BY - sh0 + 1, 1, sh0 - 1, 'rgba(255,255,255,.25)');
      for (let j = 3; j < sh0 - 1; j += 3) px(q, sx0 + 2, BY - sh0 + j, sw0 - 4, 1, 'rgba(0,0,0,.14)');
      px(q, sx0 + 2, BY - sh0 * 0.5, sw0 - 4, 1, 'rgba(0,0,0,.18)');
      if (kind === 'stick') { for (let i = 0; i < 5; i++) px(q, sx0 + 2 + i * 2, BY - sh0 - 4 - (i % 2), 1, 5 + (i % 2), '#9a5a2e'); }
      else { ell(q, sx0 + sw0 / 2, BY - sh0, (sw0 >> 1) - 1, 2, mound); ell(q, sx0 + sw0 / 2 - 1, BY - sh0 - 1, (sw0 >> 1) - 3, 1, mound === '#c8362a' ? '#e0584a' : '#efc65a'); }
    };
    spice(x + 9, 13, 11, '#c9b48a', '#c8362a'); spice(x + 22, 13, 9, '#c9b48a', '#dca326'); spice(x + 35, 12, 12, '#c9b48a', '', 'stick');
    px(q, x + 48, BY - 8, 14, 8, C.ink); px(q, x + 49, BY - 7, 12, 6, TEAK_H); px(q, x + 49, BY - 7, 12, 1, '#b8905e'); px(q, x + 55, BY - 7, 1, 6, TEAK_D);
    [[50, '#b8742a'], [54, '#4f7a34'], [58, '#b8742a']].forEach(([o, c], i) => { px(q, x + o, BY - 15 + (i % 2), 3, 7 - (i % 2), C.ink); px(q, x + o + 1, BY - 13 + (i % 2), 1, 5 - (i % 2), c); px(q, x + o + 1, BY - 16 + (i % 2), 1, 2, '#d8b878'); });
  }
  // Gerbang Pasar (desain baru): menempel ke Toko Rempah (x 216) dan Toko Bibit (x 312), tanpa celah.
  function gerbang(q) {
    const x = 216, w = 96, R = x + w, top = BY - 44;                     // aula x 216-312, tinggi 44, tanah y 190
    const CX = CLOCK.x, tx = CX - 14;
    const TEAK = '#5a3523', TEAK_H = '#8a5a3a', TEAK_D = '#3a2216', ST1 = '#e2d4b2', ST2 = '#cfc09a', ST3 = '#b8a880', ST4 = '#efe4c8';
    const tile = (l, r, yy, row) => { px(q, l, yy, r - l, 1, row % 3 === 0 ? '#a04030' : row % 3 === 1 ? '#8a3a2a' : '#782f22'); for (let xx = l + ((row >> 1) % 2 ? 3 : 0); xx < r; xx += 6) { px(q, xx, yy, 1, 1, '#5e241a'); if (row % 3 === 0) px(q, xx + 1, yy, 1, 1, '#c05a3c'); } px(q, l - 1, yy, 1, 1, C.ink); px(q, r, yy, 1, 1, C.ink); };
    const ashlar = (ax, ay, aw, ah, hh = 5) => {
      px(q, ax, ay, aw, ah, ST1);
      for (let j = 0, r0 = 0; j < ah; j += hh, r0++) {
        px(q, ax, ay + j + hh - 1, aw, 1, ST3);
        for (let i = (r0 % 2) * 6; i < aw; i += 12) px(q, ax + i, ay + j, 1, hh, ST3);
        for (let i = (r0 % 2) * 6 + 1; i < aw; i += 12) px(q, ax + i, ay + j, Math.min(5, aw - i), 1, ST4);
      }
      for (let i = 0; i < aw * ah / 22; i++) dot(q, ax + noise(i, 21) * aw, ay + noise(21, i) * ah, noise(i, 4) > 0.5 ? ST2 : ST4);
    };
    // ---- menara jam: batu bersusun, pita jati, atap genteng runcing (bentuk dan letak sama) ----
    ashlar(tx, BY - 140, 28, 100);
    px(q, tx, BY - 140, 2, 100, 'rgba(0,0,0,.14)'); px(q, tx + 26, BY - 140, 2, 100, 'rgba(0,0,0,.2)');
    for (let j = BY - 138; j < BY - 42; j += 10) { px(q, tx, j, 4, 5, ST4); px(q, tx + 24, j + 5, 4, 5, ST4); px(q, tx, j, 4, 1, ST3); px(q, tx + 24, j + 5, 4, 1, ST3); }
    [[BY - 142, 4], [BY - 100, 3]].forEach(([yy, hh]) => { px(q, tx - 3, yy, 34, hh, C.ink); px(q, tx - 2, yy + 1, 32, hh - 2, TEAK); px(q, tx - 2, yy + 1, 32, 1, TEAK_H); for (let i = 0; i < 32; i += 6) px(q, tx - 2 + i, yy + hh - 1, 2, 1, BRASS_D); });
    for (let yy = BY - 172; yy < BY - 142; yy++) {                       // atap runcing bersisik
      const k = (yy - (BY - 172)) / 30, hw = 2 + 16 * k, l = Math.round(CX - hw), r = Math.round(CX + hw);
      const row = yy - (BY - 172); px(q, l, yy, r - l, 1, row % 3 === 0 ? '#a04030' : row % 3 === 1 ? '#8a3a2a' : '#782f22');
      for (let xx = l + ((row >> 1) % 2 ? 3 : 0); xx < r; xx += 6) px(q, xx, yy, 1, 1, '#5e241a');
      px(q, l - 1, yy, 1, 1, C.ink); px(q, r, yy, 1, 1, C.ink);
    }
    px(q, tx - 4, BY - 143, 36, 1, C.ink); px(q, CX, BY - 182, 1, 12, '#4a4e56'); px(q, CX - 2, BY - 178, 5, 1, '#4a4e56'); dot(q, CX, BY - 183, BRASS); dot(q, CX + 1, BY - 179, '#8a8e96');
    // jam: cincin kuningan, wajah krem (jarum digambar oleh game di atasnya)
    ell(q, CX, CLOCK.y, 13, 13, C.ink); ell(q, CX, CLOCK.y, 12, 12, BRASS_D); ell(q, CX, CLOCK.y, 12, 12, BRASS); ell(q, CX, CLOCK.y, 11, 11, '#f6ecce');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; px(q, CX + Math.sin(a) * 9, CLOCK.y - Math.cos(a) * 9, 1, 1, i % 3 === 0 ? '#1c1519' : '#3b2a20'); if (i % 3 === 0) px(q, CX + Math.sin(a) * 8, CLOCK.y - Math.cos(a) * 8, 1, 1, '#3b2a20'); }
    [[CX - 12, CLOCK.y - 12], [CX + 11, CLOCK.y - 12], [CX - 12, CLOCK.y + 11], [CX + 11, CLOCK.y + 11]].forEach(([a, b]) => dot(q, a, b, BRASS_D));
    [BY - 93, BY - 79].forEach(yy => { px(q, CX - 5, yy - 2, 10, 14, C.ink); px(q, CX - 4, yy - 1, 8, 12, ST4); win(q, CX - 3, yy, 6, 9); px(q, CX - 5, yy + 11, 10, 1, ST3); });
    // ---- badan aula: batu bersusun, menempel ke dinding Toko Rempah dan Toko Bibit ----
    ashlar(x, top, w, 44);
    px(q, x, top, 5, 44, ST2); px(q, x + w - 5, top, 5, 44, ST2);          // tiang sudut batu
    for (let j = 0; j < 44; j += 8) { px(q, x, top + j, 5, 4, ST4); px(q, x + w - 5, top + j + 4, 5, 4, ST4); px(q, x + 5, top + j, 1, 4, ST3); px(q, x + w - 6, top + j + 4, 1, 4, ST3); }
    px(q, x, top, w, 3, TEAK_H); px(q, x, top + 3, w, 1, TEAK_D);        // balok jati di bawah atap
    for (let i = 4; i < w - 2; i += 6) px(q, x + i, top + 4, 2, 2, BRASS_D);
    alpha(q, 0.22, () => px(q, x, top + 5, w, 4, C.ink));
    // ---- atap genteng rendah, rata di kiri dan kanan (tanpa celah) ----
    for (let yy = top - 10; yy < top; yy++) { const k = (yy - (top - 10)) / 10, l = Math.round(x + 6 - 6 * k), r = Math.round(R - 6 + 6 * k); tile(l, r, yy, yy - (top - 10)); }
    px(q, x + 5, top - 13, w - 10, 3, C.ink); px(q, x + 6, top - 12, w - 12, 1, '#c05a3c'); px(q, x + 6, top - 11, w - 12, 1, '#7a2f22');
    // ---- hiasan atas lengkung (tengah) dengan papan nama ----
    px(q, CX - 36, top - 19, 72, 19, C.ink); ashlar(CX - 35, top - 18, 70, 18, 4); px(q, CX - 36, top - 19, 72, 1, ST4);
    px(q, CX - 38, top - 3, 76, 3, C.ink); px(q, CX - 37, top - 2, 74, 1, ST4);
    const sx = CX - 30, sy = top - 16, sw = 60, sh2 = 11;
    px(q, sx - 1, sy - 1, sw + 2, sh2 + 2, C.ink); px(q, sx, sy, sw, sh2, BRASS_D); px(q, sx + 1, sy + 1, sw - 2, sh2 - 2, BRASS); px(q, sx + 2, sy + 2, sw - 4, sh2 - 4, '#8f3a2e'); px(q, sx + 2, sy + 2, sw - 4, 1, '#b4584a');
    { const t = SIGN('PASAR BESAR', 'PALENGKE'); txtC(q, t, CX, sy + 4, '#2a0f0a'); txtC(q, t, CX, sy + 3, '#ffe9bd'); }
    [[sx + 3, sy + 3], [sx + sw - 4, sy + 3], [sx + 3, sy + sh2 - 4], [sx + sw - 4, sy + sh2 - 4]].forEach(([a, b]) => dot(q, a, b, '#f3d98a'));
    px(q, CX - 36, top - 19, 3, 19, ST2); px(q, CX + 33, top - 19, 3, 19, ST2);
    // ---- lengkung gerbang: cincin batu dengan batu pasak, bukaan sama dengan yang lama ----
    const ay = BY - 34, sp = ay + 8;                                     // sp = garis awal lengkung (y 164)
    const ring = (rx, ry, c) => { for (let j = -ry; j <= 0; j++) { const s = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2))); px(q, CX - s, sp + j, s * 2 + 1, 1, c); } };
    ring(21, 14, C.ink); ring(20, 13, ST4); ring(17, 10, C.ink); ring(16, 9, '#2a2230');
    px(q, CX - 21, sp, 1, 190 - sp, C.ink); px(q, CX + 21, sp, 1, 190 - sp, C.ink); px(q, CX - 20, sp, 4, 190 - sp, ST4); px(q, CX + 17, sp, 4, 190 - sp, ST4);
    px(q, CX - 17, sp, 1, 190 - sp, C.ink); px(q, CX + 17, sp, 1, 190 - sp, C.ink); px(q, CX - 16, sp, 33, 190 - sp, '#2a2230');
    for (let a = -80; a <= 80; a += 20) for (const r of [17.5, 18.5, 19.5]) px(q, CX + Math.sin(a / 57.3) * r * 1.02, sp - Math.cos(a / 57.3) * r * 0.7, 1, 1, ST3);
    px(q, CX - 2, sp - 14, 5, 4, ST2); px(q, CX - 1, sp - 14, 3, 1, '#fff8e4'); dot(q, CX, sp - 12, BRASS);
    for (let j = sp + 4; j < 190; j += 8) { px(q, CX - 20, j, 4, 1, ST3); px(q, CX + 17, j + 4, 4, 1, ST3); }
    for (let i = 0; i < 5; i++) { px(q, CX - 13 + i * 6, ay + 8 + (i % 2) * 3, 2, 3, LIT); px(q, CX - 12 + i * 6, ay + 6 + (i % 2) * 3, 1, 2, '#5a3d28'); }   // lampion di dalam
    for (let i = 0; i < 4; i++) { px(q, CX - 13 + i * 8, BY - 12, 5, 12, ['#3a5a3a', '#6a3a2a', '#2c4f86', '#7a5a2a'][i]); ell(q, CX - 11 + i * 8, BY - 12, 3, 2, ['#76b858', '#d83a2a', '#6aa0c8', '#e8b64c'][i]); }
    // ---- lampu dinding kuningan di kedua sisi lengkung ----
    [CX - 36, CX + 33].forEach(lx => { px(q, lx - 1, 156, 5, 1, BRASS_D); px(q, lx - 2, 157, 7, 1, C.ink); px(q, lx - 1, 158, 5, 8, C.ink); px(q, lx, 159, 3, 6, LIT); px(q, lx, 159, 3, 1, LITHI); px(q, lx, 163, 3, 2, LIT2); px(q, lx - 2, 166, 7, 1, BRASS_D); px(q, lx + 1, 167, 1, 3, BRASS_D); });
    // ---- plint batu dan anak tangga ----
    px(q, x, BY - 4, w, 4, STONE); px(q, x, BY - 4, w, 1, '#c9bda4'); for (let i = 0; i < w; i += 10) { px(q, x + i, BY - 4, 1, 4, '#8a7c64'); px(q, x + i + 5, BY - 2, 1, 2, '#8a7c64'); } px(q, x, BY - 2, w, 1, 'rgba(0,0,0,.12)');
    px(q, CX - 21, BY - 2, 43, 2, STONE); px(q, CX - 21, BY - 2, 43, 1, '#d9ccb0');
    shadowBase(q, x, w);
  }
  // Toko Bibit dan Tanaman (desain baru): ukuran, letak, dan area ketuk sama dengan yang lama (x 312, w 124, h 88).
  function tokoBibit(q, s) {
    const { x, w, h } = s, top = BY - h, R = x + w;                      // x 312, R 436, top 102
    const GREEN = '#2f6b4f', GREEN_D = '#1f4a38', GREEN_L = '#4a8a68', IRON = '#2f4a3a';
    const TEAK = '#5a3523', TEAK_H = '#8a5a3a', TEAK_D = '#3a2216', MUST = '#c8962e';
    // ---- dinding papan susun (clapboard) bertekstur, bagian bawah papan hijau bertiang tegak ----
    for (let j = 0; j < h; j += 6) {
      const c = (j / 6) % 2 ? '#b09468' : '#b89c6e';
      px(q, x, top + j, w, 6, c); px(q, x, top + j, w, 1, '#cdb084'); px(q, x, top + j + 5, w, 1, '#7a6240');
      for (let k = 0; k < 4; k++) px(q, x + Math.floor(noise(j, k + 3) * (w - 4)) + 2, top + j + 1, 1, 4, '#8a7248');
      for (let k = 0; k < 9; k++) dot(q, x + noise(j + 7, k) * w, top + j + 2 + noise(k, j) * 2, k % 2 ? '#9c8258' : '#c8ac7a');
    }
    for (let i = 0; i < w * h / 40; i++) dot(q, x + noise(i, 8) * w, top + noise(8, i) * h, 'rgba(60,40,20,.2)');
    alpha(q, 0.22, () => px(q, x, top, w, 4, C.ink));
    px(q, x, top, 2, h, 'rgba(0,0,0,.16)'); px(q, x + w - 2, top, 2, h, 'rgba(0,0,0,.16)');
    const wy0 = BY - 26;                                                  // papan hijau di bawah (wainscot)
    px(q, x, wy0, w, 22, GREEN); for (let i = 0; i < w; i += 6) { px(q, x + i, wy0, 1, 22, GREEN_D); px(q, x + i + 1, wy0, 1, 22, GREEN_L); }
    px(q, x, wy0 - 1, w, 1, C.ink); px(q, x, wy0, w, 1, '#8fc09e'); px(q, x, wy0 + 1, w, 1, GREEN_D);
    // ---- atap kaca rumah tanam: rangka besi hijau, kaca bening berkilau, tanaman di dalam ----
    px(q, x - 3, top - 2, w + 6, 4, C.ink); px(q, x - 2, top - 1, w + 4, 2, IRON); px(q, x - 2, top - 1, w + 4, 1, GREEN_L);
    for (let i = 0; i < w + 4; i += 6) px(q, x - 2 + i, top + 1, 2, 1, BRASS_D);
    poly(q, [[x - 2, top - 2], [x + w + 2, top - 2], [x + w - 12, top - 26], [x + 12, top - 26]], '#9fd0c8');
    for (let yy = top - 26; yy < top - 2; yy++) { const k = (yy - (top - 26)) / 24; px(q, Math.round(x + 12 - 14 * k), yy, 1, 1, C.ink); px(q, Math.round(x + w - 12 + 14 * k), yy, 1, 1, C.ink); if ((yy & 3) === 0) px(q, Math.round(x + 13 - 14 * k), yy, Math.round(w - 26 + 28 * k) - 1, 1, 'rgba(255,255,255,.1)'); }
    for (let i = 0; i < 9; i++) for (let yy = 0; yy < 24; yy++) { const k = yy / 23, bx = (x + 1 + i * (w - 2) / 8) * k + (x + 12 + i * (w - 24) / 8) * (1 - k); px(q, bx, top - 26 + yy, 1, 1, 'rgba(47,74,58,.8)'); }
    px(q, x - 1, top - 14, w + 2, 1, 'rgba(47,74,58,.7)');
    for (let i = 0; i < 6; i++) { ell(q, x + 22 + i * 16, top - 8 - (i % 2) * 2, 4, 5, i % 2 ? '#3f8a3a' : '#5fae4c'); dot(q, x + 22 + i * 16 + 1, top - 10 - (i % 2) * 2, '#a0dc80'); }
    for (let i = 0; i < 3; i++) { dot(q, x + 30 + i * 32, top - 6, '#e8708a'); dot(q, x + 46 + i * 32, top - 9, '#f2e060'); }
    for (let k = 0; k < 7; k++) px(q, x + 18 + k * 14 + (k % 3) * 2, top - 24 + k % 2, 3, 1, 'rgba(255,255,255,.45)');
    [x + 30, x + 62, x + 94].forEach(lx => { px(q, lx, top - 26, 1, 5, IRON); px(q, lx - 1, top - 21, 3, 2, LIT); dot(q, lx, top - 22, LITHI); });
    px(q, x + 11, top - 28, w - 22, 2, C.ink); px(q, x + 12, top - 27, w - 24, 1, GREEN_L);
    for (let i = x + 14; i < x + w - 14; i += 8) px(q, i, top - 29, 2, 1, BRASS_D);
    // ---- papan nama enamel hijau bertepi kuningan ----
    const sx = x + 10, sy = top + 6, sw = w - 20, sh2 = 13;
    px(q, sx - 1, sy - 1, sw + 2, sh2 + 2, C.ink); px(q, sx, sy, sw, sh2, BRASS_D); px(q, sx + 1, sy + 1, sw - 2, sh2 - 2, BRASS); px(q, sx + 2, sy + 2, sw - 4, sh2 - 4, GREEN); px(q, sx + 2, sy + 2, sw - 4, 1, GREEN_L);
    { const t = SIGN('TOKO BIBIT DAN TANAMAN', 'BINHI AT HALAMAN'); txtC(q, t, sx + sw / 2, sy + 5, '#0f2a1e'); txtC(q, t, sx + sw / 2, sy + 4, '#f2f0d0'); }
    [[sx + 3, sy + 3], [sx + sw - 4, sy + 3], [sx + 3, sy + sh2 - 4], [sx + sw - 4, sy + sh2 - 4]].forEach(([a, b]) => dot(q, a, b, '#f3d98a'));
    [sx + 6, sx + sw - 7].forEach(cx => { dot(q, cx, sy + 6, '#9fd0a0'); dot(q, cx + 1, sy + 5, '#6fae54'); dot(q, cx - 1, sy + 7, '#6fae54'); });
    // ---- rel gantung dengan keranjang pakis ----
    px(q, x + 8, top + 22, w - 16, 2, TEAK); px(q, x + 8, top + 22, w - 16, 1, TEAK_H); px(q, x + 8, top + 20, 1, 4, TEAK_D); px(q, R - 9, top + 20, 1, 4, TEAK_D);
    for (let i = 0; i < 5; i++) {
      const bx = x + 20 + i * 22;
      px(q, bx - 3, top + 24, 1, 3, '#5a3d28'); px(q, bx + 3, top + 24, 1, 3, '#5a3d28');
      px(q, bx - 4, top + 27, 9, 4, C.ink); px(q, bx - 3, top + 28, 7, 2, '#a8782e'); px(q, bx - 3, top + 28, 7, 1, '#c8984e');
      ell(q, bx, top + 27, 5, 3, i % 2 ? '#3f8a3a' : '#5fae4c'); dot(q, bx - 2, top + 26, '#a0dc80'); dot(q, bx + 2, top + 25, i % 2 ? '#e8708a' : '#f2e060');
      px(q, bx - 5, top + 29, 1, 5, '#4f9a46'); px(q, bx + 5, top + 29, 1, 4, '#3f8a3a'); px(q, bx - 4, top + 31, 1, 3, '#5fae4c'); px(q, bx + 4, top + 31, 1, 2, '#5fae4c');
    }
    // ---- kanopi garis kuning-krem berlipat dengan batang kuningan ----
    const ax = x + 4, ay = BY - 54, aw = w - 8, ah = 8;
    px(q, ax, ay, aw, ah + 3, C.ink);
    for (let i = 0; i < aw - 2; i++) { const c = (i >> 2) & 1 ? '#f2f0d0' : MUST; px(q, ax + 1 + i, ay + 1, 1, ah - 1, c); if (i % 4 === 3) px(q, ax + 1 + i, ay + 1, 1, ah - 1, 'rgba(0,0,0,.16)'); }
    for (let i = 0; i < aw - 2; i += 4) { const c = (i >> 2) & 1 ? '#f2f0d0' : MUST; px(q, ax + 1 + i, ay + ah, 3, 1, c); px(q, ax + 2 + i, ay + ah + 1, 1, 1, c); }
    px(q, ax + 1, ay + 1, aw - 2, 1, 'rgba(255,255,255,.35)'); px(q, ax + 1, ay + 4, aw - 2, 1, 'rgba(0,0,0,.12)');
    px(q, ax - 1, ay - 1, aw + 2, 1, BRASS); px(q, ax - 1, ay - 1, 2, 2, BRASS_D); px(q, ax + aw - 1, ay - 1, 2, 2, BRASS_D);
    alpha(q, 0.3, () => px(q, ax + 2, ay + ah + 3, aw - 4, 5, C.ink));
    // ---- etalase bingkai hijau: bungkus benih dan pot kecil ----
    const wx = x + 8, wy = BY - 40, ww = 52, wh = 26;
    px(q, wx - 2, wy - 2, ww + 4, wh + 4, C.ink); px(q, wx - 1, wy - 1, ww + 2, wh + 2, GREEN_D); px(q, wx - 1, wy - 1, ww + 2, 1, GREEN_L);
    px(q, wx, wy, ww, wh, LIT); px(q, wx, wy + wh - 3, ww, 3, LIT2); px(q, wx + 1, wy + 1, ww - 4, 1, LITHI);
    px(q, wx, wy + 11, ww, 2, TEAK_H); px(q, wx, wy + 13, ww, 1, TEAK_D); px(q, wx, wy + 22, ww, 2, TEAK_H); px(q, wx, wy + 24, ww, 1, TEAK_D);
    const PK = ['#e8708a', '#f2e060', '#76b858', '#f6f0e0', '#e8a030', '#6aa0c8'];
    for (let i = 0; i < 7; i++) { const px0 = wx + 2 + i * 7; px(q, px0, wy + 4, 5, 7, C.ink); px(q, px0 + 1, wy + 5, 3, 5, PK[i % 6]); px(q, px0 + 1, wy + 7, 3, 2, '#f6f0e0'); }
    for (let i = 0; i < 6; i++) { const px0 = wx + 3 + i * 8; px(q, px0, wy + 18, 5, 4, C.ink); px(q, px0 + 1, wy + 19, 3, 2, '#b8603c'); ell(q, px0 + 2, wy + 16, 2, 2, i % 2 ? '#4f9a46' : '#76b858'); dot(q, px0 + 3, wy + 15, PK[(i + 2) % 6]); }
    px(q, wx + 17, wy, 1, wh, GREEN_D); px(q, wx + 34, wy, 1, wh, GREEN_D);
    px(q, wx - 3, wy + wh + 2, ww + 6, 1, '#d9ccb0'); px(q, wx - 3, wy + wh + 3, ww + 6, 1, '#8a7c64');
    // ---- papan tulis kapur di antara etalase dan pintu ----
    const bx0 = x + 68, by0 = BY - 36;
    px(q, bx0 - 1, by0 - 1, 22, 24, C.ink); px(q, bx0, by0, 20, 22, TEAK); px(q, bx0 + 2, by0 + 2, 16, 18, '#2c3a36'); px(q, bx0 + 2, by0 + 2, 16, 1, '#3c4c46');
    px(q, bx0 + 9, by0 + 12, 1, 6, '#e8f0e0'); ell(q, bx0 + 6, by0 + 11, 2, 1, '#e8f0e0'); ell(q, bx0 + 13, by0 + 9, 2, 1, '#e8f0e0'); dot(q, bx0 + 5, by0 + 5, '#e8c8d0'); dot(q, bx0 + 14, by0 + 5, '#f2e8a0'); px(q, bx0 + 4, by0 + 18, 12, 1, '#a8b8a8');
    px(q, bx0 + 4, by0 + 22, 12, 2, TEAK_D);
    // ---- pintu kayu hijau tua berkaca, bingkai batu krem, satu anak tangga ----
    const dx = x + 94, dw = 20, dy = BY - 38, dh = 38;
    px(q, dx - 3, dy - 3, dw + 6, dh + 3, C.ink); px(q, dx - 2, dy - 2, dw + 4, dh + 2, '#efe3c6'); px(q, dx - 2, dy - 2, dw + 4, 1, '#fff8e4'); px(q, dx - 2, dy - 1, 1, dh + 1, '#b8a888'); px(q, dx + dw + 1, dy - 1, 1, dh + 1, '#b8a888');
    px(q, dx, dy, dw, dh, '#3a5a34'); px(q, dx, dy, 1, dh, '#5a8a4a'); px(q, dx + dw - 1, dy, 1, dh, '#243a20');
    px(q, dx + 2, dy + 2, dw - 4, 15, LIT); px(q, dx + 2, dy + 14, dw - 4, 3, LIT2); px(q, dx + 2, dy + 2, dw - 4, 1, LITHI);
    px(q, dx + dw / 2, dy + 2, 1, 15, '#243a20'); px(q, dx + 2, dy + 9, dw - 4, 1, '#243a20');
    px(q, dx + 2, dy + 20, dw - 4, dh - 26, '#243a20'); px(q, dx + 3, dy + 21, dw - 6, dh - 28, '#4a7a44'); px(q, dx + 3, dy + 21, dw - 6, 1, '#6a9a5a');
    px(q, dx + 2, dy + dh - 5, dw - 4, 3, BRASS); px(q, dx + 2, dy + dh - 5, dw - 4, 1, '#f3d98a');
    px(q, dx + dw - 6, dy + 21, 2, 4, BRASS); dot(q, dx + dw - 6, dy + 21, '#f3d98a');
    // ---- lampu dinding kuningan di kanan pintu ----
    const lx = x + 119, ly = BY - 36;
    px(q, lx - 1, ly - 2, 5, 1, BRASS_D); px(q, lx - 2, ly - 1, 7, 1, C.ink); px(q, lx - 1, ly, 5, 8, C.ink); px(q, lx, ly + 1, 3, 6, LIT); px(q, lx, ly + 1, 3, 1, LITHI); px(q, lx, ly + 5, 3, 2, LIT2); px(q, lx - 2, ly + 8, 7, 1, BRASS_D); px(q, lx + 1, ly + 9, 1, 3, BRASS_D);
    // ---- plint batu bersusun ----
    px(q, x, BY - 4, w, 4, STONE); px(q, x, BY - 4, w, 1, '#c9bda4');
    for (let i = 0; i < w; i += 10) { px(q, x + i, BY - 4, 1, 4, '#8a7c64'); px(q, x + i + 5, BY - 2, 1, 2, '#8a7c64'); } px(q, x, BY - 2, w, 1, 'rgba(0,0,0,.12)');
    px(q, dx - 4, BY - 2, dw + 8, 2, STONE); px(q, dx - 4, BY - 2, dw + 8, 1, '#d9ccb0');
    shadowBase(q, x, w);
    // ---- depan toko: rak bertingkat berisi pot, karung benih, kaleng siram, ember bunga ----
    px(q, x + 4, BY - 14, 58, 3, C.ink); px(q, x + 5, BY - 13, 56, 1, TEAK_H); px(q, x + 5, BY - 12, 56, 1, TEAK); px(q, x + 6, BY - 11, 3, 11, TEAK_D); px(q, x + 57, BY - 11, 3, 11, TEAK_D); px(q, x + 7, BY - 11, 1, 11, TEAK);
    plant(q, x + 12, BY - 14, 1); plant(q, x + 24, BY - 14, 0); plant(q, x + 36, BY - 14, 2); plant(q, x + 48, BY - 14, 1);
    plant(q, x + 14, BY, 0); plant(q, x + 29, BY, 2); plant(q, x + 44, BY, 1);
    sack(q, x + 63, BY, 19, 13, '#d8c8a0', '#e8d890'); px(q, x + 65, BY - 9, 15, 5, GREEN); txtC(q, 'BENIH', x + 72, BY - 8, '#f6ecce');
    px(q, x + 83, BY - 7, 8, 7, C.ink); px(q, x + 84, BY - 6, 6, 5, '#9aa4ac'); px(q, x + 84, BY - 6, 1, 5, '#c8d0d6'); px(q, x + 91, BY - 6, 1, 1, '#9aa4ac'); px(q, x + 84, BY - 9, 5, 1, '#6a7078'); px(q, x + 84, BY - 8, 1, 2, '#6a7078'); px(q, x + 88, BY - 8, 1, 2, '#6a7078');
    px(q, x + 117, BY - 8, 7, 8, C.ink); px(q, x + 118, BY - 7, 5, 6, '#aab4bc'); px(q, x + 118, BY - 7, 1, 6, '#d0d8de'); ell(q, x + 120, BY - 9, 3, 2, '#e8708a'); dot(q, x + 119, BY - 10, '#f2e060'); dot(q, x + 122, BY - 10, '#f6f0e0');
  }
  function shirt(q, x, y, c, c2) { px(q, x - 4, y, 3, 4, c); px(q, x + 2, y, 3, 4, c); px(q, x - 2, y, 5, 9, c); px(q, x - 2, y, 5, 1, c2); px(q, x - 4, y, 9, 1, 'rgba(255,255,255,.25)'); }
  function dress(q, x, y, c, c2) { px(q, x - 2, y, 5, 5, c); poly(q, [[x - 2, y + 5], [x + 3, y + 5], [x + 5, y + 14], [x - 4, y + 14]], c); px(q, x - 2, y + 5, 5, 1, c2); }
  function mannequin(q, x, y, c, c2) { px(q, x, y + 22, 1, 6, '#5a3d28'); px(q, x - 3, y + 28, 7, 1, '#5a3d28'); ell(q, x, y - 2, 2, 2, '#d8c8b0'); px(q, x, y + 1, 1, 2, '#d8c8b0'); dress(q, x, y + 3, c, c2); }
  // Toko Pakaian (desain baru): x 436-534 (lebar 98, dulu 442-534 lebar 92), tinggi 88, tanah y 190.
  // Hanya hiasan (tanpa area ketuk, tanpa jam tutup). Melebar ke kiri 6 piksel supaya menempel ke Toko Bibit (berakhir x 436).
  // Warna kaca yang menyala malam hanya LIT, LIT2, LITHI.
  function tokoPakaian(q, s) {
    const { x, w, h } = s, top = BY - h, R = x + w;                      // x 436, R 534, top 102
    const PLUM = '#6a2f4e', PLUM_D = '#4a1f36', PLUM_L = '#8c4a6c', MAUVE = '#c9a0b4', MAUVE_D = '#b0869c';
    const SLATE = '#5a6478', SLATE_D = '#3e4658', SLATE_L = '#7a869c', STN = '#e8dcc0';
    const TEAK = '#5a3523', TEAK_H = '#8a5a3a', TEAK_D = '#3a2216', SKIN = '#d9bfa6';
    // ---- dinding plester mauve bergaris rustika, bagian bawah panel plum ----
    plaster(q, x, top, w, h, MAUVE, MAUVE_D);
    for (let j = top + 9, r = 1; j < BY - 28; j += 9, r++) { px(q, x, j, w, 1, 'rgba(90,50,70,.24)'); px(q, x, j + 1, w, 1, 'rgba(255,255,255,.14)'); for (let i = (r % 2) * 8 + 6; i < w; i += 16) px(q, x + i, j + 1, 1, 8, 'rgba(90,50,70,.16)'); }
    alpha(q, 0.22, () => px(q, x, top + 1, w, 5, C.ink));
    const wy0 = BY - 26;
    px(q, x, wy0, w, 22, PLUM); px(q, x, wy0 - 1, w, 1, C.ink); px(q, x, wy0, w, 1, PLUM_L);
    for (let i = 6; i < w - 12; i += 14) { px(q, x + i, wy0 + 3, 11, 15, PLUM_D); px(q, x + i + 1, wy0 + 4, 9, 13, PLUM); px(q, x + i + 1, wy0 + 4, 9, 1, PLUM_L); px(q, x + i + 1, wy0 + 4, 1, 13, PLUM_L); px(q, x + i + 9, wy0 + 5, 1, 12, PLUM_D); }
    // ---- tiang sudut batu krem berselang-seling ----
    for (let j = top + 2, r = 0; j < BY - 5; j += 8, r++) {
      const cw = r % 2 ? 5 : 3;
      [x, R - cw].forEach(bx => { px(q, bx, j, cw, 7, STN); px(q, bx, j, cw, 1, '#fff4dc'); px(q, bx, j + 6, cw, 1, '#b8a888'); px(q, bx, j + 7, cw, 1, 'rgba(60,30,45,.4)'); });
      px(q, x + cw, j, 1, 7, 'rgba(60,30,45,.4)'); px(q, R - cw - 1, j, 1, 7, 'rgba(60,30,45,.4)');
    }
    // ---- atap mansard genteng batu tulis, bubungan kuningan, jendela bulat berkaca ----
    const rb = top - 4, rt = top - 19;
    poly(q, [[x, rb], [R, rb], [R - 9, rt], [x + 9, rt]], SLATE);
    for (let r = 0; r < 5; r++) {
      const yy = rt + r * 3, k = r * 3 / (rb - rt), x0 = Math.ceil(x + 9 - 9 * k), x1 = Math.floor(R - 9 + 9 * k);
      px(q, x0, yy, x1 - x0, 1, SLATE_L); px(q, x0, yy + 2, x1 - x0, 1, SLATE_D);
      for (let i = x0 + (r % 2) * 3 + 2; i < x1 - 1; i += 6) px(q, i, yy + 1, 1, 2, SLATE_D);
    }
    for (let yy = rt; yy < rb; yy++) { const k = (yy - rt) / (rb - rt); px(q, x + 9 - 9 * k, yy, 1, 1, C.ink); px(q, R - 9 + 9 * k - 1, yy, 1, 1, C.ink); }
    px(q, x + 8, rt - 2, w - 16, 3, C.ink); px(q, x + 9, rt - 1, w - 18, 2, BRASS_D); px(q, x + 9, rt - 1, w - 18, 1, BRASS);
    for (let i = x + 12; i < R - 12; i += 7) dot(q, i, rt - 3, BRASS_D);
    const ox = x + (w >> 1), oy = rt + 7;
    ell(q, ox, oy, 6, 5, C.ink); ell(q, ox, oy, 5, 4, BRASS); ell(q, ox, oy, 4, 3, BRASS_D); ell(q, ox, oy, 3, 2, LIT); px(q, ox - 2, oy + 1, 5, 1, LIT2); px(q, ox - 2, oy - 2, 2, 1, LITHI); px(q, ox, oy - 2, 1, 5, BRASS_D);
    // ---- kornis krem bergigi ----
    px(q, x, rb, w, 6, C.ink); px(q, x, rb + 1, w, 4, STN); px(q, x, rb + 1, w, 1, '#fff8e4');
    for (let i = 1; i < w - 2; i += 4) px(q, x + i, rb + 3, 2, 2, '#b8a888');
    px(q, x, rb + 5, w, 1, '#8a7c64');
    // ---- papan nama enamel plum bertepi kuningan dengan gantungan baju ----
    const sx = x + 9, sy = top + 6, sw = w - 18, sh2 = 13;
    px(q, sx - 1, sy - 1, sw + 2, sh2 + 2, C.ink); px(q, sx, sy, sw, sh2, BRASS_D); px(q, sx + 1, sy + 1, sw - 2, sh2 - 2, BRASS); px(q, sx + 2, sy + 2, sw - 4, sh2 - 4, PLUM); px(q, sx + 2, sy + 2, sw - 4, 1, PLUM_L);
    { const t = SIGN('TOKO PAKAIAN', 'DAMITAN'); txtC(q, t, sx + sw / 2, sy + 5, '#2a0f1e'); txtC(q, t, sx + sw / 2, sy + 4, '#f8e8ee'); }
    [[sx + 3, sy + 3], [sx + sw - 4, sy + 3], [sx + 3, sy + sh2 - 4], [sx + sw - 4, sy + sh2 - 4]].forEach(([a, b]) => dot(q, a, b, '#f3d98a'));
    [sx + 9, sx + sw - 10].forEach(cx => { dot(q, cx, sy + 3, '#f3d98a'); dot(q, cx, sy + 4, '#f3d98a'); dot(q, cx - 1, sy + 5, '#f3d98a'); dot(q, cx + 1, sy + 5, '#f3d98a'); dot(q, cx - 2, sy + 6, '#f3d98a'); dot(q, cx + 2, sy + 6, '#f3d98a'); px(q, cx - 3, sy + 7, 7, 1, '#f3d98a'); });
    // ---- rel jati dengan selendang bergantung ----
    px(q, x + 8, top + 22, w - 16, 2, TEAK); px(q, x + 8, top + 22, w - 16, 1, TEAK_H); px(q, x + 8, top + 21, 1, 4, TEAK_D); px(q, R - 9, top + 21, 1, 4, TEAK_D);
    const SC = ['#c9524a', '#2c4f86', '#e8b64c', '#4f8a6a', '#8a5a8a', '#e8e0d0', '#a84a5a', '#3f7a8a'];
    for (let i = 0; i < 8; i++) {
      const bx = x + 13 + i * 10, c = SC[i];
      px(q, bx, top + 24, 1, 3, TEAK_D);
      alpha(q, 0.22, () => px(q, bx - 1, top + 27, 5, 6, C.ink));
      px(q, bx - 2, top + 26, 5, 6, c); px(q, bx - 2, top + 26, 1, 6, 'rgba(255,255,255,.3)'); px(q, bx - 2, top + 29, 5, 1, 'rgba(255,255,255,.35)'); px(q, bx + 2, top + 27, 1, 5, 'rgba(0,0,0,.16)');
      dot(q, bx - 2, top + 32, c); dot(q, bx, top + 32, c); dot(q, bx + 2, top + 32, c);
    }
    // ---- kanopi garis plum-krem berlipat ----
    awningNew(q, x + 3, BY - 54, w - 6, 8, PLUM, '#f0e4ea');
    // ---- etalase berbingkai plum dengan dua manekin ----
    const wx = x + 9, wy = BY - 40, ww = 48, wh = 26;
    px(q, wx - 2, wy - 2, ww + 4, wh + 4, C.ink); px(q, wx - 1, wy - 1, ww + 2, wh + 2, PLUM_D); px(q, wx - 1, wy - 1, ww + 2, 1, BRASS);
    px(q, wx, wy, ww, wh, LIT); px(q, wx + 1, wy + 1, ww - 4, 1, LITHI); px(q, wx, wy + wh - 7, ww, 4, LIT2);
    px(q, wx + 24, wy, 1, wh, PLUM_D);
    // manekin gaun
    let cx = wx + 12;
    ell(q, cx, wy + 4, 2, 2, SKIN); px(q, cx, wy + 6, 1, 1, SKIN);
    px(q, cx - 2, wy + 7, 5, 4, '#8a2f4a'); px(q, cx - 2, wy + 11, 5, 1, '#f2e0a0');
    poly(q, [[cx - 2, wy + 12], [cx + 3, wy + 12], [cx + 6, wy + 22], [cx - 5, wy + 22]], '#8a2f4a'); px(q, cx - 1, wy + 13, 1, 8, 'rgba(255,255,255,.24)'); px(q, cx + 3, wy + 14, 1, 8, 'rgba(0,0,0,.2)');
    // manekin jas
    cx = wx + 36;
    ell(q, cx, wy + 4, 2, 2, SKIN); px(q, cx, wy + 6, 1, 1, SKIN);
    px(q, cx - 3, wy + 7, 7, 8, '#2c4f86'); px(q, cx - 4, wy + 7, 1, 7, '#2c4f86'); px(q, cx + 4, wy + 7, 1, 7, '#2c4f86'); px(q, cx, wy + 7, 1, 4, '#f2ece0'); dot(q, cx, wy + 9, '#c9524a'); px(q, cx - 3, wy + 7, 1, 8, 'rgba(255,255,255,.22)');
    px(q, cx - 2, wy + 15, 2, 8, '#2a2f48'); px(q, cx + 1, wy + 15, 2, 8, '#2a2f48');
    // topi di rak
    px(q, wx + 41, wy + 21, 6, 1, '#5a3d28'); px(q, wx + 42, wy + 18, 4, 3, '#5a3d28'); px(q, wx + 42, wy + 20, 4, 1, '#c9524a');
    px(q, wx, wy + wh - 3, ww, 2, TEAK_H); px(q, wx, wy + wh - 1, ww, 1, TEAK_D);
    px(q, wx - 3, wy + wh + 2, ww + 6, 1, '#d9ccb0'); px(q, wx - 3, wy + wh + 3, ww + 6, 1, '#8a7c64');
    // ---- pintu kayu plum berkaca, bingkai batu krem, satu anak tangga ----
    const dx = x + 64, dw = 20, dy = BY - 38, dh = 38;
    px(q, dx - 3, dy - 3, dw + 6, dh + 3, C.ink); px(q, dx - 2, dy - 2, dw + 4, dh + 2, '#efe3c6'); px(q, dx - 2, dy - 2, dw + 4, 1, '#fff8e4'); px(q, dx - 2, dy - 1, 1, dh + 1, '#b8a888'); px(q, dx + dw + 1, dy - 1, 1, dh + 1, '#b8a888');
    px(q, dx, dy, dw, dh, '#5a2440'); px(q, dx, dy, 1, dh, '#7a3a5a'); px(q, dx + dw - 1, dy, 1, dh, '#3a1428');
    px(q, dx + 2, dy + 2, dw - 4, 15, LIT); px(q, dx + 2, dy + 14, dw - 4, 3, LIT2); px(q, dx + 2, dy + 2, dw - 4, 1, LITHI);
    px(q, dx + dw / 2, dy + 2, 1, 15, '#3a1428'); px(q, dx + 2, dy + 9, dw - 4, 1, '#3a1428');
    px(q, dx + 2, dy + 20, dw - 4, dh - 26, '#3a1428'); px(q, dx + 3, dy + 21, dw - 6, dh - 28, PLUM); px(q, dx + 3, dy + 21, dw - 6, 1, PLUM_L);
    px(q, dx + 2, dy + dh - 5, dw - 4, 3, BRASS); px(q, dx + 2, dy + dh - 5, dw - 4, 1, '#f3d98a');
    px(q, dx + dw - 6, dy + 21, 2, 4, BRASS); dot(q, dx + dw - 6, dy + 21, '#f3d98a');
    // ---- lampu dinding kuningan di kanan pintu ----
    const lx = x + 89, ly = BY - 36;
    px(q, lx - 1, ly - 2, 5, 1, BRASS_D); px(q, lx - 2, ly - 1, 7, 1, C.ink); px(q, lx - 1, ly, 5, 8, C.ink); px(q, lx, ly + 1, 3, 6, LIT); px(q, lx, ly + 1, 3, 1, LITHI); px(q, lx, ly + 5, 3, 2, LIT2); px(q, lx - 2, ly + 8, 7, 1, BRASS_D); px(q, lx + 1, ly + 9, 1, 3, BRASS_D);
    // ---- plint batu bersusun ----
    px(q, x, BY - 4, w, 4, STONE); px(q, x, BY - 4, w, 1, '#c9bda4');
    for (let i = 0; i < w; i += 10) { px(q, x + i, BY - 4, 1, 4, '#8a7c64'); px(q, x + i + 5, BY - 2, 1, 2, '#8a7c64'); } px(q, x, BY - 2, w, 1, 'rgba(0,0,0,.12)');
    px(q, dx - 4, BY - 2, dw + 8, 2, STONE); px(q, dx - 4, BY - 2, dw + 8, 1, '#d9ccb0');
    px(q, x, top, 1, h, 'rgba(0,0,0,.14)'); px(q, R - 1, top, 1, h, 'rgba(0,0,0,.14)');
    shadowBase(q, x, w);
    // ---- depan toko: meja kayu rendah berisi kain terlipat, keranjang di kolong, dan peti kain bertumpuk (tidak menutupi etalase) ----
    px(q, x + 3, BY - 13, 31, 3, C.ink); px(q, x + 4, BY - 12, 29, 1, TEAK_H); px(q, x + 4, BY - 11, 29, 1, TEAK);
    px(q, x + 5, BY - 10, 2, 10, TEAK_D); px(q, x + 29, BY - 10, 2, 10, TEAK_D); px(q, x + 5, BY - 10, 1, 10, TEAK);
    px(q, x + 10, BY - 8, 16, 8, C.ink); px(q, x + 11, BY - 7, 14, 6, '#c9a870'); for (let i = 0; i < 14; i += 3) px(q, x + 11 + i, BY - 7, 1, 6, '#a8884e'); px(q, x + 11, BY - 7, 14, 1, '#e8d8a8');
    [[x + 6, ['#c9524a', '#f6ecce', '#4a6ea6'], 9], [x + 16, ['#4f8a6a', '#e8b64c'], 9], [x + 25, ['#8a5a8a', '#f6ecce', '#e8708a'], 8]].forEach(([sx0, cols, sw0]) => cols.forEach((c, i) => { const yy = BY - 17 - i * 4; px(q, sx0, yy, sw0, 5, C.ink); px(q, sx0 + 1, yy + 1, sw0 - 2, 3, c); px(q, sx0 + 1, yy + 1, sw0 - 2, 1, 'rgba(255,255,255,.3)'); px(q, sx0 + 1, yy + 3, sw0 - 2, 1, 'rgba(0,0,0,.16)'); }));
    px(q, x + 40, BY - 9, 16, 9, C.ink); px(q, x + 41, BY - 8, 14, 7, TEAK_H); px(q, x + 41, BY - 8, 14, 1, '#a87a52'); px(q, x + 41, BY - 5, 14, 1, TEAK); px(q, x + 41, BY - 2, 14, 1, TEAK);
    [['#f6ecce', 13], ['#4a6ea6', 12], ['#e8708a', 11]].forEach(([c, ww2], i) => { const yy = BY - 13 - i * 4; px(q, x + 41, yy, ww2, 4, C.ink); px(q, x + 42, yy + 1, ww2 - 2, 2, c); px(q, x + 42, yy + 1, ww2 - 2, 1, 'rgba(255,255,255,.3)'); });
  }
  // Toko Perabot (desain baru): x 534-634 (lebar 100, dulu 540-634 lebar 94), tinggi 82, tanah y 190.
  // Hanya hiasan (tanpa area ketuk, tanpa jam tutup). Melebar ke kiri 6 piksel supaya menempel ke Toko Pakaian (berakhir x 534).
  // Warna kaca yang menyala malam hanya LIT, LIT2, LITHI.
  function tokoPerabot(q, s) {
    const { x, w, h } = s, top = BY - h, R = x + w, mid = x + (w >> 1);   // x 534, R 634, top 108
    const TEAL = '#4f7f80', TEAL_D = '#3a6264', TEAL_L = '#6a9a9a', BATT = '#86b0ac';
    const TEAK = '#5a3523', TEAK_H = '#8a5a3a', TEAK_D = '#3a2216', WAL = '#4a2e1c', STN = '#e8dcc0', SHK = '#8a5a3a', SHK_D = '#5e3a24', SHK_L = '#a87a52';
    // ---- dinding papan tegak bertiang batten, bagian bawah panel jati bergaris ----
    for (let i = 0; i < w; i += 6) { px(q, x + i, top, 6, h, (i / 6) % 2 ? TEAL : '#548586'); px(q, x + i, top, 1, h, TEAL_L); px(q, x + i + 5, top, 1, h, TEAL_D); }
    for (let i = 6; i < w; i += 12) { px(q, x + i, top, 2, h, BATT); px(q, x + i + 2, top, 1, h, 'rgba(0,0,0,.2)'); px(q, x + i, top, 1, h, 'rgba(255,255,255,.18)'); }
    for (let i = 0; i < w * h / 30; i++) dot(q, x + noise(i, 9) * w, top + noise(9, i) * h, 'rgba(20,40,40,.22)');
    alpha(q, 0.24, () => px(q, x, top + 1, w, 5, C.ink));
    const wy0 = BY - 26;
    px(q, x, wy0, w, 22, '#6b4630'); for (let j = 0; j < 22; j += 4) { px(q, x, wy0 + j, w, 1, j ? 'rgba(0,0,0,.25)' : SHK_L); px(q, x, wy0 + j + 1, w, 1, 'rgba(255,255,255,.08)'); }
    for (let i = 0; i < 18; i++) px(q, x + noise(i, 2) * w, wy0 + 2 + Math.floor(noise(2, i) * 5) * 4, 3, 1, 'rgba(30,15,8,.35)');
    px(q, x, wy0 - 1, w, 1, C.ink); px(q, x, wy0 - 1, w, 1, SHK_D);
    // ---- tiang jati berkepala kuningan di kedua sisi ----
    [x, R - 3].forEach(px0 => { px(q, px0, top, 3, h - 4, TEAK); px(q, px0, top, 1, h - 4, TEAK_H); px(q, px0 + 2, top, 1, h - 4, TEAK_D); px(q, px0, top, 3, 2, BRASS); px(q, px0, top + 2, 3, 1, BRASS_D); for (let j = 10; j < h - 8; j += 12) dot(q, px0 + 1, top + j, BRASS_D); });
    // ---- atap pelana sirap kayu dengan bubungan, hiasan puncak, dan jendela loteng ----
    const rb = top - 3, ap = top - 25;
    poly(q, [[x, rb], [R, rb], [mid, ap]], SHK);
    for (let r = 0; r * 3 < rb - ap; r++) {
      const yy = ap + r * 3, hw = Math.floor(w / 2 * (r * 3) / (rb - ap)), x0 = mid - hw + 2, x1 = mid + hw - 2;
      if (x1 <= x0) continue;
      px(q, x0, yy, x1 - x0, 1, SHK_L); px(q, x0, yy + 2, x1 - x0, 1, SHK_D);
      for (let i = x0 + (r % 2) * 3; i < x1; i += 6) px(q, i, yy + 1, 1, 2, SHK_D);
    }
    for (let yy = ap; yy < rb; yy++) { const hw = w / 2 * (yy - ap) / (rb - ap); px(q, mid - hw, yy, 1, 1, C.ink); px(q, mid + hw - 1, yy, 1, 1, C.ink); px(q, mid - hw + 1, yy, 2, 1, STN); px(q, mid + hw - 3, yy, 2, 1, STN); }
    px(q, mid - 1, ap - 5, 3, 3, C.ink); px(q, mid, ap - 6, 1, 6, BRASS_D); dot(q, mid, ap - 6, BRASS); px(q, mid - 1, ap - 2, 3, 2, BRASS); dot(q, mid - 1, ap - 2, '#f3d98a');
    const ax = mid - 6, ay = rb - 12;
    px(q, ax - 1, ay - 1, 14, 13, C.ink); px(q, ax, ay, 12, 11, STN); px(q, ax + 1, ay + 1, 10, 9, LIT); px(q, ax + 1, ay + 7, 10, 3, LIT2); px(q, ax + 1, ay + 1, 10, 1, LITHI); px(q, ax + 6, ay + 1, 1, 9, TEAK_D); px(q, ax + 1, ay + 5, 10, 1, TEAK_D);
    dot(q, ax - 1, ay - 1, SHK); dot(q, ax + 12, ay - 1, SHK); dot(q, ax, ay, C.ink); dot(q, ax + 11, ay, C.ink);
    // ---- kornis krem dengan manik kuningan ----
    px(q, x, rb, w, 6, C.ink); px(q, x, rb + 1, w, 4, STN); px(q, x, rb + 1, w, 1, '#fff8e4'); px(q, x, rb + 5, w, 1, '#8a7c64');
    for (let i = 2; i < w - 2; i += 4) { dot(q, x + i, rb + 3, BRASS); dot(q, x + i, rb + 4, BRASS_D); }
    // ---- papan nama jati dengan huruf krem dan siluet kursi ----
    const sx = x + 9, sy = top + 5, sw = w - 18, sh2 = 12;
    px(q, sx - 1, sy - 1, sw + 2, sh2 + 2, C.ink); px(q, sx, sy, sw, sh2, BRASS_D); px(q, sx + 1, sy + 1, sw - 2, sh2 - 2, BRASS); px(q, sx + 2, sy + 2, sw - 4, sh2 - 4, WAL); px(q, sx + 2, sy + 2, sw - 4, 1, TEAK_H);
    { const t = SIGN('TOKO PERABOT', 'MUWEBLERYA'); txtC(q, t, mid, sy + 5, '#1a0e08'); txtC(q, t, mid, sy + 4, '#f6e8c8'); }
    [[sx + 3, sy + 3], [sx + sw - 4, sy + 3], [sx + 3, sy + sh2 - 4], [sx + sw - 4, sy + sh2 - 4]].forEach(([a, b]) => dot(q, a, b, '#f3d98a'));
    [sx + 9, sx + sw - 10].forEach(cx => { px(q, cx - 2, sy + 3, 1, 5, '#f3d98a'); px(q, cx - 2, sy + 6, 5, 1, '#f3d98a'); px(q, cx + 2, sy + 6, 1, 3, '#f3d98a'); px(q, cx - 2, sy + 8, 1, 1, '#f3d98a'); });
    // ---- rel jati dengan enam lampu gantung ----
    const ry = BY - 64;
    px(q, x + 8, ry, w - 16, 2, TEAK); px(q, x + 8, ry, w - 16, 1, TEAK_H); px(q, x + 8, ry - 1, 1, 4, TEAK_D); px(q, R - 9, ry - 1, 1, 4, TEAK_D);
    for (let i = 0; i < 6; i++) {
      const bx = x + 14 + i * 14, c = i % 2 ? '#efe3c6' : BRASS;
      px(q, bx, ry + 2, 1, 3, BRASS_D);
      px(q, bx - 1, ry + 5, 3, 1, c); px(q, bx - 2, ry + 6, 5, 1, c); px(q, bx - 3, ry + 7, 7, 1, c); px(q, bx - 3, ry + 7, 7, 1, i % 2 ? '#b8a888' : BRASS_D);
      px(q, bx - 1, ry + 8, 3, 1, LIT); dot(q, bx, ry + 8, LITHI);
    }
    // ---- kanopi garis terakota-krem berlipat ----
    awningNew(q, x + 4, BY - 52, w - 8, 8, '#b8583a', '#f0e4d0');
    // ---- etalase berbingkai jati: sofa, lampu lantai, meja bundar, lukisan, rak buku ----
    const wx = x + 7, wy = BY - 38, ww = 50, wh = 24;
    px(q, wx - 2, wy - 2, ww + 4, wh + 4, C.ink); px(q, wx - 1, wy - 1, ww + 2, wh + 2, TEAK); px(q, wx - 1, wy - 1, ww + 2, 1, BRASS);
    px(q, wx, wy, ww, wh, LIT); px(q, wx + 1, wy + 1, ww - 4, 1, LITHI); px(q, wx, wy + wh - 7, ww, 3, LIT2);
    px(q, wx + 28, wy + 3, 10, 8, C.ink); px(q, wx + 29, wy + 4, 8, 6, '#7aa0b8'); px(q, wx + 29, wy + 7, 8, 3, '#4f8a6a'); px(q, wx + 29, wy + 4, 8, 1, '#a8c8d8');
    px(q, wx + 3, wy + 8, 19, 7, '#a84a3a'); px(q, wx + 3, wy + 8, 19, 1, '#c8685a'); px(q, wx + 2, wy + 13, 21, 5, '#b85a48'); px(q, wx + 2, wy + 11, 3, 8, '#8a3a2e'); px(q, wx + 20, wy + 11, 3, 8, '#8a3a2e'); px(q, wx + 7, wy + 12, 5, 2, '#efe3c6'); px(q, wx + 13, wy + 12, 5, 2, '#e0c8a0');
    px(q, wx + 4, wy + 18, 2, 3, TEAK_D); px(q, wx + 19, wy + 18, 2, 3, TEAK_D);
    px(q, wx + 26, wy + 9, 1, 11, BRASS_D); px(q, wx + 24, wy + 6, 5, 4, '#efe3c6'); px(q, wx + 24, wy + 6, 5, 1, '#fff8e4'); px(q, wx + 24, wy + 20, 5, 1, BRASS_D);
    px(q, wx + 32, wy + 14, 9, 2, WAL); px(q, wx + 36, wy + 16, 1, 5, WAL); px(q, wx + 34, wy + 20, 5, 1, WAL); px(q, wx + 35, wy + 11, 3, 3, '#2f6b6b'); dot(q, wx + 36, wy + 9, '#3f8a3a'); dot(q, wx + 35, wy + 10, '#76b858'); dot(q, wx + 37, wy + 10, '#e8708a');
    px(q, wx + 42, wy + 2, 7, 19, C.ink); px(q, wx + 43, wy + 3, 5, 17, TEAK_D);
    for (let r = 0; r < 3; r++) { px(q, wx + 43, wy + 8 + r * 6, 5, 1, TEAK_H); const BK = ['#c9524a', '#2c4f86', '#e8b64c', '#4f8a6a', '#8a5a8a']; for (let k = 0; k < 5; k++) px(q, wx + 43 + k, wy + 4 + r * 6 + (k % 2), 1, 4 - (k % 2), BK[(k + r * 2) % 5]); }
    px(q, wx, wy + 21, ww, 3, TEAK_H); px(q, wx, wy + 21, ww, 1, SHK_L); px(q, wx, wy + 23, ww, 1, TEAK_D);
    px(q, wx + 23, wy, 1, wh, TEAK_D);
    px(q, wx - 3, wy + wh + 2, ww + 6, 1, '#d9ccb0'); px(q, wx - 3, wy + wh + 3, ww + 6, 1, '#8a7c64');
    // ---- pintu jati tua berkaca, bingkai batu krem, satu anak tangga ----
    const dx = x + 66, dw = 20, dy = BY - 38, dh = 38;
    px(q, dx - 3, dy - 3, dw + 6, dh + 3, C.ink); px(q, dx - 2, dy - 2, dw + 4, dh + 2, '#efe3c6'); px(q, dx - 2, dy - 2, dw + 4, 1, '#fff8e4'); px(q, dx - 2, dy - 1, 1, dh + 1, '#b8a888'); px(q, dx + dw + 1, dy - 1, 1, dh + 1, '#b8a888');
    px(q, dx, dy, dw, dh, WAL); px(q, dx, dy, 1, dh, TEAK_H); px(q, dx + dw - 1, dy, 1, dh, '#2a180e');
    px(q, dx + 2, dy + 2, dw - 4, 15, LIT); px(q, dx + 2, dy + 14, dw - 4, 3, LIT2); px(q, dx + 2, dy + 2, dw - 4, 1, LITHI);
    px(q, dx + dw / 2, dy + 2, 1, 15, '#2a180e'); px(q, dx + 2, dy + 9, dw - 4, 1, '#2a180e');
    px(q, dx + 2, dy + 20, dw - 4, dh - 26, '#2a180e'); px(q, dx + 3, dy + 21, dw - 6, dh - 28, TEAK); px(q, dx + 3, dy + 21, dw - 6, 1, TEAK_H);
    px(q, dx + 2, dy + dh - 5, dw - 4, 3, BRASS); px(q, dx + 2, dy + dh - 5, dw - 4, 1, '#f3d98a');
    px(q, dx + dw - 6, dy + 21, 2, 4, BRASS); dot(q, dx + dw - 6, dy + 21, '#f3d98a');
    // ---- lampu dinding kuningan di kanan pintu ----
    const lx = x + 92, ly = BY - 36;
    px(q, lx - 1, ly - 2, 5, 1, BRASS_D); px(q, lx - 2, ly - 1, 7, 1, C.ink); px(q, lx - 1, ly, 5, 8, C.ink); px(q, lx, ly + 1, 3, 6, LIT); px(q, lx, ly + 1, 3, 1, LITHI); px(q, lx, ly + 5, 3, 2, LIT2); px(q, lx - 2, ly + 8, 7, 1, BRASS_D); px(q, lx + 1, ly + 9, 1, 3, BRASS_D);
    // ---- plint batu bersusun ----
    px(q, x, BY - 4, w, 4, STONE); px(q, x, BY - 4, w, 1, '#c9bda4');
    for (let i = 0; i < w; i += 10) { px(q, x + i, BY - 4, 1, 4, '#8a7c64'); px(q, x + i + 5, BY - 2, 1, 2, '#8a7c64'); } px(q, x, BY - 2, w, 1, 'rgba(0,0,0,.12)');
    px(q, dx - 4, BY - 2, dw + 8, 2, STONE); px(q, dx - 4, BY - 2, dw + 8, 1, '#d9ccb0');
    px(q, x, top, 1, h, 'rgba(0,0,0,.14)'); px(q, R - 1, top, 1, h, 'rgba(0,0,0,.14)');
    shadowBase(q, x, w);
    // ---- depan toko: bangku rendah berisi tanaman dan buku, bangku bulat, dan tumpukan papan kayu ----
    px(q, x + 3, BY - 11, 27, 3, C.ink); px(q, x + 4, BY - 10, 25, 1, TEAK_H); px(q, x + 4, BY - 9, 25, 1, TEAK);
    px(q, x + 5, BY - 8, 2, 8, TEAK_D); px(q, x + 26, BY - 8, 2, 8, TEAK_D); px(q, x + 5, BY - 8, 1, 8, TEAK);
    plant(q, x + 11, BY - 11, 1);
    [['#2c4f86', 9], ['#c9524a', 8], ['#e8b64c', 9]].forEach(([c, bw], i) => { const yy = BY - 15 - i * 3; px(q, x + 17, yy, bw, 4, C.ink); px(q, x + 18, yy + 1, bw - 2, 2, c); px(q, x + 18, yy + 1, bw - 2, 1, 'rgba(255,255,255,.3)'); });
    px(q, x + 33, BY - 10, 11, 4, C.ink); px(q, x + 34, BY - 9, 9, 2, '#a84a3a'); px(q, x + 34, BY - 9, 9, 1, '#c8685a'); px(q, x + 34, BY - 6, 2, 6, TEAK_D); px(q, x + 41, BY - 6, 2, 6, TEAK_D); px(q, x + 37, BY - 6, 3, 1, TEAK_D);
    [['#b8905e', 16], ['#a87a52', 15], ['#c9a870', 16], ['#8a5a38', 14]].forEach(([c, bw], i) => { const yy = BY - 4 - i * 4 - 4; px(q, x + 46, yy, bw, 5, C.ink); px(q, x + 47, yy + 1, bw - 2, 3, c); px(q, x + 47, yy + 1, bw - 2, 1, 'rgba(255,255,255,.22)'); dot(q, x + 49, yy + 2, 'rgba(60,30,15,.4)'); dot(q, x + 56, yy + 3, 'rgba(60,30,15,.4)'); });
  }

  // Tiang tepi pasar: dua tiang batu krem di ujung kiri (x 0-4, setinggi kornis Toko Alat) dan ujung kanan (x 634-639, setinggi kornis Toko Perabot)
  // supaya tidak ada ruang kosong antara toko paling kiri/kanan dan tepi layar. Hanya hiasan (tanpa area ketuk).
  function tiangTepi(q, x0, w0, y0, kiri) {
    const STN = '#e8dcc0';
    px(q, x0, y0 - 1, w0, 1, C.ink); px(q, x0, y0, w0, BY - y0, STN);
    for (let j = y0 + 5, r = 0; j < BY - 5; j += 7, r++) { px(q, x0, j, w0, 1, '#b8a888'); px(q, x0, j + 1, w0, 1, '#fff4dc'); px(q, x0 + (r % 2 ? 1 : w0 - 2), j + 2, 1, 5, '#b8a888'); }
    px(q, x0, y0, w0, 1, '#fff8e4'); px(q, x0, y0 + 1, w0, 2, BRASS); px(q, x0, y0 + 3, w0, 1, BRASS_D); px(q, x0, y0 + 4, w0, 1, 'rgba(60,40,30,.35)');
    px(q, kiri ? x0 + w0 - 1 : x0, y0, 1, BY - y0, 'rgba(60,30,20,.38)');
    px(q, x0, BY - 4, w0, 4, STONE); px(q, x0, BY - 4, w0, 1, '#c9bda4'); px(q, x0, BY - 2, w0, 1, 'rgba(0,0,0,.12)');
    shadowBase(q, x0, w0);
  }

  // ---------- lapak alun-alun ----------
  function umbrella(q, x, y, r, a, b) {
    alpha(q, 0.26, () => ell(q, x, y + 12, r, 3, '#1f1a20'));
    px(q, x, y - 4, 1, 16, '#5a3d28');
    for (let i = -r; i <= r; i++) { const hh = Math.round(Math.sqrt(Math.max(0, 1 - (i / r) ** 2)) * (r * 0.5)); px(q, x + i, y - 4 - hh, 1, hh + 1, ((i + r) >> 2) % 2 ? b : a); }
    px(q, x - r, y - 4, r * 2 + 1, 1, C.ink);
  }
  function stall(q, x, y, kind) {
    umbrella(q, x, y - 10, 16, kind.a, kind.b);
    px(q, x - 15, y + 2, 31, 8, '#6b4a2e'); px(q, x - 15, y + 2, 31, 1, '#9a7448'); px(q, x - 14, y + 10, 2, 6, '#5a3d28'); px(q, x + 13, y + 10, 2, 6, '#5a3d28');
    for (let i = 0; i < 6; i++) ell(q, x - 12 + i * 5, y + 1, 3, 2, kind.c[i % kind.c.length]);
    ell(q, x - 4, y - 1, 2, 2, kind.c[0]); ell(q, x + 6, y - 1, 2, 2, kind.c[1 % kind.c.length]);
  }
  const STALLS = [
    { x: 150, y: 244, a: '#c9524a', b: '#f6ecce', c: ['#d83a2a', '#76b858', '#e8b64c'] },
    { x: 288, y: 262, a: '#e8b64c', b: '#f6ecce', c: ['#e8a030', '#f2e060', '#d83a2a'] },
    { x: 420, y: 246, a: '#2f6b4f', b: '#f2f0d0', c: ['#e8708a', '#f2e060', '#f6f0e0'] },
    { x: 560, y: 262, a: '#2c4f86', b: '#f6ecce', c: ['#76b858', '#4f9a46', '#9ccf6e'] },
  ];


  // ---------- gambar utama ----------
  function paint(q) {
    // siluet gedung jauh dan langit-langit kota
    for (let i = 0; i < 14; i++) { const w = 26 + noise(i, 1) * 20, h = 50 + noise(1, i) * 56, x = i * 48 - 10; alpha(q, 0.5, () => { px(q, x, BY - h - 20, w, h + 20, '#7d88a4'); }); for (let j = 0; j < h / 9; j++) for (let k = 0; k < w / 8; k++) if (noise(i + k, j) > 0.5) alpha(q, 0.35, () => px(q, x + 3 + k * 8, BY - h - 14 + j * 9, 3, 4, '#c0cadc')); }
    alpha(q, 0.35, () => px(q, 0, BY - 40, 640, 40, '#9aa4bc'));
    // tanah: trotoar, alun-alun berbatu, jalan
    px(q, 0, BY, 640, 170, '#c9b898');
    for (let y = BY; y < 360; y++) for (let x = 0; x < 640; x++) { const n = noise(x * 0.5, y * 0.5); if (n > 0.9) dot(q, x, y, '#b8a684'); else if (n < 0.08) dot(q, x, y, '#dccfb0'); }
    px(q, 0, BY, 640, 3, '#8a7a62'); px(q, 0, BY + 3, 640, 1, '#e4d8bc');
    px(q, 0, BY + 14, 640, 1, '#a8987a');
    for (let y = BY + 15; y < 326; y += 7) { px(q, 0, y, 640, 1, 'rgba(120,100,70,.28)'); for (let x = ((y / 7) % 2) * 8; x < 640; x += 16) px(q, x, y, 1, 7, 'rgba(120,100,70,.28)'); }
    for (let i = 0; i < 80; i++) { const x = noise(i, 3) * 640, y = BY + 16 + noise(3, i) * 130; px(q, x, y, 2, 1, i % 2 ? '#a89874' : '#d8ccb0'); }
    px(q, 0, 326, 640, 34, '#4a4650'); px(q, 0, 326, 640, 3, '#8a8478'); px(q, 0, 329, 640, 1, '#2a262e');
    for (let x = 6; x < 640; x += 44) px(q, x, 346, 24, 2, '#e8d890');
    for (let i = 0; i < 90; i++) dot(q, noise(i, 7) * 640, 331 + noise(7, i) * 28, i % 2 ? '#5a5660' : '#3a363e');
    // bangunan
    tokoAlat(q, SHOPS[0]); tokoRempah(q, SHOPS[1]); gerbang(q); tokoBibit(q, SHOPS[2]); tokoPakaian(q, SHOPS[3]); tokoPerabot(q, SHOPS[4]);
    tiangTepi(q, 0, 5, BY - SHOPS[0].h - 6, true); tiangTepi(q, 634, 6, BY - SHOPS[4].h - 3, false);
    // lapak
    STALLS.forEach(s => stall(q, s.x, s.y, s));
    // halte untuk pulang
    const hx = 12, hy = 322;
    alpha(q, 0.3, () => ell(q, hx + 34, hy + 2, 38, 4, '#1f1a20'));
    px(q, hx + 4, hy - 36, 4, 36, '#4a4e56'); px(q, hx + 4, hy - 36, 2, 36, '#6a7078'); px(q, hx + 58, hy - 36, 4, 36, '#4a4e56'); px(q, hx + 58, hy - 36, 2, 36, '#6a7078');
    poly(q, [[hx - 4, hy - 34], [hx + 70, hy - 34], [hx + 64, hy - 44], [hx + 2, hy - 44]], '#8e9aa4');
    px(q, hx - 4, hy - 34, 74, 3, '#5a646e'); px(q, hx - 2, hy - 44, 66, 1, '#c6d0d8');
    px(q, hx + 10, hy - 14, 46, 3, '#8a5a3a'); px(q, hx + 10, hy - 14, 46, 1, '#b07a50'); px(q, hx + 12, hy - 11, 2, 11, '#5a3d28'); px(q, hx + 52, hy - 11, 2, 11, '#5a3d28');
    px(q, hx + 10, hy - 26, 46, 2, '#8a5a3a');
    px(q, hx + 80, hy - 40, 2, 40, '#4a4e56'); px(q, hx + 70, hy - 52, 22, 13, '#2c4f86'); px(q, hx + 71, hy - 51, 20, 11, '#3a6ea5'); txtC(q, pickL({ id: 'HALTE', en: 'BUS', fil: 'BUS', ms: 'BAS' }), hx + 81, hy - 48, '#f6ecce'); px(q, hx + 75, hy - 43, 12, 1, '#f6ecce');
    // tiang lampu jalan
    [[214, 300], [330, 300], [500, 300]].forEach(([x, y]) => { px(q, x, y - 54, 2, 54, '#3a3e46'); px(q, x - 3, y - 58, 8, 5, C.ink); px(q, x - 2, y - 57, 6, 3, '#ffd27a'); alpha(q, 0.3, () => ell(q, x + 1, y + 1, 5, 1, '#1f1a20')); });
  }
  const base = layer(640, 360, paint);
  const lights = World.extractLights(base);

  // ---------- gerak tiap frame ----------
  // Jumlah orang memakai aturan yang sama dengan jalan kota awal (src/streetlife.js):
  // ramai-sepinya mengikuti World.activity().people (jam dan cuaca), orang muncul bertahap dari tepi layar,
  // batas 34 orang, jam sekolah ada anak berseragam, hujan ada payung, dan setelah lompat waktu alun-alun langsung terisi.
  const COATS = ['#3f7f86', '#a8574a', '#d8c7a6', '#59608a', '#6f8a55', '#c98f45', '#8f4a6a', '#e4dfd4'];
  const PANTS = ['#2b2f48', '#3a3f5c', '#4a3f38', '#26242c', '#5a6a80'];
  const SKINS = ['#d9a27a', '#c98f68', '#b97f5c', '#e0b08a'];
  const SCARF = ['#c9574a', '#3f7f78', '#e4d6bd', '#7a5a9a', '#4f6f9c'];
  const UMBRELLA = ['#a83c32', '#31556a', '#c49c47', '#3f7f78', '#d8cfb4', '#7a4f8f'];
  const any = list => list[Math.floor(Math.random() * list.length)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const minute = () => World.total % 1440;
  let people = [], personWait = 1, last = null;
  function spawnPerson() {
    const m = minute(), dir = Math.random() < 0.5 ? 1 : -1, from = dir > 0 ? -12 : 652, to = dir > 0 ? 652 : -12;
    const y = Math.round(rand(214, 310));
    const p = { x: from, y, dir, speed: rand(13, 20), skin: any(SKINS), umbrella: any(UMBRELLA), ph: Math.random() * 6.28, i: 1, kind: 'adult' };
    const school = (m >= 385 && m < 470) || (m >= 780 && m < 900);
    if (school && Math.random() < 0.34) { p.kind = 'kid'; p.coat = '#f1ece0'; p.pants = '#a8353a'; p.bag = any(['#2f5f8a', '#c9574a', '#3f7f78']); p.speed *= 0.95; }
    else {
      p.coat = any(COATS); p.pants = any(PANTS);
      if (Math.random() < 0.34) p.scarf = any(SCARF);
      if (Math.random() < 0.3) p.bag = any(['#5c4034', '#2f2c36', '#a8574a']);
      if (m >= 450 && m < 1050 && !p.scarf && Math.random() < 0.18) p.hat = any(['#c9a35a', '#31556a']);
    }
    // separuh orang lurus menyeberangi alun-alun, sisanya berbelok ke lapak lalu lanjut
    if (Math.random() < 0.52) { const cx = Math.round(rand(150, 490)), y2 = Math.round(rand(214, 310)); p.path = [[from, y], [cx, y], [cx + dir * 14, y2], [to, y2]]; }
    else p.path = [[from, y], [to, y]];
    people.push(p);
  }
  function movePeople(dt) {
    for (let n = people.length - 1; n >= 0; n--) {
      const p = people[n], goal = p.path[p.i];
      if (!goal) { people.splice(n, 1); continue; }
      const dx = goal[0] - p.x, dy = goal[1] - p.y, d = Math.hypot(dx, dy), step = p.speed * dt;
      if (Math.abs(dx) > 0.5) p.dir = dx > 0 ? 1 : -1;
      if (d <= step) { p.x = goal[0]; p.y = goal[1]; p.i++; } else { p.x += dx / d * step; p.y += dy / d * step; }
    }
  }
  function tickPeople(dt) {
    personWait -= dt;
    if (personWait <= 0) { personWait = rand(0.7, 2) / Math.max(0.012, World.activity().people); if (people.length < 34) spawnPerson(); }
    movePeople(dt);
  }
  function warm() { people = []; personWait = 0.1; for (let i = 0; i < 300; i++) tickPeople(0.14); }
  const PIGEONS = Array.from({ length: 6 }, (_, i) => ({ x: 120 + i * 78 + noise(i, 61) * 30, y: 296 + noise(61, i) * 22, ph: noise(i, 62) * 6.28 }));
  const FLAGS = ['#c9524a', '#e8b64c', '#2c4f86', '#76b858', '#e8708a'];
  function person(g, p) {
    const x = Math.round(p.x), y = Math.round(p.y), dir = p.dir, kid = p.kind === 'kid';
    const step = Math.floor(t * p.speed * 0.42 + p.ph) % 2, leg = kid ? 4 : 5, tall = kid ? 8 : 11, top = y - (kid ? 9 : 13);
    alpha(g, 0.28, () => ell(g, x, y + 1, 4, 1, '#1f1a20'));
    px(g, x - 2, y - leg + 1, 2, leg - step, sh(p.pants)); px(g, x + 1, y - leg + 1, 2, leg - 1 + step, sh(p.pants));
    px(g, x - 3, y - tall + (kid ? 1 : 0), 7, tall - leg + 2, sh(p.coat)); px(g, x - 3, y - tall + (kid ? 1 : 0), 7, 1, 'rgba(255,255,255,.25)');
    if (p.bag) px(g, x - dir * 4 - 1, y - tall + 2, 2, 4, sh(p.bag));
    ell(g, x, top, 2, 2, sh(p.skin));
    if (p.scarf) px(g, x - 3, top + 2, 7, 2, sh(p.scarf));
    else if (p.hat) { px(g, x - 3, top - 3, 7, 2, sh(p.hat)); px(g, x - 5, top - 2, 11, 1, sh('#9a7a32')); }
    else px(g, x - 2, top - 2, 5, 2, sh('#2a1f22'));
    if (World.fx.rain > 0.12) { px(g, x + 1, top - 8, 1, 7, '#17151f'); ell(g, x + 1, top - 9, 8, 3, sh(p.umbrella)); px(g, x - 7, top - 8, 17, 1, sh(p.umbrella)); }
  }
  function pigeon(g, x, y, ph) {
    const peck = Math.sin(t * 2.2 + ph) > 0.55 ? 1 : 0;
    ell(g, x, y - 3, 3, 2, sh('#8a90a0')); px(g, x + 2, y - 6 + peck * 3, 2, 2, sh('#6a7080')); dot(g, x + 4, y - 5 + peck * 3, sh('#e8a030')); px(g, x - 3, y - 3, 2, 1, sh('#5a6070')); px(g, x, y - 1, 1, 2, sh('#d86a6a')); px(g, x + 1, y - 1, 1, 2, sh('#d86a6a'));
  }
  function bike(g, x, y, d) {
    alpha(g, 0.3, () => ell(g, x, y + 1, 12, 2, '#1f1a20'));
    ell(g, x - 8 * d, y - 3, 3, 3, C.ink); ell(g, x + 8 * d, y - 3, 3, 3, C.ink); px(g, x - 8 * d - 1, y - 4, 2, 2, sh('#9aa4ac')); px(g, x + 8 * d - 1, y - 4, 2, 2, sh('#9aa4ac'));
    px(g, x - 7, y - 8, 15, 5, sh('#c9524a')); px(g, x - 7, y - 8, 15, 1, sh('#e8786a')); px(g, x + 3 * d, y - 12, 3, 4, sh('#4a4e56'));
    px(g, x - 1, y - 16, 5, 8, sh('#3a6a9a')); ell(g, x + 1, y - 19, 2, 2, sh('#c8946a')); px(g, x - 1, y - 22, 5, 2, sh('#2a2a30'));
  }
  const bikeAt = () => { const p = (t % 16) / 16; return p < 0.55 ? { x: -30 + p / 0.55 * 700, d: 1 } : p > 0.6 && p < 0.95 ? { x: 670 - (p - 0.6) / 0.35 * 700, d: -1 } : null; };
  function hand(g, len, ang, c) { for (let i = 2; i <= len; i++) px(g, CLOCK.x + Math.sin(ang) * i, CLOCK.y - Math.cos(ang) * i, 1, 1, c); }
  function drawLive(g) {
    const day = World.dark < 0.5, d = World.dark;
    // jarum jam mengikuti jam game
    const m = World.total % 1440, mm = m % 60, hh = (m / 60) % 12;
    hand(g, 7, hh / 12 * 6.283, sh('#2a1e18')); hand(g, 9, mm / 60 * 6.283, sh('#8f3a2e')); dot(g, CLOCK.x, CLOCK.y, sh('#2a1e18'));
    // burung terbang
    if (day) for (let i = 0; i < 3; i++) { const x = Math.round(((t * (12 + i * 3) + i * 230) % 720) - 40), y = Math.round(40 + i * 17 + Math.sin(t * 1.1 + i) * 5), f = Math.floor(t * 6 + i) % 2, c = sh('#2d3142'); px(g, x, y, 1, 1, c); px(g, x - 2, y - f, 2, 1, c); px(g, x + 1, y - f, 2, 1, c); }
    // bendera tali di atas alun-alun
    [[118, 150, 224, 156], [304, 156, 442, 148]].forEach(([x0, y0, x1, y1], k) => {
      const n = Math.floor((x1 - x0) / 9);
      for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 6; px(g, x, y, 1, 1, sh('#4a3a30')); const w = Math.round(Math.sin(t * 2.4 + i * 0.8 + k)); px(g, x - 1, y + 1, 4, 3 + w, sh(FLAGS[(i + k) % 5])); }
    });
    // orang, merpati, motor
    people.slice().sort((a, b) => a.y - b.y).forEach(p => person(g, p));
    PIGEONS.forEach(p => pigeon(g, Math.round(p.x + Math.sin(t * 0.4 + p.ph) * 3), Math.round(p.y), p.ph));
    const b = bikeAt(); if (b) bike(g, Math.round(b.x), 346, b.d);
    // lampion dan kilau malam di gerbang pasar
    if (!day) alpha(g, clamp((d - 0.5) * 2) * 0.25, () => ell(g, CLOCK.x, BY - 20, 30, 16, '#ffd27a'));
  }
  function hotRect(g, r) { const c = '#ffd95a'; px(g, r.x, r.y, r.w, 1, c); px(g, r.x, r.y + r.h - 1, r.w, 1, c); px(g, r.x, r.y, 1, r.h, c); px(g, r.x + r.w - 1, r.y, 1, r.h, c); }
  function tag(g, label, cx, y, hot) {
    const w = textW(label) + 12; px(g, cx - w / 2, y, w, 12, C.ink); px(g, cx - w / 2 + 1, y + 1, w - 2, 10, hot ? C.yellow : C.white); txtC(g, label, cx, y + 4, C.ink);
    for (let i = 0; i < 4; i++) px(g, cx - 3 + i, y + 12 + i, 7 - i * 2, 1, C.ink);
  }

  return {
    enter() { T = back ? 99 : 0; back = false; noteT = 0; warm(); last = World.total; },
    move(x, y) { mouse = [x, y]; },
    clickable: (x, y) => inRect(BACK, x, y) || inRect(HALTE_R, x, y) || !!shopAt(x, y),
    down(x, y) {
      mouse = [x, y];
      if (inRect(BACK, x, y) || inRect(HALTE_R, x, y)) { sfx('uiTap'); onLeave(); return; }
      const s = shopAt(x, y);
      if (!s) return;
      if (s.id === 'alat' || s.id === 'bibit' || s.id === 'perabot') { back = true; sfx('uiTap'); onShop(s.id); }
      else { note = s.name + ' MENYUSUL DI UPDATE BERIKUTNYA'; noteT = 3; sfx('deny'); }
    },
    update(dt) { t += dt; T += dt; noteT = Math.max(0, noteT - dt); const now = World.total; if (last === null || Math.abs(now - last) > 12) warm(); last = now; tickPeople(Math.min(dt, 0.05)); },
    count: () => ({ people: people.length }),
    draw(g) {
      g.imageSmoothingEnabled = false;
      World.drawSky(g, 0, 0, 640, 190);
      g.drawImage(World.litStreet(base), 0, 0);
      World.drawLights(g, lights);
      drawLive(g);
      if (World.wet > 0.02) { g.globalAlpha = World.wet * 0.2; px(g, 0, BY + 2, 640, 170, '#1c2238'); g.globalAlpha = 1; World.drawSplashes(g, 0, BY + 6, 640, 150); }
      World.drawRain(g, 0, 0, 640, 360, 1.1);
      World.drawAtmosphere(g, 0, 0, 640, 360);
      // petunjuk yang bisa diketuk
      const hs = shopAt(mouse[0], mouse[1]), hh = inRect(HALTE_R, mouse[0], mouse[1]);
      SHOPS.filter(s => s.open).forEach((s, i) => { const hot = hs === s; tag(g, s.label, s.x + s.w / 2, s.r.y - 16 + Math.round(Math.sin(t * 4 + i) * 2), hot); if (hot) hotRect(g, s.r); });
      tag(g, 'PULANG', 54, 248 + Math.round(Math.sin(t * 4 + 1) * 2), hh); if (hh) hotRect(g, HALTE_R);
      // spanduk nama tempat saat tiba
      if (T < 4) { const a = clamp(Math.min(T / 0.6, (4 - T) / 0.8)), s = 'PASAR BESAR', w = textW(s, 2) + 40; alpha(g, a * 0.82, () => px(g, 320 - w / 2, 108, w, 34, '#141020')); alpha(g, a, () => { txtC(g, s, 320, 114, '#ffe9bd', 2); px(g, 320 - w / 2 + 14, 130, w - 28, 1, '#8a6a3e'); txtC(g, 'TENGAH KOTA', 320, 134, '#c9c2dc'); }); }
      if (noteT > 0) { const w = textW(note) + 16; alpha(g, clamp(noteT * 2), () => { px(g, 320 - w / 2, 336, w, 15, '#1c1519'); txtC(g, note, 320, 341, '#ffe9bd'); }); }
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< PULANG', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
    },
  };
}

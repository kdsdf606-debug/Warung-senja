// Toko Alat (Pasar Besar): ruang dalam toko, dibuka dari toko ALAT di src/pasar.js (mode 'alat' di src/main.js).
// Bahasa tampilan sama dengan Toko Makmur dan perpustakaan: bilah atas (KELUAR, jam, nama tempat, uang), ruangan penuh,
// label harga di barang, dua kartu di bawah (info barang dan kasir), tombol BELI ketuk dua kali, stempel SUDAH DIBELI.
// Lima barang dijual: Pancing Bambu (tengah), Panci (rak kiri), dan tiga pisau khusus (rak magnet kanan: nakiri, golok, filet).
// Ketuk barang untuk memilih, ketuk lagi atau tombol BELI untuk membeli. Pisau koki awal tidak dijual karena selalu ada di dapur.
// Lapisan diam digambar sekali (paintRoom); barang dagangan, sorotan, label harga, stempel, dan cahaya ruangan digambar tiap frame.

function createAlat(shop, onLeave) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const BUY = { x: 464, y: 297, w: 160, h: 24 };
  const RACK = { x: 256, y: 62, w: 116, h: 144 };                       // papan joran di tengah (bisa diketuk)
  const PANCI_BOX = { x: 40, y: 104, w: 112, h: 100 };                  // panci di rak kiri (bisa diketuk)
  const DECOR_L = { x: 30, y: 52, w: 210, h: 154 };                     // sisa rak kiri: peralatan gantung hiasan
  const POT_AT = { cx: 96, top: 122 };                                  // posisi panci di rak (tengah, atas badan)
  const KCOL = i => ({ x: 400 + i * 70, y: 64, w: 68, h: 142 });        // tiga kolom pisau di rak magnet kanan
  const ROD = { bx: 282, by: 176, tx: 346, ty: 88 };                    // pangkal dan ujung joran di papan
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  let t = 0, mouse = [320, 180], note = '', noteT = 0, arm = false, stamps = {}, wiggle = 0, layerArt = null, sel = 'pancing';
  const say = (text, secs = 2.4) => { note = text; noteT = secs; };

  // Daftar barang dagangan. rect = area ketuk, tag = label harga di bawah barang, stamp = tulisan stempel.
  const KNIFE_ROWS = [
    ['nakiri', 'NAKIRI', 'PISAU NAKIRI', 'SAYUR DAN BUAH', 11], ['cleaver', 'GOLOK', 'GOLOK DAGING', 'DAGING', 15], ['fillet', 'FILET', 'PISAU FILET', 'IKAN DAN SEAFOOD', 7],
  ];
  const ITEMS = [
    {
      id: 'pancing', short: 'PANCING', name: 'PANCING BAMBU', cat: 'ALAT MANCING', price: PANCING_HARGA, rect: RACK, tag: { x: 262, y: 182, w: 104 }, stamp: 'SUDAH DIBELI', sx: 314, sy: 124,
      lines: ['BELI SEKALI, TANPA UMPAN', 'BIAYANYA WAKTU: 10 MENIT TIAP LEMPAR'],
      own: () => shop.hasPancing(), buy: () => shop.buyPancing(PANCING_HARGA), done: 'PANCING DIBELI! PERGI KE PELABUHAN IKAN', have: 'PANCINGMU SUDAH DI TANGAN',
    },
    {
      id: 'panci', short: 'PANCI', name: 'PANCI MASAK', cat: 'ALAT DAPUR', price: PANCI_HARGA, rect: PANCI_BOX, tag: { x: 44, y: 182, w: 104 }, stamp: 'SUDAH DIBELI', sx: 96, sy: 140,
      lines: ['UNTUK SUP DAN MASAKAN BERKUAH', 'PANCI MENGGANTIKAN TEKO DI KOMPOR, SUP BARU BISA DIMASAK'],
      own: () => shop.hasPanci(), buy: () => shop.buyPanci(PANCI_HARGA), done: 'PANCI DIBELI! SEKARANG ADA DI KOMPOR', have: 'PANCI SUDAH ADA DI DAPURMU',
    },
    ...KNIFE_ROWS.map(([id, short, name, use, off], i) => ({
      id, short, name, cat: 'PISAU DAPUR', price: PISAU_HARGA[id], rect: KCOL(i), tag: { x: KCOL(i).x + 3, y: 182, w: 62 }, stamp: 'DIBELI', sx: KCOL(i).x + 34, sy: 120, kx: KCOL(i).x + 34 - off,
      lines: ['ANDALAN UNTUK ' + use, 'PISAU KOKI AWAL TETAP BISA SEMUA BAHAN'],
      own: () => shop.hasKnife(id), buy: () => shop.buyKnife(id, PISAU_HARGA[id]), done: name + ' DIBELI! ADA DI REL PISAU DAPUR', have: name + ' SUDAH ADA DI DAPURMU',
    })),
  ];
  const byId = id => ITEMS.find(it => it.id === id);
  const cur = () => byId(sel);
  const can = it => shop.money() >= it.price;
  const pickFirst = () => { const it = ITEMS.find(i => !i.own()); sel = it ? it.id : 'pancing'; };
  let potArt = null; const knifeArt = {}, iconArt = {};

  // ---------- gambar kecil ----------
  function line(g, x0, y0, x1, y1, w, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) px(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, c);
  }
  function pan(g, x, y, r, c) {
    ell(g, x, y, r, r, C.ink); ell(g, x, y, r - 1, r - 1, c); ell(g, x - 1, y - 1, Math.max(1, r - 3), Math.max(1, r - 3), 'rgba(255,255,255,.18)');
    px(g, x + r - 1, y - 1, 7, 2, '#5a3d28'); px(g, x + r + 5, y - 1, 2, 2, '#c8a060'); px(g, x - 1, y - r - 3, 2, 3, '#3a3e46');
  }
  function pot(g, x, y, w, h, c) {
    px(g, x, y - h, w, h, C.ink); px(g, x + 1, y - h + 1, w - 2, h - 2, c); px(g, x + 1, y - h + 1, 1, h - 2, 'rgba(255,255,255,.3)'); px(g, x - 1, y - h, w + 2, 2, C.ink); px(g, x, y - h, w, 1, '#d8d0c0');
    px(g, x - 3, y - h + 3, 3, 2, C.ink); px(g, x + w, y - h + 3, 3, 2, C.ink);
  }
  function ladle(g, x, y) { px(g, x, y, 2, 30, '#8e949c'); px(g, x, y, 1, 30, '#c8cdd2'); ell(g, x + 1, y + 34, 5, 4, C.ink); ell(g, x + 1, y + 34, 4, 3, '#9aa4ac'); px(g, x - 1, y - 2, 4, 2, '#8e949c'); }
  function spatula(g, x, y) { px(g, x, y, 2, 24, '#8a6a48'); px(g, x - 3, y + 24, 8, 10, C.ink); px(g, x - 2, y + 25, 6, 8, '#b0b8c0'); px(g, x - 1, y + 26, 1, 6, '#d8dde2'); }
  function whisk(g, x, y) { px(g, x, y, 2, 14, '#3a3e46'); for (let i = -3; i <= 3; i++) px(g, x + 1 + i, y + 14 + Math.abs(i) * 0.5, 1, 16 - Math.abs(i), '#c8cdd2'); ell(g, x + 1, y + 30, 4, 2, '#9aa4ac'); }
  function lid(g, x, y, r) { ell(g, x, y, r, r, C.ink); ell(g, x, y, r - 1, r - 1, '#aeb6be'); ell(g, x - 2, y - 2, r - 4, r - 4, 'rgba(255,255,255,.25)'); px(g, x - 1, y - 2, 3, 3, C.ink); px(g, x, y - 1, 1, 1, '#d8dde2'); }
  function hook(g, x, y) { px(g, x, y, 2, 2, '#3a3e46'); px(g, x - 1, y - 1, 4, 1, '#6a7078'); }
  function jarSpoons(g, x, y) {
    px(g, x, y - 18, 16, 18, C.ink); px(g, x + 1, y - 17, 14, 16, '#c9a870'); px(g, x + 1, y - 17, 2, 16, 'rgba(255,255,255,.25)');
    for (let i = 0; i < 4; i++) { px(g, x + 3 + i * 3, y - 28 + (i % 2) * 4, 2, 12, i % 2 ? '#8a6a48' : '#b8905e'); ell(g, x + 4 + i * 3, y - 28 + (i % 2) * 4, 2, 2, i % 2 ? '#8a6a48' : '#b8905e'); }
  }
  function bucket(g, x, y) {
    px(g, x - 1, y - 24, 30, 3, C.ink); poly(g, [[x, y - 22], [x + 28, y - 22], [x + 24, y], [x + 4, y]], C.ink); poly(g, [[x + 1, y - 21], [x + 27, y - 21], [x + 23, y - 1], [x + 5, y - 1]], '#2c4f86');
    px(g, x + 3, y - 21, 3, 20, 'rgba(255,255,255,.22)'); px(g, x + 2, y - 14, 24, 2, '#1f3866');
    ell(g, x + 8, y - 24, 4, 2, '#d8d0c0'); ell(g, x + 18, y - 24, 4, 2, '#c8a870');
  }
  function tackle(g, x, y) {
    px(g, x, y - 18, 44, 18, C.ink); px(g, x + 1, y - 17, 42, 16, '#c9524a'); px(g, x + 1, y - 17, 42, 2, '#e8786a'); px(g, x + 1, y - 9, 42, 1, '#8f3a2e');
    px(g, x + 18, y - 21, 8, 4, C.ink); px(g, x + 19, y - 20, 6, 2, '#8e949c'); px(g, x + 19, y - 11, 6, 4, C.ink); px(g, x + 20, y - 10, 4, 2, '#e8c24a');
    px(g, x + 3, y - 3, 3, 2, '#8f3a2e'); px(g, x + 38, y - 3, 3, 2, '#8f3a2e');
  }
  function lineCoil(g, x, y) { ell(g, x, y - 6, 12, 6, C.ink); ell(g, x, y - 6, 11, 5, '#e8e4d8'); ell(g, x, y - 6, 8, 3, '#bfb9a8'); ell(g, x, y - 7, 4, 1, C.ink); px(g, x + 10, y - 6, 8, 1, '#e8e4d8'); }
  function floats(g, x, y) {
    px(g, x, y - 16, 22, 16, C.ink); px(g, x + 1, y - 15, 20, 14, '#e9dcc0'); px(g, x + 1, y - 15, 2, 14, 'rgba(255,255,255,.4)');
    [['#d83a2a', 3], ['#e8b64c', 9], ['#d83a2a', 15]].forEach(([c, dx], i) => { ell(g, x + dx + 2, y - 20 + (i % 2) * 2, 3, 4, C.ink); ell(g, x + dx + 2, y - 20 + (i % 2) * 2, 2, 3, c); px(g, x + dx + 1, y - 19 + (i % 2) * 2, 3, 1, '#f6ecce'); });
  }

  // ---------- ruangan (digambar sekali) ----------
  function sign(g, nm, cx) {
    // papan nama emas di atas rak, digantung dua kait
    const pw = textW(nm) + 26, x0 = Math.round(cx - pw / 2);
    px(g, x0, 46, pw, 16, '#2a1a12'); px(g, x0 + 1, 47, pw - 2, 14, '#b8862a'); px(g, x0 + 2, 48, pw - 4, 12, '#d8a84a'); px(g, x0 + 2, 48, pw - 4, 1, '#f6dc8a'); txtC(g, nm, cx, 52, '#4a2a10');
    px(g, cx - 14, 40, 2, 6, '#3a3e46'); px(g, cx + 12, 40, 2, 6, '#3a3e46');
  }
  function plate(g, x, y, w) { px(g, x, y, w, 22, '#2a1a12'); px(g, x + 1, y + 1, w - 2, 20, '#f6f0e0'); px(g, x + 1, y + 1, w - 2, 1, '#fffaf0'); }   // label harga (isinya digambar tiap frame)
  function paintRoom(g) {
    // bilah atas dan lis kuningan
    px(g, 0, 0, 640, 44, '#1d2a44'); px(g, 0, 40, 640, 4, '#2a1a12'); px(g, 0, 40, 640, 1, '#d8a84a'); px(g, 0, 43, 640, 1, '#6a4a14');
    for (let x = 4; x < 640; x += 14) px(g, x, 42, 6, 1, '#8a6a28');
    // dinding papan berlubang (pegboard) biru keabuan
    for (let y = 44; y < 208; y++) px(g, 0, y, 640, 1, y < 70 ? '#5a7488' : '#6a869a');
    for (let y = 52; y < 204; y += 9) for (let x = 5; x < 640; x += 9) { px(g, x, y, 2, 2, '#4a6378'); px(g, x, y + 2, 2, 1, '#7c98ac'); }
    for (let x = 160; x < 640; x += 160) { px(g, x, 44, 2, 164, '#3a5064'); px(g, x + 2, 44, 1, 164, '#86a2b6'); }
    g.globalAlpha = 0.22; px(g, 0, 44, 640, 14, '#101a2a'); g.globalAlpha = 1;
    // tiang bata di kiri dan kanan
    [0, 622].forEach(x => { px(g, x, 44, 18, 164, '#a8573c'); for (let j = 0; j < 164; j += 5) { px(g, x, 44 + j + 4, 18, 1, '#8a4430'); for (let i = ((j / 5) % 2) * 5; i < 18; i += 10) px(g, x + i, 44 + j, 1, 5, '#8a4430'); } px(g, x + (x ? 0 : 16), 44, 2, 164, 'rgba(0,0,0,.25)'); });
    // lantai ubin
    for (let y = 262; y < 360; y += 14) for (let x = 0; x < 640; x += 14) px(g, x, y, 14, 14, (x / 14 + (y - 262) / 14) % 2 ? '#d8c8a8' : '#c8b490');
    for (let y = 262; y < 360; y += 14) px(g, 0, y, 640, 1, 'rgba(90,70,40,.25)');
    px(g, 170, 300, 300, 52, '#1f3866'); px(g, 174, 304, 292, 44, '#2c4f86');
    for (let x = 180; x < 460; x += 12) { px(g, x, 308, 6, 2, '#e8d8a8'); px(g, x + 3, 342, 6, 2, '#e8d8a8'); }
    px(g, 174, 304, 292, 1, '#4a6ea6');
    g.globalAlpha = 0.28; px(g, 0, 262, 640, 8, '#120d10'); g.globalAlpha = 1;
    // dinding bata di belakang meja
    px(g, 0, 208, 640, 54, '#a8573c'); for (let j = 0; j < 54; j += 5) { px(g, 0, 208 + j + 4, 640, 1, '#8a4430'); for (let i = ((j / 5) % 2) * 5; i < 640; i += 10) px(g, i, 208 + j, 1, 5, '#8a4430'); }
    g.globalAlpha = 0.3; px(g, 0, 208, 640, 8, '#120d10'); g.globalAlpha = 1;
    // meja kasir
    px(g, 20, 206, 600, 8, '#2a1a12'); px(g, 22, 206, 596, 6, '#c08a5c'); px(g, 22, 206, 596, 1, '#e0b080');
    px(g, 24, 214, 592, 48, '#2a1a12'); px(g, 26, 216, 588, 44, '#8a5e3c');
    for (let x = 26; x < 614; x += 14) px(g, x, 216, 1, 44, 'rgba(42,26,18,.4)');
    px(g, 26, 216, 588, 4, '#2c4f86'); px(g, 26, 216, 588, 1, '#4a6ea6'); px(g, 26, 258, 588, 2, '#5a3d28');
    // papan joran di tengah
    px(g, RACK.x, RACK.y, RACK.w, RACK.h, '#2a1a12'); px(g, RACK.x + 2, RACK.y + 2, RACK.w - 4, RACK.h - 4, '#a8794c');
    for (let x = RACK.x + 8; x < RACK.x + RACK.w - 4; x += 12) px(g, x, RACK.y + 2, 1, RACK.h - 4, 'rgba(60,36,20,.4)');
    px(g, RACK.x + 2, RACK.y + 2, RACK.w - 4, 3, '#c9985c');
    sign(g, 'ALAT MANCING', 314);
    plate(g, 262, 182, 104);
    // rak kiri: panci dipajang di papan, peralatan dapur digantung di atasnya
    sign(g, 'PANCI', 135);
    [[50, 72], [96, 76]].forEach(([x, y]) => hook(g, x, y));
    [[150, 64], [172, 64], [194, 62]].forEach(([x, y]) => hook(g, x, y - 2));
    pan(g, 50, 84, 12, '#2c2a30'); pan(g, 96, 88, 9, '#9aa4ac'); lid(g, 222, 88, 11);
    ladle(g, 150, 66); spatula(g, 172, 66); whisk(g, 194, 64);
    px(g, 36, 176, 196, 5, '#2a1a12'); px(g, 36, 176, 196, 4, '#8a5e3c'); px(g, 36, 176, 196, 1, '#c08a5c');
    jarSpoons(g, 168, 176); jarSpoons(g, 200, 176);
    px(g, 36, 180, 196, 2, 'rgba(0,0,0,.25)');
    plate(g, 44, 182, 104);
    // rak kanan: papan kayu dengan rel magnet, tiga pisau tergantung
    sign(g, 'PISAU', 503);
    px(g, 396, 62, 214, 144, '#2a1a12'); px(g, 398, 64, 210, 140, '#a8794c');
    for (let x = 408; x < 604; x += 12) px(g, x, 64, 1, 140, 'rgba(60,36,20,.4)');
    px(g, 398, 64, 210, 3, '#c9985c');
    px(g, 402, 72, 202, 8, '#1c1519'); px(g, 403, 73, 200, 6, '#6a7078'); px(g, 403, 73, 200, 1, '#aab2ba'); px(g, 403, 78, 200, 1, '#3a3e46');
    for (let x = 410; x < 600; x += 22) { px(g, x, 75, 2, 2, '#3a3e46'); px(g, x, 75, 1, 1, '#d8dde2'); }
    [0, 1, 2].forEach(i => plate(g, KCOL(i).x + 3, 182, 62));
    // isi meja
    // barang di meja disisakan di sela label harga supaya label tetap terbaca
    bucket(g, 15, 206); lineCoil(g, 172, 206); tackle(g, 210, 206); floats(g, 376, 206);
  }

  // ---------- joran bambu di papan ----------
  function bambooRod(g, sway) {
    const { bx, by, tx, ty } = ROD, n = Math.ceil(Math.hypot(tx - bx, ty - by));
    for (let i = 0; i <= n; i++) {
      const u = i / n, X = Math.round(bx + (tx - bx) * u), Y = Math.round(by + (ty - by) * u), th = u < 0.4 ? 5 : u < 0.75 ? 4 : 3, node = i % 15 < 2;
      px(g, X - 1, Y - 1, th + 2, th + 2, C.ink);
    }
    for (let i = 0; i <= n; i++) {
      const u = i / n, X = Math.round(bx + (tx - bx) * u), Y = Math.round(by + (ty - by) * u), th = u < 0.4 ? 5 : u < 0.75 ? 4 : 3, node = i % 15 < 2, grip = u < 0.2;
      px(g, X, Y, th, th, grip ? (i % 6 < 2 ? '#3b2616' : '#5a3d28') : node ? '#6b5320' : '#c9a24a');
      if (!grip && !node) { px(g, X, Y, 1, 1, '#e8cf86'); px(g, X + th - 1, Y + th - 1, 1, 1, '#8a6a28'); }
    }
    // pengait besi
    [0.14, 0.62].forEach(u => { const X = Math.round(bx + (tx - bx) * u), Y = Math.round(by + (ty - by) * u); px(g, X - 3, Y + 5, 10, 2, '#3a3e46'); px(g, X - 3, Y + 3, 2, 4, '#3a3e46'); px(g, X + 5, Y + 3, 2, 4, '#3a3e46'); px(g, X - 3, Y + 3, 1, 1, '#8e949c'); });
    // senar dan pelampung berayun pelan
    const lx = tx + 2, len = 38, fx = Math.round(lx + sway), fy = ty + len;
    for (let i = 0; i < len; i++) px(g, Math.round(lx + sway * (i / len) ** 2), ty + 2 + i, 1, 1, '#e8e4d8');
    ell(g, fx, fy, 5, 6, C.ink); ell(g, fx, fy - 1, 4, 5, '#d83a2a'); px(g, fx - 3, fy + 1, 7, 3, '#f6ecce'); px(g, fx, fy - 9, 1, 3, '#e8e4d8');
    px(g, fx, fy + 6, 1, 7, '#e8e4d8'); px(g, fx, fy + 12, 4, 1, '#8e949c'); px(g, fx + 3, fy + 10, 1, 3, '#8e949c');
  }
  function emptyHooks(g) {
    const { bx, by, tx, ty } = ROD;
    [0.14, 0.62].forEach(u => { const X = Math.round(bx + (tx - bx) * u), Y = Math.round(by + (ty - by) * u); px(g, X - 3, Y + 5, 10, 2, '#3a3e46'); px(g, X - 3, Y + 3, 2, 4, '#3a3e46'); px(g, X + 5, Y + 3, 2, 4, '#3a3e46'); });
    for (let i = 0; i < 4; i++) { const u = 0.12 + i * 0.21, X = Math.round(bx + (tx - bx) * u), Y = Math.round(by + (ty - by) * u); g.globalAlpha = 0.18; px(g, X, Y, 5, 5, '#3c2414'); g.globalAlpha = 1; }
    txtC(g, 'RAK KOSONG', 314, 76, '#4a2e1c'); txtC(g, 'PANCINGMU SUDAH', 314, 90, '#6a4a2a'); txtC(g, 'DI TANGAN', 314, 100, '#6a4a2a');
  }
  function miniRod(g, x, y) {
    line(g, x, y + 40, x + 38, y + 4, 4, C.ink); line(g, x + 1, y + 39, x + 37, y + 5, 2, '#c9a24a'); line(g, x, y + 40, x + 8, y + 32, 3, '#5a3d28');
    px(g, x + 38, y + 5, 1, 24, '#e8e4d8'); ell(g, x + 38, y + 31, 3, 4, C.ink); ell(g, x + 38, y + 30, 2, 3, '#d83a2a'); px(g, x + 36, y + 31, 5, 2, '#f6ecce');
  }


  // ---------- gambar barang dagangan (dibuat sekali) ----------
  function ensureArt() {
    if (!layerArt) layerArt = layer(640, 360, q => { q.imageSmoothingEnabled = false; paintRoom(q); });
    if (!potArt) potArt = layer(104, 84, q => paintTool('pot', q));
    KNIFE_ROWS.forEach(([id]) => { if (!knifeArt[id]) knifeArt[id] = layer(32, 84, q => paintKnifeRack(id, q)); });
    if (!iconArt.pancing) iconArt.pancing = layer(48, 48, q => miniRod(q, 2, 2));
  }
  const artOf = it => (it.id === 'pancing' ? iconArt.pancing : it.id === 'panci' ? potArt : knifeArt[it.id]);

  // ---------- beli ----------
  function buy() {
    const it = cur();
    if (it.own()) { sfx('uiTap'); say(it.have, 2); return; }
    if (!can(it)) { arm = false; say('UANG BELUM CUKUP'); sfx('deny'); return; }
    if (!arm) { arm = true; sfx('uiTap'); if (it.id === 'pancing') wiggle = 0.5; return; }
    if (!it.buy()) { arm = false; sfx('deny'); return; }
    arm = false; stamps[it.id] = { t: 0 }; sfx('lunasStamp'); say(it.done, 3.6);
  }
  function choose(it) { if (sel !== it.id) { sel = it.id; arm = false; sfx('uiTap'); } else buy(); }

  // ---------- panel bawah ----------
  function card(g, x, y, w, h) {
    px(g, x, y + 2, w, h, '#1c1519'); px(g, x, y, w, h, '#2a1a12'); px(g, x + 2, y + 2, w - 4, h - 4, '#f2e7cd'); px(g, x + 2, y + 2, w - 4, 1, '#fffaf0');
  }
  function drawPanels(g) {
    const it = cur(), own = it.own(), ok = can(it), all = ITEMS.every(i => i.own());
    card(g, 8, 278, 300, 74);
    const ic = artOf(it), k = Math.min(1, 64 / ic.width, 58 / ic.height), dw = Math.round(ic.width * k), dh = Math.round(ic.height * k);
    g.globalAlpha = own ? 0.4 : 1; g.drawImage(ic, 14 + ((64 - dw) >> 1), 284 + ((58 - dh) >> 1), dw, dh); g.globalAlpha = 1;
    txt(g, it.name, 86, 288, '#3a2214');
    txt(g, it.cat, 86, 299, '#8a6a4a');
    txt(g, own ? 'SUDAH DIBELI' : 'HARGA ' + rp(it.price), 86, 312, own ? '#3f6b4f' : '#7a2823');
    txt(g, it.lines[0], 86, 324, '#7a5a42');
    txt(g, it.lines[1], 86, 336, '#8a7660');
    // kasir
    card(g, 316, 278, 316, 74);
    px(g, 318, 280, 312, 12, '#2c4f86'); txt(g, 'KASIR TOKO ALAT', 324, 284, '#f6e8c4');
    txt(g, 'UANGMU', 324, 298, '#8a7660');
    txt(g, rp(shop.money()), 324, 308, own || ok ? '#3a2214' : '#a83c32', 2);
    txt(g, all ? 'BELANJA SELESAI' : 'DIPILIH: ' + it.name, 324, 328, all ? '#3f6b4f' : '#7a2823');
    txt(g, 'KETUK BARANG, LALU TOMBOL BELI', 324, 340, '#8a7660');
    const hb = inRect(BUY, mouse[0], mouse[1]), b = BUY, on = !own && ok;
    const label = own ? 'SUDAH DIBELI' : !ok ? 'UANG BELUM CUKUP' : arm ? 'KLIK LAGI UNTUK MEMBELI' : 'BELI ' + rp(it.price);
    px(g, b.x, b.y, b.w, b.h, '#1c1519'); px(g, b.x + 2, b.y + 2, b.w - 4, b.h - 4, own ? '#3f6b4f' : !on ? '#a8997f' : arm ? '#c9822a' : hb ? '#e8b64c' : '#587a6d');
    txtC(g, label, b.x + b.w / 2, b.y + 9, hb && on && !arm ? '#2a1a17' : '#fff6e2');
  }
  function hotRect(g, r, thick = 1) { const c = '#ffd95a'; for (let i = 0; i < thick; i++) { px(g, r.x + i, r.y + i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + r.h - 1 - i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + i, 1, r.h - i * 2, c); px(g, r.x + r.w - 1 - i, r.y + i, 1, r.h - i * 2, c); } }
  function drawTag(g, it) {
    const cx = it.tag.x + it.tag.w / 2, own = it.own();
    txtC(g, it.cat === 'PISAU DAPUR' ? it.short : it.name, cx, it.tag.y + 5, '#3a2214');
    txtC(g, own ? it.stamp : rp(it.price), cx, it.tag.y + 13, own ? '#3f6b4f' : '#a83c32');
  }
  function drawStamp(g, it) {
    const st = stamps[it.id], k = st ? clamp(st.t / 0.22) : 1, sc = 1 + (1 - k) * 1.1, w = Math.round((textW(it.stamp, 1) + 14) * Math.min(1.6, sc)), x = it.sx - w / 2, y = it.sy;
    g.globalAlpha = 0.3 + 0.65 * k; px(g, x, y, w, 15, '#b3382c'); px(g, x + 2, y + 2, w - 4, 11, '#f2e7cd'); txtC(g, it.stamp, it.sx, y + 5, '#b3382c'); g.globalAlpha = 1;
  }

  return {
    enter() { t = 0; noteT = 0; arm = false; stamps = {}; wiggle = 0; pickFirst(); ensureArt(); },
    move(x, y) { mouse = [x, y]; },
    clickable: (x, y) => inRect(BACK, x, y) || inRect(BUY, x, y) || ITEMS.some(it => inRect(it.rect, x, y)) || inRect(DECOR_L, x, y),
    down(x, y) {
      mouse = [x, y];
      if (inRect(BACK, x, y)) { sfx('uiTap'); onLeave(); return; }
      if (inRect(BUY, x, y)) { buy(); return; }
      const hit = ITEMS.find(it => inRect(it.rect, x, y));
      if (hit) { choose(hit); return; }
      arm = false;
      if (inRect(DECOR_L, x, y)) { say('ALAT LAIN MENYUSUL DI UPDATE BERIKUTNYA', 2.6); sfx('deny'); }
    },
    up() {},
    key() {},
    update(dt) {
      t += dt; noteT = Math.max(0, noteT - dt); wiggle = Math.max(0, wiggle - dt);
      Object.keys(stamps).forEach(id => { stamps[id].t += dt; if (stamps[id].t > 3) delete stamps[id]; });
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      ensureArt();
      g.drawImage(layerArt, 0, 0);
      // joran bambu di papan tengah
      if (!byId('pancing').own()) bambooRod(g, Math.sin(t * 1.6) * 2 + Math.sin(t * 17) * wiggle * 3); else emptyHooks(g);
      // panci di rak kiri
      if (!byId('panci').own()) {
        g.globalAlpha = 0.4; ell(g, POT_AT.cx + 2, POT_AT.top + 52, 40, 5, '#120d10'); g.globalAlpha = 1;
        g.drawImage(potArt, POT_AT.cx - 52, POT_AT.top - 14);
      } else { g.globalAlpha = 0.16; ell(g, POT_AT.cx, 174, 42, 4, '#3c2414'); g.globalAlpha = 1; }
      // pisau di rel magnet
      KNIFE_ROWS.forEach(([id], i) => { if (!byId(id).own()) { const it = byId(id); g.globalAlpha = 0.22; g.drawImage(knifeArt[id], it.kx + 3, 83); g.globalAlpha = 1; g.drawImage(knifeArt[id], it.kx, 80); } });
      ITEMS.forEach(it => drawTag(g, it));
      // sorotan: kotak tipis saat disentuh, kotak tebal pada barang terpilih
      ITEMS.forEach(it => { if (it.id !== sel && inRect(it.rect, mouse[0], mouse[1])) { g.globalAlpha = 0.6; hotRect(g, it.rect); g.globalAlpha = 1; } });
      hotRect(g, cur().rect, 2);
      // stempel SUDAH DIBELI jatuh di barang yang sudah dibeli
      ITEMS.forEach(it => { if (it.own()) drawStamp(g, it); });
      World.roomLight(g, []);
      drawPanels(g);
      // bilah atas
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< KELUAR', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      const label = 'TOKO ALAT', lw = textW(label) + 16, lx = 320 - lw / 2;
      hudPlate(g, lx, 5, lw, 13, false); txtC(g, label, 320, 9, '#efe2c5');
      const cash = rp(shop.money()), cw = textW(cash) + 14;
      hudPlate(g, 634 - cw, 5, cw, 13, false); txt(g, cash, 641 - cw, 9, '#ffe2a6');
      if (noteT > 0) {
        const w = textW(note) + 20, x = 320 - w / 2;
        g.globalAlpha = Math.min(1, noteT * 3) * 0.94; px(g, x, 262, w, 15, '#1c1519'); px(g, x, 276, w, 1, '#e8b64c'); txtC(g, note, 320, 267, '#ffe9bd'); g.globalAlpha = 1;
      }
    },
  };
}

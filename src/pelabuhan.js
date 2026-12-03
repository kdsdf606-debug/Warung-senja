// Pelabuhan Ikan (tujuan bus ke pesisir): dermaga nelayan dilihat dari tepi beton menghadap laut.
// Kiri: gudang es dan kedai kopi nelayan. Kanan: TPI (tempat pelelangan ikan). Tengah: dermaga kayu menjorok ke laut,
// dengan perahu bertambat di kiri-kanannya. Ujung dermaga kayu adalah titik mancing: diketuk membuka mode mancing (src/mancing.js) kalau pemain punya pancing.
// Lapisan diam digambar sekali lalu diwarnai jam (World.litStreet); laut, perahu, camar, dan orang digambar tiap frame.
// Jumlah orang memakai mekanisme yang sama dengan jalan kota dan Pasar Besar (World.activity().people),
// dengan tambahan ramai saat lelang pagi.

function createPelabuhan(shop, onLeave, onFish) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const HALTE_R = { x: 4, y: 272, w: 94, h: 52 };
  const HZ = 148;                                   // garis cakrawala
  const QY = 264;                                   // tepi dermaga beton
  const PIER = { x0: 288, x1: 352, tx0: 301, tx1: 339, ty: 202 };   // lebar di tepi beton (x0-x1) dan di ujung (tx0-tx1)
  const SPOT = { x: 282, y: 164, w: 76, h: 56 };    // titik mancing: ujung dermaga dan air di depannya
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
  const dot = (q, x, y, c) => px(q, x, y, 1, 1, c);
  const sh = c => World.shade(c);
  const any = list => list[Math.floor(Math.random() * list.length)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const minute = () => World.total % 1440;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const pierL = y => PIER.tx0 + (PIER.x0 - PIER.tx0) * clamp((y - PIER.ty) / (QY - PIER.ty));
  const pierR = y => PIER.tx1 + (PIER.x1 - PIER.tx1) * clamp((y - PIER.ty) / (QY - PIER.ty));

  let t = 0, T = 0, mouse = [320, 180], note = '', noteT = 0;
  const hov = r => inRect(r, mouse[0], mouse[1]);

  // ---------- permukaan ----------
  function corrugated(q, x, y, w, h, c1, c2) { px(q, x, y, w, h, c1); for (let i = 0; i < w; i += 3) px(q, x + i, y, 1, h, c2); }
  function planks(q, x, y, w, h, c1, c2) { px(q, x, y, w, h, c1); for (let i = 0; i < w; i += 5) px(q, x + i, y, 1, h, c2); for (let i = 0; i < w; i += 5) if (noise(i, y) > 0.55) px(q, x + i + 2, y + Math.floor(noise(y, i) * (h - 3)), 1, 2, c2); }
  function concrete(q, x, y, w, h, c1, c2) { px(q, x, y, w, h, c1); for (let i = 0; i < w * h / 10; i++) dot(q, x + noise(i, 7) * w, y + noise(7, i) * h, c2); }
  function win(q, x, y, w, h) {
    px(q, x - 1, y - 1, w + 2, h + 2, C.ink); px(q, x, y, w, h, '#ffd27a'); px(q, x, y + h - 2, w, 2, '#e9a95f'); px(q, x + 1, y + 1, Math.max(1, w - 3), 1, '#fff0b8');
    if (w > 7) px(q, x + (w >> 1), y, 1, h, C.ink);
  }
  function sign(q, x, y, w, h, bg, fg, s) { px(q, x, y, w, h, C.ink); px(q, x + 1, y + 1, w - 2, h - 2, bg); px(q, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.2)'); txtC(q, s, x + w / 2, y + ((h - 5) >> 1), fg); }
  function line(q, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) dot(q, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); }
  function lamp(q, x, y) { px(q, x, y - 52, 2, 52, '#34383e'); px(q, x - 3, y - 56, 8, 5, C.ink); px(q, x - 2, y - 55, 6, 3, '#ffd27a'); alpha(q, 0.28, () => ell(q, x + 1, y + 1, 5, 1, '#1a1a20')); }

  // ---------- benda dermaga ----------
  function bollard(q, x, y) { px(q, x - 3, y - 5, 7, 7, C.ink); px(q, x - 2, y - 4, 5, 5, '#3a3a40'); px(q, x - 2, y - 4, 5, 1, '#5a5a62'); px(q, x - 4, y + 1, 9, 1, '#2a2a30'); }
  function drum(q, x, y, c) { px(q, x, y - 14, 11, 14, C.ink); px(q, x + 1, y - 13, 9, 12, c); px(q, x + 1, y - 13, 2, 12, 'rgba(255,255,255,.2)'); px(q, x + 1, y - 9, 9, 1, 'rgba(0,0,0,.3)'); px(q, x + 1, y - 4, 9, 1, 'rgba(0,0,0,.3)'); px(q, x, y - 14, 11, 2, '#2a2a2e'); for (let i = 0; i < 4; i++) dot(q, x + 2 + noise(i, x) * 7, y - 12 + noise(x, i) * 9, '#7a4a2a'); }
  function crate(q, x, y, w, h, c) { px(q, x, y - h, w, h, C.ink); px(q, x + 1, y - h + 1, w - 2, h - 2, c); for (let i = 3; i < h - 2; i += 4) px(q, x + 1, y - h + i, w - 2, 1, 'rgba(0,0,0,.25)'); px(q, x + 1, y - h + 1, w - 2, 1, 'rgba(255,255,255,.2)'); }
  function foam(q, x, y, w, h, fish) {                                    // kotak styrofoam berisi ikan dan es
    px(q, x, y - h, w, h, C.ink); px(q, x + 1, y - h + 1, w - 2, h - 2, '#d6d2c6'); px(q, x + 1, y - h + 1, w - 2, 1, '#eeeade');
    px(q, x + 1, y - h - 2, w - 2, 3, '#e4e0d4'); for (let i = 0; i < w - 4; i += 3) { px(q, x + 2 + i, y - h - 2 + (i % 2), 2, 2, fish[(i / 3 | 0) % fish.length]); }
  }
  function rope(q, x, y) { ell(q, x, y - 2, 6, 3, C.ink); ell(q, x, y - 2, 5, 2, '#b49a68'); ell(q, x, y - 2, 2, 1, '#6a5a3a'); for (let i = 0; i < 5; i++) dot(q, x - 4 + i * 2, y - 3 + (i % 2), '#8a7448'); }
  function basket(q, x, y, c) { px(q, x, y - 9, 12, 9, C.ink); px(q, x + 1, y - 8, 10, 7, c); for (let i = 0; i < 10; i += 2) px(q, x + 1 + i, y - 8, 1, 7, 'rgba(0,0,0,.25)'); px(q, x + 1, y - 5, 10, 1, 'rgba(0,0,0,.25)'); px(q, x + 2, y - 11, 8, 3, '#8d9aa4'); }
  function netRack(q, x, y, w) {                                          // jaring dijemur di antara dua tiang
    px(q, x, y - 34, 2, 34, '#3a2a20'); px(q, x + w, y - 34, 2, 34, '#3a2a20'); px(q, x, y - 34, w + 2, 2, '#4a3626');
    alpha(q, 0.78, () => px(q, x + 2, y - 32, w - 2, 20, '#5a6a5a'));
    for (let i = 2; i < w; i++) for (let j = 0; j < 20; j++) if ((i + j) % 4 === 0 || (i - j + 40) % 4 === 0) dot(q, x + i, y - 32 + j, '#3a4a3c');
    for (let i = 2; i < w; i += 2) { const sag = Math.round(Math.sin((i - 2) / (w - 2) * Math.PI) * 3); dot(q, x + i, y - 12 + sag, '#566656'); }
    for (let i = 0; i < 4; i++) px(q, x + 6 + i * ((w - 12) / 3 | 0), y - 14 + (i % 2) * 5, 3, 3, '#c8b890');
  }

  // ---------- gambar diam ----------
  const SEA = ['#8aa4a8', '#7e9aa0', '#738f98', '#688591', '#5d7a88', '#537080', '#4a6676'];
  function paintSea(q) {
    for (let y = HZ; y < QY; y++) {
      const k = (y - HZ) / (QY - HZ) * (SEA.length - 1), i = Math.floor(k), f = k - i;
      for (let x = 0; x < 640; x++) {
        const d = (BAYER[y & 3][x & 3] + 0.5) / 16;
        q.fillStyle = SEA[Math.min(SEA.length - 1, i + (f > d ? 1 : 0))]; q.fillRect(x, y, 1, 1);
      }
    }
    // riak panjang yang diam: garis gelap-terang tipis
    for (let n = 0; n < 150; n++) {
      const y = HZ + 3 + Math.floor(noise(n, 3) * (QY - HZ - 6)), x = Math.floor(noise(3, n) * 640), w = 6 + Math.floor(noise(n, 9) * 18);
      alpha(q, 0.18, () => px(q, x, y, w, 1, (n % 2) ? '#c8dcdc' : '#34505e'));
    }
    alpha(q, 0.5, () => px(q, 0, HZ - 1, 640, 2, '#b6c8c8'));            // kabut tipis di cakrawala
  }
  function paintFar(q) {
    poly(q, [[0, HZ], [0, 134], [38, 128], [90, 136], [150, HZ]], '#7d96a0');
    poly(q, [[376, HZ], [398, 139], [428, 133], [456, 136], [484, 129], [512, 137], [548, HZ]], '#7d96a0');
    poly(q, [[398, HZ], [428, 138], [456, 141], [484, 134], [512, 141], [540, HZ]], '#8aa2ac');
    px(q, 481, 113, 4, 16, '#d8d2c2'); px(q, 481, 113, 1, 16, '#eeeade'); px(q, 480, 110, 6, 3, '#8f3a2e'); px(q, 482, 108, 2, 2, '#ffd27a');
  }
  function paintPier(q) {
    for (let y = PIER.ty; y <= QY; y++) {
      const x0 = Math.round(pierL(y)), x1 = Math.round(pierR(y)), seam = ((y - PIER.ty) % 4 === 0);
      px(q, x0, y, x1 - x0, 1, seam ? '#5e4733' : (y >> 1) % 2 ? '#7a5f44' : '#735942');
      px(q, x0, y, 1, 1, '#2e2018'); px(q, x1 - 1, y, 1, 1, '#2e2018');
      if (!seam) for (let x = x0 + 3; x < x1 - 2; x += 7 + ((x * 3 + y) % 5)) if (noise(x, y) > 0.7) dot(q, x, y, '#563f2c');
    }
    px(q, PIER.tx0 - 2, PIER.ty - 3, PIER.tx1 - PIER.tx0 + 4, 4, '#3a2a20'); px(q, PIER.tx0 - 2, PIER.ty - 3, PIER.tx1 - PIER.tx0 + 4, 1, '#6a5038');
    [PIER.tx0 + 1, 318, PIER.tx1 - 5].forEach(x => { px(q, x, PIER.ty + 1, 4, 8, '#2e2018'); px(q, x, PIER.ty + 1, 1, 8, '#4a382a'); });
    alpha(q, 0.35, () => px(q, PIER.tx0 - 4, PIER.ty + 9, PIER.tx1 - PIER.tx0 + 8, 2, '#1f3038'));
    // pagar tali di sisi dermaga
    [PIER.ty + 12, PIER.ty + 30, PIER.ty + 48].forEach((y, i, a) => {
      [[pierL(y) + 1, pierL(a[i + 1] || QY - 2) + 1], [pierR(y) - 3, pierR(a[i + 1] || QY - 2) - 3]].forEach(([x, xn]) => {
        px(q, x, y - 11, 2, 11, '#2e2018'); px(q, x, y - 11, 2, 1, '#6a5038');
        if (a[i + 1] || i < 2) line(q, x + 1, y - 9, xn + 1, (a[i + 1] || QY) - 9, '#b49a68');
      });
    });
    bollard(q, 309, PIER.ty + 7); bollard(q, 331, PIER.ty + 7);
    px(q, 319, PIER.ty - 20, 2, 20, '#34383e'); px(q, 316, PIER.ty - 25, 8, 5, C.ink); px(q, 317, PIER.ty - 24, 6, 3, '#ffd27a');
  }
  function paintQuay(q) {
    concrete(q, 0, QY, 640, 360 - QY, '#8a8680', '#76726c');
    for (let i = 0; i < 90; i++) { const x = noise(i, 11) * 640, y = QY + 6 + noise(11, i) * 70; alpha(q, 0.16, () => ell(q, x, y, 8 + noise(i, 13) * 10, 2 + noise(13, i) * 3, '#5a5650')); }
    for (let x = 40; x < 640; x += 96) px(q, x, QY + 5, 1, 76, '#6a665f');
    px(q, 0, QY + 40, 640, 1, '#6a665f'); px(q, 0, QY + 82, 640, 1, '#6a665f');
    px(q, 0, QY - 1, 640, 6, '#a29e92'); px(q, 0, QY - 1, 640, 1, '#c6c2b4'); px(q, 0, QY + 4, 640, 1, '#5e5a54');
    for (let x = 0; x < 640; x += 14) if (noise(x, 5) > 0.45) px(q, x, QY + 1, 8, 2, '#b8a04a');       // garis kuning tepi dermaga yang pudar
    alpha(q, 0.5, () => px(q, 0, QY - 4, 640, 3, '#2f4650'));                                           // air gelap di bawah tepi
    px(q, 0, 338, 640, 22, '#4a4a50'); px(q, 0, 338, 640, 2, '#9a968c');
    for (let x = 8; x < 640; x += 48) px(q, x, 349, 26, 2, '#a8a08a');
    [180, 252, 394, 456].forEach(x => bollard(q, x, QY + 4));
    // bagian dermaga kayu menyambung ke beton
    px(q, PIER.x0 - 2, QY - 1, PIER.x1 - PIER.x0 + 4, 5, '#4a3626');
    // tiang lampu
    lamp(q, 182, 312); lamp(q, 410, 312); lamp(q, 606, 316);
  }
  function paintLeft(q) {
    // gudang es
    const gy = QY - 78;
    px(q, 0, gy - 6, 116, 7, C.ink); px(q, 0, gy - 5, 115, 5, '#5a6670'); px(q, 0, gy - 5, 115, 1, '#8a96a0');
    corrugated(q, 0, gy, 112, 78, '#8c9a9c', '#7a8888'); px(q, 112, gy, 3, 78, '#4a5256');
    px(q, 0, QY - 3, 112, 3, '#6a6660');
    sign(q, 14, gy + 8, 72, 13, '#26404e', '#e6e0d0', 'ES BALOK');
    px(q, 16, QY - 46, 54, 46, C.ink); for (let y = QY - 45; y < QY; y += 3) px(q, 17, y, 52, 2, (y / 3 | 0) % 2 ? '#a0a8a8' : '#949c9c'); px(q, 17, QY - 45, 52, 1, '#c0c8c8');
    px(q, 40, QY - 47, 6, 3, '#4a5256');
    win(q, 84, gy + 28, 16, 12);
    px(q, 105, gy + 4, 3, 66, '#6a7276'); px(q, 104, gy + 4, 5, 2, '#4a5256');
    for (let i = 0; i < 6; i++) dot(q, 8 + noise(i, 31) * 100, gy + 24 + noise(31, i) * 40, '#8a5a3a');
    // kedai kopi nelayan
    const ky = QY - 52, kx = 118;
    planks(q, kx, ky, 56, 52, '#6a5240', '#54402f');
    poly(q, [[kx - 5, ky + 2], [kx + 28, ky - 12], [kx + 61, ky + 2]], C.ink); poly(q, [[kx - 3, ky + 1], [kx + 28, ky - 10], [kx + 59, ky + 1]], '#6f757c');
    for (let i = -2; i < 58; i += 4) px(q, kx + i, ky - 8 + Math.abs(i - 26) / 3.2, 1, 7, '#5a6068');
    sign(q, kx + 6, ky + 4, 44, 11, '#2c2418', '#e9d9a8', 'KEDAI KOPI');
    win(q, kx + 36, ky + 22, 14, 11); px(q, kx + 8, ky + 22, 22, 22, '#2e2418'); px(q, kx + 9, ky + 23, 20, 20, '#44342a');
    px(q, kx + 4, ky + 18, 30, 5, C.ink); for (let i = 0; i < 28; i++) px(q, kx + 5 + i, ky + 19, 1, 3, (i >> 2) % 2 ? '#cfc6b0' : '#8a4a3a');
    px(q, kx + 10, ky + 38, 18, 5, '#8a6a48'); px(q, kx + 10, ky + 38, 18, 1, '#b08a60'); [0, 5, 10].forEach(o => { px(q, kx + 12 + o, ky + 34, 3, 4, '#d8d4c8'); });
    px(q, kx + 2, QY - 10, 18, 3, '#4a3626'); px(q, kx + 3, QY - 7, 2, 7, '#3a2a20'); px(q, kx + 17, QY - 7, 2, 7, '#3a2a20');
    // peralatan di depan gudang
    netRack(q, 360, QY + 14, 40);
    drum(q, 124, QY + 18, '#3a4f6a'); drum(q, 137, QY + 20, '#6a3a30'); rope(q, 158, QY + 18);
  }
  function paintRight(q) {
    const hy = QY - 100, hx = 462, hw = 178;
    // lantai TPI basah
    concrete(q, hx + 6, QY - 22, hw - 6, 22, '#7a7a78', '#666662'); px(q, hx + 6, QY - 22, hw - 6, 1, '#52504c');
    // dinding belakang gelap dan papan harga
    px(q, hx + 8, hy + 34, hw - 8, 44, '#2e2a30'); for (let i = 0; i < hw - 8; i += 6) px(q, hx + 8 + i, hy + 34, 1, 44, '#3a3640');
    px(q, hx + 40, hy + 40, 88, 24, C.ink); px(q, hx + 41, hy + 41, 86, 22, '#24382e'); px(q, hx + 41, hy + 41, 86, 1, 'rgba(255,255,255,.15)');
    txtC(q, 'LELANG IKAN', hx + 84, hy + 44, '#e6e0d0');
    for (let r = 0; r < 3; r++) { px(q, hx + 46, hy + 53 + r * 3, 14 + r * 4, 1, '#c8c4b4'); px(q, hx + 98, hy + 53 + r * 3, 22, 1, '#c8c4b4'); }
    // lapak ikan
    const FISH = ['#8d9aa4', '#a8b4bc', '#a8574a', '#c0a050', '#6a7a88'];
    for (let i = 0; i < 4; i++) { const x = hx + 14 + i * 40; px(q, x, QY - 30, 36, 10, C.ink); px(q, x + 1, QY - 29, 34, 8, '#a8a8a4'); px(q, x + 1, QY - 29, 34, 1, '#d8d8d4'); for (let j = 0; j < 7; j++) { const c = FISH[(i + j) % FISH.length]; px(q, x + 3 + j * 4, QY - 33 + (j % 2), 4, 3, c); } px(q, x + 2, QY - 20, 3, 18, '#3a3a40'); px(q, x + 31, QY - 20, 3, 18, '#3a3a40'); }
    foam(q, hx + 20, QY - 2, 20, 11, FISH); foam(q, hx + 44, QY - 2, 20, 11, FISH); foam(q, hx + 44, QY - 13, 20, 11, FISH); foam(q, hx + 104, QY - 3, 22, 12, FISH); foam(q, hx + 148, QY - 2, 20, 11, FISH);
    // timbangan gantung
    px(q, hx + 128, hy + 24, 1, 12, '#4a4a50'); ell(q, hx + 128, hy + 40, 6, 3, '#6a6a70'); px(q, hx + 124, hy + 38, 9, 1, '#3a3a40');
    // tiang dan atap seng
    [hx + 4, hx + 56, hx + 108, hx + 160].forEach(x => { px(q, x, hy + 22, 5, QY - hy - 22, '#4a4e54'); px(q, x, hy + 22, 2, QY - hy - 22, '#6a7078'); });
    poly(q, [[hx - 8, hy + 28], [hx + 90, hy - 2], [hx + hw + 4, hy + 28]], C.ink);
    poly(q, [[hx - 6, hy + 26], [hx + 90, hy], [hx + hw + 2, hy + 26]], '#808a90');
    for (let i = -6; i < hw + 2; i += 4) { const ry = hy + 26 - Math.round((1 - Math.abs(i - 84) / 90) * 26); px(q, hx + i, ry + 1, 1, 26 - (ry - hy), 'rgba(0,0,0,.12)'); }
    px(q, hx - 8, hy + 26, hw + 14, 3, '#4a5056'); px(q, hx - 8, hy + 26, hw + 14, 1, '#aab4ba');
    const sw = textW('TPI PELABUHAN IKAN') + 12; sign(q, hx + 86 - sw / 2, hy + 8, sw, 12, '#1f3a4f', '#ece5d0', 'TPI PELABUHAN IKAN');
    for (let i = 0; i < 5; i++) dot(q, hx + 10 + noise(i, 41) * 160, hy + 12 + noise(41, i) * 12, '#8a5a3a');
    // tiang bendera dan antena
    px(q, 626, hy - 38, 2, 40, '#4a4e54'); px(q, 622, hy - 20, 10, 1, '#4a4e54'); px(q, 623, hy - 12, 8, 1, '#4a4e54');
    // tumpukan keranjang dan kotak di depan
    crate(q, 466, QY + 24, 22, 14, '#7a5f44'); crate(q, 466, QY + 10, 22, 14, '#6a5238'); crate(q, 490, QY + 24, 22, 14, '#7a5f44');
    basket(q, 520, QY + 22, '#8a7448'); basket(q, 534, QY + 22, '#7a6438'); basket(q, 527, QY + 13, '#8a7448');
    drum(q, 570, QY + 24, '#4a5a48');
  }
  function paintHalte(q) {
    const hx = 6, hy = 322;
    px(q, hx + 4, hy - 36, 4, 36, '#4a4e56'); px(q, hx + 4, hy - 36, 2, 36, '#6a7078'); px(q, hx + 74, hy - 36, 4, 36, '#4a4e56'); px(q, hx + 74, hy - 36, 2, 36, '#6a7078');
    poly(q, [[hx - 4, hy - 34], [hx + 86, hy - 34], [hx + 80, hy - 44], [hx + 2, hy - 44]], '#8e9aa4');
    px(q, hx - 4, hy - 34, 90, 3, '#5a646e'); px(q, hx - 2, hy - 44, 82, 1, '#c6d0d8');
    px(q, hx + 10, hy - 14, 62, 3, '#8a5a3a'); px(q, hx + 10, hy - 14, 62, 1, '#b07a50'); px(q, hx + 12, hy - 11, 2, 11, '#5a3d28'); px(q, hx + 68, hy - 11, 2, 11, '#5a3d28');
    px(q, hx + 10, hy - 26, 62, 2, '#8a5a3a');
    px(q, hx + 96, hy - 40, 2, 40, '#4a4e56'); px(q, hx + 86, hy - 52, 22, 13, '#2c4f86'); px(q, hx + 87, hy - 51, 20, 11, '#3a6ea5'); txtC(q, pickL({ id: 'HALTE', en: 'BUS', fil: 'BUS', ms: 'BAS' }), hx + 97, hy - 48, '#f6ecce'); px(q, hx + 91, hy - 43, 12, 1, '#f6ecce');
  }
  function paint(q) { paintFar(q); paintSea(q); paintPier(q); paintQuay(q); paintLeft(q); paintRight(q); paintHalte(q); }
  const base = layer(640, 360, paint);
  const lights = World.extractLights(base);

  // ---------- orang: mekanisme sama dengan jalan kota (src/streetlife.js) ----------
  const COATS = ['#3f7f86', '#a8574a', '#d8c7a6', '#59608a', '#6f8a55', '#c98f45', '#8f4a6a', '#e4dfd4'];
  const PANTS = ['#2b2f48', '#3a3f5c', '#4a3f38', '#26242c', '#5a6a80'];
  const SKINS = ['#d9a27a', '#c98f68', '#b97f5c', '#e0b08a'];
  const SCARF = ['#c9574a', '#3f7f78', '#e4d6bd', '#7a5a9a', '#4f6f9c'];
  const UMBRELLA = ['#a83c32', '#31556a', '#c49c47', '#3f7f78', '#d8cfb4', '#7a4f8f'];
  let people = [], personWait = 1, last = null;
  // Lelang pagi (04.00-08.00) membuat pelabuhan ramai walau hari masih gelap.
  function crowd() {
    const m = minute(), a = World.activity().people;
    return m >= 240 && m < 480 ? Math.max(a, 0.75 * (1 - World.fx.rain * 0.4)) : a;
  }
  function spawnPerson() {
    const m = minute(), dir = Math.random() < 0.5 ? 1 : -1, from = dir > 0 ? -12 : 652, to = dir > 0 ? 652 : -12;
    const y = Math.round(rand(280, 334));
    const p = { x: from, y, dir, speed: rand(13, 20), skin: any(SKINS), umbrella: any(UMBRELLA), ph: Math.random() * 6.28, i: 1 };
    p.coat = any(COATS); p.pants = any(PANTS);
    if (Math.random() < 0.34) p.scarf = any(SCARF);
    if (Math.random() < 0.3) p.bag = any(['#5c4034', '#2f2c36', '#a8574a']);
    if (m >= 450 && m < 1050 && !p.scarf && Math.random() < 0.3) p.hat = any(['#c9a35a', '#31556a']);
    const porter = m >= 240 && m < 540 && Math.random() < 0.4;
    if (porter) { p.box = true; p.bag = null; p.scarf = null; p.coat = any(['#59608a', '#6f8a55', '#8a6a48', '#4a5a6a']); }
    const roll = Math.random();
    if (roll < 0.14) p.path = [[from, y], [319, y], [319, 226], [319, y + 2], [to, y + 2]];                            // ke ujung dermaga lalu kembali
    else if (roll < 0.40) { const cx = Math.round(rand(500, 600)), y2 = Math.round(rand(274, 286)); p.path = [[from, y], [cx, y], [cx + 6, y2], [cx - 10, y], [to, y]]; }   // ke TPI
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
    if (personWait <= 0) { personWait = rand(0.7, 2) / Math.max(0.012, crowd()); if (people.length < 34) spawnPerson(); }
    movePeople(dt);
  }
  function warm() { people = []; personWait = 0.1; for (let i = 0; i < 300; i++) tickPeople(0.14); }

  function person(g, p) {
    const x = Math.round(p.x), y = Math.round(p.y), dir = p.dir, step = Math.floor(t * p.speed * 0.42 + p.ph) % 2, top = y - 13;
    alpha(g, 0.28, () => ell(g, x, y + 1, 4, 1, '#1f1a20'));
    px(g, x - 2, y - 4, 2, 5 - step, sh(p.pants)); px(g, x + 1, y - 4, 2, 4 + step, sh(p.pants));
    px(g, x - 3, y - 11, 7, 8, sh(p.coat)); px(g, x - 3, y - 11, 7, 1, 'rgba(255,255,255,.25)');
    if (p.bag) px(g, x - dir * 4 - 1, y - 9, 2, 4, sh(p.bag));
    ell(g, x, top, 2, 2, sh(p.skin));
    if (p.scarf) px(g, x - 3, top + 2, 7, 2, sh(p.scarf));
    else if (p.hat) { px(g, x - 3, top - 3, 7, 2, sh(p.hat)); px(g, x - 5, top - 2, 11, 1, sh('#9a7a32')); }
    else px(g, x - 2, top - 2, 5, 2, sh('#2a1f22'));
    if (p.box) { px(g, x - 5, top - 9, 11, 7, C.ink); px(g, x - 4, top - 8, 9, 5, sh('#d6d2c6')); px(g, x - 4, top - 8, 9, 1, sh('#eeeade')); }
    if (World.fx.rain > 0.12) { px(g, x + 1, top - 8, 1, 7, '#17151f'); ell(g, x + 1, top - 9, 8, 3, sh(p.umbrella)); px(g, x - 7, top - 8, 17, 1, sh(p.umbrella)); }
  }

  // ---------- perahu ----------
  const BOATS = [
    { x: 236, y: 250, L: 88, hull: '#3d5666', stripe: '#d8d2c2', cabin: '#c9c0a8', ph: 0.3, tie: [252, 214] },
    { x: 404, y: 252, L: 84, hull: '#7a3b30', stripe: '#d8d2c2', cabin: '#8a9a9c', ph: 1.7, tie: [394, 458] },
    { x: 152, y: 180, L: 56, hull: '#5a6a4a', stripe: '#d8d2c2', cabin: '#b8b09a', ph: 2.6 },
    { x: 436, y: 194, L: 44, hull: '#3d5666', stripe: '#c9b86a', cabin: null, ph: 4.1 },
    { x: 372, y: 168, L: 28, hull: '#6a5a46', stripe: '#d8d2c2', cabin: null, ph: 5.3 },
  ];
  function boat(g, b) {
    const bob = Math.round(Math.sin(t * 1.25 + b.ph) * 1.2), x = Math.round(b.x - b.L / 2), y = b.y + bob, L = b.L, H = Math.max(5, Math.round(L * 0.11) + 2);
    alpha(g, 0.3, () => { px(g, x + 3, y + 1, L - 6, 2, '#16262e'); px(g, x + 8 + Math.round(Math.sin(t * 2 + b.ph) * 2), y + 4, L - 20, 1, '#16262e'); });
    px(g, x - 1, y - H - 1, L + 2, H + 2, C.ink);
    px(g, x, y - H, L, H, sh(b.hull)); px(g, x, y - H, L, 1, 'rgba(255,255,255,.22)');
    px(g, x, y - Math.round(H * 0.55), L, 2, sh(b.stripe)); px(g, x, y - 2, L, 2, sh('#1c2a33'));
    px(g, x + L - 3, y - H - 4, 5, H + 4, C.ink); px(g, x + L - 2, y - H - 3, 3, H + 2, sh(b.hull));         // haluan naik
    px(g, x - 4, y - H - 1, 5, H + 1, C.ink); px(g, x - 3, y - H, 3, H, sh(b.hull));                         // buritan
    for (let i = 0; i < 3; i++) dot(g, x + 6 + noise(i, b.ph) * (L - 12), y - H + 2 + noise(b.ph, i) * (H - 3), sh('#7a4a2a'));
    if (b.cabin) {
      const cw = Math.round(L * 0.3), ch = Math.round(L * 0.2), cx = x + Math.round(L * 0.22);
      px(g, cx - 1, y - H - ch - 1, cw + 2, ch + 1, C.ink); px(g, cx, y - H - ch, cw, ch, sh(b.cabin)); px(g, cx, y - H - ch, cw, 1, 'rgba(255,255,255,.3)');
      px(g, cx + 3, y - H - ch + 4, cw - 10, Math.max(4, ch - 9), sh('#2a3448')); if (World.lamp > 0.05) alpha(g, World.lamp, () => px(g, cx + 3, y - H - ch + 4, cw - 10, Math.max(4, ch - 9), '#ffd27a'));
      px(g, cx - 3, y - H - ch - 3, cw + 6, 3, sh('#4a5056'));
      px(g, cx + cw - 3, y - H - ch - 16, 2, 14, C.ink); px(g, cx + cw - 3, y - H - ch - 16, 1, 14, sh('#6a6a62'));
      const w = Math.round(Math.sin(t * 3 + b.ph) * 1); px(g, cx + cw - 1, y - H - ch - 16, 6, 3 + w, sh('#c9524a'));
    } else px(g, x + Math.round(L * 0.4), y - H - 3, 8, 3, sh('#b49a68'));
    px(g, x + 5, y - H - 4, Math.round(L * 0.18), 4, sh('#6a7a6a'));      // tumpukan jaring
  }
  function ropeTo(g, b) {
    if (!b.tie) return;
    const bx = b.x + b.L / 2 - 6, by = b.y - 6, [qx] = b.tie;
    line(g, bx, by, qx, QY - 3, sh('#a89468'));
  }

  // ---------- gerak tiap frame ----------
  const GULLS = Array.from({ length: 5 }, (_, i) => ({ y: 52 + i * 13, sp: 13 + i * 3.5, o: i * 170, ph: noise(i, 71) * 6.28 }));
  function gull(g, x, y, f) { const c = sh('#dcdcd2'), d = sh('#6a7078'); px(g, x - 5, y - f, 4, 1, c); px(g, x - 1, y, 3, 1, c); px(g, x + 2, y - f, 4, 1, c); px(g, x - 6, y - f - 1, 1, 1, d); px(g, x + 6, y - f - 1, 1, 1, d); }
  function perched(g, x, y, ph) {
    const turn = Math.sin(t * 0.5 + ph) > 0.3 ? 1 : -1;
    px(g, x - 2, y - 5, 5, 4, sh('#dcdcd2')); px(g, x - 2, y - 3, 5, 2, sh('#b8b8b0')); px(g, x + turn * 2, y - 7, 3, 3, sh('#e6e6dc')); dot(g, x + turn * 4, y - 6, sh('#d8a030')); px(g, x, y - 1, 1, 2, sh('#a85a4a'));
  }
  function angler(g, x, dir, ph) {
    const y = QY + 6, c = sh(['#59608a', '#8a6a48', '#6f8a55'][Math.floor(ph) % 3]);
    alpha(g, 0.28, () => ell(g, x, y + 1, 6, 1, '#1f1a20'));
    px(g, x - 3, y - 5, 7, 5, sh('#4a3f38'));                                                                           // ember terbalik jadi bangku
    px(g, x - 3, y - 15, 7, 10, c); px(g, x - 3, y - 15, 7, 1, 'rgba(255,255,255,.25)');
    ell(g, x, y - 18, 2, 2, sh('#c98f68')); px(g, x - 3, y - 23, 7, 3, sh('#c9a35a')); px(g, x - 5, y - 21, 11, 1, sh('#9a7a32'));
    px(g, x + dir * 4, y - 12, 1, 4, c);
    const tx = x + dir * 20, ty = y - 36; line(g, x + dir * 4, y - 12, tx, ty, sh('#3a2a20'));
    const bobY = QY - 5 + Math.round(Math.sin(t * 1.6 + ph) * 1);
    line(g, tx, ty, tx, bobY, 'rgba(230,230,220,.55)'); px(g, tx - 1, bobY, 3, 2, sh('#c9524a')); dot(g, tx, bobY - 1, sh('#f0e8d0'));
    alpha(g, 0.4, () => px(g, tx - 3, bobY + 2, 7, 1, '#d6e4e4'));
  }
  function drawLive(g) {
    const dark = World.dark, day = dark < 0.5;
    // kapal kargo jauh melintas pelan di cakrawala
    const sx = Math.round(((t * 1.6) % 900) - 160);
    px(g, sx, HZ - 6, 46, 5, sh('#4a5560')); px(g, sx - 4, HZ - 4, 6, 4, sh('#4a5560')); px(g, sx + 28, HZ - 13, 8, 8, sh('#8a929a')); px(g, sx + 30, HZ - 11, 4, 2, sh('#e9c27a'));
    for (let i = 0; i < 3; i++) px(g, sx + 4 + i * 8, HZ - 10, 7, 4, sh(['#8a4a3a', '#3d5666', '#a89048'][i]));
    // kilau dan riak yang bergerak
    for (let n = 0; n < 46; n++) {
      const y = HZ + 4 + Math.floor(noise(n, 81) * (QY - HZ - 10)), x = Math.floor(((noise(81, n) * 640 + t * (1.5 + noise(n, 82) * 3)) % 700) - 30), a = (0.3 + 0.3 * Math.sin(t * 1.7 + n)) * (1 - dark * 0.55);
      if (a > 0.05) alpha(g, a, () => px(g, x, y, 3 + (n % 4), 1, '#e2eeee'));
    }
    for (let n = 0; n < 22; n++) {
      const y = HZ + 10 + n * 5, x = Math.floor(((n * 97 - t * (2 + (n % 3))) % 720 + 720) % 720 - 40);
      alpha(g, 0.2, () => px(g, x, y, 14 + (n % 5) * 3, 1, '#2f4a58'));
    }
    // busa ombak kecil di tepi dermaga
    for (let x = 0; x < 640; x += 5) { const o = Math.sin(t * 1.4 + x * 0.09); alpha(g, 0.2 + 0.25 * Math.max(0, o), () => px(g, x, QY - 3 + (o > 0.4 ? 0 : 1), 4, 1, '#e6f0ee')); }
    // perahu
    BOATS.forEach(b => ropeTo(g, b));
    BOATS.slice().sort((a, b) => a.y - b.y).forEach(b => boat(g, b));
    // pemancing di tepi beton, hadir kalau cuaca dan jam mengizinkan
    const m = minute(), bucket = Math.floor(World.total / 40);
    if (World.fx.rain < 0.2 && (m >= 300 && m < 1140 || m >= 1140 && m < 1320 && dark > 0.3)) {
      if (noise(bucket, 5) < 0.75) angler(g, 214, 1, 0.4);
      if (noise(bucket, 6) < 0.6) angler(g, 436, -1, 1.6);
    }
    // camar bertengger dan terbang
    perched(g, 301, PIER.ty - 3, 0.2); if (noise(bucket, 9) < 0.6) perched(g, 338, PIER.ty - 3, 1.4); perched(g, 183, QY - 55 + 55 - 2, 2.2 + 99 * 0);
    if (day || World.fx.rain < 0.3) GULLS.forEach((s, i) => { const x = Math.round(((t * s.sp + s.o) % 760) - 60), y = Math.round(s.y + Math.sin(t * 0.8 + s.ph) * 6); gull(g, i % 2 ? 700 - x : x, y, Math.floor(t * 4 + i) % 2); });
    // bendera di tiang TPI
    for (let i = 0; i < 12; i++) px(g, 628 + i, 126 + Math.round(Math.sin(t * 3 + i * 0.7) * 1.2) + (i >> 3), 1, 8 - (i >> 2), sh(i < 6 ? '#b8584a' : '#e6e0d0'));
    // orang
    people.slice().sort((a, b) => a.y - b.y).forEach(p => person(g, p));
    // lampu suar di tanjung jauh berkedip pelan saat gelap
    if (dark > 0.35 && Math.floor(t / 1.4) % 3 === 0) alpha(g, clamp((dark - 0.3) * 1.4) * 0.55, () => ell(g, 483, 109, 12, 7, '#ffe2a6'));
    // lampion di ujung dermaga
    if (dark > 0.3) { const k = clamp((dark - 0.3) * 1.6); [[26, 13, 0.07], [18, 9, 0.09], [10, 5, 0.12]].forEach(([rx, ry, a]) => alpha(g, k * a, () => ell(g, 320, PIER.ty - 22, rx, ry, '#ffd27a'))); }
  }
  function hotRect(g, r) { const c = '#ffd95a'; px(g, r.x, r.y, r.w, 1, c); px(g, r.x, r.y + r.h - 1, r.w, 1, c); px(g, r.x, r.y, 1, r.h, c); px(g, r.x + r.w - 1, r.y, 1, r.h, c); }
  function tag(g, label, cx, y, hot) {
    const w = textW(label) + 12; px(g, cx - w / 2, y, w, 12, C.ink); px(g, cx - w / 2 + 1, y + 1, w - 2, 10, hot ? C.yellow : C.white); txtC(g, label, cx, y + 4, C.ink);
    for (let i = 0; i < 4; i++) px(g, cx - 3 + i, y + 12 + i, 7 - i * 2, 1, C.ink);
  }

  return {
    enter() { T = 0; noteT = 0; warm(); last = World.total; },
    move(x, y) { mouse = [x, y]; },
    clickable: (x, y) => inRect(BACK, x, y) || inRect(HALTE_R, x, y) || inRect(SPOT, x, y),
    down(x, y) {
      mouse = [x, y];
      if (inRect(BACK, x, y) || inRect(HALTE_R, x, y)) { sfx('uiTap'); onLeave(); return; }
      if (inRect(SPOT, x, y)) {
        if (shop.hasPancing()) { sfx('uiTap'); onFish(); }
        else { note = 'BELI PANCING DI TOKO ALAT PASAR BESAR'; noteT = 3; sfx('deny'); }
      }
    },
    update(dt) { t += dt; T += dt; noteT = Math.max(0, noteT - dt); const now = World.total; if (last === null || Math.abs(now - last) > 12) warm(); last = now; tickPeople(Math.min(dt, 0.05)); },
    count: () => ({ people: people.length }),
    draw(g) {
      g.imageSmoothingEnabled = false;
      World.drawSky(g, 0, 0, 640, 170);
      g.drawImage(World.litStreet(base), 0, 0);
      World.drawLights(g, lights);
      drawLive(g);
      if (World.wet > 0.02) { g.globalAlpha = World.wet * 0.2; px(g, 0, QY + 2, 640, 96, '#1c2238'); g.globalAlpha = 1; World.drawSplashes(g, 0, QY + 6, 640, 70); }
      World.drawRain(g, 0, 0, 640, 360, 1.1);
      World.drawAtmosphere(g, 0, 0, 640, 360);
      // petunjuk yang bisa diketuk
      const hs = hov(SPOT), hh = hov(HALTE_R);
      tag(g, 'MANCING', SPOT.x + SPOT.w / 2, SPOT.y - 16 + Math.round(Math.sin(t * 4) * 2), hs); if (hs) hotRect(g, SPOT);
      tag(g, 'PULANG', 54, 252 + Math.round(Math.sin(t * 4 + 1) * 2), hh); if (hh) hotRect(g, HALTE_R);
      // spanduk nama tempat saat tiba
      if (T < 4) { const a = clamp(Math.min(T / 0.6, (4 - T) / 0.8)), s = 'PELABUHAN IKAN', w = textW(s, 2) + 40; alpha(g, a * 0.82, () => px(g, 320 - w / 2, 108, w, 34, '#141020')); alpha(g, a, () => { txtC(g, s, 320, 114, '#ffe9bd', 2); px(g, 320 - w / 2 + 14, 130, w - 28, 1, '#8a6a3e'); txtC(g, 'PESISIR', 320, 134, '#c9c2dc'); }); }
      if (noteT > 0) { const w = textW(note) + 16; alpha(g, clamp(noteT * 2), () => { px(g, 320 - w / 2, 336, w, 15, '#1c1519'); txtC(g, note, 320, 341, '#ffe9bd'); }); }
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< PULANG', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
    },
  };
}

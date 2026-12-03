// Kebun (pov dalam lahan yang sudah dibeli di Desa Sukamaju).
// Part K1: desain tempatnya. Part K2: pindah ke kebun kiri/kanan (papan panah di tepi layar, geser 0,4 detik, juga tombol panah keyboard). Tanah garapan berpapan alur, 12 slot gundukan (4 kolom x 3 baris, satu slot = satu benih),
// pagar kayu di depan dengan gerbang, pagar jauh di atas.
// Part K3+K4: tanam. Ketuk slot kosong membuka panel pilih benih (stok dari Toko Bibit), satu kantong jadi satu tanaman. Data di world.farm (lewat shop.farmPlant / shop.plantSeed).
// Tanaman tumbuh per hari game (World.day - hari tanam, dibanding `days` di src/seeds.js), 4 tahap gambar: tunas, muda, tumbuh, siap panen.
// Part K5 (panen): ketuk tanaman siap panen memasukkan hasilnya ke freezer dapur (shop.harvestPlant). Kalau freezer tidak muat semua, sisanya menunggu di kebun. Siram dan cabut belum ada.
// Lapisan diam digambar sekali lalu diwarnai jam (World.litStreet); yang bergerak digambar tiap frame.

function createKebun(shop, onLeave) {
  const W = 640, H = 360;
  const NAMES = ['KIRI', 'TENGAH', 'KANAN'];
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  // area tanah: dari pagar jauh (atas) sampai pagar depan (bawah)
  const SOIL = { y0: 38, y1: 341 };
  // gerbang di pagar depan (celah yang bisa dilewati untuk pulang)
  const GATE = { x: 296, y: 322, w: 40, h: 38 };
  // 12 slot: kolom x, baris y (pusat gundukan). Satu slot = satu benih. Urutan: kiri-kanan, atas-bawah.
  const COLS = [80, 240, 400, 560], ROWS = [108, 196, 284], MOUND = { a: 49, b: 14 };
  const SLOTS = []; ROWS.forEach((cy, r) => COLS.forEach((cx, c) => SLOTS.push({ i: r * 4 + c, cx, cy, a: MOUND.a, b: MOUND.b })));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const dot = (q, x, y, c) => px(q, x, y, 1, 1, c);
  const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => hx(mixc(rgb(a), rgb(b), k));
  const sm = k => k * k * (3 - 2 * k);
  const lerp = (a, b, k) => a + (b - a) * k;
  const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = sm(x - ix), fy = sm(y - iy); return lerp(lerp(noise(ix, iy), noise(ix + 1, iy), fx), lerp(noise(ix, iy + 1), noise(ix + 1, iy + 1), fx), fy); };
  const fbm = (x, y) => vn(x, y) * 0.6 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.12;

  // papan panah di tepi layar: ke kebun sebelah (lot - 1 / lot + 1). Lahan yang belum dibeli tampil terkunci.
  const ARROW = { '-1': { x: 2, y: 134, w: 32, h: 44 }, '1': { x: 606, y: 134, w: 32, h: 44 } };
  const SLIDE = 0.4;
  let slide = null, owned = [true, true, true];
  const readOwned = () => (shop.farmLots ? shop.farmLots() : [true, true, true]);
  const nbr = d => { const j = lot + d; return j >= 0 && j < 3 ? j : -1; };
  const arrowAt = (x, y) => [-1, 1].find(d => nbr(d) >= 0 && inRect(ARROW[d], x, y)) || 0;
  function goSide(d) {
    if (slide) return;
    const j = nbr(d);
    if (j < 0) return;
    if (!owned[j]) { note = 'LAHAN ' + NAMES[j] + ' BELUM DIBELI'; noteT = 2.4; sfx('deny'); return; }
    slide = { d, from: lot, to: j, k: 0 }; sfx('page');
  }
  let lot = 0, t = 0, T = 0, mouse = [320, 180], note = '', noteT = 0, base = null, lights = [];
  // Pak Sardi (src/sardi.js): tetangga sawah yang kadang melongok dari pagar depan. Dia membaca isi lahan yang sedang dilihat.
  const sardi = createSardi(shop, () => {
    const out = { planted: [], ready: [], growing: [] };
    SLOTS.forEach(s => { const p = shop.farmPlant(lot, s.i); if (!p) return; out.planted.push(p.id); (growth(p).stg === 3 ? out.ready : out.growing).push(p.id); });
    return out;
  });

  // jarak ternormalisasi ke pusat gundukan (<1 = di dalam), sedikit tidak rata
  const moundD = (s, x, y) => Math.sqrt(Math.pow((x - s.cx) / s.a, 2) + Math.pow((y - s.cy) / s.b, 2)) + (fbm(x * 0.12 + s.i * 7, y * 0.2) - 0.5) * 0.14;
  const slotAt = (x, y, pad = 1.05) => SLOTS.findIndex(s => Math.pow((x - s.cx) / (s.a * pad), 2) + Math.pow((y - s.cy) / (s.b * pad + 4), 2) < 1);

  // ---------- tanah berpapan alur ----------
  function paintSoil(q) {
    // pita alur mendatar dengan tebal berbeda-beda; tiap pita sedikit lain warnanya
    let y = SOIL.y0, band = 0;
    while (y < SOIL.y1) {
      const bh = 6 + Math.floor(noise(band, 3) * 4), tone = noise(band, 9);
      const top = mixc(rgb('#7a5636'), rgb('#6b4a2e'), tone), low = mixc(rgb('#5b3f27'), rgb('#4e3722'), tone);
      for (let yy = y; yy < Math.min(y + bh, SOIL.y1); yy++) {
        const k = (yy - y) / (bh - 1);
        for (let x = 0; x < W; x++) {
          const n = fbm(x * 0.05, yy * 0.18 + band * 3);
          let c = mixc(mixc(top, low, k * 0.75), [86, 60, 38], (n - 0.5) * 0.35);
          if (yy === y) c = mixc(c, [150, 112, 74], 0.28);                                // bibir terang pita
          else if (yy === y + bh - 1) c = mixc(c, [38, 26, 17], 0.6);                      // alur gelap di bawah pita
          const g = noise(x * 1.3 + band, yy * 1.7);
          if (g > 0.955) c = mixc(c, [214, 188, 142], 0.75);                              // butir pasir terang
          else if (g > 0.93) c = mixc(c, [168, 138, 98], 0.55);
          else if (noise(yy * 2.1, x * 0.9 + band) > 0.965) c = mixc(c, [40, 28, 19], 0.65); // bintik gelap
          dot(q, x, yy, hx(c));
        }
      }
      y += bh; band++;
    }
    // retak dan serpihan jerami kecil
    for (let n = 0; n < 70; n++) {
      const x = noise(n, 81) * W, yy = SOIL.y0 + 4 + noise(81, n) * (SOIL.y1 - SOIL.y0 - 8);
      if (slotAt(x, yy, 1.25) >= 0) continue;
      px(q, x, yy, 2 + (n % 3), 1, n % 2 ? '#a78a5a' : '#8f7448');
    }
  }

  // ---------- gundukan slot ----------
  function paintMound(q, s) {
    const { cx, cy, a, b } = s;
    // bayangan jatuh ke kanan-bawah
    for (let y = cy - b - 2; y <= cy + b + 6; y++) for (let x = cx - a - 4; x <= cx + a + 8; x++) {
      const d = Math.sqrt(Math.pow((x - cx - 4) / (a + 1), 2) + Math.pow((y - cy - 4) / (b + 1), 2));
      if (d < 1 && moundD(s, x, y) >= 0.98) alpha(q, 0.42 * (1 - d * 0.5), () => dot(q, x, y, '#2a1b10'));
    }
    for (let y = cy - b - 2; y <= cy + b + 2; y++) for (let x = cx - a - 2; x <= cx + a + 2; x++) {
      const d = moundD(s, x, y);
      if (d >= 1) continue;
      const k = clamp((y - (cy - b)) / (2 * b)), n = fbm(x * 0.2 + s.i, y * 0.3);
      // puncak terang di atas, pinggir bawah gelap; tepi berbibir tipis
      let c = mixc(rgb('#8a6844'), rgb('#5d4228'), clamp(k * 0.9 + d * 0.35));
      c = mixc(c, rgb('#4a3322'), (n - 0.5) * 0.4);
      if (d > 0.9) c = mixc(c, rgb('#3b2a1c'), 0.55);
      else if (d > 0.82 && y < cy) c = mixc(c, rgb('#a9835a'), 0.35);
      const g = noise(x * 1.7 + s.i, y * 1.3);
      if (g > 0.94) c = mixc(c, rgb('#d8b988'), 0.7); else if (g > 0.9) c = mixc(c, rgb('#b8976a'), 0.45); else if (noise(y, x + s.i) > 0.95) c = mixc(c, rgb('#2c1e14'), 0.6);
      dot(q, x, y, hx(c));
    }
    // bibir gelap di dasar gundukan supaya terlihat menggunduk
    for (let x = cx - a + 6; x <= cx + a - 6; x++) { const yy = cy + Math.round(b * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / a, 2)))) - 1; if (moundD(s, x, yy) < 1) dot(q, x, yy, '#3a281a'); }
  }

  // ---------- pagar ----------
  const FENCE = { post: '#8a7556', lit: '#b09a74', dark: '#4a3d2c', rail: '#9a8564', railLit: '#c4ae86', railDk: '#5a4a35', cap: '#cdb88e', moss: '#5d6e3f' };
  function post(q, x, yb, h, w = 3) {
    alpha(q, 0.32, () => px(q, x - 1, yb, w + 3, 2, '#1b1710'));
    px(q, x - (w >> 1), yb - h, w, h, FENCE.post); px(q, x - (w >> 1), yb - h, 1, h, FENCE.lit); px(q, x - (w >> 1) + w - 1, yb - h, 1, h, FENCE.dark);
    px(q, x - (w >> 1), yb - h, w, 1, FENCE.cap);
    if (noise(x, yb) > 0.6) px(q, x - (w >> 1), yb - 3 - Math.floor(noise(yb, x) * 5), 1, 2, FENCE.moss);
  }
  function rail(q, xa, len, ry) {
    alpha(q, 0.24, () => px(q, xa, ry + 3, len, 2, '#1b1710'));
    px(q, xa, ry, len, 2, FENCE.rail); px(q, xa, ry, len, 1, FENCE.railLit); px(q, xa, ry + 1, len, 1, FENCE.railDk);
  }
  // pagar depan: dua palang, tiang tiap 18 px, dengan celah gerbang
  function fenceFront(q) {
    const yb = 338, step = 18;
    const segs = [[0, GATE.x - 6], [GATE.x + GATE.w + 6, W]];
    segs.forEach(([x0, x1]) => {
      rail(q, x0, x1 - x0, yb - 15); rail(q, x0, x1 - x0, yb - 8);
      for (let x = x0 + 4; x < x1; x += step) post(q, x, yb, 20 + (noise(x, 5) > 0.7 ? 1 : 0));
    });
    // tiang gerbang lebih tebal dan tinggi, dengan topi
    [GATE.x - 6, GATE.x + GATE.w + 6].forEach(x => { post(q, x, yb, 26, 5); px(q, x - 3, yb - 28, 7, 2, FENCE.cap); px(q, x - 3, yb - 27, 7, 1, FENCE.dark); });
    // daun gerbang terbuka: tersandar di sisi kiri (tampak dari depan sebagai dua palang pendek)
    px(q, GATE.x - 4, yb - 14, 8, 2, FENCE.rail); px(q, GATE.x - 4, yb - 14, 8, 1, FENCE.railLit); px(q, GATE.x - 4, yb - 7, 8, 2, FENCE.rail); px(q, GATE.x - 4, yb - 7, 8, 1, FENCE.railLit);
    // jalan setapak melewati gerbang
    for (let y = yb - 4; y < H; y++) for (let x = GATE.x - 2; x < GATE.x + GATE.w + 2; x++) {
      const e = Math.min(x - (GATE.x - 2), GATE.x + GATE.w + 1 - x), n = fbm(x * 0.2, y * 0.3);
      if (e < 2 && noise(x, y) > 0.5) continue;
      dot(q, x, y, hx(mixc(rgb('#a28b64'), rgb('#7c6746'), n)));
      if (noise(x + 4, y) > 0.93) dot(q, x, y, '#cdbd98');
    }
  }
  // pagar jauh di atas: kecil dan pendek, hanya puncak tiangnya yang menyembul
  function fenceBack(q) {
    const yb = SOIL.y0 + 1;
    rail(q, 0, W, yb - 6);
    for (let x = 6; x < W; x += 20) post(q, x, yb + 1, 12 + (noise(x, 7) > 0.7 ? 1 : 0), 3);
  }

  // ---------- rumput di luar pagar ----------
  function paintGrass(q) {
    // pita atas (di balik pagar jauh)
    for (let y = 0; y < SOIL.y0 - 1; y++) for (let x = 0; x < W; x++) {
      const n = fbm(x * 0.07, y * 0.12), k = y / SOIL.y0;
      let c = mixc(mixc(rgb('#4f7a3c'), rgb('#6a9a4c'), k), rgb('#3f6830'), (n - 0.5) * 0.5);
      if (noise(x * 1.1, y * 1.9) > 0.94) c = mixc(c, rgb('#9ccb6c'), 0.6);
      dot(q, x, y, hx(c));
    }
    // pita bawah (di depan pagar)
    for (let y = 341; y < H; y++) for (let x = 0; x < W; x++) {
      const n = fbm(x * 0.07, y * 0.12);
      let c = mixc(rgb('#5f8c45'), rgb('#4a7636'), (n - 0.3) * 1.2);
      if (noise(x * 1.1, y * 1.9) > 0.93) c = mixc(c, rgb('#9ccb6c'), 0.55);
      dot(q, x, y, hx(c));
    }
    // bibir rumput tumbuh ke tanah
    for (let x = 0; x < W; x++) { const h = 1 + Math.floor(noise(x, 91) * 3); px(q, x, SOIL.y0 - 1 - h + 1, 1, h, '#4f7e3c'); if (x % 3 === 0) dot(q, x, SOIL.y0 - h, '#76ad58'); }
    // bunga liar kecil
    for (let n = 0; n < 40; n++) {
      const x = noise(n, 71) * W, y = n % 2 ? 4 + noise(71, n) * (SOIL.y0 - 14) : 344 + noise(71, n) * 12;
      if (x > GATE.x - 4 && x < GATE.x + GATE.w + 4 && y > 330) continue;
      px(q, x, y, 1, 1, ['#f2e060', '#f6f0e0', '#e8708a', '#f0a050'][n % 4]); px(q, x, y + 1, 1, 2, '#4f8a3a');
    }
  }

  function paint(q) {
    paintGrass(q);
    paintSoil(q);
    // bayangan lembut di tepi atas dan bawah tanah
    alpha(q, 0.25, () => { px(q, 0, SOIL.y0, W, 4, '#1b1209'); px(q, 0, SOIL.y1 - 3, W, 4, '#1b1209'); });
    SLOTS.forEach(s => paintMound(q, s));
    fenceBack(q);
    fenceFront(q);
  }


  // ---------- tanaman: 4 tahap (0 tunas baru, 1 muda, 2 tumbuh, 3 siap panen), digambar sekali per jenis dan tahap ----------
  const PA = { w: 56, h: 48, ax: 28, yb: 42 };                       // kanvas sprite; tanah ada di y = yb, tengah di x = ax
  const INK = '#1c2a16';
  const LEAFC = { chili: ['#3f7a34', '#6fae4c'], shallot: ['#4a8a3e', '#86c060'], bawangputih: ['#5a9a4a', '#9bd070'], tomat: ['#3b7a38', '#6aaa4c'], wortel: ['#3f8a3a', '#7cc058'], kentang: ['#3a7032', '#68a448'], kol: ['#4f8040', '#8cba6a'], terong: ['#2f6a3c', '#5aa060'] };
  const ellp = (q, cx, cy, rx, ry, c) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / ((ry + 0.4) * (ry + 0.4))))); px(q, cx - w, cy + j, w * 2 + 1, 1, c); } };
  const leafp = (q, cx, cy, rx, ry, d, l) => { ellp(q, cx, cy + 1, rx, ry, INK); ellp(q, cx, cy, rx, ry, d); if (rx > 2) ellp(q, cx - 1, cy - 1, rx - 2, Math.max(1, ry - 1), l); };
  const stemp = (q, x, yb, h) => { px(q, x, yb - h, 1, h, '#4f8a3a'); px(q, x + 1, yb - h, 1, h, '#2f5a2c'); };
  const ball = (q, x, y, r, dk, md, hl) => { ellp(q, x, y, r, r, dk); ellp(q, x, y, r - 1, r - 1, md); px(q, x - 1, y - 1, 1, 1, hl); };

  // Tomat (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanam), 1 tunas pertama, 2 tumbuh dan berbunga, 3 penuh buah merah (6 buah per rumpun)
  function paintTomat(q, stg) {
    const ax = PA.ax, yb = PA.yb, D = '#3b7a38', L = '#6aaa4c';
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
    ellp(q, ax, yb, 6, 2, '#4e3a26');
    if (stg === 1) {
      px(q, ax, yb - 9, 1, 9, '#4f8a3a'); px(q, ax + 1, yb - 9, 1, 9, '#2f5a2c');
      leafp(q, ax - 4, yb - 8, 3, 1, D, L); leafp(q, ax + 5, yb - 9, 3, 1, D, L); leafp(q, ax, yb - 12, 2, 2, D, L);
      return;
    }
    if (stg === 2) {
      px(q, ax + 8, yb - 22, 1, 22, '#6a5030'); px(q, ax + 9, yb - 22, 1, 22, '#4a3220');
      px(q, ax, yb - 18, 1, 18, '#4f8a3a'); px(q, ax + 1, yb - 18, 1, 18, '#2f5a2c'); px(q, ax + 1, yb - 12, 8, 1, '#c9b07a');
      for (let i = 0; i < 4; i++) { const y = Math.round(yb - 5 - i * 3.6); leafp(q, ax - 5 - (i % 2), y, 4, 2, D, L); leafp(q, ax + 5 + (i % 2), y - 1, 4, 2, D, L); }
      leafp(q, ax, yb - 20, 4, 3, D, L);
      [[-7, -13], [6, -17]].forEach(([x, y]) => { px(q, ax + x, yb + y, 3, 3, '#f2d04a'); px(q, ax + x + 1, yb + y + 1, 1, 1, '#c9902a'); px(q, ax + x - 1, yb + y + 1, 1, 1, '#f6e48a'); });
      ball(q, ax - 7, yb - 7, 2, '#2f5a2c', '#6aaa4c', '#a8d888');
      return;
    }
    px(q, ax + 9, yb - 34, 1, 34, '#6a5030'); px(q, ax + 10, yb - 34, 1, 34, '#4a3220');
    px(q, ax, yb - 30, 1, 30, '#4f8a3a'); px(q, ax + 1, yb - 30, 1, 30, '#2f5a2c');
    px(q, ax + 1, yb - 20, 9, 1, '#c9b07a'); px(q, ax + 1, yb - 9, 9, 1, '#c9b07a');
    for (let i = 0; i < 6; i++) { const y = Math.round(yb - 5 - i * 4.6); leafp(q, ax - 5 - (i % 2) * 3, y, 4, 2, D, L); leafp(q, ax + 5 + ((i + 1) % 2) * 3, y - 2, 4, 2, D, L); }
    leafp(q, ax, yb - 33, 4, 3, D, L);
    [[-11, -10, 0], [10, -14, 0], [-6, -19, 1], [-12, -24, 0], [11, -26, 2], [4, -8, 0]].forEach(([x, y, k]) => {
      const dk = k === 2 ? '#a0501c' : '#8f2a24', md = k === 2 ? '#e8802e' : '#d2402f', hl = k === 2 ? '#f6b070' : '#f4a090';
      ball(q, ax + x, yb + y, 3, dk, md, hl); px(q, ax + x - 1, yb + y - 3, 3, 1, '#3f7a34'); px(q, ax + x, yb + y - 4, 1, 1, '#3f7a34');
    });
  }
  // Terong (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanami), 1 tunas pertama, 2 tumbuh dan berbunga ungu, 3 penuh buah ungu (4 buah per rumpun)
  function paintTerong(q, stg) {
    const ax = PA.ax, yb = PA.yb, D = '#2f6a3c', L = '#5aa060';
    const stem = (x, h, w = 2) => { px(q, x, yb - h, w, h, '#4f7a3a'); px(q, x, yb - h, 1, h, '#7a8f5a'); px(q, x + w - 1, yb - h, 1, h, '#3a4f2c'); };
    const flower = (x, y) => {
      px(q, x - 1, y - 2, 3, 5, '#8a5cc0'); px(q, x - 2, y - 1, 5, 3, '#8a5cc0');
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => px(q, x + a, y + b, 1, 1, '#b890e0'));
      px(q, x, y, 1, 1, '#f2d04a');
    };
    const fruit = (x, top, h, wm) => {
      // buah menggantung: tutup hijau di atas, badan ungu mengilap yang makin gemuk ke bawah
      const hw = r => { const t = r / (h - 1), d = t < 0.68 ? (t - 0.68) / 0.68 : (t - 0.68) / 0.32; return Math.max(1, Math.round(wm * Math.sqrt(Math.max(0, 1 - d * d)))); };
      px(q, x, top - 3, 1, 3, '#4f7a3a');
      for (let r = 0; r < h; r++) { const w = hw(r); px(q, x - w - 1, top + r, w * 2 + 3, 1, '#241030'); }
      px(q, x - 1, top + h, 3, 1, '#241030');
      for (let r = 0; r < h; r++) {
        const w = hw(r); px(q, x - w, top + r, w * 2 + 1, 1, '#5b2f6b');
        px(q, x + w, top + r, 1, 1, '#3d1f4a');
        if (r > 2 && r < h - 2) px(q, x - w + 1, top + r, 1, 1, '#8a5aa0');
      }
      px(q, x - 1, top + h - 3, 2, 1, '#74408a');
      px(q, x - wm + 1, top + 4, 1, 3, '#d8bce8'); px(q, x - wm + 1, top + 3, 1, 1, '#b48ac8');
      // tutup hijau dengan kelopak runcing
      px(q, x - 3, top - 1, 7, 3, '#1f3a1c'); px(q, x - 2, top - 1, 5, 2, '#4f9a3c'); px(q, x - 2, top - 1, 5, 1, '#7ac058');
      px(q, x - 4, top + 1, 2, 1, '#2f6a2c'); px(q, x + 3, top + 1, 2, 1, '#2f6a2c');
    };
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 10, 3, '#2a1b10'));
    ellp(q, ax, yb, 6, 2, '#4e3a26');
    if (stg === 1) {
      px(q, ax, yb - 8, 2, 8, '#6a4a7a'); px(q, ax, yb - 8, 1, 8, '#9a7aaa'); px(q, ax + 1, yb - 8, 1, 8, '#4a3358');
      leafp(q, ax - 4, yb - 8, 4, 2, D, L); leafp(q, ax + 5, yb - 9, 4, 2, D, L); leafp(q, ax, yb - 11, 2, 2, '#4a7a4c', '#7ab070');
      return;
    }
    if (stg === 2) {
      stem(ax - 1, 19);
      px(q, ax - 6, yb - 14, 6, 1, '#4f7a3a'); px(q, ax + 1, yb - 11, 6, 1, '#4f7a3a');
      leafp(q, ax - 9, yb - 5, 5, 3, D, L); leafp(q, ax + 9, yb - 6, 5, 3, D, L);
      leafp(q, ax - 8, yb - 12, 5, 3, D, L); leafp(q, ax + 8, yb - 12, 5, 3, D, L);
      leafp(q, ax - 4, yb - 18, 5, 3, D, L); leafp(q, ax + 5, yb - 19, 5, 3, D, L);
      leafp(q, ax, yb - 21, 3, 3, D, L);
      flower(ax - 11, yb - 18); flower(ax + 11, yb - 15);
      px(q, ax - 5, yb - 9, 1, 2, '#4f7a3a'); ellp(q, ax - 5, yb - 6, 2, 3, '#241030'); ellp(q, ax - 5, yb - 6, 1, 2, '#6a3a7a'); px(q, ax - 6, yb - 8, 3, 1, '#4f9a3c');
      return;
    }
    stem(ax - 1, 31);
    // dahan pendek ke tiap buah (buah menggantung di bawah dahan)
    px(q, ax - 12, yb - 28, 11, 1, '#4f7a3a'); px(q, ax + 1, yb - 32, 11, 1, '#4f7a3a'); px(q, ax - 9, yb - 16, 8, 1, '#4f7a3a'); px(q, ax + 1, yb - 18, 9, 1, '#4f7a3a');
    [[-5, -7, 5, 2], [5, -10, 5, 2], [-4, -21, 4, 2], [4, -24, 4, 2], [-4, -30, 4, 2], [5, -35, 4, 2]].forEach(([x, y, rx, ry]) => leafp(q, ax + x, yb + y, rx, ry, D, L));
    leafp(q, ax, yb - 37, 4, 3, D, L);
    fruit(ax - 11, yb - 24, 10, 3); fruit(ax + 10, yb - 28, 10, 3); fruit(ax - 8, yb - 12, 12, 4); fruit(ax + 9, yb - 14, 12, 4);
  }
  // Cabai (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanami), 1 tunas pertama, 2 tumbuh dan berbunga putih, 3 penuh cabai merah menggantung (8 buah per rumpun)
  function paintCabai(q, stg) {
    const ax = PA.ax, yb = PA.yb, D = '#3f7a34', L = '#6fae4c';
    const COL = { r: ['#8f2a24', '#d2402f', '#f4a090'], o: ['#a0501c', '#e8802e', '#f6b070'], g: ['#2f5a2c', '#5faa48', '#a8d888'] };
    const stem = (x, h) => { px(q, x, yb - h, 2, h, '#4f8a3a'); px(q, x, yb - h, 1, h, '#7ab056'); px(q, x + 1, yb - h, 1, h, '#2f5a2c'); };
    const leaf = (x, y, rx) => leafp(q, x, y, rx, rx > 3 ? 2 : 1, D, L);
    const flower = (x, y) => { px(q, x - 1, y, 3, 1, '#f6f0e0'); px(q, x, y - 1, 1, 3, '#f6f0e0'); px(q, x, y, 1, 1, '#f2d04a'); };
    const chili = (x, top, len, k) => {
      // cabai menggantung: pangkal hijau, badan meruncing dan sedikit melengkung ke bawah
      const [dk, md, hi] = COL[k], sh = t => Math.round(Math.sin(t * 1.4) * 1.6), w = t => (t < 0.4 ? 3 : t < 0.8 ? 2 : 1);
      for (let r = 0; r < len; r++) { const t = r / (len - 1), cx = x + sh(t), ww = w(t); px(q, cx - 1, top + r, ww + 2, 1, dk); }
      px(q, x + sh(1), top + len, 1, 1, dk);
      for (let r = 0; r < len; r++) { const t = r / (len - 1), cx = x + sh(t), ww = w(t); px(q, cx, top + r, ww, 1, md); if (ww > 1 && r > 1) px(q, cx, top + r, 1, 1, hi); }
      px(q, x - 1, top - 1, 4, 2, '#2f5a2c'); px(q, x, top - 1, 2, 1, '#6aaa4c'); px(q, x + 1, top - 3, 1, 2, '#4f8a3a');
    };
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
    ellp(q, ax, yb, 6, 2, '#4e3a26');
    if (stg === 1) {
      stem(ax, 9); leaf(ax - 4, yb - 8, 3); leaf(ax + 5, yb - 10, 3); leafp(q, ax, yb - 12, 1, 2, D, L);
      return;
    }
    if (stg === 2) {
      stem(ax - 1, 20);
      px(q, ax - 6, yb - 12, 5, 1, '#4f8a3a'); px(q, ax + 1, yb - 15, 6, 1, '#4f8a3a');
      [[-7, -6], [7, -7], [-8, -13], [8, -16], [-3, -19], [4, -21]].forEach(([x, y]) => leaf(ax + x, yb + y, 4));
      leafp(q, ax, yb - 22, 2, 3, D, L);
      flower(ax - 11, yb - 14); flower(ax + 12, yb - 12); flower(ax - 2, yb - 25);
      chili(ax - 7, yb - 10, 5, 'g'); chili(ax + 6, yb - 12, 5, 'g');
      return;
    }
    stem(ax - 1, 30);
    px(q, ax - 12, yb - 27, 11, 1, '#4f8a3a'); px(q, ax + 1, yb - 30, 12, 1, '#4f8a3a'); px(q, ax - 12, yb - 15, 11, 1, '#4f8a3a'); px(q, ax + 1, yb - 17, 12, 1, '#4f8a3a');
    [[-4, -7], [5, -9], [-4, -22], [4, -24], [-4, -31], [5, -34]].forEach(([x, y]) => leaf(ax + x, yb + y, 4));
    leafp(q, ax, yb - 36, 2, 3, D, L);
    [[-11, -26, 8, 'r'], [-6, -26, 9, 'r'], [-3, -17, 9, 'o'], [-11, -14, 9, 'r'], [11, -29, 9, 'r'], [7, -29, 8, 'g'], [11, -16, 10, 'r'], [5, -16, 8, 'r']].forEach(([x, y, l, k]) => chili(ax + x, yb + y, l, k));
  }
  // Wortel (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanami), 1 tunas pertama, 2 daun berbulu dan bahu wortel mulai muncul, 3 daun lebat dan 6 wortel oranye menyembul per rumpun
  function paintWortel(q, stg) {
    const ax = PA.ax, yb = PA.yb, D = '#3f8a3a', L = '#7cc058', DK = '#2a5a2a';
    // daun wortel: batang tipis dengan anak daun berbulu di kiri-kanan dan jumbai di ujung
    const frond = (x, y, h, lean) => {
      const at = i => Math.round(x + lean * i / h);
      for (let i = 0; i < h; i++) px(q, at(i), y - i, 1, 1, DK);
      for (let i = 3; i < h - 1; i += 3) { const xx = at(i), sz = i > h * 0.55 ? 2 : 3; px(q, xx - sz, y - i, sz, 1, i % 2 ? D : L); px(q, xx + 1, y - i + 1, sz, 1, i % 2 ? L : D); px(q, xx - sz, y - i + 1, 1, 1, DK); px(q, xx + sz, y - i + 2, 1, 1, DK); }
      const tx = at(h); px(q, tx - 2, y - h, 5, 2, D); px(q, tx - 1, y - h - 1, 3, 1, L); px(q, tx - 2, y - h, 2, 1, L); px(q, tx, y - h - 2, 1, 1, L); px(q, tx - 3, y - h + 1, 1, 1, DK); px(q, tx + 3, y - h + 1, 1, 1, DK);
    };
    const shoulder = (x, y, w) => {
      // bahu wortel yang menyembul dari tanah
      ellp(q, x, y + 1, w + 1, 3, '#6a3010'); ellp(q, x, y, w, 2, '#c95f1f'); ellp(q, x, y - 1, w - 1, 2, '#e97f2c');
      px(q, x - w + 2, y - 2, Math.max(1, w - 2), 1, '#f5a860'); px(q, x - 1, y - 2, 3, 1, '#8aa24a'); px(q, x - w + 1, y + 1, 1, 1, '#a84a14'); px(q, x + 1, y, w - 1, 1, '#c95f1f');
      px(q, x - w - 1, y + 2, 1, 1, '#b8976a'); px(q, x + w + 1, y + 2, 1, 1, '#8a6844');
    };
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 10, 3, '#2a1b10'));
    ellp(q, ax, yb, 7, 2, '#4e3a26');
    if (stg === 1) {
      [[-4, 6, -3], [0, 9, 0], [4, 7, 3]].forEach(([x, h, l]) => frond(ax + x, yb - 1, h, l));
      return;
    }
    if (stg === 2) {
      [[-7, 12, -6], [-3, 16, -3], [1, 18, 0], [5, 16, 3], [8, 12, 6]].forEach(([x, h, l]) => frond(ax + x, yb - 1, h, l));
      shoulder(ax - 3, yb - 1, 3); shoulder(ax + 4, yb, 3);
      return;
    }
    [[-11, 14, -7], [-6, 19, -4], [-1, 22, -1], [4, 21, 2], [9, 19, 5], [13, 14, 7]].forEach(([x, h, l]) => frond(ax + x, yb - 3, h, l));
    [[-10, -3], [-1, -3], [9, -3], [-5, 0], [4, 0], [13, -1]].forEach(([x, y]) => shoulder(ax + x, yb + y, 4));
  }
  // Kentang (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanami), 1 tunas pertama, 2 semak daun majemuk dan bunga putih keunguan di atas guludan, 3 semak penuh (daun bawah menguning) dengan 4 umbi cokelat muda menyembul per rumpun
  function paintKentang(q, stg) {
    const ax = PA.ax, yb = PA.yb, D = '#2f6a35', L = '#5fa044', YD = '#7f9a2c', YL = '#b4c850', ST = '#4f8a3a', SD = '#2f5a2c';
    const stem = (x, h, lean) => { for (let i = 0; i < h; i++) { const xx = Math.round(x + lean * i / h); px(q, xx, yb - 1 - i, 1, 1, ST); px(q, xx + 1, yb - 1 - i, 1, 1, SD); } };
    // daun majemuk: satu anak daun di ujung dan sepasang di sisi (besar = daun dewasa)
    const leaf = (x, y, big, yel) => {
      const d = yel ? YD : D, l = yel ? YL : L;
      if (big) { leafp(q, x - 5, y + 1, 3, 1, d, l); leafp(q, x + 5, y + 1, 3, 1, d, l); leafp(q, x, y - 2, 3, 2, d, l); px(q, x - 1, y, 3, 1, d); }
      else { leafp(q, x - 3, y + 1, 2, 1, d, l); leafp(q, x + 3, y + 1, 2, 1, d, l); leafp(q, x, y - 1, 2, 1, d, l); }
    };
    const flower = (x, y) => {
      px(q, x - 1, y - 2, 3, 5, '#efe6fb'); px(q, x - 2, y - 1, 5, 3, '#efe6fb');
      px(q, x - 1, y + 2, 3, 1, '#b99ad8'); px(q, x - 2, y + 1, 1, 1, '#c9b0e8'); px(q, x + 2, y + 1, 1, 1, '#c9b0e8'); px(q, x - 1, y - 2, 1, 1, '#ffffff');
      px(q, x, y, 1, 2, '#f2d04a'); px(q, x, y - 1, 1, 1, '#f6e48a');
    };
    const tuber = (x, y, rx, ry) => {
      ellp(q, x, y + 1, rx + 1, ry + 1, '#4a3820'); ellp(q, x, y, rx, ry, '#c9a868');
      px(q, x - rx + 1, y + ry - 1, rx * 2 - 1, 1, '#a88848');
      ellp(q, x - 1, y - 1, Math.max(1, rx - 2), Math.max(1, ry - 2), '#e5cc92');
      px(q, x + 1, y, 1, 1, '#7d6238'); px(q, x - rx + 1, y + 1, 1, 1, '#7d6238'); px(q, x + rx - 2, y - 1, 1, 1, '#7d6238');
      px(q, x - 2, y + ry + 1, 5, 1, '#3a291a'); px(q, x - 3, y + ry, 2, 1, '#6a4a2e'); px(q, x + 2, y + ry, 2, 1, '#6a4a2e');   // remah tanah di kaki umbi
    };
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 10, 3, '#2a1b10'));
    ellp(q, ax, yb, 7, 2, '#4e3a26');
    if (stg === 1) {
      stem(ax - 2, 6, -1); stem(ax + 2, 9, 1);
      leaf(ax - 4, yb - 8, false); leaf(ax + 4, yb - 11, false); leafp(q, ax, yb - 12, 1, 2, D, L);
      return;
    }
    if (stg === 2) {
      // guludan tanah di kaki semak
      ellp(q, ax, yb, 9, 3, '#4a3322'); ellp(q, ax, yb - 1, 8, 2, '#6b4a2e'); px(q, ax - 4, yb - 2, 7, 1, '#8a6844'); px(q, ax + 3, yb - 1, 3, 1, '#a9835a');
      stem(ax - 3, 15, -2); stem(ax + 1, 21, 1); stem(ax + 4, 14, 3);
      leaf(ax - 6, yb - 6, true); leaf(ax + 7, yb - 7, true); leaf(ax - 6, yb - 13, true); leaf(ax + 6, yb - 14, true); leaf(ax, yb - 22, true);
      leaf(ax - 2, yb - 10, false);
      flower(ax - 11, yb - 19); flower(ax + 11, yb - 21);
      return;
    }
    ellp(q, ax, yb, 16, 3, '#4a3322'); ellp(q, ax, yb - 1, 15, 2, '#6b4a2e'); px(q, ax - 8, yb - 2, 10, 1, '#8a6844'); px(q, ax + 6, yb - 1, 4, 1, '#a9835a'); px(q, ax - 14, yb - 1, 3, 1, '#8a6844');
    stem(ax - 5, 26, -4); stem(ax - 1, 33, 0); stem(ax + 4, 28, 4);
    leaf(ax - 10, yb - 10, true, true); leaf(ax + 10, yb - 11, true, true);
    leaf(ax - 11, yb - 17, true); leaf(ax + 11, yb - 18, true);
    leaf(ax - 8, yb - 24, true); leaf(ax + 8, yb - 26, true);
    leaf(ax - 3, yb - 14, false); leaf(ax + 4, yb - 21, false);
    leaf(ax, yb - 32, true);
    flower(ax - 14, yb - 27); flower(ax + 14, yb - 30);
    // empat umbi menyembul dari guludan, berjajar di depan batang
    tuber(ax - 13, yb - 3, 4, 3); tuber(ax - 4, yb - 1, 4, 3); tuber(ax + 5, yb - 1, 4, 3); tuber(ax + 13, yb - 3, 4, 3);
  }
  // Kol (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanami), 1 tunas pertama (roset kecil), 2 daun melebar dan krop mulai terbentuk, 3 dua krop bulat dikelilingi daun luar (2 krop per rumpun)
  function paintKol(q, stg) {
    const ax = PA.ax, yb = PA.yb, D = '#3d7a52', L = '#74b080';
    const vein = (x, y, h) => px(q, x, y, 1, h, '#a8d4a0');
    const head = (cx, cy, r) => {
      ellp(q, cx, cy + 1, r + 1, r + 1, '#1f3a2a'); ellp(q, cx, cy, r, r, '#4f8a5a'); ellp(q, cx - 1, cy - 1, r - 1, r - 1, '#8cc080'); ellp(q, cx - 2, cy - 2, Math.max(2, r - 4), Math.max(2, r - 4), '#c4e6a8');
      // lipatan daun yang saling membungkus
      px(q, cx - 1, cy - r + 2, 1, r + 2, '#e4f4c8'); px(q, cx - r + 2, cy - 1, r - 1, 1, '#e4f4c8'); px(q, cx + 1, cy + 1, r - 2, 1, '#a8d4a0'); px(q, cx + 2, cy - 2, 1, r - 2, '#6fa874');
      px(q, cx + r - 2, cy, 1, 2, '#3f7a4a');
    };
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 11, 3, '#2a1b10'));
    ellp(q, ax, yb, 8, 2, '#4e3a26');
    if (stg === 1) {
      leafp(q, ax - 5, yb - 3, 4, 2, D, L); leafp(q, ax + 5, yb - 3, 4, 2, D, L); leafp(q, ax - 1, yb - 7, 3, 3, D, L); leafp(q, ax + 2, yb - 5, 2, 3, D, L);
      vein(ax - 1, yb - 8, 4);
      return;
    }
    if (stg === 2) {
      leafp(q, ax - 11, yb - 3, 6, 3, D, L); leafp(q, ax + 11, yb - 3, 6, 3, D, L); px(q, ax - 14, yb - 3, 6, 1, '#a8d4a0'); px(q, ax + 8, yb - 3, 6, 1, '#a8d4a0');
      leafp(q, ax - 6, yb - 8, 6, 4, D, L); leafp(q, ax + 6, yb - 9, 6, 4, D, L); vein(ax - 6, yb - 11, 5); vein(ax + 6, yb - 12, 5);
      ellp(q, ax, yb - 9, 5, 5, '#1f3a2a'); ellp(q, ax, yb - 9, 4, 4, '#5f9a68'); ellp(q, ax - 1, yb - 10, 3, 3, '#a8d490'); px(q, ax - 1, yb - 12, 1, 4, '#e4f4c8');
      leafp(q, ax - 4, yb - 12, 3, 4, D, L); leafp(q, ax + 4, yb - 12, 3, 4, D, L);
      return;
    }
    // daun luar lebar di belakang, krop kecil di belakang kanan, krop besar di depan kiri, daun pembungkus di depan
    leafp(q, ax - 14, yb - 4, 7, 3, D, L); leafp(q, ax + 14, yb - 4, 7, 3, D, L); px(q, ax - 18, yb - 4, 8, 1, '#a8d4a0'); px(q, ax + 10, yb - 4, 8, 1, '#a8d4a0');
    leafp(q, ax + 8, yb - 9, 7, 5, D, L); head(ax + 8, yb - 15, 6);
    leafp(q, ax - 9, yb - 7, 7, 5, D, L); head(ax - 4, yb - 14, 9);
    leafp(q, ax - 10, yb - 2, 7, 3, D, L); leafp(q, ax + 4, yb - 1, 8, 3, D, L); px(q, ax - 14, yb - 2, 8, 1, '#a8d4a0'); px(q, ax, yb - 1, 8, 1, '#a8d4a0');
  }
  // Bawang merah (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanami), 1 tunas pertama (daun pipa hijau pendek), 2 daun menjulang dan ujung umbi mulai menyembul, 3 daun tinggi berujung menguning dengan 6 umbi merah keunguan menyembul per rumpun
  function paintBawangMerah(q, stg) {
    const ax = PA.ax, yb = PA.yb;
    // daun pipa: dua piksel lebar (sisi gelap dan terang), melengkung ke luar, ujung runcing
    const blade = (x, h, lean, tip) => {
      for (let i = 0; i < h; i++) {
        const t = i / h, xx = Math.round(x + lean * t * t), w = i > h - 3 ? 1 : 2, yy = yb - 1 - i;
        if (tip && i >= h - tip) { px(q, xx, yy, w, 1, i % 2 ? '#c4bc58' : '#a8a43c'); continue; }
        px(q, xx, yy, 1, 1, '#2f6a2c'); if (w > 1) px(q, xx + 1, yy, 1, 1, '#6fae4c');
      }
    };
    const bulb = (x, y, rx, ry, half) => {
      // umbi merah keunguan dengan leher kering di atas dan akar tipis di bawah
      ellp(q, x, y + 1, rx + 1, ry + 1, '#2a1020'); ellp(q, x, y, rx, ry, '#7a2f48');
      if (half) { px(q, x - 1, y - ry - 1, 2, 1, '#d9c8a8'); px(q, x - rx + 1, y - 1, 1, 2, '#a64a62'); return; }
      ellp(q, x - 1, y - 1, Math.max(1, rx - 1), Math.max(1, ry - 1), '#a64a62'); px(q, x - 2, y - 2, 2, 1, '#d98aa0'); px(q, x - rx + 1, y, 1, 2, '#c9708a');
      px(q, x + 1, y + 1, rx - 1, 1, '#5f2238');
      px(q, x - 1, y - ry - 2, 2, 2, '#d9c8a8'); px(q, x, y - ry - 3, 1, 1, '#b8a888');
      px(q, x - 1, y + ry + 1, 3, 1, '#d9c8a8');
    };
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 10, 3, '#2a1b10'));
    ellp(q, ax, yb, 7, 2, '#4e3a26');
    if (stg === 1) {
      [[-5, 5, -2], [-2, 8, -1], [1, 9, 0], [4, 7, 2]].forEach(([x, h, l]) => blade(ax + x, h, l, 0));
      return;
    }
    if (stg === 2) {
      [[-8, 11, -5], [-5, 15, -4], [-2, 18, -2], [1, 19, 1], [4, 16, 3], [7, 12, 5]].forEach(([x, h, l]) => blade(ax + x, h, l, 0));
      bulb(ax - 4, yb, 3, 2, true); bulb(ax + 4, yb, 3, 2, true);
      return;
    }
    ellp(q, ax, yb, 13, 3, '#4a3322'); ellp(q, ax, yb - 1, 12, 2, '#6b4a2e'); px(q, ax - 8, yb - 2, 9, 1, '#8a6844'); px(q, ax + 5, yb - 1, 4, 1, '#a9835a');
    [[-12, 20, -7, 3], [-9, 26, -5, 0], [-6, 30, -3, 0], [-3, 33, -1, 0], [0, 34, 1, 3], [3, 32, 3, 0], [6, 29, 5, 0], [9, 25, 7, 0], [12, 19, 8, 3]].forEach(([x, h, l, tip]) => blade(ax + x, h, l, tip));
    bulb(ax - 6, yb - 3, 4, 3); bulb(ax + 1, yb - 4, 4, 3); bulb(ax + 8, yb - 3, 4, 3);
    bulb(ax - 9, yb, 4, 3); bulb(ax - 1, yb + 1, 4, 3); bulb(ax + 6, yb + 1, 4, 3);
  }
  // Bawang putih (desain 5 hari): tahap 0 hanya tanah yang berubah (baru ditanami), 1 tunas pertama (daun pipih pendek), 2 daun pipih menjulang melengkung, 3 daun tinggi dengan tangkai bunga menggulung dan 4 umbi putih menyembul per rumpun
  function paintBawangPutih(q, stg) {
    const ax = PA.ax, yb = PA.yb;
    // daun pipih: tiga piksel lebar (tepi gelap, tengah terang), melengkung ke luar, ujung runcing, bisa menguning di ujung
    const blade = (x, h, lean, tip) => {
      for (let i = 0; i < h; i++) {
        const t = i / h, xx = Math.round(x + lean * t * t), w = i > h - 3 ? 1 : 3, yy = yb - 1 - i;
        if (tip && i >= h - tip) { px(q, xx, yy, w, 1, i % 2 ? '#c4bc58' : '#a8a43c'); continue; }
        if (w === 1) { px(q, xx + 1, yy, 1, 1, '#4f8f5a'); continue; }
        px(q, xx, yy, 1, 1, '#2f6a3c'); px(q, xx + 1, yy, 1, 1, '#8cc080'); px(q, xx + 2, yy, 1, 1, '#3f7a4a');
      }
    };
    const bulb = (x, y, rx, ry) => {
      // umbi putih berlekuk siung, leher kering di atas, akar tipis di bawah
      ellp(q, x, y + 1, rx + 1, ry + 1, '#4a4030'); ellp(q, x, y, rx, ry, '#c8bca2'); ellp(q, x - 1, y - 1, rx - 1, ry - 1, '#efe8d8'); ellp(q, x - 2, y - 2, Math.max(1, rx - 3), Math.max(1, ry - 3), '#fffaf0');
      px(q, x - 2, y - ry + 1, 1, ry * 2 - 2, '#b8aa90'); px(q, x + 1, y - ry + 1, 1, ry * 2 - 2, '#b8aa90'); px(q, x - 3, y + 1, 1, 2, '#c9a8c0'); px(q, x + 3, y, 1, 2, '#c9a8c0');
      px(q, x - 1, y - ry - 2, 2, 2, '#d9c8a8'); px(q, x, y - ry - 3, 1, 1, '#b8a888');
      px(q, x - 2, y + ry + 1, 5, 1, '#d9c8a8'); px(q, x - 1, y + ry + 2, 1, 1, '#b8a888'); px(q, x + 1, y + ry + 2, 1, 1, '#b8a888');
    };
    const scape = (x, h) => {
      // tangkai bunga: naik lalu menggulung, ditutup kuncup putih
      px(q, x, yb - h, 1, h, '#4f8f5a');
      px(q, x, yb - h - 1, 2, 1, '#4f8f5a'); px(q, x + 2, yb - h - 2, 1, 2, '#4f8f5a'); px(q, x + 2, yb - h - 3, 2, 1, '#4f8f5a'); px(q, x + 3, yb - h - 2, 1, 1, '#4f8f5a');
      ellp(q, x + 4, yb - h, 2, 2, '#4a4030'); ellp(q, x + 4, yb - h, 1, 1, '#efe8d8'); px(q, x + 3, yb - h - 1, 1, 1, '#fffaf0');
    };
    if (stg === 0) {
      alpha(q, 0.55, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));
      ellp(q, ax, yb, 7, 2, '#3a291a'); ellp(q, ax, yb - 1, 6, 1, '#4e3a26');
      px(q, ax - 3, yb - 2, 6, 1, '#8a6844'); px(q, ax - 5, yb - 1, 2, 1, '#8a6844'); px(q, ax + 3, yb - 1, 2, 1, '#a9835a');
      px(q, ax - 1, yb - 1, 2, 1, '#2c1e14'); px(q, ax - 6, yb, 1, 1, '#b8976a'); px(q, ax + 6, yb - 1, 1, 1, '#b8976a'); px(q, ax + 1, yb - 3, 1, 1, '#c9a878');
      return;
    }
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 10, 3, '#2a1b10'));
    ellp(q, ax, yb, 7, 2, '#4e3a26');
    if (stg === 1) {
      [[-4, 5, -2], [-1, 8, -1], [2, 7, 1]].forEach(([x, h, l]) => blade(ax + x, h, l, 0));
      return;
    }
    if (stg === 2) {
      [[-8, 10, -6], [-5, 14, -5], [-2, 18, -2], [1, 17, 2], [4, 14, 5], [7, 10, 6]].forEach(([x, h, l]) => blade(ax + x, h, l, 0));
      px(q, ax - 1, yb - 3, 2, 3, '#e8e0d0');
      return;
    }
    ellp(q, ax, yb, 13, 3, '#4a3322'); ellp(q, ax, yb - 1, 12, 2, '#6b4a2e'); px(q, ax - 8, yb - 2, 9, 1, '#8a6844'); px(q, ax + 5, yb - 1, 4, 1, '#a9835a');
    scape(ax - 2, 31); scape(ax + 4, 27);
    [[-11, 18, -7, 3], [-8, 23, -6, 0], [-5, 27, -4, 0], [-1, 29, -1, 0], [2, 28, 2, 0], [5, 25, 5, 0], [8, 22, 7, 0], [11, 17, 8, 3]].forEach(([x, h, l, tip]) => blade(ax + x, h, l, tip));
    bulb(ax - 8, yb - 2, 5, 4); bulb(ax + 8, yb - 2, 5, 4);
    bulb(ax - 3, yb + 1, 5, 4); bulb(ax + 4, yb + 1, 5, 4);
  }
  function paintPlant(q, id, stg) {
    if (id === 'tomat') { paintTomat(q, stg); return; }
    if (id === 'kentang') { paintKentang(q, stg); return; }
    if (id === 'kol') { paintKol(q, stg); return; }
    if (id === 'bawangputih') { paintBawangPutih(q, stg); return; }
    if (id === 'shallot') { paintBawangMerah(q, stg); return; }
    if (id === 'wortel') { paintWortel(q, stg); return; }
    if (id === 'chili') { paintCabai(q, stg); return; }
    if (id === 'terong') { paintTerong(q, stg); return; }
    const ax = PA.ax, yb = PA.yb, [d, l] = LEAFC[id];
    alpha(q, 0.5, () => ellp(q, ax, yb + 1, 9, 3, '#2a1b10'));          // tanah basah di kaki tanaman
    if (stg === 0) { px(q, ax, yb - 5, 1, 5, '#4f8a3a'); leafp(q, ax - 3, yb - 6, 3, 1, d, l); leafp(q, ax + 3, yb - 7, 3, 1, d, l); return; }
    const pick = a => a[stg];
    if (id === 'chili') {
      const h = pick([0, 9, 16, 22]); stemp(q, ax, yb, h);
      for (let i = 0; i < pick([0, 2, 4, 5]); i++) { const y = yb - 4 - i * 3.4, r = stg > 1 ? 2 : 1; leafp(q, ax - 4 - (i % 2), y, 3, r, d, l); leafp(q, ax + 4 + (i % 2), y - 1, 3, r, d, l); }
      leafp(q, ax, yb - h - 1, 3, 2, d, l);
      if (stg === 2) [[-6, -10], [5, -14]].forEach(([x, y]) => px(q, ax + x, yb + y, 1, 4, '#5fae48'));
      if (stg === 3) [[-8, -8], [7, -11], [-3, -16], [9, -4]].forEach(([x, y]) => { px(q, ax + x, yb + y, 2, 6, '#8f2a24'); px(q, ax + x, yb + y, 1, 5, '#d2402f'); px(q, ax + x, yb + y + 1, 1, 1, '#f08a70'); px(q, ax + x, yb + y - 1, 2, 1, '#3f7a34'); });
    } else if (id === 'shallot' || id === 'bawangputih') {
      const n = pick([0, 3, 5, 7]), hh = pick([0, 9, 15, 19]);
      for (let i = 0; i < n; i++) {
        const k = i - (n - 1) / 2, x = Math.round(ax + k * 3), h = Math.round(hh - Math.abs(k) * 2);
        px(q, x, yb - h, 2, h, INK); px(q, x, yb - h + 1, 1, h - 1, d); px(q, x + 1, yb - h + 1, 1, h - 1, l); px(q, x + (k < 0 ? -1 : 1), yb - h - 1, 1, 2, l);
      }
      if (id === 'shallot') { if (stg >= 2) { ellp(q, ax, yb, 4 + (stg > 2 ? 1 : 0), 3, '#5f2f3a'); ellp(q, ax, yb - 1, 3 + (stg > 2 ? 1 : 0), 2, '#93505c'); px(q, ax - 2, yb - 2, 2, 1, '#c98f8a'); } if (stg === 3) [-7, 7].forEach(x => { ellp(q, ax + x, yb + 1, 3, 2, '#5f2f3a'); ellp(q, ax + x, yb, 2, 1, '#93505c'); }); }
      else if (stg >= 2) { ellp(q, ax, yb, 4 + (stg > 2 ? 1 : 0), 3, '#8a7e68'); ellp(q, ax, yb - 1, 3 + (stg > 2 ? 1 : 0), 2, '#e8e0d0'); px(q, ax - 2, yb - 2, 2, 1, '#fffaf0'); if (stg === 3) [-7, 7].forEach(x => { ellp(q, ax + x, yb + 1, 3, 2, '#8a7e68'); ellp(q, ax + x, yb, 2, 1, '#e8e0d0'); }); }
    } else if (id === 'tomat') {
      const h = pick([0, 10, 20, 26]);
      if (stg >= 2) { px(q, ax + 8, yb - h - 3, 1, h + 3, '#6a5030'); px(q, ax + 9, yb - h - 3, 1, h + 3, '#4a3220'); }
      stemp(q, ax, yb, h);
      const cnt = pick([0, 3, 6, 8]);
      for (let i = 0; i < cnt; i++) leafp(q, ax + (i % 2 ? 5 : -5), Math.round(yb - 3 - i * (h - 3) / cnt), 3, stg > 1 ? 2 : 1, d, l);
      leafp(q, ax, yb - h - 1, 3, 2, d, l);
      if (stg === 2) [[-6, -8], [5, -13]].forEach(([x, y]) => ball(q, ax + x, yb + y, 2, '#2f5a2c', '#6aaa4c', '#a8d888'));
      if (stg === 3) [[-8, -7], [6, -10], [-4, -16], [9, -3]].forEach(([x, y]) => { ball(q, ax + x, yb + y, 3, '#8f2a24', '#d2402f', '#f4a090'); px(q, ax + x - 1, yb + y - 3, 3, 1, '#3f7a34'); });
    } else if (id === 'terong') {
      const h = pick([0, 8, 14, 18]); stemp(q, ax, yb, h);
      for (let i = 0; i < pick([0, 2, 4, 5]); i++) leafp(q, ax + (i % 2 ? 6 : -6), yb - 3 - i * 3, 5, 2, d, l);
      leafp(q, ax, yb - h - 1, 4, 2, d, l);
      if (stg === 2) { px(q, ax + 3, yb - h - 2, 3, 3, '#7a4a9a'); px(q, ax + 4, yb - h - 1, 1, 1, '#f0e060'); }
      if (stg === 3) [[-7, -4], [7, -2]].forEach(([x, y]) => { ellp(q, ax + x, yb + y, 3, 5, '#2f1a3a'); ellp(q, ax + x, yb + y, 2, 4, '#5b2f6b'); px(q, ax + x - 1, yb + y - 3, 1, 4, '#8a58a0'); ellp(q, ax + x, yb + y - 5, 3, 1, '#3f7a34'); });
    } else if (id === 'wortel') {
      const n = pick([0, 3, 5, 7]), h = pick([0, 8, 13, 17]);
      for (let i = 0; i < n; i++) {
        const k = i - (n - 1) / 2, x = Math.round(ax + k * 3), hh = Math.round(h - Math.abs(k) * 1.5);
        px(q, x, yb - hh, 1, hh, d);
        for (let y = 2; y < hh; y += 3) { px(q, x - 1, yb - hh + y, 1, 1, l); px(q, x + 1, yb - hh + y + 1, 1, 1, l); }
        px(q, x, yb - hh - 1, 1, 1, l);
      }
      if (stg === 3) { ellp(q, ax, yb, 4, 2, '#a84a14'); ellp(q, ax, yb - 1, 3, 1, '#e97f2c'); px(q, ax - 1, yb - 1, 1, 1, '#f5a860'); }
    } else if (id === 'kentang') {
      const cnt = pick([0, 4, 7, 9]), ripe = stg === 3;
      for (let i = 0; i < cnt; i++) { const k = i - (cnt - 1) / 2; leafp(q, Math.round(ax + k * 3.6), Math.round(yb - 4 - (cnt / 2 - Math.abs(k)) * 1.6), 4, 2, ripe && Math.abs(k) > 1.5 ? '#8a9a3a' : d, ripe && Math.abs(k) > 1.5 ? '#b8c460' : l); }
      if (stg === 2) { px(q, ax - 2, yb - 14, 3, 3, '#f6f0e0'); px(q, ax + 4, yb - 12, 2, 2, '#f6f0e0'); px(q, ax - 1, yb - 13, 1, 1, '#f0e060'); }
      if (ripe) [-9, 9].forEach(x => { ellp(q, ax + x, yb + 1, 3, 2, '#7a5a30'); ellp(q, ax + x, yb, 2, 1, '#b8965c'); });
    } else if (id === 'kol') {
      if (stg === 1) { leafp(q, ax - 4, yb - 4, 4, 2, d, l); leafp(q, ax + 4, yb - 4, 4, 2, d, l); leafp(q, ax, yb - 7, 3, 3, d, l); }
      if (stg === 2) { leafp(q, ax - 8, yb - 4, 5, 3, d, l); leafp(q, ax + 8, yb - 4, 5, 3, d, l); leafp(q, ax - 3, yb - 8, 5, 4, d, l); leafp(q, ax + 4, yb - 9, 5, 4, d, l); leafp(q, ax, yb - 6, 3, 3, '#7aa85a', '#a8d080'); }
      if (stg === 3) {
        leafp(q, ax - 10, yb - 4, 6, 3, d, l); leafp(q, ax + 10, yb - 4, 6, 3, d, l);
        ellp(q, ax, yb - 9, 8, 8, '#3f6a38'); ellp(q, ax, yb - 10, 7, 7, '#6f9a55'); ellp(q, ax - 1, yb - 11, 5, 5, '#9cc878');
        px(q, ax - 1, yb - 15, 1, 8, '#c4e0a0'); px(q, ax - 5, yb - 11, 4, 1, '#c4e0a0'); px(q, ax + 2, yb - 9, 4, 1, '#c4e0a0');
      }
    }
  }
  const plantArt = {};
  const art = (id, stg) => plantArt[id + stg] || (plantArt[id + stg] = layer(PA.w, PA.h, q => { q.imageSmoothingEnabled = false; paintPlant(q, id, stg); }));
  const iconArt = {};
  const icon = id => iconArt[id] || (iconArt[id] = layer(48, 34, q => { q.imageSmoothingEnabled = false; paintWhole(q, id, 24, 17); }));
  const seedOf = id => SEEDS.find(x => x.id === id);
  // umur tanaman dalam hari game dan tahapnya
  function growth(p) { const sd = seedOf(p.id), age = Math.max(0, World.day - p.day), r = age / sd.days; return { sd, age, stg: age <= 0 ? 0 : r >= 1 ? 3 : r < 0.5 ? 1 : 2 }; }
  const plantLabel = p => { const g = growth(p); return g.stg === 3 ? g.sd.name + ' - SIAP PANEN' + (p.left > 0 ? ' - SISA ' + p.left : '') : g.age <= 0 ? g.sd.name + ' - BARU DITANAM' : g.sd.name + ' - HARI ' + g.age + ' DARI ' + g.sd.days; };

  // satu lapisan tanaman per kebun: digambar ulang hanya kalau isi atau tahapnya berubah, lalu diwarnai jam seperti latar
  const PL = [null, null, null];
  function plantLit(j) {
    const e = PL[j] || (PL[j] = { raw: layer(W, H, () => {}), lit: layer(W, H, () => {}), sig: null, stamp: '' });
    let sig = '';
    for (let i = 0; i < 12; i++) { const p = shop.farmPlant(j, i); sig += p ? p.id + growth(p).stg + ',' : '-,'; }
    if (sig !== e.sig) {
      e.sig = sig; e.stamp = '';
      const q = e.raw.getContext('2d'); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false;
      // satu slot = satu petak tanam: tiga rumpun sejenis berjajar di gundukan (tengah di belakang, dua sisi sedikit lebih ke depan)
      SLOTS.forEach(s => { const p = shop.farmPlant(j, s.i); if (p) { const im = art(p.id, growth(p).stg); ((p.id === 'tomat' || p.id === 'terong' || p.id === 'chili' || p.id === 'wortel' || p.id === 'kentang' || p.id === 'kol' || p.id === 'shallot' || p.id === 'bawangputih') && growth(p).stg === 3 ? [[0, -1], [-30, 4], [30, 4]] : [[0, -1], [-24, 4], [24, 4]]).forEach(([dx, dy]) => q.drawImage(im, s.cx + dx - PA.ax, s.cy + dy - PA.yb)); } });
    }
    const tint = World.shade('#ffffff');
    if (e.stamp !== tint) {
      e.stamp = tint;
      const q = e.lit.getContext('2d');
      q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(e.raw, 0, 0);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = tint; q.fillRect(0, 0, W, H);
      q.globalCompositeOperation = 'destination-in'; q.drawImage(e.raw, 0, 0);
      q.globalCompositeOperation = 'source-over';
    }
    return e.lit;
  }

  // ---------- panel pilih benih ----------
  const PNL = { x: 104, y: 64, w: 432, h: 190 };
  const PCLOSE = { x: PNL.x + PNL.w - 60, y: PNL.y + 5, w: 54, h: 12 };
  const CELL = i => ({ x: PNL.x + 7 + (i % 4) * 106, y: PNL.y + 24 + Math.floor(i / 4) * 74, w: 100, h: 68 });
  let picker = null, puffs = [], gains = [];
  const say = (text, secs = 2.5) => { note = text; noteT = secs; };
  function hotRect(g, r, thick = 1) { const c = '#ffd95a'; for (let i = 0; i < thick; i++) { px(g, r.x + i, r.y + i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + r.h - 1 - i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + i, 1, r.h - i * 2, c); px(g, r.x + r.w - 1 - i, r.y + i, 1, r.h - i * 2, c); } }
  function drawPicker(g) {
    alpha(g, 0.5, () => px(g, 0, 0, W, H, '#0e0a0c'));
    px(g, PNL.x, PNL.y + 3, PNL.w, PNL.h, '#1c1519'); px(g, PNL.x, PNL.y, PNL.w, PNL.h, '#2a1a12'); px(g, PNL.x + 2, PNL.y + 2, PNL.w - 4, PNL.h - 4, '#f2e7cd'); px(g, PNL.x + 2, PNL.y + 2, PNL.w - 4, 1, '#fffaf0');
    px(g, PNL.x + 2, PNL.y + 2, PNL.w - 4, 18, '#2f6b4f'); px(g, PNL.x + 2, PNL.y + 2, PNL.w - 4, 1, '#4f9a72'); px(g, PNL.x + 2, PNL.y + 19, PNL.w - 4, 1, '#1f4a36');
    txt(g, 'TANAM DI SLOT ' + (picker.slot + 1), PNL.x + 10, PNL.y + 8, '#f6e8c4');
    const hc = inRect(PCLOSE, mouse[0], mouse[1]);
    px(g, PCLOSE.x, PCLOSE.y, PCLOSE.w, PCLOSE.h, '#1c1519'); px(g, PCLOSE.x + 1, PCLOSE.y + 1, PCLOSE.w - 2, PCLOSE.h - 2, hc ? '#e8b64c' : '#587a6d'); txtC(g, 'BATAL', PCLOSE.x + PCLOSE.w / 2, PCLOSE.y + 4, hc ? '#2a1a17' : '#fff6e2');
    SEEDS.forEach((sd, i) => {
      const r = CELL(i), n = shop.seedCount(sd.id), has = n > 0, hot = has && inRect(r, mouse[0], mouse[1]);
      px(g, r.x, r.y, r.w, r.h, '#2a1a12'); px(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, has ? '#fbf7e8' : '#cfc6ae');
      px(g, r.x + 1, r.y + 1, r.w - 2, 3, has ? sd.color : '#a8a08c');
      g.globalAlpha = has ? 1 : 0.35; g.drawImage(icon(sd.id), r.x + 26, r.y + 7); g.globalAlpha = 1;
      txtC(g, sd.name, r.x + r.w / 2, r.y + 46, has ? '#3a2214' : '#8a7660');
      txtC(g, has ? 'STOK ' + n : 'STOK HABIS', r.x + r.w / 2, r.y + 57, has ? '#3f6b4f' : '#8a7660');
      if (hot) hotRect(g, r, 2);
    });
    txtC(g, 'KETUK BENIH UNTUK MENANAM. SATU KANTONG (ISI 3 BIBIT) UNTUK SATU SLOT', 320, PNL.y + PNL.h - 14, '#8a7660');
  }
  function plantAt(s, id) {
    if (!shop.plantSeed(lot, s, id)) { sfx('deny'); return false; }
    sfx('softPlace'); puffs.push({ x: SLOTS[s].cx, y: SLOTS[s].cy, t: 0 });
    say(seedOf(id).name + ' DITANAM DI SLOT ' + (s + 1), 2.8);
    return true;
  }
  // panen: hasil masuk freezer; tidak muat semua -> sisanya tetap di slot (p.left)
  function harvestAt(s) {
    const p = shop.farmPlant(lot, s), sd = p && seedOf(p.id), r = shop.harvestPlant(lot, s);
    if (!r.ok) {
      sfx('deny');
      if (r.why === 'stack') say('STOK ' + sd.name + ' PENUH, MAKS ' + r.cap + '. PAKAI DULU', 3.2);
      else if (r.why === 'slot') say('FREEZER PENUH. TIDAK ADA SLOT UNTUK ' + sd.name, 3.2);
      return false;
    }
    sfx('softPlace'); sfx('ticket');
    puffs.push({ x: SLOTS[s].cx, y: SLOTS[s].cy, t: 0 }); gains.push({ x: SLOTS[s].cx, y: SLOTS[s].cy, id: r.id, n: r.got, t: 0 });
    say(r.left > 0 ? 'PANEN ' + sd.name + ' +' + r.got + '. SISA ' + r.left + ' MENUNGGU DI KEBUN' : 'PANEN ' + sd.name + ' +' + r.got + '. MASUK FREEZER', 3.2);
    return true;
  }
  function pickerDown(x, y) {
    if (inRect(PCLOSE, x, y)) { sfx('uiClose'); picker = null; return; }
    const i = SEEDS.findIndex((_, k) => inRect(CELL(k), x, y));
    if (i >= 0) { if (shop.seedCount(SEEDS[i].id) < 1) { say('BENIH ' + SEEDS[i].name + ' HABIS. BELI DI TOKO BIBIT'); sfx('deny'); return; } if (plantAt(picker.slot, SEEDS[i].id)) picker = null; return; }
    if (!inRect(PNL, x, y)) { sfx('uiClose'); picker = null; }
  }

  // ---------- gerak tiap frame ----------
  function hotSlot(g, s) {
    const ph = Math.floor(t * 8);
    for (let a = 0; a < 120; a++) {
      const ang = a / 120 * Math.PI * 2, x = Math.round(s.cx + Math.cos(ang) * (s.a + 3)), y = Math.round(s.cy + Math.sin(ang) * (s.b + 3));
      if (((a + ph) >> 1) % 3 < 2) px(g, x, y, 1, 1, '#ffd95a');
    }
  }
  function tag(g, label, cx, y, hot) {
    const w = textW(label) + 12; px(g, cx - w / 2, y, w, 12, C.ink); px(g, cx - w / 2 + 1, y + 1, w - 2, 10, hot ? C.yellow : C.white); txtC(g, label, cx, y + 4, C.ink);
    for (let i = 0; i < 4; i++) px(g, cx - 3 + i, y + 12 + i, 7 - i * 2, 1, C.ink);
  }

  // papan panah kayu: terang kalau lahan sebelah milikmu, abu-abu bergembok kalau belum dibeli
  function arrow(g, d) {
    const r = ARROW[d], j = nbr(d), ok = owned[j], hot = inRect(r, mouse[0], mouse[1]), bob = Math.round(Math.sin(t * 4 + (d > 0 ? 1 : 0)) * 1.5) * -d;
    const x = r.x + bob, y = r.y, dark = ok ? '#2a1a12' : '#2a2a2e', face = !ok ? '#8a8478' : hot ? '#e8b64c' : '#b98a58', lite = !ok ? '#a8a296' : hot ? '#f6dc8a' : '#d6a574';
    g.globalAlpha = 0.3; px(g, x + 2, y + r.h, r.w, 3, '#101a14'); g.globalAlpha = 1;
    px(g, x, y, r.w, r.h, dark); px(g, x + 2, y + 2, r.w - 4, r.h - 4, face); px(g, x + 2, y + 2, r.w - 4, 1, lite);
    for (let i = 0; i < 6; i++) { const w = 2 + i * 2; px(g, d < 0 ? x + 6 + (10 - w) : x + 6, y + 6 + i, w, 1, dark); px(g, d < 0 ? x + 6 + (10 - w) : x + 6, y + 6 + 10 - i, w, 1, dark); }
    px(g, d < 0 ? x + 12 : x + 6, y + 11, 10, 1, dark);
    if (!ok) { px(g, x + 10, y + 20, 8, 7, '#1c1519'); px(g, x + 11, y + 21, 6, 5, '#d8d0b0'); px(g, x + 11, y + 17, 1, 4, '#1c1519'); px(g, x + 16, y + 17, 1, 4, '#1c1519'); px(g, x + 12, y + 16, 4, 1, '#1c1519'); }
    txtC(g, NAMES[j], x + r.w / 2, y + r.h - 9, ok ? '#3a2214' : '#3a3a3e');
  }

  return {
    // buka kebun nomor i (0 kiri, 1 tengah, 2 kanan)
    enter(i) {
      if (typeof i === 'number') lot = i;
      T = 0; noteT = 0; slide = null; owned = readOwned(); picker = null; puffs = []; gains = [];
      if (!base) { base = layer(W, H, paint); lights = World.extractLights(base); }
      sardi.arrive(lot);
    },
    lot: () => lot,
    move(x, y) { mouse = [x, y]; sardi.move(x, y); },
    clickable: (x, y) => sardi.talking() ? sardi.clickable(x, y, lot) : picker ? (inRect(PCLOSE, x, y) || SEEDS.some((_, k) => shop.seedCount(SEEDS[k].id) > 0 && inRect(CELL(k), x, y))) : !slide && (inRect(BACK, x, y) || inRect(GATE, x, y) || slotAt(x, y) >= 0 || arrowAt(x, y) !== 0 || sardi.hit(x, y, lot)),
    key(k) { if (sardi.talking()) return; if (picker) { if (k === 'Escape') picker = null; return; } if (k === 'ArrowLeft') goSide(-1); else if (k === 'ArrowRight') goSide(1); },
    down(x, y) {
      mouse = [x, y];
      if (slide) return;
      if (picker) { pickerDown(x, y); return; }
      if (sardi.down(x, y, lot)) return;
      const ar = arrowAt(x, y);
      if (ar) { goSide(ar); return; }
      if (inRect(BACK, x, y) || inRect(GATE, x, y)) { sfx('uiTap'); onLeave(); return; }
      const i = slotAt(x, y);
      if (i >= 0) {
        const p = shop.farmPlant(lot, i);
        if (p) { if (growth(p).stg === 3) harvestAt(i); else { say(plantLabel(p)); sfx('uiTap'); } }
        else if (!SEEDS.some(sd => shop.seedCount(sd.id) > 0)) { say('BELUM PUNYA BENIH. BELI DI TOKO BIBIT, PASAR BESAR', 3); sfx('deny'); }
        else { picker = { slot: i }; sfx('uiOpen'); }
      }
    },
    update(dt) {
      t += dt; T += dt; noteT = Math.max(0, noteT - dt); owned = readOwned(); sardi.update(dt);
      puffs.forEach(f => { f.t += dt; }); puffs = puffs.filter(f => f.t < 0.7);
      gains.forEach(f => { f.t += dt; }); gains = gains.filter(f => f.t < 1.3);
      if (slide) { slide.k += dt / SLIDE; if (slide.k >= 1) { lot = slide.to; slide = null; T = 0; } }
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      if (!base) this.enter();
      const lit = World.litStreet(base);
      if (slide) { const e = sm(clamp(slide.k)), off = Math.round(-slide.d * W * e); g.drawImage(lit, off, 0); g.drawImage(lit, off + slide.d * W, 0); g.drawImage(plantLit(slide.from), off, 0); g.drawImage(plantLit(slide.to), off + slide.d * W, 0); }
      else { g.drawImage(lit, 0, 0); g.drawImage(plantLit(lot), 0, 0); }
      World.drawLights(g, lights);
      if (World.wet > 0.02) { g.globalAlpha = World.wet * 0.2; px(g, 0, SOIL.y0, W, SOIL.y1 - SOIL.y0, '#1c1410'); g.globalAlpha = 1; }
      World.drawRain(g, 0, 0, W, H, 1.1);
      World.drawAtmosphere(g, 0, 0, W, H);
      sardi.drawFigure(g, lot, !!slide);
      // sorot slot dan gerbang
      const hs = slide ? -1 : slotAt(mouse[0], mouse[1]), hg = !slide && inRect(GATE, mouse[0], mouse[1]);
      if (!slide && !picker) SLOTS.forEach(s => { const p = shop.farmPlant(lot, s.i); if (p && growth(p).stg === 3) { const k = (t * 1.6 + s.i * 0.37) % 1; if (k < 0.5) { const x = s.cx + 10 + Math.round(Math.sin(s.i * 2.3) * 6), y = s.cy - 20 - Math.round(k * 8), c = '#fff2a8'; px(g, x, y - 1, 1, 3, c); px(g, x - 1, y, 3, 1, c); } } });
      puffs.forEach(f => { const k = f.t / 0.7; for (let a = 0; a < 9; a++) { const ang = a / 9 * Math.PI * 2 + 0.4, r = 4 + k * 16; alpha(g, 1 - k, () => px(g, f.x + Math.cos(ang) * r, f.y - 2 + Math.sin(ang) * r * 0.5 - Math.sin(k * Math.PI) * 8, 2, 2, a % 2 ? '#8a6844' : '#5d4228')); } });
      gains.forEach(f => { const k = f.t / 1.3, y = f.y - 34 - Math.round(sm(k) * 34); alpha(g, k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3, () => { g.drawImage(icon(f.id), f.x - 34, y - 17); txt(g, '+' + f.n, f.x + 16, y - 3, '#fff2a8'); }); });
      if (hs >= 0 && !picker) hotSlot(g, SLOTS[hs]);
      if (hs >= 0 && !picker) { const p = shop.farmPlant(lot, hs); if (p) tag(g, plantLabel(p), SLOTS[hs].cx, SLOTS[hs].cy - 52, true); }
      if (!slide) { tag(g, 'PULANG', GATE.x + GATE.w / 2, 306 + Math.round(Math.sin(t * 4) * 2), hg); [-1, 1].forEach(d => { if (nbr(d) >= 0) arrow(g, d); }); }
      if (hg) { const c = '#ffd95a'; px(g, GATE.x, GATE.y, GATE.w, 1, c); px(g, GATE.x, GATE.y, 1, GATE.h, c); px(g, GATE.x + GATE.w - 1, GATE.y, 1, GATE.h, c); }
      // papan nama kebun
      const shown = slide && slide.k > 0.5 ? slide.to : lot, label = 'KEBUN ' + NAMES[shown], w = textW(label) + 16;
      hudPlate(g, 320 - w / 2, 5, w, 13, false);
      txtC(g, label, 320, 9, '#ffe9bd');
      if (noteT > 0) { const nw = textW(note) + 16; alpha(g, clamp(noteT * 2), () => { px(g, 320 - nw / 2, 336, nw, 15, '#1c1519'); txtC(g, note, 320, 341, '#ffe9bd'); }); }
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< DESA', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      if (picker) drawPicker(g);
      sardi.drawTalk(g);
    },
    sardi: () => sardi,
  };
}

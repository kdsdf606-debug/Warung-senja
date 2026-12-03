// Kulkas sayur dan buah di bawah meja racik (menggantikan rak kayu).
// Isinya ditata seperti kulkas sungguhan: keranjang cabai, bawang lepas, kantong jaring bawang putih,
// mangkuk kaca tomat, tandan pisang, peti mangga, kantong kertas jeruk yang tumpah, nanas berdiri,
// dan dua laci crisper. Jumlah bahan yang terlihat ikut stok, jadi kulkas terasa makin kosong saat stok habis.

STORES.fresh.title = 'KULKAS SAYUR DAN BUAH';
STORES.fresh.ink = '#1f4a44';
STORES.fresh.hint = '#3d6a63';

// Posisi tiap bahan (relatif ke panel). base = garis tempat bahan diletakkan.
const FRIDGE_CELLS = [
  // Rak kaca atas
  { type: 'chili', x: 14, y: 34, w: 84, h: 64, cx: 54, base: 96, tag: [14, 98], paper: '#f4efe2' },
  { type: 'shallot', x: 100, y: 40, w: 82, h: 58, cx: 140, base: 96, tag: [100, 100], paper: '#e9d3a6' },
  { type: 'bawangputih', x: 184, y: 30, w: 80, h: 68, cx: 224, base: 96, tag: [190, 98], paper: '#f4efe2' },
  { type: 'tomat', x: 266, y: 38, w: 110, h: 60, cx: 316, base: 96, tag: [292, 100], paper: '#d8efe3' },
  // Rak kaca tengah
  { type: 'banana', x: 14, y: 104, w: 96, h: 52, cx: 60, base: 154, tag: [20, 156], paper: '#e9d3a6' },
  { type: 'mangga', x: 112, y: 104, w: 84, h: 52, cx: 154, base: 154, tag: [126, 158], paper: '#f4efe2' },
  { type: 'jeruk', x: 198, y: 106, w: 88, h: 50, cx: 236, base: 154, tag: [210, 156], paper: '#d8efe3' },
  { type: 'nanas', x: 288, y: 96, w: 88, h: 60, cx: 330, base: 154, tag: [298, 158], paper: '#e9d3a6' },
  // Laci crisper
  { type: 'wortel', x: 14, y: 166, w: 88, h: 50, cx: 58, base: 205, tag: [22, 203], paper: '#f4efe2', drawer: 0 },
  { type: 'kol', x: 104, y: 166, w: 88, h: 50, cx: 148, base: 205, tag: [122, 205], paper: '#e9d3a6', drawer: 0 },
  { type: 'kentang', x: 196, y: 166, w: 88, h: 50, cx: 240, base: 205, tag: [204, 205], paper: '#d8efe3', drawer: 1 },
  { type: 'terong', x: 286, y: 166, w: 88, h: 50, cx: 330, base: 205, tag: [300, 203], paper: '#f4efe2', drawer: 1 },
  // Rak telur di pintu kulkas.
  { type: 'egg', x: 386, y: 90, w: 98, h: 50, cx: 435, base: 132, tag: [400, 138], paper: '#fbf6e8', door: true },
];
STORES.fresh.cells = FRIDGE_CELLS;
STORE_NAMES.egg = 'TELUR';
STORE_OF.egg = 'fresh';
// Wadah telur: 2 baris x 5 lubang, baris belakang sedikit lebih tinggi.
const EGG_CUPS = [0, 1, 2, 3, 4].flatMap(i => [[i * 17 - 34, -14], [i * 17 - 34 + 4, -4]]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);

// Tumpukan tiap bahan: [geser x, geser y dari base, cermin]. Urutan = urutan gambar (belakang ke depan).
const FRIDGE_PILES = {
  chili: [[-12, -22, 0], [9, -24, 1], [-1, -28, 0], [13, -19, 1], [-15, -18, 0], [3, -32, 1]],
  shallot: [[-17, -9, 0], [1, -10, 1], [19, -8, 0], [-9, -2, 1], [10, -1, 0], [27, -2, 1], [-1, -16, 0]],
  bawangputih: [[-11, -8, 0], [1, -10, 1], [12, -7, 0], [-6, -16, 1], [6, -16, 0], [0, -22, 1]],
  tomat: [[-22, -11, 0], [-5, -12, 1], [12, -11, 0], [-13, -19, 1], [4, -20, 0], [-4, -27, 1], [44, -8, 0]],
  banana: [[0, -6, 0], [2, -12, 1], [-3, -18, 0], [1, -24, 1]],
  mangga: [[-18, -14, 0], [3, -15, 1], [21, -14, 0], [-8, -21, 1], [12, -21, 0]],
  jeruk: [[-6, -9, 0], [8, -8, 1], [2, -15, 0], [20, -6, 1], [32, -5, 0], [14, -14, 1]],
  nanas: [[-18, -17, 0], [17, -16, 1], [0, -13, 0]],
  wortel: [[0, -5, 0], [4, -10, 0], [-3, -15, 0], [2, -20, 0], [-1, -25, 0], [5, -29, 0]],
  kol: [[-15, -13, 0], [15, -12, 1], [0, -21, 0]],
  kentang: [[-21, -8, 0], [0, -9, 1], [20, -8, 0], [-10, -16, 1], [11, -16, 0], [0, -23, 1], [-29, -4, 0]],
  terong: [[0, -6, 0], [3, -11, 1], [-3, -16, 0], [2, -21, 1]],
};

function fridgeGradient(g, x, y, w, h, colors) { for (let i = 0; i < h; i++) px(g, x, y + i, w, 1, pick(colors, i / h)); }

// Latar kulkas (digambar sekali): badan enamel, dinding dalam, lampu, rak kaca, laci, dan isi pintu.
function paintFridgePanel(g) {
  const { w, h } = STORE_PANEL;
  // Badan enamel hijau mint dengan sudut membulat.
  px(g, 2, 0, w - 4, h, '#1d2a2a'); px(g, 0, 2, w, h - 4, '#1d2a2a');
  px(g, 3, 1, w - 6, h - 2, '#cfe4da'); px(g, 1, 3, w - 2, h - 6, '#cfe4da');
  px(g, 3, 1, w - 6, 1, '#f3fbf6'); px(g, 3, h - 3, w - 6, 2, '#a4c3b6');
  // Ruang dalam utama.
  const ix = 8, iy = 24, iw = 372, ih = h - 30;
  px(g, ix - 2, iy - 2, iw + 4, ih + 4, '#8fb0a6');
  fridgeGradient(g, ix, iy, iw, ih, ['#f4fbfa', '#e3f2f0', '#d2e8e6', '#c3dedb']);
  for (let x = ix + 18; x < ix + iw; x += 24) { px(g, x, iy + 8, 1, ih - 12, 'rgba(160,200,200,.35)'); px(g, x + 1, iy + 8, 1, ih - 12, 'rgba(255,255,255,.4)'); }
  // Lampu LED di atas.
  px(g, ix + 120, iy, 132, 3, '#ffffff'); px(g, ix + 118, iy + 3, 136, 1, '#cfeff0');
  for (let i = 0; i < 18; i++) { g.globalAlpha = 0.18 - i * 0.009; px(g, ix + 110 - i * 3, iy + 4 + i, 152 + i * 6, 1, '#ffffff'); }
  g.globalAlpha = 1;
  // Embun beku di sudut.
  for (let i = 0; i < 70; i++) {
    const side = i % 2, k = noise(i, 31) ** 2;
    px(g, side ? ix + iw - 2 - k * 30 : ix + k * 30, iy + noise(33, i) * ih, 2, 1, 'rgba(255,255,255,.7)');
  }
  // Rak kaca: permukaan bening, tepi depan, bayangan di bawahnya.
  [98, 156].forEach(y => {
    g.globalAlpha = 0.18; px(g, ix, y + 4, iw, 6, '#2f4f4f'); g.globalAlpha = 1;
    g.globalAlpha = 0.55; px(g, ix, y - 3, iw, 3, '#e9fbff'); g.globalAlpha = 1;
    px(g, ix, y, iw, 3, '#9cc7c9'); px(g, ix, y, iw, 1, '#f6ffff'); px(g, ix, y + 3, iw, 1, '#5f8c8d');
    [ix + 1, ix + iw - 5].forEach(x => { px(g, x, y - 1, 4, 6, '#7fa7a3'); px(g, x + 1, y, 2, 4, '#c7e2dd'); });
  });
  // Laci crisper: dinding belakang dan dasar (bagian depan bening digambar di atas isi).
  [[ix + 4, 182], [ix + 188, 182]].forEach(([x]) => {
    px(g, x, 164, 180, 48, '#a9cbbf'); px(g, x + 2, 166, 176, 44, '#cfe8dc');
    px(g, x + 2, 206, 176, 4, '#b5d6c8');
    for (let i = 0; i < 6; i++) px(g, x + 10 + i * 28, 168, 1, 36, 'rgba(255,255,255,.35)');
  });
  // Pintu terbuka di kanan: lapisan dalam, karet, dan rak pintu berisi botol (hiasan).
  const dx = 386, dw = w - dx - 6;
  px(g, dx - 2, 4, dw + 4, h - 8, '#6f8c86'); fridgeGradient(g, dx, 6, dw, h - 12, ['#eef5f3', '#dfeae8', '#cfdfdc']);
  px(g, dx, 6, 3, h - 12, '#3d4f4c'); px(g, dx + dw - 3, 6, 3, h - 12, '#3d4f4c');
  [[34, 'bottles'], [100, 'eggs'], [168, 'jars']].forEach(([y, kind]) => {
    if (kind === 'bottles') {
      [[dx + 18, '#9fd6e8', 30], [dx + 36, '#e8c46a', 26], [dx + 54, '#5a2e2a', 28], [dx + 72, '#bfe6c4', 24], [dx + 88, '#9fd6e8', 30]].forEach(([x, c, hh]) => {
        px(g, x - 5, y + 30 - hh, 10, hh, '#2a3434'); px(g, x - 4, y + 31 - hh, 8, hh - 2, c); px(g, x - 2, y + 24 - hh, 4, 7, '#2a3434'); px(g, x - 1, y + 24 - hh, 2, 6, '#d9e3e0');
        px(g, x - 3, y + 33 - hh, 1, hh - 6, 'rgba(255,255,255,.55)');
      });
    } else if (kind === 'eggs') {
      // Isi telur digambar tiap frame (ikut stok), di sini hanya alasnya.
    } else {
      px(g, dx + 14, y - 4, 26, 32, '#2a3434'); px(g, dx + 15, y - 3, 24, 30, '#f3f1ea'); px(g, dx + 15, y - 3, 24, 8, '#4f8fbf'); px(g, dx + 18, y + 8, 18, 6, '#4f8fbf');
      px(g, dx + 50, y + 4, 22, 24, '#2a3434'); px(g, dx + 51, y + 5, 20, 22, '#c9563a'); px(g, dx + 50, y, 22, 5, '#c9a55a'); px(g, dx + 54, y + 12, 14, 7, '#f3e6c8');
      px(g, dx + 80, y + 8, 16, 20, '#2a3434'); px(g, dx + 81, y + 9, 14, 18, '#8ab65a'); px(g, dx + 80, y + 4, 16, 5, '#c9a55a');
    }
    // Rak pintu bening.
    g.globalAlpha = 0.35; px(g, dx + 6, y + 22, dw - 12, 12, '#bfe3e6'); g.globalAlpha = 1;
    px(g, dx + 6, y + 22, dw - 12, 1, '#f6ffff'); px(g, dx + 6, y + 33, dw - 12, 1, '#6f9c9a');
  });
  px(g, dx + dw - 12, 90, 4, 46, '#9aa5a3'); px(g, dx + dw - 11, 91, 2, 44, '#f4f8f7');
}

// Wadah di belakang isi.
function fridgeBack(g, c) {
  const { cx, base } = c;
  if (c.type === 'chili') { ell(g, cx, base - 14, 34, 9, '#5d3b1e'); ell(g, cx, base - 14, 31, 7, '#3a2412'); }
  if (c.type === 'bawangputih') { g.globalAlpha = 0.35; ell(g, c.cx, c.base - 12, 22, 14, '#9fb4b0'); g.globalAlpha = 1; }
  if (c.type === 'tomat') { g.globalAlpha = 0.45; ell(g, cx - 4, base - 15, 36, 9, '#e9fbff'); g.globalAlpha = 1; }
  if (c.type === 'mangga') { px(g, cx - 34, base - 22, 68, 4, '#6b4631'); px(g, cx - 34, base - 22, 68, 1, '#a97c52'); }
  if (c.type === 'jeruk') {
    poly(g, [[cx - 40, base - 2], [cx - 36, base - 26], [cx - 6, base - 22], [cx - 4, base - 2]], '#8a6a3e');
    poly(g, [[cx - 38, base - 3], [cx - 34, base - 24], [cx - 8, base - 21], [cx - 7, base - 3]], '#c9a06a');
    for (let i = 0; i < 4; i++) px(g, cx - 34 + i * 7, base - 20 + i, 1, 15, '#b48a55');
    ell(g, cx - 6, base - 12, 5, 10, '#6b4e2c');
  }
}
// Wadah di depan isi.
function fridgeFront(g, c, n) {
  const { cx, base } = c;
  if (c.type === 'chili') {
    poly(g, [[cx - 34, base - 14], [cx + 34, base - 14], [cx + 28, base], [cx - 28, base]], '#7a4e26');
    for (let y = base - 12; y < base; y += 3) px(g, cx - 32 + (base - y) * 0.2, y, 64 - (base - y) * 0.4, 1, '#a9763e');
    for (let x = cx - 28; x < cx + 30; x += 6) px(g, x, base - 13, 2, 13, '#5d3b1e');
    px(g, cx - 34, base - 15, 68, 2, '#c08a4c');
  }
  if (c.type === 'bawangputih') {
    // Jaring merah dengan simpul di atas.
    const top = base - (n ? 30 : 10), half = n ? 21 : 14;
    g.globalAlpha = 0.75;
    for (let i = -half; i <= half; i += 9) curve(g, cx + i, base - 2, cx + i * 1.05, base - 18, cx + i * 0.15, top + 2, '#c03a2e', 1);
    for (let y = base - 6; y > top + 6; y -= 8) { const k = (base - y) / (base - top), ww = half * 2 * Math.sqrt(1 - k * k * 0.85); px(g, cx - ww / 2, y, ww, 1, '#c03a2e'); }
    g.globalAlpha = 1;
    px(g, cx - 3, top - 3, 6, 4, '#8f2a22'); px(g, cx - 2, top - 3, 4, 2, '#e05a48');
  }
  if (c.type === 'tomat') {
    g.globalAlpha = 0.3; ell(g, cx - 4, base - 8, 36, 10, '#bfe7ee'); g.globalAlpha = 1;
    curve(g, cx - 38, base - 15, cx - 4, base + 2, cx + 30, base - 15, '#e9fbff', 1);
    px(g, cx - 28, base - 12, 8, 1, '#ffffff');
  }
  if (c.type === 'mangga') {
    px(g, cx - 36, base - 12, 72, 12, '#3d2815');
    [base - 11, base - 6].forEach(y => { px(g, cx - 35, y, 70, 4, '#a97c52'); px(g, cx - 35, y, 70, 1, '#d7ad7a'); });
    px(g, cx - 36, base - 13, 3, 13, '#6b4631'); px(g, cx + 33, base - 13, 3, 13, '#6b4631');
  }
  if (c.type === 'banana' && n) { px(g, cx - 34, base - 14 - Math.min(n, 4) * 3, 5, 8 + Math.min(n, 4) * 3, '#5d4a2a'); px(g, cx - 33, base - 13 - Math.min(n, 4) * 3, 2, 6 + Math.min(n, 4) * 3, '#8a7040'); }
  if (c.type === 'wortel' && n) { const hh = 6 + Math.min(n, 6) * 4; px(g, cx - 8, base - 8 - Math.min(n, 6) * 4, 4, hh, '#7a3b2a'); px(g, cx - 7, base - 8 - Math.min(n, 6) * 4, 2, hh, '#c9563a'); }
}

// Wadah telur di pintu: lubang kosong terlihat saat telur berkurang.
function drawEggTray(g, cx, base, n, hot) {
  const lift = hot ? 2 : 0, shown = Math.min(n, EGG_CUPS.length);
  if (hot) { g.globalAlpha = 0.25; ell(g, cx, base - 12, 50, 16, '#fff6c8'); g.globalAlpha = 1; }
  // Alas wadah telur (karton).
  px(g, cx - 46, base - 22, 92, 22, '#8a7a62'); px(g, cx - 45, base - 21, 90, 20, '#d8ccb6'); px(g, cx - 45, base - 21, 90, 1, '#f1e9da');
  for (let i = 0; i < 6; i++) px(g, cx - 42 + i * 17, base - 20, 1, 18, '#c2b49b');
  // Telur diisi dari depan kiri; urutan gambar tetap belakang ke depan.
  const fillOrder = EGG_CUPS.map((c, i) => i).sort((a, b) => EGG_CUPS[b][1] - EGG_CUPS[a][1] || EGG_CUPS[a][0] - EGG_CUPS[b][0]);
  const filled = new Set(fillOrder.slice(0, shown));
  EGG_CUPS.forEach(([a, b], i) => {
    const x = cx + a, y = base + b;
    ell(g, x, y + 1, 7, 3, '#9d8e76'); ell(g, x, y, 6, 2, '#b8aa90');
    if (!filled.has(i)) return;
    const tone = noise(i, 17) > 0.6 ? ['#b9906a', '#e6c39a', '#f6e2c4'] : ['#c9b9a2', '#f4ead8', '#fffaf2'];
    ell(g, x, y - 5 - lift, 6, 8, '#6d5a44'); ell(g, x, y - 5 - lift, 5, 7, tone[0]); ell(g, x - 1, y - 6 - lift, 4, 6, tone[1]); px(g, x - 3, y - 10 - lift, 2, 2, tone[2]);
  });
  // Bibir rak pintu yang bening di depan telur.
  g.globalAlpha = 0.3; px(g, cx - 48, base - 6, 96, 9, '#bfe3e6'); g.globalAlpha = 1;
  px(g, cx - 48, base - 6, 96, 1, '#f6ffff'); px(g, cx - 48, base + 2, 96, 1, '#6f9c9a');
}
// Isi kulkas per frame: tumpukan sesuai stok, sorotan saat disentuh, laci bening, dan label.
function drawFridgeItems(g, ox, oy, stockOf, hot, t) {
  const drawFood1 = (type, x, y, flip) => {
    if (!flip) { paintWhole(g, type, x, y); return; }
    g.save(); g.translate(x, 0); g.scale(-1, 1); paintWhole(g, type, 0, y); g.restore();
  };
  FRIDGE_CELLS.forEach(c0 => {
    if (c0.type === 'egg') { drawEggTray(g, ox + c0.cx, oy + c0.base, stockOf('egg'), hot && hot.type === 'egg'); return; }
    const c = { ...c0, cx: ox + c0.cx, base: oy + c0.base }, n = stockOf(c.type), spots = FRIDGE_PILES[c.type], shown = Math.min(n, spots.length);
    const lift = hot && hot.type === c.type ? 2 : 0;
    if (lift) { g.globalAlpha = 0.22; ell(g, c.cx, c.base - 16, c0.w / 2, 18, '#fff6c8'); g.globalAlpha = 1; }
    g.save(); g.translate(0, -lift);
    fridgeBack(g, c);
    g.globalAlpha = 0.22; ell(g, c.cx, c.base - 1, c0.w / 2 - 6, 3, '#20302f'); g.globalAlpha = 1;
    // Nanas berdiri: titik tengahnya di tengah badan.
    const lift2 = c.type === 'nanas' ? -2 : 0;
    for (let i = 0; i < shown; i++) { const [a, b, f] = spots[i]; drawFood1(c.type, Math.round(c.cx + a), Math.round(c.base + b + lift2), f); }
    fridgeFront(g, c, shown);
    g.restore();
  });
  // Bagian depan laci crisper yang bening (menutupi bagian bawah isi).
  [[ox + 12, 0], [ox + 196, 1]].forEach(([x]) => {
    const y = oy + 186;
    g.globalAlpha = 0.32; px(g, x, y, 180, 26, '#9fd0c0'); g.globalAlpha = 1;
    px(g, x, y, 180, 1, '#f2fffa'); px(g, x, y + 25, 180, 2, '#6f9c8c');
    px(g, x, y, 2, 26, '#7fae9e'); px(g, x + 178, y, 2, 26, '#7fae9e');
    px(g, x + 70, y + 3, 40, 4, '#5f8c7c'); px(g, x + 71, y + 3, 38, 2, '#cfeee2');
    g.globalAlpha = 0.5; px(g, x + 8, y + 4, 30, 1, '#ffffff'); px(g, x + 8, y + 6, 18, 1, '#ffffff'); g.globalAlpha = 1;
  });
  // Uap dingin tipis yang mengalir pelan.
  for (let i = 0; i < 10; i++) {
    const k = ((t * 0.05 + noise(i, 71)) % 1), x = ox + 14 + noise(73, i) * 350, y = oy + 30 + k * 170;
    g.globalAlpha = 0.18 * Math.sin(k * Math.PI); px(g, x, y, 6 + (i % 3) * 3, 1, '#ffffff'); g.globalAlpha = 1;
  }
  // Label kertas di tepi rak, tidak seragam: warna, posisi, dan tinggi berbeda.
  FRIDGE_CELLS.forEach(c => {
    const n = stockOf(c.type), name = STORE_NAMES[c.type], count = n ? 'X' + n : 'HABIS', on = hot && hot.type === c.type;
    const tw = textW(name) + textW(count) + 12, x = ox + c.tag[0], y = oy + c.tag[1];
    px(g, x + 1, y + 1, tw, 9, 'rgba(20,30,30,.35)');
    px(g, x, y, tw, 9, on ? '#ffe2a6' : c.paper); px(g, x, y, tw, 1, '#ffffff');
    px(g, x + 2, y + 2, 1, 1, '#c03a2e');
    txt(g, name, x + 5, y + 2, '#2f3f3c');
    txt(g, count, x + tw - textW(count) - 3, y + 2, n ? '#2f6b4f' : '#c03a2e');
  });
}

// Pintu kulkas sayur di bawah meja: enamel mint, jendela berembun, gagang krom, catatan bermagnet.
function paintFridgeDoor(g, b) {
  px(g, b.x - 2, b.y - 1, b.w + 4, b.h + 2, '#14201e');
  fridgeGradient(g, b.x, b.y, b.w, b.h, ['#d4ebe1', '#c3e0d4', '#b2d4c6', '#a2c8b9']);
  px(g, b.x, b.y, b.w, 1, '#f4fffa'); px(g, b.x, b.y + b.h - 2, b.w, 2, '#6f9a8a');
  // Jendela berembun berisi sayur dan buah.
  const wx = b.x + 72, wy = b.y + 8;
  px(g, wx - 1, wy - 1, 162, 36, '#2f4a44');
  fridgeGradient(g, wx, wy, 160, 34, ['#eefbf8', '#d6f0ea', '#b9e0d8']);
  [[22, 'tomat', 26], [48, 'wortel', 22], [84, 'kol', 22], [116, 'mangga', 24], [142, 'jeruk', 26]].forEach(([x, type, y]) => { g.save(); g.translate(wx + x, wy + y); g.scale(0.62, 0.62); paintWhole(g, type, 0, 0); g.restore(); });
  px(g, wx, wy + 29, 160, 2, '#9cc7c9');
  for (let i = 0; i < 46; i++) { g.globalAlpha = 0.55; px(g, wx + noise(i, 5) * 158, wy + noise(7, i) ** 1.5 * 30, 1 + (i % 2), 1 + (i % 3 === 0 ? 1 : 0), '#ffffff'); }
  g.globalAlpha = 0.35; px(g, wx + 6, wy + 2, 30, 1, '#ffffff'); px(g, wx + 6, wy + 4, 16, 1, '#ffffff'); g.globalAlpha = 1;
  // Gagang krom panjang.
  px(g, b.x + 247, b.y + 8, 8, 40, '#2a3434'); px(g, b.x + 248, b.y + 9, 6, 38, '#c9d4d2'); px(g, b.x + 248, b.y + 9, 2, 38, '#ffffff');
  // Catatan kertas dengan magnet bulat.
  px(g, b.x + 13, b.y + 13, 50, 21, 'rgba(20,30,30,.3)');
  px(g, b.x + 12, b.y + 12, 50, 21, '#fbf6e8'); px(g, b.x + 12, b.y + 32, 50, 1, '#b9ad90');
  ell(g, b.x + 37, b.y + 12, 3, 3, '#a8322a'); px(g, b.x + 36, b.y + 10, 1, 1, '#ff9a82');
  txtC(g, 'SAYUR', b.x + 37, b.y + 17, '#46604a'); txtC(g, 'BUAH', b.x + 37, b.y + 24, '#a8561f');
  // Lampu indikator kecil.
  px(g, b.x + 278, b.y + 10, 12, 6, '#1d2a2a'); px(g, b.x + 279, b.y + 11, 4, 4, '#7fe0a8'); px(g, b.x + 284, b.y + 11, 5, 4, '#3f5a52');
}

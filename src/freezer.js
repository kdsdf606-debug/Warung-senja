// Freezer daging di bawah meja racik.
// Atas: daging darat di nampan berbungkus plastik, nampan bertumpuk sesuai stok.
// Bawah: hasil laut di atas hamparan es serut, sebagian tertanam di es.
// Tidak ada hiasan lain: yang terlihat hanya bahan yang memang bisa diambil.

STORES.cold.title = 'FREEZER DAGING';
STORES.cold.ink = '#e6f6fb';
STORES.cold.hint = '#9ccbd8';

const FREEZER_CELLS = [
  { type: 'beef', x: 8, y: 28, w: 96, h: 70, cx: 56, base: 86, tray: 'white', tag: [14, 90], paper: '#f4efe2' },
  { type: 'ayam', x: 104, y: 28, w: 96, h: 70, cx: 152, base: 86, tray: 'blue', tag: [110, 92], paper: '#e3f1f6' },
  { type: 'kambing', x: 200, y: 28, w: 96, h: 70, cx: 248, base: 86, tray: 'black', tag: [206, 90], paper: '#f4efe2' },
  { type: 'bebek', x: 296, y: 28, w: 96, h: 70, cx: 344, base: 86, tray: 'paper', tag: [302, 92], paper: '#efe2c5' },
  { type: 'babi', x: 392, y: 28, w: 96, h: 70, cx: 440, base: 86, tray: 'pink', tag: [400, 90], paper: '#f2dcd6' },
  { type: 'ikan', x: 12, y: 108, w: 116, h: 104, cx: 70, base: 190, tag: [30, 202], paper: '#e3f1f6' },
  { type: 'udang', x: 132, y: 108, w: 116, h: 104, cx: 190, base: 190, tag: [146, 204], paper: '#f4efe2' },
  { type: 'cumi', x: 252, y: 108, w: 116, h: 104, cx: 310, base: 190, tag: [272, 202], paper: '#e3f1f6' },
  { type: 'kepiting', x: 372, y: 108, w: 116, h: 104, cx: 430, base: 190, tag: [384, 204], paper: '#f4efe2' },
];
STORES.cold.cells = FREEZER_CELLS;

// Tumpukan nampan: [geser x, geser y]. Nampan bawah digambar dulu.
const TRAY_STACK = [[0, 0], [4, -8], [-3, -16], [2, -24]];
// Hasil laut di es: [geser x, geser y, cermin], belakang ke depan.
const ICE_PILES = {
  ikan: [[-22, -48, 1], [18, -44, 0], [-2, -33, 1], [-24, -17, 0], [16, -11, 1]],
  udang: [[-32, -46, 0], [2, -50, 1], [30, -42, 0], [-14, -35, 1], [18, -27, 0], [-30, -17, 1], [4, -13, 0], [28, -5, 1]],
  cumi: [[-20, -44, 1], [18, -36, 0], [-6, -23, 1], [22, -10, 0], [-22, -4, 1]],
  kepiting: [[-22, -44, 0], [22, -40, 1], [0, -26, 0], [-24, -8, 1], [20, -4, 0]],
};
const TRAY_COLORS = {
  white: ['#7d8a8e', '#e9eef0', '#ffffff', '#c9d3d6'],
  blue: ['#4f6f86', '#b9d6ea', '#e6f3fb', '#8fb4cc'],
  black: ['#0f1215', '#2b3036', '#4a525a', '#1c2126'],
  paper: ['#7a5a36', '#d9b98a', '#f0dcb8', '#b8935e'],
  pink: ['#7a4d4a', '#e3c3bd', '#f6e6e0', '#b98a84'],
};

function paintFreezerPanel(g) {
  const { w, h } = STORE_PANEL;
  // Badan baja gelap dengan sudut membulat.
  px(g, 2, 0, w - 4, h, '#0d1316'); px(g, 0, 2, w, h - 4, '#0d1316');
  px(g, 3, 1, w - 6, h - 2, '#4d5d64'); px(g, 1, 3, w - 2, h - 6, '#4d5d64');
  px(g, 3, 1, w - 6, 1, '#9fb3ba'); px(g, 3, h - 3, w - 6, 2, '#2c3a40');
  // Ruang dalam: dinding biru es dengan rusuk pendingin.
  const ix = 8, iy = 24, iw = w - 16, ih = h - 30;
  px(g, ix - 2, iy - 2, iw + 4, ih + 4, '#1b2a31');
  for (let i = 0; i < ih; i++) px(g, ix, iy + i, iw, 1, pick(['#2c4a57', '#33566a', '#3b6276', '#2f4f60'], i / ih));
  for (let x = ix + 12; x < ix + iw; x += 20) { px(g, x, iy + 6, 2, 80, '#27424e'); px(g, x + 2, iy + 6, 1, 80, '#5b8597'); }
  // Lampu biru dingin di atas.
  px(g, ix + 40, iy, iw - 80, 2, '#d9f6ff'); px(g, ix + 38, iy + 2, iw - 76, 1, '#7fc8e0');
  for (let i = 0; i < 22; i++) { g.globalAlpha = 0.16 - i * 0.007; px(g, ix + 30 - i * 2, iy + 3 + i, iw - 60 + i * 4, 1, '#bfefff'); }
  g.globalAlpha = 1;
  // Bunga es di sudut atas.
  for (let i = 0; i < 120; i++) {
    const side = i % 2, k = noise(i, 51) ** 2;
    px(g, side ? ix + iw - 2 - k * 46 : ix + k * 46, iy + noise(53, i) ** 2 * 40, 2, 1, 'rgba(235,252,255,.75)');
  }
  // Rak kawat atas: alas nampan.
  const ry = 88;
  g.globalAlpha = 0.3; px(g, ix, ry + 4, iw, 8, '#0b1418'); g.globalAlpha = 1;
  px(g, ix, ry, iw, 3, '#9fb6be'); px(g, ix, ry, iw, 1, '#eaf8fc'); px(g, ix, ry + 3, iw, 1, '#344a52');
  for (let x = ix + 4; x < ix + iw; x += 8) px(g, x, ry - 1, 1, 4, '#c9dde3');
  // Sekat dengan embun beku.
  px(g, ix, 102, iw, 4, '#5f7a84'); px(g, ix, 102, iw, 1, '#cfe8ef');
  for (let i = 0; i < 60; i++) px(g, ix + noise(i, 9) * iw, 101 + noise(11, i) * 3, 2, 1, '#f2fdff');
  // Bak es serut: gundukan es dengan butiran.
  const top = 122, bottom = h - 8;
  px(g, ix, 106, iw, bottom - 106, '#20343d');
  for (let x = ix; x < ix + iw; x++) {
    const hump = Math.round(6 * Math.sin(((x - ix) / iw) * Math.PI * 4) ** 2 + noise(x, 3) * 3);
    for (let y = top - hump; y < bottom; y++) px(g, x, y, 1, 1, pick(['#f4fdff', '#dff4fa', '#c3e6f0', '#a9d6e3'], (y - (top - hump)) / (bottom - top + hump)));
  }
  for (let i = 0; i < 520; i++) {
    const x = ix + noise(i, 61) * iw, y = top - 4 + noise(63, i) * (bottom - top);
    px(g, x, y, 1 + (i % 2), 1, i % 5 ? '#ffffff' : '#8cc3d3');
  }
  px(g, ix, bottom, iw, 2, '#55808f'); px(g, ix, bottom, iw, 1, '#b5dde8');
}

function drawMeatTray(g, kind, type, x, y) {
  const [edge, face, light, side] = TRAY_COLORS[kind];
  if (kind === 'paper') {
    // Kertas pembungkus terbuka.
    poly(g, [[x - 36, y - 3], [x - 26, y - 16], [x + 34, y - 15], [x + 38, y + 1], [x + 24, y + 5], [x - 30, y + 5]], edge);
    poly(g, [[x - 34, y - 3], [x - 25, y - 14], [x + 32, y - 13], [x + 36, y], [x + 23, y + 3], [x - 29, y + 3]], face);
    px(g, x - 22, y - 13, 40, 1, light);
    for (let i = 0; i < 4; i++) px(g, x - 30 + i * 18, y - 2 - i, 6, 1, side);
    paintWhole(g, type, x, y - 6);
    return;
  }
  // Nampan: tepi, muka atas, bibir depan.
  px(g, x - 36, y - 14, 72, 20, edge);
  px(g, x - 35, y - 13, 70, 15, face); px(g, x - 35, y - 13, 70, 1, light);
  px(g, x - 35, y + 2, 70, 3, side);
  px(g, x - 31, y - 10, 62, 10, kind === 'black' ? '#22272c' : side);
  paintWhole(g, type, x, y - 6);
  // Plastik pembungkus: kilap miring.
  g.globalAlpha = 0.28; px(g, x - 35, y - 13, 70, 15, '#e9fbff'); g.globalAlpha = 0.55;
  for (let i = 0; i < 3; i++) { const sx = x - 26 + i * 22; for (let j = 0; j < 9; j++) px(g, sx + j, y - 12 + j, 2, 1, '#ffffff'); }
  g.globalAlpha = 1;
  px(g, x - 35, y - 13, 70, 1, '#ffffff');
}

function drawFreezerItems(g, ox, oy, stockOf, hot, t) {
  const flipDraw = (type, x, y, flip) => {
    if (!flip) { paintWhole(g, type, x, y); return; }
    g.save(); g.translate(x, 0); g.scale(-1, 1); paintWhole(g, type, 0, y); g.restore();
  };
  FREEZER_CELLS.forEach(c0 => {
    const cx = ox + c0.cx, base = oy + c0.base, n = stockOf(c0.type), on = hot && hot.type === c0.type, lift = on ? 2 : 0;
    if (on) { g.globalAlpha = 0.2; ell(g, cx, base - 16, 54, 22, '#dff8ff'); g.globalAlpha = 1; }
    if (c0.tray) {
      const shown = Math.min(n, TRAY_STACK.length);
      if (!shown) {
        // Bekas tempat kosong: bayangan tipis dan butiran es.
        g.globalAlpha = 0.35; px(g, cx - 34, base - 12, 68, 16, '#1b2a31'); g.globalAlpha = 1;
        for (let i = 0; i < 10; i++) px(g, cx - 30 + noise(i, c0.x) * 60, base - 10 + noise(c0.x, i) * 12, 1, 1, '#cfeef7');
      }
      g.globalAlpha = 0.3; ell(g, cx, base + 4, 38, 4, '#081014'); g.globalAlpha = 1;
      for (let i = 0; i < shown; i++) { const [a, b] = TRAY_STACK[i]; drawMeatTray(g, c0.tray, c0.type, cx + a, base + b - lift); }
      return;
    }
    // Hasil laut tertanam di es.
    const spots = ICE_PILES[c0.type], shown = Math.min(n, spots.length);
    if (!shown) { g.globalAlpha = 0.25; ell(g, cx, base - 8, 34, 8, '#6fa6b8'); g.globalAlpha = 1; }
    for (let i = 0; i < shown; i++) {
      const [a, b, f] = spots[i], x = Math.round(cx + a), y = Math.round(base + b - lift);
      g.globalAlpha = 0.25; ell(g, x + 2, y + 5, 20, 3, '#4f8799'); g.globalAlpha = 1;
      flipDraw(c0.type, x, y, f);
    }
    // Es serut di depan: menutupi bagian bawah bahan.
    for (let i = 0; i < 34; i++) {
      const x = cx - 50 + noise(i, c0.x + 1) * 100, y = base + 2 + noise(c0.x + 2, i) * 8 - (i % 3 === 0 ? 24 + noise(i, 7) * 20 : 0), s = 2 + (i % 3);
      px(g, x, y + 1, s + 1, s, '#9ccfdd'); px(g, x, y, s + 1, s, i % 4 ? '#f4fdff' : '#d4f0f7'); px(g, x, y, 1, 1, '#ffffff');
    }
  });
  // Uap dingin turun pelan dari atas.
  for (let i = 0; i < 14; i++) {
    const k = (t * 0.04 + noise(i, 81)) % 1, x = ox + 14 + noise(83, i) * 470, y = oy + 28 + k * 180;
    g.globalAlpha = 0.16 * Math.sin(k * Math.PI); px(g, x, y, 5 + (i % 4) * 3, 1, '#e8fbff'); g.globalAlpha = 1;
  }
  // Label: daging darat dijepit di rak kawat, hasil laut ditancap di es.
  FREEZER_CELLS.forEach(c => {
    const n = stockOf(c.type), name = STORE_NAMES[c.type], count = n ? 'X' + n : 'HABIS', on = hot && hot.type === c.type;
    const tw = textW(name) + textW(count) + 12, x = ox + c.tag[0], y = oy + c.tag[1];
    if (!c.tray) { px(g, x + 6, y - 6, 1, 7, '#7d8a8e'); px(g, x + 7, y - 6, 1, 7, '#dfe8ea'); }
    px(g, x + 1, y + 1, tw, 9, 'rgba(5,15,20,.45)');
    px(g, x, y, tw, 9, on ? '#ffe2a6' : c.paper); px(g, x, y, tw, 1, '#ffffff');
    txt(g, name, x + 4, y + 2, '#24404a');
    txt(g, count, x + tw - textW(count) - 3, y + 2, n ? '#2f6b4f' : '#c03a2e');
  });
}

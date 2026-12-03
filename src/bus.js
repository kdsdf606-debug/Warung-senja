// Halte bus: peta kota dan perjalanan bus.
// Pencet halte -> peta kertas -> pilih tujuan (ongkos dan lama perjalanan tertulis) -> BERANGKAT ->
// pemandangan dari jendela bus bergeser, jam berjalan -> turun.
// Tempat tujuan menyusul di update berikutnya; untuk sekarang pemain kembali ke jalan warung setelah perjalanan.

const BUS_PLACES = [
  { id: 'pasar', name: 'PASAR BESAR', area: 'TENGAH KOTA', x: 296, y: 104, fare: 3000, min: 20, look: 'city',
    lines: ['TOKO ALAT', 'TOKO BIBIT DAN TANAMAN', 'REMPAH, PAKAIAN, PERABOT'] },
  { id: 'kebun', name: 'DESA SUKAMAJU', area: 'PINGGIR KOTA', x: 98, y: 92, fare: 5000, min: 45, look: 'farm',
    lines: ['LAHAN KOSONG UNTUK KEBUN'] },
  { id: 'pelabuhan', name: 'PELABUHAN IKAN', area: 'PESISIR', x: 300, y: 262, fare: 6000, min: 40, look: 'sea',
    lines: ['LELANG IKAN PAGI'] },
];

function createBus(shop, onLeave) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const MAP = { x: 24, y: 28, w: 408, h: 314 }, TICKET = { x: 446, y: 40, w: 170, h: 290 };
  const GO = { x: TICKET.x + 16, y: TICKET.y + 236, w: TICKET.w - 32, h: 24 };
  const HOME = { x: 214, y: 196 };
  const RIDE = 10.4;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => { const v = clamp(k); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
  const at = (p, ox = 0, oy = 0) => ({ x: MAP.x + p.x + ox, y: MAP.y + p.y + oy });
  const pinRect = p => { const c = at(p); return { x: c.x - 18, y: c.y - 32, w: 36, h: 62 }; };
  const busRuns = () => { const m = World.total % 1440; return m >= 360 && m < 1260; };

  let phase = 'map', T = 0, t = 0, selT = 0, mouse = [320, 180], sel = null, note = '', noteT = 0, ride = null, fired = {};
  let back = null; // pulang: tempat asal, dipakai untuk memutar animasi bus yang sama dengan arah terbalik
  const say = (s, d = 2.6) => { note = s; noteT = d; };

  // ---------- geografi peta (dipakai gambar peta DAN garis rute) ----------
  const SEA_Y0 = 205;
  const shoreX = y => y < SEA_Y0 ? 9999 : 380 - (y - SEA_Y0) * 1.05 + Math.sin(y * 0.07) * 6;
  const riverX = y => 262 + Math.sin(y * 0.032 + 0.4) * 18 + y * 0.10 + (y > 170 ? (y - 170) * 0.45 : 0);
  const riverW = y => 2.6 + Math.max(0, y) * 0.016;
  const onWater = (x, y, m = 0) => x > shoreX(y) - 1 || Math.abs(x - riverX(y)) < riverW(y) + m;
  const PC = { pasar: [296, 104], kebun: [98, 92], pelabuhan: [300, 262] };
  function spline(P) {
    const g = i => P[Math.max(0, Math.min(P.length - 1, i))], out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])));
      for (let k = 0; k < n; k++) {
        const u = k / n, u2 = u * u, u3 = u2 * u, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
        out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) });
      }
    }
    const l = P[P.length - 1]; out.push({ x: l[0], y: l[1] }); return out;
  }
  // jalur bus (halte -> tujuan) = jalan raya di peta
  const HOMEP = [214, 196];
  const LEG = {
    pasar: [HOMEP, [226, 176], [248, 150], [274, 124], PC.pasar],
    kebun: [HOMEP, [186, 170], [152, 140], [120, 114], PC.kebun],
    pelabuhan: [HOMEP, [240, 212], [268, 232], [290, 250], PC.pelabuhan],
  };
  const ROADS = [
    { w: 5, pts: [[-8, 198], [60, 201], [130, 197], HOMEP, [262, 197], [304, 198], [350, 192], [416, 187]] },
    { w: 5, pts: LEG.pasar.concat([[308, 74], [326, 34], [334, -8]]) },
    { w: 5, pts: LEG.kebun.concat([[80, 62], [70, 28], [66, -8]]) },
    { w: 5, pts: LEG.pelabuhan.concat([[280, 282], [266, 300], [260, 322]]) },
    { w: 3, pts: [[150, 70], [220, 66], [262, 74], [330, 72], [416, 76]] },
    { w: 3, pts: [[320, 196], [326, 160], [340, 120], [364, 80], [378, 40], [382, -8]] },
    { w: 3, pts: [[296, 104], [340, 108], [380, 106], [416, 112]] },
    { w: 3, pts: [[150, 138], [190, 130], [226, 130], [250, 146]] },
    { w: 2, pts: [[214, 196], [206, 226], [196, 262], [180, 322]] },
    { w: 2, pts: [[98, 92], [120, 84], [146, 70]] },
    { w: 2, pts: [[98, 92], [74, 100], [40, 112], [-8, 120]] },
  ];
  ROADS.forEach(r => { r.s = spline(r.pts); r.s.forEach(p => { p.b = onWater(p.x, p.y, 2) && p.x < 400; }); });
  const ROUTE = {};
  Object.keys(LEG).forEach(id => {
    const s = spline(LEG[id]); let L = 0; s.forEach((p, i) => { if (i) L += Math.hypot(p.x - s[i - 1].x, p.y - s[i - 1].y); p.d = L; });
    ROUTE[id] = { s, L };
  });
  const pathAt = (rt, d) => {
    const s = rt.s; d = clamp(d, 0, rt.L); let lo = 0, hi = s.length - 1;
    while (lo < hi - 1) { const m = (lo + hi) >> 1; if (s[m].d <= d) lo = m; else hi = m; }
    return s[lo];
  };

  // ---------- peta kertas (digambar sekali) ----------
  const sm = k => k * k * (3 - 2 * k);
  const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = sm(x - ix), fy = sm(y - iy); return lerp(lerp(noise(ix, iy), noise(ix + 1, iy), fx), lerp(noise(ix, iy + 1), noise(ix + 1, iy + 1), fx), fy); };
  const fbm = (x, y) => vn(x, y) * 0.6 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.12;
  const rgbOf = h => rgb(h);
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const inField = (x, y) => x < 200 - y * 0.78 && y < 186;
  const inVillage = (x, y) => Math.hypot((x - PC.kebun[0]) / 1.25, y - PC.kebun[1]) < 24;
  const forestAt = (x, y) => x < 150 && y > 214 && Math.hypot((x - 62) / 1.1, y - 268) < 52 + vn(x * 0.07, y * 0.07) * 26;
  const LAKE = { x: 98, y: 236, rx: 15, ry: 7 };
  const inLake = (x, y) => ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.3;

  function paintMap(c) {
    const W = MAP.w, H = MAP.h;
    const rnd = (() => { let s = 7741; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const P = {
      land: rgbOf('#ece3c8'), land2: rgbOf('#e2d6b4'), edge: rgbOf('#d3c299'), sand: rgbOf('#f1e6bc'), sand2: rgbOf('#e3d29c'),
      sea: ['#b4dad6', '#9fcdcd', '#89bdc4', '#74abb9', '#5f97ab', '#4f869d'].map(rgbOf), foam: rgbOf('#f4fbf6'),
      riv: rgbOf('#9cc9cc'), riv2: rgbOf('#84b6bf'), bank: rgbOf('#5f97a5'),
      forest: rgbOf('#b6c98c'), forest2: rgbOf('#a2ba7c'), lake: rgbOf('#8fc0c6'), lake2: rgbOf('#5f97a5'), vill: rgbOf('#e6d8ac'), hedge: rgbOf('#7f9a5c'),
    };
    const FIELD = ['#bdd08a', '#adc47c', '#cdd48f', '#dcd193', '#c9b47c', '#9fba74', '#b8a57c', '#c4d090'].map(rgbOf);
    // petak sawah tak beraturan
    const cells = [], map = new Int16Array(W * H).fill(-1);
    for (let x = -6; x < 190;) {
      const cw = 16 + Math.floor(rnd() * 18);
      for (let y = -4 + Math.floor(rnd() * 8); y < 200;) {
        const ch = 11 + Math.floor(rnd() * 12), id = cells.length;
        cells.push({ x0: x, y0: y, x1: x + cw, y1: y + ch, col: FIELD[Math.floor(rnd() * FIELD.length)], dir: rnd() > 0.5, ph: Math.floor(rnd() * 3) });
        for (let j = Math.max(0, y); j < Math.min(H, y + ch); j++) for (let i = Math.max(0, x); i < Math.min(W, x + cw); i++) map[j * W + i] = id;
        y += ch;
      }
      x += cw;
    }
    const img = c.createImageData(W, H), d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4, n = noise(x, y * 1.7), big = fbm(x * 0.045, y * 0.045);
      let col = mixc(P.land, P.land2, clamp(big * 1.2 - 0.35));
      const ex = Math.min(x, W - 1 - x, y, H - 1 - y), vig = clamp(1 - ex / 46);
      col = mixc(col, P.edge, vig * vig * 0.55);
      const sx = shoreX(y), dsea = x - sx;
      if (inField(x, y) && !inVillage(x, y)) {
        const cl = cells[map[y * W + x]];
        if (cl) {
          const lx = x - cl.x0, ly = y - cl.y0, edge = lx === 0 || ly === 0 || x === cl.x1 - 1 || y === cl.y1 - 1;
          const stripe = cl.dir ? (ly + cl.ph) % 3 === 0 : (lx + cl.ph) % 3 === 0;
          col = edge ? P.hedge : stripe ? mixc(cl.col, [90, 110, 60], 0.28) : mixc(cl.col, [255, 255, 235], (n - 0.5) * 0.12 + 0.02);
        }
      } else if (inVillage(x, y)) col = mixc(P.vill, P.land2, n * 0.5);
      else if (forestAt(x, y)) col = mixc(P.forest, P.forest2, clamp(fbm(x * 0.09, y * 0.09) * 1.4 - 0.3));
      if (inLake(x, y)) col = mixc(P.lake, P.lake2, clamp(1 - Math.hypot((x - LAKE.x) / LAKE.rx, (y - LAKE.y) / LAKE.ry) * 1.1 + 0.15) * 0.0 + (noise(x >> 1, y) > 0.8 ? 0.2 : 0));
      // pantai pasir
      if (dsea < 0 && dsea > -7 - vn(y * 0.1, 3) * 3) col = mixc(P.sand, P.sand2, clamp(-dsea / 9)) ;
      // laut berundak seperti peta batimetri
      if (dsea >= 0) {
        const depth = dsea + Math.sin(y * 0.05) * 6 + vn(x * 0.06, y * 0.06) * 14, dth = (BAYER4[y & 3][x & 3] - 7.5) * 1.0;
        const lvl = clamp(Math.floor((depth + dth) / 24), 0, 5);
        col = P.sea[lvl];
        if (dsea < 2) col = P.foam; else if (dsea < 3 && (x + y) % 2 === 0) col = P.foam;
      }
      // sungai
      const rx = riverX(y), rw = riverW(y), dr = Math.abs(x - rx);
      if (dsea < 0 && dr < rw + 1.4) col = dr > rw ? P.bank : dr > rw - 1.4 ? P.riv : mixc(P.riv, P.riv2, clamp(1 - dr / rw) * 0.9);
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    // butiran kertas
    for (let i = 0; i < 1800; i++) { const x = noise(i, 1.3) * W, y = noise(i, 5.1) * H; if (x < shoreX(y)) alpha(c, 0.25, () => px(c, x, y, 1, 1, i % 2 ? '#d9cba3' : '#f7efd6')); }

    const tree = (x, y, r = 3, dark = 0) => {
      alpha(c, 0.28, () => ell(c, x + 1, y + r - 1, r, Math.max(1, r - 1), '#2d3a24'));
      ell(c, x, y, r, r, dark ? '#4d7a48' : '#5e8f52'); ell(c, x - 1, y - 1, Math.max(1, r - 1), Math.max(1, r - 1), dark ? '#5f9158' : '#74a862');
      px(c, x - 1, y - 2, 1, 1, '#9cca7c');
    };
    // hutan kota + pepohonan
    for (let y = 206; y < H; y += 5) for (let x = 0; x < 160; x += 5) {
      const jx = x + noise(x, y) * 4, jy = y + noise(y, x) * 4;
      if (forestAt(jx, jy) && !inLake(jx, jy) && noise(x * 0.5, y * 0.5) > 0.2) tree(jx, jy, 2 + (noise(x, y + 4) > 0.6 ? 1 : 0), 1);
    }
    // sisi danau
    for (let a = 0; a < 6.3; a += 0.12) { const x = LAKE.x + Math.cos(a) * (LAKE.rx + 1), y = LAKE.y + Math.sin(a) * (LAKE.ry + 1); if (!forestAt(x, y)) continue; alpha(c, 0.7, () => px(c, x, y, 1, 1, '#4d7f8c')); }
    // pohon pinggir sawah
    [[20, 168], [44, 146], [150, 60], [138, 104], [20, 94], [128, 160], [60, 180], [170, 100]].forEach(([x, y]) => { if (!inVillage(x, y)) tree(x, y, 3); });

    // pinggiran kota: pohon dan kebun kecil di antara sawah dan blok pertama
    for (let y = 4; y < 190; y += 7) for (let k = 0; k < 4; k++) {
      const x = 200 - y * 0.78 + 4 + k * 8 + noise(y, k) * 5, yy = y + noise(k, y) * 5;
      if (noise(y + k, 3) > 0.45 && !inVillage(x, yy) && !onWater(x, yy, 6)) tree(x, yy, 2 + (noise(k, y) > 0.7 ? 1 : 0));
    }
    // ----- blok kota -----
    const GX = 146, GY = 38, BW = 26, BH = 22, CEN = PC.pasar;
    const nearRd = (x, y, m) => ROADS.some(r => r.w >= 3 && r.s.some((p, i) => i % 3 === 0 && Math.abs(p.x - x) < m && Math.abs(p.y - y) < m));
    const ROOF = [['#c4825f', '#b57457', '#d29270', '#a96a50'], ['#cf9a77', '#c28d6e', '#d9a987', '#b9a08a'], ['#d6b393', '#cfae92', '#dcc0a2', '#c3b49d']];
    for (let j = -1; j < 9; j++) for (let i = -2; i < 11; i++) {
      const bx = GX + i * BW + 2, by = GY + j * BH + 2, cx = bx + 11, cy = by + 9, dist = Math.hypot(cx - CEN[0], (cy - CEN[1]) * 1.2);
      const tooNear = Math.abs(cx - riverX(cy)) < riverW(cy) + 13, cut = cx - 8 > shoreX(cy) - 14 || cx > 398 || cy > 214 || inField(cx - 8, cy - 4) || dist > 170 || noise(i + 3, j + 5) > 0.93;
      if (tooNear || cut) continue;
      const park = noise(i * 1.7, j * 2.3) > 0.9 && dist > 40 && dist < 140, zone = dist < 62 ? 0 : dist < 110 ? 1 : 2;
      px(c, bx, by, 22, 18, park ? '#bdd194' : '#ddcca3'); px(c, bx, by + 17, 22, 1, park ? '#a9c07f' : '#cdbb91');
      if (park) {
        ell(c, bx + 11, by + 9, 6, 3, '#8fc0c6'); ell(c, bx + 11, by + 9, 4, 2, '#a7d0d2');
        [[bx + 3, by + 3], [bx + 18, by + 4], [bx + 4, by + 14], [bx + 18, by + 14]].forEach(([x, y]) => tree(x, y, 2));
        px(c, bx + 11, by, 1, 3, '#e9dcb4'); px(c, bx + 11, by + 15, 1, 3, '#e9dcb4'); continue;
      }
      for (let b = 0; b < 4; b++) {
        const lx = bx + 1 + (b % 2) * 11, ly = by + 1 + (b >> 1) * 9, w = 7 + Math.floor(noise(i * 4 + b, j) * 3), h = 5 + Math.floor(noise(j * 4 + b, i) * 3);
        if (noise(i + b, j * 3) > (zone === 2 ? 0.55 : 0.88)) { if (zone === 2) { px(c, lx + 1, ly + 1, 8, 6, '#c9d9a0'); tree(lx + 4, ly + 4, 2); } continue; }
        const x = lx + Math.floor(noise(b, i + j) * (10 - w)), y = ly + Math.floor(noise(i, b + j) * (8 - h)), col = ROOF[zone][Math.floor(noise(i * 7 + b, j * 5) * 4)];
        alpha(c, 0.4, () => px(c, x + 1, y + 1, w, h, '#6a4a38'));
        px(c, x, y, w, h, col); px(c, x, y, w, 1, '#f1d2b4'); px(c, x, y + h - 1, w, 1, '#9a6a52');
        if (w > 7) px(c, x + (w >> 1), y + 1, 1, h - 2, '#b78a6c');
      }
    }
    // pasar besar: lapangan berpaving + kios warna-warni
    const [mx, my] = CEN;
    px(c, mx - 23, my - 20, 54, 40, '#d4c196'); px(c, mx - 22, my - 19, 52, 38, '#efe4c4');
    for (let k = -19; k < 29; k += 4) px(c, mx + k, my - 19, 1, 38, '#e2d4ae'); for (let k = -16; k < 17; k += 4) px(c, mx - 22, my + k, 52, 1, '#e2d4ae');
    const AW = ['#c0524a', '#e0b050', '#4f8ea0', '#d8d2bc', '#6a9a5a'];
    [-19, -9, 9, 19].forEach((dx, a) => [-16, 12].forEach((dy, b) => { const col = AW[(a + b * 2) % 5]; alpha(c, 0.35, () => px(c, mx + dx + 1, my + dy + 1, 8, 5, '#4a3a28')); px(c, mx + dx, my + dy, 8, 5, col); for (let s = 0; s < 8; s += 2) px(c, mx + dx + s, my + dy, 1, 5, '#f4ead2'); px(c, mx + dx, my + dy + 4, 8, 1, '#4a3a28'); }));
    // desa: rumah kecil beratap genteng/jerami
    [[-18, -14, 0], [-4, -20, 1], [12, -12, 0], [-24, 4, 1], [18, 6, 0], [-10, 18, 0], [6, 20, 1], [-2, -6, 2]].forEach(([dx, dy, k], n) => {
      const x = PC.kebun[0] + dx, y = PC.kebun[1] + dy, w = k === 2 ? 11 : 8, h = k === 2 ? 8 : 6, roof = k === 1 ? '#c9a45e' : k === 2 ? '#7c8f9a' : '#b9674d';
      alpha(c, 0.35, () => px(c, x + 1, y + 1, w, h, '#5a4228')); px(c, x, y, w, h, roof); px(c, x, y, w, 1, k === 1 ? '#e6c880' : k === 2 ? '#a9bcc6' : '#d58a6c'); px(c, x, y + h - 1, w, 1, '#7a4a38');
      if (k === 2) { px(c, x + 4, y - 3, 3, 3, '#7c8f9a'); px(c, x + 5, y - 5, 1, 2, '#d8c27a'); }
    });
    [[-30, -4], [26, -6], [-22, -22], [24, 20], [2, 28], [-28, 18]].forEach(([dx, dy]) => tree(PC.kebun[0] + dx, PC.kebun[1] + dy, 3));
    // pelabuhan: gudang, dermaga batu
    const [hx, hy] = PC.pelabuhan;
    for (let y = hy - 24; y < hy + 28; y++) { const sx = shoreX(y); px(c, sx - 6, y, 5, 1, '#a79a86'); px(c, sx - 6, y, 1, 1, '#8a7e6c'); px(c, sx - 2, y, 1, 1, '#d6cab2'); }
    [[-36, -20, 18, 10, '#7f93a4'], [-36, -6, 18, 10, '#8fa3b2'], [-34, 8, 14, 9, '#9a7a62'], [-16, 20, 12, 8, '#7f93a4'], [-34, -34, 12, 9, '#9a7a62']].forEach(([dx, dy, w, h, col]) => {
      const x = hx + dx, y = hy + dy; alpha(c, 0.35, () => px(c, x + 2, y + 2, w, h, '#2f3a44')); px(c, x, y, w, h, col); px(c, x, y, w, 1, '#d4dde4'); px(c, x, y + h - 1, w, 1, '#55616c');
      for (let k = 2; k < w - 1; k += 3) px(c, x + k, y + 1, 1, h - 2, 'rgba(40,50,60,.28)');
    });
    // permukiman kecil di selatan + lapangan olahraga
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const x = 160 + i * 13 + (j % 2) * 5, y = 236 + j * 16 + (i % 2) * 2; if (noise(i + 9, j + 4) > 0.75 || Math.abs(x - 196) < 6 || nearRd(x + 4, y + 3, 7) || x > shoreX(y) - 20) continue;
      alpha(c, 0.35, () => px(c, x + 1, y + 1, 8, 6, '#6a4a38')); px(c, x, y, 8, 6, ROOF[1][(i + j) % 4]); px(c, x, y, 8, 1, '#f1d2b4'); px(c, x, y + 5, 8, 1, '#9a6a52');
    }
    rr2(c, 212, 262, 36, 24, '#c9d9a0'); px(c, 212, 262, 36, 1, '#e6efc8'); ell(c, 230, 274, 15, 9, '#a9c27c'); ell(c, 230, 274, 12, 6, '#bdd08a'); px(c, 229, 266, 2, 16, '#e9f0cf'); px(c, 222, 273, 16, 1, '#e9f0cf');

    // ----- jalan -----
    const brush = (x, y, w, col) => { if (w <= 2) px(c, x - 1, y - 1, w, w, col); else ell(c, Math.round(x), Math.round(y), w >> 1, w >> 1, col); };
    ROADS.forEach(r => r.s.forEach(p => { if (!p.b) brush(p.x, p.y, r.w + 2, r.w >= 5 ? '#b9a276' : '#cdb98e'); }));
    ROADS.forEach(r => r.s.forEach(p => { if (!p.b) brush(p.x, p.y, r.w, r.w >= 5 ? '#fff9e6' : '#fbf3de'); }));
    ROADS.forEach(r => { if (r.w < 5) return; r.s.forEach((p, i) => { if (!p.b && i % 12 < 6 && i % 2 === 0) px(c, p.x, p.y, 1, 1, '#e8c86a'); }); });
    // jembatan
    ROADS.forEach(r => r.s.forEach((p, i) => { if (!p.b) return; const q = r.s[Math.min(r.s.length - 1, i + 1)], o = r.s[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, hw = r.w / 2 + 1.5;
      px(c, p.x + nx * hw, p.y + ny * hw, 1, 1, '#4a3a2a'); px(c, p.x - nx * hw, p.y - ny * hw, 1, 1, '#4a3a2a'); }));
    ROADS.forEach(r => r.s.forEach(p => { if (p.b) brush(p.x, p.y, r.w, '#e4d2a4'); }));
    ROADS.forEach(r => r.s.forEach((p, i) => { if (!p.b) return; const q = r.s[Math.min(r.s.length - 1, i + 1)], o = r.s[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, hw = r.w / 2 + 0.8;
      px(c, p.x + nx * hw, p.y + ny * hw, 1, 1, '#4a3a2a'); px(c, p.x - nx * hw, p.y - ny * hw, 1, 1, '#4a3a2a'); }));
    // jalan tanah di antara sawah
    for (let k = 0; k < 90; k++) { const a = k / 90, x = lerp(8, 134, a), y = 28 + Math.sin(a * 5) * 4 + a * 70; if (k % 3 && inField(x, y) && !inVillage(x, y)) px(c, x, y, 1, 1, '#a07a52'); }
    // rel kereta batas kota (garis putus tipis)
    for (let k = 0; k < 150; k++) { const a = k / 150, x = lerp(188, 22, a) + Math.sin(a * 8) * 3, y = lerp(6, 190, a); if (k % 4 < 2) px(c, x, y, 1, 1, '#a8806a'); }
    // dermaga kayu + kapal
    const pier = (y, len, w) => { for (let i = 0; i < len; i++) for (let j = 0; j < w; j++) px(c, hx + 8 + i, y + j, 1, 1, (i + (j & 1) * 2) % 4 < 3 ? '#a77a4e' : '#8a6038'); px(c, hx + 8, y - 1, len, 1, '#5e4228'); px(c, hx + 8, y + w, len, 1, '#5e4228'); for (let i = 0; i < len; i += 7) { px(c, hx + 8 + i, y - 2, 2, 2, '#5e4228'); px(c, hx + 8 + i, y + w + 1, 2, 2, '#5e4228'); } };
    pier(hy + 4, 48, 5); pier(hy + 20, 34, 4);
    const boat = (x, y, k) => { alpha(c, 0.3, () => ell(c, x + 2, y + 5, 8, 2, '#1f4a5a')); poly(c, [[x - 8, y], [x + 8, y], [x + 5, y + 5], [x - 5, y + 5]], k ? '#c4663f' : '#e8e0c8'); px(c, x - 8, y, 16, 1, '#5a3a22'); px(c, x - 3, y - 4, 5, 4, '#f6efdc'); px(c, x - 3, y - 4, 5, 1, '#5a3a22'); if (k) { px(c, x + 3, y - 10, 1, 10, '#5a3a22'); poly(c, [[x + 4, y - 10], [x + 10, y - 2], [x + 4, y - 2]], '#f6efdc'); } };
    boat(hx + 70, hy + 14, 1); boat(hx + 46, hy + 36, 0); boat(hx + 82, hy + 40, 1);
    // gelombang kecil
    for (let i = 0; i < 40; i++) { const x = 250 + noise(i, 3) * 150, y = 218 + noise(3, i) * 96; if (x > shoreX(y) + 12) { px(c, x, y, 5, 1, '#d6ecee'); px(c, x + 2, y - 1, 2, 1, '#d6ecee'); } }
    // mercusuar kecil di ujung dermaga
    const lx = hx + 62, ly = hy + 3; alpha(c, 0.3, () => ell(c, lx + 2, ly + 5, 5, 2, '#1f4a5a')); px(c, lx - 2, ly - 8, 5, 12, '#f2ece0'); px(c, lx - 2, ly - 4, 5, 2, '#c0523f'); px(c, lx - 2, ly, 5, 2, '#c0523f'); px(c, lx - 3, ly - 10, 7, 2, '#3a3a44'); px(c, lx - 1, ly - 12, 3, 2, '#ffd36f');
    // pohon tepi jalan raya
    [[170, 188], [190, 206], [250, 190], [240, 224], [180, 232], [226, 244], [330, 206], [352, 176], [380, 140], [378, 94], [352, 54], [200, 34], [160, 104], [182, 150]].forEach(([x, y]) => { if (!onWater(x, y, 6)) tree(x, y, 3); });
  }

  // ---------- peta: kertas, bingkai, kompas, legenda ----------
  function mapFrame(c) {
    const W = MAP.w, H = MAP.h, INK = '#3b2a20', BAND = '#d8c79c', BAND2 = '#c9b88c';
    // pita bingkai dengan skala koordinat
    px(c, 0, 0, W, 9, BAND); px(c, 0, H - 9, W, 9, BAND); px(c, 0, 0, 9, H, BAND); px(c, W - 9, 0, 9, H, BAND);
    px(c, 0, 0, W, 1, INK); px(c, 0, H - 1, W, 1, INK); px(c, 0, 0, 1, H, INK); px(c, W - 1, 0, 1, H, INK);
    px(c, 9, 9, W - 18, 1, INK); px(c, 9, H - 10, W - 18, 1, INK); px(c, 9, 9, 1, H - 18, INK); px(c, W - 10, 9, 1, H - 18, INK);
    for (let x = 9; x < W - 9; x += 6) { px(c, x, 5, 1, 4, x % 18 === 9 ? INK : '#8a7a5a'); px(c, x, H - 9, 1, 4, x % 18 === 9 ? INK : '#8a7a5a'); }
    for (let y = 9; y < H - 9; y += 6) { px(c, 5, y, 4, 1, (y - 9) % 18 === 0 ? INK : '#8a7a5a'); px(c, W - 9, y, 4, 1, (y - 9) % 18 === 0 ? INK : '#8a7a5a'); }
    const cols = 6, rows = 5, cw = (W - 18) / cols, rh = (H - 18) / rows;
    for (let i = 0; i < cols; i++) { const x = 9 + cw * (i + 0.5); txtC(c, String(i + 1), x, 2, '#5a4630'); txtC(c, String(i + 1), x, H - 7, '#5a4630'); }
    for (let j = 0; j < rows; j++) { const y = 9 + rh * (j + 0.5), ch = 'ABCDE'[j]; txtC(c, ch, 5, y - 2, '#5a4630'); txtC(c, ch, W - 5, y - 2, '#5a4630'); }
    // garis kisi tipis di dalam peta
    for (let i = 1; i < cols; i++) alpha(c, 0.13, () => px(c, 9 + cw * i, 10, 1, H - 20, '#5a4630'));
    for (let j = 1; j < rows; j++) alpha(c, 0.13, () => px(c, 10, 9 + rh * j, W - 20, 1, '#5a4630'));
    // nama kawasan, huruf renggang
    const sp = (s0, x, y, col, gap = 2, halo) => { const s = tr(s0), x0 = x - (textWRaw(s) + (s.length - 1) * gap) / 2; if (halo) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([ox, oy]) => { let cx = x0; for (const ch of s) { txtRaw(c, ch, cx + ox, y + oy, halo); cx += textWRaw(ch) + gap + 1; } }); let cx = x0; for (const ch of s) { txtRaw(c, ch, cx, y, col); cx += textWRaw(ch) + gap + 1; } };
    sp('PINGGIR KOTA', 70, 134, '#56653a', 2, '#e9f0cc'); sp('TENGAH KOTA', 316, 22, '#7a5a42', 2, '#ece3c8');
    sp('PESISIR', 372, 242, '#f3fbf8', 2); sp('SUNGAI SENJA', 296, 50, '#3f7480', 1, '#ece3c8');
    // kompas
    const cx = W - 32, cy = 40;
    ell(c, cx, cy, 17, 17, '#3b2a20'); ell(c, cx, cy, 16, 16, '#f3e9ca'); ell(c, cx, cy, 12, 12, '#eadfbb');
    for (let a = 0; a < 16; a++) { const r = a % 4 === 0 ? 4 : 2, an = a * Math.PI / 8; px(c, cx + Math.sin(an) * 15, cy - Math.cos(an) * 15, 1, 1, '#3b2a20'); if (r > 2) px(c, cx + Math.sin(an) * 14, cy - Math.cos(an) * 14, 1, 1, '#3b2a20'); }
    poly(c, [[cx, cy - 14], [cx + 3, cy], [cx - 3, cy]], '#b23c30'); poly(c, [[cx, cy + 14], [cx + 3, cy], [cx - 3, cy]], '#3b2a20');
    poly(c, [[cx - 11, cy], [cx, cy - 3], [cx, cy + 3]], '#8a7658'); poly(c, [[cx + 11, cy], [cx, cy - 3], [cx, cy + 3]], '#8a7658');
    ell(c, cx, cy, 2, 2, '#f3e9ca'); txtCRaw(c, pickL({ id: 'U', en: 'N', fil: 'H', ms: 'U' }), cx, cy - 25, '#3b2a20');   // arah utara: Utara / North / Hilaga
    // kartu judul + legenda
    const bx = 16, by = H - 58;
    px(c, bx + 2, by + 2, 124, 44, 'rgba(40,25,15,.32)'); px(c, bx, by, 124, 44, '#3b2a20'); px(c, bx + 1, by + 1, 122, 42, '#f3e9ca'); px(c, bx + 3, by + 3, 118, 38, '#faf2d8');
    px(c, bx + 3, by + 3, 118, 11, '#3b2a20'); txtC(c, 'PETA KOTA SENJA', bx + 62, by + 6, '#f3e9ca');
    txt(c, 'JALUR BUS KOTA', bx + 8, by + 18, '#8a7658');
    ell(c, bx + 13, by + 33, 4, 4, '#1f2f78'); ell(c, bx + 13, by + 33, 2, 2, '#fff0c0'); txt(c, pickL({ id: 'HALTE', en: 'BUS STOP', fil: 'BUS STOP', ms: 'HENTIAN' }), bx + 21, by + 31, '#5a4630');
    px(c, bx + 58, by + 32, 10, 3, '#8f2f26'); px(c, bx + 59, by + 33, 8, 1, '#e0553a'); txt(c, 'JALUR BUS', bx + 72, by + 31, '#5a4630');
  }
  function rr2(q, x, y, w, h, c) { px(q, x + 1, y, w - 2, h, c); px(q, x, y + 1, w, h - 2, c); }
  const mapArt = layer(640, 360, q => {
    // meja kayu di bawah peta
    const tone = ['#2c1b16', '#35211a', '#3e281e', '#48301f'];
    for (let y = 0, i = 0; y < 360; y += 30, i++) {
      px(q, 0, y, 640, 30, tone[(i * 3 + 1) % 4]); px(q, 0, y, 640, 1, '#1b100d');
      for (let k = 0; k < 28; k++) alpha(q, 0.5, () => px(q, Math.floor(noise(i, k * 3) * 640), y + 2 + Math.floor(noise(k, i) * 26), 30 + Math.floor(noise(k, i + 9) * 160), 1, noise(k + 5, i) > 0.5 ? '#26170f' : '#5f4332'));
    }
    alpha(q, 0.5, () => px(q, MAP.x + 6, MAP.y + 8, MAP.w, MAP.h, '#050303'));
    const m = layer(MAP.w, MAP.h, c => { paintMap(c); mapFrame(c); });
    q.drawImage(m, MAP.x, MAP.y);
    // lipatan kertas
    [MAP.w / 3, MAP.w * 2 / 3].forEach(x => alpha(q, 0.16, () => { px(q, MAP.x + x, MAP.y + 10, 1, MAP.h - 20, '#5a4630'); px(q, MAP.x + x + 1, MAP.y + 10, 1, MAP.h - 20, '#ffffff'); }));
    alpha(q, 0.16, () => { px(q, MAP.x + 10, MAP.y + MAP.h / 2, MAP.w - 20, 1, '#5a4630'); px(q, MAP.x + 10, MAP.y + MAP.h / 2 + 1, MAP.w - 20, 1, '#ffffff'); });
  });
  // ---------- gambar peta dinamis: rute, pin, halte, bus ----------
  const ICON = {
    pasar: ['1111111', '1010101', '1111111', '0100010', '0100010', '0111110'],
    kebun: ['1100011', '0110110', '0011100', '0001000', '0001000', '0001000'],
    pelabuhan: ['0001000', '0011100', '0001000', '1111111', '0001000', '1001001', '0111110'],
    bus: ['0111111110', '1000000001', '1011011011', '1111111111', '0100000100'],
  };
  const icon = (g, k, cx, cy, col) => { const m = ICON[k], w = m[0].length, h = m.length; m.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') px(g, cx - (w >> 1) + i, cy - (h >> 1) + j, 1, 1, col); })); };
  const plate = (g, cx, y, w, h, fill, edge) => { px(g, cx - w / 2 + 1, y, w - 2, h, edge); px(g, cx - w / 2, y + 1, w, h - 2, edge); px(g, cx - w / 2 + 1, y + 1, w - 2, h - 2, fill); px(g, cx - w / 2 + 2, y + 1, w - 4, 1, 'rgba(255,255,255,.18)'); };

  function routeLine(g, p) {
    const rt = ROUTE[p.id], on = sel === p, s = rt.s;
    if (!on) {
      for (let i = 0; i < s.length; i++) if (i % 9 < 4) alpha(g, p.soon ? 0.5 : 0.7, () => px(g, at(s[i]).x - 1, at(s[i]).y - 1, 2, 2, p.soon ? '#8a8078' : '#b0432f'));
      return;
    }
    const reveal = rt.L * ease((t - selT) / 0.8);
    for (let i = 0; i < s.length; i++) { if (s[i].d > reveal) break; const c = at(s[i]); alpha(g, 0.85, () => px(g, c.x - 2, c.y - 2, 5, 5, p.soon ? '#5e564e' : '#5a1f18')); }
    for (let i = 0; i < s.length; i++) {
      if (s[i].d > reveal) break; const c = at(s[i]), flow = ((s[i].d - t * 34) % 14 + 14) % 14 < 9;
      px(g, c.x - 1, c.y - 1, 3, 3, p.soon ? '#9a8e82' : flow ? '#f0603f' : '#f9aa88');
    }
    if (reveal < rt.L) { const e = at(pathAt(rt, reveal)); alpha(g, 0.6, () => ell(g, e.x, e.y, 5, 5, '#ffe9a6')); }
  }
  function busSprite(g, x, y, dir) {
    x = Math.round(x); y = Math.round(y);
    alpha(g, 0.35, () => px(g, x - 5, y + 4, 12, 2, '#1c1519'));
    px(g, x - 6, y - 4, 13, 7, '#1f3a60'); px(g, x - 5, y - 4, 11, 6, '#3a6ea5'); px(g, x - 5, y - 4, 11, 1, '#8fb8e0');
    for (let k = 0; k < 3; k++) px(g, x - 4 + k * 3, y - 3, 2, 2, '#d6e8f6');
    px(g, dir >= 0 ? x + 4 : x - 6, y - 3, 2, 3, '#ffe08a');
    px(g, x - 4, y + 2, 3, 2, '#14101a'); px(g, x + 2, y + 2, 3, 2, '#14101a');
  }
  function pin(g, p, hot, on) {
    const c = at(p), k = Math.sin(t * 4), lift = on ? Math.round(k * 1.5) - 3 : hot ? -2 : 0;
    const accent = p.soon ? '#7c746a' : on ? '#23795e' : hot ? '#c8503f' : '#a63d30', r = on ? 10 : 9, hy = c.y - 19 + lift;
    // bayangan + cincin di tanah
    alpha(g, 0.4, () => ell(g, c.x + 1, c.y + 1, 6, 2, '#1c1519'));
    if (on) alpha(g, 0.55 - 0.4 * ((t * 1.4) % 1), () => ell(g, c.x, c.y, 6 + ((t * 1.4) % 1) * 12, 2 + ((t * 1.4) % 1) * 4, '#fff0b8'));
    if (hot && !on) alpha(g, 0.45, () => ell(g, c.x, hy, r + 4, r + 4, '#ffe9a6'));
    // ekor runcing + badge bulat
    poly(g, [[c.x - 5, hy + 5], [c.x + 5, hy + 5], [c.x, c.y + lift + 1]], '#2b2118');
    ell(g, c.x, hy, r + 1, r + 1, '#f6ecce'); ell(g, c.x, hy, r, r, '#2b2118'); ell(g, c.x, hy, r - 2, r - 2, accent);
    px(g, c.x - 3, hy - r + 2, 5, 1, 'rgba(255,255,255,.35)');
    icon(g, p.id, c.x, hy, '#fff6dc');
    // label dua baris
    const nw = Math.max(textW(p.name), textW(p.area)) + 12, ly = c.y + 6;
    plate(g, c.x, ly, nw, 19, on ? '#1b4d3c' : p.soon ? '#4a443e' : '#2b2118', '#f3e9ca');
    txtC(g, p.name, c.x, ly + 4, '#fff6dc'); txtC(g, p.area, c.x, ly + 12, on ? '#a8e0c8' : '#cdbb94');
    if (p.soon) { const s = 'NEXT UPDATE', sw = textW(s) + 10, yy = hy - r - 11; plate(g, c.x, yy, sw, 10, '#b23c30', '#f3e9ca'); txtC(g, s, c.x, yy + 3, '#fff6e2'); }
  }
  function drawHome(g) {
    const c = at(HOME), k = (t * 0.9) % 1;
    alpha(g, 0.5 * (1 - k), () => ell(g, c.x, c.y, 8 + k * 14, 8 + k * 14, '#ffd36f'));
    ell(g, c.x, c.y, 9, 9, '#f6ecce'); ell(g, c.x, c.y, 8, 8, '#1f2f78'); ell(g, c.x, c.y, 6, 6, '#2d46a8');
    icon(g, 'bus', c.x, c.y, '#fff6dc');
    const s = 'KAMU DI SINI', w = textW(s) + 12; plate(g, c.x, c.y + 12, w, 11, '#1f2f78', '#f6ecce'); txtC(g, s, c.x, c.y + 16, '#ffe9a6');
  }
  function drawTicket(g) {
    const k = TICKET;
    alpha(g, 0.45, () => px(g, k.x + 5, k.y + 7, k.w, k.h, '#050303'));
    px(g, k.x, k.y, k.w, k.h, '#f2e3b4'); px(g, k.x, k.y, k.w, 30, '#2f5a8a');
    for (let x = k.x + 4; x < k.x + k.w; x += 8) { ell(g, x, k.y + k.h, 3, 3, '#2c1b16'); }
    txtC(g, 'TIKET BUS KOTA', k.x + k.w / 2, k.y + 7, '#fff6e2'); txtC(g, 'KARCIS SEKALI JALAN', k.x + k.w / 2, k.y + 17, '#bcd4ee');
    for (let x = k.x + 8; x < k.x + k.w - 8; x += 4) px(g, x, k.y + 40, 2, 1, '#b8a070');
    if (!sel) {
      txtC(g, 'PILIH TUJUAN', k.x + k.w / 2, k.y + 60, '#5c2f28', 2);
      txtC(g, 'KETUK PIN DI PETA', k.x + k.w / 2, k.y + 80, '#8a7658');
      txtC(g, busRuns() ? 'BUS JALAN 06:00 - 21:00' : 'BUS SUDAH TIDAK JALAN', k.x + k.w / 2, k.y + 100, busRuns() ? '#2f6b4f' : '#a83c32');
      return;
    }
    const p = sel, xl = k.x + 12, xr = k.x + k.w - 12;
    txt(g, 'TUJUAN', xl, k.y + 50, '#8a7658');
    txt(g, p.name, xl, k.y + 62, '#5c2f28'); txt(g, p.area, xl, k.y + 72, '#8a7658');
    for (let x = xl; x < xr; x += 4) px(g, x, k.y + 84, 2, 1, '#b8a070');
    p.lines.forEach((l, i) => { px(g, xl, k.y + 93 + i * 11, 3, 3, '#2f6b4f'); txt(g, l, xl + 7, k.y + 92 + i * 11, '#3a2a1e'); });
    for (let x = xl; x < xr; x += 4) px(g, x, k.y + 124, 2, 1, '#b8a070');
    const row = (a, b, y, c = '#1c2c74') => { txt(g, a, xl, y, '#8a7658'); txt(g, b, xr - textW(b), y, c); };
    row('ONGKOS', rp(p.fare), k.y + 134); row('PERJALANAN', p.min + ' MENIT', k.y + 146);
    row('TIBA SEKITAR', clock(World.total + p.min), k.y + 158);
    row('UANGMU', rp(shop.money()), k.y + 176, shop.money() >= p.fare ? '#2f6b4f' : '#a83c32');
    if (p.soon) {
      g.save(); g.translate(k.x + k.w / 2, k.y + 208); g.rotate(-0.1); px(g, -58, -11, 116, 22, '#c0392b'); px(g, -56, -9, 112, 18, '#f2e3b4'); txtC(g, 'NEXT UPDATE', 0, -6, '#c0392b', 2); g.restore();
    } else if (!busRuns()) txtC(g, 'BUS SUDAH TIDAK JALAN', k.x + k.w / 2, k.y + 204, '#a83c32');
    const can = !p.soon && busRuns() && shop.money() >= p.fare, hot = can && inRect(GO, mouse[0], mouse[1]);
    px(g, GO.x, GO.y + 1, GO.w, GO.h, '#3a2c20'); px(g, GO.x, GO.y, GO.w, GO.h, !can ? '#b9ad94' : hot ? '#4f8f6a' : '#2f6b4f');
    txtC(g, p.soon ? 'SEGERA HADIR' : 'BERANGKAT - ' + rp(p.fare), GO.x + GO.w / 2, GO.y + 9, '#fff6e2');
  }
  const clock = m => { const v = Math.floor(((m % 1440) + 1440) % 1440); return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); };

  function drawMap(g) {
    g.drawImage(mapArt, 0, 0);
    g.save(); g.beginPath(); g.rect(MAP.x + 10, MAP.y + 10, MAP.w - 20, MAP.h - 20); g.clip();
    BUS_PLACES.forEach(p => routeLine(g, p));
    // bus: parkir di halte, atau jalan menyusuri rute yang dipilih
    if (sel && !sel.soon && t - selT > 0.8) { const rt = ROUTE[sel.id], d = (t * 28) % (rt.L * 1.25), q = pathAt(rt, d), q2 = pathAt(rt, d + 3), c = at(q); if (d < rt.L) busSprite(g, c.x, c.y, q2.x - q.x); }
    else { const c = at(HOME); busSprite(g, c.x - 30, c.y + Math.round(Math.sin(t * 3) * 0.6) - 8, 1); }
    drawHome(g);
    [...BUS_PLACES].sort((a, b) => a.y - b.y).forEach(p => pin(g, p, inRect(pinRect(p), mouse[0], mouse[1]), sel === p));
    g.restore();
    drawTicket(g);
  }

  // ---------- perjalanan: dari kursi bus, memandang lewat jendela ----------
  // Urutan: pintu menutup -> bus tarik gas pelan -> melaju (macet kecil di tengah) -> bel berhenti ->
  // rem halus sampai berhenti di halte tujuan -> pintu terbuka -> keluar. Jarak gulir dihitung dari profil kecepatan
  // supaya halte dan gerbang tujuan pas berhenti di depan jendela, bukan sekadar layar menggelap.
  const SPEED = 520, T_MOVE = 0.55, T_CRUISE = 2.3, BRAKE0 = 7.1, STOP_T = 8.7, DOOR0 = 8.95, DOOR1 = 9.5;
  // Kamera lebih dekat ke jendela: tiga jendela besar hampir memenuhi layar, pemandangan diperbesar (ZOOM).
  const WIN_Y = 58, WIN_H = 238, ZOOM = 1.4, SCENE_H = 250;
  const WINS = [[6, WIN_Y, 203, WIN_H], [221, WIN_Y, 203, WIN_H], [436, WIN_Y, 204, WIN_H]];
  const sceneCv = layer(640, SCENE_H, () => {});
  const R = Math.round;
  const pc = c => (c[0] === '#' ? rgbOf(c) : c.match(/[\d.]+/g).slice(0, 3).map(Number));
  const css3 = a => 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')';
  const vgrad = (g, x, y, w, h, c1, c2) => { const a = pc(c1), b = pc(c2); for (let j = 0; j < h; j++) px(g, x, y + j, w, 1, css3(mixc(a, b, h > 1 ? j / (h - 1) : 0))); };
  const wrap = (v, p) => ((v % p) + p) % p;
  const WS = (c, a = 1) => World.shade(c, a);
  const rideSpeed = T => {
    if (T < T_MOVE) return 0;
    const vc = 1 - 0.05 * Math.sin(T * 1.7) - 0.45 * Math.exp(-((T - 4.6) ** 2) / 0.45);
    return ease((T - T_MOVE) / (T_CRUISE - T_MOVE)) * vc * (T < BRAKE0 ? 1 : 1 - ease((T - BRAKE0) / (STOP_T - BRAKE0)));
  };
  const buildDist = () => { const n = Math.ceil(RIDE * 60) + 2, a = new Float32Array(n); for (let i = 1; i < n; i++) a[i] = a[i - 1] + rideSpeed(i / 60) * SPEED / 60; return a; };
  const distAt = (a, T) => { const f = clamp(T, 0, RIDE) * 60, i = Math.min(a.length - 2, Math.floor(f)); return lerp(a[i], a[i + 1], f - i); };
  // objek berulang yang bergulir: x tiap objek melingkar, indeks i tetap supaya bentuknya konsisten
  const lay = (off, step, n, fn) => { const span = step * n; for (let i = 0; i < n; i++) fn(wrap(i * step - off + step, span) - step, i); };

  function vehicle(g, x, y, kind, col, col2) {
    x = R(x); y = R(y);
    alpha(g, 0.3, () => ell(g, x + 22, y + 1, 22, 2, '#0c0a10'));
    if (kind === 0) { // motor + pengendara, menghadap kiri
      ell(g, x + 5, y - 4, 4, 4, '#16141a'); ell(g, x + 21, y - 4, 4, 4, '#16141a'); ell(g, x + 5, y - 4, 1, 1, '#8a8a92'); ell(g, x + 21, y - 4, 1, 1, '#8a8a92');
      px(g, x + 6, y - 11, 16, 5, col); px(g, x + 3, y - 14, 5, 3, '#2a2630'); px(g, x + 1, y - 12, 3, 2, '#ffe9a0');
      px(g, x + 11, y - 24, 8, 12, col2); px(g, x + 13, y - 31, 6, 7, '#d9a77a'); px(g, x + 12, y - 33, 8, 4, col);
      px(g, x + 9, y - 18, 4, 3, col2); px(g, x + 6, y - 15, 5, 2, '#2a2630');
    } else if (kind === 1) { // mobil kecil
      px(g, x + 1, y - 13, 44, 9, col); px(g, x + 1, y - 13, 44, 1, col2); px(g, x + 9, y - 21, 26, 9, col);
      px(g, x + 11, y - 20, 10, 7, '#9fc4d8'); px(g, x + 23, y - 20, 10, 7, '#9fc4d8'); px(g, x + 21, y - 20, 2, 7, col);
      px(g, x, y - 10, 3, 3, '#ffe9a0'); px(g, x + 43, y - 10, 3, 3, '#e04a3c'); px(g, x + 1, y - 5, 44, 2, '#1c1a20');
      ell(g, x + 10, y - 3, 4, 4, '#16141a'); ell(g, x + 36, y - 3, 4, 4, '#16141a'); ell(g, x + 10, y - 3, 1, 1, '#9a9aa2'); ell(g, x + 36, y - 3, 1, 1, '#9a9aa2');
    } else { // angkot
      px(g, x + 1, y - 26, 54, 21, col); px(g, x + 1, y - 26, 54, 3, col2); px(g, x + 1, y - 14, 54, 3, col2);
      for (let q = 0; q < 4; q++) px(g, x + 6 + q * 11, y - 22, 9, 6, '#a9ccdc');
      px(g, x + 1, y - 22, 4, 8, '#a9ccdc'); px(g, x, y - 12, 3, 3, '#ffe9a0'); px(g, x + 3, y - 29, 48, 3, '#3a3036'); px(g, x + 1, y - 6, 54, 2, '#1c1a20');
      ell(g, x + 12, y - 4, 4, 4, '#16141a'); ell(g, x + 44, y - 4, 4, 4, '#16141a'); ell(g, x + 12, y - 4, 1, 1, '#9a9aa2'); ell(g, x + 44, y - 4, 1, 1, '#9a9aa2');
    }
  }
  function walker(g, x, y, i, T, c) {
    x = R(x); y = R(y); const st = Math.sin(T * 6 + i * 2) > 0 ? 1 : 0;
    px(g, x + st, y - 6, 2, 6, '#2a2a38'); px(g, x + 3 - st, y - 6, 2, 6, '#35354a'); px(g, x, y - 14, 6, 8, c); px(g, x + 1, y - 18, 4, 4, '#d9a77a'); px(g, x + 1, y - 19, 4, 2, '#2a1c16');
  }
  function landmark(g, look, x, T, dk) {
    x = R(x); const base = 213, name = look === 'farm' ? 'DESA SUKAMAJU' : look === 'sea' ? 'PELABUHAN IKAN' : 'PASAR BESAR';
    if (look === 'city') {
      [[-132, '#c4473e', '#f4ead2'], [70, '#2f7a58', '#f4ead2']].forEach(([ox, a, b], n) => {
        const sx = x + ox; px(g, sx, base - 42, 62, 42, WS('#7a5a3a')); px(g, sx, base - 42, 62, 3, WS('#9a7a52'));
        for (let q = 0; q < 6; q++) { px(g, sx - 2 + q * 11, base - 56, 11, 12, q % 2 ? WS(b) : WS(a)); px(g, sx + 1 + q * 11, base - 44, 5, 2, q % 2 ? WS(b) : WS(a)); }
        px(g, sx - 2, base - 58, 2, 58, WS('#4a3a2a')); px(g, sx + 62, base - 58, 2, 58, WS('#4a3a2a'));
        for (let q = 0; q < 7; q++) ell(g, sx + 6 + q * 8, base - 36, 3, 3, ['#e8603c', '#f2b13a', '#7ab648', '#d9423a'][(q + n) % 4]);
        px(g, sx + 4, base - 30, 54, 3, WS('#5a4228')); for (let q = 0; q < 5; q++) { ell(g, sx + 9 + q * 10, base - 24, 4, 4, ['#f2b13a', '#e8603c', '#9acb52'][q % 3]); }
      });
      px(g, x - 58, base - 76, 12, 76, WS('#a85a3a')); px(g, x + 46, base - 76, 12, 76, WS('#a85a3a'));
      px(g, x - 58, base - 76, 3, 76, WS('#d98a5a')); px(g, x + 46, base - 76, 3, 76, WS('#d98a5a'));
      px(g, x - 66, base - 94, 132, 22, WS('#7a2a28')); px(g, x - 66, base - 94, 132, 3, WS('#e8b64c')); px(g, x - 66, base - 75, 132, 3, WS('#e8b64c'));
      [-60, -36, -12, 12, 36, 58].forEach(o => poly(g, [[x + o - 7, base - 94], [x + o + 7, base - 94], [x + o, base - 104]], WS('#a83a30')));
      txtC(g, name, x, base - 88, '#ffe9b0', 2);
      for (let q = 0; q < 6; q++) { const lx = x - 40 + q * 16, sw = R(Math.sin(T * 2 + q) * 1); px(g, lx + sw, base - 72, 1, 7, '#3a2a1e'); ell(g, lx + sw, base - 63, 3, 4, q % 2 ? '#e8603c' : '#f2b13a'); if (dk > 0.3) alpha(g, 0.25, () => ell(g, lx + sw, base - 63, 7, 8, '#ffcf85')); }
    } else if (look === 'farm') {
      // gerbang kayu desa, dengan atap ijuk dan papan nama
      px(g, x - 56, base - 78, 8, 78, WS('#6a4a2c')); px(g, x + 48, base - 78, 8, 78, WS('#6a4a2c'));
      for (let q = 0; q < 6; q++) { px(g, x - 56, base - 70 + q * 12, 8, 1, WS('#4a321c')); px(g, x + 48, base - 70 + q * 12, 8, 1, WS('#4a321c')); }
      poly(g, [[x - 72, base - 76], [x + 72, base - 76], [x + 56, base - 98], [x - 56, base - 98]], WS('#8a7a4a'));
      for (let q = 0; q < 14; q++) px(g, x - 66 + q * 10, base - 80 - (q % 2) * 2, 2, 6, WS('#a8975c'));
      px(g, x - 52, base - 74, 104, 22, WS('#c89a58')); px(g, x - 52, base - 74, 104, 2, WS('#e2b878')); px(g, x - 52, base - 54, 104, 2, WS('#8a6232'));
      txtC(g, name, x, base - 68, '#3a2414', 2);
      [-1, 1].forEach(s => { for (let q = 0; q < 4; q++) { ell(g, x + s * (84 + q * 7), base - 4 - q * 2, 6, 3, WS('#5f9a4a')); } });
      px(g, x + 60, base - 38, 36, 4, WS('#8a6a40')); px(g, x + 62, base - 34, 3, 34, WS('#6a4a2c')); px(g, x + 90, base - 34, 3, 34, WS('#6a4a2c'));
    } else {
      // pelabuhan: gerbang biru, dermaga, kapal nelayan
      px(g, x - 80, base - 12, 160, 6, WS('#7a5a3a')); for (let q = 0; q < 16; q++) px(g, x - 80 + q * 10, base - 12, 1, 6, WS('#5a4028'));
      px(g, x - 66, base - 82, 6, 82, WS('#3a5a78')); px(g, x + 60, base - 82, 6, 82, WS('#3a5a78'));
      px(g, x - 72, base - 98, 144, 24, WS('#1f4a78')); px(g, x - 72, base - 98, 144, 3, WS('#9fd0e8')); px(g, x - 72, base - 77, 144, 3, WS('#9fd0e8'));
      txtC(g, name, x, base - 91, '#f4fbff', 2);
      const bob = R(Math.sin(T * 1.6) * 1);
      poly(g, [[x - 62, base - 22 + bob], [x + 10, base - 22 + bob], [x + 2, base - 8 + bob], [x - 56, base - 8 + bob]], WS('#c4473e')); px(g, x - 62, base - 24 + bob, 72, 3, WS('#f4ead2'));
      px(g, x - 38, base - 40 + bob, 20, 16, WS('#e8dcc0')); px(g, x - 34, base - 36 + bob, 5, 6, WS('#6a8ea0')); px(g, x - 26, base - 36 + bob, 5, 6, WS('#6a8ea0'));
      px(g, x - 24, base - 66 + bob, 2, 42, WS('#4a3a2a')); poly(g, [[x - 22, base - 64 + bob], [x - 22, base - 44 + bob], [x - 2, base - 44 + bob]], WS('#f4ead2'));
      for (let q = 0; q < 3; q++) { px(g, x + 28 + q * 16, base - 26 - (q % 2) * 10, 14, 12, WS('#b98a52')); px(g, x + 28 + q * 16, base - 26 - (q % 2) * 10, 14, 2, WS('#d8a96a')); }
    }
    return name;
  }
  function shelter(g, x, T) {
    x = R(x); const base = 224;
    px(g, x + 2, base - 4, 2, 4, '#1c1519');
    px(g, x, base - 44, 3, 44, WS('#6a6a74')); px(g, x + 58, base - 44, 3, 44, WS('#6a6a74'));
    poly(g, [[x - 6, base - 44], [x + 66, base - 44], [x + 62, base - 52], [x - 2, base - 52]], WS('#2f5a8a')); px(g, x - 6, base - 45, 72, 2, WS('#7aa8d0'));
    px(g, x + 5, base - 42, 50, 28, WS('#cfe6f0')); alpha(g, 0.35, () => px(g, x + 5, base - 42, 50, 28, '#8ab4c8')); px(g, x + 10, base - 38, 3, 20, '#ffffff');
    px(g, x + 6, base - 14, 46, 3, WS('#7a5a3a')); px(g, x + 8, base - 11, 3, 11, WS('#5a4028')); px(g, x + 46, base - 11, 3, 11, WS('#5a4028'));
    px(g, x + 66, base - 60, 2, 60, WS('#5a5a64')); ell(g, x + 67, base - 66, 8, 8, WS('#1f4a98')); ell(g, x + 67, base - 66, 6, 6, '#f6ecce'); px(g, x + 65, base - 70, 5, 8, WS('#1f4a98'));
  }
  function scenery(g, r, T, look, dist, v) {
    const k = clamp(T / STOP_T), dk = World.dark, lamp = World.lamp || 0;
    const ef = ease((k - 0.34) / 0.2), es = ease((k - 0.42) / 0.2), rev = !!r.place.rev; // pulang: desa dan pelabuhan memudar jadi kota
    const farm = look === 'farm' ? (rev ? 1 - ef : ef) : 0, sea = look === 'sea' ? (rev ? 1 - es : es) : 0, city = 1 - Math.max(farm, sea);
    World.drawSky(g, 0, 0, 640, 250);
    // ---- kota: gedung jauh, gedung tengah, deretan ruko
    if (city > 0.01) alpha(g, city, () => {
      lay(dist * 0.06, 52, 16, (x, i) => {
        const h = R(50 + noise(i, 2) * 56), w = R(34 + noise(i, 3) * 16); px(g, x, 196 - h, w, h + 20, WS('#8089a6')); px(g, x, 196 - h, w, 2, WS('#9aa2bd'));
        if (noise(i, 4) > 0.6) px(g, x + (w >> 1), 186 - h, 1, 10, WS('#6c7390'));
        if (dk > 0.4) for (let j = 0; j < 5; j++) if (noise(i, j + 9) > 0.55) px(g, x + 5 + (j % 3) * 9, 204 - h + ((j / 3) | 0) * 12, 3, 4, '#ffd88a');
      });
      lay(dist * 0.2, 76, 12, (x, i) => {
        const h = R(78 + noise(i, 12) * 52), w = R(58 + noise(i, 13) * 14), c = ['#9ba2ba', '#a99d94', '#8fa2b0', '#b0a6b8'][i % 4];
        px(g, x, 206 - h, w, h + 8, WS(c)); px(g, x, 206 - h, w, 3, WS('#c9ced9')); alpha(g, 0.16, () => px(g, x + w - 4, 206 - h, 4, h + 8, '#101018'));
        for (let yy = 206 - h + 9; yy < 198; yy += 9) for (let xx = x + 5; xx < x + w - 6; xx += 9) px(g, xx, yy, 5, 5, dk > 0.35 && noise(xx * 0.3 + i, yy * 0.3) > 0.55 ? '#ffd890' : WS('#586878'));
        if (noise(i, 14) > 0.55) { px(g, x + 8, 197 - h, 12, 9, WS('#7a6a5a')); px(g, x + 6, 195 - h, 16, 3, WS('#5a4a40')); }
      });
      lay(dist * 0.8, 118, 9, (x, i) => {
        const h = R(72 + noise(i, 21) * 20), w = 106, base = 213, top = base - h, c = ['#e0b27a', '#d98f6b', '#a9c4b4', '#d9c6a0', '#c98a8a', '#9fb7d0'][i % 6], ac = ['#c4473e', '#2f7a58', '#d89a2e'][i % 3];
        if (x > 660 || x < -130) return;
        px(g, x, top, w, h, WS(c)); px(g, x, top, w, 3, WS('#fff1d8')); alpha(g, 0.14, () => px(g, x + w - 5, top, 5, h, '#101018'));
        [14, 66].forEach(o => { px(g, x + o, top + 8, 22, 14, dk > 0.35 ? '#ffcf85' : WS('#3d4a5a')); px(g, x + o, top + 8, 22, 2, WS('#8a99a8')); px(g, x + o + 10, top + 8, 2, 14, WS('#8a99a8')); px(g, x + o - 2, top + 23, 26, 2, WS('#6a5a4a')); });
        const sign = ['WARUNG', 'TOKO', 'APOTEK', 'BENGKEL', 'KOPI', 'LAUNDRY', 'MEBEL', 'ATK', 'BAKSO'][i % 9], sw = textW(sign) + 8;
        px(g, x + 8, base - 47, sw, 9, WS('#2a2230')); txt(g, sign, x + 12, base - 45, '#fff1d0');
        for (let q = 0; q < 8; q++) { const cc = q % 2 ? WS('#f4ead2') : WS(ac); px(g, x + 3 + q * 12, base - 37, 12, 9, cc); px(g, x + 6 + q * 12, base - 28, 6, 2, cc); }
        px(g, x + 8, base - 25, 50, 25, WS('#2c3a44')); px(g, x + 10, base - 23, 46, 21, dk > 0.3 ? '#ffd28a' : WS('#7fa0ae'));
        for (let q = 0; q < 4; q++) px(g, x + 14 + q * 11, base - 20, 7, 8, WS(['#e0a85a', '#c4473e', '#7ab648', '#f2d36a'][(q + i) % 4]));
        px(g, x + 70, base - 27, 22, 27, WS('#6a4a30')); px(g, x + 73, base - 24, 16, 12, WS('#8ab0bc')); px(g, x + 87, base - 14, 2, 3, '#e8c060');
      });
    });
    // ---- desa: gunung, sawah, kelapa, gubuk
    if (farm > 0.01) alpha(g, farm, () => {
      for (let x = 0; x < 640; x += 4) { const hh = R(40 + Math.sin((x + dist * 0.04) * 0.011) * 16 + Math.sin((x + dist * 0.04) * 0.031) * 6); px(g, x, 200 - hh, 4, hh, WS('#7f95aa')); }
      const vx = R(wrap(460 - dist * 0.03, 900) - 130); for (let j = 0; j < 72; j++) { const hw = R(6 + j * 1.2); px(g, vx - hw, 128 + j, hw * 2, 1, WS(j < 7 ? '#d6dde8' : j < 36 ? '#6d7f9c' : '#647a96')); }
      for (let x = 0; x < 640; x += 4) { const hh = R(26 + Math.sin((x + dist * 0.12) * 0.015 + 2) * 12); px(g, x, 205 - hh, 4, hh, WS('#6f9a5a')); }
      for (let j = 0; j < 7; j++) { const y = 186 + j * 4; vgrad(g, 0, y, 640, 4, WS(j % 2 ? '#9cc260' : '#b4d46e'), WS(j % 2 ? '#8ab656' : '#a0c862')); for (let x = -8; x < 648; x += 7) px(g, R(wrap(x - dist * (0.25 + j * 0.07), 656)) - 8, y + 1, 3, 2, WS(j % 2 ? '#c8dc7e' : '#6f9a4a')); }
      lay(dist * 0.8, 330, 4, (x, i) => {
        if (x > 660 || x < -80) return; px(g, x + 6, 190, 3, 24, WS('#5a4028')); px(g, x + 40, 190, 3, 24, WS('#5a4028')); px(g, x + 3, 178, 44, 14, WS('#b99a62'));
        for (let q = 0; q < 11; q++) px(g, x + 5 + q * 4, 179, 1, 12, WS('#8a6a3a')); poly(g, [[x - 4, 180], [x + 54, 180], [x + 40, 160], [x + 10, 160]], WS('#a8975c')); px(g, x + 20, 184, 10, 8, '#2a1c14');
      });
      lay(dist * 1.0, 170, 8, (x, i) => {
        if (x > 680 || x < -60) return; const lean = (noise(i, 5) - 0.5) * 10, hgt = 54 + noise(i, 6) * 14; let tx = x;
        for (let j = 0; j < hgt; j++) { tx = x + R(Math.sin(j * 0.06 + i) * 2 + lean * (j / hgt)); px(g, tx, 214 - j, 3, 1, WS(j % 4 ? '#7a5a38' : '#5f432a')); }
        for (let f = 0; f < 9; f++) { const a = -Math.PI + (f / 8) * Math.PI; for (let s = 2; s < 20; s += 1) px(g, R(tx + 1 + Math.cos(a) * s), R(214 - hgt + Math.sin(a) * s * 0.55 + s * s * 0.012), 2, 1, WS(f % 2 ? '#3f7a3a' : '#4f8f46')); }
        ell(g, tx + 1, 214 - hgt + 3, 2, 2, WS('#6a4a2c')); ell(g, tx + 4, 214 - hgt + 4, 2, 2, WS('#5a3c22'));
      });
    });
    // ---- pelabuhan: laut, perahu, gudang, derek, camar
    if (sea > 0.01) alpha(g, sea, () => {
      vgrad(g, 0, 150, 640, 64, WS('#86bccb'), WS('#3f7f98'));
      for (let x = 0; x < 640; x += 4) { const hh = R(7 + Math.sin((x + dist * 0.04) * 0.02) * 5); if (hh > 8) px(g, x, 150 - hh, 4, hh, WS('#6f8aa0')); }
      for (let i = 0; i < 44; i++) { const gx = R(wrap(i * 47 - dist * 0.3 - T * 5 * (1 + i % 3), 660)) - 10; alpha(g, 0.35 + 0.35 * Math.sin(T * 3 + i), () => px(g, gx, 154 + (i * 13) % 56, 4 + (i % 5) * 2, 1, WS('#e4f4f6'))); }
      lay(dist * 0.25, 160, 6, (x, i) => { const b = R(Math.sin(T * 1.5 + i) * 1.4), y = 176 + (i % 3) * 8 + b; px(g, x, y, 26, 5, WS(['#c4473e', '#2f6a8a', '#d89a2e'][i % 3])); px(g, x + 2, y - 2, 22, 2, WS('#f4ead2')); px(g, x + 12, y - 22, 1, 20, WS('#4a3a2a')); poly(g, [[x + 13, y - 21], [x + 13, y - 4], [x + 24, y - 4]], WS(i % 2 ? '#f4ead2' : '#f2d36a')); });
      lay(dist * 0.8, 280, 4, (x, i) => {
        if (x > 660 || x < -140) return; px(g, x, 168, 92, 45, WS('#c9794f')); poly(g, [[x - 4, 168], [x + 96, 168], [x + 84, 154], [x + 8, 154]], WS('#8a96a4'));
        for (let q = 0; q < 12; q++) px(g, x + 4 + q * 8, 170, 1, 42, WS('#a85a38')); px(g, x + 36, 186, 26, 27, WS('#3a2a24'));
        px(g, x + 104, 130, 3, 84, WS('#e8b64c')); px(g, x + 104, 130, 50, 3, WS('#e8b64c')); px(g, x + 128, 133 + R(Math.sin(T * 0.8 + i) * 4 + 6), 1, 22, '#2a2a30'); px(g, x + 125, 155 + R(Math.sin(T * 0.8 + i) * 4 + 6), 7, 5, '#c4473e');
        for (let q = 0; q < 3; q++) { px(g, x + 160 + q * 14, 200 - (q % 2) * 12, 13, 12, WS('#b98a52')); px(g, x + 160 + q * 14, 200 - (q % 2) * 12, 13, 2, WS('#d8a96a')); }
      });
      for (let i = 0; i < 5; i++) { const gx = R(wrap(i * 190 + 60 - dist * 0.5 - T * (14 + i * 3), 800)) - 80, gy = R(96 + (i * 17) % 40 + Math.sin(T * 1.7 + i) * 6), up = Math.sin(T * 8 + i * 2) > 0; px(g, gx, gy + (up ? 0 : 2), 4, 1, '#f6f6fa'); px(g, gx + 4, gy + (up ? 2 : 0), 4, 1, '#f6f6fa'); px(g, gx + 3, gy + 1, 2, 1, '#cfd2dc'); }
    });
    // ---- landmark tujuan (berhenti pas di depan jendela tengah) dan halte (di depan pintu)
    const ax = (f, c) => c + (r.D - dist) * f;
    if (!r.place.noMark && ax(0.9, 352) < 900) landmark(g, look, ax(0.9, 352), T, dk);
    // ---- trotoar dan jalan
    vgrad(g, 0, 213, 640, 11, WS(farm > 0.5 ? '#a8946a' : '#b3aca0'), WS(farm > 0.5 ? '#8f7c54' : '#9a948a'));
    for (let x = -20; x < 660; x += 22) px(g, R(wrap(x - dist * 1.3, 660)) - 20, 213, 1, 11, WS('#7a746c'));
    px(g, 0, 223, 640, 2, WS('#d6d0c4')); px(g, 0, 225, 640, 21, WS('#4c4c56')); px(g, 0, 225, 640, 1, WS('#2c2c34'));
    for (let i = 0; i < 70; i++) px(g, R(wrap(i * 61 - dist * 1.4, 640)), 227 + (i * 7) % 17, 2, 1, WS(i % 2 ? '#5a5a64' : '#3e3e48'));
    for (let x = -30; x < 660; x += 52) px(g, R(wrap(x - dist * 1.1, 676)) - 30, 236, 26, 2, WS('#e8dfb8'));
    // ---- lalu lintas lawan arah
    lay(dist * 1.0 + T * 190, 520, 5, (x, i) => { if (x > -70 && x < 660) vehicle(g, x, 242 - (i % 2) * 3, i % 2 ? 1 : 2, ['#c4473e', '#2f6a8a', '#e8b64c', '#4f8a5a', '#8a5aa0'][i % 5], ['#2a2630', '#f4ead2', '#d9c6a0'][i % 3]); });
    // ---- pejalan kaki, pohon, tiang lampu, halte
    if (farm < 0.5) lay(dist * 1.3, 260, 5, (x, i) => { if (x < -50 || x > 680) return; px(g, x + 6, 192, 4, 32, WS('#5a4028')); ell(g, x + 8, 188, 16, 15, WS('#4f8a4a')); ell(g, x + 4, 184, 10, 8, WS('#6aa458')); ell(g, x + 14, 192, 8, 6, WS('#3f7a3c')); px(g, x, 222, 16, 3, WS('#6a5a4a')); });
    lay(dist * 1.3, 190, 6, (x, i) => {
      if (x < -20 || x > 680) return; px(g, x, 130, 4, 94, WS('#3a3a44')); px(g, x, 130, 1, 94, WS('#5a5a66')); px(g, x - 10, 128, 16, 3, WS('#3a3a44')); px(g, x - 12, 130, 6, 4, WS('#e8e4cc'));
      if (lamp > 0.15) { alpha(g, 0.3 * lamp, () => ell(g, x - 9, 136, 18, 18, '#ffd88a')); alpha(g, 0.5 * lamp, () => ell(g, x - 9, 132, 5, 4, '#fff0b8')); }
      if (v > 0.7) alpha(g, 0.18 * v, () => px(g, x + 8, 130, 4, 94, '#3a3a44'));
    });
    shelter(g, ax(1.3, 478), T);
  }
  function busInterior(g, r, T, v, jolt, p) {
    const dk = World.dark, I = (c, m = 0.8) => WS(c, m), a = r.sa, bell = T > BRAKE0 - 0.6 && T < STOP_T + 0.6, arrived = T >= STOP_T;
    const WB = WIN_Y + WIN_H; // dasar jendela (ambang)
    g.save(); g.translate(0, jolt);
    // --- langit-langit, lampu tabung, panel tujuan (lebih tipis karena kamera maju ke jendela)
    vgrad(g, 0, -10, 640, 64, I('#ebe7dc'), I('#d0cbbe'));
    for (let x = 0; x < 640; x += 80) px(g, x, -10, 2, 64, I('#bdb8ab'));
    [[70, 180], [390, 180]].forEach(([x, w]) => {
      px(g, x - 2, 10, w + 4, 8, I('#8a8a92')); px(g, x, 11, w, 6, dk > 0.2 ? '#fffbe8' : '#f4f1e4'); px(g, x, 11, w, 1, '#ffffff');
      alpha(g, 0.05 + dk * 0.15, () => { for (let j = 0; j < 40; j++) px(g, x - j * 0.5, 18 + j * 1.6, w + j, 2, '#ffe9b0'); });
    });
    px(g, 232, 3, 176, 40, '#1a1a22'); px(g, 234, 5, 172, 36, '#0b0a10'); px(g, 232, 3, 176, 1, '#4a4a56');
    const amber = '#ffb43a', green = '#6fe8a8', col = arrived ? (Math.floor(T * 2.5) % 2 ? green : '#c8ffe0') : amber;
    txt(g, 'JALUR 07', 238, 8, '#8a5a1a'); const tt = World.timeText(); txt(g, tt, 402 - textW(tt), 8, amber);
    txtC(g, arrived ? 'TIBA DI' : 'MENUJU', 320, 8, arrived ? green : '#c89038');
    const nm = r.place.name; txtC(g, nm, 320, 17, col, 2);
    px(g, 242, 33, 156, 1, '#3a3042'); for (let x = 242; x < 398; x += 6) px(g, x, 34, 3, 1, '#3a3042');
    const bx = R(lerp(242, 396, clamp(T / STOP_T))); px(g, 242, 33, bx - 242, 2, amber); px(g, bx - 2, 31, 5, 4, '#fff3c8');
    // --- jendela: tiga jendela besar, tiang pemisah tipis
    const wins = WINS, wall = I('#c8c4b8');
    [[0, 6], [209, 12], [424, 12]].forEach(([x, w]) => { vgrad(g, x, 54, w, WB - 54, I('#d4d0c4'), I('#bdb8ac')); px(g, x + w - 2, 54, 2, WB - 54, I('#7a767c')); px(g, x, 54, 1, WB - 54, I('#ece8de')); });
    px(g, 0, 54, 640, 4, I('#8a868c')); px(g, 0, 54, 640, 1, I('#d8d4cc'));
    wins.forEach(([x, y, w, h]) => {
      px(g, x, y, w, 3, '#15151a'); px(g, x, y + h - 3, w, 3, '#15151a'); px(g, x, y, 3, h, '#15151a'); px(g, x + w - 3, y, 3, h, '#15151a');
      px(g, x + 3, y + 3, w - 6, 1, I('#b8b4aa')); px(g, x + 3, y + h - 4, w - 6, 1, I('#b8b4aa'));
      // bayangan tipis di tepi atas kaca, memberi kesan kedalaman saat kamera dekat
      for (let k = 0; k < 7; k++) alpha(g, 0.24 * (1 - k / 7), () => px(g, x + 3, y + 4 + k, w - 6, 1, '#0c0a14'));
      [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].forEach(([cx, cy, sx, sy]) => [5, 3, 2, 1].forEach((n, q) => px(g, sx > 0 ? x + cx : x + cx - n, sy > 0 ? y + cy + q : y + cy - q - 1, n, 1, wall)));
    });
    // pintu otomatis di jendela kanan: dua daun geser
    const dT = WIN_Y + 5, dB = WB - 5, dH = dB - dT, lw = R(96 * (1 - p));
    if (lw > 0) [[442, 'L'], [634 - lw, 'R']].forEach(([x, s]) => {
      px(g, x, dT, lw, 3, '#1c1c22'); px(g, x, dB - 6, lw, 6, '#1c1c22'); px(g, x, dT, 3, dH, '#1c1c22'); px(g, x + lw - 3, dT, 3, dH, '#1c1c22');
      alpha(g, 0.16, () => px(g, x + 3, dT + 3, lw - 6, dH - 9, '#bfe0f0'));
      alpha(g, 0.12, () => { for (let j = 0; j < 40; j++) px(g, x + 8 + j * 2 - (j * j >> 6), dT + 6 + j * 5, 3, 3, '#ffffff'); });
      px(g, s === 'L' ? x + lw - 8 : x + 5, WIN_Y + 92, 3, 56, '#c8c8d0'); px(g, s === 'L' ? x + lw - 8 : x + 5, WIN_Y + 92, 1, 56, '#f4f4fa');
    });
    for (let q = 0; q < 12; q++) { px(g, 442 + q * 16, WB - 8, 8, 8, '#e8c23a'); px(g, 450 + q * 16, WB - 8, 8, 8, '#2a2a30'); }
    // ambang jendela dan dinding bawah
    px(g, 0, WB, 640, 10, I('#8d8a90')); px(g, 0, WB, 640, 1, I('#e8e4dc')); px(g, 0, WB + 8, 640, 2, I('#4e4a52'));
    vgrad(g, 0, WB + 10, 640, 60, I('#585d72'), I('#3a3e52')); for (let x = 0; x < 640; x += 40) px(g, x, WB + 10, 1, 60, I('#2e3144'));
    // tiang pegangan vertikal
    [215, 430].forEach(x => { px(g, x - 2, 51, 5, WB - 41, '#5c5c64'); px(g, x - 1, 51, 3, WB - 41, '#c4c4cc'); px(g, x - 1, 51, 1, WB - 41, '#f4f4fa'); });
    const sbx = 423, sby = 148;
    px(g, sbx, sby, 15, 26, '#1a1a22'); px(g, sbx + 1, sby + 1, 13, 1, '#4a4a56'); px(g, sbx + 4, sby + 4, 7, 7, bell && Math.floor(T * 4) % 2 ? '#ff5040' : '#5a2020'); txt(g, 'STOP', sbx, sby + 15, bell ? '#ffd0c0' : '#8a8a92');
    if (bell) alpha(g, 0.3, () => ell(g, sbx + 7, sby + 7, 10, 10, '#ff7060'));
    // kursi biru: hanya bagian atas sandaran yang terlihat di bawah jendela
    for (let i = 0; i < 4; i++) {
      const x = 20 + i * 160, y = 322;
      px(g, x, y + 1, 120, 100, '#141c30'); px(g, x + 2, y, 116, 100, '#1c2a48');
      vgrad(g, x + 4, y + 2, 112, 98, I('#35568c'), I('#243e6a')); px(g, x + 4, y + 2, 112, 2, I('#5a7cb4'));
      for (let j = 0; j < 4; j++) px(g, x + 28 * (j + 1), y + 4, 1, 96, I('#1c2e50'));
      for (let j = 0; j < 7; j++) px(g, x + 8, y + 12 + j * 12, 104, 1, I('#2a4474'));
      vgrad(g, x + 30, y - 6, 60, 12, I('#4a6aa0'), I('#35548a')); px(g, x + 30, y - 6, 60, 1, I('#7a9ac8'));
      px(g, x + 8, y - 4, 22, 3, '#5c5c64'); px(g, x + 8, y - 4, 22, 1, '#d4d4dc'); px(g, x + 90, y - 4, 22, 3, '#5c5c64'); px(g, x + 90, y - 4, 22, 1, '#d4d4dc');
    }
    // --- pegangan tangan, dan rel atas
    px(g, 0, 48, 640, 5, '#5c5c64'); px(g, 0, 48, 640, 2, '#c4c4cc'); px(g, 0, 48, 640, 1, '#f4f4fa'); for (let x = 60; x < 640; x += 120) { px(g, x, 44, 4, 6, '#3a3a42'); }
    [90, 150, 300, 340, 500, 570].forEach((sx, i) => {
      const ai = a * (0.8 + (i % 3) * 0.14) + Math.sin(T * 2.3 + i) * 0.02 * v, L = 44 + (i % 2) * 5, ex = sx + Math.sin(ai) * L, ey = 52 + Math.cos(ai) * L;
      for (let q = 0; q <= L; q += 1) { const f = q / L, cx = sx + Math.sin(ai * f) * q * 0.98, cy = 52 + Math.cos(ai) * q; px(g, cx - 1, cy, 3, 1, '#26262e'); }
      for (let q = 0; q < 14; q++) { const an = q * Math.PI / 7; px(g, ex + Math.cos(an) * 7 - 1, ey + 7 + Math.sin(an) * 7, 2, 2, q % 3 ? '#e8e8f0' : '#a8a8b4'); }
    });
    // pantulan cahaya lampu, vinyet atas dan bawah
    if (dk > 0.1) alpha(g, dk * 0.2, () => px(g, 0, 54, 640, WB - 54, '#ffd88a'));
    for (let j = 0; j < 26; j++) { alpha(g, 0.28 * (1 - j / 26), () => px(g, 0, 330 + j, 640, 1, '#0a0812')); }
    g.restore();
  }
  function drawRide(g) {
    const r = ride, T = r.T, v = rideSpeed(T), dist = distAt(r.tbl, T), look = r.place.look, since = T - STOP_T;
    const jolt = R(Math.sin(t * 13) * v * 0.7 + Math.sin(t * 5.3) * v * 0.5 + r.bump * Math.sin(T * 50) * 1.6 + (since > 0 ? Math.sin(since * 30) * Math.exp(-since * 8) * 2 : 0));
    const p = ease((T - DOOR0) / (DOOR1 - DOOR0)), lean = R(r.sa * 16);
    // pemandangan digambar utuh di kanvas kecil, lalu dipotong dan diperbesar (ZOOM) ke tiga jendela: kamera terasa dekat ke kaca.
    // Bus yang miring saat rem atau belok ikut menggeser pandangan sedikit ke samping.
    const sc = sceneCv.getContext('2d'); sc.imageSmoothingEnabled = false;
    scenery(sc, r, T, look, dist, v);
    const SH = WIN_H / ZOOM, SW = 640 / ZOOM, sx = R(122 + r.sa * 10), sy = SCENE_H - 4 - SH;
    g.save(); g.beginPath(); WINS.forEach(([x, y, w, h]) => g.rect(x, y + jolt, w, h)); g.clip();
    g.drawImage(sceneCv, sx, sy, SW, SH, 0, WIN_Y + R(-jolt * 0.3), 640, WIN_H);
    alpha(g, 0.1, () => px(g, 0, 0, 640, 360, '#bfe6ff'));
    // kilap kaca yang pelan bergeser, dan hujan kalau cuaca hujan
    for (let y = WIN_Y; y < WIN_Y + WIN_H; y += 2) { const gx = R(wrap(t * 22 + (WIN_Y + WIN_H - y) * 0.55, 760)) - 60; alpha(g, 0.07, () => px(g, gx, y, 26, 2, '#ffffff')); alpha(g, 0.04, () => px(g, gx + 40, y, 10, 2, '#ffffff')); }
    const rain = World.fx ? World.fx.rain : 0;
    if (rain > 0.1) for (let i = 0; i < 48; i++) { const rx = R(wrap(i * 53 + t * (40 + v * 160), 640)), ry = R(wrap(i * 37 + t * (90 + (i % 5) * 40), WIN_H)) + WIN_Y; alpha(g, 0.5, () => { px(g, rx, ry, 1, 5, '#dfeaf5'); px(g, rx - 1, ry + 4, 1, 2, '#dfeaf5'); }); }
    g.restore();
    busInterior(g, r, T, v, jolt, p);
    // banner tiba setelah pintu terbuka
    if (T > DOOR0) {
      const e = ease((T - DOOR0) / 0.4), msg = 'TIBA DI ' + r.place.name, w = textW(msg, 2) + 26, y = R(lerp(-20, 66, e));
      plate(g, 320, y, w, 22, '#1f5a44', '#f3e9ca'); txtC(g, msg, 320, y + 8, '#fff6dc', 2);
    }
    if (T < 0.45) alpha(g, 1 - T / 0.45, () => px(g, 0, 0, 640, 360, '#120d14'));
    if (T > 1.2 && T < BRAKE0 - 0.4 && !r.ff) alpha(g, 0.55, () => txtC(g, 'KETUK UNTUK MEMPERCEPAT', 320, 346, '#efe2c5'));
  }

  function depart() {
    const p = sel;
    if (!p || p.soon) { say('TEMPAT INI MENYUSUL DI UPDATE BERIKUTNYA'); sfx('deny'); return; }
    if (!busRuns()) { say('BUS SUDAH TIDAK JALAN, BESOK PAGI LAGI'); sfx('deny'); return; }
    if (!shop.spend(p.fare)) { say('UANG BELUM CUKUP'); sfx('deny'); return; }
    sfx('register');
    { const tbl = buildDist(); ride = { place: p, T: 0, from: World.total, fired: {}, tbl, D: distAt(tbl, RIDE), sa: 0, sv: 0, pv: 0, bump: 0, ff: false }; }
    phase = 'ride';
  }

  return {
    queueReturn(p) { back = p; },
    enter() {
      phase = 'map'; T = 0; selT = 0; sel = null; ride = null; noteT = 0; fired = {};
      if (back) {
        // perjalanan pulang: animasi sama dengan pergi, tanpa ongkos, berakhir di halte jalan warung
        const from = back, tbl = buildDist(); back = null;
        ride = { place: { id: 'home', name: 'WARUNG SENJA', look: from.look, min: from.min, fare: 0, rev: true, noMark: true }, T: 0, from: World.total, fired: {}, tbl, D: distAt(tbl, RIDE), sa: 0, sv: 0, pv: 0, bump: 0, ff: false };
        phase = 'ride';
      }
    },
    busy: () => phase === 'ride',
    move(x, y) { mouse = [x, y]; },
    clickable(x, y) {
      if (phase !== 'map') return false;
      return inRect(BACK, x, y) || BUS_PLACES.some(p => inRect(pinRect(p), x, y)) || (sel && !sel.soon && inRect(GO, x, y));
    },
    down(x, y) {
      mouse = [x, y];
      if (phase === 'ride' && ride && ride.T > 1.2 && ride.T < BRAKE0 - 0.4) { ride.ff = true; return; }
      if (phase !== 'map') return;
      if (inRect(BACK, x, y)) { sfx('uiTap'); onLeave(); return; }
      const p = BUS_PLACES.find(q => inRect(pinRect(q), x, y));
      if (p) { if (sel !== p) selT = t; sel = p; sfx('page'); if (p.soon) say('PELABUHAN IKAN: NEXT UPDATE'); return; }
      if (sel && inRect(GO, x, y)) depart();
    },
    update(dt) {
      t += dt; T += dt; noteT = Math.max(0, noteT - dt);
      if (phase === 'ride') {
        const r = ride, T0 = r.T; r.T += dt * (r.ff && T0 < BRAKE0 - 0.3 ? 3.4 : 1);
        const T = r.T, v = rideSpeed(T), acc = dt > 0 ? clamp((v - r.pv) / dt, -1.6, 1.6) : 0; r.pv = v;
        r.bump = Math.max(0, r.bump - dt * 3.5); if (v > 0.35 && Math.random() < dt * 0.9) { r.bump = 1; r.sv += (Math.random() - 0.5) * 1.2; }
        r.sv += (-acc * 8.5 - 24 * r.sa - 2.6 * r.sv) * dt; r.sa = clamp(r.sa + r.sv * dt, -0.5, 0.5);
        // jam ikut berjalan selama perjalanan, selesai tepat saat bus berhenti
        World.sleepTo(r.from + r.place.min * ease((T - T_MOVE) / (STOP_T - T_MOVE)));
        if (T > 0.2 && !r.fired.go) { r.fired.go = true; sfx('streetDoor'); }
        if (T > BRAKE0 - 0.5 && !r.fired.bell) { r.fired.bell = true; sfx('deskBell'); }
        if (T >= STOP_T && !r.fired.stop) { r.fired.stop = true; sfx('uiClose'); }
        if (T >= DOOR0 && !r.fired.open) { r.fired.open = true; sfx('streetDoor'); }
        if (T >= RIDE) { World.sleepTo(r.from + r.place.min); shop.persist(); phase = 'done'; onLeave(r.place); }
      }
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      if (phase === 'ride' || phase === 'done') { if (ride) drawRide(g); return; }
      drawMap(g);
      if (noteT > 0) { const w = textW(note) + 16; alpha(g, clamp(noteT * 2), () => { px(g, 320 - w / 2, 336, w, 15, '#1c1519'); txtC(g, note, 320, 341, '#ffe9bd'); }); }
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< KELUAR', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      const cash = rp(shop.money()), cw = textW(cash) + 14;
      hudPlate(g, 634 - cw, 5, cw, 13, false);
      txt(g, cash, 641 - cw, 9, '#ffe2a6');
    },
  };
}

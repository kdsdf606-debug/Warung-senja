// Kasir Toko Makmur: tempat baru di ujung lorong, tanpa karakter.
// Dibuat cepat: barang tertata di ban berjalan, scanner menyapu semuanya (selalu < 1 detik),
// bayar satu ketukan "UANG PAS", ketuk atau seret uang dari dompet ke nampan, kembalian keluar dari laci mesin.

const KASIR_DENOMS = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100];
const KASIR_NOTE = {
  100000: ['#c4473e', '#f0a092'], 50000: ['#3f6fb0', '#9cc0ea'], 20000: ['#3f8a5c', '#9fd6aa'],
  10000: ['#7a59a6', '#c9b2e6'], 5000: ['#a8763e', '#e8c58e'], 2000: ['#7c8590', '#c9d0d8'], 1000: ['#4f8f86', '#a9dcd2'],
};

// ===== Alat gambar kecil khusus kasir =====
const kMix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * t).toString(16).padStart(2, '0')).join(''); };
// Persegi panjang dengan sudut membulat (per piksel supaya tetap tajam).
function kRound(g, x, y, w, h, r, c) {
  g.fillStyle = c;
  for (let j = 0; j < h; j++) {
    const d = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
    const inset = d > 0 ? Math.ceil(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
    g.fillRect(Math.round(x + inset), Math.round(y + j), Math.max(0, w - inset * 2), 1);
  }
}
// Warna bertahap dari atas ke bawah (beberapa pita saja, bukan gradasi halus, supaya tetap piksel).
function kGrad(g, x, y, w, h, c1, c2, steps = 6) {
  for (let i = 0; i < steps; i++) { const y0 = Math.round(y + h * i / steps), y1 = Math.round(y + h * (i + 1) / steps); px(g, x, y0, w, y1 - y0, kMix(c1, c2, steps > 1 ? i / (steps - 1) : 0)); }
}
const kNum = d => String(d / 1000).replace('.', ',');

// ===== Uang: lembaran dan koin digambar sekali lalu disimpan =====
const kNoteCache = {};
function kNoteSprite(d) {
  if (kNoteCache[d]) return kNoteCache[d];
  const W = 48, H = 24, [c, c2] = KASIR_NOTE[d];
  const dark = kMix(c, '#000000', 0.55), mid = kMix(c, '#000000', 0.28), paper = kMix(c2, '#fff8e8', 0.5), tint = kMix(c2, c, 0.35), light = kMix(c2, '#ffffff', 0.55);
  return kNoteCache[d] = layer(W, H, q => {
    kRound(q, 0, 0, W, H, 2, dark);
    kRound(q, 1, 1, W - 2, H - 2, 2, paper);
    // Pita warna di kanan, makin ke kanan makin pekat.
    const bx = 30;
    for (let x = bx; x < W - 1; x++) px(q, x, 1, 1, H - 2, kMix(kMix(c, c2, 0.28), c, (x - bx) / (W - bx)));
    // Pola gelombang halus di bagian kertas dan garis serong di pita.
    for (let x = 2; x < bx; x++) {
      px(q, x, Math.round(12 + Math.sin(x * 0.5) * 5), 1, 1, tint); px(q, x, Math.round(12 + Math.sin(x * 0.5 + 2.2) * 5), 1, 1, tint);
      px(q, x, Math.round(12 + Math.sin(x * 0.5 + 4.1) * 5), 1, 1, light);
    }
    for (let y = 2; y < H - 2; y++) for (let x = bx + 1; x < W - 2; x++) if ((x + y * 2) % 6 === 0) px(q, x, y, 1, 1, kMix(c, '#000000', 0.2));
    // Medali potret: kepala dan bahu.
    ell(q, 16, 13, 8, 8, mid); ell(q, 16, 13, 7, 7, light); ell(q, 16, 13, 6, 6, kMix(c2, '#ffffff', 0.25));
    ell(q, 16, 11, 2, 3, dark); ell(q, 16, 18, 5, 3, dark); px(q, 14, 14, 5, 1, kMix(c2, '#ffffff', 0.25));
    // Benang pengaman dan bingkai tipis.
    for (let y = 2; y < H - 2; y += 2) px(q, bx - 1, y, 1, 1, '#e6e9ed');
    g_line(q, 2, 2, W - 4, 1, tint); g_line(q, 2, H - 3, W - 4, 1, tint);
    // Angka: kecil di pojok kiri atas (terbaca saat tertumpuk), besar di pojok kanan bawah.
    txt(q, kNum(d), 3, 3, dark);
    txt(q, 'LM', W - 3 - textW('LM'), 3, '#fff6e2');
    const big = kNum(d), bw = textW(big, 2), bxn = W - 3 - bw;
    txt(q, big, bxn + 1, 12, dark, 2); txt(q, big, bxn, 11, '#fffaf0', 2);
    // Kilau tepi atas dan bayangan tepi bawah.
    g_line(q, 2, 1, W - 4, 1, kMix(paper, '#ffffff', 0.6)); g_line(q, 2, H - 2, W - 4, 1, kMix(c, '#000000', 0.4));
  });
}
const g_line = (g, x, y, w, h, c) => px(g, x, y, w, h, c);
const kCoinCache = {};
function kCoinSprite(d) {
  if (kCoinCache[d]) return kCoinCache[d];
  const r = d === 500 ? 9 : d === 200 ? 8 : 7, S = r * 2 + 3, cx = r + 1, cy = r + 1;
  const gold = d === 500, ring = gold ? '#a9812a' : '#8b9199', face = gold ? '#e3bf5c' : d === 200 ? '#d9dde2' : '#c6cbd1', edge = gold ? '#6b4f14' : '#4a4f56';
  return kCoinCache[d] = layer(S, S, q => {
    ell(q, cx + 1, cy + 1, r, r, 'rgba(0,0,0,.35)');
    ell(q, cx, cy, r, r, edge); ell(q, cx, cy, r - 1, r - 1, ring); ell(q, cx, cy, r - 2, r - 2, face);
    // Tepi bergerigi.
    for (let a = 0; a < 6.28; a += 0.5) px(q, cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), 1, 1, kMix(ring, '#000000', 0.25));
    px(q, cx - r + 3, cy - r + 3, 3, 1, '#ffffff'); px(q, cx - r + 3, cy - r + 4, 1, 2, '#ffffff');
    const s = kNum(d); txt(q, s, cx - Math.floor(textW(s) / 2), cy - 2, kMix(ring, '#000000', 0.45));
  });
}
const kMoneySprite = d => d >= 1000 ? kNoteSprite(d) : kCoinSprite(d);
function kDrawMoney(g, d, cx, cy, hot) {
  const s = kMoneySprite(d), x = Math.round(cx - s.width / 2), y = Math.round(cy - s.height / 2);
  g.imageSmoothingEnabled = false; g.drawImage(s, x, y);
  if (hot) { g.globalAlpha = 0.22; px(g, x + 1, y + 1, s.width - 2, s.height - 2, '#ffffff'); g.globalAlpha = 1; }
}

function createKasir(o) {
  const { shop, basket, groups, total, icon, rp, say } = o;
  // Ban berjalan: barang ditaruh di GRID, lalu bergeser ke arah scanner saat dihitung.
  const BELT = { x: 10, y: 162, w: 396, h: 172 }, SURF = { x: 24, y: 170, w: 348, h: 146 };
  const GRID = { x: 30, y: 178, w: 300, h: 136 }, SHIFT_MAX = 38;
  const BAG = { x: 412, y: 184, w: 90, h: 82 }, TRAY = { x: 512, y: 190, w: 120, h: 44 }, EXACT = { x: 512, y: 240, w: 120, h: 20 };
  const TRAY_DROP = { x: TRAY.x - 14, y: TRAY.y - 24, w: TRAY.w + 28, h: TRAY.h + 56 };
  const WALLET = { x: 410, y: 268, w: 226, h: 92 }, DRAWER_C = [532, 182];
  const k = { st: 'idle', sig: '', scanT: 0, shown: 0, beep: 0, tendered: 0, tray: [], doneT: 0, change: 0, paid: 0, finishT: -1, flights: [], bagGone: 0, receipt: 0, lastName: '', shake: 0, t: 0, shift: 0, pops: [], drag: null, drawer: 0, flash: 0, endT: 1.9, landT: 0, phase: 0 };
  let art = null, frontPanel = null;

  const sigOf = () => basket.join(',');
  const greedy = n => { const out = []; KASIR_DENOMS.forEach(d => { const c = Math.floor((n + 1e-6) / d); if (c > 0) { out.push([d, c]); n -= c * d; } }); return out; };
  const pendingChange = () => (k.st === 'done' && k.change > 0 && k.doneT < k.landT ? k.change : 0);
  const wallet = () => greedy(Math.max(0, shop.money() - (k.st === 'done' ? 0 : k.tendered) - pendingChange()));
  // Barang ditumpahkan dari keranjang ke ban: bertumpuk acak, tapi tiap barang punya tempat tetap
  // (dihitung dari jenis + urutan kemunculannya) supaya tidak melompat saat ada yang dibatalkan.
  const hashOf = str => { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 100003; return h; };
  function cells() {
    const seen = {}, n = basket.length, spread = Math.min(1, 0.6 + n / 160);
    const out = basket.map(id => {
      const occ = seen[id] = (seen[id] || 0) + 1, h = hashOf(id + '#' + occ);
      const a = (noise(h, 1) + noise(h, 2) + noise(h, 5) + noise(h, 8)) / 4, b = (noise(h, 3) + noise(h, 4) + noise(h, 9)) / 3;
      const s = (n > 60 ? 0.7 : 0.82) + noise(h, 6) * 0.1, w = 64 * s, hh = 44 * s;
      const da = (a - 0.5) * 2, db = (b - 0.5) * 2, mound = Math.max(0, 1 - Math.hypot(da, db)) ** 1.5 * 22 * spread;
      const cx = GRID.x + GRID.w * 0.5 + da * GRID.w * 0.55 * spread, cy = GRID.y + GRID.h * 0.62 + db * GRID.h * 0.55 * spread - mound;
      const x = Math.max(GRID.x, Math.min(GRID.x + GRID.w - w, cx - w / 2)) + k.shift, y = Math.max(GRID.y, Math.min(GRID.y + GRID.h - hh, cy - hh / 2));
      return { id, count: 1, x, y, w, h: hh, s, flip: noise(h, 7) < 0.4 };
    });
    out.sort((p, q) => p.x - q.x);
    return out;
  }
  const cellAt = (x, y) => { const hit = cells().filter(c => x >= c.x + c.w * 0.15 && x < c.x + c.w * 0.85 && y >= c.y + c.h * 0.15 && y < c.y + c.h * 0.9); return hit.sort((p, q) => q.y - p.y)[0] || null; };

  // Letak uang di dompet: lembaran mengipas di saku kiri, koin berjajar di bantalan kanan.
  function noteSpots() {
    const list = wallet(), notes = list.filter(([d]) => d >= 1000), coins = list.filter(([d]) => d < 1000), out = [];
    const step = notes.length > 1 ? Math.min(30, (144 - 48 - 6) / (notes.length - 1)) : 0;
    notes.forEach(([d, c], i) => out.push({ d, c, x: WALLET.x + 10 + i * step, y: WALLET.y + 9 - (i % 2) * 2, w: 48, h: 22, hitW: i === notes.length - 1 ? 48 : Math.max(10, step) }));
    coins.forEach(([d, c], i) => out.push({ d, c, coin: true, x: WALLET.x + 164 + i * 21, y: WALLET.y + 50, w: 20, h: 20, hitW: 20 }));
    return out;
  }
  const spotAt = (x, y) => noteSpots().slice().reverse().find(s => x >= s.x && x < s.x + s.hitW && y >= s.y && y < s.y + s.h);
  const spotCenter = s => [s.x + s.w / 2, s.y + s.h / 2];
  const traySlot = i => [TRAY.x + 32 + (i % 6) * 11, TRAY.y + 22 + (i % 2) * 3];

  function reset() {
    k.st = 'idle'; k.sig = ''; k.scanT = 0; k.shown = 0; k.tendered = 0; k.tray = []; k.finishT = -1; k.receipt = 0; k.lastName = ''; k.drag = null; k.pops = []; k.shift = 0;
    k.flights = k.flights.filter(f => f.kind === 'bag');
  }
  function startScan() { k.st = 'scan'; k.sig = sigOf(); k.scanT = 0; k.shown = 0; k.receipt = 0; k.tendered = 0; k.tray = []; k.drag = null; }
  // Satu lembar (atau koin) berpindah ke nampan. from = titik tengah asal.
  function tender(d, from, delay = 0) {
    k.tendered += d;
    const i = k.tray.length, [tx, ty] = traySlot(i);
    k.tray.push({ d, at: k.t + delay + 0.2 });
    k.flights.push({ kind: 'cash', d, x0: from[0], y0: from[1], x1: tx, y1: ty, t: -delay / 0.2, dur: 0.2 });
  }
  function finish() {
    const sum = total();
    if (!sum || shop.money() < sum) { k.finishT = -1; return; }
    const cs = cells();
    groups().forEach(([id, n]) => shop.buyStock(id, n, n * MARKET_PRICES[id]));
    cs.forEach((c, i) => k.flights.push({ kind: 'item', id: c.id, x0: c.x + c.w / 2, y0: c.y + c.h / 2, x1: BAG.x + 45 + (i % 3 - 1) * 12, y1: BAG.y + 30, t: -i * Math.min(0.03, 0.3 / cs.length), dur: 0.32, s: c.s }));
    basket.length = 0;
    k.change = k.tendered - sum; k.paid = sum; k.st = 'done'; k.doneT = 0; k.receipt += 3; k.finishT = -1; k.phase = 0;
    // Daftar kembalian: lembar terbesar dulu, paling banyak 7 benda terlihat.
    k.changeList = [];
    greedy(k.change).forEach(([d, n]) => { for (let i = 0; i < n && k.changeList.length < 7; i++) k.changeList.push(d); });
    k.endT = k.change > 0 ? 2.7 : 1.9; k.landT = k.change > 0 ? 1.75 + k.changeList.length * 0.1 : 0;
    sfx('register'); o.flash();
  }
  function voidOne(c) {
    const i = basket.lastIndexOf(c.id);
    if (i < 0) return;
    basket.splice(i, 1); k.sig = sigOf();
    k.flights.push({ kind: 'void', id: c.id, x0: c.x + c.w / 2, y0: c.y + c.h / 2, x1: -40, y1: c.y - 40, t: 0, dur: 0.3, s: c.s });
    k.receipt++; k.lastName = 'BATAL ' + STOCK_NAMES[c.id];
    sfx('scanVoid');
    if (!basket.length) { k.tray = []; k.tendered = 0; k.st = 'idle'; k.sig = ''; k.shift = 0; }
    else if (k.st === 'pay' && k.tendered >= total()) k.finishT = 0.25;
  }

  // ===== Gambar diam: dinding, rak, meja kayu, ban berjalan, nampan, dompet =====
  function paintShelf(g) {
    // Rak kayu gelap dengan papan dan rel harga.
    px(g, 14, 44, 384, 110, '#3a2a22'); px(g, 16, 46, 380, 106, '#2b1f1b');
    kGrad(g, 18, 48, 372, 100, '#5b4636', '#473629', 5);
    [[98, 0], [148, 1]].forEach(([y]) => {
      px(g, 14, y, 384, 6, '#2e211b'); px(g, 14, y, 384, 2, '#8e6c4c'); px(g, 14, y + 6, 384, 3, 'rgba(20,12,8,.35)');
      px(g, 16, y + 3, 380, 3, '#e8e1d0');
      for (let x = 22; x < 392; x += 26 + Math.floor(noise(x, y) * 14)) { px(g, x, y + 3, 13, 3, '#fffdf4'); px(g, x + 2, y + 4, 6, 1, '#6b6358'); px(g, x + 9, y + 4, 2, 1, '#c23a2e'); }
    });
    const pal = ['#a8483c', '#c08438', '#5f8a6e', '#4a6e98', '#85689a', '#cdbf9f', '#40505a', '#b9a248'];
    [[98, 22], [146, 18]].forEach(([floor, seed], row) => {
      let x = 22;
      for (let n = 0; x < 388; n++) {
        const r = noise(n + seed, row * 7 + 3), kind = Math.floor(r * 5), c = pal[Math.floor(noise(n * 2.3, seed) * pal.length)], c2 = kMix(c, '#ffffff', 0.4), c0 = kMix(c, '#000000', 0.45);
        const maxH = row === 0 ? 40 : 38;
        if (kind === 0) { // kaleng
          const w = 18 + Math.floor(noise(n, 5) * 5), h = 22 + Math.floor(noise(n, 6) * 12);
          if (x + w > 390) break;
          px(g, x, floor - h, w, h, c0); px(g, x + 1, floor - h + 1, w - 2, h - 2, c); px(g, x + 1, floor - h + 1, 3, h - 2, c2); px(g, x + w - 4, floor - h + 1, 3, h - 2, kMix(c, '#000000', 0.25));
          px(g, x, floor - h, w, 2, '#c9ccd1'); px(g, x, floor - 2, w, 2, '#8d9097');
          px(g, x + 2, floor - h / 2 - 5, w - 4, 9, '#f1e8d2'); px(g, x + 4, floor - h / 2 - 3, w - 8, 2, c0); px(g, x + 4, floor - h / 2 + 1, w - 11, 1, '#8a7f6c');
          x += w + 3;
        } else if (kind === 1) { // kotak
          const w = 20 + Math.floor(noise(n, 7) * 8), h = 28 + Math.floor(noise(n, 8) * (maxH - 28));
          if (x + w > 390) break;
          px(g, x, floor - h, w, h, c0); px(g, x + 1, floor - h + 1, w - 2, h - 1, c); px(g, x + w - 5, floor - h + 1, 4, h - 1, kMix(c, '#000000', 0.22)); px(g, x + 1, floor - h + 1, w - 2, 2, c2);
          px(g, x + 3, floor - h + 8, w - 8, 12, '#f4ecd8'); px(g, x + 5, floor - h + 11, w - 12, 2, c0); px(g, x + 5, floor - h + 15, w - 15, 1, '#8a7f6c');
          x += w + 3;
        } else if (kind === 2) { // botol
          const w = 12 + Math.floor(noise(n, 9) * 3), h = 32 + Math.floor(noise(n, 10) * 8), gl = pal[(Math.floor(noise(n, 11) * 3) * 3 + 1) % pal.length];
          if (x + w > 390) break;
          px(g, x + 4, floor - h, w - 8, 5, '#2a2428'); px(g, x + 4, floor - h, w - 8, 1, '#7a7480'); px(g, x + 3, floor - h + 5, w - 6, 5, kMix(gl, '#000000', 0.5));
          px(g, x, floor - h + 10, w, h - 10, kMix(gl, '#000000', 0.5)); px(g, x + 1, floor - h + 11, w - 2, h - 11, gl); px(g, x + 2, floor - h + 11, 2, h - 12, kMix(gl, '#ffffff', 0.45));
          px(g, x + 1, floor - h + 18, w - 2, 11, '#f1e8d2'); px(g, x + 3, floor - h + 21, w - 6, 2, c0);
          x += w + 4;
        } else if (kind === 3) { // bungkus plastik
          const w = 22 + Math.floor(noise(n, 12) * 5), h = 26 + Math.floor(noise(n, 13) * 8);
          if (x + w > 390) break;
          px(g, x + 1, floor - h, w - 2, h, c0); px(g, x + 2, floor - h + 1, w - 4, h - 2, c); px(g, x, floor - h + 2, w, h - 4, c0); px(g, x + 1, floor - h + 3, w - 2, h - 6, c);
          for (let q = 2; q < w - 2; q += 3) px(g, x + q, floor - h, 1, 3, c2); px(g, x + 3, floor - h + 10, w - 6, 9, '#f4ecd8'); px(g, x + 5, floor - h + 13, w - 10, 2, c0);
          px(g, x + 2, floor - h + 4, 2, h - 9, c2);
          x += w + 3;
        } else { // toples
          const w = 18, h = 22;
          if (x + w > 390) break;
          px(g, x, floor - h, w, h, '#7d8f96'); px(g, x + 1, floor - h + 1, w - 2, h - 1, '#cfe0e4'); px(g, x + 2, floor - h + 4, 2, h - 8, '#ffffff');
          for (let j = 0; j < 9; j++) ell(g, x + 5 + noise(n, j) * 9, floor - 7 - noise(j, n) * 9, 2, 1, j % 2 ? c : c2);
          px(g, x + 1, floor - h - 4, w - 2, 5, c0); px(g, x + 2, floor - h - 3, w - 4, 3, kMix(c, '#ffffff', 0.15));
          x += w + 4;
        }
      }
    });
    px(g, 14, 152, 384, 2, '#1c1410');
  }
  function paintRegister(g) {
    // Mesin kasir: bodi abu hangat dengan tombol bulat dan layar kaca.
    px(g, 466, 176, 132, 4, 'rgba(30,18,12,.4)');
    kRound(g, 460, 90, 144, 90, 5, '#2c2826'); kRound(g, 462, 92, 140, 86, 4, '#cfc8b8'); px(g, 466, 93, 132, 1, '#f4efe4');
    kGrad(g, 464, 94, 136, 82, '#d9d2c2', '#bdb5a2', 4); px(g, 464, 94, 136, 1, '#f4efe4');
    kRound(g, 468, 102, 76, 48, 3, '#a89f8c'); kRound(g, 469, 103, 74, 46, 3, '#bdb5a2');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const x = 472 + c * 12, y = 106 + r * 10, red = r === 3 && c > 3;
      kRound(g, x, y + 1, 10, 8, 2, '#6e6759'); kRound(g, x, y, 10, 8, 2, red ? '#a2352b' : '#f6f1e6'); px(g, x + 2, y + 1, 6, 1, red ? '#d9685a' : '#ffffff');
    }
    kRound(g, 548, 102, 50, 48, 3, '#26211f'); kRound(g, 550, 104, 46, 44, 2, '#3f6d63'); kGrad(g, 550, 104, 46, 44, '#5a8f84', '#3a6a60', 4);
    g.globalAlpha = 0.14; poly(g, [[552, 104], [572, 104], [558, 148], [550, 148]], '#ffffff'); g.globalAlpha = 1;
    kRound(g, 468, 154, 128, 18, 3, '#9a9282'); px(g, 470, 156, 124, 14, '#b2aa98'); px(g, 470, 156, 124, 1, '#d6cfbf');
    kRound(g, 524, 161, 16, 5, 2, '#2c2826'); px(g, 526, 162, 12, 1, '#7a7468');
    // Tiang + layar pelanggan.
    px(g, 524, 80, 12, 12, '#2c2826'); px(g, 526, 82, 3, 10, '#4a4642');
    kRound(g, 446, 42, 170, 46, 5, '#1c1519'); kRound(g, 449, 45, 164, 40, 3, '#0b201c'); px(g, 452, 46, 158, 1, '#27493f');
    g.globalAlpha = 0.07; for (let y = 48; y < 84; y += 2) px(g, 451, y, 160, 1, '#000000'); g.globalAlpha = 1;
    // Printer struk di kiri mesin.
    kRound(g, 430, 132, 30, 46, 4, '#2c2826'); kRound(g, 432, 134, 26, 42, 3, '#4a4650'); px(g, 435, 138, 20, 2, '#14101a'); px(g, 433, 135, 24, 1, '#6c6874');
  }
  function paintArt() {
    art = layer(640, 360, g => {
      // Dinding plester hangat dengan pita bawah, tanpa pola kotak-kotak.
      kGrad(g, 0, 40, 640, 116, '#e9dfc9', '#d8cbb0', 7);
      px(g, 0, 128, 640, 28, '#cdbfa3'); px(g, 0, 126, 640, 2, '#efe6d2'); px(g, 0, 128, 640, 1, '#b2a486');
      for (let x = 0; x < 640; x += 3) px(g, x, 130 + (x % 6 ? 0 : 1), 1, 24, '#c6b89c');
      for (let i = 0; i < 120; i++) px(g, noise(i, 2) * 640, 40 + noise(i, 3) * 86, 2, 1, i % 2 ? '#ddd1b8' : '#f0e8d6');
      // Plafon polos dengan balok lampu neon.
      kGrad(g, 0, 0, 640, 40, '#dcd6c8', '#cdc7b8', 4); px(g, 0, 38, 640, 2, '#8f8879'); px(g, 0, 37, 640, 1, '#efe9db');
      [40, 410].forEach(x => { kRound(g, x - 2, 22, 194, 10, 3, '#8f8879'); kRound(g, x, 23, 190, 8, 3, '#fffef2'); px(g, x + 3, 24, 184, 1, '#ffffff'); });
      paintShelf(g);
      // Meja kasir: satu permukaan kayu mengilap, serat panjang, lebih terang ke depan.
      kGrad(g, 0, 154, 640, 184, '#8a5d3d', '#b07c54', 12);
      for (let i = 0; i < 70; i++) { const y = 160 + noise(i, 4) * 172, x = noise(i, 5) * 640, w = 50 + noise(i, 6) * 170; px(g, x, y, w, 1, i % 3 ? 'rgba(90,56,32,.28)' : 'rgba(255,230,190,.16)'); }
      g.globalAlpha = 0.07; poly(g, [[0, 258], [640, 232], [640, 262], [0, 292]], '#ffffff'); g.globalAlpha = 1;
      px(g, 0, 154, 640, 4, '#3f2a1e'); px(g, 0, 158, 640, 5, 'rgba(30,18,12,.35)');
      // Tepi depan meja: panel cekung dengan list kuningan.
      px(g, 0, 336, 640, 24, '#5a3a27'); px(g, 0, 336, 640, 2, '#d9b24e'); px(g, 0, 338, 640, 1, '#8a6a2a'); px(g, 0, 339, 640, 2, '#3a2418');
      for (let x = 8; x < 640; x += 128) { kRound(g, x, 343, 112, 14, 3, '#4a301f'); kRound(g, x + 1, 344, 110, 12, 3, '#684529'); }
      paintRegister(g);
      // Bayangan ban di meja.
      g.globalAlpha = 0.35; kRound(g, BELT.x + 4, BELT.y + 8, BELT.w, BELT.h, 6, '#1c0f08'); g.globalAlpha = 1;
      // Rangka ban berjalan: rel baja di belakang, sisi depan baja, roller di kedua ujung.
      kRound(g, BELT.x, BELT.y, BELT.w, BELT.h, 6, '#2d3036');
      kGrad(g, BELT.x + 1, BELT.y + 1, BELT.w - 2, 8, '#d4d7dc', '#9fa3aa', 3); px(g, BELT.x + 4, BELT.y + 1, BELT.w - 8, 1, '#f4f6f8');
      kGrad(g, BELT.x + 1, SURF.y + SURF.h, BELT.w - 2, BELT.y + BELT.h - SURF.y - SURF.h - 1, '#9ea2a9', '#4f535b', 6);
      px(g, BELT.x + 3, SURF.y + SURF.h, BELT.w - 6, 1, '#e8eaee'); px(g, BELT.x + 3, SURF.y + SURF.h + 1, BELT.w - 6, 1, '#c3c6cc');
      px(g, BELT.x + 5, BELT.y + BELT.h - 4, BELT.w - 10, 2, '#32353b');
      for (let x = BELT.x + 14; x < BELT.x + BELT.w - 10; x += 52) { ell(g, x, SURF.y + SURF.h + 9, 2, 2, '#30333a'); px(g, x - 1, SURF.y + SURF.h + 8, 1, 1, '#d7dade'); }
      // Pelat nama di sisi depan.
      kRound(g, 150, SURF.y + SURF.h + 4, 116, 11, 2, '#202328'); kRound(g, 151, SURF.y + SURF.h + 5, 114, 9, 2, '#c23a2e'); px(g, 152, SURF.y + SURF.h + 5, 112, 1, '#e8735a');
      txtC(g, 'TOKO MAKMUR', 208, SURF.y + SURF.h + 7, '#fff6e2');
      // Permukaan karet (bagian bergerak digambar dinamis; ini alas gelapnya).
      px(g, SURF.x, SURF.y, SURF.w, SURF.h, '#25242a');
      kGrad(g, SURF.x, SURF.y, SURF.w, SURF.h, '#34333b', '#2a292f', 6);
      // Roller kiri berbentuk tabung (gelap-terang-gelap).
      for (let i = 0; i < 14; i++) { const t = Math.abs(i - 6.5) / 6.5; px(g, BELT.x + 1 + i, SURF.y, 1, SURF.h, kMix('#cfd2d8', '#5d6068', t)); }
      px(g, BELT.x + 14, SURF.y, 1, SURF.h, 'rgba(0,0,0,.45)');
      // Kaca scanner di ujung kanan.
      kRound(g, 372, SURF.y, 34, SURF.h, 3, '#2a2d33'); kRound(g, 375, SURF.y + 4, 27, SURF.h - 8, 3, '#101a1f'); kGrad(g, 377, SURF.y + 6, 23, SURF.h - 12, '#1d3238', '#132228', 5);
      g.globalAlpha = 0.12; poly(g, [[378, SURF.y + 6], [392, SURF.y + 6], [380, SURF.y + 70], [378, SURF.y + 70]], '#ffffff'); g.globalAlpha = 1;
      for (let y = SURF.y + 12; y < SURF.y + SURF.h - 8; y += 12) { px(g, 372, y, 3, 2, '#8d9097'); px(g, 402, y, 4, 2, '#8d9097'); }
      px(g, 373, SURF.y + 1, 32, 1, '#6b6f78');
      // Nampan kembalian: piring baja cekung dengan alas karet.
      px(g, TRAY.x + 3, TRAY.y + 4, TRAY.w, TRAY.h, 'rgba(24,14,10,.4)');
      kRound(g, TRAY.x, TRAY.y, TRAY.w, TRAY.h, 8, '#555a62'); kRound(g, TRAY.x + 1, TRAY.y + 1, TRAY.w - 2, TRAY.h - 2, 8, '#c9ccd2'); kRound(g, TRAY.x + 3, TRAY.y + 3, TRAY.w - 6, TRAY.h - 6, 7, '#8d9199');
      kRound(g, TRAY.x + 5, TRAY.y + 6, TRAY.w - 10, TRAY.h - 10, 6, '#2a1618'); kGrad(g, TRAY.x + 6, TRAY.y + 7, TRAY.w - 12, TRAY.h - 14, '#6a3033', '#4a2124', 4);
      for (let y = TRAY.y + 9; y < TRAY.y + TRAY.h - 8; y += 3) for (let x = TRAY.x + 9 + (y % 6 ? 0 : 2); x < TRAY.x + TRAY.w - 9; x += 4) px(g, x, y, 1, 1, 'rgba(255,220,200,.07)');
      txtC(g, 'KEMBALIAN', TRAY.x + TRAY.w / 2, TRAY.y + TRAY.h - 13, '#8a4d4d');
      px(g, TRAY.x + 10, TRAY.y + 2, TRAY.w - 20, 1, '#f2f4f7');
      // Dompet kulit terbuka: bagian belakang. Saku depannya digambar dinamis setelah uang.
      const W = WALLET;
      g.globalAlpha = 0.4; kRound(g, W.x + 3, W.y + 4, W.w, W.h, 7, '#1c0f08'); g.globalAlpha = 1;
      kRound(g, W.x, W.y, W.w, W.h + 8, 8, '#2a1810'); kRound(g, W.x + 2, W.y + 2, W.w - 4, W.h + 8, 7, '#6a3f27'); kGrad(g, W.x + 3, W.y + 4, W.w - 6, W.h, '#744630', '#5c3622', 5);
      px(g, W.x + 6, W.y + 2, W.w - 12, 1, '#a46c48');
      for (let x = W.x + 8; x < W.x + W.w - 8; x += 4) px(g, x, W.y + 5, 2, 1, '#c9a074');
      kRound(g, W.x + 6, W.y + 7, 148, W.h, 5, '#24160f'); kRound(g, W.x + 7, W.y + 8, 146, W.h, 5, '#33201a');
      // Bantalan koin dari kain hijau gelap.
      kRound(g, W.x + 158, W.y + 44, 62, 32, 6, '#1d1612'); kRound(g, W.x + 159, W.y + 45, 60, 30, 6, '#2d4a3d'); kGrad(g, W.x + 160, W.y + 46, 58, 28, '#355a49', '#274238', 4);
      for (let y = W.y + 47; y < W.y + 73; y += 3) for (let x = W.x + 162 + (y % 6 ? 0 : 2); x < W.x + 216; x += 4) px(g, x, y, 1, 1, 'rgba(255,255,255,.05)');
      txt(g, 'KOIN', W.x + 160, W.y + 14, '#d9b48a'); px(g, W.x + 160, W.y + 22, 20, 1, '#9a7450');
      kRound(g, W.x + 158, W.y + 28, 14, 10, 3, '#c9a24a'); px(g, W.x + 160, W.y + 29, 10, 1, '#f3d98a'); px(g, W.x + 164, W.y + 32, 2, 3, '#6a4a14');
    });
    frontPanel = layer(148, 62, g => {
      kRound(g, 0, 0, 148, 62, 5, '#2a1810'); kGrad(g, 1, 1, 146, 61, '#85533a', '#693f2a', 5); px(g, 3, 1, 142, 1, '#b7825c');
      for (let x = 5; x < 143; x += 4) { px(g, x, 4, 2, 1, '#d6ae80'); }
      px(g, 3, 8, 1, 50, '#5a3624'); px(g, 144, 8, 1, 50, '#5a3624');
      kRound(g, 54, 22, 40, 12, 3, '#4f2f1f'); px(g, 56, 23, 36, 1, '#8e5c40'); txtC(g, 'EVARICK', 74, 26, '#e2c48e');
    });
  }

  function drawDrawer(g) {
    // Laci mesin kasir terbuka ke arah kita saat kembalian dikeluarkan.
    const e = k.drawer; if (e <= 0.02) return;
    const dh = Math.round(16 * e), x = 470, w = 124, y = 172;
    g.globalAlpha = 0.35; px(g, x + 3, y + 2, w, dh + 4, '#1c0f08'); g.globalAlpha = 1;
    kRound(g, x, y, w, dh + 4, 3, '#4a4642'); kRound(g, x + 2, y, w - 4, dh, 2, '#25312c');
    for (let i = 0; i < 5; i++) { const cx = x + 4 + i * 20; px(g, cx, y + 2, 18, Math.max(0, dh - 6), '#2f4a3d'); px(g, cx, y + 2, 1, Math.max(0, dh - 6), '#1c2a24'); }
    kRound(g, x, y + dh - 3, w, 7, 2, '#d0cabb'); px(g, x + 4, y + dh - 3, w - 8, 1, '#f4efe4'); kRound(g, x + w / 2 - 12, y + dh - 1, 24, 3, 1, '#7a7468');
  }
  function drawBag(g, ox) {
    const drop = k.bagGone ** 2 * 200, full = k.st === 'done' ? Math.min(1, k.doneT * 2.5) : 0, tied = k.st === 'done' && k.doneT > 0.6;
    const cx = BAG.x + ox + BAG.w / 2, bottom = BAG.y + BAG.h + drop, mouth = BAG.y + 16 + drop - full * 4;
    const span = r => {
      const t = (r - mouth) / (bottom - mouth);
      let hw = 24 + 15 * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2) + full * 5 * Math.sin(t * Math.PI);
      if (t > 0.84) hw *= 0.7 + 0.3 * Math.sqrt(Math.max(0, 1 - ((t - 0.84) / 0.16) ** 2));
      if (tied) hw -= (1 - t) ** 2 * 10;
      return hw + Math.sin(r * 0.35 + 1.3) * 0.9 + (noise(Math.floor(r / 3), 4) - 0.5) * 0.8;
    };
    g.globalAlpha = 0.28; ell(g, cx + 3, bottom - 1, 40, 5, '#2a170e'); g.globalAlpha = 1;
    if (!tied) { kRing(g, cx + 14, mouth - 2, 13, 17, Math.PI * 1.05, Math.PI * 2.05, 4, '#b9b3a7'); kRing(g, cx + 14, mouth - 2, 12, 16, Math.PI * 1.08, Math.PI * 2.0, 2, '#e2ddd2'); }
    for (let r = Math.floor(mouth); r < bottom; r++) {
      const hw = span(r), l = Math.round(cx - hw), w = Math.round(hw * 2), t = (r - mouth) / (bottom - mouth);
      px(g, l, r, w, 1, '#a9a398');
      px(g, l + 1, r, w - 2, 1, t > 0.9 ? '#e4e0d7' : '#f5f3ee');
      px(g, l + 1, r, Math.max(1, Math.round(hw * 0.28)), 1, '#ddd8ce');
      px(g, l + w - 1 - Math.round(hw * 0.4), r, Math.round(hw * 0.4), 1, '#e8e4dc');
      px(g, Math.round(cx - hw * 0.5), r, 2, 1, '#ffffff');
    }
    if (full > 0) {
      g.globalAlpha = 0.2 * full;
      ['#d2402f', '#8fbf4a', '#e0b04c', '#a5643e', '#3f6fb0'].forEach((c, i) => ell(g, cx - 18 + i * 9, mouth + 22 + (i % 2) * 14, 9, 8, c));
      g.globalAlpha = 1;
    }
    [[-20, 0.25, 9], [10, 0.35, 12], [-6, 0.55, 8], [18, 0.68, 7], [-24, 0.72, 6]].forEach(([dx, tt, len], i) => {
      const y0 = mouth + (bottom - mouth) * tt;
      for (let q = 0; q < len; q++) px(g, Math.round(cx + dx + q * (i % 2 ? -0.6 : 0.6)), Math.round(y0 + q), 1, 1, '#d4cfc4');
      px(g, Math.round(cx + dx + 1), Math.round(y0), 1, Math.round(len * 0.6), '#ffffff');
    });
    if (tied) {
      ell(g, cx, mouth - 1, 7, 5, '#d4cfc4'); ell(g, cx, mouth - 2, 5, 4, '#f5f3ee');
      [[-1, -12, -10], [1, 12, -11]].forEach(([d, ex, ey]) => { poly(g, [[cx + d * 3, mouth - 3], [cx + ex, mouth + ey], [cx + ex + d * 5, mouth + ey + 4], [cx + d * 5, mouth]], '#d4cfc4'); poly(g, [[cx + d * 3, mouth - 3], [cx + ex, mouth + ey + 1], [cx + d * 4, mouth - 1]], '#f5f3ee'); });
    } else {
      const hw0 = span(mouth);
      ell(g, cx, mouth + 1, hw0 - 2, 4, '#a9a398'); ell(g, cx, mouth + 1, hw0 - 4, 3, full > 0 ? '#8a7a64' : '#c9c3b6');
      if (full > 0) ['#d2402f', '#e0b04c', '#8fbf4a', '#a5643e'].forEach((c, i) => ell(g, cx - 12 + i * 8, mouth - 1 - full * 3 + (i % 2) * 2, 6, 4, c));
      kRing(g, cx - 13, mouth - 1, 14, 19, Math.PI * 0.98, Math.PI * 1.98, 4, '#a9a398');
      kRing(g, cx - 13, mouth - 1, 13, 18, Math.PI * 1.0, Math.PI * 1.95, 2, '#f5f3ee');
    }
    const ly = mouth + (bottom - mouth) * 0.45;
    ell(g, cx, ly - 7, 7, 7, '#c23a2e'); txtC(g, 'M', cx + 1, ly - 9, '#f5f3ee');
    txtC(g, 'TOKO MAKMUR', cx, ly + 3, '#c23a2e');
    g.globalAlpha = 0.75; txtC(g, 'TERIMA KASIH', cx, ly + 11, '#c23a2e'); g.globalAlpha = 1;
  }
  function kRing(g, cx, cy, rx, ry, a0, a1, th, col) {
    for (let a = a0; a <= a1; a += 0.06) for (let t = 0; t < th; t++) px(g, Math.round(cx + Math.cos(a) * (rx - t)), Math.round(cy + Math.sin(a) * (ry - t)), 1, 1, col);
  }

  function display() {
    const sum = total();
    if (k.st === 'done') return k.doneT < k.endT - 0.7 && k.change > 0 ? ['KEMBALI', rp(k.change)] : ['TERIMA KASIH', rp(k.paid)];
    if (k.st === 'scan') return [k.lastName || 'MENGHITUNG...', rp(scannedSum())];
    if (k.st === 'pay') {
      if (k.lastName && k.shake > 0) return [k.lastName, rp(sum)];
      if (shop.money() < sum) return ['UANG KURANG', rp(sum - shop.money())];
      if (k.tendered >= sum) return ['UANG DITERIMA', rp(k.tendered)];
      if (k.tendered > 0) return ['BAYAR ' + rp(k.tendered), 'KURANG ' + rp(Math.max(0, sum - k.tendered))];
      return ['TOTAL ' + basket.length + ' BARANG', rp(sum)];
    }
    return basket.length ? ['TOKO MAKMUR', 'SIAP'] : ['TOKO MAKMUR', 'SELAMAT DATANG'];
  }
  const scannedSum = () => cells().slice(0, k.shown).reduce((s, c) => s + c.count * MARKET_PRICES[c.id], 0);
  const canPay = () => k.st === 'pay' && k.tendered < total() && shop.money() >= total();

  return {
    reset,
    debug: () => ({ cells: cells(), notes: noteSpots(), exact: EXACT, tray: TRAY, state: k.st }),
    busy: () => k.st === 'done' || k.finishT >= 0,
    clickable(x, y) {
      if (k.drag) return true;
      if (k.st === 'pay') return !!cellAt(x, y) || !!spotAt(x, y) || inRect(EXACT, x, y);
      if (k.st === 'scan') return !!cellAt(x, y);
      return false;
    },
    down(x, y) {
      if (k.st === 'done' || k.finishT >= 0) return;
      const c = (k.st === 'pay' || k.st === 'scan') && cellAt(x, y);
      if (c) { voidOne(c); return; }
      if (k.st !== 'pay') return;
      const sum = total();
      if (inRect(EXACT, x, y)) {
        if (shop.money() < sum) { sfx('deny'); k.shake = 0.4; say('UANG KURANG ' + rp(sum - shop.money()) + ', KETUK BARANG UNTUK BATAL'); return; }
        if (k.tendered >= sum) return;
        let n2 = 0;
        greedy(sum - k.tendered).forEach(([d, n]) => { for (let i = 0; i < n; i++) {
          if (n2 < 6) { const from = [WALLET.x + 40 + (n2 % 5) * 20, WALLET.y + 18]; const before = k.tendered; tender(d, from, n2 * 0.1); k.tendered = before; }
          n2++;
        } });
        k.tendered = sum;
        sfx('noteTender'); k.finishT = 0.35 + Math.min(6, n2) * 0.08;
        return;
      }
      const s = spotAt(x, y);
      if (s && k.tendered < sum) {
        if (shop.money() < sum) { sfx('deny'); k.shake = 0.4; say('UANG KURANG, KETUK BARANG UNTUK BATAL'); return; }
        // Ketuk langsung membayar; kalau digeser, uang ikut jari dan dilepas di nampan.
        k.drag = { d: s.d, sx: x, sy: y, moved: false, from: spotCenter(s) };
        sfx(s.d >= 1000 ? 'noteTender' : 'coinTender');
      }
    },
    up() {
      const dr = k.drag; if (!dr) return;
      k.drag = null;
      if (k.st !== 'pay' || k.tendered >= total()) return;
      const [mx, my] = o.mouse(), ox = k.ox || 0, over = inRect(TRAY_DROP, mx - ox, my);
      if (!dr.moved || over) {
        tender(dr.d, over && dr.moved ? [mx - ox, my] : dr.from);
        if (k.tendered >= total()) k.finishT = 0.45;
      } else k.flights.push({ kind: 'cash', d: dr.d, x0: mx - ox, y0: my, x1: dr.from[0], y1: dr.from[1], t: 0, dur: 0.16 });
    },
    update(dt, here, near) {
      k.t += dt; k.shake = Math.max(0, k.shake - dt); k.flash = Math.max(0, k.flash - dt * 4);
      for (let i = k.flights.length - 1; i >= 0; i--) { const f = k.flights[i]; f.t += dt / f.dur; if (f.t >= 1) k.flights.splice(i, 1); }
      for (let i = k.pops.length - 1; i >= 0; i--) { k.pops[i].t += dt; if (k.pops[i].t > 0.7) k.pops.splice(i, 1); }
      const wantDrawer = k.st === 'done' && k.change > 0 && k.doneT > 0.5 && k.doneT < 1.55 ? 1 : k.st === 'done' && k.doneT < 0.5 ? 1 : 0;
      k.drawer += (wantDrawer - k.drawer) * Math.min(1, dt * 12);
      if (k.drag && !k.drag.moved) { const [mx, my] = o.mouse(); if (Math.hypot(mx - (k.ox || 0) - k.drag.sx, my - k.drag.sy) > 5) k.drag.moved = true; }
      if (k.st === 'done') {
        const before = k.doneT; k.doneT += dt;
        const at = (t0, fn) => { if (before < t0 && k.doneT >= t0) fn(); };
        at(0.12, () => sfx('bagFill'));
        // Uang pembeli diambil kasir ke laci.
        at(0.2, () => {
          const n = k.tray.length;
          k.tray.forEach((e, i) => { const [sx, sy] = traySlot(i); k.flights.push({ kind: 'cash', d: e.d, x0: sx, y0: sy, x1: DRAWER_C[0] + (i % 4) * 10 - 15, y1: DRAWER_C[1] + 4, t: -i * 0.07, dur: 0.18 }); });
          if (n) sfx('noteTender');
          k.tray = [];
        });
        at(0.6, () => sfx('bagTie'));
        // Kembalian keluar dari laci ke nampan, lalu diambil kembali ke dompet.
        at(0.65, () => {
          k.changeList.forEach((d, i) => {
            const [tx, ty] = traySlot(i), delay = i * 0.12;
            k.flights.push({ kind: 'cash', d, x0: DRAWER_C[0] + (i - 3) * 8, y0: DRAWER_C[1] + 4, x1: tx, y1: ty, t: -delay / 0.22, dur: 0.22 });
            k.tray.push({ d, at: k.t + delay + 0.22 });
            const sd = d >= 1000 ? 'noteTender' : 'coinTender'; setTimeout(() => sfx(sd), delay * 1000);
          });
        });
        at(1.45, () => {
          if (!k.changeList.length) return;
          k.tray.forEach((e, i) => { const [sx, sy] = traySlot(i); k.flights.push({ kind: 'cash', d: e.d, x0: sx, y0: sy, x1: WALLET.x + 60 + (i % 5) * 14, y1: WALLET.y + 20, t: -i * 0.08, dur: 0.26 }); });
          sfx('coinsPick'); k.tray = [];
        });
        if (k.doneT > 0.85) k.bagGone = Math.min(1, (k.doneT - 0.85) / 0.4);
        if (k.doneT > k.endT) { say('LUNAS ' + rp(k.paid) + ', STOK MASUK DAPUR'); if (typeof Story !== 'undefined') Story.event('belanja'); reset(); k.bagGone = 0; k.drawer = 0; }
        return;
      }
      if (!near) { if (k.st !== 'idle') reset(); return; }
      if (!here) return;
      if (k.finishT >= 0) { k.finishT -= dt; if (k.finishT < 0) finish(); return; }
      if (k.st === 'idle' && basket.length) startScan();
      if (k.st !== 'idle' && sigOf() !== k.sig && k.st !== 'pay') startScan();
      // Ban bergerak membawa barang selama dihitung, lalu berhenti dekat scanner.
      const target = k.st === 'scan' || k.st === 'pay' ? SHIFT_MAX : 0;
      if (k.shift < target) k.shift = Math.min(target, k.shift + dt * 52); else if (k.shift > target) k.shift = Math.max(target, k.shift - dt * 80);
      if (k.st === 'scan') {
        const cs = cells(), step = Math.min(0.14, 0.9 / Math.max(1, cs.length));
        k.scanT += dt; k.beep -= dt;
        const want = Math.min(cs.length, Math.floor(k.scanT / step) + 1);
        while (k.shown < want) {
          const c = cs[k.shown]; k.lastName = STOCK_NAMES[c.id]; k.shown++; k.receipt++; k.flash = 1;
          k.pops.push({ x: c.x + c.w / 2, y: c.y, t: 0, text: kNum(MARKET_PRICES[c.id]) });
          if (k.beep <= 0) { sfx('scanBeep', 0.97 + Math.random() * 0.06); k.beep = 0.055; }
        }
        if (k.shown >= cs.length && k.scanT >= cs.length * step + 0.12) { k.st = 'pay'; k.lastName = ''; sfx('receiptPrint'); }
      }
    },
    draw(g, ox) {
      k.ox = ox;
      if (!art) paintArt();
      g.drawImage(art, ox, 0);
      g.save(); g.translate(ox, 0);
      aisleSignAt(g, 'KASIR');
      // Struk keluar dari printer.
      { const len = Math.min(40, 4 + k.receipt * 3);
        px(g, 436, 138 - len, 18, len, '#fbf8f0'); px(g, 436, 138 - len, 1, len, '#e0d9c8'); px(g, 453, 138 - len, 1, len, '#d6cfbd');
        for (let i = 0; i < Math.min(k.receipt, 12); i++) { const y = 136 - i * 3; if (y < 140 - len) break; px(g, 438, y, 6 + (i * 7) % 6, 1, '#9a9488'); px(g, 449, y, 3, 1, '#6a6458'); } }
      const [l1, l2] = display(), blink = k.st === 'pay' && k.tendered === 0 && Math.sin(k.t * 5) < -0.6;
      txt(g, l1, 455, 52, '#7dffc4'); if (!blink) txt(g, l2, 455, 66, '#9dffd6', 2);
      drawDrawer(g);
      // Alur ban: garis karet bergeser bersama barang.
      const beltOff = k.shift;
      for (let x = SURF.x + 14 - (beltOff % 16); x < SURF.x + SURF.w; x += 16) { if (x < SURF.x + 14) continue; px(g, x, SURF.y, 1, SURF.h, 'rgba(0,0,0,.28)'); px(g, x + 1, SURF.y, 1, SURF.h, 'rgba(255,255,255,.05)'); }
      g.globalAlpha = 0.1; px(g, SURF.x + 14, SURF.y, SURF.w - 14, 2, '#ffffff'); px(g, SURF.x + 14, SURF.y + SURF.h - 4, SURF.w - 14, 4, '#000000'); g.globalAlpha = 1;
      // Barang di ban.
      const cs = cells(), sweep = k.st === 'scan' ? Math.min(1, k.shown / Math.max(1, cs.length)) : -1;
      const hover = o.mouse(), hoverCell = k.st === 'pay' || k.st === 'scan' ? cellAt(hover[0] - ox, hover[1]) : null;
      if (!cs.length && k.st !== 'done') {
        txtC(g, 'KERANJANG KOSONG', SURF.x + SURF.w / 2, SURF.y + 58, '#8f8d96', 2);
        txtC(g, 'AMBIL BARANG DI LORONG DULU', SURF.x + SURF.w / 2, SURF.y + 80, '#6f6d78');
      }
      g.imageSmoothingEnabled = false;
      cs.map((c, i) => [c, i]).sort((p, q) => p[0].y - q[0].y).forEach(([c, i]) => {
        const done = k.st === 'pay' || i < k.shown, w = Math.round(c.w), h = Math.round(c.h), x = Math.round(c.x), y = Math.round(c.y);
        g.globalAlpha = 0.3; ell(g, x + w / 2 + 2, y + h - 3, w * 0.38, 3, '#08070b'); g.globalAlpha = k.st === 'scan' && !done ? 0.72 : 1;
        if (c.flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(icon(c.id), 0, 0, 64, 44, 0, 0, w, h); g.restore(); }
        else g.drawImage(icon(c.id), 0, 0, 64, 44, x, y, w, h);
        g.globalAlpha = 1;
        if (hoverCell && hoverCell.x === c.x && hoverCell.y === c.y) { px(g, x + 4, y + h - 2, w - 8, 1, '#ff8a6a'); }
      });
      // Laser: garis tipis menyapu barang yang sedang dihitung, kaca scanner ikut menyala.
      if (sweep >= 0 && cs.length) {
        const cell = cs[Math.max(0, k.shown - 1)], sx = Math.round(cell.x + cell.w / 2);
        g.globalAlpha = 0.12; px(g, sx - 5, SURF.y, 10, SURF.h, '#ff5a4a'); g.globalAlpha = 0.75; px(g, sx, SURF.y, 1, SURF.h, '#ff6a58'); g.globalAlpha = 1;
      }
      { const on = k.st === 'scan' ? 0.55 + 0.35 * Math.sin(k.t * 40) : 0.12, f = k.flash;
        g.globalAlpha = Math.min(0.9, on + f * 0.4); for (let y = SURF.y + 14; y < SURF.y + SURF.h - 10; y += 9) px(g, 379, y + ((k.t * 30 | 0) % 3), 21, 1, '#ff4a3a');
        g.globalAlpha = f * 0.3; px(g, 377, SURF.y + 6, 23, SURF.h - 12, '#ff6a58'); g.globalAlpha = 1; }
      // Harga yang baru terbaca melayang naik dari barangnya.
      k.pops.forEach(p => { const a = 1 - p.t / 0.7, y = p.y - 4 - p.t * 22, w = textW(p.text) + 6; g.globalAlpha = Math.max(0, a); px(g, p.x - w / 2, y - 3, w, 9, '#1c1519'); px(g, p.x - w / 2, y - 3, w, 1, '#4a3f48'); txtC(g, p.text, p.x, y - 1, '#ffe2a6'); g.globalAlpha = 1; });
      drawBag(g, 0);
      // Uang di nampan.
      k.tray.forEach((e, i) => { if (e.at > k.t) return; const [cx, cy] = traySlot(i); kDrawMoney(g, e.d, cx, cy); });
      const dragging = k.drag && k.drag.moved, hotTray = dragging && inRect(TRAY_DROP, hover[0] - ox, hover[1]);
      if (hotTray) { g.globalAlpha = 0.5 + 0.2 * Math.sin(k.t * 10); px(g, TRAY.x + 4, TRAY.y + 5, TRAY.w - 8, 1, '#ffe2a6'); px(g, TRAY.x + 4, TRAY.y + TRAY.h - 6, TRAY.w - 8, 1, '#ffe2a6'); px(g, TRAY.x + 4, TRAY.y + 5, 1, TRAY.h - 10, '#ffe2a6'); px(g, TRAY.x + TRAY.w - 5, TRAY.y + 5, 1, TRAY.h - 10, '#ffe2a6'); g.globalAlpha = 1; }
      // Tombol bayar pas.
      const sum = total(), can = canPay() && k.tendered < sum, hx = hover[0] - ox, hy = hover[1], hotEx = can && inRect(EXACT, hx, hy);
      kRound(g, EXACT.x, EXACT.y + 2, EXACT.w, EXACT.h, 5, '#14100f'); kRound(g, EXACT.x, EXACT.y + (hotEx ? 1 : 0), EXACT.w, EXACT.h, 5, '#1c1519');
      kRound(g, EXACT.x + 1, EXACT.y + 1 + (hotEx ? 1 : 0), EXACT.w - 2, EXACT.h - 2, 4, !can ? '#7d776b' : hotEx ? '#f0c15a' : '#3f8a5c');
      px(g, EXACT.x + 4, EXACT.y + 2 + (hotEx ? 1 : 0), EXACT.w - 8, 1, can ? (hotEx ? '#fff0b8' : '#9fd6aa') : '#a39d90');
      txtC(g, 'BAYAR UANG PAS', EXACT.x + EXACT.w / 2, EXACT.y + 5 + (hotEx ? 1 : 0), hotEx ? '#2a1a17' : '#fff6e2');
      txtC(g, can ? rp(sum - Math.min(sum, k.tendered)) : '-', EXACT.x + EXACT.w / 2, EXACT.y + 12 + (hotEx ? 1 : 0), hotEx ? '#2a1a17' : '#e6f2d2');
      // Isi dompet: lembaran mengipas di saku, saku depan menutup bagian bawahnya.
      const hotSpot = k.st === 'pay' && !k.drag ? spotAt(hx, hy) : null, spots = noteSpots();
      const place = sp => { const lift = hotSpot === sp ? -4 : 0, cnt = k.drag && k.drag.d === sp.d ? sp.c - 1 : sp.c; return { lift, cnt }; };
      spots.filter(sp => !sp.coin).forEach(sp => { const { lift, cnt } = place(sp); if (cnt <= 0) return; kDrawMoney(g, sp.d, sp.x + sp.w / 2, sp.y + sp.h / 2 + lift, hotSpot === sp); });
      g.drawImage(frontPanel, WALLET.x + 6, WALLET.y + 31);
      spots.forEach(sp => {
        const { lift, cnt } = place(sp);
        if (sp.coin && cnt > 0) kDrawMoney(g, sp.d, sp.x + sp.w / 2, sp.y + sp.h / 2 + lift, hotSpot === sp);
        if (cnt > 1) { const t2 = 'X' + cnt, tw = textW(t2) + 4, bx = sp.coin ? sp.x + 8 : sp.x + sp.w - tw + 2, by = sp.coin ? sp.y + 14 : sp.y + 25; px(g, bx, by, tw, 9, '#1c1519'); txt(g, t2, bx + 2, by + 2, '#ffe2a6'); }
      });
      // Benda yang sedang terbang.
      k.flights.forEach(f => {
        if (f.t < 0) return;
        const q = Math.max(0, Math.min(1, f.t)), x = f.x0 + (f.x1 - f.x0) * q, y = f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * (f.kind === 'cash' ? 12 : 30);
        if (f.kind === 'cash') kDrawMoney(g, f.d, x, y);
        else { const s = (f.s || 0.6) * (f.kind === 'item' ? 1 - q * 0.4 : 1), w = Math.round(64 * s), h = Math.round(44 * s); g.globalAlpha = f.kind === 'void' ? 1 - q * 0.6 : 1; g.drawImage(icon(f.id), 0, 0, 64, 44, Math.round(x - w / 2), Math.round(y - h / 2), w, h); g.globalAlpha = 1; }
      });
      // Uang yang sedang diseret ikut jari, sedikit terangkat dengan bayangan.
      if (dragging) {
        const mx = hover[0] - ox, my = hover[1], s = kMoneySprite(k.drag.d);
        g.globalAlpha = 0.3; ell(g, mx + 3, my + s.height / 2 + 4, s.width / 2 - 2, 3, '#08070b'); g.globalAlpha = 1;
        kDrawMoney(g, k.drag.d, mx, my - 4);
      }
      g.restore();
    },
    drawTop(g, ox) {
      // Cahaya layar dan petunjuk singkat di bawah meja barang.
      g.save(); g.translate(ox, 0);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.05; px(g, 449, 45, 164, 40, '#3fbf8a'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const hint = k.st === 'scan' ? 'MENGHITUNG BARANG...' : k.st === 'pay' ? (shop.money() < total() ? 'UANG KURANG: KETUK BARANG UNTUK MENGEMBALIKAN' : 'SERET UANG KE NAMPAN, ATAU BAYAR UANG PAS') : k.st === 'done' ? (k.change > 0 && k.doneT > 0.6 ? 'KEMBALIAN KELUAR DARI LACI' : 'STOK DIBAWA KE DAPUR') : '';
      if (hint) { const w = textW(hint) + 14, x = SURF.x + SURF.w / 2 - w / 2; g.globalAlpha = 0.82; kRound(g, x, 340, w, 13, 3, '#1c1519'); g.globalAlpha = 1; txtC(g, hint, SURF.x + SURF.w / 2, 344, k.st === 'pay' && shop.money() < total() ? '#ffb0a0' : '#efe2c5'); }
      g.restore();
    },
  };
}

// Papan gantung merah seperti di lorong.
function aisleSignAt(g, name) {
  const w = textW(name, 1) + 26, x = 320 - w / 2;
  px(g, x + 8, 18, 2, 6, '#3a3640'); px(g, x + w - 10, 18, 2, 6, '#3a3640');
  px(g, x, 24, w, 15, '#1c1519'); px(g, x + 1, 25, w - 2, 13, '#c23a2e'); px(g, x + 1, 25, w - 2, 1, '#e8735a');
  txtC(g, name, 320, 29, '#fff6e2');
}

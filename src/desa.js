// Desa Sukamaju (tujuan bus ke pinggir kota): lembah desa dilihat dari jalan tanah.
// Dari belakang ke depan: gunung berkabut, hutan, sawah bertingkat dengan saung, rumah panggung, lalu bagian bawah yang luas
// berisi tiga lahan besar yang bisa dibeli (kiri, tengah, kanan), papan desa, dan halte untuk pulang. Tidak ada jalan: lahan memanjang sampai tepi bawah layar.
// Lahan dibeli = tanah garapan berbedeng rapi dengan jalur pijak dan pagar kayu lapuk; belum dibeli = tanah liar dengan patok dan tali.
// Lapisan diam digambar sekali ke satu kanvas lalu diwarnai jam (World.litStreet); yang bergerak digambar tiap frame.

function createDesa(shop, onLeave, onFarm) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const HALTE_R = { x: 4, y: 266, w: 90, h: 52 };
  // tiga lahan di bagian bawah desa; bentuk dan letaknya diatur dari sini
  // tiga lahan besar berjajar, memanjang dari bawah sawah sampai tepi bawah layar (cy + b melewati layar), hanya dipisah rumput tipis
  const LOTS = [{ cx: 245, cy: 330, a: 73, b: 60 }, { cx: 403, cy: 330, a: 73, b: 60 }, { cx: 561, cy: 330, a: 73, b: 60 }];
  const LOT_NAMES = ['KIRI', 'TENGAH', 'KANAN'], LOT_BASE = 400000, LOT_STEP = 50000;
  const OFFER = { x: 200, y: 88, w: 240, h: 158 }, OFFER_BUY = { x: 226, y: 216, w: 72, h: 18 }, OFFER_CLOSE = { x: 342, y: 216, w: 72, h: 18 };
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
  const sm = k => k * k * (3 - 2 * k);
  const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = sm(x - ix), fy = sm(y - iy); return lerp(lerp(noise(ix, iy), noise(ix + 1, iy), fx), lerp(noise(ix, iy + 1), noise(ix + 1, iy + 1), fx), fy); };
  const fbm = (x, y) => vn(x, y) * 0.6 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.12;
  const dot = (q, x, y, c) => px(q, x, y, 1, 1, c);
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => hx(mixc(rgb(a), rgb(b), k));
  // bentuk lahan: persegi panjang besar dengan tepi sedikit tidak rata (<1 = di dalam lahan); setelah dibeli tepinya lurus oleh pagar
  const lotD = (i, x, y) => { const L = LOTS[i]; return Math.pow(Math.pow(Math.abs(x - L.cx) / L.a, 8) + Math.pow(Math.abs(y - L.cy) / L.b, 8), 1 / 8) + (fbm(x * 0.05 + i * 9, y * 0.09) - 0.5) * 0.16; };
  // nomor lahan di titik itu (yang paling dekat ke pusatnya), atau -1
  const lotAt = (x, y, pad = 1) => { let best = -1, bd = pad; LOTS.forEach((L, i) => { const d = lotD(i, x, y); if (d < bd) { bd = d; best = i; } }); return best; };
  const inAnyLot = (x, y, pad = 1) => lotAt(x, y, pad) >= 0;
  const readLots = () => (shop.farmLots ? shop.farmLots() : [false, false, false]);

  let t = 0, T = 0, mouse = [320, 180], note = '', noteT = 0;
  const lotPrice = () => LOT_BASE + LOT_STEP * owned.filter(Boolean).length;   // 400 LM, naik 50 LM tiap lahan yang sudah dibeli
  let owned = readLots(), base = null, offer = null, lotEdge = [null, null, null];
  const spots = { water: [], crop: [] };
  const hov = r => inRect(r, mouse[0], mouse[1]);

  // ---------- bentuk dasar ----------
  function crown(q, x, y, r, [c0, c1, c2, c3]) {
    const ry = Math.max(2, Math.round(r * 0.86));
    ell(q, x + 1, y + 1, r, ry, c0); ell(q, x, y, r, ry, c1);
    ell(q, x - Math.round(r * 0.25), y - Math.round(r * 0.3), Math.max(1, Math.round(r * 0.66)), Math.max(1, Math.round(r * 0.5)), c2);
    for (let i = 0; i < r * 1.4; i++) { const a = noise(x + i, y) * 6.28, d = noise(i, x * 0.3 + y) * r * 0.8; dot(q, x + Math.cos(a) * d - r * 0.2, y + Math.sin(a) * d * 0.7 - r * 0.25, i % 2 ? c3 : c0); }
  }
  const GREEN = {
    far: ['#3a6a5a', '#47795f', '#62957a', '#7aa98a'], back: ['#2f6040', '#3d7547', '#5a9455', '#76ad62'], mid: ['#2a5a35', '#37703f', '#52964f', '#6fb25e'],
    front: ['#244e2e', '#2f6638', '#4a8c48', '#66a856'], bright: ['#3a7a3a', '#4f9546', '#76b858', '#9ccf6e'],
  };
  function trunk(q, x, y, h, w, c1 = '#5a3d2a', c2 = '#7a5638') { px(q, x - (w >> 1), y - h, w, h, c1); px(q, x - (w >> 1), y - h, Math.max(1, w >> 1), h, c2); }
  function bigTree(q, x, y, s, pal) {
    alpha(q, 0.28, () => ell(q, x + s * 0.4, y, s * 0.9, Math.max(2, s * 0.22), '#1f3320'));
    trunk(q, x, y, s * 0.9, Math.max(3, s * 0.22));
    px(q, x - 1, y - 2, 3, 2, '#5a3d2a'); px(q, x - Math.max(3, s * 0.22) / 2 - 1, y - 1, 2, 1, '#5a3d2a');
    crown(q, x - s * 0.4, y - s * 1.25, s * 0.62, pal); crown(q, x + s * 0.42, y - s * 1.2, s * 0.6, pal); crown(q, x, y - s * 1.65, s * 0.7, pal); crown(q, x - s * 0.1, y - s * 1.05, s * 0.74, pal);
  }
  function palm(q, x, y, h, lean) {
    const tx = k => x + lean * k * k * h, ty = k => y - h * k;
    for (let i = 0; i <= h; i++) { const k = i / h; px(q, tx(k) - 1, ty(k), 3, 1, i % 4 === 0 ? '#6a5238' : '#8a6c48'); }
    const cx = tx(1), cy = ty(1);
    for (let f = 0; f < 9; f++) {
      const a = -Math.PI + f * (Math.PI / 8) + 0.05, len = 15 + (f % 2) * 3;
      for (let i = 0; i < len; i++) { const k = i / len, fx = cx + Math.cos(a) * i, fy = cy + Math.sin(a) * i * 0.55 + k * k * 12; px(q, fx, fy, 1, 1, '#2f6f3a'); px(q, fx, fy - 1, 1, 1, '#4c9a4c'); if (i % 3 === 0) { px(q, fx, fy + 1, 1, 2, '#3f8a42'); px(q, fx, fy - 2, 1, 1, '#76b85a'); } }
    }
    ell(q, cx, cy + 2, 2, 2, '#6a4a2a'); dot(q, cx + 2, cy + 4, '#7a5a30');
  }
  function banana(q, x, y, s = 1) {
    trunk(q, x, y, 14 * s, 3, '#7a9a4a', '#9ab85e');
    for (let f = 0; f < 6; f++) {
      const a = -Math.PI * 0.95 + f * 0.62, L = (13 + (f % 2) * 4) * s, cx = x + Math.cos(a) * 3, cy = y - 14 * s;
      for (let i = 0; i < L; i++) { const k = i / L, fx = cx + Math.cos(a) * i, fy = cy + Math.sin(a) * i * 0.6 + k * k * 9 * s, wd = Math.round(Math.sin(k * 3) * 3 * s + 1); px(q, fx, fy, 1, wd, f % 2 ? '#4f9a46' : '#5aa850'); px(q, fx, fy, 1, 1, '#9ccf70'); }
    }
    px(q, x + 2, y - 11 * s, 3, 5, '#8a3a52'); px(q, x + 2, y - 7 * s, 4, 3, '#d8c24a');
  }
  function bamboo(q, x, y, n, h) {
    for (let i = 0; i < n; i++) {
      const bx = x + (noise(i, 4) - 0.5) * 14, hh = h * (0.7 + noise(i, 5) * 0.5), lean = (noise(i, 6) - 0.5) * 0.18;
      for (let k = 0; k < hh; k++) { px(q, bx + lean * k, y - k, 2, 1, k % 9 === 0 ? '#5a7a2a' : '#8aa83e'); px(q, bx + lean * k, y - k, 1, 1, '#aacb56'); }
      for (let l = 0; l < 7; l++) { const ly = y - hh + l * 4, d = l % 2 ? 1 : -1; for (let s = 0; s < 8; s++) px(q, bx + lean * hh + d * s, ly + s * 0.35 + 3, 1, 1, s % 2 ? '#4f8a3a' : '#6fa648'); }
    }
  }
  function ridge(q, baseY, amp, freq, seed, cols, bottom) {
    for (let x = 0; x < 640; x++) {
      const top = Math.round(baseY - amp * fbm(x * freq + seed, seed)), h = bottom - top;
      px(q, x, top, 1, h, cols[1]); px(q, x, top, 1, Math.min(h, 14), cols[0]); px(q, x, top, 1, 1, cols[2]);
      if (noise(x, seed) > 0.8) px(q, x, top + 2 + Math.floor(noise(seed, x) * 8), 1, 2, cols[2]);
    }
  }

  // ---------- gambar utama (sekali) ----------
  // satu lahan: belum dibeli = tanah liar bercampur rumput dan tali patok, sudah dibeli = tanah garapan berbedeng dengan pagar kayu
  const lotRect = L => ({ x0: L.cx - L.a, x1: L.cx + L.a, top: L.cy - L.b });
  // pagar kayu lapuk: tiang dan dua palang (muted, tanpa warna cerah)
  const FENCE = { post: '#6b5841', lit: '#8d7857', dark: '#40342a', rail: '#7a6650', railLit: '#9b8668', railDk: '#4a3c2e', cap: '#a89572', moss: '#5d6e3f' };
  function fencePost(q, x, yb, h, w = 3) {
    alpha(q, 0.3, () => px(q, x - 1, yb + 1, w + 3, 2, '#1b1710'));
    px(q, x - (w >> 1), yb - h, w, h, FENCE.post); px(q, x - (w >> 1), yb - h, 1, h, FENCE.lit); px(q, x - (w >> 1) + w - 1, yb - h, 1, h, FENCE.dark);
    px(q, x - (w >> 1), yb - h, w, 1, FENCE.cap);
    if (noise(x, yb) > 0.55) px(q, x - (w >> 1), yb - 2 - Math.floor(noise(yb, x) * 4), 1, 2, FENCE.moss);
    if (noise(yb, x + 3) > 0.7) dot(q, x, yb - h + 3 + Math.floor(noise(x + 2, yb) * 5), FENCE.dark);
  }
  function fenceTop(q, x0, x1, yb) {
    const n = Math.max(2, Math.round((x1 - x0) / 18)), xs = Array.from({ length: n + 1 }, (_, k) => Math.round(x0 + (x1 - x0) * k / n));
    for (let k = 0; k < n; k++) {
      const xa = xs[k] + 2, len = xs[k + 1] - xa - 1;
      [[yb - 11, 0], [yb - 5, 1]].forEach(([ry, m]) => {
        alpha(q, 0.22, () => px(q, xa, ry + 4, len, 2, '#1b1710'));
        px(q, xa, ry, len, 3, FENCE.rail); px(q, xa, ry, len, 1, FENCE.railLit); px(q, xa, ry + 2, len, 1, FENCE.railDk);
        for (let s = 0; s < 3; s++) { const gx = xa + Math.floor(noise(k * 5 + s, ry + m) * len); px(q, gx, ry + 1, 2 + (s % 2), 1, FENCE.railDk); }
        if (noise(k, ry) > 0.72) px(q, xa + Math.floor(noise(ry, k) * (len - 6)), ry, 5, 1, FENCE.moss);
      });
    }
    xs.forEach((x, k) => { const corner = k === 0 || k === n; fencePost(q, x, yb + 2, corner ? 18 : 15 + (noise(k, yb) > 0.6 ? 1 : 0), corner ? 4 : 3); });
  }
  function fenceSide(q, x, ya, yEnd) {
    const ys = []; for (let y = ya; y < yEnd + 16; y += 17) ys.push(y);
    ys.forEach((y, k) => {
      if (k + 1 < ys.length) {
        const len = ys[k + 1] - y - 2;
        alpha(q, 0.22, () => px(q, x + 2, y + 1, 2, len, '#1b1710'));
        px(q, x - 1, y - 10, 3, len, FENCE.rail); px(q, x - 1, y - 10, 1, len, FENCE.railLit); px(q, x + 1, y - 10, 1, len, FENCE.railDk);
        px(q, x - 1, y - 10, 3, 1, FENCE.railLit);
        if (noise(k, x) > 0.7) px(q, x - 1, y - 10 + Math.floor(noise(x, k) * (len - 5)), 1, 4, FENCE.moss);
      }
      fencePost(q, x, y + 2, 15 + (noise(k, x) > 0.6 ? 1 : 0), 4);
    });
  }
  function paintLot(q, L, i, bought) {
    if (bought) return paintOwned(q, L, i);
    const x0 = L.cx - L.a - 14, x1 = L.cx + L.a + 14, y0 = L.cy - L.b - 14, y1 = Math.min(359, L.cy + L.b + 14);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = lotD(i, x, y); if (d > 1.1) continue;
      const n = fbm(x * 0.1, y * 0.17);
      let c = mixc(rgb('#8d6f4a'), rgb('#6f5233'), n);
      c = mixc(c, rgb('#5a4129'), clamp((y - L.cy) / L.b * 0.28));
      if (noise(x, y) > 0.94) c = mixc(c, rgb('#b09672'), 0.6); else if (noise(y, x + 3) > 0.955) c = mixc(c, rgb('#4a3623'), 0.7);
      if (d < 0.88) { dot(q, x, y, hx(c)); continue; }
      const k = clamp((d - 0.88) / 0.22);           // 0 = tanah, 1 = rumput
      if (noise(x + 5, y + 11) < 1 - k) dot(q, x, y, hx(mixc(c, rgb('#6a8446'), k * 0.55)));
      else if (k < 0.6 && noise(x + 9, y + 2) > 0.8) dot(q, x, y, hx(mixc(rgb('#837f4a'), c, 0.4)));   // rumput kering di pinggir
    }
    const sd = i * 17, { x0: rx0, x1: rx1, top } = lotRect(L);
    const pick = (n, s) => { const x = rx0 + 6 + noise(n, s + sd) * (rx1 - rx0 - 12), y = top + 6 + noise(s + sd, n) * (358 - top - 6); return [x, y]; };
    // bercak tanah lembap, gundukan, kerikil, ranting, dan rumput liar jarang-jarang
    for (let n = 0; n < 16; n++) { const [x, y] = pick(n, 81); if (lotD(i, x, y) < 0.8) alpha(q, 0.2, () => ell(q, x, y, 5 + noise(n, 82 + sd) * 9, 2 + noise(82 + sd, n) * 2, '#43301f')); }
    for (let n = 0; n < 9; n++) { const [x, y] = pick(n, 83); if (lotD(i, x, y) < 0.78) { alpha(q, 0.3, () => ell(q, x + 1, y + 2, 6, 1, '#33241a')); ell(q, x, y, 5, 2, '#7d6140'); ell(q, x - 1, y - 1, 3, 1, '#9c8159'); } }
    for (let n = 0; n < 60; n++) { const [x, y] = pick(n, 84); if (lotD(i, x, y) > 0.92) continue; px(q, x, y, 2, 1, '#9a978c'); dot(q, x, y - 1, '#bbb8ac'); if (n % 4 === 0) dot(q, x + 1, y + 1, '#52412f'); }
    for (let n = 0; n < 7; n++) { const [x, y] = pick(n, 87); if (lotD(i, x, y) < 0.8) { alpha(q, 0.3, () => ell(q, x + 1, y + 2, 5, 1, '#2f2218')); ell(q, x, y, 4, 3, '#6f6a62'); ell(q, x - 1, y - 1, 3, 1, '#908b80'); px(q, x - 2, y + 1, 4, 1, '#55514a'); } }
    for (let n = 0; n < 6; n++) { const [x, y] = pick(n, 85); if (lotD(i, x, y) < 0.82) { px(q, x, y, 6, 1, '#4f3823'); px(q, x + 4, y - 1, 2, 1, '#614630'); } }
    for (let n = 0; n < 46; n++) { const [x, y] = pick(n, 86), d = lotD(i, x, y); if (d > 1.0 || d < 0.3) continue; const dry = noise(n, 88 + sd) > 0.7; px(q, x, y, 1, 3, dry ? '#8a8446' : '#55823e'); px(q, x - 1, y + 1, 1, 2, dry ? '#a39a58' : '#6e9b4e'); px(q, x + 1, y + 1, 1, 2, dry ? '#6f6a38' : '#456f33'); }
    // patok kayu bertanda kain merah pudar dengan tali pembatas di sisi atas
    const stake = (x, y, h) => { alpha(q, 0.3, () => ell(q, x + 1, y + 1, 3, 1, '#1f2d18')); px(q, x, y - h, 2, h + 1, '#6f573c'); px(q, x, y - h, 1, h + 1, '#92774f'); px(q, x + 2, y - h, 3, 2, '#a8473e'); px(q, x + 2, y - h + 1, 2, 1, '#c8665a'); };
    const sx = [rx0 + 5, Math.round((rx0 + rx1) / 2), rx1 - 5], sy = top + 5;
    for (let k = 0; k < 2; k++) {
      const xa = sx[k] + 1, xb = sx[k + 1] + 1;
      for (let x = xa; x <= xb; x++) { const u = (x - xa) / (xb - xa), y = sy - 8 + Math.round(Math.sin(u * Math.PI) * 3); alpha(q, 0.85, () => dot(q, x, y, '#cdc3a6')); alpha(q, 0.2, () => dot(q, x, y + 3, '#1b1710')); }
    }
    sx.forEach(x => stake(x, sy, 11));
    stake(rx0 + 5, top + 52, 10); stake(rx1 - 5, top + 52, 10);
  }
  // tanah garapan: jalur pijak di pinggir, bedengan beralur rapi, dan pagar kayu di tiga sisi (sisi bawah keluar layar)
  function paintOwned(q, L, i) {
    const { x0, x1, top } = lotRect(L), bx0 = x0 + 8, bx1 = x1 - 8, by0 = top + 10;
    for (let y = top; y < 360; y++) for (let x = x0; x <= x1; x++) {
      const n = fbm(x * 0.13, y * 0.22), g = noise(x, y), inBed = x >= bx0 && x <= bx1 && y >= by0;
      let c;
      if (!inBed) {
        c = mixc(rgb('#8a7352'), rgb('#6d583c'), n);                          // jalur tanah padat di pinggir
        if (g > 0.93) c = mixc(c, rgb('#b7a47f'), 0.55); else if (noise(y, x + 7) > 0.95) c = mixc(c, rgb('#4a3a28'), 0.6);
      } else {
        const r = (y - by0) % 8;
        if (r === 0) c = '#2e2015'; else if (r === 1) c = '#412e1d';
        else if (r === 2) c = hx(mixc(rgb('#8a6c4a'), rgb('#76593b'), n));
        else if (r <= 5) c = hx(mixc(rgb('#6f5436'), rgb('#5b4330'), n));
        else if (r === 6) c = '#4b3624'; else c = '#38281a';
        if (r >= 2 && r <= 5) { if (g > 0.92) c = hx(mixc(rgb(c), rgb('#a08462'), 0.5)); else if (noise(y + 4, x) > 0.93) c = hx(mixc(rgb(c), rgb('#33241a'), 0.6)); }
        // ujung bedengan membulat ke jalur pijak
        const e = Math.min(x - bx0, bx1 - x); if (e < 2 && r >= 2 && r <= 5) c = hx(mixc(rgb(c), rgb('#6d583c'), 0.55 - e * 0.25));
        c = typeof c === 'string' ? c : hx(c);
      }
      dot(q, x, y, typeof c === 'string' ? c : hx(c));
    }
    // bayangan pagar jatuh ke tanah, batu kecil di jalur pijak
    alpha(q, 0.2, () => { px(q, x0, top + 3, x1 - x0, 3, '#1b1710'); px(q, x0 + 3, top, 2, 360 - top, '#1b1710'); px(q, x1 - 4, top, 2, 360 - top, '#1b1710'); });
    for (let n = 0; n < 24; n++) { const x = x0 + 3 + noise(n, 61 + i) * (x1 - x0 - 6), y = top + 3 + noise(61 + i, n) * (356 - top); if (x >= bx0 && x <= bx1 && y >= by0) continue; px(q, x, y, 2, 1, '#a6a095'); dot(q, x, y - 1, '#c4bfb2'); }
    fenceTop(q, x0, x1, top + 2); fenceSide(q, x0, top + 2, 360); fenceSide(q, x1, top + 2, 360);
    // rumput liar di kaki pagar sebelah luar
    for (let n = 0; n < 30; n++) { const side = n % 3, x = side === 0 ? x0 - 3 - noise(n, 62 + i) * 3 : side === 1 ? x1 + 3 + noise(n, 62 + i) * 3 : x0 + noise(n, 62 + i) * (x1 - x0), y = side === 2 ? top - 1 - noise(62 + i, n) * 3 : top + noise(62 + i, n) * (356 - top); px(q, x, y, 1, 3, '#4f7e3c'); px(q, x + 1, y + 1, 1, 2, '#6a9a4c'); }
  }

  function paint(q) {
    const rnd = (() => { let s = 5113; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    // dasar bukit di bawah semuanya
    px(q, 0, 150, 640, 220, '#5d8a4a');
    // gunung: dua punggung bukit + gunung api berkabut
    ridge(q, 138, 34, 0.012, 3, ['#9eb2c8', '#a9bccf', '#c8d6e2'], 176);
    const vx = 478, vy = 60;
    for (let y = vy; y < 176; y++) {
      const k = (y - vy) / (176 - vy), hw = Math.round(2 + k * k * 110 + k * 70);
      for (let x = -hw; x <= hw; x++) { const lit = x < hw * 0.1 ? '#8ea3c2' : '#7a8fb0', ridgeV = (Math.abs(x + Math.floor(noise(y >> 3, 2) * 6)) % 17 === 0 && k > 0.12); px(q, vx + x, y, 1, 1, ridgeV ? (x < 0 ? '#7a8fb0' : '#6b7fa0') : lit); }
      px(q, vx - hw, y, 1, 1, '#a9bad4');
    }
    for (let i = 0; i < 20; i++) px(q, vx - 5 + i * 0.5, vy + 2 + noise(i, 3) * 3, 3, 1, '#9aaecc');
    alpha(q, 0.5, () => { ell(q, vx + 8, vy - 6, 22, 5, '#dfe8ee'); ell(q, vx - 14, vy - 1, 14, 3, '#e8eef0'); });
    ridge(q, 150, 24, 0.017, 11, ['#7f9fae', '#8aa9b4', '#a9c4c8'], 184);
    for (let y = 112; y < 160; y++) alpha(q, 0.5 * Math.sin(clamp((y - 112) / 48) * Math.PI) ** 1.4, () => px(q, 0, y, 640, 1, '#e4efe9'));

    // hutan: baris pohon dari jauh ke dekat, makin dekat makin besar dan hijau
    const rows = [
      { y: 140, r: 7, pal: GREEN.far, x1: 300 }, { y: 150, r: 8, pal: GREEN.back, x1: 270 }, { y: 162, r: 9, pal: GREEN.back, x1: 240 }, { y: 176, r: 11, pal: GREEN.mid, x1: 220 },
      { y: 192, r: 12, pal: GREEN.mid, x1: 200 }, { y: 208, r: 14, pal: GREEN.front, x1: 160 }, { y: 224, r: 15, pal: GREEN.front, x1: 120 },
    ];
    rows.forEach((rw, i) => { for (let x = -8 + (i % 2) * 6; x < rw.x1; x += rw.r * 1.15) crown(q, x + (noise(x, i) - 0.5) * 6, rw.y + (noise(i, x) - 0.5) * 6, rw.r * (0.85 + noise(x, i + 4) * 0.4), rw.pal); });
    // hutan kecil di belakang kanan (kebun kelapa)
    for (let x = 470; x < 650; x += 11) crown(q, x + noise(x, 3) * 5, 168 + noise(3, x) * 8, 8 + noise(x, 9) * 3, noise(x, 5) > 0.5 ? GREEN.back : GREEN.mid);
    // pohon besar penanda di tepi hutan
    bigTree(q, 126, 172, 9, GREEN.back); bigTree(q, 84, 180, 12, GREEN.mid); bigTree(q, 112, 198, 15, GREEN.mid); bigTree(q, 16, 190, 13, GREEN.back); bigTree(q, 56, 214, 17, GREEN.front); bigTree(q, 38, 244, 23, GREEN.front);
    palm(q, 8, 262, 52, 0.12);

    // ----- sawah bertingkat -----
    spots.water.length = 0; spots.crop.length = 0;
    const HS = [7, 9, 11, 13, 15, 17], FH = [3, 4, 5, 6, 7, 8], Y0 = 164;
    const yTop = [Y0]; for (let k = 1; k < 6; k++) yTop.push(yTop[k - 1] + HS[k - 1] + FH[k - 1]);
    const xL = k => 150 - k * 26, xR = k => 455 + k * 22;
    const wave = (x, k) => Math.round(Math.sin(x * 0.021 + 0.5) * 2 + Math.sin(x * 0.007) * 1.5 + Math.sin(x * 0.05 + k) * 0.6 + (1 - ((x - 300) / 260) ** 2) * 5);
    const stageOf = (k, pc) => { const v = noise(k * 7 + 3, pc * 3 + 1); return v < 0.3 ? 'water' : v < 0.52 ? 'young' : v < 0.78 ? 'mid' : 'ripe'; };
    const PW = [58, 66, 74, 84, 94, 104];
    TERR = { yTop, HS, FH, xL, xR, wave, stageOf, PW };
    for (let k = 0; k < 6; k++) {
      const sp = k < 2 ? 3 : 4;
      for (let x = xL(k); x <= xR(k); x++) {
        const edge = Math.min(x - xL(k), xR(k) - x), taper = edge < 12 ? Math.round((12 - edge) * 0.5) : 0, yt = yTop[k] + wave(x, k) + taper, hh = HS[k] - taper, fh = FH[k];
        for (let j = 0; j < hh; j++) {
          const y = yt + j, pc = Math.floor((x - (y - 210) * 0.28 + k * 23) / PW[k]), pcL = Math.floor((x - 1 - (y - 210) * 0.28 + k * 23) / PW[k]), st = stageOf(k, pc);
          let c;
          if (pc !== pcL) c = '#b8b07a';
          else if (j === 0) c = '#c6cc8c';
          else if (j === hh - 1) c = '#7d8852';
          else if (st === 'water') { const u = j / hh; c = mix('#b9d9d8', '#7fb0ba', u); if (((x + (y >> 1) * 2) % 5 === 0) && (y % sp === 0)) c = '#5e9a4e'; if ((x * 7 + y * 3) % 23 === 0) c = '#d6ecec'; }
          else if (st === 'young') { c = '#9ccb66'; if (y % sp === 0) c = x % 2 ? '#6fb04a' : '#8ac25a'; else if ((x + y) % 7 === 0) c = '#b6dc7e'; }
          else if (st === 'mid') { c = '#7ab24c'; if (y % sp === 0) c = '#4f8f3a'; else if (y % sp === 1 && x % 2) c = '#93c85e'; else if ((x * 3 + y) % 9 === 0) c = '#a8d870'; }
          else { c = '#d8bb4c'; if (y % sp === 0) c = '#b9963a'; else if ((x + y * 2) % 5 === 0) c = '#ecd878'; else if (y % sp === 1 && x % 3 === 0) c = '#c9a840'; }
          dot(q, x, y, c);
        }
        const nextTop = k < 5 ? yTop[k + 1] + wave(x, k + 1) : yt + hh + fh, fh2 = Math.max(fh, nextTop - (yt + hh) + 1);
        for (let j = 0; j < fh2; j++) {
          const y = yt + hh + j; let c = j === 0 ? '#74a04a' : j === fh2 - 1 ? '#4a3626' : (x + j) % 4 === 0 ? '#7a5a3a' : '#8c6a46';
          if (j === 1 && (x % 3 === 0)) c = '#5f8c3e';
          dot(q, x, y, c);
        }
      }
    }
    // catat petak air dan petak tanaman untuk bebek, bangau, dan petani
    for (let k = 1; k < 6; k++) for (let pc = -2; pc < 12; pc++) {
      const cy = yTop[k] + HS[k] / 2, cx = pc * PW[k] + PW[k] / 2 - k * 23 + (cy - 210) * 0.28;
      if (cx < xL(k) + 26 || cx > xR(k) - 26) continue;
      const st = stageOf(k, pc); const pt = { x: cx, y: cy, k, w: PW[k], hs: HS[k] };
      if (Math.abs(cx - 316) < 34 && k === 3) continue; if (st === 'water') spots.water.push(pt); else if (st === 'mid' || st === 'ripe') spots.crop.push(pt);
    }

    // pancuran irigasi: aliran kecil yang jatuh dari petak ke petak
    for (let k = 0; k < 6; k++) {
      const sx0 = 404 + k * 5, yt = yTop[k] + wave(sx0, k), nxt = k < 5 ? yTop[k + 1] + wave(sx0, k + 1) : yt + HS[k] + FH[k];
      px(q, sx0 - 1, yt, 5, HS[k], '#b8d8d8'); px(q, sx0, yt, 3, HS[k], '#8ec0c8'); px(q, sx0 + 1, yt, 1, HS[k], '#cfe8e8');
      px(q, sx0 - 1, yt + HS[k], 5, nxt - yt - HS[k] + 1, '#6a5a44'); px(q, sx0, yt + HS[k], 3, nxt - yt - HS[k] + 1, '#a8d4dc');
      for (let j = yt + HS[k]; j < nxt; j += 2) px(q, sx0 + 1, j, 1, 1, '#ffffff');
      alpha(q, 0.5, () => ell(q, sx0 + 1, nxt + 1, 4, 1, '#e8f6f6'));
    }
    // saung (gubuk) di pematang tengah
    const sx = 316, sy = yTop[3] + 6;
    alpha(q, 0.32, () => ell(q, sx + 4, sy + 2, 20, 4, '#2d3a1e'));
    [[-14, 0], [14, 0], [-12, 2], [12, 2]].forEach(([dx, dy], i) => px(q, sx + dx, sy - 8 + dy, 2, 9, i < 2 ? '#5a3d28' : '#6b4a2e'));
    px(q, sx - 16, sy - 9, 33, 3, '#a77a4e'); px(q, sx - 16, sy - 9, 33, 1, '#c99a68'); for (let i = 0; i < 33; i += 4) px(q, sx - 16 + i, sy - 8, 1, 2, '#7a5638');
    px(q, sx - 15, sy - 16, 2, 8, '#8a6a3e'); px(q, sx + 14, sy - 16, 2, 8, '#8a6a3e'); px(q, sx - 15, sy - 15, 31, 1, '#7a5a30');
    poly(q, [[sx - 22, sy - 15], [sx + 22, sy - 15], [sx + 12, sy - 30], [sx - 12, sy - 30]], '#b99358');
    for (let i = 0; i < 12; i++) { const y = sy - 15 - i * 1.25; px(q, sx - 22 + i * 0.85, y, 44 - i * 1.7, 1, i % 2 ? '#a88448' : '#c8a468'); }
    for (let i = 0; i < 40; i++) dot(q, sx - 20 + noise(i, 9) * 40, sy - 29 + noise(9, i) * 13, '#8e6e3c');
    px(q, sx - 22, sy - 15, 44, 2, '#7a5a30'); px(q, sx - 12, sy - 31, 24, 1, '#d2b278');
    px(q, sx - 6, sy - 12, 5, 3, '#d8c070'); px(q, sx + 2, sy - 12, 4, 3, '#a8b8c8');

    // orang-orangan sawah di petak jauh
    const ox = 214, oy = yTop[2] + 8;
    px(q, ox, oy - 14, 1, 16, '#5a3d28'); px(q, ox - 6, oy - 10, 13, 1, '#5a3d28');
    px(q, ox - 3, oy - 11, 7, 7, '#5a7ab8'); px(q, ox - 3, oy - 11, 7, 1, '#7a9ad0'); ell(q, ox, oy - 16, 3, 3, '#e0c898');
    poly(q, [[ox - 6, oy - 15], [ox + 6, oy - 15], [ox, oy - 23]], '#c9a85a'); px(q, ox - 6, oy - 15, 13, 1, '#8a6a32');

    // ----- desa di lereng kanan: rumah panggung -----
    function house(x, y, s, wall, roof) {
      const w = Math.round(46 * s), h = Math.round(22 * s);
      alpha(q, 0.3, () => ell(q, x + w / 2, y + 2, w * 0.6, 3, '#243320'));
      for (let i = 0; i < 4; i++) px(q, x + 3 + i * (w - 8) / 3, y - 6, 2, 7, '#5a3d28');
      px(q, x, y - 8, w, 3, '#8a5a38'); px(q, x, y - 8, w, 1, '#b07a50');
      px(q, x + 2, y - 8 - h, w - 4, h, wall);
      for (let i = 0; i < w - 4; i += 3) px(q, x + 2 + i, y - 8 - h, 1, h, 'rgba(60,35,20,.28)');
      px(q, x + 2, y - 8 - h, w - 4, 1, 'rgba(255,240,200,.35)');
      px(q, x + 7, y - 8 - h * 0.72, 8, 8, '#2f2a24'); px(q, x + 8, y - 8 - h * 0.72 + 1, 6, 6, '#ffd27a'); px(q, x + 11, y - 8 - h * 0.72 + 1, 1, 6, '#2f2a24');
      px(q, x + w - 16, y - 8 - h + 4, 9, h - 4, '#5a3a28'); px(q, x + w - 15, y - 8 - h + 5, 7, h - 6, '#7a5236');
      poly(q, [[x - 4, y - 8 - h], [x + w + 4, y - 8 - h], [x + w - 6, y - 8 - h - 14 * s], [x + 6, y - 8 - h - 14 * s]], roof);
      for (let i = 0; i < 6; i++) px(q, x - 4 + i * 0.7, y - 8 - h - i * 2.3, w + 8 - i * 1.4, 1, i % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.14)');
      px(q, x - 4, y - 8 - h, w + 8, 2, 'rgba(0,0,0,.3)');
      px(q, x + w - 14, y - 8 - h - 17 * s, 4, 6, '#6a5a4a');
    }
    house(556, 242, 1.0, '#c9a574', '#a8573c'); house(598, 224, 0.74, '#b8c8a0', '#8a5a3c');
    palm(q, 540, 244, 44, -0.1); palm(q, 634, 236, 40, 0.1); palm(q, 598, 196, 34, 0.05); banana(q, 548, 252, 1); banana(q, 626, 246, 0.8);
    px(q, 543, 246, 14, 2, '#5a3d28');
    // jemuran padi + ayam kecil di halaman rumah
    px(q, 575, 248, 24, 1, '#7a5a3a'); for (let i = 0; i < 8; i++) px(q, 576 + i * 3, 249, 2, 3, i % 2 ? '#e8c85a' : '#d8a8a0');

    // ----- tanah depan -----
    const img = q.getImageData(0, 0, 640, 360), d = img.data;
    const GY = x => Math.round(262 + Math.sin(x * 0.03) * 3 + Math.sin(x * 0.011 + 2) * 2);
    for (let y = 250; y < 360; y++) for (let x = 0; x < 640; x++) {
      if (y < GY(x)) continue;
      const o = (y * 640 + x) * 4, n = fbm(x * 0.06, y * 0.09), k = (y - 262) / 98;
      let c = mixc(rgb('#6f9c52'), rgb('#4f7e3c'), clamp(k * 0.7 + n * 0.4 - 0.1));
      if (noise(x, y) > 0.93) c = mixc(c, rgb('#9cca70'), 0.6); else if (noise(y, x + 5) > 0.95) c = mixc(c, rgb('#33582c'), 0.6);
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    q.putImageData(img, 0, 0);
    // tepi lereng depan (bibir rumput di atas sawah paling bawah)
    for (let x = 0; x < 640; x++) { const y = GY(x); px(q, x, y - 1, 1, 1, '#4f7e3c'); if (x % 3 === 0) px(q, x, y - 2, 1, 1, '#76ad58'); }

    // ----- bagian bawah: tiga lahan, bisa dibeli -----
    LOTS.forEach((L, i) => paintLot(q, L, i, owned[i]));

    // ----- papan desa -----
    const bx = 100, by = 286;
    alpha(q, 0.3, () => ell(q, bx + 32, by + 26, 36, 3, '#1f2d18'));
    px(q, bx + 6, by + 10, 4, 18, '#5a3d28'); px(q, bx + 54, by + 10, 4, 18, '#5a3d28'); px(q, bx + 6, by + 10, 2, 18, '#7a5638'); px(q, bx + 54, by + 10, 2, 18, '#7a5638');
    px(q, bx, by - 4, 66, 20, '#3f2a1e'); px(q, bx + 1, by - 3, 64, 18, '#8a5a38'); for (let j = 0; j < 18; j += 6) px(q, bx + 1, by - 3 + j + 5, 64, 1, '#6a4228');
    px(q, bx + 1, by - 3, 64, 1, '#b07a50'); px(q, bx + 3, by - 1, 60, 14, '#e8d6a8'); px(q, bx + 3, by - 1, 60, 1, '#f6ecce'); px(q, bx + 3, by + 12, 60, 1, '#c9b27c');
    // papan kecil di gerbang desa: kata sambutan dan nama desa yang muat di papan (lebar 66 px)
    txtC(q, pickL({ id: 'SELAMAT DATANG', en: 'WELCOME TO', fil: 'MABUHAY', ms: 'SELAMAT DATANG' }), bx + 33, by + 1, '#8a5a38'); txtC(q, pickL({ id: 'DESA SUKAMAJU', en: 'SUKAMAJU', fil: 'SUKAMAJU', ms: 'SUKAMAJU' }), bx + 33, by + 7, '#3b2a20');
    for (let i = 0; i < 5; i++) { px(q, bx + 2 - 3 + i * 17, by + 14, 3, 2, '#6fae50'); px(q, bx + 8 + i * 12, by + 13, 2, 3, '#4f8a3a'); }

    // ----- halte -----
    const hx0 = 12, hy0 = 312;
    alpha(q, 0.3, () => ell(q, hx0 + 34, hy0 + 2, 38, 4, '#1f2d18'));
    px(q, hx0 + 4, hy0 - 36, 4, 36, '#4a4e56'); px(q, hx0 + 4, hy0 - 36, 2, 36, '#6a7078'); px(q, hx0 + 58, hy0 - 36, 4, 36, '#4a4e56'); px(q, hx0 + 58, hy0 - 36, 2, 36, '#6a7078');
    poly(q, [[hx0 - 4, hy0 - 34], [hx0 + 70, hy0 - 34], [hx0 + 64, hy0 - 44], [hx0 + 2, hy0 - 44]], '#8e9aa4');
    for (let i = 0; i < 72; i += 4) px(q, hx0 - 4 + i, hy0 - 34, 1, -(10 - Math.abs(i - 34) * 0.05), '#6a7680');
    px(q, hx0 - 4, hy0 - 34, 74, 3, '#5a646e'); px(q, hx0 - 2, hy0 - 44, 66, 1, '#c6d0d8');
    px(q, hx0 + 10, hy0 - 14, 46, 3, '#8a5a3a'); px(q, hx0 + 10, hy0 - 14, 46, 1, '#b07a50'); px(q, hx0 + 12, hy0 - 11, 2, 11, '#5a3d28'); px(q, hx0 + 52, hy0 - 11, 2, 11, '#5a3d28');
    px(q, hx0 + 10, hy0 - 26, 46, 2, '#8a5a3a');
    px(q, hx0 + 80, hy0 - 40, 2, 40, '#4a4e56'); px(q, hx0 + 70, hy0 - 52, 22, 13, '#2c4f86'); px(q, hx0 + 71, hy0 - 51, 20, 11, '#3a6ea5'); txtC(q, pickL({ id: 'HALTE', en: 'BUS', fil: 'BUS', ms: 'BAS' }), hx0 + 81, hy0 - 48, '#f6ecce'); px(q, hx0 + 75, hy0 - 43, 12, 1, '#f6ecce');
    // bunga liar dan rumput di tepi jalan
    for (let i = 0; i < 70; i++) { const x = noise(i, 71) * 640, y = GY(x) + 4 + noise(71, i) * 90; if (y > 358 || inAnyLot(x, y, 1.08)) continue; const c = ['#f2e060', '#f6f0e0', '#e8708a', '#f0a050'][i % 4]; px(q, x, y, 1, 1, c); px(q, x, y + 1, 1, 2, '#4f8a3a'); }
    GROUNDY = GY;
  }
  let TERR = null, GROUNDY = null;
  base = layer(640, 360, paint);
  const lights = World.extractLights(base);

  // ---------- gerak tiap frame ----------
  const sh = c => World.shade(c);
  const tufts = Array.from({ length: 90 }, (_, i) => ({ x: noise(i, 31) * 640, y: 268 + noise(31, i) * 92, h: 3 + Math.floor(noise(i, 32) * 4), p: noise(i, 33) * 6.28 })).filter(u => !inAnyLot(u.x, u.y, 1.0));
  const smoke = Array.from({ length: 14 }, (_, i) => ({ p: i / 14 }));
  const fireflies = Array.from({ length: 26 }, (_, i) => ({ x: noise(i, 41) * 640, y: 180 + noise(41, i) * 170, p: noise(i, 42) * 6.28, s: 0.4 + noise(i, 43) }));
  const butter = Array.from({ length: 4 }, (_, i) => ({ x: 120 + i * 130, y: 290 + (i % 2) * 24, p: i * 1.7 }));

  function bird(g, x, y, f) { const c = sh('#2d3142'); px(g, x, y, 1, 1, c); px(g, x - 2, y - f, 2, 1, c); px(g, x + 1, y - f, 2, 1, c); px(g, x - 3, y - f - 1 + f, 1, 1, c); px(g, x + 3, y - f - 1 + f, 1, 1, c); }
  function egret(g, x, y, ph) {
    const nod = Math.sin(t * 1.4 + ph) > 0.7 ? 1 : 0;
    px(g, x, y - 6, 1, 6, sh('#d8a84a')); px(g, x + 2, y - 6, 1, 6, sh('#d8a84a'));
    ell(g, x + 1, y - 9, 4, 3, sh('#f6f4ec')); px(g, x + 3, y - 12 + nod * 3, 2, 4, sh('#f6f4ec')); px(g, x + 4, y - 13 + nod * 4, 3, 1, sh('#f6f4ec')); px(g, x + 6, y - 13 + nod * 4, 3, 1, sh('#e8a030')); px(g, x - 3, y - 9, 2, 2, sh('#dedbd0'));
  }
  function duck(g, x, y, d) {
    alpha(g, 0.35, () => px(g, x - 5, y + 2, 11, 1, '#e8f4f4'));
    ell(g, x, y, 4, 2, sh('#e8e0c8')); px(g, x + d * 3, y - 3, 2, 3, sh('#2f6a52')); px(g, x + d * 4, y - 2, 2, 1, sh('#e8a030')); px(g, x - d * 3, y - 1, 2, 1, sh('#c8c0a0'));
  }
  function farmer(g, x, y, ph) {
    const step = Math.round(Math.sin(t * 2.2 + ph)), lean = step ? 1 : 0;
    alpha(g, 0.3, () => ell(g, x, y + 1, 5, 1, '#1f2d18'));
    px(g, x - 2, y - 4, 2, 5 - lean, sh('#5a4a6a')); px(g, x + 1, y - 4, 2, 4 + lean, sh('#5a4a6a'));
    px(g, x - 3, y - 11, 7, 7, sh('#b8584a')); px(g, x - 3, y - 11, 7, 1, sh('#d8786a'));
    ell(g, x, y - 13, 2, 2, sh('#c8946a')); poly(g, [[x - 6, y - 14], [x + 6, y - 14], [x, y - 21]], sh('#d8b45a')); px(g, x - 6, y - 14, 13, 1, sh('#9a7a32'));
    px(g, x + 4 + lean, y - 11, 1, 12, sh('#7a5638')); px(g, x + 3 + lean, y - 12, 4, 2, sh('#8a8e94'));
  }
  function drawLive(g) {
    const day = World.dark < 0.5, d = World.dark;
    // burung terbang dan bangau
    if (day) for (let i = 0; i < 3; i++) bird(g, Math.round(((t * (13 + i * 3) + i * 211) % 720) - 40), Math.round(36 + i * 17 + Math.sin(t * 1.1 + i) * 5), Math.floor(t * 6 + i) % 2);
    spots.water.slice(0, 5).forEach((s, i) => { if (i === 1 || i === 3) egret(g, Math.round(s.x + (i - 2) * 4), Math.round(s.y + 3), i); });
    spots.water.slice(0, 7).forEach((s, i) => { if (i === 2 || i === 4) { for (let k = 0; k < 2; k++) { const dx = Math.sin(t * 0.25 + i + k) * (s.w * 0.28), dir = Math.cos(t * 0.25 + i + k) > 0 ? 1 : -1; duck(g, Math.round(s.x + dx + k * 9 - 4), Math.round(s.y + 2 + k), dir); } } });
    const f0 = spots.crop.find(s => s.k >= 3);
    if (f0) farmer(g, Math.round(f0.x + Math.sin(t * 0.18) * f0.w * 0.3), Math.round(f0.y + 3), 0);
    // kain orang-orangan sawah
    const fl = Math.round(Math.sin(t * 3) * 1.2); px(g, 214 + 5, 164 + 13 + 8 - 10 + fl, 2, 3, sh('#c9524a')); px(g, 214 - 7, 164 + 13 + 8 - 10 - fl, 2, 3, sh('#c9524a'));
    // angin lewat di tanaman, kilau di air
    for (let i = 0; i < 44; i++) {
      const k = 1 + i % 5, x = ((i * 53 + t * (9 + i % 4 * 3)) % (TERR.xR(k) - TERR.xL(k) - 20)) + TERR.xL(k) + 10, y = TERR.yTop[k] + 2 + ((i * 7) % (TERR.HS[k] - 3));
      alpha(g, 0.16 + 0.12 * Math.sin(t * 2 + i), () => px(g, x, y + TERR.wave(x, k), 3, 1, d > 0.5 ? '#9fb4d8' : '#fffbe0'));
    }
    // asap dapur rumah
    smoke.forEach((s, i) => { const k = (s.p + t * 0.09) % 1, x = 556 + 32 + Math.sin(k * 7 + i) * 3 + k * 8, y = 242 - 8 - 22 - 16 - k * 36; alpha(g, (1 - k) * 0.5, () => ell(g, x, y, 2 + k * 5, 2 + k * 3, d > 0.5 ? '#8a92a8' : '#e8e8e4')); });
    // rumput depan bergoyang
    tufts.forEach(u => { const w = Math.round(Math.sin(t * 1.7 + u.p + u.x * 0.02) * 1.4); for (let b = -1; b <= 1; b++) px(g, u.x + b * 2 + w * (u.h > 4 ? 1 : 0.5), u.y - u.h + Math.abs(b), 1, u.h - Math.abs(b), sh(b ? '#5a9a42' : '#79b85a')); });
    if (day) butter.forEach((b, i) => { const x = b.x + Math.sin(t * 0.7 + b.p) * 40, y = b.y + Math.sin(t * 1.9 + b.p * 2) * 8, f = Math.floor(t * 9 + i) % 2; px(g, x - 1 - f, y, 2, 1 + f, sh(i % 2 ? '#f6e86a' : '#f6f0e0')); px(g, x + 1, y, 2 - f, 1 + f, sh(i % 2 ? '#f6e86a' : '#f6f0e0')); });
    else fireflies.forEach(f => { const a = clamp((d - 0.5) * 2) * (0.5 + 0.5 * Math.sin(t * 2 * f.s + f.p)); if (a < 0.05) return; const x = f.x + Math.sin(t * 0.5 * f.s + f.p) * 14, y = f.y + Math.cos(t * 0.7 * f.s + f.p) * 8; alpha(g, a * 0.4, () => ell(g, x, y, 3, 3, '#e8f08a')); alpha(g, a, () => px(g, x, y, 1, 1, '#fff6a0')); });
  }
  function hotbox(g, r) { const c = '#ffd95a'; px(g, r.x, r.y, r.w, 1, c); px(g, r.x, r.y + r.h - 1, r.w, 1, c); px(g, r.x, r.y, 1, r.h, c); px(g, r.x + r.w - 1, r.y, 1, r.h, c); }
  // garis putus-putus mengikuti tepi lahan (dihitung sekali per lahan, dipakai saat disorot)
  function hotLot(g, i) {
    const L = LOTS[i];
    if (!lotEdge[i]) {
      const e = lotEdge[i] = [];
      for (let y = L.cy - L.b - 14; y <= L.cy + L.b + 14; y++) for (let x = L.cx - L.a - 14; x <= L.cx + L.a + 14; x++) {
        if (lotD(i, x, y) < 0.98 && (lotD(i, x + 1, y) >= 0.98 || lotD(i, x, y + 1) >= 0.98 || lotD(i, x - 1, y) >= 0.98 || lotD(i, x, y - 1) >= 0.98)) e.push([x, y]);
      }
    }
    const ph = Math.floor(t * 8);
    lotEdge[i].forEach(([x, y]) => { if (((x + y + ph) >> 1) % 3 < 2) px(g, x, y, 1, 1, '#ffd95a'); });
  }
  function tag(g, label, cx, y, hot) {
    const w = textW(label) + 12; px(g, cx - w / 2, y, w, 12, C.ink); px(g, cx - w / 2 + 1, y + 1, w - 2, 10, hot ? C.yellow : C.white); txtC(g, label, cx, y + 4, C.ink);
    for (let i = 0; i < 4; i++) px(g, cx - 3 + i, y + 12 + i, 7 - i * 2, 1, C.ink);
  }

  // lahan yang baru dibeli: gambar dasar dibuat ulang supaya tanahnya berubah jadi garapan
  function sync() {
    const now = readLots();
    if (now.some((v, i) => v !== owned[i])) { owned = now; base = layer(640, 360, paint); lotEdge = [null, null, null]; }
  }
  function offerDown(x, y) {
    const i = offer.i;
    if (inRect(OFFER_CLOSE, x, y) || !inRect(OFFER, x, y)) { offer = null; sfx('page'); return; }
    if (!inRect(OFFER_BUY, x, y)) return;
    if (shop.money() < lotPrice()) { offer.arm = false; offer.why = 'UANG BELUM CUKUP'; offer.whyT = 2; sfx('deny'); return; }
    if (!offer.arm) { offer.arm = true; sfx('uiTap'); return; }
    if (!shop.buyFarmLot(i, lotPrice())) { sfx('deny'); return; }
    offer = null; sync(); sfx('lunasStamp');
    note = 'LAHAN ' + LOT_NAMES[i] + ' MILIKMU!'; noteT = 3.5;
  }
  function drawOffer(g) {
    if (!offer) return;
    const o = OFFER, i = offer.i, price = lotPrice(), [mx, my] = mouse, can = shop.money() >= price;
    g.globalAlpha = 0.55; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1;
    px(g, o.x + 4, o.y + 5, o.w, o.h, 'rgba(10,6,8,.5)');
    px(g, o.x, o.y, o.w, o.h, '#2c1d13'); px(g, o.x + 2, o.y + 2, o.w - 4, o.h - 4, '#f4ead5');
    for (let y = o.y + 40; y < o.y + o.h - 62; y += 10) px(g, o.x + 14, y, o.w - 28, 1, '#e4d6b8');
    px(g, o.x + 2, o.y + 2, o.w - 4, 26, '#2f6b4f'); px(g, o.x + 2, o.y + 27, o.w - 4, 1, '#1f4a36');
    txtC(g, 'LAHAN DIJUAL', 320, o.y + 9, '#fff6e2', 2);
    txtC(g, 'LAHAN ' + LOT_NAMES[i] + ' DI DESA SUKAMAJU', 320, o.y + 36, '#5c2f28');
    ['TANAH LUAS YANG SIAP DIGARAP', 'MILIKMU SELAMANYA SETELAH DIBELI', 'BISA DIMASUKI DAN DITANAMI SETELAH DIBELI'].forEach((line, n) => {
      const y = o.y + 52 + n * 13; px(g, o.x + 16, y, 5, 5, '#2f6b4f'); px(g, o.x + 17, y + 1, 3, 3, '#9fdc9a'); txt(g, line, o.x + 28, y, '#3a2a1e');
    });
    px(g, 254, o.y + 91, 132, 20, '#1c1519'); px(g, 255, o.y + 92, 130, 18, '#efe2c5');
    txtC(g, 'HARGA ' + rp(price), 320, o.y + 98, '#5c2f28', 1);
    const b = OFFER_BUY, c = OFFER_CLOSE, hb = inRect(b, mx, my), hc = inRect(c, mx, my);
    px(g, b.x, b.y, b.w, b.h, '#1c1519'); px(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, !can ? '#8a8078' : offer.arm ? '#e8b64c' : hb ? '#4f8f6a' : '#2f6b4f');
    txtC(g, offer.arm ? 'YAKIN?' : 'BELI', b.x + b.w / 2, b.y + 7, '#fff6e2');
    px(g, c.x, c.y, c.w, c.h, '#1c1519'); px(g, c.x + 1, c.y + 1, c.w - 2, c.h - 2, hc ? '#a8564a' : '#8f3a2e');
    txtC(g, 'BATAL', c.x + c.w / 2, c.y + 7, '#fff6e2');
    if (offer.whyT > 0) offer.whyT -= 1 / 60;
    if (offer.arm) txtC(g, 'KLIK LAGI UNTUK MEMBELI', 320, b.y - 9, '#2f6b4f');
    else if (offer.whyT > 0) txtC(g, offer.why, 320, b.y - 9, '#a83c32');
    else txtC(g, 'UANGMU ' + rp(shop.money()), 320, b.y - 9, can ? '#7a5a42' : '#a83c32');
  }

  return {
    enter(quiet) { T = quiet ? 99 : 0; noteT = 0; offer = null; sync(); },
    move(x, y) { mouse = [x, y]; },
    clickable: (x, y) => (offer ? inRect(OFFER_BUY, x, y) || inRect(OFFER_CLOSE, x, y) : inRect(BACK, x, y) || inRect(HALTE_R, x, y) || inAnyLot(x, y, 1.08)),
    down(x, y) {
      mouse = [x, y];
      if (offer) { offerDown(x, y); return; }
      if (inRect(BACK, x, y) || inRect(HALTE_R, x, y)) { sfx('uiTap'); onLeave(); return; }
      const i = lotAt(x, y, 1.08);
      if (i < 0) return;
      if (owned[i]) { sfx('uiTap'); if (onFarm) onFarm(i); }
      else { offer = { i, arm: false, why: '', whyT: 0 }; sfx('page'); }
    },
    update(dt) { t += dt; T += dt; noteT = Math.max(0, noteT - dt); },
    draw(g) {
      g.imageSmoothingEnabled = false;
      World.drawSky(g, 0, 0, 640, 170);
      g.drawImage(World.litStreet(base), 0, 0);
      World.drawLights(g, lights);
      drawLive(g);
      if (World.wet > 0.02) { g.globalAlpha = World.wet * 0.18; px(g, 0, GROUNDY(320) + 2, 640, 100, '#1c2238'); g.globalAlpha = 1; World.drawSplashes(g, 0, 270, 640, 88); }
      World.drawRain(g, 0, 0, 640, 360, 1.1);
      World.drawAtmosphere(g, 0, 0, 640, 360);
      // petunjuk yang bisa diketuk
      const hov0 = offer ? -1 : lotAt(mouse[0], mouse[1], 1.08), hh = !offer && hov(HALTE_R);
      LOTS.forEach((L, i) => { tag(g, owned[i] ? 'LAHANMU' : 'DIJUAL ' + (lotPrice() / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM', L.cx, L.cy - L.b - 18 + Math.round(Math.sin(t * 4 + i) * 2), hov0 === i); if (hov0 === i) hotLot(g, i); });
      tag(g, 'PULANG', 54, 238 + Math.round(Math.sin(t * 4 + 1) * 2), hh); if (hh) hotbox(g, HALTE_R);
      // spanduk nama tempat saat tiba
      if (T < 4) { const a = clamp(Math.min(T / 0.6, (4 - T) / 0.8)), s = 'DESA SUKAMAJU', w = textW(s, 2) + 40; alpha(g, a * 0.82, () => px(g, 320 - w / 2, 108, w, 34, '#141020')); alpha(g, a, () => { txtC(g, s, 320, 114, '#ffe9bd', 2); px(g, 320 - w / 2 + 14, 130, w - 28, 1, '#8a6a3e'); txtC(g, 'PINGGIR KOTA', 320, 134, '#c9c2dc'); }); }
      if (noteT > 0) { const w = textW(note) + 16; alpha(g, clamp(noteT * 2), () => { px(g, 320 - w / 2, 336, w, 15, '#1c1519'); txtC(g, note, 320, 341, '#ffe9bd'); }); }
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< PULANG', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      drawOffer(g);
    },
  };
}

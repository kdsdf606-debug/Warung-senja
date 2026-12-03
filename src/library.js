// Perpustakaan: satu buku = satu resep. Buku dibeli di sini, lalu resepnya muncul di buku resep warung.
// Tiap minggu (7 hari game) datang buku baru, mulai dari yang paling murah.

const LIB_FIRST = 12, LIB_WEEKLY = 10;
const LIB_AISLES = [
  { id: 'new', name: 'BUKU BARU' },
  { id: 'id', name: 'INDONESIA', ramp: ['#4a1916', '#7a2823', '#a23d33', '#c96a52'] },
  { id: 'my', name: 'MALAYSIA', ramp: ['#18233f', '#283e68', '#3f5d92', '#6f8cbc'] },
  { id: 'ph', name: 'FILIPINA', ramp: ['#16362a', '#255a40', '#3a7c5a', '#6aa684'] },
  { id: 'drink', name: 'MINUMAN', ramp: ['#4f3510', '#86601f', '#b28434', '#d8b366'] },
];
const LIB_REGION_NAME = { id: 'RESEP INDONESIA', my: 'RESEP MALAYSIA', ph: 'RESEP FILIPINA', drink: 'RESEP MINUMAN' };
const libRegionOf = id => (RECIPES[id].drink ? 'drink' : RECIPES[id].region || 'id');
let LIB_CATALOG = null;
function libCatalog() {
  if (LIB_CATALOG) return LIB_CATALOG;
  const ids = Object.keys(RECIPES).filter(id => !STARTER_RECIPES.includes(id));
  ids.sort((a, b) => unlockPrice(a) - unlockPrice(b) || (a < b ? -1 : 1));
  LIB_CATALOG = ids.map((id, i) => ({ id, week: i < LIB_FIRST ? 0 : 1 + Math.floor((i - LIB_FIRST) / LIB_WEEKLY) }));
  return LIB_CATALOG;
}
const libArrival = id => (libCatalog().find(b => b.id === id) || { week: 0 }).week;
const libLastWeek = () => libCatalog().reduce((m, b) => Math.max(m, b.week), 0);
const libHash = id => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const shortRp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';

function createLibrary(shop, onLeave) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const LEFT_ARROW = { x: 0, y: 110, w: 26, h: 100 }, RIGHT_ARROW = { x: 614, y: 110, w: 26, h: 100 };
  const BOOK = { x: 116, y: 40, w: 408, h: 262 }, BUY = { x: 338, y: 268, w: 168, h: 22 }, CLOSE = { x: 504, y: 46, w: 14, h: 13 };
  const SPINE_W = 30, SPINE_H = 88, SPINE_GAP = 7, SHELF_Y = [152, 258];
  let idx = 0, cam = 0, mouse = [320, 180], t = 0, open = null, openT = 0, arm = false, stamp = null, note = '', noteT = 0;
  const art = [], icons = {};
  const say = text => { note = text; noteT = 2.4; };
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const week = () => Math.floor((World.day - 1) / 7);
  const daysLeft = () => 7 - ((World.day - 1) % 7);
  const learned = id => shop.unlockedList().includes(id);
  const arrived = id => libArrival(id) <= week();
  const fresh = id => arrived(id) && libArrival(id) === Math.min(week(), libLastWeek());
  const icon = id => icons[id] || (icons[id] = shop.recipeIcon(id));

  // Letak buku: rak dua tingkat untuk tiap negara, meja depan untuk buku baru.
  function slotsOf(n) {
    const a = LIB_AISLES[n];
    if (a.id === 'new') {
      const ids = libCatalog().filter(b => b.week === Math.min(week(), libLastWeek())).map(b => b.id).slice(0, 12);
      const perRow = Math.ceil(ids.length / 2) || 1;
      return ids.map((id, i) => {
        const row = i < perRow ? 0 : 1, col = row ? i - perRow : i, count = row ? ids.length - perRow : perRow;
        return { id, kind: 'cover', x: Math.round(320 - (count * 66 - 10) / 2 + col * 66), y: row ? 176 : 102, w: 56, h: 68 };
      });
    }
    const ids = libCatalog().filter(b => libRegionOf(b.id) === a.id).map(b => b.id);
    const perRow = Math.min(15, Math.ceil(ids.length / 2));
    return ids.map((id, i) => {
      const row = Math.floor(i / perRow), col = i % perRow, count = Math.min(perRow, ids.length - row * perRow);
      return { id, kind: 'spine', x: Math.round(320 - (count * (SPINE_W + SPINE_GAP) - SPINE_GAP) / 2 + col * (SPINE_W + SPINE_GAP)), y: SHELF_Y[row] - SPINE_H, w: SPINE_W, h: SPINE_H };
    });
  }
  const ready = () => Math.abs(cam - idx) < 0.05;
  const slotAt = (x, y) => (ready() && !open ? slotsOf(idx).find(c => inRect({ x: c.x, y: c.y - 6, w: c.w, h: c.h + 6 }, x, y)) : null);

  // ===== Ruangan (digambar sekali per lorong) =====
  function paintWall(g) {
    // Plester krem di atas, panel kayu gelap di bawah, lis atas berukir.
    // Kertas dinding hijau tua bermotif, panel kayu di bagian bawah.
    for (let y = 0; y < 262; y++) px(g, 0, y, 640, 1, y < 40 ? '#2a1c14' : y > 200 ? pick(['#5a3a24', '#54361f', '#4e321d'], ((y - 200) % 20) / 20) : '#2f4236');
    for (let y = 50; y < 196; y += 14) for (let x = (y / 14) % 2 ? 0 : 10; x < 640; x += 20) { px(g, x + 3, y, 2, 2, '#3b5143'); px(g, x + 2, y + 1, 4, 1, '#3b5143'); }
    px(g, 0, 198, 640, 3, '#2a1a12'); px(g, 0, 198, 640, 1, '#8a6040');
    for (let x = 0; x < 640; x += 80) { px(g, x + 8, 206, 64, 50, '#4a2e1a'); px(g, x + 9, 207, 62, 48, '#5e3c24'); px(g, x + 9, 207, 62, 1, '#7a5236'); }
    px(g, 0, 36, 640, 6, '#5a3a26'); px(g, 0, 36, 640, 1, '#8a6040'); px(g, 0, 41, 640, 1, '#2a1a12');
    for (let x = 4; x < 640; x += 14) px(g, x, 38, 6, 2, '#7a5236');
  }
  function paintFloor(g) {
    for (let y = 262; y < 360; y++) {
      const plank = Math.floor((y - 262) / 12);
      px(g, 0, y, 640, 1, (y - 262) % 12 === 0 ? '#3a2416' : pick(['#7a5034', '#734b31', '#6c462e'], noise(plank, 4)));
    }
    for (let r = 0; r < 9; r++) for (let x = (r % 2) * 60; x < 640; x += 120) px(g, x, 262 + r * 12, 1, 12, '#3a2416');
    // Karpet merah tua di tengah.
    px(g, 150, 300, 340, 60, '#4a1a1c'); px(g, 154, 304, 332, 56, '#7a2a2a');
    for (let x = 160; x < 480; x += 12) { px(g, x, 308, 6, 2, '#c49a4a'); px(g, x + 3, 352, 6, 2, '#c49a4a'); }
    px(g, 154, 304, 332, 1, '#a04040');
    g.globalAlpha = 0.3; px(g, 0, 262, 640, 6, '#120d10'); g.globalAlpha = 1;
  }
  function paintBookcase(g) {
    // Lemari kayu besar penuh buku: rak yang bisa dibeli di tengah, buku hiasan mengisi pinggir.
    px(g, 12, 46, 616, 216, '#2a1a12'); px(g, 16, 50, 608, 210, '#5a3a24');
    px(g, 16, 50, 608, 2, '#8a6040');
    for (let col = 0; col < 3; col++) px(g, 16 + col * 304, 50, 6, 210, '#4a2e1c');
    px(g, 618, 50, 6, 210, '#4a2e1c');
    SHELF_Y.forEach(base => {
      px(g, 22, base - 98, 596, 98, '#24160f');
      for (let y = base - 98; y < base; y++) px(g, 22, y, 596, 1, y < base - 90 ? '#1c110b' : '#2c1b12');
      px(g, 18, base, 604, 7, '#2a1a12'); px(g, 18, base, 604, 5, '#8a5e3c'); px(g, 18, base, 604, 1, '#c08a5c');
    });
  }
  function paintFiller(g, slots) {
    // Buku hiasan polos di sisa ruang rak supaya lemari terlihat penuh.
    SHELF_Y.forEach((base, row) => {
      const used = slots.filter(c => c.y + c.h === base);
      const from = used.length ? used[0].x - 6 : 320, to = used.length ? used[used.length - 1].x + SPINE_W + 6 : 320;
      [[24, from], [to, 616]].forEach(([a, b], side) => {
        let x = side ? b : a;
        const step = side ? -1 : 1;
        for (let i = 0; i < 40; i++) {
          const w = 7 + Math.floor(noise(i, row * 3 + side) * 9), h = 54 + Math.floor(noise(row, i * 7 + side) * 34);
          if (side ? x - w < a : x + w > b) break;
          const bx = side ? x - w : x, c = pick(['#6a3a2a', '#3a4a5a', '#4a5a3a', '#7a6a4a', '#5a3a4a', '#8a6a3a', '#3a3a3a'], noise(i, row + side * 9));
          const lean = i % 9 === 4;
          if (lean) { poly(g, [[bx, base], [bx + w, base], [bx + w + 10, base - h + 4], [bx + 10 - 2, base - h]], c); x += step * (w + 10); continue; }
          px(g, bx, base - h, w, h, c); px(g, bx, base - h, 1, h, 'rgba(255,240,210,.18)'); px(g, bx + w - 1, base - h, 1, h, 'rgba(0,0,0,.3)');
          px(g, bx + 1, base - h + 6, w - 2, 1, '#c49a4a'); px(g, bx + 1, base - 8, w - 2, 1, '#c49a4a');
          x += step * (w + 1);
        }
      });
      // Penyangga buku kuningan di ujung rak yang dijual.
      if (used.length) [from - 2, to - 2].forEach(x => { px(g, x, base - 26, 5, 26, '#3a2a12'); px(g, x + 1, base - 25, 3, 24, '#c9a24a'); px(g, x + 1, base - 25, 1, 24, '#f0d488'); });
    });
  }
  function paintPlaque(g, name) {
    const w = textW(name) + 30, x = 320 - w / 2;
    px(g, x, 18, w, 17, '#2a1a12'); px(g, x + 1, 19, w - 2, 15, '#b8862a'); px(g, x + 2, 20, w - 4, 13, '#d8a84a'); px(g, x + 2, 20, w - 4, 1, '#f6dc8a');
    [x + 5, x + w - 7].forEach(sx => { px(g, sx, 25, 2, 2, '#6a4a14'); });
    txtC(g, name, 320, 25, '#4a2a10');
  }
  function paintNewTable(g) {
    // Papan tulis "buku baru" di dinding dan meja pajang dua tingkat.
    px(g, 196, 46, 248, 50, '#3a2416'); px(g, 200, 50, 240, 42, '#2f3a34');
    for (let i = 0; i < 40; i++) { g.globalAlpha = 0.12; px(g, 200 + noise(i, 8) * 236, 50 + noise(8, i) * 40, 6, 1, '#d8e0d8'); } g.globalAlpha = 1;
    px(g, 200, 50, 240, 1, '#4a5a50');
    px(g, 60, 70, 40, 60, '#2a1a12'); px(g, 62, 72, 36, 56, '#e8dcc0'); px(g, 66, 78, 28, 1, '#8a7a5a'); px(g, 66, 84, 22, 1, '#8a7a5a'); px(g, 66, 90, 26, 1, '#8a7a5a');
    for (let i = 0; i < 3; i++) { ell(g, 560 + i * 16, 120 - i * 4, 7, 6, '#4a6a3a'); ell(g, 558 + i * 16, 118 - i * 4, 4, 3, '#6a8a4a'); }
    px(g, 548, 124, 52, 22, '#7a4a2a'); px(g, 548, 124, 52, 3, '#9a6a3a');
    // Meja.
    px(g, 70, 168, 500, 8, '#2a1a12'); px(g, 72, 168, 496, 6, '#8a5e3c'); px(g, 72, 168, 496, 1, '#c08a5c');
    poly(g, [[56, 244], [584, 244], [600, 262], [40, 262]], '#2a1a12'); poly(g, [[58, 245], [582, 245], [596, 260], [44, 260]], '#8a5e3c');
    px(g, 58, 245, 524, 1, '#c08a5c');
    px(g, 60, 262, 12, 40, '#4a2e1c'); px(g, 568, 262, 12, 40, '#4a2e1c');
  }
  const artFor = n => {
    if (art[n]) return art[n];
    art[n] = layer(640, 360, g => {
      g.imageSmoothingEnabled = false;
      paintWall(g); paintFloor(g);
      if (LIB_AISLES[n].id === 'new') paintNewTable(g);
      else { paintBookcase(g); paintFiller(g, slotsOf(n)); }
      paintPlaque(g, LIB_AISLES[n].id === 'new' ? 'BUKU BARU MINGGU INI' : 'RAK ' + LIB_AISLES[n].name);
    });
    return art[n];
  };

  // ===== Buku =====
  function rampOf(id) {
    const base = LIB_AISLES.find(a => a.id === libRegionOf(id)).ramp, k = libHash(id) % 3;
    return k === 0 ? base : k === 1 ? [base[0], base[0], base[1], base[2]] : [base[0], base[1], base[2], base[3]].map(c => c);
  }
  function emblem(g, id, cx, cy, r, s) {
    ell(g, cx, cy, r + 1, r + 1, '#2a1a12'); ell(g, cx, cy, r, r, '#c9a24a'); ell(g, cx, cy, r - 1, r - 1, '#f1e4c4');
    g.drawImage(icon(id), 0, 0, 44, 30, Math.round(cx - 22 * s), Math.round(cy - 15 * s + 1), Math.round(44 * s), Math.round(30 * s));
  }
  function vertical(g, text, cx, y, maxRows, c, raw) {
    const letters = [...(raw ? text : tr(text)).replace(/ /g, '')].slice(0, maxRows);
    letters.forEach((ch, i) => txtC(g, ch, cx + 1, y + i * 6, c));
  }
  function drawSpine(g, c, ox, hot) {
    const id = c.id, x = c.x + ox, lift = hot ? 4 : 0, y = c.y - lift, base = c.y + c.h;
    g.globalAlpha = 0.35; px(g, x + 2, c.y + 4, c.w, c.h - 4, '#0d0806'); g.globalAlpha = 1;
    if (!arrived(id)) {
      // Buku yang belum datang: dibungkus kertas cokelat dan diikat tali.
      const paper = pick(['#8a6c46', '#94754c', '#7e6240'], (libHash(id) % 30) / 30);
      px(g, x, y, c.w, c.h, '#2a1c10'); px(g, x + 1, y + 1, c.w - 2, c.h - 2, paper); px(g, x + 1, y + 1, 3, c.h - 2, '#a2845a'); px(g, x + c.w - 4, y + 1, 3, c.h - 2, '#6a5034');
      for (let i = 0; i < 30; i++) px(g, x + 2 + noise(i, libHash(id) % 50) * (c.w - 4), y + 2 + noise(libHash(id) % 50, i) * (c.h - 4), 2, 1, '#6e5436');
      px(g, x + 6, y + 1, 1, c.h - 2, '#d8c8a0'); px(g, x + 1, y + 26, c.w - 2, 1, '#d8c8a0');
      px(g, x + 4, y + 22, 6, 6, '#d8c8a0'); px(g, x + 5, y + 23, 4, 4, paper);
      // Tulisan tegak di bungkus buku: kata pendek per bahasa (paling banyak 8 huruf), tidak dipotong.
      vertical(g, pickL({ id: 'SEGERA', en: 'SOON', fil: 'ABANGAN', ms: 'SEGERA' }), x + c.w / 2 + 1, y + 36, 8, '#e8dcc0', true);
    } else {
      const ramp = rampOf(id);
      px(g, x, y, c.w, c.h, '#140c08');
      for (let i = 1; i < c.w - 1; i++) { const v = i / (c.w - 2); px(g, x + i, y + 1, 1, c.h - 2, v < 0.18 ? ramp[3] : v < 0.7 ? ramp[2] : v < 0.9 ? ramp[1] : ramp[0]); }
      [[y + 4, 1], [y + 7, 1], [y + c.h - 9, 1], [y + c.h - 6, 1]].forEach(([yy]) => px(g, x + 2, yy, c.w - 4, 1, '#d8b04a'));
      emblem(g, id, x + c.w / 2, y + 20, 10, 0.42);
      // Kata terpanjang dari nama resep (sudah diterjemahkan) yang muat utuh di punggung buku: paling banyak 8 huruf.
      // Tanda hubung dibuang (KARE-KARE jadi KAREKARE); kata 8 huruf mulai 2 px lebih tinggi supaya tidak menabrak garis emas.
      const words = tr(RECIPES[id].name).split(' ').map(w2 => w2.replace(/-/g, '')).filter(w2 => w2.length > 2);
      const fit = words.filter(w2 => w2.length <= 8), pool = fit.length ? fit : words.map(w2 => w2.slice(0, 8));
      const word = pool.reduce((a, b) => (b.length > a.length ? b : a), pool[0] || '');
      vertical(g, word, x + c.w / 2 - 2, word.length > 7 ? y + 32 : y + 34, 8, '#f6e8c4', true);
      if (learned(id)) {
        // Pita penanda hijau: resep sudah dipelajari.
        px(g, x + c.w - 9, y - 3, 5, c.h - 30, '#2f6a4a'); px(g, x + c.w - 9, y - 3, 1, c.h - 30, '#5a9a72');
        poly(g, [[x + c.w - 9, y + c.h - 33], [x + c.w - 4, y + c.h - 33], [x + c.w - 4, y + c.h - 28], [x + c.w - 6.5, y + c.h - 31], [x + c.w - 9, y + c.h - 28]], '#2f6a4a');
        g.globalAlpha = 0.25; px(g, x, y, c.w, c.h, '#1a1410'); g.globalAlpha = 1;
      } else if (fresh(id)) {
        // Kertas "BARU" terselip di atas buku.
        px(g, x + 3, y - 9, 22, 11, '#2a1a12'); px(g, x + 4, y - 8, 20, 9, '#f4ead2'); txtC(g, 'BARU', x + 14, y - 6, '#b23a2e');
      }
    }
    if (hot) { px(g, x - 1, y - 1, c.w + 2, 1, '#ffd36f'); px(g, x - 1, y + c.h, c.w + 2, 1, '#ffd36f'); px(g, x - 1, y - 1, 1, c.h + 2, '#ffd36f'); px(g, x + c.w, y - 1, 1, c.h + 2, '#ffd36f'); }
    // Label harga kecil di bibir rak.
    const tag = !arrived(id) ? 'MGU ' + (libArrival(id) + 1) : learned(id) ? 'PUNYA' : shortRp(unlockPrice(id)), tw = textW(tag) + 4;
    px(g, x + c.w / 2 - tw / 2, base + 1, tw, 7, '#f4ead2'); txtC(g, tag, x + c.w / 2, base + 2, learned(id) ? '#2f6a4a' : !arrived(id) ? '#7a6a55' : '#7a2823');
  }
  // Memecah teks yang SUDAH diterjemahkan; diukur dan digambar mentah (txtCRaw) supaya tidak diterjemahkan dua kali.
  function wrap(text, maxW, z = 1) {
    const lines = [];
    text.split(' ').forEach(word => {
      const last = lines[lines.length - 1];
      if (last !== undefined && textWRaw(last + ' ' + word, z) <= maxW) lines[lines.length - 1] = last + ' ' + word; else lines.push(word);
    });
    return lines;
  }
  function drawCover(g, c, ox, hot) {
    const id = c.id, x = c.x + ox, y = c.y - (hot ? 4 : 0), ramp = rampOf(id);
    g.globalAlpha = 0.35; ell(g, x + c.w / 2 + 2, c.y + c.h + 2, c.w / 2 + 4, 4, '#120d10'); g.globalAlpha = 1;
    px(g, x, y, c.w, c.h, '#140c08'); px(g, x + 1, y + 1, c.w - 2, c.h - 2, ramp[2]); px(g, x + 1, y + 1, 4, c.h - 2, ramp[1]); px(g, x + 5, y + 1, 1, c.h - 2, ramp[0]);
    px(g, x + 8, y + 4, c.w - 12, 1, '#d8b04a'); px(g, x + 8, y + c.h - 5, c.w - 12, 1, '#d8b04a'); px(g, x + 8, y + 4, 1, c.h - 8, '#d8b04a'); px(g, x + c.w - 5, y + 4, 1, c.h - 8, '#d8b04a');
    emblem(g, id, x + 31, y + 19, 11, 0.5);
    const lines = tr(RECIPES[id].name) && wrap(tr(RECIPES[id].name), c.w - 16).slice(0, 3);
    lines.forEach((l, i) => txtCRaw(g, l, x + 31, y + 34 + i * 7, '#f6e8c4'));
    if (learned(id)) { g.globalAlpha = 0.85; px(g, x + 10, y + c.h - 16, c.w - 16, 9, '#2f6a4a'); g.globalAlpha = 1; txtC(g, 'PUNYA', x + 31, y + c.h - 14, '#e8f2dc'); }
    if (hot) { px(g, x - 1, y - 1, c.w + 2, 1, '#ffd36f'); px(g, x - 1, y + c.h, c.w + 2, 1, '#ffd36f'); px(g, x - 1, y - 1, 1, c.h + 2, '#ffd36f'); px(g, x + c.w, y - 1, 1, c.h + 2, '#ffd36f'); }
    const tag = learned(id) ? 'SUDAH DIPELAJARI' : rp(unlockPrice(id)), tw = textW(tag) + 6;
    px(g, x + c.w / 2 - tw / 2, c.y + c.h + 3, tw, 9, '#2a1a12'); px(g, x + c.w / 2 - tw / 2 + 1, c.y + c.h + 4, tw - 2, 7, '#f4ead2');
    txtC(g, tag, x + c.w / 2, c.y + c.h + 5, learned(id) ? '#2f6a4a' : '#7a2823');
  }

  // ===== Buku terbuka =====
  function needsList(id) {
    return Object.entries(recipeNeeds(id)).map(([k, n]) => ({ k, name: STOCK_NAMES[k] || k, ok: shop.stock(k) >= n - 1e-6 }));
  }
  function drawOpenBook(g) {
    const id = open, r = RECIPES[id], k = Math.min(1, openT * 5), e = 1 - (1 - k) ** 3;
    g.globalAlpha = 0.74 * e; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1;
    g.save(); g.translate(320, 170); g.scale(0.92 + 0.08 * e, 0.92 + 0.08 * e); g.translate(-320, -170);
    const { x, y, w, h } = BOOK, ramp = rampOf(id);
    px(g, x - 4, y - 4, w + 8, h + 8, '#140c08'); px(g, x - 3, y - 3, w + 6, h + 6, ramp[1]);
    px(g, x, y, w / 2, h, '#e9dcbc'); px(g, x + w / 2, y, w / 2, h, '#f2e7cd');
    for (let i = 0; i < 6; i++) { g.globalAlpha = 0.08 + i * 0.02; px(g, x + w / 2 - 6 + i, y, 1, h, '#5a4228'); px(g, x + w / 2 + 5 - i, y, 1, h, '#5a4228'); } g.globalAlpha = 1;
    // Halaman kiri: judul, gambar, catatan.
    const L = x + 14, LW = w / 2 - 26, cxL = L + LW / 2;
    txtC(g, LIB_REGION_NAME[libRegionOf(id)], cxL, y + 12, '#8a6a4a');
    px(g, cxL - 40, y + 20, 80, 1, '#c9a24a');
    const title = wrap(tr(r.name), LW, 2).slice(0, 2);
    title.forEach((l, i) => txtCRaw(g, l, cxL, y + 28 + i * 13, '#3a2214', 2));
    const ty = y + 32 + title.length * 13;
    g.globalAlpha = 0.25; ell(g, cxL, ty + 66, 62, 8, '#5a4228'); g.globalAlpha = 1;
    ell(g, cxL, ty + 40, 58, 30, '#e2d2ae'); ell(g, cxL, ty + 40, 54, 27, '#efe3c6');
    g.drawImage(icon(id), 0, 0, 44, 30, cxL - 66, ty - 4, 132, 90);
    wrap(tr(r.note || ''), LW).slice(0, 2).forEach((l, i) => txtCRaw(g, l, cxL, ty + 82 + i * 8, '#5a4228'));
    txtC(g, r.steps.length + ' LANGKAH MEMASAK', cxL, y + h - 18, '#8a6a4a');
    if (learned(id) || stamp) {
      const s = stamp ? Math.max(1, 1.8 - stamp.t * 5) : 1, a = stamp ? Math.min(1, stamp.t * 6) : 1;
      g.save(); g.globalAlpha = 0.82 * a; g.translate(cxL + 30, ty + 52); g.rotate(-0.22); g.scale(s, s);
      ell(g, 0, 0, 38, 15, '#b23a2e'); ell(g, 0, 0, 35, 12, '#f2e7cd'); ell(g, 0, 0, 33, 10, '#b23a2e'); ell(g, 0, 0, 31, 8, '#f2e7cd');
      txtC(g, 'DIPELAJARI', 0, -2, '#b23a2e');
      g.restore(); g.globalAlpha = 1;
    }
    // Halaman kanan: bahan, harga, dan tombol beli.
    const R = x + w / 2 + 14, RW = w / 2 - 28;
    txt(g, 'DAFTAR BAHAN', R, y + 12, '#3a2214', 2);
    const list = needsList(id), cols = list.length > 9 ? 2 : 1, colW = RW / cols;
    list.forEach((it, i) => {
      const col = Math.floor(i / Math.ceil(list.length / cols)), row = i % Math.ceil(list.length / cols), lx = R + col * colW, ly = y + 30 + row * 9;
      px(g, lx, ly + 1, 3, 3, it.ok ? '#3f6b4f' : '#b23a2e');
      txt(g, tr(it.name), lx + 6, ly, it.ok ? '#3a2214' : '#b23a2e');
    });
    const missing = list.filter(it => !it.ok).length;
    txt(g, missing ? missing + ' BAHAN BELUM ADA DI DAPUR' : 'SEMUA BAHAN ADA DI DAPUR', R, y + 128, missing ? '#b23a2e' : '#3f6b4f');
    px(g, R, y + 140, RW, 1, '#c9b48a');
    const sell = dishPrice(id), cost = Math.round(dishCost(id) / 100) * 100;
    [['HARGA JUAL', rp(sell), '#3f6b4f'], ['MODAL BAHAN', rp(cost), '#7a5a42'], ['UNTUNG PER PORSI', rp(sell - cost), '#3a2214']].forEach(([a, b, c], i) => {
      txt(g, a, R, y + 148 + i * 11, '#7a5a42'); txt(g, b, R + RW - textW(b), y + 148 + i * 11, c);
    });
    px(g, R, y + 184, RW, 1, '#c9b48a');
    txt(g, 'MINGGU ' + (libArrival(id) + 1) + ' - ' + LIB_AISLES.find(a => a.id === libRegionOf(id)).name, R, y + 192, '#8a6a4a');
    // Tombol.
    const own = learned(id), price = unlockPrice(id), can = shop.money() >= price, hot = inRect(BUY, mouse[0], mouse[1]) && !own;
    const label = own ? 'SUDAH DIPELAJARI' : !arrived(id) ? 'TIBA MINGGU ' + (libArrival(id) + 1) : !can ? 'UANG BELUM CUKUP' : arm ? 'KLIK LAGI UNTUK MEMBELI' : 'BELI ' + rp(price);
    const on = !own && arrived(id) && can;
    px(g, BUY.x, BUY.y + 2, BUY.w, BUY.h, '#1c1519'); px(g, BUY.x, BUY.y, BUY.w, BUY.h, '#2c1d1b');
    px(g, BUY.x + 2, BUY.y + 2, BUY.w - 4, BUY.h - 4, own ? '#3f6b4f' : !on ? '#a8997f' : arm ? '#c9822a' : hot ? '#e8b64c' : '#587a6d');
    px(g, BUY.x + 2, BUY.y + 2, BUY.w - 4, 1, 'rgba(255,255,255,.25)');
    txtC(g, label, BUY.x + BUY.w / 2, BUY.y + 8, hot && on && !arm ? '#2a1a17' : '#fff6e2');
    const hotX = inRect(CLOSE, mouse[0], mouse[1]);
    px(g, CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h, hotX ? '#b23a2e' : '#5a3a26');
    for (let i = 0; i < 7; i++) { px(g, CLOSE.x + 4 + i, CLOSE.y + 3 + i, 1, 1, '#fff6e2'); px(g, CLOSE.x + 10 - i, CLOSE.y + 3 + i, 1, 1, '#fff6e2'); }
    txtC(g, 'KLIK DI LUAR BUKU UNTUK MENUTUP', 320, y + h + 10, '#efe2c5');
    g.restore();
  }
  function buy() {
    const id = open, price = unlockPrice(id);
    if (learned(id)) return;
    if (!arrived(id)) { say('BUKU INI TIBA MINGGU ' + (libArrival(id) + 1)); sfx('deny'); return; }
    if (shop.money() < price) { say('UANG BELUM CUKUP'); sfx('deny'); arm = false; return; }
    if (!arm) { arm = true; sfx('uiTap'); return; }
    if (!shop.spend(price)) { say('UANG BELUM CUKUP'); sfx('deny'); return; }
    shop.learn(id); arm = false; stamp = { t: 0 };
    sfx('lunasStamp'); say('RESEP BARU: ' + RECIPES[id].name);
  }

  // ===== Panel bawah =====
  function card(g, x, y, w, h) {
    px(g, x, y + 2, w, h, '#1c1519'); px(g, x, y, w, h, '#2a1a12'); px(g, x + 2, y + 2, w - 4, h - 4, '#f2e7cd'); px(g, x + 2, y + 2, w - 4, 1, '#fffaf0');
  }
  function drawPanels(g) {
    const hover = slotAt(mouse[0], mouse[1]);
    card(g, 8, 278, 300, 74);
    if (hover) {
      const id = hover.id;
      g.drawImage(icon(id), 0, 0, 44, 30, 14, 290, 66, 45);
      txt(g, RECIPES[id].name, 86, 288, '#3a2214');
      txt(g, LIB_REGION_NAME[libRegionOf(id)], 86, 299, '#8a6a4a');
      txt(g, !arrived(id) ? 'TIBA MINGGU ' + (libArrival(id) + 1) : learned(id) ? 'SUDAH DIPELAJARI' : 'HARGA ' + rp(unlockPrice(id)), 86, 312, learned(id) ? '#3f6b4f' : '#7a2823');
      txt(g, arrived(id) ? 'JUAL ' + rp(dishPrice(id)) + ' PER PORSI' : 'MASIH DALAM PENGIRIMAN', 86, 324, '#7a5a42');
      txt(g, 'KETUK UNTUK MEMBACA', 86, 338, '#8a7660');
    } else {
      txtC(g, 'KETUK BUKU UNTUK MEMBACA ISINYA', 158, 296, '#5c4a3a');
      txtC(g, 'BUKU YANG DIBELI LANGSUNG MASUK', 158, 310, '#8a7660');
      txtC(g, 'KE BUKU RESEP DI WARUNG', 158, 320, '#8a7660');
    }
    // Kartu anggota perpustakaan.
    card(g, 316, 278, 316, 74);
    px(g, 318, 280, 312, 12, '#7a2823'); txt(g, 'KARTU ANGGOTA PERPUSTAKAAN', 324, 284, '#f6e8c4');
    const total = libCatalog().length, have = libCatalog().filter(b => learned(b.id)).length, came = libCatalog().filter(b => arrived(b.id)).length;
    txt(g, 'MINGGU ' + (week() + 1), 324, 298, '#3a2214', 2);
    txt(g, 'BUKU DIBELI ' + have + '/' + total, 440, 298, '#3a2214');
    txt(g, 'BUKU TERSEDIA ' + came + '/' + total, 440, 308, '#7a5a42');
    const next = week() < libLastWeek() ? 'BUKU BARU TIBA DALAM ' + daysLeft() + ' HARI' : 'SEMUA BUKU SUDAH TIBA';
    txt(g, next, 324, 322, '#7a2823');
    for (let i = 0; i < 7; i++) { const on = i < 7 - daysLeft() + 1 && week() < libLastWeek(); px(g, 324 + i * 14, 334, 10, 10, '#2a1a12'); px(g, 325 + i * 14, 335, 8, 8, on ? '#c9a24a' : '#e2d2ae'); }
    txt(g, 'HARI', 426, 337, '#8a7660');
  }
  function arrow(g, r, dir, on) {
    if (!on) return;
    const hot = inRect(r, mouse[0], mouse[1]), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    g.globalAlpha = hot ? 0.95 : 0.62; px(g, r.x + (dir < 0 ? 2 : 6), r.y + 16, 18, r.h - 32, '#1c1519'); g.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const o = Math.abs(i - 6); px(g, cx + (dir < 0 ? o - 3 : 3 - o), cy + i - 6, 3, 1, hot ? '#ffe2a6' : '#efe2c5'); }
  }
  function turn(dir) {
    const next = idx + dir;
    if (next < 0 || next >= LIB_AISLES.length || open) return;
    idx = next; sfx('page');
  }

  return {
    enter() { idx = 0; cam = 0; open = null; arm = false; stamp = null; noteT = 0; art.length = 0; },
    move(x, y) { mouse = [x, y]; },
    clickable(x, y) {
      if (open) return true;
      return inRect(BACK, x, y) || (idx > 0 && inRect(LEFT_ARROW, x, y)) || (idx < LIB_AISLES.length - 1 && inRect(RIGHT_ARROW, x, y)) || !!slotAt(x, y);
    },
    debug: () => ({ go: n => { idx = n; cam = n; }, open: id => { open = id; openT = 1; arm = false; }, catalog: libCatalog, week }),
    down(x, y) {
      mouse = [x, y];
      if (open) {
        if (inRect(CLOSE, x, y) || !inRect({ x: BOOK.x - 4, y: BOOK.y - 4, w: BOOK.w + 8, h: BOOK.h + 8 }, x, y)) { open = null; arm = false; stamp = null; sfx('ledgerShut'); return; }
        if (inRect(BUY, x, y)) { buy(); return; }
        arm = false;
        return;
      }
      if (inRect(BACK, x, y)) { sfx('uiTap'); onLeave(); return; }
      if (idx > 0 && inRect(LEFT_ARROW, x, y)) { turn(-1); return; }
      if (idx < LIB_AISLES.length - 1 && inRect(RIGHT_ARROW, x, y)) { turn(1); return; }
      const c = slotAt(x, y);
      if (c) { open = c.id; openT = 0; arm = false; stamp = null; sfx('bookSlide'); setTimeout(() => sfx('bookOpen'), 120); }
    },
    up() {},
    key(k) {
      if (k === 'Escape' && open) { open = null; arm = false; stamp = null; sfx('ledgerShut'); return; }
      if (k === 'a' || k === 'A' || k === 'ArrowLeft') turn(-1);
      if (k === 'd' || k === 'D' || k === 'ArrowRight') turn(1);
    },
    update(dt) {
      t += dt; noteT = Math.max(0, noteT - dt); openT += dt;
      if (stamp) { stamp.t += dt; if (stamp.t > 1.2) stamp = null; }
      cam += (idx - cam) * Math.min(1, dt * 9);
      if (Math.abs(idx - cam) < 0.002) cam = idx;
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      px(g, 0, 0, 640, 360, '#1d1610');
      const hover = slotAt(mouse[0], mouse[1]);
      LIB_AISLES.forEach((a, n) => {
        const ox = Math.round((n - cam) * 640);
        if (Math.abs(ox) >= 640) return;
        g.drawImage(artFor(n), ox, 0);
        const slots = slotsOf(n);
        if (a.id === 'new') {
          const wk = 'MINGGU ' + (Math.min(week(), libLastWeek()) + 1);
          txtC(g, wk, 320 + ox, 58, '#f2efe2', 2);
          txtC(g, slots.length + ' BUKU BARU DATANG', 320 + ox, 74, '#c9d8cc');
          txtC(g, week() < libLastWeek() ? 'BERIKUTNYA DALAM ' + daysLeft() + ' HARI' : 'SEMUA BUKU SUDAH TIBA', 320 + ox, 83, '#9ab0a0');
          slots.forEach(c => drawCover(g, c, ox, hover === c));
        } else slots.forEach(c => drawSpine(g, c, ox, hover === c));
      });
      World.roomLight(g, []);
      // Cahaya lampu meja hijau yang hangat.
      drawPanels(g);
      arrow(g, LEFT_ARROW, -1, idx > 0 && !open); arrow(g, RIGHT_ARROW, 1, idx < LIB_AISLES.length - 1 && !open);
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< KELUAR', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      const pips = LIB_AISLES.length * 5 + 6, label = 'PERPUSTAKAAN', lw = textW(label) + pips + 8, lx = 320 - lw / 2;
      hudPlate(g, lx, 5, lw, 13, false);
      for (let n = 0; n < LIB_AISLES.length; n++) px(g, lx + 5 + n * 5, 10, 3, 3, n === idx ? '#ffd98f' : '#6f5c4b');
      txt(g, label, lx + pips + 2, 9, '#efe2c5');
      const cash = rp(shop.money()), cw = textW(cash) + 14;
      hudPlate(g, 634 - cw, 5, cw, 13, false);
      txt(g, cash, 641 - cw, 9, '#ffe2a6');
      if (open) drawOpenBook(g);
      if (noteT > 0) {
        const w = textW(note) + 20, x = 320 - w / 2;
        g.globalAlpha = Math.min(1, noteT * 3) * 0.94; px(g, x, 262, w, 15, '#1c1519'); px(g, x, 276, w, 1, '#e8b64c');
        txtC(g, note, 320, 267, '#ffe9bd'); g.globalAlpha = 1;
      }
    },
  };
}

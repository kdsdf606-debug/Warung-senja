// Penyimpanan berlevel.
// Level 1: satu FREEZER berisi 8 slot bebas (daging, seafood, sayur, buah) + tempat telur di pintunya,
// lemari SPICES 8 slot toples, rak saus 3 slot. Bahan pokok (beras, tepung, minyak, garam, kopi, teh, roti) tidak dibatasi.
// Satu slot = satu jenis bahan, dengan batas tumpukan. Slot kosong lagi saat stoknya habis.
// Bahan yang tidak kebagian slot (dari save lama) disimpan di kardus dan diambil dari sana sampai habis.

const MEAT_TYPES = ['beef', 'ayam', 'kambing', 'bebek', 'babi'];
const SEA_TYPES = ['ikan', 'udang', 'cumi', 'kepiting'];
const PRODUCE_TYPES = ['chili', 'shallot', 'bawangputih', 'tomat', 'wortel', 'kentang', 'kol', 'terong', 'banana', 'mangga', 'jeruk', 'nanas'];
// Level 2 (setelah renovasi): freezer kedua, lemari bumbu kedua, rak saus diperpanjang. Level 3 dibahas nanti.
const STORAGE_LEVELS = { 1: { freezer: 8, spice: 8, sauce: 3 }, 2: { freezer: 16, spice: 16, sauce: 6 }, 3: { freezer: 16, spice: 16, sauce: 6 } };
// Sayur (produce) tidak punya batas per jenis sendiri: memakai STOCK_MAX (99), supaya satu panen kebun (mis. cabai 24) muat sekaligus.
const STACK_CAP = { meat: 6, sea: 6, egg: 12, spice: 2, sauce: 2 };
const STORAGE_NAMES = { freezer: 'FREEZER', spice: 'LEMARI BUMBU', sauce: 'RAK SAUS' };

function foodKind(key) {
  if (MEAT_TYPES.includes(key)) return 'meat';
  if (SEA_TYPES.includes(key)) return 'sea';
  if (PRODUCE_TYPES.includes(key)) return 'produce';
  if (key === 'egg') return 'egg';
  if (key.startsWith('sp:')) return 'spice';
  if (typeof SAUCE_BY_ID !== 'undefined' && SAUCE_BY_ID[key]) return 'sauce';
  return null;
}
// Kelompok slot: freezer, spice, sauce. Telur punya tempat sendiri; bahan pokok tidak memakai slot.
function storageGroupOf(key) {
  const k = foodKind(key);
  return k === 'meat' || k === 'sea' || k === 'produce' ? 'freezer' : k === 'spice' || k === 'sauce' ? k : null;
}
const stackCap = key => STACK_CAP[foodKind(key)] || STOCK_MAX;

const STORAGE = { world: null, busy: () => false, arm: null, armT: 0 };
const storageLevel = () => (STORAGE.world && STORAGE.world.level) || 1;
const storageSlots = group => (STORAGE.world && STORAGE.world.slots && STORAGE.world.slots[group]) || [];

function storageSync(world = STORAGE.world) {
  if (!world || !world.stock) return;
  const cap = STORAGE_LEVELS[world.level || 1] || STORAGE_LEVELS[1];
  world.slots = world.slots || {};
  ['freezer', 'spice', 'sauce'].forEach(group => {
    let arr = (world.slots[group] || []).slice(0, cap[group]);
    while (arr.length < cap[group]) arr.push(null);
    arr = arr.map(k => (k && storageGroupOf(k) === group && ((world.stock[k] || 0) > 1e-6 || STORAGE.busy(k)) ? k : null));
    const placed = new Set(arr.filter(Boolean));
    Object.keys(world.stock).filter(k => storageGroupOf(k) === group && world.stock[k] > 1e-6 && !placed.has(k)).forEach(k => {
      const i = arr.indexOf(null);
      if (i >= 0) { arr[i] = k; placed.add(k); }
    });
    world.slots[group] = arr;
  });
  // Botol saus hanya ada di rak kalau punya slot.
  if (typeof SAUCES !== 'undefined') SAUCES.forEach(sc => {
    const i = world.slots.sauce.indexOf(sc.id), t = TOOL_DEFS[sc.id];
    // Jangan pakai -1: itu nilai LEFT, botol tak berslot jadi bisa diambil di meja kiri. 99 = tidak ada di view mana pun.
    if (i < 0) { t.v = 99; return; }
    const x = SAUCE_RACK.x + i * SAUCE_RACK.step;
    t.v = RIGHT; t.home = [x, SAUCE_RACK.shelf - 4];
    if (typeof SPOTS !== 'undefined' && SPOTS[RIGHT]) SPOTS[RIGHT][sc.id] = { name: sc.name, x: x - 12, y: SAUCE_RACK.shelf - 52, w: 24, h: 52 };
  });
}
// Bahan yang tidak kebagian slot (hanya terjadi pada save lama).
function storageOverflow(group, world = STORAGE.world) {
  if (!world || !world.slots) return [];
  const placed = new Set(world.slots[group] || []);
  return Object.keys(world.stock).filter(k => storageGroupOf(k) === group && world.stock[k] > 1e-6 && !placed.has(k));
}
const storageFree = group => storageSlots(group).filter(k => !k).length;

// Dipakai Toko Makmur: boleh menambah satu lagi? basket = { key: jumlah }.
function storageCanAdd(key, stockNow, basket) {
  const inBasket = basket[key] || 0, cap = stackCap(key);
  const have = foodKind(key) === 'spice' || foodKind(key) === 'sauce' ? Math.floor(stockNow + 1e-6) : stockNow;
  if (have + inBasket + 1 > cap) return { ok: false, why: 'MAKS ' + cap + ' PER SLOT' };
  const group = storageGroupOf(key);
  if (!group || stockNow > 1e-6 || inBasket > 0) return { ok: true };
  const newTypes = Object.keys(basket).filter(k => basket[k] > 0 && storageGroupOf(k) === group && !((STORAGE.world.stock[k] || 0) > 1e-6)).length;
  if (storageFree(group) - newTypes <= 0) return { ok: false, why: STORAGE_NAMES[group] + ' PENUH' };
  return { ok: true };
}
function storageDiscard(key) {
  if (!STORAGE.world) return;
  STORAGE.world.stock[key] = 0;
  storageSync();
}

// ===== FREEZER (panel kulkas di bawah meja kiri) =====
const FREEZER_SLOT = i => {
  const col = i % 4, row = Math.floor(i / 4), x = 12 + col * 94, y = row ? 118 : 30, w = 90, h = row ? 92 : 80;
  return { x, y, w, h, cx: x + 45, base: y + h - 14 };
};
const FREEZER_EGG = { x: 392, y: 58, w: 96, h: 78, cx: 440, base: 118 };
Object.defineProperty(STORES.cold, 'cells', {
  configurable: true,
  get: () => [...storageSlots('freezer').slice(0, 8).map((type, i) => ({ type, slot: i, ...FREEZER_SLOT(i) })), { type: 'egg', ...FREEZER_EGG }],
});
// Kardus sisa di lemari kanan (bekas kulkas sayur): hanya terbuka kalau ada bahan yang tidak kebagian slot.
const BOX_SLOT = i => { const col = i % 5, row = Math.floor(i / 5), x = 14 + col * 95, y = 36 + row * 94; return { x, y, w: 90, h: 88, cx: x + 45, base: y + 74 }; };
Object.defineProperty(STORES.fresh, 'cells', {
  configurable: true,
  // Level 2: lemari ini jadi FREEZER 2 berisi slot 9-16.
  get: () => (storageLevel() >= 2
    ? storageSlots('freezer').slice(8, 16).map((type, i) => ({ type, slot: i + 8, ...FREEZER_SLOT(i) }))
    : storageOverflow('freezer').slice(0, 10).map((type, i) => ({ type, box: true, ...BOX_SLOT(i) }))),
});
const trashRect = (c, ox = 0, oy = 0) => ({ x: ox + c.x + 3, y: oy + c.y + 8, w: 12, h: 11 });

function paintFreezerSlotsPanel(g, second) {
  const { w, h } = STORE_PANEL;
  px(g, 2, 0, w - 4, h, '#0d1316'); px(g, 0, 2, w, h - 4, '#0d1316');
  px(g, 3, 1, w - 6, h - 2, '#4d5d64'); px(g, 1, 3, w - 2, h - 6, '#4d5d64');
  px(g, 3, 1, w - 6, 1, '#9fb3ba'); px(g, 3, h - 3, w - 6, 2, '#2c3a40');
  const ix = 8, iy = 24, iw = 378, ih = h - 30;
  px(g, ix - 2, iy - 2, iw + 4, ih + 4, '#1b2a31');
  for (let i = 0; i < ih; i++) px(g, ix, iy + i, iw, 1, pick(['#2c4a57', '#33566a', '#3b6276', '#2f4f60'], i / ih));
  for (let x = ix + 12; x < ix + iw; x += 20) { px(g, x, iy + 6, 2, ih - 12, '#27424e'); px(g, x + 2, iy + 6, 1, ih - 12, '#5b8597'); }
  px(g, ix + 30, iy, iw - 60, 2, '#d9f6ff'); px(g, ix + 28, iy + 2, iw - 56, 1, '#7fc8e0');
  for (let i = 0; i < 22; i++) { g.globalAlpha = 0.14 - i * 0.006; px(g, ix + 20 - i * 2, iy + 3 + i, iw - 40 + i * 4, 1, '#bfefff'); }
  g.globalAlpha = 1;
  for (let i = 0; i < 90; i++) { const side = i % 2, k = noise(i, 51) ** 2; px(g, side ? ix + iw - 2 - k * 40 : ix + k * 40, iy + noise(53, i) ** 2 * 36, 2, 1, 'rgba(235,252,255,.7)'); }
  // Dua rak kawat.
  [110, 210].forEach(ry => {
    g.globalAlpha = 0.3; px(g, ix, ry + 4, iw, 6, '#0b1418'); g.globalAlpha = 1;
    px(g, ix, ry, iw, 3, '#9fb6be'); px(g, ix, ry, iw, 1, '#eaf8fc'); px(g, ix, ry + 3, iw, 1, '#344a52');
    for (let x = ix + 4; x < ix + iw; x += 8) px(g, x, ry - 1, 1, 4, '#c9dde3');
  });
  // Kotak bening tiap slot.
  for (let i = 0; i < 8; i++) {
    const c = FREEZER_SLOT(i);
    g.globalAlpha = 0.18; px(g, c.x + 2, c.y + 6, c.w - 4, c.h - 10, '#dff6ff'); g.globalAlpha = 1;
    px(g, c.x + 2, c.y + 6, c.w - 4, 1, 'rgba(240,252,255,.55)'); px(g, c.x + 2, c.y + 6, 1, c.h - 10, 'rgba(240,252,255,.4)'); px(g, c.x + c.w - 3, c.y + 6, 1, c.h - 10, 'rgba(20,40,50,.4)');
  }
  // Pintu kulkas di kanan: rak telur dari plastik.
  px(g, 388, 22, 104, h - 26, '#1b2a31'); px(g, 390, 24, 100, h - 30, '#c9d8dc'); px(g, 390, 24, 100, 1, '#f4fbfc');
  for (let y = 26; y < h - 8; y++) px(g, 392, y, 96, 1, pick(['#dbe7ea', '#cfdde1', '#c3d3d8'], (y - 26) / (h - 34)));
  [128, 196].forEach(y => { px(g, 392, y, 96, 6, '#9fb6be'); px(g, 392, y, 96, 1, '#ffffff'); g.globalAlpha = 0.35; px(g, 392, y - 14, 96, 14, '#e8fbff'); g.globalAlpha = 1; });
  px(g, 400, 150, 80, 34, '#b9c9cd'); px(g, 402, 152, 76, 30, '#e8f0f2');
  for (let i = 0; i < 4; i++) px(g, 408, 158 + i * 6, 40 + (i % 2) * 18, 1, '#9aa9ad');
  if (second) {
    // Freezer kedua: rak pintu berisi botol air es dan wadah es batu, bukan telur.
    [[404, 'rgba(190,230,240,.8)'], [424, 'rgba(160,215,230,.8)'], [444, 'rgba(190,230,240,.8)']].forEach(([x, c]) => {
      px(g, x, 92, 14, 34, '#7fa3ad'); px(g, x + 1, 93, 12, 32, c); px(g, x + 4, 87, 6, 6, '#3f6a7a'); px(g, x + 2, 96, 2, 26, 'rgba(255,255,255,.6)');
    });
    px(g, 466, 104, 18, 22, '#9fb6be'); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) px(g, 468 + i * 8, 106 + j * 7, 6, 5, '#e8fbff');
    px(g, 400, 26, 84, 12, '#2c4a57'); txtC(g, 'NO. 2', 442, 29, '#d9f6ff');
  }
}

function drawSlotFood(g, key, cx, base, n, lift) {
  const kind = foodKind(key);
  const flipDraw = (type, x, y, flip) => { if (!flip) { paintWhole(g, type, x, y); return; } g.save(); g.translate(x, 0); g.scale(-1, 1); paintWhole(g, type, 0, y); g.restore(); };
  if (kind === 'meat') {
    const tray = { beef: 'white', ayam: 'blue', kambing: 'black', bebek: 'paper', babi: 'pink' }[key], shown = Math.min(n, TRAY_STACK.length);
    g.globalAlpha = 0.3; ell(g, cx, base + 4, 36, 4, '#081014'); g.globalAlpha = 1;
    g.save(); g.translate(cx, base - lift); g.scale(0.92, 0.92);
    for (let i = 0; i < shown; i++) { const [a, b] = TRAY_STACK[i]; drawMeatTray(g, tray, key, a, b); }
    g.restore();
    return;
  }
  if (kind === 'sea') {
    // Wadah es kecil berisi hasil laut.
    px(g, cx - 40, base - 12, 80, 14, '#55808f'); px(g, cx - 39, base - 11, 78, 12, '#e9f7fb');
    for (let i = 0; i < 40; i++) px(g, cx - 38 + noise(i, 3) * 76, base - 11 + noise(5, i) * 10, 2, 1, i % 3 ? '#ffffff' : '#a9d6e3');
    const spots = ICE_PILES[key], shown = Math.min(n, spots.length);
    g.save(); g.translate(cx, base - lift); g.scale(0.78, 0.78);
    for (let i = 0; i < shown; i++) { const [a, b, f] = spots[i]; flipDraw(key, Math.round(a), Math.round(b * 0.75 + 2), f); }
    g.restore();
    for (let i = 0; i < 16; i++) { const x = cx - 36 + noise(i, 9) * 72; px(g, x, base - 4 + noise(9, i) * 5, 3, 2, '#f4fdff'); }
    return;
  }
  if (kind === 'produce') {
    const c = { type: key, cx, base: base - lift, w: 90 }, spots = FRIDGE_PILES[key] || [], shown = Math.min(n, spots.length);
    g.save(); g.translate(cx, base - lift); g.scale(0.86, 0.86); g.translate(-cx, -(base - lift));
    fridgeBack(g, c);
    for (let i = 0; i < shown; i++) { const [a, b, f] = spots[i]; flipDraw(key, Math.round(cx + a), Math.round(base - lift + b + (key === 'nanas' ? -2 : 0)), f); }
    fridgeFront(g, c, shown);
    g.restore();
  }
}
function slotLabel(g, key, x, y, w, n, cap, hot, armed) {
  // Nama di bawah slot, jumlah di pojok kanan atas.
  const name = armed ? 'BUANG? KETUK LAGI' : STORE_NAMES[key] || key, tw = textW(name) + 6;
  px(g, x + 1, y + 1, tw, 9, 'rgba(5,15,20,.45)');
  px(g, x, y, tw, 9, armed ? '#c03a2e' : hot ? '#ffe2a6' : '#f4efe2'); px(g, x, y, tw, 1, '#ffffff');
  txt(g, name, x + 3, y + 2, armed ? '#fff3e0' : '#24404a');
}
function slotCount(g, x, y, n, cap) {
  const label = 'X' + Math.ceil(n - 1e-6) + '/' + cap, lw = textW(label) + 6;
  px(g, x - lw, y, lw, 9, '#1c1519'); txt(g, label, x - lw + 3, y + 2, n >= cap ? '#ffb27a' : '#ffe2a6');
}
function drawTrashIcon(g, r, hot, armed) {
  px(g, r.x, r.y, r.w, r.h, armed ? '#c03a2e' : hot ? '#7a3a32' : 'rgba(20,24,28,.75)');
  px(g, r.x + 3, r.y + 2, 6, 1, '#f4efe2'); px(g, r.x + 5, r.y + 1, 2, 1, '#f4efe2');
  px(g, r.x + 3, r.y + 4, 6, 5, '#f4efe2'); px(g, r.x + 4, r.y + 5, 1, 3, '#7a6a5a'); px(g, r.x + 7, r.y + 5, 1, 3, '#7a6a5a');
}
// Isi freezer per frame.
function drawFreezerSlots(g, ox, oy, stockOf, hot, t, mouse, id = 'cold') {
  STORES[id].cells.forEach(c0 => {
    if (c0.type === 'egg') { drawEggTray(g, ox + c0.cx, oy + c0.base, stockOf('egg'), hot && hot.type === 'egg'); return; }
    const x = ox + c0.x, y = oy + c0.y, on = hot && hot.slot === c0.slot && c0.type;
    if (!c0.type) {
      g.globalAlpha = 0.5; txtC(g, 'KOSONG', x + c0.w / 2, y + c0.h / 2 - 2, '#a9d6e3'); g.globalAlpha = 1;
      return;
    }
    const n = stockOf(c0.type);
    if (on) { g.globalAlpha = 0.2; ell(g, x + c0.w / 2, y + c0.h / 2, 46, 30, '#dff8ff'); g.globalAlpha = 1; }
    drawSlotFood(g, c0.type, ox + c0.cx, oy + c0.base, n, on ? 2 : 0);
    const armed = STORAGE.arm === c0.type, tr0 = trashRect(c0, ox, oy);
    slotLabel(g, c0.type, x + 3, y + c0.h - 11, c0.w - 6, n, stackCap(c0.type), on, armed);
    slotCount(g, x + c0.w - 3, y + 8, n, stackCap(c0.type));
    drawTrashIcon(g, tr0, mouse && inRect(tr0, mouse[0], mouse[1]), armed);
  });
  const egg = stockOf('egg'), ex = ox + 398, ey = oy + 136, lbl = 'TELUR X' + egg + '/' + STACK_CAP.egg;
  if (id === 'cold') { px(g, ex, ey, textW(lbl) + 8, 9, '#fbf6e8'); txt(g, lbl, ex + 4, ey + 2, egg ? '#2f6b4f' : '#c03a2e'); }
  for (let i = 0; i < 12; i++) {
    const k = (t * 0.04 + noise(i, 81)) % 1, x = ox + 14 + noise(83, i) * 360, y = oy + 28 + k * 180;
    g.globalAlpha = 0.14 * Math.sin(k * Math.PI); px(g, x, y, 5 + (i % 4) * 3, 1, '#e8fbff'); g.globalAlpha = 1;
  }
}

// Kardus berisi sisa bahan dari save lama.
function paintBoxPanel(g) {
  const { w, h } = STORE_PANEL;
  px(g, 0, 0, w, h, '#3a2614'); px(g, 2, 2, w - 4, h - 4, '#b08850'); px(g, 2, 2, w - 4, 1, '#d8b878');
  for (let i = 0; i < 300; i++) px(g, 4 + noise(i, 7) * (w - 8), 4 + noise(7, i) * (h - 8), 3, 1, '#a07a44');
  px(g, 8, 24, w - 16, h - 32, '#7a5a30'); px(g, 8, 24, w - 16, 2, '#5a3e20');
  px(g, w / 2 - 40, 4, 80, 16, '#d8c8a0'); px(g, w / 2 - 40, 19, 80, 1, '#8a7a5a');
}
function drawBoxItems(g, ox, oy, stockOf, hot) {
  STORES.fresh.cells.forEach(c0 => {
    const x = ox + c0.x, y = oy + c0.y, on = hot && hot.type === c0.type, n = stockOf(c0.type);
    if (on) { g.globalAlpha = 0.2; ell(g, x + c0.w / 2, y + c0.h / 2, 46, 30, '#fff6c8'); g.globalAlpha = 1; }
    drawSlotFood(g, c0.type, ox + c0.cx, oy + c0.base, n, on ? 2 : 0);
    slotLabel(g, c0.type, x + 3, y + c0.h - 11, c0.w - 6, n, stackCap(c0.type), on, false);
    slotCount(g, x + c0.w - 3, y + 2, n, stackCap(c0.type));
  });
}

// ===== Lemari bumbu: 8 slot toples bebas =====
const SPICE_SLOT = i => { const col = i % 4, row = Math.floor(i / 4), x = 16 + col * 117, y = row ? 134 : 38; return { x, y, w: 113, h: 88, cx: x + 56, plank: y + 64 }; };
Object.defineProperty(STORES.spiceA, 'cells', {
  configurable: true,
  get: () => storageSlots('spice').slice(0, 8).map((key, i) => ({ type: key ? key.slice(3) : null, key, slot: i, ...SPICE_SLOT(i) })),
});
Object.defineProperty(STORES.spiceB, 'cells', {
  configurable: true,
  get: () => (storageLevel() >= 2
    ? storageSlots('spice').slice(8, 16).map((key, i) => ({ type: key ? key.slice(3) : null, key, slot: i + 8, ...SPICE_SLOT(i) }))
    : storageOverflow('spice').slice(0, 8).map((key, i) => ({ type: key.slice(3), key, slot: i, box: true, ...SPICE_SLOT(i) }))),
});
function paintSpiceSlotsPanel(g, title) {
  const { w, h } = STORE_PANEL;
  px(g, 0, 0, w, h, '#241813'); px(g, 2, 2, w - 4, h - 4, '#6b4631'); px(g, 2, 2, w - 4, 1, '#b08660');
  for (let y = 24; y < h - 6; y++) { const row = Math.floor((y - 24) / 16); px(g, 8, y, w - 16, 1, (y - 24) % 16 === 0 ? '#2a1b16' : pick(['#4a3023', '#44291f', '#3e261c'], noise(row, 5))); }
  [102, 198].forEach(plank => {
    g.globalAlpha = 0.35; px(g, 16, plank + 5, 464, 3, '#120d10'); g.globalAlpha = 1;
    px(g, 16, plank, 464, 5, '#2c1d13'); px(g, 16, plank, 464, 4, '#a57a54'); px(g, 16, plank, 464, 1, '#d7ad7e');
  });
}
function drawSpiceSlots(g, id, ox, oy, stockOf, hot, mouse) {
  STORES[id].cells.forEach(c0 => {
    const cx = ox + c0.cx, plank = oy + c0.plank, x = ox + c0.x, y = oy + c0.y;
    if (!c0.type) {
      g.globalAlpha = 0.45; ell(g, cx, plank - 1, 16, 3, '#2a1b16'); txtC(g, 'KOSONG', cx, plank - 22, '#d7ad7e'); g.globalAlpha = 1;
      return;
    }
    const sp = SPICE_BY_ID[c0.type], n = stockOf(c0.key), on = hot && hot.slot === c0.slot, lift = on ? 3 : 0;
    if (on) { g.globalAlpha = 0.16; px(g, x, y, c0.w, c0.h, '#ffe2a6'); g.globalAlpha = 1; }
    g.globalAlpha = 0.35; ell(g, cx + 2, plank, 21, 3, '#120d10'); g.globalAlpha = 1;
    g.save(); g.translate(cx, plank - lift); g.scale(1.6, 1.6); paintSpiceJar(g, sp, 0, 0); g.restore();
    const armed = STORAGE.arm === c0.key, tw = textW(armed ? 'BUANG? KETUK LAGI' : sp.name) + 6;
    px(g, Math.round(cx - tw / 2), plank + 7, tw, 9, armed ? '#c03a2e' : '#efe2c5'); px(g, Math.round(cx - tw / 2), plank + 15, tw, 1, '#8f7f68');
    txtC(g, armed ? 'BUANG? KETUK LAGI' : sp.name, cx, plank + 9, armed ? '#fff3e0' : '#4a2f22');
    const label = 'X' + Math.ceil(n - 1e-6) + '/' + STACK_CAP.spice, lw = textW(label) + 6;
    px(g, x + c0.w - lw - 4, y + 2, lw, 9, '#1c1519'); txt(g, label, x + c0.w - lw - 1, y + 4, '#ffe2a6');
    const fill = n - Math.ceil(n - 1e-6) + 1, bw = 60; px(g, cx - 30, plank + 18, bw, 4, '#1c1519'); px(g, cx - 29, plank + 19, Math.max(1, Math.round((bw - 2) * fill)), 2, fill < 0.25 ? '#e8735a' : '#9fdc9a');
    if (!c0.box) { const tr0 = { x: x + 2, y: y + 2, w: 12, h: 11 }; drawTrashIcon(g, tr0, mouse && inRect(tr0, mouse[0], mouse[1]), armed); }
  });
}
const spiceTrashRect = (c0) => ({ x: c0.x + 2, y: c0.y + 2, w: 12, h: 11 });

// Lemari meja biasa (level 1): papan kayu tanpa isi, tidak bisa dibuka.
function paintPlainCabinet(g, d, tone) {
  const c = tone || ['#6a4a32', '#5e4029', '#533822', '#48301c'];
  px(g, d.x - 2, d.y - 1, d.w + 4, d.h + 2, '#1a1411');
  for (let y = d.y; y < d.y + d.h; y++) px(g, d.x, y, d.w, 1, pick(c, (y - d.y) / d.h));
  px(g, d.x, d.y, d.w, 1, '#9a7452');
  [[d.x + 8, d.w / 2 - 14], [d.x + d.w / 2 + 6, d.w / 2 - 14]].forEach(([x, w]) => {
    px(g, x, d.y + 7, w, d.h - 14, '#3a2818'); px(g, x + 1, d.y + 8, w - 2, d.h - 16, c[1]); px(g, x + 1, d.y + 8, w - 2, 1, '#8a6444');
  });
  [d.x + d.w / 2 - 10, d.x + d.w / 2 + 2].forEach(x => { px(g, x, d.y + 24, 8, 4, '#2c1d13'); px(g, x + 1, d.y + 24, 6, 2, '#d7ad5e'); });
}

// Level 1: semua bahan segar dan telur ada di FREEZER. Lemari kanan dan PANTRY hanya terbuka sebagai kardus sisa.
PRODUCE_TYPES.concat('egg').forEach(t => { STORE_OF[t] = 'cold'; });
STORES.cold.title = 'FREEZER';
Object.defineProperty(STORES.fresh, 'title', { configurable: true, get: () => (storageLevel() >= 2 ? 'FREEZER 2' : 'KARDUS SISA') });
STORES.fresh.open = () => storageLevel() >= 2 || storageOverflow('freezer').length > 0;
Object.defineProperty(STORES.spiceB, 'title', { configurable: true, get: () => (storageLevel() >= 2 ? 'SPICES 2' : 'KARDUS BUMBU') });
STORES.spiceB.open = () => storageLevel() >= 2 || storageOverflow('spice').length > 0;
// Slot 1-8 di lemari pertama, slot 9-16 (level 2) di lemari kedua, sisa kardus juga di lemari kedua.
const spiceStoreOf = id => { const i = storageSlots('spice').indexOf('sp:' + id); return i >= 8 ? 'spiceB' : i >= 0 ? 'spiceA' : storageOverflow('spice').includes('sp:' + id) ? 'spiceB' : 'spiceA'; };
const foodStoreOf = type => { const i = storageSlots('freezer').indexOf(type); return i >= 8 ? 'fresh' : i >= 0 ? 'cold' : storageOverflow('freezer').includes(type) ? 'fresh' : STORE_OF[type]; };
const boxNoteShown = id => storageOverflow(id === 'fresh' ? 'freezer' : 'spice').length > 0 && storageLevel() < 2;
// Kertas "KARDUS" yang ditempel di pintu lemari saat ada bahan sisa.
function drawBoxNote(g, d) {
  const x = d.x + d.w / 2 - 34, y = d.y + 10;
  px(g, x + 1, y + 1, 68, 30, 'rgba(10,8,6,.4)'); px(g, x, y, 68, 30, '#c9a26a'); px(g, x, y, 68, 1, '#e8c890');
  px(g, x + 26, y - 3, 16, 6, 'rgba(240,235,210,.8)');
  txtC(g, 'KARDUS', x + 34, y + 8, '#4a2e14'); txtC(g, 'BAHAN SISA', x + 34, y + 18, '#6a4a24');
}

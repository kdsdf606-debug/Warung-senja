const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
g.imageSmoothingEnabled = false;

let streetGlow = layer(640, 360, () => {}), streetLevel = 1;
let street = layer(640, 360, q => drawScene(q, streetGlow.getContext('2d'), 1));
let streetLights = World.extractLights(street);
// Jalan digambar ulang saat warung naik level (bangunan sebelah ikut jadi warung).
function rebuildStreet(level) {
  streetLevel = level;
  streetGlow = layer(640, 360, () => {});
  street = layer(640, 360, q => drawScene(q, streetGlow.getContext('2d'), level));
  streetLights = World.extractLights(street);
  Object.assign(WARUNG, level >= 2 ? { w: 115 } : { w: 54 });
}
const LOT = { x: 272, y: 112, w: 64, h: 56 }, LOT_PRICE = 850000;
const OFFER = { x: 196, y: 54, w: 248, h: 214 }, OFFER_BUY = { x: 236, y: 236, w: 76, h: 18 }, OFFER_CLOSE = { x: 328, y: 236, w: 76, h: 18 };
let offer = null, hoverLot = false, lotNote = '', lotNoteT = 0;
const rupiah = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
const WARUNG = { x: 221, y: 101, w: 54, h: 80 }, TOKO = { x: 416, y: 102, w: 96, h: 66 }, KOS = { x: 0, y: 36, w: 88, h: 132 }, LIB = { x: 160, y: 72, w: 61, h: 96 };
let mode = 'street', nextMode = null, fade = 0, hoverWarung = false, hoverToko = false, hoverKos = false, hoverLib = false, started = false, time = 0, last = performance.now();
const shop = createShop(() => go('street'));
const menu = createMenu(shop, () => {
  // Cerita pembuka belum selesai: mulai/lanjut di tempat langkah ceritanya (game baru: halte di jalan).
  const story = Story.startMode();
  if (story) { if (mode !== story) go(story); }
  else if (mode !== 'shop' && (!started || shop.storefront().shutter < 1)) go('shop');
  started = true;
});
Story.init(shop, to => go(to));
const market = createMarket(shop, () => go('street'));
const kos = createKos(shop, () => go('street'));
const library = createLibrary(shop, () => go('street'));
const koperasi = createKoperasi(shop, () => go('street'));
const KOP_RECT = { x: 512, y: 118, w: 128, h: 50 };
const goHome = id => { bus.queueReturn(BUS_PLACES.find(p => p.id === id)); go('bus'); };
const desa = createDesa(shop, () => goHome('kebun'), i => { kebun.enter(i); go('kebun'); });
const kebun = createKebun(shop, () => go('desa'));
const pasar = createPasar(shop, () => goHome('pasar'), id => go(id));
const alat = createAlat(shop, () => go('pasar'));
const perabot = createPerabot(shop, () => go('pasar'));
const bibit = createBibit(shop, () => go('pasar'));
[[market, 'makmur'], [koperasi, 'koperasi'], [library, 'perpus'], [alat, 'alat'], [bibit, 'bibit'], [perabot, 'perabot']].forEach(([m, k]) => attachVisitor(m, k, shop));
const mancing = createMancing(shop, () => go('pelabuhan'));
const pelabuhan = createPelabuhan(shop, () => goHome('pelabuhan'), () => go('mancing'));
const bus = createBus(shop, place => { if (place && place.id === 'home') { go('street'); return; } if (place && place.id === 'kebun') { go('desa'); return; } if (place && place.id === 'pasar') { go('pasar'); return; } if (place && place.id === 'pelabuhan') { go('pelabuhan'); return; } if (place) { lotNote = 'TIBA DI ' + place.name + '. TEMPATNYA MENYUSUL DI UPDATE BERIKUTNYA'; lotNoteT = 4.5; } go('street'); });
const HALTE = { x: 142, y: 256, w: 84, h: 34 };
let hoverBus = false;
let hoverKop = false;
const streetLife = createStreetLife();
// Selama membayar dan tidur, jam diatur oleh animasi kos dan menu tidak bisa dibuka.
const AREA_MUSIC = { shop: 'warung', street: 'warung', market: 'market', library: 'perpus', koperasi: 'perpus', pasar: 'pasar', alat: 'toko', perabot: 'toko', bibit: 'toko', desa: 'desa', kebun: 'desa', pelabuhan: 'laut', mancing: 'laut', bus: 'jalan' };
const sleeping = () => (mode === 'kos' && kos.busy()) || (mode === 'bus' && bus.busy());

// ===== Jam buka toko =====
// Toko selain warung tutup menjelang tengah malam, tapi tidak serentak dan tidak persis jam 23:00: tiap toko punya jam
// tutup sendiri (sekitar 23:00-23:55) yang bergeser +-10 menit tiap hari. Kos (menginap) dan bus punya aturan sendiri.
// Angka dalam menit sejak 00:00. 'back' = tempat pengunjung diantar keluar saat toko tutup.
const SHOP_HOURS = {
  market:   { name: 'TOKO MAKMUR',  open: 330, close: 1425, back: 'street' }, // 05:30 - sekitar 23:45
  library:  { name: 'PERPUSTAKAAN', open: 420, close: 1390, back: 'street' }, // 07:00 - sekitar 23:10
  koperasi: { name: 'KOPERASI',     open: 420, close: 1410, back: 'street' }, // 07:00 - sekitar 23:30
  alat:     { name: 'TOKO ALAT',    open: 390, close: 1395, back: 'pasar' },  // 06:30 - sekitar 23:15
  perabot:  { name: 'TOKO PERABOT', open: 420, close: 1380, back: 'pasar' },  // 07:00 - sekitar 23:00
  bibit:    { name: 'TOKO BIBIT',   open: 360, close: 1400, back: 'pasar' },  // 06:00 - sekitar 23:20
};
const shopJitter = id => (((World.day * 7 + id.length * 3 + id.charCodeAt(0)) % 5) - 2) * 5;
const shopCloseAt = id => SHOP_HOURS[id].close + shopJitter(id);
const shopClosed = id => { const h = SHOP_HOURS[id]; if (!h) return false; const m = World.total % 1440; return m < h.open || m >= shopCloseAt(id); };
const clockText = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
let shopNote = '', shopNoteT = 0, shopWarned = '';
const noteShop = text => { shopNote = text; shopNoteT = 3.2; };

// Tiap tempat punya bunyi pintunya sendiri.
function go(to) { if (!nextMode && SHOP_HOURS[to] && shopClosed(to)) { noteShop(SHOP_HOURS[to].name + ' SUDAH TUTUP, BUKA LAGI JAM ' + clockText(SHOP_HOURS[to].open)); sfx('deny'); return; } if (!nextMode) { nextMode = to; sfx(to === 'shop' ? 'doorChime' : to === 'market' || to === 'alat' || to === 'bibit' ? 'marketDoor' : to === 'kos' || to === 'library' || to === 'koperasi' ? 'kosDoor' : to === 'bus' || to === 'mancing' ? 'uiOpen' : 'streetDoor'); } }

let pointer = [0, 0];

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 360 / r.height];
}

canvas.addEventListener('pointermove', e => {
  const [x, y] = toGame(e);
  pointer = [x, y];
  if (e.pointerType) shop.setTouch(e.pointerType === 'touch');
  Story.move(x, y);
  if (started && !menu.isOpen() && Story.busyTalk()) { canvas.style.cursor = 'pointer'; return; }
  if (menu.isOpen()) {
    menu.move(x, y); hoverWarung = false;
    canvas.style.cursor = menu.clickable(x, y) ? 'pointer' : 'default';
    return;
  }
  if (mode === 'street') {
    if (offer) { hoverWarung = hoverToko = hoverKos = hoverLib = hoverLot = false; canvas.style.cursor = inRect(OFFER_BUY, x, y) || inRect(OFFER_CLOSE, x, y) ? 'pointer' : 'default'; return; }
    hoverWarung = inRect(WARUNG, x, y); hoverToko = inRect(TOKO, x, y); hoverKos = inRect(KOS, x, y); hoverLib = !hoverWarung && inRect(LIB, x, y);
    hoverLot = streetLevel < 2 && !hoverWarung && inRect(LOT, x, y); hoverKop = inRect(KOP_RECT, x, y); hoverBus = inRect(HALTE, x, y);
    canvas.style.cursor = hoverWarung || hoverToko || hoverKos || hoverLib || hoverLot || hoverKop || hoverBus || inRect(MENU_BUTTON, x, y) ? 'pointer' : 'default';
  } else if (mode === 'kos') {
    kos.move(x, y);
    canvas.style.cursor = kos.penCursor(x, y) ? 'none' : (!kos.busy() && inRect(MENU_BUTTON, x, y)) || kos.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'bus') {
    bus.move(x, y);
    canvas.style.cursor = (!bus.busy() && inRect(MENU_BUTTON, x, y)) || bus.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'desa') {
    desa.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || desa.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'kebun') {
    kebun.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || kebun.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'pasar') {
    pasar.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || pasar.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'pelabuhan') {
    pelabuhan.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || pelabuhan.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'bibit') {
    bibit.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || bibit.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'alat') {
    alat.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || alat.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'perabot') {
    perabot.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || perabot.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'mancing') {
    mancing.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || mancing.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'koperasi') {
    koperasi.move(x, y);
    canvas.style.cursor = koperasi.penCursor(x, y) ? 'none' : (!koperasi.busy() && inRect(MENU_BUTTON, x, y)) || koperasi.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'library') {
    library.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || library.clickable(x, y) ? 'pointer' : 'default';
  } else if (mode === 'market') {
    market.move(x, y);
    canvas.style.cursor = inRect(MENU_BUTTON, x, y) || market.clickable(x, y) ? 'pointer' : 'default';
  } else {
    shop.move(x, y);
    canvas.style.cursor = shop.isHolding() ? 'none' : inRect(MENU_BUTTON, x, y) || shop.clickable(x, y) ? 'pointer' : 'default';
  }
});
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  const [x, y] = toGame(e);
  shop.setTouch(e.pointerType === 'touch');
  Sound.unlock();
  if (nextMode) return;
  if (menu.isOpen()) { menu.down(x, y); return; }
  if (!sleeping() && !shop.isHolding() && !market.isHolding() && inRect(MENU_BUTTON, x, y)) { menu.openPause(); return; }
  if (started && Story.down(x, y, mode)) { if (mode === 'shop') shop.up(); return; }
  if (mode === 'street' && offer) { offerDown(x, y); return; }
  if (mode === 'street' && streetLevel < 2 && !inRect(WARUNG, x, y) && inRect(LOT, x, y)) { lotDown(); return; }
  if (mode === 'street') { if (inRect(WARUNG, x, y)) go('shop'); else if (inRect(TOKO, x, y)) go('market'); else if (inRect(KOS, x, y)) go('kos'); else if (inRect(LIB, x, y)) go('library'); else if (inRect(KOP_RECT, x, y)) go('koperasi'); else if (inRect(HALTE, x, y)) go('bus'); }
  else if (mode === 'kos') kos.down(x, y);
  else if (mode === 'library') library.down(x, y);
  else if (mode === 'koperasi') koperasi.down(x, y);
  else if (mode === 'bus') bus.down(x, y);
  else if (mode === 'desa') desa.down(x, y);
  else if (mode === 'kebun') kebun.down(x, y);
  else if (mode === 'pasar') pasar.down(x, y);
  else if (mode === 'pelabuhan') pelabuhan.down(x, y);
  else if (mode === 'alat') alat.down(x, y);
  else if (mode === 'perabot') perabot.down(x, y);
  else if (mode === 'bibit') bibit.down(x, y);
  else if (mode === 'mancing') mancing.down(x, y);
  else if (mode === 'market') market.down(x, y);
  else {
    shop.down(x, y);
    if (shop.isHolding()) canvas.style.cursor = 'none';
  }
});
addEventListener('pointerup', () => {
  if (mode === 'kos') { kos.up(); return; }
  if (mode === 'perabot') { perabot.up(); return; }
  if (mode === 'koperasi') { koperasi.up(); return; }
  if (mode === 'market' && !menu.isOpen()) { market.up(); return; }
  if (mode !== 'shop' || menu.isOpen()) return;
  shop.up();
  canvas.style.cursor = 'default';
});
addEventListener('pointercancel', () => { if (mode === 'perabot') perabot.up(); if (mode === 'shop') shop.up(); if (mode === 'market') market.up(); if (mode === 'kos') kos.up(); });
addEventListener('blur', () => { if (mode === 'shop') shop.up(); if (mode === 'market') market.up(); if (mode === 'kos') kos.up(); });
addEventListener('keydown', e => {
  Sound.unlock();
  if (e.key === 'Escape' && !nextMode) {
    if (sleeping()) return;
    if (offer) { offer = null; sfx('page'); return; }
    if (mode === 'perabot' && perabot.isEditing() && !menu.isOpen()) { perabot.key('Escape'); return; }
    if (mode === 'shop' && shop.closeCalendar && shop.closeCalendar()) return;
    if (menu.isOpen()) menu.back();
    else { if (mode === 'shop') shop.up(); if (mode === 'market') market.up(); menu.openPause(); }
    return;
  }
  if (mode === 'library' && !menu.isOpen() && !nextMode) { library.key(e.key); return; }
  if (mode === 'kebun' && !menu.isOpen() && !nextMode) { kebun.key(e.key); return; }
  if (mode === 'perabot' && !menu.isOpen() && !nextMode) { perabot.key(e.key); return; }
  if (menu.isOpen() || mode === 'street' || mode === 'kos' || nextMode) return;
  if (e.key.startsWith('Arrow')) e.preventDefault();
  if (mode === 'market') market.key(e.key); else shop.key(e.key);
});

// Rolling door dan papan kecil di depan warung ikut keadaan toko.
function drawStorefront() {
  const { open, shutter } = shop.storefront();
  (streetLevel < 2 ? Warung1 : Warung2).overlay(g, open, shutter, World.shade);   // level 1: warung1.js, level 2: warung2.js
}

// ===== Lahan sebelah: surat penawaran dan renovasi =====
function lotDown() {
  const r = shop.renovation();
  if (r.busy) { lotNote = 'TUKANG BEKERJA SAAT KAMU TIDUR DI KOS'; lotNoteT = 2.6; sfx('uiTap'); return; }
  offer = { arm: false, t: 0 }; sfx('page');
}
function offerDown(x, y) {
  if (inRect(OFFER_CLOSE, x, y) || !inRect(OFFER, x, y)) { offer = null; sfx('page'); return; }
  if (!inRect(OFFER_BUY, x, y)) return;
  if (shop.money() < LOT_PRICE) { offer.arm = false; offer.why = 'UANG BELUM CUKUP'; offer.whyT = 2; sfx('deny'); return; }
  if (!offer.arm) { offer.arm = true; sfx('uiTap'); return; }
  if (!shop.buyLot(LOT_PRICE)) { sfx('deny'); return; }
  offer = null; sfx('lunasStamp');
  lotNote = 'LAHAN DIBELI! TIDUR DI KOS, RENOVASI SELESAI BESOK'; lotNoteT = 4;
}
function drawOffer() {
  if (!offer) return;
  const o = OFFER, [mx, my] = pointer;
  g.globalAlpha = 0.55; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1;
  px(g, o.x + 4, o.y + 5, o.w, o.h, 'rgba(10,6,8,.5)');
  px(g, o.x, o.y, o.w, o.h, '#2c1d13'); px(g, o.x + 2, o.y + 2, o.w - 4, o.h - 4, '#f4ead5');
  for (let y = o.y + 40; y < o.y + o.h - 44; y += 10) px(g, o.x + 14, y, o.w - 28, 1, '#e4d6b8');
  px(g, o.x + 2, o.y + 2, o.w - 4, 26, '#8f3a2e'); px(g, o.x + 2, o.y + 27, o.w - 4, 1, '#5c2420');
  txtC(g, 'LAHAN SEBELAH DIJUAL', 320, o.y + 9, '#fff6e2', 2);
  txtC(g, 'GABUNGKAN DENGAN WARUNGMU:', 320, o.y + 36, '#5c2f28');
  ['3 MEJA MAKAN, 6 KURSI BARU', 'FREEZER KEDUA - 16 SLOT', 'LEMARI BUMBU KEDUA - 16 SLOT', 'RAK SAUS 6 BOTOL', 'MEJA DEPAN DAN LAMPU BARU'].forEach((line, i) => {
    const y = o.y + 52 + i * 14;
    px(g, o.x + 24, y, 5, 5, '#2f6b4f'); px(g, o.x + 25, y + 1, 3, 3, '#9fdc9a');
    txt(g, line, o.x + 36, y, '#3a2a1e');
  });
  txtC(g, 'TUKANG BEKERJA SAAT KAMU TIDUR DI KOS.', 320, o.y + 126, '#7a5a42');
  txtC(g, 'PELANGGAN DATANG SEPERTI BIASA, KURSI LEBIH BANYAK.', 320, o.y + 138, '#7a5a42');
  px(g, 254, o.y + 146, 132, 20, '#1c1519'); px(g, 255, o.y + 147, 130, 18, '#efe2c5');
  txtC(g, 'HARGA ' + rupiah(LOT_PRICE), 320, o.y + 153, '#5c2f28', 1);
  const can = shop.money() >= LOT_PRICE, hb = inRect(OFFER_BUY, mx, my), hc = inRect(OFFER_CLOSE, mx, my);
  const b = OFFER_BUY, c = OFFER_CLOSE;
  px(g, b.x, b.y, b.w, b.h, '#1c1519'); px(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, !can ? '#8a8078' : offer.arm ? '#e8b64c' : hb ? '#4f8f6a' : '#2f6b4f');
  txtC(g, offer.arm ? 'YAKIN?' : 'BELI', b.x + b.w / 2, b.y + 7, '#fff6e2');
  px(g, c.x, c.y, c.w, c.h, '#1c1519'); px(g, c.x + 1, c.y + 1, c.w - 2, c.h - 2, hc ? '#a8564a' : '#8f3a2e');
  txtC(g, 'BATAL', c.x + c.w / 2, c.y + 7, '#fff6e2');
  if (offer.whyT > 0) offer.whyT -= 1 / 60;
  if (offer.arm) txtC(g, 'KLIK LAGI UNTUK MEMBELI', 320, b.y - 8, '#2f6b4f');
  else if (offer.whyT > 0) txtC(g, offer.why, 320, b.y - 8, '#a83c32');
  else txtC(g, 'UANGMU ' + rupiah(shop.money()), 320, b.y - 8, can ? '#7a5a42' : '#a83c32');
}
// Perancah dan jaring hijau selama renovasi.
function drawRenovation() {
  if (streetLevel >= 2 || !shop.renovation().busy) return;
  const sh = World.shade;
  for (let x = 274; x <= 334; x += 15) { px(g, x, 104, 2, 64, sh('#5a4a3a')); px(g, x, 104, 1, 64, sh('#8a7a62')); }
  [110, 126, 142, 158].forEach(y => { px(g, 272, y, 64, 2, sh('#6a5a46')); px(g, 272, y, 64, 1, sh('#9a8a6e')); });
  g.globalAlpha = 0.72;
  for (let y = 112; y < 158; y++) for (let x = 276; x < 332; x += 2) if ((x + y) % 4 < 2) px(g, x, y, 1, 1, sh('#3f7a4a'));
  g.globalAlpha = 1;
  // Papan proyek menutupi tulisan DIJUAL.
  px(g, 284, 134, 40, 18, C.ink); px(g, 285, 135, 38, 16, sh('#e8b64c'));
  for (let i = 0; i < 38; i += 4) { px(g, 285 + i, 135, 2, 2, sh('#2a2238')); px(g, 287 + i, 149, 2, 2, sh('#2a2238')); }
  txtC(g, 'RENOVASI', 304, 140, '#2a2238');
  // Karung semen dan tumpukan bata di trotoar.
  px(g, 280, 162, 12, 6, sh('#cfc6b4')); px(g, 280, 162, 12, 1, sh('#e8e2d4'));
  for (let i = 0; i < 3; i++) px(g, 318 + i * 4, 163 - (i % 2) * 2, 4, 5 + (i % 2) * 2, sh('#a8563a'));
}

// Label toko di jalan: merah muda saat toko tutup, kuning saat disorot.
const tagFill = (closed, hot) => closed ? (hot ? '#e8b0a4' : '#cf7f72') : hot ? C.yellow : C.white;
function drawStreet() {
  const lv = shop.renovation().level;
  if (lv !== streetLevel) rebuildStreet(lv);
  World.drawSky(g, 0, 0, 640, 168);
  g.drawImage(World.litStreet(street), 0, 0);
  World.drawLights(g, streetLights, streetGlow);
  streetLife.behind(g);
  drawStorefront();
  Kantor.overlay(g, !shopClosed('koperasi'), World.shade);
  Toko.overlay(g, !shopClosed('market'), World.shade);
  Perpus.overlay(g, !shopClosed('library'), World.shade);
  Laundry.overlay(g, Laundry.isOpen(World.total % 1440), World.shade);
  Kantor.beacon(g, time, World.dark);
  drawRenovation();
  if (World.wet > 0.02) { g.globalAlpha = World.wet * 0.2; px(g, 0, 201, 640, 62, '#1c2238'); g.globalAlpha = 1; World.drawSplashes(g, 0, 203, 640, 58); }
  streetLife.draw(g);
  World.drawRain(g, 0, 0, 640, 360, 1.15);
  World.drawAtmosphere(g, 0, 0, 640, 360);
  if (menu.isOpen()) return;
  if (offer) { drawOffer(); return; }
  World.drawChip(g, -1, -1);
  if (streetLevel < 2) {
    const busy = shop.renovation().busy, lotLabel = busy ? 'RENOVASI' : 'BELI LAHAN', ly = 98 + Math.round(Math.sin(time * 4 + 4) * 2), lw = textW(lotLabel) + 12, lx = 304 - lw / 2;
    px(g, lx, ly, lw, 12, C.ink); px(g, lx + 1, ly + 1, lw - 2, 10, hoverLot ? C.yellow : busy ? '#e8b64c' : C.white);
    txtC(g, lotLabel, 304, ly + 4, C.ink);
    if (hoverLot) { px(g, LOT.x, LOT.y, LOT.w, 1, C.yellow); px(g, LOT.x, LOT.y + LOT.h - 1, LOT.w, 1, C.yellow); px(g, LOT.x, LOT.y, 1, LOT.h, C.yellow); px(g, LOT.x + LOT.w - 1, LOT.y, 1, LOT.h, C.yellow); }
  }
  if (lotNoteT > 0) {
    lotNoteT -= 1 / 60;
    const w = textW(lotNote) + 12;
    g.globalAlpha = Math.min(1, lotNoteT * 2); px(g, 320 - w / 2, 300, w, 14, C.ink); txtC(g, lotNote, 320, 305, '#ffe2a6'); g.globalAlpha = 1;
  }
  const label = 'KLIK WARUNG';
  const wx = streetLevel >= 2 ? 278 : 248, y = (streetLevel >= 2 ? 70 : 82) + Math.round(Math.sin(time * 4) * 2), w = textW(label) + 12, x = wx - w / 2;
  px(g, x, y, w, 12, C.ink); px(g, x + 1, y + 1, w - 2, 10, hoverWarung ? C.yellow : C.white);
  txtC(g, label, wx, y + 4, C.ink);
  for (let i = 0; i < 4; i++) px(g, wx - 3 + i, y + 12 + i, 7 - i * 2, 1, C.ink);
  const shopY = 92 + Math.round(Math.sin(time * 4 + 1) * 2), shopLabel = shopClosed('market') ? 'TUTUP' : 'BELANJA', shopW = textW(shopLabel) + 12, shopX = 464 - shopW / 2;
  px(g, shopX, shopY, shopW, 12, C.ink); px(g, shopX + 1, shopY + 1, shopW - 2, 10, tagFill(shopClosed('market'), hoverToko));
  txtC(g, shopLabel, 464, shopY + 4, C.ink);
  const kosY = 110 + Math.round(Math.sin(time * 4 + 2) * 2), kosLabel = 'SEWA KAMAR', kosW = textW(kosLabel) + 12, kosX = 44 - kosW / 2;
  px(g, kosX, kosY, kosW, 12, C.ink); px(g, kosX + 1, kosY + 1, kosW - 2, 10, hoverKos ? C.yellow : C.white);
  txtC(g, kosLabel, 44, kosY + 4, C.ink);
  const libY = 54 + Math.round(Math.sin(time * 4 + 3) * 2), libLabel = shopClosed('library') ? 'TUTUP' : 'BELI RESEP', libW = textW(libLabel) + 12, libX = 191 - libW / 2;
  px(g, libX, libY, libW, 12, C.ink); px(g, libX + 1, libY + 1, libW - 2, 10, tagFill(shopClosed('library'), hoverLib));
  txtC(g, libLabel, 191, libY + 4, C.ink);
  for (let i = 0; i < 4; i++) px(g, 188 + i, libY + 12 + i, 7 - i * 2, 1, C.ink);
  const kopY = 106 + Math.round(Math.sin(time * 4 + 5) * 2), kopLabel = shopClosed('koperasi') ? 'TUTUP' : 'PINJAM UANG', kopW = textW(kopLabel) + 12, kopX = 577 - kopW / 2;
  px(g, kopX, kopY, kopW, 12, C.ink); px(g, kopX + 1, kopY + 1, kopW - 2, 10, tagFill(shopClosed('koperasi'), hoverKop));
  txtC(g, kopLabel, 577, kopY + 4, C.ink);
  for (let i = 0; i < 4; i++) px(g, 574 + i, kopY + 12 + i, 7 - i * 2, 1, C.ink);
  if (hoverKop) { const r = KOP_RECT; px(g, r.x, r.y, r.w, 1, C.yellow); px(g, r.x, r.y + r.h - 1, r.w, 1, C.yellow); px(g, r.x, r.y, 1, r.h, C.yellow); px(g, r.x + r.w - 1, r.y, 1, r.h, C.yellow); }
  const busY = 242 + Math.round(Math.sin(time * 4 + 6) * 2), busLabel = 'NAIK BUS', busW = textW(busLabel) + 12, busX = 184 - busW / 2;
  px(g, busX, busY, busW, 12, C.ink); px(g, busX + 1, busY + 1, busW - 2, 10, hoverBus ? C.yellow : C.white);
  txtC(g, busLabel, 184, busY + 4, C.ink);
  for (let i = 0; i < 4; i++) px(g, 181 + i, busY + 12 + i, 7 - i * 2, 1, C.ink);
  if (hoverBus) { const r = HALTE; px(g, r.x, r.y, r.w, 1, C.yellow); px(g, r.x, r.y + r.h - 1, r.w, 1, C.yellow); px(g, r.x, r.y, 1, r.h, C.yellow); px(g, r.x + r.w - 1, r.y, 1, r.h, C.yellow); }
  shop.drawLoanChip(g, 6, 20);
  if (hoverLib) { px(g, LIB.x, LIB.y, LIB.w, 1, C.yellow); px(g, LIB.x, LIB.y + LIB.h - 1, LIB.w, 1, C.yellow); px(g, LIB.x, LIB.y, 1, LIB.h, C.yellow); px(g, LIB.x + LIB.w - 1, LIB.y, 1, LIB.h, C.yellow); }
  if (hoverKos) { px(g, KOS.x, KOS.y, KOS.w, 1, C.yellow); px(g, KOS.x, KOS.y + KOS.h - 1, KOS.w, 1, C.yellow); px(g, KOS.x, KOS.y, 1, KOS.h, C.yellow); px(g, KOS.x + KOS.w - 1, KOS.y, 1, KOS.h, C.yellow); }
  if (hoverToko) { px(g, TOKO.x, TOKO.y, TOKO.w, 1, C.yellow); px(g, TOKO.x, TOKO.y + TOKO.h - 1, TOKO.w, 1, C.yellow); px(g, TOKO.x, TOKO.y, 1, TOKO.h, C.yellow); px(g, TOKO.x + TOKO.w - 1, TOKO.y, 1, TOKO.h, C.yellow); }
  if (hoverWarung) {
    px(g, WARUNG.x, WARUNG.y + 10, WARUNG.w, 1, C.yellow); px(g, WARUNG.x, WARUNG.y + 67, WARUNG.w, 1, C.yellow);
    px(g, WARUNG.x, WARUNG.y + 10, 1, 57, C.yellow); px(g, WARUNG.x + WARUNG.w - 1, WARUNG.y + 10, 1, 57, C.yellow);
  }
}

function frameBody(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
  last = now; time += dt;

  if (nextMode) {
    fade += dt * 4;
    if (fade >= 1) { fade = 1; const from = mode; mode = nextMode; nextMode = null; canvas.style.cursor = 'default'; hoverWarung = false; hoverToko = false; hoverKos = false; hoverLib = false; Sound.setScene(mode); if (mode === 'library') library.enter(); if (mode === 'market') market.enter(); if (mode === 'kos') kos.enter(); if (mode === 'koperasi') koperasi.enter(); if (mode === 'bus') bus.enter(); if (mode === 'desa') desa.enter(from === 'kebun'); if (mode === 'kebun') kebun.enter(); if (mode === 'pasar') pasar.enter(); if (mode === 'pelabuhan') pelabuhan.enter(); if (mode === 'mancing') mancing.enter(); if (mode === 'alat') alat.enter(); if (mode === 'perabot') perabot.enter(); if (mode === 'bibit') bibit.enter(); hoverKop = false; hoverBus = false; }
  } else fade = Math.max(0, fade - dt * 4);

  World.setDayLock(Story.active());
  World.update(dt, !menu.isOpen() && !sleeping());
  // Toko yang lewat jam tutup mengantar pengunjung keluar (ditunda selama masih memegang barang atau mengurus transaksi).
  if (!menu.isOpen() && !nextMode && SHOP_HOURS[mode]) {
    const h = SHOP_HOURS[mode], left = shopCloseAt(mode) - (World.total % 1440);
    if (shopClosed(mode)) {
      if (!((mode === 'market' && market.isHolding()) || (mode === 'koperasi' && koperasi.busy()))) { noteShop(h.name + ' TUTUP, WAKTUNYA PULANG'); sfx('deny'); go(h.back); }
    } else if (left <= 20 && shopWarned !== mode + World.day) { shopWarned = mode + World.day; noteShop(h.name + ' AKAN TUTUP SEBENTAR LAGI'); }
  }
  // Musik tempat: tiap tempat punya lagunya sendiri. Warung dan jalan depannya memakai radio kalau radio menyala
  // (dari jalan terdengar teredam). Saat pindah tempat musik berganti pelan; di menu jeda musik hanya dikecilkan.
  const onTitle = menu.isOpen() && menu.onTitle(), where = nextMode || mode;
  Sound.setArea(onTitle ? 'menu' : where === 'kos' ? kos.area() : AREA_MUSIC[where] || 'warung', !onTitle && where === 'street');
  Sound.setPaused(menu.isOpen() && !onTitle);
  Sound.tick(dt);
  menu.update(dt);
  if (mode === 'shop') { if (!menu.isOpen()) shop.update(dt); shop.draw(g); } else if (mode === 'market') { if (!menu.isOpen()) market.update(dt); market.draw(g); } else if (mode === 'kos') { if (!menu.isOpen()) kos.update(dt); kos.draw(g); } else if (mode === 'library') { if (!menu.isOpen()) library.update(dt); library.draw(g); } else if (mode === 'koperasi') { if (!menu.isOpen()) koperasi.update(dt); koperasi.draw(g); } else if (mode === 'bus') { if (!menu.isOpen()) bus.update(dt); bus.draw(g); } else if (mode === 'desa') { if (!menu.isOpen()) desa.update(dt); desa.draw(g); } else if (mode === 'kebun') { if (!menu.isOpen()) kebun.update(dt); kebun.draw(g); } else if (mode === 'pasar') { if (!menu.isOpen()) pasar.update(dt); pasar.draw(g); } else if (mode === 'pelabuhan') { if (!menu.isOpen()) pelabuhan.update(dt); pelabuhan.draw(g); } else if (mode === 'alat') { if (!menu.isOpen()) alat.update(dt); alat.draw(g); } else if (mode === 'perabot') { if (!menu.isOpen()) perabot.update(dt); perabot.draw(g); } else if (mode === 'bibit') { if (!menu.isOpen()) bibit.update(dt); bibit.draw(g); } else if (mode === 'mancing') { if (!menu.isOpen()) mancing.update(dt); mancing.draw(g); } else { streetLife.update(dt); drawStreet(); }
  Story.update(dt, mode, !!nextMode || menu.isOpen() || !started || sleeping());
  if (!menu.isOpen()) Story.draw(g, mode);
  menu.draw(g);
  if (shopNoteT > 0) {
    shopNoteT -= dt;
    if (!menu.isOpen()) { const w = textW(shopNote) + 12; g.globalAlpha = Math.min(1, shopNoteT * 2); px(g, Math.round(320 - w / 2), 24, w, 14, C.ink); txtC(g, shopNote, 320, 29, '#ffe2a6'); g.globalAlpha = 1; }
  }
  if (!menu.isOpen() && !sleeping()) {
    const hot = inRect(MENU_BUTTON, pointer[0], pointer[1]);
    hudPlate(g, MENU_BUTTON.x, MENU_BUTTON.y, MENU_BUTTON.w, MENU_BUTTON.h, hot);
    txtC(g, 'MENU', MENU_BUTTON.x + MENU_BUTTON.w / 2, MENU_BUTTON.y + 4, hot ? '#ffd98f' : '#fff6e2');
  }
  if (fade > 0) { g.globalAlpha = fade; px(g, 0, 0, 640, 360, '#1d1826'); g.globalAlpha = 1; }
}
// Satu error saat menggambar tidak boleh menghentikan game: frame berikutnya tetap dijadwalkan.
function frame(now) {
  try { frameBody(now); } catch (e) { if (!frame.warned) { frame.warned = true; try { console.error(e); } catch (_) { /* abaikan */ } } }
  requestAnimationFrame(frame);
}

function fit() {
  const ratio = Math.min(innerWidth / 640, innerHeight / 360);
  const scale = ratio >= 2 ? Math.floor(ratio) : ratio;
  canvas.style.width = 640 * scale + 'px';
  canvas.style.height = 360 * scale + 'px';
}
addEventListener('resize', fit);
fit();
// Di APK suara boleh langsung jalan (musik menu terdengar tanpa menunggu ketukan); di browser tetap menunggu ketukan pertama.
try { Sound.unlock(); } catch (e) { /* menunggu ketukan */ }
requestAnimationFrame(frame);

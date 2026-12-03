// Logika memasak: pegang barang, target taruh, panduan, takaran, dan penilaian hasil.

GLYPHS['/'] = '001 001 010 100 100';

const BOARD = { x: 196, y: 224, w: 196, h: 58 };
// Tempat saji di kiri meja tengah; tengah meja dipakai buku resep.
const SERVE_ZONE = { x: 70, y: 222, w: 100, h: 40 }, SERVE_X = SERVE_ZONE.x + SERVE_ZONE.w / 2;
const WOK_ZONE = { x: 204, y: 222, w: 118, h: 46 };
const COBEK_ZONE = { x: 432, y: 232, w: 78, h: 48 };
const BOARD_SLOTS = [[244, 252], [296, 252], [348, 252]];
const SEASON_ZONE = [0.55, 0.85];
const WATER_ZONE = [0.74, 0.96];
const MIN_AMOUNT = 0.35;
const SEASON_DONE = SEASON_ZONE[0];
const SPICE_DONE = 0.15;
const JUICE_WATER = 0.55;
const STARTER_RECIPES = ['teh', 'kopi', 'pisang', 'daging', 'sup', 'nasi'];
const BREWS = ['kopi', 'teh'];
const TUT_DONE = 8;
const RADIO = { x: 546, y: 184, w: 50, h: 36 };
const SAVE_KEY = 'warung-senja-save';
const SAVE_VERSION = 1;
const BACKUP_KEY = 'warung-senja-save-cadangan';
const MAX_COOK_PARTS = 6;
const MAX_PLATES = 9;
// Piring kayu di rak dinding meja kiri: wadah bawa bahan, maksimal 4 bahan per piring.
const MAX_TRAYS = 5;
const TRAY_MAX = 4;
const TRAY_RACK = { x: 140, y: 134, w: 100, h: 52 };
const MAX_BOWLS = 4;
const DISH_NAMES = { pisang: 'PISANG GORENG', nasi: 'NASI GORENG', daging: 'TUMIS DAGING', telur: 'TELUR GORENG', gorengan: 'GORENGAN', krispi: 'GORENGAN KRISPI', mie: 'MIE GORENG', martabak: 'MARTABAK', tumis: 'TUMISAN', sup: 'SUP DAGING', soto: 'SOTO DAGING', kuah: 'KUAH CAMPUR' };
const BOWL_STACK = { x: 498, y: 208, w: 48, h: 32 };
const FOOD_LABEL = { chili: 'CABAI', 'chili+': 'CABAI', shallot: 'BAWANG', 'shallot+': 'BAWANG', banana: 'PISANG', 'banana+': 'PISANG', coated: 'PISANG', beef: 'DAGING', 'beef+': 'DAGING', egg: 'TELUR', rice: 'NASI', bumbu: 'BUMBU' };
Object.entries(FOOD_INFO).forEach(([type, info]) => { FOOD_LABEL[type] = info.name; FOOD_LABEL[type + '+'] = info.name; });
Object.keys(FOOD_SIZE).forEach(type => { FOOD_LABEL[type + '~'] = FOOD_LABEL[type] || 'BAHAN'; FOOD_LABEL[type + '^'] = FOOD_LABEL[type] || 'BAHAN'; });
Object.assign(FOOD_LABEL, { adonan: 'ADONAN', kulit: 'KULIT', mie: 'MIE' });
const STATUS_COLOR = { raw: '#d8c8aa', half: '#f0c36a', done: '#9fdc9a', over: '#e58a6b' };
const COMBOS = [
  [['nasi', 'telur', 'daging'], 'NASI GORENG SPESIAL'], [['putih', 'telur', 'daging'], 'NASI KOMPLIT'],
  [['nasi', 'telur'], 'NASI GORENG TELUR'], [['nasi', 'daging'], 'NASI GORENG DAGING'], [['nasi', 'sambal'], 'NASI GORENG PEDAS'],
  [['putih', 'soto'], 'NASI SOTO'], [['putih', 'sup'], 'NASI SUP'], [['soto', 'telur'], 'SOTO TELUR'], [['sup', 'telur'], 'SUP TELUR'],
  [['putih', 'telur'], 'NASI TELUR'], [['putih', 'daging'], 'NASI DAGING'], [['putih', 'pisang'], 'NASI PISANG'],
  [['putih', 'sambal'], 'NASI SAMBAL'], [['putih', 'tumis'], 'NASI TUMIS'], [['telur', 'sambal'], 'TELUR SAMBAL'],
  [['daging', 'sambal'], 'DAGING SAMBAL'], [['pisang', 'sambal'], 'PISANG SAMBAL'],
];
const PLATE_SLOTS = [[0, -3], [-13, 0], [13, 0], [-6, -6], [7, -6], [0, 3]];
const RICE_LID = { x: 26, y: 190, w: 74, h: 18 };
const POT_OPENING = { x: 346, y: 198, w: 72, h: 64 };
const WOK_STEP = { bumbu: 'bumbuIn', egg: 'eggIn', rice: 'riceIn', coated: 'inWok', 'beef+': 'beefIn' };
const WOK_IN_SINK = [87, 246];
const POT_IN_SINK = [90, 218];
// Air masih cukup panas untuk diciduk walau api baru dimatikan.
const POT_HOT = 0.85;
const POT_OVERFLOW_AFTER = 5;
const RESET_BUTTON = { x: 180, y: 266, w: 66, h: 15 };
const CUP_HOMES = [[568, 232], [592, 232], [616, 232], [448, 229], [470, 229], [492, 229]];   // 0-2 nampan kanan, 3-5 nampan meja racik (dibeli)
const CUP_V = id => (id >= 3 ? LEFT : RIGHT);
const OLD_CUP_HOMES = [[578, 258], [598, 258], [618, 258]];
const DELIVER_BUTTON = { x: 284, y: 262, w: 72, h: 13 };
const SHOP_SIGN = { x: 494, y: 62, w: 52, h: 26 }, WALL_CLOCK = DeskClock.rect;   // jam meja di meja tengah (dulu jam dinding)
const SHUTTER_TOP = 52, SHUTTER_H = 122;
const COUNTER = { [LEFT]: { x: 18, y: 216, w: 604, h: 66 }, [FRONT]: { x: 38, y: 208, w: 564, h: 52 }, [RIGHT]: { x: 18, y: 216, w: 604, h: 68 } };

const SPOTS = {
  [LEFT]: {
    knife: { name: 'PISAU KOKI', x: 511, y: 116, w: 23, h: 82 }, rice: { name: 'NASI', x: 26, y: 200, w: 74, h: 58 },
    eggs: { name: 'BUKA FREEZER', ...STORES.cold.door }, chili: { name: 'BUKA FREEZER', ...STORES.cold.door },
    shallot: { name: 'BUKA FREEZER', ...STORES.cold.door }, banana: { name: 'BUKA FREEZER', ...STORES.cold.door },
    flour: { name: 'KARUNG TEPUNG', x: 264, y: 150, w: 72, h: 73 }, beef: { name: 'BUKA FREEZER', ...STORES.cold.door }, board: { name: 'TALENAN', ...BOARD },
    cobek: { name: 'COBEK', ...COBEK_ZONE },
    blender: { name: 'BLENDER', ...BLENDER_ZONE }, sagu: { name: 'AMBIL TEPUNG SAGU', ...SAGU_ZONE }, crumb: { name: 'TOPLES TEPUNG ROTI', ...CRUMB_ZONE }, dough: { name: 'TALENAN', ...DOUGH_BOARD }, pin: { name: 'PENGGILING', x: 108, y: 213, w: 76, h: 18 },
    bin: { name: 'TEMPAT SAMPAH', x: TRASH.x - 42, y: TRASH.y - 20, w: 84, h: 40 },
  },
  [FRONT]: {
    book: { name: 'BUKU RESEP', x: 272, y: 222, w: 96, h: 42 }, plate: { name: 'TEMPAT SAJI', ...SERVE_ZONE },
    caddy: { name: 'NAMPAN BUMBU', x: 270, y: 186, w: 100, h: 38 },
    tin: { name: 'TOPLES KERUPUK', ...Krupuk.HIT }, 
    seat1: { name: 'TEMPAT PELANGGAN 1', x: 120, y: 150, w: 60, h: 36 }, seat2: { name: 'TEMPAT PELANGGAN 2', x: 233, y: 150, w: 60, h: 36 },
    seat3: { name: 'TEMPAT PELANGGAN 3', x: 347, y: 150, w: 60, h: 36 }, seat4: { name: 'TEMPAT PELANGGAN 4', x: 460, y: 150, w: 60, h: 36 },
  },
  [RIGHT]: {
    wok: { name: 'WAJAN', ...WOK_ZONE }, pot: { name: 'PANCI', x: 336, y: 198, w: 92, h: 62 }, ladle: { name: 'CENTONG', x: 62, y: 139, w: 20, h: 46 },
    knobL: { name: 'API KIRI', x: 280, y: 268, w: 42, h: 20 }, knobR: { name: 'API KANAN', x: 322, y: 268, w: 42, h: 20 },
    minyak: { name: 'MINYAK', x: 521, y: 52, w: 23, h: 51 },
    salt: { name: 'GARAM', x: 554, y: 76, w: 16, h: 27 }, spatula: { name: 'SUTIL', x: 34, y: 138, w: 20, h: 70 },
    plates: { name: 'TUMPUKAN PIRING', x: 572, y: 236, w: 62, h: 48 }, bowls: { name: 'MANGKUK', x: 498, y: 208, w: 48, h: 32 }, cups: { name: 'NAMPAN GELAS', x: 552, y: 210, w: 82, h: 28 },
    sink: { name: 'WASTAFEL', ...SINK },
    coffee: { name: 'KALENG KOPI', x: 581, y: 64, w: 34, h: 38 }, tea: { name: 'TOPLES TEH', x: 38, y: 56, w: 40, h: 46 }, spoon: { name: 'SENDOK', x: 490, y: 62, w: 20, h: 42 }, mat: { name: 'ALAS PIRING', x: 486, y: 240, w: 84, h: 44 },
    hood: { name: 'LAMPU TUDUNG', x: 172, y: 12, w: 282, h: 92 },
  },
};

SAUCES.forEach(sc => { SPOTS[RIGHT][sc.id] = { name: sc.name, x: sc.x - 12, y: SAUCE_RACK.shelf - 52, w: 24, h: 52 }; });

const RECIPES = {
  kopi: {
    name: 'KOPI TUBRUK', note: 'HANGAT DAN PEKAT', wok: [], steps: [
      { key: 'cup', n: 'GELAS', v: RIGHT, spot: 'cups', text: 'AMBIL GELAS, TARUH DI MEJA' },
      { key: 'powder', n: 'KOPI BUBUK', v: RIGHT, spot: 'spoon', text: 'CELUP SENDOK KE KALENG DI RAK, BAWA KE GELAS' },
      { key: 'fill', n: 'ISI AIR', v: RIGHT, spot: 'sink', text: 'ISI AIR DI WASTAFEL SAMPAI PENUH' },
      { key: 'boil', n: 'DIDIHKAN AIR', v: RIGHT, spot: 'knobR', text: 'AIR SUDAH TERISI. KLIK TOMBOL API KANAN' },
      { key: 'pour', n: 'SEDUH', v: RIGHT, spot: 'pot', text: 'TUANG AIR PANAS KE GELAS' },
      { key: 'served', n: 'SAJIKAN', v: FRONT, spot: 'plate', text: 'TARUH KOPI DI TEMPAT SAJI' },
    ],
  },
  teh: {
    name: 'TEH TAWAR', note: 'TEH GRATIS DARI IBU KOS', price: 2000, weight: 0.3, wok: [], steps: [
      { key: 'cup', n: 'GELAS', v: RIGHT, spot: 'cups', text: 'AMBIL GELAS, TARUH DI MEJA' },
      { key: 'powder', n: 'DAUN TEH', v: RIGHT, spot: 'spoon', text: 'AMBIL SENDOK, CELUP KE TOPLES TEH DI RAK KIRI, BAWA KE GELAS' },
      { key: 'fill', n: 'ISI AIR', v: RIGHT, spot: 'sink', text: 'ISI AIR DI WASTAFEL SAMPAI PENUH' },
      { key: 'boil', n: 'DIDIHKAN AIR', v: RIGHT, spot: 'knobR', text: 'AIR SUDAH TERISI. KLIK TOMBOL API KANAN' },
      { key: 'pour', n: 'SEDUH', v: RIGHT, spot: 'pot', text: 'TUANG AIR PANAS KE GELAS' },
      { key: 'served', n: 'SAJIKAN', v: FRONT, spot: 'plate', text: 'TARUH TEH DI TEMPAT SAJI' },
    ],
  },
  pisang: {
    name: 'PISANG GORENG', note: 'RENYAH DI LUAR', wok: ['coated'], steps: [
      { key: 'cutBanana', n: 'IRIS PISANG', v: LEFT, spot: 'banana', text: 'TARUH PISANG DI TALENAN' },
      { key: 'coat', n: 'BALUR TEPUNG', v: LEFT, spot: 'board', text: 'BAWA IRISAN KE MANGKUK TEPUNG' },
      { key: 'oil', n: 'TUANG MINYAK', v: RIGHT, spot: 'minyak', text: 'TUANG MINYAK KE WAJAN, AGAR BAHAN TIDAK LENGKET' },
      { key: 'fire', n: 'NYALAKAN API', v: RIGHT, spot: 'knobL', text: 'NYALAKAN API KIRI SUPAYA WAJAN PANAS' },
      { key: 'inWok', n: 'MASUK WAJAN', v: LEFT, spot: 'board', text: 'BAWA PISANG BERTEPUNG KE WAJAN' },
      { key: 'cooked', n: 'GORENG', v: RIGHT, spot: 'spatula', text: 'SELIP SUTIL KE BAWAH PISANG' },
      { key: 'plateOut', n: 'SIAPKAN PIRING', v: RIGHT, spot: 'plates', text: 'TARUH PIRING DI ALAS PIRING' },
      { key: 'plated', n: 'ANGKAT MASAKAN', v: RIGHT, spot: 'wok', text: 'PEGANG GAGANG WAJAN, MIRINGKAN KE PIRING' },
      { key: 'served', n: 'SAJIKAN', v: RIGHT, spot: 'mat', text: 'BAWA PIRING KE TEMPAT SAJI' },
    ],
  },
  nasi: {
    name: 'NASI GORENG', note: 'BUMBU ULEK SENDIRI', wok: ['bumbu', 'egg', 'rice'], steps: [
      { key: 'cutChili', n: 'IRIS CABAI', v: LEFT, spot: 'chili', text: 'TARUH CABAI DI TALENAN' },
      { key: 'cutShallot', n: 'IRIS BAWANG', v: LEFT, spot: 'shallot', text: 'TARUH BAWANG DI TALENAN' },
      { key: 'toCobek', n: 'KE COBEK', v: LEFT, spot: 'board', text: 'PINDAHKAN IRISAN KE COBEK' },
      { key: 'ground', n: 'ULEK BUMBU', v: LEFT, spot: 'cobek', text: 'PEGANG ULEKAN, GOSOK DI COBEK' },
      { key: 'oil', n: 'TUANG MINYAK', v: RIGHT, spot: 'minyak', text: 'TUANG MINYAK KE WAJAN, AGAR BAHAN TIDAK LENGKET' },
      { key: 'fire', n: 'NYALAKAN API', v: RIGHT, spot: 'knobL', text: 'NYALAKAN API KIRI SUPAYA WAJAN PANAS' },
      { key: 'bumbuIn', n: 'TUMIS BUMBU', v: LEFT, spot: 'cobek', text: 'AMBIL BUMBU DARI COBEK KE WAJAN' },
      { key: 'eggIn', n: 'TELUR', v: LEFT, spot: 'eggs', text: 'AMBIL TELUR, PECAHKAN DI WAJAN' },
      { key: 'riceIn', n: 'NASI', v: LEFT, spot: 'rice', text: 'AMBIL NASI, MASUKKAN KE WAJAN' },
      { key: 'soy', n: 'SWEET SOY', v: RIGHT, spot: 'kecap', text: 'TUANG SWEET SOY SAMPAI ZONA KUNING' },
      { key: 'salt', n: 'TABUR GARAM', v: RIGHT, spot: 'salt', text: 'GOYANGKAN GARAM SAMPAI ZONA KUNING, AGAR MASAKAN BERASA' },
      { key: 'cooked', n: 'ADUK', v: RIGHT, spot: 'spatula', text: 'PEGANG SUTIL, ADUK SAMPAI MATANG, AGAR TIDAK GOSONG' },
      { key: 'plateOut', n: 'SIAPKAN PIRING', v: RIGHT, spot: 'plates', text: 'TARUH PIRING DI ALAS PIRING' },
      { key: 'plated', n: 'ANGKAT MASAKAN', v: RIGHT, spot: 'wok', text: 'PEGANG GAGANG WAJAN, MIRINGKAN KE PIRING' },
      { key: 'served', n: 'SAJIKAN', v: RIGHT, spot: 'mat', text: 'BAWA PIRING KE TEMPAT SAJI' },
    ],
  },
  daging: {
    name: 'TUMIS DAGING', note: 'SAPI KECAP GURIH', wok: ['beef+'], steps: [
      { key: 'cutBeef', n: 'IRIS DAGING', v: LEFT, spot: 'beef', text: 'TARUH DAGING DI TALENAN' },
      { key: 'oil', n: 'TUANG MINYAK', v: RIGHT, spot: 'minyak', text: 'TUANG MINYAK KE WAJAN, AGAR BAHAN TIDAK LENGKET' },
      { key: 'fire', n: 'NYALAKAN API', v: RIGHT, spot: 'knobL', text: 'NYALAKAN API KIRI SUPAYA WAJAN PANAS' },
      { key: 'beefIn', n: 'MASUK WAJAN', v: LEFT, spot: 'board', text: 'BAWA IRISAN DAGING KE WAJAN' },
      { key: 'soy', n: 'SWEET SOY', v: RIGHT, spot: 'kecap', text: 'TUANG SWEET SOY SAMPAI ZONA KUNING' },
      { key: 'salt', n: 'TABUR GARAM', v: RIGHT, spot: 'salt', text: 'GOYANGKAN GARAM SAMPAI ZONA KUNING, AGAR MASAKAN BERASA' },
      { key: 'cooked', n: 'TUMIS', v: RIGHT, spot: 'spatula', text: 'PEGANG SUTIL, ADUK SAMPAI MATANG, AGAR TIDAK GOSONG' },
      { key: 'plateOut', n: 'SIAPKAN PIRING', v: RIGHT, spot: 'plates', text: 'TARUH PIRING DI ALAS PIRING' },
      { key: 'plated', n: 'ANGKAT MASAKAN', v: RIGHT, spot: 'wok', text: 'PEGANG GAGANG WAJAN, MIRINGKAN KE PIRING' },
      { key: 'served', n: 'SAJIKAN', v: RIGHT, spot: 'mat', text: 'BAWA PIRING KE TEMPAT SAJI' },
    ],
  },
  sup: {
    name: 'SUP DAGING', note: 'KUAH BENING HANGAT', wok: [], soup: ['beef+', 'shallot+'], steps: [
      { key: 'cutBeef', n: 'IRIS DAGING', v: LEFT, spot: 'beef', text: 'TARUH DAGING DI TALENAN' },
      { key: 'cutShallot', n: 'IRIS BAWANG', v: LEFT, spot: 'shallot', text: 'TARUH BAWANG DI TALENAN' },
      { key: 'fill', n: 'ISI AIR PANCI', v: RIGHT, spot: 'sink', text: 'ISI PANCI DI WASTAFEL SAMPAI PENUH' },
      { key: 'potBeef', n: 'DAGING KE PANCI', v: LEFT, spot: 'board', text: 'BAWA IRISAN DAGING KE PANCI' },
      { key: 'potShallot', n: 'BAWANG KE PANCI', v: LEFT, spot: 'board', text: 'BAWA IRISAN BAWANG KE PANCI' },
      { key: 'boil', n: 'DIDIHKAN', v: RIGHT, spot: 'knobR', text: 'NYALAKAN API KANAN, BAHAN BARU MATANG DI AIR PANAS' },
      { key: 'potSalt', n: 'TABUR GARAM', v: RIGHT, spot: 'salt', text: 'TABUR GARAM DI ATAS PANCI, AGAR KUAH BERASA' },
      { key: 'simmer', n: 'REBUS', v: RIGHT, spot: 'pot', text: 'TUNGGU KUAH MATANG' },
      { key: 'bowlOut', n: 'SIAPKAN MANGKUK', v: RIGHT, spot: 'bowls', text: 'TARUH MANGKUK DI ALAS PIRING' },
      { key: 'ladled', n: 'CIDUK KUAH', v: RIGHT, spot: 'ladle', text: 'CIDUK KUAH, TUANG KE MANGKUK SAMPAI ZONA KUNING' },
      { key: 'served', n: 'SAJIKAN', v: RIGHT, spot: 'mat', text: 'BAWA MANGKUK KE TEMPAT SAJI' },
    ],
  },
  soto: {
    name: 'SOTO DAGING', note: 'KUAH REMPAH PEDAS', wok: [], soup: ['beef+', 'bumbu'], steps: [
      { key: 'cutBeef', n: 'IRIS DAGING', v: LEFT, spot: 'beef', text: 'TARUH DAGING DI TALENAN' },
      { key: 'cutChili', n: 'IRIS CABAI', v: LEFT, spot: 'chili', text: 'TARUH CABAI DI TALENAN' },
      { key: 'cutShallot', n: 'IRIS BAWANG', v: LEFT, spot: 'shallot', text: 'TARUH BAWANG DI TALENAN' },
      { key: 'toCobek', n: 'KE COBEK', v: LEFT, spot: 'board', text: 'PINDAHKAN CABAI DAN BAWANG KE COBEK' },
      { key: 'ground', n: 'ULEK BUMBU', v: LEFT, spot: 'cobek', text: 'PEGANG ULEKAN, GOSOK DI COBEK' },
      { key: 'fill', n: 'ISI AIR PANCI', v: RIGHT, spot: 'sink', text: 'ISI PANCI DI WASTAFEL SAMPAI PENUH' },
      { key: 'potBeef', n: 'DAGING KE PANCI', v: LEFT, spot: 'board', text: 'BAWA IRISAN DAGING KE PANCI' },
      { key: 'potBumbu', n: 'BUMBU KE PANCI', v: LEFT, spot: 'cobek', text: 'BAWA BUMBU DARI COBEK KE PANCI' },
      { key: 'boil', n: 'DIDIHKAN', v: RIGHT, spot: 'knobR', text: 'NYALAKAN API KANAN, BAHAN BARU MATANG DI AIR PANAS' },
      { key: 'potSalt', n: 'TABUR GARAM', v: RIGHT, spot: 'salt', text: 'TABUR GARAM DI ATAS PANCI, AGAR KUAH BERASA' },
      { key: 'simmer', n: 'REBUS', v: RIGHT, spot: 'pot', text: 'TUNGGU KUAH MATANG' },
      { key: 'bowlOut', n: 'SIAPKAN MANGKUK', v: RIGHT, spot: 'bowls', text: 'TARUH MANGKUK DI ALAS PIRING' },
      { key: 'ladled', n: 'CIDUK KUAH', v: RIGHT, spot: 'ladle', text: 'CIDUK KUAH, TUANG KE MANGKUK SAMPAI ZONA KUNING' },
      { key: 'served', n: 'SAJIKAN', v: RIGHT, spot: 'mat', text: 'BAWA MANGKUK KE TEMPAT SAJI' },
    ],
  },
};
const BOOK_ROWS = Object.keys(RECIPES).map((id, i) => ({ id, x: 196, y: 106 + i * 26, w: 248, h: 24 }));

const closeness = (value, low, high) => {
  const miss = value < low ? low - value : value > high ? value - high : 0;
  return Math.max(0.25, 1 - miss / 0.35);
};
const average = list => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 1);

function createShop(onExit) {
  const outsideGlow = layer(640, 360, () => {}), outsideWet = layer(640, 360, () => {});
  const outside = layer(640, 360, g => paintOutside(g, outsideGlow.getContext('2d'), outsideWet.getContext('2d')));
  const leftOutside = layer(640, 200, paintLeftOutside);
  const LIGHTS = {
    [LEFT]: { lamps: [[190, 210], [440, 210]], extra: [] },
    [FRONT]: { lamps: [[214, 100], [424, 100]], extra: [[160, 335, 150, 0.42], [480, 335, 150, 0.42]] },
    [RIGHT]: { lamps: [[230, 200], [430, 200]], extra: [] },
  };
  // Lampu gantung depan: level 2 memakai lampu kuningan yang lebih tinggi supaya ruang makan terlihat.
  const frontLamps = lv => (lv >= 2 ? [[263, 50], [377, 50]] : [[214, 72], [424, 72]]);
  const makeRoom = (paint, v, lv = 1) => layer(640, 360, g => {
    paint(g); applyLight(g, v === FRONT ? frontLamps(lv).map(([x, y]) => [x, y + 28]) : LIGHTS[v].lamps, LIGHTS[v].extra);
    if (v === FRONT) frontLamps(lv).forEach(([x, y]) => (lv >= 2 ? pendantBrass : pendant)(g, x, y));
  });
  const rooms = { [LEFT]: makeRoom(paintLeftRoom, LEFT), [FRONT]: makeRoom(paintFrontRoom, FRONT), [RIGHT]: makeRoom(paintRightRoom, RIGHT) };
  // Keran dari ruangan yang sudah diberi cahaya, digambar lagi di depan lap yang tergantung di belakangnya.
  const diningBack = layer(640, 360, paintDiningBack), diningTables = layer(640, 360, paintDiningTables);
  const makeTap = () => layer(640, 360, g => { paintTap(g); g.globalCompositeOperation = 'source-in'; g.drawImage(rooms[RIGHT], 0, 0); });
  let tapFront = makeTap(), frontGlow = glowLayer([[214, 84, 88], [424, 84, 88]]), builtLevel = 1;
  const hoodGlow = glowLayer([[314, 128, 112]]);
  const ambient = createAmbient(rooms, outside, () => ({ world: s.world, riceLid: s.riceLid, away, view: s.view }));
  const outsideLights = World.extractLights(outside), leftLights = World.extractLights(leftOutside);
  const jarSprites = Object.fromEntries(SPICES.map(sp => [sp.id, makeSprite(30, 40, 15, 22, g => paintSpiceJar(g, sp, 15, 34))]));
  const storeArt = {
    cold: layer(STORE_PANEL.w, STORE_PANEL.h, paintFreezerSlotsPanel), fresh: layer(STORE_PANEL.w, STORE_PANEL.h, paintBoxPanel),
    spiceA: layer(STORE_PANEL.w, STORE_PANEL.h, g => paintSpiceSlotsPanel(g)), spiceB: layer(STORE_PANEL.w, STORE_PANEL.h, g => paintBoxPanel(g)),
  };
  // Ruangan dibangun ulang saat level toko berubah (renovasi) atau save level lain dimuat.
  let builtKey = '';
  const roomKey = () => { const gr = gear(), d = decorNow(); return storageLevel() + '|' + ['blender', 'nampanL', 'tepung', 'sagu', 'roti'].map(k => (gr[k] ? 1 : 0)).join('') + '|' + JSON.stringify(d.slots); };
  // Ruangan dibangun ulang saat barang yang tergambar di ruangan berubah (blender, nampan, hiasan).
  function ensureRooms() {
    if (roomKey() === builtKey) return;
    rebuildRooms();
    if (typeof Sound !== 'undefined' && Sound.setRadioPresent) Sound.setRadioPresent(!!decorSlotOf(decorNow(), 'radio'));
  }
  function rebuildRooms() {
    const lv = storageLevel();
    builtLevel = lv; builtKey = roomKey();
    ROOM_STATE.gear = gear(); ROOM_STATE.decor = decorNow();
    rooms[LEFT] = makeRoom(paintLeftRoom, LEFT, lv);
    rooms[FRONT] = makeRoom(lv >= 2 ? paintFrontRoom2 : paintFrontRoom, FRONT, lv);
    rooms[RIGHT] = makeRoom(paintRightRoom, RIGHT, lv);
    // Gantungan depan digambar terpisah oleh ambient (bisa bergoyang), jadi dihapus dari ruangan.
    [[99, 53, 11, 82], [111, 53, 11, 82], [123, 53, 11, 82], [502, 55, 40, 44]].forEach(([x, y, w, h]) => rooms[FRONT].getContext('2d').clearRect(x, y, w, h));
    tapFront = makeTap();
    frontGlow = glowLayer(frontLamps(lv).map(([x, y]) => [x, y + 12, 88]));
    storeArt.fresh = layer(STORE_PANEL.w, STORE_PANEL.h, g => (lv >= 2 ? paintFreezerSlotsPanel(g, true) : paintBoxPanel(g)));
    storeArt.spiceB = layer(STORE_PANEL.w, STORE_PANEL.h, g => (lv >= 2 ? paintSpiceSlotsPanel(g) : paintBoxPanel(g)));
  }
  const utensilSprites = UTENSILS.map(u => makeSprite(18, 46, 9, 0, g => paintUtensil(u.type, g)));
  const sprites = Object.fromEntries(Object.entries(TOOL_DEFS).map(([id, t]) => [id, makeSprite(t.w, t.h, t.ax, t.ay, g => paintTool(id, g))]));
  sprites.knifeTop = makeSprite(14, 94, 7, 62, paintKnifeTop);
  ['cleaver', 'fillet', 'nakiri'].forEach(id => { sprites[id + 'Top'] = makeSprite(16, 94, 7, 62, g => paintKnifeHeld(id, g)); });
  const plateStacks = Array.from({ length: MAX_PLATES + 1 }, (_, n) => makeSprite(70, 64, 35, 50, g => paintPlateStack(g, n, 35, 50)));
  const bowlStacks = Array.from({ length: MAX_BOWLS + 1 }, (_, n) => makeSprite(60, 60, 30, 46, g => paintBowlStack(g, n, 30, 46)));
  sprites.spatulaHeld = makeSprite(80, 70, 18, 14, paintSpatulaHeld);
  sprites.ladleHeld = makeSprite(40, 64, 20, 28, paintLadleHeld);
  sprites.lapHeld = makeSprite(44, 34, 21, 16, g => paintFoldedCloth(g, CLOTH.lap));
  sprites.lap2Held = makeSprite(44, 34, 21, 16, g => paintFoldedCloth(g, CLOTH.lap2));
  sprites.lap3Held = makeSprite(44, 34, 21, 16, g => paintFoldedCloth(g, CLOTH.lap3));
  const foodSprites = Object.fromEntries(Object.entries(FOOD_SIZE).map(([type, [w, h]]) => {
    const W = w + 8, H = h + 12;
    return [type, { c: layer(W, H, c => { paintWhole(c, type, W >> 1, H >> 1); tintLayer(c, W, H); }), w: W, h: H }];
  }));
  const steam = [], bits = [];
  const cupOwnedBy = (gr, id) => (id < 3 ? id < gr.cups : id - 3 < gr.cupsL);
  const freshCups = (gr = GEAR_START) => CUP_HOMES.map(([x, y], id) => ({ kind: 'cup', id, v: CUP_V(id), x, y, powder: false, water: 0, spices: {} })).filter(c => cupOwnedBy(gr, c.id));
  const freshWorld = () => ({
    level: 1, pancing: false, potOwn: false, knives: {}, slots: {}, renovate: false, farmLots: [false, false, false], seeds: {}, farm: [0, 1, 2].map(() => Array(12).fill(null)), renoNews: false, loan: null, credit: { score: 0, history: [] },
    board: [], scores: [], cutNeat: [], cobek: { items: [], parts: [], ground: 0 }, wok: freshWok(), potHeat: 0, pot: { parts: [], level: 0, salt: 0, spices: {} }, ladle: 0, ladleKind: 'water',
    flameL: 0, flameR: 0, boiledOnce: false, potWasHot: false, potDry: false, riceOpen: false, spills: [], sink: [], tapOn: false, fan: false, sinkWater: 0, sinkDirt: 0, plug: false, guests: Array(10).fill(null), shopOpen: false, shutter: 0, stock: STARTER_STOCK(), stockV: 5, cash: [], tips: { count: 0, amount: 0 }, money: START_MONEY, moneyL: 0, moneyR: START_MONEY, dough: null, batterSpot: { v: LEFT, x: 228, y: 206 }, batter: freshBatter(), blender: freshBlender(), potWater: 0, potBroth: 0, potInSink: false, wokInSink: false, wokGrime: 0, potGrime: 0, stoveGrime: 0, blenderGrime: 0, cobekGrime: 0, bowlGrime: 0, things: freshCups(), gear: { ...GEAR_START }, decor: { own: [], slots: {} }, spoonLoaded: false, done: {},
  });
  const s = {
    view: FRONT, cam: 0, t: 0, spawn: 0, mouse: [320, 180], hand: null, tilt: 0, world: freshWorld(), recipe: null, book: false,
    made: 0, result: null, nudge: '', nudgeT: 0, edge: 0, edgeLock: false, pourT: 0, chopDip: 0, shake: 0, knob: null, stream: null,
    meter: null, pouredBowl: null, saveT: 0, savedText: '', savedFlash: 0, best: {}, confirmReset: 0, pouredCup: null, slide: null, samples: [], carryY: 0, downRun: 0, flying: {}, hoodLight: true, riceLid: 0, binLid: 0, store: null, storeShown: 'cold', storeK: 0, wash: 0, wokWash: 0, edgeDir: 0, edgeWait: 0.3, touch: false, radioTag: null, guestT: 6, unlocked: [...STARTER_RECIPES], buyArm: null, tut: 0, tutBase: 0, tutSeen: {}, guestSprites: {}, drawerK: [0, 0], drawerOpen: [false, false], mixTurn: 0, blending: false, flameTag: null, foam: 0, potFullT: 0, potFilling: false, potHold: 0, lapRub: 0, haze: 0, spatterT: 0, smokeT: 0, smokeWarned: false, fanSpin: 0, swing: UTENSILS.map(() => ({ a: 0, v: 0 })), pull: null, shutterGoal: null, clockPanel: false,
  };
  const BOOK_TABS = [];
  const BOOK_PREV = { x: 262, y: 262, w: 22, h: 12 }, BOOK_NEXT = { x: 356, y: 262, w: 22, h: 12 };
  const isOpen = id => s.unlocked.includes(id);
  const unlockCost = id => unlockPrice(id);
  // Buku resep di meja hanya berisi resep yang sudah dipelajari; resep baru dibeli di perpustakaan.
  const bookList = () => Object.keys(RECIPES).filter(isOpen);
  // Tutorial pembuka: tiap langkah selesai saat pemain benar-benar melakukannya.
  const TUT = [
    { t: 'PINDAH MEJA', a: 'KLIK PANAH DI TEPI LAYAR.', b: 'KIRI UNTUK MERACIK, KANAN UNTUK KOMPOR DAN WASTAFEL.' },
    { t: 'PEGANG DAN PINDAHKAN', a: 'TAHAN KLIK PADA GELAS, SERET KE TEMPAT LAIN,', b: 'LALU LEPAS. SEMUA BARANG DIPINDAH DENGAN CARA INI.' },
    { t: 'PELANGGAN PERTAMA', a: 'SEORANG PELANGGAN DATANG DAN PESAN KOPI.', b: 'KEMBALI KE MEJA DEPAN, LALU KLIK BUKU RESEP.' },
    { t: 'PILIH MENU', a: 'KLIK KOPI, SESUAI PESANAN PELANGGAN.', b: 'PESANAN TERTULIS DI GELEMBUNG DI ATAS PELANGGAN.' },
    { t: 'BUAT KOPI', a: 'IKUTI PANAH KUNING DAN TEKS DI BAWAH LAYAR.', b: 'SELESAIKAN KOPI SAMPAI DISAJIKAN.' },
    { t: 'TERIMA BAYARAN', a: 'SETELAH MINUM, PELANGGAN MEMBAYAR.', b: 'SERET UANG DI MEJA KE LACI KASIR.' },
    { t: 'PELANGGAN KEDUA', a: 'DIA PESAN NASI GORENG. BAHANNYA PERLU DIIRIS', b: 'DAN DIULEK. IKUTI PANAH, LALU SAJIKAN.' },
    { t: 'TERIMA BAYARAN', a: 'SERET UANG KE LACI KASIR LAGI.', b: 'PIRING KOTOR BISA DICUCI DI WASTAFEL, MEJA KANAN.' },
  ];
  const TUT_CARD = { x: 150, y: 20, w: 340, h: 48 };
  const TUT_SKIP = { x: 158, y: 53, w: 46, h: 12 };
  const tutNext = () => { const label = TUT[s.tut] && TUT[s.tut].next; if (!label) return null; const w = textW(label) + 14; return { x: TUT_CARD.x + TUT_CARD.w - w - 8, y: 53, w, h: 12 }; };
  // Pelanggan tutorial (papan tetap TUTUP): pelanggan pertama pesan kopi (langkah 2), pelanggan kedua pesan nasi goreng (langkah 6).
  // Tamu dan uangnya diberi tanda tut supaya langkah bayaran hanya menunggu mereka, bukan pelanggan asli di game yang sedang jalan.
  const tutLocked = () => s.tut < TUT_DONE && !!s.storyLock;
  // Lama makan: tamu tutorial dalam cerita pembuka makan 2x lebih cepat (kopi dan nasi goreng); tamu lain dan tutorial ulang tetap normal.
  const eatTime = p => (p && p.tut && tutLocked() ? EAT_TIME / 2 : EAT_TIME);
  const tutGuest = order => {
    const w = s.world, open = w.guests.map((p, i) => i).filter(i => i < seatCount() && !w.guests[i]);
    if (!open.length || !RECIPES[order]) return false;
    const seat = open[0];
    w.guests[seat] = { seed: Math.floor(Math.random() * 1e9), order, state: 'arrive', t: 0, stars: 0, pay: 0, tut: true };
    s.stockWarned = false; sfx('guestArrive', seat);
    return true;
  };
  const tutOrder = () => (s.tut >= 6 ? 'nasi' : 'kopi');
  const tutGo = n => { s.tut = n; if (tutLocked() && (n === 5 || n === 7)) s.tanteSay = n === 5 ? 'TANTE: KOPI PERTAMAMU. BAGUS, NAK!' : 'TANTE: NASI GORENG PERTAMAMU. TANTE BANGGA.'; if (n === 2 || n === 6) { s.tutBase = s.made; tutGuest(tutOrder()); } sfx('ticket'); };
  // Tutorial mini: tips singkat yang muncul sekali, tepat saat pemain pertama kali membutuhkannya.
  function miniTips() {
    if (s.tut < 4 || s.hand || s.nudgeT > 0 || s.book || s.result || !s.recipe) return;
    const act = nextAction(), tx = act && act.text;
    if (!tx) return;
    const tip = (key, text) => { if (s.tutSeen[key]) return false; s.tutSeen[key] = true; nudge(text); return true; };
    if (tx.startsWith('1/5 ')) tip('tipWater', 'ISI AIR: SERET KE WASTAFEL, BUKA KERAN, TUNGGU PENUH, TUTUP KERAN');
    else if (tx.startsWith('BUKA ') && tx.includes('DI BAWAH MEJA')) tip('tipStore', 'KLIK PINTU, LALU KLIK SLOT UNTUK MENGAMBIL BAHAN');
    else if (tx.includes('ZONA KUNING')) tip('tipZone', 'METER MUNCUL SAAT MENUANG, BERHENTI DI ZONA KUNING');
    else if (tx.includes('TALENAN PENUH')) tip('tipBoard', 'TARUH IRISAN DI DULANG KAYU UNTUK DIBAWA SEKALIGUS');
  }
  // Langkah bayaran selesai bila tamu tutorial sudah pergi dan uangnya sudah masuk laci (tidak ada di meja atau di tangan).
  const tutPaid = () => !s.world.guests.some(p => p && p.tut) && !s.world.cash.some(m => m.tut) && !(s.hand && s.hand.money !== undefined);
  // Petunjuk sekali setelah cerita pembuka: resep baru dibeli di perpustakaan, muncul saat uang sudah cukup untuk resep termurah.
  function libraryHint() {
    const w = s.world;
    if (w.libHint || s.tut < TUT_DONE || !(w.kisah && w.kisah.done) || s.hand || s.nudgeT > 0 || s.book || s.result) return;
    const prices = Object.keys(RECIPES).filter(id => !s.unlocked.includes(id)).map(id => unlockPrice(id));
    if (prices.length && w.money >= Math.min(...prices)) { w.libHint = true; nudge('UANG SUDAH CUKUP? RESEP BARU DIBELI DI PERPUSTAKAAN'); }
  }
  function updateTutorial() {
    miniTips(); libraryHint();
    // Semangat singkat dari Tante, menunggu nudge penilaian pelanggan selesai dulu.
    if (s.tanteSay && s.nudgeT <= 0 && !s.book && !s.result) { nudge(s.tanteSay); s.tanteSay = null; }
    if (s.tut >= TUT_DONE) return;
    s.tutSeen[s.view] = true;
    // Selama tutorial pelanggan, pastikan pelanggan yang dimaksud ada (misal setelah game dimuat ulang).
    if ((s.tut === 2 || s.tut === 3 || s.tut === 4 || s.tut === 6) && s.made === s.tutBase && !s.world.guests.some(p => p && p.order === tutOrder() && ['arrive', 'think', 'wait'].includes(p.state))) tutGuest(tutOrder());
    // Langkah pilih menu: harus kopi sesuai pesanan.
    if ((s.tut === 2 || s.tut === 3) && s.recipe && s.recipe !== 'kopi') { s.recipe = null; nudge('PESANAN INI KOPI, PILIH KOPI'); sfx('deny'); }
    if (s.tut === 0 && s.tutSeen[LEFT] && s.tutSeen[RIGHT]) tutGo(1);
    else if (s.tut === 1 && !s.hand && cups().some(cup => !atHome(cup))) tutGo(2);
    else if (s.tut === 2 && (s.book || s.recipe)) { s.bookPage = 0; tutGo(s.recipe ? 4 : 3); }
    else if (s.tut === 3) { if (s.recipe) tutGo(4); else if (!s.book) s.tut = 2; }
    else if ((s.tut === 4 || s.tut === 6) && s.made > s.tutBase) tutGo(s.tut + 1);
    else if (s.tut === 5 && tutPaid()) tutGo(6);
    else if (s.tut === 7 && tutPaid()) tutGo(8);
  }
  function tutTarget() {
    if (s.tut === 0) return { v: s.tutSeen[LEFT] ? RIGHT : LEFT };
    if (s.tut === 1) { const cup = cups().find(c => atHome(c)); return cup ? { v: cup.v, r: thingRect(cup) } : null; }
    if (s.tut === 2) return { v: FRONT, r: SPOTS[FRONT].book };
    return null;
  }
  function tutClick(x, y) {
    if (s.tut >= TUT_DONE || s.result) return false;
    if (!s.storyLock && inRect(TUT_SKIP, x, y)) { s.tut = TUT_DONE; sfx('uiClose'); return true; }
    const next = tutNext();
    if (next && inRect(next, x, y)) { tutGo(s.tut + 1); return true; }
    return false;
  }
  // Kartu "yang baru" setelah renovasi selesai.
  function drawRenoNews(g) {
    const x = 160, y = 100, w = 320, h = 150;
    g.globalAlpha = 0.5; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1;
    px(g, x + 4, y + 5, w, h, 'rgba(10,6,8,.5)'); px(g, x, y, w, h, '#2c1d13'); px(g, x + 2, y + 2, w - 4, h - 4, '#f4ead5');
    px(g, x + 2, y + 2, w - 4, 26, '#2f6b4f'); px(g, x + 2, y + 27, w - 4, 1, '#1f4a36');
    txtC(g, 'RENOVASI SELESAI!', 320, y + 9, '#fff6e2', 2);
    [['RUANG MAKAN', '3 MEJA, 6 KURSI. SERET MAKANAN KE MEJA PELANGGAN.'], ['PIRING KOTOR', 'PELANGGAN BISA DUDUK DI TEMPAT KOTOR. ANGKAT PIRINGNYA DULU.'], ['FREEZER 2', 'LEMARI KANAN MEJA RACIK, 16 SLOT TOTAL.'], ['SPICES 2', 'LEMARI KANAN BAWAH KOMPOR, 16 SLOT TOTAL.'], ['RAK SAUS', 'SEKARANG MUAT 6 BOTOL.']].forEach(([a, b], i) => {
      const ly = y + 38 + i * 19;
      if (a) { px(g, x + 14, ly + 1, 4, 4, '#e8b64c'); txt(g, a, x + 22, ly, '#5c2f28'); }
      txt(g, b, x + 22, ly + 8, '#7a5a42');
    });
    txtC(g, 'KLIK UNTUK MENUTUP', 320, y + h - 14, '#2f6b4f');
  }
  function drawTutorial(g) {
    if (s.tut >= TUT_DONE || s.result) return;
    const c = TUT[s.tut], r = TUT_CARD, [mx, my] = s.mouse, button = (b, label, main) => {
      const hot = inRect(b, mx, my);
      px(g, b.x, b.y, b.w, b.h, '#2c1d1b'); px(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, main ? (hot ? '#e8b64c' : '#587a6d') : hot ? '#d9b77a' : '#e6d9bd');
      txtC(g, label, b.x + b.w / 2, b.y + 4, main ? (hot ? '#2a1a17' : '#fff6e2') : '#5c2f28');
    };
    g.globalAlpha = 0.3; px(g, r.x + 3, r.y + 3, r.w, r.h, '#120d14'); g.globalAlpha = 1;
    px(g, r.x, r.y, r.w, r.h, '#2c1d1b'); px(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, '#efe3c8'); px(g, r.x + 2, r.y + 2, r.w - 4, 1, '#fff6e2');
    txt(g, c.t, r.x + 9, r.y + 7, '#8f3a2e');
    for (let i = 0; i < TUT_DONE; i++) px(g, r.x + r.w - 12 - (TUT_DONE - 1 - i) * 7, r.y + 8, 5, 3, i < s.tut ? '#587a6d' : i === s.tut ? '#c9772f' : '#cdbd9d');
    txt(g, c.a, r.x + 9, r.y + 17, '#3a2822'); txt(g, c.b, r.x + 9, r.y + 25, '#3a2822');
    if (!s.storyLock) button(TUT_SKIP, 'LEWATI', false);
    const next = tutNext(); if (next) button(next, c.next, true);
  }
  const TUT_REPLAY = { x: 180, y: 79, w: 54, h: 13 };

  const bookPages = () => Math.max(1, Math.ceil(bookList().length / 6));
  const bookRows = () => bookList().slice((s.bookPage || 0) * 6, (s.bookPage || 0) * 6 + 6).map((id, i) => ({ id, x: 196, y: 106 + i * 26, w: 248, h: 24 }));
  const turnLeft = { x: 0, y: 140, w: 26, h: 80 }, turnRight = { x: 614, y: 140, w: 26, h: 80 };
  const turn = d => { const v = Math.max(LEFT, Math.min(RIGHT, s.view + d)); if (v !== s.view) { s.view = v; s.pourT = 0; closeStore(0.05); sfx('turnView', d); } };
  // Menutup lemari/kulkas/freezer yang sedang terbuka, dengan bunyi pintunya.
  function closeStore(delay = 0) {
    if (!s.store) return;
    const doors = typeof STORE_DOOR_SOUND !== 'undefined' && STORE_DOOR_SOUND[s.store], name = doors ? doors[1] : 'cabinetClose';
    s.store = null;
    if (delay > 0) setTimeout(() => sfx(name), delay * 1000); else sfx(name);
  }
  const holding = id => !!s.hand && s.hand.tool === id;
  // Panci dan tiga pisau khusus dibeli di Toko Alat (Pasar Besar). Pisau koki awal selalu ada.
  const potOwned = () => s.world.potOwn === true;
  // Bejana air panas: teko dari awal, diganti panci setelah panci dibeli.
  const VN = () => (s.world.potOwn === true ? 'PANCI' : 'TEKO');
  const knifeOwned = id => id === 'knife' || !!(s.world.knives && s.world.knives[id] === true);
  const needsPot = id => !!RECIPES[id] && !!RECIPES[id].soup; // kopi dan teh cukup pakai teko (tersedia dari awal)
  const overPotSpot = (x, y) => inRect(SPOTS[RIGHT].pot, x, y);
  const NO_POT_TEXT = 'BELUM PUNYA PANCI, BELI DI TOKO ALAT PASAR BESAR';
  // Alat yang belum dimiliki untuk sebuah resep: panci (Toko Alat), blender dan mangkuk (Toko Perabot).
  const needsBlender = id => !!RECIPES[id] && (RECIPES[id].steps || []).some(st => st.spot === 'blender');
  // Alat tiap resep dibaca dari langkah-langkahnya, jadi resep baru otomatis ikut aturan yang sama.
  const stepKeys = id => (RECIPES[id] ? RECIPES[id].steps || [] : []).map(st => st.key);
  const needsPin = id => !!RECIPES[id] && ((RECIPES[id].steps || []).some(st => st.spot === 'pin') || stepKeys(id).some(k => k.startsWith('mk:')));
  const needsBowl = id => !!RECIPES[id] && (!!RECIPES[id].soup || stepKeys(id).some(k => k === 'mBowl' || k === 'bowlOut'));
  const gearMissing = id => {
    if (needsPot(id) && !potOwned()) return 'PANCI';
    if (needsBlender(id) && !blenderOwn()) return 'BLENDER';
    if (needsBowl(id) && !gear().bowls) return 'MANGKUK';
    if (RECIPES[id] && stepKeys(id).includes('plateOut') && !gear().plates) return 'PIRING';
    if (RECIPES[id] && (RECIPES[id].drink || stepKeys(id).includes('cup')) && !gear().cups) return 'GELAS';
    const need = RECIPES[id] ? needsOf(id) : {}, gr = gear();
    if (need.tepung && !gr.tepung) return 'KARUNG TEPUNG';
    if (need.sagu && !gr.sagu) return 'KARUNG SAGU';
    if (need.roti && !gr.roti) return 'TOPLES TEPUNG ROTI';
    if (needsPin(id) && !gr.pin) return 'PENGGILING';
    return null;
  };
  // Bahan pertama yang stoknya kurang untuk resep ini (resep dikunci di buku selama ada yang habis).
  const lackText = id => { const e = Object.entries(needsOf(id)).find(([k, n]) => stockOf(k) < n); if (!e) return null; const k = e[0]; return (k.startsWith('sp:') ? (SPICE_BY_ID[k.slice(3)] || {}).name : STOCK_NAMES[k] || (typeof SAUCE_BY_ID !== 'undefined' && SAUCE_BY_ID[k] ? SAUCE_BY_ID[k].name : null)) || k.toUpperCase(); };
  const missingText = id => { const m = gearMissing(id); return m === 'PANCI' ? 'BUTUH PANCI, BELI DI TOKO ALAT PASAR BESAR' : m ? 'BUTUH ' + m + ', BELI DI TOKO PERABOT PASAR BESAR' : null; };
  const holdingKnife = () => !!s.hand && !!KNIVES[s.hand.tool];
  // Air panci yang sudah dipakai merebus bahan jadi keruh (kecampur kaldu dan bumbu).
  const potMurky = () => (s.world.potBroth || 0) > 0.15 && !s.world.pot.parts.length;
  const away = id => holding(id) || !!s.flying[id] || (id === 'wok' && s.world.wokInSink) || (id === 'pot' && s.world.potInSink);
  const nudge = text => { s.nudge = text; s.nudgeT = 1.8; };
  const toolHit = (id, x, y) => {
    const t = TOOL_DEFS[id], [hx, hy] = t.home;
    if (id === 'wok') return s.world.wokInSink ? inRect({ x: 28, y: 224, w: 118, h: 48 }, x, y) && !inRect(PLUG, x, y) : inRect(WOK_ZONE, x, y) || inRect(WOK_HANDLE, x, y);
    if (id === 'blender' || id === 'batterBowl') return false;
    if (id === 'pot') return (s.world.potInSink ? inRect({ x: 44, y: 226, w: 92, h: 46 }, x, y) && !inRect(PLUG, x, y) : overPotSpot(x, y));
    if (KNIVES[id]) return knifeOwned(id) && inRect(KNIVES[id].hit, x, y);
    if ((id === 'lap' && !gear().lapR) || (id === 'lap2' && !gear().lapL) || (id === 'pin' && !gear().pin)) return false;
    const pad = id === 'spoon' || id === 'pestle' ? 10 : 2;
    const lean = Math.sin(t.rest) * (t.ay / 2);
    return x >= hx + lean - t.w / 2 - pad && x <= hx + lean + t.w / 2 + pad && y >= hy - t.ay && y <= hy + (t.h - t.ay);
  };
  const itemBox = it => { const [w, h] = FOOD_SIZE[it.type]; return { x: it.x - w / 2 - 3, y: it.y - h / 2 - 5, w: w + 6, h: h + 10 }; };
  const isChopped = it => largestPiece(it).size <= PIECE_LIMIT[it.type];
  const foodOf = it => (it.coated ? 'coated' : it.battered ? it.type + (it.crumb ? '^' : '~') : isChopped(it) ? it.type + '+' : it.type);
  // Status tiap bahan: tingkat goreng dan rebus disimpan terpisah dan ikut ke mana pun bahan dipindah.
  const cookOf = o => (o.item ? o.item.cook : o.cook) || null;
  const cookVal = (o, how) => (cookOf(o) || {})[how] || 0;
  const setCook = (o, how, value) => {
    const host = o.item || o;
    host.cook = host.cook || { goreng: 0, rebus: 0 };
    host.cook[how] = Math.max(0, Math.min(1, value));
  };
  const bumbuStyle = parts => { const part = (parts || []).find(p => p.food === 'bumbu'); return part && part.cook ? part.cook.style || null : null; };
  const bumbuCook = style => ({ goreng: 0, rebus: 0, style });
  const entryFood = o => (o.item ? foodOf(o.item) : o.food);
  const foodLabel = o => FOOD_LABEL[entryFood(o)] || 'BAHAN';
  const statusOf = o => {
    const f = entryFood(o), how = cookVal(o, 'rebus') > cookVal(o, 'goreng') ? 'rebus' : 'goreng', v = cookVal(o, how);
    if (v > COOK_GOLD[1]) return { text: 'KELAMAAN', tone: 'over' };
    if (v >= COOK_GOLD[0]) return { text: how === 'rebus' ? 'DIREBUS' : 'DIGORENG', tone: 'done' };
    if (v > 0.02) return { text: 'SETENGAH', tone: 'half' };
    return { text: o.beaten ? 'DIKOCOK' : o.cracked ? 'DIPECAH' : o.item && o.item.crumb ? 'BERPANIR' : o.item && o.item.sagu ? 'TEPUNG SAGU' : f === 'coated' || f.endsWith('~') ? 'BERTEPUNG' : f === 'bumbu' ? (cookOf(o) && cookOf(o).style === 'halus' ? 'DIHALUSKAN' : 'DIULEK') : f === 'rice' ? 'BELUM GORENG' : f.endsWith('+') ? 'DIIRIS' : 'MENTAH', tone: 'raw' };
  };
  const entryText = o => foodLabel(o) + ' - ' + statusOf(o).text;
  const newPart = (food, item, cook) => { const part = { food, item: item || null }; if (!item && cook) part.cook = cook; return part; };
  const handFrom = part => ({ beaten: part.beaten, cracked: part.cracked, food: part.food, item: part.item || undefined, cuts: part.item ? part.item.cuts : undefined, cook: part.item ? undefined : part.cook });
  const withCookTint = (g, o, paint) => {
    const how = cookVal(o, 'rebus') > cookVal(o, 'goreng') ? 'rebus' : 'goreng', v = cookVal(o, how);
    if (v < COOK_GOLD[0]) { paint(); return; }
    g.save(); g.filter = how === 'rebus' ? 'saturate(.55) brightness(1.08)' : 'sepia(.7) saturate(1.3) brightness(.78)'; paint(); g.restore();
  };
  const burst = (x, y, colors, n = 6, up = 40) => {
    for (let i = 0; i < n; i++) bits.push({ v: s.view, x, y, vx: (Math.random() - 0.5) * 50, vy: -Math.random() * up, g: 170, life: 0.45 + Math.random() * 0.3, c: colors[i % colors.length] });
  };
  const wokAllCooked = wok => wok.parts.length > 0 && wok.parts.every(p => cookVal(p, 'goreng') >= COOK_GOLD[0]);
  function cookWokParts(dt, rate) {
    const wok = s.world.wok;
    if (!wok.parts.length) { wok.level = 0; return; }
    const pieceLevel = wok.pieces.length ? average(wok.pieces.map(p => (p.a + p.b) / 2)) : 0;
    const fresh = wok.pieces.length ? 1 : wok.patches.filter(age => age < 1.1).length / wok.patches.length;
    const gain = (dt * rate * Math.max(0.12, fresh)) / 6.5;
    wok.parts.forEach(part => {
      if (part.food === 'coated' && wok.pieces.length) setCook(part, 'goreng', pieceLevel);
      else if (gain > 0) setCook(part, 'goreng', cookVal(part, 'goreng') + gain);
    });
    wok.level = average(wok.parts.map(part => cookVal(part, 'goreng')));
  }
  const dishId = wok => {
    const need = s.recipe ? RECIPES[s.recipe].wok : [];
    if (need.length && need.every(f => wok.items.includes(f))) return s.recipe;
    if (wok.items.includes('kulit') && wok.items.includes('egg')) return 'martabak';
    if (wok.items.includes('mie')) return 'mie';
    if (wok.items.some(f => f.endsWith('^'))) return 'krispi';
    if (wok.items.some(f => f.endsWith('~'))) return 'gorengan';
    if (wok.items.includes('coated')) return 'pisang';
    if (wok.items.includes('beef+')) return 'daging';
    if (wok.items.includes('rice')) return 'nasi';
    if (wok.items.length === 1 && wok.items[0] === 'egg') return 'telur';
    return 'tumis';
  };
  const wokPosition = () => {
    const offset = s.hand && s.hand.offset ? s.hand.offset : [0, 0];
    return [s.mouse[0] + offset[0], s.mouse[1] + offset[1]];
  };
  const wokNearBurner = () => {
    const [x, y] = wokPosition();
    return Math.abs(x - TOOL_DEFS.wok.home[0]) < 44 && Math.abs(y - TOOL_DEFS.wok.home[1]) < 34;
  };

  const overWokForSalt = (x, y) => inRect({ x: WOK_ZONE.x, y: WOK_ZONE.y - 52, w: WOK_ZONE.w, h: WOK_ZONE.h + 52 }, x, y);
  const overPotForSalt = (x, y) => potOwned() && inRect({ x: 344, y: 120, w: 76, h: 130 }, x, y);
  const saltY = y => y + (Math.min(y, overPotForSalt(s.mouse[0], y) ? 166 : 224) - y) * Math.min(1, -s.tilt / Math.PI);

  // Mangkuk marinasi (adobo): mangkuk bersih di meja yang bisa diisi daging, saus, garam, dan lada.
  const bowlUnder = (x, y, reach = 26) => s.world.things.filter(t => t.kind === 'bowl' && !t.dirty && !t.dish && t.v === s.view && Math.abs(x - t.x) < reach && y > t.y - 70 && y < t.y + 12).sort((p, q) => Math.abs(x - p.x) - Math.abs(x - q.x))[0];
  const marBowl = meat => {
    const ok = t => !!t && t.kind === 'bowl' && !t.dirty && !t.dish && (t.parts || []).some(p => p.food === meat), held = s.hand && s.hand.bowl;
    return s.world.things.find(ok) || (ok(held) ? held : undefined);
  };
  const isMarinade = t => (t.salt || 0) > 0.02 || spiceEntries(t.spices).length > 0;

  function jarTarget(x, y) {
    const w = s.world;
    const near = w.things.filter(t => t.v === s.view && ['cup', 'plate', 'bowl'].includes(t.kind) && Math.abs(x - t.x) < 26 && y > t.y - 70 && y < t.y + 12).sort((a, b) => b.y - a.y)[0];
    if (near) {
      const cup = near.kind === 'cup';
      return { host: near, x: near.x, y: cup ? near.y - 16 : near.y - 3, ready: cup ? !cupDirty(near) : plateCount(near) > 0, empty: cup ? 'GELAS KOTOR, CUCI DULU' : near.kind === 'bowl' ? 'MANGKUK MASIH KOSONG' : 'PIRING MASIH KOSONG' };
    }
    if (s.view === LEFT && blenderOwn() && inRect({ x: 392, y: 86, w: 46, h: 140 }, x, y)) return { host: w.blender, x: 414, y: 142, ready: w.blender.parts.length > 0 || !!w.blender.result, empty: 'MASUKKAN BAHAN KE BLENDER DULU' };
    if (s.view !== RIGHT) return null;
    if (!w.wokInSink && overWokForSalt(x, y)) return { host: w.wok, x: 262, y: 246, ready: w.wok.items.length > 0, empty: 'MASUKKAN BAHAN KE WAJAN DULU' };
    if (!w.potInSink && overPotForSalt(x, y)) return { host: w.pot, x: POT.x, y: POT.top + 3, ready: w.pot.parts.length > 0, empty: 'MASUKKAN BAHAN KE PANCI DULU' };
    return null;
  }
  const jarY = y => {
    const spot = jarTarget(s.mouse[0], y);
    return spot ? y + (Math.min(y, spot.y - 34) - y) * Math.min(1, -s.tilt / Math.PI) : y;
  };
  const cups = () => s.world.things.filter(t => t.kind === 'cup');
  const atHome = cup => CUP_HOMES[cup.id][0] === cup.x && CUP_HOMES[cup.id][1] === cup.y && cup.v === CUP_V(cup.id);
  const cupGoHome = cup => { cup.v = CUP_V(cup.id); [cup.x, cup.y] = CUP_HOMES[cup.id]; };
  // Barang yang dimiliki (Toko Perabot). Save lama tanpa data dianggap punya semua seperti dulu.
  const gear = () => s.world.gear || GEAR_OLD;
  const decorNow = () => s.world.decor || DECOR_OLD;
  const blenderOwn = () => !!gear().blender;
  const spotOwned = k => (k === 'blender' ? blenderOwn() : k === 'flour' ? !!gear().tepung : k === 'sagu' || k === 'roti' || k === 'pin' ? !!gear()[k] : k === 'crumb' ? !!gear().roti : true);
  // Radio dan jam meja bisa dipindah lewat EDIT WARUNG, jadi area ketuknya mengikuti slot (null = belum dipasang).
  const clockRect = () => { const sl = decorSlotOf(decorNow(), 'jamMeja'); return sl ? { x: sl.cx - 21, y: sl.by - 54, w: 41, h: 51 } : null; };
  const calRect = () => { const sl = decorSlotOf(decorNow(), 'kalenderMeja'); return sl ? { x: sl.cx - 24, y: sl.by - 42, w: 48, h: 42 } : null; };
  const tipSlot = () => decorSlotOf(decorNow(), 'toplesTip');
  const tipRect = () => { const sl = tipSlot(); return sl ? { x: TipJar.HIT.x + sl.cx - 452, y: TipJar.HIT.y + sl.by - 209, w: TipJar.HIT.w, h: TipJar.HIT.h } : null; };
  const radioRect = () => { const sl = decorSlotOf(decorNow(), 'radio'); return sl ? { x: sl.cx - 24, y: sl.by - 34, w: 50, h: 36 } : null; };
  const inServe = t => t.v === FRONT && inRect(SERVE_ZONE, t.x, t.y - 4);
  // Isi gelas: air saja tetap bening, baru jadi kopi kalau ada bubuknya.
  const CUP_SINK = [[58, 258], [84, 263], [108, 256], [46, 250], [96, 251], [124, 264]];
  const cupDirty = cup => !!cup.dirty && cup.water <= 0 && !cup.powder;
  // Aturan kotor: air bersih dan bahan utuh tidak mengotori, sisa makanan dan minuman mengotori.
  const cupHasResidue = cup => !!(cup.powder || (cup.juice && cup.water > 0) || spiceEntries(cup.spices).length);
  const cupServable = cup => cup.water >= 0.6 && !!(cup.powder || cup.juice);
  const partLeavesMess = p => {
    const food = entryFood(p);
    if (p.cracked || p.beaten || cookVal(p, 'goreng') > 0.02 || cookVal(p, 'rebus') > 0.02) return true;
    if (p.item && p.item.cuts && p.item.cuts.length) return true;
    return food !== 'egg' && !FOOD_SIZE[food];
  };
  const holderMessy = t => !!t.dish || (t.fill || 0) > 0 || (t.sides || []).length > 0 || spiceEntries(t.spices).length > 0 || (t.parts || []).some(partLeavesMess);
  const cupToSink = cup => { cup.v = RIGHT; [cup.x, cup.y] = CUP_SINK[cup.id]; cup.water = 0; cup.powder = false; cup.spices = {}; cup.juice = null; cup.dirty = true; cup.used = false; };
  // Buang isi gelas ke wastafel: air bersih tidak mengotori, sisa kopi/jus/bumbu membuat gelas perlu dicuci.
  function dumpCup(cup) {
    const messy = cupHasResidue(cup) || cup.used;
    cup.water = 0; cup.powder = false; cup.spices = {}; cup.juice = null; cup.used = false; cup.cold = false;
    if (messy) cup.dirty = true;
    return messy;
  }
  const isKopi = cup => cup.powder && cup.water >= 0.6 && !cup.cold;
  // Gelas seduhan: powder true = kopi, 'teh' = daun teh.
  const brewId = cup => (cup.powder === 'teh' ? 'teh' : 'kopi');
  const isBrewOf = (cup, id) => isKopi(cup) && brewId(cup) === id;
  // Gelas yang dipegang di bawah keran menampung air dingin.
  const cupUnderTap = () => s.view === RIGHT && s.world.tapOn && !!s.hand && s.hand.food === 'cup' && Math.abs(s.mouse[0] - 111) < 22 && s.mouse[1] >= 214 && s.mouse[1] <= 262;
  const cupFill = cup => (cup.juice && cup.water > 0 ? cup.juice.c : cup.powder === 'teh'
    ? (cup.water >= 0.6 ? '#9a5a1e' : cup.water > 0 ? '#6b4a22' : '#4a3a1e')
    : cup.powder
    ? (cup.water >= 0.6 ? '#2a1a17' : cup.water > 0 ? '#5f4032' : '#5a3a2d')
    : (cup.water >= 0.6 ? '#b9d8dc' : cup.water > 0 ? '#8fb4ba' : null));
  // Tumpukan piring: piring kosong bisa ditumpuk. Hanya piring paling atas yang ada di w.things; piring di bawahnya
  // disimpan di t.below (paling bawah lebih dulu) dan tergambar 4 piksel lebih rendah per piring.
  const STACK_STEP = 4;
  const lowerOf = t => (t && t.below ? t.below.length : 0);
  const stackLift = t => lowerOf(t) * STACK_STEP;
  const stackSize = t => 1 + lowerOf(t);
  const stackBase = t => t.y + (t.kind === 'plate' ? stackLift(t) : 0);
  // Bagian bawah tumpukan (pinggiran piring-piring di bawah piring atas) = pegangan untuk mengangkat semuanya.
  const stackGrip = (t, x, y) => lowerOf(t) > 0 && y >= t.y + 5;
  const thingRect = t => {
    if (t.scale) { const r = thingRect({ ...t, scale: 0 }), k = t.scale; return { x: t.x + (r.x - t.x) * k, y: t.y + (r.y - t.y) * k, w: r.w * k, h: r.h * k }; }
    if (t.kind === 'cup') return { x: t.x - 12, y: t.y - 21, w: 28, h: 27 };
    if (t.kind === 'plate') return { x: t.x - 29, y: t.y - 13, w: 58, h: 25 + stackLift(t) };
    if (t.kind === 'tray') return { x: t.x - 32, y: t.y - 13, w: 64, h: 25 };
    if (t.kind === 'bowl') return { x: t.x - 24, y: t.y - 15, w: 48, h: 25 };
    if (t.item) { const b = itemBox(t.item); return { x: t.x - b.w / 2, y: t.y - b.h / 2, w: b.w, h: b.h }; }
    return { x: t.x - 17, y: t.y - 11, w: 34, h: 22 };
  };
  const thingName = t => {
    if (t.kind === 'cup') {
      if (t.juice && t.water > 0) return t.juice.name + (t.water < 0.6 ? ' SEDIKIT' : '');
      const top = spiceEntries(t.spices)[0], extra = top ? FLAVOR_BY_ID[top[0]].name : '';
      if (t.powder) { const B = t.powder === 'teh' ? 'TEH' : 'KOPI'; return t.water >= 0.6 ? (t.cold ? B + ' DINGIN' : B) + (extra ? ' ' + extra : '') : (t.water > 0 ? B + ' KENTAL' : B === 'TEH' ? 'GELAS ISI DAUN TEH' : 'GELAS ISI BUBUK') + (extra ? ' + ' + extra : ''); }
      if (t.water >= 0.6) return extra ? 'AIR ' + extra : t.cold ? 'AIR KERAN' : 'AIR PANAS';
      return (t.water > 0 ? 'AIR SEDIKIT' : t.dirty ? 'GELAS KOTOR' : 'GELAS') + (extra ? ' + ' + extra : '');
    }
    if (t.kind === 'tray') return trayName(t);
    if ((t.kind === 'plate' || t.kind === 'bowl') && t.dirty) return t.kind === 'plate' ? 'PIRING KOTOR' : 'MANGKUK KOTOR';
    if (t.kind === 'plate' || t.kind === 'bowl') { const taste = tasteText(t.spices); return plateName(t) + (taste ? ' - ' + taste : ''); }
    return entryText(t);
  };
  const blockedRects = v => (v === LEFT
    ? ['rice', 'cobek', 'bin', 'blender', 'flour', 'sagu', 'crumb', 'pin'].filter(spotOwned).map(k => SPOTS[LEFT][k])
    : v === FRONT ? [...['book', 'caddy', 'tin'].map(k => SPOTS[FRONT][k]), { x: 536, y: 240, w: 62, h: 24 }, ...DecorArt.counterRects(decorNow())]
      : [{ x: 172, y: 206, w: 300, h: 84 }, { x: 150, y: 230, w: 22, h: 24 }, SPOTS[RIGHT].plates, BOWL_STACK, SPOTS[RIGHT].cups]);
  function freeSpot(v, x, y, self) {
    const area = COUNTER[v], w = s.world, lift = self && self.kind === 'plate' ? stackLift(self) : 0;
    y += lift;   // yang dicari tempat untuk alasnya; hasilnya dikembalikan sebagai posisi piring paling atas
    const clampX = n => Math.max(area.x, Math.min(area.x + area.w, n)), clampY = n => Math.max(area.y, Math.min(area.y + area.h, n));
    const wide = self === 'batterBowl' || (!!self && self.kind === 'tray'), padX = wide ? 34 : 6, padY = wide ? 14 : 4;
    const open = (px0, py0) => !blockedRects(v).some(r => inRect({ x: r.x - padX, y: r.y - padY, w: r.w + padX * 2, h: r.h + padY * 2 }, px0, py0))
      && !w.things.some(t => t !== self && t.v === v && Math.abs(t.x - px0) < (wide ? 48 : 25) && Math.abs(stackBase(t) - py0) < (wide ? 25 : 15))
      && (wide || v !== BATTER.v || !inRect({ x: BATTER_ZONE.x - 8, y: BATTER_ZONE.y - 6, w: BATTER_ZONE.w + 16, h: BATTER_ZONE.h + 12 }, px0, py0))
      && !(v === LEFT && w.board.some(b => Math.abs(b.x - px0) < 30 && Math.abs(b.y - py0) < 16));
    const startX = clampX(x), startY = clampY(y);
    if (open(startX, startY)) return [Math.round(startX), Math.round(startY - lift)];
    for (let radius = 6; radius <= 420; radius += 6) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, nx = clampX(startX + Math.cos(a) * radius), ny = clampY(startY + Math.sin(a) * radius * 0.45);
        if (open(nx, ny)) return [Math.round(nx), Math.round(ny - lift)];
      }
    }
    return [Math.round(startX), Math.round(startY - lift)];
  }
  function putThing(t, x, y, exact = false) {
    const w = s.world;
    t.v = s.view;
    const spot = exact ? [x, y] : freeSpot(s.view, x, y, t);
    t.x = spot[0]; t.y = spot[1];
    if (t.item) { t.item.x = t.x; t.item.y = t.y; }
    if (!w.things.includes(t)) w.things.push(t);
    return t;
  }
  const spotFree = (x, y, self) => !s.world.things.some(t => t !== self && t.v === s.view && Math.abs(t.x - x) < 20 && Math.abs(t.y - y) < 12);
  const plateCount = p => (p.dish ? 1 : 0) + (p.sides || []).length + (p.parts || []).length;
  const comboName = p => {
    const tokens = new Set([...(p.dish ? [p.dish.id] : []), ...(p.sides || [])]);
    (p.parts || []).forEach(part => {
      const fried = cookVal(part, 'goreng') >= COOK_GOLD[0];
      if (part.food === 'rice') tokens.add(fried ? 'nasi' : 'putih');
      if (part.food === 'bumbu') tokens.add('sambal');
      if (fried && part.food === 'egg') tokens.add('telur');
      if (fried && part.food === 'beef+') tokens.add('daging');
      if (fried && part.food === 'coated') tokens.add('pisang');
    });
    const match = COMBOS.find(([need]) => need.every(token => tokens.has(token)));
    return match ? match[1] : '';
  };
  const plateName = p => comboName(p) || (p.dish ? DISH_NAMES[p.dish.id] : plateCount(p) ? (p.kind === 'bowl' ? 'MANGKUK ISI ' : 'PIRING ISI ') + plateCount(p) : p.kind === 'bowl' ? 'MANGKUK' : 'PIRING');
  const trayAt = (x, y) => [...s.world.things].reverse().find(t => t.kind === 'tray' && t.v === s.view && inRect(thingRect(t), x, y));
  const traysLeft = () => Math.max(0, gear().trays - s.world.things.filter(t => t.kind === 'tray').length - (s.hand && s.hand.food === 'tray' ? 1 : 0));
  const trayName = t => (t.parts.length ? 'DULANG KAYU ' + t.parts.length + '/' + TRAY_MAX + ': ' + t.parts.map(p => foodLabel(p)).join(', ') : 'DULANG KAYU KOSONG');
  const plateAt = (x, y) => [...s.world.things].reverse().find(t => t.kind === 'plate' && t.v === s.view && inRect(thingRect(t), x, y));
  const containerAt = (x, y) => [...s.world.things].reverse().find(t => (t.kind === 'plate' || t.kind === 'bowl') && !t.dirty && t.v === s.view && inRect(thingRect(t), x, y));
  const bowls = () => s.world.things.filter(t => t.kind === 'bowl');
  const potNeeds = () => (s.recipe && RECIPES[s.recipe].soup) || null;
  const potFoods = () => s.world.pot.parts.map(p => p.food);
  const potAllCooked = () => s.world.pot.parts.length > 0 && s.world.pot.parts.every(p => cookVal(p, 'rebus') >= COOK_GOLD[0]);
  const soupId = () => { const need = potNeeds(), foods = potFoods(); if (need && need.every(f => foods.includes(f))) return s.recipe; if (foods.includes('beef+') && foods.includes('bumbu')) return 'soto'; return foods.includes('beef+') ? 'sup' : 'kuah'; };
  const inPlateCenter = (p, x, y) => ((x - p.x) / 17) ** 2 + ((y - p.y) / 7) ** 2 <= 1;
  const servablePlate = t => (t.kind === 'plate' && (t.dish || comboName(t))) || (t.kind === 'bowl' && t.dish && t.fill >= 0.6);
  function announcePlate(p) {
    const name = comboName(p);
    if (name && name !== p.lastName) {
      nudge('JADI ' + name + '!');
      sfx('combo');
      burst(p.x, p.y - 8, ['#ffe2a6', '#f5eddb', '#e8b64c'], 10, 44);
    }
    p.lastName = name;
  }
  function addToPlate(p, f, item, x, y, cook) {
    p.parts = p.parts || []; p.sides = p.sides || [];
    if (plateCount(p) >= MAX_COOK_PARTS) { nudge('PIRING PENUH, BAHAN DITARUH DI MEJA'); putThing({ kind: 'food', ...newPart(f, item, cook) }, x, y + 16); return; }
    p.parts.push(newPart(f, item, cook));
    if (p.kind === 'bowl' && f === 'egg' && !cook) { p.parts[p.parts.length - 1].cracked = true; sfx('eggCrack'); burst(p.x, p.y - 6, ['#fff8ea', '#e8a93c'], 5, 20); nudge('TELUR DIPECAH, BAWA MANGKUK KE WAJAN'); return; }
    sfx('foodPlate');
    announcePlate(p);
  }
  // Piring kayu: oval kayu dengan serat, bahan ditata di atasnya.
  function drawTray(g, t, x, y) {
    x = Math.round(x); y = Math.round(y);
    ell(g, x, y + 3, 31, 9, '#4a2f1c');
    ell(g, x, y + 1, 31, 9, '#8a5a34');
    ell(g, x, y, 29, 8, '#b98552');
    ell(g, x, y + 1, 24, 6, '#a5713f');
    for (let i = -2; i <= 2; i++) curve(g, x - 20, y + i * 2, x, y + i * 2 + (i % 2 ? 1 : -1), x + 20, y + i * 2, '#966336', 1);
    px(g, x - 18, y - 6, 14, 1, '#d9a66e');
    const slots = [[-12, -1], [10, -1], [-3, 3], [3, -4]];
    (t.parts || []).forEach((part, i) => {
      const [a, b] = slots[i % slots.length];
      g.save(); g.translate(x + a, y + b); g.scale(0.5, 0.5);
      withCookTint(g, part, () => { if (part.food === 'egg' && (part.cracked || part.beaten)) paintCrackedEgg(g, 0, 0, part.beaten); else drawFood(g, part.food, 0, 0); });
      g.restore();
    });
  }
  // Rak dinding berisi tumpukan piring kayu yang tersisa.
  function drawTrayRack(g) {
    const r = TRAY_RACK, n = traysLeft(), cx = r.x + r.w / 2, base = r.y + r.h - 8;
    g.globalAlpha = 0.25; px(g, r.x + 6, base + 4, r.w - 8, 5, '#160f18'); g.globalAlpha = 1;
    [r.x + 12, r.x + r.w - 16].forEach(bx => { px(g, bx, base + 2, 4, 9, '#3a2418'); px(g, bx + 1, base + 2, 2, 7, '#6b4631'); });
    px(g, r.x + 4, base, r.w - 8, 4, '#2c1d16'); px(g, r.x + 5, base, r.w - 10, 2, '#9a6a40'); px(g, r.x + 5, base, r.w - 10, 1, '#c89462');
    for (let i = 0; i < n; i++) {
      const yy = base - 3 - i * 4;
      ell(g, cx, yy + 1, 30, 5, '#4a2f1c'); ell(g, cx, yy, 30, 4, i % 2 ? '#a5713f' : '#b98552'); px(g, cx - 22, yy - 3, 16, 1, '#d9a66e');
    }
    if (!n) { g.globalAlpha = 0.6; txtC(g, 'KOSONG', cx, base - 8, '#4a2f22'); g.globalAlpha = 1; }
  }
  // Piring-piring di bawah lebih dulu (tiap satu 4 piksel lebih rendah), lalu piring paling atas beserta isinya.
  function drawPlateStack(g, p, x, y) {
    const n = lowerOf(p);
    for (let i = 0; i < n; i++) drawPlateFull(g, p.below[i], x, y + (n - i) * STACK_STEP);
    drawPlateFull(g, p, x, y);
  }
  function drawPlateFull(g, p, x, y) {
    if (p.kind === 'bowl') drawBowl(g, p, x, y, s.t); else plateArt(g, x, y, p.dish || null);
    let slot = p.dish ? 1 : 0;
    if (p.kind === 'bowl') y -= 6;
    (p.sides || []).forEach(id => { const [a, b] = PLATE_SLOTS[slot++ % 6]; drawDishBit(g, id, x + a, y + b); });
    (p.parts || []).forEach(part => {
      const [a, b] = PLATE_SLOTS[slot++ % 6];
      g.save(); g.translate(Math.round(x + a), Math.round(y + b)); g.scale(0.5, 0.5); withCookTint(g, part, () => { if (part.food === 'egg' && (part.cracked || part.beaten)) paintCrackedEgg(g, 0, 0, part.beaten); else drawFood(g, part.food, 0, 0); }); g.restore();
    });
    drawSpiceSpecks(g, p.spices, x, y - 2, p.kind === 'bowl' ? 12 : 16, p.kind === 'bowl' ? 2 : 4);
    if (p.kr > 0 && !p.dirty) Krupuk.drawSingle(g, p.krKind || 0, x + 9, y - (p.kind === 'bowl' ? 4 : 3), p.kind === 'bowl' ? -0.45 : -0.1, p.kr === 1);
    if (p.dirty) {
      scatter(g, x, p.kind === 'bowl' ? y - 1 : y, p.kind === 'bowl' ? 12 : 16, p.kind === 'bowl' ? 2 : 4, 16, ['#8a5a30', '#6d4a2c', '#b98a4e'], 6);
      g.globalAlpha = 0.5; curve(g, x - 10, y + 1, x, y - 3, x + 11, y, '#a87a4a', 1); g.globalAlpha = 1;
    }
  }

  const seatRect = i => (isTableSeat(i) ? { x: seatX(i) - 17, y: 44, w: 34, h: 66 } : { x: CUSTOMER_SEATS[i] - 44, y: 96, w: 88, h: 96 });
  const seatAt = (x, y) => { for (let i = 0; i < seatCount(); i++) if (inRect(seatRect(i), x, y)) return i; return -1; };
  const compactBubbles = () => seatCount() > 4;
  const tableCashRect = i => ({ x: seatX(i) + (i % 2 ? 2 : -18), y: TABLE_TOP - 6, w: 16, h: 10 });
  const guestPrice = id => dishPrice(id);
  const money = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const guestWants = id => s.world.guests.some(p => p && ['arrive', 'think', 'wait'].includes(p.state) && p.order === id);
  const drinkOf = t => (t.kind === 'cup' && t.juice && t.water >= 0.6 ? DRINK_BY_NAME[t.juice.name] || null : null);
  const dishIdOf = t => (t.kind === 'cup' ? (isKopi(t) ? brewId(t) : drinkOf(t)) : t.dish ? t.dish.id : null);
  const guestWantsThing = t => { const id = dishIdOf(t); return !!id && guestWants(id); };
  const bubbleRect = i => {
    // Level 2: gelembung ringkas (gambar + harga) supaya 10 pelanggan tidak saling menutupi.
    if (compactBubbles()) return isTableSeat(i) ? { x: Math.round(seatX(i) - 16), y: 47, w: 32, h: 21 } : { x: Math.round(seatX(i) - 18), y: 72, w: 36, h: 22 };
    const p = s.world.guests[i], name = p ? RECIPES[p.order].name : '', w = Math.max(44, textW(name) + 32);
    return { x: Math.round(CUSTOMER_SEATS[i] - w / 2), y: 72, w, h: 23 };
  };
  const cashAt = (x, y) => s.world.cash.find(m => inRect(isTableSeat(m.seat) ? tableCashRect(m.seat) : { x: CUSTOMER_SEATS[m.seat] + 24, y: 168, w: 34, h: 20 }, x, y));
  const drawerAt = (x, y) => CASH_DRAWERS.findIndex(d => inRect({ x: d.x, y: d.y - 16, w: d.w, h: d.h + 16 }, x, y));
  const pendingCash = () => s.world.cash.reduce((n, m) => n + m.amount, 0);
  // ===== Laci uang: satu laci, isinya dihitung per pecahan (0,5 sampai 100 LM) =====
  const TILL_D = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500];
  const TILL_COL = { 100000: ['#c4473e', '#f0a092'], 50000: ['#3f6fb0', '#9cc0ea'], 20000: ['#3f8a5c', '#9fd6aa'], 10000: ['#7a59a6', '#c9b2e6'], 5000: ['#a8763e', '#e8c58e'], 2000: ['#7c8590', '#c9d0d8'], 1000: ['#4f8f86', '#a9dcd2'], 500: ['#b08a3a', '#e8cf8a'] };
  const dLabel = d => String(d / 1000).replace('.', ',');
  const tillTotal = t => TILL_D.reduce((n, d) => n + d * (t[d] || 0), 0);
  const greedyNotes = amount => { const out = {}; let rem = Math.round(amount / 500) * 500; TILL_D.forEach(d => { const n = Math.floor(rem / d); if (n > 0) { out[d] = n; rem -= n * d; } }); return out; };
  // Uang lama dipecah campuran kecil dan besar supaya selalu ada kembalian.
  const mixedNotes = amount => {
    const out = {}; let rem = Math.round(amount / 500) * 500;
    TILL_D.forEach((d, i) => {
      if (i === TILL_D.length - 1) { if (rem > 0) out[d] = rem / d; rem = 0; return; }
      const n = rem >= d * 2 ? Math.ceil(Math.floor(rem / d) / 2) : 0;
      if (n) { out[d] = n; rem -= n * d; }
    });
    return out;
  };
  const syncMoney = w => { w.money = tillTotal(w.till); w.moneyL = w.money; w.moneyR = 0; };
  function ensureTill(w = s.world) {
    if (!w.till || typeof w.till !== 'object') w.till = mixedNotes(Number.isFinite(w.money) ? w.money : 0);
    TILL_D.forEach(d => { const v = w.till[d]; w.till[d] = Number.isInteger(v) && v > 0 ? v : 0; });
    syncMoney(w);
    return w.till;
  }
  function tillAddNotes(notes) { const w = s.world, t = ensureTill(); Object.entries(notes).forEach(([d, n]) => { t[d] = (t[d] || 0) + n; }); syncMoney(w); }
  const tillAdd = amount => tillAddNotes(mixedNotes(amount));
  // Bayar dari laci: ambil lembar terbesar dulu; kalau kurang pas, pecahkan satu lembar dan kembalikan sisanya ke laci.
  function tillSpend(total) {
    const w = s.world, t = ensureTill(); let rem = Math.round(total / 500) * 500;
    TILL_D.forEach(d => { const n = Math.min(t[d], Math.floor(rem / d)); t[d] -= n; rem -= n * d; });
    if (rem > 0) {
      const d = [...TILL_D].reverse().find(x => t[x] > 0 && x >= rem);
      if (d) { t[d]--; Object.entries(greedyNotes(d - rem)).forEach(([k, n]) => { t[k] += n; }); }
    }
    syncMoney(w);
  }
  // Bisakah laci memberi kembalian tepat sebesar amount?
  function canChange(t, amount) {
    const target = Math.round(amount / 500); if (target <= 0) return true;
    const reach = new Uint8Array(target + 1); reach[0] = 1;
    TILL_D.forEach(d => { const u = d / 500, c = Math.min(t[d] || 0, Math.floor(target / u)); for (let k = 0; k < c; k++) for (let v = target; v >= u; v--) if (reach[v - u]) reach[v] = 1; });
    return !!reach[target];
  }
  // Pelanggan membayar pas, atau lebih (satu lembar) hanya kalau laci punya kembalian yang pas.
  function tenderFor(owed) {
    const t = ensureTill(), exact = { total: owed, notes: greedyNotes(owed) };
    const options = TILL_D.filter(d => d >= owed + 500 && canChange(t, d - owed));
    if (!options.length || Math.random() > 0.30) return exact;
    const d = options[Math.min(options.length - 1, Math.floor(Math.random() * Math.random() * options.length * 1.6))];
    return { total: d, notes: { [d]: 1 } };
  }
  const changeGuest = () => s.world.guests.findIndex(p => p && p.state === 'pay' && p.collected);
  const trayOf = p => (p.tray = p.tray || {});
  const trayTotal = p => TILL_D.reduce((n, d) => n + d * (trayOf(p)[d] || 0), 0);
  function returnTray(p) { const t = ensureTill(); Object.entries(trayOf(p)).forEach(([d, n]) => { t[d] = (t[d] || 0) + n; }); p.tray = {}; syncMoney(s.world); }
  const CHG = { x: 150, y: 186, w: 340, h: 84 }, CHG_GO = { x: 158, y: 250, w: 110, h: 16 }, CHG_BACK = { x: 274, y: 250, w: 100, h: 16 };
  // Buku resep hanya terbuka kalau ketukan benar-benar di buku: bukan di panel kembalian, tumpukan uang, laci, atau barang di meja.
  const bookHit = (x, y) => inRect(SPOTS[FRONT].book, x, y) && !s.hand
    && !(changeGuest() >= 0 && inRect(CHG, x, y)) && !cashAt(x, y) && drawerAt(x, y) < 0
    && !s.world.things.some(t => t.v === FRONT && inRect(thingRect(t), x, y));
  // Kalender meja terbuka hanya kalau ketukan benar-benar di kalender (sama dengan aturan buku resep).
  const calHit = (x, y) => !!calRect() && inRect(calRect(), x, y) && !s.hand
    && !(changeGuest() >= 0 && inRect(CHG, x, y)) && !cashAt(x, y) && drawerAt(x, y) < 0
    && !s.world.things.some(t => t.v === FRONT && inRect(thingRect(t), x, y));
  const calInfo = () => ({ day: World.day, loan: s.world.loan, earned: World.earned, served: World.served });
  const trayChips = p => { const out = []; let x = CHG.x + 10; TILL_D.forEach(d => { const c = trayOf(p)[d] || 0; if (c) { out.push({ d, c, x, y: 222, w: 36, h: 20 }); x += 39; } }); return out; };
  const drawerComp = (d, i, inner) => { const roomW = (d.w - 20) / TILL_D.length; return { x: Math.round(d.x + 10 + i * roomW), y: d.y + 4, w: Math.round(roomW) - 4, h: Math.max(1, inner - 6) }; };
  // Uang pelanggan masuk laci; kalau ada kembalian, pelanggan menunggu kembalian dari laci.
  function depositPile(pile) {
    const w = s.world;
    tillAddNotes(pile.notes || greedyNotes(pile.amount));
    const cut = loanCut(pile.owed !== undefined ? pile.owed : pile.amount);
    if (cut) tillSpend(cut);
    const p = w.guests[pile.seat];
    if (pile.change > 0 && p && p.state === 'pay') {
      if (canChange(ensureTill(), pile.change)) {
        p.collected = true; p.change = pile.change; p.tray = {}; s.drawerOpen[0] = true;
        nudge('BERI KEMBALIAN ' + money(pile.change) + ' DARI LACI');
      } else { p.state = 'leave'; p.t = 0; p.collected = false; p.change = 0; nudge('KEMBALIAN TIDAK ADA, PELANGGAN MENGIKHLASKAN'); sfx('guestLeave', pile.seat); }
    }
    return cut;
  }
  // ===== Toples tip =====
  function dropTip(amount) {
    const t = s.world.tips;
    t.count = Math.min(TipJar.MAX, t.count + 1); t.amount += amount;
    s.tipPulse = 0.6; sfx('coinSlot'); saveGame();
  }
  // Tahan lalu seret ke laci uang; kalau dilepas di tempat lain, uang tetap di toples.
  function takeTips(x, y) {
    const t = s.world.tips;
    if (t.amount <= 0) { nudge('TOPLES TIP MASIH KOSONG'); sfx('softPlace'); return; }
    s.hand = { money: t.amount, pile: { amount: t.amount, owed: t.amount, notes: greedyNotes(t.amount) }, from: [x, y], jar: true, jarCount: t.count };
    sfx('coinsPick');
  }
  function drawTipJar(g) {
    const t = s.world.tips, k = s.tipPulse || 0, hop = k > 0.35 ? -1 : 0, sl = tipSlot();
    if (!sl) return;
    g.save(); g.translate(sl.cx - 452, sl.by - 209);
    TipJar.draw(g, t.count, hop);
    if (k > 0) {
      g.globalAlpha = Math.min(1, k * 2.4); const gx = TipJar.X + 16, gy = TipJar.Y + 8 + hop;
      px(g, gx, gy - 4, 1, 3, '#fff0b8'); px(g, gx - 2, gy - 2, 5, 1, '#fff0b8'); px(g, gx + 8, gy - 6, 1, 1, '#fff0b8'); px(g, gx - 8, gy - 5, 1, 1, '#ffe2a6'); g.globalAlpha = 1;
    }
    g.restore();
  }
  // ===== Toples kerupuk =====
  // Pelanggan yang makan (bukan minum) punya peluang ECON.krupukChance menambah kerupuk. Tiap kerupuk memakai ECON.krupukUse dari toples
  // (0,05 = 5%, jadi toples penuh habis setelah 20 kerupuk). Stok di s.world.stock.kerupuk (0 sampai 1), dibeli kembali di Toko Makmur.
  const krupukFill = () => Math.max(0, Math.min(1, s.world.stock.kerupuk || 0));
  const krupukPct = () => Math.round(krupukFill() * 100);
  const krupukFly = [];
  function krupukInfo() {
    const pct = krupukPct();
    nudge(pct > 0 ? 'TOPLES KERUPUK, SISA ' + pct + '%' : 'TOPLES KERUPUK HABIS, BELI LAGI DI TOKO MAKMUR');
    sfx(pct > 0 ? 'softPlace' : 'deny'); s.krPulse = 0.4;
  }
  // Pelanggan i mengambil satu kerupuk: toples berkurang, kerupuk terbang ke piringnya.
  function krupukTake(i) {
    const w = s.world, p = w.guests[i], item = w.things.find(q => q.atSeat === i && (q.kind === 'plate' || q.kind === 'bowl') && !q.dirty);
    if (!p || !item) return;
    if (krupukFill() < ECON.krupukUse - 1e-6) { if (!s.krEmpty) { s.krEmpty = true; nudge('PELANGGAN MENCARI KERUPUK, TOPLES HABIS. BELI DI TOKO MAKMUR'); } return; }
    w.stock.kerupuk = Math.max(0, krupukFill() - ECON.krupukUse); if (w.stock.kerupuk < 0.0005) w.stock.kerupuk = 0;
    const kind = Math.random() < 0.4 ? 1 : 0, sc = item.scale || 1;
    s.krPulse = 0.5; sfx('krupukTake');
    krupukFly.push({ seat: i, kind, t: 0, dur: 0.5 + Math.random() * 0.12, x0: Krupuk.MOUTH[0], y0: Krupuk.MOUTH[1], x1: item.x + 9 * sc, y1: item.y - 4 * sc, sc, spin: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2) });
    if (w.stock.kerupuk <= 0) { s.krEmpty = true; nudge('KERUPUK HABIS, BELI LAGI DI TOKO MAKMUR'); }
    saveGame();
  }
  function updateKrupuk(dt) {
    if (s.krPulse > 0) s.krPulse = Math.max(0, s.krPulse - dt);
    if (krupukFill() > 0) s.krEmpty = false;
    for (let n = krupukFly.length - 1; n >= 0; n--) {
      const f = krupukFly[n]; f.t += dt / f.dur;
      if (f.t < 1) continue;
      krupukFly.splice(n, 1);
      const p = s.world.guests[f.seat], item = s.world.things.find(q => q.atSeat === f.seat && (q.kind === 'plate' || q.kind === 'bowl') && !q.dirty);
      if (!p || !item) continue;
      item.kr = 2; item.krKind = f.kind; p.krBite = 1 + Math.random() * 1.6;
      sfx('foodPlate');
    }
  }
  // Kerupuk digigit dua kali: renyah, remah jatuh, separuh lalu habis.
  function krupukBite(i, p) {
    const item = s.world.things.find(q => q.atSeat === i && q.kr > 0);
    if (!item) { p.krBite = undefined; return; }
    item.kr--; sfx('krupukCrunch', i);
    for (let n = 0; n < 4; n++) bits.push({ v: FRONT, x: item.x + 9 * (item.scale || 1), y: item.y - 4 * (item.scale || 1), vx: (Math.random() - 0.5) * 30, vy: -Math.random() * 18, g: 170, life: 0.35 + Math.random() * 0.25, c: n % 2 ? '#f1e4be' : '#cf9a5e' });
    p.krBite = item.kr > 0 ? 1.6 + Math.random() * 2 : undefined;
  }
  function drawKrupukFlights(g) {
    krupukFly.forEach(f => {
      const k = Math.min(1, f.t), x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * (26 + Math.abs(f.x1 - f.x0) * 0.08);
      g.save(); g.translate(x, y); g.scale(1 + (f.sc - 1) * k, 1 + (f.sc - 1) * k); Krupuk.drawSingle(g, f.kind, 0, 0, f.spin * k); g.restore();
    });
  }
  function giveChange(i) {
    const p = s.world.guests[i];
    if (trayTotal(p) === 0) { nudge('AMBIL UANG KEMBALIAN DARI LACI DULU'); sfx('deny'); return; }
    if (trayTotal(p) === p.change) { p.tray = {}; p.state = 'leave'; p.t = 0; p.collected = false; p.change = 0; sfx('cashIn'); sfx('guestLeave', i); nudge('KEMBALIAN PAS, TERIMA KASIH!'); }
    else { returnTray(p); p.protest = 3; sfx('deny'); nudge('KEMBALIANNYA SALAH, PELANGGAN MINTA DIBETULKAN'); }
  }
  // ===== Hutang Koperasi Senja =====
  function closeLoan() {
    const w = s.world, L = w.loan, late = loanLateDays(L, World.day) > 0;
    w.credit.history.push({ day: L.start, amount: L.amount, total: L.amount + L.interest + loanFee(L, World.day), days: L.days, late });
    w.credit.history = w.credit.history.slice(-12);
    w.credit.score = Math.max(0, Math.min(5, w.credit.score + (late ? -1 : 1)));
    w.loan = null;
    return late;
  }
  // Telat 3 hari atau lebih: sebagian setoran laci langsung diambil koperasi.
  function loanCut(amount) {
    const L = s.world.loan;
    if (!L || (loanLateDays(L, World.day) < KOP.cutAfter && !(L.warn && World.day >= L.warn)) || amount <= 0) return 0;
    const cut = Math.min(Math.round(amount * KOP.cut), loanOwed(L, World.day));
    L.paid += cut;
    if (loanOwed(L, World.day) <= 0) closeLoan();
    return cut;
  }
  // Uang yang tertinggal di meja otomatis disetor ke laci (misalnya saat keluar warung).
  function sweepCash() {
    const w = s.world; let dep = 0;
    w.cash.forEach(m => { tillAddNotes(m.notes || greedyNotes(m.amount)); const cut = loanCut(m.owed !== undefined ? m.owed : m.amount); if (cut) tillSpend(cut); dep += m.amount - cut; });
    w.cash = [];
    // Pelanggan yang masih menunggu kembalian dibayar otomatis dari laci saat kita keluar.
    w.guests.forEach(p => { if (p && p.state === 'pay') { returnTray(p); const back = Math.min(p.change || 0, w.money); if (back) tillSpend(back); dep -= back; p.state = 'leave'; p.t = 0; p.collected = false; p.change = 0; } });
    return Math.max(0, dep);
  }
  function guestSprite(p) {
    if (!s.guestSprites[p.seed]) {
      const raw = customerSprite(p.look || randomLook(p.seed));
      s.guestSprites[p.seed] = layer(CHAR_W, CHAR_H, g => { g.drawImage(raw, 0, 0); tintLayer(g, CHAR_W, CHAR_H); });
    }
    return s.guestSprites[p.seed];
  }
  function drawGuests(g) {
    s.world.guests.forEach((p, i) => {
      if (!p || isTableSeat(i)) return;
      const k = p.state === 'arrive' ? 1 - Math.min(1, p.t / 0.7) : p.state === 'leave' ? Math.min(1, p.t / 0.7) : 0;
      const bob = p.state === 'eat' ? Math.round(Math.abs(Math.sin(s.t * 6 + i)) * 2) : Math.round(Math.sin(s.t * 1.4 + i * 2) * 0.6);
      g.drawImage(guestSprite(p), CUSTOMER_SEATS[i] - CHAR_W / 2, 100 + bob + Math.round(k * k * 84));
    });
  }
  // Ruang makan level 2: dinding, kursi, pelanggan meja, meja, lalu isi meja.
  function drawDining(g, back) {
    const w = s.world;
    if (back) { g.drawImage(diningBack, 0, 0); return; }
    w.guests.forEach((p, i) => {
      if (!p || !isTableSeat(i)) return;
      const k = p.state === 'arrive' ? Math.min(1, p.t / 0.7) : p.state === 'leave' ? 1 - Math.min(1, p.t / 0.7) : 1;
      const bob = p.state === 'eat' ? Math.round(Math.abs(Math.sin(s.t * 6 + i)) * 1) : 0, sw = Math.round(CHAR_W * TABLE_SCALE), sh = Math.round(CHAR_H * TABLE_SCALE);
      g.globalAlpha = k; g.drawImage(guestSprite(p), seatX(i) - sw / 2, TABLE_TOP + 6 - sh + bob, sw, sh); g.globalAlpha = 1;
    });
    g.drawImage(diningTables, 0, 0);
    w.things.filter(t => t.v === FRONT && t.scale).sort((a, b) => a.y - b.y).forEach(t => {
      g.save(); g.translate(t.x, t.y); g.scale(t.scale, t.scale); g.translate(-t.x, -t.y); drawThing(g, t); g.restore();
    });
    // Malam: ruang makan ikut redup, hanya hangat di bawah lampu.
    if (World.dark > 0.02) {
      const o = OPENING;
      g.save(); g.beginPath(); g.rect(o.x, o.y, o.w, o.h); g.clip();
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = World.dark * 0.6; px(g, o.x, o.y, o.w, o.h, '#4a3550');
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = World.dark * 0.12;
      TABLE_X.forEach(x => ell(g, x, 92, 46, 24, '#ffb65c'));
      g.restore();
    }
    w.cash.filter(m => isTableSeat(m.seat)).forEach(m => {
      const r = tableCashRect(m.seat), hot = inRect(r, s.mouse[0], s.mouse[1]);
      drawMoneyPile(g, r.x + 8, r.y + 5, m, true);
      if (hot) { px(g, r.x - 1, r.y - 1, r.w + 2, 1, '#ffd36f'); px(g, r.x - 1, r.y + r.h, r.w + 2, 1, '#ffd36f'); }
    });
  }
  function drawOrderIcon(g, id, x, y) {
    const r = RECIPES[id];
    if (BREWS.includes(id) || r.drink) { g.save(); g.translate(x, y + 8); g.scale(0.62, 0.62); miniCup(g, 0, 0, r.drink ? BLEND_COLORS[r.drink] : id === 'teh' ? '#9a5a1e' : '#2a1a17'); g.restore(); }
    else if (r.soup) { g.save(); g.translate(x, y + 2); g.scale(0.5, 0.5); drawBowl(g, { dish: { id }, fill: 1 }, 0, 0); g.restore(); }
    else { ell(g, x, y + 2, 12, 4, '#d8ccb2'); drawDishBit(g, id, x, y); }
  }
  function drawGuestUI(g) {
    const w = s.world;
    w.guests.forEach((p, i) => {
      if (!p) return;
      const cx = seatX(i), table = isTableSeat(i), ty = table ? 52 : 80;
      if (p.state === 'think') {
        px(g, cx - 16, ty, 32, 15, '#1c1519'); px(g, cx - 15, ty + 1, 30, 13, '#f4ead5');
        for (let n = 0; n < 3; n++) px(g, cx - 7 + n * 6, ty + 6 - (Math.floor(s.t * 3) % 3 === n ? 1 : 0), 3, 3, '#5c2f28');
      }
      if (p.state === 'wait' && compactBubbles()) {
        const r = bubbleRect(i), on = s.recipe === p.order, hot = inRect(r, s.mouse[0], s.mouse[1]), price = (Math.round(guestPrice(p.order)) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
        px(g, r.x - 1, r.y - 1, r.w + 2, r.h + 2, on ? '#e8b64c' : '#1c1519');
        px(g, r.x, r.y, r.w, r.h, hot ? '#fff6dc' : '#f4ead5'); px(g, r.x, r.y, r.w, 1, '#fffaf0');
        for (let n = 0; n < 3; n++) px(g, cx - 3 + n, r.y + r.h + n, 7 - n * 2, 1, on ? '#e8b64c' : '#f4ead5');
        drawOrderIcon(g, p.order, cx, r.y + 7);
        txtC(g, p.ev && !debtEvent.pays() ? 'GRATIS' : price, cx, r.y + 15, '#7a5a42');
        if (hot) { const name = RECIPES[p.order].name, tw = textW(name) + 8; px(g, cx - tw / 2, r.y + r.h + 4, tw, 10, '#1c1519'); txtC(g, name, cx, r.y + r.h + 6, '#ffe2a6'); }
        if (orderBlocked(p)) { const q = rejectRect(i), over = inRect(q, s.mouse[0], s.mouse[1]); px(g, q.x, q.y, q.w, q.h, '#1c1519'); px(g, q.x + 1, q.y + 1, q.w - 2, q.h - 2, over ? '#ff8a70' : '#c7473a'); txtC(g, 'X', q.x + q.w / 2, q.y + 3, '#fff6e2'); }
        if (w.things.some(t => t.atSeat === i && t.dirty)) { px(g, cx - 3, r.y - 8, 7, 7, '#c7473a'); txtC(g, '!', cx + 1, r.y - 7, '#fff6e2'); }
        return;
      }
      if (p.state === 'wait') {
        const r = bubbleRect(i), on = s.recipe === p.order, hot = inRect(r, s.mouse[0], s.mouse[1]), name = RECIPES[p.order].name;
        px(g, r.x - 1, r.y - 1, r.w + 2, r.h + 2, on ? '#e8b64c' : '#1c1519');
        px(g, r.x, r.y, r.w, r.h, hot ? '#fff6dc' : '#f4ead5'); px(g, r.x, r.y, r.w, 1, '#fffaf0');
        for (let n = 0; n < 4; n++) px(g, cx - 4 + n, r.y + r.h + n, 9 - n * 2, 1, on ? '#e8b64c' : '#f4ead5');
        drawOrderIcon(g, p.order, r.x + 14, r.y + 10);
        txt(g, name, r.x + 28, r.y + 5, '#3a2822');
        txt(g, p.ev && !debtEvent.pays() ? 'GRATIS' : money(guestPrice(p.order)), r.x + 28, r.y + 13, p.ev && !debtEvent.pays() ? '#7a2f2a' : '#7a5a42');
        if (orderBlocked(p)) { const q = rejectRect(i), over = inRect(q, s.mouse[0], s.mouse[1]); px(g, q.x, q.y, q.w, q.h, '#1c1519'); px(g, q.x + 1, q.y + 1, q.w - 2, q.h - 2, over ? '#ff8a70' : '#c7473a'); txtC(g, 'X', q.x + q.w / 2, q.y + 3, '#fff6e2'); }
      }
      if (p.state === 'pay') {
        const lab = p.protest > 0 ? 'SALAH!' : 'KEMBALI ' + money(p.change), tw = textW(lab) + 8, blink = Math.sin(s.t * 5) > -0.3;
        px(g, cx - tw / 2, ty, tw, 12, '#1c1519'); txtC(g, lab, cx, ty + 3, p.protest > 0 ? '#ff9a86' : blink ? '#ffe2a6' : '#c9a860');
      }
      if (p.state === 'eat') {
        const sy = table ? 50 : 84;
        for (let n = 0; n < 3; n++) drawStar(g, cx - 15 + n * 10, sy, n < p.stars);
        const bar = Math.min(1, p.t / eatTime(p));
        px(g, cx - 17, sy + 12, 34, 3, '#1c1519'); px(g, cx - 16, sy + 13, Math.round(32 * bar), 1, '#9fdc9a');
      }
    });
    w.cash.forEach(m => {
      if (isTableSeat(m.seat)) { const r = tableCashRect(m.seat), text = (Math.round(m.amount) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM', tw = textW(text) + 6; g.globalAlpha = 0.85; px(g, r.x + 8 - tw / 2, r.y + 12, tw, 9, '#1c1519'); g.globalAlpha = 1; txtC(g, text, r.x + 8, r.y + 14, '#ffe2a6'); return; }
      const x = CUSTOMER_SEATS[m.seat] + 40, text = money(m.amount), tw = textW(text) + 6, bob = Math.round(Math.sin(s.t * 4 + m.seat) * 1);
      drawMoneyPile(g, x, 178, m);
      g.globalAlpha = 0.85; px(g, x - tw / 2, 160 + bob, tw, 9, '#1c1519'); g.globalAlpha = 1;
      txtC(g, text, x, 162 + bob, '#ffe2a6');
    });
  }
  function drawDrawers(g) {
    const w = s.world, t = ensureTill(), ci = changeGuest();
    CASH_DRAWERS.forEach((d, n) => {
      const k = s.drawerK[n], cx = d.x + d.w / 2, amount = w.money;
      if (k <= 0.01) { txtC(g, money(amount), cx, drawerMid(d) + 46, '#ffe9bd'); return; }
      // Laci terbuka: bagian dalam terlihat, muka laci turun ke depan.
      const inner = Math.round((d.h - 16) * k), lip = d.y + inner;
      px(g, d.x - 2, d.y - 1, d.w + 4, d.h + 2, '#120c0a');
      // Dasar laci: kayu walnut gelap berserat, bibir belakang dan sisi berbayang supaya terasa dalam.
      for (let yy = 0; yy <= inner; yy++) px(g, d.x + 4, d.y + yy, d.w - 8, 1, yy % 7 === 3 ? '#23160f' : yy % 11 === 6 ? '#33201a' : '#2a1b15');
      g.globalAlpha = 0.55; px(g, d.x + 4, d.y, d.w - 8, 3, '#000000'); g.globalAlpha = 0.28; px(g, d.x + 4, d.y + 3, d.w - 8, 4, '#000000'); g.globalAlpha = 1;
      px(g, d.x + 4, d.y, 2, inner + 1, '#5a3d2a'); px(g, d.x + d.w - 6, d.y, 2, inner + 1, '#3a2418');
      TILL_D.forEach((dn, r) => {
        const rc = drawerComp(d, r, inner), hot = ci >= 0 && k > 0.9 && inRect(rc, s.mouse[0], s.mouse[1]);
        if (inner > 8) {
          // Sekat kayu berlis kuningan di antara petak.
          if (r < TILL_D.length - 1) { px(g, rc.x + rc.w, rc.y - 2, 4, rc.h + 2, '#4a301f'); px(g, rc.x + rc.w, rc.y - 2, 1, rc.h + 2, '#7a5636'); px(g, rc.x + rc.w + 3, rc.y - 2, 1, rc.h + 2, '#2a1a10'); px(g, rc.x + rc.w, rc.y - 2, 4, 2, '#c79a4e'); }
          // Alas kain felt hijau berbintik, tepi atas dan kiri cekung.
          px(g, rc.x, rc.y, rc.w, rc.h, hot ? '#3c5a49' : '#2b3f35');
          for (let yy = 3; yy < rc.h - 1; yy += 2) for (let xx = 2; xx < rc.w - 1; xx += 3) {
            const v = noise(xx + r * 17, yy + 3);
            if (v > 0.74) px(g, rc.x + xx + (yy % 4 ? 1 : 0), rc.y + yy, 1, 1, hot ? '#4f7560' : '#38503f'); else if (v < 0.1) px(g, rc.x + xx, rc.y + yy, 1, 1, hot ? '#2f4a3a' : '#22332b');
          }
          px(g, rc.x, rc.y, rc.w, 2, '#16211c'); g.globalAlpha = 0.4; px(g, rc.x, rc.y + 2, rc.w, 3, '#0e1612'); g.globalAlpha = 1;
          px(g, rc.x, rc.y, 2, rc.h, '#1d2c25'); px(g, rc.x + rc.w - 1, rc.y + 2, 1, rc.h - 2, hot ? '#5f8a70' : '#3f5a4b');
          px(g, rc.x, rc.y + rc.h - 1, rc.w, 1, hot ? '#6f9a80' : '#4d6a5b');
        }
        if (inner > 30) {
          const c = t[dn] || 0, mid = rc.x + rc.w / 2, nc = (typeof KASIR_NOTE !== 'undefined' && KASIR_NOTE[dn]) ? KASIR_NOTE[dn][0] : '#c79a4e';
          // Label nominal: kertas kecil berwarna sesuai uangnya.
          const tc = c ? nc : mnMix(nc, '#1b261f', 0.62);
          px(g, mid - 14, rc.y + 4, 28, 10, '#120c0a'); px(g, mid - 13, rc.y + 5, 26, 8, tc); px(g, mid - 13, rc.y + 5, 26, 1, mnMix(tc, '#ffffff', 0.35));
          txtC(g, dLabel(dn), mid, rc.y + 7, c ? '#fff6e2' : '#8fa89a');
          if (c) drawMoneyStack(g, dn, mid, rc.y + 17, c, r); else txtC(g, 'KOSONG', mid, rc.y + 28, '#55705f');
          if (inner > 44) txtC(g, 'X' + c, mid, rc.y + rc.h - 8, c ? '#ffe2a6' : '#6f8f7c');
        }
      });
      const faceH = d.y + d.h - lip;
      px(g, d.x - 2, lip - 1, d.w + 4, faceH + 2, '#1a120e');
      for (let y = lip; y < d.y + d.h; y++) px(g, d.x, y, d.w, 1, y === lip ? '#d0a878' : y % 5 === 0 ? '#6b4631' : '#845a3c');
      [d.x, d.x + d.w - 7].forEach(x => { px(g, x, lip, 7, faceH, '#6d4b22'); px(g, x + 1, lip + 1, 5, Math.max(1, faceH - 2), '#c79a4e'); });
      if (faceH >= 12) {
        txt(g, d.name, d.x + 14, lip + Math.round(faceH / 2) - 2, '#ffe9bd');
        const text = money(amount); txt(g, text, d.x + d.w - 14 - textW(text), lip + Math.round(faceH / 2) - 2, '#ffe9bd');
        px(g, cx - 24, lip + Math.round(faceH / 2) - 2, 48, 5, '#2c1d13'); px(g, cx - 23, lip + Math.round(faceH / 2) - 2, 46, 3, '#d7ad5e'); px(g, cx - 23, lip + Math.round(faceH / 2) - 2, 46, 1, '#ffe8aa');
      }
    });
  }
  // Uang yang baru dimasukkan ke laci terbang dari tempat diambil ke mulut laci.
  function drawCashFly(g) {
    (s.cashFly || []).forEach(f => {
      const e = f.t * f.t * (3 - 2 * f.t), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(f.t * Math.PI) * 16;
      g.globalAlpha = Math.min(1, (1 - f.t) * 2.2); drawMoneyPile(g, x, y, f.pile, f.t > 0.55); g.globalAlpha = 1;
    });
  }
  // Nampan kembalian: bingkai kayu berlis kuningan, alas kain hijau, uang tampil sebagai lembar sungguhan.
  function drawChangePanel(g) {
    const ci = changeGuest(); if (ci < 0 || s.view !== FRONT) return;
    const p = s.world.guests[ci], given = trayTotal(p), ok = given === p.change, diff = p.change - given, protest = p.protest > 0;
    g.globalAlpha = 0.35; px(g, CHG.x + 3, CHG.y + 4, CHG.w, CHG.h, '#120c0a'); g.globalAlpha = 1;
    px(g, CHG.x - 1, CHG.y - 1, CHG.w + 2, CHG.h + 2, '#1a120e');
    px(g, CHG.x, CHG.y, CHG.w, CHG.h, '#6b4631'); px(g, CHG.x, CHG.y, CHG.w, 1, '#b08660');
    px(g, CHG.x + 3, CHG.y + 3, CHG.w - 6, CHG.h - 6, '#a8803a'); px(g, CHG.x + 3, CHG.y + 3, CHG.w - 6, 1, '#e8c878');
    for (let y = 0; y < CHG.h - 8; y++) px(g, CHG.x + 4, CHG.y + 4 + y, CHG.w - 8, 1, mnMix('#35523f', '#274238', y / (CHG.h - 9)));
    txt(g, 'KEMBALIAN ' + money(p.change), CHG.x + 11, CHG.y + 9, '#ffe9bd');
    const gt = 'DIBERIKAN ' + money(given); txt(g, gt, CHG.x + CHG.w - 11 - textW(gt), CHG.y + 9, ok ? '#9fe0a4' : given > p.change ? '#ff9a86' : '#d9c9a4');
    const hint = protest ? 'KEMBALIANNYA SALAH!' : s.drawerK[0] < 0.9 ? 'BUKA LACI UNTUK AMBIL KEMBALIAN' : 'KLIK UANG DI LACI UNTUK MENGAMBIL';
    txt(g, hint, CHG.x + 11, CHG.y + 23, protest ? '#ff9a86' : '#9fb8a4');
    if (given > 0) {
      const st = ok ? 'PAS!' : diff > 0 ? 'KURANG ' + money(diff) : 'LEBIH ' + money(-diff);
      txt(g, st, CHG.x + CHG.w - 11 - textW(st), CHG.y + 23, ok ? '#9fe0a4' : diff > 0 ? '#ffd36f' : '#ff9a86');
    }
    const chips = trayChips(p);
    if (!chips.length) txtC(g, 'BELUM ADA UANG DI NAMPAN', CHG.x + CHG.w / 2, 229, '#6f8f7c');
    chips.forEach(c => {
      const hot = inRect(c, s.mouse[0], s.mouse[1]);
      px(g, c.x, c.y, c.w, c.h, '#14201a'); px(g, c.x + 1, c.y + 1, c.w - 2, c.h - 2, hot ? '#3c5a49' : '#223329');
      if (c.d < 1000) { const cs = moneySprite(c.d, true); g.drawImage(cs, c.x + Math.round((c.w - cs.width) / 2), c.y + Math.round((c.h - cs.height) / 2)); }
      else for (let q = Math.min(3, c.c) - 1; q >= 0; q--) g.drawImage(moneySprite(c.d, true), c.x + 6 + q, c.y + 6 - q);
      if (c.c > 1) { const label = 'X' + c.c, bw = textW(label) + 4; px(g, c.x + c.w - bw + 2, c.y - 4, bw, 8, '#1c1519'); txt(g, label, c.x + c.w - bw + 4, c.y - 2, '#ffe2a6'); }
    });
    [[CHG_GO, 'SERAHKAN', true], [CHG_BACK, 'KEMBALIKAN', false]].forEach(([r, label, main]) => {
      const hot = inRect(r, s.mouse[0], s.mouse[1]), live = given > 0;
      px(g, r.x - 1, r.y - 1, r.w + 2, r.h + 2, '#14100e'); px(g, r.x, r.y, r.w, r.h, main ? '#a8803a' : '#6b5a4a');
      px(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, main ? (hot && live ? '#4f8f6a' : live ? '#2f6b4f' : '#2a4a3c') : (hot && live ? '#8a7a60' : live ? '#5e5040' : '#43382e'));
      txtC(g, label, r.x + r.w / 2, r.y + 5, live ? '#fff6e2' : '#8fa699');
    });
  }
  function serveGuest(i, item) {
    const w = s.world, p = w.guests[i];
    if (!p || p.state !== 'wait') return false;
    const id = dishIdOf(item);
    if (id !== p.order) { nudge('PESANANNYA ' + RECIPES[p.order].name); return false; }
    if (item.kind === 'bowl' && item.fill < 0.6) { nudge('KUAHNYA MASIH KURANG'); return false; }
    // Piring kotor bekas pelanggan sebelumnya harus diangkat dulu.
    if (w.things.some(t => t !== item && t.atSeat === i)) { nudge('AMBIL PIRING KOTOR DI TEMPAT ITU DULU'); sfx('deny'); return false; }
    if (isTableSeat(i)) { item.v = FRONT; item.x = seatX(i); item.y = TABLE_TOP + (item.kind === 'cup' ? 3 : 1); item.scale = TABLE_SCALE; item.atSeat = i; }
    else { item.v = FRONT; item.x = CUSTOMER_SEATS[i]; item.y = item.kind === 'cup' ? 184 : 180; item.atSeat = i; }
    if (!w.things.includes(item)) w.things.push(item);
    const made = finishDish(item, id);
    p.state = 'eat'; p.t = 0; p.stars = made.stars;
    if (p.ev && !debtEvent.pays()) { p.kr = -1; p.krBite = undefined; p.pay = 0; burst(item.x, item.y - 8, ['#ffe2a6', '#f5eddb', '#e8b64c'], 10, 42); sfx('stars', made.stars); nudge(p.ev === 'raka' ? 'RAKA MULAI MAKAN' : p.ev === 'wulan' ? 'WULAN MULAI MENCICIPI' : 'PAK BARTO MULAI MAKAN'); return true; }
    // Peluang menambah kerupuk di tengah makan (hanya makanan, bukan minuman); -1 = tidak.
    p.kr = item.kind !== 'cup' && Math.random() < ECON.krupukChance ? eatTime(p) * (0.12 + Math.random() * 0.4) : -1; p.krBite = undefined;
    p.pay = payFor(id, made.stars);
    World.addSale(p.pay);
    // Bintang 3: kadang tip tidak ikut dibayar, tapi dimasukkan pelanggan ke toples tip saat selesai makan (diambil sendiri oleh pemain).
    if (made.stars === 3 && tipSlot() && w.tips.count < TipJar.MAX && Math.random() < ECON.tipJarChance) {
      const tip = payFor(id, 3) - payFor(id, 2);
      if (tip > 0) { p.pay = payFor(id, 2); p.tipJar = tip; }
    }
    burst(item.x, item.y - 8, ['#ffe2a6', '#f5eddb', '#e8b64c'], 10, 42);
    sfx('stars', made.stars);
    nudge(made.stars === 3 ? (p.tipJar ? 'PELANGGAN SUKA SEKALI, TIP MASUK KE TOPLES' : 'PELANGGAN SUKA SEKALI, DAPAT TIP!') : made.stars === 2 ? 'ENAK, KATA PELANGGAN' : 'KURANG ENAK, PELANGGAN MINTA POTONGAN');
    return true;
  }
  // Buka-tutup: pelanggan yang sudah masuk tetap dilayani, rolling door baru bisa ditarik setelah semua pergi.
  const guestCount = () => s.world.guests.filter(Boolean).length;
  const canPullShutter = () => !s.world.shopOpen && guestCount() === 0 && !s.hand && !tutLocked();
  const shutterY = () => SHUTTER_TOP + Math.round(SHUTTER_H * s.world.shutter);
  const shutterGrip = () => { const y = Math.min(160, shutterY() - 4); return { x: 276, y, w: 88, h: 18 }; };
  // Stok bahan: diambil saat bahan dipegang, kembali bila ditaruh lagi ke tempatnya.
  const NEEDS = {};
  const needsOf = id => NEEDS[id] || (NEEDS[id] = recipeNeeds(id));
  const stockOf = id => s.world.stock[id] || 0;
  const useStock = id => { const u = SACK_USE[id] || 1; if (stockOf(id) < u - 1e-6) return false; s.world.stock[id] = stockOf(id) - u; if (s.world.stock[id] < 0.0005) s.world.stock[id] = 0; return true; };
  const giveBack = id => { s.world.stock[id] = stockOf(id) + (SACK_USE[id] || 1); };
  const noStock = id => { nudge(STOCK_NAMES[id] + ' HABIS, BELI DI TOKO MAKMUR'); sfx('deny'); };
  // Botol dan toples berkurang sesuai banyaknya yang benar-benar dituang atau ditabur.
  const drainStock = (id, meter) => { s.world.stock[id] = Math.max(0, stockOf(id) - meter * pourRate(id)); if (s.world.stock[id] < 0.0005) s.world.stock[id] = 0; };
  const hasPour = id => { if (stockOf(id) > 0) return true; if (s.nudgeT <= 0) noStock(id); return false; };
  const orderBlocked = p => !!gearMissing(p.order) || Object.entries(needsOf(p.order)).some(([k, n]) => stockOf(k) < n);
  // Pesanan beberapa tamu cerita sekaligus: SEMUA pesanan bersama-sama harus bisa dibuat dari stok yang ada
  // (setelah dikurangi pesanan pelanggan biasa yang masih menunggu) dan alatnya sudah dimiliki.
  // Pola lama tetap dipakai bila bisa (genap: termurah, ganjil: acak dari 3 termahal, menu beda-beda);
  // keep: pesanan lama yang dipertahankan bila masih muat. Makanan dulu; minuman hanya bila makanan tidak cukup.
  function storyHeld() {
    const held = {};
    s.world.guests.forEach(p => { if (p && !p.ev && ['arrive', 'think', 'wait'].includes(p.state)) Object.entries(needsOf(p.order)).forEach(([k, n]) => { held[k] = (held[k] || 0) + n; }); });
    return held;
  }
  function ordersFit(list) {
    if (!Array.isArray(list) || !list.length || list.some(id => !RECIPES[id] || gearMissing(id))) return false;
    const held = storyHeld(), sum = {};
    list.forEach(id => Object.entries(needsOf(id)).forEach(([k, n]) => { sum[k] = (sum[k] || 0) + n; }));
    return Object.entries(sum).every(([k, n]) => stockOf(k) - (held[k] || 0) >= n - 1e-6);
  }
  function pickOrders(n, keep = []) {
    const held = storyHeld(), used = {};
    const all = s.unlocked.filter(id => RECIPES[id] && !gearMissing(id));
    const isFood = id => !RECIPES[id].drink && !BREWS.includes(id);
    const foodDesc = all.filter(isFood).sort((a, b) => dishPrice(b) - dishPrice(a)), drinkAsc = all.filter(id => !isFood(id)).sort((a, b) => dishPrice(a) - dishPrice(b));
    const fits = id => Object.entries(needsOf(id)).every(([k, q]) => stockOf(k) - (held[k] || 0) - (used[k] || 0) >= q - 1e-6);
    const take = (id, sign) => Object.entries(needsOf(id)).forEach(([k, q]) => { used[k] = (used[k] || 0) + q * sign; });
    const prefs = (i, picked, drinks) => {
      const top = foodDesc.slice(0, 3).sort(() => Math.random() - 0.5);
      let list = i % 2 === 0 ? [...foodDesc].reverse() : [...top, ...foodDesc.slice(3)];
      list = [...list.filter(id => !picked.includes(id)), ...list.filter(id => picked.includes(id))];
      if (drinks) list = [...list, ...drinkAsc];
      if (keep[i] && all.includes(keep[i]) && (drinks || isFood(keep[i]))) list = [keep[i], ...list.filter(id => id !== keep[i])];
      return list;
    };
    for (const drinks of [false, true]) {
      const out = []; let nodes = 0;
      const dfs = i => {
        if (i === n) return true;
        for (const id of prefs(i, out, drinks)) {
          if (++nodes > 6000) return false;
          if (!fits(id)) continue;
          take(id, 1); out.push(id);
          if (dfs(i + 1)) return true;
          out.pop(); take(id, -1);
        }
        return false;
      };
      if (dfs(0)) return out;
      Object.keys(used).forEach(k => { used[k] = 0; });
    }
    return null;
  }
  // Pelanggan baru hanya memesan menu yang bahannya masih cukup setelah pesanan lain dihitung.
  function canCook(id) {
    if (gearMissing(id)) return false;
    const held = {};
    s.world.guests.forEach(p => { if (p && ['arrive', 'think', 'wait'].includes(p.state)) Object.entries(needsOf(p.order)).forEach(([k, n]) => { held[k] = (held[k] || 0) + n; }); });
    return Object.entries(needsOf(id)).every(([k, n]) => stockOf(k) - (held[k] || 0) >= n);
  }
  const rejectRect = i => { const r = bubbleRect(i); return { x: r.x + r.w - 7, y: r.y - 6, w: 13, h: 11 }; };
  const rejectAt = (x, y) => s.world.guests.findIndex((p, i) => p && p.state === 'wait' && orderBlocked(p) && inRect(rejectRect(i), x, y));
  function rejectGuest(i) {
    const p = s.world.guests[i];
    if (p.ev) { if (s.recipe === p.order) s.recipe = null; debtEvent.refused(p); return; }
    p.state = 'leave'; p.t = 0; sfx('guestLeave', i); nudge(gearMissing(p.order) ? 'PESANAN DITOLAK, BELUM PUNYA ' + gearMissing(p.order) : 'PESANAN DITOLAK, BAHAN HABIS');
    if (s.recipe === p.order && !guestWants(p.order)) s.recipe = null;
  }
  function toggleShop() {
    const w = s.world;
    if (tutLocked()) { nudge('SELESAIKAN TUTORIAL DULU'); sfx('deny'); return; }
    if (w.shutter > 0) { nudge('TARIK ROLLING DOOR KE ATAS DULU'); sfx('deny'); return; }
    w.shopOpen = !w.shopOpen; sfx('signFlip');
    if (w.shopOpen) { s.guestT = Math.min(s.guestT, 8); nudge('WARUNG BUKA, PELANGGAN BISA DATANG'); }
    else nudge(guestCount() ? 'TUTUP. SELESAIKAN ' + guestCount() + ' PELANGGAN DULU' : 'TUTUP. TARIK ROLLING DOOR KE BAWAH');
    saveGame();
  }
  function updateShutter(dt) {
    const w = s.world;
    if (s.pull || s.shutterGoal === null) return;
    const before = w.shutter;
    w.shutter += Math.max(-dt / 0.32, Math.min(dt / 0.32, s.shutterGoal - w.shutter));
    if (w.shutter === s.shutterGoal) {
      if (w.shutter === 1 && before < 1) { sfx('shutterSlam'); s.shake = 0.08; nudge('WARUNG TERTUTUP, KELUAR UNTUK BELANJA'); }
      if (w.shutter === 0 && before > 0) { sfx('shutterSlam'); nudge('KLIK PAPAN UNTUK MEMBUKA WARUNG'); }
      s.shutterGoal = null; saveGame();
    }
  }
  function drawShutter(g) {
    const w = s.world, k = w.shutter, bottom = shutterY();
    if (k > 0) {
      const a = World.shade('#7b7884', 0.72), b = World.shade('#5d5a66', 0.72), c = World.shade('#a3a0aa', 0.72), line = World.shade('#393642', 0.72);
      px(g, OPENING.x, SHUTTER_TOP, OPENING.w, bottom - SHUTTER_TOP, a);
      for (let y = bottom - 9; y >= SHUTTER_TOP; y -= 6) { px(g, OPENING.x, y, OPENING.w, 1, c); px(g, OPENING.x, y + 3, OPENING.w, 2, b); px(g, OPENING.x, y + 5, OPENING.w, 1, line); }
      px(g, OPENING.x, SHUTTER_TOP, 4, bottom - SHUTTER_TOP, line); px(g, OPENING.x + OPENING.w - 4, SHUTTER_TOP, 4, bottom - SHUTTER_TOP, line);
      px(g, OPENING.x, bottom - 4, OPENING.w, 5, line); px(g, OPENING.x, bottom - 3, OPENING.w, 2, c);
    }
    if (canPullShutter()) {
      const r = shutterGrip(), hot = !!s.pull || inRect(r, s.mouse[0], s.mouse[1]), bob = s.pull ? 0 : Math.round(Math.sin(s.t * 4) * 1.5), up = k > 0.5;
      const label = up ? 'TARIK KE ATAS' : 'TARIK KE BAWAH', tw = textW(label) + 12, tx = 320 - tw / 2, ty = k >= 0.999 ? 160 : Math.min(158, bottom + 3) + bob;
      px(g, 300, bottom - 3, 40, 4, '#1c1519'); px(g, 302, bottom - 2, 36, 2, hot ? '#ffd98f' : '#d9ab5c');
      px(g, tx, ty, tw, 12, '#1c1519'); px(g, tx + 1, ty + 1, tw - 2, 10, hot ? '#e8b64c' : '#f4ead5'); txtC(g, label, 320, ty + 4, '#3a2822');
    }
  }
  function drawShopSign(g) {
    // Papan gantung dua sisi: dari dalam kita melihat sisi belakangnya, jadi saat BUKA yang terbaca TUTUP dan sebaliknya.
    const w = s.world, r = SHOP_SIGN, hot = signHot(s.mouse[0], s.mouse[1]), open = w.shopOpen;
    const now = s.t, dt = Math.min(0.1, Math.max(0, now - (s.signT === undefined ? now : s.signT))); s.signT = now;
    if (s.signK === undefined) { s.signK = open ? 1 : 0; s.signSway = 0; }
    const goal = open ? 1 : 0, was = s.signK;
    s.signK += Math.sign(goal - was) * Math.min(Math.abs(goal - was), dt * 1.5);
    if (was !== s.signK) s.signSway = Math.min(1, (s.signSway || 0) + dt * 4); else s.signSway = Math.max(0, (s.signSway || 0) - dt * 0.9);
    const p = s.signK, e = p * p * (3 - 2 * p), face = e > 0.5, moving = p > 0 && p < 1;
    const sway = Math.sin(now * 13) * s.signSway * 3, lift = moving ? Math.round(Math.sin(Math.PI * p) * 3) : 0;
    const sw = Math.max(3, Math.round(r.w * Math.abs(Math.cos(Math.PI * e)))), cx = Math.round(r.x + r.w / 2 + sway * 0.5), y0 = r.y - lift, x0 = Math.round(cx - sw / 2);
    const dark = '#17121a', wood = face ? ['#5b3128', '#6b3b30', '#4a2822'] : ['#2f4b3c', '#3a5a49', '#263d31'];
    px(g, r.x + 3, r.y + r.h + 3, r.w - 6, 2, 'rgba(20,12,10,.28)');
    px(g, cx - 1, 38, 3, 3, '#3a3236');
    const ax = Math.round(cx - 14 + sway), bx = Math.round(cx + 14 + sway);
    for (let i = 0; i <= 8; i++) { const t = i / 8; px(g, Math.round(cx + (ax - cx) * t), Math.round(39 + (y0 + 2 - 39) * t), 1, 1, '#2a2226'); px(g, Math.round(cx + (bx - cx) * t), Math.round(39 + (y0 + 2 - 39) * t), 1, 1, '#2a2226'); }
    px(g, x0, y0, sw, r.h, hot ? '#e0b873' : dark); px(g, x0 + 1, y0 + 1, sw - 2, r.h - 2, wood[0]);
    for (let j = 0; j < r.h - 2; j++) {
      const shift = Math.round(sway * (j / r.h) * 0.4);
      if (j % 5 === 2) px(g, x0 + 1 + shift, y0 + 1 + j, sw - 2, 1, wood[2]);
      if (j === 0) px(g, x0 + 1, y0 + 1, sw - 2, 1, wood[1]);
    }
    if (sw > 10) { px(g, x0 + 2, y0 + 2, sw - 4, 1, 'rgba(0,0,0,.35)'); px(g, x0 + 2, y0 + r.h - 3, sw - 4, 1, 'rgba(0,0,0,.35)'); px(g, x0 + 2, y0 + 2, 1, r.h - 4, 'rgba(0,0,0,.25)'); px(g, x0 + sw - 3, y0 + 2, 1, r.h - 4, 'rgba(0,0,0,.25)'); }
    if (sw > r.w * 0.7) { px(g, x0 + 4, y0 + 3, 2, 2, '#8a7a5e'); px(g, x0 + sw - 6, y0 + 3, 2, 2, '#8a7a5e'); txtC(g, face ? 'TUTUP' : 'BUKA', Math.round(x0 + sw / 2), y0 + 10, '#dccfb2'); }
  }
  // Catatan sisa pelanggan saat warung ditutup: tengah atas, di bawah HUD, supaya tidak menutupi pelanggan di kanan.
  function drawSignNote(g) {
    const moving = s.signK !== undefined && s.signK > 0 && s.signK < 1;
    if (s.world.shopOpen || !guestCount() || moving || tutLocked()) return;
    const text = guestCount() + ' PELANGGAN LAGI', tw = textW(text) + 10, lx = Math.round(320 - tw / 2), ly = 23;
    g.globalAlpha = 0.86; px(g, lx, ly, tw, 10, '#1c1519'); g.globalAlpha = 1; txt(g, text, lx + 5, ly + 2, '#ffe2a6');
  }
  // Papan ada di lapisan paling belakang: kalau di titik itu ada pelanggan, gelembung atau tombol pesanannya,
  // label bayar, bintang, uang, barang, atau pegangan rolling door, yang dipakai adalah benda itu, bukan papan.
  function signCovered(x, y) {
    const w = s.world;
    if (rejectAt(x, y) >= 0 || cashAt(x, y)) return true;
    if (canPullShutter() && inRect(shutterGrip(), x, y)) return true;
    if (w.things.some(t => t.v === FRONT && inRect(thingRect(t), x, y))) return true;
    return w.guests.some((p, i) => {
      if (!p) return false;
      const cx = seatX(i), table = isTableSeat(i), ty = table ? 52 : 80;
      if (!table && inRect({ x: CUSTOMER_SEATS[i] - 24, y: 98, w: 48, h: 86 }, x, y)) return true;
      if (p.state === 'wait' && inRect(bubbleRect(i), x, y)) return true;
      if (p.state === 'think' && inRect({ x: cx - 17, y: ty - 1, w: 34, h: 17 }, x, y)) return true;
      if (p.state === 'pay' && inRect({ x: cx - 40, y: ty - 1, w: 80, h: 14 }, x, y)) return true;
      if (p.state === 'eat' && inRect({ x: cx - 18, y: (table ? 50 : 84) - 1, w: 36, h: 18 }, x, y)) return true;
      return false;
    });
  }
  const signHot = (x, y) => inRect(SHOP_SIGN, x, y) && !signCovered(x, y);
  function updateGuests(dt) {
    const w = s.world, hadGuests = guestCount() > 0;
    w.guests.forEach((p, i) => {
      if (!p) return;
      p.t += dt; if (p.protest > 0) p.protest -= dt;
      // Tamu event yang makan sambil ngobrol: makannya ditahan sampai obrolan selesai.
      if (p.ev && p.state === 'eat' && debtEvent.holdEat()) p.t = Math.min(p.t, EAT_TIME * 0.85);
      if (p.state === 'arrive' && p.t >= 0.7) { p.state = p.ev ? 'talk' : 'think'; p.t = 0; }
      else if (p.state === 'think' && p.t >= 1.4) { p.state = 'wait'; p.t = 0; sfx('orderBell'); if (s.view !== FRONT) nudge('ADA PESANAN BARU DI DEPAN'); }
      else if (p.state === 'eat' && p.t < eatTime(p)) {
        if (p.kr >= 0 && p.t >= p.kr) { p.kr = -1; krupukTake(i); }
        if (p.krBite !== undefined && (p.krBite -= dt) <= 0) krupukBite(i, p);
        p.biteT = (p.biteT === undefined ? 1.2 : p.biteT) - dt;
        if (p.biteT <= 0) {
          const item = w.things.find(q => q.atSeat === i), drink = item && item.kind === 'cup';
          p.biteT = drink ? 4 + Math.random() * 4 : 1.3 + Math.random() * 2.3;
          sfx(drink ? 'eatSip' : 'eatSpoon', i);
        }
      } else if (p.state === 'eat') {
        const t = w.things.find(q => q.atSeat === i);
        if (t) {
          t.dirty = true; t.spices = {}; t.kr = 0;
          if (t.kind === 'cup') { t.water = 0; t.powder = false; t.juice = null; t.used = false; }
          else { t.dish = null; t.parts = []; t.sides = []; t.lastName = ''; if (t.kind === 'bowl') t.fill = 0; }
        }
        // Tamu event (Pak Barto) tidak membayar: selesai makan, obrolan berlanjut menurut bintang masakan.
        if (p.ev && !debtEvent.pays()) { p.state = 'talk'; p.t = 0; sfx('eatDone', i); debtEvent.afterMeal(p.stars); return; }
        const tn = tenderFor(p.pay), chg = tn.total - p.pay, pile = w.cash.find(m => m.seat === i);
        if (pile) { if (p.tut) pile.tut = true; pile.amount += tn.total; pile.owed = (pile.owed !== undefined ? pile.owed : pile.amount - tn.total) + p.pay; pile.change = (pile.change || 0) + chg; Object.entries(tn.notes).forEach(([d, n]) => { pile.notes[d] = (pile.notes[d] || 0) + n; }); }
        else w.cash.push({ seat: i, amount: tn.total, owed: p.pay, change: chg, notes: tn.notes, tut: !!p.tut });
        if (p.tipJar) { dropTip(p.tipJar); p.tipJar = 0; }
        // Kadang pelanggan meninggalkan remah atau tetesan di meja depan.
        if (t && !isTableSeat(i) && Math.random() < 0.3) addSpill(FRONT, CUSTOMER_SEATS[i] + (Math.random() - 0.5) * 50, 212 + Math.random() * 8, t.kind === 'cup' ? '#8fb4ba' : Math.random() < 0.5 ? '#d9b95c' : '#c79a5a');
        if (s.nudgeT <= 0) nudge(chg > 0 ? 'BAYAR ' + money(tn.total) + ', KEMBALI ' + money(chg) + '. SERET UANG KE LACI' : 'UANG ' + money(tn.total) + ' DI MEJA, SERET KE LACI KASIR');
        if (chg > 0) { p.state = 'pay'; p.t = 0; p.change = chg; p.collected = false; p.tray = {}; sfx('eatDone', i); sfx('coinsDown'); }
        else { p.state = 'leave'; p.t = 0; sfx('eatDone', i); sfx('coinsDown'); sfx('guestLeave', i); }
      } else if (p.state === 'leave' && p.t >= 0.7) w.guests[i] = null;
    });
    if (hadGuests && !guestCount() && !w.shopOpen && !tutLocked()) { nudge('SEMUA PELANGGAN PERGI, TARIK ROLLING DOOR'); sfx('ticket'); }
    if (!s.recipe && !s.result && !s.book && s.tut >= 4) { const next = w.guests.find(p => p && p.state === 'wait'); if (next) { s.recipe = next.order; syncDone(); } }
    if (s.tut >= TUT_DONE && w.shopOpen && w.shutter <= 0 && !debtEvent.holdGuests() && !s.storyHold) s.guestT -= dt * World.crowd();
    if (s.guestT <= 0 && !debtEvent.holdGuests() && !s.storyHold) {
      s.guestT = 32 + Math.random() * 24;
      const pickOrder = () => { const ids = s.unlocked.filter(canCook); if (!ids.length) return null; const weights = ids.map(id => World.orderWeight(RECIPES[id]) * (RECIPES[id].weight || 1)); let n = weights.reduce((a, b) => a + b, 0) * Math.random(); for (let q = 0; q < ids.length; q++) { n -= weights[q]; if (n <= 0) return ids[q]; } return ids[0]; };
      // Pelanggan boleh duduk walau masih ada piring kotor atau uang; pemain harus membereskannya dulu sebelum menyajikan.
      const open = w.guests.map((p, i) => i).filter(i => i < seatCount() && !w.guests[i]);
      const waiting = w.guests.filter(p => p && ['arrive', 'think', 'wait'].includes(p.state)).length;
      const firstOrder = potOwned() ? 'kopi' : 'pisang';
      const order = s.made === 0 && !w.guests.some(Boolean) && canCook(firstOrder) ? firstOrder : pickOrder();
      if (order) s.stockWarned = false;
      if (open.length && waiting < 3 && order) {
        const seat = open[Math.floor(Math.random() * open.length)];
        w.guests[seat] = { seed: Math.floor(Math.random() * 1e9), order, state: 'arrive', t: 0, stars: 0, pay: 0 };
        s.storySpawn = (s.storySpawn || 0) + 1;
        sfx('guestArrive', seat);
      } else {
        s.guestT = 8;
        if (!order && !s.stockWarned) { s.stockWarned = true; nudge('STOK HABIS, TUTUP WARUNG LALU BELANJA'); }
      }
    }
    const carrying = s.hand && s.hand.money !== undefined;
    s.drawerPulse = Math.max(0, (s.drawerPulse || 0) - dt);
    if (s.tipPulse > 0) s.tipPulse = Math.max(0, s.tipPulse - dt);
    updateKrupuk(dt);
    if (s.cashFly && s.cashFly.length) { s.cashFly.forEach(f => { f.t += dt / 0.34; }); s.cashFly = s.cashFly.filter(f => f.t < 1); }
    CASH_DRAWERS.forEach((d, n) => {
      const want = s.drawerOpen[n] || s.drawerPulse > 0 || (changeGuest() >= 0 && s.view === FRONT) || (carrying && s.view === FRONT && inRect({ x: d.x, y: d.y - 16, w: d.w, h: d.h + 16 }, s.mouse[0], s.mouse[1])) ? 1 : 0;
      s.drawerK[n] += Math.max(-dt / 0.14, Math.min(dt / 0.14, want - s.drawerK[n]));
    });
  }
  const addDirty = kind => { s.world.sink.push(kind === 'bowl' ? 'bowl' : 'plate'); };
  // Sisa tumpukan dihitung dari barang yang sedang dipakai, jadi piring dan mangkuk tidak bisa hilang atau bertambah.
  const stackLeft = kind => {
    const w = s.world, max = kind === 'bowl' ? gear().bowls : gear().plates;
    const held = s.hand && (kind === 'bowl' ? s.hand.food === 'bowl' : s.hand.food === 'plateEmpty' || s.hand.food === 'plateReady') ? (s.hand.plate ? stackSize(s.hand.plate) : 1) : 0;
    const out = w.things.filter(t => t.kind === kind).reduce((n, t) => n + (kind === 'plate' ? stackSize(t) : 1), 0);
    return Math.max(0, max - out - w.sink.filter(k => k === kind).length - held);
  };
  function addSpill(v, x, y, c) {
    const list = s.world.spills, area = COUNTER[v];
    if (list.length >= 18) return;
    list.push({ v, x: Math.round(Math.max(area.x + 6, Math.min(area.x + area.w - 6, x))), y: Math.round(Math.max(area.y + 3, Math.min(area.y + area.h - 3, y))), r: 3 + Math.floor(Math.random() * 4), c, a: 1, seed: Math.floor(Math.random() * 50) });
  }
  // Cipratan dari kompor jatuh di tempat acak sekitar kompor, tidak selalu di titik yang sama.
  const SPILL_ZONES_RIGHT = [
    { x: 160, y: 232, w: 40, h: 46 }, // kiri wajan, dekat tepi bak cuci
    { x: 300, y: 244, w: 40, h: 34 }, // antara wajan dan panci
    { x: 438, y: 232, w: 40, h: 46 }, // kanan panci
    { x: 180, y: 270, w: 290, h: 12 }, // tepi depan kompor
    { x: 476, y: 250, w: 40, h: 30 }, // meja dekat tumpukan mangkuk
  ];
  const spillNearWok = c => { const z = SPILL_ZONES_RIGHT[Math.floor(Math.random() * SPILL_ZONES_RIGHT.length)]; addSpill(RIGHT, z.x + Math.random() * z.w, z.y + Math.random() * z.h, c); };
  // Alat masak kotor sangat jarang: tiap pakai hanya menambah sedikit (agak kotor setelah belasan kali).
  const GRIME_NAME = { blenderGrime: 'BLENDER', cobekGrime: 'COBEK', bowlGrime: 'MANGKUK ADONAN', wokGrime: 'WAJAN', potGrime: 'PANCI' };
  function soil(key) {
    const w = s.world, before = w[key] || 0;
    w[key] = Math.min(1, before + 0.018 + Math.random() * 0.02);
    if (before <= 0.7 && w[key] > 0.7) nudge(GRIME_NAME[key] + ' MULAI KOTOR, LAP PAKAI KAIN');
  }
  function drawSpills(g, v) {
    s.world.spills.filter(p => p.v === v).forEach(p => drawSpillShape(g, p));
  }
  function sinkSurface() {
    const l = Math.min(1, s.world.sinkWater / 0.9), mix = (a, b) => Math.round(a + (b - a) * l);
    return { back: mix(246, 230), front: 271, bl: mix(44, 35), br: mix(130, 139), fl: mix(36, 27), fr: mix(138, 147) };
  }
  function drawSink(g) {
    const w = s.world;
    if (w.plug) {
      ell(g, 130, 262, 8, 3, '#141318'); ell(g, 130, 261, 7, 3, '#3f3d45'); ell(g, 128, 260, 3, 1, '#6d6a73');
      px(g, 129, 258, 3, 3, '#c9c7c6');
      for (let i = 0; i <= 10; i++) { const k = i / 10; px(g, 130 + 13 * k, 258 - 24 * k + Math.sin(k * Math.PI) * 2, 1, 1, i % 2 ? '#d8d6d3' : '#77757b'); }
    } else {
      ell(g, 143, 244, 5, 3, '#141318'); ell(g, 143, 243, 4, 2, '#3f3d45'); px(g, 142, 240, 3, 2, '#c9c7c6');
      for (let i = 0; i <= 6; i++) px(g, 143, 234 + i, 1, 1, i % 2 ? '#d8d6d3' : '#77757b');
    }
    w.sink.slice(-6).forEach((kind, i) => {
      const x = 66 + i * 3, y = 258 - i * 3;
      if (kind === 'bowl') { ell(g, x, y, 16, 7, '#7f705e'); ell(g, x, y - 2, 15, 6, '#d9cdb3'); ell(g, x, y - 2, 10, 3, '#a58c63'); }
      else { ell(g, x, y, 20, 6, '#7f705e'); ell(g, x, y - 1, 19, 5, '#e2d7bf'); ell(g, x, y - 1, 12, 3, '#c9b88f'); }
      scatter(g, x, y - 2, 11, 3, 8, ['#8a5a30', '#6d4a2c', '#b98a4e'], i + 4);
    });
    drawSinkWater(g);
    // Gagang keran berputar saat dibuka.
    const a = w.tapOn ? 0.9 : 0, hx = 161, hy = 211;
    px(g, 151, hy - 1, hx - 151, 3, '#3a2614'); px(g, 151, hy - 1, hx - 151, 2, '#d7ad5e');
    for (let i = -6; i <= 6; i++) { px(g, hx + Math.cos(a) * i - 1, hy + Math.sin(a) * i * 0.6 - 1, 3, 3, '#3a2614'); }
    for (let i = -5; i <= 5; i++) { px(g, hx + Math.cos(a) * i, hy + Math.sin(a) * i * 0.6, 2, 1, '#f0d183'); }
    ell(g, hx, hy, 2, 2, w.tapOn ? '#5fc1dc' : '#c9574a');
  }
  // Teko penuh: air tidak jadi tirai lebar seperti panci. Ia merembes dari bawah tutup, mengalir tipis menyusuri badan teko
  // yang mengerucut, dan menetes dari ujung cerat. Posisi mengikuti teko di bak (tengah x = 105, atas y = 222).
  function drawKettleOverflow(g, age) {
    const cx = POT_IN_SINK[0] + 15, top = POT_IN_SINK[1] + 4, flow = Math.min(1, age / 0.45);
    const y0 = top + 19, y1 = top + 41, hwAt = t => Math.round(11 + 10 * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2));
    // Rembesan di leher, tepat di bawah tutup.
    g.globalAlpha = 0.85 * flow;
    for (let i = -11; i <= 11; i++) px(g, cx + i, top + 19, 1, 1, Math.sin(i * 0.9 + s.t * 7) > 0.15 ? '#ffffff' : '#b9eaf3');
    // Aliran tipis menyusuri badan: tiap alur mengikuti lebar badan di ketinggiannya.
    [-1, -0.78, -0.45, -0.12, 0.2, 0.52, 0.8, 1].forEach((n, idx) => {
      const len = Math.max(2, Math.round((y1 - y0 + 2) * flow * (0.85 + 0.15 * Math.sin(idx * 2.3 + s.t * 2.4))));
      for (let k = 0; k < len; k++) {
        const hw = hwAt(k / (y1 - y0)), x = cx + Math.round(n * hw) + Math.round(Math.sin(k * 0.5 + s.t * 3 + idx) * 0.6);
        const glint = (((k - s.t * 26 + idx * 5) % 7) + 7) % 7 < 1.6;
        g.globalAlpha = glint ? 0.8 : 0.4; px(g, x, y0 + k, 1, 1, glint ? '#effcff' : '#9bdcec');
      }
    });
    // Tetesan dari ujung cerat yang jatuh ke air bak.
    const tx = cx - 34, ty = top + 15, floorY = top + 41;
    g.globalAlpha = 0.9;
    for (let y = ty; y < ty + (floorY - ty) * flow; y++) {
      const k = (y - ty) / (floorY - ty), x = tx - Math.round(Math.sin(k * Math.PI * 0.5) * 3) + Math.round(Math.sin(y * 0.6 + s.t * 20) * 0.6);
      px(g, x, y, 2, 1, y % 4 === 0 ? '#effcff' : '#8fd2e6');
    }
    if (flow >= 1) {
      g.globalAlpha = 0.75; ell(g, tx - 3, floorY, 5, 1, '#e6faff');
      g.globalAlpha = 0.85;
      for (let n = 0; n < 6; n++) {
        const k = (s.t * 2.8 + n * 0.41) % 1, a = Math.PI + 0.35 + (n / 5) * 2.4;
        px(g, tx - 3 + Math.cos(a) * (3 + k * 7), floorY + Math.sin(a) * (2 + k * 2) - Math.sin(k * Math.PI) * 4, 1, 1, '#f4feff');
      }
      // Percikan kecil di kaki teko.
      for (let n = 0; n < 7; n++) {
        const k = (s.t * 2.4 + n * 0.33) % 1, a = 0.25 + (n / 6) * 2.65;
        px(g, cx + Math.cos(a) * (23 + k * 7), floorY + 2 + Math.sin(a) * (4 + k * 2) - Math.sin(k * Math.PI) * 3, 1, 1, '#f4feff');
      }
    }
    g.globalAlpha = 1;
  }
  function drawPotOverflow(g, age) {
    if (!potOwned()) { drawKettleOverflow(g, age); return; }
    // Air melimpah sebagai lapisan tipis yang mengikuti lengkung badan panci.
    const cx = POT_IN_SINK[0], rim = POT_IN_SINK[1], flow = Math.min(1, age / 0.45);
    for (let i = -35; i <= 35; i++) {
      const edge = Math.sqrt(Math.max(0, 1 - (i / 37) ** 2)), top = rim + Math.round(edge * 10);
      const wave = Math.sin(i * 0.42 + s.t * 2.4) * 2 + Math.sin(i * 0.17 - s.t * 1.3) * 2;
      const len = Math.max(2, Math.round((47 + wave) * flow));
      g.globalAlpha = 0.2 + edge * 0.14; px(g, cx + i, top, 1, len, '#9bdcec');
      g.globalAlpha = 0.72; px(g, cx + i, top + len - 1, 1, 1, '#d8f6fb');
      if (i % 3 === 0) {
        const speed = 34 + noise(i + 40, 3) * 26, y = (s.t * speed + noise(3, i + 40) * 60) % Math.max(4, len);
        g.globalAlpha = 0.62; px(g, cx + i, top + Math.round(y), 1, 3 + (i & 2), '#effcff');
      }
    }
    g.globalAlpha = 0.95;
    for (let i = -35; i <= 35; i++) px(g, cx + i, rim + Math.round(Math.sqrt(Math.max(0, 1 - (i / 37) ** 2)) * 10), 1, 1, Math.sin(i * 0.7 + s.t * 7) > 0.2 ? '#ffffff' : '#b9eaf3');
    if (flow >= 1) {
      g.globalAlpha = 0.85;
      for (let n = 0; n < 9; n++) {
        const k = (s.t * 2.6 + n * 0.37) % 1, a = 0.25 + (n / 8) * 2.65;
        px(g, cx + Math.cos(a) * (38 + k * 9), 258 + Math.sin(a) * (10 + k * 3) - Math.sin(k * Math.PI) * 4, 1, 1, '#f4feff');
      }
    }
    g.globalAlpha = 1;
  }
  function drawSinkWater(g) {
    const w = s.world, p = sinkSurface(), level = w.sinkWater, dirt = w.sinkDirt || 0;
    if (level > 0.005) {
      const body = dirt > 0.45 ? '#8f8a6a' : dirt > 0.15 ? '#6f9f9f' : '#58aac8';
      g.globalAlpha = Math.min(0.68, 0.3 + level * 0.5);
      poly(g, [[p.bl, p.back], [p.br, p.back], [p.fr, p.front], [p.fl, p.front]], body);
      g.globalAlpha = 0.85; px(g, p.bl, p.back, p.br - p.bl + 1, 1, '#d8f4f8');
      g.globalAlpha = 0.5;
      for (let i = 0; i < 5; i++) {
        const y = Math.round(p.back + 3 + ((s.t * 3 + i * 4.3) % Math.max(4, p.front - p.back - 4)));
        const x = 46 + (noise(i, 7) * 66) + Math.sin(s.t * 1.7 + i) * 5;
        px(g, x, y, 8 + (i % 3) * 4, 1, '#e8fbff');
      }
      g.globalAlpha = 1;
      if (!w.plug && !w.tapOn) {
        for (let n = 0; n < 3; n++) for (let t = 0; t < 1; t += 0.1) {
          const ang = s.t * 7 + n * 2.09 + t * 3.4, r = 2 + t * 9;
          g.globalAlpha = 0.75 * (1 - t); px(g, 130 + Math.cos(ang) * r, 262 + Math.sin(ang) * r * 0.42, 1, 1, '#eafcff');
        }
        g.globalAlpha = 1;
      }
    }
  }
  function drawTapWater(g) {
    const w = s.world, p = sinkSurface(), level = w.sinkWater;
    const mid = (p.back + p.front) / 2;
    if (level > 0.05 && (w.potInSink || w.wokInSink)) {
      // Riak air melingkari alat yang berdiri di bak.
      const kettle = w.potInSink && !potOwned();
      const cx = w.potInSink ? POT_IN_SINK[0] + (kettle ? 15 : 0) : WOK_IN_SINK[0], rx = w.potInSink ? (kettle ? 25 : 38) : 47, ry = w.potInSink ? (kettle ? 6 : 10) : 12;
      const cy = (w.potInSink ? (kettle ? 262 : 260) : 253) - Math.round(level * (kettle ? 6 : 10));
      g.globalAlpha = 0.75;
      for (let a = 0.05; a < Math.PI - 0.05; a += 0.035) px(g, cx + Math.cos(a) * (rx + Math.sin(s.t * 3 + a * 5)), cy + Math.sin(a) * ry, 2, 1, Math.sin(a * 9 + s.t * 2) > 0.3 ? '#effcff' : '#a9dfea');
      g.globalAlpha = 1;
    }
    if (w.tapOn) {
      const end = cupUnderTap() ? s.mouse[1] - 12 : w.potInSink ? POT_IN_SINK[1] + (potOwned() ? 3 : 15) : w.wokInSink ? 250 : level > 0.02 ? Math.round(mid) : 256;
      for (let y = 198; y < end; y++) { const x = 110 + Math.round(Math.sin(y * 0.4 + s.t * 24) * 0.7); px(g, x, y, 3, 1, y % 5 === 0 ? '#e8fbff' : '#8fd2e6'); }
      const r = 6 + Math.round((s.t * 7) % 7);
      g.globalAlpha = 0.75; ell(g, 111, end, 7, 2, '#e6faff'); g.globalAlpha = 0.28; ell(g, 111, end, r + 5, Math.max(2, Math.round(r * 0.45)), '#e6faff'); g.globalAlpha = 1;
      for (let i = 0; i < 4; i++) { const k = (s.t * 4 + i * 0.27) % 1; px(g, 111 + Math.cos(i * 1.9) * k * 12, end - Math.sin(k * Math.PI) * 6, 1, 1, '#f4feff'); }
    }
    if (w.potInSink && w.tapOn && w.potWater >= 1) {
      if (s.potFullT < POT_OVERFLOW_AFTER) {
        // Lima titik menghitung waktu sebelum air meluap.
        const lit = Math.min(5, Math.floor(s.potFullT));
        for (let i = 0; i < 5; i++) { px(g, 56 + i * 9, 192, 7, 3, '#1c1519'); px(g, 57 + i * 9, 193, 5, 1, i < lit ? (lit >= 4 ? '#e8693c' : '#e8b64c') : '#5a4a42'); }
      } else drawPotOverflow(g, s.potFullT - POT_OVERFLOW_AFTER);
    }
    if (s.foam > 0) {
      for (let i = 0; i < 18; i++) {
        const fx = 87 + (noise(i, 2) - 0.5) * 98 + Math.sin(s.t * 3 + i) * 2, fy = p.back + 3 + noise(3, i) * Math.max(6, p.front - p.back - 6);
        g.globalAlpha = Math.min(0.9, s.foam); ell(g, fx, fy, 2 + (i % 3), 1 + (i % 2), '#f8fdff'); g.globalAlpha = 1;
      }
    }
  }
  function drawFanControl(g) {
    const w = s.world, r = FAN_SWITCH;
    if (w.fan) for (let x = 198; x < 424; x += 16) { px(g, x + (Math.floor(s.fanSpin * 3) % 3) * 3, 95, 3, 2, '#c7c2c4'); }
    px(g, r.x, r.y, r.w, r.h, '#17151b'); px(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, '#3b3840');
    const cx = r.x + 7, cy = r.y + 7;
    for (let i = 0; i < 3; i++) { const a = s.fanSpin + i * 2.09; px(g, cx + Math.cos(a) * 3 - 1, cy + Math.sin(a) * 3 - 1, 2, 2, w.fan ? '#d8e6e8' : '#77727a'); }
    px(g, cx, cy, 1, 1, '#17151b');
    px(g, r.x + 16, r.y + 4, 6, 6, '#17151b'); px(g, r.x + 17, r.y + 5, 4, 4, w.fan ? '#74e08a' : '#7a3a34'); if (w.fan) px(g, r.x + 17, r.y + 5, 2, 1, '#d7ffdf');
  }
  function washTarget() {
    const w = s.world;
    if (w.wokInSink) return 'wok';
    return w.things.find(t => t.v === RIGHT && ['cup', 'plate', 'bowl'].includes(t.kind) && inRect(SINK, t.x, t.y)) || (w.sink.length ? 'pile' : null);
  }
  function scrub(x, y, moved) {
    const w = s.world;
    if (!w.tapOn && w.sinkWater < 0.1) { nudge('BUKA KERAN ATAU ISI AIR DULU'); return; }
    const t = washTarget();
    if (!t) { if (s.nudgeT <= 0) nudge('TIDAK ADA YANG PERLU DICUCI'); return; }
    if (t === 'wok') {
      const gain = (Math.min(moved, 16) / 260) * (w.sinkWater >= 0.3 ? 1.4 : 1);
      s.wash = Math.min(1, s.wash + gain); s.foam = 1;
      w.wokGrime = Math.max(0, w.wokGrime - gain);
      if (Math.random() < 0.3) burst(x, y, ['#f8fdff', '#c9eff6', '#8a6a3e'], 2, 22);
      s.meter = { v: RIGHT, x: 90, y: 212, value: s.wash, zone: null, t: 0.4 };
      if (s.wash < 1) return;
      s.wash = 0;
      if (w.sinkWater > 0.02) w.sinkDirt = Math.min(1, (w.sinkDirt || 0) + 0.25);
      w.wok = freshWok(); w.wokGrime = 0; w.wokInSink = false;
      s.flying.wok = { x: WOK_IN_SINK[0], y: WOK_IN_SINK[1], a: 0, t: 0 };
      burst(WOK_IN_SINK[0], WOK_IN_SINK[1] - 8, ['#ffffff', '#ffe2a6', '#c9eff6'], 12, 46);
      nudge('WAJAN BERSIH, KEMBALI KE KOMPOR');
      sfx('cleanSparkle');
      return;
    }
    if (t !== 'pile' && t.kind !== 'cup' && plateCount(t)) { nudge(t.kind === 'bowl' ? 'KOSONGKAN MANGKUK DULU' : 'KOSONGKAN PIRING DULU'); return; }
    s.wash = Math.min(1, s.wash + (Math.min(moved, 16) / 220) * (w.sinkWater >= 0.3 ? 1.4 : 1));
    s.foam = 1;
    if (Math.random() < 0.3) burst(x, y, ['#f8fdff', '#c9eff6'], 2, 22);
    s.meter = { v: RIGHT, x: 90, y: 212, value: s.wash, zone: null, t: 0.4 };
    if (s.wash < 1) return;
    s.wash = 0;
    if (w.sinkWater > 0.02) w.sinkDirt = Math.min(1, (w.sinkDirt || 0) + 0.2);
    if (t === 'pile') { w.sink.pop(); nudge('BERSIH, KEMBALI KE RAK'); }
    else if (t.kind === 'cup') { t.water = 0; t.powder = false; t.spices = {}; t.juice = null; t.dirty = false; t.used = false; cupGoHome(t); nudge('GELAS BERSIH, KEMBALI KE NAMPAN'); }
    else { w.things.splice(w.things.indexOf(t), 1); nudge(t.kind === 'bowl' ? 'MANGKUK BERSIH, KEMBALI KE RAK' : 'PIRING BERSIH, KEMBALI KE RAK'); }
    sfx('cleanSparkle');
  }
  function wipe(x, y, moved) {
    const list = s.world.spills;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      if (p.v !== s.view || Math.abs(p.x - x) > p.r + 12 || Math.abs(p.y - y) > p.r + 8) continue;
      p.a -= Math.min(moved, 16) / 55;
      if (p.a <= 0) { list.splice(i, 1); burst(p.x, p.y, ['#f5eddb', '#cfc7ad'], 3, 16); sfx('wipeDone'); if (!list.length) nudge('DAPUR KINCLONG!'); }
    }
    if (s.view === LEFT) {
      const w = s.world, key = blenderOwn() && inRect(BLENDER_ZONE, x, y) && !holding('blender') ? 'blenderGrime' : inRect(COBEK_ZONE, x, y) ? 'cobekGrime' : atBatter(x, y) && !holding('batterBowl') ? 'bowlGrime' : null;
      if (!key || w[key] <= 0) return;
      w[key] = Math.max(0, w[key] - Math.min(moved, 16) / 300);
      if (Math.random() < 0.2) burst(x, y, ['#f5eddb', '#8a6a3e'], 1, 14);
      if (w[key] === 0) { nudge(GRIME_NAME[key] + ' BERSIH'); sfx('wipeDone'); }
      return;
    }
    if (s.view !== RIGHT) return;
    const w = s.world, key = inRect(WOK_ZONE, x, y) ? (w.wok.items.length || w.wokInSink ? null : 'wokGrime') : !w.potInSink && overPotSpot(x, y) ? 'potGrime' : inRect({ x: 176, y: 214, w: 292, h: 74 }, x, y) ? 'stoveGrime' : null;
    if (!key || w[key] <= 0) return;
    w[key] = Math.max(0, w[key] - Math.min(moved, 16) / 420);
    if (Math.random() < 0.2) burst(x, y, ['#f5eddb', '#8a6a3e'], 1, 14);
    if (w[key] === 0) { nudge({ wokGrime: 'WAJAN', potGrime: 'PANCI', stoveGrime: 'KOMPOR' }[key] + ' BERSIH'); sfx('wipeDone'); }
  }
  // Noda kecil di alat; makin kotor makin banyak.
  function drawGrimeSpots(g, cx, cy, rx, ry, level, seed, colors) {
    const n = Math.round((level || 0) * 16);
    if (n < 2) return;
    for (let i = 0; i < n; i++) {
      const a = noise(i, seed) * 6.28, r = Math.sqrt(noise(seed, i + 9));
      g.globalAlpha = 0.3 + level * 0.35;
      ell(g, Math.round(cx + Math.cos(a) * rx * r), Math.round(cy + Math.sin(a) * ry * r), 1 + (i % 3), 1, colors[i % colors.length]);
    }
    g.globalAlpha = 1;
  }
  const dirtyWord = level => (level > 0.7 ? ' KOTOR' : level > 0.35 ? ' AGAK KOTOR' : '');
  // Adonan: tepung, telur, dan air diaduk sampai rata, lalu dipakai membalut irisan.
  function syncBatterSpot() {
    const p = s.world.batterSpot;
    BATTER.v = p.v; BATTER.x = p.x; BATTER.y = p.y;
    BATTER_ZONE.x = p.x - 34; BATTER_ZONE.y = p.y - 16;
    TOOL_DEFS.batterBowl.v = p.v; TOOL_DEFS.batterBowl.home = [p.x, p.y];
    TOOL_DEFS.whisk.v = p.v; TOOL_DEFS.whisk.home = [p.x + 8, p.y - 2];
  }
  const atBatter = (x, y) => s.view === BATTER.v && inRect(BATTER_ZONE, x, y);
  const batterThick = b => (b.flour + b.water > 0 ? b.flour / (b.flour + b.water) : 0);
  const batterReady = b => b.mix >= 1 && b.flour > 0 && b.water > 0;
  const eggOnly = b => b.egg > 0 && !b.flour && !b.water;
  const eggReady = b => eggOnly(b) && b.mix >= 1;
  const batterWord = b => { const t = batterThick(b); return t < BATTER_THICK[0] ? 'ENCER' : t > BATTER_THICK[1] ? 'KENTAL' : 'PAS'; };
  const batterName = b => {
    if (!b.flour && !b.water && !b.egg) return 'MANGKUK ADONAN';
    if (eggOnly(b)) return b.mix >= 1 ? 'TELUR KOCOK' : 'TELUR PECAH';
    if (batterReady(b)) return 'ADONAN ' + (b.sagu > 0 ? 'SAGU ' : '') + batterWord(b) + (b.egg ? ' TELUR' : '');
    if (!b.flour) return 'MANGKUK, BELUM ADA TEPUNG';
    if (!b.water) return 'MANGKUK, BELUM ADA AIR';
    return 'ADONAN BELUM RATA';
  };
  const batterChanged = b => { b.mix = Math.min(b.mix, 0.55); s.meter = { v: BATTER.v, x: BATTER.x, y: Math.max(26, BATTER.y - 30), value: batterThick(b), zone: BATTER_THICK, t: 0.7 }; };
  function drawBatterContents(g, b) {
    const total = b.flour + b.water;
    if (!total && !b.egg) return;
    const k = Math.min(1, b.mix), fill = Math.min(1, total / 1.2), rx = Math.round(15 + 12 * fill), ry = Math.max(2, Math.round(3 + 3 * fill)), y0 = 3 - Math.round(fill * 2);
    if (!total && k >= 0.6) {
      const er = 13 + b.egg * 4;
      ell(g, 0, 4, er, 4, '#c9962f'); ell(g, 0, 3, er - 1, 3, '#f2c94f'); ell(g, -4, 2, Math.round(er * 0.5), 1, '#fff0a8');
      for (let a = 0; a < 4.2; a += 0.14) px(g, Math.cos(a + s.mixTurn) * (3 + a * 2), 3 + Math.sin(a + s.mixTurn) * (1 + a * 0.5), 1, 1, '#d9a53a');
      return;
    }
    if (total) {
      const thick = batterThick(b), base = thick > BATTER_THICK[1] ? '#ead5a2' : thick < BATTER_THICK[0] ? '#f3e7c9' : '#f0dca8';
      ell(g, 0, y0 + 1, rx, ry, k > 0.4 ? '#c9ae78' : b.water > b.flour ? '#7fa7ae' : '#cfc3ac');
      ell(g, 0, y0, rx - 1, Math.max(1, ry - 1), k > 0.4 ? base : b.water > 0 && !b.flour ? '#a9d5de' : '#f6efe0');
      if (b.water > 0 && b.flour > 0 && k < 0.5) { g.globalAlpha = 0.6 * (1 - k * 2); ell(g, 7, y0 + 1, Math.round(rx * 0.55), Math.max(1, ry - 2), '#9fd0da'); g.globalAlpha = 1; }
      if (b.flour > 0 && k < 1) scatter(g, 0, y0, rx - 4, Math.max(1, ry - 2), Math.round(22 * (1 - k)) + 1, ['#fffaf0', '#d9c9a6', '#c4b28d'], 6);
      if (k > 0.2) for (let n = 0; n < 2; n++) for (let a = 0; a < 4.4; a += 0.1) {
        const r = (0.25 + n * 0.3 + a * 0.06) * rx, ang = a + s.mixTurn + n * 2;
        px(g, Math.cos(ang) * r, y0 + Math.sin(ang) * r * 0.3, 1, 1, '#d4b878');
      }
    }
    if (b.egg && k < 0.6) for (let n = 0; n < b.egg; n++) { const ex = -9 + n * 15, ey = y0 - 1 + n; ell(g, ex, ey, 6, 3, '#fff8ea'); ell(g, ex, ey, 3, 2, '#e8a93c'); px(g, ex - 1, ey - 1, 1, 1, '#ffe9a8'); }
    else if (b.egg && total) scatter(g, 0, y0, rx - 5, Math.max(1, ry - 2), 8, ['#efc768'], 3);
  }
  function drawDough(g) {
    const d = s.world.dough;
    if (!d) return;
    const cx = d.x, cy = d.y || 252;
    g.save(); g.translate(cx, cy); g.scale(0.8, 1); g.translate(-cx, -cy);
    if (d.stage === 'adonan') {
      const k = d.roll, rx = Math.round(13 + k * 19), ry = Math.max(3, Math.round(8 - k * 2));
      g.globalAlpha = 0.28; ell(g, cx + 2, cy + 4, rx + 1, ry, '#160f18'); g.globalAlpha = 1;
      ell(g, cx, cy + 1 + Math.round(k), rx, ry, '#b99d6d'); ell(g, cx, cy - 1 + Math.round(k * 2), rx - 1, Math.max(2, ry - 1), '#f0dfb8'); ell(g, cx - Math.round(rx * 0.3), cy - 3 + Math.round(k * 2), Math.round(rx * 0.4), Math.max(1, ry - 4), '#fff7e4');
    } else if (d.stage === 'kulit') {
      poly(g, [[cx - 33, cy - 7], [cx + 30, cy - 9], [cx + 35, cy + 7], [cx - 29, cy + 9]], '#b99d6d');
      poly(g, [[cx - 32, cy - 8], [cx + 29, cy - 10], [cx + 34, cy + 6], [cx - 28, cy + 8]], '#f3e4c2');
      px(g, cx - 25, cy - 6, 34, 1, '#fff9ea');
      const lines = Math.floor(d.cut * 10);
      for (let n = 0; n < lines; n++) px(g, cx - 27 + n * 6, cy - 7, 1, 14, '#b99d6d');
    } else {
      g.globalAlpha = 0.28; ell(g, cx + 2, cy + 5, 25, 5, '#160f18'); g.globalAlpha = 1;
      ell(g, cx, cy + 3, 25, 7, '#b99a58');
      for (let n = 0; n < 13; n++) curve(g, cx - 24, cy - 3 + n * 0.8, cx + (n % 2 ? 11 : -11), cy - 8 + n * 1.3, cx + 24, cy - 2 + n * 0.7, n % 3 ? '#f2d98f' : '#d9b65f', 1);
    }
    g.restore();
  }
  function drawBatterBowl(g, x, y, a) {
    g.save(); g.translate(Math.round(x), Math.round(y)); if (a) g.rotate(a);
    g.drawImage(sprites.batterBowl.c, -sprites.batterBowl.ax, -sprites.batterBowl.ay);
    drawBatterContents(g, s.world.batter);
    drawGrimeSpots(g, 0, 10, 26, 4, s.world.bowlGrime, 5, ['#c9a56a', '#9a7a4a']);
    g.restore();
  }
  function drawBatter(g) {
    if (!holding('batterBowl')) {
      const fly = s.flying.batterBowl, k = fly ? 1 - (1 - fly.t) ** 3 : 1;
      if (!fly) { g.globalAlpha = 0.42; ell(g, BATTER.x + 3, BATTER.y + 18, 30, 4, '#160f18'); g.globalAlpha = 1; }
      drawBatterBowl(g, fly ? fly.x + (BATTER.x - fly.x) * k : BATTER.x, fly ? fly.y + (BATTER.y - fly.y) * k - Math.sin(k * Math.PI) * 5 : BATTER.y, fly ? fly.a * (1 - k) : 0);
    }
    if (!holding('batterBowl') && !s.flying.batterBowl) drawTool(g, 'whisk');
  }
  const markEgg = (list, from) => {
    const last = list[list.length - 1];
    if (last && last.food === 'egg' && (from.cracked || from.beaten)) { last.cracked = !!from.cracked; last.beaten = !!from.beaten; }
  };
  function pourParts(holder, into, x, y) {
    const w = s.world, target = into === addToWok ? w.wok : w.pot;
    holder.parts.splice(0).forEach(part => {
      const before = target.parts.length;
      into(part.food, part.item, x, y, part.cook);
      if (target.parts.length > before) { markEgg(target.parts, part); if (part.beaten && into === addToWok) w.wok.stir = Math.max(w.wok.stir, 100); }
    });
    mergeSpices(target, holder);
    if (holder.salt) target.salt = Math.max(target.salt || 0, holder.salt);
    if (!plateCount(holder)) { holder.spices = {}; holder.salt = 0; holder.marT = 0; }
    holder.lastName = comboName(holder);
  }
  function pourBatter(dt) {
    const w = s.world, b = w.batter, eggs = eggOnly(b), beaten = eggReady(b);
    if (!eggs && !batterReady(b)) { s.pourT = 0; return 0; }
    const [bx, by] = wokPosition(), tx = bx - 26, ty = by + 8;
    const holder = w.things.filter(t => !t.dirty && t.v === s.view && (t.kind === 'plate' || t.kind === 'bowl') && Math.abs(tx - t.x) < 30 && ty > t.y - 62 && ty < t.y + 12).sort((p, q) => q.y - p.y)[0];
    const overWok = s.view === RIGHT && !w.wokInSink && overWokForSalt(tx, ty), overPot = s.view === RIGHT && !w.potInSink && overPotForSalt(tx, ty);
    if (!holder && !overWok && !overPot) { s.pourT = 0; return 0; }
    if (s.tilt < -0.5) {
      const [mx, my] = rotPoint(bx, by, s.tilt, -33, 0), end = holder ? holder.y - 4 : overWok ? 246 : POT.top + 3;
      s.stream = { v: s.view, x: mx, y: my, endY: Math.max(my + 3, end), c: beaten ? '#f2c94f' : eggs ? '#fbf1d8' : '#f0dca8' };
      s.pourT += dt;
      if (s.pourT > 0.5) {
        const food = eggs ? 'egg' : 'adonan', count = eggs ? b.egg : 1;
        for (let n = 0; n < count; n++) {
          const flag = { cracked: eggs && !beaten, beaten };
          if (holder) { addToPlate(holder, food, null, holder.x, holder.y, null); if (eggs) markEgg(holder.parts, flag); }
          else if (overWok) { addToWok(food, null, 262, 240, null); if (eggs) markEgg(w.wok.parts, flag); if (beaten) w.wok.stir = Math.max(w.wok.stir, 100); }
          else { addToPot(food, null, POT.x, POT.top, null); if (eggs) markEgg(w.pot.parts, flag); }
        }
        w.batter = freshBatter(); s.pourT = 0;
        nudge(beaten ? 'TELUR KOCOK DITUANG' : eggs ? 'TELUR DITUANG' : 'ADONAN DITUANG');
      }
    }
    return -0.85;
  }
  function dipInBatter(hand) {
    const b = s.world.batter;
    if (!hand.item || !hand.food || !hand.food.endsWith('+') || !batterReady(b)) return;
    if (hand.food === 'banana+') { hand.item.coated = true; hand.food = 'coated'; mark('coat'); }
    else { hand.item.battered = true; hand.food = hand.item.type + '~'; }
    hand.item.crust = batterWord(b); hand.item.sagu = b.sagu > 0;
    const total = b.flour + b.water, keep = Math.max(0, 1 - 0.2 / total);
    b.flour *= keep; b.water *= keep; b.sagu *= keep;
    burst(BATTER.x, BATTER.y - 4, ['#f0dca8', '#fffaf0'], 8, 28);
    sfx('dip');
    nudge(FOOD_LABEL[hand.food] + ' TERBALUR ADONAN ' + hand.item.crust);
    if (b.flour + b.water < 0.08) s.world.batter = freshBatter();
  }

  // Blender: bahan dan air menjadi jus, atau cabai dan bawang menjadi sambal.
  function blendResult(b) {
    const foods = [...new Set(b.parts.map(p => p.food.replace('+', '')))];
    if (!foods.length) return null;
    if (foods.some(f => ['chili', 'shallot', 'bawangputih'].includes(f))) return { kind: 'sambal', name: 'BUMBU HALUS', c: '#a83c32' };
    const rgbList = foods.map(f => rgb(BLEND_COLORS[f]));
    const mix = [0, 1, 2].map(n => Math.round(average(rgbList.map(col => col[n]))));
    const color = '#' + mix.map(n => n.toString(16).padStart(2, '0')).join('');
    return { kind: 'juice', name: foods.length > 1 ? 'JUS CAMPUR' : 'JUS ' + FOOD_LABEL[foods[0]], c: color };
  }
  function addToBlender(f, hand, x, y) {
    const w = s.world, b = w.blender, loose = () => putThing({ kind: 'food', ...newPart(f, hand.item, hand.cook) }, x, y + 44);
    if (FOOD_SIZE[f] && BLEND_COLORS[f]) { nudge('IRIS DULU SEBELUM DIBLENDER'); loose(); return; }
    if (!BLENDABLE[f]) { nudge('BAHAN INI TIDAK BISA DIBLENDER'); loose(); return; }
    if (b.result || b.level > 0) { nudge('KOSONGKAN BLENDER DULU'); loose(); return; }
    if (b.parts.length >= 4) { nudge('BLENDER PENUH'); loose(); return; }
    b.parts.push(newPart(f, hand.item, hand.cook));
    burst(414, 150, [BLEND_COLORS[f.replace('+', '')], '#fff6e2'], 5, 24);
    sfx('dropBlender');
    if (blendResult(b).kind === 'juice' && b.water < JUICE_WATER) nudge('TAMBAH AIR, LALU TAHAN TOMBOL');
    else nudge('TAHAN TOMBOL UNTUK MEMBLENDER');
  }
  function drawBlenderContents(g, b) {
    const preview = b.result || (b.parts.length ? blendResult(b) : null), k = b.result ? 1 : b.level;
    const fill = b.result ? b.amount : Math.min(1, b.water + b.parts.length * 0.16);
    const rows = Math.round(46 * Math.min(1, fill));
    for (let n = 0; n < rows; n++) {
      const y = 26 - n, half = Math.max(2, Math.round(14 - (5 * (y + 24)) / 52) - 1);
      if (k > 0.02 && preview) { g.globalAlpha = 0.45 + k * 0.5; px(g, -half, y, half * 2 + 1, 1, preview.c); }
      if (k < 1 && b.water > 0 && n < Math.round(46 * b.water)) { g.globalAlpha = 0.45 * (1 - k); px(g, -half, y, half * 2 + 1, 1, '#8fd2e6'); }
    }
    g.globalAlpha = 1;
    if (!b.result) b.parts.forEach((part, i) => {
      const spin = s.blending ? s.t * 24 : 0, a = i * 2.3 + spin, r = s.blending ? 6 * (1 - k) : 5;
      const cx = Math.round(Math.cos(a) * r), cy = Math.round(20 - i * 6 + Math.sin(a) * 2), col = BLEND_COLORS[part.food.replace('+', '')] || '#d8c8aa';
      const size = Math.max(1, Math.round(5 * (1 - k * 0.8)));
      ell(g, cx, cy + 1, size, Math.max(1, size - 1), '#3a2622'); ell(g, cx, cy, size, Math.max(1, size - 1), col); px(g, cx - 2, cy - 1, 2, 1, '#fff6e2');
    });
    drawSpiceSpecks(g, b.spices, 0, 26 - Math.max(2, rows - 2), 7, 1);
    if (rows > 3 && k > 0.5) { g.globalAlpha = 0.7; const y = 26 - rows, half = Math.max(2, Math.round(14 - (5 * (y + 24)) / 52) - 1); px(g, -half, y, half * 2 + 1, 1, '#fff6e2'); g.globalAlpha = 1; }
  }
  function drawBlenderJar(g, x, y, a) {
    g.save(); g.translate(Math.round(x), Math.round(y)); if (a) g.rotate(a);
    drawBlenderContents(g, s.world.blender);
    g.drawImage(sprites.blender.c, -sprites.blender.ax, -sprites.blender.ay);
    drawGrimeSpots(g, 0, 4, 11, 18, s.world.blenderGrime, 3, ['#7d8a5a', '#a48a5e']);
    g.restore();
  }
  function drawBlender(g) {
    const b = s.world.blender, ready = b.parts.length > 0, [hx, hy] = TOOL_DEFS.blender.home, on = s.blending;
    const r = BLENDER_BTN, dip = on ? 1 : 0;
    px(g, r.x + 3, r.y + 3 + dip, r.w - 6, r.h - 6, '#141218'); px(g, r.x + 4, r.y + 3 + dip, r.w - 8, r.h - 8, on ? '#e8693c' : ready ? '#f0b33c' : '#6d6a73');
    px(g, r.x + 5, r.y + 4 + dip, r.w - 10, 1, on ? '#ffd9a8' : ready ? '#ffeab0' : '#9b98a0');
    if (holding('blender')) return;
    const fly = s.flying.blender, k = fly ? 1 - (1 - fly.t) ** 3 : 1;
    const jitter = on ? Math.round(Math.sin(s.t * 70)) : 0;
    const x = fly ? fly.x + (hx - fly.x) * k : hx + jitter, y = fly ? fly.y + (hy - fly.y) * k - Math.sin(k * Math.PI) * 5 : hy + (on ? Math.round(Math.cos(s.t * 83) * 0.6) : 0);
    drawBlenderJar(g, x, y, fly ? fly.a * (1 - k) : 0);
    if (on && !b.result) { px(g, 389, 140, 3, 1, '#ffe9bd'); px(g, 437, 146, 3, 1, '#ffe9bd'); px(g, 388, 156, 2, 1, '#ffe9bd'); px(g, 438, 162, 2, 1, '#ffe9bd'); }
  }
  function pourBlender(dt) {
    const w = s.world, b = w.blender, r = b.result, [jx, jy] = wokPosition(), tx = jx - 32, ty = jy + 4;
    const hasStuff = b.parts.length || b.water > 0 || b.result;
    const near = kinds => w.things.filter(t => (t.kind === 'cup' || !t.dirty) && t.v === s.view && kinds.includes(t.kind) && Math.abs(tx - t.x) < 24 && ty > t.y - 62 && ty < t.y + 8).sort((p, q) => q.y - p.y)[0];
    const pouring = target => { const [mx, my] = rotPoint(jx, jy, s.tilt, -17, -28); s.stream = { v: s.view, x: mx, y: my, endY: Math.max(my + 3, target), c: r ? r.c : '#8fd2e6' }; };
    if (s.view === LEFT && hasStuff && Math.abs(jx - TRASH.x) < 62 && jy > 150 && jy < 290) {
      if (s.tilt < -0.8) { pouring(TRASH.y); s.pourT += dt; if (s.pourT > 0.55) { w.blender = freshBlender(); s.pourT = 0; nudge('ISI BLENDER DIBUANG'); burst(TRASH.x, TRASH.y - 2, ['#d9b95c', '#e9dfc8'], 8, 30); } }
      return -1.25;
    }
    if (!r) { s.pourT = 0; return 0; }
    if (r.kind === 'juice') {
      const cup = near(['cup']);
      if (!cup) { s.pourT = 0; return 0; }
      if (cupDirty(cup)) { nudge('GELAS KOTOR, CUCI DULU'); return 0; }
      if (cup.powder || (cup.water > 0 && cup.juice && cup.juice.name !== r.name)) { nudge('GELAS HARUS KOSONG DULU'); return 0; }
      if (s.tilt < -0.8 && cup.water < 1) {
        const used = Math.min(b.amount, dt / 1.1);
        cup.juice = { name: r.name, c: r.c }; cup.cold = true;
        cup.water = Math.min(1, cup.water + used * 0.95); b.amount -= used;
        mergeSpices(cup, b); pouring(cup.y - 16);
        s.meter = { v: s.view, x: cup.x, y: Math.max(26, cup.y - 47), value: cup.water, zone: WATER_ZONE, t: 0.25 };
        if (b.amount <= 0.01) { w.blender = freshBlender(); nudge('JADI ' + r.name + '!'); sfx('pourDone'); }
      }
      return -1.25;
    }
    const holder = near(['plate', 'bowl']), overWok = s.view === RIGHT && !w.wokInSink && overWokForSalt(tx, ty), overPot = s.view === RIGHT && !w.potInSink && overPotForSalt(tx, ty);
    if (!holder && !overWok && !overPot) { s.pourT = 0; return 0; }
    if (s.tilt < -0.8) {
      pouring(holder ? holder.y - 4 : overWok ? 246 : POT.top + 3); s.pourT += dt;
      if (s.pourT > 0.5) {
        const spiced = { spices: b.spices };
        if (holder) { addToPlate(holder, 'bumbu', null, holder.x, holder.y, bumbuCook('halus')); mergeSpices(holder, spiced); }
        else if (overWok) { addToWok('bumbu', null, 262, 240, bumbuCook('halus')); mergeSpices(w.wok, spiced); }
        else { addToPot('bumbu', null, POT.x, POT.top, bumbuCook('halus')); mergeSpices(w.pot, spiced); }
        w.blender = freshBlender(); s.pourT = 0; nudge('BUMBU HALUS DITUANG');
      }
    }
    return -1.25;
  }

  function checkServed() {
    const w = s.world;
    if (!s.recipe || guestWants(s.recipe)) return;
    if (RECIPES[s.recipe].soup) { if (bowls().some(b => b.dish && b.dish.id === s.recipe && b.fill >= 0.6 && inServe(b))) mark('served'); return; }
    if (RECIPES[s.recipe].drink) { if (w.done.jPour && cups().some(cup => inServe(cup) && drinkOf(cup) === s.recipe)) mark('served'); return; }
    if (BREWS.includes(s.recipe)) { if (w.done.pour && cups().some(cup => inServe(cup) && isBrewOf(cup, s.recipe))) mark('served'); return; }
    if (w.things.some(t => t.kind === 'plate' && t.dish && t.dish.id === s.recipe && inServe(t))) mark('served');
  }
  // Benda di tangan (termasuk isi dulang yang sedang dibawa) tetap dihitung, supaya langkah tidak mundur saat dibawa.
  function handParts() {
    const h = s.hand;
    if (!h || h.tool) return [];
    if (h.food === 'tray') return (h.tray && h.tray.parts) || [];
    if (h.food === 'bowl') return (h.bowl && h.bowl.parts) || [];
    if (h.food === 'plateEmpty' || h.food === 'plateReady') return (h.plate && h.plate.parts) || [];
    return [];
  }
  const heldHas = food => !!s.hand && (s.hand.food === food || handParts().some(p => p.food === food));
  function syncDone() {
    // Langkah selalu dibaca dari kondisi nyata, jadi yang sudah dikerjakan tidak diminta lagi.
    const w = s.world, recipe = RECIPES[s.recipe], need = recipe.wok;
    const holders = w.things.filter(t => t.kind === 'plate' || t.kind === 'bowl' || t.kind === 'tray');   // dulang ikut dibaca
    const parts = [...w.wok.parts, ...w.pot.parts, ...w.cobek.parts, ...w.blender.parts, ...holders.flatMap(t => t.parts || []), ...handParts()];
    const all = [...w.board, ...w.things.filter(t => t.item).map(t => t.item), ...parts.map(p => p.item).filter(Boolean), ...(s.hand && s.hand.item ? [s.hand.item] : [])];
    const foods = [...w.things.filter(t => t.kind === 'food').map(t => t.food), ...parts.map(p => p.food), ...(s.hand && s.hand.food ? [s.hand.food] : [])];
    const chopped = type => foods.includes(type + '+') || all.some(it => it.type === type && isChopped(it));
    const hasBumbu = foods.includes('bumbu') || w.cobek.ground >= 1 || !!(w.blender.result && w.blender.result.kind === 'sambal');
    const coated = foods.includes('coated') || all.some(it => it.coated);
    const cooked = need.length > 0 && need.every(f => w.wok.items.includes(f)) && wokAllCooked(w.wok);
    const entries = [...parts, ...w.things.filter(t => t.kind === 'food'), ...w.board.map(item => ({ item }))];
    const alreadyFried = need.length > 0 && need.every(f => entries.some(o => entryFood(o) === f && cookVal(o, 'goreng') >= COOK_GOLD[0]));
    const served = !guestWants(s.recipe) && (recipe.soup ? bowls().some(b => b.dish && b.dish.id === s.recipe && b.fill >= 0.6 && inServe(b))
      : recipe.drink ? cups().some(cup => inServe(cup) && drinkOf(cup) === s.recipe)
      : BREWS.includes(s.recipe) ? cups().some(cup => inServe(cup) && isBrewOf(cup, s.recipe))
        : w.things.some(t => t.kind === 'plate' && t.dish && t.dish.id === s.recipe && inServe(t)));
    const facts = {
      cup: cups().some(cup => (!atHome(cup) && !cupDirty(cup)) || cup.powder), powder: cups().some(cup => cup.powder), boil: w.potHeat >= 1 || cups().some(cup => cup.water > 0 && !cup.cold), pour: cups().some(cup => isKopi(cup) && cup.atSeat === undefined),
      cutBeef: chopped('beef'), beefIn: w.wok.items.includes('beef+'),
      cutBanana: chopped('banana') || coated, coat: coated, cutChili: chopped('chili') || hasBumbu, cutShallot: chopped('shallot') || hasBumbu,
      toCobek: w.cobek.items.length >= 2 || ['chili+', 'shallot+'].every(f => w.blender.parts.some(p => p.food === f)) || hasBumbu, ground: hasBumbu, oil: alreadyFried || w.wok.oil >= MIN_AMOUNT, fire: alreadyFried || w.flameL > 0, inWok: w.wok.items.includes('coated'),
      bumbuIn: w.wok.items.includes('bumbu'), eggIn: w.wok.items.includes('egg'), riceIn: w.wok.items.includes('rice'), soy: w.wok.soy >= SEASON_DONE, salt: w.wok.salt >= SEASON_DONE,
      cooked, plateOut: w.things.some(t => t.kind === 'plate' && t.v === RIGHT && !t.dirty && t.atSeat === undefined),
      plated: w.things.some(t => t.kind === 'plate' && t.dish && t.dish.id === s.recipe && t.atSeat === undefined),   // yang sudah di meja pelanggan lain tidak dihitung
      potBeef: w.pot.parts.some(p => p.food === 'beef+'), potShallot: w.pot.parts.some(p => p.food === 'shallot+'), potBumbu: w.pot.parts.some(p => p.food === 'bumbu'),
      potSalt: w.pot.salt >= SEASON_DONE, simmer: (recipe.soup || []).every(f => potFoods().includes(f)) && potAllCooked(), bowlOut: bowls().some(b => !b.dirty && b.atSeat === undefined && (!b.dish || b.dish.id === s.recipe)),
      ladled: bowls().some(b => b.dish && b.dish.id === s.recipe && b.fill >= 0.6 && b.atSeat === undefined), served,
    };
    recipe.steps.forEach(st => {
      const [kind, val] = st.key.split(':');
      if (!val) return;
      const dipped = foods.includes(val + '~') || foods.includes(val + '^') || all.some(it => it.type === val && (it.battered || it.coated));
      if (kind === 'cut') facts[st.key] = chopped(val) || dipped;
      if (kind === 'bat') facts[st.key] = dipped;
      if (kind === 'mk') facts[st.key] = foods.includes(val) || (!!w.dough && w.dough.stage === val);
      if (kind === 'in') facts[st.key] = w.wok.items.includes(val);
      if (kind === 'pin') facts[st.key] = potFoods().includes(val);
      if (kind === 'sp') facts[st.key] = ((recipe.soup ? w.pot : w.wok).spices[val] || 0) >= SPICE_DONE;
      if (kind === 'sc') facts[st.key] = (((recipe.soup ? w.pot : w.wok).spices || {})[val] || 0) >= SEASON_DONE;
    });
    // Isi air dan adonan adalah langkah resmi. Dibaca dari kondisi nyata, dan tetap selesai kalau langkah sesudahnya sudah jalan
    // (air dipakai atau adonan diambil tidak membuat langkahnya mundur).
    if (recipe.steps.some(st => st.key === 'fill')) {
      const LATER = ['pour', 'potBeef', 'potShallot', 'potBumbu', 'potSalt', 'simmer', 'ladled', 'served'];
      facts.fill = (w.potWater >= 0.3 && !w.potInSink) || recipe.steps.some(st => (LATER.includes(st.key) || st.key.startsWith('pin:')) && facts[st.key]);
    }
    const doughSt = recipe.steps.find(st => st.dough);
    if (doughSt) {
      const kental = doughSt.dough.kind === 'mk', b = w.batter, needFlour = kental ? 0.6 : 0.3;
      const nextKey = (recipe.steps.find(st => st.key.startsWith('mk:') || st.key.startsWith('bat:')) || {}).key;
      facts.dFlour = b.flour >= needFlour;
      facts.dWater = b.flour >= needFlour && b.water > 0;
      facts.dMix = (batterReady(b) && (!kental || batterWord(b) === 'KENTAL')) || (kental && !!w.dough);
      facts.dRoll = (!!w.dough && w.dough.stage !== 'adonan') || foods.includes('kulit') || foods.includes('mie');
      let after = !!facts[nextKey];
      ['dRoll', 'dMix', 'dWater', 'dFlour'].forEach(k => { if (recipe.steps.some(st => st.key === k)) { facts[k] = !!facts[k] || after; after = facts[k]; } });
    }
    if (recipe.marinate) {
      const meat = recipe.marinate.meat, inWok = w.wok.items.includes(meat), mb = marBowl(meat), sp = (mb && mb.spices) || {};
      facts.mBowl = inWok || bowls().some(b => !b.dirty) || !!(s.hand && s.hand.bowl);
      facts.mIn = inWok || !!mb;
      facts['mSc:cuka'] = inWok || (sp.cuka || 0) >= SEASON_DONE;
      facts['mSc:kecapasin'] = inWok || (sp.kecapasin || 0) >= SEASON_DONE;
      facts.mSalt = inWok || (!!mb && (mb.salt || 0) >= SEASON_DONE);
      facts['mSp:lada'] = inWok || (sp.lada || 0) >= SPICE_DONE;
      facts.marinate = inWok || (!!mb && (mb.marT || 0) >= recipe.marinate.time);
    }
    if (recipe.drink) {
      const fruit = recipe.drink + '+', made = !!(w.blender.result && w.blender.result.name === recipe.name), poured = cups().some(cup => drinkOf(cup) === s.recipe && cup.atSeat === undefined);
      facts.blIn = w.blender.parts.some(p => p.food === fruit) || made || poured;
      facts.blWater = w.blender.water >= JUICE_WATER || made || poured;
      facts.blend = made || poured;
      facts.jPour = cups().some(cup => cup.atSeat === undefined && drinkOf(cup) === s.recipe && (cup.water >= WATER_ZONE[0] || !made));
      facts['cut:' + recipe.drink] = facts['cut:' + recipe.drink] || facts.blIn;
    }
    // Kalau masakan sudah jadi, semua langkah sebelumnya otomatis dianggap selesai.
    let finishedUpTo = -1;
    recipe.steps.forEach((st, i) => { if (['pour', 'jPour', 'plated', 'ladled', 'served'].includes(st.key) && facts[st.key]) finishedUpTo = i; });
    w.done = {};
    recipe.steps.forEach((st, i) => { if (i <= finishedUpTo || facts[st.key]) w.done[st.key] = true; });
    if (recipe.steps.every(st => w.done[st.key])) finishDish();
  }
  function deliver() {
    const w = s.world;
    w.things.filter(t => servablePlate(t) && inServe(t) && !guestWantsThing(t)).forEach(t => addDirty(t.kind));
    w.things = w.things.filter(t => !(servablePlate(t) && inServe(t) && !guestWantsThing(t)));
    cups().forEach(cup => {
      if (inServe(cup) && cupServable(cup) && !guestWantsThing(cup)) cupToSink(cup);
    });
    burst(SERVE_X, 244, ['#ffe2a6', '#f5eddb'], 8, 40); sfx('serveBell');
    s.savedFlash = 1.6; saveGame();
  }
  const canDeliver = () => s.view === FRONT && !s.hand && !s.result && s.world.things.some(t => inServe(t) && !guestWantsThing(t) && (servablePlate(t) || (t.kind === 'cup' && cupServable(t))));

  function finishDish(host = null, hostId = null) {
    const w = s.world, id = hostId || s.recipe, recipe = RECIPES[id], isHost = t => (host ? t === host : inServe(t));
    const dish = w.things.find(t => t.kind === 'plate' && t.dish && t.dish.id === id && isHost(t));
    const f = dish ? dish.dish.final : {};
    let rows;
    if (BREWS.includes(id)) {
      const cup = cups().filter(t => isHost(t) && isBrewOf(t, id)).sort((a, b) => b.water - a.water)[0];
      rows = [['TAKARAN AIR', closeness(cup ? cup.water : 0, WATER_ZONE[0], WATER_ZONE[1])]];
    }
    const drinkCup = recipe.drink ? cups().filter(t => isHost(t) && drinkOf(t) === id).sort((a, b) => b.water - a.water)[0] : null;
    if (recipe.drink) rows = [['IRISAN', average(w.cutNeat)], ['TAKARAN', closeness(drinkCup ? drinkCup.water : 0, WATER_ZONE[0], WATER_ZONE[1])]];
    if (id === 'pisang') rows = [['IRISAN', average(w.cutNeat)], ['KEMATANGAN', closeness(f.level, COOK_GOLD[0], COOK_GOLD[1])], ['DUA SISI', f.balance]];
    if (id === 'nasi') rows = [['IRISAN', average(w.cutNeat)], ['BUMBU', average([closeness(f.soy, ...SEASON_ZONE), closeness(f.salt, ...SEASON_ZONE)])], ['KEMATANGAN', closeness(f.level, COOK_GOLD[0], COOK_GOLD[1])]];
    if (id === 'daging') rows = [['IRISAN', average(w.cutNeat)], ['BUMBU', average([closeness(f.soy, ...SEASON_ZONE), closeness(f.salt, ...SEASON_ZONE)])], ['KEMATANGAN', closeness(f.level, COOK_GOLD[0], COOK_GOLD[1])]];
    if (recipe.soup) {
      const bowl = bowls().find(b => b.dish && b.dish.id === id && isHost(b)), soup = bowl ? bowl.dish.final : {};
      rows = [['IRISAN', average(w.cutNeat)], ['GARAM', closeness(soup.salt, ...SEASON_ZONE)], ['KEMATANGAN', closeness(soup.level, COOK_GOLD[0], COOK_GOLD[1])], ['TAKARAN KUAH', closeness(bowl ? bowl.fill : 0, WATER_ZONE[0], WATER_ZONE[1])]];
    }
    if (recipe.auto) {
      const host = recipe.soup ? bowls().find(b => b.dish && b.dish.id === id && isHost(b)) : dish;
      const spiced = average(recipe.spices.map(sp => closeness(((host && host.spices) || {})[sp] || 0, 0.15, 0.9)));
      const sauced = (recipe.sauces || []).map(id => closeness(((host && host.spices) || {})[id] || 0, ...SEASON_ZONE));
      if (recipe.soup) { rows.push(['REMPAH', spiced]); if (sauced.length) rows.push(['SAUS', average(sauced)]); }
      else {
        const seasoning = [closeness(f.salt, ...SEASON_ZONE), spiced, ...sauced];
        rows = [['IRISAN', average(w.cutNeat)], ['BUMBU', average(seasoning)], ['KEMATANGAN', closeness(f.level, COOK_GOLD[0], COOK_GOLD[1])]];
        if (f.crust !== null && f.crust !== undefined) rows.push(['LAPISAN', f.crust]);
      }
    }
    // Tumisan terbaik memakai bumbu ulek, masakan berkuah memakai bumbu halus.
    const bumbuFinal = recipe.soup ? (bowls().find(b => b.dish && b.dish.id === id && isHost(b)) || { dish: { final: {} } }).dish.final : f;
    const usesBumbu = (recipe.items || [...(recipe.wok || []), ...(recipe.soup || [])]).includes('bumbu');
    const wrongTool = usesBumbu && !!bumbuFinal.style && bumbuFinal.style !== (recipe.soup ? 'halus' : 'ulek');
    if (usesBumbu && bumbuFinal.style) rows.push(['TEKSTUR BUMBU', wrongTool ? 0.5 : 1]);
    const score = average(rows.map(r => r[1])), rawStars = score >= 0.86 ? 3 : score >= 0.62 ? 2 : 1, stars = wrongTool ? Math.min(2, rawStars) : rawStars;
    const flavored = recipe.drink ? drinkCup : BREWS.includes(id) ? cups().filter(t => isHost(t) && isBrewOf(t, id)).sort((a, b) => b.water - a.water)[0] : recipe.soup ? bowls().find(b => b.dish && b.dish.id === id && isHost(b)) : dish;
    const taste = flavored ? tasteText(flavored.spices) : '', spiceList = flavored ? spiceNames(flavored.spices) : '';
    if (host) {
      if (s.recipe === id) { w.cutNeat = []; w.done = {}; s.recipe = null; }
      s.made++; s.best[id] = Math.max(s.best[id] || 0, stars); s.savedFlash = 1.6;
      return { stars, taste };
    }
    // Hidangan yang dinilai langsung diantar, supaya tidak terhitung lagi di pesanan berikutnya.
    if (recipe.drink) { if (drinkCup) cupToSink(drinkCup); }
    else if (BREWS.includes(id)) {
      const cup = cups().filter(t => isHost(t) && isBrewOf(t, id)).sort((a, b) => b.water - a.water)[0];
      if (cup) cupToSink(cup);
    } else {
      const out = recipe.soup ? bowls().find(b => b.dish && b.dish.id === id && isHost(b)) : dish;
      if (out) { w.things.splice(w.things.indexOf(out), 1); addDirty(out.kind); }
    }
    w.cutNeat = []; w.done = {};
    s.made++;
    s.best[id] = Math.max(s.best[id] || 0, stars);
    s.savedFlash = 1.6;
    s.result = { name: recipe.name, taste, spiceList, rows, stars, title: stars === 3 ? 'SEMPURNA!' : stars === 2 ? 'ENAK!' : 'LUMAYAN', t: 0 };
    s.recipe = null;
    sfx('stars', stars);
  }
  function mark(key) {
    const w = s.world;
    if (w.done[key]) return;
    w.done[key] = true;
    if (s.recipe && RECIPES[s.recipe].steps.every(st => w.done[st.key])) finishDish();
  }
  const currentStep = () => (s.recipe ? RECIPES[s.recipe].steps.find(st => !s.world.done[st.key]) : null);

  function locate(food) {
    const w = s.world, board = w.board.find(it => foodOf(it) === food);
    if (board) return { v: LEFT, r: itemBox(board) };
    const thing = w.things.find(t => t.kind === 'food' && (t.item ? foodOf(t.item) : t.food) === food)
      || w.things.find(t => (t.kind === 'plate' || t.kind === 'bowl' || t.kind === 'tray') && (t.parts || []).some(p => p.food === food));
    return thing ? { v: thing.v, r: thingRect(thing) } : null;
  }
  // Panduan adonan: panah pindah ke benda yang harus dipakai pada tiap tahap.
  const doughStep = () => {
    const step = currentStep();
    if (step && step.dough) return step.dough;   // langkah tepung, air, kocok membawa jenis adonannya sendiri
    if (!step || !step.key.includes(':')) return null;
    const [kind, val] = step.key.split(':');
    return kind === 'mk' || kind === 'bat' ? { kind, val } : null;
  };
  const batterWaterCap = () => {
    const d = doughStep(), flour = s.world.batter.flour;
    return !d ? Infinity : flour * (d.kind === 'mk' ? 0.42 : 0.85);
  };
  const plainWaterCup = cup => !cupDirty(cup) && cup.water > 0 && !cup.powder && !cup.juice;
  function batterGuide(want) {
    const w = s.world, b = w.batter, needFlour = want === 'KENTAL' ? 0.6 : 0.3, bowl = { v: BATTER.v, r: BATTER_ZONE };
    if (batterReady(b) && (!want || batterWord(b) === want)) return null;
    const wet = b.water > 0 && batterThick(b) <= (want === 'KENTAL' ? BATTER_THICK[1] : BATTER_THICK[0]);
    if (wet && b.flour >= 1.2) return { ...bowl, text: 'TERLALU ENCER, ANGKAT MANGKUK KE TEMPAT SAMPAH' };
    if (wet) return { v: LEFT, spot: 'flour', text: 'TERLALU ENCER, TAMBAH TEPUNG DARI KARUNG' };
    if (b.flour < needFlour) return { v: LEFT, spot: 'flour', text: '1/4 SERET TEPUNG DARI KARUNG KE MANGKUK' + (needFlour > 0.3 ? ', ' + Math.ceil((needFlour - b.flour) / 0.3 - 0.01) + ' KALI' : '') };
    if (!b.water) {
      const filled = cups().find(plainWaterCup);
      if (filled) return { v: filled.v, r: thingRect(filled), text: '2/4 BAWA GELAS AIR, TAHAN DI ATAS MANGKUK' };
      const empty = cups().find(cup => !cupDirty(cup) && !cup.water && !cup.powder);
      if (!empty) return { v: RIGHT, spot: 'sink', text: 'SEMUA GELAS KOTOR, CUCI DI WASTAFEL' };
      if (!w.tapOn) return { v: RIGHT, r: TAP, text: '2/4 BUKA KERAN UNTUK AMBIL AIR' };
      return { v: empty.v, r: thingRect(empty), text: '2/4 AMBIL GELAS, TAHAN DI BAWAH KERAN' };
    }
    return { ...bowl, text: '3/4 PEGANG KOCOKAN, ADUK DI MANGKUK' };
  }
  function waterCupGuide() {
    const w = s.world, filled = cups().find(plainWaterCup);
    if (filled) return { v: filled.v, r: thingRect(filled), text: 'BAWA GELAS AIR, TAHAN DI ATAS BLENDER' };
    const empty = cups().find(cup => !cupDirty(cup) && !cup.water && !cup.powder);
    if (!empty) return { v: RIGHT, spot: 'sink', text: 'SEMUA GELAS KOTOR, CUCI DI WASTAFEL' };
    if (!w.tapOn) return { v: RIGHT, r: TAP, text: 'BUKA KERAN UNTUK AMBIL AIR' };
    return { v: empty.v, r: thingRect(empty), text: 'AMBIL GELAS, TAHAN DI BAWAH KERAN' };
  }
  function drinkHandHint() {
    const r = s.recipe && RECIPES[s.recipe], hand = s.hand, w = s.world;
    if (!r || !r.drink || !hand) return '';
    const key = (currentStep() || {}).key;
    if (key === 'blWater' && hand.food === 'cup' && hand.cup) {
      const cup = hand.cup;
      if (cup.powder || cup.juice) return 'GELAS INI BUKAN AIR, TARUH DULU';
      if (cupDirty(cup)) return 'GELAS KOTOR, CUCI DULU';
      if (cup.water >= 0.3) return s.view === LEFT ? 'TAHAN GELAS DI ATAS BLENDER SAMPAI ZONA KUNING' : 'BAWA GELAS KE BLENDER DI SISI KIRI';
      if (!w.tapOn) return 'TARUH GELAS, BUKA KERAN DULU';
      return s.view === RIGHT ? 'TAHAN GELAS DI BAWAH KERAN SAMPAI TERISI' : 'BAWA GELAS KE KERAN DI SISI KANAN';
    }
    if (key === 'jPour' && hand.tool === 'blender') return s.view === RIGHT ? 'BAWA KE ATAS GELAS, BLENDER AKAN MIRING' : 'BAWA BLENDER KE GELAS DI SISI KANAN';
    return '';
  }
  function knifeHint() {
    const id = s.hand && s.hand.tool;
    if (!KNIVES[id] || s.view !== LEFT) return '';
    const it = itemUnderBlade(s.mouse[0], s.mouse[1]) || s.world.board.find(b => !isChopped(b));
    if (!it) return KNIVES[id].name + ' - ANDALAN: ' + KNIVES[id].use;
    return KNIVES[id].name + ': ' + knifeFit(id, it.type).label + ' UNTUK ' + FOOD_LABEL[it.type];
  }
  function doughHandHint() {
    const d = doughStep(), hand = s.hand, w = s.world;
    if (!d || !hand) return '';
    const b = w.batter;
    if (hand.scoop) return s.view === BATTER.v ? 'LEPAS TEPUNG DI ATAS MANGKUK' : 'BAWA TEPUNG KE MANGKUK ADONAN';
    if (hand.food === 'cup' && hand.cup) {
      const cup = hand.cup;
      if (cup.powder || cup.juice) return 'GELAS INI BUKAN AIR, TARUH DULU';
      if (cupDirty(cup)) return 'GELAS KOTOR, CUCI DULU';
      if (!b.flour) return 'MASUKKAN TEPUNG DULU, TARUH GELASNYA';
      if (b.water >= batterWaterCap()) return 'AIR SUDAH CUKUP, TARUH GELAS LALU KOCOK';
      if (cup.water >= 0.3) {
        if (s.view !== BATTER.v) return 'BAWA GELAS KE SISI ' + (BATTER.v < s.view ? 'KIRI' : 'KANAN') + ', KE ATAS MANGKUK';
        return 'TAHAN GELAS DI ATAS MANGKUK SAMPAI AIR CUKUP';
      }
      if (!w.tapOn) return 'TARUH GELAS, BUKA KERAN DULU';
      if (s.view !== RIGHT) return 'BAWA GELAS KE KERAN DI SISI KANAN';
      return 'TAHAN GELAS DI BAWAH KERAN SAMPAI TERISI';
    }
    if (hand.tool === 'whisk') {
      if (batterReady(b)) return 'SUDAH RATA, LEPAS KOCOKAN';
      if (!b.flour || !b.water) return 'BELUM ADA ' + (!b.flour ? 'TEPUNG' : 'AIR') + ', LEPAS KOCOKAN';
      return 'ADUK MELINGKAR DI MANGKUK SAMPAI RATA';
    }
    if (hand.tool === 'batterBowl' && d.kind === 'mk' && batterReady(b) && batterWord(b) === 'KENTAL' && !w.dough) return 'LEPAS DI TALENAN, ATAU TARUH MANGKUK LALU AMBIL ADONANNYA PAKAI TANGAN';
    if (hand.food === 'adonan' && !w.dough) return 'TARUH DI MEJA ATAU TALENAN';
    if (hand.tool === 'pin') return w.dough && w.dough.stage === 'adonan' ? 'GOSOK BOLAK-BALIK DI ATAS ADONAN' : 'BELUM ADA ADONAN DI MEJA';
    if (KNIVES[hand.tool] && w.dough && w.dough.stage === 'kulit' && d.val === 'mie') return 'GERAKKAN PISAU NAIK TURUN DI ATAS KULIT';
    return '';
  }
  // Isi air teko/panci, selangkah demi selangkah: ke wastafel, buka keran, tunggu penuh, tutup keran, kembalikan ke kompor.
  function fillGuide() {
    const w = s.world, n = VN();
    if (w.potInSink) {
      if (w.potWater >= 1) return w.tapOn ? { v: RIGHT, r: TAP, text: '4/5 ' + n + ' SUDAH PENUH, KLIK KERAN UNTUK MENUTUP' } : { v: RIGHT, spot: 'sink', text: '5/5 ANGKAT ' + n + ', TARUH KEMBALI DI KOMPOR KANAN' };
      return w.tapOn ? { v: RIGHT, spot: 'sink', text: '3/5 TUNGGU ' + n + ' TERISI AIR' } : { v: RIGHT, r: TAP, text: '2/5 KLIK KERAN UNTUK MEMBUKA AIR' };
    }
    if (holding('pot')) return { v: RIGHT, spot: 'sink', text: '1/5 SERET ' + n + ' KE WASTAFEL, LEPAS DI ATAS BAK' };
    if (w.potDry) return { v: RIGHT, spot: 'pot', text: '1/5 AIR ' + n + ' HABIS MENGUAP. TAHAN ' + n + ' DI KOMPOR, SERET KE WASTAFEL' };
    return { v: RIGHT, spot: 'pot', text: '1/5 ' + n + ' MASIH KOSONG. TAHAN ' + n + ' DI KOMPOR, SERET KE WASTAFEL' };
  }
  // Panduan adonan kental sampai jadi kulit atau mie (dipakai langkah GILAS ADONAN dan langkah akhir mk:).
  function mkGuide(val) {
    const w = s.world;
    if (w.dough && w.dough.stage === 'adonan') return { v: LEFT, spot: 'pin', text: 'AMBIL PENGGILING, GOSOK DI ATAS ADONAN' };
    if (w.dough && w.dough.stage === 'kulit' && val === 'mie') return { v: LEFT, spot: 'knife', text: 'AMBIL PISAU, IRIS KULIT JADI MIE' };
    if (w.dough) return { v: LEFT, r: doughRect(w.dough), text: 'PINDAHKAN ' + FOOD_LABEL[w.dough.stage] + ' DULU' };
    const mixing = batterGuide('KENTAL');
    if (mixing) return mixing;
    return { v: BATTER.v, r: BATTER_ZONE, text: '4/4 AMBIL ADONAN DARI MANGKUK, TARUH DI MEJA' };
  }
  // Tempat tiap alat di dapur, supaya panah menunjuk ke sana saat alatnya belum dimiliki.
  const GEAR_SPOT = { PANCI: [RIGHT, 'pot'], BLENDER: [LEFT, 'blender'], MANGKUK: [RIGHT, 'bowls'], PIRING: [RIGHT, 'plates'], GELAS: [RIGHT, 'cups'], 'KARUNG TEPUNG': [LEFT, 'flour'], 'KARUNG SAGU': [LEFT, 'sagu'], 'TOPLES TEPUNG ROTI': [LEFT, 'crumb'], PENGGILING: [LEFT, 'pin'] };
  function nextAction() {
    const step = currentStep(), w = s.world;
    if (!step) return null;
    const miss = gearMissing(s.recipe);
    if (miss && GEAR_SPOT[miss]) return { v: GEAR_SPOT[miss][0], spot: GEAR_SPOT[miss][1], text: missingText(s.recipe) };
    // Bahan salah/berlebih di wajan atau panci: minta dikeluarkan dulu.
    {
      const r = RECIPES[s.recipe], isSoup = !!r.soup, want = (isSoup ? r.soup : r.wok) || [];
      if (!r.drink && !BREWS.includes(s.recipe) && (isSoup ? !w.potInSink : !w.wokInSink)) {
        const base = f => String(f).replace(/[+~^]$/, ''), okBase = want.map(base);
        const have = isSoup ? w.pot.parts.map(p => p.food) : w.wok.items;
        const extra = have.find(f => !okBase.includes(base(f)) && !(f === 'coated' && want.some(x => base(x) !== 'coated')));
        if (extra) return { v: RIGHT, spot: isSoup ? 'pot' : 'wok', text: 'KELUARKAN ' + (FOOD_LABEL[extra] || 'BAHAN') + ' DARI ' + (isSoup ? 'PANCI' : 'WAJAN') + ' DULU' };
      }
    }
    const cut = (type, name) => {
      if (w.board.some(b => b.type === type && !isChopped(b))) { const best = bestKnife(type), pick = knifeOwned(best) ? best : 'knife'; return { v: LEFT, r: KNIVES[pick].hit, text: 'AMBIL ' + KNIVES[pick].name + ', IRIS ' + name + ' MAJU-MUNDUR' }; }
      const boardFull = !BOARD_SLOTS.some(([sx]) => !w.board.some(b => Math.abs(b.x - sx) < 8) && !(doughOnBoard(w.dough) && Math.abs(w.dough.x - sx) < 8));
      if (boardFull) {
        const ready = w.board.find(isChopped);
        if (ready) return { v: LEFT, r: itemBox(ready), text: 'TALENAN PENUH, PINDAHKAN IRISAN INI KE MEJA' };
        if (doughOnBoard(w.dough)) return { v: LEFT, r: doughRect(w.dough), text: 'TALENAN PENUH, PINDAHKAN ADONAN KE MEJA' };
      }
      const loose = locate(type);
      if (loose) return { ...loose, text: 'TARUH ' + name + ' DI TALENAN' };
      if (heldHas(type)) return { v: LEFT, spot: 'board', text: 'TARUH ' + name + ' DI TALENAN' };
      const where0 = foodStoreOf(type);
      // Stok habis: jangan suruh buka freezer, arahkan belanja.
      if (stockOf(type) <= 1e-6) return { v: LEFT, r: STORES[where0].door, text: (STOCK_NAMES[type] || name) + ' HABIS, BELI DI TOKO MAKMUR' };
      if (s.store === where0) { const cell = storeCells(s.store).find(c => c.type === type); if (cell) return { v: LEFT, r: cell, text: 'AMBIL ' + name + ', TARUH DI TALENAN' }; }
      return { v: LEFT, r: STORES[where0].door, text: 'BUKA ' + STORES[where0].title + ' DI BAWAH MEJA' };
    };
    if (RECIPES[s.recipe].marinate) {
      const meat = RECIPES[s.recipe].marinate.meat, mb = marBowl(meat);
      if (step.key === 'mIn') { const at = locate(meat); if (at) return { ...at, text: 'BAWA ' + FOOD_LABEL[meat] + ' KE MANGKUK' }; }
      if (step.key === 'marinate' && mb) return { v: mb.v, r: thingRect(mb), text: step.text };
      // Mangkuk marinasi (isi daging) ada di sisi kiri, botol di sisi kanan: botol dibawa ke mangkuk (bisa lintas sisi saat dipegang).
      if (mb && (step.key === 'mSc:cuka' || step.key === 'mSc:kecapasin' || step.key === 'mSalt')) {
        const bid = step.key === 'mSalt' ? 'garam' : step.key.slice(4);
        if (holding(bid)) return { v: mb.v, r: thingRect(mb), text: step.text };
        if (mb.v === LEFT) return { v: RIGHT, spot: step.spot, text: { cuka: 'AMBIL VINEGAR (CUKA), BAWA KE MANGKUK DI SISI KIRI', kecapasin: 'AMBIL SOY SAUCE (KECAP ASIN), BAWA KE MANGKUK DI SISI KIRI', garam: 'AMBIL GARAM, BAWA KE MANGKUK DI SISI KIRI' }[bid] };
      }
    }
    if (step.key === 'fill') return fillGuide();
    if (step.dough && ['dFlour', 'dWater', 'dMix'].includes(step.key)) return batterGuide(step.dough.kind === 'mk' ? 'KENTAL' : null) || { v: BATTER.v, r: BATTER_ZONE, text: step.text };
    if (step.key === 'dRoll') return mkGuide('mie');
    if (step.key.includes(':')) {
      const [kind, val] = step.key.split(':'), soup = !!RECIPES[s.recipe].soup, label = FOOD_LABEL[val] || 'BAHAN';
      if (kind === 'cut') return cut(val, label);
      if (kind === 'bat') {
        const at = locate(val + '+');
        const making = batterGuide(null);
        if (making) return making;
        return at ? { ...at, text: '4/4 SERET ' + label + ' KE MANGKUK ADONAN' } : { v: BATTER.v, r: BATTER_ZONE, text: step.text };
      }
      if (kind === 'mk') return mkGuide(val);
      if (kind === 'in' || kind === 'pin') {
        const where = kind === 'in' ? 'WAJAN' : 'PANCI';
        if (kind === 'in' && w.wokInSink) return { v: RIGHT, spot: 'sink', text: 'BAWA WAJAN KEMBALI KE KOMPOR' };
        if (kind === 'pin' && (w.potInSink || w.potWater < 0.3)) return fillGuide();
        if (s.hand && s.hand.food === 'tray' && heldHas(val)) return { v: RIGHT, spot: kind === 'in' ? 'wok' : 'pot', text: 'TUANG ISI DULANG KAYU KE ' + where };
        const at = locate(val);
        if (at) return { ...at, text: kind === 'in' && RECIPES[s.recipe].marinate && val === RECIPES[s.recipe].marinate.meat ? 'TUANG ISI MANGKUK KE WAJAN' : 'BAWA ' + label + ' KE ' + where };
        if (val === 'bumbu') {
          if (w.blender.result && w.blender.result.kind === 'sambal') return { v: LEFT, r: BLENDER_ZONE, text: 'ANGKAT BLENDER, TUANG BUMBU KE ' + where };
          return { v: LEFT, spot: 'cobek', text: 'AMBIL BUMBU DARI COBEK KE ' + where };
        }
        if (val === 'egg') return eggOnly(w.batter) ? { v: BATTER.v, r: BATTER_ZONE, text: 'ANGKAT MANGKUK, TUANG TELUR KE ' + where } : { v: LEFT, spot: 'eggs', text: 'AMBIL TELUR, MASUKKAN KE ' + where };
        if (val === 'rice') return { v: LEFT, spot: 'rice', text: w.riceOpen ? 'AMBIL NASI, MASUKKAN KE ' + where : 'KLIK TEMPAT NASI UNTUK MEMBUKA' };
        if (w.dough && w.dough.stage === val) return { v: LEFT, r: doughRect(w.dough), text: 'BAWA ' + label + ' KE ' + where };
        return step;
      }
      if (kind === 'sp' || kind === 'mSp') {
        const spice = SPICE_BY_ID[val], dest = kind === 'mSp' ? 'MANGKUK' : soup ? 'PANCI' : 'WAJAN';
        const where1 = spiceStoreOf(val);
        if (stockOf('sp:' + val) <= 1e-6 && !(s.hand && s.hand.spice === val)) return { v: RIGHT, r: STORES[where1].door, text: spice.name + ' HABIS, BELI DI TOKO MAKMUR' };
        if (s.store === where1) { const cell = storeCells(where1).find(c => c.type === val); if (cell) return { v: RIGHT, r: cell, text: 'AMBIL ' + spice.name + ', ' + spiceVerb(val) + ' KE ' + dest }; }
        return { v: RIGHT, r: STORES[where1].door, text: 'BUKA ' + STORES[where1].title + ', AMBIL ' + spice.name + ', ' + spiceVerb(val) + ' KE ' + dest };
      }
    }
    if (step.key === 'ground') {
      if (w.blender.parts.length) return { v: LEFT, r: BLENDER_BTN, text: 'TAHAN TOMBOL BLENDER SAMPAI HALUS' };
      if (w.cobek.items.length) return { v: LEFT, spot: 'cobek', text: 'PEGANG ULEKAN, GOSOK DI COBEK' };
    }
    if (RECIPES[s.recipe].drink) {
      if (step.key === 'blIn') { const at = locate(RECIPES[s.recipe].drink + '+'); if (at) return { ...at, text: step.text }; }
      if (step.key === 'blWater') return waterCupGuide();
      if (step.key === 'blend') return { v: LEFT, r: BLENDER_BTN, text: step.text };
      if (step.key === 'jPour') return { v: LEFT, r: BLENDER_ZONE, text: step.text };
    }
    if (step.key === 'cutBeef') return cut('beef', 'DAGING');
    if (step.key === 'cutBanana') return cut('banana', 'PISANG');
    if (step.key === 'cutChili') return cut('chili', 'CABAI');
    if (step.key === 'cutShallot') return cut('shallot', 'BAWANG');
    if (step.key === 'coat') { const at = locate('banana+'); if (at) return { ...at, text: step.text }; }
    if (step.key === 'toCobek') {
      const inTool = f => (RECIPES[s.recipe].soup ? w.blender.parts.some(p => p.food === f) : w.cobek.items.includes(f));
      const need = ['chili+', 'shallot+'].find(f => !inTool(f)), at = need && locate(need);
      if (at) return { ...at, text: step.text };
    }
    if ((step.key === 'bumbuIn' || step.key === 'potBumbu') && w.blender.result && w.blender.result.kind === 'sambal') return { v: LEFT, r: BLENDER_ZONE, text: 'ANGKAT BLENDER, TUANG BUMBU KE ' + (step.key === 'potBumbu' ? 'PANCI' : 'WAJAN') };
    if (step.key === 'potBeef') { const at = locate('beef+'); if (at) return { ...at, text: step.text }; }
    if (step.key === 'potShallot') { const at = locate('shallot+'); if (at) return { ...at, text: step.text }; }
    if (step.key === 'potBumbu') { const at = locate('bumbu'); if (at) return { ...at, text: step.text }; }
    if (step.key === 'simmer' && w.flameR === 0) return { v: RIGHT, spot: 'knobR', text: 'NYALAKAN API KANAN LAGI' };
    if (step.key === 'riceIn') {
      const at = locate('rice');
      if (at) return { ...at, text: step.text };
      if (!w.riceOpen) return { v: LEFT, spot: 'rice', text: 'KLIK TEMPAT NASI UNTUK MEMBUKA' };
    }
    if (step.key === 'beefIn') { const at = locate('beef+'); if (at) return { ...at, text: step.text }; }
    if (step.key === 'inWok') { const at = locate('coated'); if (at) return { ...at, text: step.text }; }
    if (step.key === 'bumbuIn') { const at = locate('bumbu'); if (at) return { ...at, text: step.text }; }
    if (!potOwned() && ['potBeef', 'potShallot', 'potBumbu', 'potSalt', 'simmer', 'bowlOut', 'ladled'].includes(step.key)) return { v: RIGHT, spot: 'pot', text: NO_POT_TEXT };
    if (w.wokInSink && ['oil', 'fire', 'inWok', 'bumbuIn', 'eggIn', 'riceIn', 'beefIn', 'soy', 'salt', 'cooked', 'plated'].includes(step.key)) return { v: RIGHT, spot: 'sink', text: 'CUCI WAJAN ATAU BAWA KEMBALI KE KOMPOR' };
    if (w.potInSink && ['boil', 'pour', 'potBeef', 'potShallot', 'potBumbu', 'potSalt', 'simmer', 'ladled'].includes(step.key)) return fillGuide();
    if (potMurky() && !w.potInSink && ['boil', 'pour', 'potBeef', 'potShallot', 'potBumbu', 'potSalt', 'simmer'].includes(step.key)) return { v: RIGHT, spot: 'pot', text: 'AIR PANCI KERUH, TAHAN PANCI DI ATAS WASTAFEL UNTUK BUANG' };
    if (w.potWater < 0.3 && ['boil', 'pour', 'potBeef', 'potShallot', 'potBumbu', 'potSalt', 'simmer', 'ladled'].includes(step.key)) return fillGuide();
    if (step.key === 'cup' && !cups().some(cup => !cupDirty(cup))) return { v: RIGHT, spot: 'sink', text: 'SEMUA GELAS KOTOR, CUCI DI WASTAFEL' };
    if (step.key === 'plateOut' && !stackLeft('plate')) return { v: RIGHT, spot: 'sink', text: 'PIRING HABIS, CUCI DI WASTAFEL' };
    if ((step.key === 'bowlOut' || step.key === 'mBowl') && !stackLeft('bowl')) return { v: RIGHT, spot: 'sink', text: gear().bowls ? 'MANGKUK HABIS, CUCI DI WASTAFEL' : 'BELUM PUNYA MANGKUK, BELI DI TOKO PERABOT' };
    // B6: air sudah pernah mendidih lalu dingin lagi. Dijelaskan di awal langkah, bukan hanya saat pemain gagal menuang.
    if (['boil', 'pour'].includes(step.key) && w.potWasHot && w.potHeat < POT_HOT && w.potWater >= 0.3 && !w.potInSink && !potMurky() && !w.pot.parts.length) {
      const n = VN();
      return w.flameR > 0 ? { v: RIGHT, spot: 'pot', text: 'AIR ' + n + ' DINGIN LAGI, TUNGGU MENDIDIH LAGI' } : { v: RIGHT, spot: 'knobR', text: 'AIR ' + n + ' SUDAH DINGIN LAGI, NYALAKAN API KANAN' };
    }
    if (step.key === 'pour' && !potOwned()) return { v: RIGHT, spot: 'pot', text: w.potHeat >= POT_HOT ? 'ANGKAT TEKO, TUANG KE GELAS' : w.flameR > 0 ? 'TUNGGU AIR MENDIDIH' : 'NYALAKAN API KANAN' };
    if (step.key === 'boil' && w.flameR > 0) return { v: RIGHT, spot: 'pot', text: 'TUNGGU AIR MENDIDIH' };
    if (step.key === 'boil' && BREWS.includes(s.recipe)) return { ...step, text: VN() + ' SUDAH BERAIR. KLIK TOMBOL API KANAN' };
    if (step.key === 'pour' && w.pot.parts.length) return { v: RIGHT, spot: 'pot', text: 'KELUARKAN BAHAN DARI PANCI DULU' };
    if (step.key === 'pour' && potOwned()) {
      // Dengan panci, air panas dituang lewat centong (1 ciduk pas untuk 1 gelas).
      const cup = cups().find(c => c.powder && !cupDirty(c) && c.atSeat === undefined);
      if (holding('ladle')) return w.ladle > 0 && cup ? { v: cup.v, r: thingRect(cup), text: 'MIRINGKAN CENTONG DI ATAS GELAS SAMPAI ZONA KUNING' } : { v: RIGHT, spot: 'pot', text: 'CELUPKAN CENTONG KE PANCI, CIDUK AIR 1X' };
      if (w.potHeat < POT_HOT) return { v: RIGHT, spot: 'pot', text: w.flameR > 0 ? 'TUNGGU AIR MENDIDIH' : 'NYALAKAN API KANAN' };
      return { v: RIGHT, spot: 'ladle', text: 'AMBIL CENTONG, CIDUK AIR PANCI 1X, TUANG KE GELAS' };
    }
    if (step.key === 'cooked') {
      if (w.flameL === 0) return { v: RIGHT, spot: 'knobL', text: 'NYALAKAN API KIRI LAGI' };
      if (s.slide) return { v: RIGHT, spot: 'wok', text: 'DORONG TERUS KE BAWAH PISANG' };
      if (w.wok.pieces.some(p => p.onBlade)) return { v: RIGHT, spot: 'wok', text: 'LEMPAR CEPAT KE ATAS UNTUK MEMBALIK' };
      if (holding('spatula')) return { v: RIGHT, spot: 'wok', text: w.wok.pieces.length ? 'SELIPKAN SUTIL DARI BAWAH PISANG' : 'ADUK KE SELURUH WAJAN' };
      return { v: RIGHT, spot: 'spatula', text: w.wok.pieces.length ? 'AMBIL SUTIL UNTUK MEMBALIK PISANG' : 'AMBIL SUTIL, ADUK KE SELURUH WAJAN' };
    }
    if (step.key === 'served') {
      const ready = RECIPES[s.recipe].soup ? bowls().find(b => b.dish && b.fill >= 0.6 && b.atSeat === undefined) : RECIPES[s.recipe].drink ? cups().find(cup => drinkOf(cup) === s.recipe && cup.atSeat === undefined) : step.spot === 'plate' ? cups().find(cup => isKopi(cup) && cup.atSeat === undefined) : w.things.find(t => t.kind === 'plate' && t.dish && t.atSeat === undefined);
      const wanted = s.world.guests.findIndex((p, i) => p && p.state === 'wait' && p.order === s.recipe && !w.things.some(t => t.atSeat === i && !t.dirty));   // lewati pelanggan yang piringnya sudah ditaruh
      const leftover = wanted >= 0 && w.things.find(t => t.atSeat === wanted && t !== ready);
      if (leftover && !s.hand) return { v: FRONT, r: thingRect(leftover), text: 'ANGKAT PIRING KOTOR DI MEJA ITU DULU' };
      if (wanted >= 0 && (!ready || ready.v === FRONT)) return { v: FRONT, r: seatRect(wanted), text: 'TARUH DI DEPAN PELANGGAN' };
      if (ready) return { v: ready.v, r: thingRect(ready), text: step.text };
      return { v: FRONT, spot: 'plate', text: step.text };
    }
    return step;
  }

  function targetsFor(hand) {
    if (!hand) return [];
    const L = spot => ({ v: LEFT, r: SPOTS[LEFT][spot] }), R = spot => ({ v: RIGHT, r: SPOTS[RIGHT][spot] }), F = { v: FRONT, r: SERVE_ZONE };
    const w = s.world, placed = cups().map(cup => ({ v: cup.v, r: thingRect(cup) }));
    if (hand.money !== undefined) return CASH_DRAWERS.map(d => ({ v: FRONT, r: d }));
    if (hand.scoop) return [{ v: BATTER.v, r: BATTER_ZONE }];
    if (hand.spice) return [R('wok'), R('pot'), ...w.things.filter(t => t.kind === 'cup' || t.kind === 'plate' || t.kind === 'bowl').map(t => ({ v: t.v, r: thingRect(t) }))];
    if (hand.tool === 'pot') return potOwned() ? [R('sink')] : [R('sink'), ...cups().map(t => ({ v: t.v, r: thingRect(t) }))];
    if (hand.tool === 'spons') return w.sink.length || w.things.some(t => t.v === RIGHT && inRect(SINK, t.x, t.y)) ? [R('sink')] : [];
    if (KNIVES[hand.tool]) return w.board.some(b => !isChopped(b)) ? [L('board')] : [];
    if (hand.tool === 'pestle') return w.cobek.items.length >= 2 && w.cobek.ground < 1 ? [L('cobek')] : [];
    if (hand.tool === 'spoon') return w.spoonLoaded ? cups().filter(cup => !cup.powder).map(cup => ({ v: cup.v, r: thingRect(cup) })) : [R(s.recipe === 'teh' ? 'tea' : 'coffee')];
    if (SAUCE_BY_ID[hand.tool]) return [R('wok'), R('pot')];
    if (['minyak', 'garam', 'spatula'].includes(hand.tool)) return [R('wok')];
    if (hand.tool === 'ladle') return w.ladle > 0 ? (w.ladleKind === 'soup' ? bowls() : cups()).map(t => ({ v: t.v, r: thingRect(t) })) : w.potHeat >= POT_HOT ? [R('pot')] : [];
    if (hand.food === 'tray') return hand.tray.parts.length ? [R('wok'), R('pot')] : [{ v: LEFT, r: TRAY_RACK }];
    if (hand.food === 'bowl') return hand.bowl && hand.bowl.dish ? [F] : hand.bowl && (hand.bowl.parts || []).length ? [R('wok'), R('pot'), R('mat'), F] : hand.bowl && plateCount(hand.bowl) ? [R('mat'), F] : [R('mat'), F, { v: RIGHT, r: BOWL_STACK }];
    if (hand.tool === 'wok') return w.wok.items.length ? [...w.things.filter(t => t.kind === 'plate' && t.v === RIGHT && plateCount(t) < MAX_COOK_PARTS).map(t => ({ v: RIGHT, r: thingRect(t) })), L('bin')] : [R('sink')];
    if (hand.tool === 'whisk') return ((w.batter.flour > 0 && w.batter.water > 0) || eggOnly(w.batter)) && w.batter.mix < 1 ? [{ v: BATTER.v, r: BATTER_ZONE }] : [];
    if (hand.tool === 'pin') return w.dough && w.dough.stage === 'adonan' ? [{ v: LEFT, r: doughRect(w.dough) }] : [];
    if (hand.tool === 'batterBowl' && (eggOnly(w.batter) || (batterReady(w.batter) && batterWord(w.batter) !== 'KENTAL'))) return [R('wok'), R('pot'), ...w.things.filter(t => t.kind === 'plate' || t.kind === 'bowl').map(t => ({ v: t.v, r: thingRect(t) })), L('bin')];
    if (hand.tool === 'batterBowl') return batterReady(w.batter) && batterWord(w.batter) === 'KENTAL' && !w.dough ? [L('board'), L('bin')] : [L('bin')];
    if (hand.tool === 'blender') {
      const r = w.blender.result;
      if (r && r.kind === 'juice') return cups().map(t => ({ v: t.v, r: thingRect(t) }));
      if (r) return [R('wok'), R('pot'), ...w.things.filter(t => t.kind === 'plate' || t.kind === 'bowl').map(t => ({ v: t.v, r: thingRect(t) }))];
      return [L('bin')];
    }
    if (hand.tool) return [];
    const f = hand.food;
    const cookers = [R('wok'), R('pot'), ...w.things.filter(t => t.kind === 'plate' || t.kind === 'bowl').map(t => ({ v: t.v, r: thingRect(t) }))];
    if (BLENDABLE[f] && blenderOwn()) cookers.push(L('blender'));
    if (f === 'egg' && !hand.cook) cookers.push({ v: BATTER.v, r: BATTER_ZONE });
    if (f.endsWith('~') || (f === 'coated' && hand.item && !hand.item.crumb)) cookers.push(L('crumb'));
    if (DOUGH_FOODS.includes(f) && !w.dough) cookers.push(L('board'));
    if (f.endsWith('+') && hand.item && batterReady(w.batter)) cookers.push({ v: BATTER.v, r: BATTER_ZONE });
    if (FOOD_SIZE[f]) return [L('board'), ...cookers];
    if (f === 'banana+') return gear().tepung ? [L('flour'), ...cookers] : cookers;
    if (f === 'chili+' || f === 'shallot+') return [L('cobek'), ...cookers];
    if (f.endsWith('+') || f.endsWith('~') || f.endsWith('^') || DOUGH_FOODS.includes(f) || ['coated', 'bumbu', 'egg', 'rice'].includes(f)) return cookers;
    if (f === 'cup') return (hand.cup && (hand.cup.dirty || hand.cup.water > 0)) || w.tapOn ? [R('sink'), F] : [F];
    if (f === 'plateEmpty') return hand.plate && hand.plate.parts && hand.plate.parts.length ? [R('wok'), R('pot'), R('mat')] : hand.plate && plateCount(hand.plate) ? [R('mat')] : [R('mat'), R('plates')];
    if (f === 'plateReady') return [F];
    return placed.slice(0, 0);
  }

  function setFlame(key, level) {
    const w = s.world;
    if (w[key] === level) return;
    w[key] = level; sfx(level ? 'gasOn' : 'gasOff');
    s.flameTag = { x: key === 'flameL' ? 292 : 352, text: (key === 'flameL' ? 'API KIRI: ' : 'API KANAN: ') + FLAME_NAMES[level], level, t: 1.3 };
    if (key === 'flameL' && level > 0) mark('fire');
  }
  const doughRect = d => ({ x: d.x - 29, y: (d.y || 252) - 18, w: 58, h: 36 });
  // Adonan bisa di talenan atau langsung di meja kiri; hanya yang di talenan memakai tempat talenan.
  const doughOnBoard = d => !!d && inRect(BOARD, d.x, d.y || 252);
  // Tempat bebas di meja kiri untuk adonan (tidak menimpa rak, cobek, blender, dan benda lain).
  function doughTableSpot(x, y) {
    const area = COUNTER[LEFT];
    const blocked = r => inRect({ x: r.x - 6, y: r.y - 4, w: r.w + 12, h: r.h + 8 }, x, y);
    if (!inRect(area, x, y)) return null;
    if (['rice', 'cobek', 'bin', 'blender', 'crumb', 'pin'].some(k => SPOTS[LEFT][k] && blocked(SPOTS[LEFT][k]))) return null;
    if (inRect(BATTER_ZONE, x, y)) return null;
    const cx = Math.round(Math.max(area.x + 34, Math.min(area.x + area.w - 34, x)));
    const cy = Math.round(Math.max(area.y + 18, Math.min(area.y + area.h - 12, y)));
    return [cx, cy];
  }
  function doughSlot(x) {
    const w = s.world, free = BOARD_SLOTS.filter(([sx]) => !w.board.some(b => Math.abs(b.x - sx) < 8));
    if (!free.length) return null;
    free.sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x));
    return free[0][0];
  }
  function placeOnBoard(it, x, y) {
    const w = s.world;
    const free = BOARD_SLOTS.filter(([sx]) => !w.board.some(b => b !== it && Math.abs(b.x - sx) < 8) && !(doughOnBoard(w.dough) && Math.abs(w.dough.x - sx) < 8));
    if (!free.length) return false;
    free.sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x));
    it.x = free[0][0]; it.y = free[0][1];
    if (!w.board.includes(it)) w.board.push(it);
    return true;
  }
  function cutItem(it, cutX) {
    const w = s.world, half = FOOD_SIZE[it.type][0] / 2;
    const rel = Math.round(Math.max(-half + 3, Math.min(half - 3, cutX - it.x)));
    if (it.cuts.some(c => Math.abs(c - rel) < MIN_CUT_GAP)) { nudge('GESER PISAU SEDIKIT'); return; }
    it.cuts.push(rel); it.cuts.sort((a, b) => a - b);
    it.born = it.born || {}; it.born[rel] = s.t;
    const usedKnife = s.hand && KNIVES[s.hand.tool] ? s.hand.tool : 'knife';
    it.knifeSum = (it.knifeSum || 0) + knifeFit(usedKnife, it.type).neat; it.knifeCuts = (it.knifeCuts || 0) + 1;
    s.shake = usedKnife === 'cleaver' ? 0.11 : 0.07; s.chopDip = 0.09; sfx(KNIVES[usedKnife].sound);
    w.scores.push({ x: it.x + rel + 1, y: it.y + FOOD_SIZE[it.type][1] / 2 + 2, h: 2 + Math.floor(Math.random() * 3) });
    if (w.scores.length > 28) w.scores.shift();
    const colors = FOOD_INFO[it.type] ? FOOD_INFO[it.type].bits : it.type === 'beef' ? ['#c75b5a', '#e7c9ba'] : it.type === 'banana' ? ['#f5dc8d', '#fff5e2'] : it.type === 'chili' ? ['#d9674f', '#f0c040'] : ['#d39a93', '#fff0ea'];
    burst(it.x + rel, it.y, colors, 5, 34);
    if (Math.random() < 0.1) addSpill(LEFT, it.x + rel + (Math.random() - 0.5) * 70, it.y + 14 + Math.random() * 14, colors[0]);
    if (isChopped(it)) {
      const edges = [-half, ...it.cuts, half], sizes = edges.slice(1).map((e, i) => e - edges[i]);
      const spread = (Math.max(...sizes) - Math.min(...sizes)) / average(sizes);
      w.cutNeat.push(Math.max(0.3, Math.min(1, 1.25 - spread * 0.6) * (it.knifeSum / it.knifeCuts)));
      burst(it.x, it.y - 2, colors, 9, 46);
      if (it.type === 'beef') mark('cutBeef');
      if (it.type === 'banana') mark('cutBanana');
      if (it.type === 'chili') mark('cutChili');
      if (it.type === 'shallot') mark('cutShallot');
    }
  }
  function itemUnderBlade(x, y) {
    return [...s.world.board].reverse().find(it => {
      if (isChopped(it) || it.y < y - 60 || it.y > y - 8) return false;
      return Math.abs(bladeXAt(x, y, it.y) - it.x) <= FOOD_SIZE[it.type][0] / 2 + 1;
    });
  }

  const bladeInWok = (x, y) => ((x - 262) / 56) ** 2 + ((y - 244) / 20) ** 2 <= 1;
  function placePiece(p, x, y) {
    const wok = s.world.wok;
    let nx = Math.max(-34, Math.min(34, x - 262)), ny = Math.max(-7, Math.min(7, y - 244));
    for (const other of wok.pieces) {
      if (other === p || Math.abs(other.x - nx) >= 18 || Math.abs(other.y - ny) >= 9) continue;
      nx = other.x + (nx >= other.x ? 19 : -19);
      if (Math.abs(nx) > 34) nx = other.x + (nx > 0 ? -19 : 19);
    }
    p.x = Math.max(-34, Math.min(34, nx)); p.y = ny;
  }
  function launchPiece(p, x, y, speed, sideSpeed) {
    const strength = Math.min(1, (speed - 170) / 430), vz = 125 + strength * 95, ground = 244 + p.y;
    p.x = Math.max(-34, Math.min(34, x - 262));
    p.onBlade = false;
    p.air = { z: Math.max(2, ground - (y - 5)), vz, vx: Math.max(-46, Math.min(46, sideSpeed * 0.18)), spin: 0, T: Math.max(0.34, (2 * vz) / 520), turned: false, bounced: false };
    burst(x, y - 5, ['#e9ac55', '#f5eddb', '#e0bd63'], 7, 58);
    sfx('flipUp');
  }
  function updateAirPieces(dt) {
    const wok = s.world.wok;
    for (const p of wok.pieces) {
      const a = p.air;
      if (!a) continue;
      a.vz -= 520 * dt; a.z += a.vz * dt; a.spin = Math.min(a.bounced ? 1 : 0.98, a.spin + dt / a.T);
      p.x = Math.max(-36, Math.min(36, p.x + a.vx * dt));
      if (!a.turned && a.spin >= 0.5) { p.side = p.side === 'a' ? 'b' : 'a'; a.turned = true; }
      if (a.z > 0 || a.vz >= 0) continue;
      if (!a.turned) { p.side = p.side === 'a' ? 'b' : 'a'; a.turned = true; }
      if (!a.bounced && a.vz < -55) {
        a.bounced = true; a.spin = 1; a.z = 0; a.vz = -a.vz * 0.2; a.vx *= 0.3; p.landT = 0.1;
        if (s.view === RIGHT) burst(262 + p.x, 244 + p.y, ['#e0bd63', '#fff0c4', '#e9ac55'], 8, 42);
        sfx('fritterLand');
        s.shake = 0.05;
      } else { p.air = null; p.landT = 0.08; placePiece(p, 262 + p.x, 244 + p.y); }
    }
  }
  function useSpatula(x, y, dx, dy) {
    const wok = s.world.wok;
    if (!wok.items.length) return;
    s.samples.push({ t: s.t, x, y });
    while (s.samples.length > 2 && s.t - s.samples[0].t > 0.11) s.samples.shift();
    if (wok.pieces.length) {
      const carried = !s.slide && wok.pieces.find(p => p.onBlade);
      if (carried) {
        const first = s.samples[0], span = Math.max(0.016, s.t - first.t), vy = (y - first.y) / span, vx = (x - first.x) / span;
        if (dy > 0) s.downRun += dy; else if (dy < 0) s.downRun = 0;
        if (vy < -170 && first.y - y >= 8 && s.carryY - y >= 6) { launchPiece(carried, x, y, -vy, vx); s.samples = []; s.downRun = 0; return; }
        if (s.downRun >= 15 && bladeInWok(x, y)) { placePiece(carried, x, y - 4); carried.onBlade = false; carried.landT = 0.08; s.downRun = 0; sfx('softPlace'); }
        return;
      }
      if (s.slide) {
        const p = s.slide.p, py = 244 + p.y, px0 = 262 + p.x;
        if (Math.abs(x - px0) > 18 || y > py + 21 || y < py - 10) { p.onBlade = false; s.slide = null; return; }
        s.slide.under = Math.max(0, Math.min(1, (py + 17 - y) / 14));
        if (s.slide.under <= 0.02 && dy > 0) { p.onBlade = false; s.slide = null; return; }
        if (s.slide.under >= 1) { s.slide = null; s.carryY = y; s.downRun = 0; sfx('spatulaScoop'); }
        return;
      }
      if (dy >= 0) return;
      const near = wok.pieces.filter(p => !p.air && p.flipT <= 0 && Math.abs(x - (262 + p.x)) <= 14 && y >= 244 + p.y + 5 && y <= 244 + p.y + 19)
        .sort((a, b) => Math.abs(x - 262 - a.x) - Math.abs(x - 262 - b.x))[0];
      if (near) { near.onBlade = true; s.slide = { p: near, under: Math.max(0, Math.min(1, (244 + near.y + 17 - y) / 14)) }; }
      return;
    }
    if (!bladeInWok(x, y)) return;
    const moved = Math.min(Math.hypot(dx, dy), 18);
    if (moved <= 0) return;
    wok.stir += moved;
    wok.pushX = Math.max(-5, Math.min(5, (x - 262) * 0.14));
    STIR_PATCHES.forEach((patch, i) => { if (Math.abs(x - (262 + patch)) <= 10) wok.patches[i] = 0; });
    if (Math.random() < 0.18) burst(x, y, ['#a9683b', '#e9dfc8'], 1, 26);
  }

  function takeFromWok() {
    const w = s.world, part = w.wok.parts.pop();
    if (!part) return false;
    w.wok.items = [...new Set(w.wok.parts.map(p => p.food))];
    if (part.food === 'coated' && !w.wok.items.includes('coated')) w.wok.pieces = [];
    if (!w.wok.parts.length) { w.wok.level = 0; w.wok.stir = 0; w.wok.spices = {}; }
    if (WOK_STEP[part.food] && !w.wok.items.includes(part.food)) delete w.done[WOK_STEP[part.food]];
    s.hand = handFrom(part);
    sfx('pickFood');
    return true;
  }
  function takeFromPot(x, y) {
    const w = s.world, part = w.pot.parts.pop();
    if (!part) return false;
    if (!w.pot.parts.length) { w.pot.level = 0; w.pot.salt = 0; w.pot.spices = {}; }
    const potStep = { 'beef+': 'potBeef', 'shallot+': 'potShallot', bumbu: 'potBumbu' }[part.food];
    if (potStep && !w.pot.parts.some(p => p.food === part.food)) delete w.done[potStep];
    delete w.done.simmer;
    s.hand = handFrom(part); s.hand.fromPot = [x, y];
    sfx('pickWet');
    return true;
  }
  function addToWok(f, item, x, y, cook) {
    const w = s.world;
    if (w.wokInSink) { nudge('WAJAN MASIH DI WASTAFEL'); putThing({ kind: 'food', ...newPart(f, item, cook) }, x, y + 40); return; }
    if (w.wok.parts.length >= MAX_COOK_PARTS) { nudge('WAJAN PENUH, BAHAN DITARUH DI MEJA'); putThing({ kind: 'food', ...newPart(f, item, cook) }, x, y); return; }
    const added = newPart(f, item, cook);
    w.wok.parts.push(added);
    w.wok.items = [...new Set(w.wok.parts.map(p => p.food))];
    if (f === 'coated') {
      if (!w.wok.pieces.length) w.wok.pieces = freshFritters();
      const mixed = average(w.wok.parts.filter(p => p.food === 'coated').map(p => cookVal(p, 'goreng')));
      w.wok.pieces.forEach(p => { p.a = mixed; p.b = mixed; });
    }
    if (WOK_STEP[f]) mark(WOK_STEP[f]);
    if (f === 'egg') { burst(262, 240, ['#f7efe0', '#e8b64c', '#a98a6b'], 7); sfx('eggCrack'); }
    else sfx('wokDrop');
    burst(262, 240, ['#f5eddb', '#e0bd63'], 5, 44);
    if (w.wok.oil < MIN_AMOUNT) nudge('MASUK! TAMBAH MINYAK AGAR TIDAK LENGKET');
  }
  function addToPot(f, item, x, y, cook) {
    const w = s.world;
    if (!potOwned()) { nudge(NO_POT_TEXT); putThing({ kind: 'food', ...newPart(f, item, cook) }, x, y + 40); sfx('deny'); return; }
    if (w.potInSink) { nudge(VN() + ' MASIH DI WASTAFEL'); putThing({ kind: 'food', ...newPart(f, item, cook) }, x, y + 40); return; }
    if (potMurky()) { nudge('AIR BEKAS KUAH, BUANG DI WASTAFEL, ISI AIR BARU'); putThing({ kind: 'food', ...newPart(f, item, cook) }, x, y + 40); sfx('deny'); return; }
    if (w.pot.parts.length >= MAX_COOK_PARTS) { nudge('PANCI PENUH, BAHAN DITARUH DI MEJA'); putThing({ kind: 'food', ...newPart(f, item, cook) }, x, y); return; }
    w.pot.parts.push(newPart(f, item, cook));
    if (f === 'beef+') mark('potBeef');
    if (f === 'shallot+') mark('potShallot');
    if (f === 'bumbu') mark('potBumbu');
    burst(POT.x, POT.top + 2, ['#d3e7e3', '#f4fbf8'], 8, 38);
    sfx('potDrop');
    if (w.flameR === 0) nudge('MASUK! NYALAKAN API KANAN UNTUK MEREBUS');
  }

  function grab(x, y) {
    const w = s.world;
    if (s.view === FRONT) {
      const reject = rejectAt(x, y);
      if (reject >= 0) { rejectGuest(reject); return true; }
      const bubble = w.guests.findIndex((p, i) => p && p.state === 'wait' && inRect(bubbleRect(i), x, y));
      if (bubble >= 0) { s.recipe = w.guests[bubble].order; syncDone(); nudge(missingText(s.recipe) || 'MASAK ' + RECIPES[s.recipe].name); sfx('ticket'); return true; }
      const ci = changeGuest();
      if (ci >= 0) {
        const p = w.guests[ci];
        if (inRect(CHG_GO, x, y)) { giveChange(ci); return true; }
        if (inRect(CHG_BACK, x, y)) { returnTray(p); sfx('uiTap'); return true; }
        const chip = trayChips(p).find(c => inRect(c, x, y));
        if (chip) { trayOf(p)[chip.d]--; ensureTill()[chip.d]++; syncMoney(w); sfx('coinsPick'); return true; }
        if (s.drawerK[0] > 0.9) {
          const dd = CASH_DRAWERS[0], at = TILL_D.findIndex((_, r) => inRect(drawerComp(dd, r, dd.h - 16), x, y));
          if (at >= 0) { const t = ensureTill(), dn = TILL_D[at]; if (t[dn] > 0) { t[dn]--; trayOf(p)[dn] = (trayOf(p)[dn] || 0) + 1; syncMoney(w); sfx('coinsPick'); } else sfx('deny'); return true; }
        }
        if (inRect(CHG, x, y)) return true;
      }
      if (inRect(SPOTS[FRONT].tin, x, y)) { krupukInfo(); return true; }
      if (tipRect() && inRect(tipRect(), x, y)) { takeTips(x, y); return true; }
      const pile = cashAt(x, y);
      if (pile) { w.cash.splice(w.cash.indexOf(pile), 1); s.hand = { money: pile.amount, pile, from: [x, y] }; sfx('coinsPick'); return true; }
      if (toolHit('lap3', x, y)) { delete s.flying.lap3; s.hand = { tool: 'lap3' }; s.tilt = 0; s.slide = null; s.samples = []; s.downRun = 0; sfx('toolPick', 'lap3'); return true; }
      const drawer = drawerAt(x, y);
      if (drawer >= 0) { s.drawerOpen[drawer] = !s.drawerOpen[drawer]; sfx(s.drawerOpen[drawer] ? 'drawerOpen' : 'drawerClose'); return true; }
    }
    const touched = [...w.things].reverse().filter(t => t.v === s.view && inRect(thingRect(t), x, y));
    const t = touched.find(q => q.kind !== 'plate' && q.kind !== 'tray') || touched[0];
    if (t) {
      if (t.atSeat !== undefined && w.guests[t.atSeat] && w.guests[t.atSeat].state === 'eat') { nudge('PELANGGAN SEDANG MAKAN'); return true; }
      delete t.atSeat; delete t.scale;
      const eggBowl = t.kind === 'bowl' && (t.parts || []).length && (t.parts.every(p => p.cracked || p.beaten) || isMarinade(t));
      if (t.kind === 'tray' && t.parts.length && inPlateCenter(t, x, y)) {
        s.hand = handFrom(t.parts.pop()); sfx('pickFood');
        return true;
      }
      if (t.kind === 'tray') { w.things.splice(w.things.indexOf(t), 1); s.hand = { food: 'tray', tray: t }; sfx('trayPick'); return true; }
      if ((t.kind === 'plate' || t.kind === 'bowl') && (t.parts || []).length && inPlateCenter(t, x, y) && !eggBowl) {
        const part = t.parts.pop();
        s.hand = handFrom(part);
        t.lastName = comboName(t);
        if (!plateCount(t)) t.spices = {};
        sfx('pickFood');
        return true;
      }
      w.things.splice(w.things.indexOf(t), 1);
      if (t.kind === 'cup') s.hand = { food: 'cup', cup: t };
      else if (t.kind === 'bowl') s.hand = { food: 'bowl', bowl: t };
      else if (t.kind === 'plate') {
        const riders = cups().filter(cup => cup.v === t.v && Math.abs(cup.x - t.x) < 18 && Math.abs(cup.y - t.y) < 11);
        w.things = w.things.filter(q => !riders.includes(q));
        if (lowerOf(t) && !stackGrip(t, x, y)) {
          // Ambil piring paling atas saja: piring di bawahnya menjadi puncak tumpukan yang tersisa (tetap di tempat).
          const next = t.below.pop();
          Object.assign(next, { v: t.v, x: t.x, y: t.y + STACK_STEP });
          if (t.below.length) next.below = t.below;
          w.things.push(next);
          delete t.below;
        } else if (lowerOf(t)) t.below.forEach(b => { delete b.atSeat; delete b.scale; });
        s.hand = { food: t.dish ? 'plateReady' : 'plateEmpty', plate: t, dish: t.dish, riders };
      } else s.hand = t.item ? { food: foodOf(t.item), item: t.item, cuts: t.item.cuts } : { food: t.food, cook: t.cook, cracked: t.cracked, beaten: t.beaten };
      sfx(t.kind === 'cup' ? 'glassPick' : t.kind === 'plate' ? 'platePick' : t.kind === 'bowl' ? 'ceramicPick' : 'pickFood');
      return true;
    }
    if (s.view === LEFT && inRect(TRAY_RACK, x, y)) {
      if (!traysLeft()) { nudge('DULANG KAYU HABIS, AMBIL YANG DI MEJA'); sfx('deny'); return true; }
      s.hand = { food: 'tray', tray: { kind: 'tray', parts: [], spices: {} } }; sfx('trayPick');
      if (!s.tutSeen.tray) { s.tutSeen.tray = true; nudge('TARUH DI MEJA, ISI MAKS 4 BAHAN'); }
      return true;
    }
    if (s.view === LEFT && inRect(COBEK_ZONE, x, y) && w.cobek.ground >= 1) {
      s.hand = { food: 'bumbu', cook: bumbuCook('ulek') }; w.cobek = { items: [], parts: [], ground: 0 }; sfx('scoopPaste'); return true;
    }
    if (s.view === LEFT && inRect(COBEK_ZONE, x, y) && w.cobek.ground === 0 && w.cobek.items.length && x < 464) {
      const part = w.cobek.parts.pop();
      w.cobek.items = w.cobek.items.filter(f => f !== part.food);
      s.hand = { food: part.food, item: part.item, cuts: part.item ? part.item.cuts : [] }; sfx(pickSoundOf(part.food));
      return true;
    }
    if (s.view === LEFT) {
      for (let i = w.board.length - 1; i >= 0; i--) {
        const it = w.board[i];
        if (inRect(itemBox(it), x, y)) {
          w.board.splice(i, 1);
          s.hand = { food: foodOf(it), item: it, cuts: it.cuts }; sfx('pickBoard');
          return true;
        }
      }
    }
    if (s.view === RIGHT && w.wok.parts.length && inRect(WOK_ZONE, x, y) && !inRect(WOK_HANDLE, x, y)) return takeFromWok();
    if (s.view === RIGHT && !w.potInSink && w.pot.parts.length && inRect(POT_OPENING, x, y)) return takeFromPot(x, y);
    if (s.view === LEFT && w.dough && inRect(doughRect(w.dough), x, y)) {
      s.hand = { food: w.dough.stage }; w.dough = null; sfx('doughLift');
      return true;
    }
    if (s.view === LEFT && gear().sagu && inRect(SAGU_ZONE, x, y)) {
      if (stockOf('sagu') <= 0) { noStock('sagu'); return true; }
      s.hand = { scoop: true, sagu: true }; s.tilt = 0;
      burst(x, 176, ['#ffffff', '#e4e9dc'], 4, 18); sfx('flourScoop');
      return true;
    }
    if (s.view === BATTER.v && toolHit('whisk', x, y) && !s.flying.batterBowl) {
      delete s.flying.whisk; s.hand = { tool: 'whisk' }; s.tilt = 0; sfx('whiskPick');
      return true;
    }
    if (atBatter(x, y) && !s.flying.batterBowl && batterReady(w.batter) && batterWord(w.batter) === 'KENTAL' && !w.batter.egg) {
      // Adonan kental diambil langsung pakai tangan, mangkuk tetap di tempat.
      if (w.dough) { nudge('MASIH ADA ' + FOOD_LABEL[w.dough.stage] + ' DI MEJA'); sfx('deny'); return true; }
      s.hand = { food: 'adonan' }; w.batter = freshBatter(); sfx('doughLift');
      nudge('TARUH DI MEJA ATAU TALENAN, LALU GILING');
      return true;
    }
    if (atBatter(x, y)) {
      delete s.flying.batterBowl;
      s.hand = { tool: 'batterBowl', offset: [BATTER.x - x, BATTER.y - y] }; s.tilt = 0; s.pourT = 0;
      sfx('ceramicPick');
      return true;
    }
    if (s.view === LEFT && gear().tepung && inRect(SPOTS[LEFT].flour, x, y)) {
      if (stockOf('tepung') <= 0) { noStock('tepung'); return true; }
      s.hand = { scoop: true }; s.tilt = 0;
      burst(x, 158, ['#fffaf0', '#e9dfc8'], 4, 18); sfx('flourScoop');
      return true;
    }
    if (s.view === LEFT && blenderOwn() && inRect(BLENDER_BTN, x, y)) {
      const b = w.blender;
      if (b.result) nudge('SUDAH HALUS, ANGKAT BLENDER');
      else if (!b.parts.length) nudge('MASUKKAN BAHAN YANG SUDAH DIIRIS');
      else if (blendResult(b).kind === 'juice' && b.water < JUICE_WATER) nudge('TAMBAH AIR SAMPAI ZONA KUNING');
      else { if (!s.blending) sfx('blenderButton'); s.blending = true; }
      return true;
    }
    if (s.view === LEFT && blenderOwn() && inRect(BLENDER_ZONE, x, y) && y < BLENDER_BTN.y - 6) {
      const b = w.blender;
      if (b.parts.length && b.level === 0) { const part = b.parts.pop(); s.hand = handFrom(part); sfx('pickFood'); return true; }
      if (b.result || b.level > 0 || b.water > 0) {
        delete s.flying.blender; s.hand = { tool: 'blender', offset: [TOOL_DEFS.blender.home[0] - x, TOOL_DEFS.blender.home[1] - y] };
        s.tilt = 0; s.pourT = 0; sfx('toolPick', 'blender');
        return true;
      }
      nudge('MASUKKAN BAHAN YANG SUDAH DIIRIS');
      return true;
    }
    for (const [id, t] of Object.entries(TOOL_DEFS)) {
      if (t.v !== s.view || !toolHit(id, x, y)) continue;
      delete s.flying[id];
      s.hand = { tool: id };
      if (id === 'wok' || id === 'pot') s.hand.offset = [t.home[0] - x, t.home[1] - y];
      if (id === 'pot') s.potHold = 0;
      if (id === 'pot' && w.potInSink) { s.hand.offset = [POT_IN_SINK[0] - x, POT_IN_SINK[1] - y]; w.potInSink = false; s.potFullT = 0; }
      if (id === 'wok' && w.wokInSink) { s.hand.offset = [WOK_IN_SINK[0] - x, WOK_IN_SINK[1] - y]; w.wokInSink = false; }
      s.tilt = 0; s.slide = null; s.samples = []; s.downRun = 0; sfx('toolPick', id);
      return true;
    }
    if (s.view === RIGHT) {
      const spiceDoor = storeDoorAt(x, y, RIGHT);
      if (spiceDoor) { s.store = spiceDoor; s.storeShown = spiceDoor; sfx('cabinetOpen'); return true; }
      if (inRect(PLUG, x, y)) { w.plug = !w.plug; sfx(w.plug ? 'plugIn' : 'plugOut'); return true; }
      if (inRect(TAP, x, y)) { w.tapOn = !w.tapOn; sfx(w.tapOn ? 'tapOn' : 'tapOff'); return true; }
      if (inRect(FAN_SWITCH, x, y)) { w.fan = !w.fan; sfx('switch'); return true; }
      for (const [spot, key] of [['knobL', 'flameL'], ['knobR', 'flameR']]) {
        if (inRect(SPOTS[RIGHT][spot], x, y)) { s.knob = { key, x0: x, level0: w[key], moved: false }; return true; }
      }
      if (inRect(BOWL_STACK, x, y)) {
        if (!stackLeft('bowl')) { nudge(gear().bowls ? 'MANGKUK HABIS, CUCI DI WASTAFEL' : 'BELUM PUNYA MANGKUK, BELI DI TOKO PERABOT'); sfx('deny'); return true; }
        s.hand = { food: 'bowl' }; sfx('ceramicPick'); return true;
      }
      if (inRect(SPOTS[RIGHT].plates, x, y)) {
        if (!stackLeft('plate')) { nudge('PIRING HABIS, CUCI DI WASTAFEL'); sfx('deny'); return true; }
        s.hand = { food: 'plateEmpty' }; sfx('platePick'); return true;
      }
      for (let i = 0; i < UTENSILS.length; i++) {
        if (Math.abs(x - UTENSILS[i].x) <= 10 && y >= 136 && y <= 188) { s.swing[i].v += x < UTENSILS[i].x ? 3.4 : -3.4; sfx('utensil', i); return true; }
      }
      if (inRect(SPOTS[RIGHT].hood, x, y)) { s.hoodLight = !s.hoodLight; sfx('switch'); return true; }
    }
    if (s.view === LEFT) {
      const door = storeDoorAt(x, y);
      if (door) { s.store = door; s.storeShown = door; sfx(STORE_DOOR_SOUND[door] ? STORE_DOOR_SOUND[door][0] : 'cabinetOpen'); return true; }
      if (w.riceOpen && inRect(RICE_LID, x, y)) { w.riceOpen = false; sfx('riceLidClose'); return true; }
      if (inRect(SPOTS[LEFT].rice, x, y)) {
        if (!w.riceOpen) { w.riceOpen = true; sfx('riceLidOpen'); return true; }
        if (!useStock('rice')) { noStock('rice'); return true; }
        s.hand = { food: 'rice', source: 'rice', stockId: 'rice' };
        sfx('riceScoop');
        return true;
      }
    }
    return false;
  }

  function releaseTool(hand) {
    const w = s.world, t = TOOL_DEFS[hand.tool];
    if (hand.tool === 'ladle') {
      w.ladle = 0;
      const bowl = s.pouredBowl;
      if (bowl) {
        mergeSpices(bowl, w.pot);
        if (bowl.fill >= 0.6) { w.pot = { parts: [], level: 0, salt: 0, spices: {} }; mark('ladled'); checkServed(); }
        else nudge('KUAHNYA MASIH KURANG, AMBIL LAGI');
      }
      s.pouredBowl = null;
      const cup = s.pouredCup;
      if (cup && cup.water > 0 && !w.done.pour) {
        if (isKopi(cup)) { mark('pour'); checkServed(); }
        else if (cup.powder && cup.cold) nudge((cup.powder === 'teh' ? 'TEH' : 'KOPI') + ' BUTUH AIR PANAS, BUANG DULU');
        else if (cup.powder) nudge((cup.powder === 'teh' ? 'TEHNYA' : 'KOPINYA') + ' MASIH KENTAL, TAMBAH AIR');
        else if (BREWS.includes(s.recipe)) nudge('BARU AIR PANAS, TAMBAHKAN ' + (s.recipe === 'teh' ? 'DAUN TEH' : 'KOPI'));
      }
      s.pouredCup = null;
    }
    if (hand.tool === 'spoon') w.spoonLoaded = false;
    if (hand.tool === 'spatula') {
      if (s.slide) { s.slide.p.onBlade = false; s.slide = null; }
      const carried = w.wok.pieces.find(p => p.onBlade);
      if (carried) {
        if (s.view === RIGHT && bladeInWok(s.mouse[0], s.mouse[1])) placePiece(carried, s.mouse[0], s.mouse[1] - 4);
        carried.onBlade = false; carried.landT = 0.08;
      }
      s.samples = [];
    }
    if (hand.tool === 'batterBowl') {
      const bx = s.mouse[0] + hand.offset[0], by = s.mouse[1] + hand.offset[1], b = w.batter;
      // Adonan kental yang dibawa ke talenan langsung dituang untuk digilas.
      const toBoard = s.view === LEFT && b.flour > 0 && inRect(DOUGH_BOARD, bx, by) && Math.hypot(bx - BATTER.x, by - BATTER.y) > 10;
      if (toBoard) {
        const slot = w.dough ? null : doughSlot(bx);
        if (w.dough) nudge('TALENAN MASIH TERPAKAI');
        else if (slot === null) nudge('TALENAN PENUH');
        else if (!batterReady(b)) nudge('ADUK ADONAN SAMPAI RATA DULU');
        else if (batterWord(b) !== 'KENTAL') nudge('ADONAN HARUS KENTAL UNTUK DIGILAS');
        else {
          w.dough = { stage: 'adonan', roll: 0, cut: 0, x: slot, y: 252 }; w.batter = freshBatter();
          burst(slot, 248, ['#f0dfb8', '#fffaf0'], 8, 26); sfx('doughPlop');
          nudge('PEGANG PENGGILING, GILAS DI TALENAN');
        }
      }
      const toTrash = s.view === LEFT && Math.abs(bx - TRASH.x) < 42 && by > 222 && by < 290;
      if (!toBoard && !toTrash) {
        const backHome = s.view === LEFT && Math.abs(bx - 228) < 30 && Math.abs(by - 206) < 24;
        const [nx, ny] = backHome ? [228, 206] : freeSpot(s.view, bx, Math.max(216, by), 'batterBowl');
        w.batterSpot = { v: s.view, x: nx, y: backHome ? ny : Math.min(262, ny) };
        syncBatterSpot();
      }
      if (s.view === BATTER.v) s.flying.batterBowl = { x: bx, y: by, a: s.tilt, t: 0 };
      sfx('toolDown', 'batterBowl');
      return;
    }
    if (hand.tool === 'pot' && !potOwned()) {
      const cup = s.pouredCup;
      if (cup && cup.water > 0 && !w.done.pour) {
        if (isKopi(cup)) { mark('pour'); checkServed(); }
        else if (cup.powder && cup.cold) nudge((cup.powder === 'teh' ? 'TEH' : 'KOPI') + ' BUTUH AIR PANAS, BUANG DULU');
        else if (cup.powder) nudge((cup.powder === 'teh' ? 'TEHNYA' : 'KOPINYA') + ' MASIH KENTAL, TAMBAH AIR');
        else if (BREWS.includes(s.recipe)) nudge('BARU AIR PANAS, TAMBAHKAN ' + (s.recipe === 'teh' ? 'DAUN TEH' : 'KOPI'));
      }
      s.pouredCup = null;
    }
    if (hand.tool === 'pot' && s.view === RIGHT) {
      const px0 = s.mouse[0] + hand.offset[0], py0 = s.mouse[1] + hand.offset[1];
      if (Math.abs(px0 - 92) < 66 && py0 > 130 && py0 < 262) {
        if (w.wokInSink) nudge('WAJAN MASIH DI BAK');
        else {
          w.potInSink = true; s.potFullT = 0;
          nudge(w.potWater >= 1 ? VN() + ' SUDAH PENUH' : w.tapOn ? VN() + ' SEDANG DIISI' : 'BUKA KERAN UNTUK MENGISI ' + VN());
          sfx('metalDown');
          return;
        }
      }
    }
    if (hand.tool === 'wok' && s.view === RIGHT) {
      const wx = s.mouse[0] + hand.offset[0], wy = s.mouse[1] + hand.offset[1];
      if (Math.abs(wx - WOK_IN_SINK[0]) < 66 && wy > 190 && wy < 300) {
        if (w.wok.items.length) nudge('KOSONGKAN WAJAN DULU');
        else if (w.potInSink) nudge(VN() + ' MASIH DI BAK');
        else { w.wokInSink = true; nudge(w.tapOn || w.sinkWater >= 0.1 ? 'GOSOK WAJAN PAKAI SPONS' : 'BUKA KERAN, LALU GOSOK PAKAI SPONS'); sfx('metalDown'); return; }
      }
    }
    if (s.view === t.v && hand.tool !== 'spatula') {
      const [x, y] = hand.tool === 'wok' || hand.tool === 'pot' || hand.tool === 'blender' || hand.tool === 'batterBowl' ? [s.mouse[0] + hand.offset[0], s.mouse[1] + hand.offset[1]] : hand.tool === 'garam' ? [s.mouse[0], saltY(s.mouse[1])] : s.mouse;
      s.flying[hand.tool] = { x, y, a: s.tilt, t: 0 };
    }
    sfx('toolDown', hand.tool);
  }

  // Piring dilepas di atas piring lain: ditumpuk kalau keduanya kosong dan sama-sama bersih atau sama-sama kotor.
  // Tumpukan baru menempati alas piring yang ditimpa (termasuk tanda kursinya, kalau itu piring kotor di depan pelanggan).
  const plateBare = t => !!t && t.kind === 'plate' && !t.dish && !plateCount(t) && !spiceEntries(t.spices || {}).length && !(t.kr > 0);
  function tryStack(plate, x, y, riders) {
    const w = s.world, target = plateAt(x, y);
    if (!target || target === plate || riders.length || target.scale) return false;
    if (!plateBare(plate) || !plateBare(target)) return false;
    if (cups().some(cup => cup.v === target.v && Math.abs(cup.x - target.x) < 18 && Math.abs(cup.y - target.y) < 11)) return false;
    if (!!plate.dirty !== !!target.dirty) { nudge('PIRING KOTOR DAN BERSIH TIDAK DITUMPUK'); return false; }
    const base = stackBase(target), under = target.below || [];
    delete target.below;
    w.things.splice(w.things.indexOf(target), 1);
    plate.below = [...under, target, ...(plate.below || [])];
    plate.v = target.v; plate.x = target.x; plate.y = base - stackLift(plate);
    if (target.atSeat !== undefined) plate.atSeat = target.atSeat;
    w.things.push(plate);
    sfx('plateDown');
    if (!s.tutSeen.stack) { s.tutSeen.stack = true; nudge('DITUMPUK, ' + stackSize(plate) + ' PIRING. AMBIL ATAS UNTUK SATU, PEGANG BAWAH UNTUK SEMUA'); }
    else nudge('DITUMPUK, ' + stackSize(plate) + ' PIRING');
    return true;
  }
  function drop(x, y) {
    const hand = s.hand, w = s.world;
    if (hand && hand.tool) releaseTool(hand);
    const jarTilt = s.tilt, jarDropY = hand && hand.spice ? jarY(y) : y;
    s.hand = null; s.tilt = 0; s.pourT = 0;
    if (hand && hand.jar) {
      // Uang tip hanya pindah kalau dilepas di laci uang; selain itu tetap di toples (tidak ada ketuk-langsung).
      const box = s.view === FRONT ? drawerAt(x, y) : -1, t = w.tips;
      if (box >= 0 && t.amount > 0) {
        const amount = Math.min(hand.money, t.amount);
        (s.cashFly = s.cashFly || []).push({ x0: x, y0: y, x1: 320, y1: CASH_DRAWERS[0].y + 8, t: 0, pile: hand.pile });
        s.drawerPulse = 0.7;
        const cut = depositPile(hand.pile), got = amount - cut;
        t.amount -= amount; t.count = t.amount > 0 ? Math.max(1, t.count - hand.jarCount) : 0;
        if (t.amount <= 0) t.amount = 0;
        sfx('cashIn');
        nudge(cut ? '+' + money(got) + ', KOPERASI POTONG ' + money(cut) : '+' + money(amount)); s.savedFlash = 1.2; saveGame();
      } else sfx('softPlace');
      return;
    }
    if (hand && hand.money !== undefined) {
      // Ketuk (tanpa menggeser) langsung memasukkan uang ke laci; menyeret ke laci tetap bisa.
      const tap = !!hand.from && Math.hypot(x - hand.from[0], y - hand.from[1]) < 7;
      const box = s.view === FRONT ? (tap ? 0 : drawerAt(x, y)) : -1;
      if (box >= 0) {
        (s.cashFly = s.cashFly || []).push({ x0: x, y0: y, x1: 320, y1: CASH_DRAWERS[0].y + 8, t: 0, pile: hand.pile });
        s.drawerPulse = 0.7;
        const cut = depositPile(hand.pile), got = hand.money - cut;
        sfx('cashIn');
        nudge(cut ? '+' + money(got) + ', KOPERASI POTONG ' + money(cut) : '+' + money(hand.money)); s.savedFlash = 1.2;
      } else w.cash.push(hand.pile);
      return;
    }
    if (hand && hand.scoop) {
      const b = w.batter;
      if (atBatter(x, y) && useStock(hand.sagu ? 'sagu' : 'tepung')) {
        b.flour = Math.min(1.2, b.flour + 0.3); if (hand.sagu) b.sagu = Math.min(b.flour, b.sagu + 0.3); batterChanged(b);
        burst(BATTER.x, BATTER.y - 4, ['#fffaf0', '#e9dfc8'], 9, 26); sfx('flourPour');
        if (!doughStep()) nudge(b.water > 0 ? 'ADUK PAKAI KOCOKAN' : 'TAMBAH TELUR DAN AIR PAKAI GELAS');
      } else sfx('softPlace');
      return;
    }
    if (hand && hand.spice) {
      if (SPICE_BY_ID[hand.spice].v === s.view) s.flying['jar:' + hand.spice] = { x, y: jarDropY, a: jarTilt, t: 0 };
      sfx('jarDown');
      return;
    }
    if (!hand || !hand.food) return;
    const f = hand.food, overBin = s.view === LEFT && inRect(SPOTS[LEFT].bin, x, y);

    if (f === 'cup') {
      const cup = hand.cup;
      if (s.view === FRONT) { const seat = seatAt(x, y); if (seat >= 0 && serveGuest(seat, cup)) return; }
      if (s.view === RIGHT && inRect(SINK, x, y) && (cup.water > 0 || cup.powder) && !cupUnderTap()) {
        const messy = dumpCup(cup);
        nudge(messy ? 'ISI DIBUANG, GELAS MASUK CUCIAN' : 'AIR DIBUANG, GELAS KEMBALI KE NAMPAN');
        if (messy) cupToSink(cup); else cupGoHome(cup);
        w.things.push(cup); sfx('glassDown'); return;
      }
      if (cupDirty(cup) && s.view === RIGHT && inRect(SINK, x, y)) { cupToSink(cup); w.things.push(cup); sfx('glassDown'); return; }
      if (overBin || (s.view === RIGHT && inRect(SPOTS[RIGHT].cups, x, y))) {
        if (overBin) { const hadWater = cup.water > 0; if (cupHasResidue(cup) || cup.used) cup.dirty = true; cup.water = 0; cup.powder = false; cup.spices = {}; cup.juice = null; cup.used = false; if (cup.dirty) nudge('ISI DIBUANG, GELAS MASUK WASTAFEL'); else if (hadWater) nudge('AIR DIBUANG, GELAS TETAP BERSIH'); }
        if (cupDirty(cup)) { cupToSink(cup); if (!overBin) nudge('GELAS KOTOR MASUK WASTAFEL'); }
        else cupGoHome(cup);
        w.things.push(cup);
        sfx('glassDown');
        return;
      }
      const saucer = plateAt(x, y);
      if (saucer && !cups().some(other => other.v === saucer.v && Math.abs(other.x - saucer.x) < 18 && Math.abs(other.y - saucer.y) < 11)) {
        putThing(cup, saucer.x, saucer.y + 4, true);
        sfx('glassDown'); mark('cup'); checkServed();
        return;
      }
      if (s.view === FRONT && inRect(SERVE_ZONE, x, y) && spotFree(SERVE_X, 249, cup)) putThing(cup, SERVE_X, 249, true);
      else putThing(cup, x, y + 6);
      sfx('glassDown');
      mark('cup'); checkServed();
      return;
    }

    if (f === 'tray') {
      const tray = hand.tray;
      if (s.view === LEFT && inRect(TRAY_RACK, x, y)) {
        if (!tray.parts.length) { sfx('trayRack'); return; }
        nudge('KOSONGKAN DULANG KAYU DULU');
      }
      if (tray.parts.length && s.view === RIGHT && (inRect(WOK_ZONE, x, y) || overPotSpot(x, y))) {
        const n = tray.parts.length;
        pourParts(tray, inRect(WOK_ZONE, x, y) ? addToWok : addToPot, x, y);
        tray.spices = {};
        nudge(tray.parts.length ? 'SEBAGIAN BAHAN TIDAK MUAT' : n + ' BAHAN DIMASUKKAN');
        putThing(tray, 528, 262); sfx('trayDown');
        return;
      }
      const holder = tray.parts.length ? containerAt(x, y) : null;
      if (holder) {
        while (tray.parts.length && plateCount(holder) < MAX_COOK_PARTS) { const part = tray.parts.shift(); addToPlate(holder, part.food, part.item, x, y, part.cook); markEgg(holder.parts, part); }
        if (tray.parts.length) nudge('WADAH PENUH, SISA TETAP DI DULANG KAYU');
        putThing(tray, x, y + 30); sfx('trayDown');
        return;
      }
      if (overBin && tray.parts.length) { tray.parts = []; nudge('ISI DULANG KAYU DIBUANG'); burst(TRASH.x, TRASH.y - 2, ['#7d9868', '#a98a6b'], 6, 28); sfx('trash'); putThing(tray, x - 60, y); return; }
      putThing(tray, x, y);
      sfx('trayDown');
      return;
    }
    if (f === 'bowl') {
      const bowl = hand.bowl || { kind: 'bowl', dish: null, fill: 0, parts: [], sides: [] };
      if (s.view === FRONT && hand.bowl) { const seat = seatAt(x, y); if (seat >= 0 && serveGuest(seat, bowl)) return; }
      if (bowl.dirty && s.view === RIGHT && inRect(SINK, x, y)) { addDirty('bowl'); sfx('ceramicDown'); return; }
      if (bowl.dirty && s.view === RIGHT && inRect(BOWL_STACK, x, y)) nudge('MANGKUK KOTOR, BAWA KE WASTAFEL');
      if (!bowl.dirty && !plateCount(bowl) && s.view === RIGHT && inRect(BOWL_STACK, x, y)) { sfx('ceramicDown'); return; }
      if (s.view === RIGHT && !bowl.dish && (bowl.parts || []).length && (inRect(WOK_ZONE, x, y) || overPotSpot(x, y))) {
        const messy = holderMessy(bowl);
        pourParts(bowl, inRect(WOK_ZONE, x, y) ? addToWok : addToPot, x, y);
        if (messy) addDirty('bowl');
        sfx('ceramicDown'); nudge(messy ? 'ISI DITUANG, MANGKUK MASUK CUCIAN' : 'ISI DITUANG, MANGKUK TETAP BERSIH');
        return;
      }
      if (overBin) { if (holderMessy(bowl) || bowl.dirty) { nudge('ISI DIBUANG, MANGKUK MASUK CUCIAN'); addDirty('bowl'); } else if (plateCount(bowl)) nudge('ISI DIBUANG, MANGKUK TETAP BERSIH'); burst(TRASH.x, TRASH.y - 2, ['#dbb873', '#f0e6d0'], 5, 26); return; }
      if (s.view === RIGHT && inRect(MAT_ZONE, x, y) && spotFree(528, 262, bowl)) putThing(bowl, 528, 262, true);
      else if (s.view === FRONT && inRect(SERVE_ZONE, x, y) && spotFree(SERVE_X, 242, bowl)) putThing(bowl, SERVE_X, 242, true);
      else putThing(bowl, x, y);
      sfx('ceramicDown');
      mark('bowlOut'); checkServed();
      return;
    }
    if (f === 'plateEmpty' || f === 'plateReady') {
      const plate = hand.plate || { kind: 'plate', dish: hand.dish || null, parts: [], sides: [] };
      const riders = hand.riders || [];
      plate.parts = plate.parts || []; plate.sides = plate.sides || [];
      const seatRiders = () => riders.forEach(cup => { cup.v = plate.v; cup.x = plate.x; cup.y = plate.y + 4; w.things.push(cup); });
      if (lowerOf(plate)) {
        // Satu tumpukan sekaligus: ke wastafel (semua kotor), kembali ke rak piring (semua bersih), ke tempat sampah,
        // ditumpuk ke piring lain, atau ditaruh di meja. Menyajikan ke pelanggan harus satu piring.
        const all = [...plate.below, plate], n = all.length;
        if (s.view === RIGHT && inRect(SINK, x, y) && all.every(q => q.dirty)) {
          all.forEach(() => addDirty('plate')); riders.forEach(cup => { cupToSink(cup); w.things.push(cup); });
          sfx('plateDown'); nudge(n + ' PIRING MASUK CUCIAN'); return;
        }
        if (s.view === RIGHT && inRect(SPOTS[RIGHT].plates, x, y) && !riders.length && all.every(q => !q.dirty && plateBare(q))) { sfx('plateDown'); nudge(n + ' PIRING KEMBALI KE TUMPUKAN'); return; }
        if (overBin) {
          all.forEach(q => { if (holderMessy(q) || q.dirty) addDirty('plate'); });
          riders.forEach(cup => { cupGoHome(cup); w.things.push(cup); });
          burst(TRASH.x, TRASH.y - 2, ['#b5b4bd', '#f0e6d0'], 5, 26); nudge(all.some(q => holderMessy(q) || q.dirty) ? 'ISI DIBUANG, PIRING MASUK CUCIAN' : n + ' PIRING KEMBALI KE TUMPUKAN');
          return;
        }
        if (s.view === FRONT && seatAt(x, y) >= 0 && w.guests[seatAt(x, y)] && w.guests[seatAt(x, y)].state === 'wait') nudge('AMBIL PIRING PALING ATAS UNTUK DISAJIKAN');
        if (tryStack(plate, x, y, riders)) return;
        putThing(plate, x, y); seatRiders(); sfx('plateDown');
        if (plate.v === RIGHT) mark('plateOut');
        return;
      }
      if (s.view === FRONT && hand.plate && !riders.length) { const seat = seatAt(x, y); if (seat >= 0 && serveGuest(seat, plate)) return; }
      if (plate.dirty && s.view === RIGHT && inRect(SINK, x, y)) { addDirty('plate'); riders.forEach(cup => { cupToSink(cup); w.things.push(cup); }); sfx('plateDown'); return; }
      if (plate.dirty && s.view === RIGHT && inRect(SPOTS[RIGHT].plates, x, y)) nudge('PIRING KOTOR, BAWA KE WASTAFEL');
      if (!plate.dirty && !plateCount(plate) && !riders.length && s.view === RIGHT && inRect(SPOTS[RIGHT].plates, x, y)) { sfx('plateDown'); return; }
      if (overBin) {
        if (holderMessy(plate) || plate.dirty) { nudge('ISI DIBUANG, PIRING MASUK CUCIAN'); addDirty('plate'); }
        else if (plateCount(plate)) nudge('ISI DIBUANG, PIRING TETAP BERSIH');
        riders.forEach(cup => { cupGoHome(cup); w.things.push(cup); });
        burst(TRASH.x, TRASH.y - 2, ['#b5b4bd', '#f0e6d0'], 5, 26);
        return;
      }
      if (s.view === RIGHT && plate.parts.length && (inRect(WOK_ZONE, x, y) || overPotSpot(x, y))) {
        const messy = holderMessy(plate);
        pourParts(plate, inRect(WOK_ZONE, x, y) ? addToWok : addToPot, x, y);
        if (messy) {
          addDirty('plate'); nudge('ISI DITUANG, PIRING MASUK CUCIAN');
          riders.forEach(cup => putThing(cup, 528, 262));
          return;
        }
        putThing(plate, 528, 262);
        seatRiders();
        return;
      }
      if (tryStack(plate, x, y, riders)) { if (plate.v === RIGHT) mark('plateOut'); return; }
      if (s.view === RIGHT && inRect(MAT_ZONE, x, y) && spotFree(528, 262, plate)) putThing(plate, 528, 262, true);
      else if (s.view === FRONT && inRect(SERVE_ZONE, x, y) && spotFree(SERVE_X, 242, plate)) putThing(plate, SERVE_X, 242, true);
      else putThing(plate, x, y);
      seatRiders();
      sfx('plateDown');
      if (plate.v === RIGHT) mark('plateOut');
      checkServed();
      return;
    }

    if (s.view === LEFT && inRect(DOUGH_BOARD, x, y) && DOUGH_FOODS.includes(f) && !hand.cook) {
      const slot = w.dough ? null : doughSlot(x);
      if (slot === null) { nudge(w.dough ? 'MASIH ADA ADONAN LAIN' : 'TALENAN PENUH'); putThing({ kind: 'food', ...newPart(f, hand.item, hand.cook) }, x, y); return; }
      w.dough = { stage: f, roll: f === 'adonan' ? 0 : 1, cut: 0, x: slot, y: 252 }; sfx('doughPlop');
      if (f === 'adonan') nudge('AMBIL PENGGILING, GILAS ADONAN');
      return;
    }
    // Adonan juga boleh ditaruh langsung di meja kiri dan digiling di sana.
    if (s.view === LEFT && DOUGH_FOODS.includes(f) && !hand.cook && !w.dough && !overBin && !inRect(BLENDER_ZONE, x, y)) {
      const spot = doughTableSpot(x, y);
      if (spot) {
        w.dough = { stage: f, roll: f === 'adonan' ? 0 : 1, cut: 0, x: spot[0], y: spot[1] }; sfx('doughPlop');
        burst(spot[0], spot[1] - 2, ['#f0dfb8', '#fffaf0'], 6, 22);
        if (f === 'adonan') nudge('AMBIL PENGGILING, GILAS ADONAN');
        return;
      }
    }
    if (atBatter(x, y) && f === 'egg' && !hand.cook) {
      if (w.batter.egg >= 2) { nudge('TELUR SUDAH CUKUP'); putThing({ kind: 'food', ...newPart(f, hand.item, hand.cook) }, x, y + 40); return; }
      w.batter.egg++; w.batter.mix = Math.min(w.batter.mix, 0.55);
      if (eggOnly(w.batter)) nudge('ANGKAT MANGKUK KE WAJAN, ATAU KOCOK DULU');
      burst(BATTER.x, BATTER.y - 4, ['#fff8ea', '#e8a93c', '#a98a6b'], 7, 22); sfx('eggCrack');
      return;
    }
    if (s.view === LEFT && blenderOwn() && inRect(BLENDER_ZONE, x, y)) { addToBlender(f, hand, x, y); return; }
    if ((FOOD_SIZE[f] || (f === 'egg' && !hand.cook && !hand.cracked && !hand.beaten)) && !hand.item && s.view === LEFT && storeDoorAt(x, y)) { giveBack(hand.stockId || f); sfx('storeReturn'); return; }
    if (hand.source && s.view === LEFT && inRect(SPOTS[LEFT][hand.source], x, y)) { if (hand.stockId) giveBack(hand.stockId); return; }
    if (overBin) { burst(TRASH.x, TRASH.y - 2, ['#7d9868', '#a98a6b'], 6, 28); sfx('trash'); return; }
    const tray = trayAt(x, y);
    if (tray) {
      if (tray.parts.length >= TRAY_MAX) { nudge('DULANG KAYU PENUH, MAKS ' + TRAY_MAX + ' BAHAN'); putThing({ kind: 'food', ...newPart(f, hand.item, hand.cook) }, x, y + 26); return; }
      tray.parts.push(newPart(f, hand.item, hand.cook)); markEgg(tray.parts, hand);
      sfx('foodTray');
      if (tray.parts.length === TRAY_MAX) nudge('DULANG KAYU PENUH, BAWA KE WAJAN ATAU PANCI');
      return;
    }
    const targetPlate = containerAt(x, y);
    if (targetPlate) { addToPlate(targetPlate, f, hand.item, x, y, hand.cook); if (hand.beaten || hand.cracked) markEgg(targetPlate.parts, hand); return; }
    const looseThing = () => ({ kind: 'food', ...newPart(f, hand.item, hand.cook), ...(hand.cracked ? { cracked: true } : {}), ...(hand.beaten ? { beaten: true } : {}) });

    if (s.view === LEFT && inRect(BOARD, x, y) && (FOOD_SIZE[f] || hand.item)) {
      const it = hand.item || { type: f, cuts: [] };
      if (placeOnBoard(it, x, y)) { sfx('foodBoard'); return; }
      nudge('TALENAN PENUH, BAHAN DITARUH DI MEJA');
      putThing({ kind: 'food', food: f, item: it }, x, y);
      return;
    }
    if (s.view === LEFT && inRect(COBEK_ZONE, x, y) && (f === 'chili+' || f === 'shallot+')) {
      if (w.cobek.items.includes(f) || w.cobek.ground > 0) { nudge('BAHAN INI SUDAH ADA DI COBEK'); putThing(looseThing(), x, y); return; }
      w.cobek.items.push(f); w.cobek.parts.push({ food: f, item: hand.item || null });
      burst(470, 250, ['#a83c32', '#d39a93']); sfx('cobekDrop');
      if (w.cobek.items.length >= 2) mark('toCobek');
      return;
    }
    if (s.view === RIGHT && inRect(WOK_ZONE, x, y)) { addToWok(f, hand.item, x, y, hand.cook); markEgg(w.wok.parts, hand); return; }
    if (s.view === RIGHT && hand.fromPot && overPotSpot(x, y) && Math.hypot(x - hand.fromPot[0], y - hand.fromPot[1]) < 8) {
      // Klik singkat: bahan diangkat ke piring atau mangkuk kosong, kalau tidak ada ke meja.
      const holder = w.things.find(t => t.v === RIGHT && !t.dirty && !t.dish && (t.kind === 'plate' || t.kind === 'bowl') && plateCount(t) < MAX_COOK_PARTS);
      if (holder) { addToPlate(holder, f, hand.item, holder.x, holder.y, hand.cook); markEgg(holder.parts, hand); }
      else { putThing(looseThing(), 470, 250); sfx('softPlace'); }
      nudge(foodLabel(hand) + ' DIANGKAT DARI PANCI');
      return;
    }
    if (s.view === RIGHT && !potOwned() && inRect(SPOTS[RIGHT].pot, x, y)) nudge(NO_POT_TEXT);
    if (s.view === RIGHT && overPotSpot(x, y)) { addToPot(f, hand.item, x, y, hand.cook); markEgg(w.pot.parts, hand); return; }
    putThing(looseThing(), x, y);
    sfx('softPlace');
  }

  function handleMotion(x, y, dx, dy) {
    const w = s.world;
    const rubbed = Math.hypot(dx, dy);
    if (rubbed > 0 && s.hand) {
      const tool = s.hand.tool;
      if (tool === 'spatula' && s.view === RIGHT && bladeInWok(x, y) && w.wok.items.length) Sound.rub('stir', rubbed);
      if (tool === 'pestle' && s.view === LEFT && inRect(COBEK_ZONE, x, y) && w.cobek.items.length >= 2) Sound.rub('grind', rubbed);
      if (tool === 'whisk' && atBatter(x, y) && (w.batter.flour > 0 || w.batter.egg > 0)) Sound.rub('whisk', rubbed);
      if ((tool === 'lap' || tool === 'lap2' || tool === 'lap3') && (w.spills.some(p => p.v === s.view && Math.abs(p.x - x) < p.r + 12 && Math.abs(p.y - y) < p.r + 8) || (s.view === RIGHT && inRect({ x: 176, y: 186, w: 292, h: 102 }, x, y)) || (s.view === LEFT && ((w.blenderGrime > 0 && inRect(BLENDER_ZONE, x, y)) || (w.cobekGrime > 0 && inRect(COBEK_ZONE, x, y)) || (w.bowlGrime > 0 && atBatter(x, y)))))) Sound.rub('rub', rubbed);
      if (tool === 'spons' && s.view === RIGHT && inRect(SINK, x, y)) Sound.rub('scrub', rubbed);
      if (tool === 'pin' && s.view === LEFT && w.dough && w.dough.stage === 'adonan' && inRect({ x: w.dough.x - 44, y: w.dough.y - 26, w: 88, h: 54 }, x, y)) Sound.rub('roll', rubbed);
      if ((tool === 'garam' || s.hand.spice) && s.tilt < -2.4) Sound.rub('shake', rubbed);
    }
    if (holding('spons') && s.view === RIGHT && inRect(SINK, x, y) && rubbed > 0) scrub(x, y, rubbed);
    if (holding('pin') && s.view === LEFT && rubbed > 0 && (inRect(DOUGH_BOARD, x, y) || (w.dough && inRect({ x: w.dough.x - 44, y: w.dough.y - 26, w: 88, h: 54 }, x, y)))) {
      const d = w.dough;
      if (!d) { if (s.nudgeT <= 0) nudge('BELUM ADA ADONAN'); }
      else if (d.stage === 'adonan' && inRect({ x: d.x - 44, y: d.y - 26, w: 88, h: 54 }, x, y)) {
        d.roll = Math.min(1, d.roll + Math.min(rubbed, 14) / 230);
        s.meter = { v: LEFT, x: d.x, y: Math.max(26, d.y - 24), value: d.roll, zone: null, t: 0.4 };
        if (Math.random() < 0.2) burst(x, y, ['#fffaf0', '#efe6d2'], 1, 14);
        if (d.roll >= 1) { d.stage = 'kulit'; nudge('JADI KULIT, IRIS UNTUK MIE ATAU LANGSUNG AMBIL'); sfx('doughDone'); }
      }
    }
    if (holdingKnife() && s.view === LEFT && w.dough && w.dough.stage === 'kulit' && Math.abs(x - w.dough.x) < 30 && y > w.dough.y + 8 && y < w.dough.y + 60 && dy) {
      const d = w.dough, before = Math.floor(d.cut * 10);
      d.cut = Math.min(1, d.cut + Math.min(Math.abs(dy), 12) / 150);
      if (Math.floor(d.cut * 10) > before) playSlice();
      s.meter = { v: LEFT, x: d.x, y: Math.max(26, d.y - 24), value: d.cut, zone: null, t: 0.4 };
      if (d.cut >= 1) { d.stage = 'mie'; nudge('JADI MIE, BAWA KE WAJAN ATAU PANCI'); sfx('doughDone'); }
    }
    if (holding('whisk') && atBatter(x, y) && rubbed > 0) {
      const b = w.batter;
      if (!eggOnly(b) && (!b.flour || !b.water)) { if (s.nudgeT <= 0) nudge(!b.flour ? 'MASUKKAN TEPUNG ATAU TELUR' : 'TAMBAH AIR PAKAI GELAS'); }
      else if (b.mix < 1) {
        const was = b.mix;
        b.mix = Math.min(1, b.mix + Math.min(rubbed, 16) / 340); s.mixTurn += Math.min(rubbed, 16) * 0.05;
        s.meter = { v: BATTER.v, x: BATTER.x, y: Math.max(26, BATTER.y - 30), value: b.mix, zone: null, t: 0.4 };
        if (Math.random() < 0.2) burst(x, y, ['#f0dca8', '#fffaf0'], 1, 16);
        if (was < 1 && b.mix >= 1) { soil('bowlGrime'); nudge(eggOnly(b) ? 'TELUR KOCOK SIAP, TUANG KE WAJAN' : 'ADONAN ' + batterWord(b) + ', CELUP IRISAN BAHAN'); sfx('mixDone'); }
      }
    }
    if ((holding('lap') || holding('lap2') || holding('lap3')) && rubbed > 0) { s.lapRub = 1; wipe(x, y, rubbed); }
    if (holdingKnife() && s.view === LEFT) {
      const it = itemUnderBlade(x, y);
      if (it && dy && itemUnderBlade(x - dx, y - dy) === it) {
        const rel = Math.round(bladeXAt(x, y, it.y) - it.x), direction = Math.sign(dy);
        if (!it.slice || Math.abs(it.slice.rel - rel) > 2) it.slice = { rel, depth: 0, direction: 0 };
        const at = it.slice.rel;
        if (it.slice.direction && it.slice.direction !== direction) playSlice();
        it.slice.direction = direction;
        if (it.cuts.some(c => Math.abs(c - at) < MIN_CUT_GAP)) nudge('GESER PISAU SEDIKIT');
        else {
          it.slice.depth += (Math.min(Math.abs(dy), 12) / SLICE_TRAVEL) * knifeFit(s.hand.tool, it.type).speed;
          if (Math.random() < 0.3) burst(it.x + at, it.y, FOOD_INFO[it.type] ? [FOOD_INFO[it.type].bits[0]] : it.type === 'beef' ? ['#c75b5a'] : it.type === 'banana' ? ['#fff5e2'] : it.type === 'chili' ? ['#d9674f'] : ['#f0d2c7'], 1, 12);
          if (it.slice.depth >= 1) { it.slice = null; cutItem(it, it.x + at); }
        }
      }
    }
    if (holding('pestle') && s.view === LEFT && inRect(COBEK_ZONE, x, y)) {
      if (w.cobek.items.length < 2) { if (Math.hypot(dx, dy) > 3) nudge('MASUKKAN CABAI DAN BAWANG DULU'); }
      else if (w.cobek.ground < 1) {
        w.cobek.ground = Math.min(1, w.cobek.ground + Math.min(Math.hypot(dx, dy), 18) / 420);
        if (Math.random() < 0.25) burst(x, y, ['#a83c32', '#c7624a'], 1, 14);
        if (Math.random() < 0.006) addSpill(LEFT, 470 + (Math.random() - 0.5) * 80, 268 + Math.random() * 12, '#a83c32');
        s.meter = { v: LEFT, x: 470, y: 222, value: w.cobek.ground, zone: null, t: 0.4 };
        if (w.cobek.ground >= 1) { mark('ground'); sfx('mixDone'); soil('cobekGrime'); }
      }
    }
    if (holding('spatula') && s.view === RIGHT) useSpatula(x, y, dx, dy);
    if (holding('wok') && s.view === RIGHT && wokNearBurner() && dy < -5 && w.wok.toss <= 0 && w.wok.items.length) {
      w.wok.toss = TOSS_TIME; w.wok.patches = w.wok.patches.map(() => 0);
      if (Math.random() < 0.15) spillNearWok('#b98a4e');
      w.wok.pieces.forEach(flipPiece);
      if (!w.wok.pieces.length) w.wok.stir += 26;
      burst(x, y - 8, w.wok.pieces.length ? ['#e9ac55', '#f5eddb'] : ['#a9683b', '#e9dfc8'], 7, 56);
      sfx('wokToss');
    }
    if (s.hand.spice && s.tilt < -2.4 && Math.hypot(dx, dy) > 0) {
      const spot = jarTarget(x, y), sp = SPICE_BY_ID[s.hand.spice];
      if (!spot) return;
      if (!spot.ready) { nudge(spot.empty); return; }
      if (!hasPour('sp:' + sp.id)) return;
      spot.host.spices = spot.host.spices || {};
      const spiceBefore = spot.host.spices[sp.id] || 0;
      spot.host.spices[sp.id] = Math.min(1, spiceBefore + Math.min(Math.hypot(dx, dy), 14) / 260);
      drainStock('sp:' + sp.id, spot.host.spices[sp.id] - spiceBefore);
      const [mx, my] = rotPoint(x, jarY(y), s.tilt, 0, 12 - sp.h), fall = Math.max(4, spot.y - my), life = (-34 + Math.sqrt(34 * 34 + 2 * 260 * fall)) / 260;
      for (let i = 0; i < 2; i++) if (Math.random() < 0.8) bits.push({ v: s.view, x: mx + (Math.random() - 0.5) * 8, y: my, vx: (Math.random() - 0.5) * 16, vy: 34, g: 260, life, c: sp.c });
      s.meter = { v: s.view, x: spot.x, y: Math.max(26, spot.y - 46), value: spot.host.spices[sp.id], zone: [SPICE_DONE, 0.9], t: 0.4 };
      return;
    }
    if (holding('garam') && s.tilt < -2.4 && Math.hypot(dx, dy) > 0 && bowlUnder(x, y)) {
      const mb = bowlUnder(x, y);
      if (!plateCount(mb)) { nudge('MASUKKAN DAGING KE MANGKUK DULU'); return; }
      if (!hasPour('garam')) return;
      const saltBefore = mb.salt || 0;
      mb.salt = Math.min(1, saltBefore + Math.min(Math.hypot(dx, dy), 14) / 300);
      drainStock('garam', mb.salt - saltBefore);
      const [mx, my] = rotPoint(x, y, s.tilt, ...TOOL_DEFS.garam.mouth), fall = Math.max(4, mb.y - 6 - my), life = (-34 + Math.sqrt(34 * 34 + 2 * 260 * fall)) / 260;
      for (let i = 0; i < 2; i++) if (Math.random() < 0.8) bits.push({ v: s.view, x: mx + (Math.random() - 0.5) * 8, y: my, vx: (Math.random() - 0.5) * 16, vy: 34, g: 260, life, c: '#f6f0e3' });
      s.meter = { v: s.view, x: mb.x, y: Math.max(26, mb.y - 44), value: mb.salt, zone: SEASON_ZONE, t: 0.4 };
      return;
    }
    if (holding('garam') && !w.potInSink && s.view === RIGHT && overPotForSalt(x, y) && s.tilt < -2.4 && Math.hypot(dx, dy) > 0) {
      if (!w.pot.parts.length) { nudge('MASUKKAN BAHAN KE PANCI DULU'); return; }
      if (!hasPour('garam')) return;
      const potSaltBefore = w.pot.salt;
      w.pot.salt = Math.min(1, w.pot.salt + Math.min(Math.hypot(dx, dy), 14) / 300);
      drainStock('garam', w.pot.salt - potSaltBefore);
      const [mx, my] = rotPoint(x, saltY(y), s.tilt, ...TOOL_DEFS.garam.mouth), fall = Math.max(4, POT.top + 3 - my), life = (-34 + Math.sqrt(34 * 34 + 2 * 260 * fall)) / 260;
      for (let i = 0; i < 2; i++) if (Math.random() < 0.8) bits.push({ v: RIGHT, x: mx + (Math.random() - 0.5) * 8, y: my, vx: (Math.random() - 0.5) * 16, vy: 34, g: 260, life, c: '#f6f0e3' });
      s.meter = { v: RIGHT, x: POT.x, y: 164, value: w.pot.salt, zone: SEASON_ZONE, t: 0.4 };
      if (w.pot.salt >= SEASON_DONE) mark('potSalt');
    }
    if (holding('garam') && !w.wokInSink && s.view === RIGHT && overWokForSalt(x, y) && s.tilt < -2.4 && Math.hypot(dx, dy) > 0) {
      if (!w.wok.items.length) { nudge('MASUKKAN BAHAN KE WAJAN DULU'); return; }
      if (!hasPour('garam')) return;
      const wokSaltBefore = w.wok.salt;
      w.wok.salt = Math.min(1, w.wok.salt + Math.min(Math.hypot(dx, dy), 14) / 300);
      drainStock('garam', w.wok.salt - wokSaltBefore);
      const [mx, my] = rotPoint(x, saltY(y), s.tilt, ...TOOL_DEFS.garam.mouth);
      const fall = Math.max(4, 248 - my), life = (-34 + Math.sqrt(34 * 34 + 2 * 260 * fall)) / 260;
      for (let i = 0; i < 2; i++) if (Math.random() < 0.8) bits.push({ v: RIGHT, x: mx + (Math.random() - 0.5) * 8, y: my, vx: (Math.random() - 0.5) * 16, vy: 34, g: 260, life, c: '#f6f0e3' });
      s.meter = { v: RIGHT, x: 262, y: 208, value: w.wok.salt, zone: SEASON_ZONE, t: 0.4 };
      if (w.wok.salt >= SEASON_DONE) mark('salt');
    }
  }

  function updateHand(dt) {
    const w = s.world, [x, y] = s.mouse, hand = s.hand;
    let target = 0;
    s.stream = null;
    if (!hand) { s.tilt = 0; return; }
    if (hand.spice) { s.tilt += ((jarTarget(x, y) ? -Math.PI : 0) - s.tilt) * Math.min(1, dt * 11); return; }
    if (hand.food === 'banana+' && s.view === LEFT && gear().tepung && inRect(SPOTS[LEFT].flour, x, y) && stockOf('tepung') <= 0) { if (s.nudgeT <= 0) noStock('tepung'); }
    else if (hand.food === 'banana+' && s.view === LEFT && gear().tepung && inRect(SPOTS[LEFT].flour, x, y)) {
      useStock('tepung'); hand.food = 'coated'; hand.item.coated = true; burst(x, y - 3, ['#fffaf0', '#e9dfc8'], 10, 34); mark('coat'); sfx('flourCoat');
    }
    if (hand.tool === 'spoon') {
      if (s.view === RIGHT && inRect(SPOTS[RIGHT].coffee, x, y) && !w.spoonLoaded) {
        if (useStock('kopi')) { w.spoonLoaded = true; burst(x, y, ['#5a3a2d'], 3, 12); } else if (s.nudgeT <= 0) noStock('kopi');
      }
      // Toples teh dari Ibu Kos tidak pernah habis.
      if (s.view === RIGHT && inRect(SPOTS[RIGHT].tea, x, y) && !w.spoonLoaded) { w.spoonLoaded = 'teh'; burst(x, y, ['#4a3a1e', '#6b5a2a'], 3, 12); sfx('jarPick'); }
      if (w.spoonLoaded) {
        const cup = cups().find(t => t.v === s.view && !t.powder && Math.abs(x - t.x) < 18 && y > t.y - 32 && y < t.y + 10);
        if (cup && cupDirty(cup)) nudge('GELAS KOTOR, CUCI DULU');
        else if (cup) { const teh = w.spoonLoaded === 'teh'; w.spoonLoaded = false; cup.powder = teh ? 'teh' : true; burst(cup.x, cup.y - 16, teh ? ['#4a3a1e', '#6b5a2a'] : ['#5a3a2d', '#3a2520'], 7, 12); mark('cup'); mark('powder'); }
      }
    }
    if (hand.tool === 'minyak' && !w.wokInSink && s.view === RIGHT && inRect({ x: WOK_ZONE.x - 10, y: WOK_ZONE.y - 44, w: WOK_ZONE.w + 66, h: WOK_ZONE.h + 40 }, x, y)) {
      target = -2.05;
      if (s.tilt < -1.3) {
        const [mx, my] = rotPoint(x, y, s.tilt, ...TOOL_DEFS[hand.tool].mouth);
        if (Math.abs(mx - 262) > 50) nudge('ARAHKAN MULUT BOTOL KE WAJAN');
        else if (w.wok.oil < 1 && !hasPour('minyak')) target = 0;
        else {
          const pourBefore = w.wok.oil;
          w.wok.oil = Math.min(1, w.wok.oil + dt / 1.25);
          drainStock('minyak', w.wok.oil - pourBefore);
          if (Math.random() < dt * 0.35) spillNearWok('#d9b95c');
          s.stream = { v: RIGHT, x: mx, y: my, endY: Math.max(my + 3, 246), c: '#e0bd63' };
          s.meter = { v: RIGHT, x: 262, y: 208, value: w.wok.oil, zone: null, t: 0.25 };
          if (w.wok.oil >= MIN_AMOUNT) mark('oil');
        }
      }
    }
    // Saus dari rak dinding bisa dituang ke wajan atau panci, sampai zona kuning.
    const sauce = SAUCE_BY_ID[hand.tool], marTarget = sauce ? bowlUnder(x, y, 72) : null;
    if (marTarget) {
      target = -2.05;
      if (s.tilt < -1.3) {
        const [mx, my] = rotPoint(x, y, s.tilt, ...TOOL_DEFS[hand.tool].mouth);
        marTarget.spices = marTarget.spices || {};
        const have = marTarget.spices[sauce.id] || 0;
        if (Math.abs(mx - marTarget.x) > 24) nudge('ARAHKAN MULUT BOTOL KE MANGKUK');
        else if (!plateCount(marTarget)) nudge('MASUKKAN DAGING KE MANGKUK DULU');
        else if (have < 1 && !hasPour(sauce.id)) target = 0;
        else {
          const add = Math.min(1, have + dt / 1.25) - have;
          marTarget.spices[sauce.id] = have + add;
          drainStock(sauce.id, add);
          s.stream = { v: s.view, x: mx, y: my, endY: Math.max(my + 3, marTarget.y - 8), c: sauce.c };
          s.meter = { v: s.view, x: marTarget.x, y: Math.max(26, marTarget.y - 44), value: marTarget.spices[sauce.id], zone: SEASON_ZONE, t: 0.25 };
        }
      }
    }
    if (sauce && !marTarget && s.view === RIGHT) {
      const overWok = !w.wokInSink && inRect({ x: WOK_ZONE.x - 10, y: WOK_ZONE.y - 44, w: WOK_ZONE.w + 66, h: WOK_ZONE.h + 40 }, x, y);
      const overPot = potOwned() && !w.potInSink && inRect({ x: POT.x - 50, y: POT.top - 84, w: 120, h: 96 }, x, y);
      if (overWok || overPot) {
        target = -2.05;
        if (s.tilt < -1.3) {
          const [mx, my] = rotPoint(x, y, s.tilt, ...TOOL_DEFS[hand.tool].mouth);
          const toPot = overPot && (!overWok || Math.abs(mx - POT.x) < Math.abs(mx - 262)), host = toPot ? w.pot : w.wok, cx = toPot ? POT.x : 262;
          const ready = toPot ? w.pot.parts.length > 0 : w.wok.items.length > 0;
          host.spices = host.spices || {};
          const have = host.spices[sauce.id] || 0;
          if (Math.abs(mx - cx) > (toPot ? 36 : 50)) nudge('ARAHKAN MULUT BOTOL KE ' + (toPot ? 'PANCI' : 'WAJAN'));
          else if (!ready) nudge(toPot ? 'MASUKKAN BAHAN KE PANCI DULU' : 'MASUKKAN BAHAN KE WAJAN DULU');
          else if (have < 1 && !hasPour(sauce.id)) target = 0;
          else {
            const add = Math.min(1, have + dt / 1.25) - have;
            host.spices[sauce.id] = have + add;
            if (sauce.id === 'kecap' && !toPot) { w.wok.soy = Math.min(1, w.wok.soy + add); if (w.wok.soy >= SEASON_DONE) mark('soy'); }
            drainStock(sauce.id, add);
            if (!toPot && Math.random() < dt * 0.35) spillNearWok(sauce.c);
            s.stream = { v: RIGHT, x: mx, y: my, endY: Math.max(my + 3, toPot ? POT.top + 4 : 246), c: sauce.c };
            s.meter = { v: RIGHT, x: cx, y: toPot ? POT.top - 72 : 208, value: host.spices[sauce.id], zone: SEASON_ZONE, t: 0.25 };
            if (host.spices[sauce.id] >= SEASON_DONE) mark('sc:' + sauce.id);
          }
        }
      }
    }
    if (hand.tool === 'garam' && ((s.view === RIGHT && ((!w.wokInSink && overWokForSalt(x, y)) || (!w.potInSink && overPotForSalt(x, y)))) || bowlUnder(x, y))) target = -Math.PI;
    if (hand.tool === 'ladle') {
      const bowlX = x, bowlY = y + 20;
      if (s.view === RIGHT && w.ladle < 1 && Math.abs(bowlX - POT.x) < 29 && bowlY > 200 && bowlY < 236) {
        if (w.potInSink) nudge(VN() + ' MASIH DI WASTAFEL');
        else if (w.potWater < 0.3) nudge(VN() + ' KOSONG, ISI AIR DI KERAN');
        else if (w.potHeat < POT_HOT) nudge(w.boiledOnce ? 'AIRNYA SUDAH DINGIN, NYALAKAN API LAGI' : 'AIRNYA BELUM MENDIDIH');
        else if (potMurky()) nudge('AIR PANCI SUDAH KERUH, BUANG DI WASTAFEL LALU ISI BARU');
        else if (w.pot.parts.length && !potAllCooked()) nudge(foodLabel(w.pot.parts.find(p => cookVal(p, 'rebus') < COOK_GOLD[0])) + ' BELUM MATANG');
        else if (potNeeds() && w.pot.parts.length && w.pot.salt < SEASON_DONE) nudge('TABUR GARAM SAMPAI ZONA KUNING');
        else if (s.recipe && RECIPES[s.recipe].auto && soupId() === s.recipe && RECIPES[s.recipe].steps.some(st => st.key.startsWith('sp:') && !w.done[st.key])) nudge('KURANG: ' + RECIPES[s.recipe].steps.find(st => st.key.startsWith('sp:') && !w.done[st.key]).n);
        else { w.ladleKind = w.pot.parts.length ? 'soup' : 'water'; w.ladle = 1; w.potWater = Math.max(0, w.potWater - 0.1); burst(bowlX, POT.top + 2, ['#d3e7e3', '#f4fbf8'], 6, 34); sfx('ladleScoop'); }
      }
      if (w.ladle > 0) {
        const nearBowls = bowls().filter(t => !t.dirty && t.v === s.view && Math.abs(bowlX - 19 - t.x) < 24 && bowlY > t.y - 58 && bowlY < t.y + 4);
        const fits = t => !t.dish || t.dish.id === soupId();
        const bowl = nearBowls.find(fits) || nearBowls[0];
        if (bowl && w.ladleKind !== 'soup') nudge('INI AIR BIASA, MASAK KUAH DULU');
        else if (bowl && !fits(bowl)) nudge('MANGKUK INI SUDAH ISI MENU LAIN');
        else if (bowl) {
          target = 0.55;
          if (s.tilt > 0.35) {
            const used = Math.min(w.ladle, dt / 0.8);
            w.ladle -= used; s.pouredBowl = bowl;
            if (!bowl.dish) bowl.dish = { id: soupId(), level: w.pot.level, final: { level: w.pot.level, salt: w.pot.salt, style: bumbuStyle(w.pot.parts) } };
            bowl.fill = Math.min(1, (bowl.fill || 0) + used * 0.85);
            const [mx, my] = rotPoint(x, y, s.tilt, ...TOOL_DEFS.ladle.mouth), color = (SOUP_COLORS[bowl.dish.id] || SOUP_COLORS.kuah)[1];
            s.stream = { v: s.view, x: mx, y: my, endY: Math.max(my + 3, bowl.y - 6), c: color };
            s.meter = { v: s.view, x: bowl.x, y: Math.max(26, bowl.y - 36), value: bowl.fill, zone: WATER_ZONE, t: 0.25 };
          }
        }
      }
      if (w.ladle > 0 && w.ladleKind !== 'soup' && s.view === LEFT && blenderOwn() && Math.abs(bowlX - 19 - 414) < 24 && bowlY > 76 && bowlY < 216 && !w.blender.result && w.blender.level === 0) {
        target = 0.55;
        if (s.tilt > 0.35) {
          const used = Math.min(w.ladle, dt / 0.8), [mx, my] = rotPoint(x, y, s.tilt, ...TOOL_DEFS.ladle.mouth);
          w.ladle -= used; w.blender.water = Math.min(0.6, w.blender.water + used * 0.4);
          s.stream = { v: LEFT, x: mx, y: my, endY: Math.max(my + 3, 166), c: '#d5e3e6' };
        }
      }
      const cup = w.ladle > 0 && w.ladleKind !== 'soup' ? cups().find(t => t.v === s.view && Math.abs(bowlX - 19 - t.x) < 22 && bowlY > t.y - 64 && bowlY < t.y + 2) : null;
      if (cup && cupDirty(cup)) nudge('GELAS KOTOR, CUCI DULU');
      else if (cup) {
        target = 0.55;
        if (s.tilt > 0.35) {
          const used = Math.min(w.ladle, dt / 0.8);
          w.ladle -= used; s.pouredCup = cup;
          if (cup.water <= 0) { cup.cold = false; cup.juice = null; }
          cup.water = Math.min(1, cup.water + used * 0.85);
          const [mx, my] = rotPoint(x, y, s.tilt, ...TOOL_DEFS.ladle.mouth);
          s.stream = { v: s.view, x: mx, y: my, endY: Math.max(my + 3, cup.y - 14), c: '#d5e3e6' };
          s.meter = { v: s.view, x: cup.x, y: Math.max(26, cup.y - 47), value: cup.water, zone: WATER_ZONE, t: 0.25 };
          if (cup.water >= 1 && Math.random() < 0.4) { burst(cup.x, cup.y - 14, ['#d5e3e6'], 1, 16); if (Math.random() < 0.1) addSpill(cup.v, cup.x + 14, cup.y + 2, '#8fb4ba'); }
        }
      }
    }
    if (hand.food && hand.food.endsWith('+') && atBatter(x, y)) dipInBatter(hand);
    if (s.view === LEFT && gear().roti && hand.food && hand.item && inRect(CRUMB_ZONE, x, y)) {
      const wantsCrumb = hand.food.endsWith('~') || (hand.food === 'coated' && !hand.item.crumb);
      if (wantsCrumb && stockOf('roti') <= 0) { if (s.nudgeT <= 0) noStock('roti'); }
      else if (wantsCrumb) {
        useStock('roti'); hand.item.crumb = true;
        if (hand.food !== 'coated') hand.food = hand.item.type + '^';
        burst(148, 248, ['#efc777', '#d9a44e', '#a8702f'], 10, 30); sfx('crumbs');
        nudge(FOOD_LABEL[hand.food] + ' BERLAPIS TEPUNG ROTI');
      } else if (hand.food.endsWith('+') && s.nudgeT <= 0) nudge('CELUP ADONAN DULU');
    }
    if (hand.food === 'cup' && s.view === BATTER.v && Math.abs(x - BATTER.x) < 34 && y > BATTER.y - 86 && y < BATTER.y - 10 && hand.cup.water > 0 && !hand.cup.powder && !hand.cup.juice && w.batter.water < Math.min(1.2, batterWaterCap())) {
      const b = w.batter, cap = Math.min(1.2, batterWaterCap()), used = Math.min(hand.cup.water, dt / 2.4, (cap - b.water) / 0.7);
      hand.cup.water -= used; if (hand.cup.water <= 0.001) hand.cup.water = 0;
      b.water = Math.min(cap, b.water + used * 0.7); batterChanged(b);
      if (b.water >= cap - 0.001 && cap < 1.2) nudge('AIR CUKUP, SEKARANG KOCOK');
      s.stream = { v: s.view, x: x - 2, y: y - 8, endY: Math.max(y - 4, BATTER.y), c: '#d5e3e6' };
    }
    if (hand.tool === 'batterBowl') {
      const [bx, by] = wokPosition();
      if (s.view === LEFT && Math.abs(bx - TRASH.x) < 42 && by > 222 && by < 290) {
        target = -0.85;
        if (s.tilt < -0.55) {
          s.pourT += dt;
          if (s.pourT > 0.55) { w.batter = freshBatter(); s.pourT = 0; nudge('ADONAN DIBUANG'); burst(TRASH.x, TRASH.y - 2, ['#f0dca8', '#fffaf0'], 10, 30); }
        }
      } else target = pourBatter(dt);
    }
    if (hand.tool === 'blender') target = pourBlender(dt);
    if (hand.food === 'cup' && s.view === LEFT && blenderOwn() && Math.abs(x - 414) < 26 && y > 76 && y < 202 && hand.cup.water > 0 && !hand.cup.powder && !hand.cup.juice && !w.blender.result && w.blender.level === 0 && w.blender.water < 0.6) {
      const used = Math.min(hand.cup.water, dt / 0.8);
      hand.cup.water -= used; w.blender.water = Math.min(0.6, w.blender.water + used * 0.65);
      s.meter = { v: LEFT, x: 414, y: 124, value: w.blender.water / 0.6, zone: [JUICE_WATER / 0.6, 1], t: 0.3 };
      s.stream = { v: LEFT, x: x - 2, y: y - 8, endY: Math.max(y - 4, 162), c: '#d5e3e6' };
      if (hand.cup.water <= 0.001) hand.cup.water = 0;
    }
    if (hand.food === 'cup' && s.view === RIGHT && inRect(SINK, x, y) && !cupUnderTap() && (hand.cup.water > 0 || hand.cup.powder)) {
      const cup = hand.cup, used = Math.min(cup.water, dt / 0.9);
      cup.water -= used; w.sinkWater = Math.min(0.9, w.sinkWater + used * 0.12);
      if (cupHasResidue(cup)) w.sinkDirt = Math.min(1, (w.sinkDirt || 0) + used * 0.3);
      s.stream = { v: RIGHT, x: x - 8, y: y - 10, endY: Math.max(y - 4, sinkSurface().back + 12), c: cupFill(cup) || '#bfe3ea' };
      if (cup.water <= 0.001) {
        const messy = dumpCup(cup);
        nudge(messy ? 'ISI DIBUANG, CUCI GELASNYA' : 'AIR DIBUANG, GELAS MASIH BERSIH');
        sfx('glassDown');
      }
    }
    if (cupUnderTap()) {
      const cup = hand.cup;
      if (cupDirty(cup)) { if (s.nudgeT <= 0) nudge('TARUH DI BAK, CUCI PAKAI SPONS'); }
      else if (cup.water < 1) {
        if (cup.water <= 0) cup.juice = null;
        cup.cold = true;
        cup.water = Math.min(1, cup.water + dt / 1.7);
        if (cup.powder && BREWS.includes(s.recipe) && s.nudgeT <= 0) nudge((cup.powder === 'teh' ? 'TEH' : 'KOPI') + ' BUTUH AIR PANAS DARI PANCI');
        if (cup.water >= 1) sfx('glassFull');
      } else if (Math.random() < 0.5) burst(x + 8, y - 12, ['#e8fbff', '#8fd2e6'], 1, 16);
      s.meter = { v: RIGHT, x, y: Math.max(26, y - 34), value: cup.water, zone: WATER_ZONE, t: 0.25 };
    }
    if (hand.tool === 'pot') {
      const [potX, potY] = wokPosition();
      const overSink = s.view === RIGHT && Math.abs(potX - 92) < 66 && potY > 130 && potY < 262;
      if (!overSink) s.potHold = 0;
      // Teko: tuang air panas langsung ke gelas. Panci tetap memakai centong.
      if (!potOwned() && !overSink && s.view === RIGHT) {
        const [pmx, pmy] = rotPoint(potX, potY, -0.95, -33, 16);
        const cup = cups().find(t => t.v === s.view && Math.abs(pmx - t.x) < 20 && pmy > t.y - 70 && pmy < t.y - 12);
        if (cup) {
          if (cupDirty(cup)) nudge('GELAS KOTOR, CUCI DULU');
          else if (w.potWater < 0.08) nudge('TEKO KOSONG, ISI AIR DI KERAN');
          else if (w.potHeat < POT_HOT) nudge(w.boiledOnce ? 'AIRNYA SUDAH DINGIN, PANASKAN LAGI' : 'AIRNYA BELUM MENDIDIH');
          else if (cup.water >= 1) nudge('GELAS SUDAH PENUH');
          else {
            target = -0.95;
            if (s.tilt < -0.6) {
              const used = dt / 1.4;
              if (cup.water <= 0) { cup.cold = false; cup.juice = null; }
              cup.water = Math.min(1, cup.water + used * 0.85);
              w.potWater = Math.max(0, w.potWater - used * 0.1);
              s.pouredCup = cup;
              const [mx, my] = rotPoint(potX, potY, s.tilt, -33, 16);
              s.stream = { v: s.view, x: mx, y: my, endY: Math.max(my + 3, cup.y - 14), c: '#d5e3e6' };
              s.meter = { v: s.view, x: cup.x, y: Math.max(26, cup.y - 47), value: cup.water, zone: WATER_ZONE, t: 0.25 };
              if (cup.water >= 1 && Math.random() < 0.4) burst(cup.x, cup.y - 14, ['#d5e3e6'], 1, 16);
            }
          }
        }
      }
      if (overSink) {
        if (w.tapOn) {
          // Keran menyala: panci diisi air dingin.
          if (w.potWater < 1) {
            const before = w.potWater; w.potWater = Math.min(1, w.potWater + dt / 2);
            if (w.potWater > 0) w.potBroth = (w.potBroth || 0) * (before / w.potWater);
            w.potHeat = Math.max(0, w.potHeat - dt * 0.6); w.potWasHot = false;
            s.meter = { v: RIGHT, x: potX, y: Math.max(26, potY - 24), value: w.potWater, zone: null, t: 0.3 };
            if (w.potWater >= 1) { nudge(VN() + ' PENUH'); sfx('potFull'); }
          }
        } else if (w.potWater > 0 && (s.potHold += dt) <= 0.55) {
          if (s.nudgeT <= 0) nudge('LEPAS UNTUK TARUH, TAHAN UNTUK TUANG');
        } else if (w.potWater > 0) {
          if (w.pot.parts.length) nudge('KELUARKAN BAHAN DARI PANCI DULU');
          else {
            target = -1.15;
            if (s.tilt < -0.7) {
              const used = Math.min(w.potWater, dt / 1.2);
              w.potWater -= used;
              w.sinkWater = Math.min(0.9, w.sinkWater + used * 0.6);
              const [mx, my] = rotPoint(potX, potY, s.tilt, -36, 0);
              s.stream = { v: RIGHT, x: mx, y: my, endY: Math.max(my + 4, sinkSurface().back + 12), c: '#bfe3ea' };
              if (Math.random() < 0.5) burst(mx, s.stream.endY, ['#e8fbff', '#8fd2e6'], 1, 24);
              if (w.potWater <= 0.001) { w.potWater = 0; w.potHeat = 0; w.potBroth = 0; w.pot.salt = 0; w.pot.spices = {}; w.boiledOnce = false; w.potWasHot = false; nudge(VN() + ' KOSONG, ISI AIR BARU DI KERAN'); sfx('potEmpty'); }
            }
          }
        }
      }
    }
    if (hand.tool === 'wok') {
      const [wokX, wokY] = wokPosition();
      const plate = w.things.find(t => t.kind === 'plate' && !t.dirty && t.v === RIGHT && plateCount(t) < MAX_COOK_PARTS && Math.abs(wokX - t.x) < 74 && wokY - t.y > -84 && wokY - t.y < 42);
      const overMat = s.view === RIGHT && (plate || inRect({ x: MAT_ZONE.x - 72, y: MAT_ZONE.y - 72, w: MAT_ZONE.w + 122, h: MAT_ZONE.h + 84 }, wokX, wokY));
      const overBin = s.view === LEFT && Math.abs(wokX - TRASH.x) < 66 && wokY > 170 && wokY < 300;
      if (overBin && w.wok.items.length) {
        target = 0.62; s.pourT += dt;
        if (s.pourT > 0.55) { burst(TRASH.x, TRASH.y - 2, ['#a9683b', '#e9dfc8'], 12, 34); w.wok = freshWok(); s.pourT = 0; nudge('ISI WAJAN DIBUANG'); }
      } else if (overMat && w.wok.items.length) {
        const id = dishId(w.wok);
        if (!plate) nudge('TARUH PIRING DI ALAS PIRING DULU');
        else if (!wokAllCooked(w.wok)) nudge(foodLabel(w.wok.parts.find(p => cookVal(p, 'goreng') < COOK_GOLD[0])) + ' BELUM MATANG');
        else if (s.recipe && id === s.recipe && RECIPES[s.recipe].steps.some(st => st.key !== 'plated' && st.key !== 'served' && !w.done[st.key])) nudge('KURANG: ' + RECIPES[s.recipe].steps.find(st => st.key !== 'plated' && st.key !== 'served' && !w.done[st.key]).n);
        else {
          target = 0.62; s.pourT += dt;
          if (s.pourT > 0.45) {
            const balance = w.wok.pieces.length ? average(w.wok.pieces.map(p => Math.max(0.25, 1 - Math.abs(p.a - p.b) * 1.6))) : 1;
            const crusts = w.wok.parts.filter(p => p.item && p.item.crust).map(p => (p.item.crust === 'PAS' ? 1 : 0.7));
            const made = { id, level: w.wok.level, final: { level: w.wok.level, balance, soy: w.wok.soy, salt: w.wok.salt, crust: crusts.length ? average(crusts) : null, style: bumbuStyle(w.wok.parts) } };
            plate.sides = plate.sides || []; plate.parts = plate.parts || [];
            if (!plate.dish) plate.dish = made;
            else if (id === s.recipe && plate.dish.id !== id) { plate.sides.push(plate.dish.id); plate.dish = made; }
            else plate.sides.push(id);
            announcePlate(plate);
            burst(plate.x, plate.y - 4, id === 'pisang' ? ['#c9812f', '#e9ac55'] : FRIED, 12, 34);
            sfx('plateSlide');
            mergeSpices(plate, w.wok);
            w.wok = freshWok(); s.pourT = 0; if (!s.recipe || id === s.recipe) mark('plated');
          }
        }
      } else s.pourT = 0;
    }
    s.tilt += (target - s.tilt) * Math.min(1, dt * 11);
  }

  function drawTrashLid(g) {
    // Tutup baja berengsel di belakang, terbuka saat barang dibawa mendekat.
    const k = s.binLid, cx = TRASH.x, y = Math.round(TRASH.y - 1 - k * 13), ry = Math.max(2, Math.round(10 - k * 7));
    if (k > 0.05) { g.globalAlpha = 0.3 * k; ell(g, cx, TRASH.y - 9, 30, 2, '#120d10'); g.globalAlpha = 1; }
    ell(g, cx, y + 1, 32, ry + 1, '#37353b'); ell(g, cx, y, 31, ry, '#9c9a9e');
    ell(g, cx - 2, y - 1, 26, Math.max(1, ry - 2), '#c9c7c6'); ell(g, cx - 9, y - Math.max(1, ry - 4), 12, 1, '#f4f2ee');
    if (k < 0.45) {
      const iy = y - 3;
      px(g, cx - 5, iy, 11, 1, '#4b494f'); px(g, cx - 2, iy - 1, 5, 1, '#4b494f');
      px(g, cx - 4, iy + 2, 9, 5, '#4b494f'); [-2, 0, 2].forEach(a => px(g, cx + a, iy + 3, 1, 3, '#c9c7c6'));
      px(g, cx - 4, y + ry - 2, 9, 2, '#26252a'); px(g, cx - 3, y + ry - 2, 7, 1, '#e4e2de');
    }
    [-13, 13].forEach(a => { px(g, cx + a - 3, TRASH.y - 13, 6, 3, '#26252a'); px(g, cx + a - 2, TRASH.y - 13, 4, 1, '#d8d6d3'); });
  }
  function drawRiceCooker(g) {
    const k = s.riceLid;
    if (k <= 0) return;
    const cx = 62, lidY = Math.round(216 - 16 * k), lidR = Math.round(9 + 3 * k);
    ell(g, cx, 218, 34, 10, '#c9b595'); ell(g, cx, 218, 31, 8, '#716e74');
    ell(g, cx, 219, 28, 6, '#e9e1cf'); scatter(g, cx, 219, 26, 5, 70, RICE, 5);
    px(g, cx - 7, 207, 14, 4, '#3b3640'); px(g, cx - 6, 207, 12, 1, '#77727a');
    ell(g, cx, lidY + 1, 33, lidR, '#6f5f4c');
    ell(g, cx, lidY, 32, lidR, k > 0.5 ? '#a99479' : '#c3ac8a');
    ell(g, cx, lidY - 1, 27, Math.max(3, lidR - 3), k > 0.5 ? '#8d8b90' : '#efe2c5');
    if (k > 0.5) {
      ell(g, cx - 7, lidY - 3, 11, 2, '#aeacb0'); ell(g, cx, lidY, 3, 2, '#3b3640');
      px(g, cx - 8, 209, 16, 4, '#3b3640'); px(g, cx - 7, 209, 14, 1, '#77727a');
    }
  }

  function drawBoardItem(g, it) {
    if (it.coated || it.battered) { fritters(g, it.x, it.y, false); if (it.crumb) scatter(g, it.x, it.y - 1, 22, 6, 34, ['#d9a44e', '#efc777', '#a8702f'], 7); return; }
    const sp = foodSprites[it.type], top = Math.round(it.y - sp.h / 2), left = Math.round(it.x - sp.w / 2);
    g.globalAlpha = 0.28; ell(g, it.x + 2, it.y + FOOD_SIZE[it.type][1] / 2, FOOD_SIZE[it.type][0] / 2, 2, '#160f18'); g.globalAlpha = 1;
    const edges = [0, ...it.cuts.map(c => Math.round(c + sp.w / 2)), sp.w], born = it.born || {};
    const gaps = it.cuts.map(c => {
      const age = born[c] === undefined ? 9 : s.t - born[c];
      return (isChopped(it) ? 3 : 2) + 4 * Math.exp(-age * 12) * Math.cos(age * 26);
    });
    let offset = -gaps.reduce((a, b) => a + b, 0) / 2;
    for (let i = 0; i < edges.length - 1; i++) {
      const sx = edges[i], sw = edges[i + 1] - sx;
      if (sw > 0) g.drawImage(sp.c, sx, 0, sw, sp.h, Math.round(left + sx + offset), top + (isChopped(it) ? (i % 2) : 0), sw, sp.h);
      offset += gaps[i] || 0;
    }
  }
  function drawCutGuide(g) {
    const [x, y] = s.mouse; let cutBarShown = false;
    for (const it of s.world.board) {
      if (isChopped(it)) continue;
      const [iw, ih] = FOOD_SIZE[it.type], top = it.y - ih / 2 - 3;
      const piece = largestPiece(it), tip = Math.round(it.x + piece.center), bob = Math.round(Math.sin(s.t * 6));
      for (let i = 0; i < 3; i++) px(g, tip - 2 + i, top - 5 + i + bob, 5 - i * 2, 1, '#ffe2a6');
      const whole = iw - PIECE_LIMIT[it.type], done = Math.max(0, Math.min(1, (iw - piece.size) / whole));
      if (!cutBarShown && (done > 0 || itemUnderBlade(x, y) === it)) {
        cutBarShown = true; // progres potong: selalu tengah atas, bukan di bawah jempol
        px(g, 320 - 38, 20, 76, 8, '#1c1519'); px(g, 320 - 36, 22, 72, 4, '#4e3126'); px(g, 320 - 36, 23, Math.round(72 * done), 2, '#e8b64c');
      }
      if (it.slice && it.slice.depth > 0) px(g, Math.round(it.x + it.slice.rel), Math.round(it.y - ih / 2 - 1), 1, Math.max(1, Math.round((ih + 2) * Math.min(1, it.slice.depth))), '#2a1a17');
      if (itemUnderBlade(x, y) === it) { g.globalAlpha = 0.6; px(g, Math.round(bladeXAt(x, y, it.y)), Math.round(it.y - ih / 2 - 1), 1, ih + 2, '#fff5cf'); g.globalAlpha = 1; }
    }
  }
  function drawGauge(g, x, y, value) {
    const w = 88, bx = x - w / 2;
    px(g, bx - 2, y - 2, w + 4, 9, '#1c1519'); px(g, bx, y, w, 5, '#4e3126');
    px(g, bx + w * COOK_GOLD[0], y, w * (COOK_GOLD[1] - COOK_GOLD[0]), 5, '#e8b64c');
    px(g, bx, y + 2, w * value, 1, '#fff5cf'); px(g, bx + w * value - 1, y - 2, 2, 9, '#f3e8d6');
  }
  function drawMeter(g, m) {
    const w = 72, x = Math.round(320 - w / 2), y = 22; // selalu tengah atas, jauh dari jempol
    px(g, x - 2, y - 2, w + 4, 8, '#1c1519'); px(g, x, y, w, 4, '#4e3126');
    if (m.zone) px(g, x + w * m.zone[0], y, w * (m.zone[1] - m.zone[0]), 4, '#e8b64c');
    px(g, x, y + 1, Math.round(w * m.value), 2, m.zone ? '#fff5cf' : '#e8b64c');
    if (m.zone) px(g, x + w * m.value - 1, y - 2, 2, 8, '#f3e8d6');
  }
  function drawCookList(g, cx, bottom, parts, taste = '') {
    if (!parts.length) return;
    const rows = [];
    parts.forEach(part => {
      const name = foodLabel(part), st = statusOf(part), same = rows.find(r => r.name === name && r.text === st.text);
      if (same) same.n++; else rows.push({ name, text: st.text, tone: st.tone, n: 1 });
    });
    if (taste) rows.push({ name: 'RASA', text: taste, tone: 'half', n: 1 });
    const labelOf = r => r.name + (r.n > 1 ? ' X' + r.n : '');
    const w = Math.max(...rows.map(r => textW(labelOf(r)) + textW(r.text))) + 16, h = rows.length * 8 + 4;
    const x = Math.round(cx - w / 2), y = bottom - h;
    g.globalAlpha = 0.82; px(g, x, y, w, h, '#1c1519'); g.globalAlpha = 1;
    rows.forEach((r, i) => {
      const ry = y + 3 + i * 8;
      txt(g, labelOf(r), x + 4, ry, '#efe2c5');
      txt(g, r.text, x + w - 4 - textW(r.text), ry, STATUS_COLOR[r.tone]);
    });
  }
  function drawFlipHints(g) {
    s.world.wok.pieces.forEach(p => {
      if (p.onBlade || p.flipT > 0) return;
      const x = Math.round(262 + p.x), y = Math.round(244 + p.y - 12), under = p.side === 'a' ? p.b : p.a, top = p[p.side];
      const bar = (by, value) => {
        px(g, x - 8, by, 16, 2, '#1c1519');
        px(g, x - 8, by, Math.round(16 * value), 2, value > COOK_GOLD[1] ? '#a85a3f' : value >= COOK_GOLD[0] ? '#e8b64c' : '#c9d0a0');
      };
      bar(y, top); bar(y + 3, under);
      if (under >= COOK_GOLD[0] && top < COOK_GOLD[0]) {
        const ay = y - 5 + Math.round(Math.sin(s.t * 7));
        px(g, x, ay - 1, 1, 1, '#fff0b8'); px(g, x - 1, ay, 3, 1, '#ffe2a6'); px(g, x - 2, ay + 1, 5, 1, '#ffd36f');
      }
    });
  }
  // Panah penunjuk tutorial: solid (tidak transparan), kuning tua berbingkai gelap supaya jelas di latar apa pun.
  function drawArrow(g, r) {
    if (!r) return;   // sasaran belum ada (mis. slot bahan kosong): jangan menggambar, jangan error
    const bob = Math.round(Math.sin(s.t * 4.5) * 2), ax = Math.round(r.x + r.w / 2), tip = Math.max(22, r.y - 3) + bob;
    const shape = (ox, oy, head, shaft) => {
      for (let i = 0; i < 8; i++) px(g, ax - (8 - i) + ox, tip - 7 + i + oy, (8 - i) * 2 + 1, 1, head);
      px(g, ax - 3 + ox, tip - 16 + oy, 7, 9, shaft);
    };
    g.globalAlpha = 0.35; shape(2, 2, '#120c0a', '#120c0a'); g.globalAlpha = 1;
    [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([ox, oy]) => shape(ox, oy, '#1c1519', '#1c1519'));
    shape(0, 0, '#ffd36f', '#ffd36f');
    for (let i = 0; i < 8; i++) px(g, ax - (8 - i), tip - 7 + i, 2, 1, '#fff0b8'); // sisi kiri terang
    for (let i = 0; i < 8; i++) px(g, ax + (8 - i) - 1, tip - 7 + i, 2, 1, '#c9962f'); // sisi kanan gelap
    px(g, ax - 3, tip - 16, 2, 9, '#fff0b8'); px(g, ax + 3, tip - 16, 1, 9, '#c9962f');
  }
  function drawTargets(g, v) {
    const pos = s.hand && s.hand.tool === 'wok' ? wokPosition() : s.hand && s.hand.tool === 'ladle' ? [s.mouse[0], s.mouse[1] + 20] : s.mouse;
    targetsFor(s.hand).filter(t => t.v === v).forEach(({ r }) => {
      const hot = inRect(r, pos[0], pos[1]), c = hot ? '#fff6cf' : '#ffd36f', len = hot ? 10 : 8, w = 2;
      const x0 = r.x - 2, y0 = r.y - 2, x1 = r.x + r.w + 1, y1 = r.y + r.h + 1;
      g.globalAlpha = hot ? 0.16 : 0.07; px(g, r.x, r.y, r.w, r.h, '#ffe2a6');
      g.globalAlpha = hot ? 1 : 0.8 + Math.sin(s.t * 5) * 0.2;
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, a, b]) => {
        px(g, a > 0 ? x : x - len + 1, b > 0 ? y : y - w + 1, len, w, c);
        px(g, a > 0 ? x : x - w + 1, b > 0 ? y : y - len + 1, w, len, c);
      });
      g.globalAlpha = 1;
    });
  }
  // Teko baja stainless: badan mengerucut dengan bahu, tutup berkubah berknop hitam, cerat melengkung ramping di kiri,
  // gagang kayu walnut berbingkai besi di kanan, jendela air tipis di badan. Ujung cerat tetap di (cx - 33, top + 16).
  function drawKettle(g) {
    const w = s.world, cx = POT.x, top = POT.top, hot = w.potHeat, lv = Math.max(0, Math.min(1, w.potWater));
    const OUT = '#1c1519', bez = (p0, p1, p2, t) => { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; };
    // Bayangan lembut di atas kompor.
    g.globalAlpha = 0.35; ell(g, cx + 2, top + 43, 22, 3, '#0f0b10'); g.globalAlpha = 1;
    // Gagang: busur kayu walnut berbingkai besi, dipasang dengan dua pelat kecil di badan.
    const H0 = [cx + 14, top + 22], H1 = [cx + 47, top + 29], H2 = [cx + 20, top + 38];
    for (let i = 0; i <= 48; i++) { const [x, y] = bez(H0, H1, H2, i / 48); px(g, x - 3, y - 3, 7, 7, OUT); }
    for (let i = 0; i <= 48; i++) {
      const [x, y] = bez(H0, H1, H2, i / 48), wd = i > 5 && i < 43;
      if (wd) { px(g, x - 2, y - 2, 5, 5, '#6b4630'); px(g, x - 1, y - 2, 3, 1, '#a97550'); px(g, x - 2, y + 2, 5, 1, '#3d2619'); px(g, x, y - 1, 1, 1, '#c18d5e'); }
      else px(g, x - 1, y - 1, 3, 3, '#706c74');
    }
    [5, 43].forEach(i => { const [x, y] = bez(H0, H1, H2, i / 48); px(g, x - 2, y - 2, 5, 5, '#2f2c36'); px(g, x - 2, y - 2, 5, 1, '#9b979b'); });
    // Cerat: ramping, melengkung ke atas, menyempit ke ujung.
    const S0 = [cx - 13, top + 34], S1 = [cx - 28, top + 31], S2 = [cx - 33, top + 17];
    for (let i = 0; i <= 28; i++) { const [x, y] = bez(S0, S1, S2, i / 28), z = Math.round(7 - 4 * Math.pow(i / 28, 0.8)); px(g, x - z / 2 - 1, y - z / 2 - 1, z + 2, z + 2, OUT); }
    for (let i = 0; i <= 28; i++) { const [x, y] = bez(S0, S1, S2, i / 28), z = Math.round(7 - 4 * Math.pow(i / 28, 0.8)); px(g, x - z / 2, y - z / 2, z, z, pick(RAMP.steel, 0.5)); px(g, x - z / 2, y - z / 2, Math.max(1, z - 3), 1, pick(RAMP.steel, 0.9)); px(g, x - z / 2, y + z / 2 - 1, z, 1, pick(RAMP.steel, 0.2)); }
    px(g, cx - 35, top + 14, 4, 1, '#cfc9c4'); px(g, cx - 34, top + 15, 2, 1, '#2a2224'); // bibir cerat
    // Badan mengerucut: bahu sempit, perut melebar ke dasar, dibayang per kolom.
    const y0 = top + 19, y1 = top + 41, hwAt = t => Math.round(11 + 10 * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2));
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0), hw = hwAt(t);
      px(g, cx - hw - 1, y, hw * 2 + 3, 1, OUT);
      for (let i = -hw; i <= hw; i++) {
        const n = i / (hw + 0.5), spec = Math.abs(n + 0.42) < 0.09 ? 0.26 : 0;
        px(g, cx + i, y, 1, 1, pick(RAMP.steel, 0.66 - n * 0.38 - n * n * 0.12 + spec - t * 0.05));
      }
    }
    // Pita dasar dan bibir bawah.
    for (let y = top + 38; y <= top + 41; y++) { const hw = hwAt((y - y0) / (y1 - y0)); px(g, cx - hw, y, hw * 2 + 1, 1, y === top + 38 ? '#cfc9c4' : y === top + 41 ? '#2f2c36' : '#706c74'); px(g, cx - hw + 2, y, 3, 1, y === top + 38 ? '#ffffff' : '#9b979b'); }
    px(g, cx - 20, top + 42, 41, 1, OUT);
    // Kilap bahu.
    px(g, cx - 9, top + 22, 5, 1, '#eef3f4'); px(g, cx - 10, top + 24, 2, 5, '#dfe6e8'); px(g, cx + 8, top + 24, 2, 8, '#58565e');
    // Jendela air tipis di badan kanan.
    px(g, cx + 2, top + 24, 6, 15, OUT); px(g, cx + 3, top + 25, 4, 13, '#10202a'); px(g, cx + 3, top + 25, 1, 13, '#1d3643');
    const hh = Math.round(13 * lv);
    if (hh > 0) { px(g, cx + 3, top + 38 - hh, 4, hh, hot >= 1 ? '#e8f6fa' : '#58aac8'); px(g, cx + 3, top + 38 - hh, 4, 1, hot >= 1 ? '#ffffff' : '#9fd6ea'); }
    // Leher dan tutup berkubah.
    px(g, cx - 12, top + 17, 25, 3, OUT); px(g, cx - 11, top + 17, 23, 2, '#706c74'); px(g, cx - 10, top + 17, 6, 1, '#cfc9c4');
    for (let i = -10; i <= 10; i++) { const n = i / 10.5, d = Math.round(6 * Math.sqrt(1 - n * n)); px(g, cx + i, top + 17 - d, 1, d, pick(RAMP.steel, 0.66 - n * 0.4 - n * n * 0.2 + (Math.abs(n + 0.45) < 0.12 ? 0.25 : 0))); px(g, cx + i, top + 16 - d, 1, 1, OUT); }
    // Knop hitam dan lubang uap kecil.
    px(g, cx - 2, top + 8, 5, 4, OUT); px(g, cx - 1, top + 7, 3, 1, OUT); px(g, cx - 1, top + 8, 3, 3, '#3b3640'); px(g, cx - 1, top + 8, 1, 1, '#9b979b');
    px(g, cx + 5, top + 14, 2, 1, '#1c1519');
    // Pijar bara dari kompor di dasar, dan uap dari ujung cerat.
    if (hot > 0.3) { g.globalAlpha = Math.min(0.5, hot * 0.5); ell(g, cx, top + 42, 19, 3, '#e8693c'); g.globalAlpha = Math.min(0.3, hot * 0.3); px(g, cx - 16, top + 40, 33, 1, '#ff9a5a'); g.globalAlpha = 1; }
    if (hot >= 0.9 && lv > 0.05) {
      for (let n = 0; n < 3; n++) { const k = (s.t * 0.9 + n / 3) % 1; g.globalAlpha = 0.5 * Math.sin(k * Math.PI); px(g, Math.round(cx - 34 - k * 5 + Math.sin(s.t * 3 + n)), Math.round(top + 13 - k * 16), 2, 2, '#f4fbf8'); }
      g.globalAlpha = 1;
    }
  }
  function drawPotAll(g, x, y, a, scale = 1) {
    const w = s.world;
    g.save(); g.translate(Math.round(x), Math.round(y)); if (a) g.rotate(a); if (scale !== 1) g.scale(scale, scale); g.translate(-POT.x, -POT.top);
    if (!potOwned()) drawKettle(g);
    else {
      drawSprite(g, sprites.pot, POT.x, POT.top);
      drawPotGrime(g, w.potGrime);
      drawPotWater(g, w.potHeat, s.t, w.potWater, w.potBroth || 0);
      drawPotParts(g, w.pot, s.t);
      if (w.potWater > 0.05) drawSpiceSpecks(g, w.pot.spices, POT.x, POT.top + 3, 24, 3);
    }
    g.restore();
  }
  function drawTool(g, id) {
    const t = TOOL_DEFS[id], fly = s.flying[id];
    if (holding(id) || (KNIVES[id] && !knifeOwned(id)) || (id === 'lap' && !gear().lapR) || (id === 'lap2' && !gear().lapL) || (id === 'pin' && !gear().pin)) return;
    if (id === 'wok' && s.world.wokInSink) {
      g.save(); g.translate(WOK_IN_SINK[0], WOK_IN_SINK[1]);
      drawSprite(g, sprites.wok, 0, 0); drawWokContents(g, s.world.wok, 0, -1);
      g.restore();
      return;
    }
    let x = t.home[0], y = t.home[1], a = t.rest;
    if (fly) {
      const k = 1 - (1 - fly.t) ** 3;
      x = fly.x + (x - fly.x) * k; y = fly.y + (y - fly.y) * k - Math.sin(k * Math.PI) * 5; a = fly.a + (a - fly.a) * k;
    }
    if ((id === 'lap' || id === 'lap2') && !fly) ambient.drawCloth(g, sprites[id], x, y, id === 'lap' ? 0 : 1.9);
    else drawSprite(g, sprites[id], x, y, a);
    if (id === 'wok') { g.save(); g.translate(Math.round(x), Math.round(y)); if (a) g.rotate(a); drawWokContents(g, s.world.wok, 0, -1); g.restore(); }
  }

  function drawThing(g, t) {
    if (t.kind === 'cup') {
      g.globalAlpha = 0.28; ell(g, t.x + 2, t.y + 1, 11, 2, '#160f18'); g.globalAlpha = 1;
      miniCup(g, t.x, t.y, cupFill(t));
      if (t.dirty && !t.water && !t.powder) { px(g, t.x - 6, t.y - 4, 12, 1, '#6d4a2c'); px(g, t.x - 5, t.y - 3, 3, 1, '#8a6a3e'); px(g, t.x + 2, t.y - 7, 3, 1, '#8a6a3e'); }
      drawSpiceSpecks(g, t.spices, t.x, t.y - (t.water >= 0.6 ? 15 : t.water > 0 ? 9 : 3), 5, 1);
      return;
    }
    if (t.kind === 'bowl') { g.globalAlpha = 0.28; ell(g, t.x + 2, t.y + 8, 21, 3, '#160f18'); g.globalAlpha = 1; drawPlateFull(g, t, t.x, t.y); return; }
    if (t.kind === 'plate') { g.globalAlpha = 0.28; ell(g, t.x + 2, t.y + 8 + stackLift(t), 27, 4, '#160f18'); g.globalAlpha = 1; drawPlateStack(g, t, t.x, t.y); return; }
    if (t.kind === 'tray') { g.globalAlpha = 0.28; ell(g, t.x + 2, t.y + 8, 30, 4, '#160f18'); g.globalAlpha = 1; drawTray(g, t, t.x, t.y); return; }
    g.globalAlpha = 0.26; ell(g, t.x + 2, t.y + 6, 15, 3, '#160f18'); g.globalAlpha = 1;
    withCookTint(g, t, () => {
      if (t.item) { t.item.x = t.x; t.item.y = t.y; drawBoardItem(g, t.item); }
      else if (t.food === 'egg' && (t.cracked || t.beaten)) paintCrackedEgg(g, t.x, t.y, t.beaten);
      else drawFood(g, t.food, t.x, t.y);
    });
  }

  function overlay(g, v) {
    const w = s.world;
    drawSpills(g, v);
    if (v === RIGHT) SPICES.filter(sp => s.flying['jar:' + sp.id]).forEach(sp => {
      // Toples terbang masuk kembali ke lemarinya.
      const fly = s.flying['jar:' + sp.id], door = STORES[spiceStoreOf(sp.id)].door, k = 1 - (1 - fly.t) ** 3;
      const hx = door.x + door.w / 2, hy = door.y + 18;
      drawSprite(g, jarSprites[sp.id], fly.x + (hx - fly.x) * k, fly.y + (hy - fly.y) * k - Math.sin(k * Math.PI) * 5, fly.a * (1 - k));
    });
    if (v === LEFT) {
      drawTrayRack(g);
      if (boxNoteShown('fresh')) drawBoxNote(g, STORES.fresh.door);
      g.globalAlpha = 0.34; w.scores.forEach(c => px(g, c.x, c.y, 1, c.h, '#4a2f22')); g.globalAlpha = 1;
      drawRiceCooker(g);
      drawTrashLid(g);
      w.board.forEach(it => withCookTint(g, { item: it }, () => drawBoardItem(g, it)));
      if (holdingKnife()) drawCutGuide(g);
      drawGrimeSpots(g, 470, 254, 30, 7, w.cobekGrime, 7, ['#7a2f25', '#5d4a2e']);
      if (w.cobek.items.length) {
        const k = w.cobek.ground;
        if (k > 0.5) { ell(g, 470, 252, 21, 6, '#8f3a2e'); scatter(g, 470, 252, 19, 5, 34, k >= 1 ? ['#a83c32', '#8f3a2e'] : ['#a83c32', '#6e2b25', '#d9674f'], 8); }
        else w.cobek.items.forEach((f, i) => drawFood(g, f, 462 + i * 16, 251));
      }
      Object.keys(KNIVES).forEach(id => {
        if (away(id) || !knifeOwned(id)) return;
        const t = TOOL_DEFS[id];
        g.globalAlpha = 0.2; px(g, t.home[0] - t.ax + 4, t.home[1] - t.ay + 4, t.w - 2, t.h - 2, '#160f18'); g.globalAlpha = 1;
      });
      [...Object.keys(KNIVES), 'pestle', 'lap2'].forEach(id => drawTool(g, id));
      if (blenderOwn()) drawBlender(g);
      drawDough(g);
      if (gear().pin && !away('pin')) { g.globalAlpha = 0.34; ell(g, 148, 230, 36, 3, '#160f18'); g.globalAlpha = 1; }
      drawTool(g, 'pin');
    }
    if (v === RIGHT) {
      drawStoveGrime(g, w.stoveGrime);
      drawSink(g);
      drawSprite(g, bowlStacks[stackLeft('bowl')], 522, 236);
      drawSprite(g, plateStacks[stackLeft('plate')], 602, 272);
      UTENSILS.forEach((u, i) => { if (u.type !== 'ladle') drawSprite(g, utensilSprites[i], u.x, 139, s.swing[i].a + ambient.utensilSway(i)); });
      drawTool(g, 'ladle');
      drawTool(g, 'spoon');
      paintSpoonCup(g, 499, 102);
      if (s.hoodLight) {
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.42; g.drawImage(hoodGlow, 0, 0);
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      } else { g.globalAlpha = 0.2; px(g, 0, 0, 640, 360, '#120d18'); g.globalAlpha = 1; }
      drawFanControl(g);
      drawKnob(g, 306, 278, w.flameL, -1); drawKnob(g, 338, 278, w.flameR, 1);
      drawTool(g, 'spatula');
      // Bayangan menempelkan botol ke papan rak dan dinding.
      const racked = SAUCES.filter(sc => TOOL_DEFS[sc.id].v === RIGHT);
      [['minyak', 523, 19, 52, 102], ['garam', 556, 12, 77, 102], ...racked.map(sc => [sc.id, TOOL_DEFS[sc.id].home[0] - 9, 19, SAUCE_RACK.shelf - 46 + sc.cap, SAUCE_RACK.shelf])].forEach(([id, x, width, top, shelf]) => {
        if (away(id)) return;
        g.globalAlpha = 0.18; px(g, x + 4, top + 3, width, shelf - top - 3, '#160f18');
        g.globalAlpha = 0.5; px(g, x - 1, shelf, width + 3, 2, '#2c1d1b'); g.globalAlpha = 1;
      });
      ['minyak', 'garam', ...racked.map(sc => sc.id), 'spons', 'lap'].forEach(id => drawTool(g, id));
      if (boxNoteShown('spiceB')) drawBoxNote(g, STORES.spiceB.door);
      if (gear().lapR && !away('lap')) g.drawImage(tapFront, 0, 0);
      if (away('wok')) drawFlameRing(g, 262, 254, 24, w.flameL, s.t);
      drawTool(g, 'wok');
      if (!away('wok')) drawFlameRing(g, 262, 258, 34, w.flameL, s.t, true, 14);
      if (away('pot')) drawFlameRing(g, 382, 254, 22, w.flameR, s.t);
      if (w.potInSink) drawPotAll(g, POT_IN_SINK[0] + (potOwned() ? 0 : 15), POT_IN_SINK[1] + (potOwned() ? 0 : 4), 0);
      else if (!holding('pot')) {
        const fly = s.flying.pot, k = fly ? 1 - (1 - fly.t) ** 3 : 1;
        const px0 = fly ? fly.x + (POT.x - fly.x) * k : POT.x, py0 = fly ? fly.y + (POT.top - fly.y) * k - Math.sin(k * Math.PI) * 5 : POT.top;
        if (!fly) { g.globalAlpha = 0.5; ell(g, POT.x + 2, POT.top + 48, 39, 6, '#120d10'); g.globalAlpha = 1; }
        drawPotAll(g, px0, py0, fly ? fly.a * (1 - k) : 0);
      }
      if (!away('pot')) drawFlameRing(g, 382, 258, 32, w.flameR, s.t, true);
      if (w.wok.items.length && !holding('wok')) { drawGauge(g, 320, 36, w.wok.level); drawCookList(g, 262, 208, w.wok.parts, tasteText(w.wok.spices)); }
      if (holding('spatula')) drawFlipHints(g);
      if (away('pot')) { /* panci sedang tidak di kompor */ } else if (w.flameR > 0 && w.potHeat < 1) drawGauge(g, 320, 50, w.potHeat);
      else if (w.pot.parts.length) drawGauge(g, 320, 50, w.pot.level);
      if (!away('pot')) drawCookList(g, 382, 184, w.pot.parts, tasteText(w.pot.spices));
      if (s.flameTag) {
        const tag = s.flameTag, tw = textW(tag.text) + 12, tx = Math.round(tag.x - tw / 2);
        g.globalAlpha = Math.min(1, tag.t * 3) * 0.92; px(g, tx, 252, tw, 13, '#1c1519'); px(g, tx, 264, tw, 1, FLAME_COLORS[tag.level]);
        txt(g, tag.text, tx + 6, 256, tag.level ? FLAME_COLORS[1] : '#d8c8aa'); g.globalAlpha = 1;
      }
    }
    if (v === FRONT) { drawTipJar(g); drawTool(g, 'lap3'); drawDrawers(g); drawGuestUI(g); drawChangePanel(g); drawCashFly(g); }
    if (v === BATTER.v) drawBatter(g);
    w.things.filter(t => t.v === v && !t.scale).sort((a, b) => stackBase(a) - stackBase(b)).forEach(t => drawThing(g, t));
    if (v === FRONT) drawKrupukFlights(g);
    if (v === RIGHT) drawTapWater(g);
    if (s.meter && s.meter.v === v) drawMeter(g, s.meter);
    drawTargets(g, v);
    if (v === (STORES[s.storeShown].v === undefined ? LEFT : STORES[s.storeShown].v) && s.storeK > 0.01) drawStore(g);
    if (!s.hand && !s.result && !s.book) {
      const act = nextAction();
      if (act && act.v === v) drawArrow(g, act.r || (act.spot === 'eggs' && s.store === 'cold' && s.storeK > 0.98 ? storeCells('cold').find(c => c.type === 'egg') : SPOTS[v][act.spot]));
      const guide = tutTarget();
      if (guide && guide.r && guide.v === v && s.tut !== 2) drawArrow(g, guide.r);
    }
  }

  function drawStore(g) {
    const k = 1 - (1 - s.storeK) ** 3, p = STORE_PANEL, id = s.storeShown, y = Math.round(p.y + (1 - k) * 230);
    g.globalAlpha = 0.5 * k; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1;
    g.save(); g.beginPath(); g.rect(0, 0, 640, 298); g.clip();
    g.globalAlpha = 0.4; px(g, p.x + 4, y + 5, p.w, p.h, '#0d0a0e'); g.globalAlpha = 1;
    g.drawImage(storeArt[id], p.x, y);
    const lv2 = storageLevel() >= 2, icy = id === 'cold' || (id === 'fresh' && lv2), boxy = id === 'fresh' && !lv2;
    txtC(g, STORES[id].title, 320, y + 8, icy ? '#e6f6fb' : boxy ? '#4a2e14' : '#ffe9bd', 2);
    txtC(g, 'KLIK DI LUAR UNTUK MENUTUP', 496, y + 13, icy ? '#9ccbd8' : boxy ? '#6a4a24' : '#e0c79a');
    if (icy || id === 'spiceA' || (id === 'spiceB' && lv2)) { const lv = 'LEVEL ' + storageLevel(), sl = storageSlots(icy ? 'freezer' : 'spice'); txt(g, lv + ' - ' + sl.filter(Boolean).length + '/' + sl.length + ' SLOT', p.x + 12, y + 11, icy ? '#9ccbd8' : '#e0c79a'); }
    const hot = k > 0.98 ? storeCellAt(id, s.mouse[0], s.mouse[1]) : null;
    if (id === 'cold') drawFreezerSlots(g, p.x, y, type => stockOf(type), hot, s.t, s.mouse);
    else if (id === 'fresh') { if (storageLevel() >= 2) drawFreezerSlots(g, p.x, y, type => stockOf(type), hot, s.t, s.mouse, 'fresh'); else drawBoxItems(g, p.x, y, type => stockOf(type), hot); }
    else drawSpiceSlots(g, id, p.x, y, key => stockOf(key), hot, s.mouse);
    g.restore();
  }

  function drawHandItem(g) {
    const hand = s.hand, [x, y] = s.mouse;
    if (!hand) return;
    if (hand.spice) {
      g.globalAlpha = 0.22; ell(g, x + 5, y + 16, 11, 3, '#160f18'); g.globalAlpha = 1;
      drawSprite(g, jarSprites[hand.spice], x, jarY(y), s.tilt);
      return;
    }
    if (KNIVES[hand.tool]) {
      const dip = s.chopDip > 0 ? 1 : 0;
      g.globalAlpha = 0.24; px(g, x + 3, y - 54 + dip, 3, 58, '#160f18'); px(g, x + 3, y + 4 + dip, 7, 27, '#160f18'); g.globalAlpha = 1;
      drawSprite(g, sprites[hand.tool + 'Top'], x, y + dip);
      return;
    }
    if (hand.tool === 'wok') {
      const [wokX, wokY] = wokPosition();
      drawSprite(g, sprites.wok, wokX, wokY, s.tilt);
      g.save(); g.translate(Math.round(wokX), Math.round(wokY)); g.rotate(s.tilt); drawWokContents(g, s.world.wok, 0, -1); g.restore();
      return;
    }
    if (hand.tool === 'pot') { const [potX, potY] = wokPosition(); drawPotAll(g, potX, potY, s.tilt); return; }
    if (hand.money !== undefined) { drawMoneyPile(g, x, y, hand.pile); txtC(g, money(hand.money), x, y - 20, '#ffe9bd'); return; }
    if (hand.scoop) {
      g.globalAlpha = 0.22; ell(g, x + 3, y + 12, 13, 3, '#160f18'); g.globalAlpha = 1;
      px(g, x + 9, y - 3, 13, 4, '#26232a'); px(g, x + 10, y - 2, 12, 2, '#8a5f3e');
      ell(g, x, y + 2, 12, 7, '#3b3840'); ell(g, x, y, 11, 6, '#c8c5c3'); ell(g, x, y - 1, 9, 4, '#f6efe0'); ell(g, x - 2, y - 3, 6, 2, '#ffffff');
      return;
    }
    if (hand.tool === 'batterBowl') { const [bowlX, bowlY] = wokPosition(); drawBatterBowl(g, bowlX, bowlY, s.tilt); return; }
    if (hand.tool === 'blender') { const [jarX, jarY0] = wokPosition(); drawBlenderJar(g, jarX, jarY0, s.tilt); return; }
    if (hand.tool === 'ladle') {
      const fill = s.world.ladle, soup = s.world.ladleKind === 'soup';
      g.globalAlpha = 0.22; ell(g, x + 3, y + 34, 14, 3, '#160f18'); g.globalAlpha = 1;
      drawSprite(g, sprites.ladleHeld, x, y, s.tilt);
      if (fill > 0) {
        g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(s.tilt);
        const rx = Math.max(3, Math.round(11 * Math.sqrt(fill))), ry = Math.max(1, Math.round(3.6 * Math.sqrt(fill)));
        ell(g, 0, 19, rx, ry, soup ? '#b9832f' : '#5f9fb2'); ell(g, -1, 18, Math.max(2, rx - 1), Math.max(1, ry - 1), soup ? '#dcae5c' : '#9fd8e2');
        px(g, -Math.round(rx * 0.55), 17, Math.max(2, Math.round(rx * 0.6)), 1, '#f6fdff');
        g.restore();
      }
      return;
    }
    if (hand.tool === 'lap' || hand.tool === 'lap2' || hand.tool === 'lap3') {
      g.globalAlpha = 0.24; ell(g, x + 3, y + 15, 18, 3, '#160f18'); g.globalAlpha = 1;
      drawSprite(g, sprites[hand.tool + 'Held'], x, y, Math.sin(s.t * 20) * 0.09 * s.lapRub - 0.05);
      return;
    }
    if (hand.tool === 'spatula') {
      const wok = s.world.wok, carried = !s.slide && wok.pieces.find(p => p.onBlade);
      g.globalAlpha = 0.26; ell(g, x + 3, y + 8, 15, 3, '#120d10'); g.globalAlpha = 1;
      drawSprite(g, sprites.spatulaHeld, x, y);
      if (s.slide) {
        const p = s.slide.p;
        drawFritterPiece(g, p, 262 + p.x, 244 + p.y - Math.round(s.slide.under * 3));
      }
      if (carried) drawFritterPiece(g, carried, x, y - 5);
      return;
    }
    if (hand.tool) {
      g.globalAlpha = 0.22; ell(g, x + 5, y + 16, 11, 3, '#160f18'); g.globalAlpha = 1;
      drawSprite(g, sprites[hand.tool], x, hand.tool === 'garam' ? saltY(y) : y, s.tilt);
      if (hand.tool === 'spoon' && s.world.spoonLoaded) ell(g, x, y - 3, 3, 3, s.world.spoonLoaded === 'teh' ? '#4a3a1e' : '#3a2520');
      return;
    }
    if (hand.food === 'tray') { drawTray(g, hand.tray, x, y); return; }
    if (hand.food === 'bowl') { drawPlateFull(g, hand.bowl || { kind: 'bowl', fill: 0 }, x, y); return; }
    if (hand.food === 'plateEmpty' || hand.food === 'plateReady') {
      drawPlateStack(g, hand.plate || { dish: hand.dish || null }, x, y);
      (hand.riders || []).forEach(cup => miniCup(g, x, y + 4, cupFill(cup)));
      return;
    }
    if (hand.food === 'cup') { miniCup(g, x, y + 6, cupFill(hand.cup)); return; }
    withCookTint(g, hand, () => {
      if (hand.item && hand.item.coated) fritters(g, x, y, false);
      else if (FOOD_SIZE[hand.food] && hand.cuts && hand.cuts.length) drawBoardItem(g, { type: hand.food, x, y, cuts: hand.cuts, born: hand.item && hand.item.born });
      else if (hand.food === 'egg' && (hand.cracked || hand.beaten)) paintCrackedEgg(g, x, y, hand.beaten);
      else drawFood(g, hand.food, x, y);
    });
  }

  // Gambar kecil masakan untuk buku resep dan buku di perpustakaan (titik acuan kiri atas baris).
  function paintRecipeIcon(g, id, x, y) {
    const m = RECIPES[id], r = { id, x, y };
      if (m.auto && m.soup) { g.save(); g.translate(r.x + 22, r.y + 14); g.scale(0.62, 0.62); drawBowl(g, { dish: { id: r.id }, fill: 1 }, 0, 0); g.restore(); }
      else if (m.auto) { g.save(); g.translate(r.x + 22, r.y + 12); g.scale(1.3, 1.3); drawDishBit(g, r.id, 0, 0); g.restore(); }
      if (r.id === 'kopi') miniCup(g, r.x + 22, r.y + 22, '#2a1a17');
      if (r.id === 'teh') miniCup(g, r.x + 22, r.y + 22, '#9a5a1e');
      if (m.drink) miniCup(g, r.x + 22, r.y + 22, BLEND_COLORS[m.drink]);
      if (r.id === 'sup' || r.id === 'soto') { g.save(); g.translate(r.x + 22, r.y + 14); g.scale(0.62, 0.62); drawBowl(g, { dish: { id: r.id }, fill: 1 }, 0, 0); g.restore(); }
      if (r.id === 'pisang') { g.save(); g.translate(r.x + 22, r.y + 12); g.scale(0.68, 0.68); fritters(g, 0, 0, true); g.restore(); }
      if (r.id === 'nasi') friedRice(g, r.x + 22, r.y + 12, 15, 7);
      if (r.id === 'daging') { ell(g, r.x + 22, r.y + 14, 16, 6, '#efe5cf'); drawBeefStrips(g, r.x + 22, r.y + 11, 12, 3, 0.75, 1, 6); }
  }
  let openBookArt = null;
  function drawBook(g) {
    g.globalAlpha = 0.58; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1;
    if (!openBookArt) openBookArt = layer(640, 360, paintOpenRecipeBook);
    g.drawImage(openBookArt, 0, 0);
    txtC(g, 'BUKU RESEP', 320, 84, '#7a1f1c', 2);
    BOOK_TABS.forEach(t => {
      const on = (s.bookTab || 'awal') === t.id, hot = inRect(t, s.mouse[0], s.mouse[1]);
      px(g, t.x, t.y, t.w, t.h, on ? '#5c2f28' : hot ? '#d9b77a' : '#d2c29f');
      txtC(g, t.n, t.x + t.w / 2, t.y + 4, on ? '#fff0d0' : '#5c2f28');
    });
    px(g, 196, 103, 248, 1, '#5c2f28');
    bookRows().forEach(r => {
      const m = RECIPES[r.id], over = inRect(r, s.mouse[0], s.mouse[1]);
      if (over) px(g, r.x, r.y, r.w, r.h, '#d9b77a');
      px(g, r.x, r.y + r.h - 1, r.w, 1, '#c7b896');
      paintRecipeIcon(g, r.id, r.x, r.y);
      const open = true;
      // Penanda resep yang bahannya sedang habis.
      const empty = open && Object.entries(needsOf(r.id)).some(([k, n]) => stockOf(k) < n);
      if (empty) { g.globalAlpha = 0.13; px(g, r.x, r.y, r.w, r.h - 1, '#c23a2e'); g.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) drawStar(g, r.x + 216 + i * 10, r.y + 7, i < (s.best[r.id] || 0));
      txt(g, m.name, r.x + 48, r.y + 3, open ? '#3a2822' : '#8a7660', 2);
      const needGear = gearMissing(r.id);   // alat belum dibeli: tandai sebelum diklik
      txt(g, empty ? 'TIDAK ADA BAHAN' : needGear ? 'BUTUH ' + needGear + ' - ' + m.steps.length + ' LANGKAH' : m.note + ' - ' + m.steps.length + ' LANGKAH', r.x + 48, r.y + 15, empty || needGear ? '#b23a2e' : '#7a5a42');
      // Harga jual selalu terlihat, juga untuk resep yang belum dibuka.
      const sell = 'JUAL ' + money(guestPrice(r.id)); txt(g, sell, r.x + r.w - 3 - textW(sell), r.y + 17, open ? '#3f6a55' : '#8a7660');
    });
    const pages = bookPages(), page = s.bookPage || 0;
    if (page === pages - 1) { const ny = 106 + bookRows().length * 26 + 6; if (ny < 252) { txtC(g, 'RESEP BARU ADA DI PERPUSTAKAAN', 320, ny, '#9a856a'); txtC(g, 'DI SEBELAH APOTEK', 320, ny + 9, '#b7a98c'); } }
    [[BOOK_PREV, '<', page > 0], [BOOK_NEXT, '>', page < pages - 1]].forEach(([r, mark, on]) => {
      px(g, r.x, r.y, r.w, r.h, on ? (inRect(r, s.mouse[0], s.mouse[1]) ? '#d9b77a' : '#5c2f28') : '#d8cbae');
      if (mark === '<') for (let i = 0; i < 4; i++) px(g, r.x + 8 + i, r.y + 6 - i, 1, i * 2 + 1, on ? '#fff0d0' : '#b7a98c');
      else for (let i = 0; i < 4; i++) px(g, r.x + 14 - i, r.y + 6 - i, 1, i * 2 + 1, on ? '#fff0d0' : '#b7a98c');
    });
    txtC(g, 'HAL ' + (page + 1) + '/' + pages, 320, 266, '#5c2f28');
    txtC(g, 'KLIK DI LUAR BUKU UNTUK MENUTUP', 320, 279, '#9a856a');
    const made = 'TERSAJI ' + s.made; txt(g, made, 458 - textW(made), 271, '#5c2f28');
    const cash = 'UANG ' + money(s.world.money); txt(g, cash, 458 - textW(cash), 84, '#3f6a55');
    const hotTut = inRect(TUT_REPLAY, s.mouse[0], s.mouse[1]);
    px(g, TUT_REPLAY.x, TUT_REPLAY.y, TUT_REPLAY.w, TUT_REPLAY.h, '#5c2f28'); px(g, TUT_REPLAY.x + 1, TUT_REPLAY.y + 1, TUT_REPLAY.w - 2, TUT_REPLAY.h - 2, hotTut ? '#d9b77a' : '#e6d9bd');
    txtC(g, 'TUTORIAL', TUT_REPLAY.x + TUT_REPLAY.w / 2, TUT_REPLAY.y + 4, '#5c2f28');
  }

  function drawStar(g, x, y, on) {
    const c = on ? '#f3c04f' : '#6f5a48', hi = on ? '#fff0b8' : '#826b57';
    [[4, 0, 1], [3, 1, 3], [3, 2, 3], [0, 3, 9], [1, 4, 7], [2, 5, 5], [2, 6, 5], [1, 7, 3], [5, 7, 3], [1, 8, 2], [6, 8, 2]].forEach(([a, b, w]) => px(g, x + a, y + b, w, 1, c));
    px(g, x + 3, y + 3, 2, 1, hi);
  }
  function drawResult(g) {
    const r = s.result, pop = Math.min(1, r.t / 0.18), h = 58 + r.rows.length * 15 + (r.taste ? 20 : 0), w = 236, x = 202, y = Math.round(44 - (1 - pop) * 10);
    g.globalAlpha = 0.34 * pop; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = pop;
    px(g, x + 3, y + 4, w, h, '#120d14');
    px(g, x, y, w, h, '#2c1d1b'); px(g, x + 2, y + 2, w - 4, h - 4, '#efe3c8'); px(g, x + 2, y + 2, w - 4, 1, '#fff6e2');
    txtC(g, r.name, 320, y + 9, '#5c2f28');
    txtC(g, r.title, 320, y + 18, '#8f3a2e', 2);
    for (let i = 0; i < 3; i++) drawStar(g, 302 + i * 13, y + 34, i < r.stars && r.t > 0.2 + i * 0.12);
    r.rows.forEach(([label, value], i) => {
      const ry = y + 50 + i * 15;
      txt(g, label, x + 16, ry + 1, '#3a2822');
      px(g, x + 96, ry, 104, 7, '#3a2822'); px(g, x + 97, ry + 1, 102, 5, '#cdbd9d');
      const shown = Math.min(value, Math.max(0, (r.t - 0.1) * 2.2));
      px(g, x + 97, ry + 1, Math.round(102 * shown), 5, value >= 0.86 ? '#587a6d' : value >= 0.62 ? '#c9912f' : '#a85a3f');
      txt(g, Math.round(value * 100) + '', x + 206, ry + 1, '#3a2822');
    });
    if (r.taste) {
      const ty = y + 50 + r.rows.length * 15;
      txtC(g, 'RASA ' + r.taste, 320, ty, '#8f3a2e');
      txtC(g, r.spiceList, 320, ty + 9, '#5c4a3a');
    }
    txtC(g, 'KLIK UNTUK LANJUT', 320, y + h - 10, '#7a5a42');
    g.globalAlpha = 1;
  }

  function hoverName(x, y) {
    if (s.view === FRONT && !s.hand && !s.book && !s.result && !s.store && !s.clockPanel && !s.cal) {
      if (clockRect() && inRect(clockRect(), x, y)) return 'JAM ' + World.timeText() + ' - ' + World.phase() + ' - ' + World.weatherName;
      if (signHot(x, y)) return tutLocked() ? 'WARUNG TUTUP, SELESAIKAN TUTORIAL DULU' : s.world.shutter > 0 ? 'TARIK ROLLING DOOR KE ATAS DULU' : s.world.shopOpen ? 'WARUNG BUKA, KLIK UNTUK TUTUP' : 'WARUNG TUTUP, KLIK UNTUK BUKA';
      if (canPullShutter() && inRect(shutterGrip(), x, y)) return 'TAHAN LALU TARIK';
    }
    if (s.view === FRONT && !s.hand && !s.cal && radioRect() && inRect(radioRect(), x, y)) { const info = Sound.radioInfo(); return info.on ? 'RADIO: ' + info.name + ', KLIK UNTUK GANTI' : 'RADIO MATI, KLIK UNTUK MENYALAKAN'; }
    if (s.hand || s.book || s.result || s.cal || Math.abs(s.view - s.cam) > 0.05) return null;
    if (s.store) { const cell = storeCellAt(s.store, x, y), sp = cell && STORES[s.store].spices ? SPICE_BY_ID[cell.type] : null; if (cell && !cell.type) return 'SLOT KOSONG'; return cell ? 'AMBIL ' + (sp ? sp.name + ' - ' + sp.taste : STORE_NAMES[cell.type]) : null; }
    if (s.view === FRONT) {
      if (rejectAt(x, y) >= 0) return 'TOLAK PESANAN, BAHAN TIDAK CUKUP';
      const bubble = s.world.guests.findIndex((p, i) => p && p.state === 'wait' && inRect(bubbleRect(i), x, y));
      if (bubble >= 0) return 'MASAK ' + RECIPES[s.world.guests[bubble].order].name;
      if (inRect(SPOTS[FRONT].tin, x, y)) return krupukPct() > 0 ? 'TOPLES KERUPUK, SISA ' + krupukPct() + '%' : 'TOPLES KERUPUK, HABIS';
      if (tipRect() && inRect(tipRect(), x, y)) return s.world.tips.amount > 0 ? 'TOPLES TIP ' + money(s.world.tips.amount) + ', TAHAN LALU SERET KE LACI' : 'TOPLES TIP, MASIH KOSONG';
      const pile = cashAt(x, y);
      if (pile) return 'AMBIL ' + money(pile.amount);
      if (!away('lap3') && toolHit('lap3', x, y)) return 'LAP';
      const box = drawerAt(x, y);
      if (box >= 0) return (s.drawerOpen[box] ? 'TUTUP ' : 'BUKA ') + CASH_DRAWERS[box].name;
    }
    const thing = [...s.world.things].reverse().find(t => t.v === s.view && inRect(thingRect(t), x, y));
    if (thing && (thing.kind === 'plate' || thing.kind === 'bowl') && (thing.parts || []).length && inPlateCenter(thing, x, y)) return entryText(thing.parts[thing.parts.length - 1]);
    if (thing && thing.kind === 'plate' && lowerOf(thing)) return stackGrip(thing, x, y) ? 'ANGKAT TUMPUKAN ' + stackSize(thing) + ' PIRING' : thingName(thing) + ', TUMPUKAN ' + stackSize(thing);
    if (thing) return thingName(thing);
    if (s.view === RIGHT && s.world.wok.parts.length && inRect(WOK_ZONE, x, y) && !inRect(WOK_HANDLE, x, y)) return 'AMBIL ' + entryText(s.world.wok.parts[s.world.wok.parts.length - 1]);
    if (s.view === RIGHT && s.world.pot.parts.length && inRect(POT_OPENING, x, y)) return 'AMBIL ' + entryText(s.world.pot.parts[s.world.pot.parts.length - 1]);
    if (s.view === LEFT) { const it = s.world.board.find(b => inRect(itemBox(b), x, y)); if (it) return entryText({ item: it }); }
    if (s.view === BATTER.v && toolHit('whisk', x, y)) return 'KOCOKAN';
    if (atBatter(x, y)) return batterName(s.world.batter) + dirtyWord(s.world.bowlGrime);
    if (s.view === LEFT && gear().sagu && inRect(SAGU_ZONE, x, y)) return 'TEPUNG SAGU - ' + stockText('sagu', stockOf('sagu'));
    if (s.view === LEFT && gear().roti && inRect(CRUMB_ZONE, x, y)) return 'TEPUNG ROTI - ' + stockText('roti', stockOf('roti'));
    if (s.view === RIGHT && inRect(SPOTS[RIGHT].coffee, x, y)) return 'KALENG KOPI - ' + stockText('kopi', stockOf('kopi'));
    if (s.view === RIGHT && inRect(SPOTS[RIGHT].tea, x, y)) return 'TOPLES TEH - TIDAK PERNAH HABIS';
    if (s.view === LEFT && gear().tepung && inRect(SPOTS[LEFT].flour, x, y)) return 'AMBIL TEPUNG - ' + stockText('tepung', stockOf('tepung'));
    if (s.view === LEFT && s.world.dough && inRect(doughRect(s.world.dough), x, y)) return 'AMBIL ' + FOOD_LABEL[s.world.dough.stage];
    if (s.view === LEFT && inRect(BLENDER_BTN, x, y)) return 'TAHAN UNTUK MEMBLENDER';
    if (s.view === LEFT && inRect(BLENDER_ZONE, x, y)) {
      const b = s.world.blender;
      if (b.result) return 'ANGKAT ' + b.result.name;
      if (b.level > 0) return 'BLENDER SETENGAH HALUS';
      if (b.parts.length) return 'AMBIL ' + entryText(b.parts[b.parts.length - 1]);
      return (b.water > 0 ? 'BLENDER ISI AIR' : 'BLENDER KOSONG') + dirtyWord(s.world.blenderGrime);
    }
    for (const [id, t] of Object.entries(TOOL_DEFS)) if (t.v === s.view && toolHit(id, x, y)) return (id === 'pot' ? VN() : t.name) + (id === 'wok' ? dirtyWord(s.world.wokGrime) : id === 'pot' ? (s.world.potWater < 0.05 ? ' KOSONG' : (potMurky() ? ' - AIR KERUH' : s.world.potHeat >= 1 ? ' - MENDIDIH' : s.world.potHeat > 0.3 ? ' - HANGAT' : '') + dirtyWord(s.world.potGrime)) : ['minyak', 'kecap', 'garam'].includes(id) ? ' - ' + stockText(id, stockOf(id)) : '');
    if (s.view === LEFT && inRect(TRAY_RACK, x, y)) return 'DULANG KAYU ' + traysLeft() + '/' + gear().trays;
    if (s.view === LEFT && inRect(COBEK_ZONE, x, y)) return 'COBEK' + dirtyWord(s.world.cobekGrime);
    if (s.view === LEFT && s.world.riceOpen && inRect(RICE_LID, x, y)) return 'TUTUP TEMPAT NASI';
    if (s.view === LEFT && inRect(SPOTS[LEFT].rice, x, y)) return (s.world.riceOpen ? 'AMBIL NASI' : 'BUKA TEMPAT NASI') + ' - ' + stockText('rice', stockOf('rice'));
    if (s.view === RIGHT && inRect(BOWL_STACK, x, y)) { const n = stackLeft('bowl'); return n ? 'MANGKUK ' + n + '/' + gear().bowls : gear().bowls ? 'MANGKUK HABIS' : 'BELUM PUNYA MANGKUK'; }
    if (s.view === RIGHT && inRect(SPOTS[RIGHT].plates, x, y)) { const n = stackLeft('plate'); return n ? 'PIRING ' + n + '/' + gear().plates : 'PIRING HABIS'; }
    if (s.view === RIGHT && overPotSpot(x, y)) return 'PANCI' + dirtyWord(s.world.potGrime);
        if (s.view === RIGHT && inRect(SPOTS[RIGHT].knobL, x, y)) return 'API KIRI: ' + FLAME_NAMES[s.world.flameL];
    if (s.view === RIGHT && inRect(SPOTS[RIGHT].knobR, x, y)) return 'API KANAN: ' + FLAME_NAMES[s.world.flameR];
    if (s.view === RIGHT && storeDoorAt(x, y, RIGHT)) return 'BUKA ' + STORES[storeDoorAt(x, y, RIGHT)].title;
    if (s.view === RIGHT && inRect(PLUG, x, y)) return s.world.plug ? 'LEPAS SUMBAT' : 'PASANG SUMBAT';
    if (s.view === RIGHT && inRect(TAP, x, y)) return s.world.tapOn ? 'TUTUP KERAN' : 'BUKA KERAN';
    if (s.view === RIGHT && inRect(FAN_SWITCH, x, y)) return s.world.fan ? 'MATIKAN KIPAS' : 'NYALAKAN KIPAS';
    if (s.view === RIGHT && inRect(SINK, x, y) && s.world.sink.length) return 'CUCIAN ' + s.world.sink.length + ', PAKAI SPONS';
    if (s.view === FRONT) { const deco = DecorArt.hitAt(decorNow(), x, y); if (deco) return deco.name; }
    const hit = Object.entries(SPOTS[s.view]).find(([k, r]) => spotOwned(k) && inRect(r, x, y));
    return hit ? hit[1].name : null;
  }

  // Pengingat hutang koperasi di pojok kiri atas.
  function drawLoanChip(g, x, y) {
    const L = s.world.loan; if (!L) return;
    const late = loanLateDays(L, World.day), left = L.due - World.day;
    const text = 'HUTANG ' + money(loanOwed(L, World.day)) + ' - ' + (L.warn && World.day >= L.warn ? 'LACI DIPOTONG' : late ? 'TELAT ' + late + ' HARI' : left ? left + ' HARI LAGI' : 'HARI INI'), w = textW(text) + 10;
    g.globalAlpha = 0.8; px(g, x, y, w, 11, late ? '#3a1c18' : '#1c1519'); g.globalAlpha = 1;
    txt(g, text, x + 5, y + 3, late ? (Math.sin(s.t * 5) > -0.3 ? '#ff9a80' : '#c0604c') : left <= 1 ? '#ffc070' : '#d8c8aa');
  }
  function drawHud(g) {
    const act = nextAction(), [mx, my] = s.mouse, over = inRect(EXIT, mx, my);
    hudPlate(g, EXIT.x, EXIT.y, EXIT.w, EXIT.h, over);
    txtC(g, '< KELUAR', EXIT.x + EXIT.w / 2, EXIT.y + 4, over ? '#ffd98f' : '#fff6e2');
    if (s.savedFlash > 0) {
      g.globalAlpha = Math.min(1, s.savedFlash) * 0.8; px(g, 62, 5, 48, 13, '#1c1519');
      txt(g, 'TERSIMPAN', 66, 9, '#b9d6b4'); g.globalAlpha = 1;
    }
    World.drawChip(g, mx, my);
    drawLoanChip(g, 6, 20);
    const cashText = money(s.world.money), cashW = textW(cashText) + 14;
    hudPlate(g, 634 - cashW, 5, cashW, 13, false);
    txt(g, cashText, 641 - cashW, 9, '#ffe2a6');
    // Uang pelanggan yang masih di meja belum masuk laci: tampilkan terpisah supaya jelas.
    const pending = pendingCash() + (s.hand && s.hand.money !== undefined && !s.hand.jar ? s.hand.money : 0);
    if (pending > 0) {
      const ptext = '+' + money(pending) + ' DI MEJA', pw = textW(ptext) + 10, blink = Math.sin(s.t * 5) > -0.3;
      g.globalAlpha = 0.8; px(g, 634 - pw, 20, pw, 11, '#1c1519'); g.globalAlpha = 1;
      txt(g, ptext, 639 - pw, 23, blink ? '#9fe0a4' : '#5f9a66');
    }
    const name = VIEW_NAMES[s.view], nw = textW(name) + 34, nx = 320 - nw / 2;
    hudPlate(g, nx, 5, nw, 13, false);
    [LEFT, FRONT, RIGHT].forEach((v, i) => px(g, nx + 6 + i * 4, 10, 2, 3, v === s.view ? '#ffd98f' : '#6f5c4b'));
    txt(g, name, nx + 24, 9, '#efe2c5');

    const targets = targetsFor(s.hand), here = targets.some(t => t.v === s.view);
    const tutWant = !s.hand && tutTarget();
    const wantView = tutWant ? tutWant.v : s.hand ? (targets.length && !here ? targets[0].v : s.view) : act ? act.v : s.view;
    const pulseSide = Math.sign(wantView - s.view);
    // Panah geser meja: alas gelap berbingkai + tanda panah besar. Saat tutorial/panduan menyuruh pindah, alas dan panah penuh dan berdenyut.
    const chevron = (r, dir) => {
      const hot = inRect(r, mx, my), pulse = pulseSide === dir, strong = hot || pulse;
      const cx = r.x + r.w / 2 + (dir < 0 ? 1 : -1), cy = r.y + r.h / 2, bright = hot || (pulse && Math.sin(s.t * 5) > 0);
      const plate = { x: r.x + (dir < 0 ? 0 : 3), y: cy - 24, w: r.w - 3, h: 48 };
      g.globalAlpha = strong ? 0.92 : 0.7;
      px(g, plate.x, plate.y, plate.w, plate.h, '#120c0a');
      px(g, plate.x + 1, plate.y + 1, plate.w - 2, plate.h - 2, strong ? '#2a1a12' : '#241a16');
      g.globalAlpha = 1;
      const edge = strong ? (bright ? '#fff0b8' : '#ffd36f') : '#8a7456';
      px(g, plate.x, plate.y, plate.w, 1, edge); px(g, plate.x, plate.y + plate.h - 1, plate.w, 1, edge);
      px(g, dir < 0 ? plate.x + plate.w - 1 : plate.x, plate.y, 1, plate.h, edge);
      const row = (i, w, c) => { const o = Math.abs(i - 8); px(g, cx + (dir < 0 ? o - 5 : 5 - o) - (w - 4) / 2, cy + i - 8, w, 1, c); };
      for (let i = -1; i <= 16; i++) row(i, 8, '#0a0605');
      for (let i = 0; i < 16; i++) row(i, 4, strong ? (bright ? '#fff0b8' : '#ffd36f') : '#e6d9bd');
    };
    if (s.view > LEFT) chevron(turnLeft, -1);
    if (s.view < RIGHT) chevron(turnRight, 1);
    // Petunjuk pindah meja: cahaya kuning berdenyut di tepi layar + label tujuan yang bergoyang ke arah tepi, supaya jelas harus geser ke meja mana.
    if (pulseSide && wantView >= LEFT && wantView <= RIGHT) {
      const dir = pulseSide, beat = 0.5 + Math.sin(s.t * 5) * 0.5, sway = Math.round(Math.sin(s.t * 5) * 3);
      for (let i = 0; i < 16; i++) { g.globalAlpha = (0.05 + 0.2 * beat) * (1 - i / 16); px(g, dir < 0 ? i : 640 - 1 - i, 30, 1, 300, '#ffd36f'); }
      g.globalAlpha = 1;
      const text = 'KE ' + VIEW_NAMES[wantView], tw = textW(text) + 22, ty = 173;
      const tx = dir < 0 ? 30 - sway : 610 - tw + sway;
      px(g, tx - 1, ty - 1, tw + 2, 17, '#1c1519'); px(g, tx, ty, tw, 15, '#ffd36f'); px(g, tx, ty, tw, 1, '#fff0b8'); px(g, tx, ty + 14, tw, 1, '#c9962f');
      for (let i = 0; i < 4; i++) { const o = dir < 0 ? tx + 5 + (3 - i) : tx + tw - 6 - (3 - i); px(g, o, ty + 3 + i, 1, 9 - i * 2, '#1c1519'); }
      txt(g, text, dir < 0 ? tx + 14 : tx + 6, ty + 5, '#2a1a12');
    }

    if (s.recipe) {
      const r = RECIPES[s.recipe], w = 124, x = s.view === RIGHT ? 6 : 510, y = 24, h = 32, count = r.steps.filter(st => s.world.done[st.key]).length;
      g.globalAlpha = 0.25; px(g, x + 2, y + 2, w, h, '#120d14'); g.globalAlpha = 1;
      px(g, x, y, w, h, '#e6d9bd'); px(g, x, y, w, 1, '#f5ecd8'); px(g, x + w / 2 - 7, y - 3, 14, 6, 'rgba(200,180,130,.75)');
      txt(g, r.name, x + 6, y + 6, '#5c2f28');
      const label = (count + 1) + '/' + r.steps.length; txt(g, label, x + w - 6 - textW(label), y + 6, '#7a5a42');
      const pip = (w - 12) / r.steps.length;
      r.steps.forEach((st, i) => px(g, x + 6 + i * pip, y + 15, Math.max(2, Math.floor(pip) - 1), 3, s.world.done[st.key] ? '#587a6d' : st.key === (currentStep() || {}).key ? '#c9772f' : '#c2b292'));
      txt(g, (currentStep() || { n: '' }).n, x + 6, y + 22, '#3a2822');
    }

    if (s.radioTag && s.view === FRONT) {
      const tag = s.radioTag, rr = radioRect(), tw = textW(tag.text) + 12, tx = Math.max(6, Math.min(634 - tw, (rr ? rr.x + 25 : 571) - tw / 2)), ty = rr ? rr.y - 18 : 170;
      g.globalAlpha = Math.min(1, tag.t * 3) * 0.92; px(g, tx, ty, tw, 13, '#1c1519'); px(g, tx, ty + 12, tw, 1, '#e8b64c');
      txt(g, tag.text, tx + 6, ty + 4, '#ffe2a6'); g.globalAlpha = 1;
    }
    if (s.hand && s.edgeDir) {
      const side = s.edgeDir > 0 ? 633 : 3, full = 64, fill = Math.round(full * Math.min(1, s.edge / s.edgeWait));
      g.globalAlpha = 0.72; px(g, side, 148, 4, full, '#1c1519'); g.globalAlpha = 1;
      px(g, side + 1, 148 + full - fill, 2, fill, '#ffd98f');
    }
    let label = s.nudgeT > 0 ? s.nudge : '';
    if (!label) label = doughHandHint() || drinkHandHint() || knifeHint();
    if (!label && s.hand && s.hand.spice) label = s.view === FRONT || s.view === RIGHT || targets.some(t => t.v === s.view) ? 'BAWA KE MASAKAN, GOYANGKAN UNTUK MENABUR' : 'BAWA KE SISI KANAN';
    if (!label && s.hand && targets.length && !here) label = 'BAWA KE SISI ' + (targets[0].v < s.view ? 'KIRI' : targets[0].v > s.view ? 'KANAN' : 'INI');
    if (!label && tutWant && tutWant.v !== s.view) label = 'GESER KE ' + VIEW_NAMES[tutWant.v] + ', KLIK PANAH DI TEPI ' + (tutWant.v < s.view ? 'KIRI' : 'KANAN');
    if (!label && act) label = act.v !== s.view && !s.hand ? 'TENGOK KE ' + (act.v < s.view ? 'KIRI' : 'KANAN') : act.text;
    if (label) {
      const tw = textW(label) + 20, tx = 320 - tw / 2, warn = s.nudgeT > 0;
      g.globalAlpha = 0.86; px(g, tx, 343, tw, 13, warn ? '#3a1c18' : '#1c1519'); g.globalAlpha = 1;
      px(g, tx, 355, tw, 1, warn ? '#d9674f' : '#c7a776');
      txtC(g, label, 320, 347, '#ffe9bd');
    }
    if (canDeliver()) {
      const r = DELIVER_BUTTON, hot = inRect(r, mx, my);
      px(g, r.x, r.y, r.w, r.h, '#1c1519'); px(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, hot ? '#e8b64c' : '#587a6d');
      txtC(g, 'ANTAR', r.x + r.w / 2, r.y + 4, hot ? '#2a1a17' : '#fff6e2');
    }
    if (s.hand && s.hand.spice) {
      const sp = SPICE_BY_ID[s.hand.spice], text = sp.name + ' - ' + sp.taste + ' - ' + stockText('sp:' + sp.id, stockOf('sp:' + sp.id)), w = textW(text) + 10, x = Math.max(4, Math.min(636 - w, mx - w / 2)), y = Math.max(22, my - 40);
      g.globalAlpha = 0.86; px(g, x, y, w, 11, '#1c1519'); g.globalAlpha = 1;
      txt(g, text, x + 5, y + 3, '#efe2c5');
    }
    if (s.hand && FOOD_LABEL[s.hand.food]) {
      const st = statusOf(s.hand), name = foodLabel(s.hand) + ' - ', w = textW(name) + textW(st.text) + 10, x = Math.max(4, Math.min(636 - w, mx - w / 2)), y = Math.max(22, my - 30);
      g.globalAlpha = 0.86; px(g, x, y, w, 11, '#1c1519'); g.globalAlpha = 1;
      txt(g, name, x + 5, y + 3, '#efe2c5'); txt(g, st.text, x + 5 + textW(name), y + 3, STATUS_COLOR[st.tone]);
    }
    const hover = hoverName(mx, my);
    if (hover) {
      const w = textW(hover) + 14, x = Math.max(4, Math.min(636 - w, mx - w / 2)), y = my < 44 ? my + 14 : Math.max(22, my - 20);
      g.globalAlpha = 0.86; px(g, x, y, w, 13, '#1c1519'); g.globalAlpha = 1;
      px(g, x, y + 12, w, 1, '#c7a776');
      txt(g, hover, x + 7, y + 4, '#efe2c5');
    }
  }

  const saveText = () => JSON.stringify({ version: SAVE_VERSION, world: s.world, recipe: s.recipe, made: s.made, best: s.best, view: s.view, hoodLight: s.hoodLight, unlocked: s.unlocked, tut: s.tut, tutV: 3, clock: World.save() });
  function clearMoment() {
    s.hand = null; s.knob = null; s.slide = null; s.flying = {}; s.result = null; s.book = false; s.store = null; s.storeK = 0; s.stream = null; s.meter = null;
    s.buyArm = null; s.blending = false; s.haze = 0; s.pourT = 0; s.edge = 0; s.edgeDir = 0; s.edgeLock = false; s.radioTag = null; s.tutSeen = {}; s.potFullT = 0; s.potFilling = false;
    s.pull = null; s.shutterGoal = null; s.clockPanel = false; s.cal = null;
    s.drawerOpen = [false, false]; s.drawerK = [0, 0]; s.cashFly = []; s.drawerPulse = 0; s.flameTag = null; s.pouredBowl = null; s.pouredCup = null; s.confirmReset = 0; s.savedText = '';
    steam.length = 0; bits.length = 0;
    Sound.stopShop();
  }
  function saveGame() {
    if (s.hand || s.knob || s.slide || s.pull) return;
    try {
      const text = saveText();
      if (text === s.savedText) return;
      localStorage.setItem(SAVE_KEY, text);
      s.savedText = text;
    } catch (e) { /* game tetap jalan walau penyimpanan browser tidak tersedia */ }
  }
  function cleanItem(it) {
    if (!it || !FOOD_SIZE[it.type] || !Array.isArray(it.cuts)) return null;
    delete it.born; delete it.slice;
    return it;
  }
  // Muat save utama; kalau rusak, coba cadangan terakhir yang pernah berhasil dimuat.
  function loadGame() {
    let main = null, backup = null;
    try { main = localStorage.getItem(SAVE_KEY); backup = localStorage.getItem(BACKUP_KEY); } catch (e) { return false; }
    if (main && loadFrom(main)) {
      try { if (main !== backup) localStorage.setItem(BACKUP_KEY, main); } catch (e) { /* penyimpanan penuh */ }
      return true;
    }
    if (backup && backup !== main && loadFrom(backup)) {
      try { if (main) localStorage.setItem(SAVE_KEY + '-rusak', main); localStorage.setItem(SAVE_KEY, backup); } catch (e) { /* penyimpanan penuh */ }
      s.savedText = backup;
      nudge('SAVE UTAMA RUSAK, MEMAKAI CADANGAN');
      return true;
    }
    if (main) { try { localStorage.setItem(SAVE_KEY + '-rusak', main); } catch (e) { /* penyimpanan penuh */ } }
    return false;
  }
  function loadFrom(raw) {
    let data;
    try { data = JSON.parse(raw); } catch (e) { return false; }
    if (!data || data.version !== SAVE_VERSION || !data.world || !Array.isArray(data.world.things)) return false;
    try {
      const w = Object.assign(freshWorld(), data.world);
      // Save lama tanpa data alat/hiasan: warung dianggap sudah lengkap seperti sebelum Toko Perabot ada.
      if (!data.world.gear) w.gear = null;
      if (!data.world.decor) w.decor = null;
      w.wok = Object.assign(freshWok(), data.world.wok);
      if (!Array.isArray(data.world.wok && data.world.wok.parts)) w.wok.parts = w.wok.items.map(food => ({ food, item: null }));
      w.wok.parts.forEach(part => { if (part.item) cleanItem(part.item); if (!cookOf(part) && w.wok.level > 0) setCook(part, 'goreng', w.wok.level); });
      w.pot = Object.assign({ parts: [], level: 0, salt: 0, spices: {} }, data.world.pot);
      cleanSpices(w.wok); cleanSpices(w.pot);
      w.pot.parts.forEach(part => { if (part.item) cleanItem(part.item); if (!cookOf(part) && w.pot.level > 0) setCook(part, 'rebus', w.pot.level); });
      w.wok.toss = 0; w.wok.pushX = 0; w.wok.patches = STIR_PATCHES.map(() => 0);
      w.wok.pieces.forEach(p => {
        if (p.air && !p.air.turned) p.side = p.side === 'a' ? 'b' : 'a';
        p.air = null; p.onBlade = false; p.flipT = 0; p.landT = 0;
      });
      w.flameL = 0; w.flameR = 0; w.ladle = 0; w.ladleKind = 'water'; w.spoonLoaded = false; w.boiledOnce = w.potHeat >= 1;
      w.riceOpen = w.riceOpen === true; s.riceLid = w.riceOpen ? 1 : 0;
      w.tapOn = false; w.fan = false; w.plug = w.plug === true;
      w.potWater = Number.isFinite(w.potWater) ? Math.max(0, Math.min(1, w.potWater)) : 1;
      w.potBroth = Number.isFinite(w.potBroth) ? Math.max(0, Math.min(1, w.potBroth)) : 0;
      w.batterSpot = w.batterSpot && [LEFT, FRONT, RIGHT].includes(w.batterSpot.v) && Number.isFinite(w.batterSpot.x) && Number.isFinite(w.batterSpot.y) ? w.batterSpot : { v: LEFT, x: 228, y: 206 };
      w.guests = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const p = Array.isArray(w.guests) ? w.guests[i] : null; return p && !p.ev && RECIPES[p.order] && Number.isFinite(p.seed) && ['arrive', 'think', 'wait', 'eat', 'pay', 'leave'].includes(p.state) ? { ...p, t: Number.isFinite(p.t) ? p.t : 0 } : null; });
      w.shopOpen = w.shopOpen !== false;
      const savedStock = data.world.stock;
      w.stock = savedStock && typeof savedStock === 'object' ? Object.fromEntries(Object.entries(savedStock).filter(([k, n]) => STOCK_NAMES[k] && Number.isFinite(n) && n > 0).map(([k, n]) => [k, Math.min(STOCK_MAX, isPoured(k) ? n : Math.floor(n))])) : STARTER_STOCK();
      // Simpanan lama menghitung bumbu per pakai; sekarang diubah menjadi isi wadah.
      if (savedStock && (data.world.stockV || 0) < 3) {
        Object.keys(w.stock).filter(k => isPoured(k) && !SACK_USE[k]).forEach(k => { w.stock[k] *= k.startsWith('sp:') ? SPICE_NEED : POUR_NEED[k]; });
        if (data.world.stockV !== 2) Object.assign(w.stock, { minyak: 1, garam: 1, kecap: 1 });
      }
      // Tepung, kopi, roti, dan nasi dulu dihitung per pakai; sekarang per karung dengan persen.
      if (savedStock && (data.world.stockV || 0) < 4) Object.keys(w.stock).filter(k => SACK_USE[k]).forEach(k => { w.stock[k] *= SACK_USE[k]; });
      // Toples kerupuk baru: save lama (sebelum versi 5) mulai dengan toples penuh, sama seperti tampilan toples lamanya.
      if (savedStock && (data.world.stockV || 0) < 5 && !(w.stock.kerupuk > 0)) w.stock.kerupuk = 1;
      w.stockV = 5;
      w.shutter = !w.shopOpen && !w.guests.some(Boolean) && Number.isFinite(w.shutter) && w.shutter > 0.5 ? 1 : 0;
      // Toples tip: save lama tidak punya isinya.
      w.tips = w.tips && Number.isFinite(w.tips.amount) && w.tips.amount >= 500 ? { count: Math.max(1, Math.min(TipJar.MAX, Math.round(w.tips.count) || 1)), amount: Math.round(w.tips.amount / 500) * 500 } : { count: 0, amount: 0 };
      w.cash = Array.isArray(w.cash) ? w.cash.filter(m => m && Number.isInteger(m.seat) && m.seat >= 0 && m.seat < 10 && Number.isFinite(m.amount)).map(m => ({ seat: m.seat, amount: m.amount, owed: Number.isFinite(m.owed) ? m.owed : m.amount, change: Number.isFinite(m.change) && m.change > 0 ? m.change : 0, notes: m.notes && typeof m.notes === 'object' ? m.notes : greedyNotes(m.amount), tut: m.tut === true })) : [];
      w.guests.forEach((p, i) => { if (p && p.state === 'pay' && !p.collected && !w.cash.some(m => m.seat === i)) { p.state = 'leave'; p.t = 0; p.change = 0; } else if (p && p.state === 'pay' && !(p.change > 0)) { p.state = 'leave'; p.t = 0; } });
      ['money', 'moneyL', 'moneyR'].forEach(k => { if (!Number.isFinite(w[k]) || w[k] < 0) w[k] = 0; });
      // Total uang selalu sama dengan isi dua laci.
      if (Math.abs(w.money - (w.moneyL + w.moneyR)) > 0.5) { const diff = w.money - (w.moneyL + w.moneyR); if (diff > 0) w.moneyR += diff; else { const cut = Math.min(w.moneyR, -diff); w.moneyR -= cut; w.moneyL = Math.max(0, w.moneyL + diff + cut); } }
      w.money = w.moneyL + w.moneyR;
      ensureTill(w);
      w.batter = Object.assign(freshBatter(), w.batter);
      w.dough = w.dough && DOUGH_FOODS.includes(w.dough.stage) ? { stage: w.dough.stage, roll: Number.isFinite(w.dough.roll) ? w.dough.roll : 0, cut: Number.isFinite(w.dough.cut) ? w.dough.cut : 0, x: Number.isFinite(w.dough.x) && w.dough.x > 20 && w.dough.x < 620 ? w.dough.x : (BOARD_SLOTS.find(([sx]) => !(w.board || []).some(b => Math.abs(b.x - sx) < 8)) || BOARD_SLOTS[1])[0], y: Number.isFinite(w.dough.y) && w.dough.y > 200 && w.dough.y < 290 ? w.dough.y : 252 } : null;
      ['flour', 'sagu', 'egg', 'water', 'mix'].forEach(k => { if (!Number.isFinite(w.batter[k])) w.batter[k] = 0; });
      w.blender = Object.assign(freshBlender(), w.blender);
      w.blender.parts = Array.isArray(w.blender.parts) ? w.blender.parts.filter(p => p && BLENDABLE[p.food]) : [];
      w.blender.parts.forEach(part => { if (part.item) cleanItem(part.item); });
      cleanSpices(w.blender);
      w.wokInSink = w.wokInSink === true && !w.wok.items.length;
      w.potInSink = w.potInSink === true && !w.wokInSink;
      ['wokGrime', 'potGrime', 'stoveGrime', 'blenderGrime', 'cobekGrime', 'bowlGrime'].forEach(k => { w[k] = Number.isFinite(w[k]) ? Math.max(0, Math.min(1, w[k])) : 0; });
      w.sinkWater = Number.isFinite(w.sinkWater) ? Math.max(0, Math.min(0.9, w.sinkWater)) : 0;
      w.sinkDirt = Number.isFinite(w.sinkDirt) ? Math.max(0, Math.min(1, w.sinkDirt)) : 0;
      w.sink = Array.isArray(w.sink) ? w.sink.filter(k => k === 'plate' || k === 'bowl').slice(0, MAX_PLATES + MAX_BOWLS) : [];
      w.spills = Array.isArray(w.spills) ? w.spills.filter(p => p && [LEFT, FRONT, RIGHT].includes(p.v) && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.a)).slice(0, 18) : [];
      w.board = (w.board || []).map(cleanItem).filter(Boolean);
      w.scores = Array.isArray(w.scores) ? w.scores : [];
      w.cutNeat = Array.isArray(w.cutNeat) ? w.cutNeat : [];
      w.done = w.done && typeof w.done === 'object' ? w.done : {};
      w.cobek = Object.assign({ items: [], parts: [], ground: 0 }, w.cobek);
      w.cobek.parts.forEach(part => { if (part.item) cleanItem(part.item); });
      w.gear = gearNorm(w.gear); w.decor = decorNorm(w.decor);
      const seenCups = new Set();
      w.things.forEach(t => { if (t.kind !== 'food') cleanSpices(t); if (t.kind === 'cup') t.used = cupHasResidue(t); });
      w.things = w.things.filter(t => {
        if (![LEFT, FRONT, RIGHT].includes(t.v) || !Number.isFinite(t.x) || !Number.isFinite(t.y)) return false;
        if (t.kind === 'cup') { if (!CUP_HOMES[t.id] || seenCups.has(t.id) || !cupOwnedBy(w.gear, t.id)) return false; seenCups.add(t.id); return true; }
        if (t.kind === 'bowl') {
          t.parts = Array.isArray(t.parts) ? t.parts : []; t.sides = []; t.fill = Number.isFinite(t.fill) ? t.fill : 0;
          t.parts.forEach(part => { if (part.item) cleanItem(part.item); });
          return !t.dish || !!DISH_NAMES[t.dish.id];
        }
        if (t.kind === 'plate') {
          // Piring di bawah tumpukan selalu kosong; yang disimpan hanya kotor/bersih dan tanda kursinya.
          const under = Array.isArray(t.below) ? t.below.filter(b => b && b.kind === 'plate').slice(0, MAX_PLATES - 1) : [];
          if (under.length) t.below = under.map(b => Object.assign({ kind: 'plate', dish: null, parts: [], sides: [], spices: {} }, b.dirty ? { dirty: true } : {}, Number.isInteger(b.atSeat) ? { atSeat: b.atSeat } : {})); else delete t.below;
          t.parts = Array.isArray(t.parts) ? t.parts : []; t.sides = Array.isArray(t.sides) ? t.sides.filter(id => DISH_NAMES[id]) : [];
          t.parts.forEach(part => { if (part.item) cleanItem(part.item); });
          return !t.dish || !!DISH_NAMES[t.dish.id];
        }
        if (t.kind === 'tray') {
          t.parts = Array.isArray(t.parts) ? t.parts.filter(p => p && p.food).slice(0, TRAY_MAX) : []; t.spices = {};
          t.parts.forEach(part => { if (part.item) cleanItem(part.item); });
          return true;
        }
        if (t.kind !== 'food') return false;
        if (t.item) return !!cleanItem(t.item);
        return true;
      });
      // Gelas yang masih di nampan lama ikut pindah ke meja kanan.
      w.things.forEach(t => {
        if (t.kind !== 'cup' || t.id >= 3 || t.v !== LEFT || t.x !== OLD_CUP_HOMES[t.id][0] || t.y !== OLD_CUP_HOMES[t.id][1]) return;
        t.v = RIGHT; [t.x, t.y] = CUP_HOMES[t.id];
      });
      freshCups(w.gear).forEach(cup => { if (!seenCups.has(cup.id)) w.things.push(cup); });
      w.things.forEach(t => { if (t.kind === 'cup' && cupDirty(t) && atHome(t)) cupToSink(t); });
      s.world = w;
      const L = w.loan;
      w.loan = L && [L.amount, L.interest, L.due, L.paid, L.days].every(Number.isFinite) ? L : null;
      w.credit = w.credit && typeof w.credit === 'object' ? { score: Number.isFinite(w.credit.score) ? w.credit.score : 0, history: Array.isArray(w.credit.history) ? w.credit.history.slice(-12) : [] } : { score: 0, history: [] };
      w.level = [1, 2, 3].includes(w.level) ? w.level : 1; w.renovate = !!w.renovate && w.level < 2; w.renoNews = !!w.renoNews; w.pancing = w.pancing === true;
      w.farmLots = [0, 1, 2].map(i => Array.isArray(w.farmLots) && w.farmLots[i] === true);
      w.seeds = Object.fromEntries(SEEDS.map(sd => [sd.id, Math.max(0, Math.min(SEED_MAX, Math.floor(Number(w.seeds && w.seeds[sd.id]) || 0)))]));
      // Tanaman kebun: 3 kebun x 12 slot, isi null (kosong) atau { id benih, day: hari game saat ditanam, left?: sisa buah yang belum muat di freezer saat panen sebagian }. Data rusak dianggap kosong.
      w.farm = [0, 1, 2].map(l => Array.from({ length: 12 }, (_, i) => { const p = w.farm && w.farm[l] && w.farm[l][i]; return p && SEEDS.some(sd => sd.id === p.id) && Number.isFinite(p.day) ? (Number.isFinite(p.left) && p.left > 0 ? { id: p.id, day: Math.floor(p.day), left: Math.min(SEEDS.find(sd => sd.id === p.id).yield, Math.floor(p.left)) } : { id: p.id, day: Math.floor(p.day) }) : null; }));
      w.potOwn = w.potOwn === true; w.knives = Object.fromEntries(Object.keys(PISAU_HARGA).map(id => [id, !!(w.knives && w.knives[id] === true)]));
      
      // Meja tengah dipangkas: barang lama di bagian depan meja digeser ke atas.
      w.things.forEach(t => { if (t.v === FRONT && t.atSeat === undefined && t.y > 258) t.y = 258; });
      (w.spills || []).forEach(sp => { if (sp.v === FRONT && sp.y > 258) sp.y = 252; });
      STORAGE.world = w; storageSync(w);
      s.recipe = RECIPES[data.recipe] ? data.recipe : null;
      s.made = Number.isFinite(data.made) ? data.made : 0;
      s.best = data.best && typeof data.best === 'object' ? data.best : {};
      s.view = [LEFT, FRONT, RIGHT].includes(data.view) ? data.view : FRONT;
      s.cam = s.view;
      s.hoodLight = data.hoodLight !== false;
      const hasProgress = s.recipe || s.made > 0 || w.board.length || w.wok.items.length || w.pot.parts.length || w.things.some(t => t.kind !== 'cup' || !CUP_HOMES[t.id] || !atHome(t));
      const opened = new Set(STARTER_RECIPES);
      (Array.isArray(data.unlocked) ? data.unlocked : []).forEach(id => { if (RECIPES[id]) opened.add(id); });
      Object.keys(s.best).forEach(id => { if (RECIPES[id] && s.best[id] > 0) opened.add(id); });
      if (s.recipe) opened.add(s.recipe);
      w.guests.forEach(p => { if (p) opened.add(p.order); });
      s.unlocked = [...opened];
      // tutV 3 = tutorial 8 langkah, papan TUTUP selama tutorial. Save lama (v1: 8 langkah, v2: 9 langkah):
      // yang sudah selesai tetap selesai, yang belum mengulang dari awal.
      const oldDone = data.tutV === 2 ? data.tut >= 9 : data.tut >= 8;
      s.tut = data.tutV === 3 ? (Number.isFinite(data.tut) ? Math.max(0, Math.min(TUT_DONE, data.tut)) : hasProgress ? TUT_DONE : 0) : (Number.isFinite(data.tut) ? oldDone : hasProgress) ? TUT_DONE : 0;
      // Tutorial cerita belum selesai: papan harus TUTUP (save v50 yang tertinggal BUKA ikut dibenahi). Game yang cerita pembukanya sudah selesai tidak disentuh.
      if (s.tut < TUT_DONE && !(w.kisah && w.kisah.done)) { w.shopOpen = false; w.shutter = 0; s.signK = undefined; }
      // Petunjuk perpustakaan hanya untuk pemain baru; save yang cerita pembukanya sudah selesai tidak ditambah petunjuk.
      if (w.libHint === undefined && w.kisah && w.kisah.done) w.libHint = true;
      s.tutBase = s.made;
      World.load(data.clock);
      if (hasProgress) nudge('PROGRES DILANJUTKAN, API DIMATIKAN');
      s.nudgeT = hasProgress ? 3.5 : 0;
      return true;
    } catch (e) { s.world = freshWorld(); s.recipe = null; return false; }
  }
  function resetGame() {
    s.world = freshWorld(); STORAGE.world = s.world; s.recipe = null; s.made = 0; s.best = {}; s.flying = {}; s.haze = 0; s.result = null; s.book = false; s.cal = null; s.confirmReset = 0; s.savedText = ''; s.unlocked = [...STARTER_RECIPES]; s.buyArm = null; s.tut = 0; s.tutBase = 0; s.tutSeen = {}; s.pull = null; s.shutterGoal = null; s.clockPanel = false; World.reset();
    try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(BACKUP_KEY); } catch (e) { /* penyimpanan tidak tersedia */ }
    syncBatterSpot();
    setSizzle(0); nudge('PERMAINAN DIMULAI BARU');
  }
  // Event tamu khusus (event.js). Fungsi di bawah adalah satu-satunya pintu event ke isi warung.
  const debtEvent = createDebtEvent({
    day: () => World.day, minute: () => World.minute, time: () => s.t, mouse: () => s.mouse,
    ready: () => s.tut >= TUT_DONE && s.world.shopOpen && s.world.shutter <= 0,
    shopOpen: () => s.world.shopOpen,
    atFront: () => s.view === FRONT && Math.abs(s.cam - FRONT) < 0.05,
    busyUI: () => !!(s.book || s.result || s.cal || s.clockPanel || s.store || s.hand),
    lastDay: () => s.world.evDay, markDay: d => { s.world.evDay = d; saveGame(); },
    guestCount,
    guest: () => s.world.guests.find(p => p && p.ev) || null,
    placeGuest: (i, p) => { s.world.guests[i] = p; },
    evGuests: () => s.world.guests.filter(q => q && q.ev),
    pickDish2: () => {
      // dua pesanan: termurah + satu dari 3 termahal (beda kalau bisa)
      const all = s.unlocked.filter(id => RECIPES[id] && canCook(id)), food = all.filter(id => !RECIPES[id].drink && !BREWS.includes(id));
      const list = (food.length ? food : all).sort((a, b) => dishPrice(b) - dishPrice(a));
      if (!list.length) return null;
      const a = list[list.length - 1], top = list.slice(0, 3).filter(id => id !== a);
      return [a, top.length ? top[Math.floor(Math.random() * top.length)] : a];
    },
    // n pesanan sekaligus (tamu cerita beramai-ramai): semua pesanan bersama-sama harus muat di stok.
    // keep: pesanan lama yang dipertahankan bila masih bisa. null = tidak ada susunan yang bisa dimasak.
    pickDishN: (n, keep) => pickOrders(n, keep || []),
    ordersOk: list => ordersFit(list),
    setGuest: patch => { s.world.guests.forEach(q => { if (q && q.ev) Object.assign(q, patch); }); },
    seatX: i => CUSTOMER_SEATS[i], opening: () => OPENING,
    canCook,
    // 'mahal': acak dari 3 makanan termahal yang bisa dimasak. 'murah': makanan termurah. Minuman hanya kalau tidak ada makanan.
    pickDish: (mode = 'mahal') => {
      const all = s.unlocked.filter(id => RECIPES[id] && canCook(id)), food = all.filter(id => !RECIPES[id].drink && !BREWS.includes(id));
      const list = (food.length ? food : all).sort((a, b) => dishPrice(b) - dishPrice(a));
      if (!list.length) return null;
      if (mode === 'murah') return list[list.length - 1];
      const top = list.slice(0, 3);
      return top[Math.floor(Math.random() * top.length)];
    },
    anyDish: () => s.unlocked.find(id => RECIPES[id]) || Object.keys(RECIPES)[0],
    world: () => s.world, save: () => saveGame(),
    knows: id => s.unlocked.includes(id), knownCount: () => s.unlocked.length,
    learn: id => { if (RECIPES[id] && !s.unlocked.includes(id)) { s.unlocked.push(id); s.savedFlash = 1.6; } saveGame(); },
    // Hadiah bahan: masuk freezer mengikuti aturan yang sama dengan panen (batas tumpukan dan slot). Hasil = jumlah yang masuk.
    giveStock: (id, n) => {
      const w = s.world, have = stockOf(id), room = Math.max(0, Math.floor(stackCap(id) - have + 1e-6));
      if (room <= 0 || !storageCanAdd(id, have, {}).ok) return 0;
      const got = Math.min(n, room);
      w.stock[id] = have + got; s.stockWarned = false; storageSync(w); saveGame();
      return got;
    },
    dishName: id => tr(RECIPES[id].name), dishRaw: id => RECIPES[id].name,
    money: () => s.world.money,
    loan: () => s.world.loan, hasLoan: () => !!s.world.loan,
    owed: () => (s.world.loan ? loanOwed(s.world.loan, World.day) : null),
    lateDays: () => (s.world.loan ? loanLateDays(s.world.loan, World.day) : 0),
    pay: amount => {
      const L = s.world.loan; if (!L) return;
      const pay = Math.min(amount, loanOwed(L, World.day), s.world.money); if (pay <= 0) return;
      tillSpend(pay); L.paid += pay; sfx('cashIn');
      if (loanOwed(L, World.day) <= 0) closeLoan();
      saveGame();
    },
    // Hadiah uang dari tamu event (masuk laci).
    gift: amount => { if (amount > 0) { tillAdd(amount); sfx('cashIn'); saveGame(); } },
    // Diampuni: tenggat baru dihitung dari hari ini, jadi denda telat ikut hilang; peringatan dicabut.
    extend: days => { const L = s.world.loan; if (!L) return; L.due = Math.max(L.due, World.day + days); delete L.warn; saveGame(); },
    // Peringatan: potongan setoran laci mulai besok walau telatnya belum 3 hari.
    warn: () => { const L = s.world.loan; if (!L) return; L.warn = World.day + 1; saveGame(); },
    sfx, nudge,
  });
  // Obrolan pelanggan biasa (gelembung bicara), lihat chatter.js.
  const chatter = createChatter({
    guests: () => s.world.guests, seatX, isTable: isTableSeat, seatCount,
    atFront: () => s.view === FRONT && Math.abs(s.cam - FRONT) < 0.05 && !s.book,
    blocked: () => s.tut < TUT_DONE || debtEvent.holdGuests(),
    dishName: id => tr(RECIPES[id].name), world: () => s.world,
    dirty: () => s.world.things.filter(t => t.dirty && t.v === FRONT).length,
    radio: () => typeof Sound !== 'undefined' && Sound.radioPlaying ? Sound.radioPlaying() : false,
  });
  loadGame();
  syncBatterSpot();
  addEventListener('pagehide', saveGame);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });

  return {
    // Cerita pembuka (src/kisah.js): selama cerita berjalan tombol LEWATI tutorial disembunyikan.
    setTutLock(v) { s.storyLock = !!v; },
    // Cerita pembuka: tahan pelanggan baru; storyClear menyuruh pulang pelanggan yang belum makan (warung sudah tutup).
    setStoryHold(v) { s.storyHold = !!v; },
    storySpawnReset() { s.storySpawn = 0; },
    storySpawned: () => s.storySpawn || 0,
    storyClear() {
      let n = 0;
      s.world.guests.forEach((p, i) => {
        if (p && !p.ev && ['arrive', 'think', 'wait'].includes(p.state)) { if (s.recipe === p.order) s.recipe = null; p.state = 'leave'; p.t = 0; sfx('guestLeave', i); n++; }
      });
      if (n) nudge('WARUNG SUDAH TUTUP, PELANGGAN BARU PAMIT PULANG');
      return n;
    },
    guestCount,
    tutDone: () => s.tut >= TUT_DONE,
    // Pemain memilih melewati cerita pembuka: tutorial dapur dianggap selesai, warung tetap tutup.
    skipTutorial() { s.tut = TUT_DONE; s.tutSeen = {}; s.book = false; s.world.shopOpen = false; s.world.shutter = 0; s.signK = 0; },
    storyTutorial() { s.tut = 0; s.tutSeen = {}; s.tutBase = s.made; s.book = false; s.world.shopOpen = false; s.world.shutter = 0; s.signK = 0; },
    // Langkah rolling door: papan dipastikan TUTUP (save lama yang masih BUKA ikut ditutup).
    storyClose() { if (s.world.shopOpen) { s.world.shopOpen = false; sfx('signFlip'); } },
    // Tutorial selesai: papan berbalik jadi BUKA dengan bunyi dan petunjuk, lalu pelanggan boleh datang.
    storyOpen() { const w = s.world, was = w.shopOpen; w.shopOpen = true; w.shutter = 0; if (!was) { s.guestT = Math.min(s.guestT, 8); sfx('signFlip'); nudge('WARUNG BUKA, PELANGGAN BISA DATANG'); } },
    update(dt) {
      STORAGE.world = s.world; STORAGE.busy = key => holding(key) || !!s.flying[key] || (!!s.hand && !!s.hand.spice && 'sp:' + s.hand.spice === key) || !!s.flying['jar:' + key.replace('sp:', '')];
      storageSync(); ensureRooms(); if (STORAGE.armT > 0 && (STORAGE.armT -= dt) <= 0) STORAGE.arm = null;
      s.saveT += dt; s.savedFlash = Math.max(0, s.savedFlash - dt); s.confirmReset = Math.max(0, s.confirmReset - dt);
      if (s.saveT >= 1) { s.saveT = 0; saveGame(); }
      s.t += dt; s.spawn += dt;
      if (s.cal) calendarTick(s.cal, dt);
      s.cam += (s.view - s.cam) * Math.min(1, dt * 9);
      if (Math.abs(s.view - s.cam) < 0.002) s.cam = s.view;
      s.nudgeT = Math.max(0, s.nudgeT - dt); s.chopDip = Math.max(0, s.chopDip - dt); s.shake = Math.max(0, s.shake - dt);
      if (s.result) s.result.t += dt;
      if (s.meter) { s.meter.t -= dt; if (s.meter.t <= 0) s.meter = null; }
      for (const id of Object.keys(s.flying)) { s.flying[id].t += dt / 0.17; if (s.flying[id].t >= 1) delete s.flying[id]; }
      const w = s.world;
      const wokHeated = !holding('wok') || (s.view === RIGHT && wokNearBurner());
      const wokRate = wokHeated && w.wok.items.length ? FLAME_RATE[w.flameL] : 0;
      updateAirPieces(dt);
      cookWok(w.wok, dt, wokRate / COOK_SLOW);
      cookWokParts(dt, wokRate / COOK_SLOW);
      const potCooking = w.flameR > 0 && !away('pot') && w.potWater >= 0.3;
      if (potCooking) {
        w.potHeat = Math.min(1, w.potHeat + (dt * FLAME_RATE[w.flameR]) / 6.4);
        if (w.potHeat >= 1) { mark('boil'); w.potWasHot = true; if (!w.boiledOnce) { w.boiledOnce = true; sfx('boil'); } }
      }
      // Tanpa api, air pelan-pelan mendingin; saat mendidih, air menguap sedikit demi sedikit.
      if (!potCooking) w.potHeat = Math.max(0, w.potHeat - dt / 90);
      if (potCooking && w.potHeat >= 1) w.potWater = Math.max(0, w.potWater - dt / 420);
      if (potCooking && w.potHeat >= 1 && w.potWater < 0.3) w.potDry = true; else if (w.potWater >= 0.3) w.potDry = false;
      if (potCooking && w.potHeat >= 0.6 && w.pot.parts.length) w.potBroth = Math.min(1, (w.potBroth || 0) + dt / 6);
      if (w.potWater <= 0.001) { w.potWater = 0; w.potBroth = 0; }
      if (potCooking && w.potHeat >= 0.6) w.pot.parts.forEach(part => setCook(part, 'rebus', cookVal(part, 'rebus') + (dt * FLAME_RATE[w.flameR]) / (10 * COOK_SLOW)));
      w.pot.level = w.pot.parts.length ? average(w.pot.parts.map(part => cookVal(part, 'rebus'))) : 0;
      Sound.fry(wokHeated && w.flameL > 0 && !w.wokInSink, w.wok.oil, w.wok.items.length);
      Sound.fire(w.flameL > 0 || w.flameR > 0 ? (s.view === RIGHT ? 1 : 0.32) : 0);
      s.storeK += Math.max(-dt / 0.14, Math.min(dt / 0.2, (s.store ? 1 : 0) - s.storeK));
      s.riceLid += Math.max(-dt / 0.16, Math.min(dt / 0.16, (w.riceOpen ? 1 : 0) - s.riceLid));
      const carried = s.hand && (s.hand.food || s.hand.tool === 'wok' || s.hand.tool === 'blender' || s.hand.tool === 'batterBowl'), [binX, binY] = s.hand && (s.hand.tool === 'wok' || s.hand.tool === 'blender' || s.hand.tool === 'batterBowl') ? wokPosition() : s.mouse;
      const binWanted = s.view === LEFT && carried && Math.abs(binX - TRASH.x) < 62 && binY > 200 && binY < 300 ? 1 : 0, binBefore = s.binLid;
      s.binLid += Math.max(-dt / 0.14, Math.min(dt / 0.12, binWanted - s.binLid));
      if (binBefore === 0 && s.binLid > 0) sfx('binOpen');
      if (binBefore > 0 && s.binLid === 0) sfx('binClose');
      s.swing.forEach(u => { u.v += (-u.a * 42 - u.v * 2.4) * dt; u.a += u.v * dt; });
      updateHand(dt);
      const marRec = s.recipe && RECIPES[s.recipe].marinate;
      if (marRec) {
        const mb = marBowl(marRec.meat), sp = (mb && mb.spices) || {};
        if (mb && (sp.cuka || 0) >= SEASON_DONE && (sp.kecapasin || 0) >= SEASON_DONE && (mb.salt || 0) >= SEASON_DONE && (sp.lada || 0) >= SPICE_DONE && (mb.marT || 0) < marRec.time) {
          mb.marT = Math.min(marRec.time, (mb.marT || 0) + dt);
          if (!(s.hand && s.hand.bowl === mb)) s.meter = { v: mb.v, x: mb.x, y: Math.max(26, mb.y - 44), value: mb.marT / marRec.time, zone: null, t: 0.25 };
          if (mb.marT >= marRec.time) { nudge('MARINASI SUDAH MERESAP, LANJUT TUMIS BAWANG'); sfx('ticket'); syncDone(); }
        }
      }
      s.foam = Math.max(0, s.foam - dt * 1.4);
      updateGuests(dt);
      debtEvent.update(dt);
      chatter.update(dt);
      updateShutter(dt);
      updateTutorial();
      [...cups(), ...(s.hand && s.hand.cup ? [s.hand.cup] : []), ...((s.hand && s.hand.riders) || [])].forEach(cup => {
        if (cupHasResidue(cup)) cup.used = true;
        else if (cup.used) { cup.used = false; cup.dirty = true; cup.juice = null; }
      });
      if (s.blending && s.view !== LEFT) s.blending = false;
      if (s.blending) {
        const b = w.blender;
        b.level = Math.min(1, b.level + dt / 2.4);
        s.shake = Math.max(s.shake, 0.03);
        if (b.level >= 1) {
          const made = blendResult(b);
          soil('blenderGrime');
          if (Math.random() < 0.15) addSpill(LEFT, 414 + (Math.random() - 0.5) * 50, 242 + Math.random() * 10, '#8fb4ba');
          b.result = made; b.amount = Math.min(1, b.parts.length * 0.25 + b.water); b.parts = []; b.water = 0; s.blending = false;
          nudge(made.name + ' SUDAH HALUS, ANGKAT BLENDERNYA');
          sfx('blendDone');
        }
      }
      setNoiseLoop('blend', s.blending ? 0.05 : 0, 'bandpass', 680);
      if (s.radioTag) { s.radioTag.t -= dt; if (s.radioTag.t <= 0) s.radioTag = null; }
      if (s.flameTag) { s.flameTag.t -= dt; if (s.flameTag.t <= 0) s.flameTag = null; }
      s.lapRub = Math.max(0, s.lapRub - dt * 4);
      // Alat masak kotor sangat lamban: sekitar 2 jam api menyala, kompor sekitar 3 jam.
      if (wokRate > 0) w.wokGrime = Math.min(1, w.wokGrime + dt / 7200);
      if (w.flameR > 0 && w.pot.parts.length) w.potGrime = Math.min(1, w.potGrime + dt / 7200);
      if (wokRate > 0 || (w.flameR > 0 && w.pot.parts.length)) w.stoveGrime = Math.min(1, w.stoveGrime + dt / 10800);
      w.wok.grime = w.wokGrime;
      // Air bak naik dari keran; tanpa sumbat air terus mengalir ke saluran.
      // Panci di bak menampung air keran; setelah penuh 5 detik, airnya meluap ke bak.
      const cupCatching = cupUnderTap() && s.hand.cup.water < 1 && !cupDirty(s.hand.cup);
      if (w.potInSink && w.tapOn && !cupCatching) {
        if (w.potWater < 1) {
          const before = w.potWater; w.potWater = Math.min(1, w.potWater + dt / 3);
          if (w.potWater > 0) w.potBroth = (w.potBroth || 0) * (before / w.potWater);
          w.potHeat = Math.max(0, w.potHeat - dt * 0.5); w.potWasHot = false;
          s.potFullT = 0; s.potFilling = true;
          s.meter = { v: RIGHT, x: POT_IN_SINK[0] - 8, y: 188, value: w.potWater, zone: null, t: 0.3 };
          if (w.potWater >= 1) { nudge(VN() + ' PENUH, ANGKAT ATAU TUTUP KERAN'); sfx('potFull'); }
        } else {
          const before = s.potFullT;
          // Hitungan 5 detik hanya untuk panci yang baru saja terisi penuh.
          s.potFullT = (s.potFilling ? s.potFullT : Math.max(s.potFullT, POT_OVERFLOW_AFTER)) + dt;
          if (before < POT_OVERFLOW_AFTER && s.potFullT >= POT_OVERFLOW_AFTER) { nudge(potOwned() ? 'AIR PANCI MELUAP KE BAK' : 'AIR TEKO MELUAP KE BAK'); sfx('overflow'); }
        }
      } else { s.potFullT = 0; s.potFilling = false; }
      if (w.tapOn && !cupCatching && (!w.potInSink || s.potFullT >= POT_OVERFLOW_AFTER)) { w.sinkWater += dt / 4.5; w.sinkDirt = Math.max(0, w.sinkDirt - dt * 0.08); }
      if (!w.plug) w.sinkWater -= dt * Math.max(0.06, w.sinkWater * 1.6);
      w.sinkWater = Math.max(0, Math.min(0.9, w.sinkWater));
      if (w.sinkWater <= 0) w.sinkDirt = 0;
      setNoiseLoop('drain', !w.plug && !w.tapOn && w.sinkWater > 0.03 && s.view === RIGHT ? 0.018 : 0, 'lowpass', 760);
      if (w.fan) s.fanSpin += dt * 16;
      Sound.setView(s.view);
      Sound.setPour(s.hand && (SAUCE_BY_ID[s.hand.tool] || s.hand.tool === 'minyak') ? 'thick' : 'water');
      Sound.loop('pour', s.stream ? 1 : 0);
      Sound.loop('fridge', s.store === 'cold' || s.store === 'fresh' ? 1 : 0);
      Sound.loop('boil', w.potHeat >= 1 && w.flameR > 0 && w.potWater > 0.05 && !away('pot') ? 1 : 0);
      Sound.loop('murmur', Math.min(0.75, w.guests.filter(Boolean).length * 0.22));
      setNoiseLoop('fan', w.fan ? 0.022 : 0, 'lowpass', 420);
      setNoiseLoop('tap', w.tapOn && s.view === RIGHT ? 0.02 : 0, 'bandpass', 2100);
      if (wokRate > 0) { s.spatterT += dt; if (s.spatterT > 10) { s.spatterT = 0; if (w.wok.oil > 0.2) spillNearWok('#d9b95c'); } }
      // Masakan yang mulai gosong berasap; kipas tudung menyedotnya.
      const hottest = wokRate > 0 && w.wok.parts.length ? Math.max(...w.wok.parts.map(p => cookVal(p, 'goreng'))) : 0;
      const smoke = Math.max(0, Math.min(1, (hottest - 0.74) / 0.2));
      // Penanda suara saat masakan matang dan saat mulai gosong.
      const wokDone = wokRate > 0 && wokAllCooked(w.wok), potDone = w.flameR > 0 && !away('pot') && potAllCooked(), burning = hottest >= COOK_GOLD[1];
      if ((wokDone && s.soundWok === false) || (potDone && s.soundPot === false)) sfx('foodReady');
      if (burning && s.soundBurn === false) sfx('foodBurning');
      s.soundWok = wokDone; s.soundPot = potDone; s.soundBurn = burning;
      s.smokeT += dt * smoke * 16;
      while (s.smokeT >= 1) { s.smokeT -= 1; steam.push({ v: RIGHT, x: 262 + (Math.random() - 0.5) * 52, y: 238, age: 0, life: 1.8 + Math.random() * 1.2, seed: Math.random() * 6, smoke: true }); }
      s.haze = Math.max(0, Math.min(0.6, s.haze + (w.fan ? 0 : smoke * dt * 0.08) - dt * (w.fan ? 0.32 : 0.012)));
      if (smoke > 0.35 && !w.fan && !s.smokeWarned) { s.smokeWarned = true; nudge('BERASAP! NYALAKAN KIPAS DI TUDUNG'); }
      if (smoke === 0 && s.haze < 0.02) s.smokeWarned = false;
      if (s.recipe && (!s.hand || s.hand.tool || s.hand.spice || s.hand.scoop || s.hand.money !== undefined)) syncDone();

      const [mx] = s.mouse;
      if (s.hand) {
        // Tahan barang di tepi layar: pindah meja, lalu pindah lagi tiap 1 detik.
        const zone = s.touch ? 38 : 22, side = mx < zone ? -1 : mx > 640 - zone ? 1 : 0, next = s.view + side;
        const dir = side && next >= LEFT && next <= RIGHT ? side : 0;
        s.edgeDir = dir;
        if (!dir) { s.edge = 0; s.edgeLock = false; }
        else {
          s.edgeWait = s.edgeLock ? 1 : 0.3; s.edge += dt;
          if (s.edge >= s.edgeWait) { turn(dir); s.edge = 0; s.edgeLock = true; }
        }
      } else { s.edge = 0; s.edgeLock = false; s.edgeDir = 0; }

      ambient.update(dt);
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]; b.life -= dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.life <= 0) bits.splice(i, 1);
      }
      if (s.spawn > 0.13) {
        s.spawn = 0;
        const src = [];
        if (w.riceOpen) src.push([LEFT, 62, 214, 40], [LEFT, 62, 214, 40]);
        if (w.flameL > 0 && w.wok.items.length && !holding('wok')) src.push([RIGHT, 262, 240, 44], [RIGHT, 262, 240, 44]);
        if (w.potHeat >= 1 && w.potWater > 0.05 && !away('pot')) src.push([RIGHT, POT.x, POT.top - 2, 48], [RIGHT, POT.x, POT.top - 2, 48]);
        cups().filter(cup => cup.water >= 0.6 && !cup.cold).forEach(cup => src.push([cup.v, cup.x, cup.y - 22, 8]));
        if (src.length) {
        const [v, x, y, spread] = src[Math.floor(Math.random() * src.length)];
        steam.push({ v, x: x + (Math.random() - 0.5) * spread, y, age: 0, life: 1.5 + Math.random(), seed: Math.random() * 6 });
        }
      }
      steam.forEach(p => {
        p.age += dt; p.y -= (p.smoke ? 24 : 15) * dt;
        if (!w.fan || p.v !== RIGHT || p.x < 170 || p.x > 460) return;
        p.x += (314 - p.x) * dt * 1.9; p.y -= 34 * dt;
        if (p.y < 104) p.age = p.life + 1;
      });
      for (let i = steam.length - 1; i >= 0; i--) if (steam[i].age > steam[i].life) steam.splice(i, 1);
    },

    draw(g) {
      for (const v of [LEFT, FRONT, RIGHT]) {
        const ox = Math.round((v - s.cam) * 640);
        if (Math.abs(ox) >= 640) continue;
        g.save(); g.translate(ox, v === LEFT && s.shake > 0 ? 1 : 0);
        if (v === FRONT) {
          World.drawSky(g, 90, 36, 460, 96);
          World.composeOutdoor(g, q => { q.drawImage(outside, 0, 0); ambient.street(q); });
          World.drawLights(g, outsideLights, outsideGlow);
          if (World.wet > 0.02) { g.globalAlpha = World.wet * (0.3 + World.lamp * 0.7); g.drawImage(outsideWet, 0, 0); g.globalAlpha = World.wet * 0.12; px(g, 90, 139, 460, 27, '#1c2238'); g.globalAlpha = 1; }
          ambient.streetLights(g);
          World.drawRain(g, OPENING.x, OPENING.y, OPENING.w, OPENING.h);
          World.drawSplashes(g, OPENING.x, 139, OPENING.w, 27);
          World.drawAtmosphere(g, OPENING.x, OPENING.y, OPENING.w, OPENING.h);
          // Papan BUKA/TUTUP paling belakang: pelanggan, gelembung pesanan, dan tombolnya selalu di depannya.
          // Saat rolling door turun (tidak ada pelanggan) papan digambar di depan rolling door supaya tetap terlihat.
          const dining = seatCount() > 4, shutDown = s.world.shutter > 0;
          if (dining) drawDining(g, true);
          if (!shutDown) drawShopSign(g);
          if (dining) drawDining(g, false);
          drawGuests(g);
          drawShutter(g);
          if (shutDown) drawShopSign(g);
        }
        if (v === LEFT) {
          World.drawSky(g, 443, 31, 140, 74);
          World.composeOutdoor(g, q => q.drawImage(leftOutside, 0, 0));
          World.drawLights(g, leftLights);
          World.drawRain(g, 443, 31, 140, 74, 0.8);
          World.drawAtmosphere(g, 443, 31, 140, 74);
        }
        g.drawImage(rooms[v], 0, 0);
        ambient.room(g, v, s.world.loan ? s.world.loan.due : 0, { fill: krupukFill(), hop: s.krPulse > 0.28 ? -1 : 0 });
        if (v === FRONT) {
          g.globalCompositeOperation = 'lighter';
          g.globalAlpha = (0.5 + Math.sin(s.t * 1.3) * 0.025 + Math.sin(s.t * 7.1) * 0.012) * (0.3 + World.dark * 0.7);
          g.drawImage(frontGlow, 0, 0);
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
          DecorArt.drawGlow(g, decorNow(), World.dark, s.t);
        }
        overlay(g, v);
        steam.filter(p => p.v === v).forEach(p => {
          const k = Math.min(1, p.age / p.life), size = (p.smoke ? 3 : 1) + Math.floor(k * (p.smoke ? 6 : 3));
          g.globalAlpha = (p.smoke ? 0.5 : 0.34) * Math.sin(k * Math.PI);
          px(g, p.x + Math.sin(p.age * 2.2 + p.seed) * (2 + k * 5), p.y, size, size, p.smoke ? '#6b6670' : '#efe5d6');
        });
        g.globalAlpha = 1;
        if (s.storeK <= 0.01) ambient.air(g, v);
        World.roomLight(g, v === FRONT ? [OPENING] : v === LEFT ? [{ x: 443, y: 31, w: 140, h: 74 }] : []);
        if (v === FRONT) drawSignNote(g);
        if (v === FRONT) chatter.draw(g);
        if (v === RIGHT && s.haze > 0.01) { g.globalAlpha = s.haze * 0.55; px(g, 0, 0, 640, 360, '#8a8588'); g.globalAlpha = 1; }
        if (s.stream && s.stream.v === v) drawStream(g, s.stream, s.t);
        bits.filter(b => b.v === v).forEach(b => px(g, b.x, b.y, 2, 2, b.c));
        g.restore();
      }
      drawHandItem(g);
      const stoveX = Math.round((RIGHT - s.cam) * 640);
      if (Math.abs(stoveX) < 640) {
        g.save(); g.translate(stoveX, 0);
        s.world.wok.pieces.forEach(p => { if (p.air) drawFritterPiece(g, p, 262 + p.x, 244 + p.y); });
        g.restore();
      }
      const evOff = Math.round((FRONT - s.cam) * 640);
      debtEvent.drawWorld(g, evOff);
      // Saat gelap, gelembung pesanan tamu digambar ulang di atas kegelapan supaya tetap terbaca.
      if (debtEvent.dark() && Math.abs(evOff) < 640) { g.save(); g.translate(evOff, 0); drawGuestUI(g); g.restore(); }
      drawHud(g);
      debtEvent.draw(g);
      if (s.result) drawResult(g);
      if (s.book) drawBook(g);
      if (s.cal) drawCalendarSheet(g, s.cal, calInfo(), s.mouse);
      drawTutorial(g);
      if (s.clockPanel) World.drawPanel(g);
      if (s.world.renoNews && s.view === FRONT && !s.book && !s.result) drawRenoNews(g);
    },

    move(x, y) {
      const [ox, oy] = s.mouse;
      s.mouse = [x, y];
      if (s.pull) { s.world.shutter = Math.max(0, Math.min(1, (y - s.pull.dy - SHUTTER_TOP) / SHUTTER_H)); return; }
      if (s.knob) {
        const steps = Math.round((x - s.knob.x0) / 12);
        if (steps) s.knob.moved = true;
        setFlame(s.knob.key, Math.max(0, Math.min(1, s.knob.level0 + steps)));
        return;
      }
      if (s.hand) handleMotion(x, y, x - ox, y - oy);
    },
    clickable(x, y) {
      if (debtEvent.visible()) return true;
      if (s.cal) return calendarHot(s.cal, x, y, calInfo());
      if (s.result || s.clockPanel || s.pull || (s.world.renoNews && s.view === FRONT)) return true;
      if (!s.book && !s.hand && !s.store && inRect(World.chipRect(), x, y)) return true;
      if (s.view === FRONT && !s.book && !s.hand && !s.store && (rejectAt(x, y) >= 0 || (clockRect() && inRect(clockRect(), x, y)) || signHot(x, y) || (canPullShutter() && inRect(shutterGrip(), x, y)))) return true;
      if (s.tut < TUT_DONE && ((!s.storyLock && inRect(TUT_SKIP, x, y)) || (tutNext() && inRect(tutNext(), x, y)))) return true;
      if (s.book) return bookRows().some(r => inRect(r, x, y)) || BOOK_TABS.some(t => inRect(t, x, y)) || inRect(BOOK_PREV, x, y) || inRect(BOOK_NEXT, x, y) || inRect(TUT_REPLAY, x, y);
      if (s.hand || s.store) return true;
      if (inRect(EXIT, x, y) || (s.view > LEFT && inRect(turnLeft, x, y)) || (s.view < RIGHT && inRect(turnRight, x, y))) return true;
      if (canDeliver() && inRect(DELIVER_BUTTON, x, y)) return true;
      if (s.world.things.some(t => t.v === s.view && inRect(thingRect(t), x, y))) return true;
      if (s.view === FRONT) return (radioRect() && inRect(radioRect(), x, y)) || (tipRect() && inRect(tipRect(), x, y)) || inRect(SPOTS[FRONT].tin, x, y) || bookHit(x, y) || calHit(x, y) || (changeGuest() >= 0 && inRect(CHG, x, y)) || !!cashAt(x, y) || drawerAt(x, y) >= 0 || s.world.guests.some((p, i) => p && p.state === 'wait' && inRect(bubbleRect(i), x, y));
      return !!hoverName(x, y) && !(s.view === LEFT && inRect(BOARD, x, y) && !s.world.board.some(b => inRect(itemBox(b), x, y)) && !(s.world.dough && inRect(doughRect(s.world.dough), x, y)));
    },
    down(x, y) {
      s.mouse = [x, y];
      if (s.world.renoNews && s.view === FRONT && !s.book && !s.result) { s.world.renoNews = false; saveGame(); sfx('uiClose'); return; }
      if (s.clockPanel) { s.clockPanel = false; sfx('uiClose'); return; }
      if (debtEvent.down(x, y)) return;
      if (s.cal) { const hit = calendarClick(s.cal, x, y, calInfo()); if (hit === 'close') { s.cal = null; sfx('bookClose'); } else if (hit === 'turn') sfx('pageTurn'); else if (hit === 'pick') sfx('uiOpen'); return; }
      if (tutClick(x, y)) return;
      if (s.result) { if (s.result.t > 0.25) { s.result = null; sfx('uiClose'); } return; }
      if (s.book) {
        if (inRect(TUT_REPLAY, x, y)) { s.book = false; s.buyArm = null; s.tut = 0; s.tutSeen = {}; sfx('bookClose'); return; }
        const tab = BOOK_TABS.find(t => inRect(t, x, y));
        if (tab) { s.bookTab = tab.id; s.bookPage = 0; sfx('pageTurn'); return; }
        if (inRect(BOOK_PREV, x, y)) { s.buyArm = null; if ((s.bookPage || 0) > 0) sfx('pageTurn'); s.bookPage = Math.max(0, (s.bookPage || 0) - 1); return; }
        if (inRect(BOOK_NEXT, x, y)) { s.buyArm = null; if ((s.bookPage || 0) < bookPages() - 1) sfx('pageTurn'); s.bookPage = Math.min(bookPages() - 1, (s.bookPage || 0) + 1); return; }
        const row = bookRows().find(r => inRect(r, x, y));
        s.buyArm = null;
        if (row && gearMissing(row.id)) { nudge(missingText(row.id)); sfx('deny'); }   // alat belum ada: resep tidak bisa dipilih
        else if (row && row.id !== s.recipe && lackText(row.id)) { nudge(lackText(row.id) + ' HABIS, BELI DI TOKO MAKMUR'); sfx('deny'); }   // bahan habis: resep terkunci di buku
        else if (row) { s.recipe = row.id; s.book = false; syncDone(); sfx('pickRecipe'); }
        else if (!inRect({ x: 160, y: 62, w: 320, h: 236 }, x, y)) { s.book = false; sfx('bookClose'); }
        return;
      }
      if (s.store) {
        const cell = storeCellAt(s.store, x, y);
        if (cell && s.storeK > 0.6) {
          const isSpice = !!STORES[s.store].spices, key = isSpice ? 'sp:' + cell.type : cell.type;
          // Tombol tempat sampah kecil: ketuk dua kali untuk mengosongkan slot.
          const trash = (s.store === 'cold' || (s.store === 'fresh' && !cell.box)) && cell.type && cell.type !== 'egg' ? trashRect({ ...cell, x: cell.x - STORE_PANEL.x, y: cell.y - STORE_PANEL.y }, STORE_PANEL.x, STORE_PANEL.y)
            : STORES[s.store].spices && !cell.box && cell.type ? { x: cell.x + 2, y: cell.y + 2, w: 12, h: 11 } : null;
          if (trash && inRect(trash, x, y)) {
            if (STORAGE.arm === key) { storageDiscard(key); STORAGE.arm = null; sfx('trash'); nudge('SLOT DIKOSONGKAN'); }
            else { STORAGE.arm = key; STORAGE.armT = 2.5; sfx('binOpen'); }
            return;
          }
          STORAGE.arm = null;
          if (!cell.type) { nudge('SLOT KOSONG, BELI BAHAN DI TOKO MAKMUR'); sfx('deny'); return; }
          if (isSpice ? stockOf(key) <= 0 : !useStock(key)) { noStock(key); return; }
          s.hand = isSpice ? { spice: cell.type } : { food: cell.type, stockId: key }; if (s.hand.spice) { delete s.flying['jar:' + cell.type]; s.tilt = 0; } s.storeK = 0; sfx(pickSoundOf(key));
        }
        closeStore(0.12);
        return;
      }
      if (inRect(EXIT, x, y) && s.world.shutter < 1) { nudge(tutLocked() ? 'SELESAIKAN TUTORIAL DULU' : 'TUTUP WARUNG DAN ROLLING DOOR DULU'); sfx('deny'); return; }
      if (inRect(EXIT, x, y)) { const swept = sweepCash(); if (swept) { sfx('cashIn'); nudge('+' + money(swept) + ' DISETOR KE LACI'); } setSizzle(0); setNoiseLoop('fan', 0); setNoiseLoop('tap', 0); setNoiseLoop('drain', 0); setNoiseLoop('blend', 0); Sound.stopShop(); saveGame(); onExit(); return; }
      if (inRect(World.chipRect(), x, y)) { s.clockPanel = true; sfx('uiOpen'); return; }
      if (s.view > LEFT && inRect(turnLeft, x, y)) { turn(-1); return; }
      if (s.view < RIGHT && inRect(turnRight, x, y)) { turn(1); return; }
      if (s.view === FRONT && clockRect() && inRect(clockRect(), x, y)) { s.clockPanel = true; sfx('uiOpen'); return; }
      if (s.view === FRONT && signHot(x, y)) { toggleShop(); return; }
      if (s.view === FRONT && canPullShutter() && inRect(shutterGrip(), x, y) && !cashAt(x, y) && !s.world.things.some(t => t.v === FRONT && inRect(thingRect(t), x, y))) {
        s.pull = { dy: y - shutterY() }; s.shutterGoal = null; sfx('shutterRoll');
        return;
      }
      if (s.view === FRONT && bookHit(x, y)) { s.book = true; sfx('bookOpen'); return; }
      if (s.view === FRONT && calHit(x, y)) { s.cal = calendarOpen(World.day); sfx('bookOpen'); return; }
      if (s.view === FRONT && radioRect() && inRect(radioRect(), x, y) && !s.world.things.some(t => t.v === FRONT && inRect(thingRect(t), x, y))) {
        const info = Sound.radioNext();
        s.radioTag = { text: info.on ? 'RADIO ' + (info.index + 1) + '/' + info.total + ' - ' + info.name : 'RADIO MATI', t: 2.6 };
        return;
      }
      if (canDeliver() && inRect(DELIVER_BUTTON, x, y)) { deliver(); return; }
      grab(x, y);
    },
    isHolding() { return !!s.hand; },
    storefront() { return { open: s.world.shopOpen, shutter: s.world.shutter }; },
    stock: id => stockOf(id),
    money: () => s.world.money,
    buyStock(id, amount, total) {
      const w = s.world;
      if (w.money < total) return false;
      tillSpend(total);
      w.stock[id] = stockOf(id) + amount; s.stockWarned = false;
      saveGame();
      return true;
    },
    // Menambah stok tanpa bayar (hasil mancing). Pemanggil wajib sudah mengecek ruang freezer lewat storageCanAdd / stackCap.
    addStock(id, amount) {
      const w = s.world;
      w.stock[id] = Math.min(STOCK_MAX, stockOf(id) + amount); s.stockWarned = false;
      storageSync(w); saveGame();
      return true;
    },
    spend(total) {
      const w = s.world;
      if (w.money < total) return false;
      tillSpend(total);
      saveGame();
      return true;
    },
    persist() { saveGame(); },
    drawLoanChip(g, x, y) { drawLoanChip(g, x, y); },
    // Koperasi Senja.
    loan() { return s.world.loan; },
    credit() { return s.world.credit; },
    borrow(amount, days) {
      const w = s.world, term = KOP.terms.find(x => x.days === days);
      if (w.loan || !term || amount <= 0 || amount > loanLimit(w.credit)) return false;
      w.loan = { amount, interest: Math.round(amount * term.rate), days, start: World.day, due: World.day + days, paid: 0 };
      tillAdd(amount);
      saveGame();
      return true;
    },
    repay(amount) {
      const w = s.world, L = w.loan;
      if (!L) return null;
      const pay = Math.min(amount, loanOwed(L, World.day), w.money);
      if (pay <= 0) return null;
      tillSpend(pay);
      L.paid += pay;
      let done = false, late = false;
      if (loanOwed(L, World.day) <= 0) { done = true; late = closeLoan(); }
      saveGame();
      return { pay, done, late };
    },
    // Renovasi level 2: lahan sebelah dibeli, pekerjaan selesai saat pemain tidur di kos.
    renovation() { return { level: s.world.level || 1, busy: !!s.world.renovate }; },
    buyLot(price) {
      const w = s.world;
      if ((w.level || 1) >= 2 || w.renovate || w.money < price) return false;
      tillSpend(price);
      w.renovate = true; saveGame();
      return true;
    },
    // Lahan bawah Desa Sukamaju (kiri, tengah, kanan): dibeli satu per satu, uang diambil dari laci seperti buyLot.
    farmLots() { return [0, 1, 2].map(i => !!(s.world.farmLots && s.world.farmLots[i])); },
    buyFarmLot(i, price) {
      const w = s.world;
      if (!(i >= 0 && i <= 2) || (w.farmLots && w.farmLots[i]) || w.money < price) return false;
      tillSpend(price);
      w.farmLots = [0, 1, 2].map(n => n === i || !!(w.farmLots && w.farmLots[n]));
      saveGame();
      return true;
    },
    // Benih dari Toko Bibit (Pasar Besar): stok per jenis di world.seeds, maksimal SEED_MAX. Save lama tanpa data ini dianggap kosong.
    seedCount(id) { return (s.world.seeds && s.world.seeds[id]) || 0; },
    // Benih hadiah (tanpa bayar), dibatasi SEED_MAX. Mengembalikan jumlah yang benar-benar masuk.
    giveSeed(id, n) { const w = s.world; if (!SEEDS.some(sd => sd.id === id)) return 0; w.seeds = w.seeds || {}; const got = Math.max(0, Math.min(n, SEED_MAX - (w.seeds[id] || 0))); w.seeds[id] = (w.seeds[id] || 0) + got; if (got) saveGame(); return got; },
    worldState() { return s.world; },
    saveNow() { saveGame(); },
    buySeed(id, qty, price) {
      const w = s.world, total = price * qty;
      if (!SEEDS.some(sd => sd.id === id) || !(qty >= 1) || (w.seeds && w.seeds[id] || 0) + qty > SEED_MAX || w.money < total) return false;
      tillSpend(total);
      w.seeds = Object.assign({}, w.seeds); w.seeds[id] = (w.seeds[id] || 0) + qty; saveGame();
      return true;
    },
    // Tanam di kebun (Desa Sukamaju): world.farm[kebun][slot] = null atau { id, day }. Satu tanam memakai satu kantong dari world.seeds.
    farmPlant(lot, i) { const r = s.world.farm && s.world.farm[lot]; return (r && r[i]) || null; },
    plantSeed(lot, i, id) {
      const w = s.world;
      if (!(lot >= 0 && lot <= 2 && i >= 0 && i < 12) || !(w.farmLots && w.farmLots[lot]) || !SEEDS.some(sd => sd.id === id) || (w.seeds && w.seeds[id] || 0) < 1 || (w.farm && w.farm[lot] && w.farm[lot][i])) return false;
      w.seeds = Object.assign({}, w.seeds); w.seeds[id] -= 1;
      w.farm = [0, 1, 2].map(l => (w.farm && w.farm[l] ? w.farm[l] : Array(12).fill(null)).slice());
      w.farm[lot][i] = { id, day: World.day };
      saveGame();
      return true;
    },
    // Panen tanaman siap panen (umur >= days). Hasil (SEEDS.yield buah) masuk stok dapur lewat aturan freezer yang sama dengan belanja dan mancing:
    // batas tumpukan per slot (stackCap) dan slot freezer kosong (storageCanAdd). Kalau tidak muat semua, yang muat diambil dan sisanya
    // tetap di kebun (p.left); tanaman baru hilang dari slot kalau sudah habis dipanen. Hasil: { ok, id, got, left } atau { ok: false, why: 'belum' | 'stack' | 'slot', cap }.
    harvestPlant(lot, i) {
      const w = s.world, p = w.farm && w.farm[lot] && w.farm[lot][i], sd = p && SEEDS.find(x => x.id === p.id);
      if (!(lot >= 0 && lot <= 2 && i >= 0 && i < 12) || !p || !sd || World.day - p.day < sd.days) return { ok: false, why: 'belum' };
      const left = p.left > 0 ? p.left : sd.yield, have = stockOf(p.id), cap = stackCap(p.id);
      const room = Math.max(0, Math.floor(cap - have + 1e-6));
      if (room <= 0) return { ok: false, why: 'stack', cap };
      if (!storageCanAdd(p.id, have, {}).ok) return { ok: false, why: 'slot', cap };
      const got = Math.min(left, room), rest = left - got;
      w.stock[p.id] = have + got; s.stockWarned = false;
      w.farm = [0, 1, 2].map(l => (w.farm && w.farm[l] ? w.farm[l] : Array(12).fill(null)).slice());
      w.farm[lot][i] = rest > 0 ? { id: p.id, day: p.day, left: rest } : null;
      storageSync(w); saveGame();
      return { ok: true, id: p.id, got, left: rest };
    },
    // Pancing Bambu dari Toko Alat (Pasar Besar). Save lama tanpa data ini dianggap belum punya.
    hasPancing() { return s.world.pancing === true; },
    buyPancing(price) {
      const w = s.world;
      if (w.pancing === true || w.money < price) return false;
      tillSpend(price);
      w.pancing = true; saveGame();
      return true;
    },
    // Panci dan pisau khusus dari Toko Alat. Save lama tanpa data ini dianggap belum punya (pisau koki awal tetap ada).
    hasPanci() { return s.world.potOwn === true; },
    buyPanci(price) {
      const w = s.world;
      if (w.potOwn === true || w.money < price) return false;
      tillSpend(price);
      w.potOwn = true; saveGame();
      return true;
    },
    // Toko Perabot (src/perabot.js): alat dapur bertambah satu per satu, hiasan dipasang lewat EDIT WARUNG.
    gear() { return { ...gear() }; },
    decor() { const d = decorNow(); return { own: [...d.own], slots: { ...d.slots } }; },
    buyGear(id) {
      const w = s.world, it = GEAR_ITEMS.find(g => g.id === id);
      if (!it) return false;
      w.gear = gearNorm(w.gear);
      const have = w.gear[id];
      if (have >= it.max || (it.needs && !w.gear[it.needs]) || w.money < it.price) return false;
      tillSpend(it.price);
      w.gear = { ...w.gear, [id]: have + 1 };
      if (id === 'cups' || id === 'cupsL') { const cup = freshCups(w.gear).find(c => !w.things.some(t => t.kind === 'cup' && t.id === c.id)); if (cup) w.things.push(cup); }
      saveGame(); ensureRooms();
      return true;
    },
    buyDecor(id) {
      const w = s.world, it = DECOR_BY_ID[id];
      w.decor = decorNorm(w.decor);
      if (!it || w.decor.own.includes(id) || w.money < it.price) return false;
      tillSpend(it.price);
      const own = [...w.decor.own, id], slots = { ...w.decor.slots };
      // Langsung dipasang di tempat kosong pertama yang cocok.
      const free = DECOR_SLOTS.find(sl => !slots[sl.id] && decorFits(it, sl));
      if (free) slots[free.id] = id;
      w.decor = { own, slots };
      saveGame(); ensureRooms();
      return free ? free.name : '';
    },
    placeDecor(slotId, id) {
      const w = s.world, sl = DECOR_SLOT[slotId];
      w.decor = decorNorm(w.decor);
      if (!sl || (id && (!w.decor.own.includes(id) || !decorFits(DECOR_BY_ID[id], sl)))) return false;
      const slots = { ...w.decor.slots };
      Object.keys(slots).forEach(k => { if (slots[k] === id) delete slots[k]; });
      if (id) slots[slotId] = id; else delete slots[slotId];
      w.decor = { own: w.decor.own, slots };
      saveGame(); ensureRooms();
      return true;
    },
    // Gambar warung depan tanpa pelanggan untuk layar EDIT WARUNG.
    previewFront(g) {
      ensureRooms();
      World.drawSky(g, 90, 36, 460, 96);
      World.composeOutdoor(g, q => { q.drawImage(outside, 0, 0); ambient.street(q); });
      World.drawLights(g, outsideLights, outsideGlow);
      ambient.streetLights(g);
      if (seatCount() > 4) drawDining(g);
      g.drawImage(rooms[FRONT], 0, 0);
      ambient.room(g, FRONT, s.world.loan ? s.world.loan.due : 0, { fill: krupukFill(), hop: 0 });
      drawTipJar(g);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (0.3 + World.dark * 0.7); g.drawImage(frontGlow, 0, 0);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      DecorArt.drawGlow(g, decorNow(), World.dark, s.t);
      World.roomLight(g, [OPENING]);
    },
    hasKnife(id) { return knifeOwned(id); },
    buyKnife(id, price) {
      const w = s.world;
      if (!PISAU_HARGA[id] || knifeOwned(id) || w.money < price) return false;
      tillSpend(price);
      w.knives = Object.assign({}, w.knives, { [id]: true }); saveGame();
      return true;
    },
    finishRenovation() {
      const w = s.world;
      if (!w.renovate) return false;
      w.renovate = false; w.level = 2; w.renoNews = true;
      // Kursi baru ikut terbuka; susunan pelanggan lama tetap.
      while (w.guests.length < 10) w.guests.push(null);
      storageSync(w); saveGame();
      return true;
    },
    // Pengaman agar pemain tanpa uang dan tanpa bahan tidak buntu selamanya.
    rescueStock() {
      const w = s.world;
      if (w.money >= 800 || w.cash.length || s.unlocked.some(id => !gearMissing(id) && Object.entries(needsOf(id)).every(([k, n]) => stockOf(k) >= n))) return 0;
      w.stock.kopi = stockOf('kopi') + 0.375; saveGame();
      return 3;
    },
    hasSave() { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); return !!(d && d.version === SAVE_VERSION && d.world); } catch (e) { return false; } },
    summary() { return { money: s.world.money, made: s.made, recipes: s.unlocked.length }; },
    unlockedList: () => s.unlocked.slice(),
    learn(id) { if (RECIPES[id] && !s.unlocked.includes(id)) { s.unlocked.push(id); s.savedFlash = 1.6; saveGame(); } },
    recipeIcon: id => layer(44, 30, g => paintRecipeIcon(g, id, 0, 0)),
    exportSave() { return saveText(); },
    importSave(text) {
      let data;
      try { data = JSON.parse(text); } catch (e) { return false; }
      if (!data || data.version !== SAVE_VERSION || !data.world || !Array.isArray(data.world.things)) return false;
      const before = saveText();
      try {
        clearMoment();
        if (!loadFrom(text)) throw new Error('rusak');
        localStorage.setItem(SAVE_KEY, text);
        syncBatterSpot(); s.cam = s.view; saveGame();
        return true;
      } catch (e) {
        try { localStorage.setItem(SAVE_KEY, before); } catch (err) { /* penyimpanan tidak tersedia */ }
        loadFrom(before); syncBatterSpot();
        return false;
      }
    },
    newGame() { clearMoment(); resetGame(); debtEvent.reset(); s.view = FRONT; s.cam = FRONT; s.guestT = 6; s.nudgeT = 0; saveGame(); },
    setTouch(on) { s.touch = !!on; },
    up() {
      s.blending = false;
      if (s.pull) { s.pull = null; s.shutterGoal = s.world.shutter > 0.5 ? 1 : 0; sfx('shutterRoll'); return; }
      if (s.knob) {
        if (!s.knob.moved) setFlame(s.knob.key, s.knob.level0 ? 0 : 1);
        s.knob = null;
        return;
      }
      if (s.hand) drop(s.mouse[0], s.mouse[1]);
    },
    closeCalendar() { if (!s.cal) return false; s.cal = null; sfx('bookClose'); return true; },
    key(k) {
      if (s.cal) {
        if (k === 'Escape') { s.cal = null; sfx('bookClose'); }
        else if (k === 'ArrowLeft' || k === 'ArrowRight') { if (calFlipTo(s.cal, calInfo(), s.cal.page + (k === 'ArrowRight' ? 1 : -1))) sfx('pageTurn'); }
        return;
      }
      if (k === 'Escape') { s.clockPanel = false; closeStore(); if (s.book) sfx('bookClose'); s.book = false; if (s.result && s.result.t > 0.25) s.result = null; return; }
      if (s.book || s.result) return;
      if (k === 'a' || k === 'A' || k === 'ArrowLeft') turn(-1);
      if (k === 'd' || k === 'D' || k === 'ArrowRight') turn(1);
    },
    debug() { return s; },
    eventState() { return debtEvent.state(); },
    eventTyped() { return debtEvent.typed(); },
    chatter: () => chatter,
    // Hanya untuk video/uji: sajikan pesanan Pak Barto tanpa memasak.
    testCash(n) { tillAdd(n); },
    testServe(stars = 3) {
      const w = s.world, i = w.guests.findIndex(p => p && p.ev && p.state === 'wait'); if (i < 0) return false;
      const p = w.guests[i], item = { kind: 'plate', dish: { id: p.order, final: { level: 0.6, soy: 0.5, salt: 0.5, balance: 1 } }, parts: [], sides: [], v: FRONT, x: CUSTOMER_SEATS[i], y: 180, atSeat: i };
      w.things.push(item); if (s.recipe === p.order) s.recipe = null; p.state = 'eat'; p.t = 0; p.stars = stars; p.kr = -1; p.pay = debtEvent.pays() ? payFor(p.order, stars) : 0; if (p.pay) World.addSale(p.pay); sfx('stars', stars); return true;
    },
    // Uji: pesanan gabungan tamu cerita.
    testOrders(n, keep) { return pickOrders(n, keep || []); }, testOrdersOk(list) { return ordersFit(list); }, testNeeds(id) { return needsOf(id); },
    // Uji: pilih resep dan hitung ulang langkah tanpa lewat buku resep.
    testPick(id) { s.recipe = id; syncDone(); return { ...s.world.done }; },
    testSetHand(h) { s.hand = h; },
    guideText() { const act = nextAction(); return doughHandHint() || drinkHandHint() || knifeHint() || (act ? act.text : ''); },
  };
}

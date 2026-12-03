// Toko Makmur: geser antar lorong, ambil barang dari rak, lalu lempar ke keranjang di tengah.

// Harga satu porsi bahan. Daging dan hasil laut paling mahal, sayur dan bahan pokok murah.
// Botol (minyak, kecap, garam) dan toples rempah cukup untuk beberapa masakan.
const MARKET_PRICES = {
  ayam: 5000, ikan: 5500, cumi: 6500, udang: 7000, babi: 7000, bebek: 7500, beef: 8000, kambing: 9000, kepiting: 11000,
  chili: 1000, shallot: 1000, bawangputih: 1000, tomat: 1000, wortel: 1000, kentang: 1500, kol: 1500, terong: 1500,
  banana: 1500, jeruk: 1500, mangga: 3000, nanas: 3500,
  egg: 2000, rice: 10000, tepung: 7000, sagu: 9000, kopi: 10000, roti: 8000, minyak: 10000, kecap: 8000, garam: 4000, kerupuk: 5000,
  kecapasin: 8000, cuka: 6000, kecapikan: 9000, tiram: 10000, wijen: 12000,
};
SPICES.forEach(sp => { MARKET_PRICES['sp:' + sp.id] = 5000; });
const spiceShelfRows = () => ['spiceA', 'spiceB'].flatMap(id => STORES[id].sections.map(sec => sec.items.map(t => 'sp:' + t)));
const MARKET_AISLES = [
  { name: 'FREEZER DAGING', kind: 'freezer', rows: [['beef', 'ayam', 'kambing', 'bebek', 'babi'], ['ikan', 'udang', 'cumi', 'kepiting']] },
  { name: 'SAYUR SEGAR', kind: 'crate', rows: [['chili', 'shallot', 'bawangputih', 'tomat'], ['wortel', 'kentang', 'kol', 'terong']] },
  { name: 'BUAH', kind: 'fruit', rows: [['banana', 'mangga', 'jeruk', 'nanas']] },
  { name: 'SEMBAKO', kind: 'shelf', rows: [['minyak', 'garam', 'kopi', 'roti'], ['egg', 'rice', 'tepung', 'sagu', 'kerupuk']] },
  { name: 'SAUCES', kind: 'shelf', rows: [['kecap', 'kecapasin', 'cuka'], ['kecapikan', 'tiram', 'wijen']] },
  { name: 'SPICES', kind: 'spice', rows: spiceShelfRows() },
];
const STOCK_NAMES = { egg: 'TELUR', rice: 'NASI', tepung: 'TEPUNG', sagu: 'TEPUNG SAGU', kopi: 'KOPI BUBUK', minyak: 'MINYAK', garam: 'GARAM', kecap: 'KECAP', kerupuk: 'KERUPUK', roti: 'TEPUNG ROTI', beef: 'DAGING SAPI', chili: 'CABAI', shallot: 'BAWANG MERAH', banana: 'PISANG' };
Object.entries(FOOD_INFO).forEach(([id, info]) => { STOCK_NAMES[id] = info.name; });
SPICES.forEach(sp => { STOCK_NAMES['sp:' + sp.id] = sp.name; });
SAUCES.forEach(sc => { STOCK_NAMES[sc.id] = sc.name; });
const STOCK_MAX = 99;
const STARTER_STOCK = () => ({ kopi: 0.5, banana: 2, beef: 2, chili: 2, shallot: 3, egg: 2, rice: 0.25, tepung: 0.375, minyak: 1, garam: 1, kecap: 1, kerupuk: 1 });
const START_MONEY = 10000; // 10 LM

// Bumbu dan botol habis sedikit demi sedikit: satu wadah cukup untuk beberapa porsi.
const POUR_RATE = { minyak: 0.25, garam: 0.19 }, POUR_NEED = { minyak: 0.125, garam: 0.125 };
SAUCES.forEach(sc => { POUR_RATE[sc.id] = 0.19; POUR_NEED[sc.id] = 0.125; });
const SPICE_RATE = 0.55, SPICE_NEED = 0.1;
// Karung, kaleng, dan bungkus: satu kemasan cukup untuk 8 kali pakai, sisanya terlihat dalam persen (bukan hitungan 'stok').
const SACK_USE = { tepung: 0.125, sagu: 0.125, roti: 0.125, kopi: 0.125, rice: 0.125 };
const SACK_WORD = { tepung: 'KARUNG', sagu: 'KARUNG', rice: 'KARUNG', roti: 'BUNGKUS', kopi: 'KALENG', kerupuk: 'BUNGKUS' };
// Kerupuk untuk toples di meja tengah: satu bungkus mengisi toples penuh (100%), dibeli hanya kalau toples sudah habis. Dipakai pelanggan, bukan resep (lihat ECON.krupukChance dan krupukUse).
const isPoured = id => id.startsWith('sp:') || POUR_RATE[id] !== undefined || SACK_USE[id] !== undefined || id === 'kerupuk';
const pourRate = id => (id.startsWith('sp:') ? SPICE_RATE : POUR_RATE[id]);
function stockText(id, n) {
  if (!isPoured(id)) return String(n);
  if (n <= 0) return 'HABIS';
  const whole = Math.ceil(n - 1e-6), pct = Math.max(1, Math.round((n - whole + 1) * 100));
  return whole > 1 ? whole + ' ' + (SACK_WORD[id] || 'WADAH') + ', ISI ' + pct + '%' : 'SISA ' + pct + '%';
}

// Bahan yang dibutuhkan satu porsi, dibaca dari resep.
function recipeNeeds(id) {
  const r = RECIPES[id], need = {}, add = (key, n = 1) => { need[key] = (need[key] || 0) + n; };
  if (id === 'kopi') add('kopi');
  if (r.drink) add(r.drink);
  [...new Set([...(r.items || []), ...(r.wok || []), ...(r.soup || [])])].forEach(f => {
    if (f === 'bumbu') { add('chili'); add('shallot'); }
    else if (f === 'coated') { add('banana'); add('tepung'); }
    else if (f === 'mie' || f === 'kulit') add('tepung', 2);
    else if (f.endsWith('~')) { add(f.slice(0, -1)); add('tepung'); }
    else add(f.replace(/\+$/, ''));
  });
  (r.spices || []).forEach(sp => add('sp:' + sp, SPICE_NEED));
  const keys = r.steps.map(st => st.key);
  if (keys.includes('oil')) add('minyak', POUR_NEED.minyak);
  if (keys.includes('soy')) add('kecap', POUR_NEED.kecap);
  keys.filter(k => k.startsWith('sc:') || k.startsWith('mSc:')).forEach(k => { const id = k.slice(k.indexOf(':') + 1); if (!(id === 'kecap' && keys.includes('soy'))) add(id, POUR_NEED[id]); });
  if (keys.includes('salt') || keys.includes('potSalt') || keys.includes('mSalt')) add('garam', POUR_NEED.garam);
  Object.keys(need).forEach(k => { if (SACK_USE[k]) need[k] *= SACK_USE[k]; });
  return need;
}

// ===== Ekonomi warung =====
// Harga jual dihitung dari harga bahan, jadi kalau harga bahan diubah, harga masakan ikut menyesuaikan:
//   harga jual = biaya bahan x 1,2 + upah per langkah memasak + 1.000, dibulatkan ke 500.
// Biaya botol dan rempah dihitung dari pemakaian rata-rata satu masakan, bukan sebotol penuh.
const ECON = { markup: 1.2, stepPay: 500, drinkStepPay: 450, base: 1000, pourUse: 0.12, spiceUse: 0.15, tip3: 0.1, tipJarChance: 0.2, krupukChance: 0.3, krupukUse: 0.05, pay1: 0.8, unlockBase: 3, unlockPerStep: 0.25, kosBase: 3000, kosHour: 1000 };
// Pancing Bambu (alat mancing di Toko Alat, Pasar Besar): beli sekali, tidak habis.
const PANCING_HARGA = 30000;
// Alat dapur di Toko Alat: panci (tidak ada di awal main) dan tiga pisau khusus (pisau koki awal selalu ada). Beli sekali, tidak habis.
const PANCI_HARGA = 210000;
const PISAU_HARGA = { nakiri: 150000, cleaver: 175000, fillet: 200000 };
const roundTo = (n, step) => Math.round(n / step) * step;
function dishCost(id) {
  let c = 0;
  Object.entries(recipeNeeds(id)).forEach(([k, n]) => { c += (MARKET_PRICES[k] || 0) * (k.startsWith('sp:') ? ECON.spiceUse : SACK_USE[k] ? n : isPoured(k) ? ECON.pourUse : n); });
  return c;
}
const DISH_PRICE = {};
function dishPrice(id) {
  if (DISH_PRICE[id]) return DISH_PRICE[id];
  const r = RECIPES[id], step = r.drink || id === 'kopi' ? ECON.drinkStepPay : ECON.stepPay;
  return (DISH_PRICE[id] = r.price || roundTo(dishCost(id) * ECON.markup + step * r.steps.length + ECON.base, 500));
}
// Bayaran pelanggan menurut bintang: bintang 3 memberi tip 10%, bintang 1 hanya mau bayar 80%.
function payFor(id, stars) {
  const p = dishPrice(id);
  if (RECIPES[id].price) return p + (stars === 3 ? 500 : stars === 1 ? -500 : 0);
  if (stars === 3) return p + Math.max(500, roundTo(p * ECON.tip3, 500));
  if (stars === 1) return roundTo(p * ECON.pay1, 500);
  return p;
}
// Harga membuka resep = untung bersih beberapa porsi; makin rumit resepnya, makin banyak porsi.
function unlockPrice(id) {
  const profit = dishPrice(id) - dishCost(id);
  return Math.max(10000, Math.ceil(profit * (ECON.unlockBase + ECON.unlockPerStep * RECIPES[id].steps.length) / 5000) * 5000);
}
const kosPrice = minutes => ECON.kosBase + ECON.kosHour * Math.ceil(minutes / 60);

function createMarket(shop, onLeave) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 }, BASKET = { x: 236, y: 262, w: 168, h: 98 }, PAY = { x: 508, y: 336, w: 122, h: 17 };
  const LEFT_ARROW = { x: 0, y: 120, w: 26, h: 90 }, RIGHT_ARROW = { x: 614, y: 120, w: 26, h: 90 };
  const MAX_BASKET = 120, KASIR = MARKET_AISLES.length;
  let idx = 2, cam = 2, t = 0, note = '', noteT = 0, mouse = [320, 180], held = null, edge = 0, paidFlash = 0;
  let lastMove = [320, 180, 0], vel = [0, 0];
  const basket = [], flights = [], icons = {}, art = [];
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const say = text => { note = text; noteT = 2.4; };

  function icon(id) {
    if (icons[id]) return icons[id];
    icons[id] = layer(64, 44, g => {
      if (id.startsWith('sp:')) { g.save(); g.translate(17, 3); paintSpiceJar(g, SPICE_BY_ID[id.slice(3)], 15, 36); g.restore(); }
      else if (id === 'egg') { [[22, 26], [42, 26], [32, 18]].forEach(([x, y]) => { ell(g, x, y + 1, 9, 8, '#a98a6b'); ell(g, x - 1, y, 8, 7, '#ead9bd'); px(g, x - 4, y - 4, 2, 1, '#fff5e2'); }); }
      else if (id === 'kerupuk') {
        // Kantong plastik isi ulang: lipatan bergerigi di atas, cakram kerupuk terlihat dari luar, pita label merah.
        poly(g, [[19, 10], [45, 10], [49, 41], [15, 41]], '#6f6a62'); poly(g, [[21, 11], [43, 11], [47, 39], [17, 39]], '#f0e8d3');
        ell(g, 32, 17, 10, 3, '#cf9a5e'); ell(g, 32, 16, 9, 2, '#f3e6c0'); ell(g, 29, 22, 11, 3, '#b87a56'); ell(g, 29, 21, 10, 2, '#f2d1ae');
        ell(g, 35, 36, 11, 2, '#cf9a5e'); ell(g, 34, 35, 10, 2, '#f1e4be');
        px(g, 17, 25, 30, 9, '#5c1a18'); px(g, 18, 26, 28, 7, '#bf4339'); px(g, 18, 26, 28, 1, '#dc6556'); px(g, 18, 32, 28, 1, '#7c2622');
        ell(g, 32, 29, 6, 3, '#f5e8c4'); ell(g, 32, 29, 4, 2, '#d49b72'); px(g, 30, 28, 3, 1, '#fbf3d9');
        px(g, 19, 3, 26, 8, '#c9c2b0'); px(g, 19, 3, 26, 1, '#fffaf0'); for (let x = 20; x < 45; x += 2) px(g, x, 4, 1, 7, '#8e8878');
        px(g, 20, 12, 1, 26, 'rgba(255,255,255,.7)'); px(g, 41, 14, 1, 14, 'rgba(255,255,255,.35)');
      }
      else if (id === 'kopi') { px(g, 18, 6, 28, 34, '#3a2118'); px(g, 20, 8, 24, 30, '#8f4633'); px(g, 20, 17, 24, 11, '#ddcaa6'); px(g, 26, 21, 12, 3, '#6c3429'); px(g, 18, 5, 28, 3, '#b5b4bd'); }
      else if (SAUCE_BY_ID[id]) { g.save(); g.translate(23, 1); g.scale(0.8, 0.8); paintRightTool(id, g); g.restore(); }
      else if (id === 'minyak') {
        const c = id === 'kecap' ? ['#150e12', '#352225', '#7a5a56', '#a54e38'] : ['#6a4a1d', '#ba9140', '#f1dc95', '#587a6d'];
        px(g, 28, 3, 8, 5, c[3]); px(g, 29, 8, 6, 8, c[1]); px(g, 24, 15, 16, 26, c[0]); px(g, 25, 16, 14, 24, c[1]); px(g, 26, 17, 2, 22, c[2]); px(g, 26, 25, 12, 8, '#efe6d2'); px(g, 28, 28, 8, 2, c[3]);
      } else if (id === 'garam') {
        px(g, 25, 8, 14, 5, '#8d8b90'); px(g, 27, 9, 2, 1, '#2c2830'); px(g, 32, 9, 2, 1, '#2c2830'); px(g, 23, 13, 18, 27, '#8f8368'); px(g, 24, 14, 16, 25, '#f6f0e3'); px(g, 25, 15, 2, 23, '#fffdf6'); px(g, 27, 24, 11, 6, '#4f7fb5');
      } else if (id === 'roti') {
        px(g, 19, 10, 26, 4, '#7b7473'); px(g, 21, 14, 22, 26, '#6d5a42'); px(g, 22, 15, 20, 24, '#d9a44e');
        for (let i = 0; i < 26; i++) px(g, 23 + noise(i, 7) * 17, 18 + noise(i, 8) * 19, 2, 1, i % 2 ? '#efc777' : '#a8702f');
      } else if (['rice', 'tepung', 'sagu'].includes(id)) {
        const c = id === 'rice' ? ['#8a7a5c', '#e9dfc8', '#fff8e8'] : id === 'sagu' ? ['#55634f', '#a9b594', '#dfe6cf'] : ['#8a6f4a', '#d8c39a', '#f4ead2'];
        poly(g, [[18, 10], [46, 10], [50, 40], [14, 40]], c[0]); poly(g, [[20, 11], [44, 11], [47, 38], [17, 38]], c[1]);
        px(g, 20, 7, 24, 4, c[0]); px(g, 22, 8, 20, 2, c[2]); px(g, 23, 20, 18, 9, c[2]); px(g, 26, 24, 12, 2, c[0]);
      } else paintWhole(g, id, 32, 22);
    });
    return icons[id];
  }

  // Letak barang di tiap lorong.
  const slotsOf = n => {
    const a = MARKET_AISLES[n], rowH = 218 / a.rows.length;
    return a.rows.flatMap((row, r) => row.map((id, i) => ({ id, x: Math.round(30 + i * 580 / row.length), y: Math.round(44 + r * rowH), w: Math.floor(580 / row.length), h: Math.floor(rowH) })));
  };
  const SLOTS = MARKET_AISLES.map((_, n) => slotsOf(n));
  const slotAt = (x, y) => (idx < KASIR && Math.abs(cam - idx) < 0.05 ? SLOTS[idx].find(c => inRect(c, x, y)) : null);
  const homeOf = id => { for (let n = 0; n < SLOTS.length; n++) { const c = SLOTS[n].find(q => q.id === id); if (c) return { n, c }; } return null; };

  function pile(g, id, cx, base, count, s) {
    const spots = [[-7, -15], [8, -15], [0, -24], [-17, 0], [17, 0], [0, 0]].slice(-count);
    g.imageSmoothingEnabled = false;
    spots.forEach(([a, b]) => g.drawImage(icon(id), 0, 0, 64, 44, Math.round(cx + a * s - 32 * s), Math.round(base + b * s - 40 * s), Math.round(64 * s), Math.round(44 * s)));
  }
  function priceTag(g, c, dark) {
    const name = STOCK_NAMES[c.id], price = rp(MARKET_PRICES[c.id]), w = Math.max(textW(name), textW(price)) + 8, x = Math.round(c.x + c.w / 2 - w / 2), y = c.y + c.h - 21;
    px(g, x, y + 1, w, 18, dark); px(g, x, y, w, 18, '#2c1d1b'); px(g, x + 1, y + 1, w - 2, 16, '#fff6dc'); px(g, x + 1, y + 1, w - 2, 1, '#ffffff');
    txtC(g, name, x + w / 2, y + 3, '#3a2822'); txtC(g, price, x + w / 2, y + 10, '#a83c32');
  }
  function shell(g, wall, wall2) {
    px(g, 0, 0, 640, 262, wall);
    for (let y = 40; y < 262; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < 640; x += 16) px(g, x, y, 8, 8, wall2);
    px(g, 0, 0, 640, 40, '#d9d3c4');
    for (let x = 0; x < 640; x += 80) px(g, x, 0, 1, 40, '#b5ae9f');
    px(g, 0, 20, 640, 1, '#b5ae9f'); px(g, 0, 38, 640, 2, '#8f8879');
    [40, 410].forEach(x => { px(g, x - 2, 24, 194, 8, '#8f8879'); px(g, x, 25, 190, 6, '#fffef2'); px(g, x, 25, 190, 1, '#ffffff'); });
    for (let y = 262; y < 360; y += 14) for (let x = 0; x < 640; x += 28) {
      const on = (x / 28 + (y - 262) / 14) % 2 === 0, k = (y - 262) / 98;
      px(g, x, y, 28, 14, on ? (k > 0.5 ? '#c9c2b4' : '#d8d1c3') : (k > 0.5 ? '#8f8a80' : '#a29c90'));
    }
    px(g, 0, 262, 640, 3, '#5d564c');
    g.globalAlpha = 0.16; for (let i = 0; i < 2; i++) { const x = i ? 340 : 100; poly(g, [[x, 266], [x + 200, 266], [x + 230, 360], [x - 30, 360]], '#ffffff'); } g.globalAlpha = 1;
  }
  function aisleSign(g, name) {
    const w = textW(name, 1) + 26, x = 320 - w / 2;
    px(g, x + 8, 18, 2, 6, '#3a3640'); px(g, x + w - 10, 18, 2, 6, '#3a3640');
    px(g, x, 24, w, 15, '#1c1519'); px(g, x + 1, 25, w - 2, 13, '#c23a2e'); px(g, x + 1, 25, w - 2, 1, '#e8735a');
    txtC(g, name, 320, 29, '#fff6e2');
  }
  function paintFreezer(g, slots) {
    shell(g, '#b9c6cc', '#afbcc3');
    px(g, 14, 42, 612, 222, '#59646e'); px(g, 16, 44, 608, 218, '#7d8a94'); px(g, 16, 44, 608, 2, '#b8c4cc');
    [[22, 294], [326, 294]].forEach(([x, w]) => {
      px(g, x - 2, 48, w + 4, 210, '#2d353c');
      for (let y = 50; y < 256; y++) px(g, x, y, w, 1, y < 150 ? (y % 3 ? '#cfeaf2' : '#c3e2ec') : (y % 3 ? '#bcdfe9' : '#afd6e2'));
    });
    [152, 256].forEach(y => { for (const x0 of [22, 326]) { px(g, x0, y - 2, 294, 2, '#6b7b86'); for (let x = x0; x < x0 + 294; x += 6) px(g, x, y - 5, 1, 4, '#90a3ae'); } });
    slots.forEach(c => { pile(g, c.id, c.x + c.w / 2, c.y + c.h - 24, 6, 0.8); priceTag(g, c, '#54707c'); });
    [[22, 294], [326, 294]].forEach(([x, w]) => {
      g.globalAlpha = 0.16; for (let i = 0; i < 5; i++) poly(g, [[x + 24 + i * 62, 50], [x + 46 + i * 62, 50], [x + 6 + i * 62, 256], [x - 16 + i * 62, 256]].map(([a, b]) => [Math.max(x, Math.min(x + w, a)), b]), '#ffffff'); g.globalAlpha = 1;
      for (let i = 0; i < 90; i++) { const a = noise(i, x), b = noise(x, i), edge = b < 0.5 ? b * 18 : 206 - (1 - b) * 18; g.globalAlpha = 0.55; px(g, x + a * w, 50 + edge, 2, 1, '#ffffff'); } g.globalAlpha = 1;
      px(g, x + w / 2 - 2, 48, 4, 210, '#3b454d'); px(g, x + w / 2 - 1, 48, 1, 210, '#7f8c95');
      px(g, x + w / 2 - 9, 130, 3, 44, '#d4dade'); px(g, x + w / 2 + 6, 130, 3, 44, '#d4dade');
    });
  }
  function paintCrates(g, slots, big) {
    shell(g, big ? '#e4c690' : '#8fae78', big ? '#dcbc83' : '#86a570');
    if (big) { px(g, 20, 58, 600, 8, '#7c5338'); px(g, 20, 58, 600, 1, '#a57a54'); for (let x = 40; x < 610; x += 54) { ell(g, x, 52, 13, 6, '#7a5533'); ell(g, x, 50, 11, 4, '#b98d59'); ell(g, x - 3, 48, 3, 2, x % 3 ? '#e07f2c' : '#8fbf4a'); ell(g, x + 4, 48, 3, 2, '#d2402f'); } }
    slots.forEach(c => {
      const base = c.y + c.h - 24, top = base - 30;
      poly(g, [[c.x + 12, top], [c.x + c.w - 12, top], [c.x + c.w - 3, base + 2], [c.x + 3, base + 2]], '#3f271f');
      poly(g, [[c.x + 14, top + 2], [c.x + c.w - 14, top + 2], [c.x + c.w - 6, base], [c.x + 6, base]], '#6b4631');
      pile(g, c.id, c.x + c.w / 2, base - 6, 6, big ? 1.05 : 0.8);
      px(g, c.x + 3, base - 10, c.w - 6, 13, '#3f271f');
      for (let j = 0; j < 2; j++) { px(g, c.x + 4, base - 9 + j * 6, c.w - 8, 5, j ? '#9a6b45' : '#b58458'); px(g, c.x + 4, base - 9 + j * 6, c.w - 8, 1, '#d2a877'); }
      [c.x + 8, c.x + c.w - 11].forEach(x => { px(g, x, base - 9, 3, 11, '#7c5338'); px(g, x + 1, base - 7, 1, 1, '#2c1d1b'); });
      priceTag(g, c, '#4a3a2c');
    });
  }
  function paintShelf(g, slots) {
    shell(g, '#d7dde0', '#ced5d9');
    px(g, 16, 42, 608, 222, '#4c5660'); px(g, 18, 44, 604, 218, '#eef1f1');
    for (let y = 48; y < 258; y += 8) for (let x = 24; x < 618; x += 8) px(g, x, y, 1, 1, '#b7c0c5');
    [150, 258].forEach(y => { px(g, 18, y - 1, 604, 6, '#3a4650'); px(g, 18, y - 1, 604, 2, '#8d9aa4'); });
    [18, 318, 618].forEach(x => px(g, x, 44, 4, 218, '#3a4650'));
    slots.forEach(c => { const sack = ['rice', 'tepung', 'sagu'].includes(c.id); pile(g, c.id, c.x + c.w / 2, c.y + c.h - 24, sack ? 3 : 3, sack ? 1 : 0.95); priceTag(g, c, '#68747c'); });
  }
  function paintSpiceShelf(g, slots) {
    shell(g, '#6d4a34', '#654430');
    px(g, 14, 42, 612, 222, '#2c1d16'); px(g, 18, 46, 604, 214, '#553725');
    for (let x = 22; x < 620; x += 22) px(g, x, 46, 1, 214, '#49301f');
    [...new Set(slots.map(c => c.y + c.h))].forEach(y => { px(g, 16, y - 2, 608, 6, '#2c1d16'); px(g, 16, y - 2, 608, 3, '#a57a54'); px(g, 16, y - 2, 608, 1, '#d2a877'); });
    slots.forEach(c => { pile(g, c.id, c.x + c.w / 2, c.y + c.h - 25, 1, 0.92); priceTag(g, c, '#2c1d16'); });
  }
  const artFor = n => {
    if (art[n]) return art[n];
    const a = MARKET_AISLES[n];
    art[n] = layer(640, 360, g => {
      g.imageSmoothingEnabled = false;
      if (a.kind === 'freezer') paintFreezer(g, SLOTS[n]);
      if (a.kind === 'crate') paintCrates(g, SLOTS[n], false);
      if (a.kind === 'fruit') paintCrates(g, SLOTS[n], true);
      if (a.kind === 'shelf') paintShelf(g, SLOTS[n]);
      if (a.kind === 'spice') paintSpiceShelf(g, SLOTS[n]);
      aisleSign(g, a.name);
    });
    return art[n];
  };

  const inBasket = id => basket.filter(b => b === id).length + flights.filter(f => f.into && f.id === id).length;
  // Ruang dapur: barang boleh masuk keranjang kalau masih muat di slot penyimpanan.
  const basketMap = () => { const m = {}; [...basket, ...flights.filter(f => f.into).map(f => f.id)].forEach(id => { m[id] = (m[id] || 0) + 1; }); return m; };
  const krupukFits = () => (shop.stock('kerupuk') > 1e-6
    ? { ok: false, why: 'MASIH ADA ISI', tag: 'MASIH ADA', say: 'TOPLES KERUPUK MASIH ADA ISI, TUNGGU HABIS' }
    : inBasket('kerupuk') >= 1 ? { ok: false, why: 'CUKUP 1 BUNGKUS', tag: 'CUKUP 1', say: 'CUKUP SATU BUNGKUS KERUPUK' } : { ok: true });
  const fits = id => (id === 'kerupuk' ? krupukFits() : storageCanAdd(id, shop.stock(id), basketMap()));
  const usedSlots = group => { const m = basketMap(), fresh = Object.keys(m).filter(k => storageGroupOf(k) === group && !(shop.stock(k) > 1e-6)).length; return storageSlots(group).filter(Boolean).length + fresh; };
  const basketCount = () => basket.length + flights.filter(f => f.into).length;
  const total = () => basket.reduce((sum, id) => sum + MARKET_PRICES[id], 0);
  const groups = () => { const m = new Map(); basket.forEach(id => m.set(id, (m.get(id) || 0) + 1)); return [...m.entries()]; };
  const basketSpot = i => { const row = Math.floor(i / 7) % 5, col = i % 7; return [320 + (col - 3) * 19 + (row % 2 ? 8 : 0), 304 - row * 6]; };
  function turn(dir) {
    const next = idx + dir;
    if (next < 0 || next > KASIR || (held && next === KASIR)) return;
    idx = next; sfx('aisleWalk');
  }
  function release() {
    if (!held) return;
    const h = held, [x, y] = mouse, speed = Math.hypot(vel[0], vel[1]);
    held = null;
    // Lemparan masuk bila arah geraknya melewati keranjang.
    let hit = inRect(BASKET, x, y);
    if (!hit && speed > 220) for (let k = 0.02; k <= 0.4 && !hit; k += 0.02) hit = inRect(BASKET, x + vel[0] * k, y + vel[1] * k);
    if (hit && basketCount() >= MAX_BASKET) say('KERANJANG PENUH, BAYAR DULU');
    else if (hit && shop.stock(h.id) + inBasket(h.id) + 1 > STOCK_MAX) say('STOK DI DAPUR SUDAH PENUH');
    else if (hit && !fits(h.id).ok) { say(fits(h.id).say || 'TIDAK MUAT: ' + fits(h.id).why); sfx('deny'); }
    else if (hit) {
      const [tx, ty] = basketSpot(basketCount());
      flights.push({ id: h.id, x0: x, y0: y, x1: tx, y1: ty, t: 0, dur: 0.26, into: true, s0: 1, s1: 0.68 });
      sfx('tossWhoosh');
      return;
    }
    const home = homeOf(h.id);
    if (home && home.n === idx) flights.push({ id: h.id, x0: x, y0: y, x1: home.c.x + home.c.w / 2, y1: home.c.y + home.c.h / 2, t: 0, dur: 0.18, into: false, s0: 1, s1: 0.7 });
    sfx('storeReturn');
  }
  function pay() {
    if (!basket.length) { say('KERANJANG MASIH KOSONG'); sfx('deny'); return; }
    if (flights.some(f => f.into)) return;
    idx = KASIR; sfx('aisleWalk');
  }
  const kasir = createKasir({ shop, basket, groups, total, icon, rp, say, mouse: () => mouse, flash: () => { paidFlash = 1; } });

  function drawBasketBack(g) {
    curve(g, 262, 290, 320, 244, 378, 290, '#1c1519', 4); curve(g, 263, 289, 320, 245, 377, 289, '#c23a2e', 2);
    g.globalAlpha = 0.3; ell(g, 322, 354, 76, 5, '#120d14'); g.globalAlpha = 1;
    poly(g, [[246, 288], [394, 288], [382, 353], [258, 353]], '#5c1a1c');
    px(g, 244, 285, 152, 5, '#1c1519'); px(g, 245, 286, 150, 3, '#8f2a2a');
  }
  function drawBasketFront(g) {
    for (let y = 303; y < 352; y += 7) { const k = (y - 288) / 65, x0 = Math.round(246 + 12 * k), x1 = Math.round(394 - 12 * k); px(g, x0, y, x1 - x0, 2, '#a93032'); px(g, x0, y, x1 - x0, 1, '#d8574a'); }
    for (let i = 0; i <= 12; i++) { const top = 246 + i * 148 / 12, bottom = 258 + i * 124 / 12; for (let y = 298; y < 353; y++) { const k = (y - 298) / 55; px(g, top + (bottom - top) * k, y, 2, 1, i % 2 ? '#a93032' : '#c23a2e'); } }
    px(g, 244, 296, 152, 5, '#1c1519'); px(g, 245, 297, 150, 3, '#d8574a'); px(g, 245, 297, 150, 1, '#f08a78');
    px(g, 256, 351, 128, 3, '#1c1519'); px(g, 257, 351, 126, 1, '#a93032');
  }
  function drawPanels(g) {
    const hover = held ? held.id : (slotAt(mouse[0], mouse[1]) || {}).id;
    px(g, 6, 278, 222, 76, '#1c1519'); px(g, 8, 280, 218, 72, '#f4ead5'); px(g, 8, 280, 218, 1, '#fffaf0');
    if (hover) {
      g.imageSmoothingEnabled = false; g.drawImage(icon(hover), 0, 0, 64, 44, 10, 288, 64, 44);
      txt(g, STOCK_NAMES[hover], 80, 288, '#3a2822'); txt(g, rp(MARKET_PRICES[hover]) + (isPoured(hover) ? ' / ' + (SACK_WORD[hover] || 'WADAH') : ''), 80, 300, '#a83c32');
      txt(g, (hover === 'kerupuk' ? 'DI TOPLES: ' : 'DI DAPUR: ') + stockText(hover, Math.round(shop.stock(hover) * 100) / 100), 80, 312, '#5c4a3a');
      if (inBasket(hover)) txt(g, 'DI KERANJANG: ' + inBasket(hover), 80, 324, '#3f6b4f');
      // Bantu memilih belanjaan: berapa resep yang sudah dibuka memakai bahan ini.
      const uses = (shop.unlockedList ? shop.unlockedList() : []).filter(id => recipeNeeds(id)[hover] > 0).length;
      if (hover === 'kerupuk') txt(g, 'ISI ULANG TOPLES KERUPUK', 80, 336, '#7a5a42'); else txt(g, uses ? 'DIPAKAI ' + uses + ' RESEPMU' : 'BELUM DIPAKAI RESEPMU', 80, 336, uses ? '#7a5a42' : '#a83c32');
      const f = fits(hover);
      if (!f.ok) { const ft = f.tag ? f.why : 'TIDAK MUAT: ' + f.why; px(g, 80, 344, textW(ft) + 4, 8, '#a83c32'); txt(g, ft, 82, 345, '#fff6e2'); }
    } else {
      // Ringkasan ruang dapur (slot terpakai termasuk barang baru di keranjang).
      txt(g, 'RUANG DAPUR - LEVEL ' + storageLevel(), 16, 286, '#5c2f28');
      [['FREEZER', 'freezer'], ['BUMBU', 'spice'], ['SAUS', 'sauce']].forEach(([name, grp], i) => {
        const used = usedSlots(grp), all = storageSlots(grp).length, y = 298 + i * 11;
        txt(g, name, 16, y, '#5c4a3a');
        for (let k = 0; k < all; k++) { px(g, 70 + k * 11, y - 1, 9, 7, '#3a2822'); px(g, 71 + k * 11, y, 7, 5, k < used ? (used >= all ? '#c0603a' : '#587a6d') : '#e2d6bc'); }
        txt(g, used + '/' + all, 162, y, used >= all ? '#a83c32' : '#3f6b4f');
      });
      txt(g, 'TELUR', 16, 331, '#5c4a3a'); txt(g, (shop.stock('egg') + inBasket('egg')) + '/' + STACK_CAP.egg, 70, 331, '#3f6b4f');
      txt(g, 'TAHAN BARANG, LEMPAR KE KERANJANG', 16, 343, '#8a7660');
    }
    px(g, 412, 278, 222, 78, '#1c1519'); px(g, 414, 280, 218, 74, paidFlash > 0 ? '#e6f2d2' : '#fffaf0');
    txt(g, 'KERANJANG ' + basket.length, 420, 285, '#5c2f28');
    const list = groups().slice(-3);
    list.forEach(([id, n], i) => {
      const y = 296 + i * 9, cost = rp(n * MARKET_PRICES[id]);
      txt(g, n + ' ' + STOCK_NAMES[id], 420, y, '#3a2822'); txt(g, cost, 626 - textW(cost), y, '#5c4a3a');
    });
    if (groups().length > 3) txt(g, '+' + (groups().length - 3) + ' LAIN', 560, 285, '#8a7660');
    const sum = rp(total()), can = basket.length > 0, hot = inRect(PAY, mouse[0], mouse[1]) && can;
    txt(g, 'TOTAL', 420, 335, '#7a5a42'); txt(g, sum, 420, 344, shop.money() >= total() || !basket.length ? '#3f6b4f' : '#a83c32');
    px(g, PAY.x, PAY.y, PAY.w, PAY.h, '#2c1d1b'); px(g, PAY.x + 1, PAY.y + 1, PAY.w - 2, PAY.h - 2, !can ? '#a8997f' : hot ? '#e8b64c' : '#587a6d');
    txtC(g, 'KE KASIR', PAY.x + PAY.w / 2, PAY.y + 6, hot ? '#2a1a17' : '#fff6e2');
  }
  function arrow(g, r, dir, on) {
    if (!on) return;
    const hot = inRect(r, mouse[0], mouse[1]), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    g.globalAlpha = hot ? 0.95 : 0.62; px(g, r.x + (dir < 0 ? 2 : 6), r.y + 16, 18, r.h - 32, '#1c1519'); g.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const o = Math.abs(i - 6); px(g, cx + (dir < 0 ? o - 3 : 3 - o), cy + i - 6, 3, 1, hot ? '#ffe2a6' : '#efe2c5'); }
  }

  return {
    enter() {
      if (idx === KASIR) idx = KASIR - 1; basket.length = 0; flights.length = 0; held = null; noteT = 0; cam = idx; kasir.reset();
      const gift = shop.rescueStock(); if (gift) say('PEMILIK TOKO MEMBERI ' + gift + ' KOPI GRATIS');
    },
    move(x, y) {
      const now = performance.now(), dt = Math.max(1, now - lastMove[2]) / 1000;
      vel = [vel[0] * 0.45 + (x - lastMove[0]) / dt * 0.55, vel[1] * 0.45 + (y - lastMove[1]) / dt * 0.55];
      lastMove = [x, y, now]; mouse = [x, y];
    },
    clickable(x, y) {
      if (idx === KASIR) return inRect(BACK, x, y) || inRect(LEFT_ARROW, x, y) || (Math.abs(cam - KASIR) < 0.05 && kasir.clickable(x, y));
      return !!held || inRect(BACK, x, y) || inRect(PAY, x, y) || (idx > 0 && inRect(LEFT_ARROW, x, y)) || (idx < KASIR && inRect(RIGHT_ARROW, x, y)) || !!slotAt(x, y) || (basket.length > 0 && inRect(BASKET, x, y));
    },
    isHolding: () => !!held,
    debug: () => ({ basket, go: n => { idx = n; }, kasir: kasir.debug() }),
    down(x, y) {
      mouse = [x, y]; vel = [0, 0]; lastMove = [x, y, performance.now()];
      if (inRect(BACK, x, y)) {
        // Keluar tanpa bayar berarti tidak jadi beli: barang kembali ke rak.
        if (kasir.busy()) return;
        basket.length = 0; flights.length = 0; kasir.reset(); sfx('uiTap'); onLeave();
        return;
      }
      if (idx === KASIR) {
        if (inRect(LEFT_ARROW, x, y) && !kasir.busy()) { turn(-1); return; }
        if (Math.abs(cam - KASIR) < 0.05) kasir.down(x, y);
        return;
      }
      if (inRect(PAY, x, y)) { pay(); return; }
      if (idx > 0 && inRect(LEFT_ARROW, x, y)) { turn(-1); return; }
      if (idx < KASIR && inRect(RIGHT_ARROW, x, y)) { turn(1); return; }
      if (inRect(BASKET, x, y)) {
        if (basket.length) { held = { id: basket.pop() }; sfx(pickSoundOf(held.id)); }
        return;
      }
      const c = slotAt(x, y);
      if (c) { held = { id: c.id }; sfx(pickSoundOf(c.id)); }
    },
    up() { kasir.up(); release(); },
    key(k) {
      if (kasir.busy()) return;
      if (k === 'a' || k === 'A' || k === 'ArrowLeft') turn(-1);
      if (k === 'd' || k === 'D' || k === 'ArrowRight') turn(1);
    },
    update(dt) {
      t += dt; noteT = Math.max(0, noteT - dt); paidFlash = Math.max(0, paidFlash - dt * 1.5);
      cam += (idx - cam) * Math.min(1, dt * 9);
      if (Math.abs(idx - cam) < 0.002) cam = idx;
      kasir.update(dt, idx === KASIR && Math.abs(cam - KASIR) < 0.05, idx === KASIR);
      if (performance.now() - lastMove[2] > 90) vel = [vel[0] * 0.7, vel[1] * 0.7];
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i]; f.t += dt / f.dur;
        if (f.t >= 1) { if (f.into) { basket.push(f.id); sfx('basketLand'); } flights.splice(i, 1); }
      }
      if (held) {
        const side = mouse[0] < 26 ? -1 : mouse[0] > 614 ? 1 : 0;
        if (side && idx + side >= 0 && idx + side < KASIR) { edge += dt; if (edge > 0.45) { edge = 0; turn(side); } } else edge = 0;
      } else edge = 0;
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      px(g, 0, 0, 640, 360, '#26202a');
      MARKET_AISLES.forEach((a, n) => {
        const ox = Math.round((n - cam) * 640);
        if (Math.abs(ox) >= 640) return;
        g.drawImage(artFor(n), ox, 0);
        if (a.kind === 'freezer') for (let i = 0; i < 16; i++) {
          const k = (t * (0.12 + noise(i, 3) * 0.1) + noise(i, 4)) % 1;
          g.globalAlpha = 0.28 * Math.sin(k * Math.PI); px(g, ox + 30 + noise(i, 5) * 570 + Math.sin(t + i) * 5, 258 + k * 22, 12 + i % 4 * 5, 2, '#eef9fc');
        }
        g.globalAlpha = 1;
      });
      const kox = Math.round((KASIR - cam) * 640);
      if (Math.abs(kox) < 640) kasir.draw(g, kox);
      World.roomLight(g, []);
      // Barang yang tidak muat di dapur diredupkan di rak.
      if (Math.abs(cam - idx) < 0.05 && idx < KASIR) SLOTS[idx].forEach(c2 => {
        if (fits(c2.id).ok) return;
        g.globalAlpha = 0.5; px(g, c2.x + 2, c2.y + 2, c2.w - 4, c2.h - 4, '#1c1519'); g.globalAlpha = 1;
        const tag = fits(c2.id).tag || 'TIDAK MUAT', tw = textW(tag) + 6; px(g, c2.x + c2.w / 2 - tw / 2, c2.y + c2.h / 2 - 5, tw, 9, '#a83c32'); txtC(g, tag, c2.x + c2.w / 2, c2.y + c2.h / 2 - 3, '#fff6e2');
      });
      const c = !held && slotAt(mouse[0], mouse[1]);
      if (c) { g.globalAlpha = 0.14; px(g, c.x + 2, c.y + 2, c.w - 4, c.h - 4, '#fff2c4'); g.globalAlpha = 1; px(g, c.x + 2, c.y + 2, c.w - 4, 1, '#ffd36f'); px(g, c.x + 2, c.y + c.h - 3, c.w - 4, 1, '#ffd36f'); px(g, c.x + 2, c.y + 2, 1, c.h - 4, '#ffd36f'); px(g, c.x + c.w - 3, c.y + 2, 1, c.h - 4, '#ffd36f'); }
      arrow(g, LEFT_ARROW, -1, idx > 0 && !kasir.busy()); arrow(g, RIGHT_ARROW, 1, idx < KASIR);
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< KELUAR', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      const pips = (KASIR + 1) * 5 + 6, label = 'TOKO MAKMUR', lw = textW(label) + pips + 8, lx = 320 - lw / 2;
      hudPlate(g, lx, 5, lw, 13, false);
      for (let n = 0; n <= KASIR; n++) px(g, lx + 5 + n * 5, 10, 3, 3, n === idx ? '#ffd98f' : n === KASIR ? '#8f6f4f' : '#6f5c4b');
      txt(g, label, lx + pips + 2, 9, '#efe2c5');
      const cash = rp(shop.money()), cw = textW(cash) + 14;
      hudPlate(g, 634 - cw, 5, cw, 13, false);
      txt(g, cash, 641 - cw, 9, '#ffe2a6');
      const slide = Math.round(Math.max(0, Math.min(1, cam - (KASIR - 1))) * 120);
      if (slide < 120) {
        g.save(); g.translate(0, slide);
        drawPanels(g);
        drawBasketBack(g);
        basket.forEach((id, i) => { const [x, y] = basketSpot(i); g.drawImage(icon(id), 0, 0, 64, 44, x - 22, y - 15, 44, 30); });
        drawBasketFront(g);
        if (held && inRect(BASKET, mouse[0], mouse[1])) { px(g, 244, 285, 152, 1, '#ffe2a6'); px(g, 244, 300, 152, 1, '#ffe2a6'); }
        g.restore();
      }
      if (Math.abs(kox) < 640) kasir.drawTop(g, kox);
      flights.forEach(f => {
        const k = Math.min(1, f.t), x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * (f.into ? 34 : 8), s = f.s0 + (f.s1 - f.s0) * k;
        g.drawImage(icon(f.id), 0, 0, 64, 44, Math.round(x - 32 * s), Math.round(y - 22 * s), Math.round(64 * s), Math.round(44 * s));
      });
      if (held) {
        g.globalAlpha = 0.25; ell(g, mouse[0] + 4, mouse[1] + 20, 15, 4, '#120d14'); g.globalAlpha = 1;
        g.drawImage(icon(held.id), Math.round(mouse[0] - 32), Math.round(mouse[1] - 22));
      }
      if (noteT > 0) {
        const w = textW(note) + 20, x = 320 - w / 2;
        g.globalAlpha = Math.min(1, noteT * 3); px(g, x, 248, w, 14, '#1c1519'); px(g, x, 261, w, 1, '#e8b64c');
        txtC(g, note, 320, 252, '#ffe9bd'); g.globalAlpha = 1;
      }
    },
  };
}

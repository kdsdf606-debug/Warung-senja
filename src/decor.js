// Barang warung yang dibeli di Toko Perabot (Pasar Besar), ruang dalamnya di src/perabot.js.
//  - GEAR: alat yang menambah jumlah barang dapur (piring, gelas, mangkuk, piring kayu, lap, blender, nampan gelas kiri).
//    Game baru mulai dengan sedikit; save lama (tanpa data gear) dianggap sudah punya semua seperti dulu.
//  - DECOR: hiasan warung depan yang dipasang di slot lewat EDIT WARUNG. Hiasan digambar ke lapisan ruangan
//    (kitchen-art.js paintFrontRoom), jadi ikut cahaya lampu; bagian yang bergerak digambar tiap frame (DecorArt.drawLive).
// Harga dalam rupiah game (1000 = 1 LM).

const GEAR_ITEMS = [
  { id: 'plates', name: 'PIRING', cat: 'ALAT MAKAN', max: 9, start: 2, price: 6000, unit: 'BUAH', lines: ['PIRING MAKAN DI TUMPUKAN KOMPOR', 'MAKIN BANYAK, MAKIN JARANG MENCUCI'] },
  { id: 'cups', name: 'GELAS', cat: 'ALAT MAKAN', max: 3, start: 2, price: 4000, unit: 'BUAH', lines: ['GELAS DI NAMPAN MEJA KOMPOR', 'UNTUK KOPI, TEH, DAN JUS'] },
  { id: 'nampanL', name: 'NAMPAN GELAS KIRI', cat: 'ALAT MAKAN', max: 1, start: 0, price: 20000, lines: ['NAMPAN KAYU DI MEJA RACIK', 'GELASNYA DIBELI TERPISAH'] },
  { id: 'cupsL', name: 'GELAS MEJA RACIK', cat: 'ALAT MAKAN', max: 3, start: 0, price: 4000, unit: 'BUAH', needs: 'nampanL', lines: ['GELAS DI NAMPAN MEJA RACIK', 'DEKAT BLENDER, PAS UNTUK JUS'] },
  { id: 'bowls', name: 'MANGKUK', cat: 'ALAT MAKAN', max: 4, start: 0, price: 8000, unit: 'BUAH', lines: ['MANGKUK UNTUK SUP DAN SOTO', 'MASAKAN BERKUAH BUTUH MANGKUK'] },
  { id: 'trays', name: 'DULANG KAYU', cat: 'ALAT MAKAN', max: 5, start: 1, price: 5000, unit: 'BUAH', lines: ['WADAH BAWA BAHAN DI MEJA RACIK', 'MUAT EMPAT BAHAN SEKALI ANGKUT'] },
  { id: 'lapR', name: 'LAP KOMPOR', cat: 'KEBERSIHAN', max: 1, start: 0, price: 6000, lines: ['LAP HIJAU, DIGANTUNG DEKAT WASTAFEL', 'MEMBERSIHKAN KOMPOR DAN CIPRATAN'] },
  { id: 'lapL', name: 'LAP MEJA RACIK', cat: 'KEBERSIHAN', max: 1, start: 0, price: 6000, lines: ['LAP JINGGA DI MEJA RACIK', 'MEMBERSIHKAN COBEK DAN BLENDER'] },
  { id: 'blender', name: 'BLENDER', cat: 'ALAT DAPUR', max: 1, start: 0, price: 120000, lines: ['UNTUK BUMBU HALUS DAN JUS', 'SUP, SOTO, DAN JUS BUTUH BLENDER'] },
  { id: 'tepung', name: 'KARUNG TEPUNG', cat: 'WADAH BAHAN', max: 1, start: 0, price: 10000, lines: ['KARUNG GONI DI MEJA RACIK', 'MENU BERTEPUNG BUTUH KARUNG INI'] },
  { id: 'sagu', name: 'KARUNG SAGU', cat: 'WADAH BAHAN', max: 1, start: 0, price: 10000, lines: ['KARUNG KECIL DI SEBELAH TEPUNG', 'MENU BERSAGU BUTUH KARUNG INI'] },
  { id: 'roti', name: 'TOPLES TEPUNG ROTI', cat: 'WADAH BAHAN', max: 1, start: 0, price: 8000, lines: ['TOPLES KACA DI MEJA RACIK', 'GORENGAN KRISPI BUTUH TOPLES INI'] },
  { id: 'pin', name: 'PENGGILING', cat: 'ALAT DAPUR', max: 1, start: 0, price: 15000, lines: ['PENGGILING ADONAN KAYU', 'MENU BERADONAN BUTUH PENGGILING'] },
];
const GEAR_START = Object.fromEntries(GEAR_ITEMS.map(it => [it.id, it.start]));
const GEAR_OLD = { plates: 9, cups: 3, nampanL: 0, cupsL: 0, bowls: 4, trays: 5, lapR: 1, lapL: 1, blender: 1, tepung: 1, sagu: 1, roti: 1, pin: 1 };
function gearNorm(gear) {
  const src = gear && typeof gear === 'object' ? gear : GEAR_OLD;
  const out = {};
  GEAR_ITEMS.forEach(it => { const n = Math.floor(Number(src[it.id])); out[it.id] = Number.isFinite(n) ? Math.max(it.start, Math.min(it.max, n)) : it.start; });
  if (!out.nampanL) out.cupsL = 0;
  return out;
}

// ---------- slot hiasan di warung depan ----------
// kind: dinding / meja / lampu / kain. small: dinding kecil, hanya muat hiasan kecil.
// Slot meja punya titik tumpu (cx, by) = tengah bawah barang.
const DECOR_SLOTS = [
  { id: 'dindingKiri', name: 'DINDING KIRI', kind: 'dinding', side: 'L', small: true, box: { x: 8, y: 20, w: 48, h: 36 } },
  { id: 'dindingKanan', name: 'DINDING KANAN', kind: 'dinding', side: 'R', box: { x: 570, y: 22, w: 56, h: 104 } },
  { id: 'lampu', name: 'LAMPU HIAS', kind: 'lampu', box: { x: 150, y: 38, w: 340, h: 50 } },
  { id: 'mejaKiri', name: 'MEJA KIRI', kind: 'meja', cx: 42, by: 260, box: { x: 18, y: 214, w: 50, h: 46 } },
  { id: 'mejaKalender', name: 'MEJA DEPAN KIRI', kind: 'meja', cx: 206, by: 209, box: { x: 180, y: 164, w: 52, h: 46 } },
  { id: 'mejaTip', name: 'MEJA DEPAN KANAN', kind: 'meja', cx: 452, by: 209, box: { x: 432, y: 150, w: 40, h: 60 } },
  { id: 'mejaTengah', name: 'MEJA TENGAH', kind: 'meja', cx: 404, by: 208, box: { x: 380, y: 170, w: 48, h: 38 } },
  { id: 'mejaKanan', name: 'MEJA KANAN', kind: 'meja', cx: 570, by: 218, box: { x: 546, y: 182, w: 48, h: 36 } },
  { id: 'pojokKanan', name: 'POJOK KANAN', kind: 'meja', labelBelow: true, cx: 618, by: 216, box: { x: 600, y: 176, w: 38, h: 40 } },
  { id: 'kain', name: 'KAIN MEJA', kind: 'kain', box: { x: 236, y: 212, w: 168, h: 52 } },
];
const DECOR_SLOT = Object.fromEntries(DECOR_SLOTS.map(sl => [sl.id, sl]));

// size (hiasan dinding): tall = poster tinggi, poster = poster/lukisan, small = muat di dinding kiri juga.
// Barang meja: w, h = kotak sentuh di sekitar titik tumpu.
const DECOR_ITEMS = [
  { id: 'posterSunset', name: 'POSTER SUN SET', kind: 'dinding', size: 'tall', poster: 3, price: 25000, lines: ['POSTER TINGGI, SENJA DI LAUT', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'posterSenja', name: 'POSTER DUSK', kind: 'dinding', size: 'poster', poster: 0, price: 20000, lines: ['POSTER KERTAS, SENJA DAN MANGKUK', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'posterKopi', name: 'PLAKAT KOPI', kind: 'dinding', size: 'poster', poster: 1, price: 20000, lines: ['PLAKAT SENG ENAMEL, KOPI JAVA', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'posterNasgor', name: 'IKLAN NASI GORENG', kind: 'dinding', size: 'poster', poster: 2, price: 20000, lines: ['IKLAN LAMA, DIGANTUNG TALI', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'lukisan', name: 'LUKISAN GUNUNG', kind: 'dinding', size: 'poster', price: 60000, lines: ['LUKISAN CAT MINYAK BERBINGKAI', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'foto', name: 'FOTO BERBINGKAI', kind: 'dinding', size: 'small', price: 30000, lines: ['FOTO LAMA WARUNG PINGGIR JALAN', 'MUAT DI DINDING KIRI DAN KANAN'] },
  { id: 'jamDinding', name: 'JAM DINDING', kind: 'dinding', size: 'small', price: 45000, lines: ['JAM BUNDAR KAYU, JARUMNYA JALAN', 'MUAT DI DINDING KIRI DAN KANAN'] },
  { id: 'kalenderDinding', name: 'KALENDER DINDING', kind: 'dinding', size: 'small', price: 12000, lines: ['KALENDER GANTUNG BERGAMBAR', 'MUAT DI DINDING KIRI DAN KANAN'] },
  { id: 'lampuUntai', name: 'LAMPU UNTAI', kind: 'lampu', price: 40000, lines: ['BOHLAM KECIL DI ATAS JENDELA', 'MENYALA HANGAT SAAT MALAM'] },
  { id: 'lampion', name: 'LAMPION KERTAS', kind: 'lampu', price: 50000, lines: ['DUA LAMPION MERAH TERGANTUNG', 'MENYALA HANGAT SAAT MALAM'] },
  { id: 'radio', name: 'RADIO TUA', kind: 'meja', w: 46, h: 32, price: 75000, lines: ['RADIO KAYU, BISA DIPUTAR', 'KETUK RADIO UNTUK GANTI LAGU'] },
  { id: 'jamMeja', name: 'JAM MEJA', kind: 'meja', w: 41, h: 54, price: 90000, lines: ['JAM BANDUL KUNINGAN', 'BERDENTANG TIAP JAM PENUH'] },
  { id: 'potKecil', name: 'POT KECIL', kind: 'meja', w: 44, h: 44, price: 15000, lines: ['TANAMAN HIJAU DI POT TANAH LIAT', 'DAUNNYA BERGOYANG KENA ANGIN'] },
  { id: 'bunga', name: 'VAS BUNGA', kind: 'meja', w: 30, h: 42, price: 25000, lines: ['SEDAP MALAM DAN MAWAR', 'DI VAS KERAMIK HIJAU'] },
  { id: 'kalenderMeja', name: 'KALENDER MEJA', kind: 'meja', w: 48, h: 42, price: 18000, lines: ['KALENDER HARIAN DI MEJA', 'KETUK UNTUK MELIHAT CATATAN HARI'] },
  { id: 'toplesTip', name: 'TOPLES TIP', kind: 'meja', w: 36, h: 58, price: 22000, lines: ['TOPLES KACA UNTUK UANG TIP', 'TANPA TOPLES, PELANGGAN TIDAK MENITIP TIP'] },
  { id: 'tisu', name: 'KOTAK TISU', kind: 'meja', w: 26, h: 20, price: 8000, lines: ['KOTAK TISU ANYAMAN ROTAN', 'UNTUK PELANGGAN DI MEJA'] },
  { id: 'kainLurik', name: 'KAIN LURIK HIJAU', kind: 'kain', style: 'lurik', price: 30000, lines: ['KAIN TENUN LURIK HIJAU LUMUT', 'ALAS BUKU RESEP DAN NAMPAN'] },
  { id: 'kainBatik', name: 'KAIN BATIK SOGAN', kind: 'kain', style: 'batik', price: 45000, lines: ['BATIK PARANG COKELAT SOGAN', 'ALAS BUKU RESEP DAN NAMPAN'] },
  { id: 'kainKotak', name: 'KAIN KOTAK MERAH', kind: 'kain', style: 'kotak', price: 25000, lines: ['KAIN KOTAK-KOTAK MERAH KREM', 'ALAS BUKU RESEP DAN NAMPAN'] },
  // koleksi baru (rak KOLEKSI BARU di ujung Toko Perabot); semua tulisan di gambarnya berbahasa Inggris
  { id: 'posterPasar', name: 'POSTER NIGHT MARKET', kind: 'dinding', size: 'poster', poster: 4, price: 25000, lines: ['CETAKAN PASAR MALAM BERLAMPU', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'posterRempah', name: 'PETA SPICE ROUTE', kind: 'dinding', size: 'poster', poster: 5, price: 35000, lines: ['PETA TUA JALUR REMPAH', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'posterBotani', name: 'GAMBAR BOTANI CABAI', kind: 'dinding', size: 'poster', poster: 6, price: 30000, lines: ['GAMBAR TANAMAN CABAI BERBINGKAI', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'posterPelabuhan', name: 'CETAK KAYU HARBOR DAWN', kind: 'dinding', size: 'poster', poster: 7, price: 30000, lines: ['GAYA CETAK KAYU, PERAHU SAAT FAJAR', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'posterTeh', name: 'GULUNGAN TEA HOUSE', kind: 'dinding', size: 'tall', poster: 8, price: 40000, lines: ['GULUNGAN TINGGI, TEKO DAN BUNGA', 'HANYA MUAT DI DINDING KANAN'] },
  { id: 'cermin', name: 'CERMIN ROTAN', kind: 'dinding', size: 'small', price: 40000, lines: ['CERMIN BULAT BERBINGKAI ROTAN', 'MUAT DI DINDING KIRI DAN KANAN'] },
  { id: 'piringHias', name: 'PIRING HIAS', kind: 'dinding', size: 'small', price: 35000, lines: ['TIGA PIRING KERAMIK BIRU PUTIH', 'MUAT DI DINDING KIRI DAN KANAN'] },
  { id: 'papanKapur', name: 'PAPAN KAPUR', kind: 'dinding', size: 'small', price: 20000, lines: ['PAPAN TULIS KECIL MENU HARI INI', 'MUAT DI DINDING KIRI DAN KANAN'] },
  { id: 'bonsai', name: 'BONSAI', kind: 'meja', w: 44, h: 40, price: 85000, lines: ['POHON KECIL DI POT DANGKAL', 'DIRAWAT BERTAHUN-TAHUN'] },
  { id: 'setTeh', name: 'SET TEKO TEH', kind: 'meja', w: 46, h: 26, price: 55000, lines: ['TEKO TANAH LIAT DAN DUA CANGKIR', 'DI ATAS BAKI KAYU'] },
  { id: 'lentera', name: 'LENTERA LILIN', kind: 'meja', w: 22, h: 36, price: 45000, lines: ['LENTERA KUNINGAN BERLILIN', 'NYALANYA BERGOYANG SAAT MALAM'] },
  { id: 'tumpukanBuku', name: 'TUMPUKAN BUKU', kind: 'meja', w: 38, h: 24, price: 25000, lines: ['BUKU MASAK LAMA DAN KACAMATA', 'PAJANGAN, BUKAN BUKU RESEP'] },
  { id: 'kendi', name: 'KENDI TANAH LIAT', kind: 'meja', w: 30, h: 34, price: 30000, lines: ['KENDI AIR GERABAH KLASIK', 'AIRNYA TETAP SEJUK'] },
  { id: 'lampuRotan', name: 'LAMPU ROTAN', kind: 'lampu', price: 65000, lines: ['DUA KAP ROTAN ANYAM TERGANTUNG', 'MENYALA HANGAT SAAT MALAM'] },
];
const DECOR_BY_ID = Object.fromEntries(DECOR_ITEMS.map(it => [it.id, it]));
// Save lama: warung sudah berisi poster, radio, pot, jam meja, dan kain lurik.
const DECOR_OLD = { own: ['posterSunset', 'radio', 'potKecil', 'jamMeja', 'kainLurik', 'kalenderMeja', 'toplesTip'], slots: { dindingKanan: 'posterSunset', mejaKanan: 'radio', pojokKanan: 'potKecil', mejaKiri: 'jamMeja', kain: 'kainLurik', mejaKalender: 'kalenderMeja', mejaTip: 'toplesTip' } };
const decorFits = (item, slot) => !!item && !!slot && item.kind === slot.kind && !(slot.small && item.size !== 'small');
function decorNorm(d) {
  const src = d && typeof d === 'object' ? d : DECOR_OLD;
  const own = [...new Set((Array.isArray(src.own) ? src.own : []).filter(id => DECOR_BY_ID[id]))];
  const slots = {}, used = new Set();
  DECOR_SLOTS.forEach(sl => {
    const id = src.slots && src.slots[sl.id];
    if (own.includes(id) && !used.has(id) && decorFits(DECOR_BY_ID[id], sl)) { slots[sl.id] = id; used.add(id); }
  });
  return { own, slots };
}
const decorSlotOf = (decor, id) => { if (!decor) return null; const k = Object.keys(decor.slots).find(sl => decor.slots[sl] === id); return k ? DECOR_SLOT[k] : null; };

const DecorArt = (() => {
  const VP = { x: 320, y: 120, k: 242 };
  // Posisi bidang dinding per ukuran hiasan (sama dengan perspektif poster di src/poster.js).
  const WALL_POS = {
    R: { tall: { xa: 576, xb: 622, hTop: -79, hBot: 3 }, poster: { xa: 570, xb: 624, hTop: -52, hBot: 3 }, small: { xa: 583, xb: 615, hTop: -55, hBot: -27 } },
    L: { small: { xa: 14, xb: 50, hTop: -76, hBot: -53 } },
  };
  const ink = '#1c1214';
  const dep = x => VP.k / Math.abs(x - VP.x);
  const colY = (x, h) => VP.y + h * Math.abs(x - VP.x) / VP.k;
  const uOf = (x, p) => { const d0 = dep(p.xa), d1 = dep(p.xb); return (d0 - dep(x)) / (d0 - d1); };
  function screenPt(u, v, p) {
    const d0 = dep(p.xa), d1 = dep(p.xb), d = d0 - u * (d0 - d1), x = p.xa < VP.x ? VP.x - VP.k / d : VP.x + VP.k / d;
    return [x, colY(x, p.hTop) + v * (colY(x, p.hBot) - colY(x, p.hTop))];
  }
  // Gambar datar diproyeksikan ke dinding samping (sampel 3x3 per piksel layar), bayangan jatuh ke kanan-bawah.
  function project(g, src, p, mount) {
    const SW = src.width, SH = src.height, sd = src.getContext('2d').getImageData(0, 0, SW, SH).data;
    for (let x = p.xa; x < p.xb; x++) { g.globalAlpha = 0.28; px(g, x + 2, Math.round(colY(x, p.hTop)) + 2, 1, Math.round(colY(x, p.hBot) - colY(x, p.hTop)), '#160f18'); }
    g.globalAlpha = 1;
    for (let x = p.xa; x < p.xb; x++) {
      const yt = colY(x, p.hTop), yb = colY(x, p.hBot), uL = uOf(x, p), uR = uOf(x + 1, p);
      for (let y = Math.floor(yt); y < Math.ceil(yb); y++) {
        const v0 = Math.max(0, (y - yt) / (yb - yt)), v1 = Math.min(1, (y + 1 - yt) / (yb - yt));
        if (v1 <= v0) continue;
        let r = 0, gg = 0, b = 0, n = 0;
        for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
          const u = Math.min(0.9999, Math.max(0, uL + (uR - uL) * (sx + 0.5) / 3)), v = Math.min(0.9999, v0 + (v1 - v0) * (sy + 0.5) / 3);
          const o = ((Math.floor(v * SH)) * SW + Math.floor(u * SW)) * 4;
          if (sd[o + 3] < 128) continue; r += sd[o]; gg += sd[o + 1]; b += sd[o + 2]; n++;
        }
        if (n >= 5) { g.globalAlpha = Math.min(1, Math.min(y + 1, yb) - Math.max(y, yt)); g.fillStyle = `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})`; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; }
      }
    }
    const at = (u, v) => screenPt(u / SW, v / SH, p).map(Math.round);
    if (mount === 'pins') [[4, 2], [SW - 5, 2]].forEach(([u, v]) => { const [x, y] = at(u, v); px(g, x, y + 1, 2, 1, '#3a1315'); px(g, x, y - 1, 2, 2, '#d8574a'); px(g, x, y - 1, 1, 1, '#f6a08a'); });
    if (mount === 'nail' || mount === 'string') {
      const [x0, y0] = at(SW / 2, 0), [xa, ya] = at(SW * 0.2, 2), [xb, yb] = at(SW * 0.8, 2), top = y0 - (mount === 'string' ? 6 : 4);
      px(g, x0, top - 1, 2, 2, '#2a2018'); px(g, x0, top - 1, 1, 1, '#9a8a6a');
      for (let t = 0; t <= 1; t += 0.07) { px(g, Math.round(x0 + (xa - x0) * t), Math.round(top + (ya - top) * t), 1, 1, '#4a3a2c'); px(g, Math.round(x0 + (xb - x0) * t), Math.round(top + (yb - top) * t), 1, 1, '#4a3a2c'); }
    }
  }

  // ---------- gambar datar hiasan dinding ----------
  const flatCache = {};
  function mk(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); paint(q); return c; }
  const lerpHex = (a, b, t) => { const p = i => [1, 3, 5].map(k => parseInt(i.slice(k, k + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dither = (x, y) => BAYER[y & 3][x & 3] / 16;
  function grad(q, x, y, w, h, stops) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const t = j / Math.max(1, h - 1) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(t)), f = t - k;
      px(q, x + i, y + j, 1, 1, f > dither(i, j) ? stops[k + 1] : stops[k]);
    }
  }
  // Bingkai kayu: sisi atas/kiri terang, bawah/kanan gelap.
  function frameBox(q, x, y, w, h, t, wood) {
    px(q, x, y, w, h, wood[0]);
    for (let i = 0; i < t; i++) {
      px(q, x + i, y + i, w - i * 2, 1, wood[3 - Math.min(1, i)]); px(q, x + i, y + i, 1, h - i * 2, wood[3 - Math.min(1, i)]);
      px(q, x + i, y + h - 1 - i, w - i * 2, 1, wood[1]); px(q, x + w - 1 - i, y + i, 1, h - i * 2, wood[1]);
    }
    px(q, x, y, w, 1, ink); px(q, x, y + h - 1, w, 1, ink); px(q, x, y, 1, h, ink); px(q, x + w - 1, y, 1, h, ink);
  }
  const WALNUT = ['#2a1a12', '#4a2e1e', '#6b4630', '#8e6442'];
  const GILT = ['#4a3410', '#8a6a28', '#c9a24a', '#ecd58a'];
  function paintLukisan(q) {
    const W = 50, H = 64;
    frameBox(q, 0, 0, W, H, 4, GILT);
    for (let i = 4; i < W - 4; i += 3) { px(q, i, 1, 1, 1, '#f6e6a8'); px(q, i + 1, H - 2, 1, 1, '#6a5018'); }
    px(q, 4, 4, W - 8, H - 8, '#2a1a12');
    const cx0 = 5, cy0 = 5, cw = W - 10, ch = H - 10;
    grad(q, cx0, cy0, cw, 30, ['#3c3a6a', '#7a4a72', '#c8645a', '#e8955a', '#f6c47a']);
    // matahari tenggelam di balik gunung
    ell(q, cx0 + 26, cy0 + 27, 5, 5, '#fbe0a0'); ell(q, cx0 + 26, cy0 + 27, 3, 3, '#fff2c8');
    // gunung berlapis
    const ridge = (base, amp, phase, col, dark) => { for (let i = 0; i < cw; i++) { const yy = Math.round(base - amp * Math.max(0, 1 - Math.abs(i - phase) / (cw * 0.42)) - Math.sin(i * 0.7) * 0.8); px(q, cx0 + i, cy0 + yy, 1, ch - yy, col); if (dark && (i % 3 === 0)) px(q, cx0 + i, cy0 + yy + 2, 1, 2, dark); } };
    ridge(31, 15, 14, '#5a4a6a', '#4a3c5a');
    ridge(34, 9, 30, '#3e3a52', null);
    // sawah bertingkat, garis pematang memantulkan langit
    for (let j = 0; j < 20; j++) {
      const yy = cy0 + 34 + j, row = Math.floor(j / 4), shade = ['#4a5a3a', '#55683f', '#607446', '#6a7e4a', '#738a50'][row];
      px(q, cx0, yy, cw, 1, shade);
      if (j % 4 === 3) for (let i = 0; i < cw; i++) if ((i + row * 3) % 5) px(q, cx0 + i, yy, 1, 1, i % 7 < 3 ? '#e8955a' : '#c8b07a');
    }
    // pohon kelapa dan gubuk kecil
    curve(q, cx0 + 8, cy0 + 50, cx0 + 6, cy0 + 40, cx0 + 9, cy0 + 31, '#2a2a22', 1);
    [[-5, 2], [5, 1], [-3, -2], [4, -3], [0, -4]].forEach(([a, b]) => curve(q, cx0 + 9, cy0 + 31, cx0 + 9 + a * 0.6, cy0 + 30 + b, cx0 + 9 + a, cy0 + 33 + b * 0.3, '#22281e', 1));
    poly(q, [[cx0 + 30, cy0 + 44], [cx0 + 35, cy0 + 40], [cx0 + 40, cy0 + 44]], '#3a2820'); px(q, cx0 + 31, cy0 + 44, 8, 4, '#6a4a30'); px(q, cx0 + 34, cy0 + 45, 2, 3, '#f6c47a');
    // sapuan kuas: titik terang acak
    for (let i = 0; i < 40; i++) { const x = cx0 + Math.floor(noise(i, 3) * cw), y = cy0 + Math.floor(noise(3, i) * ch); px(q, x, y, 1, 1, y < cy0 + 30 ? 'rgba(255,230,200,.25)' : 'rgba(20,30,10,.25)'); }
    // plakat nama kecil di bingkai bawah
    px(q, W / 2 - 6, H - 4, 12, 3, '#3a2a10'); px(q, W / 2 - 5, H - 4, 10, 2, '#d8b860');
  }
  function paintFoto(q) {
    const W = 34, H = 28;
    frameBox(q, 0, 0, W, H, 3, WALNUT);
    px(q, 3, 3, W - 6, H - 6, '#e9dfc6'); px(q, 3, 3, W - 6, 1, '#cdbf9e');
    const x0 = 5, y0 = 5, w = W - 10, h = H - 10;
    grad(q, x0, y0, w, h, ['#d8c39a', '#c4a676', '#a8865a', '#7e5f3e']);
    // foto sepia: warung dengan tenda, dua orang di depannya
    px(q, x0 + 2, y0 + 5, w - 4, h - 5, '#6a4e32');
    for (let i = 0; i < w - 2; i++) px(q, x0 + 1 + i, y0 + 3 + (i % 4 < 2 ? 0 : 1), 1, 2, i % 4 < 2 ? '#efe0be' : '#8a6a46');
    px(q, x0 + 4, y0 + 7, 7, 4, '#3a2a1c'); px(q, x0 + 14, y0 + 7, 6, 5, '#c9b088');
    [[x0 + 7, '#2a1c12'], [x0 + 18, '#3a2a1c']].forEach(([x, c]) => { ell(q, x, y0 + 9, 1, 1, '#e8d4a8'); px(q, x - 1, y0 + 10, 3, 6, c); });
    px(q, x0, y0 + h - 2, w, 2, '#5a412a');
    // sudut foto agak pudar
    [[x0, y0], [x0 + w - 1, y0], [x0, y0 + h - 1], [x0 + w - 1, y0 + h - 1]].forEach(([x, y]) => px(q, x, y, 1, 1, '#efe4c8'));
  }
  function paintJamDinding(q) {
    const S = 32, c = 15.5;
    ell(q, c, c, 15, 15, ink); ell(q, c, c, 14, 14, '#5f3d2c'); ell(q, c - 1, c - 1, 13, 13, '#8e6442'); ell(q, c, c, 12, 12, '#3a2418');
    ell(q, c, c, 11, 11, '#efe4c6'); ell(q, c + 1, c + 1, 10, 10, '#e2d4b0'); ell(q, c, c, 10, 10, '#f4ead0');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 3 ? 8.6 : 8.2, x = Math.round(c + Math.cos(a) * r), y = Math.round(c + Math.sin(a) * r); px(q, x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 3 ? '#6a5a48' : '#2a1c14'); }
    px(q, 12, 20, 8, 1, '#a8987a');
    void S;
  }
  function paintKalenderDinding(q) {
    const W = 26, H = 36;
    px(q, 0, 2, W, H - 2, '#3a2c24'); px(q, 1, 3, W - 2, H - 4, '#f2ead6');
    px(q, 1, 3, W - 2, 2, '#2a2420');
    for (let i = 3; i < W - 3; i += 3) px(q, i, 1, 1, 4, '#8a8478');
    // gambar pemandangan di setengah atas
    grad(q, 3, 6, W - 6, 13, ['#8ab0c8', '#b8cccc', '#e8d8b0']);
    poly(q, [[3, 18], [10, 9], [15, 14], [19, 11], [23, 18]], '#4a6a5a'); poly(q, [[8, 11], [10, 9], [12, 11]], '#e8eef0');
    px(q, 3, 17, W - 6, 2, '#5a7a4a');
    // bulan: pita merah + kisi tanggal
    px(q, 3, 20, W - 6, 3, '#b8382c'); px(q, 3, 20, W - 6, 1, '#d8574a');
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) px(q, 4 + k * 3, 25 + r * 3, 2, 1, k === 6 ? '#c8463a' : '#5a4e44');
    px(q, 1, H - 2, W - 2, 1, '#d8ccb0');
  }
  function paintCermin(q) {
    const c = 15.5;
    for (let i = 0; i < 40; i++) {                                                     // jari-jari rotan seperti matahari
      const a = i / 40 * Math.PI * 2, col = i % 2 ? RAMP.rattan[2] : RAMP.rattan[4];
      for (let r = 10; r <= (i % 2 ? 14 : 15.4); r += 0.5) px(q, Math.round(c + Math.cos(a) * r), Math.round(c + Math.sin(a) * r), 1, 1, r > 14 ? RAMP.rattan[1] : col);
    }
    ell(q, c, c, 10, 10, RAMP.rattan[0]); ell(q, c, c, 9, 9, RAMP.rattan[3]);
    for (let j = -8; j <= 8; j++) {                                                    // kaca: biru muda ke perak, kilau miring
      const half = Math.round(8 * Math.sqrt(1 - (j / 8.4) ** 2));
      for (let i = -half; i <= half; i++) { const v = (j + 8) / 16; px(q, Math.round(c) + i, Math.round(c) + j, 1, 1, (i - j) % 7 === 0 && i < 3 ? '#f2f8f8' : v + dither(i + 8, j + 8) * 0.25 > 0.6 ? '#9ab4bc' : '#c8dade'); }
    }
    ell(q, c + 3, c + 3, 2, 1, '#e8c890');
  }
  function paintPiringHias(q) {
    const plate = (x, y, r) => {
      ell(q, x, y, r, r, '#1e2c48'); ell(q, x, y, r - 1, r - 1, '#f4f2ea'); ell(q, x, y, r - 2, r - 2, '#3a5a9a'); ell(q, x, y, r - 3, r - 3, '#f4f2ea');
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; px(q, Math.round(x + Math.cos(a) * (r - 1)), Math.round(y + Math.sin(a) * (r - 1)), 1, 1, '#2a4a8a'); }
      [[0, -2], [2, 0], [0, 2], [-2, 0]].forEach(([a, b]) => px(q, x + a, y + b, 1, 1, '#4a6aa8')); ell(q, x, y, 1, 1, '#2a4a8a');
      px(q, x - Math.round(r * 0.5), y - Math.round(r * 0.6), 2, 1, '#ffffff');
    };
    plate(18, 9, 8); plate(9, 21, 7); plate(27, 21, 7);
  }
  function paintPapanKapur(q) {
    const W = 30, H = 34;
    frameBox(q, 0, 0, W, H, 2, WALNUT);
    px(q, 2, 2, W - 4, H - 4, '#26302c');
    for (let i = 0; i < 40; i++) px(q, 3 + Math.floor(noise(i, 9) * (W - 6)), 3 + Math.floor(noise(9, i) * (H - 6)), 1, 1, '#34403a');
    txtRaw(q, 'TODAY', Math.round(W / 2 - textWRaw('TODAY') / 2), 5, '#ece8dc');
    px(q, 6, 11, W - 12, 1, '#a8b0a8');
    // gambar kapur: mangkuk beruap
    px(q, 9, 19, 12, 1, '#ece8dc'); for (let i = 0; i < 3; i++) { px(q, 10 + i, 20 + i, 1, 1, '#ece8dc'); px(q, 19 - i, 20 + i, 1, 1, '#ece8dc'); } px(q, 13, 23, 4, 1, '#ece8dc');
    [12, 15, 18].forEach((x, k) => { for (let j = 0; j < 4; j++) px(q, x + (j % 2 ? 1 : 0), 17 - j - k % 2, 1, 1, '#c8ccc4'); });
    // baris tulisan kapur (coretan)
    [[6, 26, 14], [6, 29, 10], [18, 29, 6]].forEach(([x, y, w]) => { for (let i = 0; i < w; i++) if ((i * 7) % 5) px(q, x + i, y + ((i % 3) ? 0 : -1), 1, 1, '#b8bcb4'); });
  }
  function flat(item) {
    if (flatCache[item.id]) return flatCache[item.id];
    let c;
    if (Number.isInteger(item.poster)) c = WallPoster.flat(item.poster);
    else if (item.id === 'lukisan') c = mk(50, 64, paintLukisan);
    else if (item.id === 'foto') c = mk(34, 28, paintFoto);
    else if (item.id === 'jamDinding') c = mk(32, 32, paintJamDinding);
    else if (item.id === 'kalenderDinding') c = mk(26, 36, paintKalenderDinding);
    else if (item.id === 'cermin') c = mk(32, 32, paintCermin);
    else if (item.id === 'piringHias') c = mk(36, 30, paintPiringHias);
    else if (item.id === 'papanKapur') c = mk(30, 34, paintPapanKapur);
    return (flatCache[item.id] = c);
  }
  const mountOf = item => (Number.isInteger(item.poster) ? WallPoster.DESIGNS[item.poster].mount : item.id === 'lukisan' ? 'string' : item.id === 'kalenderDinding' || item.id === 'foto' || item.id === 'cermin' || item.id === 'papanKapur' ? 'nail' : 'none');
  const wallPos = (slot, item) => { const set = WALL_POS[slot.side]; return set[item.size] || set.small; };

  // ---------- barang meja (titik tumpu cx, by) ----------
  function paintRadio(g, cx, by) {
    g.save(); g.translate(cx - 570, by - 218);
    shadow(g, 570, 218, 24, 3);
    px(g, 548, 188, 44, 29, '#4e3126'); px(g, 548, 188, 44, 2, '#82593c'); px(g, 552, 193, 21, 19, '#2c1d1b');
    for (let y = 194; y < 211; y += 2) px(g, 553, y, 19, 1, '#524036');
    ell(g, 582, 199, 4, 4, '#c3ac8a'); ell(g, 582, 209, 2, 2, '#82593c'); px(g, 557, 166, 1, 22, '#2f2c36');
    px(g, 548, 215, 44, 2, '#2c1d1b'); px(g, 550, 217, 3, 1, '#2c1d1b'); px(g, 587, 217, 3, 1, '#2c1d1b');
    g.restore();
  }
  function paintPotKecil(g, cx, by) {
    g.save(); g.translate(cx - 500, by - 174);
    shadow(g, 500, 176, 15, 3);
    cyl(g, 500, 156, 13, 4, 18, RAMP.clay, '#3a2a24');
    px(g, 488, 160, 25, 2, '#b9734e'); px(g, 488, 162, 25, 1, '#6e3f30');
    [[-12, -10, 'leaf'], [-3, -23, 'dark'], [8, -18, 'leaf'], [15, -6, 'dark'], [-20, 1, 'dark'], [21, 5, 'leaf']].forEach(([a, b, t]) => {
      curve(g, 500, 156, 500 + a * 0.4, 156 + b, 500 + a, 156 + b * 0.4, '#34493a');
      ell(g, 500 + a, 154 + b * 0.5, 5, 3, t === 'leaf' ? '#5d7a56' : '#34493a');
      px(g, 499 + a, 152 + b * 0.5, 3, 1, t === 'leaf' ? '#88a374' : '#456048');
    });
    g.restore();
  }
  function paintBunga(g, cx, by) {
    shadow(g, cx, by, 9, 2);
    // vas keramik seladon, leher ramping
    const VAS = ['#2e4a42', '#3f6458', '#5a8270', '#7fa48e', '#b4d0bc'];
    for (let j = 0; j < 18; j++) {
      const y = by - 18 + j, half = Math.round(j < 5 ? 3 : 3 + Math.sin((j - 5) / 13 * Math.PI) * 4.5);
      for (let i = -half; i <= half; i++) px(g, cx + i, y, 1, 1, pick(VAS, 0.7 - i / (half + 1) * 0.45));
      px(g, cx - half - 1, y, 1, 1, ink); px(g, cx + half + 1, y, 1, 1, ink);
    }
    px(g, cx - 4, by - 19, 9, 2, '#1e2e2a'); px(g, cx - 3, by - 19, 7, 1, '#7fa48e');
    px(g, cx - 6, by - 9, 13, 1, '#d8e4d4'); px(g, cx - 5, by - 8, 11, 1, '#2e4a42');
    px(g, cx - 6, by, 13, 1, ink);
    // tangkai dan daun
    const tip = [[-9, -36], [-3, -40], [4, -38], [10, -33], [-12, -28], [13, -26]];
    tip.forEach(([a, b], i) => curve(g, cx + (i % 3) - 1, by - 19, cx + a * 0.3, by - 26, cx + a, by + b + 4, i % 2 ? '#3f5e3a' : '#4e6e42'));
    [[-7, -27, 1], [8, -25, -1], [-2, -30, 1]].forEach(([a, b, d]) => { ell(g, cx + a, by + b, 3, 1, '#4e6e42'); px(g, cx + a - d, by + b - 1, 2, 1, '#6a8a56'); });
    // sedap malam: tangkai kuncup putih bertumpuk
    [[-3, -41], [4, -39], [-9, -37]].forEach(([a, b]) => { for (let k = 0; k < 5; k++) { const xx = cx + a + (k % 2 ? 1 : -1), yy = by + b + k * 3; ell(g, xx, yy, 2, 1, '#b8b098'); ell(g, xx, yy - 1, 2, 1, k ? '#f6f0e0' : '#e8e0c4'); px(g, xx - 1, yy - 1, 1, 1, '#ffffff'); } });
    // mawar merah: kelopak berlapis
    [[10, -33], [-12, -28], [13, -25]].forEach(([a, b], i) => {
      const x = cx + a, y = by + b;
      ell(g, x, y, 4, 3, '#5a1418'); ell(g, x, y - 1, 3, 3, i === 1 ? '#a02c34' : '#b4343c'); ell(g, x - 1, y - 2, 2, 1, '#d4505a');
      px(g, x - 1, y - 1, 3, 1, '#7a1c22'); px(g, x, y - 2, 1, 2, '#e07078'); px(g, x + 2, y, 1, 1, '#7a1c22');
    });
  }
  function paintTisu(g, cx, by) {
    shadow(g, cx, by, 13, 2);
    const x0 = cx - 12, y0 = by - 11, w = 24, h = 11;
    px(g, x0 - 1, y0 - 1, w + 2, h + 2, '#2a1a10');
    // anyaman rotan: kotak-kotak terang gelap
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(g, x0 + i, y0 + j, 1, 1, ((i >> 1) + (j >> 1)) % 2 ? '#a8783e' : '#c8985a');
    px(g, x0, y0, w, 2, '#8a5e2e'); px(g, x0, y0, w, 1, '#d8ac6a');
    px(g, x0, y0 + h - 1, w, 1, '#6a4422');
    // tisu menyembul
    ell(g, cx, y0 - 3, 6, 3, '#d8d4cc'); ell(g, cx - 1, y0 - 4, 5, 3, '#f6f4ee'); px(g, cx - 3, y0 - 7, 3, 2, '#ffffff'); px(g, cx + 1, y0 - 5, 3, 1, '#e4e0d8');
  }
  function paintBonsai(g, cx, by) {
    shadow(g, cx, by, 15, 2);
    px(g, cx - 14, by - 8, 28, 7, ink);                                                // pot glasir biru kelabu
    for (let i = 0; i < 26; i++) px(g, cx - 13 + i, by - 7, 1, 5, pick(['#2e3c4a', '#3a4a5a', '#4e6070', '#6a7e8e'], 0.8 - i / 30));
    px(g, cx - 13, by - 7, 26, 1, '#8a9eac'); px(g, cx - 11, by - 1, 3, 1, ink); px(g, cx + 8, by - 1, 3, 1, ink);
    px(g, cx - 12, by - 8, 24, 1, '#3a2a20'); [[-9, '#5d7a56'], [-4, '#456048'], [6, '#5d7a56']].forEach(([a, c]) => px(g, cx + a, by - 9, 3, 1, c));
    curve(g, cx - 1, by - 8, cx - 11, by - 16, cx - 2, by - 24, '#3a2a1e', 3);         // batang meliuk
    curve(g, cx - 2, by - 24, cx + 7, by - 28, cx + 2, by - 33, '#3a2a1e', 2);
    curve(g, cx - 1, by - 9, cx - 10, by - 16, cx - 2, by - 23, '#7a5a40', 1);
    curve(g, cx - 5, by - 18, cx - 10, by - 20, cx - 13, by - 21, '#3a2a1e', 1); curve(g, cx, by - 27, cx + 6, by - 25, cx + 10, by - 27, '#3a2a1e', 1);
    const pad = (x, y, rx, ry) => { ell(g, x, y + 1, rx, ry, '#24382a'); ell(g, x, y, rx, ry, '#3e5e42'); ell(g, x - 1, y - 1, rx - 2, ry - 1, '#56784e'); for (let i = -rx + 2; i < rx - 1; i += 3) px(g, x + i, y - ry + 1, 1, 1, '#7d9868'); };
    pad(cx - 12, by - 22, 7, 3); pad(cx + 10, by - 28, 7, 3); pad(cx + 1, by - 35, 9, 4);
  }
  function paintSetTeh(g, cx, by) {
    shadow(g, cx, by, 21, 2);
    px(g, cx - 21, by - 4, 42, 4, ink); px(g, cx - 20, by - 4, 40, 3, '#8e6442'); px(g, cx - 20, by - 4, 40, 1, '#b48a60');   // baki kayu
    const tx = cx - 7, ty = by - 11;
    ell(g, tx, ty, 8, 6, '#3a1c14'); ell(g, tx, ty, 7, 5, '#7a3e28'); ell(g, tx - 2, ty - 2, 3, 2, '#a85e40'); px(g, tx - 4, ty - 3, 2, 1, '#d08a68');
    px(g, tx - 4, ty - 6, 9, 1, '#3a1c14'); px(g, tx - 3, ty - 7, 7, 1, '#7a3e28'); px(g, tx - 1, ty - 9, 3, 2, '#3a1c14'); px(g, tx, ty - 9, 1, 1, '#a85e40');
    curve(g, tx + 7, ty, tx + 10, ty - 1, tx + 11, ty - 5, '#5a2e20', 2);
    curve(g, tx - 7, ty - 3, tx - 12, ty, tx - 7, ty + 3, '#3a1c14', 1);
    [cx + 7, cx + 15].forEach(x => {
      px(g, x - 3, by - 9, 7, 5, ink); px(g, x - 2, by - 9, 5, 4, '#7fa48e'); px(g, x - 2, by - 9, 5, 1, '#b4d0bc'); px(g, x - 1, by - 8, 3, 1, '#9a5a2e'); px(g, x + 1, by - 8, 1, 3, '#5a8270');
      g.globalAlpha = 0.5; px(g, x, by - 12, 1, 2, '#fff3d6'); px(g, x - 1, by - 14, 1, 2, '#fff3d6'); g.globalAlpha = 1;
    });
  }
  function paintLentera(g, cx, by) {
    shadow(g, cx, by, 8, 2);
    px(g, cx - 7, by - 3, 14, 3, ink); px(g, cx - 6, by - 3, 12, 2, '#b8902e'); px(g, cx - 6, by - 3, 12, 1, '#ecd58a');
    px(g, cx - 6, by - 22, 12, 19, ink); px(g, cx - 5, by - 21, 10, 18, '#2c2420');                  // ruang kaca
    px(g, cx - 3, by - 12, 6, 9, '#efe6d0'); px(g, cx - 3, by - 12, 6, 1, '#fff8e8'); px(g, cx + 2, by - 11, 1, 3, '#d8ccb0');   // lilin
    px(g, cx, by - 15, 1, 3, '#ffd06a'); px(g, cx, by - 14, 1, 1, '#fff6d0');
    g.globalAlpha = 0.35; px(g, cx - 4, by - 20, 1, 16, '#f0e6c8'); px(g, cx + 3, by - 20, 1, 16, '#f0e6c8'); g.globalAlpha = 1;
    [cx - 6, cx + 5].forEach(x => { px(g, x, by - 22, 1, 19, '#8a6a28'); });
    px(g, cx - 7, by - 23, 14, 2, '#8a6a28'); px(g, cx - 7, by - 23, 14, 1, '#d8b860');
    poly(g, [[cx - 7, by - 23], [cx, by - 30], [cx + 7, by - 23]], '#8a6a28'); poly(g, [[cx - 4, by - 24], [cx, by - 28], [cx, by - 24]], '#c9a24a');
    ell(g, cx, by - 32, 2, 2, ink); px(g, cx, by - 32, 1, 1, '#2c2420');
  }
  function paintTumpukanBuku(g, cx, by) {
    shadow(g, cx, by, 18, 2);
    const book = (x, y, w, h, cover, band) => {
      px(g, x, y, w, h, ink); px(g, x + 1, y + 1, w - 2, h - 2, cover); px(g, x + 1, y + 1, w - 2, 1, mixLight(cover));
      px(g, x + w - 4, y + 1, 3, h - 2, '#efe6d0'); for (let j = y + 2; j < y + h - 1; j += 2) px(g, x + w - 4, j, 3, 1, '#d8ccb0');
      px(g, x + 4, y + 1, 1, h - 2, band); px(g, x + 7, y + 1, 1, h - 2, band);
    };
    book(cx - 18, by - 6, 35, 6, '#6a2a24', '#c9a24a'); book(cx - 15, by - 11, 31, 5, '#2e4a42', '#c9a24a'); book(cx - 17, by - 16, 33, 5, '#8a6a2a', '#3a2418');
    // kacamata baca di atas tumpukan
    [cx - 6, cx + 3].forEach(x => { ell(g, x, by - 19, 3, 2, ink); ell(g, x, by - 19, 2, 1, '#b8c8cc'); px(g, x - 1, by - 20, 1, 1, '#ffffff'); });
    px(g, cx - 3, by - 20, 3, 1, ink); px(g, cx - 10, by - 20, 2, 1, ink); px(g, cx + 6, by - 20, 4, 1, ink);
  }
  function paintKendi(g, cx, by) {
    shadow(g, cx, by, 11, 2);
    px(g, cx - 5, by - 2, 10, 2, '#4a2a25');
    ell(g, cx, by - 10, 10, 8, '#4a2a25'); ell(g, cx, by - 10, 9, 7, '#6e3f30'); ell(g, cx - 1, by - 11, 7, 5, '#94563c'); ell(g, cx - 3, by - 13, 3, 2, '#b9734e'); px(g, cx - 4, by - 14, 2, 1, '#d69868');
    px(g, cx - 8, by - 10, 17, 1, '#4a2a25'); for (let i = -7; i <= 7; i += 3) px(g, cx + i, by - 11, 1, 1, '#e8c8a0');
    px(g, cx - 3, by - 25, 6, 8, '#4a2a25'); px(g, cx - 2, by - 25, 4, 8, '#94563c'); px(g, cx - 2, by - 25, 1, 8, '#b9734e');   // leher
    px(g, cx - 4, by - 27, 8, 2, '#4a2a25'); px(g, cx - 3, by - 27, 6, 1, '#b9734e');
    curve(g, cx + 7, by - 12, cx + 11, by - 15, cx + 13, by - 19, '#6e3f30', 3); px(g, cx + 12, by - 21, 3, 2, '#94563c'); px(g, cx + 13, by - 21, 1, 1, '#2a1612');   // cerat
  }
  const mixLight = c => { const v = [1, 3, 5].map(i => Math.min(255, parseInt(c.slice(i, i + 2), 16) + 40)); return 'rgb(' + v.join(',') + ')'; };
  const COUNTER_PAINT = { radio: paintRadio, potKecil: paintPotKecil, bunga: paintBunga, tisu: paintTisu, bonsai: paintBonsai, setTeh: paintSetTeh, lentera: paintLentera, tumpukanBuku: paintTumpukanBuku, kendi: paintKendi };

  // ---------- lampu hias ----------
  const UNTAI_HOOKS = [100, 188, 276, 364, 452, 540];
  function untaiBulbs() {
    const out = [];
    for (let k = 0; k < UNTAI_HOOKS.length - 1; k++) {
      const a = UNTAI_HOOKS[k], b = UNTAI_HOOKS[k + 1];
      for (let i = 1; i < 6; i++) { const t = i / 6, x = Math.round(a + (b - a) * t), y = Math.round(44 + Math.sin(t * Math.PI) * 9); out.push([x, y + 2]); }
    }
    return out;
  }
  const BULBS = untaiBulbs();
  function paintUntai(g) {
    for (let k = 0; k < UNTAI_HOOKS.length - 1; k++) {
      const a = UNTAI_HOOKS[k], b = UNTAI_HOOKS[k + 1];
      for (let x = a; x <= b; x++) { const t = (x - a) / (b - a); px(g, x, Math.round(44 + Math.sin(t * Math.PI) * 9), 1, 1, '#2a2420'); }
      px(g, a - 1, 42, 3, 3, '#3a3028'); px(g, a, 42, 1, 1, '#8a7a60');
    }
    px(g, UNTAI_HOOKS[UNTAI_HOOKS.length - 1] - 1, 42, 3, 3, '#3a3028');
    BULBS.forEach(([x, y], i) => { px(g, x, y - 1, 1, 1, '#4a4038'); px(g, x - 1, y, 3, 3, '#7a6a48'); px(g, x, y, 1, 3, i % 3 === 1 ? '#e8c890' : '#f0dca8'); px(g, x - 1, y + 3, 3, 1, '#6a5a3a'); });
  }
  const LAMPION_AT = [[166, 70], [474, 70]];
  function paintLampion(g, list = LAMPION_AT) {
    list.forEach(([x, y], n) => {
      px(g, x, 36, 1, y - 47, '#241c18');
      px(g, x - 4, y - 14, 9, 3, '#2a1c10'); px(g, x - 3, y - 14, 7, 2, '#c9a24a'); px(g, x - 3, y - 14, 7, 1, '#ecd58a');
      // badan kertas merah dengan rusuk bambu
      for (let j = -10; j <= 10; j++) {
        const half = Math.round(11 * Math.sqrt(1 - (j / 11.5) ** 2));
        for (let i = -half; i <= half; i++) {
          const rib = (i + 13) % 5 === 0, v = 0.62 - i / (half + 1) * 0.35 - Math.abs(j) / 30;
          px(g, x + i, y + j, 1, 1, rib ? '#7a1a16' : pick(['#6a1612', '#8f2219', '#b0301f', '#c94a2c', '#de6a3c'], v));
        }
        px(g, x - half - 1, y + j, 1, 1, '#3a0c0a'); px(g, x + half + 1, y + j, 1, 1, '#3a0c0a');
      }
      [-5, 0, 5].forEach(j => px(g, x - 9, y + j, 19, 1, 'rgba(60,10,8,.35)'));
      // medali emas bermotif bunga di tengah
      ell(g, x, y, 4, 4, '#7a1a16'); ell(g, x, y, 3, 3, '#e8c24a'); ell(g, x, y, 2, 2, '#b0301f');
      [[0, -3], [3, 0], [0, 3], [-3, 0]].forEach(([a, b]) => px(g, x + a, y + b, 1, 1, '#f6dc8a')); px(g, x, y, 1, 1, '#f6dc8a');
      px(g, x - 4, y + 11, 9, 3, '#2a1c10'); px(g, x - 3, y + 11, 7, 2, '#c9a24a');
      for (let i = -2; i <= 2; i++) px(g, x + i, y + 14, 1, 7 + (i + n) % 2 * 2, i % 2 ? '#c8382a' : '#e8c24a');
    });
  }

  const ROTAN_AT = [[164, 50], [476, 50]];
  function paintRotan(g, list = ROTAN_AT) {
    list.forEach(([x, ty]) => {
      const top = Math.min(36, ty - 12); px(g, x, top, 1, ty - 2 - top, '#241c18'); px(g, x - 1, ty - 3, 3, 2, '#3a2a1e');
      for (let j = 0; j < 11; j++) {                                                    // kap anyaman: sempit di atas, lebar di bawah
        const half = Math.round(2 + j * 1.15), y = ty + j;
        for (let i = -half; i <= half; i++) {
          const weave = (i + j * 2 + 40) % 4 === 0 || j % 3 === 2, v = 0.75 - i / (half + 1) * 0.35 - j / 30;
          px(g, x + i, y, 1, 1, weave ? RAMP.rattan[1] : pick(RAMP.rattan, v));
        }
        px(g, x - half - 1, y, 1, 1, '#2a1a10'); px(g, x + half + 1, y, 1, 1, '#2a1a10');
      }
      px(g, x - 14, ty + 11, 29, 1, '#2a1a10'); px(g, x - 13, ty + 11, 27, 1, RAMP.rattan[0]);
      ell(g, x, ty + 12, 4, 1, '#fff0c0'); px(g, x - 1, ty + 12, 3, 1, '#ffffff');
    });
  }

  // ---------- gambar ke ruangan ----------
  function paintWalls(g, decor) {
    ['dindingKiri', 'dindingKanan'].forEach(k => {
      const item = DECOR_BY_ID[decor.slots[k]], sl = DECOR_SLOT[k];
      if (!item) return;
      project(g, flat(item), wallPos(sl, item), mountOf(item));
    });
  }
  function paintCounter(g, decor) {
    DECOR_SLOTS.filter(sl => sl.kind === 'meja').forEach(sl => {
      const id = decor.slots[sl.id];
      if (id === 'jamMeja') { shadow(g, sl.cx, sl.by - 1, 20, 3, 0.32); return; }
      if (id === 'kalenderMeja' || id === 'toplesTip') return;   // digambar tiap frame (ambient.js / cooking.js)
      if (COUNTER_PAINT[id]) COUNTER_PAINT[id](g, sl.cx, sl.by);
    });
  }
  function paintLamps(g, decor) {
    const id = decor.slots.lampu;
    if (id === 'lampuUntai') paintUntai(g);
    if (id === 'lampion') paintLampion(g);
    if (id === 'lampuRotan') paintRotan(g);
  }
  const kainStyle = decor => { const it = DECOR_BY_ID[decor.slots.kain]; return it ? it.style : null; };

  // ---------- bagian yang bergerak (tiap frame) ----------
  function drawLive(g, decor, t, minute) {
    // jam dinding: jarum jam dan menit
    const sl = decorSlotOf(decor, 'jamDinding');
    if (sl) {
      const p = wallPos(sl, DECOR_BY_ID.jamDinding), [cx, cy] = screenPt(0.5, 0.5, p).map(Math.round), m = minute % 720;
      const hand = (ang, len, c) => { for (let i = 1; i <= len; i++) px(g, Math.round(cx + Math.cos(ang) * i), Math.round(cy + Math.sin(ang) * i), 1, 1, c); };
      hand((m / 720) * Math.PI * 2 - Math.PI / 2, 5, '#1c1214');
      hand(((minute % 60) / 60) * Math.PI * 2 - Math.PI / 2, 8, '#2a1c14');
      hand(((t % 60) / 60) * Math.PI * 2 - Math.PI / 2, 8, '#b8382c');
      px(g, cx, cy, 1, 1, '#c9a24a');
    }
    const radio = decorSlotOf(decor, 'radio');
    if (radio) {
      g.save(); g.translate(radio.cx - 570, radio.by - 218);
      const on = typeof Sound !== 'undefined' && Sound.radioPlaying();
      for (let i = 0; i < 6; i++) {
        const wave = Math.abs(Math.sin(t * (1.7 + i * 0.31) + i * 1.4)) * 0.6 + Math.abs(Math.sin(t * 3.1 + i * 2.2)) * 0.4, h = on ? 1 + Math.round(wave * 9) : 1;
        g.globalAlpha = on ? 0.62 : 0.2; px(g, 554 + i * 3, 211 - h, 2, h, h > 7 ? '#ffd98f' : '#d88d42');
      }
      g.globalAlpha = on ? 0.72 + Math.sin(t * 2.4) * 0.18 : 0.18;
      px(g, 578, 191, 8, 2, '#ffbf68'); px(g, 580 + Math.round(Math.sin(t * 0.3) * 2), 190, 1, 4, '#fff0c8');
      g.globalAlpha = 1; g.restore();
    }
    const lantern = decorSlotOf(decor, 'lentera');
    if (lantern) {
      const f = Math.sin(t * 9.1) * 0.5 + Math.sin(t * 13.7 + 1.3) * 0.5, x = lantern.cx + (f > 0.55 ? 1 : 0), y = lantern.by - 15;
      px(g, lantern.cx - 1, y - 2, 3, 5, '#2c2420'); px(g, lantern.cx - 1, lantern.by - 12, 3, 1, '#efe6d0');
      px(g, x, y - (f > -0.3 ? 1 : 0), 1, 3 + (f > -0.3 ? 1 : 0), '#ffb24a'); px(g, x, y + 1, 1, 1, '#fff6d0');
    }
    const clock = decorSlotOf(decor, 'jamMeja');
    if (clock && typeof DeskClock !== 'undefined') { g.save(); g.translate(clock.cx - 42, clock.by - 260); DeskClock.draw(g, t, minute % 1440); g.restore(); }
  }
  // Cahaya lampu hias: makin gelap makin terang.
  function drawGlow(g, decor, dark, t) {
    const id = decor.slots.lampu, lantern = decorSlotOf(decor, 'lentera');
    if (!id && !lantern) return;
    const k = 0.25 + dark * 0.75;
    g.globalCompositeOperation = 'lighter';
    if (lantern) {
      const f = k * (0.88 + Math.sin(t * 9.1) * 0.07 + Math.sin(t * 13.7) * 0.05);
      g.globalAlpha = 0.14 * f; ell(g, lantern.cx, lantern.by - 14, 18, 14, '#ff9a40');
      g.globalAlpha = 0.3 * f; ell(g, lantern.cx, lantern.by - 14, 6, 6, '#ffc870');
    }
    if (id === 'lampuRotan') ROTAN_AT.forEach(([x, ty], n) => {
      const f = k * (0.92 + Math.sin(t * 1.3 + n) * 0.04);
      g.globalAlpha = 0.1 * f; ell(g, x, ty + 26, 26, 18, '#ffb860');
      g.globalAlpha = 0.22 * f; ell(g, x, ty + 14, 12, 5, '#ffd890');
      g.globalAlpha = 0.5 * f; ell(g, x, ty + 12, 4, 1, '#fff4d0');
    });
    if (id === 'lampuUntai') BULBS.forEach(([x, y], i) => {
      const f = k * (0.85 + Math.sin(t * 1.7 + i * 1.3) * 0.08);
      g.globalAlpha = 0.16 * f; ell(g, x, y + 1, 7, 6, '#ffb860');
      g.globalAlpha = 0.34 * f; ell(g, x, y + 1, 3, 3, '#ffd890');
      g.globalAlpha = 0.9 * f; px(g, x, y, 1, 3, '#fff4d0');
    });
    if (id === 'lampion') LAMPION_AT.forEach(([x, y], n) => {
      const f = k * (0.9 + Math.sin(t * 2.1 + n * 2) * 0.06);
      g.globalAlpha = 0.12 * f; ell(g, x, y, 26, 24, '#ff7a40');
      g.globalAlpha = 0.28 * f; ell(g, x, y + 1, 9, 8, '#ffb050');
      g.globalAlpha = 0.35 * f; ell(g, x - 2, y, 4, 5, '#ffe0a0');
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  // ---------- area sentuh dan goyang daun ----------
  function rectOf(slotId, decor) {
    const sl = DECOR_SLOT[slotId], item = DECOR_BY_ID[decor.slots[slotId]];
    if (!item) return null;
    if (sl.kind === 'meja') return { x: sl.cx - item.w / 2, y: sl.by - item.h, w: item.w, h: item.h };
    if (sl.kind === 'dinding') { const p = wallPos(sl, item), [x0, y0] = screenPt(0, 0, p), [x1, y1] = screenPt(1, 1, p); return { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) }; }
    return null;
  }
  const counterRects = decor => DECOR_SLOTS.filter(sl => sl.kind === 'meja' && decor.slots[sl.id]).map(sl => rectOf(sl.id, decor));
  function hitAt(decor, x, y) {
    for (const sl of DECOR_SLOTS) { if (sl.kind !== 'meja' && sl.kind !== 'dinding') continue; const r = rectOf(sl.id, decor); if (r && inRect(r, x, y)) return DECOR_BY_ID[decor.slots[sl.id]]; }
    return null;
  }
  function itemRect(decor, id) { const sl = decorSlotOf(decor, id); return sl ? rectOf(sl.id, decor) : null; }
  const swayList = decor => { const sl = decorSlotOf(decor, 'potKecil'); return sl ? [[sl.cx - 26, sl.by - 42, 44, 25]] : []; };

  // ---------- ikon (kartu toko dan pilihan EDIT WARUNG) ----------
  const iconCache = {};
  function icon(id) {
    if (iconCache[id]) return iconCache[id];
    const item = DECOR_BY_ID[id];
    let c;
    if (item.kind === 'dinding') { const f = flat(item); c = mk(f.width + 4, f.height + 4, q => { q.globalAlpha = ['jamDinding', 'cermin', 'piringHias'].includes(id) ? 0 : 0.3; px(q, 3, 3, f.width, f.height, '#160f18'); q.globalAlpha = 1; q.drawImage(f, 1, 1); if (id === 'jamDinding') { px(q, 16, 9, 1, 8, '#1c1214'); px(q, 16, 16, 6, 1, '#2a1c14'); } }); }
    else if (item.kind === 'meja') {
      if (id === 'kalenderMeja') c = mk(48, 42, q => paintDeskCalendar(q, 1, 0));
      else if (id === 'toplesTip') c = TipJar.sprite(24);
      else if (id === 'jamMeja') c = mk(43, 56, q => { if (typeof DeskClock !== 'undefined') { q.translate(-22 + 1, -206 + 1); DeskClock.draw(q, 0.3, 610); } });
      else c = mk(item.w + 8, item.h + 8, q => { q.translate(item.w / 2 + 4, item.h + 4); COUNTER_PAINT[id](q, 0, 0); });
    } else if (item.kind === 'lampu') {
      if (id === 'lampion') c = mk(30, 52, q => { q.translate(15 - 166, 30 - 70); paintLampion(q, [LAMPION_AT[0]]); });
      else if (id === 'lampuRotan') c = mk(34, 30, q => { q.translate(17 - 206, 0); paintRotan(q, [[206, 14]]); });
      else c = mk(56, 34, q => {
        for (let x = 2; x < 54; x++) px(q, x, Math.round(6 + Math.sin((x - 2) / 52 * Math.PI) * 10), 1, 1, '#2a2420');
        px(q, 1, 4, 3, 3, '#3a3028'); px(q, 52, 4, 3, 3, '#3a3028');
        for (let i = 0; i < 7; i++) { const x = 7 + i * 7, y = Math.round(6 + Math.sin((x - 2) / 52 * Math.PI) * 10) + 2; q.globalAlpha = 0.28; ell(q, x, y + 2, 4, 4, '#ffc870'); q.globalAlpha = 1; px(q, x - 1, y, 3, 4, '#7a6a48'); px(q, x, y, 1, 3, '#fff0c0'); }
      });
    } else if (item.kind === 'kain') c = mk(52, 34, q => paintKainIcon(q, item.style));
    return (iconCache[id] = c);
  }
  function paintKainIcon(q, style) {
    const flat = layer(48, 26, k => paintKainFlatStyle(k, 48, 26, style));
    q.globalAlpha = 0.3; px(q, 4, 6, 48, 26, '#160f18'); q.globalAlpha = 1;
    q.drawImage(flat, 2, 3);
    for (let x = 3; x < 49; x += 2) px(q, x, 29, 1, 2, style === 'kotak' ? '#efe2c2' : style === 'batik' ? '#d8b878' : KAIN_KREM);
  }

  return { project, flat, screenPt, paintWalls, paintCounter, paintLamps, kainStyle, drawLive, drawGlow, counterRects, hitAt, itemRect, swayList, icon, wallPos, COUNTER_PAINT, paintUntai, paintLampion, paintRotan };
})();

// Data barang untuk lukisan ruangan (diisi src/cooking.js sebelum ruangan digambar ulang).
const ROOM_STATE = { gear: GEAR_OLD, decor: DECOR_OLD };

// Toko Perabot (Pasar Besar): ruang dalam toko, dibuka dari toko PERABOT di src/pasar.js (mode 'perabot' di src/main.js).
// Ruangan memanjang empat layar (2560 px) dan digeser kiri-kanan (seret, atau panah di tepi layar):
//   1. ALAT MAKAN   : rak jati berisi piring, mangkuk, piring kayu, gelas, nampan gelas meja racik.
//   2. DAPUR        : dinding ubin dengan rel lap, blender di meja pajang bersorot lampu, meja kasir kuningan.
//   3. HIASAN       : dinding hijau tua bermotif, poster/lukisan/jam/foto/kalender, lampu hias, meja pajang barang meja, tumpukan kain.
//   4. KOLEKSI BARU : dinding merah anggur, poster/cetakan baru, cermin, piring hias, papan kapur, meja marmer, lampu rotan.
// Barang alat dibeli satu per satu sampai batasnya (src/decor.js GEAR_ITEMS). Hiasan dibeli sekali lalu dipasang lewat EDIT WARUNG.
// EDIT WARUNG: tampilan warung depan tanpa pelanggan; ketuk kotak slot, lalu pilih hiasan dari gudang untuk dipasang.

function createPerabot(shop, onLeave) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const BUY = { x: 470, y: 296, w: 154, h: 22 }, EDIT = { x: 470, y: 324, w: 154, h: 22 };
  const ARROW_L = { x: 4, y: 120, w: 24, h: 46 }, ARROW_R = { x: 612, y: 120, w: 24, h: 46 };
  const ROOM_W = 2560, TOP = 22, FLOOR = 214;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  let t = 0, mouse = [320, 180], note = '', noteT = 0, arm = false, stamps = {}, sel = 'plates', cam = 0, camGoal = 0, drag = null, roomArt = null;
  let edit = false, slotSel = null, cardHover = -1, editPage = 0;
  const say = (text, secs = 2.6) => { note = text; noteT = secs; };

  // ---------- daftar barang dan letaknya di ruangan (koordinat dunia) ----------
  const GEAR = Object.fromEntries(GEAR_ITEMS.map(it => [it.id, it]));
  const ITEMS = [];
  const addGear = (id, cx, base, w, h, tagW = 96) => ITEMS.push({ id, gear: true, cx, base, rect: { x: cx - w / 2, y: base - h, w, h }, tagY: base + 3, tagW });
  // rak 1: piring, mangkuk, piring kayu; rak 2: gelas, nampan gelas kiri, gelas meja racik
  addGear('plates', 170, 98, 70, 34); addGear('bowls', 170, 154, 60, 30); addGear('trays', 170, 210, 70, 26);
  addGear('cups', 470, 98, 76, 26); addGear('nampanL', 470, 154, 84, 20); addGear('cupsL', 470, 210, 76, 26);
  addGear('lapR', 724, 150, 34, 56); addGear('lapL', 836, 150, 34, 56); addGear('blender', 960, 196, 52, 86);
  // wadah bahan berdiri di lantai di bawah rel lap, penggiling di meja kasir
  addGear('tepung', 684, 240, 58, 60, 84); addGear('sagu', 772, 240, 46, 48, 84); addGear('roti', 860, 240, 36, 38, 84); addGear('pin', 1124, 176, 76, 18, 90);
  const addDecor = (id, x, y, w, h, tagY) => ITEMS.push({ id, gear: false, rect: { x, y, w, h }, tagY });
  // dinding galeri
  [['posterSunset', 1318, 58, 44, 94], ['posterSenja', 1374, 58, 52, 64], ['posterKopi', 1438, 58, 52, 64], ['posterNasgor', 1502, 58, 52, 64], ['lukisan', 1568, 58, 50, 64],
    ['jamDinding', 1634, 60, 32, 32], ['kalenderDinding', 1684, 60, 26, 36], ['foto', 1720, 60, 34, 28]].forEach(([id, x, y, w, h]) => addDecor(id, x, y, w + 4, h + 4, y + h + 6));
  // lampu hias dari langit-langit
  addDecor('lampion', 1774, 34, 30, 52, 92); addDecor('lampuUntai', 1814, 34, 100, 40, 92);
  // meja pajang
  [['radio', 1342], ['jamMeja', 1392], ['kalenderMeja', 1442], ['potKecil', 1494], ['bunga', 1544], ['tisu', 1592], ['toplesTip', 1638]].forEach(([id, cx]) => { const it = DECOR_BY_ID[id]; ITEMS.push({ id, gear: false, cx, base: 206, rect: { x: cx - it.w / 2, y: 206 - it.h, w: it.w, h: it.h }, tagY: 214, tagW: 44 }); });
  // KOLEKSI BARU (bagian keempat): galeri dinding, meja pajang kedua, lampu rotan
  [['posterTeh', 1946, 58, 44, 94], ['posterPasar', 2004, 58, 52, 64], ['posterRempah', 2068, 58, 52, 64], ['posterBotani', 2132, 58, 52, 64], ['posterPelabuhan', 2196, 58, 52, 64],
    ['cermin', 2262, 60, 32, 32], ['piringHias', 2306, 60, 36, 30], ['papanKapur', 2354, 60, 30, 34]].forEach(([id, x, y, w, h]) => addDecor(id, x, y, w + 4, h + 4, y + h + 6));
  addDecor('lampuRotan', 2444, 34, 64, 40, 92);
  [['bonsai', 1990], ['setTeh', 2052], ['lentera', 2106], ['tumpukanBuku', 2156], ['kendi', 2214]].forEach(([id, cx]) => { const it = DECOR_BY_ID[id]; ITEMS.push({ id, gear: false, cx, base: 206, rect: { x: cx - it.w / 2, y: 206 - it.h, w: it.w, h: it.h }, tagY: 214, tagW: 48 }); });
  // tumpukan kain di meja kanan
  [['kainLurik', 1700], ['kainBatik', 1768], ['kainKotak', 1836]].forEach(([id, x]) => addDecor(id, x, 172, 56, 34, 214));
  ITEMS.forEach(it => { it.info = it.gear ? GEAR[it.id] : DECOR_BY_ID[it.id]; it.tagW = it.tagW || Math.max(46, Math.min(70, it.rect.w + 8)); it.tagX = (it.cx !== undefined ? it.cx : it.rect.x + it.rect.w / 2) - it.tagW / 2; });
  // Kartu alat melebar sendiri kalau terjemahan nama/harga lebih panjang dari kartu (tetap di tengah barang).
  ITEMS.forEach(it => {
    if (!it.gear) return;
    const info = it.info, need = Math.max(textW(info.name + (info.max > 1 ? ' 9/' + info.max : '')), textW(info.max > 1 ? 'LENGKAP' : 'SUDAH DIBELI'), textW('BUTUH NAMPAN'), textW(rp(info.price) + (info.unit ? ' / ' + info.unit : ''))) + 8;
    if (need > it.tagW) { it.tagX -= (need - it.tagW) / 2; it.tagW = need; }
  });
  const byId = id => ITEMS.find(it => it.id === id);
  const cur = () => byId(sel);
  const gearNow = () => shop.gear(), decorNow = () => shop.decor();
  const owned = it => (it.gear ? gearNow()[it.id] : decorNow().own.includes(it.id) ? 1 : 0);
  const full = it => (it.gear ? owned(it) >= it.info.max : owned(it) > 0);
  const blockedBy = it => (it.gear && it.info.needs && !gearNow()[it.info.needs] ? GEAR[it.info.needs] : null);
  const price = it => it.info.price;
  const can = it => shop.money() >= price(it);
  const camMax = ROOM_W - 640;

  // ---------- gambar kecil barang alat ----------
  function cupsRow(g, cx, base, n, faded) {
    for (let i = 0; i < 3; i++) { g.globalAlpha = i < n ? 1 : faded; miniCup(g, cx - 24 + i * 24, base, null); }
    g.globalAlpha = 1;
  }
  function woodTray(g, cx, base, w) {
    const l = cx - w / 2;
    shadow(g, cx, base + 1, w / 2 + 2, 3, 0.35);
    trapRows(g, base - 14, base + 1, l + 4, l + w - 4, l, l + w, '#3f271f');
    trapRows(g, base - 15, base - 2, l + 5, l + w - 5, l + 2, l + w - 2, (k, y) => (y === base - 15 ? '#b08660' : y % 4 === 0 ? '#6b4631' : '#7c5338'));
  }
  function trayStack(g, cx, base, n) {
    for (let i = 0; i < n; i++) {
      const yy = base - 4 - i * 4;
      ell(g, cx, yy + 1, 30, 5, '#4a2f1c'); ell(g, cx, yy, 30, 4, i % 2 ? '#a5713f' : '#b98552'); px(g, cx - 22, yy - 3, 16, 1, '#d9a66e');
    }
  }
  function hangCloth(g, x, y, c) {
    // lap menggantung di rel: lipatan atas, badan bergaris, rumbai bawah
    px(g, x - 1, y - 2, 26, 4, '#1f1a1c'); px(g, x, y - 2, 24, 3, c.light);
    px(g, x - 1, y + 1, 26, 40, '#1f1a1c');
    for (let j = 0; j < 38; j++) {
      const sway = Math.round(Math.sin(j / 9) * 0.6);
      px(g, x + sway, y + 2 + j, 24, 1, j % 9 === 4 || j % 9 === 5 ? c.stripe : j < 4 ? c.dark : c.mid);
      px(g, x + sway, y + 2 + j, 2, 1, c.light); px(g, x + 22 + sway, y + 2 + j, 2, 1, c.dark);
    }
    for (let i = 0; i < 24; i += 2) px(g, x + i, y + 40, 1, 3, c.stripe);
  }
  function blenderArt(g, cx, base) {
    g.save(); g.translate(cx - 416, base - 238); paintBlenderBase(g); g.restore();
    g.save(); g.translate(cx - 18, base - 99); paintBlenderJar(g); g.restore();
  }
  function paintGear(g, id, cx, base, n) {
    if (id === 'plates') paintPlateStack(g, Math.max(1, n), cx, base - 8);
    if (id === 'bowls') paintBowlStack(g, Math.max(1, n), cx, base - 6);
    if (id === 'trays') trayStack(g, cx, base, Math.max(1, n));
    if (id === 'cups' || id === 'cupsL') cupsRow(g, cx, base - 1, n, 0.35);
    if (id === 'nampanL') { woodTray(g, cx, base, 76); cupsRow(g, cx, base - 6, 0, 0.18); }
    if (id === 'blender') blenderArt(g, cx, base);
    if (id === 'tepung') { g.save(); g.translate(cx, base); g.scale(0.8, 0.8); g.translate(-300, -222); paintFlourSack(g); g.restore(); }
    if (id === 'sagu') { g.save(); g.translate(cx, base); g.scale(0.62, 0.62); g.translate(-300, -222); paintSaguSack(g); g.restore(); }
    if (id === 'roti') { g.save(); g.translate(cx - 148, base - 280); paintCrumbJar(g); g.restore(); }
    if (id === 'pin') { if (!pinArt) pinArt = layer(TOOL_DEFS.pin.w, TOOL_DEFS.pin.h, q => paintTool('pin', q)); shadow(g, cx, base, 34, 2, 0.35); g.drawImage(pinArt, cx - 36, base - 15); }
  }
  let pinArt = null;
  // ikon untuk kartu info
  const iconArt = {};
  function iconOf(it) {
    if (iconArt[it.id]) return iconArt[it.id];
    let c;
    if (!it.gear) c = DecorArt.icon(it.id);
    else if (it.id === 'lapR' || it.id === 'lapL') c = layer(44, 34, q => paintFoldedCloth(q, CLOTH[it.id === 'lapR' ? 'lap' : 'lap2']));
    else if (it.id === 'blender') c = layer(56, 100, q => blenderArt(q, 28, 96));
    else if (['tepung', 'sagu', 'roti'].includes(it.id)) c = layer(64, 64, q => paintGear(q, it.id, 32, 60, 1));
    else if (it.id === 'pin') c = layer(80, 22, q => paintGear(q, 'pin', 40, 18, 1));
    else c = layer(84, 46, q => paintGear(q, it.id, 42, 40, it.id === 'nampanL' ? 1 : 3));
    return (iconArt[it.id] = c);
  }

  // ---------- ruangan (digambar sekali, 1920 x 360) ----------
  function sign(g, nm, cx, y = 48) {
    const pw = textW(nm) + 30, x0 = Math.round(cx - pw / 2);
    px(g, cx - 18, y - 8, 1, 8, '#2a2420'); px(g, cx + 17, y - 8, 1, 8, '#2a2420');
    px(g, x0, y, pw, 17, '#1c1214'); px(g, x0 + 1, y + 1, pw - 2, 15, '#3a2418'); px(g, x0 + 2, y + 2, pw - 4, 13, '#5a3a24');
    px(g, x0 + 2, y + 2, pw - 4, 1, '#8a6442'); px(g, x0 + 4, y + 4, pw - 8, 9, '#4a2e1c');
    txtC(g, nm, cx, y + 6, '#e8c878');
    [x0 + 4, x0 + pw - 6].forEach(x => { px(g, x, y + 7, 2, 2, '#c9a24a'); });
  }
  function plaster(g, x, y, w, h, base, spots) {
    px(g, x, y, w, h, base);
    for (let i = 0; i < w * h / 26; i++) px(g, x + Math.floor(noise(i, x) * w), y + Math.floor(noise(x, i) * h), 1, 1, spots[i % spots.length]);
  }
  function beams(g) {
    px(g, 0, 0, ROOM_W, 44, '#2a1d1a');
    for (let x = 0; x < ROOM_W; x += 6) px(g, x, 0, 1, 44, '#241817');
    for (let x = 30; x < ROOM_W; x += 120) { px(g, x, 0, 18, 44, '#3a2620'); px(g, x, 0, 2, 44, '#4e3428'); px(g, x + 16, 0, 2, 44, '#1c1210'); }
    px(g, 0, 40, ROOM_W, 4, '#1a1010'); px(g, 0, 40, ROOM_W, 1, '#5a3a28');
  }
  function floor(g) {
    // lantai tegel kunci motif bunga, warna abu-merah
    for (let y = 262; y < 360; y += 16) for (let x = 0; x < ROOM_W; x += 16) {
      const alt = ((x + y) / 16) % 2;
      px(g, x, y, 16, 16, alt ? '#8a5a4a' : '#9a6a56'); px(g, x, y, 16, 1, '#6a4236'); px(g, x, y, 1, 16, '#6a4236');
      ell(g, x + 8, y + 8, 3, 3, alt ? '#c8a07a' : '#b48a6a'); px(g, x + 8, y + 3, 1, 10, alt ? '#7a4a3c' : '#86564a'); px(g, x + 3, y + 8, 10, 1, alt ? '#7a4a3c' : '#86564a');
    }
    g.globalAlpha = 0.3; px(g, 0, 262, ROOM_W, 10, '#120a0a'); g.globalAlpha = 1;
  }
  function wainscot(g, x0, x1, y0, y1) {
    px(g, x0, y0, x1 - x0, y1 - y0, '#5a3a26');
    for (let x = x0; x < x1; x += 40) { px(g, x + 4, y0 + 6, 32, y1 - y0 - 12, '#4a2e1e'); px(g, x + 4, y0 + 6, 32, 1, '#7a5236'); px(g, x + 4, y1 - 7, 32, 1, '#2a1a12'); }
    px(g, x0, y0, x1 - x0, 3, '#8a6442'); px(g, x0, y0 + 3, x1 - x0, 1, '#2a1a12');
  }
  function shelfUnit(g, x0, x1, boards) {
    // rak jati terbuka: tiang samping, papan, sandaran belakang bergaris
    px(g, x0, 66, x1 - x0, 156, '#3a2418');
    for (let x = x0 + 6; x < x1 - 6; x += 7) px(g, x, 66, 6, 156, x % 14 ? '#4e3022' : '#553424');
    px(g, x0 - 4, 62, 8, 162, '#2a1a12'); px(g, x1 - 4, 62, 8, 162, '#2a1a12');
    px(g, x0 - 3, 62, 6, 162, '#6b4630'); px(g, x1 - 3, 62, 6, 162, '#6b4630'); px(g, x0 - 3, 62, 2, 162, '#8e6442');
    px(g, x0 - 6, 58, x1 - x0 + 12, 6, '#2a1a12'); px(g, x0 - 5, 58, x1 - x0 + 10, 4, '#7a5236'); px(g, x0 - 5, 58, x1 - x0 + 10, 1, '#a07a52');
    boards.forEach(y => {
      g.globalAlpha = 0.35; px(g, x0 + 2, y - 10, x1 - x0 - 4, 10, '#120a08'); g.globalAlpha = 1;
      px(g, x0 - 4, y, x1 - x0 + 8, 5, '#2a1a12'); px(g, x0 - 3, y, x1 - x0 + 6, 3, '#8e6442'); px(g, x0 - 3, y, x1 - x0 + 6, 1, '#b48a60');
      px(g, x0 - 3, y + 3, x1 - x0 + 6, 1, '#4a2e1e');
    });
  }
  function crockery(g) {
    // barang pajangan (bukan dagangan) di sela rak: teko blirik, toples kaca, kendi
    const teko = (x, base) => { cyl(g, x, base - 14, 8, 3, 13, ['#2a4a3a', '#3f6a54', '#5a8a6e', '#88b49a', '#c0dcc8'], '#3f6a54'); px(g, x - 8, base - 9, 17, 1, '#e8eee0'); px(g, x + 8, base - 11, 5, 2, '#2a4a3a'); px(g, x + 12, base - 13, 2, 3, '#2a4a3a'); px(g, x - 2, base - 18, 5, 2, '#2a4a3a'); };
    const toples = (x, base, fill) => { px(g, x - 7, base - 18, 14, 18, '#2a2420'); px(g, x - 6, base - 17, 12, 16, '#c8d8d8'); px(g, x - 6, base - 9, 12, 8, fill); px(g, x - 5, base - 16, 2, 14, 'rgba(255,255,255,.5)'); px(g, x - 7, base - 21, 14, 4, '#8a6a3a'); px(g, x - 7, base - 21, 14, 1, '#c8a060'); };
    const kendi = (x, base) => { cyl(g, x, base - 12, 8, 3, 11, RAMP.clay, '#94563c'); px(g, x - 2, base - 18, 4, 6, '#6e3f30'); px(g, x - 3, base - 19, 6, 2, '#b9734e'); };
    teko(76, 98); toples(258, 98, '#d8b060'); kendi(76, 154); toples(262, 154, '#a83c32'); teko(262, 210);
    toples(378, 98, '#e8d8a0'); kendi(564, 98); teko(380, 154); toples(562, 154, '#6a8a4a'); kendi(380, 210); toples(560, 210, '#c89a5a');
  }
  function sectionA(g) {
    plaster(g, 0, 44, 640, 140, '#cbb593', ['#c0a988', '#d4c09e', '#b39c7e']);
    wainscot(g, 0, 640, 184, 262);
    shelfUnit(g, 40, 300, [98, 154, 210]); shelfUnit(g, 340, 600, [98, 154, 210]);
    crockery(g);
    sign(g, 'ALAT MAKAN', 320);
  }
  function sectionB(g) {
    // dinding ubin putih gading (subway tile) dengan lis hijau
    for (let y = 44; y < 214; y += 7) for (let x = 640 + ((y / 7) % 2 ? 0 : 7); x < 1280; x += 14) { px(g, x, y, 14, 7, '#c8c2b0'); px(g, x + 1, y + 1, 12, 5, '#e6e0cc'); px(g, x + 1, y + 1, 12, 1, '#f4efe0'); }
    px(g, 640, 100, 640, 4, '#3f5a53'); px(g, 640, 100, 640, 1, '#6a8b7a');
    sign(g, 'DAPUR DAN KEBERSIHAN', 800, 56);
    // rel lap kuningan
    px(g, 692, 92, 176, 3, '#3a3028'); px(g, 692, 92, 176, 1, '#d8b860'); [694, 862].forEach(x => { px(g, x, 88, 4, 10, '#3a3028'); px(g, x + 1, 88, 1, 10, '#c9a24a'); });
    wainscot(g, 640, 1280, 214, 262);
    // meja pajang blender: alas kayu, sorot lampu dari atas
    g.globalAlpha = 0.18; poly(g, [[944, 44], [976, 44], [1010, 200], [910, 200]], '#fff4c8'); g.globalAlpha = 1;
    px(g, 948, 40, 24, 6, '#1c1214'); px(g, 950, 41, 20, 3, '#6a6a70'); ell(g, 960, 47, 7, 2, '#fff0b0');
    px(g, 906, 196, 108, 6, '#2a1a12'); px(g, 907, 196, 106, 4, '#8e6442'); px(g, 907, 196, 106, 1, '#c0946a');
    px(g, 912, 202, 96, 60, '#2a1a12'); px(g, 914, 202, 92, 58, '#5a3a26');
    for (let x = 918; x < 1004; x += 12) px(g, x, 206, 8, 50, '#4a2e1e');
    // meja kasir dengan mesin kasir kuningan
    px(g, 1090, 176, 180, 8, '#2a1a12'); px(g, 1092, 176, 176, 6, '#a07a52'); px(g, 1092, 176, 176, 1, '#d0aa7a');
    px(g, 1094, 184, 172, 78, '#2a1a12'); px(g, 1096, 184, 168, 76, '#6b4630');
    for (let x = 1100; x < 1262; x += 20) { px(g, x, 190, 16, 64, '#5a3a26'); px(g, x, 190, 16, 1, '#8e6442'); }
    const rx = 1180;
    px(g, rx - 30, 138, 60, 38, '#2a1c10'); px(g, rx - 29, 139, 58, 36, '#b8902e'); px(g, rx - 29, 139, 58, 2, '#ecd58a');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { ell(g, rx - 22 + i * 11, 152 + j * 7, 3, 2, '#2a1c10'); ell(g, rx - 22 + i * 11, 151 + j * 7, 2, 1, '#f2e6c8'); }
    px(g, rx - 18, 124, 36, 14, '#2a1c10'); px(g, rx - 17, 125, 34, 12, '#c9a24a'); px(g, rx - 12, 127, 24, 7, '#1c1214'); txtC(g, '0', rx, 128, '#e8c24a');
    px(g, rx + 30, 150, 6, 2, '#2a1c10'); px(g, rx + 34, 140, 3, 12, '#c9a24a'); ell(g, rx + 35, 139, 3, 3, '#2a1c10'); ell(g, rx + 35, 139, 2, 2, '#d8574a');
    // lonceng meja dan tumpukan kertas nota
    px(g, 1236, 166, 20, 10, '#2a2420'); px(g, 1237, 166, 18, 9, '#efe6d0'); for (let i = 0; i < 4; i++) px(g, 1240, 168 + i * 2, 12, 1, '#a89a80');
    // rak tinggi berisi kotak barang (hiasan)
    px(g, 1100, 60, 160, 4, '#2a1a12'); px(g, 1101, 60, 158, 3, '#8e6442'); px(g, 1100, 96, 160, 4, '#2a1a12'); px(g, 1101, 96, 158, 3, '#8e6442');
    [[1106, 34, '#c8a878'], [1144, 30, '#a8b8a0'], [1178, 38, '#d8c8a0'], [1220, 30, '#b88a6a']].forEach(([x, w, c], i) => { const h = 18 + (i % 2) * 6; px(g, x, 60 - h, w, h, '#2a1a12'); px(g, x + 1, 61 - h, w - 2, h - 1, c); px(g, x + 4, 66 - h, w - 8, 4, '#efe6d0'); });
    [[1108, 26], [1140, 22], [1170, 30], [1206, 24], [1234, 20]].forEach(([x, w], i) => { const h = 14 + (i % 3) * 5; px(g, x, 96 - h, w, h, '#2a1a12'); px(g, x + 1, 97 - h, w - 2, h - 1, i % 2 ? '#7a8a9a' : '#c09a6a'); px(g, x + 3, 100 - h, w - 6, 3, '#efe6d0'); });
    // papan kecil di belakang kasir
    px(g, 1120, 108, 120, 20, '#1c1214'); px(g, 1121, 109, 118, 18, '#2c3a30'); txtC(g, 'TERIMA KASIH', 1180, 115, '#e8e0c8');
    // lantai dekat meja dibuat lebih gelap
  }
  function sectionC(g) {
    // dinding hijau tua bermotif (damask sederhana) di atas lis kayu
    px(g, 1280, 44, 640, 170, '#2c3a30');
    for (let y = 48; y < 210; y += 20) for (let x = 1280 + ((y / 20) % 2 ? 10 : 0); x < 1920; x += 20) {
      px(g, x + 9, y + 3, 2, 12, '#34463a'); px(g, x + 5, y + 8, 10, 2, '#34463a'); ell(g, x + 10, y + 9, 3, 3, '#3a4e40'); px(g, x + 10, y + 9, 1, 1, '#2c3a30');
    }
    px(g, 1280, 44, 640, 6, '#1e2a22');
    sign(g, 'HIASAN WARUNG', 1806, 118);
    // rel gantung galeri
    px(g, 1290, 52, 470, 2, '#c9a24a'); px(g, 1290, 54, 470, 1, '#5a4018');
    // lantai dan meja pajang
    wainscot(g, 1280, 1920, 214, 262);
    px(g, 1312, 206, 360, 6, '#1c1214'); px(g, 1313, 206, 358, 4, '#8e6442'); px(g, 1313, 206, 358, 1, '#c0946a');
    px(g, 1320, 212, 6, 50, '#2a1a12'); px(g, 1658, 212, 6, 50, '#2a1a12'); px(g, 1321, 212, 4, 50, '#6b4630'); px(g, 1659, 212, 4, 50, '#6b4630');
    px(g, 1326, 214, 332, 6, '#3a2418');
    // meja kain
    px(g, 1684, 206, 228, 6, '#1c1214'); px(g, 1685, 206, 226, 4, '#7a5236'); px(g, 1685, 206, 226, 1, '#b08660');
    px(g, 1688, 212, 220, 50, '#2a1a12'); px(g, 1690, 212, 216, 48, '#4a2e1e');
    for (let x = 1696; x < 1904; x += 26) { px(g, x, 218, 20, 38, '#3a2418'); px(g, x + 9, 236, 3, 3, '#c9a24a'); }
  }
  function sectionD(g) {
    // dinding merah anggur tua bermotif titik emas pudar, rel gantung kuningan, panel kayu di bawah
    px(g, 1920, 44, 640, 170, '#3a2026');
    for (let y = 52; y < 210; y += 12) for (let x = 1924 + ((y / 12) % 2 ? 6 : 0); x < 2560; x += 12) { px(g, x, y, 1, 1, '#5a3436'); px(g, x + 1, y + 1, 1, 1, '#4a2a2e'); }
    px(g, 1920, 44, 640, 6, '#24141a');
    px(g, 1930, 52, 470, 2, '#c9a24a'); px(g, 1930, 54, 470, 1, '#5a4018');
    wainscot(g, 1920, 2560, 214, 262);
    // meja pajang kedua (marmer abu di atas kaki jati)
    px(g, 1956, 206, 290, 6, '#1c1214'); px(g, 1957, 206, 288, 4, '#c8c0b4'); px(g, 1957, 206, 288, 1, '#ece6dc');
    for (let x = 1962; x < 2240; x += 9) px(g, x, 208, 4, 1, '#a8a094');
    px(g, 1964, 212, 6, 50, '#2a1a12'); px(g, 2232, 212, 6, 50, '#2a1a12'); px(g, 1965, 212, 4, 50, '#6b4630'); px(g, 2233, 212, 4, 50, '#6b4630');
    px(g, 1970, 214, 262, 6, '#3a2418');
    sign(g, 'KOLEKSI BARU', 2476, 118);
    // pot palem besar di pojok (bukan dagangan)
    const px0 = 2512;
    cyl(g, px0, 232, 16, 4, 28, RAMP.clay, '#3a2a24'); px(g, px0 - 16, 238, 33, 2, '#b9734e'); px(g, px0 - 16, 240, 33, 1, '#6e3f30');
    [[-30, -44], [-14, -60], [4, -64], [22, -52], [34, -36], [-36, -24], [30, -20]].forEach(([a, b], i) => {
      curve(g, px0, 230, px0 + a * 0.3, 230 + b * 0.8, px0 + a, 230 + b, '#2e4a32', 2);
      for (let k = 2; k < 9; k++) { const t2 = k / 9, x = px0 + a * t2, y = 230 + b * t2 + Math.abs(b) * 0.25 * t2 * (1 - t2) * 2; curve(g, x, y, x + (a > 0 ? 5 : -5), y + 2, x + (a > 0 ? 8 : -8), y + 6 + (i % 2), i % 2 ? '#456048' : '#5d7a56'); }
    });
  }
  function paintRoom(g) {
    beams(g);
    sectionA(g); sectionB(g); sectionC(g); sectionD(g);
    floor(g);
    // pembatas bagian: tiang kayu
    [640, 1280, 1920].forEach(x => { px(g, x - 6, 44, 12, 218, '#2a1a12'); px(g, x - 5, 44, 10, 218, '#5a3a26'); px(g, x - 5, 44, 2, 218, '#8e6442'); });
    // lampu gantung toko
    [160, 480, 800, 1120, 1440, 1760, 2080, 2400].forEach(x => {
      px(g, x, 0, 1, 26, '#17121a');
      for (let j = 0; j < 9; j++) { const half = Math.round(3 + Math.sqrt(j / 8) * 11); px(g, x - half, 26 + j, half * 2 + 1, 1, j < 2 ? '#e8c878' : pick(['#b8902e', '#9a7428', '#7a5a20'], j / 9)); }
      ell(g, x, 36, 6, 2, '#ffe2a0');
    });
  }
  function ensureArt() {
    if (!roomArt) roomArt = layer(ROOM_W, 360, q => { q.imageSmoothingEnabled = false; paintRoom(q); });
  }

  // ---------- barang di ruangan (tiap frame) ----------
  function drawItem(g, it) {
    const own = owned(it), done = full(it);
    if (it.gear) {
      if (it.id === 'lapR' || it.id === 'lapL') { if (!done) hangCloth(g, it.rect.x + 5, 96, CLOTH[it.id === 'lapR' ? 'lap' : 'lap2']); else drawEmptyHook(g, it.rect.x + 17, 96); return; }
      if (it.info.max === 1 && it.id !== 'nampanL') { if (!done) paintGear(g, it.id, it.cx, it.base, 1); return; }
      const left = it.info.max - own;
      if (it.id === 'nampanL') { if (!done) paintGear(g, 'nampanL', it.cx, it.base, 1); return; }
      if (left > 0) paintGear(g, it.id, it.cx, it.base, Math.min(left, it.id === 'plates' ? 6 : it.id === 'trays' ? 4 : 3));
      return;
    }
    if (done) return;
    const info = it.info;
    if (info.kind === 'dinding') { const f = DecorArt.flat(info); g.globalAlpha = 0.35; px(g, it.rect.x + 4, it.rect.y + 4, f.width, f.height, '#0c100c'); g.globalAlpha = 1; g.drawImage(f, it.rect.x + 2, it.rect.y + 2); if (it.id === 'jamDinding') drawClockHands(g, it.rect.x + 2 + 15.5, it.rect.y + 2 + 15.5); px(g, it.rect.x + it.rect.w / 2, it.rect.y - 2, 1, 3, '#c9a24a'); return; }
    if (info.kind === 'meja') {
      if (it.id === 'jamMeja') { g.save(); g.translate(it.cx - 42, it.base - 260); DeskClock.draw(g, t, World.total % 1440); g.restore(); return; }
      if (it.id === 'kalenderMeja' || it.id === 'toplesTip') { const ic = DecorArt.icon(it.id); g.drawImage(ic, it.id === 'toplesTip' ? it.cx - 452 + TipJar.X : it.cx - 24, it.id === 'toplesTip' ? it.base - 209 + TipJar.Y : it.base - 42); return; }
      DecorArt.COUNTER_PAINT[it.id](g, it.cx, it.base); return;
    }
    if (info.kind === 'lampu') {
      if (it.id === 'lampion') { g.save(); g.translate(it.rect.x + 15 - 166, 0); DecorArt.paintLampion(g, [[166, 64]]); g.restore(); }
      else if (it.id === 'lampuRotan') DecorArt.paintRotan(g, [[it.rect.x + 14, 56], [it.rect.x + 50, 62]]);
      else {
        const x0 = it.rect.x + 4, x1 = it.rect.x + it.rect.w - 4;
        for (let x = x0; x <= x1; x++) px(g, x, Math.round(46 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 16), 1, 1, '#1c1814');
        for (let i = 1; i < 9; i++) { const x = Math.round(x0 + (x1 - x0) * i / 9), y = Math.round(46 + Math.sin(i / 9 * Math.PI) * 16) + 2; g.globalAlpha = 0.25 + Math.sin(t * 2 + i) * 0.05; ell(g, x, y + 2, 5, 5, '#ffc870'); g.globalAlpha = 1; px(g, x - 1, y, 3, 4, '#7a6a48'); px(g, x, y, 1, 3, '#fff0c0'); }
        px(g, x0 - 1, 44, 3, 3, '#3a3028'); px(g, x1 - 1, 44, 3, 3, '#3a3028');
      }
      return;
    }
    if (info.kind === 'kain') drawFoldedKain(g, it.rect.x + 2, it.rect.y + 6, info.style);
  }
  const kainFlats = {};
  function drawFoldedKain(g, x, y, style) {
    const f = kainFlats[style] || (kainFlats[style] = layer(52, 30, q => paintKainFlatStyle(q, 52, 30, style)));
    // tiga lipatan bertumpuk: tiap lapis bergeser sedikit
    for (let i = 2; i >= 0; i--) {
      const yy = y + 4 + i * 8;
      px(g, x - 1 + i, yy - 1, 54, 12, '#140c0a');
      g.drawImage(f, 0, i * 8, 52, 10, x + i, yy, 52, 10);
      g.globalAlpha = 0.25; px(g, x + i, yy + 8, 52, 2, '#000'); g.globalAlpha = 1;
    }
    g.globalAlpha = 0.18; px(g, x, y + 4, 52, 1, '#fff'); g.globalAlpha = 1;
  }
  function drawEmptyHook(g, x, y) { px(g, x - 2, y - 1, 5, 6, '#3a3028'); px(g, x - 1, y, 3, 4, '#8a7a60'); }
  function drawClockHands(g, cx, cy) {
    const m = World.total % 720, hand = (a, len, c) => { for (let i = 1; i <= len; i++) px(g, Math.round(cx + Math.cos(a) * i), Math.round(cy + Math.sin(a) * i), 1, 1, c); };
    hand(m / 720 * Math.PI * 2 - Math.PI / 2, 6, '#1c1214'); hand((World.total % 60) / 60 * Math.PI * 2 - Math.PI / 2, 9, '#2a1c14'); hand((t % 60) / 60 * Math.PI * 2 - Math.PI / 2, 9, '#b8382c');
  }
  function drawTag(g, it) {
    const x = Math.round(it.tagX), y = it.tagY, w = it.tagW, own = owned(it), done = full(it);
    px(g, x, y, w, it.gear ? 22 : 13, '#2a1a12'); px(g, x + 1, y + 1, w - 2, it.gear ? 20 : 11, '#f6f0e0'); px(g, x + 1, y + 1, w - 2, 1, '#fffaf0');
    px(g, x + w / 2 - 1, y - 2, 2, 2, '#8a7a60');
    if (it.gear) {
      txtC(g, it.info.name + (it.info.max > 1 ? ' ' + own + '/' + it.info.max : ''), x + w / 2, y + 4, '#3a2214');
      txtC(g, done ? (it.info.max > 1 ? 'LENGKAP' : 'SUDAH DIBELI') : blockedBy(it) ? 'BUTUH NAMPAN' : rp(price(it)) + (it.info.unit ? ' / ' + it.info.unit : ''), x + w / 2, y + 13, done ? '#3f6b4f' : blockedBy(it) ? '#8a7660' : '#a83c32');
    } else txtC(g, done ? 'DIBELI' : rp(price(it)), x + w / 2, y + 4, done ? '#3f6b4f' : '#a83c32');
  }
  function hotRect(g, r, thick = 1) { const c = '#ffd95a'; for (let i = 0; i < thick; i++) { px(g, r.x + i, r.y + i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + r.h - 1 - i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + i, 1, r.h - i * 2, c); px(g, r.x + r.w - 1 - i, r.y + i, 1, r.h - i * 2, c); } }
  function drawStamp(g, it) {
    const label = it.gear && it.info.max > 1 ? 'LENGKAP' : 'SUDAH DIBELI', st = stamps[it.id], k = st ? clamp(st.t / 0.22) : 1, sc = 1 + (1 - k) * 1.1;
    const cx = it.rect.x + it.rect.w / 2, cy = it.rect.y + it.rect.h / 2 - 7, w = Math.round((textW(label, 1) + 14) * Math.min(1.6, sc));
    g.globalAlpha = 0.3 + 0.6 * k; px(g, cx - w / 2, cy, w, 15, '#b3382c'); px(g, cx - w / 2 + 2, cy + 2, w - 4, 11, '#f2e7cd'); txtC(g, label, cx, cy + 5, '#b3382c'); g.globalAlpha = 1;
  }

  // ---------- beli ----------
  function buy() {
    const it = cur();
    if (full(it)) { sfx('uiTap'); say(it.gear && it.info.max > 1 ? it.info.name + ' SUDAH LENGKAP' : it.info.name + ' SUDAH DIBELI', 2); return; }
    const need = blockedBy(it);
    if (need) { arm = false; say('BELI ' + need.name + ' DULU'); sfx('deny'); return; }
    if (!can(it)) { arm = false; say('UANG BELUM CUKUP'); sfx('deny'); return; }
    if (!arm) { arm = true; sfx('uiTap'); return; }
    arm = false;
    if (it.gear) {
      if (!shop.buyGear(it.id)) { sfx('deny'); return; }
      const n = gearNow()[it.id];
      sfx('lunasStamp'); if (full(it)) stamps[it.id] = { t: 0 };
      say(it.info.max > 1 ? it.info.name + ' BERTAMBAH, SEKARANG ' + n + '/' + it.info.max : it.info.name + ' DIBELI! SUDAH ADA DI DAPUR', 3.2);
    } else {
      const placed = shop.buyDecor(it.id);
      if (placed === false) { sfx('deny'); return; }
      stamps[it.id] = { t: 0 }; sfx('lunasStamp');
      say(placed ? it.info.name + ' DIPASANG DI ' + placed : it.info.name + ' MASUK GUDANG, PASANG LEWAT EDIT WARUNG', 3.6);
    }
  }
  function choose(it) { if (sel !== it.id) { sel = it.id; arm = false; sfx('uiTap'); } else buy(); }
  const worldAt = (x, y) => ITEMS.find(it => inRect(it.rect, x + cam, y) || inRect({ x: it.tagX, y: it.tagY, w: it.tagW, h: it.gear ? 22 : 13 }, x + cam, y));

  // ---------- panel bawah ----------
  function card(g, x, y, w, h) { px(g, x, y + 2, w, h, '#1c1519'); px(g, x, y, w, h, '#2a1a12'); px(g, x + 2, y + 2, w - 4, h - 4, '#f2e7cd'); px(g, x + 2, y + 2, w - 4, 1, '#fffaf0'); }
  function button(g, r, label, on, hot, accent) {
    px(g, r.x, r.y, r.w, r.h, '#1c1519'); px(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, !on ? '#a8997f' : accent || (hot ? '#e8b64c' : '#587a6d'));
    txtC(g, label, r.x + r.w / 2, r.y + Math.round(r.h / 2) - 3, hot && on && !accent ? '#2a1a17' : '#fff6e2');
  }
  function drawIcon(g, c, x, y, bw, bh, alpha = 1) {
    const k = Math.min(1, bw / c.width, bh / c.height), dw = Math.round(c.width * k), dh = Math.round(c.height * k);
    g.globalAlpha = alpha; g.drawImage(c, x + ((bw - dw) >> 1), y + ((bh - dh) >> 1), dw, dh); g.globalAlpha = 1;
  }
  function drawPanels(g) {
    const it = cur(), info = it.info, done = full(it), ok = can(it), own = owned(it), need = blockedBy(it);
    card(g, 8, 278, 300, 74);
    drawIcon(g, iconOf(it), 14, 284, 64, 60, done ? 0.45 : 1);
    txt(g, info.name, 86, 288, '#3a2214');
    txt(g, it.gear ? info.cat : info.kind === 'dinding' ? 'HIASAN DINDING' : info.kind === 'meja' ? 'HIASAN MEJA' : info.kind === 'lampu' ? 'LAMPU HIAS' : 'KAIN MEJA', 86, 299, '#8a6a4a');
    const status = it.gear ? (info.max > 1 ? 'MILIKMU ' + own + '/' + info.max + (done ? ' - LENGKAP' : ' - ' + rp(info.price) + ' / ' + info.unit) : done ? 'SUDAH DIBELI' : 'HARGA ' + rp(info.price)) : done ? 'SUDAH DIBELI' : 'HARGA ' + rp(info.price);
    txt(g, status, 86, 312, done ? '#3f6b4f' : '#7a2823');
    txt(g, info.lines[0], 86, 324, '#7a5a42');
    txt(g, info.lines[1], 86, 336, '#8a7660');
    card(g, 316, 278, 316, 74);
    px(g, 318, 280, 312, 12, '#5a3a24'); txt(g, 'KASIR TOKO PERABOT', 324, 284, '#f6e8c4');
    txt(g, 'UANGMU', 324, 298, '#8a7660');
    txt(g, rp(shop.money()), 324, 308, done || ok ? '#3a2214' : '#a83c32', 2);
    txt(g, 'SERET UNTUK', 324, 328, '#8a7660'); txt(g, 'MELIHAT RAK LAIN', 324, 338, '#8a7660');
    const label = done ? (it.gear && info.max > 1 ? 'SUDAH LENGKAP' : 'SUDAH DIBELI') : need ? 'BUTUH ' + need.name : !ok ? 'UANG BELUM CUKUP' : arm ? 'KLIK LAGI UNTUK BELI' : 'BELI ' + rp(info.price);
    button(g, BUY, label, !done && ok && !need, inRect(BUY, mouse[0], mouse[1]), done ? '#3f6b4f' : arm ? '#c9822a' : null);
    button(g, EDIT, 'EDIT WARUNG', true, inRect(EDIT, mouse[0], mouse[1]), inRect(EDIT, mouse[0], mouse[1]) ? '#8a5a2e' : '#6b4630');
  }
  function topBar(g, title, backLabel) {
    const hotBack = inRect(BACK, mouse[0], mouse[1]);
    hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
    txtC(g, backLabel, BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
    World.drawChip(g, -1, -1);
    const lw = textW(title) + 16, lx = 320 - lw / 2;
    hudPlate(g, lx, 5, lw, 13, false); txtC(g, title, 320, 9, '#efe2c5');
    const cash = rp(shop.money()), cw = textW(cash) + 14;
    hudPlate(g, 634 - cw, 5, cw, 13, false); txt(g, cash, 641 - cw, 9, '#ffe2a6');
  }
  function drawNote(g, y = 262) {
    if (noteT <= 0) return;
    const w = textW(note) + 20, x = 320 - w / 2;
    g.globalAlpha = Math.min(1, noteT * 3) * 0.94; px(g, x, y, w, 15, '#1c1519'); px(g, x, y + 14, w, 1, '#e8b64c'); txtC(g, note, 320, y + 5, '#ffe9bd'); g.globalAlpha = 1;
  }
  function drawArrow(g, r, dir, on) {
    if (!on) return;
    const hot = inRect(r, mouse[0], mouse[1]);
    g.globalAlpha = hot ? 0.95 : 0.7; px(g, r.x, r.y, r.w, r.h, '#1c1519'); g.globalAlpha = 1;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    for (let i = 0; i < 8; i++) { const xx = cx + (dir < 0 ? -4 + i : 3 - i); px(g, xx, cy - 8 + i, 2, 1, hot ? '#ffd98f' : '#efe2c5'); px(g, xx, cy + 8 - i, 2, 1, hot ? '#ffd98f' : '#efe2c5'); }
  }

  // ---------- EDIT WARUNG ----------
  const EDIT_PANEL = { x: 8, y: 280, w: 624, h: 72 };
  const fitList = slot => DECOR_ITEMS.filter(it => decorNow().own.includes(it.id) && decorFits(it, slot));
  const cardRect = i => ({ x: 16 + i * 66, y: 300, w: 60, h: 48 });
  function editCards() { if (!slotSel) return []; return [null, ...fitList(DECOR_SLOT[slotSel])]; }
  // Kalau pilihan lebih dari 9 kartu, dibagi per halaman 8 kartu dengan tombol panah di kanan panel.
  const PAGE_PREV = { x: 550, y: 300, w: 37, h: 48 }, PAGE_NEXT = { x: 591, y: 300, w: 37, h: 48 };
  function editPages() { const n = editCards().length; return n <= 9 ? 1 : Math.ceil(n / 8); }
  function shownCards() { const all = editCards(), pages = editPages(); if (pages === 1) return all; editPage = Math.min(editPage, pages - 1); return all.slice(editPage * 8, editPage * 8 + 8); }
  function pageArrow(g, r, dir, on) {
    const hot = on && inRect(r, mouse[0], mouse[1]);
    px(g, r.x, r.y, r.w, r.h, '#2a1a12'); px(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, !on ? '#cfc2a4' : hot ? '#fffaf0' : '#e8dcc0');
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, c = on ? '#5a3a24' : '#a8997f';
    for (let i = 0; i < 6; i++) { const xx = cx + (dir < 0 ? 2 - i : -3 + i); px(g, xx, cy - 6 + i, 2, 1, c); px(g, xx, cy + 6 - i, 2, 1, c); }
  }
  function drawEdit(g) {
    shop.previewFront(g);
    const d = decorNow(), pulse = 0.55 + Math.sin(t * 4) * 0.25;
    DECOR_SLOTS.forEach(sl => {
      const b = sl.box, on = slotSel === sl.id, hot = inRect(b, mouse[0], mouse[1]), filled = !!d.slots[sl.id];
      g.globalAlpha = on ? 1 : hot ? 0.9 : filled ? 0.45 : pulse;
      const c = on ? '#ffd95a' : '#fff4d8';
      for (let x = b.x; x < b.x + b.w; x += 4) { px(g, x, b.y, 2, 1, c); px(g, x, b.y + b.h - 1, 2, 1, c); }
      for (let y = b.y; y < b.y + b.h; y += 4) { px(g, b.x, y, 1, 2, c); px(g, b.x + b.w - 1, y, 1, 2, c); }
      if (on) hotRect(g, b, 2);
      g.globalAlpha = 1;
      if (on || hot || !filled) {
        const nm = sl.name, w = textW(nm) + 8, lx = Math.max(2, Math.min(638 - w, b.x + b.w / 2 - w / 2)), ly = b.y < 30 || sl.labelBelow ? b.y + b.h + 2 : b.y - 12;
        g.globalAlpha = 0.86; px(g, lx, ly, w, 11, on ? '#5a3a10' : '#1c1519'); g.globalAlpha = 1; txtC(g, nm, lx + w / 2, ly + 3, on ? '#ffe9a0' : '#efe2c5');
      }
    });
    // panel pilihan hiasan
    card(g, EDIT_PANEL.x, EDIT_PANEL.y - 2, EDIT_PANEL.w, EDIT_PANEL.h + 2);
    if (!slotSel) {
      txtC(g, 'KETUK KOTAK PUTUS-PUTUS DI WARUNG UNTUK MEMASANG HIASAN', 320, 300, '#3a2214');
      txtC(g, 'HIASAN DIBELI DI TOKO INI, LALU DIPILIH DARI GUDANG', 320, 314, '#8a6a4a');
      txtC(g, 'MILIKMU: ' + d.own.length + ' DARI ' + DECOR_ITEMS.length + ' HIASAN', 320, 330, '#7a2823');
    } else {
      const sl = DECOR_SLOT[slotSel], cards = shownCards(), pages = editPages(), curId = d.slots[slotSel], hoverItem = cardHover >= 0 ? cards[cardHover] : undefined;
      const head = sl.name + ': ' + (hoverItem !== undefined ? (hoverItem ? hoverItem.name : 'KOSONGKAN') : curId ? DECOR_BY_ID[curId].name : 'KOSONG');
      txt(g, head, 16, 286, '#3a2214');
      if (cards.length === 1) txt(g, 'BELUM PUNYA HIASAN UNTUK TEMPAT INI. BELI DI RAK HIASAN.', 16, 318, '#8a6a4a');
      cards.forEach((it, i) => {
        const r = cardRect(i);
        if (r.x + r.w > 628) return;
        const on = it ? curId === it.id : !curId, hot = inRect(r, mouse[0], mouse[1]);
        px(g, r.x, r.y, r.w, r.h, on ? '#8a5a1a' : '#2a1a12'); px(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, on ? '#fff0c0' : hot ? '#fffaf0' : '#e8dcc0');
        if (it) {
          drawIcon(g, DecorArt.icon(it.id), r.x + 4, r.y + 4, r.w - 8, r.h - 8);
          const where = decorSlotOf(d, it.id);
          if (where && where.id !== slotSel) { px(g, r.x + r.w - 9, r.y + 3, 6, 6, '#2a1a12'); px(g, r.x + r.w - 8, r.y + 4, 4, 4, '#587a6d'); }
        } else { txtC(g, 'KOSONG', r.x + r.w / 2, r.y + 18, '#8a6a4a'); px(g, r.x + 18, r.y + 30, 24, 1, '#b8a888'); }
      });
      if (pages > 1) { pageArrow(g, PAGE_PREV, -1, editPage > 0); pageArrow(g, PAGE_NEXT, 1, editPage < pages - 1); txtC(g, (editPage + 1) + '/' + pages, 589, 291, '#8a6a4a'); }
      const legend = 'TITIK HIJAU: SEDANG DIPASANG DI TEMPAT LAIN';
      if (cards.some(it => it && decorSlotOf(d, it.id) && decorSlotOf(d, it.id).id !== slotSel)) txt(g, legend, (pages > 1 ? 566 : 624) - textW(legend), 286, '#5a7a6a');
    }
    topBar(g, 'EDIT WARUNG', '< SELESAI');
    drawNote(g, 264);
  }
  function editDown(x, y) {
    if (inRect(BACK, x, y)) { edit = false; slotSel = null; sfx('uiClose'); say('WARUNG SUDAH DIATUR', 2); return; }
    if (slotSel) {
      if (editPages() > 1) {
        if (inRect(PAGE_PREV, x, y)) { if (editPage > 0) { editPage--; sfx('uiTap'); } return; }
        if (inRect(PAGE_NEXT, x, y)) { if (editPage < editPages() - 1) { editPage++; sfx('uiTap'); } return; }
      }
      const cards = shownCards(), i = cards.findIndex((_, k) => inRect(cardRect(k), x, y) && cardRect(k).x + cardRect(k).w <= 628);
      if (i >= 0) {
        const it = cards[i];
        if (shop.placeDecor(slotSel, it ? it.id : null)) { sfx(it ? 'toolPick' : 'uiTap'); say(it ? it.name + ' DIPASANG' : DECOR_SLOT[slotSel].name + ' DIKOSONGKAN', 2); }
        return;
      }
    }
    if (y >= EDIT_PANEL.y - 2) return;
    // slot kecil di atas slot besar (dinding/meja lebih dulu daripada lampu dan kain)
    const order = ['mejaKiri', 'mejaTengah', 'mejaKanan', 'pojokKanan', 'dindingKiri', 'dindingKanan', 'kain', 'lampu'];
    const hit = order.map(id => DECOR_SLOT[id]).find(sl => inRect(sl.box, x, y));
    if (hit) { slotSel = slotSel === hit.id ? null : hit.id; editPage = 0; sfx('uiTap'); return; }
    slotSel = null;
  }

  return {
    enter() { t = 0; noteT = 0; arm = false; stamps = {}; edit = false; slotSel = null; drag = null; ensureArt(); const it = ITEMS.find(i => !full(i) && !blockedBy(i)); sel = it ? it.id : 'plates'; },
    move(x, y) {
      mouse = [x, y];
      if (edit) { const cards = shownCards(); cardHover = cards.findIndex((_, k) => inRect(cardRect(k), x, y)); return; }
      if (drag) { if (Math.abs(x - drag.x0) > 5) drag.moved = true; if (drag.moved) { cam = clamp(drag.cam0 - (x - drag.x0), 0, camMax); camGoal = cam; } }
    },
    clickable(x, y) {
      if (edit) return inRect(BACK, x, y) || DECOR_SLOTS.some(sl => inRect(sl.box, x, y) && y < EDIT_PANEL.y) || shownCards().some((_, k) => inRect(cardRect(k), x, y)) || (editPages() > 1 && (inRect(PAGE_PREV, x, y) || inRect(PAGE_NEXT, x, y)));
      return inRect(BACK, x, y) || inRect(BUY, x, y) || inRect(EDIT, x, y) || (cam > 1 && inRect(ARROW_L, x, y)) || (cam < camMax - 1 && inRect(ARROW_R, x, y)) || (y < 276 && !!worldAt(x, y));
    },
    down(x, y) {
      mouse = [x, y];
      if (edit) { editDown(x, y); return; }
      if (inRect(BACK, x, y)) { sfx('uiTap'); onLeave(); return; }
      if (inRect(BUY, x, y)) { buy(); return; }
      if (inRect(EDIT, x, y)) { edit = true; slotSel = null; arm = false; sfx('uiOpen'); return; }
      if (cam > 1 && inRect(ARROW_L, x, y)) { camGoal = Math.max(0, Math.floor((cam - 1) / 640) * 640); sfx('uiTap'); return; }
      if (cam < camMax - 1 && inRect(ARROW_R, x, y)) { camGoal = Math.min(camMax, Math.floor(cam / 640 + 1) * 640); sfx('uiTap'); return; }
      if (y < 276) drag = { x0: x, cam0: cam, moved: false };
    },
    up() {
      if (edit || !drag) { drag = null; return; }
      const d = drag; drag = null;
      if (d.moved) { camGoal = clamp(Math.round(cam / 640) * 640, 0, camMax); return; }
      const hit = worldAt(mouse[0], mouse[1]);
      if (hit) choose(hit); else arm = false;
    },
    key(k) {
      if (edit) { if (k === 'Escape') { edit = false; slotSel = null; } return; }
      if (k === 'ArrowLeft') camGoal = Math.max(0, Math.floor((cam - 1) / 640) * 640);
      if (k === 'ArrowRight') camGoal = Math.min(camMax, Math.floor(cam / 640 + 1) * 640);
    },
    isEditing: () => edit,
    update(dt) {
      t += dt; noteT = Math.max(0, noteT - dt);
      if (!drag) cam += (camGoal - cam) * Math.min(1, dt * 9);
      if (Math.abs(camGoal - cam) < 0.5 && !drag) cam = camGoal;
      Object.keys(stamps).forEach(id => { stamps[id].t += dt; if (stamps[id].t > 3) delete stamps[id]; });
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      ensureArt();
      if (edit) { drawEdit(g); return; }
      const ox = Math.round(cam);
      g.drawImage(roomArt, ox, 0, 640, 360, 0, 0, 640, 360);
      g.save(); g.translate(-ox, 0);
      ITEMS.forEach(it => { if (it.rect.x + it.rect.w > ox - 40 && it.rect.x < ox + 680) { drawItem(g, it); drawTag(g, it); } });
      ITEMS.forEach(it => { if (it.id !== sel && !drag && inRect(it.rect, mouse[0] + ox, mouse[1]) && mouse[1] < 276) { g.globalAlpha = 0.6; hotRect(g, it.rect); g.globalAlpha = 1; } });
      hotRect(g, cur().rect, 2);
      ITEMS.forEach(it => { if (full(it) && (!it.gear || it.info.max === 1 || stamps[it.id])) drawStamp(g, it); });
      g.restore();
      World.roomLight(g, []);
      drawArrow(g, ARROW_L, -1, cam > 1); drawArrow(g, ARROW_R, 1, cam < camMax - 1);
      // penanda bagian ruangan
      const sec = Math.round(cam / 640);
      for (let i = 0, n = Math.round(ROOM_W / 640), x0 = 320 - n * 7 + 2; i < n; i++) { px(g, x0 + i * 14, 268, 10, 3, '#1c1519'); px(g, x0 + 1 + i * 14, 269, 8, 1, i === sec ? '#e8b64c' : '#7c6b5d'); }
      drawPanels(g);
      topBar(g, 'TOKO PERABOT', '< KELUAR');
      drawNote(g);
    },
  };
}

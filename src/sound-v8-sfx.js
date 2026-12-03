// Suara V8 untuk aksi pemain: tombol & menu, kulkas/freezer, bahan, piring kayu, adonan, cobek,
// blender, tepung, uang, pelanggan, rolling door, toko, kos. Semua disintesis dari nol.

// Suara mengambil bahan menurut jenisnya (dipakai kulkas, freezer, rak bumbu, dan toko).
function pickSoundOf(id) {
  if (!id) return 'pickFood';
  const base = String(id).replace(/[+~^]$/, '');
  if (base.startsWith('sp:')) return 'jarPick';
  if (['beef', 'ayam', 'kambing', 'bebek', 'babi'].includes(base)) return 'pickMeat';
  if (['ikan', 'udang', 'cumi', 'kepiting'].includes(base)) return 'pickSeafood';
  if (['banana', 'mangga', 'jeruk', 'nanas'].includes(base)) return 'pickFruit';
  if (base === 'egg') return 'pickEgg';
  if (['chili', 'shallot', 'bawangputih', 'tomat', 'wortel', 'kentang', 'kol', 'terong'].includes(base)) return 'pickVeg';
  return 'pickPack';
}
// Bunyi pintu lemari menurut jenisnya.
const STORE_DOOR_SOUND = { cold: ['freezerOpen', 'freezerClose'], fresh: ['fridgeOpen', 'fridgeClose'] };

function makeSoundV8(k) {
  const T = makeV8Tools(k);
  const { rr, pick, buf, add, impact, noise, voice, peakNorm, emit, knock, scrape, grains, crinkleGrain, footstep, chime, marimba, lowpass, highpass, bandpass, jitter, MAT } = T;
  const S = {};

  // ===== Tombol, menu, dan umpan balik =====
  // Ketukan kayu kecil yang ramah untuk tombol dan pilihan.
  S.uiTap = (t, p = 1) => {
    const d = buf(0.12);
    add(d, knock('woodSmall', 1.32 * p * rr(0.98, 1.02), 1, 0.0006), 0, 0.055);
    add(d, peakNorm(noise({ dur: 0.012, filters: [['bp', 3600, 3600, 1.2]], a: 0.0003, d: 0.01, curve: 2 }), 1), 0, 0.012);
    emit(t, d, { send: 0.05 });
  };
  // Gagal / tidak bisa: dua ketukan marimba turun, lembut tapi jelas.
  S.deny = (t, p = 1) => {
    const d = buf(0.5);
    add(d, marimba(392 * p, 1, 0.22), 0, 0.075);
    add(d, marimba(311 * p, 1, 0.3), 0.105, 0.085);
    emit(t, d, { send: 0.08 });
  };
  // Panel terbuka: hembusan naik lalu ketukan; panel tertutup: hembusan turun.
  S.uiOpen = (t, p = 1) => {
    const d = buf(0.3);
    add(d, peakNorm(noise({ dur: 0.16, color: 'pink', filters: [['bp', 520, 2300, 1.1]], a: 0.11, d: 0.05, curve: 1.5 }), 1), 0, 0.02);
    add(d, knock('woodSmall', 1.5 * p, 1, 0.0005), 0.12, 0.04);
    emit(t, d, { send: 0.08 });
  };
  S.uiClose = (t, p = 1) => {
    const d = buf(0.3);
    add(d, peakNorm(noise({ dur: 0.14, color: 'pink', filters: [['bp', 2100, 520, 1.1]], a: 0.01, d: 0.13, curve: 1.6 }), 1), 0, 0.018);
    add(d, knock('woodSmall', 1.05 * p, 1, 0.0007), 0.1, 0.032);
    emit(t, d, { send: 0.06 });
  };
  // Saklar: tuas plastik berbunyi dua tahap (tekan lalu lepas pegas).
  S.switch = (t, p = 1) => {
    const d = buf(0.12);
    add(d, knock('switchPlastic', p * rr(0.97, 1.03), 1, 0.0004), 0, 0.05);
    add(d, knock('switchPlastic', 1.18 * p, 1, 0.0003), 0.022, 0.032);
    add(d, peakNorm(noise({ dur: 0.03, color: 'brown', filters: [['lp', 260, 260, 0.8]], a: 0.001, d: 0.025, curve: 2 }), 1), 0, 0.03);
    emit(t, d, { send: 0.04 });
  };
  // Halaman kertas dibalik: kepak cepat lalu jatuh pelan.
  S.pageTurn = (t, p = 1) => {
    const d = buf(0.36);
    let j = 1, nx = 0;
    add(d, peakNorm(noise({ dur: 0.22, color: 'white', filters: [['bp', 1500 * p, 4200 * p, 0.9], ['hs', 6000, 6000, 0.7, -6]], a: 0.04, d: 0.18, curve: 1.3, am: tt => { if (tt > nx) { j = rr(0.35, 1); nx = tt + rr(0.006, 0.02); } return j; } }), 1), 0, 0.03);
    add(d, peakNorm(noise({ dur: 0.06, color: 'pink', filters: [['lp', 1400, 600, 0.7]], a: 0.002, d: 0.055, curve: 1.8 }), 1), 0.22, 0.024);
    emit(t, d, { send: 0.06 });
  };
  S.page = (t, p = 1) => S.pageTurn(t, p * 1.05);
  // Buku resep dibuka / ditutup: sampul jatuh lembut, halaman berkibas.
  S.bookOpen = (t, p = 1) => {
    const d = buf(0.5);
    add(d, peakNorm(noise({ dur: 0.08, color: 'brown', filters: [['lp', 520, 240, 0.8]], a: 0.004, d: 0.075, curve: 1.6 }), 1), 0, 0.06);
    add(d, knock('woodCounter', 1.25 * p, 1, 0.002), 0.004, 0.03);
    let j = 1, nx = 0;
    add(d, peakNorm(noise({ dur: 0.28, filters: [['bp', 1800, 3600, 0.8]], a: 0.02, d: 0.26, curve: 1.6, am: tt => { if (tt > nx) { j = rr(0.2, 1); nx = tt + rr(0.008, 0.025); } return j; } }), 1), 0.05, 0.022);
    emit(t, d, { send: 0.08 });
  };
  S.bookClose = (t, p = 1) => {
    const d = buf(0.35);
    add(d, peakNorm(noise({ dur: 0.07, color: 'pink', filters: [['bp', 900, 2600, 0.8]], a: 0.05, d: 0.02, curve: 1 }), 1), 0, 0.018);
    add(d, peakNorm(noise({ dur: 0.09, color: 'brown', filters: [['lp', 600, 220, 0.8]], a: 0.002, d: 0.085, curve: 1.8 }), 1), 0.065, 0.075);
    add(d, knock('woodCounter', 1.1 * p, 1, 0.0025), 0.068, 0.035);
    emit(t, d, { send: 0.08 });
  };
  // Pilih resep: kertas diketuk + nada pendek.
  S.pickRecipe = (t, p = 1) => {
    const d = buf(0.6);
    add(d, marimba(784 * p, 1, 0.25), 0, 0.05);
    add(d, marimba(1175 * p, 1, 0.35), 0.075, 0.05);
    emit(t, d, { send: 0.18 });
  };
  // Simpan berhasil / muat: lonceng kecil naik.
  S.saveChime = (t, p = 1) => {
    const d = buf(1.3);
    add(d, chime(1568 * p, 1, 0.8), 0, 0.03);
    add(d, chime(2349 * p, 1, 0.9), 0.11, 0.032);
    add(d, peakNorm(noise({ dur: 0.5, filters: [['bp', 5200, 5200, 2]], a: 0.2, d: 0.3, curve: 1.4 }), 1), 0.05, 0.004);
    emit(t, d, { send: 0.35 });
  };
  S.loadChime = (t, p = 1) => {
    const d = buf(1.4);
    [1319, 1568, 2093].forEach((f, i) => add(d, chime(f * p, 1, 0.8), i * 0.085, 0.026));
    emit(t, d, { send: 0.35 });
  };
  // Papan BUKA/TUTUP dibalik: kayu berayun di rantai.
  S.signFlip = (t, p = 1) => {
    const d = buf(0.5);
    add(d, knock('woodPlate', 1.25 * p, 1, 0.0009), 0, 0.06);
    add(d, knock('woodPlate', 1.32 * p, 1, 0.0009), 0.07, 0.03);
    for (let i = 0; i < 4; i++) add(d, knock('key', rr(1.2, 1.5) * p, 1, 0.0002), 0.02 + i * rr(0.03, 0.05), 0.008 * (1 - i * 0.18));
    emit(t, d, { send: 0.1 });
  };

  // ===== Kulkas sayur, freezer daging, lemari =====
  S.fridgeOpen = (t, p = 1) => {
    const d = buf(0.9);
    add(d, peakNorm(noise({ dur: 0.09, color: 'brown', filters: [['bp', 170, 420, 2.4]], a: 0.004, d: 0.08, curve: 1.4 }), 1), 0, 0.11);
    add(d, grains(0.05, 900, () => crinkleGrain(rr(500, 1400), rr(0.2, 1))), 0.004, 0.012);
    add(d, knock('switchPlastic', 0.8 * p, 1, 0.0005), 0.002, 0.02);
    add(d, peakNorm(noise({ dur: 0.45, color: 'pink', filters: [['bp', 480, 900, 0.9]], a: 0.12, d: 0.33, curve: 1.4 }), 1), 0.05, 0.022);
    [0.085, 0.115].forEach((o, i) => add(d, peakNorm(impact({ modes: [[2480 * rr(0.96, 1.04), 0.12, 1], [5120, 0.06, 0.4]], hard: 0.0002 }), 1), o, 0.012 - i * 0.004));
    emit(t, d, { send: 0.12 });
  };
  S.fridgeClose = (t, p = 1) => {
    const d = buf(0.8);
    add(d, peakNorm(noise({ dur: 0.14, color: 'pink', filters: [['bp', 900, 420, 0.9]], a: 0.1, d: 0.04, curve: 1 }), 1), 0, 0.02);
    add(d, peakNorm(noise({ dur: 0.1, color: 'brown', filters: [['lp', 320, 130, 0.9]], a: 0.003, d: 0.095, curve: 1.7 }), 1), 0.13, 0.13);
    add(d, knock('woodCounter', 0.62 * p, 1, 0.003), 0.132, 0.05);
    add(d, knock('switchPlastic', 0.72 * p, 1, 0.0005), 0.15, 0.016);
    for (let i = 0; i < 3; i++) add(d, peakNorm(impact({ modes: [[2400 * rr(0.92, 1.08), 0.1, 1], [5000 * rr(0.95, 1.05), 0.05, 0.4]], hard: 0.0002 }), 1), 0.15 + i * rr(0.025, 0.05), 0.011 - i * 0.003);
    emit(t, d, { send: 0.12 });
  };
  S.freezerOpen = (t, p = 1) => {
    const d = buf(1.3);
    add(d, peakNorm(noise({ dur: 0.16, color: 'brown', filters: [['bp', 110, 300, 2.2]], a: 0.01, d: 0.15, curve: 1.3 }), 1), 0, 0.14);
    add(d, grains(0.08, 600, () => crinkleGrain(rr(400, 1100), rr(0.2, 1))), 0.01, 0.014);
    add(d, peakNorm(noise({ dur: 0.75, color: 'pink', filters: [['lp', 1700, 700, 0.6]], a: 0.16, d: 0.58, curve: 1.3 }), 1), 0.07, 0.03);
    add(d, grains(0.6, 22, () => ({ d: knock('ice', rr(0.9, 1.4), 1, 0.0002), v: rr(0.15, 1) }), 1.5), 0.12, 0.006);
    emit(t, d, { send: 0.14 });
  };
  S.freezerClose = (t, p = 1) => {
    const d = buf(0.9);
    add(d, peakNorm(noise({ dur: 0.12, color: 'pink', filters: [['bp', 700, 330, 0.9]], a: 0.09, d: 0.03, curve: 1 }), 1), 0, 0.02);
    add(d, peakNorm(noise({ dur: 0.14, color: 'brown', filters: [['lp', 240, 90, 0.9]], a: 0.003, d: 0.135, curve: 1.6 }), 1), 0.11, 0.17);
    add(d, knock('woodCounter', 0.45 * p, 1, 0.004), 0.112, 0.07);
    add(d, peakNorm(noise({ dur: 0.2, color: 'brown', filters: [['bp', 160, 90, 2]], a: 0.02, d: 0.18, curve: 1.5 }), 1), 0.16, 0.04);
    add(d, grains(0.25, 18, () => ({ d: knock('ice', rr(1, 1.5), 1, 0.0002), v: rr(0.2, 1) }), 1.5), 0.14, 0.005);
    emit(t, d, { send: 0.12 });
  };
  S.cabinetClose = (t, p = 1) => {
    const d = buf(0.4);
    add(d, peakNorm(noise({ dur: 0.09, color: 'pink', filters: [['bp', 700, 380, 1]], a: 0.07, d: 0.02, curve: 1 }), 1), 0, 0.012);
    add(d, knock('woodCounter', 1.25 * p, 1, 0.0016), 0.085, 0.075);
    add(d, knock('woodSmall', 1.6 * p, 1, 0.0005), 0.105, 0.02);
    emit(t, d, { send: 0.08 });
  };

  // ===== Mengambil bahan (dari kulkas, freezer, toko) =====
  // Sayur: daun berkeresek lalu pegangan lembut.
  S.pickVeg = (t, p = 1) => {
    const d = buf(0.3);
    add(d, grains(0.13, 320, kk => crinkleGrain(rr(1300, 3600) * p, rr(0.25, 1) * (1 - kk * 0.6))), 0, 0.024);
    add(d, peakNorm(noise({ dur: 0.06, color: 'brown', filters: [['lp', 420, 220, 0.7]], a: 0.003, d: 0.055, curve: 1.6 }), 1), 0.01, 0.05);
    emit(t, d, { send: 0.05 });
  };
  // Buah: tepukan telapak pada kulit buah yang halus.
  S.pickFruit = (t, p = 1) => {
    const d = buf(0.2);
    add(d, peakNorm(noise({ dur: 0.04, color: 'pink', filters: [['lp', 1500 * p, 700, 0.8]], a: 0.0015, d: 0.035, curve: 1.8 }), 1), 0, 0.05);
    add(d, peakNorm(voice({ dur: 0.07, f: kk => (170 - kk * 60) * p, r: 0.05 }), 1), 0, 0.035);
    add(d, grains(0.05, 200, () => crinkleGrain(rr(2000, 3200), rr(0.1, 0.5))), 0.03, 0.006);
    emit(t, d, { send: 0.05 });
  };
  // Daging: plastik pembungkus berkeresek dan dentum lembek.
  S.pickMeat = (t, p = 1) => {
    const d = buf(0.35);
    add(d, grains(0.17, 260, kk => crinkleGrain(rr(2200, 5600) * p, rr(0.2, 1) * (1 - kk * 0.4))), 0, 0.03);
    add(d, peakNorm(noise({ dur: 0.05, color: 'brown', filters: [['bp', 360, 260, 1.2]], a: 0.004, d: 0.045, curve: 1.5 }), 1), 0.02, 0.05);
    add(d, peakNorm(noise({ dur: 0.04, filters: [['bp', 900, 1400, 2.5]], a: 0.004, d: 0.035, curve: 1.6 }), 1), 0.03, 0.012);
    emit(t, d, { send: 0.05 });
  };
  // Hasil laut: es serut berderak, sedikit percikan basah.
  S.pickSeafood = (t, p = 1) => {
    const d = buf(0.4);
    add(d, grains(0.12, 140, kk => ({ d: knock('ice', rr(0.8, 1.3) * p, 1, rr(0.0002, 0.0006)), v: rr(0.2, 1) * (1 - kk * 0.5) })), 0, 0.03);
    add(d, peakNorm(noise({ dur: 0.1, filters: [['bp', 1700, 1100, 1.1]], a: 0.004, d: 0.09, curve: 1.6, am: jitter(0.3, 1) }), 1), 0, 0.03);
    add(d, peakNorm(noise({ dur: 0.08, filters: [['bp', 800, 2100, 3]], a: 0.01, d: 0.07, curve: 1.4 }), 1), 0.09, 0.016);
    emit(t, d, { send: 0.06 });
  };
  // Telur: cangkang beradu pelan dua kali.
  S.pickEgg = (t, p = 1) => {
    const d = buf(0.2);
    add(d, knock('shell', p * rr(0.96, 1.04), 1, 0.0004), 0, 0.03);
    add(d, knock('shell', 1.12 * p, 1, 0.0004), 0.045, 0.016);
    add(d, peakNorm(noise({ dur: 0.03, color: 'pink', filters: [['lp', 1200, 600, 0.7]], a: 0.002, d: 0.025, curve: 1.6 }), 1), 0, 0.015);
    emit(t, d, { send: 0.06 });
  };
  // Barang kemasan (tepung, kopi, botol) di toko.
  S.pickPack = (t, p = 1) => {
    const d = buf(0.25);
    add(d, knock('plastic', 1.6 * p, 1, 0.001), 0, 0.03);
    add(d, grains(0.08, 180, () => crinkleGrain(rr(1500, 4000), rr(0.2, 0.8))), 0.01, 0.014);
    emit(t, d, { send: 0.05 });
  };
  // Ambil makanan umum (dari piring, talenan, meja): genggaman lembut yang tetap terdengar.
  S.pickFood = (t, p = 1) => {
    const d = buf(0.15);
    add(d, peakNorm(noise({ dur: 0.045, color: 'pink', filters: [['bp', 900 * p, 1500 * p, 1]], a: 0.004, d: 0.04, curve: 1.6 }), 1), 0, 0.03);
    add(d, peakNorm(noise({ dur: 0.04, color: 'brown', filters: [['lp', 420, 220, 0.7]], a: 0.003, d: 0.035, curve: 1.6 }), 1), 0, 0.03);
    emit(t, d, { send: 0.04 });
  };
  // Radio: kenop berputar berdetak, speaker berbunyi pop; saat ganti lagu ada desis gelombang radio.
  S.radioClick = (t, p = 1) => {
    const d = buf(0.25);
    add(d, knock('switchPlastic', 0.75 * p, 1, 0.0005), 0, 0.05);
    add(d, knock('switchPlastic', 0.82 * p, 1, 0.0004), 0.03, 0.03);
    add(d, peakNorm(voice({ dur: 0.05, f: kk => 90 - kk * 40, a: 0.001, r: 0.04 }), 1), 0.035, 0.03);
    emit(t, d, { send: 0.06, pan: 0.5 });
  };
  S.radioTune = (t, p = 1) => {
    const d = buf(1);
    for (let i = 0; i < 4; i++) add(d, knock('switchPlastic', (0.7 + i * 0.03) * p, 1, 0.0005), i * 0.045, 0.03);
    let j = 1, nx = 0;
    add(d, peakNorm(noise({ dur: 0.62, filters: [['bp', 700, 2600, 1.6], ['peak', 1800, 1200, 3, 6]], a: 0.04, d: 0.5, curve: 1.3, am: tt => { if (tt > nx) { j = rr(0.3, 1); nx = tt + rr(0.01, 0.04); } return j; } }), 1), 0.05, 0.022);
    add(d, peakNorm(voice({ dur: 0.45, f: kk => 1500 - 900 * kk + 120 * Math.sin(kk * 40), a: 0.05, r: 0.2 }), 1), 0.12, 0.006);
    emit(t, d, { send: 0.1, pan: 0.5 });
  };
  // Mencelup irisan ke adonan kental.
  S.dip = (t, p = 1) => {
    const d = buf(0.35);
    add(d, peakNorm(noise({ dur: 0.1, color: 'brown', filters: [['lp', 900 * p, 300, 0.9]], a: 0.004, d: 0.09, curve: 1.6 }), 1), 0, 0.05);
    add(d, peakNorm(voice({ dur: 0.07, f: kk => (150 + 250 * kk) * p, a: 0.003, r: 0.04 }), 1), 0.02, 0.025);
    add(d, peakNorm(noise({ dur: 0.08, filters: [['bp', 600, 1300, 4]], a: 0.01, d: 0.07, curve: 1.4 }), 1), 0.07, 0.015);
    emit(t, d, { send: 0.05 });
  };
  // Centong nasi masuk ke nasi: butiran lengket berderak lembut.
  S.riceScoop = (t, p = 1) => {
    const d = buf(0.35);
    add(d, grains(0.14, 380, kk => crinkleGrain(rr(500, 1300) * p, rr(0.3, 1) * (1 - kk * 0.5))), 0, 0.03);
    add(d, peakNorm(noise({ dur: 0.07, color: 'brown', filters: [['lp', 500, 260, 0.7]], a: 0.005, d: 0.06, curve: 1.6 }), 1), 0.01, 0.04);
    add(d, knock('woodSmall', 1.1 * p, 1, 0.001), 0.1, 0.012);
    emit(t, d, { send: 0.05 });
  };
  // Tempat sampah: tutup diinjak terbuka.
  S.binOpen = (t, p = 1) => {
    const d = buf(0.35);
    add(d, knock('key', 0.45 * p, 1, 0.0006), 0, 0.012);
    add(d, peakNorm(impact({ modes: [[620 * p, 0.12, 1], [1480 * p, 0.08, 0.5], [2650 * p, 0.05, 0.25]], hard: 0.0008 }), 1), 0.04, 0.035);
    add(d, peakNorm(noise({ dur: 0.12, color: 'pink', filters: [['bp', 900, 1600, 0.9]], a: 0.03, d: 0.09, curve: 1.3 }), 1), 0, 0.01);
    emit(t, d, { send: 0.08 });
  };
  // Mengembalikan barang ke kulkas.
  S.storeReturn = (t, p = 1) => {
    const d = buf(0.2);
    add(d, peakNorm(noise({ dur: 0.05, color: 'brown', filters: [['lp', 500, 250, 0.7]], a: 0.003, d: 0.045, curve: 1.6 }), 1), 0, 0.05);
    add(d, knock('plastic', 1.25 * p, 1, 0.0009), 0.005, 0.018);
    emit(t, d, { send: 0.06 });
  };
  // Mengambil irisan dari talenan: gesekan kayu singkat.
  S.pickBoard = (t, p = 1) => {
    const d = buf(0.18);
    add(d, scrape(0.07, 1300 * p, 900 * p, 1.3, 1, 'pink', 0.7), 0, 0.025);
    add(d, knock('woodCounter', 1.9 * p, 1, 0.0012), 0, 0.03);
    emit(t, d, { send: 0.04 });
  };

  // ===== Piring kayu (nampan) =====
  S.trayPick = (t, p = 1) => {
    const d = buf(0.3);
    add(d, knock('woodPlate', 1.08 * p * rr(0.98, 1.02), 1, 0.0008), 0, 0.055);
    add(d, knock('woodPlate', 1.2 * p, 1, 0.0007), 0.032, 0.025);
    emit(t, d, { send: 0.07 });
  };
  S.trayDown = (t, p = 1) => {
    const d = buf(0.4);
    add(d, peakNorm(noise({ dur: 0.04, color: 'brown', filters: [['lp', 380, 200, 0.8]], a: 0.002, d: 0.035, curve: 1.6 }), 1), 0, 0.04);
    let at = 0, gap = 0.042, v = 0.07;
    for (let i = 0; i < 3; i++) { add(d, knock('woodPlate', p * rr(0.985, 1.015), 1, 0.0009), at, v); at += gap; gap *= 0.62; v *= 0.42; }
    emit(t, d, { send: 0.08 });
  };
  S.trayRack = (t, p = 1) => {
    const d = buf(0.3);
    add(d, knock('woodPlate', 1.22 * p, 1, 0.0007), 0, 0.06);
    add(d, knock('woodPlate', 1.3 * p, 1, 0.0006), 0.028, 0.022);
    emit(t, d, { send: 0.08 });
  };
  S.foodTray = (t, p = 1) => {
    const d = buf(0.25);
    add(d, peakNorm(noise({ dur: 0.05, color: 'brown', filters: [['lp', 460, 220, 0.8]], a: 0.003, d: 0.045, curve: 1.6 }), 1), 0, 0.05);
    add(d, knock('woodPlate', 1.02 * p, 1, 0.0018), 0.004, 0.024);
    emit(t, d, { send: 0.05 });
  };

  // ===== Adonan, cobek, blender, tepung =====
  S.doughPlop = (t, p = 1) => {
    const d = buf(0.3);
    add(d, peakNorm(noise({ dur: 0.07, filters: [['lp', 2600 * p, 380, 0.9]], a: 0.0008, d: 0.065, curve: 2.2 }), 1), 0, 0.06);
    add(d, peakNorm(voice({ dur: 0.09, f: kk => (125 - kk * 55) * p, a: 0.002, r: 0.07 }), 1), 0, 0.06);
    add(d, peakNorm(noise({ dur: 0.06, filters: [['bp', 650, 1150, 4]], a: 0.004, d: 0.055, curve: 1.4 }), 1), 0.018, 0.02);
    emit(t, d, { send: 0.06 });
  };
  S.doughLift = (t, p = 1) => {
    const d = buf(0.3);
    let j = 1, nx = 0;
    add(d, peakNorm(noise({ dur: 0.14, filters: [['bp', 320 * p, 1300 * p, 3]], a: 0.03, d: 0.11, curve: 1.2, am: tt => { if (tt > nx) { j = rr(0.2, 1); nx = tt + rr(0.003, 0.009); } return j; } }), 1), 0, 0.03);
    add(d, peakNorm(impact({ modes: [[620 * p, 0.03, 1], [1300 * p, 0.015, 0.3]], hard: 0.002 }), 1), 0.13, 0.03);
    emit(t, d, { send: 0.05 });
  };
  S.scoopPaste = (t, p = 1) => {
    const d = buf(0.3);
    add(d, peakNorm(noise({ dur: 0.1, filters: [['bp', 500 * p, 1100 * p, 3]], a: 0.01, d: 0.09, curve: 1.4, am: jitter(0.4, 1) }), 1), 0, 0.03);
    add(d, knock('stone', 1.1 * p, 1, 0.0006), 0.07, 0.016);
    add(d, peakNorm(noise({ dur: 0.05, color: 'brown', filters: [['lp', 420, 220, 0.8]], a: 0.004, d: 0.045, curve: 1.6 }), 1), 0.02, 0.04);
    emit(t, d, { send: 0.05 });
  };
  S.cobekDrop = (t, p = 1) => {
    const d = buf(0.3);
    add(d, knock('stone', 0.9 * p * rr(0.96, 1.04), 1, 0.0009), 0, 0.045);
    add(d, peakNorm(noise({ dur: 0.05, color: 'brown', filters: [['lp', 520, 260, 0.8]], a: 0.002, d: 0.045, curve: 1.6 }), 1), 0, 0.05);
    add(d, knock('stone', 1.05 * p, 1, 0.0007), 0.035, 0.012);
    emit(t, d, { send: 0.06 });
  };
  S.blenderButton = (t, p = 1) => {
    const d = buf(0.45);
    add(d, knock('switchPlastic', 0.62 * p, 1, 0.0007), 0, 0.09);
    add(d, peakNorm(voice({ dur: 0.32, wave: 'soft', f: kk => 55 + 95 * Math.sqrt(kk), a: 0.06, r: 0.12, env: kk => Math.min(1, kk * 3) }), 1), 0.02, 0.014);
    emit(t, d, { send: 0.05 });
  };
  S.flourScoop = (t, p = 1) => {
    const d = buf(0.4);
    add(d, peakNorm(noise({ dur: 0.12, color: 'pink', filters: [['lp', 2400 * p, 900, 0.7]], a: 0.01, d: 0.11, curve: 1.4, am: jitter(0.45, 1) }), 1), 0, 0.045);
    add(d, peakNorm(noise({ dur: 0.22, color: 'pink', filters: [['bp', 380, 260, 0.8]], a: 0.02, d: 0.2, curve: 1.6 }), 1), 0.06, 0.03);
    emit(t, d, { send: 0.06 });
  };
  S.flourCoat = (t, p = 1) => {
    const d = buf(0.35);
    let j = 1, nx = 0;
    add(d, peakNorm(noise({ dur: 0.24, filters: [['bp', 1600 * p, 2400 * p, 0.9]], a: 0.04, d: 0.2, curve: 1.3, am: tt => { if (tt > nx) { j = rr(0.3, 1); nx = tt + rr(0.01, 0.03); } return j; } }), 1), 0, 0.035);
    add(d, peakNorm(noise({ dur: 0.1, color: 'pink', filters: [['bp', 420, 300, 0.8]], a: 0.01, d: 0.09, curve: 1.6 }), 1), 0.12, 0.02);
    emit(t, d, { send: 0.05 });
  };
  S.flourPour = (t, p = 1) => {
    const d = buf(0.4);
    add(d, peakNorm(noise({ dur: 0.3, color: 'pink', filters: [['lp', 2000 * p, 700, 0.6]], a: 0.04, d: 0.26, curve: 1.3, am: jitter(0.5, 1) }), 1), 0, 0.05);
    emit(t, d, { send: 0.06 });
  };
  S.crumbs = (t, p = 1) => {
    const d = buf(0.35);
    add(d, grains(0.2, 420, kk => crinkleGrain(rr(1800, 5200) * p, rr(0.2, 1) * (1 - kk * 0.5))), 0, 0.03);
    add(d, grains(0.18, 120, () => crinkleGrain(rr(700, 1200), rr(0.3, 1))), 0.01, 0.025);
    emit(t, d, { send: 0.05 });
  };
  // Pisau filet (seafood) dan nakiri (sayur): potongan lebih jelas, tetap lembut.
  S.chopFine = (t, p = 1) => {
    const d = buf(0.2);
    add(d, peakNorm(noise({ dur: 0.035, filters: [['bp', 3200 * p, 5600 * p, 2.4]], a: 0.004, d: 0.03, curve: 1.5 }), 1), 0, 0.018);
    add(d, knock('woodCounter', 1.45 * p, 1, 0.0009), 0.022, 0.07);
    emit(t, d, { send: 0.04 });
  };
  S.chopCrisp = (t, p = 1) => {
    const d = buf(0.22);
    add(d, grains(0.025, 900, () => crinkleGrain(rr(1600, 3600) * p, rr(0.4, 1))), 0, 0.04);
    add(d, knock('woodCounter', 1.22 * p, 1, 0.0008), 0.012, 0.085);
    emit(t, d, { send: 0.04 });
  };

  // ===== Uang =====
  const coinHit = (p, v, hard = 0.0002) => ({ d: knock('coin', p * rr(0.88, 1.14), 1, hard), v });
  // Koin jatuh: pantulan makin rapat lalu berputar sebelum diam.
  function coinDrop(d, at, p, v) {
    let tt = at, gap = rr(0.05, 0.075), level = v;
    for (let i = 0; i < 4; i++) { const h = coinHit(p, level); add(d, h.d, tt, h.v); tt += gap; gap *= 0.55; level *= 0.45; }
    let g2 = 0.028;
    for (let i = 0; i < 7; i++) { add(d, knock('coin', p * 1.02, 1, 0.0002), tt, v * 0.07 * (1 - i / 8)); tt += g2; g2 *= 0.78; }
  }
  const noteRustle = (dur, v) => { let j = 1, nx = 0; return peakNorm(noise({ dur, filters: [['bp', 2600, 3800, 1.2]], a: dur * 0.2, d: dur * 0.8, curve: 1.3, am: tt => { if (tt > nx) { j = rr(0.2, 1); nx = tt + rr(0.004, 0.012); } return j; } }), v); };
  S.coinsPick = (t, p = 1) => {
    const d = buf(0.35);
    add(d, noteRustle(0.09, 1), 0, 0.016);
    add(d, scrape(0.06, 3600, 2600, 2, 1, 'white', 0.8), 0.01, 0.01);
    [0.02, 0.048, 0.07].forEach((o, i) => { const h = coinHit(p, 1); add(d, h.d, o, 0.022 - i * 0.005); });
    emit(t, d, { send: 0.1 });
  };
  S.coinsDown = (t, p = 1) => {
    const d = buf(0.9);
    add(d, noteRustle(0.07, 1), 0, 0.012);
    add(d, knock('woodCounter', 1.5, 1, 0.002), 0.004, 0.02);
    coinDrop(d, 0.02, p, 0.028);
    coinDrop(d, 0.09, p * 1.08, 0.02);
    emit(t, d, { send: 0.1 });
  };
  S.cashIn = (t, p = 1) => {
    const d = buf(1.5);
    add(d, noteRustle(0.12, 1), 0, 0.02);
    for (let i = 0; i < 7; i++) { const h = coinHit(p * rr(0.95, 1.1), rr(0.4, 1)); add(d, h.d, 0.05 + Math.random() ** 1.3 * 0.16, h.v * 0.024); }
    add(d, knock('woodCounter', 0.95 * p, 1, 0.002), 0.2, 0.05);
    add(d, chime(1319, 1, 0.8), 0.26, 0.016);
    add(d, chime(1760, 1, 1), 0.36, 0.015);
    emit(t, d, { send: 0.18 });
  };

  // ===== Pelanggan =====
  const SEATS = [-0.55, -0.2, 0.2, 0.55, -0.4, -0.3, -0.05, 0.05, 0.3, 0.4];
  // Kursi kayu bergeser dan berderit.
  function creak(dur, f, v) {
    let j = 0, nx = 0;
    const amp = jitter(0.3, 1, 0.008, 0.02);
    const d = voice({ dur, wave: 'soft', a: 0.01, r: 0.04, f: (kk, tt) => { if (tt > nx) { j = rr(-1, 1); nx = tt + rr(0.004, 0.012); } return f * (1 + j * 0.06 + kk * 0.15); }, env: (kk, tt) => amp(tt) });
    return peakNorm(bandpass(d, f * 2.5, 0.8), v);
  }
  const stoolScrape = (dur, f0, f1, v) => scrape(dur, f0, f1, 1.6, v, 'white', 0.85);
  S.guestArrive = (t, p = 1, seat = 0) => {
    const d = buf(1.6);
    [0, 0.37, 0.72].forEach((o, i) => add(d, footstep(1, 'tile', rr(0.96, 1.04)), o, 0.022 + i * 0.008));
    add(d, stoolScrape(0.2, 480, 720, 1), 0.98, 0.016);
    add(d, creak(0.13, 240, 1), 1.14, 0.008);
    add(d, peakNorm(noise({ dur: 0.07, color: 'brown', filters: [['lp', 300, 160, 0.8]], a: 0.004, d: 0.065, curve: 1.6 }), 1), 1.16, 0.03);
    emit(t, d, { pan: SEATS[seat] || 0, send: 0.12 });
  };
  S.guestLeave = (t, p = 1, seat = 0) => {
    const d = buf(1.8);
    add(d, creak(0.1, 260, 1), 0, 0.007);
    add(d, stoolScrape(0.24, 700, 430, 1), 0.06, 0.018);
    [0.36, 0.72, 1.07, 1.4].forEach((o, i) => add(d, footstep(1, 'tile', rr(0.96, 1.04)), o, 0.034 - i * 0.007));
    emit(t, d, { pan: SEATS[seat] || 0, send: 0.14 });
  };
  S.eatSip = (t, p = 1, seat = 0) => {
    const d = buf(0.9);
    add(d, peakNorm(noise({ dur: 0.24, filters: [['bp', 650, 1900, 4]], a: 0.03, d: 0.2, curve: 1.3, am: jitter(0.25, 1) }), 1), 0.02, 0.01);
    add(d, peakNorm(voice({ dur: 0.05, f: kk => 280 + kk * 200, a: 0.004, r: 0.03 }), 1), 0.3, 0.006);
    add(d, peakNorm(impact({ modes: [[2480 * rr(0.96, 1.04), 0.09, 1], [5120, 0.05, 0.4], [3600, 0.04, 0.2]], hard: 0.0003 }), 1), 0.58, 0.008);
    emit(t, d, { pan: SEATS[seat] || 0, send: 0.14 });
  };

  // Toples kerupuk: tutup kaca/pewter terangkat dan diletakkan lagi, kerupuk bergesek keluar.
  S.krupukTake = (t, p = 1) => {
    const d = buf(0.5);
    add(d, peakNorm(impact({ modes: [[2050 * p, 0.05, 1], [3300 * p, 0.03, 0.45], [1300 * p, 0.07, 0.45]], hard: 0.0005 }), 1), 0, 0.018);
    add(d, peakNorm(noise({ dur: 0.2, filters: [['bp', 2800, 2000, 1.1]], a: 0.012, d: 0.16, curve: 1.4, am: jitter(0.3, 1) }), 1), 0.03, 0.012);
    add(d, peakNorm(impact({ modes: [[1850 * p, 0.04, 1], [3050 * p, 0.025, 0.45]], hard: 0.0005 }), 1), 0.24, 0.012);
    emit(t, d, { pan: -0.7, send: 0.12 });
  };
  // Gigitan kerupuk: beberapa retakan kecil kering yang rapat, ditambah ketukan rendah di rahang.
  S.krupukCrunch = (t, p = 1, seat = 0) => {
    const d = buf(0.3);
    for (let k = 0; k < 5; k++) add(d, peakNorm(noise({ dur: 0.03, filters: [['bp', rr(2400, 4600), 2600, 0.9]], a: 0.0004, d: 0.024, curve: 2 }), 1), k * rr(0.016, 0.03), 0.02 - k * 0.002);
    add(d, peakNorm(voice({ dur: 0.05, f: kk => 190 - kk * 70, a: 0.002, r: 0.035 }), 1), 0, 0.012);
    emit(t, d, { pan: SEATS[seat] || 0, send: 0.1 });
  };

  // ===== Warung depan: jam dinding, rolling door =====
  S.clockTick = (t, p = 1, alt = 0) => {
    const d = buf(0.12), q = alt ? 0.86 : 1;
    add(d, peakNorm(impact({ modes: [[2350 * q, 0.01, 1], [4200 * q, 0.007, 0.4], [1500 * q, 0.018, 0.45]], hard: 0.0004 }), 1), 0, 0.011);
    add(d, peakNorm(impact({ modes: [[620 * q, 0.05, 1], [1420 * q, 0.03, 0.5]], hard: 0.0008 }), 1), 0.001, 0.01);
    emit(t, d, { send: 0.1, pan: 0.55 });
  };
  // Dentang jam meja (satu kali tiap jam penuh): lonceng kuningan kecil, lembut dan kusam.
  S.clockStrike = (t, p = 1) => {
    const d = buf(2.4);
    add(d, peakNorm(impact({ modes: [[392, 1.5, 1], [988, 0.8, 0.4], [1566, 0.45, 0.18], [2380, 0.2, 0.06]], hard: 0.0007 }), 1), 0, 0.02);
    emit(t, d, { send: 0.3, pan: 0.55 });
  };
  const slat = (p, v) => peakNorm(impact({ modes: MAT.sheetMetal(p).map(([f, t60, a]) => [f, t60 * 0.18, a]), hard: 0.0004, noise: 0.4, noiseF: 1800, noiseQ: 0.9, noiseDecay: 0.008 }), v);
  S.shutterRoll = (t, p = 1) => {
    const dur = 0.95, d = buf(dur + 0.3);
    let tt = 0, rate = 15;
    while (tt < dur) { add(d, slat(rr(1.7, 2.3) * p, 1), tt, rr(0.4, 1) * 0.02 * Math.min(1, tt * 8 + 0.3) * Math.min(1, (dur - tt) * 5)); tt += 1 / rate + rr(-0.008, 0.008); rate = Math.min(24, rate + 0.6); }
    add(d, peakNorm(noise({ dur, color: 'brown', filters: [['lp', 150, 150, 0.8]], a: 0.08, d: 0.25, h: dur - 0.33, curve: 1.2 }), 1), 0, 0.018);
    add(d, peakNorm(noise({ dur, filters: [['bp', 1300, 1100, 1.4]], a: 0.06, h: dur - 0.3, d: 0.24, curve: 1.2, am: jitter(0.2, 1) }), 1), 0, 0.009);
    emit(t, d, { send: 0.22 });
  };
  S.shutterSlam = (t, p = 1) => {
    const d = buf(1.4);
    add(d, peakNorm(noise({ dur: 0.18, color: 'brown', filters: [['lp', 240, 110, 0.9]], a: 0.006, d: 0.17, curve: 1.6 }), 1), 0, 0.05);
    add(d, peakNorm(voice({ dur: 0.2, f: kk => 96 - kk * 30, a: 0.006, r: 0.13 }), 1), 0, 0.016);
    add(d, peakNorm(impact({ modes: MAT.sheetMetal(p * 0.92), hard: 0.0009, noise: 0.5, noiseF: 1500, noiseQ: 0.7, noiseDecay: 0.02 }), 1), 0.002, 0.045);
    let tt = 0.06, gap = 0.05;
    for (let i = 0; i < 12; i++) { add(d, slat(rr(1.8, 2.6) * p, 1), tt, 0.014 * (1 - i / 13)); tt += gap * rr(0.7, 1.3); gap *= 0.93; }
    emit(t, d, { send: 0.3 });
  };

  // ===== Kos: cap stempel, kunci, bangun pagi =====
  S.stamp = (t, p = 1) => {
    const d = buf(0.35);
    add(d, peakNorm(noise({ dur: 0.06, color: 'brown', filters: [['lp', 700, 300, 0.8]], a: 0.002, d: 0.055, curve: 1.7 }), 1), 0, 0.07);
    add(d, peakNorm(voice({ dur: 0.06, f: kk => 160 - kk * 70, a: 0.001, r: 0.04 }), 1), 0, 0.04);
    add(d, peakNorm(noise({ dur: 0.02, filters: [['bp', 2200, 2200, 1]], a: 0.0005, d: 0.018, curve: 2 }), 1), 0, 0.014);
    add(d, knock('woodCounter', 1.1 * p, 1, 0.0015), 0.002, 0.03);
    emit(t, d, { send: 0.1 });
  };
  S.keyJingle = (t, p = 1) => {
    const d = buf(0.8);
    for (let i = 0; i < 7; i++) add(d, knock('key', rr(0.8, 1.35) * p, 1, 0.0002), Math.random() ** 1.5 * 0.28, rr(0.3, 1) * 0.02);
    add(d, peakNorm(noise({ dur: 0.2, filters: [['bp', 3800, 3800, 1.5]], a: 0.02, d: 0.18, curve: 1.5, am: jitter(0.2, 1) }), 1), 0.02, 0.002);
    emit(t, d, { send: 0.16 });
  };
  S.wakeChime = (t, p = 1) => {
    const d = buf(2.4);
    [1047, 1319, 1568, 2093].forEach((f, i) => add(d, chime(f * p, 1, 1.4), i * 0.16 + rr(0, 0.02), 0.024 - i * 0.003));
    add(d, peakNorm(noise({ dur: 1.2, filters: [['bp', 4200, 4200, 2]], a: 0.5, d: 0.7, curve: 1.4 }), 1), 0.05, 0.003);
    emit(t, d, { send: 0.45 });
  };
  S.timeFlow = (t, p = 1) => {
    const d = buf(2);
    add(d, peakNorm(noise({ dur: 1.6, color: 'pink', filters: [['bp', 900, 3400, 1.6]], a: 1.2, d: 0.4, curve: 1.4 }), 1), 0, 0.012);
    add(d, chime(1760 * p, 1, 1), 1.18, 0.012);
    emit(t, d, { send: 0.5 });
  };

  // ===== Kos: meja resepsionis (pena, buku tamu, kotak bayar, kunci, lonceng) =====
  // Goresan pena bertinta di kertas; arg = kecepatan gerak 0..1 (makin cepat makin tipis dan terang).
  S.penScratch = (t, p = 1, v = 0.5) => {
    v = Math.max(0, Math.min(1, +v || 0));
    const dur = 0.075 - v * 0.03, d = buf(dur + 0.02);
    add(d, scrape(dur, (2300 + v * 1500) * p, (3900 + v * 1200) * p, 1.7, 1, 'white', 0.85), 0, 0.011 + v * 0.01);
    add(d, scrape(dur * 0.9, 760 * p, 1250 * p, 1.1, 1, 'pink', 0.7), 0.003, 0.006);
    emit(t, d, { send: 0.03 });
  };
  // Memilih baris tarif: ujung pena menyentuh kertas, lalu lingkaran digores beberapa kali.
  S.inkMark = (t, p = 1) => {
    const d = buf(0.36);
    add(d, peakNorm(noise({ dur: 0.04, color: 'brown', filters: [['lp', 420, 220, 0.8]], a: 0.002, d: 0.036, curve: 1.6 }), 1), 0, 0.03);
    [0.03, 0.095, 0.16, 0.215].forEach((o, i) => add(d, scrape(0.05 + i * 0.004, 2800 + i * 350, 4300 - i * 150, 1.6, 1, 'white', 0.85), o, 0.012 - i * 0.0012));
    add(d, knock('woodSmall', 2.1 * p, 1, 0.0004), 0.27, 0.006);
    emit(t, d, { send: 0.05 });
  };
  // Lembaran uang meluncur di kayu, lalu masuk celah kotak dan jatuh pelan di dalamnya.
  S.billSlide = (t, p = 1) => {
    const d = buf(0.5);
    add(d, scrape(0.3, 640 * p, 1700 * p, 1.0, 1, 'pink', 0.65), 0, 0.016);
    add(d, noteRustle(0.2, 1), 0.02, 0.012);
    emit(t, d, { send: 0.08 });
  };
  S.billSlot = (t, p = 1) => {
    const d = buf(0.55);
    add(d, scrape(0.11, 2400, 4600, 1.8, 1, 'white', 0.7), 0, 0.012);
    add(d, noteRustle(0.1, 1), 0.04, 0.01);
    add(d, lowpass(knock('woodCounter', 0.62 * p, 1, 0.003), 900), 0.17, 0.05);
    add(d, lowpass(knock('woodSmall', 0.8 * p, 1, 0.002), 1400), 0.172, 0.02);
    emit(t, d, { send: 0.2 });
  };
  S.coinToss = (t, p = 1) => {
    const d = buf(0.5);
    coinDrop(d, 0, p, 0.014);
    add(d, scrape(0.12, 1500, 3200, 1.6, 1, 'white', 0.8), 0, 0.008);
    emit(t, d, { send: 0.1 });
  };
  S.coinSlot = (t, p = 1) => {
    const d = buf(0.8), inside = buf(0.6);
    add(d, knock('coin', p, 1, 0.0002), 0, 0.02);
    add(d, scrape(0.08, 2600, 1800, 2, 1, 'white', 0.8), 0.02, 0.008);
    coinDrop(inside, 0, p * 0.8, 0.02); lowpass(inside, 2600); add(d, inside, 0.12, 1);
    emit(t, d, { send: 0.22 });
  };
  // Cap LUNAS: bantalan karet menekan kertas, gagang kayu mengetuk meja, tinta basah mendecit.
  S.lunasStamp = (t, p = 1) => {
    const d = buf(0.55);
    add(d, peakNorm(noise({ dur: 0.09, color: 'brown', filters: [['lp', 520, 200, 0.8]], a: 0.002, d: 0.085, curve: 1.5 }), 1), 0, 0.09);
    add(d, peakNorm(voice({ dur: 0.1, f: kk => 130 - kk * 60, a: 0.001, r: 0.06 }), 1), 0, 0.06);
    add(d, knock('woodCounter', 0.95 * p, 1, 0.0015), 0.001, 0.05);
    add(d, knock('woodSmall', 1.5 * p, 1, 0.0009), 0.003, 0.02);
    add(d, scrape(0.09, 1400, 700, 1.0, 1, 'pink', 0.6), 0.03, 0.012);
    add(d, noteRustle(0.08, 1), 0.01, 0.012);
    emit(t, d, { send: 0.12 });
  };
  // Cap diangkat dari bantalan atau dari kertas: tinta basah melepas dengan decit tipis.
  S.stampLift = (t, p = 1) => {
    const d = buf(0.2);
    add(d, scrape(0.09, 900 * p, 2400 * p, 1.3, 1, 'pink', 0.7), 0, 0.012);
    add(d, knock('woodSmall', 1.1 * p, 1, 0.0007), 0.002, 0.012);
    emit(t, d, { send: 0.05 });
  };
  // Kunci diangkat dari pengaitnya: gemerincing, tik kuningan, lalu hembus jatuh.
  S.keyUnhook = (t, p = 1) => {
    const d = buf(0.9);
    for (let i = 0; i < 5; i++) add(d, knock('key', rr(0.78, 1.2) * p, 1, 0.0002), i * 0.045 + Math.random() * 0.02, 0.014);
    add(d, knock('key', 0.7 * p, 1, 0.0003), 0.28, 0.02);
    add(d, knock('woodSmall', 1.8 * p, 1, 0.0004), 0.285, 0.008);
    add(d, scrape(0.08, 2200, 3500, 1.6, 1, 'pink', 0.8), 0.3, 0.006);
    add(d, peakNorm(noise({ dur: 0.3, color: 'pink', filters: [['bp', 500, 1500, 1.2]], a: 0.2, d: 0.08, curve: 1.3 }), 1), 0.34, 0.006);
    emit(t, d, { send: 0.2 });
  };
  // Kunci mendarat di meja: label kayu mengetuk, cincin kuningan berdenting, memantul sekali lalu meluncur.
  S.keyDrop = (t, p = 1) => {
    const d = buf(0.9);
    add(d, knock('woodSmall', p, 1, 0.0006), 0, 0.045);
    add(d, knock('key', 0.9 * p, 1, 0.0002), 0.002, 0.03);
    add(d, knock('woodSmall', 1.15 * p, 1, 0.0006), 0.105, 0.02); add(d, knock('key', 1.1 * p, 1, 0.0002), 0.107, 0.014);
    add(d, knock('woodSmall', 1.3 * p, 1, 0.0006), 0.185, 0.008);
    [0.06, 0.12, 0.19, 0.27].forEach((o, i) => add(d, knock('key', rr(1.1, 1.5) * p, 1, 0.0002), o, 0.006 * (1 - i * 0.2)));
    add(d, scrape(0.08, 800, 400, 1.2, 1, 'pink', 0.6), 0.2, 0.006);
    emit(t, d, { send: 0.15 });
  };
  // Buku tamu ditutup: udara terdorong halaman, lalu bunyi berat sampul kulit di atas meja.
  S.ledgerShut = (t, p = 1) => {
    const d = buf(0.8);
    add(d, peakNorm(noise({ dur: 0.2, filters: [['bp', 900, 2200, 0.8]], a: 0.12, d: 0.08, curve: 1.2, am: jitter(0.3, 1) }), 1), 0, 0.016);
    add(d, peakNorm(noise({ dur: 0.14, color: 'brown', filters: [['lp', 380, 150, 0.8]], a: 0.002, d: 0.13, curve: 1.6 }), 1), 0.2, 0.09);
    add(d, peakNorm(voice({ dur: 0.18, f: kk => 92 - kk * 38, a: 0.002, r: 0.12 }), 1), 0.2, 0.05);
    add(d, knock('woodCounter', 0.8 * p, 1, 0.004), 0.2, 0.035);
    add(d, creak(0.14, 190 * p, 1), 0.22, 0.004);
    emit(t, d, { send: 0.2 });
  };
  // Buku bergeser di alas kulit.
  S.bookSlide = (t, p = 1) => {
    const d = buf(0.5);
    add(d, scrape(0.3, 260 * p, 520 * p, 1.0, 1, 'pink', 0.7), 0, 0.02);
    add(d, scrape(0.28, 900, 1500, 1.2, 1, 'white', 0.8), 0.02, 0.006);
    add(d, knock('woodCounter', 0.9 * p, 1, 0.003), 0.3, 0.012);
    emit(t, d, { send: 0.1 });
  };
  // Lonceng meja kuningan: sekali tekan, dentingnya panjang.
  S.deskBell = (t, p = 1) => {
    const d = buf(2.2);
    add(d, knock('key', 1.3 * p, 1, 0.0002), 0, 0.016);
    add(d, chime(1397 * p, 1, 1.9), 0.004, 0.034);
    add(d, chime(1397 * p * 1.505, 1, 1.2), 0.004, 0.01);
    add(d, chime(2794 * p * 1.003, 1, 0.9), 0.004, 0.005);
    emit(t, d, { send: 0.3 });
  };

  // ===== Pintu tempat-tempat di jalan =====
  // Toko Makmur: lonceng kuningan kecil di daun pintu.
  S.marketDoor = (t, p = 1) => {
    const d = buf(1.6);
    add(d, peakNorm(noise({ dur: 0.3, color: 'pink', filters: [['bp', 500, 900, 0.8]], a: 0.12, d: 0.18, curve: 1.3 }), 1), 0, 0.012);
    [0, 0.12, 0.21, 0.33].forEach((o, i) => add(d, chime(pick([1397, 1568, 1661]) * p, 1, 0.8), 0.04 + o, 0.018 * (1 - i * 0.2)));
    emit(t, d, { send: 0.3 });
  };
  // Kos: gagang pintu kayu, engsel berderit, pintu tertutup pelan.
  S.kosDoor = (t, p = 1) => {
    const d = buf(1.1);
    add(d, knock('key', 0.7 * p, 1, 0.0003), 0, 0.012);
    add(d, knock('woodSmall', 1.2 * p, 1, 0.0006), 0.004, 0.02);
    add(d, creak(0.38, 330 * p, 1), 0.08, 0.006);
    add(d, peakNorm(noise({ dur: 0.25, color: 'pink', filters: [['bp', 400, 700, 0.8]], a: 0.1, d: 0.15, curve: 1.3 }), 1), 0.1, 0.01);
    add(d, knock('woodCounter', 0.85 * p, 1, 0.003), 0.55, 0.05);
    add(d, knock('woodSmall', 1.4 * p, 1, 0.0005), 0.57, 0.012);
    emit(t, d, { send: 0.18 });
  };
  // Kembali ke jalan: pintu ditutup dari luar, suara luar terbuka.
  S.streetDoor = (t, p = 1) => {
    const d = buf(0.7);
    add(d, peakNorm(noise({ dur: 0.18, color: 'pink', filters: [['bp', 600, 350, 0.8]], a: 0.12, d: 0.06, curve: 1 }), 1), 0, 0.012);
    add(d, knock('woodCounter', 0.8 * p, 1, 0.003), 0.17, 0.05);
    add(d, knock('woodSmall', 1.35 * p, 1, 0.0005), 0.19, 0.014);
    emit(t, d, { send: 0.18 });
  };

  // ===== Toko Makmur =====
  S.aisleWalk = (t, p = 1) => {
    const d = buf(0.7);
    add(d, footstep(1, 'tile', rr(1.02, 1.08)), 0, 0.022);
    add(d, footstep(1, 'tile', rr(1.02, 1.08)), 0.3, 0.02);
    add(d, knock('plastic', 1.3 * p, 1, 0.001), 0.12, 0.008);
    add(d, peakNorm(noise({ dur: 0.25, color: 'pink', filters: [['bp', 700, 1300, 0.9]], a: 0.08, d: 0.17, curve: 1.3 }), 1), 0.05, 0.006);
    emit(t, d, { send: 0.14 });
  };
  S.tossWhoosh = (t, p = 1) => {
    const d = buf(0.25);
    add(d, peakNorm(noise({ dur: 0.16, color: 'pink', filters: [['bp', 420 * p, 1700 * p, 1.5]], a: 0.11, d: 0.05, curve: 1.2 }), 1), 0, 0.02);
    emit(t, d, { send: 0.06 });
  };
  S.basketLand = (t, p = 1) => {
    const d = buf(0.4);
    add(d, peakNorm(noise({ dur: 0.05, color: 'brown', filters: [['lp', 480, 240, 0.8]], a: 0.002, d: 0.045, curve: 1.6 }), 1), 0, 0.05);
    add(d, knock('plastic', p * rr(0.94, 1.06), 1, 0.0012), 0.002, 0.035);
    add(d, knock('plastic', 1.12 * p, 1, 0.0009), 0.05, 0.01);
    add(d, knock('plastic', 1.2 * p, 1, 0.0008), 0.085, 0.005);
    emit(t, d, { send: 0.08 });
  };
  // Mesin kasir: tombol mekanis, lonceng, laci uang meluncur keluar.
  S.register = (t, p = 1) => {
    const d = buf(1.8);
    [0, 0.09, 0.17].forEach((o, i) => { add(d, knock('switchPlastic', 0.55 * p, 1, 0.0008), o, 0.03); add(d, knock('woodSmall', 0.9 * p, 1, 0.001), o + 0.004, 0.02); });
    add(d, chime(1760 * p, 1, 1.2), 0.28, 0.028);
    add(d, chime(1760 * p * 2.01, 1, 0.6), 0.28, 0.004);
    add(d, scrape(0.16, 520, 320, 1.4, 1, 'pink', 0.6), 0.31, 0.03);
    add(d, knock('woodCounter', 0.85 * p, 1, 0.002), 0.46, 0.05);
    for (let i = 0; i < 4; i++) { const h = coinHit(p, 1); add(d, h.d, 0.47 + i * rr(0.02, 0.05), 0.012 * (1 - i * 0.2)); }
    emit(t, d, { send: 0.2 });
  };

  // ===== Kasir Toko Makmur =====
  // Bip scanner: nada pendek bersih dengan klik kecil di awal.
  S.scanBeep = (t, p = 1) => {
    const d = buf(0.12);
    add(d, peakNorm(voice({ dur: 0.08, f: () => 1760 * p, a: 0.006, r: 0.025 }), 1), 0, 0.016);
    add(d, peakNorm(voice({ dur: 0.08, f: () => 3520 * p, a: 0.006, r: 0.025 }), 1), 0, 0.0015);
    emit(t, d, { send: 0.08 });
  };
  // Batal: dua bip turun yang lebih rendah.
  S.scanVoid = (t, p = 1) => {
    const d = buf(0.3);
    add(d, peakNorm(voice({ dur: 0.07, f: () => 990 * p, a: 0.003, r: 0.015, wave: 'tri' }), 1), 0, 0.02);
    add(d, peakNorm(voice({ dur: 0.09, f: () => 740 * p, a: 0.003, r: 0.02, wave: 'tri' }), 1), 0.1, 0.02);
    add(d, scrape(0.12, 900, 500, 1.2, 1, 'pink', 0.6), 0.04, 0.006);
    emit(t, d, { send: 0.08 });
  };
  // Printer struk termal: motor langkah berdesing cepat lalu kertas terdorong.
  S.receiptPrint = (t, p = 1) => {
    const d = buf(0.55), n = Math.floor(0.38 * T.SR);
    const buzz = new Float32Array(n);
    for (let i = 0; i < n; i++) { const tt = i / T.SR, step = (tt * 310) % 1; buzz[i] = (step < 0.18 ? 1 : 0) * (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(tt * 40)); }
    add(d, peakNorm(bandpass(buzz, 2100 * p, 1.1), 1), 0, 0.012);
    add(d, peakNorm(voice({ dur: 0.38, f: () => 310 * p, wave: 'soft', a: 0.01, r: 0.04 }), 1), 0, 0.006);
    add(d, peakNorm(noise({ dur: 0.05, filters: [['bp', 3000, 1800, 1.2]], a: 0.004, d: 0.045, curve: 1.6 }), 1), 0.4, 0.008);
    emit(t, d, { send: 0.06 });
  };
  // Lembar uang ditaruh di nampan karet.
  S.noteTender = (t, p = 1) => {
    const d = buf(0.25);
    add(d, noteRustle(0.08, 1), 0, 0.016);
    add(d, peakNorm(noise({ dur: 0.03, color: 'pink', filters: [['bp', 900 * p, 600 * p, 0.9]], a: 0.002, d: 0.028, curve: 1.6 }), 1), 0.06, 0.02);
    add(d, knock('plastic', 1.5 * p, 1, 0.0015), 0.062, 0.008);
    emit(t, d, { send: 0.06 });
  };
  // Koin ditaruh di nampan: dentang kecil yang cepat diredam karet.
  S.coinTender = (t, p = 1) => {
    const d = buf(0.35);
    const h = coinHit(p, 1); add(d, lowpass(h.d, 7000), 0, 0.02);
    add(d, knock('coin', p * 1.04, 1, 0.0003), 0.045, 0.008);
    add(d, knock('plastic', 1.6 * p, 1, 0.001), 0.001, 0.01);
    emit(t, d, { send: 0.08 });
  };
  // Semua belanjaan masuk kresek sekaligus: plastik berkeresek ramai lalu mengendap.
  S.bagFill = (t, p = 1) => {
    const d = buf(0.7);
    add(d, grains(0.42, 420, k2 => crinkleGrain(rr(1400, 4300) * p, rr(0.3, 1) * (1 - k2 * 0.6))), 0, 0.02);
    for (let i = 0; i < 5; i++) add(d, peakNorm(noise({ dur: 0.05, color: 'brown', filters: [['lp', 420, 200, 0.8]], a: 0.003, d: 0.045, curve: 1.6 }), 1), 0.03 + i * rr(0.05, 0.08), 0.03 * (1 - i * 0.12));
    emit(t, d, { send: 0.1 });
  };
  // Kresek diikat: dua tarikan plastik cepat.
  S.bagTie = (t, p = 1) => {
    const d = buf(0.5);
    [0, 0.16].forEach((o, i) => {
      add(d, grains(0.1, 520, () => crinkleGrain(rr(1500, 4200) * p, rr(0.4, 1))), o, 0.016);
      add(d, scrape(0.1, 1300 + i * 400, 2700, 1.3, 1, 'pink', 0.8), o, 0.01);
    });
    emit(t, d, { send: 0.08 });
  };

  // Suasana (burung, jangkrik, ayam, guntur) dan tekstur loop.
  const amb = typeof makeAmbienceV8 === 'function' ? makeAmbienceV8(T, S, k) : { loopBuffer: () => null };

  // Penguatan akhir tiap suara (hasil ukur loudness di lab audio).
  T.mixDesk(S, {
    noteTender: 2, coinTender: 1.5, scanBeep: 0.85, receiptPrint: 1.2,
    penScratch: 3, inkMark: 1.8, billSlide: 2.5, billSlot: 1.2, coinToss: 2.5, coinSlot: 1.8, lunasStamp: 0.45, stampLift: 3, keyUnhook: 1.6, keyDrop: 1.4, ledgerShut: 0.5, bookSlide: 1.8, deskBell: 1,
    uiTap: 2.6, uiClose: 1.5, deny: 0.5,  doughPlop: 0.8, saveChime: 0.8, loadChime: 0.8,
    pickEgg: 4.6, pickPack: 2.7, pickVeg: 1.3, switch: 2.8, pickBoard: 2.2, storeReturn: 2.2, foodTray: 2.4, trayPick: 1.7, trayRack: 1.7, trayDown: 1.2, cobekDrop: 1.8,
    fridgeOpen: 0.6, fridgeClose: 0.45, pickFood: 1, radioClick: 1, radioTune: 1, clockTick: 5, clockStrike: 2.2, krupukTake: 2.2, krupukCrunch: 2.6, eatSip: 2.3, aisleWalk: 1.7, basketLand: 2, tossWhoosh: 1.2, blenderButton: 0.9, shutterRoll: 1.1, shutterSlam: 0.85, birdChirp: 0.35, cricket: 0.7, rooster: 0.6, thunder: 0.5, freezerOpen: 0.45, freezerClose: 0.28, pickSeafood: 1.4, scoopPaste: 1.3, doughLift: 1.3, chopFine: 1.6,
  });
  return { S, T, loopBuffer: amb.loopBuffer };
}

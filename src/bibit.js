// Toko Bibit dan Tanaman (Pasar Besar): ruang dalam toko, dibuka dari toko BIBIT di src/pasar.js (mode 'bibit' di src/main.js).
// Bahasa tampilan sama dengan Toko Alat: bilah atas (KELUAR, nama tempat, uang), ruangan penuh, label harga di barang,
// dua kartu di bawah (info benih dan kasir), tombol BELI ketuk dua kali.
// Delapan kantong benih sayur berjajar di rak (daftar dan harga ada di src/seeds.js, `SEEDS`). Ketuk kantong untuk memilih,
// atur jumlah dengan tombol - dan + (1 sampai 10 kantong sekali beli), lalu BELI. Satu kantong = satu tanaman di satu slot kebun.
// Stok benih tersimpan di `world.seeds` (`shop.seedCount`, `shop.buySeed`), maksimal SEED_MAX per jenis. Benih dipakai untuk menanam di kebun (src/kebun.js).
// Lapisan diam digambar sekali (paintRoom); kantong, sorotan, label harga, angka stok, dan cahaya ruangan digambar tiap frame.

function createBibit(shop, onLeave) {
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const PK = i => ({ x: 15 + i * 78, y: 92, w: 60, h: 78 });                  // kantong ke-i di rak (bisa diketuk)
  const PLATE = i => ({ x: 12 + i * 78, y: 180, w: 66 });                      // label harga di bawah kantong
  const MINUS = { x: 464, y: 296, w: 26, h: 20 }, PLUS = { x: 598, y: 296, w: 26, h: 20 }, BUY = { x: 464, y: 322, w: 160, h: 24 };
  const QMAX = 10;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  let t = 0, mouse = [320, 180], note = '', noteT = 0, arm = false, sel = 0, qty = 1, layerArt = null, pops = [];
  const packArt = {}, vegArt = {};
  const say = (text, secs = 2.6) => { note = text; noteT = secs; };
  const cur = () => SEEDS[sel];
  const own = id => shop.seedCount(id);
  const maxQty = () => Math.max(1, Math.min(QMAX, SEED_MAX - own(cur().id)));

  // ---------- gambar kecil ----------
  function stack(g, x, yb, n) {
    // tumpukan pot tanah liat kosong, makin ke atas makin kecil
    for (let i = 0; i < n; i++) {
      const y = yb - 8 - i * 6, w = 18 - i * 2, x0 = x - (w >> 1);
      px(g, x0 - 1, y, w + 2, 3, '#2a1a12'); px(g, x0, y + 1, w, 1, '#c27a4c'); px(g, x0, y + 2, w, 1, '#8f4f2e');
      px(g, x0 + 1, y + 3, w - 2, 5, '#2a1a12'); px(g, x0 + 2, y + 3, w - 4, 4, '#a85f3a'); px(g, x0 + 2, y + 3, 2, 4, '#c98558'); px(g, x0 + w - 5, y + 3, 2, 4, '#7f4529');
    }
    px(g, x - 9, yb - 1, 19, 1, 'rgba(0,0,0,.25)');
  }
  function can(g, x, yb) {
    // penyiram seng
    px(g, x, yb - 16, 20, 16, '#2a1a12'); px(g, x + 1, yb - 15, 18, 14, '#8a949c'); px(g, x + 1, yb - 15, 2, 14, '#b8c2c8'); px(g, x + 1, yb - 6, 18, 1, '#667078'); px(g, x + 1, yb - 15, 18, 1, '#a4aeb6');
    for (let i = 0; i < 12; i++) { px(g, x + 20 + i, yb - 14 - Math.floor(i * 0.6), 2, 2, '#2a1a12'); px(g, x + 20 + i, yb - 13 - Math.floor(i * 0.6), 1, 1, '#8a949c'); }
    px(g, x + 31, yb - 22, 5, 5, '#2a1a12'); px(g, x + 32, yb - 21, 3, 3, '#8a949c');
    px(g, x + 3, yb - 22, 14, 1, '#2a1a12'); px(g, x + 3, yb - 22, 1, 6, '#2a1a12'); px(g, x + 16, yb - 22, 1, 6, '#2a1a12');
  }
  function sack(g, x, yb) {
    // karung tanah
    px(g, x, yb - 24, 26, 24, '#2a1a12'); px(g, x + 1, yb - 23, 24, 22, '#a88c60'); px(g, x + 1, yb - 23, 3, 22, '#c8aa7c'); px(g, x + 22, yb - 23, 3, 22, '#7a6240');
    px(g, x + 3, yb - 28, 20, 6, '#2a1a12'); px(g, x + 4, yb - 27, 18, 4, '#a88c60'); px(g, x + 4, yb - 25, 18, 2, '#4a3220');
    px(g, x + 2, yb - 17, 22, 9, '#ece4cc'); txtC(g, 'TANAH', x + 13, yb - 15, '#2f4a3a');
  }
  function crate(g, x, yb) {
    // peti kayu berisi gagang sekop tangan
    [[9, 14, '#8a5e3c'], [19, 17, '#a8794c'], [29, 13, '#8a5e3c']].forEach(([dx, h, c]) => { px(g, x + dx, yb - 12 - h, 3, h, '#2a1a12'); px(g, x + dx + 1, yb - 12 - h, 1, h, c); px(g, x + dx, yb - 14, 3, 2, '#6a6a72'); });
    px(g, x, yb - 14, 40, 14, '#2a1a12'); px(g, x + 1, yb - 13, 38, 12, '#7a5638'); px(g, x + 1, yb - 13, 38, 1, '#a8794c');
    px(g, x + 1, yb - 8, 38, 1, '#4a3220'); px(g, x + 1, yb - 4, 38, 1, '#4a3220'); px(g, x + 4, yb - 13, 1, 12, '#4a3220'); px(g, x + 35, yb - 13, 1, 12, '#4a3220');
  }
  // perkakas di dinding: sekop, garpu tangan, sendok tanam, gunting
  const nail = (g, x, y) => { px(g, x, y, 2, 2, '#2a1a12'); px(g, x, y, 1, 1, '#b8923c'); };
  function shovel(g, x, y) {
    nail(g, x, y - 3);
    px(g, x - 2, y, 6, 3, '#2a1a12'); px(g, x - 1, y + 1, 4, 1, '#8a5e3c');
    px(g, x, y + 3, 2, 12, '#2a1a12'); px(g, x, y + 3, 1, 12, '#b0845a');
    px(g, x - 3, y + 14, 8, 12, '#2a1a12'); px(g, x - 2, y + 15, 6, 10, '#8e98a2'); px(g, x - 2, y + 15, 2, 10, '#c0c8d0'); px(g, x - 1, y + 25, 4, 2, '#2a1a12');
  }
  function trowel(g, x, y) {
    nail(g, x, y - 3);
    px(g, x - 1, y, 5, 10, '#2a1a12'); px(g, x, y + 1, 3, 8, '#a8794c'); px(g, x, y + 1, 1, 8, '#c99a68');
    px(g, x - 1, y + 10, 5, 2, '#2a1a12'); px(g, x, y + 10, 3, 1, '#7a7a82');
    px(g, x - 2, y + 12, 7, 8, '#2a1a12'); px(g, x - 1, y + 12, 5, 7, '#8e98a2'); px(g, x - 1, y + 12, 1, 7, '#c0c8d0'); px(g, x, y + 20, 3, 3, '#2a1a12'); px(g, x + 1, y + 20, 1, 2, '#8e98a2');
  }
  function fork(g, x, y) {
    nail(g, x, y - 3);
    px(g, x - 1, y, 5, 10, '#2a1a12'); px(g, x, y + 1, 3, 8, '#a8794c'); px(g, x, y + 1, 1, 8, '#c99a68');
    px(g, x - 2, y + 10, 7, 3, '#2a1a12'); px(g, x - 1, y + 10, 5, 2, '#8e98a2');
    [-2, 1, 4].forEach(dx => { px(g, x + dx, y + 13, 2, 10, '#2a1a12'); px(g, x + dx, y + 13, 1, 9, '#8e98a2'); });
  }
  function shears(g, x, y) {
    nail(g, x, y - 3);
    for (let i = 0; i < 14; i++) { px(g, x + 1 - Math.round(i * 0.18), y + i, 2, 1, '#2a1a12'); px(g, x + 2 + Math.round(i * 0.18), y + i, 2, 1, '#2a1a12'); }
    px(g, x, y + 14, 5, 2, '#2a1a12'); px(g, x - 2, y + 16, 3, 9, '#2a1a12'); px(g, x - 1, y + 16, 1, 8, '#9a3a2c'); px(g, x + 4, y + 16, 3, 9, '#2a1a12'); px(g, x + 5, y + 16, 1, 8, '#9a3a2c');
    px(g, x + 1, y + 1, 1, 12, '#aab4bc'); px(g, x + 3, y + 1, 1, 12, '#8e98a2');
  }
  function lamp(g, x, len) {
    // lampu gantung kuningan, cahayanya jatuh lembut ke dinding
    const y0 = 44 + len;
    g.globalAlpha = 0.1; ell(g, x, y0 + 22, 46, 26, '#ffd98f'); g.globalAlpha = 0.08; ell(g, x, y0 + 22, 28, 16, '#fff0b8'); g.globalAlpha = 1;
    px(g, x, 44, 1, len, '#2a1a12');
    for (let k = 0; k < 7; k++) { const w = 6 + k * 2; px(g, x - (w >> 1) - 1, y0 + k, w + 2, 1, '#2a1a12'); px(g, x - (w >> 1), y0 + k, w, 1, k < 2 ? '#e0c070' : k < 5 ? '#b8923c' : '#8a6a28'); }
    px(g, x - 9, y0 + 7, 19, 1, '#2a1a12'); px(g, x - 3, y0 + 8, 7, 3, '#fff0b8'); px(g, x - 2, y0 + 8, 5, 1, '#ffffff');
  }
  function sign(g, nm, cx) {
    // papan nama: kayu hijau tua berbingkai kuningan
    const pw = textW(nm) + 30, x0 = Math.round(cx - pw / 2);
    px(g, x0, 46, pw, 17, '#2a1a12'); px(g, x0 + 1, 47, pw - 2, 15, '#b8923c'); px(g, x0 + 2, 48, pw - 4, 13, '#1f3a2c'); px(g, x0 + 2, 48, pw - 4, 1, '#34594a');
    px(g, x0 + 4, 50, 1, 9, '#b8923c'); px(g, x0 + pw - 5, 50, 1, 9, '#b8923c'); txtC(g, nm, cx, 52, '#efe2c5');
    px(g, x0 + 8, 40, 1, 6, '#2a1a12'); px(g, x0 + pw - 9, 40, 1, 6, '#2a1a12');
  }
  function plate(g, x, y, w) { px(g, x, y, w, 22, '#2a1a12'); px(g, x + 1, y + 1, w - 2, 20, '#eee6cf'); px(g, x + 1, y + 1, w - 2, 1, '#faf4e2'); px(g, x + 1, y + 20, w - 2, 1, '#cfc4a6'); }

  // gambar terong di jendela kantong (48x34): satu buah gemuk menggantung dari dahan, dua daun di sisinya
  function paintTerongPic(g) {
    const cx = 24, top = 8, h = 21, wm = 8, INKG = '#1c2a16';
    const hw = r => { const t = r / (h - 1), d = t < 0.66 ? (t - 0.66) / 0.66 : (t - 0.66) / 0.34; return Math.max(2, Math.round(wm * Math.sqrt(Math.max(0, 1 - d * d)))); };
    [[-14, 13, 8, 4], [14, 10, 8, 4]].forEach(([dx, y, rx, ry]) => { ell(g, cx + dx, y + 1, rx, ry, INKG); ell(g, cx + dx, y, rx, ry, '#2f6a3c'); ell(g, cx + dx - 1, y - 1, rx - 2, ry - 1, '#5aa060'); px(g, cx + dx - rx + 3, y, rx * 2 - 5, 1, '#3f7a4c'); });
    px(g, cx - 1, 0, 3, top - 1, '#4f7a3a'); px(g, cx - 1, 0, 1, top - 1, '#7a8f5a'); px(g, cx + 1, 0, 1, top - 1, '#3a4f2c');
    for (let r = 0; r < h; r++) { const w = hw(r); px(g, cx - w - 1, top + r, w * 2 + 3, 1, '#241030'); }
    px(g, cx - 2, top + h, 5, 1, '#241030');
    for (let r = 0; r < h; r++) {
      const w = hw(r); px(g, cx - w, top + r, w * 2 + 1, 1, '#5b2f6b');
      px(g, cx + w - 1, top + r, 2, 1, '#3d1f4a');
      if (r > 3 && r < h - 2) px(g, cx - w + 1, top + r, 2, 1, '#8a5aa0');
    }
    px(g, cx - 3, top + h - 4, 4, 2, '#74408a');
    px(g, cx - wm + 2, top + 6, 1, 6, '#d8bce8'); px(g, cx - wm + 2, top + 5, 1, 1, '#b48ac8'); px(g, cx - wm + 3, top + 7, 1, 3, '#f0e0f8');
    px(g, cx - 5, top - 1, 11, 4, '#1f3a1c'); px(g, cx - 4, top - 1, 9, 3, '#4f9a3c'); px(g, cx - 4, top - 1, 9, 1, '#7ac058');
    px(g, cx - 7, top + 2, 3, 1, '#2f6a2c'); px(g, cx + 5, top + 2, 3, 1, '#2f6a2c'); px(g, cx - 6, top + 3, 2, 1, '#2f6a2c'); px(g, cx + 5, top + 3, 2, 1, '#2f6a2c');
  }

  // gambar cabai di jendela kantong (48x34): tiga cabai merah menggantung dari dahan, dengan dua daun
  function paintCabaiPic(g) {
    const INKG = '#1c2a16';
    [[-14, 10, 7, 3], [15, 9, 7, 3]].forEach(([dx, y, rx, ry]) => { ell(g, 24 + dx, y + 1, rx, ry, INKG); ell(g, 24 + dx, y, rx, ry, '#3f7a34'); ell(g, 24 + dx - 1, y - 1, rx - 2, ry - 1, '#6fae4c'); });
    px(g, 11, 4, 27, 2, '#2f5a2c'); px(g, 11, 4, 27, 1, '#4f8a3a');
    [[16, 22, 'r'], [24, 25, 'r'], [32, 21, 'o']].forEach(([x, len, k]) => {
      const c = k === 'r' ? ['#8f2a24', '#d2402f', '#f4a090'] : ['#a0501c', '#e8802e', '#f6b070'], sh = t => Math.round(Math.sin(t * 1.4) * 3), w = t => (t < 0.35 ? 5 : t < 0.7 ? 4 : t < 0.88 ? 3 : 2);
      for (let r = 0; r < len; r++) { const t = r / (len - 1), cx = x + sh(t), ww = w(t); px(g, cx - 1, 7 + r, ww + 2, 1, c[0]); }
      for (let r = 0; r < len; r++) { const t = r / (len - 1), cx = x + sh(t), ww = w(t); px(g, cx, 7 + r, ww, 1, c[1]); if (r > 1 && r < len - 2) px(g, cx, 7 + r, 1, 1, c[2]); }
      px(g, x - 1, 6, 7, 3, '#1f3a1c'); px(g, x, 6, 5, 2, '#4f9a3c'); px(g, x + 2, 4, 1, 2, '#4f8a3a');
    });
  }

  // gambar wortel di jendela kantong (48x34): seikat tiga wortel dengan daun berbulu
  function paintWortelPic(g) {
    const fr = (x, y, h, lean) => {
      const at = i => Math.round(x + lean * i / h);
      for (let i = 0; i < h; i++) px(g, at(i), y - i, 1, 1, '#2a5a2a');
      for (let i = 2; i < h - 1; i += 3) { const xx = at(i); px(g, xx - 2, y - i, 2, 1, i % 2 ? '#3f8a3a' : '#7cc058'); px(g, xx + 1, y - i + 1, 2, 1, i % 2 ? '#7cc058' : '#3f8a3a'); }
      const tx = at(h); px(g, tx - 2, y - h, 5, 2, '#3f8a3a'); px(g, tx - 1, y - h - 1, 3, 1, '#7cc058'); px(g, tx, y - h - 2, 1, 1, '#7cc058');
    };
    const carrot = (cx, top, h, wm) => {
      const hw = r => Math.max(0, Math.round(wm * (1 - Math.pow(r / h, 1.3))));
      for (let r = 0; r < h; r++) { const w = hw(r); px(g, cx - w - 1, top + r, w * 2 + 3, 1, '#8f3a10'); }
      px(g, cx, top + h, 1, 1, '#8f3a10');
      for (let r = 0; r < h; r++) { const w = hw(r); px(g, cx - w, top + r, w * 2 + 1, 1, '#e97f2c'); px(g, cx + w, top + r, 1, 1, '#c95f1f'); if (w > 1 && r > 1) px(g, cx - w + 1, top + r, 1, 1, '#f5a860'); if (r % 5 === 3 && w > 1) px(g, cx - w + 2, top + r, w, 1, '#c95f1f'); }
      px(g, cx - wm + 1, top, wm, 1, '#a84a14'); px(g, cx - 1, top - 1, 3, 1, '#8aa24a');
    };
    fr(24, 11, 9, 0); fr(16, 14, 8, -4); fr(32, 14, 8, 4); fr(20, 12, 6, -2); fr(28, 12, 6, 2);
    carrot(15, 15, 14, 3); carrot(33, 15, 14, 3); carrot(24, 12, 20, 4);
  }

  // gambar kentang di jendela kantong (48x34): satu tangkai daun majemuk dengan dua bunga putih di atas, tiga umbi cokelat muda berjajar di tanah
  function paintKentangPic(g) {
    const INKG = '#1c2a16', D = '#2f6a35', L = '#5fa044';
    const o = (cx, cy, rx, ry) => { ell(g, cx, cy + 1, rx, ry, INKG); ell(g, cx, cy, rx, ry, D); if (rx > 2) ell(g, cx - 1, cy - 1, rx - 2, Math.max(1, ry - 1), L); };
    // dua batang: kiri-tengah (tinggi) dan kanan-tengah, daun majemuk bertingkat
    [[19, 8, 17], [28, 12, 13]].forEach(([x, top, len]) => { px(g, x, top, 1, len, '#2f5a2c'); px(g, x + 1, top, 1, len, '#4f8a3a'); });
    o(13, 15, 3, 1); o(25, 17, 3, 1); o(16, 11, 3, 1); o(31, 14, 3, 1); o(19, 6, 3, 2); o(28, 9, 2, 2); o(11, 19, 2, 1); o(33, 19, 2, 1);
    const fl = (x, y) => { px(g, x - 1, y - 2, 3, 5, '#efe6fb'); px(g, x - 2, y - 1, 5, 3, '#efe6fb'); px(g, x - 1, y + 2, 3, 1, '#b99ad8'); px(g, x - 2, y + 1, 1, 1, '#c9b0e8'); px(g, x + 2, y + 1, 1, 1, '#c9b0e8'); px(g, x - 1, y - 2, 1, 1, '#ffffff'); px(g, x, y, 1, 2, '#f2d04a'); };
    fl(8, 8); fl(25, 4);
    const tb = (cx, cy, rx, ry) => {
      ell(g, cx, cy + 1, rx + 1, ry + 1, '#4a3820'); ell(g, cx, cy, rx, ry, '#c9a868'); px(g, cx - rx + 2, cy + ry - 1, rx * 2 - 3, 1, '#a88848');
      ell(g, cx - 1, cy - 1, Math.max(2, rx - 3), Math.max(1, ry - 2), '#e5cc92'); px(g, cx - rx + 3, cy - ry + 2, 2, 1, '#f5e6bd');
      px(g, cx + 2, cy + 1, 1, 1, '#7d6238'); px(g, cx - rx + 2, cy + 1, 1, 1, '#7d6238'); px(g, cx + rx - 2, cy - 1, 1, 1, '#7d6238');
    };
    tb(10, 24, 6, 4); tb(37, 24, 6, 4); tb(23, 25, 6, 4);
  }

  // gambar kol di jendela kantong (48x34): satu krop besar dikelilingi daun luar, satu krop kecil di kanan bawah
  function paintKolPic(g) {
    const INKG = '#1f3a2a', D = '#3d7a52', L = '#74b080';
    const lf = (cx, cy, rx, ry) => { ell(g, cx, cy + 1, rx, ry, INKG); ell(g, cx, cy, rx, ry, D); ell(g, cx - 1, cy - 1, rx - 2, Math.max(1, ry - 1), L); };
    const hd = (cx, cy, r) => {
      ell(g, cx, cy + 1, r + 1, r + 1, INKG); ell(g, cx, cy, r, r, '#4f8a5a'); ell(g, cx - 1, cy - 1, r - 1, r - 1, '#8cc080'); ell(g, cx - 2, cy - 2, Math.max(2, r - 4), Math.max(2, r - 4), '#c4e6a8');
      px(g, cx - 1, cy - r + 2, 1, r + 2, '#e4f4c8'); px(g, cx - r + 3, cy - 1, r - 2, 1, '#e4f4c8'); px(g, cx + 2, cy + 1, 1, r - 3, '#6fa874'); px(g, cx + 1, cy + 2, r - 3, 1, '#a8d4a0');
    };
    lf(9, 22, 8, 4); lf(32, 22, 8, 4); lf(14, 17, 7, 5);
    hd(18, 14, 11);
    lf(8, 26, 7, 3); lf(24, 27, 10, 3);
    hd(35, 24, 6); lf(36, 28, 7, 3);
  }

  // gambar bawang merah di jendela kantong (48x34): daun pipa hijau menjulang di belakang, tiga umbi merah keunguan di depan
  function paintBawangMerahPic(g) {
    const bl = (x, top, len, lean) => { for (let i = 0; i < len; i++) { const t = i / len, xx = Math.round(x + lean * (1 - t) * (1 - t)), yy = top + len - 1 - i; px(g, xx, yy, 1, 1, '#2f6a2c'); if (i < len - 3) px(g, xx + 1, yy, 1, 1, '#6fae4c'); } };
    [[10, 6, 22, -3], [14, 3, 25, -2], [18, 5, 23, -1], [24, 7, 21, 1], [29, 4, 24, 2]].forEach(([x, top, len, l]) => bl(x, top, len, l));
    const bb = (cx, cy, rx, ry) => {
      ell(g, cx, cy + 1, rx + 1, ry + 1, '#2a1020'); ell(g, cx, cy, rx, ry, '#7a2f48'); ell(g, cx - 1, cy - 1, rx - 1, ry - 1, '#a64a62'); px(g, cx - 3, cy - 3, 3, 1, '#d98aa0'); px(g, cx - rx + 2, cy, 1, 3, '#c9708a');
      px(g, cx + 1, cy + 2, rx - 2, 1, '#5f2238'); px(g, cx - 1, cy - ry - 2, 2, 2, '#d9c8a8'); px(g, cx, cy - ry - 3, 1, 1, '#b8a888'); px(g, cx - 1, cy + ry + 1, 3, 1, '#d9c8a8');
    };
    bb(11, 24, 6, 5); bb(36, 24, 6, 5); bb(23, 25, 7, 5);
  }

  // gambar bawang putih di jendela kantong (48x34): daun pipih dan satu tangkai bunga menggulung di belakang, tiga umbi putih di depan
  function paintBawangPutihPic(g) {
    const bl = (x, top, len, lean) => { for (let i = 0; i < len; i++) { const t = i / len, xx = Math.round(x + lean * (1 - t) * (1 - t)), yy = top + len - 1 - i, w = i > len - 3 ? 1 : 3; if (w === 1) { px(g, xx + 1, yy, 1, 1, '#4f8f5a'); continue; } px(g, xx, yy, 1, 1, '#2f6a3c'); px(g, xx + 1, yy, 1, 1, '#8cc080'); px(g, xx + 2, yy, 1, 1, '#3f7a4a'); } };
    [[7, 9, 18, -4], [12, 5, 22, -3], [18, 7, 20, -1], [25, 8, 19, 2]].forEach(([x, top, len, l]) => bl(x, top, len, l));
    px(g, 15, 6, 1, 18, '#4f8f5a'); px(g, 15, 5, 2, 1, '#4f8f5a'); px(g, 17, 3, 1, 2, '#4f8f5a'); px(g, 17, 2, 2, 1, '#4f8f5a'); px(g, 18, 3, 1, 1, '#4f8f5a');
    ell(g, 19, 5, 2, 2, '#4a4030'); ell(g, 19, 5, 1, 1, '#efe8d8');
    const bb = (cx, cy, rx, ry) => {
      ell(g, cx, cy + 1, rx + 1, ry + 1, '#4a4030'); ell(g, cx, cy, rx, ry, '#c8bca2'); ell(g, cx - 1, cy - 1, rx - 1, ry - 1, '#efe8d8'); ell(g, cx - 2, cy - 2, Math.max(2, rx - 4), Math.max(1, ry - 3), '#fffaf0');
      px(g, cx - 3, cy - ry + 2, 1, ry * 2 - 3, '#b8aa90'); px(g, cx + 2, cy - ry + 2, 1, ry * 2 - 3, '#b8aa90'); px(g, cx - rx + 1, cy + 1, 1, 2, '#c9a8c0'); px(g, cx + rx - 1, cy, 1, 2, '#c9a8c0');
      px(g, cx - 1, cy - ry - 2, 2, 2, '#d9c8a8'); px(g, cx, cy - ry - 3, 1, 1, '#b8a888');
    };
    bb(11, 25, 6, 5); bb(36, 25, 6, 5); bb(23, 26, 7, 5);
  }

  // kantong benih 60x78: pita warna dengan lipatan bergerigi, jendela bergambar sayur, nama, dan tulisan BENIH
  function paintPacket(q, sd) {
    const c = sd.color || '#3f6b4f';
    const ell = (cx, cy, rx, ry, col) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / ((ry + 0.4) * (ry + 0.4))))); px(q, cx - w, cy + j, w * 2 + 1, 1, col); } };
    px(q, 0, 0, 60, 78, '#2a1a12'); px(q, 1, 1, 58, 76, '#f6efd8'); px(q, 1, 1, 3, 76, '#fffaf0'); px(q, 56, 1, 3, 76, '#e4d8b8');
    px(q, 1, 1, 58, 9, c); px(q, 1, 1, 58, 1, 'rgba(255,255,255,.35)');
    for (let x = 1; x < 59; x += 4) { px(q, x, 10, 2, 2, c); px(q, x + 2, 10, 2, 1, '#2a1a12'); }
    txtC(q, 'BENIH', 30, 4, '#fff6e2');
    px(q, 5, 15, 50, 34, '#2a1a12'); px(q, 6, 16, 48, 32, '#fbf7e8'); px(q, 6, 16, 48, 2, 'rgba(120,160,110,.35)'); px(q, 6, 40, 48, 8, 'rgba(120,160,110,.35)'); px(q, 6, 45, 48, 3, '#7a5a38');
    const v = layer(48, 34, g => (sd.id === 'terong' ? paintTerongPic(g) : sd.id === 'chili' ? paintCabaiPic(g) : sd.id === 'wortel' ? paintWortelPic(g) : sd.id === 'kentang' ? paintKentangPic(g) : sd.id === 'kol' ? paintKolPic(g) : sd.id === 'shallot' ? paintBawangMerahPic(g) : sd.id === 'bawangputih' ? paintBawangPutihPic(g) : paintWhole(g, sd.id, 24, sd.id === 'chili' ? 11 : 17))); q.drawImage(v, 6, 15);
    px(q, 5, 51, 50, 1, c);
    txtC(q, sd.name, 30, 54, '#3a2214');
    px(q, 5, 61, 50, 1, c);
    // tiga biji di kaki kantong (isi 3 bibit)
    for (let i = 0; i < SEED_INSIDE; i++) { const x = 15 + i * 12; ell(x + 3, 67, 3, 2, '#7a6038'); ell(x + 3, 66, 2, 1, '#ead8a0'); px(q, x + 2, 66, 1, 1, '#fff6d0'); }
    // lencana ISI 3 di pojok kanan atas gambar
    ell(47, 23, 8, 8, '#2a1a12'); ell(47, 23, 7, 7, '#f2c94c'); ell(46, 21, 4, 4, '#fbe58a');
    // Lencana kecil (diameter 14 px): ISI 3 di bahasa Indonesia dan Melayu, X3 di bahasa lain.
    if (LANG === 'id' || LANG === 'ms') { txtCRaw(q, 'ISI', 47, 18, '#7a3a14'); txtCRaw(q, String(SEED_INSIDE), 47, 24, '#7a3a14'); }
    else txtCRaw(q, 'X' + SEED_INSIDE, 47, 21, '#7a3a14');
  }

  function paintRoom(g) {
    // bilah atas hijau tua dan lis kuningan
    px(g, 0, 0, 640, 44, '#18281f'); px(g, 0, 40, 640, 4, '#2a1a12'); px(g, 0, 40, 640, 1, '#d8a84a'); px(g, 0, 43, 640, 1, '#6a4a14');
    for (let x = 4; x < 640; x += 14) px(g, x, 42, 6, 1, '#8a6a28');
    // dinding plester abu hangat
    for (let y = 44; y < 208; y++) px(g, 0, y, 640, 1, y < 70 ? '#b9b095' : '#c9c0a4');
    for (let x = 0; x < 640; x += 20) { px(g, x, 44, 1, 164, 'rgba(90,80,50,.10)'); px(g, x + 1, 44, 1, 164, 'rgba(255,255,255,.08)'); }
    g.globalAlpha = 0.24; px(g, 0, 44, 640, 12, '#101a14'); g.globalAlpha = 1;
    // papan belakang kantong: kayu walnut gelap
    px(g, 6, 88, 628, 90, '#2a1a12'); px(g, 8, 90, 624, 86, '#3e3128');
    for (let x = 8; x < 632; x += 12) px(g, x, 90, 1, 86, 'rgba(0,0,0,.28)');
    for (let x = 14; x < 632; x += 24) px(g, x, 90, 1, 86, 'rgba(255,255,255,.05)');
    px(g, 8, 90, 624, 3, '#2f241c'); g.globalAlpha = 0.3; px(g, 8, 93, 624, 5, '#0e0a08'); g.globalAlpha = 1;
    px(g, 4, 170, 632, 8, '#2a1a12'); px(g, 5, 171, 630, 6, '#8a5e3c'); px(g, 5, 171, 630, 1, '#b88a5c'); px(g, 5, 176, 630, 1, '#5a3d28');
    for (let i = 0; i < 7; i++) { const x = 86 + i * 78; px(g, x, 90, 4, 86, '#2f241c'); px(g, x, 90, 1, 86, '#5a4636'); }
    // rak tinggi: pot kosong bertumpuk, penyiram seng, karung tanah, peti perkakas
    px(g, 4, 80, 632, 7, '#2a1a12'); px(g, 5, 81, 630, 5, '#8a5e3c'); px(g, 5, 81, 630, 1, '#b88a5c'); px(g, 5, 85, 630, 1, '#5a3d28');
    stack(g, 117, 80, 3);
    can(g, 132, 80); sack(g, 190, 80);
    sack(g, 410, 80); crate(g, 444, 80); [[500, 3], [524, 2]].forEach(([x, n]) => stack(g, x, 80, n));
    // perkakas di dinding, papan nama, dan lampu gantung
    shovel(g, 28, 50); fork(g, 52, 52); shears(g, 76, 50); trowel(g, 100, 52);
    fork(g, 548, 52); shears(g, 572, 50); trowel(g, 596, 52); shovel(g, 618, 50);
    sign(g, 'BENIH SAYUR', 320);
    lamp(g, 262, 8); lamp(g, 378, 8);
    // label harga (isi digambar tiap frame)
    SEEDS.forEach((sd, i) => { const p = PLATE(i); plate(g, p.x, p.y, p.w); });
    // meja kasir
    px(g, 0, 206, 640, 8, '#2a1a12'); px(g, 2, 206, 636, 6, '#b8845a'); px(g, 2, 206, 636, 1, '#d8aa78');
    px(g, 4, 214, 632, 48, '#2a1a12'); px(g, 6, 216, 628, 44, '#6e4a30');
    for (let x = 6; x < 634; x += 14) px(g, x, 216, 1, 44, 'rgba(42,26,18,.4)');
    px(g, 6, 216, 628, 4, '#24402f'); px(g, 6, 216, 628, 1, '#b8923c'); px(g, 6, 258, 628, 2, '#4a3220');
    // lantai ubin batu abu hangat
    for (let y = 262; y < 360; y += 14) for (let x = 0; x < 640; x += 14) px(g, x, y, 14, 14, (x / 14 + (y - 262) / 14) % 2 ? '#a8a28c' : '#9a9580');
    for (let y = 262; y < 360; y += 14) px(g, 0, y, 640, 1, 'rgba(60,56,40,.28)');
    g.globalAlpha = 0.28; px(g, 0, 262, 640, 8, '#120d10'); g.globalAlpha = 1;
  }
  function ensureArt() {
    if (!layerArt) layerArt = layer(640, 360, q => { q.imageSmoothingEnabled = false; paintRoom(q); });
    SEEDS.forEach(sd => {
      if (!packArt[sd.id]) packArt[sd.id] = layer(60, 78, q => paintPacket(q, sd));
      if (!vegArt[sd.id]) vegArt[sd.id] = layer(48, 34, q => paintWhole(q, sd.id, 24, 17));
    });
  }

  // ---------- beli ----------
  const total = () => cur().price * qty;
  function setQty(n) { const m = maxQty(); const v = clamp(n, 1, m); if (v !== qty || n > m) { if (n > m) { say(own(cur().id) >= SEED_MAX ? 'STOK ' + cur().name + ' PENUH, MAKS ' + SEED_MAX : 'MAKS ' + m + ' KANTONG LAGI', 2); sfx('deny'); } else sfx('uiTap'); } qty = v; arm = false; }
  function choose(i) { if (sel !== i) { sel = i; qty = clamp(qty, 1, maxQty()); arm = false; sfx('uiTap'); } }
  function buy() {
    const it = cur();
    if (own(it.id) >= SEED_MAX) { arm = false; say('STOK ' + it.name + ' PENUH, MAKS ' + SEED_MAX); sfx('deny'); return; }
    if (shop.money() < total()) { arm = false; say('UANG BELUM CUKUP'); sfx('deny'); return; }
    if (!arm) { arm = true; sfx('uiTap'); return; }
    const n = qty;
    if (!shop.buySeed(it.id, n, it.price)) { arm = false; sfx('deny'); return; }
    arm = false; pops.push({ i: sel, n, t: 0 }); sfx('lunasStamp');
    say(n + ' KANTONG BENIH ' + it.name + ' DIBELI', 3.2);
    qty = clamp(qty, 1, maxQty());
  }

  // ---------- panel bawah ----------
  function card(g, x, y, w, h) {
    px(g, x, y + 2, w, h, '#1c1519'); px(g, x, y, w, h, '#2a1a12'); px(g, x + 2, y + 2, w - 4, h - 4, '#f2e7cd'); px(g, x + 2, y + 2, w - 4, 1, '#fffaf0');
  }
  function btn(g, r, label, hot, on, color) {
    px(g, r.x, r.y, r.w, r.h, '#1c1519'); px(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, !on ? '#a8997f' : color || (hot ? '#e8b64c' : '#587a6d'));
    txtC(g, label, r.x + r.w / 2, r.y + (r.h >> 1) - 2, hot && on && !color ? '#2a1a17' : '#fff6e2');
  }
  function drawPanels(g) {
    const it = cur(), have = own(it.id), ok = shop.money() >= total(), full = have >= SEED_MAX;
    card(g, 8, 278, 300, 74);
    g.drawImage(vegArt[it.id], 20, 292);
    txt(g, it.name, 86, 287, '#3a2214');
    txt(g, 'BENIH SAYUR', 86, 297, '#8a6a4a');
    txt(g, rp(it.price) + ' PER KANTONG', 86, 308, '#7a2823');
    txt(g, 'TUMBUH ' + it.days + ' HARI, PANEN ' + it.yield + ' BUAH', 86, 319, '#7a5a42');
    txt(g, 'STOKMU: ' + have + ' KANTONG', 86, 331, have ? '#3f6b4f' : '#8a7660');
    txt(g, 'ISI ' + SEED_INSIDE + ' BIBIT, UNTUK SATU SLOT KEBUN', 86, 341, '#8a7660');
    card(g, 316, 278, 316, 74);
    px(g, 318, 280, 312, 12, '#2f6b4f'); txt(g, 'KASIR TOKO BIBIT', 324, 284, '#f6e8c4');
    txt(g, 'UANGMU', 324, 298, '#8a7660');
    txt(g, rp(shop.money()), 324, 308, ok ? '#3a2214' : '#a83c32', 2);
    txt(g, 'TOTAL ' + rp(total()), 324, 330, ok ? '#7a2823' : '#a83c32');
    txt(g, 'ATUR JUMLAH LALU BELI', 324, 340, '#8a7660');
    const hm = inRect(MINUS, mouse[0], mouse[1]), hp = inRect(PLUS, mouse[0], mouse[1]), hb = inRect(BUY, mouse[0], mouse[1]);
    btn(g, MINUS, '-', hm, qty > 1); btn(g, PLUS, '+', hp, qty < maxQty());
    px(g, 492, 296, 104, 20, '#1c1519'); px(g, 493, 297, 102, 18, '#fbf7e8'); txtC(g, qty + (qty === 1 ? ' KANTONG' : ' KANTONG'), 544, 303, '#3a2214');
    const on = !full && ok, label = full ? 'STOK PENUH' : !ok ? 'UANG BELUM CUKUP' : arm ? 'KLIK LAGI UNTUK MEMBELI' : 'BELI ' + rp(total());
    btn(g, BUY, label, hb, on, arm && on ? '#c9822a' : null);
  }
  function hotRect(g, r, thick = 1) { const c = '#ffd95a'; for (let i = 0; i < thick; i++) { px(g, r.x + i, r.y + i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + r.h - 1 - i, r.w - i * 2, 1, c); px(g, r.x + i, r.y + i, 1, r.h - i * 2, c); px(g, r.x + r.w - 1 - i, r.y + i, 1, r.h - i * 2, c); } }

  return {
    enter() { t = 0; noteT = 0; arm = false; pops = []; sel = 0; qty = 1; ensureArt(); },
    move(x, y) { mouse = [x, y]; },
    clickable: (x, y) => inRect(BACK, x, y) || inRect(MINUS, x, y) || inRect(PLUS, x, y) || inRect(BUY, x, y) || SEEDS.some((_, i) => inRect(PK(i), x, y)),
    down(x, y) {
      mouse = [x, y];
      if (inRect(BACK, x, y)) { sfx('uiTap'); onLeave(); return; }
      if (inRect(BUY, x, y)) { buy(); return; }
      if (inRect(MINUS, x, y)) { setQty(qty - 1); return; }
      if (inRect(PLUS, x, y)) { setQty(qty + 1); return; }
      const i = SEEDS.findIndex((_, k) => inRect(PK(k), x, y));
      if (i >= 0) { choose(i); return; }
      arm = false;
    },
    up() {},
    key() {},
    update(dt) { t += dt; noteT = Math.max(0, noteT - dt); pops.forEach(p => { p.t += dt; }); pops = pops.filter(p => p.t < 1.4); },
    draw(g) {
      g.imageSmoothingEnabled = false;
      ensureArt();
      g.drawImage(layerArt, 0, 0);
      // kantong benih di rak: yang terpilih terangkat sedikit
      SEEDS.forEach((sd, i) => {
        const p = PK(i), lift = i === sel ? 3 : 0;
        g.globalAlpha = 0.3; px(g, p.x + 3, p.y + p.h - 2, p.w, 4, '#101a14'); g.globalAlpha = 1;
        g.drawImage(packArt[sd.id], p.x, p.y - lift);
        const n = own(sd.id);
        if (n > 0) { const s = 'X' + n, w = textW(s) + 8; px(g, p.x + p.w - w - 2, p.y - lift + 14, w, 10, '#1c1519'); px(g, p.x + p.w - w - 1, p.y - lift + 15, w - 2, 8, '#ffd95a'); txtC(g, s, p.x + p.w - w / 2 - 2, p.y - lift + 17, '#3a2214'); }
        const pl = PLATE(i), cx = pl.x + pl.w / 2;
        txtC(g, sd.name, cx, pl.y + 5, '#3a2214'); txtC(g, rp(sd.price), cx, pl.y + 13, '#8a3a2a');
      });
      // sorotan: kotak tipis saat disentuh, kotak tebal pada kantong terpilih
      SEEDS.forEach((_, i) => { if (i !== sel && inRect(PK(i), mouse[0], mouse[1])) { g.globalAlpha = 0.6; hotRect(g, PK(i)); g.globalAlpha = 1; } });
      { const p = PK(sel); hotRect(g, { x: p.x - 1, y: p.y - 4, w: p.w + 2, h: p.h + 5 }, 2); }
      // angka +N naik dari kantong yang baru dibeli
      pops.forEach(p => { const k = clamp(p.t / 1.4), pk = PK(p.i); g.globalAlpha = 1 - k * k; txtC(g, '+' + p.n, pk.x + pk.w / 2, pk.y - 8 - Math.round(k * 18), '#ffd95a', 2); g.globalAlpha = 1; });
      World.roomLight(g, []);
      drawPanels(g);
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
      txtC(g, '< KELUAR', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      const label = 'TOKO BIBIT', lw = textW(label) + 16, lx = 320 - lw / 2;
      hudPlate(g, lx, 5, lw, 13, false); txtC(g, label, 320, 9, '#efe2c5');
      const cash = rp(shop.money()), cw = textW(cash) + 14;
      hudPlate(g, 634 - cw, 5, cw, 13, false); txt(g, cash, 641 - cw, 9, '#ffe2a6');
      if (noteT > 0) {
        const w = textW(note) + 20, x = 320 - w / 2;
        g.globalAlpha = Math.min(1, noteT * 3) * 0.94; px(g, x, 262, w, 15, '#1c1519'); px(g, x, 276, w, 1, '#e8b64c'); txtC(g, note, 320, 267, '#ffe9bd'); g.globalAlpha = 1;
      }
    },
  };
}

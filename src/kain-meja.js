// Alas meja tengah (tampilan DEPAN): kain lurik hijau lumut di bawah nampan bumbu dan buku resep.
// Garis-garis lungsi searah kedalaman meja (krem dan cokelat tipis di atas dasar hijau), pinggir dijahit, rumbai pendek di tepi depan.
// Dipanggil dari paintFrontRoom dan paintFrontRoom2 (kitchen-art.js), SESUDAH paintInnerDecor dan SEBELUM paintCondimentTray.
// Hanya tampilan: tidak ada area ketuk dan tidak menghalangi barang. Memakai px dan layer dari shop.js. Tanpa angka acak, gambarnya selalu sama.
const KAIN = { W: 164, D: 50, BACK: 134, FW: 166, CX: 320, Y0: 212 };
const KAIN_BASE = ['#34432f', '#3b4b35', '#425339'], KAIN_DARK = '#2a3226', KAIN_KREM = '#cdbf96', KAIN_COKELAT = '#6b4a2c', KAIN_PINGGIR = '#2b3427', KAIN_INK = '#1a2018';
const kainHash = (a, b) => { const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return t - Math.floor(t); };
function kainMix(a, b) { const p = i => [1, 3, 5].map(k => parseInt(i.slice(k, k + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round((v + y[i]) / 2).toString(16).padStart(2, '0')).join(''); }
// Garis lurik berulang tiap 28 px: sepasang krem, sela gelap, kelompok cokelat, dan pita hijau lebih gelap.
function kainStripe(x) {
  const m = (x + 6) % 28;
  if (m === 0 || m === 2) return KAIN_KREM; if (m === 1) return KAIN_DARK;
  if (m === 12 || m === 13) return KAIN_COKELAT; if (m === 14) return KAIN_DARK;
  if (m > 6 && m < 10) return '#2d3a2a'; return null;
}
function paintKainFlat(q, W, D) {
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
    let c = KAIN_BASE[((x >> 1) + y) % 2 ? 0 : 1];
    const s = kainStripe(x); if (s) c = ((x + (y >> 1)) % 2 || s === KAIN_DARK) ? s : kainMix(s, c);
    const n = kainHash(x, y); if (n > 0.94) c = KAIN_BASE[2]; else if (n < 0.05) c = '#2a3626';
    px(q, x, y, 1, 1, c);
  }
  // pinggir kiri dan kanan dijahit, ujung depan dan belakang punya pita polos dengan garis krem
  px(q, 0, 0, W, 3, KAIN_PINGGIR); px(q, 0, D - 3, W, 3, KAIN_PINGGIR); px(q, 0, 0, 2, D, KAIN_PINGGIR); px(q, W - 2, 0, 2, D, KAIN_PINGGIR);
  px(q, 0, 3, W, 1, KAIN_KREM); px(q, 0, D - 4, W, 1, KAIN_KREM);
  px(q, 0, 0, W, 1, KAIN_INK); px(q, 0, D - 1, W, 1, KAIN_INK); px(q, 0, 0, 1, D, KAIN_INK); px(q, W - 1, 0, 1, D, KAIN_INK);
}
// Corak lain (dibeli di Toko Perabot): batik parang sogan dan kotak-kotak merah krem.
function paintKainFlatStyle(q, W, D, style) {
  if (style === 'batik') {
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
      const m = (x + y + 48) % 12, n = kainHash(x, y);
      let c = '#8a5a2e';
      if (m < 5) { c = '#4a2e1c'; if (m === 2 && (x - y + 64) % 4 < 2) c = '#d8c08a'; if ((m === 1 || m === 3) && (x + 2 * y) % 6 === 0) c = '#a8763e'; }
      else if (m === 5 || m === 11) c = '#d8c08a';
      else if (m === 8 && (x - y + 96) % 3 === 0) c = '#e4cfa0';
      else if (n > 0.93) c = '#6a4224';
      px(q, x, y, 1, 1, c);
    }
    px(q, 0, 0, W, 3, '#3a2216'); px(q, 0, D - 3, W, 3, '#3a2216'); px(q, 0, 3, W, 1, '#d8c08a'); px(q, 0, D - 4, W, 1, '#d8c08a');
  } else if (style === 'kotak') {
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
      const a = (x % 8) < 4, b = (y % 8) < 4, n = kainHash(x, y);
      let c = a && b ? '#8f2a22' : a || b ? '#c45a48' : '#efe2c2';
      if (!(a && b) && n > 0.95) c = a || b ? '#b44a3a' : '#e0d0ae';
      px(q, x, y, 1, 1, c);
    }
    px(q, 0, 0, W, 2, '#6a1e18'); px(q, 0, D - 2, W, 2, '#6a1e18');
  } else { paintKainFlat(q, W, D); return; }
  px(q, 0, 0, W, 1, KAIN_INK); px(q, 0, D - 1, W, 1, KAIN_INK); px(q, 0, 0, 1, D, KAIN_INK); px(q, W - 1, 0, 1, D, KAIN_INK);
}
function paintKainMeja(g, style = 'lurik') {
  if (!style) return;
  const { W, D, BACK, FW, CX, Y0 } = KAIN, flat = layer(W, D, q => paintKainFlatStyle(q, W, D, style));
  const fringe = style === 'batik' ? ['#d8c08a', '#8a6a3a'] : style === 'kotak' ? ['#efe2c2', '#a8584a'] : [KAIN_KREM, '#8c7c58'];
  // bayangan lembut di kayu meja
  g.globalAlpha = 0.34;
  for (let j = 0; j < D; j++) { const k = j / (D - 1), w = Math.round(BACK + (FW - BACK) * k), l = Math.round(CX - w / 2); px(g, l + 2, Y0 + j + 2, w, 1, '#120b0a'); }
  g.globalAlpha = 1;
  // kain digambar per baris supaya ikut perspektif (belakang lebih sempit), sama seperti buku resep
  g.save(); g.imageSmoothingEnabled = false;
  for (let j = 0; j < D; j++) { const k = j / (D - 1), w = Math.round(BACK + (FW - BACK) * k), l = Math.round(CX - w / 2); g.drawImage(flat, 0, j, W, 1, l, Y0 + j, w, 1); }
  g.restore();
  // rumbai pendek di tepi depan
  const fl = Math.round(CX - FW / 2), fy = Y0 + D;
  for (let x = 1; x < FW - 1; x += 2) { const len = 2 + (x % 6 === 1 ? 1 : 0); for (let i = 0; i < len; i++) px(g, fl + x, fy + i, 1, 1, i === len - 1 ? fringe[1] : fringe[0]); }
  g.globalAlpha = 0.25; px(g, fl + 2, fy + 3, FW - 3, 2, '#0e0806'); g.globalAlpha = 1;
}

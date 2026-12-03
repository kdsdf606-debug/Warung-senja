// Pengacak tampilan pelanggan: tiap bagian wajah dan pakaian dipilih dari daftar.

const LOOK = {
  skin: [['#f3cfa8', '#d9a97f', '#ffe3c4'], ['#e8bb8c', '#c9956a', '#f7d4ac'], ['#d9a273', '#b67f54', '#ecbf92'], ['#c58a5a', '#a06c43', '#dda677'], ['#a86f45', '#845333', '#c68c60'], ['#845233', '#633b24', '#a26d48']],
  hairColor: [['#1f1a1e', '#100d10', '#3d343a', 'HITAM'], ['#3a2620', '#241713', '#5c3d31', 'COKELAT TUA'], ['#6b4228', '#4a2c1a', '#91603c', 'COKELAT'], ['#a8682f', '#7c4a20', '#d0914c', 'KARAMEL'], ['#8f8c90', '#67646a', '#bdbabd', 'UBAN'], ['#7a2f2a', '#54201d', '#a84a3f', 'MERAH BATA'], ['#34425f', '#232e45', '#52658a', 'BIRU GELAP']],
  hair: ['CEPAK', 'PENDEK', 'BELAH TENGAH', 'KERITING', 'GONDRONG', 'BOB', 'PANJANG', 'KUNCIR', 'SANGGUL', 'HIJAB', 'PECI'],
  clothes: ['KAOS', 'KEMEJA', 'BATIK', 'HOODIE', 'JAKET', 'BAJU MELAYU', 'KAOS GARIS'],
  clothColor: [['#8f3a2e', '#6c2a22', '#b85545', 'BATA'], ['#4b6a60', '#34504a', '#6b8f80', 'HIJAU TUA'], ['#34507a', '#25395a', '#5075a6', 'BIRU'], ['#c9912f', '#9c6f20', '#e8b65a', 'KUNYIT'], ['#6c4a78', '#4f3459', '#8f6a9c', 'UNGU'], ['#d8cdb5', '#aca18a', '#f2e9d6', 'KREM'], ['#3a3840', '#26252b', '#5a5862', 'ARANG'], ['#b5683f', '#8a4a2e', '#d68c5e', 'TERAKOTA'], ['#5d8f9a', '#437079', '#83b4bd', 'TOSCA'], ['#c98b8f', '#a06a6e', '#e2b0b2', 'MERAH JAMBU'], ['#7f9470', '#617553', '#a3b593', 'SAGE']],
  eyes: ['BULAT', 'SIPIT', 'BESAR', 'MENGANTUK', 'RAMAH', 'TAJAM'],
  nose: ['KECIL', 'SEGITIGA', 'LEBAR', 'MANCUNG', 'BULAT'],
  mouth: ['SENYUM', 'DATAR', 'TERTAWA', 'KECIL', 'MIRING', 'BIBIR PENUH'],
  face: ['OVAL', 'BULAT', 'KOTAK'],
  extra: ['TANPA', 'TANPA', 'TANPA', 'TANPA', 'KACAMATA', 'KUMIS', 'JENGGOT', 'HEADPHONE'],
};

function seededRandom(seed) {
  let t = seed >>> 0;
  return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
function randomLook(seed) {
  const rnd = seededRandom(seed), any = list => Math.floor(rnd() * list.length);
  const look = { seed };
  ['skin', 'hairColor', 'hair', 'clothes', 'clothColor', 'eyes', 'nose', 'mouth', 'face', 'extra'].forEach(k => { look[k] = any(LOOK[k]); });
  look.scarf = any(LOOK.clothColor);
  const hair = LOOK.hair[look.hair];
  const extra = LOOK.extra[look.extra];
  if (hair === 'HIJAB' && extra !== 'KACAMATA') look.extra = 0;
  if (['BOB', 'PANJANG', 'KUNCIR', 'SANGGUL'].includes(hair) && (extra === 'KUMIS' || extra === 'JENGGOT')) look.extra = 0;
  if (hair === 'PECI' && look.hairColor > 2) look.hairColor = 0;
  return look;
}
function lookText(look) {
  return { rambut: LOOK.hair[look.hair], warna: LOOK.hairColor[look.hairColor][3], baju: LOOK.clothes[look.clothes], bajuWarna: LOOK.clothColor[look.clothColor][3], mata: LOOK.eyes[look.eyes], hidung: LOOK.nose[look.nose], mulut: LOOK.mouth[look.mouth], tambahan: LOOK.extra[look.extra] };
}
const lookCombos = () => ['skin', 'hairColor', 'hair', 'clothes', 'clothColor', 'eyes', 'nose', 'mouth', 'face'].reduce((n, k) => n * LOOK[k].length, 1);

const CHAR_W = 72, CHAR_H = 84;
// Gambar pelanggan ada di npc-art.js (gaya V9: bulat, berbayang, garis tepi berwarna).
function customerSprite(look) { return npcSprite(look); }

// ===== Uang: lembaran dan koin digambar sekali, lalu dipakai ulang di meja, tangan, laci, dan nampan kembalian =====
// Warna per nominal sama dengan Toko Makmur, jadi uang di seluruh game terlihat satu keluarga.
const MONEY_ORDER = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500];
const mnMix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * t).toString(16).padStart(2, '0')).join(''); };
function moneyBreakdown(amount) {
  const out = {}; let rem = Math.round((amount || 0) / 500) * 500;
  MONEY_ORDER.forEach(d => { const n = Math.floor(rem / d); if (n > 0) { out[d] = n; rem -= n * d; } });
  return out;
}
// Gambar uang SAMA dengan kasir Toko Makmur (kNoteSprite / kCoinSprite di kasir.js): lembaran 48x24, koin bergerigi.
// Versi mini (meja, nampan kembalian) = gambar yang sama diperkecil setengah supaya muat.
const MONEY_W = 48, MONEY_H = 24;
const moneyCache = {};
function moneySprite(d, mini) {
  const key = d + (mini ? 'm' : '');
  if (moneyCache[key]) return moneyCache[key];
  const base = d >= 1000 ? kNoteSprite(d) : kCoinSprite(d);
  if (!mini) return (moneyCache[key] = base);
  const w = Math.ceil(base.width / 2), h = Math.ceil(base.height / 2);
  return (moneyCache[key] = layer(w, h, q => { q.imageSmoothingEnabled = false; q.drawImage(base, 0, 0, w, h); }));
}
// Tumpukan satu nominal di dalam laci: sengaja tidak rapi. Tiap lembar bergeser dan miring sedikit, koin berserakan.
// Posisi diacak dari seed tetap (nominal + nomor petak), jadi tidak berkedip dan lembar lama tidak pindah saat uang bertambah.
function drawMoneyStack(g, d, cx, y, count, key = 0) {
  const rnd = seededRandom(d * 7 + key * 131 + 11), n = Math.max(1, Math.min(5, count));
  g.save(); g.imageSmoothingEnabled = false;
  if (d < 1000) {
    // Koin: gundukan acak, yang belakang tampak lebih rendah, yang terakhir menumpuk di atas.
    const cs = moneySprite(d), cw = cs.width, pile = Math.min(9, count), coins = [];
    for (let q = 0; q < pile; q++) {
      const top = q >= 5, bx = top ? (rnd() - 0.5) * 14 : (rnd() - 0.5) * 36, by = top ? 3 + rnd() * 3 : 5 + rnd() * 11;
      coins.push({ x: Math.round(cx + bx - cw / 2), y: Math.round(y + by - (top ? 3 : 0)), top });
    }
    coins.sort((p, q) => (p.top - q.top) || (p.y - q.y));
    coins.forEach(c => g.drawImage(cs, c.x, c.y));
    g.restore(); return;
  }
  const sp = moneySprite(d), W = MONEY_W, H = MONEY_H;
  const base = Math.round((rnd() - 0.5) * 6), thick = Math.min(3, Math.floor(Math.max(0, count - n) / 2) + (count > 1 ? 1 : 0));
  g.globalAlpha = 0.35; px(g, cx - W / 2 + base + 2, y + (n - 1) * 2 + H - 1, W - 2, 3 + thick, '#0b0807'); g.globalAlpha = 1;
  for (let t = 0; t < thick; t++) px(g, cx - W / 2 + base + 2, y + (n - 1) * 2 + H + t, W - 4, 1, t % 2 ? '#3a2e28' : '#6b5a4a');
  for (let q = 0; q < n; q++) {
    // Nilai acak selalu diambil urut supaya lembar ke-q punya posisi yang sama berapa pun jumlahnya.
    const far = rnd() < 0.28, dx = Math.round((rnd() - 0.5) * (far ? 13 : 6)), dy = Math.round((rnd() - 0.5) * 2), ang = (q === n - 1 || rnd() < 0.3) ? (rnd() - 0.5) * 0.17 : 0;
    const px0 = Math.round(cx + base + dx), py0 = Math.round(y + (n - 1 - q) * 2 + dy);
    if (ang) { g.save(); g.translate(px0, py0 + H / 2); g.rotate(ang); g.drawImage(sp, -W / 2, -H / 2); g.restore(); }
    else g.drawImage(sp, px0 - W / 2, py0);
  }
  g.restore();
}
// Setumpuk uang di meja: lembar yang benar-benar dibayar pelanggan (maks. 4 terlihat) + koin di sudut kanan bawah.
function drawMoneyPile(g, x, y, pile, mini) {
  const notes = pile && pile.notes && Object.keys(pile.notes).length ? pile.notes : moneyBreakdown(pile && pile.amount ? pile.amount : 5000);
  const bills = [];
  MONEY_ORDER.forEach(d => { if (d >= 1000) for (let i = 0; i < (notes[d] || 0); i++) bills.push(d); });
  bills.reverse(); // kecil dulu, yang terbesar di paling atas
  const shown = bills.slice(-4), thick = Math.min(4, Math.ceil((bills.length - shown.length) / 2));
  const W = mini ? MONEY_W / 2 : MONEY_W, H = mini ? MONEY_H / 2 : MONEY_H, lift = mini ? 1 : 2, jit = [0, -1, 1, -2];
  const n = shown.length, total = H + Math.max(0, n - 1) * lift + thick;
  const top = Math.round(y - total / 2 + Math.max(0, n - 1) * lift), left = Math.round(x - W / 2);
  g.globalAlpha = 0.3; ell(g, x + 1, top + H + thick, Math.round(W / 2) - 1, mini ? 2 : 3, '#160f18'); g.globalAlpha = 1;
  for (let t = 0; t < thick; t++) px(g, left + 1, top + H + t, W - 2, 1, t % 2 ? '#3a2e28' : '#6b5a4a');
  shown.forEach((d, i) => g.drawImage(moneySprite(d, mini), left + (mini ? 0 : jit[i]), top - i * lift));
  const coins = Math.min(3, notes[500] || 0), cs = moneySprite(500, mini), cw = cs.width;
  for (let k = 0; k < coins; k++) g.drawImage(cs, Math.round(x + W / 2 - cw - k * (mini ? 3 : 5) + 1), Math.round(top + H - cw + (mini ? 1 : 2) - (k % 2) * (mini ? 1 : 2)));
}

// Satu laci uang di lemari bawah meja depan.
// Laci lebih dalam sejak meja tengah dipangkas (dulu y 301, tinggi 56).
const CASH_DRAWERS = [{ x: 8, y: 277, w: 624, h: 80, name: 'LACI UANG' }];
const drawerMid = d => d.y + Math.round((d.h - 56) / 2);
function paintCashDrawers(g) {
  CASH_DRAWERS.forEach((d, n) => {
    px(g, d.x - 2, d.y - 1, d.w + 4, d.h + 2, '#1a120e');
    for (let y = d.y; y < d.y + d.h; y++) {
      const plank = Math.floor((y - d.y) / 14);
      px(g, d.x, y, d.w, 1, (y - d.y) % 14 === 0 ? '#4a2f20' : pick(['#7c5338', '#744c34', '#6b4631'], noise(plank, n + 2)));
    }
    px(g, d.x, d.y, d.w, 1, '#b08660'); px(g, d.x, d.y + d.h - 2, d.w, 2, '#3a2418');
    [[0, 0], [d.w - 9, 0], [0, d.h - 9], [d.w - 9, d.h - 9]].forEach(([a, b]) => { px(g, d.x + a, d.y + b, 9, 9, '#6d4b22'); px(g, d.x + a + 1, d.y + b + 1, 7, 7, '#c79a4e'); px(g, d.x + a + 1, d.y + b + 1, 6, 1, '#f3d891'); px(g, d.x + a + 4, d.y + b + 4, 1, 1, '#5a3d1e'); });
    const cx = d.x + d.w / 2, oy = drawerMid(d);
    // Pelat nama kuningan dengan huruf timbul, dua sekrup di ujung.
    px(g, cx - 62, oy + 9, 124, 15, '#3a2a10'); px(g, cx - 61, oy + 10, 122, 13, '#b8913f');
    for (let y = 0; y < 13; y++) px(g, cx - 61, oy + 10 + y, 122, 1, mnMix('#e0bd6a', '#a07c30', y / 12));
    px(g, cx - 61, oy + 10, 122, 1, '#f6e2a4');
    [cx - 58, cx + 56].forEach(x => { px(g, x, oy + 15, 3, 3, '#6b4f1c'); px(g, x, oy + 15, 2, 1, '#e8cf8a'); });
    txtC(g, d.name, cx, oy + 15, '#f6e2a4'); txtC(g, d.name, cx, oy + 14, '#3a2410');
    // Gagang tarik kuningan di tengah.
    px(g, cx - 34, oy + 32, 6, 10, '#4f3814'); px(g, cx + 28, oy + 32, 6, 10, '#4f3814'); px(g, cx - 33, oy + 33, 4, 1, '#d7b25e'); px(g, cx + 29, oy + 33, 4, 1, '#d7b25e');
    px(g, cx - 30, oy + 33, 60, 8, '#3a2a10');
    for (let y = 0; y < 6; y++) px(g, cx - 29, oy + 34 + y, 58, 1, mnMix('#f3d98a', '#a07c30', y / 5));
    px(g, cx - 29, oy + 34, 58, 1, '#fff0bd');
  });
}

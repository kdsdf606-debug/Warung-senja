// Poster dinding kanan (meja tengah, tampilan DEPAN): 3 kandidat desain, digambar sebagai sprite datar 52 x 64
// lalu diproyeksikan ke dinding samping kanan sesuai perspektif ruangan (garis atas/bawah poster menuju titik hilang 320,120).
// Dipakai dari paintFrontRoom / paintFrontRoom2 lewat WallPoster.paint(g) (sebelum applyLight, jadi ikut kena cahaya lampu).
// Butuh GLYPHS (scene.js + shop.js) untuk tulisan kecil.
const WallPoster = (() => {
const W = 52, H = 64;
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const ell = (g, cx, cy, rx, ry, c) => { g.fillStyle = c; for (let j = -ry; j <= ry; j++) { const s = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2))); g.fillRect(Math.round(cx - s), Math.round(cy + j), s * 2 + 1, 1); } };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * t).toString(16).padStart(2, '0')).join(''); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const glyphW = ch => (ch === ' ' ? 3 : GLYPHS[ch].split(' ')[0].length + 1);
const tw = (s, z = 1) => [...s].reduce((n, ch) => n + glyphW(ch), -1) * z;
function txt(g, s, x, y, c, z = 1) {
  x = Math.round(x); y = Math.round(y);
  for (const ch of s) {
    if (ch === ' ') { x += 3 * z; continue; }
    const rows = GLYPHS[ch].split(' ');
    rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') px(g, x + i * z, y + j * z, z, z, c); }));
    x += (rows[0].length + 1) * z;
  }
}
// Semua tulisan di poster sengaja berbahasa Inggris (desain tetap, sama di semua bahasa game).
const dth = (x, y) => BAYER[y & 3][x & 3] / 16;
const txtC = (g, s, cx, y, c, z = 1, sh = null) => { const x = cx - tw(s, z) / 2; if (sh) txt(g, s, x + 1, y + 1, sh, z); txt(g, s, x, y, c, z); };
const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
const frame = (g, x, y, w, h, c) => { px(g, x, y, w, 1, c); px(g, x, y + h - 1, w, 1, c); px(g, x, y, 1, h, c); px(g, x + w - 1, y, 1, h, c); };
const inArch = (x, y, x0, x1, top, ry, flat) => {           // lengkung atas elips, sisi lurus ke bawah
  if (y < top || x < x0 || x > x1) return false;
  if (y >= top + ry) return true;
  const cx = (x0 + x1) / 2, rx = (x1 - x0 + 1) / 2, k = (y + 0.5 - (top + ry)) / ry, dx = (x + 0.5 - cx) / rx;
  return dx * dx + k * k <= 1;
};
// Uap: lengkung S tipis yang naik, warna krem setengah transparan.
function steam(g, x, y0, h, ph, c = '#fff3d6', a = 0.8) {
  for (let i = 0; i < h; i++) { const t = i / h; alpha(g, a * (1 - t * 0.6), () => px(g, x + Math.round(Math.sin(i * 0.55 + ph) * (1.2 + t * 1.6)), y0 - i, 1, 1, c)); }
}

// ---------- A: poster senja "MASAK PELAN, HATI TENANG" (kertas krem, lengkung matahari terbenam, mangkuk beruap) ----------
function paintA(g) {
  const PAPER = '#efe2c5', EDGE = '#b39c7e', INK = '#3a1315', RED = '#7a2e28';
  px(g, 0, 0, W, H, EDGE); px(g, 1, 1, W - 2, H - 2, PAPER);
  for (let i = 0; i < 70; i++) px(g, 2 + ((i * 37) % (W - 4)), 2 + ((i * 53) % (H - 4)), 1, 1, i % 3 ? '#e6d6b6' : '#f5ecd5');     // serat kertas
  px(g, 3, 3, W - 6, 1, RED); px(g, 3, 3, 1, 1, PAPER);
  txtC(g, 'SINCE 1987', W / 2, 5, RED);
  txtC(g, 'DUSK', W / 2, 11, INK, 2, '#c9a24a');
  // Lengkung langit senja
  const x0 = 5, x1 = 46, top = 23, ry = 12, bot = 47, hor = 39;
  const bands = ['#4b3366', '#7a3f6c', '#b04a5c', '#d8574a', '#e8803f', '#e8a05a', '#f6d28a'];
  for (let y = top - 1; y <= bot + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const inside = inArch(x, y, x0, x1, top, ry), outer = inArch(x, y, x0 - 1, x1 + 1, top - 1, ry + 1) && y <= bot + 1;
    if (inside && y <= bot) {
      const t = Math.max(0, Math.min(0.999, (y - top) / (hor - top))) * (bands.length - 1), i = Math.floor(t), f = t - i;
      const d = ((x + y) % 2) / 2 + 0.25;                                 // dither dua baris antarpita
      px(g, x, y, 1, 1, bands[f > d ? Math.min(bands.length - 1, i + 1) : i]);
    } else if (outer) px(g, x, y, 1, 1, INK);
  }
  // Bintang kecil di langit atas
  [[17, 28], [32, 26], [26, 29], [39, 31], [12, 33]].forEach(([x, y]) => px(g, x, y, 1, 1, '#f6e6c0'));
  // Semua di bawah ini digambar dengan koordinat lama lalu digeser 3 piksel ke atas (lengkung dipendekkan supaya tagline muat)
  g.save(); g.translate(0, -3);
  const horO = hor + 3, botO = bot + 3;
  // Matahari setengah lingkaran di cakrawala + kilau
  g.save(); g.beginPath(); g.rect(x0, top, x1 - x0 + 1, horO - top + 1); g.clip();
  ell(g, 25, horO + 1, 10, 10, '#f09a4c'); ell(g, 25, horO + 1, 8, 8, '#f6c070'); ell(g, 25, horO + 1, 6, 6, '#fbe7ad'); ell(g, 25, horO + 1, 3, 3, '#fff6dc');
  g.restore();
  // Awan tipis
  [[8, 38, 9], [34, 36, 8]].forEach(([x, y, w]) => { alpha(g, 0.55, () => { px(g, x, y, w, 1, '#f6b78a'); px(g, x + 2, y - 1, w - 4, 1, '#f6b78a'); }); });
  // Garis bangunan (siluet) + jendela hangat
  const sky = [[5, 46], [9, 45], [11, 43], [15, 44], [16, 42], [20, 43], [22, 44], [29, 44], [31, 42], [35, 43], [37, 45], [41, 44], [43, 46]];
  g.save(); g.beginPath(); g.rect(x0, horO, x1 - x0 + 1, botO - horO + 1); g.clip();
  let prev = [x0, 47];
  sky.forEach(([x, y]) => { px(g, prev[0], y, x - prev[0] + 1, botO - y + 1, '#321a2a'); prev = [x, y]; });
  px(g, prev[0], 47, x1 - prev[0] + 1, botO - 47 + 1, '#321a2a');
  g.restore();
  [[17, 44], [32, 44], [12, 46], [38, 46], [24, 46]].forEach(([x, y]) => px(g, x, y, 1, 1, '#f6d28a'));
  px(g, x0, botO - 1, x1 - x0 + 1, 2, '#1f1020');
  // Mangkuk di depan (cermin tema tengah-tengah: masak pelan)
  px(g, 17, 45, 17, 1, '#efe2c5');                                           // bibir mangkuk
  px(g, 18, 45, 15, 2, '#f6ecd2'); px(g, 18, 44, 15, 1, '#d89a52');           // isi (mi/nasi) di atas bibir
  [[21, 44], [25, 43], [29, 44], [23, 43], [27, 44]].forEach(([x, y]) => px(g, x, y, 1, 1, '#f2c94f'));
  px(g, 31, 43, 1, 1, '#d8574a'); px(g, 20, 43, 1, 1, '#7d9868');
  px(g, 18, 47, 15, 2, '#c3ac8a'); px(g, 19, 49, 13, 1, '#8f4633'); px(g, 18, 47, 15, 1, '#ddcaa6'); px(g, 18, 47, 3, 2, '#efe2c5');
  px(g, 21, 50, 9, 1, '#6c3429');
  steam(g, 22, 42, 12, 0.0); steam(g, 26, 42, 15, 2.1); steam(g, 30, 42, 11, 4.0);
  g.restore();
  // Tagline
  txtC(g, 'SLOW FOOD', W / 2, 51, RED);
  txtC(g, 'WARM HEART', W / 2, 57, INK);
}

// ---------- B: plakat seng enamel "KOPI CAP SENJA" (merah, krem, paku keling) ----------
function paintB(g) {
  const RED = '#9a3d2a', RED2 = '#7c2e21', DARK = '#47241f', CREAM = '#efe2c5', GOLD = '#d6ad5a';
  px(g, 0, 0, W, H, DARK); px(g, 1, 1, W - 2, H - 2, '#c9b58c'); px(g, 2, 2, W - 4, H - 4, DARK); px(g, 3, 3, W - 6, H - 6, RED);
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) if ((x * 7 + y * 13) % 29 === 0) px(g, x, y, 1, 1, RED2);   // bintik enamel
  px(g, 3, 3, W - 6, 1, '#b8523a'); px(g, 3, 3, 1, H - 6, '#b8523a');
  frame(g, 6, 6, W - 12, H - 12, CREAM);
  [[4, 4], [W - 6, 4], [4, H - 6], [W - 6, H - 6]].forEach(([x, y]) => { px(g, x, y, 2, 2, '#8a8690'); px(g, x, y, 1, 1, '#d6d2d6'); });  // paku keling
  txtC(g, 'JAVA', W / 2, 8, CREAM, 2, DARK);
  px(g, 10, 20, 12, 1, GOLD); px(g, W - 22, 20, 12, 1, GOLD); px(g, 23, 19, 1, 3, GOLD); px(g, W - 24, 19, 1, 3, GOLD); ell(g, W / 2, 20, 2, 1, GOLD);
  // Cangkir besar bersaucer
  ell(g, 25, 42, 17, 3, DARK); ell(g, 25, 41, 16, 3, '#d6c9a8'); ell(g, 25, 40, 12, 2, '#efe2c5');                  // piring alas
  for (let y = 0; y < 14; y++) {                                                                                      // badan cangkir (menyempit ke bawah)
    const half = Math.round(11 - y * 0.18), x = 25 - half, w = half * 2 + 1;
    px(g, x, 27 + y, w, 1, '#efe2c5'); px(g, x, 27 + y, 2, 1, '#fff8e6'); px(g, x + w - 3, 27 + y, 3, 1, '#c3ac8a'); px(g, x + w - 1, 27 + y, 1, 1, '#9a856a');
  }
  px(g, 15, 36, 21, 1, '#8f4633'); px(g, 15, 37, 21, 1, '#c67a57'); px(g, 16, 38, 19, 1, '#8f4633');                // pita merah di cangkir
  ell(g, 25, 27, 11, 2, '#efe2c5'); ell(g, 25, 27, 9, 1, '#3a1f18'); px(g, 18, 27, 5, 1, '#6c4a2e');              // bibir + kopi + krema
  for (let a = 0; a < 6.28; a += 0.3) px(g, 37 + Math.round(Math.cos(a) * 4.5), 32 + Math.round(Math.sin(a) * 4), 1, 1, '#c3ac8a');        // telinga cangkir
  for (let a = 0; a < 6.28; a += 0.3) px(g, 37 + Math.round(Math.cos(a) * 3), 32 + Math.round(Math.sin(a) * 2.6), 1, 1, '#efe2c5');
  steam(g, 21, 25, 5, 0.5, '#fff3d6', 0.95); steam(g, 26, 25, 6, 2.4, '#fff3d6', 0.95); steam(g, 31, 25, 5, 4.4, '#fff3d6', 0.95);
  // Teks bawah
  txtC(g, 'FRESH BREW', W / 2, 46, GOLD);
  px(g, 9, 52, W - 18, 9, CREAM); px(g, 9, 52, W - 18, 1, '#fff8e6'); px(g, 9, 60, W - 18, 1, '#c3ac8a');
  px(g, 7, 54, 2, 5, CREAM); px(g, W - 9, 54, 2, 5, CREAM);
  txtC(g, 'ROASTED', W / 2, 54, RED2);
}

// ---------- C: iklan "NASI GORENG SPESIAL" (slate hijau, bingkai kuningan, wajan beraoi) ----------
function paintC(g) {
  const BG = '#2d3f38', BG2 = '#26382f', GOLD = '#c9a24a', GOLD_HI = '#f1d98c', CREAM = '#efe2c5';
  px(g, 0, 0, W, H, '#1d2a24'); px(g, 1, 1, W - 2, H - 2, GOLD); px(g, 2, 2, W - 4, H - 4, '#8a6a2a'); px(g, 3, 3, W - 6, H - 6, BG);
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) { const n = Math.sin(x * 12.9 + y * 78.2) * 43758.5; if (n - Math.floor(n) > 0.93) px(g, x, y, 1, 1, '#3a5047'); else if (n - Math.floor(n) < 0.05) px(g, x, y, 1, 1, BG2); }
  px(g, 3, 3, W - 6, 1, GOLD_HI); px(g, 5, 5, W - 10, 1, '#8a6a2a'); px(g, 5, H - 6, W - 10, 1, '#8a6a2a'); px(g, 5, 5, 1, H - 10, '#8a6a2a'); px(g, W - 6, 5, 1, H - 10, '#8a6a2a');
  txtC(g, 'WOK', W / 2, 8, GOLD_HI, 2, '#8a6a2a');
  txtC(g, 'FRIED RICE', W / 2, 19, CREAM);
  // Api di belakang wajan (ujung lidah api menjilat sisi bawah), tungku di bawahnya
  const flame = (x, h) => { for (let r = 0; r < h; r++) { const w = r < h / 3 ? 3 : r < h * 0.7 ? 2 : 1; px(g, x - Math.floor(w / 2), 51 - r, w, 1, r < 2 ? '#e8a05a' : '#d8574a'); if (r < h * 0.6 && w >= 2) px(g, x, 51 - r, 1, 1, r < 2 ? '#f6d28a' : '#e8a05a'); } };
  [[12, 4], [15, 7], [19, 5], [23, 8], [27, 6], [31, 8], [35, 5], [38, 7], [41, 4]].forEach(([x, h]) => flame(x, h));
  px(g, 10, 52, 33, 2, '#1d2a24'); px(g, 10, 52, 33, 1, '#524c55'); px(g, 12, 54, 29, 1, '#141218');
  // Wajan: bibir elips, badan besi, pegangan kanan
  const cx = 25, rimY = 36;
  steam(g, 21, 29, 4, 0.2, '#fff3d6', 0.85); steam(g, 26, 29, 5, 2.2, '#fff3d6', 0.85); steam(g, 30, 29, 4, 4.1, '#fff3d6', 0.85);
  for (let y = 0; y < 12; y++) {                                                                                       // badan wajan membulat
    const half = Math.round(19 - Math.sqrt(y / 11) * 12), x = cx - half;
    px(g, x, rimY + 1 + y, half * 2 + 1, 1, y < 2 ? '#3b3640' : y < 7 ? '#2c2830' : '#1f1c24'); px(g, x + 1, rimY + 1 + y, 3, 1, '#524c55');
  }
  px(g, 43, rimY - 1, 6, 2, '#2c2830'); px(g, 43, rimY - 1, 6, 1, '#524c55'); px(g, 48, rimY - 2, 2, 4, '#1f1c24');       // gagang
  ell(g, cx, rimY, 20, 4, '#524c55'); ell(g, cx, rimY, 18, 3, '#1f1c24');                                              // bibir + dalam
  // Nasi goreng menggunung
  ell(g, cx, rimY - 1, 16, 3, '#b87a3e'); ell(g, cx, rimY - 3, 13, 3, '#c89a52'); ell(g, cx, rimY - 5, 8, 2, '#d8ae62');
  [[14, 35], [18, 33], [22, 31], [26, 32], [30, 31], [34, 34], [37, 36], [20, 36], [29, 36], [24, 34]].forEach(([x, y], i) => px(g, x, y, 1, 1, i % 3 === 0 ? '#7d9868' : i % 3 === 1 ? '#ad5c41' : '#efe2c5'));
  [[16, 36], [32, 35], [27, 33], [21, 34], [35, 37]].forEach(([x, y]) => px(g, x, y, 2, 1, '#e8c070'));
  // Telur mata sapi + kerupuk udang
  ell(g, 31, 31, 6, 2, '#fbf1d8'); ell(g, 31, 31, 4, 1, '#fff8e6'); ell(g, 32, 31, 2, 1, '#f2b134'); px(g, 31, 30, 1, 1, '#ffe08a');
  ell(g, 16, 30, 6, 4, '#b8923e'); ell(g, 16, 30, 5, 3, '#e8c878'); ell(g, 15, 29, 3, 1, '#f6e2a6'); [[13, 30], [16, 31], [18, 29], [15, 32]].forEach(([x, y]) => px(g, x, y, 1, 1, '#b8923e'));
  // Pita merah "SPESIAL"
  px(g, 6, 55, 4, 7, '#6c2420'); px(g, W - 10, 55, 4, 7, '#6c2420');
  px(g, 8, 54, W - 16, 7, '#a8322a'); px(g, 8, 54, W - 16, 1, '#d8574a'); px(g, 8, 60, W - 16, 1, '#6c2420');
  px(g, 8, 54, 1, 7, '#a8322a');
  txtC(g, 'SPECIAL', W / 2, 56, CREAM, 1, '#6c2420');
  [[5, 5], [W - 7, 5], [5, H - 7], [W - 7, H - 7]].forEach(([x, y]) => { px(g, x, y, 2, 2, '#8a6a2a'); px(g, x, y, 1, 1, GOLD_HI); });
}


// ---------- D: poster tinggi (44 x 92), bahasa Inggris: "SUN SET", langit senja dalam lengkung, mangkuk beruap ----------
function paintD(g) {
  const TW = 44, TH = 94, PAPER = '#efe2c5', EDGE = '#b39c7e', INK = '#3a1315', RED = '#7a2e28', GOLD = '#c9a24a';
  px(g, 0, 0, TW, TH, EDGE); px(g, 1, 1, TW - 2, TH - 2, PAPER);
  for (let i = 0; i < 110; i++) px(g, 2 + ((i * 37) % (TW - 4)), 2 + ((i * 53) % (TH - 4)), 1, 1, i % 3 ? '#e6d6b6' : '#f5ecd5');
  px(g, 3, 3, TW - 6, 1, RED);
  txtC(g, 'EST. 1987', TW / 2, 6, RED);
  txtC(g, 'SUN', TW / 2, 14, INK, 2, GOLD);
  txtC(g, 'SET', TW / 2, 26, INK, 2, GOLD);
  // Lengkung langit (tinggi)
  const x0 = 5, x1 = TW - 6, top = 40, ry = 15, bot = 77, hor = 64;
  const bands = ['#4b3366', '#6a3a6c', '#8f4560', '#b04a5c', '#d8574a', '#e8803f', '#e8a05a', '#f6d28a'];
  for (let y = top - 1; y <= bot + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const inside = inArch(x, y, x0, x1, top, ry), outer = inArch(x, y, x0 - 1, x1 + 1, top - 1, ry + 1) && y <= bot + 1;
    if (inside && y <= bot) {
      const t = Math.max(0, Math.min(0.999, (y - top) / (hor - top))) * (bands.length - 1), i = Math.floor(t), f = t - i, d = ((x + y) % 2) / 2 + 0.25;
      px(g, x, y, 1, 1, bands[f > d ? Math.min(bands.length - 1, i + 1) : i]);
    } else if (outer) px(g, x, y, 1, 1, INK);
  }
  [[12, 46], [27, 44], [20, 49], [31, 52], [9, 55], [24, 56]].forEach(([x, y]) => px(g, x, y, 1, 1, '#f6e6c0'));
  const cx = 22;
  g.save(); g.beginPath(); g.rect(x0, top, x1 - x0 + 1, hor - top + 1); g.clip();
  ell(g, cx, hor + 1, 12, 12, '#f09a4c'); ell(g, cx, hor + 1, 10, 10, '#f6c070'); ell(g, cx, hor + 1, 8, 8, '#fbe7ad'); ell(g, cx, hor + 1, 4, 4, '#fff6dc');
  g.restore();
  [[7, 58, 10], [29, 55, 8], [10, 51, 6]].forEach(([x, y, w]) => alpha(g, 0.55, () => { px(g, x, y, w, 1, '#f6b78a'); px(g, x + 2, y - 1, w - 4, 1, '#f6b78a'); }));
  [[30, 46], [33, 48]].forEach(([x, y]) => { px(g, x, y, 1, 1, '#3a1f2a'); px(g, x + 1, y + 1, 1, 1, '#3a1f2a'); px(g, x + 2, y, 1, 1, '#3a1f2a'); });   // burung
  // Siluet kota + lampu jalan
  g.save(); g.beginPath(); g.rect(x0, hor, x1 - x0 + 1, bot - hor + 1); g.clip();
  const sky = [[5, 69], [9, 68], [12, 66], [16, 67], [18, 65], [23, 66], [25, 67], [29, 65], [32, 66], [35, 68], [38, 69]];
  let prev = [x0, 69];
  sky.forEach(([x, y]) => { px(g, prev[0], y, x - prev[0] + 1, bot - y + 1, '#321a2a'); prev = [x, y]; });
  px(g, prev[0], 69, x1 - prev[0] + 1, bot - 69 + 1, '#321a2a');
  g.restore();
  px(g, 8, 56, 1, 14, '#321a2a'); px(g, 8, 56, 5, 1, '#321a2a'); px(g, 12, 57, 2, 2, '#f6d28a'); alpha(g, 0.35, () => ell(g, 12, 58, 3, 3, '#f6d28a'));
  [[19, 67], [27, 68], [14, 69], [33, 70], [24, 69]].forEach(([x, y]) => px(g, x, y, 1, 1, '#f6d28a'));
  px(g, x0, bot - 1, x1 - x0 + 1, 2, '#1f1020');
  // Mangkuk beruap
  px(g, 13, 69, 18, 1, '#efe2c5'); px(g, 14, 68, 16, 2, '#f6ecd2'); px(g, 14, 67, 16, 1, '#d89a52');
  [[18, 67], [22, 66], [26, 67], [20, 66], [24, 67]].forEach(([x, y]) => px(g, x, y, 1, 1, '#f2c94f')); px(g, 28, 66, 1, 1, '#d8574a'); px(g, 17, 66, 1, 1, '#7d9868');
  px(g, 14, 71, 16, 2, '#c3ac8a'); px(g, 15, 73, 14, 1, '#8f4633'); px(g, 14, 71, 16, 1, '#ddcaa6'); px(g, 14, 71, 3, 2, '#efe2c5'); px(g, 18, 74, 8, 1, '#6c4a2e');
  steam(g, 19, 66, 20, 0.0); steam(g, 22, 66, 26, 2.1); steam(g, 25, 66, 18, 4.0);
  // Tulisan Inggris
  txtC(g, 'COOK SLOW', TW / 2, 82, RED);
  txtC(g, 'STAY CALM', TW / 2, 88, INK);
}

// ---------- E: cetakan "NIGHT MARKET" (langit nila, untaian lampu, tiga lapak beratap belang) ----------
function paintE(g) {
  const INK = '#120e1c', CREAM = '#efe2c5', GOLD = '#e8b64c';
  px(g, 0, 0, W, H, '#0b0912'); px(g, 1, 1, W - 2, H - 2, '#6a5a3a'); px(g, 2, 2, W - 4, H - 4, INK);
  const sky = ['#121633', '#182044', '#212a55', '#2d3060', '#3f3666', '#583e68', '#764666', '#934e60'];
  for (let y = 3; y < 44; y++) { const t = (y - 3) / 40 * (sky.length - 1), i = Math.min(sky.length - 2, Math.floor(t)), f = t - i; for (let x = 3; x < W - 3; x++) px(g, x, y, 1, 1, f > dth(x, y) ? sky[i + 1] : sky[i]); }
  [[7, 6], [15, 4], [23, 8], [30, 5], [11, 12], [27, 13], [19, 15], [44, 18], [6, 19]].forEach(([x, y], i) => px(g, x, y, 1, 1, i % 3 ? '#c8c4e0' : '#fff4d8'));
  ell(g, 40, 9, 4, 4, '#f6ecd0'); ell(g, 42, 8, 4, 4, sky[0]); px(g, 37, 9, 1, 2, '#fffaf0');               // bulan sabit
  // atap kota jauh
  [[3, 31, 7], [9, 28, 5], [14, 30, 8], [22, 27, 4], [26, 29, 9], [35, 26, 5], [40, 30, 9]].forEach(([x, y, w]) => px(g, x, y, w, 44 - y, '#1c1730'));
  [[5, 33], [11, 31], [17, 33], [28, 32], [31, 34], [37, 29], [43, 33]].forEach(([x, y]) => px(g, x, y, 1, 1, '#d8a050'));
  // untaian lampu melengkung dari kiri ke kanan
  const lamp = x => Math.round(17 + Math.sin((x - 3) / (W - 6) * Math.PI) * 6);
  for (let x = 3; x < W - 3; x++) px(g, x, lamp(x), 1, 1, '#0e0a14');
  for (let x = 6; x < W - 4; x += 5) { g.globalAlpha = 0.28; ell(g, x, lamp(x) + 2, 3, 2, '#ffbf68'); g.globalAlpha = 1; px(g, x, lamp(x) + 1, 1, 2, '#ffe2a0'); }
  // tiga lapak: atap belang bergerigi, dalam lapak terang hangat
  const stall = (x0, w, top, red) => {
    const bot = 45;
    for (let y = top + 4; y < bot; y++) for (let x = x0 + 1; x < x0 + w - 1; x++) px(g, x, y, 1, 1, (y - top) / (bot - top) > 0.55 + dth(x, y) * 0.3 ? '#b8643a' : '#e8964a');
    px(g, x0, top + 4, 1, bot - top - 4, '#2a1a18'); px(g, x0 + w - 1, top + 4, 1, bot - top - 4, '#2a1a18');
    for (let x = x0 - 1; x < x0 + w + 1; x++) { const band = Math.floor((x - x0 + 1) / 3) % 2; px(g, x, top, 1, 4, band ? CREAM : red); px(g, x, top + 4, 1, (x - x0) % 3 === 1 ? 2 : 1, band ? '#c8b898' : '#6a1c18'); }
    px(g, x0 - 1, top - 1, w + 2, 1, '#2a1418');
    px(g, x0 + 1, bot - 4, w - 2, 4, '#3a2420'); px(g, x0 + 1, bot - 4, w - 2, 1, '#8a5a3a');           // meja lapak
  };
  stall(3, 15, 33, '#a8322a'); stall(34, 15, 33, '#2e5a52'); stall(16, 20, 30, '#b8442e');
  // isi lapak tengah: panci beruap dan penjual
  cyl(g, 22, 38, 3, 1, 3, ['#2c2830', '#3b3640', '#524c55', '#706c74'], '#524c55');
  steam(g, 21, 36, 6, 0.4, '#fff3d6', 0.7); steam(g, 23, 36, 7, 2.6, '#fff3d6', 0.7);
  ell(g, 30, 34, 1, 1, '#2a1418'); px(g, 29, 35, 3, 6, '#2a1418');                                       // penjual
  [[8, 40], [40, 40]].forEach(([x, y]) => { px(g, x, y - 2, 3, 2, '#f2d28a'); px(g, x + 4, y - 2, 2, 2, '#d8574a'); });   // dagangan
  // jalan basah memantulkan cahaya
  px(g, 3, 45, W - 6, 3, '#1a1424');
  for (let x = 4; x < W - 4; x += 2) { const c = x > 16 && x < 36 ? '#8a5a3a' : '#3a2a3a'; px(g, x, 46, 1, 1, c); }
  [[12, 44], [44, 44]].forEach(([x, y]) => { px(g, x, y - 4, 1, 4, '#120e1c'); ell(g, x, y - 5, 1, 1, '#120e1c'); });   // pengunjung
  // pita judul
  px(g, 3, 48, W - 6, 13, '#1a1424'); px(g, 3, 48, W - 6, 1, GOLD); px(g, 3, 60, W - 6, 1, '#6a5a3a');
  txtC(g, 'NIGHT', W / 2, 49, GOLD);
  txtC(g, 'MARKET', W / 2, 55, CREAM);
}

// ---------- F: peta tua "SPICE ROUTE" (perkamen, pulau-pulau, jalur bertitik, kapal kecil, mata angin) ----------
function paintF(g) {
  const PAPER = '#e4d1a4', DARK = '#5a3e24', SEA = '#cdbf92', RED = '#a8322a';
  px(g, 0, 0, W, H, '#3a2818'); px(g, 1, 1, W - 2, H - 2, PAPER);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const n = Math.sin(x * 12.9 + y * 78.2) * 43758.5, f = n - Math.floor(n), edge = Math.min(x, y, W - 1 - x, H - 1 - y);
    if (edge < 3 && f > 0.35) px(g, x, y, 1, 1, '#c8a878'); else if (f > 0.96) px(g, x, y, 1, 1, '#d2bc8c');
  }
  frame(g, 3, 3, W - 6, H - 6, DARK); frame(g, 5, 11, W - 10, H - 23, '#8a6a44');
  txtC(g, 'SPICE ROUTE', W / 2, 5, DARK);
  px(g, 6, 12, W - 12, H - 25, SEA);
  for (let y = 14; y < H - 14; y += 4) for (let x = 7 + (y % 8 ? 2 : 0); x < W - 8; x += 7) { px(g, x, y, 2, 1, '#a8a07a'); px(g, x + 2, y - 1, 1, 1, '#a8a07a'); }
  // pulau: daratan kuning tua, garis pantai cokelat, hutan kehijauan
  const island = pts => { poly(g, pts.map(([x, y]) => [x - 0.6, y - 0.6]).concat(), '#6a4a2a'); poly(g, pts, '#c8a868'); };
  island([[7, 14], [17, 13], [21, 17], [16, 22], [9, 24], [7, 19]]);
  island([[30, 15], [37, 13], [44, 17], [43, 24], [36, 23], [33, 19]]);
  island([[11, 36], [19, 33], [24, 37], [21, 43], [13, 44], [9, 40]]);
  island([[34, 39], [40, 36], [45, 40], [41, 46], [35, 45]]);
  [[12, 18], [15, 20], [38, 18], [40, 21], [16, 39], [18, 41], [39, 41]].forEach(([x, y]) => { px(g, x, y, 2, 1, '#7a8a4a'); px(g, x, y - 1, 1, 1, '#5a6a3a'); });
  // jalur kapal bertitik merah, ujungnya tanda X
  let last = null;
  for (let t = 0; t <= 1; t += 0.035) {
    const u = 1 - t, x = u * u * u * 14 + 3 * u * u * t * 30 + 3 * u * t * t * 8 + t * t * t * 38, y = u * u * u * 24 + 3 * u * u * t * 28 + 3 * u * t * t * 36 + t * t * t * 37;
    const k = Math.round(t / 0.035); if (k % 2 === 0) px(g, Math.round(x), Math.round(y), 1, 1, RED); last = [Math.round(x), Math.round(y)];
  }
  [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]].forEach(([a, b]) => px(g, last[0] + a + 1, last[1] + b - 2, 1, 1, RED));
  // kapal layar kecil di tengah jalur
  px(g, 24, 31, 7, 1, DARK); px(g, 25, 32, 5, 1, DARK); px(g, 27, 25, 1, 6, DARK);
  poly(g, [[28, 25], [32, 30], [28, 30]], '#f2e6c4'); poly(g, [[26, 26], [26, 30], [23, 30]], '#f2e6c4'); px(g, 27, 24, 2, 1, RED);
  // mata angin
  const cx = 43, cy = 29;
  px(g, cx, cy - 5, 1, 11, DARK); px(g, cx - 5, cy, 11, 1, DARK); px(g, cx - 1, cy - 2, 3, 5, '#8a6a44'); px(g, cx - 2, cy - 1, 5, 3, '#8a6a44'); px(g, cx, cy - 5, 1, 2, RED);
  // keterangan bawah
  txtC(g, 'MOLUCCAS', W / 2, H - 10, DARK);
}

// ---------- G: cetakan botani "CAPSICUM" (bingkai kayu tipis, tanaman cabai, kertas gading) ----------
function paintG(g) {
  const WOOD = ['#2a1a12', '#4a2e1e', '#6b4630', '#8e6442'], PAPER = '#f4eedc', INK = '#3a2a1c';
  px(g, 0, 0, W, H, WOOD[0]); px(g, 1, 1, W - 2, H - 2, WOOD[2]); px(g, 1, 1, W - 2, 1, WOOD[3]); px(g, 1, 1, 1, H - 2, WOOD[3]); px(g, 2, H - 2, W - 3, 1, WOOD[1]); px(g, W - 2, 2, 1, H - 3, WOOD[1]);
  px(g, 3, 3, W - 6, H - 6, '#e8dcc0'); px(g, 5, 5, W - 10, H - 10, PAPER);
  frame(g, 7, 7, W - 14, H - 20, '#9aa888');
  for (let i = 0; i < 50; i++) px(g, 6 + Math.floor(Math.abs(Math.sin(i * 7.3)) * (W - 12)), 6 + Math.floor(Math.abs(Math.sin(i * 3.1)) * (H - 12)), 1, 1, '#ece4cc');
  // batang utama dan cabang
  const STEM = '#4a6a3a', LEAF = '#5d7a4a', LEAF_D = '#3e5a34', LEAF_H = '#8aa874';
  curve(g, 26, 47, 24, 34, 27, 14, STEM);
  curve(g, 25, 36, 18, 32, 14, 26, STEM); curve(g, 26, 30, 33, 27, 37, 21, STEM); curve(g, 26, 22, 21, 18, 18, 13, STEM);
  // daun berurat tengah
  const leaf = (x, y, rx, ry, flip) => { ell(g, x, y, rx, ry, flip ? LEAF_D : LEAF); px(g, x - rx + 1, y, rx * 2 - 1, 1, flip ? LEAF : LEAF_D); px(g, x - 1, y - ry, 2, 1, LEAF_H); };
  leaf(13, 24, 4, 2, 0); leaf(19, 29, 3, 1, 1); leaf(37, 19, 4, 2, 1); leaf(32, 26, 3, 1, 0); leaf(17, 11, 3, 1, 0); leaf(30, 13, 3, 2, 1); leaf(22, 41, 3, 1, 1); leaf(31, 38, 4, 2, 0);
  // cabai merah menggantung, kelopak hijau di pangkal
  const chili = (x, y, len, bend) => {
    for (let i = 0; i < len; i++) { const xx = Math.round(x + Math.sin(i / len * 1.6) * bend), w = i < len - 3 ? 2 : 1; px(g, xx, y + i, w, 1, i < 2 ? '#8a2420' : '#b4343c'); if (i > 1 && i < len - 3) px(g, xx, y + i, 1, 1, '#d4505a'); }
    px(g, x - 1, y - 1, 4, 1, '#4e6e42'); px(g, x, y - 2, 1, 1, STEM);
  };
  chili(15, 28, 10, 2); chili(35, 23, 9, -2); chili(20, 15, 8, 1); chili(29, 31, 11, 2);
  // bunga putih kecil
  [[33, 14], [12, 30]].forEach(([x, y]) => { [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => px(g, x + a, y + b, 1, 1, '#fffaf0')); px(g, x, y, 1, 1, '#e8c24a'); });
  // tanah dan akar tipis
  px(g, 20, 47, 13, 1, '#8a6a4a'); px(g, 23, 48, 3, 1, '#8a6a4a'); px(g, 28, 48, 2, 1, '#8a6a4a');
  txtC(g, 'CAPSICUM', W / 2, H - 12, INK);
  px(g, W / 2 - 8, H - 6, 16, 1, '#b8ac90');
}

// ---------- H: cetak kayu "HARBOR DAWN" (langit fajar berpita, matahari merah, ombak bergaya, perahu bercadik) ----------
function paintH(g) {
  const PAPER = '#efe6cf', INK = '#2a2430', SEAL = '#b8382c';
  px(g, 0, 0, W, H, '#2a2430'); px(g, 1, 1, W - 2, H - 2, PAPER);
  const x0 = 4, y0 = 4, x1 = W - 4, y1 = 48;
  const bands = [[4, '#a8bcc4'], [10, '#c4c8bc'], [16, '#e8d0a8'], [21, '#f2be8a'], [25, '#e8a07a']];
  for (let y = y0; y < 27; y++) { const b = bands.filter(([yy]) => yy <= y).pop()[1]; px(g, x0, y, x1 - x0, 1, b); }
  [[9, '#b0c2c8'], [15, '#d4ccb4'], [20, '#eec498']].forEach(([y, c]) => { for (let x = x0; x < x1; x += 2) px(g, x, y, 1, 1, c); });
  ell(g, 34, 15, 6, 6, '#c8463a'); ell(g, 33, 14, 3, 3, '#d8604a');                                      // matahari merah
  // bukit berlapis biru kelabu
  for (let x = x0; x < x1; x++) { const h1 = Math.round(23 - Math.max(0, 7 - Math.abs(x - 14) * 0.6) - Math.sin(x * 0.9) * 0.6); px(g, x, h1, 1, 27 - h1, '#7a8aa0'); }
  for (let x = x0; x < x1; x++) { const h2 = Math.round(25 - Math.max(0, 4 - Math.abs(x - 40) * 0.5)); px(g, x, h2, 1, 27 - h2, '#5a6a84'); }
  // laut biru tua dengan garis ombak krem bergaya cetak kayu
  for (let y = 27; y < y1; y++) px(g, x0, y, x1 - x0, 1, y < 33 ? '#3a6a7a' : y < 41 ? '#2e5a6a' : '#244a5a');
  for (let r = 0; r < 4; r++) {
    const yy = 30 + r * 5;
    for (let x = x0 + (r % 2) * 4; x < x1 - 2; x += 8) { px(g, x, yy, 4, 1, PAPER); px(g, x + 4, yy - 1, 2, 1, PAPER); px(g, x + 5, yy, 1, 1, '#a8c4c8'); }
  }
  // dua perahu bercadik dengan layar segitiga
  const boat = (x, y, s) => {
    px(g, x - 5 * s, y, 11 * s, 1, INK); px(g, x - 4 * s, y + 1, 9 * s, 1, INK); px(g, x - 7 * s, y + 2, 15 * s, 1, '#5a4a40');
    px(g, x, y - 9 * s, 1, 9 * s, INK); poly(g, [[x + 1, y - 9 * s], [x + 1 + 6 * s, y - 1], [x + 1, y - 1]], '#d8a050'); px(g, x + 1, y - 9 * s, 1, 8 * s, '#b8843a');
  };
  boat(16, 35, 1); boat(37, 30, 0.7);
  px(g, x0, y1, x1 - x0, 1, INK);
  // stempel merah di pojok kiri atas
  px(g, 6, 6, 6, 7, SEAL); px(g, 7, 7, 1, 5, PAPER); px(g, 9, 7, 2, 1, PAPER); px(g, 9, 9, 2, 1, PAPER); px(g, 10, 11, 1, 1, PAPER);
  txtC(g, 'HARBOR', W / 2, 51, INK);
  txtC(g, 'DAWN', W / 2, 57, SEAL);
}

// ---------- I: gulungan tinggi "TEA HOUSE" (44 x 94): ranting bunga, teko tanah liat menuang ke cangkir ----------
function paintI(g) {
  const TW = 44, TH = 94, SILK = '#ece2c8', SILK2 = '#e2d6b8', GREEN = '#2e4a42', GOLD = '#c9a24a';
  px(g, 2, 3, TW - 4, TH - 6, '#b8a888'); px(g, 3, 3, TW - 6, TH - 6, SILK);
  for (let y = 4; y < TH - 4; y += 3) for (let x = 3 + (y % 2); x < TW - 3; x += 4) px(g, x, y, 1, 1, SILK2);
  px(g, 5, 6, TW - 10, 1, GOLD); px(g, 5, TH - 8, TW - 10, 1, GOLD);
  // tongkat kayu atas dan bawah
  [[0, '#3a2418'], [TH - 4, '#3a2418']].forEach(([y, c]) => { px(g, 1, y, TW - 2, 4, c); px(g, 1, y, TW - 2, 1, '#6b4630'); px(g, 0, y, 2, 4, '#1c1214'); px(g, TW - 2, y, 2, 4, '#1c1214'); });
  txtC(g, 'TEA', TW / 2, 10, GREEN, 2, '#d8c49a');
  txtC(g, 'HOUSE', TW / 2, 23, GOLD);
  // ranting plum dengan bunga merah muda
  curve(g, 4, 38, 14, 35, 22, 39, '#3a2a24'); curve(g, 14, 35, 18, 32, 24, 31, '#3a2a24'); curve(g, 22, 39, 28, 37, 34, 40, '#3a2a24');
  [[10, 35], [17, 33], [24, 31], [27, 37], [33, 39], [20, 38]].forEach(([x, y], i) => { const c = i % 2 ? '#e8a0a8' : '#f2c0c4'; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => px(g, x + a, y + b, 1, 1, c)); px(g, x, y, 1, 1, '#c8463a'); });
  // teko tanah liat bulat menuang teh
  const tx = 17, ty = 54;
  ell(g, tx, ty, 9, 7, '#5a2e20'); ell(g, tx - 1, ty - 1, 8, 6, '#8a4a30'); ell(g, tx - 3, ty - 3, 3, 2, '#b06a48');
  px(g, tx - 4, ty - 8, 9, 2, '#5a2e20'); px(g, tx - 1, ty - 10, 3, 2, '#3a1c14'); px(g, tx, ty - 11, 1, 1, '#b06a48');
  curve(g, tx + 8, ty - 1, tx + 12, ty - 2, tx + 14, ty - 6, '#6a3424', 2);                                   // cerat
  curve(g, tx - 9, ty - 4, tx - 13, ty, tx - 8, ty + 4, '#5a2e20', 1);                                        // pegangan
  for (let i = 0; i < 11; i++) px(g, tx + 15 + Math.round(i * 0.15), ty - 6 + i, 1, 1, i % 3 ? '#c8904a' : '#e8b060');   // aliran teh
  // cangkir seladon di bawah aliran
  const cx = 33, cy = 68;
  px(g, cx - 6, cy - 4, 12, 1, '#5a8270'); for (let j = 0; j < 5; j++) px(g, cx - 5 + Math.floor(j / 2), cy - 3 + j, 10 - Math.floor(j / 2) * 2, 1, j < 2 ? '#7fa48e' : '#5a8270');
  px(g, cx - 4, cy - 4, 8, 1, '#b06a3a'); px(g, cx - 7, cy + 2, 14, 1, '#3a2a24');
  steam(g, cx - 2, cy - 6, 9, 0.8, '#ffffff', 0.7); steam(g, cx + 2, cy - 6, 7, 3.1, '#ffffff', 0.6);
  px(g, 5, 71, TW - 10, 1, '#c8b898');
  txtC(g, 'SLOW', TW / 2 - 3, 74, GREEN);
  txtC(g, 'SIPS', TW / 2 - 3, 80, GREEN);
  px(g, TW - 10, 76, 5, 6, '#b8382c'); px(g, TW - 9, 77, 1, 4, SILK); px(g, TW - 7, 77, 1, 2, SILK);       // stempel kecil
}

const DESIGNS = [
  { id: 'senja', name: 'Senja: Masak Pelan, Hati Tenang', paint: paintA, mount: 'pins' },
  { id: 'kopi', name: 'Plakat seng: Kopi Cap Senja', paint: paintB, mount: 'screws' },
  { id: 'nasgor', name: 'Iklan: Nasi Goreng Spesial', paint: paintC, mount: 'string' },
  { id: 'tinggi', name: 'Poster tinggi (English): Sun Set', paint: paintD, mount: 'pins', w: 44, h: 94, pos: { xa: 576, xb: 622, hTop: -79, hBot: 3 } },
  { id: 'pasar', name: 'Night Market', paint: paintE, mount: 'pins' },
  { id: 'rempah', name: 'Spice Route', paint: paintF, mount: 'nail' },
  { id: 'botani', name: 'Capsicum', paint: paintG, mount: 'nail' },
  { id: 'pelabuhan', name: 'Harbor Dawn', paint: paintH, mount: 'string' },
  { id: 'teh', name: 'Tea House', paint: paintI, mount: 'string', w: 44, h: 94 },
];
// Poster yang dipasang di game: desain tinggi berbahasa Inggris (id 'tinggi'). Tiga desain lain hanya untuk preview.
const SELECTED = DESIGNS.findIndex(d => d.id === 'tinggi');
const flatCache = {};
function flat(i) {
  if (flatCache[i]) return flatCache[i];
  const d = DESIGNS[i], c = mk(d.w || W, d.h || H); d.paint(c.getContext('2d')); return (flatCache[i] = c);
}

// ---------- proyeksi ke dinding samping kanan ----------
// Dinding kanan (lihat paintShell): garis setinggi h menuju titik hilang (320,120): y = 120 + h * (x - 320) / 242, lebar mengikuti kedalaman 1 / ax.
const VP = { x: 320, y: 120, k: 242 };
const POS = { xa: 570, xb: 624, hTop: -52, hBot: 3 };
const colTop = (x, p) => VP.y + p.hTop * (x - VP.x) / VP.k, colBot = (x, p) => VP.y + p.hBot * (x - VP.x) / VP.k;
const depth = x => VP.k / (x - VP.x);
function uOf(x, p) { const d0 = depth(p.xa), d1 = depth(p.xb); return (d0 - depth(x)) / (d0 - d1); }
function screenPt(u, v, p) {
  const d0 = depth(p.xa), d1 = depth(p.xb), d = d0 - u * (d0 - d1), x = VP.x + VP.k / d;
  return [x, colTop(x, p) + v * (colBot(x, p) - colTop(x, p))];
}
function paint(g, i = SELECTED, p = DESIGNS[i].pos || POS) {
  const src = flat(i), SW = src.width, SH = src.height, sd = src.getContext('2d').getImageData(0, 0, SW, SH).data;
  // bayangan jatuh di dinding (kanan-bawah)
  for (let x = p.xa; x < p.xb; x++) {
    alpha(g, 0.3, () => px(g, x + 2, Math.round(colTop(x, p)) + 2, 1, Math.round(colBot(x, p) - colTop(x, p)), '#160f18'));
  }
  for (let x = p.xa; x < p.xb; x++) {
    const yt = colTop(x, p), yb = colBot(x, p), uL = uOf(x, p), uR = uOf(x + 1, p);
    for (let y = Math.floor(yt); y < Math.ceil(yb); y++) {
      const v0 = Math.max(0, (y - yt) / (yb - yt)), v1 = Math.min(1, (y + 1 - yt) / (yb - yt));
      if (v1 <= v0) continue;
      let r = 0, gg = 0, b = 0, n = 0;
      for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
        const u = Math.min(0.9999, Math.max(0, uL + (uR - uL) * (sx + 0.5) / 3)), v = Math.min(0.9999, v0 + (v1 - v0) * (sy + 0.5) / 3);
        const o = ((Math.floor(v * SH)) * SW + Math.floor(u * SW)) * 4;
        if (sd[o + 3] < 128) continue; r += sd[o]; gg += sd[o + 1]; b += sd[o + 2]; n++;
      }
      if (n >= 5) { const cov = Math.min(1, (Math.min(y + 1, yb) - Math.max(y, yt))); g.globalAlpha = cov; g.fillStyle = `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})`; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; }
    }
  }
  // gantungan sesuai jenis poster
  const at = (u, v) => screenPt(u / SW, v / SH, p).map(Math.round);
  const m = DESIGNS[i].mount;
  if (m === 'pins') [[4, 2], [SW - 5, 2]].forEach(([u, v]) => { const [x, y] = at(u, v); px(g, x, y + 1, 2, 1, '#3a1315'); px(g, x, y - 1, 2, 2, '#d8574a'); px(g, x, y - 1, 1, 1, '#f6a08a'); });
  if (m === 'string') { const [x0, y0] = at(SW / 2, 1), [xa, ya] = at(8, 7), [xb, yb] = at(SW - 8, 7); px(g, x0, y0 - 5, 1, 1, '#c9a24a'); px(g, x0, y0 - 4, 1, 1, '#8a6a2a');
    for (let t = 0; t <= 1; t += 0.08) { px(g, Math.round(x0 + (xa - x0) * t), Math.round(y0 - 4 + (ya + 1 - y0 + 4) * t), 1, 1, '#5b4636'); px(g, Math.round(x0 + (xb - x0) * t), Math.round(y0 - 4 + (yb + 1 - y0 + 4) * t), 1, 1, '#5b4636'); } }
}
return { W, H, POS, DESIGNS, SELECTED, flat, paint, screenPt };
})();

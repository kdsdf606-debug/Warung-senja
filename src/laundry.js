// LAUNDRY kota awal (x 336-416, atap y 47, tanah y 168), di kanan lahan kosong dan kiri Toko Makmur.
// Desain baru: atap mansard genteng biru baja bertingkat dengan kornis krem, cerobong pengering berasap tipis, dan AC.
// Fasad pasir hangat bertiang biru baja, dua jendela atas berbingkai krem berkanopi kecil, lambang jendela mesin cuci bundar,
// papan LAUNDRY biru berbingkai krem bertetes air, kanopi garis biru-krem, etalase berisi empat mesin cuci depan,
// rak botol deterjen dan tumpukan handuk, serta pintu kaca. Saat tutup: rolling door baja berkisi dengan kotak gulungan,
// palang bawah, gembok kuningan, dan plakat TUTUP merah; jendela atas kanan gelap.
// Laundry tidak bisa diketuk. Jam buka 07:30 sampai 21:00 (sama dengan jadwal lama di streetlife.js).
//
// Cara pakai:
//   Laundry.draw(ctx, fx)                // lapisan diam, tampilan BUKA (scene.js, menggantikan blok "Laundry")
//   Laundry.overlay(g, open, shadeFn)    // lapisan dinamis: rolling door + plakat TUTUP, atau plakat BUKA (main.js, drawStreet)
//   Laundry.paneOff(g, w, shadeFn)       // jendela atas kanan saat gelap (streetlife.js, jendela bertipe 'shop')
//   Laundry.isOpen(menitDalamHari)       // true kalau buka
// Hanya memakai C, GLYPHS, dan tr dari scene.js. Kaca menyala memakai C.lit / C.lit2 / C.litHi persis supaya menyala malam hari.

const Laundry = (() => {
  const P = {
    cream: '#f4ead4', cream2: '#c9a56d', sand: '#dba36c', sand2: '#c9904f', sand3: '#e8b985',
    blue: '#4f7fb5', blueD: '#3b6191', blueDD: '#2f4f78', slate: '#4b6a8c', slate2: '#5a7ba0', slate3: '#3f5a78',
    glass: '#4f6f8c', glass2: '#6d91a8', glassLow: '#435f7a', hi: '#a9cdd2', gold: '#c9a24e',
    red: '#d8574a', teal: '#3f9c94', yellow: '#f0bd4f', orange: '#e58a45',
    shut: '#85828e', shutLine: '#5d5a66', shutTop: '#6a6775', shutTopHi: '#8d8c9a', shutBot: '#3a3646',
  };
  const OPEN_AT = 450, CLOSE_AT = 1260;   // 07:30 dan 21:00
  const isOpen = m => m >= OPEN_AT && m < CLOSE_AT;

  const glyph = ch => (typeof GLYPHS !== 'undefined' && GLYPHS[ch]) ? GLYPHS[ch].split(' ') : null;
  const trx = s => (typeof tr === 'function' ? tr(s) : s);
  const textW = s => { let w = -1; for (const ch of s) { if (ch === ' ') { w += 4; continue; } const r = glyph(ch); if (r) w += r[0].length + 1; } return w; };
  function text(R, s, x, y, c) {
    for (const ch of s) { if (ch === ' ') { x += 4; continue; } const rows = glyph(ch); if (!rows) continue; rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); })); x += rows[0].length + 1; }
  }
  const ell = (g, cx, cy, rx, ry, c) => { g.fillStyle = c; for (let j = -ry; j <= ry; j++) { const s = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2))); g.fillRect(Math.round(cx - s), Math.round(cy + j), s * 2 + 1, 1); } };
  function ac(R, x, y) { R(x, y, 13, 9, C.ink); R(x + 1, y + 1, 11, 7, C.metal2); R(x + 2, y + 2, 6, 5, C.metal3); R(x + 4, y + 3, 2, 3, C.metal); R(x + 9, y + 2, 2, 1, C.metal3); R(x + 9, y + 4, 2, 1, C.metal3); }
  function awning(R, x, y, w, h, a, b) {
    R(x, y, w, h + 2, C.ink);
    for (let i = 0; i < w - 2; i++) R(x + 1 + i, y + 1, 1, h - 1, (i >> 2) % 2 ? b : a);
    for (let i = 0; i < w - 2; i += 4) R(x + 1 + i, y + h, 3, 1, (i >> 2) % 2 ? b : a);
    R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.35)');
  }
  // plakat kecil BUKA / TUTUP (teks dan lebar mengikuti bahasa)
  function plate(R, s, cx, y, bg) {
    const w = textW(s) + 4, x = cx - (w >> 1);
    R(x, y, w, 8, C.ink); R(x + 1, y + 1, w - 2, 6, bg); R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.22)');
    text(R, s, x + 3, y + 2, '#fff6e2');
  }

  // isi etalase: rak botol deterjen, tumpukan handuk, empat mesin cuci depan (menyala, memakai warna lampu game)
  function interior(R, g) {
    R(346, 143, 42, 18, C.lit); R(346, 159, 42, 2, C.lit2); R(346, 143, 42, 1, C.litHi);
    R(346, 148, 42, 1, '#6a4a2a');
    [P.blue, P.red, P.teal, P.yellow, P.orange, P.blueD, P.red, P.teal, P.blue, P.yellow].forEach((c, i) => {
      const up = i % 3 ? 1 : 0;
      R(347 + i * 4, 144 + up, 3, 4 - up, c); R(347 + i * 4, 144 + up, 3, 1, 'rgba(255,255,255,.4)');
    });
    R(380, 146, 7, 2, P.cream); R(381, 144, 6, 2, P.blue); R(380, 142, 7, 2, P.cream);
    for (let i = 0; i < 4; i++) {
      const x = 347 + i * 10;
      R(x, 150, 9, 11, C.white); R(x + 8, 150, 1, 11, '#cbbf9f'); R(x, 150, 9, 2, P.blue);
      ell(g, x + 4, 156, 3, 3, C.ink); ell(g, x + 4, 156, 2, 2, P.glass2); R(x + 3, 155, 1, 1, C.white);
    }
  }

  function draw(ctx) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    let s = 5521; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    // cerobong pengering, asap tipis, AC
    R(357, 60, 5, 16, C.metal); R(357, 60, 1, 16, C.metal2); R(361, 60, 1, 16, C.metal3); R(355, 57, 9, 3, C.ink); R(356, 58, 7, 1, C.metal2);
    [[356, 53, 3], [359, 50, 3], [362, 47, 2]].forEach(([x, y, w]) => R(x, y, w, 2, 'rgba(255,255,255,.55)'));
    ac(R, 389, 66);
    // atap mansard bertingkat
    for (let j = 0; j < 14; j++) {
      const ins = 6 - Math.round(6 * j / 13), y = 75 + j;
      R(336 + ins, y, 80 - ins * 2, 1, j === 0 ? C.ink : j % 3 ? P.slate : P.slate2);
      R(336 + ins, y, 1, 1, C.ink); R(415 - ins, y, 1, 1, C.ink);
      if (j % 3 === 0 && j) for (let x = 340; x < 412; x += 6) R(x + (j % 2 ? 3 : 0), y, 2, 1, P.slate3);
    }
    R(334, 86, 84, 4, C.ink); R(335, 86, 82, 2, P.cream); R(335, 88, 82, 1, P.cream2);
    // dinding pasir dan tiang biru baja
    R(336, 89, 80, 79, C.ink); R(337, 89, 78, 78, P.sand);
    for (let i = 0; i < 170; i++) R(341 + rnd() * 70 | 0, 90 + rnd() * 72 | 0, 2, 1, rnd() > 0.5 ? P.sand2 : P.sand3);
    [337, 411].forEach(x => { R(x, 89, 4, 78, P.slate); R(x, 89, 1, 78, '#6a8cae'); R(x + 3, 89, 1, 78, P.slate3); });
    R(405, 90, 5, 76, 'rgba(0,0,0,.05)');
    // dua jendela atas berkanopi kecil: kiri gelap, kanan menyala (padam saat tutup lewat Laundry.paneOff)
    [346, 388].forEach(x => {
      const y = 98, on = x === 388;
      awning(R, x - 2, 90, 22, 3, P.blue, P.cream);
      R(x - 2, y - 2, 22, 18, C.ink); R(x - 1, y - 1, 20, 16, P.cream);
      if (on) { R(x, y, 18, 14, C.lit); R(x, y + 12, 18, 2, C.lit2); R(x + 1, y + 1, 14, 1, C.litHi); }
      else { R(x, y, 18, 14, P.glass); R(x, y + 12, 18, 2, P.glassLow); R(x + 1, y + 1, 3, 1, P.hi); R(x + 1, y + 2, 1, 1, P.hi); R(x + 12, y + 9, 3, 1, P.glass2); }
      R(x + 9, y, 1, 14, C.ink);
      R(x - 3, y + 15, 24, 2, P.cream); R(x - 3, y + 17, 24, 1, P.cream2);
    });
    // lambang jendela mesin cuci
    ell(ctx, 376, 104, 9, 9, C.ink); ell(ctx, 376, 104, 8, 8, C.metal2); ell(ctx, 376, 104, 7, 7, C.metal); ell(ctx, 376, 104, 6, 6, P.blue); ell(ctx, 376, 104, 4, 4, P.glass2);
    R(372, 104, 9, 1, C.white); R(373, 103, 2, 1, C.white); R(378, 105, 2, 1, C.white); R(374, 101, 1, 1, P.hi); R(379, 101, 1, 1, P.hi);
    // papan nama bertetes air
    const sign = trx('LAUNDRY');
    R(344, 117, 64, 12, C.ink); R(345, 118, 62, 10, P.cream); R(346, 119, 60, 8, P.blueD); R(346, 119, 60, 1, P.blue);
    text(R, sign, 376 - (textW(sign) >> 1), 121, C.white);
    [350, 400].forEach(x => { R(x + 2, 120, 1, 1, P.hi); R(x + 1, 121, 3, 1, P.hi); R(x, 122, 5, 3, P.hi); R(x + 1, 125, 3, 1, P.hi); });
    awning(R, 340, 130, 72, 6, P.blueD, P.cream);
    // etalase besar, mesin cuci, dan pintu kaca
    R(343, 139, 66, 29, C.ink); R(344, 140, 64, 28, P.blueD); R(345, 142, 44, 21, P.blueDD);
    interior(R, ctx);
    R(344, 161, 45, 2, P.cream); R(344, 163, 45, 5, P.blueDD);
    R(390, 142, 16, 26, P.blueDD); R(391, 143, 14, 23, C.ink); R(392, 146, 12, 16, P.glass); R(393, 147, 3, 1, P.hi); R(392, 154, 12, 1, C.metal2); R(402, 153, 1, 5, P.gold); R(390, 166, 16, 2, C.curb);
  }

  // jendela atas kanan saat gelap (dipanggil streetlife.js untuk jendela bertipe 'shop')
  function paneOff(g, w, sh = c => c) {
    const R = (x, y, ww, h, c) => { g.fillStyle = c; g.fillRect(x, y, ww, h); };
    R(w.x, w.y, w.w, w.h, sh(P.glass)); R(w.x, w.y + w.h - 2, w.w, 2, sh(P.glassLow));
    R(w.x + 1, w.y + 1, 3, 1, sh(P.hi)); R(w.x + 1, w.y + 2, 1, 1, sh(P.hi)); R(w.x + 12, w.y + w.h - 5, 3, 1, sh(P.glass2));
    R(w.x + (w.w >> 1), w.y, 1, w.h, sh(C.ink));
  }

  // lapisan dinamis: rolling door baja dan plakat TUTUP saat tutup, plakat BUKA saat buka
  function overlay(g, open, sh = c => c) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    if (open) { plate(R, trx('BUKA'), 399, 148, '#2f6b4f'); return; }
    R(344, 140, 64, 28, sh(C.ink)); R(345, 141, 62, 26, sh(P.shut));
    for (let y = 144; y < 164; y += 3) R(345, y, 62, 1, sh(P.shutLine));
    R(344, 140, 64, 4, sh(P.shutTop)); R(344, 140, 64, 1, sh(P.shutTopHi));
    R(344, 164, 64, 4, sh(P.shutBot)); R(344, 164, 64, 1, sh(P.shutLine));
    R(372, 160, 8, 3, sh(C.ink)); R(373, 161, 6, 1, sh(P.gold)); R(396, 158, 4, 5, sh(C.ink)); R(397, 159, 2, 3, sh(P.gold));
    plate(R, trx('TUTUP'), 376, 148, '#8f3a2e');
  }

  return { draw, overlay, paneOff, isOpen, X0: 336, W: 80 };
})();

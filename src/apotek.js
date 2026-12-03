// APOTEK kota awal (x 88-160, atap y 58, tanah y 168). Desain baru: apotek berfasad plester krem bertiang teal.
// Atap datar berpagar rendah dengan kornis bergigi dan AC, dua jendela berbingkai teal-krem berkotak herbal,
// lambang palang hijau, papan APOTEK teal berpalang kecil, kanopi garis teal-krem, etalase berisi rak botol,
// pintu kaca bertanda palang, jendela sempit berisi rak kotak. Apotek hanya hiasan: tidak diketuk dan tidak punya jam tutup.
//
// Cara pakai:
//   Apotek.draw(ctx, fx)    // lapisan diam (scene.js, menggantikan blok "Apotek")
// Hanya memakai C, GLYPHS, dan tr dari scene.js. Kaca menyala memakai C.lit / C.lit2 / C.litHi persis supaya menyala malam hari.

const Apotek = (() => {
  const P = {
    cream: '#f4ead4', plast: '#e8d7bd', plast2: '#dccaa6', teal2: '#2f7775', teal3: '#5fb5ad', tealD: '#1f5654',
    green: '#2f9a5f', green2: '#58c487', wood: '#8a5a3c', wood2: '#a8724a', plinth: '#7e8f86',
  };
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
  // rak botol dan kotak obat di dalam etalase
  function items(R, x, y, w, h) {
    const cs = [C.blue, C.white, C.orange, C.teal, C.red, C.yellow];
    R(x, y + h - 1, w, 1, '#6a4a2a'); R(x, y + h - 7, w, 1, '#6a4a2a');
    const row = (yy, hh) => { for (let i = 1, k = 0; i < w - 2; i += 4, k++) { const c = cs[(k + yy) % 6], t = hh - ((k * 7) % 3); R(x + i, yy + hh - t, 3, t, c); R(x + i, yy + hh - t, 3, 1, 'rgba(255,255,255,.4)'); if (k % 2) R(x + i + 1, yy + hh - t - 1, 1, 1, C.white); } };
    row(y + h - 12, 5); row(y + h - 6, 5);
  }

  function draw(ctx, fx) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const ink = C.ink; let s = 9187; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    function glow(cx, cy, rx, ry, a, col) {
      if (!fx) return;
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1) continue;
        if (d > 0.55 && (x + y) % 2) continue;
        fx.globalAlpha = d < 0.3 ? a * 1.5 : a; fx.fillStyle = col || C.lit; fx.fillRect(x, y, 1, 1); fx.globalAlpha = 1;
      }
    }
    const litGlass = (x, y, w, h) => { R(x, y, w, h, C.lit); R(x, y + h - 2, w, 2, C.lit2); R(x, y, w, 1, C.litHi); };
    const dayGlass = (x, y, w, h) => { R(x, y, w, h, C.glass); R(x, y + h - 2, w, 2, '#435f7a'); R(x + 1, y + 1, 3, 1, C.glassHi); R(x + 1, y + 2, 1, 1, C.glassHi); R(x + w - 4, y + h - 4, 3, 1, C.glass2); };
    ac(R, 134, 49);
    // pagar atap dan kornis
    R(87, 58, 74, 16, ink); R(88, 59, 72, 2, P.teal2); R(88, 61, 72, 1, P.teal3); R(88, 62, 72, 11, P.plast2);
    for (let x = 92; x < 156; x += 16) { R(x, 64, 12, 7, P.plast); R(x, 64, 12, 1, P.cream); R(x, 70, 12, 1, '#c2b08a'); }
    R(86, 72, 76, 4, ink); R(87, 72, 74, 2, P.cream); R(87, 74, 74, 1, '#c2b08a'); for (let x = 89; x < 159; x += 4) R(x, 75, 2, 1, '#c2b08a');
    // dinding plester dan tiang teal
    R(88, 76, 72, 92, ink); R(89, 76, 70, 91, P.plast);
    for (let i = 0; i < 150; i++) R(90 + rnd() * 66 | 0, 77 + rnd() * 82 | 0, 2, 1, rnd() > 0.5 ? '#dfcdb0' : '#efe2c8');
    R(89, 76, 4, 91, P.teal2); R(89, 76, 1, 91, P.teal3); R(155, 76, 4, 91, P.teal2); R(158, 76, 1, 91, P.tealD); R(150, 77, 4, 90, 'rgba(0,0,0,.05)');
    // jendela atas (kiri menyala, kanan gelap) dan kotak herbal
    [97, 133].forEach((x, k) => {
      const y = 84;
      R(x - 2, y - 2, 22, 24, ink); R(x - 1, y - 1, 20, 22, P.cream); R(x, y, 18, 20, C.teal);
      if (k === 0) litGlass(x + 2, y + 2, 14, 16); else dayGlass(x + 2, y + 2, 14, 16);
      R(x + 8, y + 2, 2, 16, P.cream); R(x + 2, y + 9, 14, 2, P.cream);
      R(x - 3, y + 22, 24, 2, P.cream); R(x - 3, y + 24, 24, 1, '#c2b08a');
      R(x - 2, y + 25, 22, 5, P.wood); R(x - 2, y + 25, 22, 1, P.wood2);
      for (let i = 0; i < 22; i += 3) { R(x - 1 + i, y + 22 + (i / 3 % 2), 2, 4, C.leaf); R(x - 1 + i, y + 22 + (i / 3 % 2), 1, 2, C.leaf3); }
      R(x + 1, y + 22, 1, 1, C.pink); R(x + 9, y + 23, 1, 1, C.white); R(x + 16, y + 22, 1, 1, C.pink);
      if (k === 0) glow(x + 9, y + 10, 12, 10, 0.1);
    });
    // lambang palang hijau
    ell(ctx, 124, 95, 9, 9, ink); ell(ctx, 124, 95, 8, 8, C.teal); ell(ctx, 124, 95, 6, 6, P.cream);
    R(122, 91, 5, 9, P.green); R(120, 93, 9, 5, P.green); R(122, 91, 1, 9, P.green2); R(120, 93, 9, 1, P.green2);
    glow(124, 95, 10, 10, 0.2, P.green2);
    // papan nama (teks lewat terjemahan) dan kanopi
    const sg = trx('APOTEK');
    R(94, 115, 60, 13, ink); R(95, 116, 58, 11, P.cream); R(96, 117, 56, 9, C.teal); R(96, 117, 56, 1, P.teal3);
    text(R, sg, 124 - (textW(sg) >> 1), 119, C.white);
    [99, 146].forEach(x => { R(x + 2, 119, 1, 5, C.white); R(x, 121, 5, 1, C.white); });
    glow(124, 122, 32, 8, 0.1, P.teal3);
    awning(R, 90, 130, 68, 6, C.teal, P.cream);
    // plint
    R(89, 160, 70, 7, P.plinth); for (let x = 96; x < 158; x += 10) R(x, 160, 1, 7, '#6c7d75'); R(89, 160, 70, 1, '#9fb0a7');
    // etalase besar
    R(93, 140, 26, 21, ink); R(94, 141, 24, 19, P.teal2); litGlass(96, 143, 20, 15); items(R, 96, 143, 20, 15); glow(106, 152, 17, 10, 0.14);
    // pintu kaca bertanda palang dan jendela angin
    R(123, 139, 20, 29, ink); R(124, 140, 18, 28, P.teal2); litGlass(126, 141, 14, 4); R(126, 145, 14, 2, P.teal2); litGlass(126, 147, 14, 17);
    R(131, 152, 3, 7, P.green); R(129, 154, 7, 3, P.green); R(139, 156, 1, 4, '#e8c86a'); R(126, 164, 14, 3, P.teal2); R(121, 166, 24, 2, C.curb);
    glow(133, 154, 14, 12, 0.14);
    // jendela sempit
    R(145, 140, 10, 21, ink); R(146, 141, 8, 19, P.teal2); litGlass(147, 143, 6, 15); items(R, 147, 143, 6, 15); glow(150, 152, 10, 10, 0.1);
  }

  return { draw };
})();

// KOS kota awal (x 0-88, tanah y 168). Desain baru: rumah kos tiga lantai.
// Atap genteng abu keunguan, kornis krem bergigi, fasad terakota berpilaster krem, tiga lantai kamar (tiga jendela per lantai)
// berdaun jendela hijau tua, balkon beton berpagar besi dengan jemuran, plakat KOS SENJA berbingkai kuningan,
// kanopi, pintu kayu ganda, dua jendela lobi berjeruji, dan plint batu. Kos tidak punya jam tutup.
//
// Cara pakai:
//   KosFasad.draw(ctx, fx)               // lapisan diam (scene.js, menggantikan blok "Bangunan: kos")
//   KosFasad.paneOff(g, w, shadeFn)      // jendela kamar yang mati malam hari (streetlife.js)
//   KosFasad.WINDOWS                     // sembilan jendela kamar, dinyalakan seperti rumah
// Warna lampu memakai C.lit / C.lit2 / C.litHi persis supaya World.extractLights membuatnya menyala malam hari.

const KosFasad = (() => {
  const P = { roof2: '#74607a', roof3: '#4b3c55', wall: '#c4775f', wall2: '#b4685a', wall3: '#d38d73', shut: '#3d6f6a', shut2: '#2f5754', iron: '#3a3340', wood: '#7a4a2c', wood2: '#a8724a', wood3: '#4b2f20', brass: '#b8862a', gold: '#e8c86a', plinth: '#8f5547' };
  const WX = [7, 35, 63], FY = j => 44 + j * 25;
  const CUR = [[0, 1, 0], [0, 0, 1], [1, 0, 0]];
  const curCol = (i, j) => (i + j) % 2 ? '#a54a58' : '#e0c9a0';
  const WINDOWS = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) WINDOWS.push({ x: WX[i], y: FY(j), w: 18, h: 14, type: 'home', kind: 'kos', cur: CUR[j][i], col: curCol(i, j) });

  const glyph = ch => (typeof GLYPHS !== 'undefined' && GLYPHS[ch]) ? GLYPHS[ch].split(' ') : null;
  const textW = s => { let w = -1; for (const ch of s) { if (ch === ' ') { w += 4; continue; } const r = glyph(ch); if (r) w += r[0].length + 1; } return w; };
  function text(R, s, x, y, c) {
    for (const ch of s) {
      if (ch === ' ') { x += 4; continue; }
      const rows = glyph(ch); if (!rows) continue;
      rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); }));
      x += rows[0].length + 1;
    }
  }
  const rail = (R, x, y, sh) => { R(x - 3, y + 9, 24, 1, sh(C.metal3)); for (let k = 0; k < 24; k += 3) R(x - 3 + k, y + 10, 1, 6, sh(P.iron)); };
  const curtain = (R, x, y, c, sh) => { R(x, y, 6, 12, sh(c)); R(x + 12, y, 6, 12, sh(c)); R(x + 2, y, 1, 12, 'rgba(0,0,0,.15)'); R(x + 14, y, 1, 12, 'rgba(0,0,0,.15)'); };

  function draw(ctx, fx) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const id = c => c, ink = C.ink;
    let s = 7741; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    function glow(cx, cy, rx, ry, a) {
      if (!fx) return;
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1) continue;
        if (d > 0.55 && (x + y) % 2) continue;
        fx.globalAlpha = d < 0.3 ? a * 1.5 : a; fx.fillStyle = C.lit; fx.fillRect(x, y, 1, 1); fx.globalAlpha = 1;
      }
    }
    // atap genteng
    R(0, 22, 88, 16, ink); R(1, 23, 86, 13, C.roofBack);
    for (let y = 25; y < 36; y += 3) for (let x = y % 2 ? 2 : 0; x < 84; x += 6) { R(1 + x, y, 4, 1, P.roof2); R(1 + x, y + 1, 4, 1, P.roof3); }
    R(1, 23, 86, 1, '#8a7590');
    // tangki air dan antena
    R(10, 21, 15, 3, C.metal3); R(11, 23, 1, 4, ink); R(23, 23, 1, 4, ink);
    R(12, 10, 11, 12, ink); R(11, 12, 13, 9, ink); R(13, 11, 9, 10, C.blue); R(12, 13, 11, 7, C.blue); R(13, 13, 2, 5, '#79a4cf'); R(21, 13, 2, 7, C.blueDark);
    R(68, 8, 1, 15, ink); R(63, 11, 11, 1, C.metal3); R(65, 14, 7, 1, C.metal3);
    // kornis dan dinding terakota
    R(0, 36, 88, 5, ink); R(1, 36, 86, 2, C.white); R(1, 38, 86, 1, '#c9b998'); for (let x = 3; x < 85; x += 4) R(x, 39, 2, 1, '#c9b998');
    R(0, 40, 88, 128, ink); R(1, 40, 86, 127, P.wall);
    for (let i = 0; i < 240; i++) R(2 + rnd() * 82 | 0, 41 + rnd() * 118 | 0, 2, 1, rnd() > 0.5 ? P.wall2 : P.wall3);
    R(1, 40, 86, 1, P.wall3); R(80, 41, 3, 126, 'rgba(0,0,0,.06)');
    [1, 84].forEach(x => { R(x, 40, 3, 127, C.white); R(x + 2, 40, 1, 127, '#c9b998'); });
    // tiga lantai kamar: semua digambar menyala, yang mati ditimpa KosFasad.paneOff
    for (let j = 0; j < 3; j++) {
      const y = FY(j);
      WX.forEach((x, i) => {
        R(x - 1, y - 1, 20, 16, ink);
        R(x, y, 18, 14, C.lit); R(x, y + 12, 18, 2, C.lit2); R(x + 1, y + 1, 14, 1, C.litHi);
        if (CUR[j][i]) curtain(R, x, y, curCol(i, j), id);
        R(x + 9, y, 1, 14, ink);
        [x - 3, x + 18].forEach(sx => { R(sx, y - 1, 3, 16, ink); R(sx, y, 3, 14, P.shut); for (let k = 1; k < 14; k += 2) R(sx, y + k, 3, 1, P.shut2); });
        rail(R, x, y, id);
        R(x - 5, y + 16, 28, 3, C.white); R(x - 5, y + 19, 28, 1, ink); R(x - 4, y + 20, 26, 1, 'rgba(0,0,0,.18)');
        if (j === 2 && i === 0) { R(x + 3, y + 10, 6, 6, C.white); R(x + 3, y + 12, 6, 1, C.blue); }
        if (j === 1 && i === 2) { R(x + 9, y + 10, 6, 6, C.red); R(x + 9, y + 10, 6, 1, '#f0897d'); }
        glow(x + 9, y + 7, 12, 9, 0.1);
      });
    }
    // plakat KOS SENJA dan lampu dinding
    R(21, 118, 46, 13, ink); R(22, 119, 44, 11, P.brass); R(23, 120, 42, 9, '#2f4a3f');
    text(R, 'KOS SENJA', 44 - (textW('KOS SENJA') >> 1), 122, P.gold);
    [[15, 3], [69, -3]].forEach(([x, d]) => { R(x + d, 122, 3, 1, ink); R(x, 123, 3, 5, ink); R(x + 1, 124, 1, 3, C.litHi); });
    glow(17, 126, 9, 7, 0.2); glow(71, 126, 9, 7, 0.2); glow(44, 128, 22, 6, 0.1);
    // plint batu dan jendela lobi (menyala terus, lobi buka 24 jam)
    R(1, 160, 86, 6, P.plinth); for (let x = 6; x < 86; x += 8) R(x, 160, 1, 6, '#7a4639'); R(1, 160, 86, 1, '#a96b5a');
    [8, 64].forEach(x => {
      R(x - 1, 144, 18, 15, ink); R(x, 145, 16, 13, C.lit); R(x, 155, 16, 3, C.lit2); R(x + 1, 146, 12, 1, C.litHi);
      R(x + 7, 145, 1, 13, ink); for (let k = 2; k < 16; k += 4) R(x + k, 145, 1, 13, P.iron);
      R(x - 3, 159, 22, 2, C.white); glow(x + 8, 152, 14, 7, 0.12);
    });
    // kanopi, pintu ganda, tangga
    R(24, 133, 40, 5, ink); R(25, 133, 38, 2, C.white); R(25, 135, 38, 1, '#c9b998'); R(26, 138, 1, 3, ink); R(61, 138, 1, 3, ink);
    R(33, 140, 22, 28, ink); R(35, 142, 18, 5, C.lit); R(35, 147, 18, 1, ink); R(35, 148, 8, 19, P.wood); R(45, 148, 8, 19, P.wood); R(43, 148, 2, 19, P.wood3);
    [37, 47].forEach(x => { R(x, 151, 4, 6, P.wood2); R(x, 160, 4, 5, P.wood2); }); R(41, 158, 1, 3, P.gold); R(46, 158, 1, 3, P.gold);
    R(30, 165, 28, 3, C.curb); R(32, 163, 24, 2, C.curbLight); R(1, 166, 28, 2, C.curb); R(59, 166, 28, 2, C.curb);
    glow(44, 166, 26, 7, 0.16);
    // pot tanaman
    [[27, C.orange], [56, C.teal]].forEach(([x, pot]) => { R(x + 1, 165, 6, 3, ink); R(x + 2, 165, 4, 2, pot); R(x, 160, 8, 4, C.leaf); R(x + 2, 158, 4, 7, C.leaf); R(x + 1, 160, 3, 2, C.leaf2); R(x + 3, 158, 2, 2, C.leaf3); });
  }

  // jendela kamar mati (dipakai streetlife.js)
  function paneOff(g, w, sh) {
    const R = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
    const { x, y } = w;
    R(x, y, 18, 14, sh(C.glass)); R(x, y + 12, 18, 2, sh('#435f7a'));
    R(x + 1, y + 1, 3, 1, sh(C.glassHi)); R(x + 1, y + 2, 1, 1, sh(C.glassHi)); R(x + 12, y + 9, 3, 1, sh(C.glass2));
    if (w.cur) curtain(R, x, y, w.col, sh);
    R(x + 9, y, 1, 14, sh(C.ink));
    rail(R, x, y, sh);
  }

  return { draw, paneOff, WINDOWS };
})();

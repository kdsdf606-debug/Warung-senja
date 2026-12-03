// Area awal Warung Senja. Semua art digambar dari kode pada resolusi 640x360.

const C = {
  ink: '#2a2238', roofBack: '#5a4d66', roofBack2: '#65566f', roofLine: '#4b4058',
  asphalt: '#4a4558', asphalt2: '#544e62', asphalt3: '#403c4e', lane: '#ecd9a4',
  walk: '#bda99a', walk2: '#ad9a8c', walkLine: '#98877e', curb: '#7d6f73', curbLight: '#d2c0ae',
  grass: '#6f9a56', grass2: '#5f8a4f', grass3: '#88af62', path: '#d6b98f', path2: '#c2a47c',
  water: '#5b9aa8', water2: '#77b6ba', water3: '#477f91',
  leaf: '#3f7350', leaf2: '#52905a', leaf3: '#78b566', trunk: '#6b4938',
  glass: '#4f6f8c', glass2: '#6d91a8', glassHi: '#a9cdd2',
  lit: '#ffd27a', lit2: '#ffb65c', litHi: '#fff0b8',
  wood: '#8a5a3c', wood2: '#a8724a', wood3: '#65402f',
  metal: '#8d8c9a', metal2: '#b5b4bd', metal3: '#62606f',
  white: '#f3e8d6', red: '#d8574a', redDark: '#a93f40', teal: '#3f9c94', tealDark: '#2f7775',
  yellow: '#f0bd4f', blue: '#4f7fb5', blueDark: '#3b6191', orange: '#e58a45', pink: '#e49a95',
};

const GLYPHS = {
  A:'010 101 111 101 101', B:'110 101 110 101 110', C:'011 100 100 100 011', D:'110 101 101 101 110',
  E:'111 100 110 100 111', F:'111 100 110 100 100', G:'011 100 101 101 011', H:'101 101 111 101 101',
  I:'111 010 010 010 111', J:'001 001 001 101 010', K:'101 101 110 101 101', L:'100 100 100 100 111',
  M:'10001 11011 10101 10001 10001', N:'1001 1101 1011 1001 1001', O:'010 101 101 101 010',
  P:'110 101 110 100 100', R:'110 101 110 101 101', S:'011 100 010 001 110', T:'111 010 010 010 010',
  U:'101 101 101 101 111', V:'101 101 101 101 010', W:'10001 10001 10101 11011 10001',
  Y:'101 101 010 010 010',
};

// Langit digambar terpisah oleh World; cahaya lampu masuk ke lapisan fx.
function drawScene(ctx, fx = ctx, level = 1) {
  ctx.imageSmoothingEnabled = false;
  let seed = 20261122;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const shade = (x, y, w, h, c, a) => { ctx.globalAlpha = a; R(x, y, w, h, c); ctx.globalAlpha = 1; };

  const textWidth = s => [...(s = tr(s))].reduce((n, ch) => n + (ch === ' ' ? 3 : GLYPHS[ch].split(' ')[0].length + 1), -1);
  function text(s, x, y, c) {
    s = tr(s);
    for (const ch of s) {
      if (ch === ' ') { x += 3; continue; }
      const rows = GLYPHS[ch].split(' ');
      rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); }));
      x += rows[0].length + 1;
    }
  }
  function sign(x, y, w, h, bg, fg, s) {
    // papan melebar mengikuti tulisan (terjemahan bisa lebih panjang dari teks Indonesia)
    const need = textWidth(s) + 6; if (need > w) { x -= Math.ceil((need - w) / 2); w = need; }
    R(x, y, w, h, C.ink); R(x + 1, y + 1, w - 2, h - 2, bg); R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.28)');
    text(s, x + Math.floor((w - textWidth(s)) / 2), y + Math.floor((h - 5) / 2), fg);
  }

  function win(x, y, w, h, lit) {
    R(x - 1, y - 1, w + 2, h + 2, C.ink);
    R(x, y, w, h, lit ? C.lit : C.glass);
    R(x, y + h - 2, w, 2, lit ? C.lit2 : '#435f7a');
    if (lit) R(x + 1, y + 1, Math.max(1, w - 3), 1, C.litHi);
    else { R(x + 1, y + 1, 2, 1, C.glassHi); R(x + 1, y + 2, 1, 1, C.glassHi); R(x + w - 3, y + h - 4, 2, 1, C.glass2); }
    if (w > 7) R(x + (w >> 1), y, 1, h, C.ink);
    R(x - 2, y + h + 1, w + 4, 1, C.curbLight);
  }
  function shutter(x, y, w, h) {
    R(x, y, w, h, C.ink); R(x + 1, y + 1, w - 2, h - 1, C.metal);
    for (let j = y + 2; j < y + h; j += 2) R(x + 1, j, w - 2, 1, C.metal3);
    R(x + (w >> 1) - 2, y + h - 3, 4, 1, C.ink);
  }
  function awning(x, y, w, h, a, b) {
    R(x, y, w, h + 2, C.ink);
    for (let i = 0; i < w - 2; i++) R(x + 1 + i, y + 1, 1, h - 1, (i >> 2) % 2 ? b : a);
    for (let i = 0; i < w - 2; i += 4) R(x + 1 + i, y + h, 3, 1, (i >> 2) % 2 ? b : a);
    R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.35)');
  }
  function block(x, w, h, wall, trim, roof) {
    const top = 168 - h;
    R(x, top - 13, w, 14, C.ink); R(x + 1, top - 12, w - 2, 11, roof);
    for (let i = x + 4; i < x + w - 2; i += 8) R(i, top - 10 + (i % 3), 2, 1, 'rgba(0,0,0,.14)');
    R(x + 1, top - 12, w - 2, 1, 'rgba(255,255,255,.18)');
    R(x, top, w, h, C.ink); R(x + 1, top + 1, w - 2, h - 1, wall);
    R(x + 1, top + 1, w - 2, 3, trim); R(x + 1, top + 4, w - 2, 1, 'rgba(0,0,0,.2)');
    R(x + w - 4, top + 5, 3, h - 5, 'rgba(0,0,0,.1)');
    R(x + 1, 165, w - 2, 3, C.curb);
  }
  function tank(x, y) {
    R(x, y + 11, 15, 3, C.metal3); R(x + 1, y + 13, 1, 4, C.ink); R(x + 13, y + 13, 1, 4, C.ink);
    R(x + 2, y, 11, 12, C.ink); R(x + 1, y + 2, 13, 9, C.ink); R(x + 3, y + 1, 9, 10, C.blue); R(x + 2, y + 3, 11, 7, C.blue);
    R(x + 3, y + 3, 2, 5, '#79a4cf'); R(x + 11, y + 3, 2, 7, C.blueDark);
  }
  function ac(x, y) {
    R(x, y, 13, 9, C.ink); R(x + 1, y + 1, 11, 7, C.metal2);
    R(x + 2, y + 2, 6, 5, C.metal3); R(x + 4, y + 3, 2, 3, C.metal); R(x + 9, y + 2, 2, 1, C.metal3); R(x + 9, y + 4, 2, 1, C.metal3);
  }
  function plant(x, y, pot = C.orange) {
    R(x + 1, y + 6, 6, 5, C.ink); R(x + 2, y + 6, 4, 4, pot);
    R(x, y + 2, 8, 4, C.leaf); R(x + 2, y, 4, 7, C.leaf); R(x + 1, y + 2, 3, 2, C.leaf2); R(x + 3, y, 2, 2, C.leaf3); R(x + 6, y + 3, 1, 1, C.leaf3);
  }
  function lamp(x, base) {
    R(x, base - 2, 5, 2, C.ink); R(x + 2, base - 44, 1, 43, C.ink); R(x + 3, base - 44, 1, 43, C.metal3);
    R(x + 2, base - 46, 11, 2, C.ink); R(x + 10, base - 44, 6, 3, C.ink); R(x + 11, base - 43, 4, 2, C.litHi);
  }
  function glow(cx, cy, rx, ry, a) {
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d > 1) continue;
      if (d > 0.55 && (x + y) % 2) continue;
      fx.globalAlpha = d < 0.3 ? a * 1.5 : a; fx.fillStyle = C.lit; fx.fillRect(x, y, 1, 1); fx.globalAlpha = 1;
    }
  }
  function tree(x, y, big = 1) {
    const r = 12 * big | 0;
    shade(x - r, y + 10, r * 2 + 2, 5, C.ink, 0.25);
    R(x - 2, y, 5, 13, C.ink); R(x - 1, y, 3, 12, C.trunk);
    const blob = (bx, by, br, c) => {
      for (let j = -br; j <= br; j++) { const span = Math.floor(Math.sqrt(br * br - j * j)); R(bx - span, by + j, span * 2 + 1, 1, c); }
    };
    [[0, -9, r + 1], [-r + 3, -3, r - 3], [r - 3, -3, r - 3]].forEach(([a, b, s]) => blob(x + a, y + b, s + 1, C.ink));
    [[0, -9, r + 1], [-r + 3, -3, r - 3], [r - 3, -3, r - 3]].forEach(([a, b, s]) => blob(x + a, y + b, s, C.leaf));
    blob(x - 2, y - 11, r - 3, C.leaf2); blob(x - 5, y - 14, r - 8 > 1 ? r - 8 : 2, C.leaf3);
  }
  function bench(x, y) {
    shade(x, y + 9, 25, 2, C.ink, 0.25);
    R(x, y, 24, 9, C.ink); R(x + 1, y + 1, 22, 2, C.wood2); R(x + 1, y + 4, 22, 2, C.wood); R(x + 3, y + 7, 2, 3, C.ink); R(x + 19, y + 7, 2, 3, C.ink);
  }

  // Siluet kota jauh
  for (const [base, color, minH, maxH] of [[168, '#a3afc2', 34, 72], [168, '#808ca3', 18, 46]]) {
    for (let x = -6; x < 640;) {
      const w = 16 + (rnd() * 26 | 0), h = minH + (rnd() * (maxH - minH) | 0);
      R(x, base - h, w, h, color);
      if (color === '#808ca3') for (let wy = base - h + 4; wy < base - 4; wy += 6)
        for (let wx = x + 3; wx < x + w - 3; wx += 5) if (rnd() > 0.72) R(wx, wy, 2, 2, C.lit2);
      x += w;
    }
  }

  // Tanah
  R(0, 168, 640, 32, C.walk);
  for (let x = 0; x < 640; x += 16) R(x, 168, 1, 32, C.walkLine);
  for (let y = 176; y < 200; y += 8) R(0, y, 640, 1, C.walk2);
  R(0, 197, 640, 2, C.curbLight); R(0, 199, 640, 2, C.curb);

  R(0, 201, 640, 63, C.asphalt);
  for (let i = 0; i < 900; i++) R(rnd() * 640 | 0, 201 + rnd() * 63 | 0, 1, 1, rnd() > 0.5 ? C.asphalt2 : C.asphalt3);
  for (let x = 6; x < 640; x += 34) if (x < 292 || x > 356) R(x, 232, 18, 2, C.lane);
  for (let y = 205; y < 261; y += 8) R(296, y, 56, 4, C.white);
  [[108, 216], [470, 246]].forEach(([x, y]) => { R(x, y, 12, 8, C.ink); R(x + 1, y + 1, 10, 6, C.metal3); R(x + 3, y + 3, 6, 1, C.ink); });
  shade(0, 201, 640, 4, C.ink, 0.15);

  R(0, 263, 640, 2, C.curb); R(0, 265, 640, 2, C.curbLight);
  R(0, 267, 640, 21, C.walk);
  for (let x = 8; x < 640; x += 16) R(x, 267, 1, 21, C.walkLine);
  R(0, 277, 640, 1, C.walk2);

  R(0, 288, 640, 72, C.grass); R(0, 288, 640, 2, C.leaf);
  for (let i = 0; i < 520; i++) {
    const x = rnd() * 640 | 0, y = 291 + rnd() * 69 | 0;
    R(x, y, rnd() > 0.6 ? 2 : 1, 1, rnd() > 0.5 ? C.grass2 : C.grass3);
  }
  R(312, 288, 24, 72, C.path); R(312, 288, 2, 72, C.path2); R(334, 288, 2, 72, C.path2);
  R(90, 326, 222, 16, C.path); R(90, 326, 222, 2, C.path2); R(90, 340, 222, 2, C.path2);
  for (let y = 294; y < 360; y += 11) R(320 + (y % 5), y, 5, 2, C.path2);

  // Kolam taman
  const pond = [[438, 306, 110, 4], [428, 310, 130, 6], [420, 316, 148, 28], [428, 344, 132, 6], [440, 350, 106, 4]];
  pond.forEach(([x, y, w, h]) => R(x - 2, y - 2, w + 4, h + 4, C.path2));
  pond.forEach(([x, y, w, h]) => R(x, y, w, h, C.water));
  R(420, 316, 148, 3, C.water3); R(428, 310, 130, 3, C.water3);
  [[446, 326, 16], [486, 336, 22], [520, 322, 12], [452, 345, 12]].forEach(([x, y, w]) => R(x, y, w, 1, C.water2));
  [[468, 322], [530, 340]].forEach(([x, y]) => { R(x, y, 10, 5, C.leaf); R(x + 2, y + 1, 5, 1, C.leaf3); R(x + 7, y + 2, 3, 1, C.water); });
  R(473, 320, 3, 3, C.pink); R(474, 319, 1, 1, C.white);

  // Kos (desain baru di kosfasad.js)
  KosFasad.draw(ctx, fx);

  // Apotek (desain baru di apotek.js)
  Apotek.draw(ctx, fx);

  // Perpustakaan (desain baru di perpus.js; daun penutup/terali dan plakat BUKA-TUTUP digambar dari main.js)
  Perpus.draw(ctx, fx);

  // Lahan kosong sebelah warung: dijual, dibeli untuk renovasi level 2.
  if (level < 2) {
    R(272, 126, 64, 42, '#8c7a5f');
    for (let i = 0; i < 90; i++) R(272 + rnd() * 64 | 0, 130 + rnd() * 36 | 0, 2, 1, rnd() > 0.5 ? '#7a6a55' : '#a18d6d');
    R(272, 112, 64, 18, C.ink); R(273, 113, 62, 16, '#9b8f89');
    for (let y = 116; y < 129; y += 4) R(273, y, 62, 1, '#7c716f');
    for (let x = 277; x < 335; x += 12) R(x + (x % 8 ? 4 : 0), 113, 1, 16, '#7c716f');
    shade(273, 113, 18, 16, C.leaf, 0.75);
    [[276, 158], [298, 150], [318, 160], [288, 138], [326, 143]].forEach(([x, y]) => { R(x, y, 1, 4, C.leaf2); R(x - 1, y + 1, 1, 3, C.leaf); R(x + 1, y + 2, 2, 1, C.leaf3); });
    R(304, 139, 16, 7, C.ink); R(305, 140, 14, 5, C.metal); R(306, 140, 12, 1, C.metal2);
    for (let x = 274; x < 336; x += 7) { R(x, 158, 2, 12, C.ink); R(x, 158, 1, 11, C.wood2); }
    R(272, 161, 64, 2, C.wood3); R(272, 166, 64, 1, C.wood3);
    R(301, 149, 2, 18, C.ink); sign(287, 137, 31, 12, C.white, C.red, 'DIJUAL');
  }

  // Laundry (desain baru di laundry.js; rolling door dan plakat BUKA-TUTUP digambar dari main.js)
  Laundry.draw(ctx, fx);

  // Toko Makmur (desain baru di toko.js; kerai/tanda BUKA-TUTUP digambar dari main.js)
  Toko.draw(ctx, fx, { lit: () => true });

  // Gedung kantor (desain baru di kantor.js; lapisan dinamis kerai/tanda dan lampu antena digambar dari main.js)
  Kantor.draw(ctx, fx, { kopOpen: true });

  // WARUNG KITA
  if (level < 2) {
    // Level 1: desain baru di warung1.js (rolling door dan plakat BUKA-TUTUP digambar dari main.js)
    Warung1.draw(ctx);
  } else {
    // Level 2: gedung gabungan tertutup, desain baru di warung2.js (rolling door dan plakat digambar dari main.js)
    Warung2.draw(ctx, fx);
    // Papan menu kapur di trotoar.
    R(336, 160, 9, 10, C.ink); R(337, 161, 7, 8, '#2f3a34'); R(338, 163, 5, 1, '#f2efe2'); R(338, 165, 3, 1, '#e8c86a'); R(336, 170, 1, 2, C.ink); R(344, 170, 1, 2, C.ink);
  }

  // Glow dan detail depan warung
  glow(248, 178, 34, 13, 0.16);
  if (level >= 2) glow(300, 178, 40, 12, 0.14);
  plant(214, 158); if (level < 2) plant(274, 158, C.teal);
  R(217, 170, 7, 11, C.ink); R(218, 171, 5, 8, C.tealDark); text('M', 218, 172, C.white);
  [[234, 175], [252, 175]].forEach(([x, y]) => { shade(x - 1, y + 7, 10, 2, C.ink, 0.3); R(x, y, 8, 3, C.ink); R(x + 1, y, 6, 2, C.red); R(x + 1, y + 3, 1, 5, C.ink); R(x + 6, y + 3, 1, 5, C.ink); });
  const lights = level >= 2 ? [208, 344, 278, 68] : [208, 288, 248, 40];
  for (let x = lights[0]; x <= lights[1]; x += 8) {
    const y = 112 + Math.round(10 - ((x - lights[2]) / lights[3]) ** 2 * 10);
    R(x, y, 8, 1, C.ink); R(x + 3, y + 1, 2, 2, x % 16 ? C.litHi : C.lit2);
  }

  // Bayangan bangunan di trotoar
  shade(0, 168, 224, 5, C.ink, 0.16); shade(272, 168, 368, 5, C.ink, 0.16);

  // Perabot jalan
  lamp(174, 197); lamp(390, 197); lamp(610, 197);
  glow(188, 190, 16, 8, 0.1); glow(404, 190, 16, 8, 0.1); glow(624, 190, 16, 8, 0.1);
  R(70, 186, 9, 11, C.ink); R(71, 187, 7, 9, C.tealDark); R(70, 185, 9, 2, C.metal3);
  plant(16, 174); plant(150, 169, C.teal); plant(504, 170); plant(426, 170, C.red);

  // Halte bus
  R(146, 270, 76, 3, C.ink); R(147, 271, 74, 1, C.metal2);
  R(148, 273, 2, 13, C.ink); R(218, 273, 2, 13, C.ink);
  R(151, 273, 66, 8, C.glass); shade(151, 273, 66, 8, C.glassHi, 0.25);
  R(160, 282, 44, 2, C.wood); R(162, 284, 1, 3, C.ink); R(201, 284, 1, 3, C.ink);
  sign(166, 263, 36, 8, C.blue, C.white, pickL({ id: 'HALTE', en: 'BUS STOP', fil: 'BUS STOP', ms: 'HENTIAN BAS' }));

  // Taman
  [[32, 318, 1.3], [78, 346, 1], [146, 310, 1.15], [226, 318, 1], [378, 322, 1.2], [594, 318, 1.35], [612, 350, 1]].forEach(([x, y, s]) => tree(x, y, s));
  bench(238, 310); bench(382, 342); bench(106, 346);
  lamp(292, 318); glow(306, 312, 15, 8, 0.1);
  [[20, 348, C.pink], [176, 344, C.yellow], [264, 348, C.white], [404, 302, C.pink], [576, 348, C.yellow], [350, 354, C.white]].forEach(([x, y, c]) => {
    for (let i = 0; i < 5; i++) { const a = x + (i * 7) % 13, b = y + (i * 4) % 7; R(a, b, 1, 1, c); R(a, b + 1, 1, 1, C.leaf); }
  });
}

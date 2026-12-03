// PERPUSTAKAAN kota awal (x 160-224, atap y 71, tanah y 168). Desain baru: gedung batu pasir bergaya klasik.
// Atap pelana batu tulis dengan medali buku emas, kornis krem bergigi, fasad batu pasir bersusun, dua tiang beralur,
// plakat PERPUSTAKAAN berbingkai kuningan, dua jendela lengkung berpalang berisi rak buku, pintu lengkung berjendela angin,
// tiga anak tangga, dan dua lampu dinding. Saat tutup: daun penutup kayu di jendela, terali besi bergembok di pintu, tanda TUTUP.
//
// Cara pakai:
//   Perpus.draw(ctx, fx)               // lapisan diam, tampilan BUKA (scene.js, menggantikan blok "Perpustakaan")
//   Perpus.overlay(g, open, shadeFn)   // lapisan dinamis: daun penutup dan terali saat TUTUP, plakat BUKA/TUTUP (main.js, drawStreet)
// Hanya memakai C dan GLYPHS dari scene.js. Warna kaca/lampu memakai C.lit, C.lit2, C.litHi persis supaya menyala malam hari.

const Perpus = (() => {
  const X0 = 160, W = 64, TOP = 86, WXS = [169, 201];
  const P = {
    slate: '#4f4a63', slate2: '#5d5775', slate3: '#403b53', stone: '#d9cba8', stone2: '#c0b08c', stone3: '#e4d8b8',
    cream: '#ece2c8', cream2: '#c9b998', green: '#23382f', brass: '#b8862a', gold: '#e8c86a',
    wood: '#6a4024', wood2: '#7a4c2c', wood3: '#3a2414', shut: '#3d5a4a', shut2: '#2f4538', iron: '#3a3340',
  };
  const trx = s => (typeof tr === 'function' ? tr(s) : s);
  const glyph = ch => (typeof GLYPHS !== 'undefined' && GLYPHS[ch]) ? GLYPHS[ch].split(' ') : null;
  const textW = s => { let w = -1; for (const ch of s) { const r = glyph(ch); if (r) w += r[0].length + 1; } return w; };
  function text(R, s, x, y, c) {
    for (const ch of s) { const rows = glyph(ch); if (!rows) continue; rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); })); x += rows[0].length + 1; }
  }
  const ell = (g, cx, cy, rx, ry, c) => { g.fillStyle = c; for (let j = -ry; j <= ry; j++) { const s = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2))); g.fillRect(Math.round(cx - s), Math.round(cy + j), s * 2 + 1, 1); } };
  const glaze = (R, g, wx, c) => { ell(g, wx + 7, 113, 7, 5, c); R(wx, 113, 14, 30, c); };
  const bars = (R, wx) => { R(wx + 7, 108, 1, 35, C.ink); R(wx, 123, 14, 1, C.ink); R(wx, 133, 14, 1, C.ink); };

  function draw(ctx, fx) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const ink = C.ink; let s = 4417; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    function glow(cx, cy, rx, ry, a) {
      if (!fx) return;
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1) continue;
        if (d > 0.55 && (x + y) % 2) continue;
        fx.globalAlpha = d < 0.3 ? a * 1.5 : a; fx.fillStyle = C.lit; fx.fillRect(x, y, 1, 1); fx.globalAlpha = 1;
      }
    }
    // atap pelana
    for (let j = 0; j <= 16; j++) {
      const half = Math.round((W / 2 + 3) * j / 16), y = TOP - 17 + j;
      R(X0 + W / 2 - half, y, half * 2, 1, j === 0 ? ink : j % 3 ? P.slate : P.slate2);
      R(X0 + W / 2, y, half, 1, j === 0 ? ink : j % 3 ? P.slate3 : P.slate);
    }
    for (let j = 1; j <= 16; j++) { const half = Math.round((W / 2 + 3) * j / 16); R(X0 + W / 2 - half, TOP - 17 + j, 1, 1, ink); R(X0 + W / 2 + half - 1, TOP - 17 + j, 1, 1, ink); }
    // kornis, segitiga depan, medali buku
    R(X0 - 3, TOP - 1, W + 6, 4, ink); R(X0 - 2, TOP, W + 4, 2, P.cream); R(X0 - 2, TOP + 2, W + 4, 1, P.cream2);
    for (let x = X0; x < X0 + W; x += 3) R(x, TOP + 3, 2, 1, P.cream2);
    for (let j = 0; j <= 10; j++) { const half = Math.round((W / 2 - 5) * j / 10); R(X0 + W / 2 - half, TOP - 12 + j, half * 2, 1, '#e6d9ba'); }
    const mx = X0 + W / 2;
    ell(ctx, mx, TOP - 5, 5, 4, ink); ell(ctx, mx, TOP - 5, 4, 3, P.brass); ell(ctx, mx, TOP - 5, 3, 2, P.gold);
    R(mx - 2, TOP - 6, 2, 3, '#f6ecc8'); R(mx, TOP - 6, 2, 3, '#e0d2a8'); R(mx - 1, TOP - 6, 2, 1, ink);
    // dinding batu pasir bersusun
    R(X0, TOP + 3, W, 165 - TOP, ink); R(X0 + 1, TOP + 3, W - 2, 165 - TOP, P.stone);
    for (let y = TOP + 9, k = 0; y < 166; y += 6, k++) { R(X0 + 1, y, W - 2, 1, P.stone2); for (let x = X0 + 6 + (k % 2) * 6; x < X0 + W - 2; x += 12) R(x, y + 1, 1, 5, P.stone2); }
    for (let i = 0; i < 110; i++) R(X0 + 2 + rnd() * 58 | 0, TOP + 5 + rnd() * 70 | 0, 2, 1, rnd() > 0.5 ? P.stone3 : '#cfc09b');
    R(X0 + W - 4, TOP + 4, 3, 160 - TOP, 'rgba(0,0,0,.07)');
    // plakat nama
    R(X0 + 4, TOP + 6, W - 8, 12, ink); R(X0 + 5, TOP + 7, W - 10, 10, P.brass); R(X0 + 6, TOP + 8, W - 12, 8, P.green);
    { const nm = trx('PERPUSTAKAAN'); text(R, nm, X0 + (W >> 1) - (textW(nm) >> 1), TOP + 10, P.gold); }
    // tiang beralur
    [X0 + 1, X0 + W - 7].forEach(p => {
      R(p, TOP + 19, 6, 147 - TOP, P.cream); for (let x = p + 1; x < p + 6; x += 2) R(x, TOP + 22, 1, 134 - TOP, P.cream2);
      R(p - 1, TOP + 19, 8, 3, P.stone2); R(p - 1, TOP + 22, 8, 1, P.cream); R(p - 1, 159, 8, 7, P.stone2); R(p - 1, 159, 8, 1, P.cream);
    });
    // jendela lengkung berisi rak buku menyala
    WXS.forEach(wx => {
      ell(ctx, wx + 7, 113, 10, 7, ink); R(wx - 3, 113, 20, 34, ink); ell(ctx, wx + 7, 113, 9, 6, P.stone2); R(wx - 2, 113, 18, 33, P.stone2);
      R(wx + 5, 103, 5, 4, ink); R(wx + 6, 104, 3, 2, P.cream);
      glaze(R, ctx, wx, C.lit); R(wx, 141, 14, 2, C.lit2); R(wx + 3, 109, 8, 1, C.litHi);
      [[116, 121], [124, 131], [134, 141]].forEach(([p, q], k) => {
        R(wx, q, 14, 1, '#6a4a2a');
        for (let i = 0; i < 13; i += 2) R(wx + 1 + i, p + ((i + k) % 3 ? 1 : 0), 1, q - p - ((i + k) % 3 ? 1 : 0), ['#8c2f2a', '#2f4a7a', '#2f6a4a', '#b8862a', '#5a3a4a'][(i + k) % 5]);
      });
      bars(R, wx);
      R(wx - 4, 146, 22, 2, P.cream); R(wx - 4, 148, 22, 1, P.stone2);
    });
    // kusen, jendela angin, pintu ganda
    R(182, 137, 20, 30, ink); ell(ctx, 192, 137, 10, 8, ink); R(183, 137, 18, 29, P.stone2); ell(ctx, 192, 137, 9, 7, P.stone2); R(190, 127, 5, 4, ink); R(191, 128, 3, 2, P.cream);
    ell(ctx, 192, 138, 8, 5, C.lit); R(184, 138, 16, 4, C.lit);
    for (const k of [-5, -2, 0, 2, 5]) R(192 + k, 133 + (Math.abs(k) > 3 ? 2 : 0), 1, 9, ink);
    R(184, 142, 8, 20, P.wood); R(192, 142, 8, 20, P.wood); R(191, 142, 2, 20, P.wood3);
    [186, 194].forEach(x => { R(x, 144, 4, 7, P.wood2); R(x, 154, 4, 6, P.wood2); });
    R(189, 152, 1, 3, P.gold); R(194, 152, 1, 3, P.gold); R(184, 159, 16, 3, P.wood3);
    R(176, 166, 32, 2, P.stone2); R(178, 164, 28, 2, '#d8caa8'); R(180, 162, 24, 2, P.stone3);
    // lampu dinding
    [179, 203].forEach(lx => { R(lx, 136, 3, 5, ink); R(lx + 1, 137, 1, 3, C.litHi); R(lx, 141, 3, 1, '#3a2a1e'); glow(lx + 1, 140, 9, 7, 0.2); });
  }

  // lapisan dinamis: daun penutup dan terali saat tutup, plakat BUKA/TUTUP
  function overlay(g, open, sh = c => c) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    if (!open) {
      WXS.forEach(wx => {
        glaze(R, g, wx, sh(P.shut));
        for (let y = 108; y < 143; y += 2) { const sp = y < 113 ? Math.round(7 * Math.sqrt(Math.max(0, 1 - ((y - 113) / 5.3) ** 2))) : 7; if (sp > 0) R(wx + 7 - sp, y, Math.min(sp * 2 + 1, 14), 1, sh(P.shut2)); }
        R(wx + 7, 108, 1, 35, sh(C.ink)); R(wx, 127, 14, 1, sh(C.ink)); R(wx + 5, 135, 4, 2, sh(P.brass));
      });
      ell(g, 192, 138, 8, 5, sh('#33465a')); R(184, 138, 16, 4, sh('#33465a'));
      for (let k = 0; k < 16; k += 3) R(184 + k, 138, 1, 24, sh(P.iron));
      R(184, 148, 16, 1, sh(P.iron)); R(184, 157, 16, 1, sh(P.iron)); R(190, 152, 3, 4, sh(C.ink)); R(191, 153, 1, 2, sh(P.brass));
    }
    const label = trx(open ? 'BUKA' : 'TUTUP'), w = textW(label) + 4, x = 192 - (w >> 1), y = 146;
    R(x, y, w, 8, C.ink); R(x + 1, y + 1, w - 2, 6, open ? '#2f6b4f' : '#8f3a2e'); R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.22)');
    text(R, label, x + 3, y + 2, '#fff6e2');
  }

  return { draw, overlay, X0, W };
})();

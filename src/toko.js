// TOKO MAKMUR kota awal (x 416-512, tanah y 168). Desain baru: toko kelontong dua lantai.
// Dinding hijau sage berpilaster krem, tiga jendela lantai atas berdaun jendela hijau dan kotak bunga,
// papan nama burgundy berhuruf emas, kanopi garis merah-krem, etalase kayu gelap berisi rak, pintu kaca, dan peti hasil bumi di trotoar.
//
// Cara pakai:
//   Toko.draw(ctx, fx)                 // lapisan diam (scene.js, menggantikan blok "Toko")
//   Toko.overlay(g, open, shadeFn)     // lapisan dinamis: kerai gulung saat TUTUP, tanda BUKA/TUTUP (main.js, drawStreet)
//   Toko.WINDOWS, Toko.paneOff         // jendela lantai atas untuk streetlife.js
// Hanya memakai C dan GLYPHS dari scene.js. Lampu memakai warna "lit" supaya menyala malam hari.

const Toko = (() => {
  const X0 = 416, W = 96;
  const P = {
    wall: '#a8b89f', wallS: '#92a58a', wallH: '#bccbb2',
    cream: '#ece2c8', creamS: '#c9bd9f', creamD: '#a89d82', creamH: '#f7f0dc',
    fascia: '#6a2a30', fasciaH: '#8a3a40', fasciaD: '#4a1c22', gold: '#e8c86a', goldD: '#b8903c',
    timber: '#4a2a2c', timberH: '#6a4244', timberD: '#33191c',
    shut: '#3f6a52', shutD: '#2f5240', shutH: '#5a8a6c',
    awnR: '#a93f40', awnC: '#f0e6cc', awnD: '#7e2e30',
    brick: '#a8573c', brickD: '#8a4430',
  };
  const WIN_X = [421, 454, 487];    // tiga jendela lantai atas (lebar total 20)
  const GY0 = 91;                    // atas kaca jendela
  const WINDOWS = WIN_X.map(wx => ({ x: wx + 4, y: GY0, w: 12, h: 12, type: 'home', kind: 'toko' }));

  const glyph = ch => (typeof GLYPHS !== 'undefined' && GLYPHS[ch]) ? GLYPHS[ch].split(' ') : null;
  const textW = (s, sp = 1) => { let w = -sp; for (const ch of s) { if (ch === ' ') { w += 3 + sp; continue; } const r = glyph(ch); if (r) w += r[0].length + sp; } return w; };
  function text(R, s, x, y, c, sp = 1) {
    for (const ch of s) {
      if (ch === ' ') { x += 3 + sp; continue; }
      const rows = glyph(ch); if (!rows) continue;
      rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); }));
      x += rows[0].length + sp;
    }
  }
  const trx = s => (typeof tr === 'function' ? tr(s) : s);

  // jendela lantai atas: isi kaca 12 x 12 (menyala atau mati), dengan tirai dan sekat salib
  function glass(R, gx, gy, on, sh) {
    if (on) { R(gx, gy, 12, 2, C.litHi); R(gx, gy + 2, 12, 7, C.lit); R(gx, gy + 9, 12, 3, C.lit2); }
    else {
      R(gx, gy, 12, 3, sh(C.glass2)); R(gx, gy + 3, 12, 4, sh(C.glass)); R(gx, gy + 7, 12, 3, sh('#435f7a')); R(gx, gy + 10, 12, 2, sh('#3a556f'));
      for (let yy = 0; yy < 11; yy++) for (let xx = 0; xx < 12; xx++) { const k = (gx + xx + gy + yy) % 17; if (k < 2) R(gx + xx, gy + yy, 1, 1, k ? sh('#6d91a8') : sh('#8fb4c2')); }
    }
    R(gx, gy, 3, 8, sh('#8a3a40')); R(gx + 9, gy, 3, 8, sh('#8a3a40'));                 // tirai
    R(gx + 2, gy + 5, 1, 2, sh('#b8903c')); R(gx + 9, gy + 5, 1, 2, sh('#b8903c'));
    R(gx + 5, gy, 2, 12, sh(P.cream)); R(gx, gy + 5, 12, 1, sh(P.cream));                // sekat salib
  }

  function draw(ctx, fx, o = {}) {
    const lit = o.lit || (() => true);
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const shade = (x, y, w, h, c, a) => { ctx.globalAlpha = a; R(x, y, w, h, c); ctx.globalAlpha = 1; };
    const ink = C.ink;
    function glow(cx, cy, rx, ry, a) {
      if (!fx) return;
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1) continue;
        if (d > 0.55 && (x + y) % 2) continue;
        fx.globalAlpha = d < 0.3 ? a * 1.5 : a; fx.fillStyle = C.lit; fx.fillRect(x, y, 1, 1); fx.globalAlpha = 1;
      }
    }

    // --- atap: cerobong, tangki, tembok depan melengkung ---
    // cerobong bata
    R(428, 68, 11, 16, ink); R(429, 69, 9, 15, P.brick);
    for (let y = 71; y < 84; y += 3) { R(429, y, 9, 1, P.brickD); for (let x = 430 + ((y / 3 | 0) % 2) * 3; x < 438; x += 6) R(x, y - 2, 1, 2, P.brickD); }
    R(427, 67, 13, 3, ink); R(428, 67, 11, 2, P.cream); R(428, 67, 11, 1, P.creamH);
    // tangki air
    { const x = 486, y = 66;
      R(x, y + 11, 15, 3, C.metal3); R(x + 1, y + 13, 1, 4, ink); R(x + 13, y + 13, 1, 4, ink);
      R(x + 2, y, 11, 12, ink); R(x + 1, y + 2, 13, 9, ink); R(x + 3, y + 1, 9, 10, C.blue); R(x + 2, y + 3, 11, 7, C.blue);
      R(x + 3, y + 3, 2, 5, '#79a4cf'); R(x + 11, y + 3, 2, 7, C.blueDark); R(x + 2, y + 6, 11, 1, C.blueDark); }
    // tembok depan melengkung dengan medali emas
    for (let j = 0; j <= 13; j++) {
      const hw = Math.round(16 * Math.sqrt(1 - ((13 - j) / 13) ** 2)), x = 464 - hw, w = hw * 2;
      if (w < 1) continue;
      R(x - 1, 69 + j, w + 2, 1, ink); R(x, 69 + j, w, 1, j < 2 ? P.creamH : P.cream);
    }
    R(448, 82, 32, 1, P.creamS);
    [[462, 73, 4], [461, 74, 6], [460, 75, 8], [460, 76, 8], [460, 77, 8], [460, 78, 8], [461, 79, 6], [462, 80, 4]].forEach(([x, y, w]) => R(x, y, w, 1, ink));
    [[462, 74, 4], [461, 75, 6], [461, 76, 6], [461, 77, 6], [461, 78, 6], [462, 79, 4]].forEach(([x, y, w]) => R(x, y, w, 1, P.gold));
    R(462, 76, 4, 2, P.fascia); R(462, 75, 3, 1, '#f7e7a8');

    // --- kornis ---
    R(416, 82, 96, 1, ink); R(416, 83, 96, 1, P.creamH); R(416, 84, 96, 1, P.cream); R(416, 85, 96, 1, P.creamD);
    for (let x = 417; x < 511; x += 4) { R(x, 86, 2, 2, P.creamS); R(x + 2, 86, 2, 2, P.creamD); }
    R(416, 82, 1, 6, ink);

    // --- dinding lantai atas ---
    R(416, 88, 96, 19, P.wall);
    for (let i = 0; i < 120; i++) R(420 + ((i * 37) % 88), 89 + ((i * 11) % 16), 2, 1, i % 3 ? P.wallS : P.wallH);   // plester berbintik
    shade(416, 88, 96, 3, ink, 0.2);
    // pilaster krem kiri-kanan, tinggi penuh
    [[416, 5, 0], [507, 5, 1]].forEach(([x, w, right]) => {
      R(x, 88, w, 80, P.cream);
      if (!right) { R(x, 88, 1, 80, ink); R(x + 1, 88, 1, 80, P.creamH); R(x + w - 1, 88, 1, 80, P.creamS); }
      else { R(x, 88, 1, 80, P.creamH); R(x + w - 2, 88, 1, 80, P.creamS); R(x + w - 1, 88, 1, 80, ink); }
      for (let y = 94; y < 128; y += 12) R(x, y, w, 1, P.creamS);
    });
    // tiga jendela dengan daun jendela, ambang, dan kotak bunga
    WIN_X.forEach((wx, k) => {
      const gx = wx + 4;
      R(wx - 1, 88, 22, 2, P.cream); R(wx - 1, 88, 22, 1, P.creamH); R(wx - 1, 90, 22, 1, P.creamS);          // lintel
      [wx, wx + 17].forEach(sx => {                                                                           // daun jendela berkisi
        R(sx, 90, 3, 16, ink); R(sx + 1, 91, 1, 14, P.shut);
        for (let y = 92; y < 105; y += 2) R(sx + 1, y, 1, 1, P.shutD);
        R(sx + 1, 91, 1, 1, P.shutH);
      });
      R(wx + 3, 90, 14, 14, ink);
      glass(R, gx, GY0, lit(k), c => c);
      R(wx - 1, 104, 22, 2, P.cream); R(wx - 1, 104, 22, 1, P.creamH); R(wx - 1, 106, 22, 1, P.creamD);       // ambang
      shade(wx - 1, 107, 22, 1, ink, 0.2);
      // kotak bunga
      R(gx - 1, 100, 14, 5, ink); R(gx, 101, 12, 3, '#5a3a2a'); R(gx, 101, 12, 1, '#7a5238');
      for (let i = 0; i < 6; i++) { const fx0 = gx + 1 + i * 2; R(fx0, 98 + (i % 2), 1, 3, C.leaf2); R(fx0 - (i % 2), 97 + (i % 2), 2, 2, [C.pink, C.white, C.yellow, '#e8708a'][(i + k) % 4]); }
    });
    // lampu dinding penyorot papan nama
    [447, 480].forEach(x => { R(x, 103, 1, 4, ink); R(x - 1, 106, 3, 1, '#3a2a1e'); R(x, 107, 1, 1, C.litHi); });

    // --- papan nama ---
    R(418, 107, 92, 13, ink); R(419, 108, 90, 11, P.fascia);
    R(419, 108, 90, 1, P.fasciaH); R(419, 118, 90, 1, P.fasciaD);
    R(420, 109, 88, 1, P.goldD); R(420, 117, 88, 1, P.goldD); R(420, 109, 1, 9, P.goldD); R(507, 109, 1, 9, P.goldD);
    const nm = trx('TOKO MAKMUR'), nw = textW(nm, 1), nx = 464 - Math.floor(nw / 2);
    text(R, nm, nx + 1, 112, P.fasciaD, 1); text(R, nm, nx, 111, P.gold, 1);
    // berkas gandum di kiri-kanan
    [426, 501].forEach(x => {
      R(x + 4, 110, 1, 7, P.goldD);
      for (let i = 0; i < 3; i++) { R(x + 2, 111 + i * 2, 2, 1, P.gold); R(x + 5, 111 + i * 2, 2, 1, P.gold); }
      R(x + 3, 110, 3, 1, P.gold); R(x + 3, 117 - 1, 3, 1, P.fasciaH);
    });
    glow(464, 112, 46, 6, 0.1);

    // --- kanopi garis merah-krem ---
    R(418, 120, 92, 9, ink);
    for (let x = 419; x < 509; x++) {
      const a = ((x - 419) >> 2) % 2, c1 = a ? P.awnC : P.awnR, c2 = a ? '#d8ccaa' : P.awnD;
      R(x, 121, 1, 3, c1); R(x, 124, 1, 3, c2);
      const e = (x - 419) % 4; if (e === 1 || e === 2) R(x, 127, 1, 1, c2);
    }
    R(419, 121, 90, 1, 'rgba(255,255,255,.35)'); R(419, 124, 90, 1, 'rgba(0,0,0,.18)');

    // --- etalase kayu ---
    R(421, 129, 86, 39, P.timber); R(421, 129, 86, 1, P.timberH);
    shade(421, 129, 86, 3, ink, 0.3);
    // dua jendela besar
    [[423, 27], [478, 27]].forEach(([wx0, ww], k) => {
      R(wx0, 130, ww, 24, ink); R(wx0 + 1, 131, ww - 2, 22, P.timberH);
      const gx = wx0 + 2, gw = ww - 4;
      R(gx, 132, gw, 20, C.lit); R(gx, 132, gw, 2, C.litHi); R(gx, 147, gw, 5, C.lit2);
      // rak dan barang dagangan
      [138, 144].forEach(sy => R(gx, sy, gw, 1, C.wood3));
      const pal = [C.red, C.blue, C.teal, C.yellow, C.pink, C.orange, '#8c2f2a', '#2f6a4a'];
      for (let r = 0; r < 2; r++) for (let x = gx + 1; x < gx + gw - 1; x += 3) { const h = 3 + ((x + r * 2 + k) % 3); R(x, 138 + r * 6 - h, 2, h, pal[(x * 3 + r * 5 + k) % 8]); R(x, 138 + r * 6 - h, 1, 1, 'rgba(255,255,255,.5)'); }
      R(gx, 150, gw, 1, C.wood3);
      if (k === 0) { for (let i = 0; i < 4; i++) { R(gx + 2 + i * 5, 146, 4, 4, i % 2 ? '#d8c9a2' : '#c9b183'); R(gx + 2 + i * 5, 146, 4, 1, '#f1e4bd'); } }   // karung dan kardus di bawah
      else {                                                                                                                                  // lemari pendingin minuman
        R(gx + 12, 134, 10, 18, ink); R(gx + 13, 135, 8, 16, '#9ec6d4'); R(gx + 13, 135, 2, 16, '#d6eef4'); R(gx + 17, 135, 1, 16, ink);
        [138, 143, 148].forEach(y => R(gx + 13, y, 8, 1, '#5a8a9a'));
        [139, 144].forEach(y => { R(gx + 14, y - 3, 1, 3, C.red); R(gx + 16, y - 3, 1, 3, C.yellow); R(gx + 19, y - 3, 1, 3, C.teal); });
      }
      // lampu gantung kecil
      [gx + 5, gx + gw - 6].forEach(lx => { R(lx + 1, 132, 1, 1, ink); R(lx, 133, 3, 1, '#3a5a48'); R(lx + 1, 134, 1, 1, C.litHi); });
      R(wx0, 153, ww, 1, P.cream); R(wx0 - 1, 154, ww + 2, 1, P.creamH); R(wx0 - 1, 155, ww + 2, 1, P.creamS);
    });
    // panel bulkhead
    [[423, 27], [478, 27]].forEach(([wx0, ww]) => {
      R(wx0, 156, ww, 10, P.timberD);
      for (let x = wx0 + 2; x < wx0 + ww - 3; x += 12) { R(x, 158, 10, 6, P.timberH); R(x + 1, 159, 8, 4, P.timber); }
    });
    // pintu kaca
    R(454, 129, 20, 38, ink); R(455, 130, 18, 37, P.timberH); R(456, 131, 16, 5, C.lit); R(456, 131, 16, 1, C.litHi);
    R(458, 137, 12, 21, C.lit); R(458, 137, 12, 2, C.litHi); R(458, 152, 12, 6, C.lit2);
    R(458, 146, 12, 1, C.wood3); [461, 466].forEach(x => R(x, 143, 2, 3, C.red));               // rak di dalam
    R(463, 131, 2, 5, P.timberH); R(455, 136, 18, 1, P.timberD);
    R(467, 148, 1, 5, P.goldD); R(468, 148, 1, 5, P.gold);
    R(458, 158, 12, 7, P.timberD); R(459, 159, 10, 5, P.timber);
    R(458, 137, 1, 21, P.timberD); R(469, 137, 1, 21, P.timberD);
    // plint dasar
    R(421, 165, 86, 3, '#3a3036'); R(421, 165, 86, 1, '#564a52');
    // lampu transom
    glow(464, 150, 30, 14, 0.1); glow(436, 143, 15, 10, 0.07); glow(491, 143, 15, 10, 0.07);
    // undakan
    R(452, 166, 24, 2, P.creamH); R(452, 167, 24, 1, P.cream); R(450, 168, 28, 2, P.creamS); R(450, 168, 28, 1, P.cream); R(450, 170, 28, 1, P.creamD);

    props(R, c => c, shade);
  }

  // peti hasil bumi, karung, dan keranjang di trotoar (digambar ulang di atas kerai saat toko tutup)
  function props(R, sh, shade) {
    const ink = C.ink;
    function crate(x, y, w, kind) {
      R(x, y, w, 8, ink); R(x + 1, y + 1, w - 2, 7, sh('#8a5a3c')); R(x + 1, y + 1, w - 2, 1, sh('#a8724a'));
      R(x + 1, y + 4, w - 2, 1, sh('#65402f')); R(x + 1, y + 7, w - 2, 1, ink);
      for (let i = 0; i < w - 3; i += 3) {
        const c = sh(kind === 0 ? '#e58a45' : kind === 1 ? '#d8574a' : '#4f9a46');
        R(x + 1 + i, y - 2 + (i % 2), 3, 3, ink); R(x + 2 + i, y - 1 + (i % 2), 1, 2, c); R(x + 1 + i, y - 1 + (i % 2), 2, 1, c);
      }
    }
    if (shade) { shade(435, 170, 20, 3, ink, 0.28); shade(476, 170, 22, 3, ink, 0.28); }
    crate(436, 163, 18, 0); crate(438, 157, 14, 1);
    [[478, 160, '#e6d9bd'], [487, 162, '#cdb98f']].forEach(([x, y, c]) => {
      R(x, y, 10, 11, ink); R(x + 1, y + 1, 8, 9, sh(c)); R(x + 1, y + 1, 2, 9, sh('#f3ecd8')); R(x + 7, y + 1, 2, 9, sh('#b8ab8c'));
      R(x + 1, y + 2, 8, 1, sh('#a89d82')); R(x + 3, y + 5, 4, 2, sh('#b8433a')); R(x + 2, y, 6, 1, sh(c));
    });
    R(497, 164, 11, 7, ink); R(498, 165, 9, 6, sh('#a8724a')); R(498, 165, 9, 1, sh('#c8935f'));
    for (let i = 0; i < 4; i++) { R(498 + i * 2, 162 - (i % 2), 3, 3, ink); R(499 + i * 2, 163 - (i % 2), 1, 2, sh(C.leaf3)); R(498 + i * 2, 163 - (i % 2), 1, 1, sh(C.leaf2)); }
  }

  // jendela atas mati (dipakai streetlife.js)
  function paneOff(g, w, sh) {
    const R = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
    glass(R, w.x, w.y, false, sh);
  }

  // ---------- lapisan dinamis ----------
  function overlay(g, open, sh = c => c) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const ink = C.ink;
    if (!open) {
      R(422, 129, 84, 37, ink); R(423, 130, 82, 35, sh('#85828e'));
      for (let y = 131; y < 164; y += 3) R(423, y, 82, 1, sh('#5d5a66'));
      R(423, 130, 82, 1, sh('#a6a3ae')); R(423, 162, 82, 3, sh('#3a3646')); R(423, 129, 82, 1, sh('#5d5a66'));
      R(461, 158, 6, 3, ink); R(462, 159, 4, 1, sh('#c9a24e'));                              // gembok dan pegangan kerai
      props(R, sh, null);
    }
    const label = open ? trx('BUKA') : trx('TUTUP'), w = textW(label) + 5, x = 464 - Math.floor(w / 2), y = 141;
    R(x, y, w, 8, ink); R(x + 1, y + 1, w - 2, 6, open ? '#2f6b4f' : '#8f3a2e'); R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.22)');
    text(R, label, x + 3, y + 2, '#fff6e2');
  }

  return { draw, overlay, paneOff, WINDOWS, X0, W };
})();

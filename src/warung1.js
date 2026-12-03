// WARUNG pemain kota awal, LEVEL 1 (x 221-275, atap/cerobong y 101, tanah y 168). Hanya tampilan level 1;
// level 2 masih memakai gambar lama di scene.js sampai didesain ulang.
// Desain baru: atap genteng terakota bersisik dengan bubungan dan cerobong bata dapur, lis atap teak berpenopang,
// dinding plester krem bertekstur berpilar teak, papan nama teak WARUNG berhuruf krem dengan kancing kuningan dan belah ketupat kuningan di kedua ujung,
// kanopi garis merah-krem bergigi, etalase berbingkai teak dua kaca (toples, termos, tumpukan mangkuk, piring gorengan, teko),
// meja saji teak berplank dengan kancing kuningan, pintu teak berkaca dengan pegangan kuningan, plint batu.
// Saat tutup: rolling door baja berkisi menutup etalase dan pintu (tinggi mengikuti world.shutter, ditarik pemain dari dalam),
// palang bawah dan gembok kuningan. Plakat BUKA hijau / TUTUP merah berdiri di meja saji, di depan kaca etalase.
// Area ketuk WARUNG (x 221, y 101, 54 x 80) dan lambang jam/jadwal tidak berubah.
//
// Cara pakai:
//   Warung1.draw(ctx)                       // lapisan diam (scene.js, hanya saat level < 2)
//   Warung1.overlay(g, open, shutter, sh)   // lapisan dinamis: rolling door + plakat (main.js, drawStorefront saat level < 2)
// Hanya memakai C, GLYPHS, dan tr dari scene.js. Kaca menyala memakai C.lit / C.lit2 / C.litHi persis supaya menyala malam hari.

const Warung1 = (() => {
  const P = {
    tile: '#b95d49', tileH: '#d0755a', tileD: '#8f4440', tileDD: '#6e3234',
    brick: '#a8573c', brickD: '#8a4430', brickH: '#c1704f',
    plaster: '#efd9a6', plasterS: '#d8bf88', plasterH: '#f8e9c2',
    timber: '#65402f', timberH: '#8a5a3c', timberD: '#432a1e',
    board: '#3a2a1e', boardH: '#6a4a2e', letter: '#f6e3a8',
    brass: '#c9a24e', brassD: '#9a7a2e',
    cream: '#f3e8d6', creamD: '#cbbf9f',
    shut: '#85828e', shutLine: '#5d5a66', shutTop: '#8d8c9a', shutBot: '#3a3646',
  };

  const glyph = ch => (typeof GLYPHS !== 'undefined' && GLYPHS[ch]) ? GLYPHS[ch].split(' ') : null;
  const trx = s => (typeof tr === 'function' ? tr(s) : s);
  const textW = s => { let w = -1; for (const ch of s) { if (ch === ' ') { w += 4; continue; } const r = glyph(ch); if (r) w += r[0].length + 1; } return w; };
  function text(R, s, x, y, c) {
    for (const ch of s) { if (ch === ' ') { x += 3; continue; } const rows = glyph(ch); if (!rows) continue; rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); })); x += rows[0].length + 1; }
  }
  function awning(R, x, y, w, h, a, b) {
    R(x, y, w, h + 2, C.ink);
    for (let i = 0; i < w - 2; i++) R(x + 1 + i, y + 1, 1, h - 1, (i >> 2) % 2 ? b : a);
    for (let i = 0; i < w - 2; i += 4) R(x + 1 + i, y + h, 3, 1, (i >> 2) % 2 ? b : a);
    R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.35)');
  }
  function plate(R, s, cx, y, bg) {
    const w = textW(s) + 4, x = cx - (w >> 1);
    R(x + 1, y + 8, w, 1, 'rgba(0,0,0,.28)');                                      // bayangan di meja saji
    R(x, y, w, 8, C.ink); R(x + 1, y + 1, w - 2, 6, bg); R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.22)');
    text(R, s, x + 3, y + 2, '#fff6e2');
  }

  function draw(ctx) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    let s = 3187; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;

    // cerobong bata dapur (di belakang atap)
    R(256, 101, 9, 3, C.ink); R(257, 102, 7, 1, P.creamD); R(257, 101, 7, 1, P.cream);
    R(257, 104, 7, 18, C.ink); R(258, 104, 5, 18, P.brick);
    for (let y = 106; y < 120; y += 3) { R(258, y, 5, 1, P.brickD); R(258 + (y % 2 ? 1 : 3), y - 2, 1, 2, P.brickD); }
    R(258, 104, 1, 18, P.brickH); R(262, 104, 1, 18, P.brickD);

    // atap genteng terakota, menyempit ke atas
    for (let j = 0; j < 18; j++) {
      const ins = Math.round(6 * (1 - j / 17)), y = 107 + j, x0 = 221 + ins, x1 = 274 - ins, row = j % 3, course = (j / 3) | 0;
      R(x0, y, x1 - x0 + 1, 1, row === 0 ? P.tileH : row === 2 ? P.tileD : P.tile);
      for (let x = x0 + 1; x < x1; x++) if (row !== 2 && ((x + (course % 2) * 2) % 4 === 0)) R(x, y, 1, 1, row === 0 ? P.tile : P.tileD);
      R(x0, y, 1, 1, C.ink); R(x1, y, 1, 1, C.ink);
    }
    // bubungan
    R(225, 105, 46, 3, C.ink); R(226, 105, 44, 2, P.tileD); R(226, 105, 44, 1, P.tileH); R(226, 107, 44, 1, P.tileDD);
    for (let x = 228; x < 270; x += 5) R(x, 106, 1, 1, P.tileDD);
    // lis atap teak dengan penopang
    R(221, 123, 54, 4, C.ink); R(221, 124, 54, 1, P.timberH); R(221, 125, 54, 2, P.timber); R(221, 126, 54, 1, P.timberD);

    // dinding plester krem bertekstur
    R(224, 127, 48, 41, C.ink); R(225, 128, 46, 40, P.plaster);
    for (let i = 0; i < 110; i++) R(226 + rnd() * 42 | 0, 129 + rnd() * 36 | 0, 2, 1, rnd() > 0.5 ? P.plasterS : P.plasterH);
    R(225, 165, 46, 3, C.curb); R(225, 165, 46, 1, C.curbLight);
    // pilar teak di kiri dan kanan
    R(225, 128, 2, 37, P.timber); R(225, 128, 1, 37, P.timberH); R(226, 128, 1, 37, P.timberD);
    R(269, 128, 2, 37, P.timber); R(269, 128, 1, 37, P.timberH); R(270, 128, 1, 37, P.timberD);
    R(266, 128, 3, 37, 'rgba(0,0,0,.06)');
    // bayangan di bawah lis dan penopang
    R(227, 128, 42, 2, 'rgba(0,0,0,.18)');
    [229, 241, 253, 263].forEach(x => { R(x, 127, 3, 2, P.timber); R(x, 127, 3, 1, P.timberH); });

    // papan nama teak WARUNG
    const sign = trx('WARUNG');
    R(227, 128, 42, 9, C.ink); R(228, 129, 40, 7, P.board); R(228, 129, 40, 1, P.boardH); R(228, 135, 40, 1, 'rgba(0,0,0,.35)');
    R(228, 129, 1, 7, P.brass); R(267, 129, 1, 7, P.brass); R(228, 129, 1, 1, P.brassD); R(267, 135, 1, 1, P.brassD);
    text(R, sign, 248 - (textW(sign) >> 1), 130, P.letter);
    // belah ketupat kuningan di kedua ujung papan
    [231, 262].forEach(x => { R(x + 1, 131, 1, 1, P.brass); R(x, 132, 3, 1, P.brass); R(x + 1, 133, 1, 1, P.brass); R(x + 1, 132, 1, 1, P.brassD); });
    // bohlam kecil di tepi atas papan (menyala malam hari)
    for (let x = 235; x <= 261; x += 6) R(x, 128, 1, 1, C.lit);

    // kanopi garis merah-krem bergigi
    R(223, 137, 52, 1, C.ink); awning(R, 222, 137, 52, 5, C.red, C.white);
    R(225, 144, 44, 1, 'rgba(0,0,0,.2)');

    // etalase dua kaca berbingkai teak
    R(227, 145, 29, 14, C.ink); R(228, 146, 27, 12, P.timber); R(228, 146, 27, 1, P.timberH); R(228, 157, 27, 1, P.timberD);
    // kaca kiri dan kanan (menyala memakai warna lampu game)
    [[230, 11], [242, 11]].forEach(([x, w]) => {
      R(x, 148, w, 8, C.lit); R(x, 154, w, 2, C.lit2); R(x, 148, w, 1, C.litHi);
      R(x, 152, w, 1, P.timber); R(x, 152, w, 1, P.timberH);
    });
    R(241, 148, 1, 8, P.timberD); R(241, 148, 1, 1, P.timberH);
    // isi etalase, rak atas: toples, termos, tumpukan mangkuk
    [[231, P.tile], [235, C.teal], [238, C.yellow]].forEach(([x, c]) => { R(x, 149, 3, 3, c); R(x, 149, 3, 1, C.metal2); R(x, 150, 1, 1, 'rgba(255,255,255,.45)'); });
    R(243, 149, 2, 3, C.metal2); R(243, 149, 2, 1, C.red); R(243, 150, 1, 2, C.white);
    R(247, 151, 5, 1, P.cream); R(247, 150, 4, 1, P.creamD); R(248, 149, 3, 1, P.cream);
    // rak bawah: piring gorengan, teko dan keranjang telur
    R(231, 155, 8, 1, P.cream); R(232, 154, 2, 1, C.orange); R(235, 154, 3, 1, '#c9774e'); R(234, 153, 1, 1, C.orange);
    R(243, 153, 5, 2, C.metal); R(243, 153, 5, 1, C.metal2); R(247, 154, 2, 1, C.metal2); R(244, 152, 3, 1, C.metal3);
    R(250, 154, 3, 2, P.timberH); R(250, 154, 3, 1, P.cream); R(251, 153, 1, 1, P.cream);
    // pantulan kaca
    R(231, 149, 1, 1, C.litHi); R(244, 149, 1, 1, C.litHi);

    // meja saji teak dengan kartu menu
    R(226, 159, 32, 2, C.ink); R(227, 159, 30, 1, P.timberH); R(227, 160, 30, 1, C.wood2);
    R(227, 161, 29, 6, C.wood); R(227, 161, 29, 1, P.timber);
    for (let x = 232; x < 256; x += 5) R(x, 162, 1, 5, P.timber);
    R(227, 166, 29, 1, P.timberD);
    [[230, 163], [252, 163]].forEach(([x, y]) => { R(x, y, 3, 2, P.brassD); R(x, y, 3, 1, P.brass); });   // kancing kuningan

    // pintu teak berkaca
    R(258, 145, 10, 23, C.ink); R(259, 146, 8, 22, P.timber); R(259, 146, 1, 22, P.timberH);
    R(260, 148, 6, 8, C.lit); R(260, 154, 6, 2, C.lit2); R(260, 148, 6, 1, C.litHi); R(263, 148, 1, 8, P.timberD);
    R(260, 157, 6, 4, P.timberD); R(260, 157, 6, 1, P.timberH); R(260, 162, 6, 5, P.timberD); R(260, 162, 6, 1, P.timberH);
    R(265, 158, 1, 3, P.brass); R(265, 158, 1, 1, C.yellow);
    R(257, 167, 12, 1, C.curb);
  }

  // lapisan dinamis: rolling door baja sesuai world.shutter (0 sampai 1), plakat BUKA atau TUTUP
  function overlay(g, open, shutter, sh = c => c) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const H = 24, h = Math.round(H * shutter), x = 227, w = 42, y = 144;
    if (h > 0) {
      R(x, y, w, h, sh(C.ink)); R(x + 1, y, w - 2, h - 1, sh(P.shut));
      for (let j = y + 2; j < y + h - 3; j += 3) R(x + 1, j, w - 2, 1, sh(P.shutLine));
      if (h >= 4) {
        R(x + 1, y + h - 4, w - 2, 3, sh(P.shutBot)); R(x + 1, y + h - 4, w - 2, 1, sh(P.shutTop));
        R(x + 18, y + h - 3, 6, 1, sh(P.brass));
      }
      if (h >= H) { R(x + 5, y + h - 4, 3, 3, sh(C.ink)); R(x + 6, y + h - 3, 1, 1, sh(P.brass)); }
    }
    plate(R, trx(open ? 'BUKA' : 'TUTUP'), 242, 151, open ? '#2f6b4f' : '#8f3a2e');
  }

  return { draw, overlay, X0: 221, W: 54 };
})();

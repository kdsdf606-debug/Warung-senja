// WARUNG pemain kota awal, LEVEL 2 (x 221-336, papan atap y 90, tanah y 168). Warung digabung dengan bangunan sebelah
// jadi satu gedung. Desain baru: gedung TERTUTUP (tidak ada meja saji atau etalase terbuka ke jalan), karena di level 2
// pemain duduk di dalam ruangan. Semua sisi depan berupa dinding plester, jendela berkaca bertirai kafe, dan pintu.
// Satu bahasa desain dengan Warung1: atap genteng terakota bersisik dengan bubungan dan cerobong bata dapur, lis atap teak,
// dinding plester krem berpilar teak, kanopi garis merah-krem sepanjang muka, plint batu.
// Papan atap WARUNG SENJA berbahan teak bertepi kuningan dengan lambang matahari terbenam dan bohlam yang menyala malam hari.
// Bagian kiri (dapur dan pintu pemain): jendela bertirai kafe, tanaman, panel kayu di bawah jendela, pintu teak berkaca.
// Bagian kanan (ruang makan): jendela lebar tiga kaca bertirai kafe berisi meja dan kursi, pintu kaca ganda ruang makan.
// Pilar teak besar memisahkan keduanya. Saat tutup: dua rolling door baja (kiri dan kanan) turun mengikuti world.shutter,
// plakat BUKA hijau / TUTUP merah berdiri di ambang jendela kiri. Area ketuk WARUNG (x 221, y 101, 115 x 80) tidak berubah.
//
// Cara pakai:
//   Warung2.draw(ctx, fx)                   // lapisan diam (scene.js, hanya saat level >= 2)
//   Warung2.overlay(g, open, shutter, sh)   // lapisan dinamis: rolling door + plakat (main.js, drawStorefront saat level >= 2)
// Hanya memakai C, GLYPHS, dan tr dari scene.js. Kaca menyala memakai C.lit / C.lit2 / C.litHi persis supaya menyala malam hari.

const Warung2 = (() => {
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
  const textW = (s, gap = 1) => { let w = -gap; for (const ch of s) { if (ch === ' ') { w += 3 + gap; continue; } const r = glyph(ch); if (r) w += r[0].length + gap; } return w; };
  function text(R, s, x, y, c, gap = 1) {
    for (const ch of s) { if (ch === ' ') { x += 3 + gap; continue; } const rows = glyph(ch); if (!rows) continue; rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); })); x += rows[0].length + gap; }
  }
  function awning(R, x, y, w, h, a, b) {
    R(x, y, w, h + 2, C.ink);
    for (let i = 0; i < w - 2; i++) R(x + 1 + i, y + 1, 1, h - 1, (i >> 2) % 2 ? b : a);
    for (let i = 0; i < w - 2; i += 4) R(x + 1 + i, y + h, 3, 1, (i >> 2) % 2 ? b : a);
    R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.35)');
  }
  function plate(R, s, cx, y, bg) {
    const w = textW(s) + 4, x = cx - (w >> 1);
    R(x + 1, y + 8, w, 1, 'rgba(0,0,0,.28)');
    R(x, y, w, 8, C.ink); R(x + 1, y + 1, w - 2, 6, bg); R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.22)');
    text(R, s, x + 3, y + 2, '#fff6e2');
  }

  function draw(ctx, fx) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    let s = 4417; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const glow = (cx, cy, rx, ry, a) => {
      if (!fx) return;
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1 || (d > 0.55 && (x + y) % 2)) continue;
        fx.globalAlpha = d < 0.3 ? a * 1.5 : a; fx.fillStyle = C.lit; fx.fillRect(x, y, 1, 1); fx.globalAlpha = 1;
      }
    };

    // cerobong bata dapur (di belakang atap)
    R(256, 101, 9, 3, C.ink); R(257, 102, 7, 1, P.creamD); R(257, 101, 7, 1, P.cream);
    R(257, 104, 7, 18, C.ink); R(258, 104, 5, 18, P.brick);
    for (let y = 106; y < 120; y += 3) { R(258, y, 5, 1, P.brickD); R(258 + (y % 2 ? 1 : 3), y - 2, 1, 2, P.brickD); }
    R(258, 104, 1, 18, P.brickH); R(262, 104, 1, 18, P.brickD);

    // atap genteng terakota selebar gedung gabungan, menyempit ke atas
    for (let j = 0; j < 18; j++) {
      const ins = Math.round(6 * (1 - j / 17)), y = 107 + j, x0 = 221 + ins, x1 = 335 - ins, row = j % 3, course = (j / 3) | 0;
      R(x0, y, x1 - x0 + 1, 1, row === 0 ? P.tileH : row === 2 ? P.tileD : P.tile);
      for (let x = x0 + 1; x < x1; x++) if (row !== 2 && ((x + (course % 2) * 2) % 4 === 0)) R(x, y, 1, 1, row === 0 ? P.tile : P.tileD);
      R(x0, y, 1, 1, C.ink); R(x1, y, 1, 1, C.ink);
    }
    // bubungan
    R(225, 105, 107, 3, C.ink); R(226, 105, 105, 2, P.tileD); R(226, 105, 105, 1, P.tileH); R(226, 107, 105, 1, P.tileDD);
    for (let x = 228; x < 330; x += 5) R(x, 106, 1, 1, P.tileDD);
    // lis atap teak
    R(221, 123, 115, 4, C.ink); R(221, 124, 115, 1, P.timberH); R(221, 125, 115, 2, P.timber); R(221, 126, 115, 1, P.timberD);

    // papan atap WARUNG SENJA
    R(232, 90, 92, 15, C.ink); R(233, 91, 90, 13, P.brass); R(234, 92, 88, 11, P.board);
    R(234, 92, 88, 1, P.boardH); R(234, 102, 88, 1, 'rgba(0,0,0,.35)');
    [[233, 91], [322, 91], [233, 103], [322, 103]].forEach(([x, y]) => R(x, y, 1, 1, P.brassD));
    for (let x = 239; x <= 317; x += 6) { R(x, 91, 1, 1, C.lit); R(x + 3, 103, 1, 1, C.litHi); }       // bohlam tepi papan, menyala malam hari
    const sign = trx('WARUNG SENJA'), sx = 278 - (textW(sign, 1) >> 1);
    text(R, sign, sx + 1, 96, '#1e140c', 1); text(R, sign, sx, 95, P.letter, 1);
    [243, 313].forEach(cx => {                                                                      // lambang matahari terbenam
      R(cx - 3, 98, 7, 1, C.orange); R(cx - 2, 97, 5, 1, C.yellow); R(cx - 1, 96, 3, 1, C.yellow); R(cx - 6, 99, 13, 1, P.brassD);
      R(cx - 5, 95, 1, 1, C.orange); R(cx + 5, 95, 1, 1, C.orange); R(cx, 94, 1, 1, C.orange);
    });
    [240, 314].forEach(x => { R(x, 104, 3, 1, P.brassD); });

    // dinding plester krem bertekstur
    R(224, 127, 112, 41, C.ink); R(225, 128, 110, 40, P.plaster);
    for (let i = 0; i < 260; i++) R(226 + rnd() * 106 | 0, 129 + rnd() * 36 | 0, 2, 1, rnd() > 0.5 ? P.plasterS : P.plasterH);
    R(225, 165, 110, 3, C.curb); R(225, 165, 110, 1, C.curbLight);
    // pilar teak: kiri, tengah (pemisah dua bagian), kanan
    [[225, 2], [333, 2]].forEach(([x, w]) => { R(x, 128, w, 37, P.timber); R(x, 128, 1, 37, P.timberH); R(x + w - 1, 128, 1, 37, P.timberD); });
    R(271, 128, 4, 37, P.timber); R(271, 128, 1, 37, P.timberH); R(274, 128, 1, 37, P.timberD);
    R(270, 128, 6, 2, P.timberH); R(270, 129, 6, 1, P.timberD); R(270, 163, 6, 2, P.timberD); R(270, 163, 6, 1, P.timberH);
    R(329, 128, 4, 37, 'rgba(0,0,0,.06)');
    // bayangan di bawah lis dan penopang
    R(227, 128, 43, 2, 'rgba(0,0,0,.18)'); R(276, 128, 57, 2, 'rgba(0,0,0,.18)');
    [229, 241, 253, 263, 279, 291, 303, 315, 325].forEach(x => { R(x, 127, 3, 2, P.timber); R(x, 127, 3, 1, P.timberH); });

    // kanopi garis merah-krem sepanjang muka
    R(223, 137, 113, 1, C.ink); awning(R, 222, 137, 114, 5, C.red, C.white);
    R(225, 144, 108, 1, 'rgba(0,0,0,.2)');

    // tirai kafe krem dengan tepi bergelombang di sebuah kaca
    const curtain = (x, w) => { R(x, 148, w, 3, P.cream); R(x, 150, w, 1, P.creamD); for (let i = 0; i < w; i += 2) R(x + i, 151, 1, 1, P.cream); R(x, 148, w, 1, '#fff6e2'); };

    // BAGIAN KIRI: jendela bertirai kafe (tertutup, tanpa meja saji)
    R(227, 145, 29, 16, C.ink); R(228, 146, 27, 14, P.timber); R(228, 146, 27, 1, P.timberH); R(228, 159, 27, 1, P.timberD);
    [230, 242].forEach(x => {
      R(x, 148, 11, 10, C.lit); R(x, 156, 11, 2, C.lit2); R(x, 148, 11, 1, C.litHi);
    });
    R(241, 148, 1, 10, P.timberD); R(241, 148, 1, 1, P.timberH);
    // isi: tanaman berpot di kiri, lampu meja di kanan
    R(233, 155, 4, 3, P.tile); R(233, 155, 4, 1, P.tileH); R(232, 152, 2, 3, C.leaf); R(234, 151, 2, 4, C.leaf2); R(236, 153, 2, 2, C.leaf);
    R(246, 154, 1, 4, P.timberD); R(244, 152, 5, 2, '#3a5a48'); R(245, 152, 3, 1, '#5a8a6c'); R(244, 157, 5, 1, P.timberD);
    curtain(230, 11); curtain(242, 11);
    // ambang dan panel kayu di bawah jendela
    R(226, 161, 31, 2, C.ink); R(227, 161, 29, 1, P.timberH); R(227, 162, 29, 1, C.wood2);
    R(227, 163, 29, 3, C.wood); R(227, 163, 29, 1, P.timber);
    for (let x = 232; x < 256; x += 5) R(x, 164, 1, 2, P.timber);
    // pintu teak berkaca (pintu pemain)
    R(258, 145, 10, 23, C.ink); R(259, 146, 8, 22, P.timber); R(259, 146, 1, 22, P.timberH);
    R(260, 148, 6, 8, C.lit); R(260, 154, 6, 2, C.lit2); R(260, 148, 6, 1, C.litHi); R(263, 148, 1, 8, P.timberD);
    R(260, 157, 6, 4, P.timberD); R(260, 157, 6, 1, P.timberH); R(260, 162, 6, 5, P.timberD); R(260, 162, 6, 1, P.timberH);
    R(265, 158, 1, 3, P.brass); R(265, 158, 1, 1, C.yellow);
    R(257, 167, 12, 1, C.curb);

    // BAGIAN KANAN: ruang makan, jendela lebar tiga kaca bertirai kafe berisi meja dan kursi
    R(278, 145, 40, 16, C.ink); R(279, 146, 38, 14, P.timber); R(279, 146, 38, 1, P.timberH); R(279, 159, 38, 1, P.timberD);
    const panes = [[281, 11], [293, 11], [305, 10]];
    panes.forEach(([x, w]) => { R(x, 148, w, 10, C.lit); R(x, 156, w, 2, C.lit2); R(x, 148, w, 1, C.litHi); });
    [292, 304].forEach(x => { R(x, 148, 1, 10, P.timberD); R(x, 148, 1, 1, P.timberH); });
    panes.forEach(([x, w]) => {
      const cx = x + (w >> 1);
      R(cx - 5, 153, 2, 5, P.timberD); R(cx + 4, 153, 2, 5, P.timberD);                                // sandaran kursi
      R(cx - 3, 155, 7, 1, C.wood2); R(cx - 3, 155, 7, 1, C.wood2); R(cx, 156, 1, 2, P.timberD);       // meja
      R(cx - 1, 154, 3, 1, P.cream); R(cx, 153, 1, 1, C.red);                                          // mangkuk dan bunga
    });
    panes.forEach(([x, w]) => curtain(x, w));
    R(277, 161, 42, 2, C.ink); R(278, 161, 40, 1, P.timberH); R(278, 162, 40, 1, C.wood2);
    R(278, 163, 40, 3, C.wood); R(278, 163, 40, 1, P.timber);
    for (let x = 283; x < 316; x += 5) R(x, 164, 1, 2, P.timber);
    // pintu kaca ruang makan
    R(320, 145, 12, 23, C.ink); R(321, 146, 10, 22, P.timber); R(330, 146, 1, 22, P.timberD);
    R(322, 148, 8, 8, C.lit); R(322, 154, 8, 2, C.lit2); R(322, 148, 8, 1, C.litHi); R(326, 148, 1, 8, P.timberD);
    R(322, 157, 8, 4, P.timberD); R(322, 157, 8, 1, P.timberH); R(322, 162, 8, 5, P.timberD); R(322, 162, 8, 1, P.timberH);
    R(323, 158, 1, 3, P.brass); R(323, 158, 1, 1, C.yellow);
    R(319, 167, 14, 1, C.curb);

    glow(278, 97, 50, 10, 0.12);
  }

  // lapisan dinamis: dua rolling door baja sesuai world.shutter (0 sampai 1), plakat BUKA atau TUTUP
  function overlay(g, open, shutter, sh = c => c) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const H = 24, h = Math.round(H * shutter), y = 144;
    if (h > 0) {
      [[227, 42], [277, 56]].forEach(([x, w]) => {
        R(x, y, w, h, sh(C.ink)); R(x + 1, y, w - 2, h - 1, sh(P.shut));
        for (let j = y + 2; j < y + h - 3; j += 3) R(x + 1, j, w - 2, 1, sh(P.shutLine));
        if (h >= 4) {
          R(x + 1, y + h - 4, w - 2, 3, sh(P.shutBot)); R(x + 1, y + h - 4, w - 2, 1, sh(P.shutTop));
          R(x + (w >> 1) - 3, y + h - 3, 6, 1, sh(P.brass));
        }
        if (h >= H) { R(x + 5, y + h - 4, 3, 3, sh(C.ink)); R(x + 6, y + h - 3, 1, 1, sh(P.brass)); }
      });
    }
    plate(R, trx(open ? 'BUKA' : 'TUTUP'), 242, 151, open ? '#2f6b4f' : '#8f3a2e');
  }

  return { draw, overlay, X0: 221, W: 115 };
})();

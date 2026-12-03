// Gedung KANTOR kota awal (x 512-640, tanah y 168), lantai bawahnya Koperasi Senja. Desain baru.
// Fasad batu kapur dengan tiang-tiang tegak dan jendela pita kaca, mahkota atap bertingkat (rumah lift, antena),
// podium batu dengan papan nama kuningan, kanopi perunggu, dan pintu kaca ganda.
//
// Cara pakai (dipasang dari scene.js di tempat blok "Gedung kantor" yang lama):
//   Kantor.draw(ctx, fx, { kopOpen: true })   // lapisan diam, sekali gambar (sama seperti blok bangunan lain)
//   Kantor.overlay(g, open, shadeFn)          // lapisan dinamis: kerai/gerbang saat TUTUP, tanda BUKA/TUTUP (seperti drawStorefront)
//   Kantor.beacon(g, t, dark)                 // lampu merah antena berkedip
//   Kantor.WINDOWS                            // daftar jendela kantor yang bisa menyala (untuk streetlife.js)
// Hanya memakai C dan GLYPHS dari scene.js. Warna lampu memakai warna "lit" supaya ikut menyala malam hari (World.extractLights).

const Kantor = (() => {
  const X0 = 512, W = 128, GY = 168;
  const S = {   // batu dan logam
    hi: '#f1ebe0', s0: '#e0d8ca', s1: '#cfc6b8', s2: '#b3a999', s3: '#8f877b', s4: '#a39989',
    wall: '#b6ab9a', joint: '#a1978a', granite: '#625b66', graniteHi: '#7d7684',
    span: '#46586f', spanHi: '#5f7391', mull: '#2f3d52',
    bronze: '#6a4f35', bronzeD: '#4a3626', bronzeL: '#8a6a42', brass: '#c9a24e', brassL: '#e8c86a',
    green: '#2f6b4f', greenD: '#234f3b', gold: '#f1d98c', slate: '#5b6a84', slateD: '#46526b', slateL: '#74839f',
  };
  const nz = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- tata letak jendela ----------
  const BAY_X = [0, 1, 2, 3, 4].map(i => 518 + i * 24);      // 5 petak, lebar 20, tiang 4 di antaranya
  const FLOOR_Y = [0, 1, 2, 3, 4, 5].map(j => 44 + j * 13);  // 6 lantai, kaca setinggi 8
  const PANES = [];
  FLOOR_Y.forEach((y, j) => BAY_X.forEach((x0, i) => [0, 1].forEach(p => PANES.push({ n: (j * 5 + i) * 2 + p, x: x0 + 1 + p * 10, y, w: 8, h: 8, type: 'office' }))));
  const baseLit = n => nz(n, 7) > 0.74;                       // jendela yang menyala di lapisan diam
  const WINDOWS = PANES.filter(p => baseLit(p.n));
  // Jam menyala: jam kerja seperti sebelumnya, ditambah beberapa jendela lembur yang menyala sampai sekitar 22:30.
  const windowOn = (n, m) => { const a = nz(n, 17); return (m >= 420 + a * 50 && m < 1110 + a * 190) || (nz(n, 23) > 0.62 && m >= 1110 && m < 1350); };

  // ---------- teks kecil (huruf dari GLYPHS scene.js) ----------
  const glyph = ch => (typeof GLYPHS !== 'undefined' && GLYPHS[ch]) ? GLYPHS[ch].split(' ') : null;
  const textW = s => { let w = -1; for (const ch of s) { if (ch === ' ') { w += 4; continue; } const r = glyph(ch); if (r) w += r[0].length + 1; } return w; };
  function text(R, s, x, y, c) {
    for (const ch of s) {
      if (ch === ' ') { x += 3; continue; }
      const rows = glyph(ch); if (!rows) continue;
      rows.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') R(x + i, y + j, 1, 1, c); }));
      x += rows[0].length + 1;
    }
  }
  const trx = s => (typeof tr === 'function' ? tr(s) : s);

  // Jendela mati: kaca bergradasi, garis pantulan, atau kerai separuh turun. Dipakai juga oleh streetlife.js saat jendela padam.
  function paneOff(R, p, sh) {
    R(p.x, p.y, 8, 2, sh(C.glass2)); R(p.x, p.y + 2, 8, 3, sh(C.glass)); R(p.x, p.y + 5, 8, 2, sh('#435f7a')); R(p.x, p.y + 7, 8, 1, sh('#3a556f'));
        const bl = nz(p.n, 11);
        if (bl > 0.62) { const k = bl > 0.84 ? 5 : bl > 0.72 ? 4 : 2; R(p.x, p.y, 8, k, sh('#cbbfa6')); for (let r = 1; r < k; r += 2) R(p.x, p.y + r, 8, 1, sh('#b3a78e')); R(p.x, p.y + k, 8, 1, sh('#8c8168')); }   // kerai separuh turun
        else for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 8; xx++) {   // pantulan langit: garis miring menerus antarjendela
          const g = (p.x + xx + p.y + yy) % 19;
          if (g < 2 && yy < 7) R(p.x + xx, p.y + yy, 1, 1, g === 0 ? sh('#8fb4c2') : sh('#6d91a8'));
          else if ((p.x + xx + p.y + yy + 9) % 19 === 0 && yy < 7) R(p.x + xx, p.y + yy, 1, 1, sh('#5d82a0'));
        }
  }

  // ---------- lapisan diam ----------
  function draw(ctx, fx, o = {}) {
    const kopOpen = o.kopOpen !== false, lit = o.lit || baseLit;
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

    // --- badan: tiang batu dan latar spandrel ---
    R(X0, 40, W, 82, S.s1);
    BAY_X.forEach(x0 => R(x0, 40, 20, 82, S.span));
    // tiang: sorot di kiri, bayangan di kanan, sambungan batu tiap lantai
    const piers = [[X0, 6], [538, 4], [562, 4], [586, 4], [610, 4], [634, 6]];
    piers.forEach(([x, w], k) => {
      R(x, 40, w, 82, S.s1);
      if (k === 0) { R(x, 40, 1, 82, ink); R(x + 1, 40, 1, 82, S.hi); R(x + w - 1, 40, 1, 82, S.s2); }
      else if (k === 5) { R(x, 40, 1, 82, S.hi); R(x + w - 2, 40, 1, 82, S.s2); R(x + w - 1, 40, 1, 82, ink); }
      else { R(x, 40, 1, 82, S.hi); R(x + w - 1, 40, 1, 82, S.s2); }
      FLOOR_Y.forEach(y => R(x, y + 10, w, 1, S.s2));
    });

    // --- jendela pita ---
    FLOOR_Y.forEach(y => BAY_X.forEach(x0 => {
      R(x0, y - 1, 20, 10, ink);
      R(x0 + 1, y, 18, 8, S.mull);
      R(x0, y + 9, 20, 1, S.spanHi);
    }));
    PANES.forEach(p => {
      const on = lit(p.n) && baseLit(p.n);
      if (on) {
        R(p.x, p.y, 8, 2, C.litHi); R(p.x, p.y + 2, 8, 4, C.lit); R(p.x, p.y + 6, 8, 2, C.lit2);
        if (nz(p.n, 3) > 0.5) { const k = (p.n % 3); R(p.x + 2 + k, p.y + 4, 2, 2, '#5a4a48'); R(p.x + 1 + k, p.y + 6, 4, 2, '#5a4a48'); }   // orang di balik meja
        else R(p.x, p.y + 5, 8, 1, '#5a4a48');                                                                                             // meja kerja
        R(p.x + 5, p.y, 1, 1, ink);
      } else {
        paneOff(R, p, c => c);
      }
    });
    shade(X0, 40, W, 3, ink, 0.22);   // bayangan kornis di lantai teratas

    // --- sabuk batu di tengah ---
    R(510, 79, 130, 1, S.hi); R(510, 80, 130, 1, S.s1); R(510, 81, 130, 1, S.s3); R(510, 79, 1, 3, ink);
    shade(X0, 82, W, 2, ink, 0.16);

    // --- kornis dan papan nama ---
    R(510, 26, 130, 1, ink); R(510, 27, 130, 1, S.hi); R(510, 28, 130, 1, S.s0);
    R(511, 29, 129, 7, S.s1); R(510, 26, 1, 14, ink);
    R(511, 36, 129, 1, S.s2); R(511, 37, 129, 1, S.s3);
    for (let x = 512; x < 640; x += 4) { R(x, 38, 2, 2, S.s2); R(x + 2, 38, 2, 2, S.s4); }
    R(511, 40, 1, 2, S.s3);
    const nm = trx('KANTOR SENJA'), nw = textW(nm), nx = 576 - Math.floor(nw / 2);
    text(R, nm, nx + 1, 31, S.hi); text(R, nm, nx, 30, '#7d7264');                           // huruf ukir
    [nx - 10, nx + nw + 6].forEach(x => { R(x, 32, 4, 1, '#7d7264'); R(x + 1, 31, 2, 1, '#7d7264'); R(x + 1, 33, 2, 1, '#7d7264'); R(x, 33, 4, 1, S.hi); });

    // --- mahkota atap bertingkat ---
    // teras kiri-kanan
    [[532, 14], [608, 14]].forEach(([x, w]) => { R(x - 1, 19, w + 2, 8, ink); R(x, 20, w, 6, S.s1); R(x, 20, w, 1, S.hi); R(x + w - 1, 20, 1, 6, S.s2); R(x, 22, w, 1, S.s2); });
    // badan mahkota
    R(542, 10, 68, 1, ink); R(543, 11, 66, 1, S.hi); R(543, 12, 66, 1, S.s1);
    R(545, 13, 63, 14, ink); R(546, 14, 61, 12, S.slate);
    R(546, 14, 61, 1, S.slateL);
    for (let x = 547; x < 560; x++) R(x, 15, 1, 11, x % 2 ? S.slateD : S.slateL);                  // kisi-kisi kiri
    for (let x = 593; x < 606; x++) R(x, 15, 1, 11, x % 2 ? S.slateD : S.slateL);                  // kisi-kisi kanan
    R(560, 14, 2, 12, S.s1); R(591, 14, 2, 12, S.s1);                                               // tiang pembatas
    R(562, 15, 29, 10, ink);                                                                         // ruang atas berkaca
    for (let i = 0; i < 4; i++) { const x = 563 + i * 7; R(x, 16, 6, 3, C.litHi); R(x, 19, 6, 4, C.lit); R(x, 23, 6, 1, C.lit2); }
    [570, 577, 584].forEach(x => R(x, 15, 1, 10, S.mull));
    R(572, 20, 2, 3, '#5a4a48'); R(580, 20, 2, 3, '#5a4a48'); R(572, 19, 2, 1, '#5a4a48'); R(580, 19, 2, 1, '#5a4a48');
    R(546, 25, 61, 1, S.slateD);
    // antena
    R(575, 0, 2, 10, ink); R(576, 1, 1, 9, C.metal2);
    R(572, 3, 8, 1, ink); R(573, 6, 6, 1, ink); R(573, 4, 1, 1, C.metal2); R(578, 7, 1, 1, C.metal2);
    R(575, 0, 2, 2, '#8f2f2f');
    // AC atap kiri
    [[516, 17], [528, 17]].forEach(([x, y]) => {
      R(x, y, 11, 10, ink); R(x + 1, y + 1, 9, 8, C.metal2); R(x + 1, y + 1, 9, 1, '#d3d2da');
      R(x + 2, y + 2, 7, 6, C.metal3); R(x + 3, y + 3, 5, 4, C.metal); R(x + 5, y + 3, 1, 4, C.metal3); R(x + 3, y + 5, 5, 1, C.metal3);
    });
    // tangki air baja di kanan
    {
      const x = 618, y = 9;
      R(x + 1, y + 14, 2, 4, ink); R(x + 12, y + 14, 2, 4, ink); R(x, y + 16, 16, 1, ink); R(x + 3, y + 15, 1, 3, S.slateD); R(x + 11, y + 15, 1, 3, S.slateD);
      R(x, y + 2, 16, 13, ink); R(x + 2, y, 12, 2, ink); R(x + 1, y + 1, 14, 14, C.metal2); R(x + 3, y + 1, 10, 1, C.metal2);
      R(x + 1, y + 1, 3, 14, '#d3d2da'); R(x + 11, y + 1, 4, 14, C.metal); R(x + 14, y + 1, 1, 14, C.metal3);
      R(x + 1, y + 5, 14, 1, C.metal3); R(x + 1, y + 10, 14, 1, C.metal3);
      R(x + 6, y - 2, 4, 3, ink); R(x + 7, y - 1, 2, 2, C.metal2);
    }
    // parapet di atas kornis
    R(512, 25, 128, 1, S.s3);

    // --- podium batu ---
    R(510, 121, 130, 1, ink); R(510, 122, 130, 1, S.hi); R(511, 123, 129, 1, S.s0); R(511, 124, 129, 1, S.s1); R(511, 125, 129, 1, S.s3);
    R(510, 121, 1, 5, ink);
    R(X0, 126, W, 42, S.wall);
    for (let y = 126, r = 0; y < 168; y += 6, r++) { R(X0, y, W, 1, S.joint); for (let x = X0 + (r % 2 ? 7 : 2); x < 640; x += 14) R(x, y + 1, 1, 5, S.joint); }
    R(X0, 126, 1, 42, ink);
    shade(X0, 126, W, 3, ink, 0.22);
    // dasar granit
    R(X0, 165, W, 3, S.granite); R(X0, 165, W, 1, S.graniteHi);

    // tiang podium (halus, beralur)
    const ped = [[X0, 6], [536, 4], [558, 4], [590, 4], [612, 4], [634, 6]];
    ped.forEach(([x, w], k) => {
      R(x, 129, w, 36, S.s1);
      if (k === 0) { R(x, 129, 1, 36, ink); R(x + 1, 129, 1, 36, S.hi); } else { R(x, 129, 1, 36, S.hi); }
      if (k === 5) R(x + w - 1, 129, 1, 36, ink);
      R(x + w - 1 - (k === 5 ? 1 : 0), 129, 1, 36, S.s2);
      if (w === 4) R(x + 2, 131, 1, 32, S.s0);
      R(x - 1 < X0 ? x : x - 1, 128, w + (k === 0 || k === 5 ? 0 : 2), 2, S.s0); R(x - 1 < X0 ? x : x - 1, 163, w + (k === 0 || k === 5 ? 0 : 2), 2, S.s0);
    });

    // --- papan nama KOPERASI SENJA ---
    const pk = trx('KOPERASI SENJA'), pw = Math.max(72, textW(pk) + 14), px0 = 576 - (pw >> 1);
    R(px0 - 1, 127, pw + 2, 12, ink); R(px0, 128, pw, 10, S.brass); R(px0 + 1, 129, pw - 2, 8, S.green);
    R(px0, 128, pw, 1, S.brassL); R(px0 + 1, 129, pw - 2, 1, 'rgba(255,255,255,.2)'); R(px0 + 1, 136, pw - 2, 1, S.greenD);
    [[px0 + 1, 129], [px0 + pw - 2, 129], [px0 + 1, 136], [px0 + pw - 2, 136]].forEach(([x, y]) => R(x, y, 1, 1, S.brassL));
    text(R, pk, 576 - Math.floor(textW(pk) / 2), 131, S.gold);
    // lambang matahari terbenam di kiri-kanan papan
    [px0 - 9, px0 + pw + 4].forEach(x => {
      R(x, 128, 6, 10, ink); R(x + 1, 129, 4, 8, S.green);
      R(x + 1, 135, 4, 1, S.brass); R(x + 2, 133, 2, 2, S.gold); R(x + 1, 134, 4, 1, S.gold); R(x + 1, 136, 4, 1, S.greenD);
    });
    // lampu sorot papan
    [px0 + 10, px0 + pw - 11].forEach(x => { R(x, 126, 1, 2, ink); R(x - 1, 127, 3, 1, '#3a2a1e'); R(x, 128, 1, 1, C.litHi); });
    glow(576, 133, 42, 6, 0.2);

    // --- jendela toko (4 petak) ---
    const SHOP = [518, 540, 594, 616];
    SHOP.forEach((x0, k) => {
      R(x0 - 1, 163, 20, 1, S.hi); R(x0 - 1, 164, 20, 1, S.s1);
      R(x0, 140, 18, 23, ink); R(x0 + 1, 141, 16, 21, S.bronze); R(x0 + 1, 141, 16, 1, S.bronzeL);
      const gx = x0 + 2, gy = 142, gw = 14;
      R(gx, gy, gw, 19, C.lit); R(gx, gy, gw, 2, C.litHi); R(gx, gy + 14, gw, 5, C.lit2);
      R(gx, 147, gw, 1, S.bronze);                                                     // palang transom
      R(x0 + 8, gy, 2, 19, S.bronze); R(x0 + 8, gy, 1, 19, S.bronzeL);                // sekat tengah
      // lampu gantung kecil di transom
      [gx + 3, gx + 10].forEach(lx => { R(lx + 1, gy, 1, 1, ink); R(lx, gy + 1, 3, 1, '#3a5a48'); R(lx + 1, gy + 2, 1, 1, C.litHi); });
      const outer = k === 0 || k === 3;
      if (outer) {   // rak berkas di dinding belakang
        const cols = ['#8c2f2a', '#2f4a7a', '#2f6a4a', '#b8862a', '#5a3a4a'];
        R(gx, 153, gw, 1, '#6a4a2a'); for (let i = 0; i < 13; i += 2) R(gx + 1 + i, 150 + (i % 3 ? 1 : 0), 1, 3 - (i % 3 ? 1 : 0), cols[(i / 2 + k) % 5 | 0]);
        R(gx, 149, gw, 1, '#6a4a2a');
      } else {       // sangkar teller berjeruji kuningan
        R(gx + 1, 149, gw - 2, 1, S.brass); R(gx + 1, 155, gw - 2, 1, S.brass);
        for (let i = 0; i < gw - 2; i += 3) R(gx + 1 + i, 150, 1, 5, S.brass);
        R(gx + 6, 151, 2, 2, '#5a4a48'); R(gx + 5, 153, 4, 2, '#5a4a48');
      }
      R(gx, 156, gw, 1, '#a8724a'); R(gx, 157, gw, 4, '#6a4a30'); R(gx, 157, gw, 1, '#7a5638');   // meja layanan
      for (let i = 1; i < gw; i += 4) R(gx + i, 158, 1, 3, '#55391f');
      if (outer) { R(gx + 3 + (k % 2) * 4, 154, 5, 2, '#f0dfb7'); R(gx + 4 + (k % 2) * 4, 154, 3, 1, '#d9c295'); }
    });
    glow(535, 152, 24, 12, 0.07); glow(617, 152, 24, 12, 0.07);

    // --- kanopi dan pintu ---
    R(553, 139, 46, 1, ink); R(553, 140, 46, 1, S.bronzeL); R(553, 141, 46, 1, S.bronze); R(553, 142, 46, 1, S.bronzeD); R(553, 143, 46, 1, ink);
    R(553, 139, 1, 5, ink); R(598, 139, 1, 5, ink);
    R(560, 140, 1, 1, S.brass); R(591, 140, 1, 1, S.brass);
    R(561, 144, 30, 22, ink); R(562, 145, 28, 21, S.bronze); R(562, 145, 28, 1, S.bronzeL);
    [564, 577].forEach(lx => {
      R(lx, 147, 11, 17, C.lit); R(lx, 147, 11, 2, C.litHi); R(lx, 159, 11, 5, C.lit2);
      R(lx + 1, 157, 9, 2, '#a8724a'); R(lx + 1, 159, 9, 5, '#6a4a30');        // meja resepsionis di dalam
      R(lx + 2, 152, 2, 3, '#5a4a48'); R(lx + 1, 154, 4, 3, '#5a4a48');        // petugas
    });
    R(575, 147, 2, 17, S.bronze); R(575, 147, 1, 17, S.bronzeL);
    R(572, 154, 1, 6, S.brassL); R(579, 154, 1, 6, S.brassL);                   // gagang dorong
    R(564, 164, 24, 2, S.bronzeD);
    // lampu dinding kiri-kanan pintu
    [559, 591].forEach(lx => { R(lx, 146, 2, 6, ink); R(lx, 147, 2, 4, '#3a2a1e'); R(lx, 148, 2, 2, C.litHi); R(lx, 152, 2, 1, '#3a2a1e'); });
    // lampu sorot bawah kanopi
    [566, 586].forEach(x => { R(x, 144, 2, 1, C.litHi); });
    glow(576, 154, 22, 12, kopOpen ? 0.12 : 0.04); glow(559, 149, 6, 6, 0.1); glow(592, 149, 6, 6, 0.1);
    // undakan
    R(559, 166, 34, 2, S.s0); R(559, 166, 34, 1, S.hi); R(557, 168, 38, 2, S.s1); R(557, 168, 38, 1, S.s0); R(557, 170, 38, 1, S.s3);
    shade(562, 144, 28, 3, ink, 0.32);
  }

  // ---------- lapisan dinamis: kerai, gerbang, tanda BUKA/TUTUP ----------
  function overlay(g, open, sh = c => c) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const ink = C.ink;
    if (!open) {
      [518, 540, 594, 616].forEach(x0 => {             // kerai gulung di jendela
        R(x0 + 1, 141, 16, 21, ink); R(x0 + 2, 142, 14, 19, sh('#85828e'));
        for (let y = 142; y < 161; y += 3) R(x0 + 2, y, 14, 1, sh('#5d5a66'));
        R(x0 + 2, 142, 14, 1, sh('#a6a3ae')); R(x0 + 2, 159, 14, 2, sh('#3a3646')); R(x0 + 7, 157, 4, 1, ink);
      });
      // gerbang lipat di pintu
      R(563, 146, 26, 19, sh('#2b2733'));
      for (let y = 146; y < 165; y++) for (let x = 563; x < 589; x++) {
        const a = (x + y) % 6, b = (x - y + 600) % 6;
        if (a === 0 || b === 0) R(x, y, 1, 1, sh('#8d8c9a'));
      }
      R(563, 146, 26, 1, sh('#5d5a66')); R(563, 164, 26, 1, sh('#5d5a66')); R(575, 146, 2, 19, sh('#5d5a66'));
      R(574, 156, 4, 4, ink); R(575, 157, 2, 2, sh('#c9a24e')); R(575, 155, 2, 1, sh('#8d8c9a'));   // gembok
    }
    // tanda kecil di kaca pintu (kanan atas), mengikuti jam buka koperasi
    const label = open ? trx('BUKA') : trx('TUTUP'), w = textW(label) + 5, x = 576 - Math.floor(w / 2), y = 149;
    R(x, y, w, 8, ink); R(x + 1, y + 1, w - 2, 6, open ? '#2f6b4f' : '#8f3a2e'); R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.22)');
    text(R, label, x + 3, y + 2, '#fff6e2');
  }

  // ---------- lampu merah antena ----------
  function beacon(g, t, dark) {
    const on = (t % 1.6) < 0.4;
    g.fillStyle = on ? '#ff6a55' : '#8f2f2f'; g.fillRect(575, 0, 2, 2);
    if (on && dark > 0.15) { g.globalAlpha = 0.28 * Math.min(1, dark * 2); g.fillStyle = '#ff6a55'; g.fillRect(573, 0, 6, 4); g.globalAlpha = 1; }
  }

  function paneOffG(g, p, sh) { paneOff((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, p, sh); }

  return { draw, overlay, paneOff: paneOffG, beacon, WINDOWS, PANES, baseLit, windowOn, X0, W };
})();

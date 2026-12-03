// Kos di samping warung: meja resepsionis dilihat dari atas.
// Buku tamu terbuka di halaman tarif -> pilih lama menginap -> tanda tangan dengan menggeser jari ->
// uang masuk kotak bayar -> cap LUNAS -> kunci kamar 7 turun dari papan -> buku ditutup -> langsung tidur.
// Tidak ada tokoh; semua gambar dirakit dari piksel di sini, bunyinya ada di sound-v8-sfx.js (bagian "meja kos").

function createKos(shop, onLeave) {
  // ---------- tata letak ----------
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const COVER = { x: 146, y: 96, w: 348, h: 244 }, SPINE = 320, BLOCK = 174;
  const LP = { x: 152, y: 102, w: 168, h: 232 }, RP = { x: 320, y: 102, w: 168, h: 232 };
  const ROWS = [0, 1, 2, 3].map(i => ({ x: LP.x + 4, y: 148 + i * 38, w: LP.w - 8, h: 38 }));
  const SIGN = { x: 330, y: 240, w: 148, h: 84 };
  const BOX = { x: 512, y: 220, w: 116, h: 116 };
  const SLOT = { cx: BOX.x + 58, clipY: BOX.y + 34 }, COIN = { x: BOX.x + 58, y: BOX.y + 68 };
  const BELL = { x: 60, y: 308, w: 28, h: 28 }, LAMP = { x: 74, y: 148 };
  const PAD = { x: 72, y: 255 };               // tempat cap bertengger
  const STAMP_AT = { x: 410, y: 262 };         // cap LUNAS jatuh di sini
  const HOOK_Y = 30, HOOKS = [0, 1, 2, 3, 4, 5, 6, 7].map(i => 70 + i * 72), ABSENT = [1, 4]; // kamar 2 dan 5 sedang terisi
  const KEY7 = { hook: HOOKS[6], land: { x: 580, y: 178 }, rest: 1.25 };
  // Urutan adegan kamar (detik sejak masuk): lampu padam, kamera mendekat ke jendela, waktu berjalan cepat.
  const LAMP_OFF = 1.1, ZOOM_FROM = 1.2, SLEEP_FROM = 2.1, BED_TOP = 190;
  const ROOM_WIN = { x: 310, y: 58, w: 120, h: 112 };

  const roomCanvas = document.createElement('canvas'); roomCanvas.width = 640; roomCanvas.height = 360;
  const rg = roomCanvas.getContext('2d'); rg.imageSmoothingEnabled = false;

  // ---------- perkakas kecil ----------
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => { const v = clamp(k); return v * v * (3 - 2 * v); };
  const easeOut = k => 1 - (1 - clamp(k)) ** 3;
  const easeIn = k => clamp(k) ** 2.2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const clockAt = m => { const v = Math.floor(((m % 1440) + 1440) % 1440); return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); };
  // Kotak bersudut bulat dari baris piksel, supaya tetap tajam.
  function rr(g, x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const d = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const inset = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      px(g, x + inset, y + j, w - inset * 2, 1, c);
    }
  }
  function line(g, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) px(g, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w, c);
  }
  const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
  function softGlow(g, cx, cy, rx, ry, c, a) {
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a / 6;
    for (let i = 6; i >= 1; i--) ell(g, cx, cy, Math.round(rx * i / 6), Math.round(ry * i / 6), c);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // Gambar sprite berputar dengan piksel tetap tajam; (ox, oy) = titik putar di sprite.
  function put(g, spr, x, y, a = 0, ox = spr.width / 2, oy = spr.height / 2, s = 1) {
    g.save(); g.translate(Math.round(x), Math.round(y)); if (a) g.rotate(a); if (s !== 1) g.scale(s, s);
    g.imageSmoothingEnabled = false; g.drawImage(spr, -ox, -oy); g.restore();
  }
  // Bayangan sprite: siluet hitam yang dicache, digeser sesuai tinggi benda dari meja.
  const silCache = new Map();
  function silhouette(spr) {
    let s = silCache.get(spr);
    if (!s) {
      s = document.createElement('canvas'); s.width = spr.width; s.height = spr.height;
      const c = s.getContext('2d'); c.drawImage(spr, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0a0506'; c.fillRect(0, 0, s.width, s.height);
      silCache.set(spr, s);
    }
    return s;
  }
  function putShadow(g, spr, x, y, a, ox, oy, lift, s = 1, strength = 0.32) {
    g.globalAlpha = strength * (1 - Math.min(0.6, lift * 0.045));
    put(g, silhouette(spr), x + 2 + lift * 0.9, y + 3 + lift * 1.4, a, ox, oy, s);
    g.globalAlpha = 1;
  }
  // Tulisan tangan: huruf miring sedikit, naik-turun tak beraturan, muncul bertahap sesuai k (0..1).
  function hand(g, s, x, y, c, k = 1) {
    s = tr(s);
    const n = Math.ceil([...s].length * k); let cx = x, i = 0;
    for (const ch of s) {
      if (i++ >= n) break;
      if (ch === ' ') { cx += 3; continue; }
      const rows = GLYPHS[ch].split(' '), jy = Math.round((noise(i, 3.1 + cx * 0.01) - 0.5) * 1.6);
      rows.forEach((row, j) => [...row].forEach((b, a) => { if (b === '1') px(g, cx + a + (j < 2 ? 1 : 0), y + j + jy, 1, 1, c); }));
      cx += rows[0].length + 1;
    }
  }
  // Coretan samar tanda tangan tamu sebelumnya.
  function scribble(g, x, y, w, seed, c) {
    for (let i = 0; i < w; i++) {
      if (noise(Math.floor(i / 9), seed) > 0.8) continue;
      const yy = Math.round(Math.sin(i * 0.85 + seed) * 2.2 * (0.5 + noise(Math.floor(i / 5), seed))) + Math.round(Math.sin(i * 0.23 + seed * 2) * 2);
      px(g, x + i, y + yy, 1, 1, c);
    }
  }
  const dashRect = (g, r, c, on = 3, off = 3) => {
    for (let x = r.x; x < r.x + r.w; x += on + off) { px(g, x, r.y, on, 1, c); px(g, x, r.y + r.h - 1, on, 1, c); }
    for (let y = r.y; y < r.y + r.h; y += on + off) { px(g, r.x, y, 1, on, c); px(g, r.x + r.w - 1, y, 1, on, c); }
  };

  // ---------- keadaan ----------
  let phase = 'desk', T = 0, t = 0, pick = 3, mouse = [320, 180], note = '', noteT = 0, fired = {};
  let plan = null, startAt = 0, wakeAt = 0, woke = false, lampLit = true, tickAt = 0, ticks = 0;
  let hoverRow = -1, markK = 1, writeK = 1, bellT = 9, lampK = 0, lampKilled = false, pl = null;
  let signing = false, last = null, len = 0, minX = 1e9, maxX = -1e9, scratchD = 0, scratchAt = 0, inkFade = 0, touched = false, ghostT = 0;
  const once = (id, at, fn) => { if (T >= at && !fired[id]) { fired[id] = true; fn(); } };
  const say = text => { note = text; noteT = 2.6; };

  // Sewa dihitung dari dasar kamar ditambah lama tidur.
  function choices() {
    const m = World.total % 1440, day = m >= 300 && m < 900, target = day ? 1020 : 360;
    return [
      { label: '2 JAM', min: 120 }, { label: '4 JAM', min: 240 }, { label: '8 JAM', min: 480 },
      { label: day ? 'SAMPAI SORE' : 'SAMPAI PAGI', min: Math.ceil((target - m + 1440) % 1440) },
    ].map(o => ({ ...o, price: kosPrice(o.min), wake: World.total + o.min }));
  }
  // Uang dipecah jadi lembaran dan koin supaya yang masuk kotak terlihat nyata.
  function payItems(price) {
    const out = []; let left = price;
    for (const v of [10000, 5000, 2000, 1000]) while (left >= v && out.length < 5) { out.push({ kind: 'bill', v }); left -= v; }
    for (const v of [500]) while (left >= v && out.length < 8) { out.push({ kind: 'coin', v }); left -= v; }
    return out;
  }

  function rent() {
    const o = choices()[pick];
    if (shop.money() < o.price) { say('UANG DI LACI KURANG ' + rp(o.price - shop.money())); sfx('deny'); return false; }
    World.beginSleep(o.wake);
    if (!shop.spend(o.price)) { World.cancelSleep(); say('UANG DI LACI KURANG'); sfx('deny'); return false; }
    plan = o; startAt = World.total;
    // Jadwal adegan bayar (detik sejak tanda tangan selesai).
    const items = payItems(o.price); let at = 0.5;
    const money = items.map((it, i) => {
      const m = { ...it, t0: at, sx: 540 + noise(i, 2) * 60, sa: (noise(i, 5) - 0.5) * 1.1 };
      at += it.kind === 'bill' ? 0.3 : 0.24; return m;
    });
    const end = money.length ? Math.max(...money.map(m => m.t0 + (m.kind === 'bill' ? 0.7 : 0.55))) : 0.6;
    const stampT0 = end + 0.3, keyT0 = stampT0 + 1.15, closeT0 = keyT0 + 1.0, fadeT0 = closeT0 + 1.4;
    pl = { money, stampT0, keyT0, closeT0, fadeT0, endT: fadeT0 + 0.95 };
    phase = 'pay'; T = 0; fired = {}; return true;
  }

  // ---------- gambar: meja, papan kunci, lampu, kotak ----------
  const deskArt = layer(640, 360, q => {
    // Kayu jati: papan melintang dengan serat dan sambungan.
    const tone = ['#2c1b16', '#35211a', '#3e281e', '#48301f', '#53392a'];
    for (let y = 0, i = 0; y < 360; y += 30, i++) {
      px(q, 0, y, 640, 30, tone[(i * 3 + 1) % 5]);
      for (let k = 0; k < 34; k++) {
        const gy = y + 2 + Math.floor(noise(k, i) * 26), gx = Math.floor(noise(i, k * 3) * 640), gl = 30 + Math.floor(noise(k, i + 9) * 170);
        alpha(q, 0.5, () => px(q, gx, gy, gl, 1, noise(k + 5, i) > 0.5 ? '#26170f' : '#5f4332'));
      }
      px(q, 0, y, 640, 1, '#1b100d'); alpha(q, 0.5, () => px(q, 0, y + 1, 640, 1, '#6a4a38'));
      const jx = 40 + Math.floor(noise(i, 77) * 560); px(q, jx, y, 1, 30, '#1b100d');
    }
    // Alas kulit hijau tua dengan jahitan.
    alpha(q, 0.38, () => rr(q, 117, 96, 420, 268, 12, '#050303'));
    rr(q, 112, 90, 416, 264, 12, '#13231f'); rr(q, 114, 92, 412, 260, 11, '#22403a');
    for (let i = 0; i < 1700; i++) { const x = 118 + noise(i, 1.7) * 404, y = 96 + noise(i, 9.1) * 252; px(q, x, y, 1, 1, i % 3 ? '#1b3630' : '#2e5248'); }
    alpha(q, 0.5, () => { px(q, 122, 94, 396, 1, '#3a6558'); px(q, 114, 100, 1, 246, '#2f5248'); });
    for (let x = 124; x < 516; x += 6) { alpha(q, 0.6, () => { px(q, x, 100, 3, 1, '#c9a95e'); px(q, x, 346, 3, 1, '#c9a95e'); }); }
    for (let y = 104; y < 344; y += 6) { alpha(q, 0.6, () => { px(q, 120, y, 1, 3, '#c9a95e'); px(q, 519, y, 1, 3, '#c9a95e'); }); }
    [[114, 92, 1, 1], [526, 92, -1, 1], [114, 352, 1, -1], [526, 352, -1, -1]].forEach(([x, y, sx, sy]) => { poly(q, [[x, y], [x + 22 * sx, y], [x, y + 22 * sy]], '#7a4a2c'); poly(q, [[x + sx, y + sy], [x + 20 * sx, y + sy], [x + sx, y + 20 * sy]], '#9a6038'); });

    // Papan kunci di tepi meja.
    px(q, 0, 0, 640, 84, '#2b1b17');
    for (let x = 0; x < 640; x += 32) {
      px(q, x, 0, 31, 70, '#47302a'); px(q, x, 0, 1, 70, '#5d3f33'); px(q, x + 31, 0, 1, 70, '#221512');
      for (let k = 0; k < 5; k++) alpha(q, 0.5, () => px(q, x + 3 + k * 5, Math.floor(noise(x, k) * 60), 1, 8 + Math.floor(noise(k, x) * 22), '#3a251f'));
    }
    px(q, 0, 0, 640, 22, '#291a16'); px(q, 0, 22, 640, 1, '#6a4a38'); alpha(q, 0.5, () => px(q, 0, 23, 640, 1, '#150c0a'));
    px(q, 0, 70, 640, 14, '#3a251d'); px(q, 0, 70, 640, 1, '#8a6246'); px(q, 0, 71, 640, 1, '#5a3d2e'); px(q, 0, 83, 640, 1, '#120a08');
    HOOKS.forEach((x, i) => {
      // pantulan cahaya kuningan di papan + angka kamar di bilah bawah + pengait
      alpha(q, 0.35, () => ell(q, x, HOOK_Y + 2, 7, 6, '#150c0a'));
      px(q, x - 2, HOOK_Y - 3, 5, 3, '#6a4a1c'); px(q, x - 1, HOOK_Y - 2, 3, 6, '#d8b45a'); px(q, x - 1, HOOK_Y - 2, 1, 6, '#fff2b8'); px(q, x - 3, HOOK_Y + 3, 7, 2, '#8a6a2a');
      px(q, x - 6, 74, 12, 7, '#1d110e'); txtC(q, String(i + 1), x, 75, '#c9a24a');
    });
    [[8, 8], [632, 8], [8, 62], [632, 62]].forEach(([x, y]) => { ell(q, x, y, 3, 3, '#1d110e'); ell(q, x, y, 2, 2, '#c9a24a'); px(q, x - 1, y, 3, 1, '#6a4a1c'); });
    for (let i = 0; i < 12; i++) { alpha(q, 0.3 * (1 - i / 12), () => px(q, 0, 84 + i, 640, 1, '#0a0504')); }

    // Lampu meja kuningan dengan kap enamel hijau (dari atas).
    alpha(q, 0.4, () => { ell(q, LAMP.x + 6, LAMP.y + 8, 24, 24, '#050303'); ell(q, 40, 202, 13, 13, '#050303'); });
    line(q, 36, 196, LAMP.x, LAMP.y, '#3a2810', 5); line(q, 36, 196, LAMP.x, LAMP.y, '#c9a24a', 3); line(q, 35, 195, LAMP.x - 1, LAMP.y - 1, '#f1d98c', 1);
    ell(q, 36, 198, 14, 14, '#1f150a'); ell(q, 36, 198, 13, 13, '#8a6a2a'); ell(q, 36, 198, 11, 11, '#c9a24a'); ell(q, 36, 198, 8, 8, '#d8b45a'); ell(q, 33, 195, 3, 3, '#fff2b8');
    ell(q, LAMP.x, LAMP.y, 23, 23, '#0f1f1a'); ell(q, LAMP.x, LAMP.y, 22, 22, '#1e4a3b'); ell(q, LAMP.x, LAMP.y, 18, 18, '#2a5e4c'); ell(q, LAMP.x, LAMP.y, 13, 13, '#357262'); ell(q, LAMP.x, LAMP.y, 8, 8, '#2a5e4c');
    alpha(q, 0.55, () => { ell(q, LAMP.x - 8, LAMP.y - 9, 7, 4, '#8fd0b8'); });
    ell(q, LAMP.x, LAMP.y, 4, 4, '#1f150a'); ell(q, LAMP.x, LAMP.y, 3, 3, '#c9a24a'); px(q, LAMP.x - 1, LAMP.y - 2, 2, 1, '#fff2b8');

    // Bantalan tinta merah dalam kaleng.
    alpha(q, 0.4, () => rr(q, 40, 240, 72, 42, 6, '#050303'));
    rr(q, 36, 234, 72, 42, 6, '#1c1c22'); rr(q, 38, 236, 68, 38, 5, '#585866'); px(q, 42, 237, 60, 1, '#8c8c9a');
    rr(q, 42, 240, 60, 30, 3, '#5a1614'); rr(q, 43, 241, 58, 28, 2, '#8a2420');
    for (let i = 0; i < 120; i++) px(q, 44 + noise(i, 4) * 54, 243 + noise(i, 8) * 22, 1, 1, i % 2 ? '#a83530' : '#6e1c19');
    alpha(q, 0.35, () => px(q, 46, 243, 40, 1, '#e0605a'));

    // Gelas pena.
    alpha(q, 0.4, () => ell(q, 594, 130, 13, 13, '#050303'));
    ell(q, 592, 126, 13, 13, '#1d110e'); ell(q, 592, 126, 12, 12, '#e4d6b4'); ell(q, 592, 126, 12, 12, '#d8c9a4'); ell(q, 592, 126, 10, 10, '#3f6b5f'); ell(q, 592, 126, 8, 8, '#120a08');
    alpha(q, 0.6, () => { ell(q, 587, 121, 4, 2, '#fff6e2'); });
    [[-0.9, -0.8, '#c9a24a'], [1, -0.5, '#1c2a5e'], [0.5, 1, '#a8322a'], [-1, 0.6, '#14131a'], [0.1, -1, '#3f6b5f']].forEach(([dx, dy, c]) => { const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n; line(q, 592 + ux * 3, 126 + uy * 3, 592 + ux * 16, 126 + uy * 16, '#0a0a0c', 3); line(q, 592 + ux * 3, 126 + uy * 3, 592 + ux * 15, 126 + uy * 15, c, 1); px(q, 592 + ux * 15 - 1, 126 + uy * 15 - 1, 2, 2, c); });

    // Kotak bayar: kayu jati lacquer, sudut kuningan, pelat bertulisan, celah lembaran dan lubang koin.
    alpha(q, 0.42, () => rr(q, BOX.x + 5, BOX.y + 7, BOX.w, BOX.h, 9, '#050303'));
    rr(q, BOX.x, BOX.y, BOX.w, BOX.h, 9, '#1a0f0b'); rr(q, BOX.x + 2, BOX.y + 2, BOX.w - 4, BOX.h - 4, 8, '#5d3a28');
    for (let k = 0; k < 14; k++) alpha(q, 0.5, () => px(q, BOX.x + 5, BOX.y + 6 + k * 8 + Math.floor(noise(k, 3) * 4), BOX.w - 10, 1, k % 2 ? '#4a2e1f' : '#7a5238'));
    alpha(q, 0.6, () => { px(q, BOX.x + 8, BOX.y + 3, BOX.w - 16, 1, '#b98558'); px(q, BOX.x + 3, BOX.y + 8, 1, BOX.h - 16, '#a8724a'); });
    alpha(q, 0.4, () => { px(q, BOX.x + 8, BOX.y + BOX.h - 4, BOX.w - 16, 1, '#20120d'); px(q, BOX.x + BOX.w - 4, BOX.y + 8, 1, BOX.h - 16, '#20120d'); });
    [[0, 0], [BOX.w - 18, 0], [0, BOX.h - 18], [BOX.w - 18, BOX.h - 18]].forEach(([dx, dy]) => { rr(q, BOX.x + dx, BOX.y + dy, 18, 18, 5, '#3a2810'); rr(q, BOX.x + dx + 1, BOX.y + dy + 1, 16, 16, 4, '#c9a24a'); px(q, BOX.x + dx + 3, BOX.y + dy + 2, 10, 1, '#f1d98c'); ell(q, BOX.x + dx + 9, BOX.y + dy + 9, 2, 2, '#6a4a1c'); px(q, BOX.x + dx + 8, BOX.y + dy + 9, 3, 1, '#2a1c10'); });
    rr(q, BOX.x + 20, BOX.y + 10, 76, 40, 4, '#3a2810'); rr(q, BOX.x + 21, BOX.y + 11, 74, 38, 3, '#d8b45a'); rr(q, BOX.x + 23, BOX.y + 13, 70, 34, 2, '#c19a44'); px(q, BOX.x + 24, BOX.y + 13, 68, 1, '#f1d98c');
    txtC(q, 'BAYAR', BOX.x + 58, BOX.y + 17, '#5a3d14'); px(q, BOX.x + 40, BOX.y + 24, 36, 1, '#8a6a2a');
    rr(q, BOX.x + 28, BOX.y + 30, 60, 7, 3, '#0e0705'); px(q, BOX.x + 30, BOX.y + 36, 56, 1, '#6a5030');
    ell(q, COIN.x, COIN.y, 11, 11, '#3a2810'); ell(q, COIN.x, COIN.y, 10, 10, '#d8b45a'); ell(q, COIN.x, COIN.y, 8, 8, '#c19a44'); ell(q, COIN.x, COIN.y, 6, 6, '#8a6a2a');
    px(q, COIN.x - 1, COIN.y - 6, 3, 13, '#0e0705'); px(q, COIN.x - 6, COIN.y - 8, 6, 1, '#fff2b8');
    rr(q, BOX.x + 26, BOX.y + 86, 64, 17, 2, '#3a2c20'); rr(q, BOX.x + 27, BOX.y + 87, 62, 15, 2, '#efe2c5'); txtC(q, 'SEWA KAMAR', BOX.x + 58, BOX.y + 92, '#6b3a2a');
    for (let i = 0; i < 8; i++) px(q, BOX.x + 30 + i * 7, BOX.y + 99, 3, 1, '#d4c4a0');
  });

  // ---------- gambar: buku tamu ----------
  // Dasar buku terbuka: sampul kulit, tumpukan halaman, lengkung di lipatan, pita merah.
  const bookBase = layer(640, 360, q => {
    rr(q, COVER.x, COVER.y, COVER.w, COVER.h, 7, '#1b0b0d'); rr(q, COVER.x + 1, COVER.y + 1, COVER.w - 2, COVER.h - 2, 6, '#5b2326');
    for (let i = 0; i < 900; i++) { const x = COVER.x + 2 + noise(i, 2.3) * (COVER.w - 4), y = COVER.y + 2 + noise(i, 6.7) * (COVER.h - 4); px(q, x, y, 1, 1, i % 2 ? '#4a1a1e' : '#6e2c2d'); }
    alpha(q, 0.6, () => { px(q, COVER.x + 6, COVER.y + 1, COVER.w - 12, 1, '#8a3a36'); px(q, COVER.x + 1, COVER.y + 6, 1, COVER.h - 12, '#7a3230'); });
    // tumpukan halaman di bawah dan di sisi
    [[LP.x - 3, LP.y + 2, 3, LP.h - 2], [RP.x + RP.w, RP.y + 2, 3, RP.h - 2]].forEach(([x, y, w, h]) => { px(q, x, y, w, h, '#bfae88'); px(q, x + (x < SPINE ? 1 : 0), y, 1, h, '#ebe0c4'); });
    for (let i = 0; i < 5; i++) { px(q, LP.x - 3, LP.y + LP.h + i, LP.w + RP.w + 6, 1, i % 2 ? '#bfae88' : '#ebe0c4'); }
    px(q, LP.x, LP.y, LP.w, LP.h, '#f2e8cf'); px(q, RP.x, RP.y, RP.w, RP.h, '#f5ecd6');
    for (let i = 0; i < 900; i++) { const x = LP.x + noise(i, 1.1) * (LP.w + RP.w), y = LP.y + noise(i, 4.4) * LP.h; alpha(q, 0.3, () => px(q, x, y, 1, 1, i % 3 ? '#d3c4a0' : '#e8dcc0')); }
    px(q, LP.x, LP.y, LP.w, 1, '#fffaf0'); px(q, RP.x, RP.y, RP.w, 1, '#fffaf0');
    for (let d = 0; d < 16; d++) { const a = 0.34 * (1 - d / 16) ** 2; alpha(q, a, () => { px(q, SPINE - 1 - d, LP.y, 1, LP.h, '#5a4a30'); px(q, SPINE + d, RP.y, 1, RP.h, '#5a4a30'); }); }
    alpha(q, 0.7, () => px(q, SPINE - 1, LP.y, 2, LP.h, '#4a3a24'));
    // pita pembatas merah dari lipatan sampai keluar buku
    px(q, SPINE - 3, 100, 7, 250, '#6a1b18'); px(q, SPINE - 2, 100, 5, 250, '#a8322a'); px(q, SPINE - 2, 100, 1, 250, '#d8574a'); px(q, SPINE + 1, 100, 1, 250, '#7a2420');
    poly(q, [[SPINE - 3, 350], [SPINE + 4, 350], [SPINE + 4, 358], [SPINE, 354], [SPINE - 3, 358]], '#a8322a');
  });
  // Sampul depan dari luar: dipakai saat buku menutup.
  const coverOuter = layer(BLOCK, COVER.h, q => {
    const W = BLOCK, H = COVER.h;
    rr(q, 0, 0, W, H, 7, '#1b0b0d'); rr(q, 1, 1, W - 2, H - 2, 6, '#5b2326');
    for (let i = 0; i < 1100; i++) px(q, 2 + noise(i, 2.3) * (W - 4), 2 + noise(i, 6.7) * (H - 4), 1, 1, i % 2 ? '#4a1a1e' : '#6e2c2d');
    px(q, 0, 0, 16, H, '#3a1315'); px(q, 14, 0, 2, H, '#1b0b0d'); alpha(q, 0.7, () => px(q, 16, 4, 1, H - 8, '#8a3a36'));
    [34, 78, 122, 166, 210].forEach(y => { px(q, 0, y, 16, 3, '#c9a24a'); px(q, 0, y, 16, 1, '#f1d98c'); });
    const cx = 16 + (W - 16) / 2, x0 = 28, x1 = W - 12, y0 = 12, y1 = H - 12;
    [[x0, y0, x1 - x0, y1 - y0, '#c9a24a'], [x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, '#8a6a2a']].forEach(([x, y, w, h, c]) => { px(q, x, y, w, 1, c); px(q, x, y + h - 1, w, 1, c); px(q, x, y, 1, h, c); px(q, x + w - 1, y, 1, h, c); });
    [[x0 + 2, y0 + 2, 1, 1], [x1 - 2, y0 + 2, -1, 1], [x0 + 2, y1 - 2, 1, -1], [x1 - 2, y1 - 2, -1, -1]].forEach(([x, y, sx, sy]) => { poly(q, [[x, y], [x + 18 * sx, y], [x, y + 18 * sy]], '#1b0b0d'); poly(q, [[x, y], [x + 16 * sx, y], [x, y + 16 * sy]], '#c9a24a'); poly(q, [[x + 2 * sx, y + 2 * sy], [x + 12 * sx, y + 2 * sy], [x + 2 * sx, y + 12 * sy]], '#e8c872'); });
    // lambang matahari terbenam, plat nama
    ell(q, cx, 150, 24, 24, '#1b0b0d'); ell(q, cx, 150, 23, 23, '#7a2e28');
    q.save(); q.beginPath(); q.rect(0, 0, W, 156); q.clip(); ell(q, cx, 156, 20, 20, '#d8574a'); ell(q, cx, 156, 14, 14, '#e8a05a'); ell(q, cx, 156, 8, 8, '#f6d28a'); q.restore();
    for (let i = 0; i < 4; i++) px(q, cx - 22 + i * 2, 158 + i * 4, 44 - i * 4, 1, '#c9a24a');
    rr(q, cx - 54, 52, 108, 54, 4, '#1b0b0d'); rr(q, cx - 53, 53, 106, 52, 3, '#c9a24a'); rr(q, cx - 51, 55, 102, 48, 2, '#2a1214');
    txtC(q, 'BUKU TAMU', cx, 64, '#e8c872', 2); px(q, cx - 36, 82, 72, 1, '#8a6a2a'); txtC(q, 'KOS SENJA', cx, 88, '#c9a24a');
    px(q, cx - 36, 94, 72, 1, '#8a6a2a');
    for (let i = 0; i < 3; i++) { px(q, cx - 20 + i * 14, 98, 6, 1, '#c9a24a'); }
  });

  // ---------- sprite benda ----------
  const keyCache = {};
  const keySprite = n => keyCache[n] || (keyCache[n] = layer(22, 52, q => {
    px(q, 9, 24, 5, 26, '#2a1c10'); px(q, 10, 24, 3, 25, '#c9a24a'); px(q, 10, 24, 1, 25, '#f1d98c');
    px(q, 13, 37, 3, 4, '#2a1c10'); px(q, 12, 38, 3, 2, '#c9a24a'); px(q, 13, 44, 3, 4, '#2a1c10'); px(q, 12, 45, 3, 2, '#c9a24a');
    rr(q, 2, 8, 18, 24, 5, '#2a1810'); rr(q, 3, 9, 16, 22, 4, '#9a6a45'); px(q, 6, 10, 10, 1, '#d2a074');
    rr(q, 6, 15, 10, 13, 2, '#2a1810'); px(q, 7, 16, 8, 11, '#f0e2c0'); txtC(q, String(n), 11, 19, '#5c2f28');
    ell(q, 11, 12, 1, 1, '#2a1810');
    ell(q, 11, 4, 4, 4, '#2a1c10'); ell(q, 11, 4, 3, 3, '#d8b45a'); ell(q, 11, 4, 1, 1, '#2a1c10'); px(q, 9, 2, 2, 1, '#fff2b8'); px(q, 11, 7, 1, 3, '#6a4a1c');
  }));
  // Uang memakai gambar yang sama dengan kasir Toko Makmur (kNoteSprite / kCoinSprite di kasir.js).
  const billSprite = v => kNoteSprite(v), coinSprite = v => kCoinSprite(v);
  const stampSprite = layer(36, 36, q => {
    ell(q, 18, 18, 17, 17, '#1b100a'); ell(q, 18, 18, 16, 16, '#6a4430'); ell(q, 18, 18, 13, 13, '#8f5f40'); ell(q, 18, 18, 10, 10, '#a8764f'); ell(q, 18, 18, 7, 7, '#8f5f40');
    alpha(q, 0.5, () => { ell(q, 12, 11, 7, 3, '#e0b080'); }); ell(q, 18, 18, 5, 5, '#6a4a1c'); ell(q, 18, 18, 4, 4, '#d8b45a'); ell(q, 17, 17, 2, 2, '#fff2b8');
  });
  const penSprite = layer(62, 10, q => {
    poly(q, [[0, 5], [10, 1], [10, 9]], '#2a1c10'); poly(q, [[2, 5], [10, 3], [10, 7]], '#e8c872'); px(q, 2, 5, 7, 1, '#7a5a22');
    px(q, 10, 2, 11, 6, '#14131a'); px(q, 10, 2, 11, 1, '#4a4a58'); px(q, 21, 1, 2, 8, '#c9a24a'); px(q, 21, 1, 2, 1, '#fff2b8');
    px(q, 23, 1, 34, 8, '#0c1440'); px(q, 23, 1, 34, 2, '#2f4aa6'); px(q, 23, 3, 30, 1, '#5a78d8'); px(q, 23, 7, 34, 2, '#070b26');
    px(q, 34, 0, 20, 1, '#c9a24a'); px(q, 34, 0, 1, 3, '#c9a24a'); px(q, 57, 2, 3, 6, '#c9a24a'); px(q, 57, 2, 3, 1, '#fff2b8');
  });
  // Cap LUNAS: huruf besar dalam bingkai ganda, tinta tidak rata, sedikit miring.
  const imprint = (() => {
    const flat = layer(104, 44, q => {
      const c = '#b0302a';
      const frame = (x, y, w, h, th) => { for (let i = 0; i < th; i++) { px(q, x + i + 1, y + i, w - i * 2 - 2, 1, c); px(q, x + i + 1, y + h - 1 - i, w - i * 2 - 2, 1, c); px(q, x + i, y + i + 1, 1, h - i * 2 - 2, c); px(q, x + w - 1 - i, y + i + 1, 1, h - i * 2 - 2, c); } };
      frame(2, 2, 100, 40, 2); frame(7, 7, 90, 30, 1);
      txtC(q, 'LUNAS', 52, 11, c, 4); px(q, 14, 33, 76, 1, c);
      const d = q.getImageData(0, 0, 104, 44);
      for (let y = 0; y < 44; y++) for (let x = 0; x < 104; x++) {
        const i = (y * 104 + x) * 4 + 3;
        if (d.data[i] && noise(x * 1.31, y * 1.77) > 0.87) d.data[i] = 0;
        else if (d.data[i]) d.data[i] = noise(x * 0.7, y * 0.9) > 0.5 ? 235 : 190;
      }
      q.putImageData(d, 0, 0);
    });
    return { flat };
  })();
  // Miringkan cap per kolom (geser vertikal) supaya piksel tetap tajam.
  const stampMark = layer(104, 56, q => {
    for (let x = 0; x < 104; x++) q.drawImage(imprint.flat, x, 0, 1, 44, x, 6 + Math.round((52 - x) * -0.11), 1, 44);
  });

  // ---------- tinta tanda tangan ----------
  const inkCv = layer(SIGN.w, SIGN.h, () => {}), ik = inkCv.getContext('2d');
  function nib(x, y, slow) {
    ik.fillStyle = noise(x * 0.37, y * 0.53) > 0.93 ? '#31489e' : '#1c2c74';
    ik.fillRect(x - 1, y + 1, 1, 1); ik.fillRect(x, y, 1, 1); ik.fillRect(x + 1, y - 1, 1, 1);
    if (slow) { ik.fillRect(x, y + 1, 1, 1); ik.fillRect(x + 1, y, 1, 1); }
  }
  function inkSeg(x0, y0, x1, y1, d) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) nib(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), d < 2.2);
  }
  const clearInk = () => { ik.clearRect(0, 0, SIGN.w, SIGN.h); len = 0; minX = 1e9; maxX = -1e9; last = null; signing = false; inkFade = 0; touched = false; };
  function penMove(x, y) {
    if (!inRect(SIGN, x, y)) { last = null; return; }
    const lx = Math.round(x - SIGN.x), ly = Math.round(y - SIGN.y);
    if (last) {
      const d = Math.hypot(lx - last[0], ly - last[1]);
      if (d > 0) {
        inkSeg(last[0], last[1], lx, ly, d); len += d; scratchD += d;
        if (scratchD >= 6 && t - scratchAt > 0.032) { sfx('penScratch', clamp(d / 9)); scratchD = 0; scratchAt = t; }
      }
    } else { inkSeg(lx, ly, lx, ly, 0); sfx('penScratch', 0.15); }
    last = [lx, ly]; minX = Math.min(minX, lx); maxX = Math.max(maxX, lx); touched = true;
  }
  const signProgress = () => clamp(Math.min(len / 110, (maxX - minX) / 44));

  // ---------- halaman buku (di-cache, digambar ulang hanya bila berubah) ----------
  const bookCv = layer(640, 360, () => {}), bk = bookCv.getContext('2d'); bk.imageSmoothingEnabled = false;
  let bookSig = '';
  function paintLeft(q) {
    const list = choices(), cx = LP.x + LP.w / 2 + 4;
    txtC(q, 'TARIF', cx, 111, '#7a1f1c', 2); txtC(q, 'KOS SENJA - KAMAR 7', cx, 129, '#9a8662');
    px(q, LP.x + 12, 140, LP.w - 22, 1, '#8a7658'); px(q, LP.x + 12, 142, LP.w - 22, 1, '#8a7658');
    ROWS.forEach((r, i) => {
      const c = list[i], on = i === pick, hot = i === hoverRow, afford = shop.money() >= c.price;
      if (hot || on) alpha(q, on ? 0.38 : 0.22, () => px(q, r.x, r.y + 1, r.w, r.h - 2, on ? '#f2d98a' : '#ffe9a6'));
      for (let x = r.x + 6; x < r.x + r.w - 6; x += 4) px(q, x, r.y + r.h - 1, 2, 1, '#cdbd9a');
      const wh = Math.floor(((c.wake % 1440) + 1440) % 1440 / 60), sun = wh >= 6 && wh < 18, ix = r.x + 22, iy = r.y + 16;
      if (sun) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; px(q, ix + Math.cos(a) * 6, iy + Math.sin(a) * 6, 1, 1, '#d98a24'); } ell(q, ix, iy, 3, 3, '#e8a030'); ell(q, ix, iy, 2, 2, '#ffd36f'); }
      else { ell(q, ix, iy, 5, 5, '#4a4f8a'); ell(q, ix + 2, iy - 1, 4, 4, on ? '#f6e8b8' : '#f2e8cf'); px(q, ix + 6, iy - 5, 1, 1, '#4a4f8a'); px(q, ix - 6, iy + 4, 1, 1, '#4a4f8a'); }
      const price = rp(c.price), pw = textW(price), px0 = r.x + r.w - 10 - pw, lw = textW(c.label);
      txt(q, c.label, r.x + 36, r.y + 9, '#4a3426'); txt(q, 'BANGUN ' + clockAt(c.wake), r.x + 36, r.y + 22, '#8a7658');
      for (let x = r.x + 36 + lw + 5; x < px0 - 4; x += 3) px(q, x, r.y + 13, 1, 1, '#b9a883');
      txt(q, price, px0, r.y + 9, afford ? '#2f6b4f' : '#a83c32');
      if (!afford) txt(q, 'KURANG', r.x + r.w - 10 - textW('KURANG'), r.y + 22, '#a83c32');
      // tanda pilihan: centang dan lingkaran tinta yang digambar pelan
      if (on) {
        const k = markK, ccx = px0 + pw / 2, ccy = r.y + 11, rx = pw / 2 + 8, ry = 10, N = 46, n = Math.floor(N * clamp(k * 1.25));
        for (let j = 0; j < n; j++) { const a = -2.2 + j / N * Math.PI * 2.15, g2 = 1 + j / N * 0.08; px(q, ccx + Math.cos(a) * rx * g2, ccy + Math.sin(a) * ry * g2, 1, 1, '#233a80'); if (j % 3 === 0) px(q, ccx + Math.cos(a) * rx * g2 + 1, ccy + Math.sin(a) * ry * g2, 1, 1, '#233a80'); }
        const tk = clamp((k - 0.5) * 2), tx = r.x + 5, ty = r.y + 17;
        if (tk > 0) { line(q, tx, ty, tx + 2, ty + 3, '#233a80'); if (tk > 0.5) line(q, tx + 2, ty + 3, tx + 8, ty - 5, '#233a80'); }
      }
    });
    txt(q, 'SEKARANG ' + World.timeText(), LP.x + 14, 308, '#9a8662');
    txt(q, 'KETUK BARIS UNTUK MEMILIH', LP.x + 14, 319, '#b5a681');
  }
  function paintRight(q) {
    const o = choices()[pick], cx = RP.x + RP.w / 2 - 2, xl = RP.x + 14, xr = RP.x + RP.w - 14;
    txtC(q, 'BUKU TAMU', cx, 111, '#7a1f1c', 2); txtC(q, 'CATATAN MASUK', cx, 129, '#9a8662');
    px(q, RP.x + 10, 140, RP.w - 22, 1, '#8a7658'); px(q, RP.x + 10, 142, RP.w - 22, 1, '#8a7658');
    // dua tamu sebelumnya, tintanya sudah pudar
    alpha(q, 0.62, () => {
      hand(q, 'KMR 3  08:10  8 JAM', xl, 148, '#5d6a9c'); scribble(q, xr - 40, 153, 38, 3.1, '#5d6a9c');
      hand(q, 'KMR 1  19:45  6 JAM', xl, 160, '#5d6a9c'); scribble(q, xr - 40, 165, 38, 7.7, '#5d6a9c');
    });
    for (let x = xl; x < xr; x += 4) { px(q, x, 168, 2, 1, '#cdbd9a'); }
    px(q, RP.x + 10, 172, RP.w - 22, 1, '#8a7658');
    const w = clamp(writeK), field = (label, val, y, k, col) => {
      txt(q, label, xl, y, '#8a7658');
      for (let x = xl + textW(label) + 4; x < xr - textW(val) - 4; x += 3) px(q, x, y + 5, 1, 1, '#c9b995');
      hand(q, val, xr - textW(val), y - 1, col, k);
    };
    field('KAMAR', '7', 178, clamp(w * 5), '#1c2c74');
    field('MASUK', clockAt(World.total), 189, clamp(w * 5 - 1), '#1c2c74');
    field('BANGUN', clockAt(o.wake), 200, clamp(w * 5 - 2), '#1c2c74');
    field('LAMA', Math.ceil(o.min / 60) + ' JAM', 211, clamp(w * 5 - 3), '#1c2c74');
    px(q, xl, 222, xr - xl, 1, '#8a7658');
    txt(q, 'BIAYA', xl, 228, '#4a3426'); const price = rp(o.price), pw = textW(price) + 1;
    hand(q, price, xr - pw, 227, '#233a80', clamp(w * 5 - 4)); if (w * 5 - 4 > 0.9) { px(q, xr - pw - 2, 236, pw + 3, 1, '#233a80'); px(q, xr - pw, 238, pw - 1, 1, '#233a80'); }
    // kotak tanda tangan
    alpha(q, 0.35, () => px(q, SIGN.x, SIGN.y, SIGN.w, SIGN.h, '#ebdfbf')); dashRect(q, SIGN, '#b9a883', 3, 3);
    hand(q, 'X', SIGN.x + 8, SIGN.y + SIGN.h - 30, '#8a7658');
    for (let x = SIGN.x + 6; x < SIGN.x + SIGN.w - 6; x += 3) px(q, x, SIGN.y + SIGN.h - 22, 1, 1, '#9a8662');
    txtC(q, 'TANDA TANGAN', SIGN.x + SIGN.w / 2, SIGN.y + SIGN.h - 17, '#9a8662');
  }
  function paintBook() {
    const sig = [pick, hoverRow, Math.round(markK * 40), Math.round(writeK * 40), Math.floor(World.total), shop.money()].join();
    if (sig === bookSig) return; bookSig = sig;
    bk.clearRect(0, 0, 640, 360); bk.drawImage(bookBase, 0, 0); paintLeft(bk); paintRight(bk);
  }

  // ---------- gambar: urutan dinamis ----------
  function drawHangingKeys(g, k7) {
    HOOKS.forEach((x, i) => {
      if (ABSENT.includes(i)) return;
      let a = Math.sin(t * 1.1 + i * 1.7) * 0.012;
      if (i === 6) { if (k7 === 'gone') return; if (k7 > 0) a += Math.sin(k7 * 40) * 0.16 * Math.min(1, k7 / 0.15); }
      const spr = keySprite(i + 1);
      alpha(g, 0.3, () => put(g, silhouette(spr), x + 3, HOOK_Y + 2, a, 11, 4));
      put(g, spr, x, HOOK_Y, a, 11, 4);
    });
  }
  function keyPose(k) {
    const { hook, land, rest } = KEY7, JIG = 0.32, FALL = 0.5;
    if (k < JIG) return { x: hook, y: HOOK_Y, a: Math.sin(k * 40) * 0.16 * Math.min(1, k / 0.15), lift: 0, hang: true };
    const u = (k - JIG) / FALL;
    if (u < 1) {
      const e = u * u * (1.6 - 0.6 * u);
      return { x: lerp(hook, land.x, easeOut(u * 0.9 + 0.1 * u)), y: lerp(HOOK_Y, land.y, e), a: lerp(0, rest, easeOut(u)) + Math.sin(u * 5) * 0.12 * (1 - u), lift: (1 - u) * 14 };
    }
    const b = (k - JIG - FALL) / 0.2, hop = b < 1 ? Math.sin(b * Math.PI) * 6 : 0, hop2 = b >= 1 && b < 1.5 ? Math.sin((b - 1) * 2 * Math.PI) * 2 : 0;
    return { x: land.x + (b < 1 ? b * 3 : 3), y: land.y - hop - hop2, a: rest + (b < 1 ? Math.sin(b * Math.PI) * 0.1 : 0), lift: hop + hop2 };
  }
  // Cap LUNAS: diangkat dari bantalan, melayang ke halaman, menekan, lalu kembali. k = detik sejak mulai (null = diam).
  function padPose(k) {
    let x = PAD.x, y = PAD.y, h = 0;
    if (k === null || k < 0) return { x, y, h };
    const arc = u => Math.sin(u * Math.PI) * 18;
    if (k < 0.1) h = ease(k / 0.1);
    else if (k < 0.38) { const u = ease((k - 0.1) / 0.28); x = lerp(PAD.x, STAMP_AT.x, u); y = lerp(PAD.y, STAMP_AT.y, u) - arc(u); h = 1; }
    else if (k < 0.62) { x = STAMP_AT.x; y = STAMP_AT.y; h = k < 0.46 ? 1 - ease((k - 0.38) / 0.08) : 0; }
    else if (k < 0.72) { x = STAMP_AT.x; y = STAMP_AT.y; h = ease((k - 0.62) / 0.1); }
    else if (k < 1.0) { const u = ease((k - 0.72) / 0.28); x = lerp(STAMP_AT.x, PAD.x, u); y = lerp(STAMP_AT.y, PAD.y, u) - arc(u); h = 1; }
    else if (k < 1.12) h = 1 - ease((k - 1.0) / 0.12);
    return { x, y, h };
  }
  function drawPad(g, k) {
    const { x, y, h } = padPose(k), s = 1 + 0.2 * h;
    putShadow(g, stampSprite, x, y, 0, 18, 18, h * 10, s, 0.34);
    put(g, stampSprite, x, y, 0, 18, 18, s);
  }
  function drawBell(g) {
    const cx = BELL.x + 14, cy = BELL.y + 14, press = bellT < 0.12 ? 1 : 0;
    alpha(g, 0.4, () => ell(g, cx + 3, cy + 4, 15, 15, '#050303'));
    ell(g, cx, cy, 15, 15, '#1f150a'); ell(g, cx, cy, 14, 14, '#7a5a22'); ell(g, cx, cy, 12, 12, '#c9a24a'); ell(g, cx, cy, 9, 9, '#d8b45a'); ell(g, cx, cy, 6, 6, '#e8c872');
    alpha(g, 0.7, () => ell(g, cx - 6, cy - 7, 5, 2, '#fff6d0'));
    const r = press ? 2 : 3; ell(g, cx, cy + press, r + 1, r + 1, '#3a2810'); ell(g, cx, cy + press, r, r, '#a8822e'); px(g, cx - 1, cy - 1 + press, 2, 1, '#fff2b8');
    if (bellT < 0.7) { const a = 1 - bellT / 0.7; alpha(g, 0.6 * a, () => { px(g, cx - 1, cy - 20 - bellT * 10, 2, 6, '#fff2b8'); px(g, cx + 14 + bellT * 8, cy - 1, 6, 2, '#fff2b8'); px(g, cx - 20 - bellT * 8, cy - 1, 6, 2, '#fff2b8'); }); }
  }
  function drawBills(g, k) {
    if (!pl) return;
    pl.money.forEach((m, i) => {
      const e = k - m.t0; if (e < 0) return;
      if (m.kind === 'bill') {
        const FL = 0.42, SL = 0.26, y1 = SLOT.clipY + 14, spr = billSprite(m.v);
        if (e < FL) { const u = easeOut(e / FL), x = lerp(m.sx, SLOT.cx, u), y = lerp(385, y1, u) - Math.sin(u * Math.PI) * 14, a = lerp(m.sa, 0, u); putShadow(g, spr, x, y, a, 24, 12, 8 * (1 - u) + 1); put(g, spr, x, y, a, 24, 12); }
        else if (e < FL + SL) {
          const u = easeIn((e - FL) / SL), y = lerp(y1, SLOT.clipY - 13, u);
          g.save(); g.beginPath(); g.rect(0, SLOT.clipY, 640, 360 - SLOT.clipY); g.clip(); put(g, spr, SLOT.cx, y, 0, 24, 12); g.restore();
        }
      } else {
        const FL = 0.34, spr = coinSprite(m.v);
        if (e < FL) { const u = easeOut(e / FL), x = lerp(m.sx, COIN.x, u), y = lerp(385, COIN.y, u) - Math.sin(u * Math.PI) * 20; putShadow(g, spr, x, y, e * 14, spr.width / 2, spr.height / 2, 6 * (1 - u) + 1); put(g, spr, x, y, e * 14); }
        else if (e < FL + 0.2) { const u = (e - FL) / 0.2; put(g, spr, COIN.x, COIN.y, 0, spr.width / 2, spr.height / 2, 1 - u * 0.85); }
      }
    });
  }
  function drawPenCursor(g) {
    const [mx, my] = mouse, over = inRect(SIGN, mx, my), lift = signing ? 0 : over ? 7 : 12;
    const a = -0.62;
    putShadow(g, penSprite, mx, my, a, 1, 5, lift, 1, 0.3);
    put(g, penSprite, mx, my - (signing ? 0 : lift * 0.5), a, 1, 5);
  }
  function drawSignHints(g, canSign) {
    const b = { x: SIGN.x, y: SIGN.y };
    // progres: delapan titik tinta di bawah garis tanda tangan
    const p = signProgress(), n = Math.floor(p * 8 + 0.0001);
    if (touched && !imprintOn()) for (let i = 0; i < 8; i++) px(g, b.x + SIGN.w / 2 - 22 + i * 6, SIGN.y + SIGN.h - 8, 3, 3, i < n ? '#233a80' : '#d3c6a4');
    if (!touched && !pl) {
      if (canSign) {
        // contoh tanda tangan yang menulis dirinya sendiri, lengkap dengan jari
        const u = (ghostT % 3.2) / 2.4, steps = 70, m = Math.floor(clamp(u) * steps);
        for (let i = 0; i <= m; i++) {
          const v = i / steps, x = b.x + 22 + v * (SIGN.w - 54), y = b.y + 44 + Math.sin(v * 15) * 9 * (0.35 + 0.65 * Math.sin(v * 3.1)) - v * 4;
          alpha(g, 0.1 + 0.34 * (i / Math.max(1, m)), () => { px(g, x, y, 2, 1, '#4a5fa8'); px(g, x - 1, y + 1, 1, 1, '#4a5fa8'); });
          if (i === m && u < 1) { alpha(g, 0.35, () => ell(g, x, y, 5, 5, '#fff6e2')); alpha(g, 0.5, () => ell(g, x, y, 3, 3, '#6b7aa8')); }
        }
        const a2 = 0.55 + 0.35 * Math.sin(t * 4); alpha(g, a2, () => txtC(g, 'GESER JARI UNTUK TTD', b.x + SIGN.w / 2, b.y + 8, '#5d6a9c'));
      } else alpha(g, 0.9, () => txtC(g, 'UANG BELUM CUKUP', b.x + SIGN.w / 2, b.y + 8, '#a83c32'));
    }
    if (noteT > 0) {
      const a = clamp(noteT * 2), w = textW(note) + 10;
      alpha(g, a, () => { px(g, b.x + SIGN.w / 2 - w / 2, b.y + 4, w, 12, '#f6e6c4'); px(g, b.x + SIGN.w / 2 - w / 2, b.y + 15, w, 1, '#a83c32'); txtC(g, note, b.x + SIGN.w / 2, b.y + 8, '#a83c32'); });
    }
  }
  const imprintOn = () => !!pl && T >= pl.stampT0 + 0.46;
  function drawBook(g, flip, slide) {
    const closed = flip >= 0.998, off = Math.round(-85 * slide);
    if (closed) {
      alpha(g, 0.34, () => rr(g, SPINE + off + 5, COVER.y + 7, BLOCK, COVER.h, 8, '#050303'));
      g.drawImage(coverOuter, SPINE + off, COVER.y);
      alpha(g, 0.6, () => { px(g, SPINE + off + BLOCK, COVER.y + 3, 2, COVER.h - 4, '#12060a'); px(g, SPINE + off + 2, COVER.y + COVER.h, BLOCK - 2, 2, '#12060a'); });
      return;
    }
    paintBook();
    alpha(g, 0.34, () => rr(g, COVER.x + 5, COVER.y + 7, COVER.w, COVER.h, 8, '#050303'));
    g.drawImage(bookCv, SPINE, COVER.y, BLOCK, COVER.h, SPINE, COVER.y, BLOCK, COVER.h);
    // isi halaman kanan: coretan tinta, cap, petunjuk
    g.drawImage(inkCv, SIGN.x, SIGN.y);
    if (imprintOn()) { const a = clamp((T - pl.stampT0 - 0.46) / 0.1); g.globalAlpha = 0.5 + 0.5 * a; g.drawImage(stampMark, STAMP_AT.x - 52, STAMP_AT.y - 29); g.globalAlpha = 1; }
    const s = Math.cos(flip * Math.PI), lift = Math.round(Math.sin(flip * Math.PI) * 6);
    if (s > 0.02) {
      const w = BLOCK * s;
      const sh = Math.sin(flip * Math.PI);
      for (let d = 0; d < 26; d++) alpha(g, 0.3 * sh * (1 - d / 26) ** 2, () => px(g, SPINE + d, RP.y, 1, RP.h, '#0a0506'));
      alpha(g, 0.3, () => rr(g, SPINE - w - 3, COVER.y + 6 - lift, w + 3, COVER.h + lift * 2, 6, '#050303'));
      g.drawImage(bookCv, COVER.x, COVER.y, BLOCK, COVER.h, SPINE - w, COVER.y - lift, w, COVER.h + lift * 2);
      alpha(g, (1 - s) * 0.35, () => px(g, SPINE - w, COVER.y - lift, w, COVER.h + lift * 2, '#0a0506'));
    } else if (s < -0.02) {
      const w = BLOCK * -s;
      alpha(g, 0.3, () => rr(g, SPINE + 4, COVER.y + 6 - lift, w, COVER.h + lift * 2, 6, '#050303'));
      g.drawImage(coverOuter, 0, 0, BLOCK, COVER.h, SPINE, COVER.y - lift, w, COVER.h + lift * 2);
      alpha(g, (1 + s) * 0.3, () => px(g, SPINE, COVER.y - lift, w, COVER.h + lift * 2, '#0a0506'));
    }
  }

  // Cahaya: lampu meja menyala saat gelap; saat siang ada garis cahaya dari jendela yang bergerak pelan.
  const lightCv = layer(640, 360, () => {}), lc = lightCv.getContext('2d'); lc.imageSmoothingEnabled = false;
  function drawLight(g, black) {
    const dark = World.dark, rain = World.fx.rain || 0, day = (1 - dark) * (1 - rain * 0.5);
    if (day > 0.03) {
      for (let i = 0; i < 6; i++) { const x = 20 + i * 104 + Math.sin(t * 0.07 + i) * 6; alpha(g, 0.06 * day, () => poly(g, [[x, 84], [x + 34, 84], [x + 150, 360], [x + 116, 360]], '#fff0c8')); }
      for (let i = 0; i < 12; i++) { const f = (t * 0.03 + noise(i, 3)) % 1; alpha(g, 0.5 * day * Math.sin(f * Math.PI), () => px(g, 140 + noise(5, i) * 360 + f * 30, 100 + noise(i, 8) * 230 - f * 20, 1, 1, '#fffbe8')); }
    }
    const lamp = lampK;
    if (dark > 0.04 || black > 0) {
      lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, 640, 360); lc.globalAlpha = 0.62 * dark * (1 - rain * 0.15); lc.fillStyle = '#0a0820'; lc.fillRect(0, 0, 640, 360);
      lc.globalCompositeOperation = 'destination-out';
      for (let i = 1; i <= 8; i++) { lc.globalAlpha = 0.17 * lamp; ell(lc, LAMP.x + 150, LAMP.y + 110, Math.round(420 * i / 8), Math.round(300 * i / 8), '#000'); }
      lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over';
      g.drawImage(lightCv, 0, 0);
    }
    if (lamp > 0.02) {
      softGlow(g, LAMP.x + 130, LAMP.y + 100, 400, 280, '#ffb865', (0.05 + dark * 0.2) * lamp);
      softGlow(g, LAMP.x, LAMP.y, 70, 60, '#ffe0a0', (0.1 + dark * 0.25) * lamp);
    }
    for (let i = 0; i < 12; i++) { alpha(g, 0.24 * (1 - i / 12), () => { px(g, 0, i * 3, 640, 3, '#0a0812'); px(g, 0, 357 - i * 3, 640, 3, '#0a0812'); px(g, i * 3, 0, 3, 360, '#0a0812'); px(g, 637 - i * 3, 0, 3, 360, '#0a0812'); }); }
    if (black > 0) alpha(g, black, () => px(g, 0, 0, 640, 360, '#120d14'));
  }
  function drawDesk(g) {
    const intro = phase === 'desk';
    let flip, slide, k7 = 0, stampK = null, moneyK = -1;
    if (intro) { flip = 1 - ease((T - 0.45) / 0.65); slide = 1 - ease((T - 0.15) / 0.3); }
    else { const k = T - pl.closeT0; flip = ease(k / 0.7); slide = ease((k - 0.7) / 0.3); k7 = T >= pl.keyT0 ? 'gone' : 0; stampK = T - pl.stampT0; moneyK = T; }
    g.drawImage(deskArt, 0, 0);
    drawHangingKeys(g, k7);
    drawBell(g);
    drawBook(g, flip, slide);
    drawPad(g, intro ? null : stampK);
    if (!intro) {
      drawBills(g, moneyK);
      const k = T - pl.keyT0;
      if (k >= 0) { const p = keyPose(k), spr = keySprite(7); putShadow(g, spr, p.x, p.y, p.a, 11, 4, p.lift, 1, 0.34); put(g, spr, p.x, p.y, p.a, 11, 4); }
    }
    // petunjuk tanda tangan hanya saat buku terbuka; catatan (mis. uang kurang) juga muncul di sini
    const open = intro && flip < 0.05;
    if (open) drawSignHints(g, shop.money() >= choices()[pick].price);
    if (open && (inRect(SIGN, mouse[0], mouse[1]) || signing)) drawPenCursor(g);
    drawLight(g, !intro ? ease((T - pl.fadeT0 - 0.12) / 0.75) : 0);
  }

  const roomArt = layer(640, 360, q => {
    px(q, 0, 0, 640, 272, '#9fb8a8');
    for (let x = 0; x < 640; x += 20) { px(q, x, 0, 2, 272, '#92ab9b'); for (let y = 10; y < 260; y += 26) px(q, x + 10, y + (x % 40 ? 13 : 0), 2, 2, '#b4cbbb'); }
    px(q, 0, 0, 640, 10, '#6f5548'); px(q, 0, 10, 640, 2, '#4e3a33');
    px(q, 0, 258, 640, 14, '#6f5548'); px(q, 0, 258, 640, 2, '#94745f');
    for (let y = 272; y < 360; y += 12) { px(q, 0, y, 640, 12, y % 24 ? '#8a6248' : '#7c563f'); px(q, 0, y, 640, 1, '#634432'); for (let x = (y * 7) % 60; x < 640; x += 90) px(q, x, y, 1, 12, '#634432'); }
    // Pintu.
    px(q, 56, 106, 88, 166, '#3a2822'); px(q, 60, 110, 80, 162, '#a8724a');
    [[68, 118, 64, 58], [68, 186, 64, 76]].forEach(([x, y, w, h]) => { px(q, x, y, w, h, '#865a3c'); px(q, x + 2, y + 2, w - 4, h - 4, '#99684a'); });
    ell(q, 128, 192, 4, 4, '#3a2822'); ell(q, 128, 192, 3, 3, '#e8c06a');
    px(q, 90, 126, 20, 14, '#3a2822'); px(q, 91, 127, 18, 12, '#efe2c5'); txtC(q, '7', 100, 131, '#5c2f28');
    // Jendela kamar.
    const w = ROOM_WIN;
    px(q, w.x - 7, w.y - 7, w.w + 14, w.h + 14, '#3a2822'); px(q, w.x - 5, w.y - 5, w.w + 10, w.h + 10, '#efe2c5');
    q.clearRect(w.x, w.y, w.w, w.h);
    px(q, w.x + w.w / 2 - 1, w.y, 3, w.h, '#d8c7a6'); px(q, w.x, w.y + 52, w.w, 3, '#d8c7a6');
    px(q, w.x - 12, w.y + w.h + 7, w.w + 24, 5, '#6f5548');
    px(q, w.x - 20, w.y - 15, w.w + 40, 4, '#3a2822');
    for (let i = 0; i < 24; i++) { const h = 128 - Math.abs(i - 4) * 2; px(q, w.x - 18 + i, w.y - 11, 1, h, i % 4 < 2 ? '#d8574a' : '#b4473c'); px(q, w.x + w.w + 17 - i, w.y - 11, 1, h, i % 4 < 2 ? '#d8574a' : '#b4473c'); }
    // Lemari dan poster.
    px(q, 490, 96, 118, 196, '#3a2822'); px(q, 494, 100, 110, 188, '#a0704c');
    [[498, 104], [551, 104]].forEach(([x, y]) => { px(q, x, y, 49, 176, '#865a3c'); px(q, x + 3, y + 3, 43, 170, '#99684a'); });
    px(q, 542, 188, 3, 12, '#e8c06a'); px(q, 553, 188, 3, 12, '#e8c06a');
    px(q, 196, 76, 62, 44, '#3a2822'); px(q, 198, 78, 58, 40, '#e9a95f'); ell(q, 227, 112, 15, 15, '#d8574a'); px(q, 198, 112, 58, 6, '#3f5a78'); txtC(q, 'SENJA', 227, 84, '#5c2f28');
    // Meja kecil dan lampu tidur.
    px(q, 182, 214, 60, 7, '#3a2822'); px(q, 184, 215, 56, 5, '#b98a5e'); px(q, 188, 221, 48, 52, '#3a2822'); px(q, 190, 221, 44, 50, '#8a5f40');
    px(q, 192, 225, 40, 19, '#a0704c'); px(q, 192, 248, 40, 19, '#a0704c'); ell(q, 212, 234, 2, 2, '#e8c06a'); ell(q, 212, 257, 2, 2, '#e8c06a');
    px(q, 208, 190, 8, 24, '#3a2822'); px(q, 210, 190, 4, 23, '#c9a26a'); px(q, 202, 211, 20, 3, '#3a2822');
    poly(q, [[202, 168], [222, 168], [232, 192], [192, 192]], '#3a2822'); poly(q, [[204, 170], [220, 170], [229, 190], [195, 190]], '#f0d9a0');
    // Ranjang.
    px(q, 244, 196, 12, 100, '#3a2822'); px(q, 246, 198, 8, 96, '#8a5a3c'); px(q, 246, 198, 8, 2, '#b98a5e');
    px(q, 444, 226, 12, 70, '#3a2822'); px(q, 446, 228, 8, 66, '#8a5a3c'); px(q, 446, 228, 8, 2, '#b98a5e');
    px(q, 254, 268, 192, 18, '#3a2822'); px(q, 254, 270, 192, 14, '#a8724a'); px(q, 254, 270, 192, 2, '#c8966a');
    px(q, 254, 246, 192, 23, '#3a2822'); px(q, 255, 247, 190, 21, '#f1e9d8'); px(q, 255, 247, 190, 2, '#fffaf0'); px(q, 255, 264, 190, 4, '#d4c9b4');
    ell(q, 280, 240, 24, 10, '#3a2822'); ell(q, 280, 240, 22, 8, '#fff6e6'); px(q, 264, 243, 32, 2, '#dfd3bc');
  });

  function blanket(g, cover, breath) {
    const left = Math.round(402 - cover * 112), top = 232 + (cover > 0.5 ? breath : 0), right = 438;
    px(g, left - 1, top - 1, right - left + 2, 40, '#20161a');
    px(g, left, top, right - left, 38, '#c9574a');
    for (let x = left + 8; x < right; x += 16) px(g, x, top, 4, 38, '#a93f40');
    for (let y = top + 7; y < top + 38; y += 13) { g.globalAlpha = 0.5; px(g, left, y, right - left, 3, '#f0c080'); g.globalAlpha = 1; }
    px(g, left, top, right - left, 2, '#ec8a74'); px(g, left, top, 7, 38, '#f3e8d6'); px(g, left + 7, top, 1, 38, '#d4c9b4');
  }
  function dimRoom(g, a, color) {
    if (a <= 0) return;
    const w = ROOM_WIN;
    g.save(); g.beginPath(); g.rect(0, 0, 640, 360); g.rect(w.x, w.y, w.w, w.h); g.clip('evenodd');
    g.globalAlpha = a; px(g, 0, 0, 640, 360, color); g.restore(); g.globalAlpha = 1;
  }

  // Lampu tumbler di atas ranjang yang berkelip pelan.
  // Lampu tumbler menjuntai di atas jendela, dari ujung gorden ke ujung gorden.
  function fairyLights(g, glow) {
    const x0 = ROOM_WIN.x - 22, x1 = ROOM_WIN.x + ROOM_WIN.w + 22, y0 = ROOM_WIN.y - 12;
    const sag = x => y0 + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 12;
    for (let x = x0; x <= x1; x += 2) px(g, x, Math.round(sag(x)), 2, 1, '#3a2a26');
    const cols = ['#ffd38a', '#ffb6a0', '#c9e8b0', '#ffe6a8'];
    for (let i = 0; i < 9; i++) {
      const x = Math.round(x0 + 8 + i * ((x1 - x0 - 16) / 8)), y = Math.round(sag(x)) + 2, tw = 0.65 + 0.35 * Math.sin(t * 1.6 + i * 1.9), c = cols[i % 4];
      px(g, x - 1, y - 1, 3, 2, '#3a2a26');
      ell(g, x, y + 2, 2, 3, glow > 0.05 ? c : '#8a7a66');
      if (glow > 0.05) softGlow(g, x, y + 2, 12, 9, c, glow * tw * 0.55);
    }
  }
  // Pernak-pernik di ambang jendela: tanaman kecil, jam meja, dan cangkir teh yang mengepul.
  function sillDecor(g) {
    const w = ROOM_WIN, sill = w.y + w.h + 7;
    // Pot tanaman.
    rr(g, w.x + 4, sill - 11, 14, 11, 3, '#3a2822'); rr(g, w.x + 5, sill - 10, 12, 9, 2, '#c9784e'); px(g, w.x + 5, sill - 10, 12, 2, '#e09a6e');
    [[-5, -6], [0, -10], [5, -6], [-2, -3], [3, -3], [-7, -2], [7, -2]].forEach(([a, b], i) => ell(g, w.x + 11 + a, sill - 12 + b, 3, 2, i % 2 ? '#5f9a6a' : '#7fbf86'));
    // Jam meja kecil yang jarumnya ikut berputar cepat.
    const cx = w.x + w.w / 2 + 2, cy = sill - 8, m = World.total;
    rr(g, cx - 8, cy - 8, 16, 16, 5, '#3a2822'); rr(g, cx - 7, cy - 7, 14, 14, 4, '#d9b06a'); ell(g, cx, cy, 5, 5, '#fbf3e2');
    const hand = (a, len, c) => { for (let k = 0; k <= len; k++) px(g, Math.round(cx + Math.cos(a) * k), Math.round(cy + Math.sin(a) * k), 1, 1, c); };
    hand((m % 720) / 720 * Math.PI * 2 - Math.PI / 2, 3, '#2c1d1b'); hand((m % 60) / 60 * Math.PI * 2 - Math.PI / 2, 4, '#a8322a');
    px(g, cx - 6, cy + 8, 3, 1, '#3a2822'); px(g, cx + 4, cy + 8, 3, 1, '#3a2822');
    // Cangkir teh dengan uap.
    const mx = w.x + w.w - 16;
    rr(g, mx - 6, sill - 10, 12, 10, 2, '#3a2822'); rr(g, mx - 5, sill - 9, 10, 8, 2, '#f1e6d0'); px(g, mx - 5, sill - 9, 10, 2, '#8a5a3c');
    px(g, mx + 5, sill - 8, 3, 5, '#3a2822'); px(g, mx + 6, sill - 7, 1, 3, '#f1e6d0');
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.4 + i / 3) % 1;
      g.globalAlpha = 0.5 * Math.sin(k * Math.PI);
      px(g, Math.round(mx - 2 + i * 2 + Math.sin(k * 6 + i) * 2), Math.round(sill - 12 - k * 16), 1, 2, '#ffffff');
      g.globalAlpha = 1;
    }
  }
  // Jam dinding kecil di atas pintu; jarumnya berputar cepat saat tidur.
  function wallClock(g) {
    const cx = 100, cy = 76, m = World.total;
    ell(g, cx + 2, cy + 3, 16, 16, 'rgba(30,20,20,.25)');
    ell(g, cx, cy, 16, 16, '#3a2822'); ell(g, cx, cy, 14, 14, '#b98a5e'); ell(g, cx, cy, 12, 12, '#fbf3e2');
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; px(g, Math.round(cx + Math.cos(a) * 10), Math.round(cy + Math.sin(a) * 10), i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#6b5a48'); }
    const hand = (a, len, c, w) => { for (let k = 0; k <= len; k++) px(g, Math.round(cx + Math.cos(a) * k), Math.round(cy + Math.sin(a) * k), w, w, c); };
    hand((m % 720) / 720 * Math.PI * 2 - Math.PI / 2, 6, '#2c1d1b', 2);
    hand((m % 60) / 60 * Math.PI * 2 - Math.PI / 2, 9, '#a8322a', 1);
    px(g, cx - 1, cy - 1, 2, 2, '#2c1d1b');
  }
  // Cahaya dari jendela ke lantai: hangat saat siang, kebiruan saat malam; ada debu melayang.
  function windowShaft(g) {
    const w = ROOM_WIN, d = World.dark, rain = World.fx.rain || 0;
    const day = (1 - d) * (1 - rain * 0.5), night = d * (1 - rain * 0.4);
    const shape = [[w.x, w.y + w.h], [w.x + w.w, w.y + w.h], [w.x + w.w + 90, 352], [w.x - 30, 352]];
    if (day > 0.02) { g.globalAlpha = 0.11 * day; poly(g, shape, '#fff1c4'); g.globalAlpha = 1; }
    if (night > 0.02) { g.globalAlpha = 0.09 * night; poly(g, shape, '#9fb4ff'); g.globalAlpha = 1; }
    const k = Math.max(day, night * 0.6);
    for (let i = 0; i < 14; i++) {
      const f = (t * 0.03 + noise(i, 3)) % 1, x = w.x + noise(5, i) * (w.w + 40) + f * 30, y = w.y + w.h + 10 + noise(i, 8) * 150 - f * 20;
      g.globalAlpha = k * 0.5 * Math.sin(f * Math.PI); px(g, x, y, 1, 1, '#fffbe8'); g.globalAlpha = 1;
    }
  }
  function greeting() {
    const h = Math.floor((World.total % 1440) / 60);
    return h < 4 ? 'SELAMAT MALAM' : h < 11 ? 'SELAMAT PAGI' : h < 15 ? 'SELAMAT SIANG' : h < 18 ? 'SELAMAT SORE' : 'SELAMAT MALAM';
  }
  function paintRoom(q) {
    const w = ROOM_WIN;
    q.clearRect(0, 0, 640, 360);
    World.drawSky(q, w.x, w.y, w.w, w.h);
    World.drawRain(q, w.x, w.y, w.w, w.h, 0.5);
    q.drawImage(roomArt, 0, 0);
    blanket(q, 1, 0);
    wallClock(q);
    sillDecor(q);
    fairyLights(q, 0);
    World.roomLight(q, [w]);
    windowShaft(q);
    if (!lampLit) dimRoom(q, 0.48 * Math.max(0.3, World.dark), '#10102a');
    const fairy = lampLit ? 0.35 * World.dark : 0.25 + 0.75 * Math.max(0.35, World.dark);
    fairyLights(q, fairy);
    if (lampLit) { softGlow(q, 212, 190, 190, 130, '#ffb65c', 0.05 + World.dark * 0.2); softGlow(q, 212, 182, 46, 36, '#ffe0a0', 0.12 + World.dark * 0.2); }
  }
  function drawRoom(g) {
    const W = T - wakeAt;
    paintRoom(rg);
    // Kamera selalu menyorot jendela (ranjang tidak pernah terlihat), lalu pelan mendekat saat tidur
    // dan sedikit mundur saat bangun.
    const zin = ease((T - ZOOM_FROM) / 2.4), zout = woke ? 1 - ease((W - 0.6) / 2) * 0.6 : 1, z = 2.05 + 0.55 * zin * zout;
    const cw = 640 / z, ch = 360 / z, wx = ROOM_WIN.x + ROOM_WIN.w / 2;
    const sx = Math.max(0, Math.min(640 - cw, wx - cw / 2)), sy = Math.max(0, BED_TOP - ch);
    g.imageSmoothingEnabled = false;
    g.drawImage(roomCanvas, sx, sy, cw, ch, 0, 0, 640, 360);
    // Sudut layar sedikit gelap supaya terasa hangat dan tenang.
    const v = 0.18 + 0.22 * zin * zout;
    for (let i = 0; i < 14; i++) { g.globalAlpha = v * (1 - i / 14) * 0.5; px(g, 0, i * 3, 640, 3, '#0a0812'); px(g, 0, 357 - i * 3, 640, 3, '#0a0812'); px(g, i * 3, 0, 3, 360, '#0a0812'); px(g, 637 - i * 3, 0, 3, 360, '#0a0812'); }
    g.globalAlpha = 1;
    // Keterangan waktu: kapsul kecil di bawah.
    const show = woke ? 1 - ease((W - 1.6) / 0.6) : ease((T - SLEEP_FROM + 0.4) / 0.6);
    if (show > 0.01 && plan) {
      const p = Math.max(0, Math.min(1, (World.total - startAt) / Math.max(1, plan.wake - startAt)));
      g.globalAlpha = 0.62 * show; rr(g, 12, 10, 150, 38, 14, '#141020'); g.globalAlpha = show;
      const h = Math.floor((World.total % 1440) / 60), sun = h >= 6 && h < 18;
      if (sun) { ell(g, 32, 24, 5, 5, '#f2a93c'); ell(g, 32, 24, 3, 3, '#ffd36f'); } else { ell(g, 32, 24, 5, 5, '#e8e2c8'); ell(g, 34, 22, 4, 4, '#141020'); }
      txtC(g, World.timeText(), 96, 17, '#ffe2a6', 2);
      txtC(g, 'HARI ' + World.day + ' - ' + World.phase(), 96, 34, '#c9c2dc');
      px(g, 46, 43, 100, 1, '#3a3450'); px(g, 46, 43, Math.round(100 * p), 1, '#e8b64c');
      g.globalAlpha = 1;
    }
    if (woke && W > 0.9 && W < 3.6) {
      const a = Math.min(ease((W - 0.9) / 0.5), 1 - ease((W - 3.1) / 0.5)), text = greeting();
      g.globalAlpha = 0.6 * a; rr(g, 320 - (textW(text) * 2 + 40) / 2, 150, textW(text) * 2 + 40, 26, 12, '#141020');
      g.globalAlpha = a; txtC(g, text, 320, 158, '#ffe9bd', 2); g.globalAlpha = 1;
    }
    if (woke && W > 3.5) { g.globalAlpha = Math.min(1, (W - 3.5) / 0.4); px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1; }
    if (T < 0.45) { g.globalAlpha = 1 - T / 0.45; px(g, 0, 0, 640, 360, '#120d14'); g.globalAlpha = 1; }
  }

  const ready = () => phase === 'desk' && T >= 1.1;
  return {
    enter() {
      phase = 'desk'; T = 0; noteT = 0; plan = null; pl = null; woke = false; lampLit = true; lampKilled = false; fired = {};
      hoverRow = -1; markK = 0; writeK = 0; bookSig = ''; bellT = 9; ghostT = 0; clearInk(); lampK = World.dark > 0.3 ? 1 : 0;
    },
    move(x, y) {
      mouse = [x, y];
      hoverRow = ready() && !signing ? ROWS.findIndex(r => inRect(r, x, y)) : -1;
      if (signing) penMove(x, y);
    },
    busy: () => phase !== 'desk',
    penCursor: (x, y) => ready() && (signing || inRect(SIGN, x, y)),
    clickable(x, y) { return phase === 'desk' && (inRect(BACK, x, y) || (ready() && (inRect(BELL, x, y) || ROWS.some(r => inRect(r, x, y))))); },
    down(x, y) {
      mouse = [x, y];
      if (phase !== 'desk') return;
      if (inRect(BACK, x, y)) { sfx('uiTap'); onLeave(); return; }
      if (!ready()) return;
      if (inRect(BELL, x, y)) { bellT = 0; sfx('deskBell'); return; }
      const i = ROWS.findIndex(r => inRect(r, x, y));
      if (i >= 0) { if (i !== pick) { pick = i; markK = 0; writeK = 0; sfx('inkMark'); } return; }
      if (inRect(SIGN, x, y)) {
        const o = choices()[pick];
        if (shop.money() < o.price) { say('UANG DI LACI KURANG ' + rp(o.price - shop.money())); sfx('deny'); return; }
        if (inkFade > 0) clearInk();
        signing = true; last = null; scratchD = 0; penMove(x, y);
      }
    },
    up() {
      if (!signing) return;
      signing = false; last = null; scratchD = 0;
      if (len >= 110 && maxX - minX >= 44) rent();
      else if (len > 0) { say('GESER LEBIH PANJANG'); sfx('deny'); inkFade = 0.6; }
    },
    update(dt) {
      t += dt; noteT = Math.max(0, noteT - dt); bellT += dt; ghostT += dt;
      markK = Math.min(1, markK + dt * 3.2);
      lampK += ((World.dark > 0.3 && !lampKilled ? 1 : 0) - lampK) * Math.min(1, dt * 6);
      if (inkFade > 0) {
        inkFade -= dt; ik.globalCompositeOperation = 'destination-out'; ik.fillStyle = 'rgba(0,0,0,.2)'; ik.fillRect(0, 0, SIGN.w, SIGN.h); ik.globalCompositeOperation = 'source-over';
        if (inkFade <= 0) clearInk();
      }
      if (phase === 'desk') {
        T += dt;
        once('slide', 0.15, () => sfx('bookSlide')); once('open', 0.5, () => sfx('bookOpen'));
        if (T >= 0.9) writeK = Math.min(1, writeK + dt * 1.1);
        return;
      }
      if (phase === 'pay') {
        T += dt;
        pl.money.forEach((m, i) => {
          once('m' + i, m.t0, () => sfx(m.kind === 'bill' ? 'billSlide' : 'coinToss'));
          once('s' + i, m.t0 + (m.kind === 'bill' ? 0.42 : 0.34), () => sfx(m.kind === 'bill' ? 'billSlot' : 'coinSlot'));
        });
        once('lift', pl.stampT0 + 0.02, () => sfx('stampLift'));
        once('stamp', pl.stampT0 + 0.46, () => sfx('lunasStamp'));
        once('lift2', pl.stampT0 + 0.66, () => sfx('stampLift'));
        once('unhook', pl.keyT0, () => sfx('keyUnhook'));
        once('keyland', pl.keyT0 + 0.82, () => sfx('keyDrop'));
        once('flap', pl.closeT0, () => sfx('page'));
        once('shut', pl.closeT0 + 0.68, () => sfx('ledgerShut'));
        once('bslide', pl.closeT0 + 0.72, () => sfx('bookSlide'));
        once('lamp', pl.fadeT0, () => { lampKilled = true; sfx('switch'); });
        if (T >= pl.endT) {
          phase = 'room'; T = 0; fired = {}; woke = false; lampLit = true; tickAt = 0;
          wakeAt = SLEEP_FROM + Math.min(9, 4.5 + (plan.wake - startAt) / 60 * 0.45);
          sfx('kosDoor');
        }
        return;
      }
      T += dt;
      once('lamp', LAMP_OFF, () => { lampLit = false; sfx('switch'); });
      once('flow', SLEEP_FROM - 0.6, () => sfx('timeFlow'));
      if (!woke && T >= SLEEP_FROM) World.sleepTo(startAt + (plan.wake - startAt) * ease((T - SLEEP_FROM) / (wakeAt - SLEEP_FROM)));
      // Malam di luar jendela: jangkrik saat gelap dan tidak hujan.
      Sound.loop('nightBed', !woke && T > LAMP_OFF ? Math.max(0, World.dark - 0.35) * 1.6 * (1 - World.fx.rain) : 0);
      // Jam berdetak makin cepat mengikuti waktu yang dipercepat, lalu melambat lagi.
      if (!woke && T >= SLEEP_FROM) {
        const k = (T - SLEEP_FROM) / (wakeAt - SLEEP_FROM), speed = Math.sin(Math.PI * Math.min(1, k));
        tickAt -= dt * (1.2 + speed * 9);
        if (tickAt <= 0) { tickAt = 1; sfx('clockTick', ++ticks % 2); }
      }
      if (!woke && T >= wakeAt) {
        woke = true; World.endSleep(); shop.finishRenovation(); shop.persist(); Sound.loop('nightBed', 0);
        const m = World.total % 1440;
        if (m >= 300 && m < 540 && World.fx.rain < 0.5) sfx('rooster'); else sfx('wakeChime');
      }
      if (woke) {
        const W = T - wakeAt;
        if (W >= 0.5 && !fired.chime) { fired.chime = true; const m = World.total % 1440; if (m >= 300 && m < 540 && World.fx.rain < 0.5) sfx('wakeChime'); }
        if (W >= 0.8 && !fired.up) { fired.up = true; if (World.dark > 0.5) { lampLit = true; sfx('switch'); } }
        if (W >= 3.95 && !fired.out) { fired.out = true; phase = 'done'; onLeave(); }
      }
    },
    // Musik yang cocok: lobi kos, atau nina bobo saat tidur.
    area() { return phase === 'room' || phase === 'done' ? 'sleep' : 'kos'; },
    draw(g) {
      g.imageSmoothingEnabled = false;
      if (phase === 'room' || phase === 'done') { drawRoom(g); return; }
      drawDesk(g);
      if (phase === 'desk') {
        const hotBack = inRect(BACK, mouse[0], mouse[1]);
        hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack);
        txtC(g, '< KELUAR', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
        World.drawChip(g, -1, -1);
        const cash = rp(shop.money()), cw = textW(cash) + 14;
        hudPlate(g, 634 - cw, 5, cw, 13, false);
        txt(g, cash, 641 - cw, 9, '#ffe2a6');
      }
    },
  };
}

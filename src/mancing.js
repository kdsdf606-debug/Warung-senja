// Mode mancing (M1 kerangka, M2 lempar-tunggu-gigit, M3 tarik-hasil-freezer-biaya waktu, M4 syarat pancing, tampilan v2).
// Dibuka dari titik mancing di ujung dermaga Pelabuhan Ikan (src/pelabuhan.js).
// Tampilan v2: seluruh gambar mancing memakai kurva halus, gradasi, dan gerak berbasis fisika (bukan kotak piksel).
//   - Laut: gradasi, gelombang bergerak, kilau matahari / bulan, bayangan kapal, sapuan lampu mercusuar saat malam.
//   - Joran: lengkung bambu yang melentur lewat pegas (menarik ke belakang saat bar kekuatan, mencambuk saat lempar, melengkung saat ikan melawan).
//   - Ikan: bayangan ikan terlihat mendekat dari dalam air, lalu melompat keluar saat tertangkap.
//   - Antarmuka: panel kaca gelap, bar membulat, penanda bercahaya.
// Logika permainan (alur, angka, freezer, biaya waktu) sama dengan M3 dan M4; hanya gambar dan gerak yang diganti.
// Alur: idle -> power -> cast -> wait -> bite -> hooked -> fight -> result, atau reel (ditarik pulang / ikan kabur) -> idle.
// Lapisan diam digambar sekali lalu diwarnai jam (World.litStreet); laut, kapal, camar, joran, dan efek digambar tiap frame.
// Biaya waktu: tiap lemparan memajukan jam game 10 menit (World.sleepTo). Freezer dicek sebelum lempar supaya tangkapan tidak pernah hilang.
// Pancing: dibeli di Toko Alat, Pasar Besar (Part M4). Syaratnya dicek di pelabuhan lewat shop.hasPancing().

function createMancing(shop, onLeave) {
  const BACK = { x: 6, y: 5, w: 64, h: 13 };
  const HZ = 148;                                                       // garis cakrawala
  const DECK = { top: 306, bot: 360, xt0: 176, xt1: 464, xb0: 48, xb1: 592 };   // lantai ujung dermaga: sempit di depan, lebar di dekat pemain
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const eo = u => 1 - Math.pow(1 - clamp(u), 3);                        // melambat di akhir
  const eio = u => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const ebk = u => { u = clamp(u); return 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2); };   // melewati sedikit lalu kembali
  const sh = c => World.shade(c);
  const deckL = y => DECK.xt0 + (DECK.xb0 - DECK.xt0) * clamp((y - DECK.top) / (DECK.bot - DECK.top));
  const deckR = y => DECK.xt1 + (DECK.xb1 - DECK.xt1) * clamp((y - DECK.top) / (DECK.bot - DECK.top));
  const rnd = (a, b) => a + Math.random() * (b - a);

  let t = 0, T = 0, mouse = [320, 180], note = '', noteT = 0;

  // ---------- keadaan mancing (Part M2) ----------
  const WY = DECK.top - 10;                                             // batas bawah air yang kelihatan
  const depth = y => clamp((y - HZ) / (WY - HZ));                       // 0 di cakrawala, 1 dekat dermaga
  const REEL = { x: 8, y: 330, w: 94, h: 18 };                          // tombol TARIK KEMBALI (saat menunggu)
  const BAR = { x: 220, y: 326, w: 200, h: 8 };                         // bar kekuatan lempar
  const BAR_SPEED = 0.9;                                                // sapuan bar per detik
  const WAIT = { DEKAT: [2, 5], SEDANG: [3, 7], JAUH: [5, 10] };        // waktu tunggu (detik) per jarak
  const ODDS = { DEKAT: [70, 25, 5], SEDANG: [40, 45, 15], JAUH: [15, 45, 40] };   // peluang ukuran: kecil, sedang, besar
  const BITE_WINDOW = 1.2;                                              // detik untuk mengetuk saat ikan menggigit
  // ---------- tarik, hasil, freezer (Part M3) ----------
  const FISH_ID = 'ikan';                                               // bahan yang masuk freezer (sama dengan ikan di pasar)
  const PORSI = [1, 2, 3];                                              // porsi masuk freezer: kecil, sedang, besar
  const NEED = [2, 3, 4];                                               // ketukan tepat yang dibutuhkan: kecil, sedang, besar
  const FIGHT = [{ speed: 1.1, zone: 0.26 }, { speed: 1.5, zone: 0.2 }, { speed: 1.9, zone: 0.15 }];   // sapuan penanda per detik dan lebar zona hijau (bagian dari bar)
  const MAX_MISS = 2;                                                   // meleset sekian kali: ikan lepas
  const CAST_MINUTES = 10;                                              // biaya waktu game per lemparan
  const SIZE_NAME = ['IKAN KECIL', 'IKAN SEDANG', 'IKAN BESAR'];
  const FBAR = { x: 170, y: 327, w: 300, h: 10 };                       // bar tarik
  const HOOK_INTRO = 0.6;                                               // jeda KENA! sebelum bar tarik muncul
  const LEAP_TIME = 0.8;                                                // lama ikan melompat keluar air menuju kartu hasil
  const RB = { x: 548, y: 372 };                                        // pangkal joran (di luar layar, kanan bawah)
  const RT = { x: 372, y: 236 };                                        // ujung joran saat diam
  const S = { st: 'idle', tm: 0, ph: 0, p: 0, fx: 368, fy: 238, tx: 330, ty: 220, wait: 3, dist: 'DEKAT', size: 0, hits: 0, misses: 0, fp: 0, fm: 0, mph: 0, lock: 0, flash: 0, mflash: 0, got: null, ringT: 0, lx: 0, ly: 0 };
  let rings = [], drops = [], tip = [RT.x, RT.y], reelA = 0, tens = 0;
  // Pak Yusuf, pemancing pendiam di sisi kiri dermaga (src/pemancing.js).
  const yusuf = createYusuf(shop, { freezerOk: () => freezerRoom() });
  const rod = { x: RT.x, y: RT.y, vx: 0, vy: 0 };                      // ujung joran dengan pegas
  const fsh = { x: 340, y: 230, ang: 0, a: 0, alpha: 0, thrash: 0 };    // bayangan ikan di bawah air

  // Freezer harus muat tangkapan terbesar (3 porsi) sebelum boleh melempar, jadi tangkapan tidak pernah hilang diam-diam.
  function freezerRoom() {
    const have = shop.stock(FISH_ID), most = PORSI[PORSI.length - 1];
    if (have + most > stackCap(FISH_ID) + 1e-6) return false;
    return storageCanAdd(FISH_ID, have, {}).ok;
  }
  const zoneOf = p => (p < 1 / 3 ? 'DEKAT' : p < 2 / 3 ? 'SEDANG' : 'JAUH');
  const targetY = p => Math.round(272 - (272 - 178) * p);
  const say = (s2, secs = 2.4) => { note = s2; noteT = secs; };
  const setSt = st => { S.st = st; S.tm = 0; };
  const rollSize = dist => { const o = ODDS[dist], r = Math.random() * 100; return r < o[0] ? 0 : r < o[0] + o[1] ? 1 : 2; };
  const ring = (x, y, big) => rings.push({ x, y, t: 0, big: !!big });
  function splash(x, y, n, power = 1) {                                 // percikan air: tetesan dengan gravitasi
    const d = depth(y);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + rnd(-0.95, 0.95), sp = rnd(45, 120) * power * (0.55 + d * 0.65);
      drops.push({ x: x + rnd(-3, 3), y, y0: y, vx: Math.cos(a) * sp * 0.75, vy: Math.sin(a) * sp, life: 0, r: rnd(0.55, 1.25) * (0.7 + d * 0.5) });
    }
  }
  function startCast() {
    S.dist = zoneOf(S.p);
    S.tx = Math.round(rnd(300, 410)); S.ty = targetY(S.p);
    S.fx = tip[0]; S.fy = tip[1];
    World.sleepTo(World.total + CAST_MINUTES); say('+' + CAST_MINUTES + ' MENIT', 1.4);       // biaya mancing: waktu game
    setSt('cast');
  }
  function startReel(reason) { S.fx = bob().x; S.fy = bob().y; if (reason) say(reason); setSt('reel'); }
  // posisi pelampung menurut keadaan
  function bob() {
    if (S.st === 'cast') {
      const u = clamp(S.tm / 0.7), apex = 42 + 52 * S.p;
      const ax = S.fx + (S.tx - S.fx) * u, ay = S.fy + (S.ty - S.fy) * u - Math.sin(u * Math.PI) * apex;
      const w = eo(S.tm / 0.14);                                        // di awal pelampung masih mengikuti ujung joran yang mencambuk
      return { x: lerp(tip[0], ax, w), y: lerp(tip[1], ay, w) };
    }
    if (S.st === 'reel') {
      const u = eio(S.tm / 0.55), skim = Math.pow(u, 3);                // meluncur di permukaan air, baru terangkat di ujung
      return { x: S.fx + (tip[0] - S.fx) * u, y: S.fy + (tip[1] - S.fy) * u - Math.sin(skim * Math.PI) * 10 * (1 - skim) };
    }
    return { x: S.tx + bobDX(), y: S.ty + bobDY() };
  }
  // saat ikan melawan, pelampung tertarik ke arah joran dan bergoyang
  const bobDX = () => (S.st === 'fight' || S.st === 'hooked' ? 8 * tens * Math.sin(t * 7) + 10 * tens : 0);
  const bobDY = () => (S.st === 'fight' ? 3 * Math.sin(t * 11) : 0);
  // ---------- tarik (M3) ----------
  const markerPos = () => { const f = S.mph % 2; return f < 1 ? f : 2 - f; };
  const zoneHalf = () => FIGHT[S.size].zone / 2;
  function startFight() { S.fp = 0; S.fm = 0; S.mph = Math.random() * 2; S.lock = 0.25; S.flash = 0; S.mflash = 0; S.ringT = 0; setSt('fight'); }
  function tickFight(dt) {
    S.mph += dt * FIGHT[S.size].speed; S.lock = Math.max(0, S.lock - dt); S.flash = Math.max(0, S.flash - dt * 3); S.mflash = Math.max(0, S.mflash - dt * 3);
    S.ringT += dt; if (S.ringT > 0.38) { S.ringT = 0; ring(fsh.x + rnd(-4, 4), fsh.y + rnd(-2, 2)); if (Math.random() < 0.6) splash(fsh.x, fsh.y, 4, 0.7); }       // ikan memberontak di bawah pelampung
  }
  function tapFight() {
    if (S.lock > 0) return;
    S.lock = 0.18;
    if (Math.abs(markerPos() - 0.5) <= zoneHalf()) {
      S.fp++; S.flash = 1; sfx('uiTap'); ring(S.tx, S.ty, true); splash(fsh.x, fsh.y, 9, 1); rod.vy += 160; rod.vx += 40;
      if (S.fp >= NEED[S.size]) landCatch();
    } else {
      S.fm++; S.mflash = 1; sfx('deny'); rod.vy -= 120;
      if (S.fm >= MAX_MISS) { ring(S.tx, S.ty, true); splash(S.tx, S.ty, 8, 0.9); startReel('IKAN LEPAS! MELESET DUA KALI'); }
      else say('MELESET! SEKALI LAGI IKAN LEPAS', 1.6);
    }
  }
  function landCatch() {
    let n = PORSI[S.size];
    const room = Math.max(0, Math.floor(stackCap(FISH_ID) - shop.stock(FISH_ID) + 1e-6));
    if (n > room) { n = room; say('FREEZER PENUH! HANYA ' + n + ' PORSI MUAT', 3); }                   // pengaman: tidak terjadi bila cek sebelum lempar benar
    if (n > 0) shop.addStock(FISH_ID, n);
    S.got = { size: S.size, n }; S.lx = fsh.x; S.ly = fsh.y; sfx('ticket'); setSt('result');
    ring(S.lx, S.ly, true); ring(S.lx, S.ly); splash(S.lx, S.ly, 26, 1.5);
  }
  // ---------- gerak joran (pegas): ke mana ujung joran ingin pergi ----------
  function rodTarget() {
    const sw = Math.sin(t * 1.3), st = S.st;
    if (st === 'power') return [RT.x + 58 * S.p, RT.y - 66 * S.p];                                           // ditarik ke belakang dan atas, makin kuat makin jauh
    if (st === 'cast') return S.tm < 0.5 ? [RT.x - 54, RT.y + 40] : [RT.x, RT.y];                            // cambuk ke depan lalu kembali
    if (st === 'wait') { const nib = S.wait - S.tm < 0.9 && Math.floor(S.tm * 9) % 3 === 0; return [RT.x + sw * 1.5, RT.y + Math.sin(t * 0.9) * 1.5 + (nib ? 5 : 0)]; }
    if (st === 'bite') return [RT.x - 4, RT.y + 12 + Math.sin(t * 24) * 3];
    if (st === 'hooked') return S.tm < 0.28 ? [RT.x + 40, RT.y - 56] : [RT.x - 6, RT.y + 20];                // sentakan ke atas saat kail menancap
    if (st === 'fight') { const k = [0.8, 1, 1.25][S.size]; return [RT.x - 20 * k + Math.sin(t * 2.3) * 10 * k, RT.y + (40 + Math.abs(Math.sin(t * 3.1)) * 18) * k]; }
    if (st === 'reel') return [RT.x, RT.y + (1 - eo(S.tm / 0.55)) * 10];
    if (st === 'result') return [RT.x + 10, RT.y - 26];
    return [RT.x + sw * 1.5, RT.y + Math.sin(t * 0.9) * 1.5];
  }
  function updateFish(dt) {
    const st = S.st; let want = 0, gx = fsh.x, gy = fsh.y;
    if (st === 'wait') {
      const left = S.wait - S.tm, p = clamp(1 - left / 2.6), R = lerp(66, 9, Math.pow(p, 1.1));
      want = left < 2.6 ? p * 0.5 : 0; fsh.a += dt * (1.4 + p * 1.6);
      gx = S.tx + Math.cos(fsh.a) * R * 1.35; gy = S.ty + 5 + Math.sin(fsh.a) * R * 0.4;
    } else if (st === 'bite') {
      want = 0.62; fsh.a += dt * 6; gx = S.tx + Math.sin(t * 16) * 3; gy = S.ty + 5;
    } else if (st === 'hooked' || st === 'fight') {
      const R = 22 + 15 * Math.sin(t * 2.3) + S.size * 4;
      want = 0.66; fsh.a += dt * (3.6 + S.size * 1.1);
      gx = S.tx + bobDX() + Math.cos(fsh.a) * R * 1.3; gy = S.ty + 6 + Math.sin(fsh.a) * R * 0.38;
    }
    if (fsh.alpha < 0.02 && want > 0) { fsh.x = gx; fsh.y = gy; }
    fsh.alpha += (want - fsh.alpha) * Math.min(1, dt * 6);
    const k = Math.min(1, dt * (st === 'wait' ? 7 : 13)), nx = fsh.x + (gx - fsh.x) * k, ny = fsh.y + (gy - fsh.y) * k;
    if (Math.hypot(nx - fsh.x, ny - fsh.y) > 0.02) fsh.ang = Math.atan2((ny - fsh.y) / 0.4, nx - fsh.x);
    fsh.x = nx; fsh.y = ny;
  }
  let lastNib = -1, calmT = 0;
  function tick(dt) {
    S.tm += dt;
    rings.forEach(r => { r.t += dt; }); rings = rings.filter(r => r.t < 1.4);
    drops.forEach(d => { d.vy += 430 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life += dt; });
    drops = drops.filter(d => d.life < 1.1 && !(d.vy > 0 && d.y > d.y0 + 0.5));
    if (S.st === 'power') { S.ph += dt * BAR_SPEED; const f = S.ph % 2; S.p = f < 1 ? f : 2 - f; }
    else if (S.st === 'cast' && S.tm >= 0.7) { ring(S.tx, S.ty, true); splash(S.tx, S.ty, 15, 1); S.wait = rnd(WAIT[S.dist][0], WAIT[S.dist][1]); calmT = 0; lastNib = -1; setSt('wait'); }
    else if (S.st === 'wait' && S.tm >= S.wait) { S.size = rollSize(S.dist); setSt('bite'); ring(S.tx, S.ty); splash(S.tx, S.ty, 8, 0.8); }
    else if (S.st === 'bite' && S.tm >= BITE_WINDOW) { S.misses++; ring(S.tx, S.ty, true); splash(S.tx, S.ty, 6, 0.8); startReel('IKAN KABUR! KETUKANMU TERLALU LAMBAT'); }
    else if (S.st === 'hooked' && S.tm >= HOOK_INTRO) startFight();
    else if (S.st === 'fight') tickFight(dt);
    else if (S.st === 'reel' && S.tm >= 0.55) setSt('idle');
    if (S.st === 'wait') {                                                      // pelampung tersentak kecil sebelum gigitan, riak pelan saat tenang
      calmT += dt; if (calmT > 1.9) { calmT = 0; ring(S.tx, S.ty); }
      if (S.wait - S.tm < 0.9) { const k = Math.floor(S.tm * 9); if (k % 3 === 0 && k !== lastNib) { lastNib = k; ring(S.tx, S.ty); } }
    }
    // pegas joran: kaku di pangkal, lentur di ujung
    const [gx, gy] = rodTarget(), snap = S.st === 'cast' || S.st === 'hooked', k = snap ? 260 : 120, c = snap ? 16 : 11;
    rod.vx += (k * (gx - rod.x) - c * rod.vx) * dt; rod.vy += (k * (gy - rod.y) - c * rod.vy) * dt;
    rod.x += rod.vx * dt; rod.y += rod.vy * dt; tip = [rod.x, rod.y];
    const tt = S.st === 'fight' ? 0.85 + 0.3 * Math.sin(t * 17) * Math.sin(t * 3.3) : S.st === 'hooked' ? 1 : S.st === 'bite' ? 0.35 : S.st === 'reel' ? 0.25 : 0;
    tens += (tt - tens) * Math.min(1, dt * 10);
    reelA += dt * (S.st === 'fight' ? 15 : S.st === 'reel' ? 22 : S.st === 'hooked' ? 10 : 0);
    updateFish(dt);
  }
  const hov = r => inRect(r, mouse[0], mouse[1]);

  // ---------- alat gambar halus ----------
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  function smooth(q, pts) {                                               // kurva halus melewati titik tengah (kedua ujung berupa garis lurus)
    q.beginPath(); q.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; q.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    const l = pts[pts.length - 1]; q.lineTo(l[0], l[1]); q.closePath();
  }
  function softEll(g, cx, cy, rx, ry, rgb, a) {                           // bayangan lembut berbentuk elips
    g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
  }
  const TXT_SH = 'rgba(8,10,16,.55)';
  function tx(g, s, cx, y, c, z = 1) { txtC(g, s, cx + 1, y + 1, TXT_SH, z); txtC(g, s, cx, y, c, z); }
  function glass(g, x, y, w, h, r, o = {}) {                              // panel kaca gelap dengan garis tepi tipis
    const top = o.top || 'rgba(34,44,58,.80)', bot = o.bot || 'rgba(12,18,27,.84)', bd = o.bd || 'rgba(238,224,192,.30)';
    g.save(); g.shadowColor = 'rgba(0,0,0,.38)'; g.shadowBlur = 9; g.shadowOffsetY = 2;
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, top); gr.addColorStop(1, bot);
    rr(g, x, y, w, h, r); g.fillStyle = gr; g.fill(); g.restore();
    rr(g, x + 0.5, y + 0.5, w - 1, h - 1, r); g.strokeStyle = bd; g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(x + r, y + 1.5); g.lineTo(x + w - r, y + 1.5); g.stroke();
  }
  const TONES = {
    plain: { top: 'rgba(34,44,58,.80)', bot: 'rgba(12,18,27,.84)', bd: 'rgba(238,224,192,.30)', fg: '#f2e9d2' },
    warm: { top: 'rgba(88,62,30,.86)', bot: 'rgba(40,26,14,.88)', bd: 'rgba(255,214,130,.55)', fg: '#ffe3a6' },
    alert: { top: 'rgba(112,40,36,.88)', bot: 'rgba(52,18,18,.90)', bd: 'rgba(255,150,130,.60)', fg: '#ffd9cf' },
    cool: { top: 'rgba(36,70,76,.84)', bot: 'rgba(14,32,38,.88)', bd: 'rgba(160,226,222,.45)', fg: '#d6f2ee' },
    dim: { top: 'rgba(60,60,68,.70)', bot: 'rgba(30,30,36,.76)', bd: 'rgba(200,200,210,.22)', fg: '#b4b0b8' },
  };
  function chip(g, label, cx, y, tone = 'plain', a = 1) {
    const o = TONES[tone], w = Math.round(textW(label) + 22), x = Math.round(cx - w / 2);
    g.globalAlpha = a; glass(g, x, y, w, 15, 7.5, o); tx(g, label, cx, y + 5, o.fg); g.globalAlpha = 1;
  }
  function dashed(g, pts, a, dash, off) {
    g.save(); g.setLineDash(dash); g.lineDashOffset = off; g.strokeStyle = 'rgba(255,255,255,' + a + ')'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); g.restore();
  }

  // ---------- gambar diam (sekali) ----------
  const WOOD = ['#7c6650', '#74604d', '#836c57', '#6d5947', '#7a644f'];
  function paintFar(q) {
    const hg = q.createLinearGradient(0, 124, 0, HZ); hg.addColorStop(0, '#869fa9'); hg.addColorStop(1, '#a9bdc1');
    q.fillStyle = hg; smooth(q, [[-6, HZ + 1], [-6, 141], [38, 127], [92, 133], [136, 141], [172, HZ + 1]]); q.fill();
    const hg2 = q.createLinearGradient(0, 124, 0, HZ); hg2.addColorStop(0, '#9ab2ba'); hg2.addColorStop(1, '#b4c7ca');
    q.fillStyle = hg2; smooth(q, [[368, HZ + 1], [388, 143], [420, 134], [452, 138], [486, 129], [518, 138], [556, HZ + 1]]); q.fill();
    q.fillStyle = hg; smooth(q, [[396, HZ + 1], [426, 141], [462, 143], [498, 136], [534, 142], [546, HZ + 1]]); q.globalAlpha = 0.55; q.fill(); q.globalAlpha = 1;
    // mercusuar kecil di tanjung kanan
    const lx = 484, ly = 129;
    const tg = q.createLinearGradient(lx - 3, 0, lx + 3, 0); tg.addColorStop(0, '#f1ece0'); tg.addColorStop(0.6, '#d4cdbd'); tg.addColorStop(1, '#a8a190');
    q.fillStyle = tg; q.beginPath(); q.moveTo(lx - 2.6, ly); q.lineTo(lx - 1.7, ly - 17); q.lineTo(lx + 1.7, ly - 17); q.lineTo(lx + 2.6, ly); q.closePath(); q.fill();
    q.fillStyle = '#a24a3d'; q.beginPath(); q.moveTo(lx - 2.2, ly - 6.5); q.lineTo(lx - 2, ly - 9); q.lineTo(lx + 2, ly - 9); q.lineTo(lx + 2.2, ly - 6.5); q.closePath(); q.fill();
    q.fillStyle = '#3c3a40'; q.fillRect(lx - 3, ly - 18.4, 6, 1.4);
    q.fillStyle = '#ffd27a'; q.fillRect(lx - 1.6, ly - 21, 3.2, 2.6);
    q.fillStyle = '#7d3a32'; q.beginPath(); q.moveTo(lx - 2.6, ly - 21); q.lineTo(lx, ly - 24); q.lineTo(lx + 2.6, ly - 21); q.closePath(); q.fill();
  }
  function paintSea(q) {
    const gs = q.createLinearGradient(0, HZ, 0, 360);
    [[0, '#c2d5d2'], [0.035, '#a2c1c3'], [0.16, '#7ba5af'], [0.4, '#52828f'], [0.7, '#386a7b'], [1, '#2b5467']].forEach(([s, c]) => gs.addColorStop(s, c));
    q.fillStyle = gs; q.fillRect(0, HZ, 640, 360 - HZ);
    // gelombang besar yang diam: pita lembut agar laut tidak datar
    for (let n = 0; n < 34; n++) {
      const d = Math.pow(noise(n, 5), 1.4), y = HZ + 6 + d * (360 - HZ - 8), w = (36 + noise(n, 9) * 150) * (0.5 + d), x = noise(5, n) * 700 - 30;
      q.save(); q.translate(x, y); q.scale(1, (1.5 + d * 4) / w * 2);
      const gr = q.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, n % 2 ? 'rgba(220,240,240,.10)' : 'rgba(20,50,62,.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = gr; q.beginPath(); q.arc(0, 0, w / 2, 0, TAU); q.fill(); q.restore();
    }
    // sudut gelap lembut di bagian bawah
    const vg = q.createRadialGradient(320, 250, 140, 320, 250, 420); vg.addColorStop(0, 'rgba(10,28,38,0)'); vg.addColorStop(1, 'rgba(10,28,38,.30)');
    q.fillStyle = vg; q.fillRect(0, HZ, 640, 360 - HZ);
    q.fillStyle = 'rgba(236,246,244,.55)'; q.fillRect(0, HZ - 0.5, 640, 1);
  }
  function post(q, x, y, h, w) {
    const g = q.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#8d7659'); g.addColorStop(0.35, '#6a5440'); g.addColorStop(1, '#2f241c');
    q.fillStyle = g; rr(q, x - w, y - h, w * 2, h + 3, w * 0.7); q.fill();
    q.fillStyle = '#9a8266'; q.beginPath(); q.ellipse(x, y - h + 0.6, w, w * 0.38, 0, 0, TAU); q.fill();
    q.fillStyle = 'rgba(20,12,8,.4)'; q.beginPath(); q.ellipse(x, y - h + 1, w * 0.55, w * 0.2, 0, 0, TAU); q.fill();
    q.strokeStyle = 'rgba(0,0,0,.22)'; q.lineWidth = 0.6;
    for (let i = 0; i < 4; i++) { const gx = x - w * 0.5 + i * w * 0.34; q.beginPath(); q.moveTo(gx, y - h + 3); q.lineTo(gx + (i % 2 ? 0.8 : -0.6), y); q.stroke(); }
    q.strokeStyle = '#cdb98a'; q.lineWidth = 1.3;                              // tali yang melilit di dekat puncak
    for (let i = 0; i < 3; i++) { q.beginPath(); q.ellipse(x, y - h + 7 + i * 2.2, w * 0.98, w * 0.34, 0, 0, Math.PI); q.stroke(); }
    q.strokeStyle = 'rgba(90,70,40,.7)'; q.lineWidth = 0.6;
    for (let i = 0; i < 3; i++) { q.beginPath(); q.ellipse(x, y - h + 7.8 + i * 2.2, w * 0.98, w * 0.34, 0, 0, Math.PI); q.stroke(); }
  }
  function bollard(q, x, y) {
    softEll(q, x + 1, y + 2, 7, 2.2, '8,10,14', 0.4);
    const g = q.createLinearGradient(x - 4, 0, x + 4, 0); g.addColorStop(0, '#6a6c72'); g.addColorStop(0.45, '#42444a'); g.addColorStop(1, '#1d1e22');
    q.fillStyle = g; q.beginPath(); q.moveTo(x - 4, y + 1); q.lineTo(x - 3, y - 6); q.lineTo(x + 3, y - 6); q.lineTo(x + 4, y + 1); q.closePath(); q.fill();
    q.fillStyle = '#7a7c84'; q.beginPath(); q.ellipse(x, y - 6, 4.2, 1.5, 0, 0, TAU); q.fill();
    q.fillStyle = '#2a2b30'; q.beginPath(); q.ellipse(x, y - 6, 2.4, 0.8, 0, 0, TAU); q.fill();
  }
  function lantern(q, x, y) {                                               // lampion tergantung di braket besi
    q.strokeStyle = '#25262b'; q.lineWidth = 1.3; q.beginPath(); q.moveTo(x + 6, y + 6); q.quadraticCurveTo(x + 6, y - 2, x - 2, y - 2); q.stroke();
    q.lineWidth = 0.7; q.beginPath(); q.moveTo(x - 2, y - 2); q.lineTo(x - 2, y + 2); q.stroke();
    q.fillStyle = '#25262b'; q.beginPath(); q.moveTo(x - 6, y + 4); q.lineTo(x - 4, y + 1.6); q.lineTo(x, y + 1.6); q.lineTo(x + 2, y + 4); q.closePath(); q.fill();
    q.fillStyle = '#ffd27a'; rr(q, x - 5, y + 4, 6.6, 8, 1.6); q.fill();
    q.fillStyle = '#25262b'; q.fillRect(x - 5.4, y + 4, 0.8, 8); q.fillRect(x + 1.3, y + 4, 0.8, 8); q.fillRect(x - 6, y + 12, 8.6, 1.6);
  }
  function bucket(q, x, y) {
    softEll(q, x + 2, y, 12, 3, '8,10,14', 0.45);
    const g = q.createLinearGradient(x - 8, 0, x + 8, 0); g.addColorStop(0, '#7f9db4'); g.addColorStop(0.4, '#4f6c84'); g.addColorStop(1, '#2a4054');
    q.fillStyle = g; q.beginPath(); q.moveTo(x - 8.4, y - 16); q.lineTo(x - 6.4, y); q.quadraticCurveTo(x, y + 2.6, x + 6.4, y); q.lineTo(x + 8.4, y - 16); q.closePath(); q.fill();
    q.fillStyle = '#9db6c6'; q.beginPath(); q.ellipse(x, y - 16, 8.6, 2.5, 0, 0, TAU); q.fill();
    q.fillStyle = '#18242e'; q.beginPath(); q.ellipse(x, y - 15.8, 7.4, 1.9, 0, 0, TAU); q.fill();
    q.strokeStyle = 'rgba(0,0,0,.28)'; q.lineWidth = 0.8;
    [-11, -4].forEach(dy => { q.beginPath(); q.moveTo(x - 7.6 + (dy + 16) * 0.12, y + dy); q.quadraticCurveTo(x, y + dy + 1.6, x + 7.6 - (dy + 16) * 0.12, y + dy); q.stroke(); });
    q.strokeStyle = '#1f262d'; q.lineWidth = 1; q.beginPath(); q.moveTo(x - 8.4, y - 16); q.quadraticCurveTo(x, y - 29, x + 8.4, y - 16); q.stroke();
  }
  function cooler(q, x, y) {
    softEll(q, x + 14, y + 1, 20, 3.6, '8,10,14', 0.42);
    const g = q.createLinearGradient(0, y - 13, 0, y); g.addColorStop(0, '#ebe7dc'); g.addColorStop(1, '#bdb8aa');
    q.fillStyle = g; rr(q, x, y - 13, 28, 13, 1.6); q.fill();
    q.fillStyle = '#f6f3ea'; q.beginPath(); q.moveTo(x - 0.8, y - 13); q.lineTo(x + 28.8, y - 13); q.lineTo(x + 26.4, y - 17.6); q.lineTo(x + 1.6, y - 17.6); q.closePath(); q.fill();
    q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(x, y - 13.4, 28, 1.4);
    q.fillStyle = '#7b8791'; rr(q, x + 10, y - 9, 8, 2.2, 1); q.fill();
    q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(x + 1.5, y - 17, 22, 0.8);
  }
  function rope(q, x, y) {
    softEll(q, x + 1, y, 10, 2.6, '8,10,14', 0.4);
    for (let i = 0; i < 4; i++) { const rx = 8 - i * 1.7, ry = 2.8 - i * 0.55; q.strokeStyle = '#4a3a22'; q.lineWidth = 2; q.beginPath(); q.ellipse(x, y - 1.6 + i * 0.5, rx, ry, 0, 0, TAU); q.stroke(); q.strokeStyle = i % 2 ? '#c2a876' : '#b39a68'; q.lineWidth = 1.4; q.beginPath(); q.ellipse(x, y - 2 + i * 0.5, rx, ry, 0, 0, TAU); q.stroke(); }
    q.fillStyle = '#2a2a2a'; q.beginPath(); q.ellipse(x, y - 1.2, 1.8, 0.7, 0, 0, TAU); q.fill();
  }
  function paintDeck(q) {
    const top = DECK.top, bot = DECK.bot, w0 = deckR(top) - deckL(top);
    // bayangan di air depan dermaga dan di kedua sisinya
    softEll(q, 320, top - 4, w0 / 2 + 30, 7, '12,28,36', 0.55);
    softEll(q, deckL(bot) - 8, 346, 26, 16, '12,28,36', 0.35); softEll(q, deckR(bot) + 8, 346, 26, 16, '12,28,36', 0.35);
    // papan lantai: jarak antar papan membesar ke arah pemain (perspektif)
    const seams = []; let y = top, gap = 3;
    while (y < bot) { seams.push(y); y += gap; gap += 0.6; }
    seams.push(bot);
    for (let r = 0; r < seams.length - 1; r++) {
      const y0 = seams[r], y1 = seams[r + 1], x0a = deckL(y0), x1a = deckR(y0), x0b = deckL(y1), x1b = deckR(y1);
      const base = WOOD[Math.floor(noise(r, 11) * WOOD.length)], g = q.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, base); g.addColorStop(0.18, base); g.addColorStop(1, '#5d4a3a');
      q.fillStyle = g; q.beginPath(); q.moveTo(x0a, y0); q.lineTo(x1a, y0); q.lineTo(x1b, y1); q.lineTo(x0b, y1); q.closePath(); q.fill();
      q.fillStyle = 'rgba(255,238,205,.10)'; q.fillRect(x0a, y0, x1a - x0a, Math.max(0.7, (y1 - y0) * 0.14));
      // serat kayu
      q.lineWidth = 0.6;
      for (let k = 0; k < 3; k++) {
        const yy = y0 + (y1 - y0) * (0.3 + k * 0.25), xa = lerp(deckL(yy), deckR(yy), 0.04 + noise(r, k) * 0.2), xb = lerp(deckL(yy), deckR(yy), 0.7 + noise(k, r) * 0.28);
        q.strokeStyle = k % 2 ? 'rgba(255,230,190,.08)' : 'rgba(30,18,10,.16)';
        q.beginPath(); q.moveTo(xa, yy); q.bezierCurveTo(lerp(xa, xb, 0.3), yy + (noise(r, k + 3) - 0.5) * 1.2, lerp(xa, xb, 0.7), yy + (noise(k, r + 4) - 0.5) * 1.2, xb, yy); q.stroke();
      }
      if (noise(r, 21) > 0.55 && y1 - y0 > 3) { const kx = lerp(x0a, x1a, 0.15 + noise(r, 22) * 0.7), ky = (y0 + y1) / 2; q.strokeStyle = 'rgba(30,18,10,.28)'; q.lineWidth = 0.7; q.beginPath(); q.ellipse(kx, ky, 2.4 + (y1 - y0) * 0.2, 0.9 + (y1 - y0) * 0.1, 0, 0, TAU); q.stroke(); }
      // celah antar papan
      const lw = 0.8 + (y1 - top) / (bot - top) * 1.8;
      q.strokeStyle = 'rgba(14,9,6,.72)'; q.lineWidth = lw; q.beginPath(); q.moveTo(x0b - 1, y1); q.lineTo(x1b + 1, y1); q.stroke();
      if (y1 - y0 > 3.4) { [x0a + 7 + (y0 - top) * 0.1, x1a - 7 - (y0 - top) * 0.1].forEach(nx => { q.fillStyle = 'rgba(26,18,12,.65)'; q.beginPath(); q.arc(nx, (y0 + y1) / 2 + 0.4, 0.8, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,240,210,.35)'; q.fillRect(nx - 0.4, (y0 + y1) / 2 - 0.5, 0.7, 0.5); }); }
    }
    // balok tepi kiri dan kanan
    [[-1, deckL], [1, deckR]].forEach(([sg, f]) => {
      const e = sg < 0 ? 0 : 1, gg = q.createLinearGradient(f(top) - sg * 12, 0, f(top), 0); gg.addColorStop(0, '#2c2119'); gg.addColorStop(1, '#5a4636');
      q.fillStyle = gg; q.beginPath(); q.moveTo(f(top) + sg * 0, top); q.lineTo(f(top) + sg * 9, top); q.lineTo(f(bot) + sg * 16, bot); q.lineTo(f(bot), bot); q.closePath(); q.fill();
      q.strokeStyle = 'rgba(255,230,190,.22)'; q.lineWidth = 0.8; q.beginPath(); q.moveTo(f(top), top); q.lineTo(f(bot), bot); q.stroke();
    });
    // balok depan yang menjorok
    const fx0 = deckL(top) - 12, fx1 = deckR(top) + 12, bg = q.createLinearGradient(0, top - 8, 0, top + 1);
    bg.addColorStop(0, '#85705a'); bg.addColorStop(0.3, '#6c5744'); bg.addColorStop(1, '#2f241c');
    q.fillStyle = bg; rr(q, fx0, top - 8, fx1 - fx0, 8, 2.5); q.fill();
    q.fillStyle = 'rgba(255,236,200,.22)'; q.fillRect(fx0 + 3, top - 7.4, fx1 - fx0 - 6, 0.9);
    q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(fx0 + 2, top - 2.4, fx1 - fx0 - 4, 1);
    const lx = deckL(top) + 8, rx = deckR(top) - 8;
    post(q, lx, top - 1, 38, 3.4); post(q, rx, top - 1, 38, 3.4);
    lantern(q, rx - 12, top - 40);
    bollard(q, lx + 34, top + 1); bollard(q, rx - 34, top + 1);
    bucket(q, 140, 350); cooler(q, 398, 353); rope(q, 236, 354);
  }
  function paint(q) { paintFar(q); paintSea(q); paintDeck(q); }
  const base = layer(640, 360, paint);
  const lights = World.extractLights(base);

  // ---------- gerak tiap frame: laut, kapal, camar ----------
  const sha = (hex, a) => sh(hex).replace('rgb(', 'rgba(').replace(')', ',' + a + ')');
  function celestial() {                                                    // posisi matahari / bulan di layar (rumus sama dengan World.drawSky)
    const m = World.total % 1440;
    if (m >= 340 && m <= 1120) { const k = clamp((m - 345) / 765); return { x: (0.06 + k * 0.88) * 640, sun: true, a: 1, low: Math.max(0, 1 - Math.sin(k * Math.PI) * 2.4) }; }
    const tm = m >= 1100 ? m - 1100 : m + 340;
    if (tm <= 680) { const k = tm / 680; return { x: (0.08 + k * 0.84) * 640, sun: false, a: Math.min(1, k * 8, (1 - k) * 8), low: 0 }; }
    return null;
  }
  function drawWater(g) {
    const dark = World.dark, cl = World.fx.cloud, top = DECK.top;
    g.save(); g.beginPath(); g.rect(0, HZ, 640, 360 - HZ);
    g.moveTo(deckL(top) - 12, top - 8); g.lineTo(deckR(top) + 12, top - 8); g.lineTo(deckR(360) + 16, 360); g.lineTo(deckL(360) - 16, 360); g.closePath();
    g.clip('evenodd');
    // kabut tipis di cakrawala, warnanya mengikuti jam
    const hz = g.createLinearGradient(0, HZ, 0, HZ + 54); hz.addColorStop(0, sha('#eef3ea', 0.62)); hz.addColorStop(1, sha('#eef3ea', 0));
    g.fillStyle = hz; g.fillRect(0, HZ, 640, 54);
    // jalur pantulan matahari / bulan
    const cel = celestial();
    if (cel) {
      const vis = cel.a * (1 - cl * 0.8) * (cel.sun ? 1 : 0.8), warm = cel.sun ? (cel.low > 0.2 ? '255,196,128' : '255,240,200') : '214,226,255';
      softEll(g, cel.x, HZ + 8, 70, 34, warm, 0.30 * vis); softEll(g, cel.x, HZ + 70, 52, 90, warm, 0.10 * vis);
      for (let y = HZ + 2; y < WY + 46; y += 2.6) {
        const d = (y - HZ) / (WY + 46 - HZ), hw = 4 + d * 34, n = Math.floor(y * 3.1);
        const off = Math.sin(y * 0.55 + t * 1.4 + n) * hw * 0.55, w = (5 + d * 26) * (0.35 + noise(n, 3) * 0.65) * (0.6 + 0.4 * Math.sin(t * 2.2 + y));
        g.fillStyle = 'rgba(' + warm + ',' + ((0.62 - d * 0.32) * vis * (0.5 + 0.5 * noise(n, 8))) + ')'; g.fillRect(cel.x + off - w / 2, y, w, 0.9 + d * 0.9);
      }
    }
    // gelombang halus yang bergerak: garis melengkung, makin dekat makin lebar dan makin pelan
    for (let i = 0; i < 20; i++) {
      const d = Math.pow((i + 1) / 20, 1.55), y0 = HZ + 5 + d * (360 - HZ - 6), amp = 0.35 + d * 1.7, wl = 26 + d * 96, sp = 0.5 + d * 0.9;
      g.lineWidth = 0.5 + d * 1.1; g.strokeStyle = i % 3 ? 'rgba(228,244,244,' + (0.05 + d * 0.07) + ')' : 'rgba(14,42,54,' + (0.07 + d * 0.08) + ')';
      g.beginPath();
      for (let x = -10; x <= 650; x += 10) { const y = y0 + Math.sin(x / wl + t * sp + i * 1.7) * amp + Math.sin(x / (wl * 2.3) - t * sp * 0.6 + i) * amp * 0.6; if (x === -10) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
    }
    // kilau kecil yang berkedip
    for (let n = 0; n < 70; n++) {
      const d = Math.pow(noise(n, 81), 1.3), y = HZ + 4 + d * (360 - HZ - 6), x = ((noise(81, n) * 700 + t * (1 + d * 2.2)) % 700) - 30;
      const a = Math.pow(Math.max(0, Math.sin(t * 1.6 + n * 1.93)), 2) * 0.55 * (1 - dark * 0.6) * (0.5 + d * 0.5);
      if (a > 0.04) { g.fillStyle = 'rgba(246,252,250,' + a + ')'; g.fillRect(x, y, 2 + d * 5, 0.9 + d * 0.5); }
    }
    // sapuan lampu mercusuar saat gelap
    if (dark > 0.45) {
      const k = clamp((dark - 0.45) * 2), ax = 484, ay = 107, ang = Math.PI * 0.64 + Math.sin(t * 0.42) * 0.5;
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {                                             // beberapa lapis tipis agar tepi sapuan lembut
        const wd = 0.035 + i * 0.03, bg = g.createRadialGradient(ax, ay, 4, ax, ay, 320);
        bg.addColorStop(0, 'rgba(255,232,160,' + (0.07 * k) + ')'); bg.addColorStop(1, 'rgba(255,232,160,0)');
        g.fillStyle = bg; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + Math.cos(ang - wd) * 330, ay + Math.sin(ang - wd) * 330); g.lineTo(ax + Math.cos(ang + wd) * 330, ay + Math.sin(ang + wd) * 330); g.closePath(); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  const BOATS = [
    { x: 150, y: 181, L: 58, hull: '#5b6b52', stripe: '#d8d2c2', cabin: '#b8b09a', ph: 2.6 },
    { x: 472, y: 189, L: 46, hull: '#3d5666', stripe: '#c9b86a', cabin: null, ph: 4.1 },
    { x: 340, y: 163, L: 30, hull: '#6a5a46', stripe: '#d8d2c2', cabin: null, ph: 5.3 },
  ];
  function hullPath(g, L, H) {
    g.beginPath(); g.moveTo(-L / 2, -H * 1.02); g.quadraticCurveTo(-L / 2 - 1, -H * 0.4, -L / 2 + 2.5, 0);
    g.lineTo(L / 2 - L * 0.16, 0); g.quadraticCurveTo(L / 2 - 1, -H * 0.3, L / 2 + L * 0.07, -H * 1.18);
    g.quadraticCurveTo(0, -H * 0.8, -L / 2, -H * 1.02); g.closePath();
  }
  function boat(g, b) {
    const L = b.L, H = Math.max(5, L * 0.13), by = b.y + Math.sin(t * 1.25 + b.ph) * 1.1, roll = Math.sin(t * 0.9 + b.ph) * 0.014;
    // pantulan di air
    g.save(); g.translate(b.x, by + 1); g.scale(1, -0.5); g.rotate(-roll); g.globalAlpha = 0.2; hullPath(g, L, H); g.fillStyle = sh(b.hull); g.fill();
    if (b.cabin) { g.fillStyle = sh(b.cabin); g.fillRect(-L * 0.2, -H - L * 0.18, L * 0.3, L * 0.18); }
    g.restore(); g.globalAlpha = 1;
    g.save(); g.translate(b.x, by); g.rotate(roll);
    const hg = g.createLinearGradient(0, -H * 1.2, 0, 0); hg.addColorStop(0, sh(b.hull)); hg.addColorStop(1, sh('#1f2c33'));
    hullPath(g, L, H); g.fillStyle = hg; g.fill();
    g.save(); hullPath(g, L, H); g.clip();
    g.fillStyle = sh(b.stripe); g.fillRect(-L / 2, -H * 0.62, L, H * 0.2);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-L / 2, -H * 1.05, L, 0.9);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-L / 2, -H * 0.16, L, H * 0.2);
    g.restore();
    if (b.cabin) {
      const cw = L * 0.32, ch = L * 0.2, cx = -L * 0.22, cy = -H * 1.0 - ch;
      const cg = g.createLinearGradient(0, cy, 0, cy + ch); cg.addColorStop(0, sh(b.cabin)); cg.addColorStop(1, sh('#8a8470'));
      rr(g, cx, cy, cw, ch + 1, 1.6); g.fillStyle = cg; g.fill();
      g.fillStyle = sh('#2a3a4c'); rr(g, cx + cw * 0.16, cy + ch * 0.2, cw * 0.68, ch * 0.42, 1); g.fill();
      if (World.lamp > 0.05) { g.globalAlpha = World.lamp; g.fillStyle = '#ffd27a'; rr(g, cx + cw * 0.16, cy + ch * 0.2, cw * 0.68, ch * 0.42, 1); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = sh('#454c54'); rr(g, cx - 1.5, cy - 1.6, cw + 3, 2, 1); g.fill();
      g.strokeStyle = sh('#2a2a2e'); g.lineWidth = 0.9; g.beginPath(); g.moveTo(cx + cw * 0.5, cy - 1.6); g.lineTo(cx + cw * 0.5, cy - 8); g.stroke();
    } else { g.strokeStyle = sh('#3a3028'); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-L * 0.05, -H * 1.0); g.lineTo(-L * 0.05, -H - 11); g.moveTo(-L * 0.05, -H - 10); g.lineTo(L * 0.22, -H * 1.05); g.stroke(); }
    g.restore();
    // riak tipis di sekeliling lambung
    g.strokeStyle = 'rgba(230,244,244,' + (0.24 + 0.08 * Math.sin(t * 2 + b.ph)) + ')'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(b.x, by + 0.6, L * 0.56 + Math.sin(t * 1.6 + b.ph) * 1.2, 1.5, 0, 0, TAU); g.stroke();
  }
  const GULLS = Array.from({ length: 4 }, (_, i) => ({ y: 48 + i * 15, sp: 13 + i * 3.5, o: i * 190, ph: noise(i, 71) * 6.28 }));
  function gull(g, x, y, f) {
    const c = sh('#e6e6dc'); g.strokeStyle = c; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath();
    g.moveTo(x - 7, y - f * 2.2 + 1); g.quadraticCurveTo(x - 3.5, y - 3 - f * 2.4, x, y); g.quadraticCurveTo(x + 3.5, y - 3 - f * 2.4, x + 7, y - f * 2.2 + 1); g.stroke();
  }
  function cargo(g) {
    const sx = ((t * 1.6) % 900) - 160, y = HZ - 1;
    g.fillStyle = sh('#4a5560'); g.beginPath(); g.moveTo(sx - 4, y - 4); g.lineTo(sx + 48, y - 5); g.lineTo(sx + 44, y); g.lineTo(sx, y); g.closePath(); g.fill();
    ['#8a4a3a', '#3d5666', '#a89048'].forEach((c, i) => { g.fillStyle = sh(c); rr(g, sx + 4 + i * 8.4, y - 10, 7.4, 5, 0.8); g.fill(); });
    g.fillStyle = sh('#8a929a'); rr(g, sx + 30, y - 13, 9, 8, 1); g.fill(); g.fillStyle = sh('#e9c27a'); g.fillRect(sx + 32, y - 11, 5, 1.6);
  }

  // ---------- ikan (vektor) ----------
  function fishBody(g, L, tail) {                                         // bentuk badan; hadap sumbu +x, ekor di -x
    const H = L * 0.2, tl = tail * H * 0.8;
    g.beginPath(); g.moveTo(L * 0.5, 0);
    g.bezierCurveTo(L * 0.38, -H * 0.72, L * 0.12, -H * 1.02, -L * 0.14, -H * 0.8);
    g.bezierCurveTo(-L * 0.28, -H * 0.58, -L * 0.34, -H * 0.26, -L * 0.38, -H * 0.12 + tl * 0.4);
    g.lineTo(-L * 0.5, -H * 0.82 + tl); g.quadraticCurveTo(-L * 0.44, tl * 0.5, -L * 0.5, H * 0.82 + tl); g.lineTo(-L * 0.38, H * 0.12 + tl * 0.4);
    g.bezierCurveTo(-L * 0.34, H * 0.26, -L * 0.28, H * 0.6, -L * 0.1, H * 0.82);
    g.bezierCurveTo(L * 0.14, H * 1.02, L * 0.38, H * 0.66, L * 0.5, 0); g.closePath();
  }
  function fishShadow(g, x, y, ang, L, a, wag) {
    g.save(); g.translate(x, y); g.scale(1, 0.4); g.rotate(ang);
    g.fillStyle = 'rgba(8,30,40,' + a + ')'; g.shadowColor = 'rgba(8,30,40,' + a * 0.8 + ')'; g.shadowBlur = 5;
    fishBody(g, L, Math.sin(wag) * 0.9); g.fill(); g.restore();
  }
  function drawFish(g, x, y, L, ang, face, tail, shine = 1) {
    const H = L * 0.2;
    g.save(); g.translate(x, y); if (face < 0) g.scale(-1, 1); g.rotate(ang);
    // sirip punggung dan ekor di belakang badan
    g.fillStyle = '#3c5666'; g.beginPath(); g.moveTo(L * 0.06, -H * 0.9); g.quadraticCurveTo(-L * 0.02, -H * 1.75, -L * 0.2, -H * 0.82); g.closePath(); g.fill();
    fishBody(g, L, tail);
    const bg = g.createLinearGradient(0, -H, 0, H); [[0, '#36505e'], [0.34, '#6d8d9b'], [0.56, '#b5c8cf'], [0.82, '#e5edee'], [1, '#f6f8f6']].forEach(([s, c]) => bg.addColorStop(s, c));
    g.fillStyle = bg; g.fill();
    g.save(); fishBody(g, L, tail); g.clip();
    g.strokeStyle = 'rgba(20,40,52,.30)'; g.lineWidth = L * 0.02;                         // corak gelap di punggung
    for (let i = 0; i < 7; i++) { const bx = L * 0.3 - i * L * 0.075; g.beginPath(); g.moveTo(bx, -H * 1.05); g.quadraticCurveTo(bx - L * 0.02, -H * 0.62, bx - L * 0.045, -H * 0.3 - i * 0.02 * H); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,' + 0.38 * shine + ')'; g.lineWidth = L * 0.014; g.beginPath(); g.moveTo(L * 0.28, -H * 0.02); g.quadraticCurveTo(-L * 0.05, H * 0.1, -L * 0.38, 0); g.stroke();       // garis sisi
    const sg = g.createLinearGradient(0, -H * 0.9, 0, -H * 0.1); sg.addColorStop(0, 'rgba(255,255,255,' + 0.38 * shine + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.beginPath(); g.ellipse(L * 0.0, -H * 0.45, L * 0.3, H * 0.34, -0.06, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(30,48,60,.55)'; g.lineWidth = L * 0.014; g.beginPath(); g.moveTo(L * 0.25, -H * 0.62); g.quadraticCurveTo(L * 0.21, 0, L * 0.25, H * 0.62); g.stroke();      // tutup insang
    g.fillStyle = '#4c6a79'; g.beginPath(); g.moveTo(L * 0.14, H * 0.3); g.quadraticCurveTo(L * 0.04, H * 0.8, -L * 0.08, H * 0.68); g.quadraticCurveTo(L * 0.04, H * 0.46, L * 0.14, H * 0.3); g.fill();       // sirip dada
    g.fillStyle = '#f2f4ee'; g.beginPath(); g.arc(L * 0.36, -H * 0.12, L * 0.032, 0, TAU); g.fill();
    g.fillStyle = '#10181e'; g.beginPath(); g.arc(L * 0.368, -H * 0.12, L * 0.021, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(L * 0.374, -H * 0.145, L * 0.006, 0, TAU); g.fill();
    g.restore();
  }
  // lompatan ikan dari air menuju kartu hasil
  const CARD = { x: 195, y: 58, w: 250, h: 152 }, FISH_END = [320, 124], FISH_L = [62, 84, 104];
  function leapPos(u) {
    const e = eo(u), sx = S.lx, sy = S.ly, face = FISH_END[0] >= sx ? 1 : -1;
    const x = lerp(sx, FISH_END[0], e), y = lerp(sy, FISH_END[1], e) - Math.sin(u * Math.PI) * 74 * (1 - u * 0.35);
    return { x, y, face, L: lerp([20, 28, 38][S.got ? S.got.size : 0] * (0.6 + depth(sy) * 0.6), FISH_L[S.got ? S.got.size : 0], e) };
  }
  function drawLeap(g) {
    const u = clamp(S.tm / LEAP_TIME), p = leapPos(u), q = leapPos(Math.min(1, u + 0.02));
    let a = Math.atan2(q.y - p.y, (q.x - p.x) * p.face); a *= 1 - Math.pow(eo(u), 3);
    const settle = S.tm > LEAP_TIME ? S.tm - LEAP_TIME : 0, fy = p.y + Math.sin(settle * 2.1) * 1.5, tail = u < 1 ? Math.sin(t * 34) * (1 - u * 0.7) : Math.sin(t * 2.4) * 0.28;
    drawFish(g, p.x, fy, p.L, a + (u >= 1 ? Math.sin(settle * 1.7) * 0.035 : 0), p.face, tail);
  }

  // ---------- joran, senar, pelampung ----------
  function rodCurve() {
    const dx = RT.x - RB.x, dy = RT.y - RB.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const cx = RB.x + ux * len * 0.6, cy = RB.y + uy * len * 0.6 - 4, N = 44, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; pts.push([a * RB.x + b * cx + c * rod.x, a * RB.y + b * cy + c * rod.y, u]); }
    return pts;
  }
  const widthAt = u => lerp(5.6, 1.15, Math.pow(u, 0.8));
  function normalAt(pts, i) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }   // sisi bawah joran
  function drawRod(g, pts) {
    const N = pts.length - 1; g.lineCap = 'round'; g.lineJoin = 'round';
    const pass = (off, wm, col) => { for (let i = 0; i < N; i++) { const u = pts[i][2]; g.lineWidth = widthAt(u) * wm; g.strokeStyle = typeof col === 'function' ? col(u) : col; g.beginPath(); g.moveTo(pts[i][0] + off[0], pts[i][1] + off[1]); g.lineTo(pts[i + 1][0] + off[0], pts[i + 1][1] + off[1]); g.stroke(); } };
    g.globalAlpha = 0.28; pass([2.2, 3], 1.05, '#08141a'); g.globalAlpha = 1;                          // bayangan joran di lantai dan air
    pass([0, 0], 1, u => u < 0.3 ? sh('#33271f') : u < 0.325 ? sh('#c4a35a') : sh(u < 0.6 ? '#a88a4e' : '#8a6e40'));
    pass([0, 0], 0.5, u => u < 0.325 ? 'rgba(0,0,0,0)' : 'rgba(40,26,12,.28)');                       // sisi gelap
    g.globalAlpha = 0.95; pass([-0.5, -0.8], 0.26, u => u < 0.3 ? 'rgba(255,255,255,.10)' : 'rgba(255,244,210,.42)'); g.globalAlpha = 1;
    g.strokeStyle = sh('#4a3822'); g.lineWidth = 0.9;                                                  // ruas bambu
    [0.42, 0.52, 0.62, 0.71, 0.79, 0.86, 0.93].forEach(u => { const i = Math.round(u * N), n = normalAt(pts, i), w = widthAt(u) * 0.5 + 0.6; g.beginPath(); g.moveTo(pts[i][0] - n[0] * w, pts[i][1] - n[1] * w); g.lineTo(pts[i][0] + n[0] * w, pts[i][1] + n[1] * w); g.stroke(); });
    // mata pancing (pemandu senar) di sisi bawah
    const eye = [];
    [0.45, 0.58, 0.7, 0.82, 0.92, 0.995].forEach(u => { const i = Math.round(u * N), n = normalAt(pts, i), w = widthAt(u) / 2 + (u > 0.97 ? 0 : 1.4); eye.push([pts[i][0] + n[0] * w, pts[i][1] + n[1] * w]); if (u < 0.97) { g.strokeStyle = sh('#d8d2bf'); g.lineWidth = 0.8; g.beginPath(); g.arc(pts[i][0] + n[0] * w, pts[i][1] + n[1] * w, 1.1, 0, TAU); g.stroke(); } });
    // senar dari gulungan sampai ujung joran
    const ri = Math.round(0.36 * N), rn = normalAt(pts, ri), rc = [pts[ri][0] + rn[0] * 9, pts[ri][1] + rn[1] * 9];
    g.strokeStyle = 'rgba(244,242,232,.55)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(rc[0], rc[1]); eye.forEach(p => g.lineTo(p[0], p[1])); g.stroke();
    // gulungan
    g.strokeStyle = sh('#2a2e32'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(pts[ri][0] + rn[0] * 2.5, pts[ri][1] + rn[1] * 2.5); g.lineTo(rc[0], rc[1]); g.stroke();
    const rg = g.createRadialGradient(rc[0] - 1.5, rc[1] - 1.5, 0.5, rc[0], rc[1], 6.4); rg.addColorStop(0, sh('#aab0b4')); rg.addColorStop(0.6, sh('#575d63')); rg.addColorStop(1, sh('#23272b'));
    g.fillStyle = rg; g.beginPath(); g.arc(rc[0], rc[1], 6, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 0.7; g.beginPath(); g.arc(rc[0], rc[1], 5.4, Math.PI, Math.PI * 1.6); g.stroke();
    g.fillStyle = sh('#d8d2c0'); g.beginPath(); g.arc(rc[0], rc[1], 3.2, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(60,60,60,.5)'; g.lineWidth = 0.6; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(rc[0], rc[1], 1.4 + k * 0.7, 0, TAU); g.stroke(); }
    const hx = rc[0] + Math.cos(reelA) * 5.4, hy = rc[1] + Math.sin(reelA) * 5.4;
    g.strokeStyle = sh('#1c1f22'); g.lineWidth = 1.1; g.beginPath(); g.moveTo(rc[0], rc[1]); g.lineTo(hx, hy); g.stroke();
    g.fillStyle = sh('#d8b25a'); g.beginPath(); g.arc(hx, hy, 1.6, 0, TAU); g.fill();
  }
  function lineCurve(g, x0, y0, x1, y1, cx, cy, a) {
    g.lineCap = 'round'; g.strokeStyle = 'rgba(10,30,40,' + 0.22 * a + ')'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x0, y0 + 1); g.quadraticCurveTo(cx, cy + 1, x1, y1 + 1); g.stroke();
    g.strokeStyle = 'rgba(246,244,234,' + 0.82 * a + ')'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  }
  function drawBobber(g, x, y, sink, a = 1) {
    const dp = depth(y), k = lerp(0.85, 1.4, dp), bw = 3.3 * k, bh = 6.4 * k, cy = y - bh * 0.5 + sink * k * 0.9;
    // bagian yang terendam samar kelihatan
    g.globalAlpha = 0.22 * a; g.fillStyle = '#e6f2f2'; g.beginPath(); g.ellipse(x, y + bh * 0.22, bw * 0.85, bh * 0.4, 0, 0, TAU); g.fill();
    g.globalAlpha = a;
    g.save(); g.beginPath(); g.rect(0, 0, 640, y + 0.4); g.clip();
    g.strokeStyle = '#f1e9cf'; g.lineWidth = Math.max(0.8, k * 0.9); g.beginPath(); g.moveTo(x, cy - bh * 0.5); g.lineTo(x, cy - bh * 0.5 - 5.4 * k); g.stroke();
    g.strokeStyle = '#d9473b'; g.beginPath(); g.moveTo(x, cy - bh * 0.5 - 3.4 * k); g.lineTo(x, cy - bh * 0.5 - 5.6 * k); g.stroke();
    g.save(); g.beginPath(); g.ellipse(x, cy, bw, bh * 0.5, 0, 0, TAU); g.clip();
    const bg = g.createLinearGradient(x - bw, 0, x + bw, 0); bg.addColorStop(0, '#fbf6e8'); bg.addColorStop(0.55, '#e2dccb'); bg.addColorStop(1, '#a8a291');
    g.fillStyle = bg; g.fillRect(x - bw, cy - bh, bw * 2, bh * 2);
    const rg = g.createLinearGradient(x - bw, 0, x + bw, 0); rg.addColorStop(0, '#f0675a'); rg.addColorStop(0.55, '#cf3d33'); rg.addColorStop(1, '#8e2620');
    g.fillStyle = rg; g.fillRect(x - bw, cy - bh, bw * 2, bh * 0.98);
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - bw * 0.4, cy - bh * 0.18, bw * 0.2, bh * 0.28, 0, 0, TAU); g.fill();
    g.restore(); g.restore();
    // garis air di sekeliling pelampung
    g.strokeStyle = 'rgba(240,250,250,' + 0.62 * a + ')'; g.lineWidth = 0.9; g.beginPath(); g.ellipse(x, y, bw * 1.5, bw * 0.46, 0, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(14,42,54,' + 0.28 * a + ')'; g.beginPath(); g.ellipse(x, y + 0.9, bw * 1.9, bw * 0.6, 0, 0.1, Math.PI - 0.1); g.stroke();
    g.globalAlpha = 1;
  }
  function drawRings(g) {
    rings.forEach(r => {
      const u = r.t / 1.4, d = depth(r.y), sc = 0.35 + d * 0.9, base = (r.big ? 30 : 17) * sc * eo(u), n = r.big ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const rad = base - i * (r.big ? 5 : 3) * sc; if (rad < 1) continue;
        g.strokeStyle = 'rgba(238,250,250,' + ((1 - u) * (r.big ? 0.6 : 0.42) * (1 - i * 0.28)) + ')'; g.lineWidth = Math.max(0.6, (1 - u) * 1.5 * (0.7 + d * 0.4));
        g.beginPath(); g.ellipse(r.x, r.y, rad, rad * 0.27, 0, 0, TAU); g.stroke();
      }
    });
  }
  function drawDrops(g) {
    g.lineCap = 'round';
    drops.forEach(d => {
      const a = clamp(1 - d.life / 1.1) * 0.9;
      g.strokeStyle = 'rgba(240,250,252,' + a + ')'; g.lineWidth = d.r * 1.1; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx * 0.028, d.y - d.vy * 0.028); g.stroke();
    });
  }
  function drawFishing(g, pts) {
    const st = S.st;
    if (fsh.alpha > 0.02 && st !== 'result') {                              // bayangan ikan di bawah air
      const L = [18, 24, 32][st === 'wait' ? 1 : S.size] * (0.55 + depth(fsh.y) * 0.75);
      fishShadow(g, fsh.x, fsh.y, fsh.ang, L, fsh.alpha * 0.8, t * (st === 'wait' ? 8 : 20));
    }
    drawRings(g);
    if (st === 'idle' || st === 'power' || st === 'result') {              // senar menggantung dengan kail
      const sw = Math.sin(t * 1.5) * 2 - rod.vx * 0.05 - (st === 'power' ? 6 * S.p : 0), ex = tip[0] + sw, ey = tip[1] + 22 + Math.abs(rod.vy) * 0.02;
      lineCurve(g, tip[0], tip[1], ex, ey, tip[0] + sw * 0.2, (tip[1] + ey) / 2, 1);
      g.strokeStyle = 'rgba(214,218,214,.9)'; g.lineWidth = 0.8; g.beginPath(); g.arc(ex - 1.3, ey + 1.2, 1.5, -0.5, Math.PI * 0.95); g.stroke();
      return;
    }
    const b = bob();
    let sink = 0, a = 1;
    if (st === 'wait') { const nib = S.wait - S.tm < 0.9 && Math.floor(S.tm * 9) % 3 === 0; sink = nib ? 2 : Math.sin(t * 2.1) * 0.5; b.y += Math.sin(t * 1.7) * 0.4; }
    if (st === 'bite') sink = 4.5 + Math.sin(t * 24) * 1.2;
    if (st === 'hooked') sink = 4;
    if (st === 'fight') sink = 2.6 + Math.abs(Math.sin(t * 9)) * 3.4;
    const mx = (tip[0] + b.x) / 2, my = (tip[1] + b.y) / 2, u = S.tm;
    let sag = st === 'wait' ? 5 + 13 * Math.exp(-u * 1.7) + Math.sin(t * 0.8) * 0.8 : st === 'bite' ? 3 : st === 'reel' ? 3.5 * (1 - eio(u / 0.55)) + 1 : st === 'cast' ? 3 + 22 * (1 - clamp(u / 0.7)) : 1.4 + (1 - tens) * 2.4;
    let cx = mx, cy = my + sag;
    if (st === 'cast') cx = lerp(mx, tip[0], 0.3 * (1 - clamp(u / 0.7)));
    if (st === 'fight' || st === 'hooked') cy += Math.sin(t * 46) * 0.7 * tens;
    lineCurve(g, tip[0], tip[1], b.x, b.y - bob_h(b.y), cx, cy, 1);
    drawBobber(g, b.x, b.y, sink, a);
  }
  const bob_h = y => 2.5 * lerp(0.85, 1.4, depth(y));

  // ---------- antarmuka ----------
  function drawBadge(g, bx, by) {                                           // lencana ! di atas pelampung dengan hitung mundur melingkar
    const u = clamp(S.tm / BITE_WINDOW), pop = ebk(S.tm / 0.18), hop = Math.abs(Math.sin(t * 13)) * 2.4, cy = by - hop;
    g.save(); g.translate(bx, cy); g.scale(pop, pop);
    g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 8; g.shadowOffsetY = 2;
    const bg = g.createLinearGradient(0, -11, 0, 11); bg.addColorStop(0, '#ffe08a'); bg.addColorStop(1, '#e9a23b');
    g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.shadowColor = 'transparent';
    g.beginPath(); g.moveTo(-3.4, 9.6); g.lineTo(0, 15); g.lineTo(3.4, 9.6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,250,230,.9)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.stroke();
    g.lineCap = 'round'; g.strokeStyle = 'rgba(20,12,8,.45)'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 14.5, -Math.PI / 2, -Math.PI / 2 + (1 - u) * TAU); g.stroke(); g.strokeStyle = '#fff1c4'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 14.5, -Math.PI / 2, -Math.PI / 2 + (1 - u) * TAU); g.stroke();
    g.restore();
    txtC(g, '!', bx + 1, cy - 4, '#7a3418', 3);
  }
  function drawPower(g) {
    const p = S.p, ty = targetY(p), dp = depth(ty), rx = 44 * (0.4 + dp * 0.8);
    dashed(g, [tip[0], tip[1], (tip[0] + 355) / 2, Math.min(tip[1], ty) - 70, 355, ty], 0.38, [2, 4], -t * 14);        // lintasan lemparan
    g.save(); g.strokeStyle = 'rgba(255,236,170,' + (0.55 + 0.2 * Math.sin(t * 6)) + ')'; g.lineWidth = 1.1; g.setLineDash([4, 3]); g.lineDashOffset = -t * 12;
    g.beginPath(); g.ellipse(355, ty, rx, rx * 0.27, 0, 0, TAU); g.stroke(); g.restore();
    g.strokeStyle = 'rgba(255,236,170,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(355 - 3, ty); g.lineTo(355 + 3, ty); g.moveTo(355, ty - 1.6); g.lineTo(355, ty + 1.6); g.stroke();
    chip(g, 'KETUK UNTUK MELEMPAR!', 320, 303, 'warm');
    glass(g, BAR.x - 8, BAR.y - 8, BAR.w + 16, BAR.h + 30, 9, TONES.plain);
    const tg = g.createLinearGradient(BAR.x, 0, BAR.x + BAR.w, 0); [[0, '#7fcf94'], [0.33, '#b9d36f'], [0.5, '#ebbd5c'], [0.68, '#e8995a'], [1, '#dc5f4b']].forEach(([s, c]) => tg.addColorStop(s, c));
    g.globalAlpha = 0.28; rr(g, BAR.x, BAR.y, BAR.w, BAR.h, 4); g.fillStyle = tg; g.fill(); g.globalAlpha = 1;
    g.save(); rr(g, BAR.x, BAR.y, BAR.w, BAR.h, 4); g.clip(); g.fillStyle = tg; g.fillRect(BAR.x, BAR.y, Math.max(2, BAR.w * p), BAR.h); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(BAR.x, BAR.y, BAR.w * p, 2); g.restore();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; [1 / 3, 2 / 3].forEach(f => { g.beginPath(); g.moveTo(BAR.x + BAR.w * f, BAR.y + 1); g.lineTo(BAR.x + BAR.w * f, BAR.y + BAR.h - 1); g.stroke(); });
    const mx = BAR.x + p * BAR.w, my = BAR.y + BAR.h / 2;
    g.save(); g.shadowColor = 'rgba(255,240,190,.9)'; g.shadowBlur = 8; g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(mx, my, 5.4, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = 'rgba(40,30,20,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(mx, my, 5.4, 0, TAU); g.stroke();
    const z = zoneOf(p);
    ['DEKAT', 'SEDANG', 'JAUH'].forEach((lab, i) => txtC(g, lab, Math.round(BAR.x + BAR.w * (i + 0.5) / 3), BAR.y + 15, lab === z ? '#ffe3a6' : 'rgba(210,204,190,.55)'));
  }
  function drawFightUI(g) {
    const pulse = 0.82 + 0.18 * Math.sin(t * 6), need = NEED[S.size];
    chip(g, 'TARIK! KETUK DI ZONA HIJAU', 320, 291, 'warm', pulse);
    const pw = need * 12, mw = textW('MELESET') + 6 + MAX_MISS * 12, total = pw + 16 + mw, x0 = Math.round(320 - total / 2);
    glass(g, x0 - 8, 308, total + 16, 14, 7, TONES.plain);
    for (let i = 0; i < need; i++) {
      const on = i < S.fp, cx = x0 + 5 + i * 12, cy = 315;
      g.beginPath(); g.arc(cx, cy, 3.8, 0, TAU); g.fillStyle = on ? '#7fe0a4' : 'rgba(70,80,92,.9)'; if (on) { g.save(); g.shadowColor = 'rgba(120,240,170,.8)'; g.shadowBlur = 6; g.fill(); g.restore(); } else g.fill();
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 0.8; g.stroke();
    }
    const lx = x0 + pw + 12; txt(g, 'MELESET', lx, 313, 'rgba(230,222,204,.85)');
    for (let i = 0; i < MAX_MISS; i++) {
      const on = i < S.fm, cx = lx + textW('MELESET') + 9 + i * 12;
      g.beginPath(); g.arc(cx, 315, 3.8, 0, TAU); g.fillStyle = on ? '#e2604e' : 'rgba(70,80,92,.9)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 0.8; g.stroke();
      if (on) { g.strokeStyle = '#fff2e8'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 1.6, 313.4); g.lineTo(cx + 1.6, 316.6); g.moveTo(cx + 1.6, 313.4); g.lineTo(cx - 1.6, 316.6); g.stroke(); }
    }
    // bar tarik
    glass(g, FBAR.x - 6, FBAR.y - 6, FBAR.w + 12, FBAR.h + 24, 10, TONES.plain);
    const tr2 = g.createLinearGradient(0, FBAR.y, 0, FBAR.y + FBAR.h); tr2.addColorStop(0, '#1c222a'); tr2.addColorStop(1, '#3a424c');
    rr(g, FBAR.x, FBAR.y, FBAR.w, FBAR.h, 5); g.fillStyle = tr2; g.fill();
    const zw = FBAR.w * FIGHT[S.size].zone, zx = FBAR.x + FBAR.w / 2 - zw / 2, zg = g.createLinearGradient(0, FBAR.y, 0, FBAR.y + FBAR.h);
    zg.addColorStop(0, S.flash > 0 ? '#d8ffe6' : '#7fe8a8'); zg.addColorStop(1, S.flash > 0 ? '#8ff0b6' : '#2fa56a');
    g.save(); g.shadowColor = 'rgba(110,235,165,' + (0.5 + 0.4 * S.flash) + ')'; g.shadowBlur = 8 + 6 * S.flash; rr(g, zx, FBAR.y, zw, FBAR.h, 5); g.fillStyle = zg; g.fill(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(zx + 3, FBAR.y + 1, zw - 6, 1);
    const mx = FBAR.x + markerPos() * FBAR.w, mc = S.mflash > 0 ? '#ff9a80' : '#fff6e0';
    g.save(); g.shadowColor = S.mflash > 0 ? 'rgba(255,120,90,.9)' : 'rgba(255,240,190,.8)'; g.shadowBlur = 7; g.fillStyle = mc;
    rr(g, mx - 1.3, FBAR.y - 5, 2.6, FBAR.h + 10, 1.3); g.fill();
    g.beginPath(); g.moveTo(mx - 3.6, FBAR.y - 6); g.lineTo(mx + 3.6, FBAR.y - 6); g.lineTo(mx, FBAR.y - 2); g.closePath(); g.fill(); g.restore();
    tx(g, SIZE_NAME[S.size], 320, FBAR.y + 15, '#f2e9d2');
  }
  function drawUI(g) {
    const st = S.st, pulse = 0.78 + 0.22 * Math.sin(t * 3.2);
    if (st === 'idle') { if (freezerRoom()) chip(g, 'KETUK UNTUK LEMPAR', 320, 311, 'warm', pulse); else { chip(g, 'FREEZER PENUH', 320, 309, 'alert'); tx(g, 'KOSONGKAN SLOT IKAN DI FREEZER DAPUR', 320, 330, '#f2e9d2'); } }
    if (st === 'wait') chip(g, 'MENUNGGU IKAN...', 320, 311, 'cool');
    if (st === 'bite') { drawBadge(g, S.tx + bobDX(), S.ty - 40); chip(g, 'KETUK SEKARANG!', 320, 311, 'alert', 0.78 + 0.22 * Math.sin(t * 16)); }
    if (st === 'hooked') { const k = ebk(S.tm / 0.22); g.save(); g.translate(320, 318); g.scale(k, k); g.translate(-320, -318); chip(g, 'KENA!', 320, 311, 'warm'); g.restore(); }
    if (st === 'fight') drawFightUI(g);
    if (st === 'power') drawPower(g);
    if (st === 'cast' && S.tm < 0.5) chip(g, zoneOf(S.p), 320, 311, 'warm', 1 - S.tm / 0.5);
    if (st === 'wait') {
      const hr = hov(REEL); glass(g, REEL.x, REEL.y, REEL.w, REEL.h, 9, hr ? { top: 'rgba(98,76,36,.92)', bot: 'rgba(52,38,18,.94)', bd: 'rgba(255,217,143,.7)' } : TONES.plain);
      txtC(g, 'TARIK KEMBALI', REEL.x + REEL.w / 2 + 1, REEL.y + 7, 'rgba(8,10,16,.55)'); txtC(g, 'TARIK KEMBALI', REEL.x + REEL.w / 2, REEL.y + 6, hr ? '#ffe3a6' : '#efe6d0');
    }
  }
  // kartu hasil: ikan melompat ke tengah kartu, lalu nama ukuran dan porsi
  function drawResult(g) {
    const got = S.got || { size: 0, n: 0 }, a = eo((S.tm - 0.3) / 0.45), c = CARD;
    if (a <= 0.01) return;
    g.globalAlpha = a * 0.5; g.fillStyle = '#0b0e16'; g.fillRect(0, 0, 640, 360); g.globalAlpha = a;
    g.save(); g.translate(320, c.y + c.h / 2 + (1 - a) * 10); const sc = 0.94 + 0.06 * a; g.scale(sc, sc); g.translate(-320, -(c.y + c.h / 2));
    glass(g, c.x, c.y, c.w, c.h, 13, { top: 'rgba(28,38,52,.94)', bot: 'rgba(10,15,24,.96)', bd: 'rgba(255,214,130,.45)' });
    softEll(g, 320, 126, 96, 44, '120,205,215', 0.20);
    g.strokeStyle = 'rgba(255,214,130,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(c.x + 22, c.y + 15); g.lineTo(256, c.y + 15); g.moveTo(384, c.y + 15); g.lineTo(c.x + c.w - 22, c.y + 15); g.stroke();
    g.fillStyle = 'rgba(255,214,130,.8)'; [[260, c.y + 15], [380, c.y + 15]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 2, y); g.lineTo(x, y + 2); g.lineTo(x - 2, y); g.closePath(); g.fill(); });
    tx(g, 'TANGKAPAN!', 320, c.y + 12, '#ffe3a6');
    tx(g, SIZE_NAME[got.size], 320, c.y + 98, '#f6efdc', 2);
    tx(g, got.n > 0 ? '+' + got.n + ' PORSI MASUK FREEZER' : 'FREEZER PENUH', 320, c.y + 120, got.n > 0 ? '#8fe0b0' : '#ffb4a2');
    if (S.tm > 0.95 && Math.floor(t * 1.6) % 2) tx(g, 'KETUK UNTUK LANJUT', 320, c.y + 136, 'rgba(214,206,190,.85)');
    g.restore(); g.globalAlpha = 1;
  }
  function drawLanternGlow(g) {                                             // cahaya lampion dermaga saat gelap
    const k = clamp((World.dark - 0.25) * 1.5); if (k <= 0.02) return;
    const lx = deckR(DECK.top) - 8 - 12 - 1.7, ly = DECK.top - 32;
    g.save(); g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(lx, ly, 1, lx, ly, 54); rg.addColorStop(0, 'rgba(255,205,120,' + (0.42 * k) + ')'); rg.addColorStop(1, 'rgba(255,205,120,0)');
    g.fillStyle = rg; g.fillRect(lx - 60, ly - 60, 120, 120);
    softEll(g, lx - 8, DECK.top + 18, 58, 12, '255,190,110', 0.22 * k);
    g.restore();
  }

  return {
    enter() { T = 0; noteT = 0; rings = []; drops = []; S.st = 'idle'; S.tm = 0; S.got = null; S.fp = 0; S.fm = 0; S.lock = 0; rod.x = RT.x; rod.y = RT.y; rod.vx = 0; rod.vy = 0; tip = [RT.x, RT.y]; tens = 0; fsh.alpha = 0; yusuf.arrive(); },
    yusuf: () => yusuf,
    state: () => S.st,                                   // dipakai untuk uji otomatis
    move(x, y) { mouse = [x, y]; yusuf.move(x, y); },
    clickable: (x, y) => yusuf.talking() ? yusuf.clickable(x, y, S.st) : yusuf.hit(x, y, S.st) || inRect(BACK, x, y) || (S.st === 'wait' ? inRect(REEL, x, y) : S.st === 'idle' ? freezerRoom() : S.st === 'power' || S.st === 'bite' || S.st === 'fight' || S.st === 'result'),
    down(x, y) {
      mouse = [x, y];
      if (yusuf.down(x, y, S.st)) return;
      if (inRect(BACK, x, y)) { sfx('uiTap'); onLeave(); return; }
      if (S.st === 'idle') { if (!freezerRoom()) { sfx('deny'); say('FREEZER PENUH', 2.4); return; } S.ph = 0; S.p = 0; setSt('power'); sfx('uiTap'); }
      else if (S.st === 'power') { sfx('uiTap'); startCast(); }
      else if (S.st === 'wait') { if (inRect(REEL, x, y)) { sfx('uiTap'); startReel(); } }
      else if (S.st === 'bite') { S.hits++; sfx('uiTap'); ring(S.tx, S.ty, true); splash(S.tx, S.ty, 12, 1.2); setSt('hooked'); }
      else if (S.st === 'fight') tapFight();
      else if (S.st === 'result') { if (S.tm > 0.95) { sfx('uiTap'); S.got = null; startReel(); } }
    },
    update(dt) {
      t += dt; T += dt; noteT = Math.max(0, noteT - dt); tick(dt); yusuf.update(dt, S.st, S.got);
      if (S.st === 'result' && S.tm < LEAP_TIME) { const p = leapPos(clamp(S.tm / LEAP_TIME)); drops.push({ x: p.x + rnd(-3, 3), y: p.y + rnd(-2, 2), y0: 9999, vx: rnd(-18, 18), vy: rnd(-10, 25), life: 0.5, r: rnd(0.5, 1.1) }); }   // tetesan air dari badan ikan
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      World.drawSky(g, 0, 0, 640, 170);
      g.drawImage(World.litStreet(base), 0, 0);
      World.drawLights(g, lights);
      drawWater(g);
      cargo(g);
      BOATS.slice().sort((a, b) => a.y - b.y).forEach(b => boat(g, b));
      if (World.dark < 0.5 || World.fx.rain < 0.3) GULLS.forEach((s, i) => { const x = ((t * s.sp + s.o) % 760) - 60, y = s.y + Math.sin(t * 0.8 + s.ph) * 6; gull(g, i % 2 ? 700 - x : x, y, Math.sin(t * 5 + i * 1.7) * 0.5 + 0.5); });
      drawLanternGlow(g);
      yusuf.drawFigure(g);
      const pts = rodCurve();
      drawFishing(g, pts);
      drawDrops(g);
      drawRod(g, pts);
      if (World.wet > 0.02) {
        g.globalAlpha = World.wet * 0.2; g.fillStyle = '#1c2238'; g.beginPath(); g.moveTo(deckL(DECK.top), DECK.top); g.lineTo(deckR(DECK.top), DECK.top); g.lineTo(deckR(360), 360); g.lineTo(deckL(360), 360); g.closePath(); g.fill(); g.globalAlpha = 1;
        World.drawSplashes(g, 60, DECK.top + 4, 520, 50);
      }
      World.drawRain(g, 0, 0, 640, 360, 1.1);
      World.drawAtmosphere(g, 0, 0, 640, 360);
      // spanduk saat tiba: pita gelap yang memudar di kedua sisi
      if (T < 3.5) {
        const a = clamp(Math.min(T / 0.6, (3.5 - T) / 0.8)), bg = g.createLinearGradient(0, 0, 640, 0);
        bg.addColorStop(0, 'rgba(10,14,22,0)'); bg.addColorStop(0.28, 'rgba(10,14,22,.74)'); bg.addColorStop(0.72, 'rgba(10,14,22,.74)'); bg.addColorStop(1, 'rgba(10,14,22,0)');
        g.globalAlpha = a; g.fillStyle = bg; g.fillRect(0, 92, 640, 46);
        tx(g, 'MODE MANCING', 320, 99, '#ffe9bd', 2);
        const hl = g.createLinearGradient(240, 0, 400, 0); hl.addColorStop(0, 'rgba(255,214,130,0)'); hl.addColorStop(0.5, 'rgba(255,214,130,.8)'); hl.addColorStop(1, 'rgba(255,214,130,0)');
        g.fillStyle = hl; g.fillRect(240, 117, 160, 1); tx(g, 'UJUNG DERMAGA', 320, 123, '#c9d2e0'); g.globalAlpha = 1;
      }
      if (noteT > 0) chip(g, note, 320, 60, 'plain', clamp(noteT * 2));
      const hb = hov(BACK);
      glass(g, BACK.x, BACK.y, BACK.w, BACK.h, 4, hb ? { top: 'rgba(52,62,78,.94)', bot: 'rgba(24,30,42,.94)', bd: 'rgba(255,217,143,.6)' } : { top: 'rgba(30,38,50,.78)', bot: 'rgba(14,19,28,.82)', bd: 'rgba(238,224,192,.26)' });
      txtC(g, '< KEMBALI', BACK.x + BACK.w / 2, BACK.y + 4, hb ? '#ffd98f' : '#efe2c5');
      drawUI(g);
      if (S.st === 'result') { drawResult(g); drawLeap(g); }
      yusuf.drawTalk(g);
      World.drawChip(g, -1, -1);
    },
  };
}

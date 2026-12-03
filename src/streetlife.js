// Kehidupan jalan di mode kota. Jumlah orang dan kendaraan mengikuti World.activity().

function createStreetLife() {
  const TOP = 135, H = 225;
  const buf = layer(640, H, () => {}), bufG = buf.getContext('2d'), lit = layer(640, H, () => {}), litG = lit.getContext('2d');
  const LANES = [
    { y: 229, dir: 1, speed: 64, line: 290, wait: 0.5, list: [] },
    { y: 258, dir: -1, speed: 76, line: 358, wait: 1.5, list: [] },
  ];
  const HALF = { bike: 11, car: 22, angkot: 24, pickup: 25, bus: 42 };
  const CAR_COLORS = ['#a83c32', '#31556a', '#d8d2c4', '#2f3a34', '#8a6a3a', '#3a3648', '#c9c5bd', '#5c6f8a'];
  const BIKE_COLORS = ['#a83c32', '#20242e', '#2f5f8a', '#d8d2c4', '#3f7f78'];
  const COATS = ['#3f7f86', '#a8574a', '#d8c7a6', '#59608a', '#6f8a55', '#c98f45', '#8f4a6a', '#e4dfd4'];
  const PANTS = ['#2b2f48', '#3a3f5c', '#4a3f38', '#26242c', '#5a6a80'];
  const SKINS = ['#d9a27a', '#c98f68', '#b97f5c', '#e0b08a'];
  const HAIRS = ['#1f181c', '#2a1f22', '#3a2a24', '#6c6468'];
  const SCARF = ['#c9574a', '#3f7f78', '#e4d6bd', '#7a5a9a', '#4f6f9c'];
  const UMBRELLA = ['#a83c32', '#31556a', '#c49c47', '#3f7f78', '#d8cfb4', '#7a4f8f'];
  const BENCHES = [[250, 318], [394, 350], [118, 354]], HALTE = [[170, 285], [184, 285], [197, 285]];
  const PARKED = [[95, 192], [108, 192], [352, 193], [366, 193], [432, 192], [446, 192], [520, 193], [534, 193], [548, 193], [574, 193]];
  const WINDOWS = [];
  WINDOWS.push({ x: 388, y: 98, w: 18, h: 14, type: 'shop' });
  Kantor.WINDOWS.forEach(w => WINDOWS.push(w));
  KosFasad.WINDOWS.forEach(w => WINDOWS.push(w));   // sembilan jendela kamar Kos (kosfasad.js), dinyalakan seperti rumah
  Toko.WINDOWS.forEach(w => WINDOWS.push(w));   // jendela lantai atas Toko Makmur (toko.js), dinyalakan seperti rumah   // jendela kantor baru (kantor.js), nomor n dipakai Kantor.windowOn

  let t = 0, last = null, people = [], personWait = 1, signal = 'go', signalT = 8, soundT = 0;
  const minute = () => World.total % 1440;
  const any = list => list[Math.floor(Math.random() * list.length)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const blinking = () => World.activity().traffic < 0.16;

  function windowOn(w, n, m) {
    const a = noise(n, 17), v = m < 300 ? m + 1440 : m;
    if (w.type === 'office') return Kantor.windowOn(w.n, m);
    if (w.type === 'shop') return Laundry.isOpen(m);
    return (v >= 1050 + a * 90 && v < 1320 + a * 220) || (m >= 285 + a * 60 && m < 420);
  }

  function pickVehicle() {
    const m = minute(), day = m >= 360 && m < 1260, dawn = m >= 210 && m < 450;
    const list = [['bike', day ? 46 : 62], ['car', day ? 30 : 26], ['angkot', day ? 14 : 1], ['bus', day ? 5 : 0], ['pickup', dawn ? 24 : 5]];
    let r = Math.random() * list.reduce((s, [, w]) => s + w, 0);
    for (const [k, w] of list) { r -= w; if (r <= 0) return k; }
    return 'bike';
  }
  function spawnVehicle(lane, quiet) {
    const kind = pickVehicle(), half = HALF[kind], x = lane.dir > 0 ? -half - 8 : 640 + half + 8;
    const rear = lane.list[lane.list.length - 1];
    if (rear && (rear.x - rear.half - x - half) * lane.dir < 14 && (x + half - (rear.x - rear.half)) * lane.dir > -14) return false;
    if (rear && Math.abs(rear.x - x) < rear.half + half + 14) return false;
    const color = kind === 'angkot' ? any(['#3f8f86', '#2f6fa8', '#d6a23e']) : kind === 'bus' ? any(['#2f6fa8', '#b4473c']) : kind === 'pickup' ? any(['#d8d2c4', '#31556a']) : kind === 'bike' ? any(BIKE_COLORS) : any(CAR_COLORS);
    lane.list.push({ kind, half, x, v: lane.speed * 0.9, pace: kind === 'bike' ? rand(1, 1.2) : kind === 'bus' ? 0.78 : rand(0.86, 1.06), color, rider: any(COATS), helmet: any(['#c9b23f', '#2a2a34', '#c9574a', '#e8e2d6']), stops: lane.dir < 0 && (kind === 'bus' || (kind === 'angkot' && Math.random() < 0.6)), hold: 0, done: false, load: kind === 'pickup' ? Math.floor(Math.random() * 3) : 0 });
    if (!quiet && soundT <= 0 && typeof sfx === 'function') { soundT = 1.3; sfx('carPass', { kind: kind === 'bike' ? 'bike' : kind === 'car' ? 'car' : 'van', dir: lane.dir, dur: 660 / lane.speed, level: 0.34 }); }
    return true;
  }
  function moveVehicles(dt) {
    const blink = blinking();
    LANES.forEach(lane => {
      const dir = lane.dir;
      lane.list.sort((a, b) => (b.x - a.x) * dir);
      lane.list.forEach((v, i) => {
        const front = v.x + dir * v.half, dist = (lane.line - front) * dir;
        let target = lane.speed * v.pace;
        if (!blink && signal !== 'go' && dist > -3 && !(signal === 'slow' && dist < 16)) target = Math.min(target, Math.max(0, (dist - 1) * 2.3));
        const lead = lane.list[i - 1];
        if (lead) { const gap = (lead.x - dir * lead.half - front) * dir; target = Math.min(target, Math.max(0, (gap - 7) * 2.4)); if (gap < 28) target = Math.min(target, lead.v + 4); }
        if (v.stops && !v.done) {
          const d = v.x - 186;
          if (d > -3) target = Math.min(target, Math.max(0, d * 1.5));
          if (d < 3 && v.v < 4) { v.hold += dt; target = 0; if (v.hold > 2.6) v.done = true; }
        }
        v.v += Math.max(-170 * dt, Math.min(62 * dt, target - v.v));
        v.x += dir * Math.max(0, v.v) * dt;
      });
      lane.list = lane.list.filter(v => v.x > -80 && v.x < 720);
    });
  }
  function clearForCrossing() {
    if (signal === 'stop') return signalT > 3.2;
    if (!blinking()) return false;
    return LANES.every(l => l.list.every(v => { const d = (l.dir > 0 ? 296 - v.x : v.x - 352); return d < -v.half || d > 110; }));
  }

  function dress(p, m) {
    const school = (m >= 385 && m < 470) || (m >= 780 && m < 900);
    p.kind = 'adult';
    if (school && Math.random() < 0.34) { p.kind = 'kid'; p.coat = '#f1ece0'; p.pants = '#a8353a'; p.bag = any(['#2f5f8a', '#c9574a', '#3f7f78']); p.speed *= 0.95; return; }
    p.coat = any(COATS); p.pants = any(PANTS);
    if (Math.random() < 0.34) p.scarf = any(SCARF);
    if (Math.random() < 0.3) p.bag = any(['#5c4034', '#2f2c36', '#a8574a']);
    if (m >= 450 && m < 1050 && !p.scarf && Math.random() < 0.18) p.hat = any(['#c9a35a', '#31556a']);
  }
  function spawnPerson() {
    const m = minute(), a = World.activity(), dir = Math.random() < 0.5 ? 1 : -1, from = dir > 0 ? -12 : 652, to = dir > 0 ? 652 : -12;
    const north = Math.random() < 0.6, y = Math.round(north ? rand(179, 196) : rand(273, 286));
    const p = { x: from, y, dir, speed: rand(13, 20), seed: Math.random() * 4, skin: any(SKINS), hair: any(HAIRS), umbrella: any(UMBRELLA), i: 1, wait: 0 };
    dress(p, m);
    const roll = Math.random(), parkOpen = m >= 315 && m < 1230 && World.fx.rain < 0.25;
    if (m >= 1020 && m < 1310 && roll < 0.05 && !people.some(o => o.kind === 'cart')) {
      p.kind = 'cart'; p.speed = 8; p.y = 190; p.path = [[from, 190], [to, 190]];
    } else if ((m < 300 || m >= 1320) && roll < 0.3) {
      p.kind = 'cat'; p.speed = rand(18, 30); p.path = [[from, y], [to, y]];
    } else if (parkOpen && roll < 0.3) {
      const jog = m >= 330 && m < 510 && Math.random() < 0.55;
      if (jog) { p.kind = 'jog'; p.speed = rand(34, 42); p.coat = any(['#d8574a', '#3f9c94', '#f0bd4f', '#4f7fb5']); p.pants = '#26242c'; p.scarf = null; p.bag = null; p.hat = null; }
      const py = Math.round(rand(331, 338)), tx = Math.round(rand(100, 150)), cx = Math.round(rand(318, 330));
      p.x = cx; p.y = 290; p.dir = -1; p.path = [[cx, 290], [cx, py], [tx, py], [cx, py + 1], [cx, 359]];
    } else if (roll < 0.52) {
      const cx = Math.round(rand(303, 346)), y2 = north ? Math.round(rand(273, 286)) : Math.round(rand(179, 196));
      p.path = [[from, y], [cx, north ? 197 : 268, true], [cx, north ? 268 : 197], [cx + dir * 14, y2], [to, y2]];
    } else p.path = [[from, y], [to, y]];
    if (a.people > 0) people.push(p);
  }
  function movePeople(dt) {
    for (let n = people.length - 1; n >= 0; n--) {
      const p = people[n], goal = p.path[p.i];
      if (!goal) { people.splice(n, 1); continue; }
      const prev = p.path[p.i - 1];
      if (prev && prev[2] && !p.crossing) { if (!clearForCrossing()) { p.waiting = true; continue; } p.crossing = true; p.waiting = false; }
      const dx = goal[0] - p.x, dy = goal[1] - p.y, d = Math.hypot(dx, dy), step = p.speed * dt * (p.crossing ? 1.25 : 1);
      if (Math.abs(dx) > 0.5) p.dir = dx > 0 ? 1 : -1;
      if (d <= step) { p.x = goal[0]; p.y = goal[1]; p.i++; if (prev && prev[2]) p.crossing = false; }
      else { p.x += dx / d * step; p.y += dy / d * step; }
    }
  }
  function tick(dt, quiet) {
    const a = World.activity();
    soundT -= dt;
    signalT -= dt;
    if (signalT <= 0) { if (signal === 'go') { signal = 'slow'; signalT = 1.4; } else if (signal === 'slow') { signal = 'stop'; signalT = 6.5; } else { signal = 'go'; signalT = 9 + rand(0, 5); } }
    LANES.forEach(lane => {
      lane.wait -= dt;
      if (lane.wait <= 0) { spawnVehicle(lane, quiet); lane.wait = rand(1, 2.7) / Math.max(0.028, a.traffic); }
    });
    moveVehicles(dt);
    personWait -= dt;
    if (personWait <= 0) { personWait = rand(0.7, 2) / Math.max(0.012, a.people); if (people.length < 34) spawnPerson(); }
    movePeople(dt);
  }
  // Setelah lompat waktu, jalan langsung terisi sesuai jam yang baru.
  function warm() {
    people = []; LANES.forEach(l => { l.list = []; l.wait = rand(0, 1); }); personWait = 0.1;
    for (let i = 0; i < 300; i++) tick(0.14, true);
  }

  function shadow(q, x, y, w) { q.globalAlpha = 0.26; px(q, x - w / 2, y, w, 2, '#120d18'); q.globalAlpha = 1; }
  function umbrella(q, p, top) {
    px(q, 1, top - 3, 1, 8, '#17151f'); ell(q, 1, top - 4, 9, 3, p.umbrella); px(q, -8, top - 3, 19, 1, p.umbrella); px(q, -4, top - 6, 6, 1, 'rgba(255,245,225,.42)');
  }
  function drawPerson(q, p) {
    q.save(); q.translate(Math.round(p.x), Math.round(p.y)); q.scale(p.dir, 1);
    const moving = !p.waiting, rate = p.kind === 'jog' ? 0.5 : 0.42, step = moving ? Math.floor(t * p.speed * rate + p.seed) % 2 : 0;
    if (p.kind === 'cat') {
      shadow(q, 0, 0, 12); const leg = Math.floor(t * 9 + p.seed) % 2;
      px(q, -6, -5, 10, 4, '#3a3238'); px(q, 3, -8, 5, 5, '#3a3238'); px(q, 3, -9, 1, 1, '#3a3238'); px(q, 7, -9, 1, 1, '#3a3238'); px(q, -8, -8, 2, 4, '#3a3238');
      px(q, -5 + leg, -1, 1, 1, '#2a2428'); px(q, 2 - leg, -1, 1, 1, '#2a2428'); px(q, 6, -7, 1, 1, '#d8e06a');
      q.restore(); return;
    }
    if (p.kind === 'cart') {
      shadow(q, 8, 0, 44);
      px(q, 9, -5, 26, 2, '#3a2822'); [14, 30].forEach(x => { px(q, x - 3, -5, 6, 5, '#141218'); px(q, x - 1, -3, 2, 2, '#8c8894'); });
      px(q, 7, -20, 30, 15, '#3a2822'); px(q, 8, -19, 28, 13, '#d8574a'); px(q, 8, -12, 28, 6, '#f3e8d6'); px(q, 11, -10, 22, 1, '#a93f40');
      px(q, 8, -32, 2, 12, '#3a2822'); px(q, 34, -32, 2, 12, '#3a2822'); px(q, 5, -34, 34, 3, '#3a2822'); px(q, 6, -33, 32, 1, '#f0bd4f');
      ell(q, 28, -24, 3, 3, '#8d8c9a'); px(q, 2, -10, 7, 1, '#3a2822');
    }
    const kid = p.kind === 'kid', top = kid ? -15 : -21, torso = kid ? 6 : 9, leg = kid ? 5 : 7, bob = step && p.kind === 'jog' ? -1 : 0;
    shadow(q, 0, 0, 10);
    px(q, -3 + step, -leg, 3, leg, p.pants); px(q, 1 - step, -leg, 3, leg, p.pants);
    px(q, -3 + step, -1, 4, 1, '#17131a'); px(q, 1 - step, -1, 4, 1, '#17131a');
    px(q, -3, top + 6 + bob, 7, torso, p.coat); px(q, -3, top + 6 + bob, 1, torso, 'rgba(255,245,225,.25)');
    px(q, step ? 1 : -1, top + 7 + bob, 2, torso - 2, 'rgba(0,0,0,.2)');
    if (p.bag) px(q, -5, top + 7 + bob, 2, 5, p.bag);
    px(q, -2, top + 1 + bob, 5, 5, p.skin); px(q, 2, top + 3 + bob, 1, 1, '#20161a');
    if (p.scarf) { px(q, -3, top + bob, 6, 3, p.scarf); px(q, -3, top + 2 + bob, 2, 5, p.scarf); px(q, -2, top + 6 + bob, 5, 2, p.scarf); }
    else if (p.hat) { px(q, -4, top + 1 + bob, 9, 1, p.hat); px(q, -2, top - 1 + bob, 5, 2, p.hat); }
    else px(q, -2, top + bob, 5, 2, p.hair);
    if (World.fx.rain > 0.12 && p.kind !== 'jog' && p.kind !== 'cart') umbrella(q, p, top + bob);
    q.restore();
  }
  function sitter(q, x, y, n) {
    const coat = COATS[n % COATS.length], skin = SKINS[n % SKINS.length], hair = HAIRS[n % HAIRS.length];
    px(q, x - 3, y - 4, 7, 2, PANTS[n % PANTS.length]); px(q, x + 2, y - 3, 2, 4, PANTS[n % PANTS.length]);
    px(q, x - 3, y - 13, 6, 9, coat); px(q, x - 2, y - 18, 5, 5, skin); px(q, x - 2, y - 19, 5, 2, hair); px(q, x + 2, y - 16, 1, 1, '#20161a');
  }
  function parkedBike(q, x, y, n) {
    const c = BIKE_COLORS[n % BIKE_COLORS.length];
    shadow(q, x, y, 20); [-6, 6].forEach(o => { px(q, x + o - 3, y - 5, 6, 5, '#141218'); px(q, x + o - 1, y - 3, 2, 2, '#77727a'); });
    px(q, x - 7, y - 9, 13, 4, c); px(q, x - 7, y - 10, 8, 1, '#26222a'); px(q, x + 4, y - 13, 2, 8, '#2c2830'); px(q, x + 3, y - 14, 5, 1, '#524c55');
  }
  function drawTent(q) {
    const m = minute();
    if (m < 1050 || m >= 1385) return;
    px(q, 288, 164, 2, 28, '#3a2822'); px(q, 328, 164, 2, 28, '#3a2822');
    px(q, 283, 157, 52, 9, '#3a2822'); for (let i = 0; i < 50; i++) px(q, 284 + i, 158, 1, 7, (i >> 2) % 2 ? '#f0bd4f' : '#d8574a');
    px(q, 293, 176, 32, 3, '#3a2822'); px(q, 294, 179, 30, 12, '#8a5f40'); px(q, 296, 181, 26, 8, '#f3e8d6');
    px(q, 300, 183, 18, 1, '#a93f40'); px(q, 300, 186, 12, 1, '#a93f40');
    ell(q, 318, 174, 4, 2, '#4b4852'); [0, 1].forEach(i => px(q, 298 + i * 8, 173, 4, 3, '#efe2c5'));
    sitter(q, 310, 176, 3);
    if (World.activity().people > 0.22) { sitter(q, 276, 194, 1); px(q, 271, 194, 12, 1, '#7a5136'); }
  }
  function drawVehicle(q, v, lane) {
    q.save(); q.translate(Math.round(v.x), lane.y); q.scale(lane.dir, 1);
    const spin = Math.floor(v.x / 5) % 2;
    const wheel = (x, r) => { px(q, x - r, -r * 2 + 1, r * 2, r * 2 - 1, '#121016'); px(q, x - 1, -r, 2, 2, spin ? '#8c8894' : '#5a565f'); };
    q.globalAlpha = 0.26; px(q, -v.half, 1, v.half * 2, 2, '#120d18'); q.globalAlpha = 1;
    if (v.kind === 'bike') {
      wheel(-7, 4); wheel(8, 4);
      px(q, -8, -9, 15, 4, v.color); px(q, -9, -10, 10, 2, '#26222a'); px(q, 6, -14, 2, 9, '#2c2830'); px(q, 4, -15, 6, 1, '#524c55');
      px(q, -5, -21, 8, 12, v.rider); px(q, -5, -21, 2, 12, 'rgba(255,245,225,.25)'); px(q, 1, -18, 6, 2, v.rider);
      px(q, -1, -7, 3, 4, '#2b2f48'); px(q, -3, -26, 7, 6, v.helmet); px(q, 2, -24, 2, 3, '#1d1c24');
      px(q, 10, -10, 2, 2, '#fff1c0');
    } else if (v.kind === 'bus') {
      px(q, -42, -32, 84, 29, '#1c1820'); px(q, -41, -31, 82, 27, v.color); px(q, -41, -14, 82, 3, '#f3e8d6'); px(q, -41, -31, 82, 1, 'rgba(255,245,225,.4)');
      for (let i = 0; i < 7; i++) px(q, -37 + i * 10, -27, 8, 10, i % 2 ? '#aebcc4' : '#c9d4d8');
      px(q, 32, -27, 8, 16, '#20283a'); px(q, 33, -26, 2, 5, '#6f7c92');
      wheel(-25, 5); wheel(26, 5);
    } else if (v.kind === 'angkot') {
      px(q, -24, -24, 44, 15, '#1c1820'); px(q, -23, -23, 42, 14, v.color); px(q, -24, -11, 48, 8, '#1c1820'); px(q, -23, -10, 46, 6, v.color);
      for (let i = 0; i < 3; i++) px(q, -20 + i * 12, -21, 9, 7, i === 2 ? '#20283a' : '#c9d4d8'); px(q, 16, -21, 4, 8, '#aebcc4');
      px(q, -23, -11, 46, 1, '#f3e8d6'); wheel(-14, 4); wheel(15, 4);
    } else if (v.kind === 'pickup') {
      px(q, -25, -12, 50, 9, '#1c1820'); px(q, -24, -11, 48, 7, v.color); px(q, 2, -22, 18, 11, '#1c1820'); px(q, 3, -21, 16, 10, v.color); px(q, 8, -20, 10, 6, '#20283a');
      if (v.load) for (let i = 0; i < 4; i++) { px(q, -22 + i * 6, -17 - (i % 2) * 2, 6, 6, v.load === 1 ? '#6f9a56' : '#c98f45'); px(q, -22 + i * 6, -17 - (i % 2) * 2, 6, 1, 'rgba(255,245,225,.35)'); }
      wheel(-14, 4); wheel(15, 4);
    } else {
      poly(q, [[-14, -10], [-9, -20], [9, -20], [16, -10]], '#1c1820');
      poly(q, [[-12, -10], [-8, -19], [8, -19], [14, -10]], v.color);
      px(q, -7, -17, 7, 6, '#20283a'); px(q, 2, -17, 6, 6, '#2b3448'); px(q, -6, -16, 2, 2, '#6f7c92');
      px(q, -22, -11, 44, 8, '#1c1820'); px(q, -21, -10, 42, 6, v.color); px(q, -21, -10, 42, 1, 'rgba(255,245,225,.35)');
      wheel(-13, 4); wheel(14, 4);
    }
    q.restore();
  }
  function drawPole(q, x, y) { px(q, x, y - 25, 2, 25, '#2c2830'); px(q, x - 3, y - 36, 8, 14, '#1c1820'); px(q, x - 2, y - 35, 6, 12, '#34303a'); shadow(q, x + 1, y, 6); }

  function paint(q) {
    const m = minute(), a = World.activity(), bucket = Math.floor(World.total / 25);
    drawPole(q, 358, 197); drawPole(q, 288, 289);
    PARKED.forEach(([x, y], n) => { if (noise(n + 3, bucket * 0.37) < a.traffic * 0.9) parkedBike(q, x, y, n); });
    drawTent(q);
    if (m >= 345 && m < 1290) HALTE.forEach(([x, y], n) => { if (noise(n + 11, bucket * 0.41) < a.people * 0.8) sitter(q, x, y, n + 2); });
    if (m >= 345 && m < 1230 && World.fx.rain < 0.2) BENCHES.forEach(([x, y], n) => { if (noise(n + 21, bucket * 0.53) < a.people * 0.72) sitter(q, x, y - 1, n + 5); });
    const items = [...people.map(p => ({ y: p.y, draw: () => drawPerson(q, p) }))];
    LANES.forEach(l => l.list.forEach(v => items.push({ y: l.y, draw: () => drawVehicle(q, v, l) })));
    items.sort((p1, p2) => p1.y - p2.y).forEach(i => i.draw());
  }
  function glow(g, x, y, r, c, a) { g.globalAlpha = a; ell(g, x, y, r, Math.max(1, Math.round(r * 0.6)), c); }
  function bulb(g, x, y, on, c) { px(g, x, y, 4, 3, on ? c : '#2a2630'); }
  function drawLights(g) {
    const blink = blinking(), flash = Math.floor(t * 1.6) % 2 === 0;
    [[356, 162], [286, 254]].forEach(([x, y], n) => {
      const cross = n === 1;
      if (blink) { bulb(g, x, y, false, '#e8473a'); bulb(g, x, y + 4, flash, '#f0bd4f'); bulb(g, x, y + 8, false, '#4fd07a'); }
      else {
        const s = signal; bulb(g, x, y, s === 'stop', '#e8473a'); bulb(g, x, y + 4, s === 'slow', '#f0bd4f'); bulb(g, x, y + 8, s === 'go', '#4fd07a');
      }
      if (cross) return;
    });
    const lamp = World.lamp;
    if (lamp <= 0.03) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    if (blink && flash) glow(g, 358, 166, 6, '#c9902a', 0.3 * lamp);
    const m = minute();
    if (m >= 1050 && m < 1385) { glow(g, 309, 172, 34, '#c98d4e', 0.2 * lamp); for (let i = 0; i < 5; i++) { g.globalAlpha = lamp; px(g, 288 + i * 10, 167, 2, 2, '#ffe2a6'); } }
    people.forEach(p => { if (p.kind === 'cart') { const lx = Math.round(p.x + p.dir * 22); glow(g, lx, p.y - 26, 12, '#c98d4e', 0.32 * lamp); g.globalAlpha = lamp; px(g, lx, p.y - 28, 2, 3, '#fff1c0'); } });
    LANES.forEach(l => l.list.forEach(v => {
      const x = Math.round(v.x), dir = l.dir, h = v.kind === 'bike' ? 9 : v.kind === 'bus' ? 8 : 7, front = x + dir * v.half, back = x - dir * v.half, y = l.y - h;
      for (let i = 0; i < 7; i++) { g.globalAlpha = (0.2 - i * 0.025) * lamp; px(g, dir > 0 ? front + i * 8 : front - i * 8 - 9, y + 1 - (i >> 1), 9, 2 + i, '#c98d4e'); }
      g.globalAlpha = 0.28 * lamp; px(g, dir > 0 ? front : front - 34, l.y + 2, 34, 2, '#ffdf9e');
      g.globalAlpha = lamp; px(g, dir > 0 ? front - 1 : front - 1, y, 2, 2, '#fff1c0'); px(g, back - 1, y, 2, 2, v.v < 8 ? '#ff6a52' : '#c8382c');
      if (v.kind === 'bus' || v.kind === 'angkot') { g.globalAlpha = 0.34 * lamp; const n = v.kind === 'bus' ? 7 : 2; for (let i = 0; i < n; i++) { const wx = v.kind === 'bus' ? -37 + i * 10 : -20 + i * 12, ww = v.kind === 'bus' ? 8 : 9, top = v.kind === 'bus' ? -27 : -21; px(g, dir > 0 ? x + wx : x - wx - ww, l.y + top, ww, v.kind === 'bus' ? 10 : 7, '#d8a860'); } }
    }));
    g.restore(); g.globalAlpha = 1;
  }

  return {
    update(dt) {
      const now = World.total;
      if (last === null || Math.abs(now - last) > 12) warm();
      last = now; t += dt;
      tick(Math.min(dt, 0.05), false);
    },
    // Bagian bangunan yang buka-tutup mengikuti jam, digambar di atas fasad kota.
    behind(g) {
      const m = minute(), lampOn = World.lamp > 0.01;
      if (lampOn) {
        const glass = World.shade('#4f6f8c'), lower = World.shade('#435f7a'), ink = World.shade('#2a2238');
        WINDOWS.forEach((w, n) => { if (windowOn(w, n, m)) return; if (w.type === 'office') { Kantor.paneOff(g, w, World.shade); return; } if (w.type === 'shop') { Laundry.paneOff(g, w, World.shade); return; } if (w.kind === 'toko') { Toko.paneOff(g, w, World.shade); return; } if (w.kind === 'kos') { KosFasad.paneOff(g, w, World.shade); return; } px(g, w.x, w.y, w.w, w.h, glass); px(g, w.x, w.y + w.h - 2, w.w, 2, lower); px(g, w.x + 1, w.y + 1, 2, 1, World.shade('#a9cdd2')); if (w.w > 7) px(g, w.x + (w.w >> 1), w.y, 1, w.h, ink); });
      }
      // Fotokopi membuka tokonya pada jam kerja.
      if (m >= 480 && m < 1200) {
        const warm = lampOn ? '#e9c27a' : World.shade('#dcc79a');
        px(g, 166, 137, 52, 31, World.shade('#2a2238')); px(g, 167, 138, 50, 30, warm); px(g, 167, 138, 50, 3, World.shade('#8d8c9a'));
        px(g, 172, 148, 18, 20, World.shade('#d8d4cc')); px(g, 172, 148, 18, 3, World.shade('#6d6a74')); px(g, 175, 153, 12, 3, World.shade('#3a3648'));
        px(g, 195, 156, 20, 12, World.shade('#8a5f40')); px(g, 195, 156, 20, 2, World.shade('#b98a5e')); px(g, 198, 152, 9, 4, World.shade('#f3e8d6'));
      }
    },
    draw(g) {
      bufG.clearRect(0, 0, 640, H);
      bufG.save(); bufG.translate(0, -TOP); paint(bufG); bufG.restore();
      litG.globalCompositeOperation = 'source-over'; litG.clearRect(0, 0, 640, H); litG.drawImage(buf, 0, 0);
      litG.globalCompositeOperation = 'multiply'; litG.fillStyle = World.shade('#ffffff'); litG.fillRect(0, 0, 640, H);
      litG.globalCompositeOperation = 'destination-in'; litG.drawImage(buf, 0, 0);
      litG.globalCompositeOperation = 'source-over';
      g.drawImage(lit, 0, TOP);
      drawLights(g);
    },
    count: () => ({ people: people.length, vehicles: LANES.reduce((n, l) => n + l.list.length, 0) }),
  };
}

// Waktu, cahaya, dan cuaca kota. Satu hari game berjalan 16 menit dunia nyata.

GLYPHS['%'] = GLYPHS['%'] || '101 001 010 100 101';
GLYPHS['/'] = GLYPHS['/'] || '001 001 010 100 100';

const World = (() => {
  const SPEED = 1.5, DAY = 1440, START = 960;
  const PHASES = [[0, 'DINI HARI'], [240, 'SUBUH'], [345, 'PAGI'], [630, 'SIANG'], [900, 'SORE'], [1050, 'SENJA'], [1125, 'MALAM']];
  // Menit, warna langit atas-tengah-bawah, warna cahaya benda, dan tingkat gelap.
  const KEYS = [
    [0, '#070a1e', '#0e1430', '#1b2146', '#46517f', 1],
    [270, '#0b1030', '#1b2350', '#3a3a6e', '#4c568c', 1],
    [320, '#1a2356', '#4a4a86', '#c9788a', '#7670a6', 0.82],
    [365, '#3a5a9e', '#e89a86', '#ffd49a', '#d4aea4', 0.38],
    [430, '#4f8fd0', '#a2cfe6', '#fbe8c4', '#f5e8d4', 0.04],
    [600, '#3f8ad6', '#7fc0ea', '#cfe8f2', '#ffffff', 0],
    [850, '#3f86d2', '#86c2e8', '#dcebea', '#fffaf0', 0],
    [970, '#4a86c8', '#9cc4dc', '#f6dfb0', '#fff0d8', 0],
    [1040, '#54609e', '#d98a82', '#fcc478', '#ffcfa2', 0.22],
    [1085, '#3f3a7e', '#b9608a', '#fb9e62', '#df9892', 0.58],
    [1130, '#1c1f52', '#4a3a78', '#a8587a', '#7f6fa2', 0.9],
    [1200, '#0b1030', '#151b42', '#262a5a', '#4e588c', 1],
    [1440, '#070a1e', '#0e1430', '#1b2146', '#46517f', 1],
  ].map(([m, a, b, c, tint, dark]) => ({ m, sky: [rgb(a), rgb(b), rgb(c)], tint: rgb(tint), dark }));
  const WEATHER = {
    cerah: { name: 'CERAH', rain: 0, cloud: 0.14, wind: 0.14, heat: 0, fog: 0, storm: 0 },
    berawan: { name: 'BERAWAN', rain: 0, cloud: 0.55, wind: 0.26, heat: 0, fog: 0, storm: 0 },
    mendung: { name: 'MENDUNG', rain: 0, cloud: 0.94, wind: 0.34, heat: 0, fog: 0, storm: 0 },
    berangin: { name: 'BERANGIN', rain: 0, cloud: 0.42, wind: 1, heat: 0, fog: 0, storm: 0 },
    terik: { name: 'PANAS TERIK', rain: 0, cloud: 0.02, wind: 0.05, heat: 1, fog: 0, storm: 0 },
    kabut: { name: 'BERKABUT', rain: 0, cloud: 0.6, wind: 0.05, heat: 0, fog: 1, storm: 0 },
    gerimis: { name: 'GERIMIS', rain: 0.28, cloud: 0.8, wind: 0.22, heat: 0, fog: 0, storm: 0 },
    hujan: { name: 'HUJAN', rain: 0.62, cloud: 0.95, wind: 0.4, heat: 0, fog: 0, storm: 0 },
    deras: { name: 'HUJAN DERAS', rain: 1, cloud: 1, wind: 0.7, heat: 0, fog: 0.15, storm: 0 },
    badai: { name: 'BADAI PETIR', rain: 1, cloud: 1, wind: 1, heat: 0, fog: 0.1, storm: 1 },
  };
  const WET = [['gerimis', 38], ['hujan', 35], ['deras', 19], ['badai', 8]];
  // Jam dan tingkat keramaian: sepi dini hari, puncak saat berangkat dan pulang kerja.
  const BUSY_CARS = [[0, 0.12], [2, 0.035], [4, 0.04], [5, 0.16], [6, 0.5], [7, 0.95], [8, 1], [9, 0.72], [11, 0.6], [12, 0.75], [14, 0.6], [16, 0.8], [17, 1], [18, 0.95], [19, 0.8], [21, 0.5], [22, 0.3], [23, 0.18], [24, 0.12]];
  const BUSY_PEOPLE = [[0, 0.06], [2, 0.015], [4, 0.03], [5, 0.18], [6, 0.45], [7, 0.8], [8, 0.85], [10, 0.6], [12, 0.9], [14, 0.55], [16, 0.7], [17, 0.9], [18, 1], [19, 0.95], [20, 0.8], [21, 0.55], [22, 0.3], [23, 0.14], [24, 0.06]];

  const st = { total: START, weather: 'cerah', next: 'berawan', nextAt: START + 90, chance: 35, earned: 0, served: 0 };
  const fx = { rain: 0, cloud: 0.14, wind: 0.14, heat: 0, fog: 0, storm: 0 };
  let t = 0, wet = 0, flash = 0, boltT = 12, thunderIn = 0, bolt = null, lightT = 0, roosterDay = -1, soundT = 0;
  const light = { sky: KEYS[0].sky, tint: [255, 255, 255], dark: 0, tintCss: '#ffffff', cloud: '#ffffff', cloudLow: '#cccccc', rainCss: '#c5d0e4' };

  let dayLock = false;
  const minute = () => st.total % DAY;
  const day = () => Math.floor(st.total / DAY) + 1;
  const phase = () => { const m = minute(); let name = PHASES[0][1]; PHASES.forEach(([from, n]) => { if (m >= from) name = n; }); return name; };
  const timeText = () => { const m = Math.floor(minute()); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const clockText = at => { const m = Math.floor(at % DAY); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const mixC = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const css = c => 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
  const lerpPick = list => {
    let n = list.reduce((sum, [, w]) => sum + w, 0) * Math.random();
    for (const [id, w] of list) { n -= w; if (n <= 0) return id; }
    return list[0][0];
  };
  const dailyChance = () => 10 + Math.floor(Math.random() * 8) * 5;

  function rollKind(at) {
    const m = at % DAY, afternoon = m >= 780 && m < 1140 ? 12 : 0;
    if (Math.random() * 100 < st.chance + afternoon) return lerpPick(WET);
    return lerpPick([['cerah', 40], ['berawan', 30], ['mendung', 12], ['berangin', 14], ['terik', m >= 600 && m < 900 ? 30 : 0], ['kabut', m < 450 || m > 1320 ? 18 : 0]]);
  }
  function rollLength(kind, at) {
    const m = at % DAY;
    let len = 70 + Math.random() * 150;
    if (kind === 'terik') len = Math.max(30, Math.min(len, 945 - m));
    if (kind === 'kabut') len = Math.max(40, Math.min(len, (m > 1000 ? 1950 : 510) - m));
    if (kind === 'badai') len = Math.min(len, 110);
    return len;
  }
  function advance(amount) {
    const before = day();
    st.total += amount;
    if (day() !== before) { st.chance = dailyChance(); st.earned = 0; st.served = 0; }
    let guard = 0;
    while (st.total >= st.nextAt && guard++ < 40) {
      st.weather = st.next;
      const at = st.nextAt + rollLength(st.weather, st.nextAt);
      st.next = rollKind(at); st.nextAt = at;
    }
  }

  // Langit digambar ke kanvas terpisah supaya cukup diperbarui sesekali.
  const skyC = layer(640, 170, () => {}), skyG = skyC.getContext('2d');
  let skyStamp = '';
  function paintSky(dither) {
    const stamp = light.sky.map(css).join();
    if (stamp === skyStamp) return;
    skyStamp = stamp;
    const bands = 20, bandH = 170 / bands, colorAt = v => (v < 0.55 ? mixC(light.sky[0], light.sky[1], v / 0.55) : mixC(light.sky[1], light.sky[2], (v - 0.55) / 0.45));
    for (let i = 0; i < bands; i++) { skyG.fillStyle = css(colorAt(i / (bands - 1))); skyG.fillRect(0, Math.floor(i * bandH), 640, Math.ceil(bandH) + 1); }
    if (!dither) return;
    for (let i = 1; i < bands; i++) {
      const y = Math.floor(i * bandH);
      skyG.fillStyle = css(colorAt(i / (bands - 1)));
      for (let x = 0; x < 640; x += 2) skyG.fillRect(x, y - 1, 1, 1);
      skyG.fillStyle = css(colorAt((i - 1) / (bands - 1)));
      for (let x = 1; x < 640; x += 2) skyG.fillRect(x, y, 1, 1);
    }
  }
  function computeLight(dither) {
    const m = minute();
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1].m <= m) i++;
    const a = KEYS[i], b = KEYS[i + 1], k = (m - a.m) / (b.m - a.m);
    const gloom = Math.min(1, fx.cloud * 0.42 + fx.rain * 0.3);
    let sky = a.sky.map((c, n) => mixC(c, b.sky[n], k)), tint = mixC(a.tint, b.tint, k);
    const dark = a.dark + (b.dark - a.dark) * k, bright = 1 - dark * 0.86;
    const grey = [104 * bright + 16, 112 * bright + 18, 128 * bright + 26];
    sky = sky.map((c, n) => mixC(c, mixC(grey, [grey[0] * 1.35, grey[1] * 1.33, grey[2] * 1.28], n / 2), gloom * 0.92));
    tint = mixC(tint, [tint[0] * 0.72, tint[1] * 0.76, tint[2] * 0.84], gloom);
    if (fx.heat > 0.01) tint = mixC(tint, [255, 240, 205], fx.heat * 0.5 * (1 - dark));
    light.sky = sky; light.tint = tint; light.tintCss = css(tint);
    light.dark = Math.min(1, dark + gloom * 0.26 * (1 - dark));
    light.cloud = css(mixC(mixC([255, 250, 242], sky[2], 0.28 + dark * 0.5), [92, 96, 110], fx.rain * 0.72));
    light.cloudLow = css(mixC(mixC([206, 208, 222], sky[1], 0.4 + dark * 0.4), [62, 66, 82], fx.rain * 0.72));
    light.rainCss = css(mixC([190, 205, 228], [150, 165, 205], dark));
    paintSky(dither);
  }

  const shade = (hex, amount = 1) => {
    const c = rgb(hex), l = light.tint;
    return css([c[0] * (1 + (l[0] / 255 - 1) * amount), c[1] * (1 + (l[1] / 255 - 1) * amount), c[2] * (1 + (l[2] / 255 - 1) * amount)]);
  };

  const STARS = Array.from({ length: 90 }, (_, i) => ({ u: noise(i, 81), v: noise(i, 82) * 0.82, big: noise(i, 83) > 0.86, p: noise(i, 84) * 6.28 }));
  const CLOUDS = Array.from({ length: 10 }, (_, i) => ({ u: noise(i, 91), v: 0.06 + noise(i, 92) * 0.42, w: 0.07 + noise(i, 93) * 0.11, speed: 0.6 + noise(i, 94) }));

  function drawSun(g, x, y, w, h, r) {
    const m = minute();
    if (m < 340 || m > 1120) return;
    const k = (m - 345) / 765, cx = x + (0.06 + k * 0.88) * w, cy = y + (0.96 - Math.sin(k * Math.PI) * 0.82) * h;
    const low = Math.max(0, 1 - Math.sin(Math.max(0, Math.min(1, k)) * Math.PI) * 2.4), hide = 1 - fx.cloud * 0.86;
    const core = css(mixC([255, 246, 206], [255, 190, 110], low)), halo = css(mixC([255, 244, 196], [255, 150, 90], low));
    [2.3, 1.7, 1.32].forEach((s, i) => { g.globalAlpha = (0.08 + i * 0.05) * hide * (1 + fx.heat * 0.7); ell(g, cx, cy, Math.round(r * s), Math.round(r * s), halo); });
    g.globalAlpha = 0.96 * hide; ell(g, cx, cy, r, r, core);
    g.globalAlpha = 1;
  }
  function drawMoon(g, x, y, w, h, r) {
    const m = minute(), tm = m >= 1100 ? m - 1100 : m + 340;
    if (tm > 680) return;
    const k = tm / 680, cx = x + (0.08 + k * 0.84) * w, cy = y + (0.92 - Math.sin(k * Math.PI) * 0.78) * h;
    const a = Math.min(1, k * 8, (1 - k) * 8) * (1 - fx.cloud * 0.82);
    if (a <= 0) return;
    g.globalAlpha = 0.12 * a; ell(g, cx, cy, r * 2, r * 2, '#cfd8ff');
    g.globalAlpha = a; ell(g, cx, cy, r, r, '#f1eedc');
    px(g, cx - r * 0.4, cy - r * 0.3, Math.max(1, r * 0.3), Math.max(1, r * 0.25), '#cfcbb8');
    px(g, cx + r * 0.2, cy + r * 0.3, Math.max(1, r * 0.25), Math.max(1, r * 0.2), '#cfcbb8');
    // Bulan berganti bentuk tiap hari dalam siklus delapan hari.
    const cycle = (day() - 1) % 8, off = cycle <= 4 ? cycle / 4 : (8 - cycle) / 4;
    if (off < 1) { g.globalAlpha = a * 0.92; ell(g, cx + (cycle <= 4 ? -1 : 1) * r * (0.35 + off * 1.5), cy, r, r, css(light.sky[1])); }
    g.globalAlpha = 1;
  }
  function drawSky(g, x, y, w, h) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.drawImage(skyC, 0, 0, 640, 170, x, y, w, h);
    const starA = Math.max(0, (light.dark - 0.45) / 0.55) * (1 - fx.cloud * 0.92);
    if (starA > 0.02) STARS.forEach(s => {
      g.globalAlpha = starA * (0.45 + 0.45 * Math.sin(t * 1.4 + s.p));
      px(g, x + s.u * w, y + s.v * h, s.big ? 2 : 1, 1, s.big ? '#fff4d8' : '#cdd6ff');
    });
    g.globalAlpha = 1;
    const r = Math.max(5, Math.round(h * 0.11));
    drawMoon(g, x, y, w, h, r); drawSun(g, x, y, w, h, r);
    const count = Math.ceil(CLOUDS.length * Math.min(1, fx.cloud * 1.08));
    CLOUDS.slice(0, count).forEach(c => {
      const span = w * 1.25, cw = Math.round(c.w * w * (1 + fx.cloud * 0.8)), cx = x - w * 0.12 + ((c.u * span + t * c.speed * (1.5 + fx.wind * 13)) % span), cy = Math.round(y + c.v * h);
      g.globalAlpha = 0.5 + fx.cloud * 0.42;
      px(g, cx, cy, cw, 4, light.cloud); px(g, cx + cw * 0.14, cy - 3, cw * 0.62, 3, light.cloud); px(g, cx + cw * 0.22, cy + 4, cw * 0.82, 2, light.cloudLow);
    });
    g.globalAlpha = 1;
    if (light.dark < 0.5 && fx.rain < 0.1) {
      const k = (t / 46) % 1;
      [[0, 0], [7, 3], [-7, 3], [14, 5]].forEach(([a, b], i) => {
        const bx = x + k * (w + 40) - 20 + a, by = y + h * 0.24 + b + Math.sin(t * 0.7) * 3, f = Math.floor(t * 5 + i) % 2;
        px(g, bx - 2, by - f, 2, 1, '#2d3142'); px(g, bx + 1, by - f, 2, 1, '#2d3142'); px(g, bx, by, 1, 1, '#2d3142');
      });
    }
    if (bolt && flash > 0.25) {
      g.globalAlpha = Math.min(1, flash * 1.5);
      let bx = x + bolt.u * w, by = y;
      bolt.steps.forEach(step => { const nx = bx + step * 3, ny = by + h * 0.11; for (let i = 0; i < 10; i++) px(g, bx + (nx - bx) * i / 10, by + (ny - by) * i / 10, 2, 2, '#f4f1ff'); bx = nx; by = ny; });
      g.globalAlpha = 1;
    }
    g.restore();
  }

  function drawRain(g, x, y, w, h, amount = 1) {
    if (fx.rain < 0.02) return;
    const n = Math.round(fx.rain * 170 * (w / 640 + 0.3) * amount), slant = 0.1 + fx.wind * 0.55, len = 3 + Math.round(fx.rain * 6);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.globalAlpha = 0.24 + fx.rain * 0.26; g.fillStyle = light.rainCss;
    for (let i = 0; i < n; i++) {
      const speed = 240 + noise(i, 3) * 210, py = (t * speed + noise(i, 2) * h * 3) % (h + 12) - 6;
      const span = w + 40, px0 = (((noise(i, 1) * span - py * slant - t * fx.wind * 40) % span) + span) % span;
      g.fillRect(Math.round(x + px0 - 20), Math.round(y + py), 1, len);
      if (slant > 0.35) g.fillRect(Math.round(x + px0 - 21), Math.round(y + py + len), 1, 2);
    }
    g.restore(); g.globalAlpha = 1;
  }
  function drawSplashes(g, x, y, w, h) {
    if (fx.rain < 0.05) return;
    const n = Math.round(fx.rain * 26 * (w / 460));
    g.fillStyle = '#c9d6ea';
    for (let i = 0; i < n; i++) {
      const p = (t / (0.5 + noise(i, 44) * 0.6) + noise(i, 45)) % 1, sx = x + noise(i, 46 + Math.floor(t / (0.5 + noise(i, 44) * 0.6) + noise(i, 45))) * w, sy = y + noise(i, 47) * h, r = 1 + p * 3;
      g.globalAlpha = 0.42 * (1 - p);
      g.fillRect(Math.round(sx - r), Math.round(sy), 1, 1); g.fillRect(Math.round(sx + r), Math.round(sy), 1, 1); g.fillRect(Math.round(sx), Math.round(sy - r * 0.5), 1, 1);
    }
    g.globalAlpha = 1;
  }
  function drawLeaves(g, x, y, w, h) {
    if (fx.wind < 0.55) return;
    const n = Math.round((fx.wind - 0.5) * 22);
    for (let i = 0; i < n; i++) {
      const speed = 70 + noise(i, 61) * 90, span = w + 30, lx = x + ((noise(i, 62) * span + t * speed) % span) - 15, ly = y + noise(i, 63) * h + Math.sin(t * 2.4 + i) * 7, f = Math.floor(t * 7 + i) % 2;
      px(g, lx, ly, 2 + f, 2 - f, i % 3 ? '#7b8f4a' : '#b98a3e');
    }
  }
  function drawAtmosphere(g, x, y, w, h) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    drawLeaves(g, x, y, w, h);
    if (fx.fog > 0.02) {
      g.fillStyle = css(mixC(light.sky[2], [210, 216, 224], 0.55));
      g.globalAlpha = fx.fog * 0.34; g.fillRect(x, y, w, h);
      for (let i = 0; i < 7; i++) {
        const bw = w * (0.3 + noise(i, 71) * 0.4), bx = x - bw * 0.5 + (noise(i, 72) * (w + bw) + t * (3 + i)) % (w + bw), by = y + h * (0.2 + noise(i, 73) * 0.75);
        g.globalAlpha = fx.fog * 0.2; g.fillRect(Math.round(bx), Math.round(by), Math.round(bw), 5 + i % 3 * 3);
      }
    }
    if (fx.heat > 0.02 && light.dark < 0.4) {
      g.fillStyle = '#ffd98a'; g.globalAlpha = fx.heat * 0.09 * (1 - light.dark); g.fillRect(x, y, w, h);
      g.fillStyle = '#fff4cf';
      for (let i = 0; i < 14; i++) {
        const sx = x + noise(i, 75) * w + Math.sin(t * 1.8 + i) * 3, sy = y + h - ((t * (7 + noise(i, 76) * 8) + noise(i, 77) * h * 0.6) % (h * 0.6));
        g.globalAlpha = fx.heat * 0.16; g.fillRect(Math.round(sx), Math.round(sy), 6 + i % 5, 1);
      }
    }
    if (flash > 0.01) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#c8ccff'; g.globalAlpha = Math.min(0.75, flash * 0.75); g.fillRect(x, y, w, h); g.globalCompositeOperation = 'source-over'; }
    g.restore(); g.globalAlpha = 1;
  }

  // Benda luar digelapkan sesuai jam tanpa ikut mewarnai langit di belakangnya.
  const buf = layer(640, 200, () => {}), bufG = buf.getContext('2d'), litC = layer(640, 200, () => {}), litG = litC.getContext('2d');
  function composeOutdoor(g, paint) {
    bufG.clearRect(0, 0, 640, 200); paint(bufG);
    litG.globalCompositeOperation = 'source-over'; litG.clearRect(0, 0, 640, 200); litG.drawImage(buf, 0, 0);
    litG.globalCompositeOperation = 'multiply'; litG.fillStyle = light.tintCss; litG.fillRect(0, 0, 640, 200);
    litG.globalCompositeOperation = 'destination-in'; litG.drawImage(buf, 0, 0);
    litG.globalCompositeOperation = 'source-over';
    g.drawImage(litC, 0, 0);
  }
  const streetCache = { c: null, stamp: '' };
  function litStreet(base) {
    if (!streetCache.c) streetCache.c = layer(640, 360, () => {});
    if (streetCache.stamp !== light.tintCss || streetCache.base !== base) {
      streetCache.base = base;
      const q = streetCache.c.getContext('2d');
      q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 640, 360); q.drawImage(base, 0, 0);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = light.tintCss; q.fillRect(0, 0, 640, 360);
      q.globalCompositeOperation = 'destination-in'; q.drawImage(base, 0, 0);
      q.globalCompositeOperation = 'source-over';
      streetCache.stamp = light.tintCss;
    }
    return streetCache.c;
  }
  // Warna lampu dipisah ke lapisan sendiri: siang kacanya biasa, malam menyala.
  function extractLights(canvas) {
    const lit = { 'ffd27a': [125, 144, 166], 'ffb65c': [100, 120, 142], 'fff0b8': [169, 192, 204], 'e9a95f': [125, 144, 166], 'c9824f': [100, 120, 142] };
    const w = canvas.width, h = canvas.height, q = canvas.getContext('2d'), img = q.getImageData(0, 0, w, h), d = img.data;
    const out = layer(w, h, () => {}), og = out.getContext('2d'), glow = og.createImageData(w, h), e = glow.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] !== 255) continue;
      const to = lit[((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]).toString(16).padStart(6, '0')];
      if (!to) continue;
      e[i] = d[i]; e[i + 1] = d[i + 1]; e[i + 2] = d[i + 2]; e[i + 3] = 255;
      d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2];
    }
    q.putImageData(img, 0, 0); og.putImageData(glow, 0, 0);
    return out;
  }
  const lampLevel = () => Math.max(0, Math.min(1, (light.dark - 0.12) / 0.5));
  function drawLights(g, lights, halo) {
    const k = lampLevel();
    if (k <= 0.01) return;
    g.globalAlpha = k; g.drawImage(lights, 0, 0);
    if (halo) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * 0.85; g.drawImage(halo, 0, 0); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 1;
  }
  function roomLight(g, holes) {
    const d = light.dark, sunny = (1 - d) * (1 - fx.rain * 0.45);
    g.save(); g.beginPath(); g.rect(0, 0, 640, 360);
    holes.forEach(h => g.rect(h.x, h.y, h.w, h.h));
    g.clip('evenodd');
    if (d > 0.02) { g.globalCompositeOperation = 'multiply'; g.fillStyle = css(mixC([255, 255, 255], [176, 170, 206], d)); g.fillRect(0, 0, 640, 360); }
    if (sunny > 0.02) { g.globalCompositeOperation = 'screen'; g.fillStyle = css(mixC([0, 0, 0], [60, 56, 46], sunny * (1 + fx.heat * 0.2))); g.fillRect(0, 0, 640, 360); }
    if (flash > 0.02) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#6d70a0'; g.globalAlpha = Math.min(0.32, flash * 0.32); g.fillRect(0, 0, 640, 360); }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  // Jam dinding kayu dengan jarum, layar digital kecil, dan penanda siang-malam.
  const CLOCK = { x: 602, y: 76, rx: 27, ry: 30 };
  let clockFace = null;
  function paintClockFace(q) {
    const { x: cx, y: cy, rx, ry } = CLOCK;
    q.globalAlpha = 0.34; ell(q, cx + 3, cy + 4, rx, ry, '#120c10'); q.globalAlpha = 1;
    ell(q, cx, cy, rx, ry, '#20130e'); ell(q, cx, cy, rx - 1, ry - 1, '#6d452d');
    for (let a = 0; a < 6.28; a += 0.012) {
      const lit = Math.cos(a + 2.3);
      px(q, cx + Math.cos(a) * (rx - 2), cy + Math.sin(a) * (ry - 2), 1, 1, lit > 0.45 ? '#b9835a' : lit < -0.45 ? '#4a2d1f' : '#875a3c');
    }
    ell(q, cx, cy, rx - 4, ry - 4, '#3a2418'); ell(q, cx, cy, rx - 5, ry - 5, '#d9ab5c');
    ell(q, cx, cy, rx - 6, ry - 6, '#8c6a34'); ell(q, cx, cy, rx - 7, ry - 7, '#f4ead2');
    ell(q, cx + 1, cy + 2, rx - 10, ry - 10, '#efe2c6');
    for (let h = 0; h < 60; h++) {
      const a = h / 60 * Math.PI * 2 - Math.PI / 2, major = h % 5 === 0, quarter = h % 15 === 0;
      if (!major) { if (h % 5 === 2 || h % 5 === 3) continue; px(q, cx + Math.cos(a) * (rx - 8.5), cy + Math.sin(a) * (ry - 8.5), 1, 1, '#b5a080'); continue; }
      for (let r = 0; r < (quarter ? 3 : 2); r++) px(q, cx + Math.cos(a) * (rx - 8 - r), cy + Math.sin(a) * (ry - 8 - r), quarter ? 2 : 1, quarter ? 2 : 1, '#3a2822');
    }
    txtC(q, '12', cx + 1, cy - ry + 13, '#3a2822');
    txt(q, '3', cx + rx - 15, cy - 2, '#3a2822'); txt(q, '9', cx - rx + 12, cy - 2, '#3a2822');
    txtC(q, '6', cx + 1, cy + ry - 17, '#3a2822');
    px(q, cx - 13, cy + 5, 28, 9, '#3a2822'); px(q, cx - 12, cy + 6, 26, 7, '#17131a');
    px(q, cx - 12, cy + 6, 26, 1, '#2c2730');
  }
  function clockLine(g, x0, y0, x1, y1, c, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= n; i++) px(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c);
  }
  function drawWallClock(g) {
    if (!clockFace) clockFace = layer(640, 140, q => { paintClockFace(q); tintLayer(q, 640, 140); });
    g.drawImage(clockFace, 0, 0);
    const { x: cx, y: cy, rx, ry } = CLOCK, m = minute(), night = m < 345 || m >= 1110;
    // Lingkaran kecil berisi matahari atau bulan.
    const dx = cx + 1, dy = cy - 11;
    ell(g, dx, dy, 4, 3, night ? '#27305c' : '#8ec6e6');
    if (night) { ell(g, dx, dy, 2, 2, '#f1eedc'); px(g, dx + 1, dy - 1, 2, 2, '#27305c'); }
    else { ell(g, dx, dy, 2, 2, '#ffc94f'); px(g, dx, dy, 1, 1, '#fff2b8'); }
    txtC(g, timeText(), cx + 1, cy + 7, '#ffbf68');
    const minA = (m % 60) / 60 * Math.PI * 2 - Math.PI / 2, hourA = (m % 720) / 720 * Math.PI * 2 - Math.PI / 2;
    clockLine(g, cx + 1, cy + 1, cx + 1 + Math.cos(hourA) * (rx - 17), cy + 1 + Math.sin(hourA) * (ry - 17), 'rgba(40,25,20,.25)', 2);
    clockLine(g, cx, cy, cx + Math.cos(hourA) * (rx - 17), cy + Math.sin(hourA) * (ry - 17), '#2c1d1b', 2);
    clockLine(g, cx, cy, cx + Math.cos(minA) * (rx - 10), cy + Math.sin(minA) * (ry - 10), '#a33b2f', 1);
    px(g, cx - 1, cy - 1, 3, 3, '#5f2f28'); px(g, cx, cy - 1, 1, 1, '#e8c06a');
  }

  function weatherIcon(g, x, y) {
    const kind = st.weather, night = light.dark > 0.6;
    if (WEATHER[kind].rain > 0 || kind === 'mendung' || kind === 'berawan') {
      px(g, x + 1, y + 1, 6, 3, '#c9d2de'); px(g, x + 2, y, 3, 1, '#e4e9f0');
      if (WEATHER[kind].rain > 0) { px(g, x + 1, y + 5, 1, 2, '#7fb6ea'); px(g, x + 4, y + 5, 1, 2, '#7fb6ea'); if (WEATHER[kind].rain > 0.5) px(g, x + 6, y + 5, 1, 2, '#7fb6ea'); }
      if (kind === 'badai') px(g, x + 3, y + 4, 2, 3, '#ffd94f');
    } else if (kind === 'berangin') { px(g, x, y + 1, 6, 1, '#c9d2de'); px(g, x + 2, y + 3, 6, 1, '#e4e9f0'); px(g, x, y + 5, 5, 1, '#c9d2de'); }
    else if (kind === 'kabut') { [1, 3, 5].forEach((b, i) => px(g, x + i, y + b, 7 - i, 1, '#c9d2de')); }
    else if (night) { ell(g, x + 3, y + 3, 3, 3, '#f1eedc'); px(g, x + 4, y + 1, 3, 3, '#1c1519'); }
    else { ell(g, x + 3, y + 3, 2, 2, kind === 'terik' ? '#ff9a3d' : '#ffd24f'); px(g, x + 3, y, 1, 1, '#ffd24f'); px(g, x + 3, y + 6, 1, 1, '#ffd24f'); px(g, x, y + 3, 1, 1, '#ffd24f'); px(g, x + 6, y + 3, 1, 1, '#ffd24f'); }
  }
  const CHIP = { x: 116, y: 5, h: 13 };
  const chipText = () => timeText() + ' ' + phase();
  const chipRect = () => ({ x: CHIP.x, y: CHIP.y, w: Math.min(164, textW(chipText()) + 21), h: CHIP.h });
  function drawChip(g, mx, my) {
    const r = chipRect(), hot = inRect(r, mx, my);
    hudPlate(g, r.x, r.y, r.w, r.h, hot);
    weatherIcon(g, r.x + 4, r.y + 3);
    txt(g, chipText(), r.x + 15, r.y + 4, hot ? '#ffd98f' : '#fff6e2');
  }
  const temperature = () => {
    const m = minute(), curve = Math.cos((m - 840) / DAY * Math.PI * 2);
    return Math.round(27 + curve * 4 - fx.rain * 4 - fx.cloud + fx.heat * 5 - fx.fog * 2);
  };
  const windText = () => (fx.wind > 0.85 ? 'KENCANG' : fx.wind > 0.55 ? 'SEDANG' : fx.wind > 0.25 ? 'SEPOI' : 'TENANG');
  function drawPanel(g) {
    const x = 170, y = 62, w = 300, h = 212;
    g.globalAlpha = 0.45; px(g, 0, 0, 640, 360, '#120d18'); g.globalAlpha = 1;
    px(g, x + 3, y + 4, w, h, '#120d14');
    px(g, x, y, w, h, '#2c1d1b'); px(g, x + 3, y + 3, w - 6, h - 6, '#5c2f28'); px(g, x + 6, y + 6, w - 12, h - 12, '#efe3c8'); px(g, x + 6, y + 6, w - 12, 1, '#fff6e2');
    txt(g, timeText(), x + 16, y + 16, '#5c2f28', 4);
    txt(g, 'HARI ' + day(), x + 150, y + 17, '#7a5a42');
    txt(g, phase(), x + 150, y + 27, '#5c2f28', 2);
    const stripY = y + 56, stripX = x + 16, stripW = w - 32;
    for (let i = 0; i < stripW; i++) {
      const m = i / stripW * DAY;
      let n = 0; while (n < KEYS.length - 2 && KEYS[n + 1].m <= m) n++;
      const a = KEYS[n], b = KEYS[n + 1], c = mixC(a.sky[1], b.sky[1], (m - a.m) / (b.m - a.m));
      px(g, stripX + i, stripY, 1, 10, css(c));
    }
    const nowX = stripX + minute() / DAY * stripW;
    px(g, nowX - 1, stripY - 2, 3, 14, '#2c1d1b'); px(g, nowX, stripY - 1, 1, 12, '#ffd98f');
    [['00', 0], ['06', 0.25], ['12', 0.5], ['18', 0.75]].forEach(([s, k]) => txt(g, s, stripX + k * stripW, stripY + 13, '#7a5a42'));
    const left = x + 16, right = x + 158, row = i => y + 94 + i * 19;
    const item = (ix, i, label, value, color = '#3a2822') => { txt(g, label, ix, row(i), '#8a6a50'); txt(g, value, ix, row(i) + 8, color); };
    item(left, 0, 'CUACA', WEATHER[st.weather].name, '#5c2f28');
    item(right, 0, 'SUHU', temperature() + ' DERAJAT');
    item(left, 1, 'PELUANG HUJAN', Math.min(95, st.chance + (minute() >= 780 && minute() < 1140 ? 12 : 0)) + '%', '#34507a');
    item(right, 1, 'ANGIN', windText());
    item(left, 2, 'PRAKIRAAN', WEATHER[st.next].name);
    item(right, 2, 'MULAI JAM', clockText(st.nextAt));
    item(left, 3, 'HASIL HARI INI', (Math.round(st.earned) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM', '#3f6b4f');
    item(right, 3, 'TERSAJI', st.served + ' PORSI');
    txtC(g, 'KLIK UNTUK MENUTUP', x + w / 2, y + h - 17, '#7a5a42');
  }

  return {
    // Kunci siang: selama cerita pembuka jam dibekukan di siang hari (Toko Makmur tidak keburu tutup, langit tidak jadi malam).
    setDayLock(v) { dayLock = !!v; },
    update(dt, running) {
      t += dt;
      if (dayLock) {
        const m = minute();
        if (m < 630 || m >= 840) { st.total = Math.floor(st.total / DAY) * DAY + 720; lightT = 0; computeLight(true); }
        running = false;
      }
      if (running) advance(dt * SPEED);
      const w = WEATHER[st.weather], k = 1 - Math.exp(-dt * 0.28);
      Object.keys(fx).forEach(id => { fx[id] += (w[id] - fx[id]) * k; });
      wet += ((fx.rain > 0.04 ? 1 : 0) - wet) * (1 - Math.exp(-dt * (fx.rain > 0.04 ? 0.35 : 0.035)));
      flash = Math.max(0, flash - dt * 2.8);
      if (fx.storm > 0.6) {
        boltT -= dt;
        if (boltT <= 0) {
          boltT = 7 + Math.random() * 15; flash = 0.7 + Math.random() * 0.3; thunderIn = 0.35 + Math.random() * 1.5;
          bolt = { u: 0.12 + Math.random() * 0.76, steps: Array.from({ length: 8 }, () => (Math.random() - 0.5) * 4) };
        }
      }
      if (thunderIn > 0) { thunderIn -= dt; if (thunderIn <= 0 && typeof sfx === 'function') sfx('thunder', (Math.random() - 0.5) * 1.2); }
      const m = minute();
      if (running && m >= 300 && m < 330 && roosterDay !== day() && fx.rain < 0.5) { roosterDay = day(); sfx('rooster'); }
      lightT -= dt;
      if (lightT <= 0) { lightT = 0.8; computeLight(true); }
      soundT -= dt;
      if (soundT <= 0 && typeof Sound !== 'undefined') { soundT = 0.4; Sound.setWeather({ rain: fx.rain, wind: fx.wind, wet, dark: light.dark, morning: m >= 345 && m < 600, busy: this.activity().traffic }); }
    },
    save: () => ({ ...st }),
    load(d) {
      const ok = d && Number.isFinite(d.total) && WEATHER[d.weather] && WEATHER[d.next] && Number.isFinite(d.nextAt);
      if (!ok) { this.reset(); return; }
      Object.assign(st, { total: d.total, weather: d.weather, next: d.next, nextAt: Math.max(d.total + 1, d.nextAt), chance: Number.isFinite(d.chance) ? d.chance : 35, earned: Number.isFinite(d.earned) ? d.earned : 0, served: Number.isFinite(d.served) ? d.served : 0, sleepTo: 0 });
      // Game ditutup saat tidur: sewa sudah dibayar, jadi jamnya tetap dimajukan.
      if (Number.isFinite(d.sleepTo) && d.sleepTo > st.total) advance(d.sleepTo - st.total);
      roosterDay = minute() >= 300 ? day() : -1;
      Object.keys(fx).forEach(id => { fx[id] = WEATHER[st.weather][id]; });
      wet = fx.rain > 0.04 ? 1 : 0; lightT = 0; computeLight(true);
    },
    reset() {
      Object.assign(st, { total: START, weather: 'cerah', next: 'berawan', nextAt: START + 90, chance: 35, earned: 0, served: 0, sleepTo: 0 });
      roosterDay = -1;
      Object.keys(fx).forEach(id => { fx[id] = WEATHER.cerah[id]; });
      wet = 0; lightT = 0; computeLight(true);
    },
    addSale(amount) { st.earned += amount; st.served++; },
    // Keramaian kota 0-1, dipakai bersama oleh mode kota dan pemandangan dari toko.
    activity() {
      const at = list => { const h = minute() / 60; let i = 0; while (i < list.length - 2 && list[i + 1][0] <= h) i++; const [a, x] = list[i], [b, y] = list[i + 1]; return x + (y - x) * (h - a) / (b - a); };
      return {
        traffic: Math.max(0, at(BUSY_CARS) * (1 - fx.rain * 0.26 - fx.storm * 0.22 - fx.fog * 0.12)),
        people: Math.max(0, at(BUSY_PEOPLE) * (1 - fx.rain * 0.62 - fx.storm * 0.25 - fx.heat * 0.18 - fx.fog * 0.2)),
      };
    },
    // Tidur di kos: jam maju bertahap, lalu cuaca langsung menyesuaikan saat bangun.
    get total() { return st.total; },
    beginSleep(at) { st.sleepTo = at; },
    cancelSleep() { st.sleepTo = 0; },
    sleepTo(at) { if (at > st.total) { advance(at - st.total); lightT = Math.min(lightT, 0.1); } },
    endSleep() {
      if (st.sleepTo > st.total) advance(st.sleepTo - st.total);
      st.sleepTo = 0; roosterDay = day();
      Object.keys(fx).forEach(id => { fx[id] = WEATHER[st.weather][id]; });
      wet = fx.rain > 0.04 ? 1 : 0; lightT = 0; computeLight(true);
    },
    // Ramai-sepinya pelanggan mengikuti jam makan dan cuaca.
    crowd() {
      const m = minute();
      const hour = m < 300 ? 0.3 : m < 420 ? 0.7 : m < 660 ? 1 : m < 810 ? 1.5 : m < 1020 ? 0.9 : m < 1230 ? 1.6 : m < 1350 ? 1 : 0.5;
      return hour * (1 - fx.rain * 0.4) * (1 - fx.storm * 0.35) * (1 - fx.heat * 0.12);
    },
    orderWeight(recipe) {
      if (recipe.drink) return 1 + fx.heat * 3;
      if (recipe.soup) return 1 + fx.rain * 2.5;
      return 1;
    },
    get fx() { return fx; }, get wet() { return wet; }, get dark() { return light.dark; }, get lamp() { return lampLevel(); },
    get day() { return day(); }, get minute() { return minute(); }, get earned() { return st.earned; }, get served() { return st.served; },
    get weatherName() { return WEATHER[st.weather].name; },
    timeText, phase, shade, chipRect, extractLights, litStreet, composeOutdoor, drawSky, drawRain, drawSplashes, drawAtmosphere, drawLights, roomLight, drawWallClock, drawChip, drawPanel,
    // Dipakai untuk uji coba cepat dari konsol browser.
    debugSet(minuteOfDay, kind) {
      st.total = Math.floor(st.total / DAY) * DAY + minuteOfDay;
      if (WEATHER[kind]) { st.weather = kind; st.nextAt = st.total + 180; Object.keys(fx).forEach(id => { fx[id] = WEATHER[kind][id]; }); wet = fx.rain > 0.04 ? 1 : 0; }
      lightT = 0; computeLight(true);
    },
  };
})();

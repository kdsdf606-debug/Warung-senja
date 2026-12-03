// Obrolan pelanggan biasa: gelembung bicara kecil di atas kepala, tidak menghentikan game.
//  - Ke pemain (gelembung krem): saat datang, menunggu lama, disajikan, sambil makan, dan pamit.
//  - Antar pelanggan (gelembung abu hijau): dua pelanggan yang duduk bersebelahan ngobrol bergantian.
// Tiap momen hanya 30% kemungkinan ada kata-kata (pendiam lebih jarang, cerewet lebih sering).
// Kalimat dipilih dari kelompok sesuai suasana hati (mood), jam, cuaca, keadaan warung, dan kejadian di game.
// Kalimat yang sudah dipakai dicatat (world.chat) dan tidak dipakai lagi sampai kalimat lain di kelompoknya habis.
// Kumpulan kalimat ada di chatter-lines.js dan chatter-pairs.js (CHAT_TEXT_PARTS).

const CHAT_TEXT_PARTS = [];
const CHAT = { pools: null };

// Format teks:  @nama.kelompok  lalu satu kalimat per baris: TEKS INDONESIA | TEKS INGGRIS
// Obrolan dua orang: baris diawali A atau B (pembicara), antar-obrolan dipisah baris --
function chatParse() {
  const pools = {}; let key = null, cur = null;
  CHAT_TEXT_PARTS.join('\n').split('\n').forEach(raw => {
    const line = raw.trim();
    if (!line || line[0] === '#') return;
    if (line[0] === '@') { key = line.slice(1).trim(); pools[key] = pools[key] || []; cur = null; return; }
    if (!key) return;
    if (line === '--') { cur = null; return; }
    const m = line.match(/^([AB]) (.+)$/), body = m ? m[2] : line, i = body.indexOf(' | ');
    const item = { id: (i < 0 ? body : body.slice(0, i)).trim(), en: (i < 0 ? body : body.slice(i + 3)).trim() };
    if (m) { if (!cur) { cur = []; pools[key].push(cur); } item.sp = m[1] === 'A' ? 0 : 1; cur.push(item); }
    else pools[key].push(item);
  });
  CHAT.pools = pools;
}

function createChatter(api) {
  const CHANCE = 0.3;
  const PERS = ['ramah', 'pendiam', 'cerewet', 'pemilih', 'santai'];
  const PERS_MUL = { ramah: 1, pendiam: 0.5, cerewet: 1.5, pemilih: 1, santai: 1 };
  const MAX_W = 132;
  const bubbles = [];
  let convo = null;

  const phase = () => { const m = World.minute; return m < 300 ? 'larut' : m < 630 ? 'pagi' : m < 900 ? 'siang' : m < 1080 ? 'sore' : m < 1320 ? 'malam' : 'larut'; };
  const weather = () => { const f = World.fx; return f.storm > 0.5 ? 'badai' : f.rain > 0.2 ? 'hujan' : f.heat > 0.5 ? 'terik' : f.fog > 0.5 ? 'kabut' : f.wind > 0.7 ? 'berangin' : f.cloud > 0.7 ? 'mendung' : 'cerah'; };
  const pools = () => { if (!CHAT.pools) chatParse(); return CHAT.pools; };
  const has = k => !!(pools()[k] && pools()[k].length);

  // ---------- suasana hati ----------
  function pickMood(pers) {
    const wx = weather(), ph = phase();
    const w = { senang: 3, biasa: 4, capek: 1.5, sedih: 1, kesal: 1, buru: 1.2 };
    if (wx === 'hujan' || wx === 'badai') { w.sedih += 1; w.kesal += 0.8; w.senang -= 0.6; }
    if (wx === 'terik') { w.kesal += 1.5; w.capek += 1; }
    if (wx === 'cerah') w.senang += 1;
    if (wx === 'mendung' || wx === 'kabut') w.sedih += 0.6;
    if (ph === 'pagi') { w.buru += 2; w.capek += 0.8; }
    if (ph === 'siang') w.buru += 1.5;
    if (ph === 'sore') w.senang += 0.6;
    if (ph === 'malam') { w.capek += 1.5; w.senang += 0.5; }
    if (ph === 'larut') { w.capek += 2.5; w.sedih += 1; w.buru = 0.3; }
    if (pers === 'santai') { w.buru = 0.2; w.kesal *= 0.5; w.senang += 1; }
    if (pers === 'pemilih') w.kesal += 0.6;
    if (pers === 'ramah') w.senang += 1.5;
    let n = Object.values(w).reduce((a, b) => a + Math.max(0, b), 0) * Math.random();
    for (const [k, v] of Object.entries(w)) { n -= Math.max(0, v); if (n <= 0) return k; }
    return 'biasa';
  }
  function st(p) {
    if (!p._ch) { const pers = PERS[Math.abs(Math.floor(p.seed || 0)) % PERS.length]; p._ch = { pers, mood: pickMood(pers), done: {} }; }
    return p._ch;
  }

  // ---------- kejadian di game yang bisa jadi bahan gosip ----------
  function flags() {
    const w = api.world(), out = [], done = w.evDone || {};
    Object.keys(done).forEach(k => out.push('ev' + k));
    if (w.raka && w.raka.stage >= 1) out.push('raka');
    if (w.raka && w.raka.stage >= 3) out.push('raka3');
    if (w.wulan && w.wulan.stage >= 1) out.push('wulan');
    if (w.wulan && w.wulan.stage >= 3) out.push('wulan3');
    if (w.mirah && w.mirah.stage >= 1) out.push('mirah');
    if (w.mirah && w.mirah.stage >= 3) out.push('mirah3');
    if ((w.blackoutEp || 0) >= 1 || w.blackoutDone) out.push('blackout');
    if (w.loan && w.loan.bartoCame) out.push('barto');
    if (api.seatCount() > 4) out.push('besar');
    [['ht', 'hantu'], ['tb', 'taruhan'], ['pr', 'perantau']].forEach(([k, n]) => { const r = w[k + 'S']; if (r && r.stage >= 1) out.push(n); if (r && r.stage >= 3) out.push(n + '3'); });
    return out.filter(f => has('gs.' + f) || has('gp.' + f));
  }

  // ---------- memilih kalimat tanpa mengulang ----------
  function hist() { const w = api.world(); if (!w.chat || !w.chat.used) w.chat = { used: {} }; return w.chat; }
  function take(key) {
    const pool = pools()[key]; if (!pool || !pool.length) return null;
    const used = hist().used[key] || (hist().used[key] = []);
    let free = pool.map((_, i) => i).filter(i => !used.includes(i));
    if (!free.length) { used.splice(0, Math.ceil(used.length / 2)); free = pool.map((_, i) => i).filter(i => !used.includes(i)); }
    const i = free[Math.floor(Math.random() * free.length)];
    used.push(i);
    return pool[i];
  }
  // pilih kelompok: [kunci, bobot]; kelompok yang lebih banyak sisa kalimatnya sedikit lebih disukai
  function pickKey(list) {
    // kelompok yang semua kalimatnya baru saja terpakai jauh lebih jarang dipilih
    const fresh = k => { const used = (hist().used[k] || []).length, n = pools()[k].length; return used >= n ? 0.12 : 1; };
    const ok = list.filter(([k, w]) => w > 0 && has(k)).map(([k, w]) => [k, w * fresh(k)]);
    if (!ok.length) return null;
    let n = ok.reduce((a, [, w]) => a + w, 0) * Math.random();
    for (const [k, w] of ok) { n -= w; if (n <= 0) return k; }
    return ok[0][0];
  }

  // ---------- gelembung ----------
  const gw = ch => (ch === ' ' ? 3 : GLYPHS[ch] ? GLYPHS[ch].split(' ')[0].length + 1 : 0);
  const width = s => [...s].reduce((n, ch) => n + gw(ch), -1);
  function wrap(s) { const out = []; let cur = ''; s.split(' ').forEach(w => { const t = cur ? cur + ' ' + w : w; if (width(t) > MAX_W && cur) { out.push(cur); cur = w; } else cur = t; }); if (cur) out.push(cur); return out; }
  function glyphs(g, s, x, y, c) {
    g.fillStyle = c;
    for (const ch of s) {
      if (ch === ' ') { x += 3; continue; }
      const rows = GLYPHS[ch] ? GLYPHS[ch].split(' ') : null; if (!rows) continue;
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') g.fillRect(x + i, y + j, 1, 1); });
      x += rows[0].length + 1;
    }
  }
  // selalu di atas gelembung pesanan, bintang, dan label kembalian (meja depan y 72+, meja belakang y 47+)
  const anchorY = seat => (api.isTable(seat) ? 44 : 68);
  function layout(b) {
    const lines = wrap(b.text), w = Math.max(...lines.map(width)) + 14, h = lines.length * 9 + 8;
    const ax = api.seatX(b.seat), x = Math.round(Math.min(634 - w, Math.max(6, ax - w / 2 + (b.dir || 0) * 22))), y = Math.round(anchorY(b.seat) - h - 7);
    return { lines, x, y, w, h, ax };
  }
  const overlaps = (a, b) => a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 4 && b.y < a.y + a.h + 4;
  function fill(s, p) {
    return s.replace(/\{MENU\}/g, p && p.order && RECIPES[p.order] ? api.dishName(p.order) : pick2('INI', 'THIS'))
      .replace(/\{JAM\}/g, World.timeText()).replace(/\{HARI\}/g, String(World.day));
  }
  function push(seat, item, kind, dir, mood) {
    const p = api.guests()[seat], text = fill(pick2(item.id, item.en), p);
    const b = { seat, text, kind, dir: dir || 0, mood, t: 0, life: Math.min(6.5, Math.max(3.2, 2.4 + text.length * 0.045)) };
    const r = layout(b);
    if (bubbles.some(o => overlaps(r, layout(o)))) return false;
    bubbles.push(b);
    return true;
  }

  // ---------- momen tiap pelanggan ----------
  const E = () => EAT_TIME;
  const MOMENTS = [
    ['arrive', p => p.state === 'think' || (p.state === 'wait' && p.t < 12)],
    ['wait1', p => p.state === 'wait' && p.t > 32],
    ['wait2', p => p.state === 'wait' && p.t > 75],
    ['served', p => p.state === 'eat' && p.t > 1.2 && p.t < 7],
    ['mid', p => p.state === 'eat' && p.t > E() * 0.3 && p.t < E() * 0.8],
    ['leave', p => p.state === 'eat' && p.t > E() - 6 && p.t < E() - 1.5],
  ];
  const stars = p => Math.max(1, Math.min(3, p.stars || 2));
  function neighbor(i) {
    const g = api.guests(), okP = q => q && !q.ev && (q.state === 'wait' || q.state === 'eat' || q.state === 'think');
    const cands = api.isTable(i) ? [4 + ((i - 4) ^ 1)] : [i - 1, i + 1].filter(j => j >= 0 && j < 4);
    const free = cands.filter(j => okP(g[j]) && !bubbles.some(b => b.seat === j));
    return free.length ? free[Math.floor(Math.random() * free.length)] : -1;
  }
  function startConvo(i, j) {
    const fl = flags(), wx = weather(), ph = phase();
    const keys = [['pair.umum', 3], ['pair.' + wx, 1.6], ['pair.' + ph, 1.4], ['pair.' + st(api.guests()[i]).mood, 1]];
    if (fl.length && Math.random() < 0.4) fl.forEach(f => keys.push(['gs.' + f, 2]));
    const key = pickKey(keys); if (!key) return false;
    const lines = take(key); if (!lines || !Array.isArray(lines)) return false;
    const a = Math.min(i, j), b = Math.max(i, j);
    convo = { seats: [a, b], lines, k: 0, wait: 0, mood: st(api.guests()[i]).mood };
    return true;
  }
  function say(i, p, m) {
    const c = st(p), s = stars(p), wx = weather(), ph = phase(), mood = c.mood, g = api.guests();
    let keys = [];
    if (m === 'arrive') keys = [['arrive.' + mood, 3], ['arrive.' + wx, 1.2], ['arrive.' + ph, 1.2]];
    if (m === 'wait1') keys = [['wait.' + mood, 1]];
    if (m === 'wait2') keys = [['wait2', 1]];
    if (m === 'served') keys = [['served' + s, 1]];
    if (m === 'mid') {
      const j = !convo && Math.random() < 0.7 ? neighbor(i) : -1;
      if (j >= 0 && startConvo(i, j)) return;
      keys = [['taste' + s, 2.4], ['mid.' + mood, 1.4], ['mid.' + wx, 1], ['mid.' + ph, 1]];
      if (s === 3) keys.push(['taste3.' + mood, 1.6]);
      const n = g.filter(Boolean).length;
      if (n >= 3) keys.push(['mid.ramai', 0.8]);
      if (n === 1) keys.push(['mid.sepi', 0.8]);
      if (api.dirty() >= 3) keys.push(['mid.kotor', 1.2]);
      if (api.radio()) keys.push(['mid.radio', 0.8]);
      if (api.seatCount() > 4) keys.push(['mid.besar', 0.5]);
      flags().forEach(f => keys.push(['gp.' + f, 0.35]));
    }
    if (m === 'leave') keys = c.better ? [['leave.better', 2], ['leave' + s, 1]] : [['leave' + s, 1]];
    const key = pickKey(keys); if (!key) return;
    const item = take(key); if (!item || Array.isArray(item)) return;
    push(i, item, 'player', 0, mood);
  }

  return {
    clear() { bubbles.length = 0; convo = null; },
    update(dt) {
      if (api.blocked()) { bubbles.length = 0; convo = null; return; }
      const g = api.guests();
      for (let k = bubbles.length - 1; k >= 0; k--) {
        const b = bubbles[k]; b.t += dt;
        if (b.t >= b.life || (!g[b.seat] && b.t < b.life - 0.4)) bubbles.splice(k, 1);
      }
      // obrolan dua orang: baris berikutnya setelah gelembung sebelumnya hilang
      if (convo) {
        const [a, b] = convo.seats, ok = q => q && !q.ev && q.state !== 'leave' && q.state !== 'pay';
        if (!ok(g[a]) || !ok(g[b])) convo = null;
        else if (!bubbles.some(q => q.convo)) {
          convo.wait += dt;
          if (convo.wait >= (convo.k ? 0.45 : 0)) {
            if (convo.k >= convo.lines.length) convo = null;
            else {
              const line = convo.lines[convo.k], seat = convo.seats[line.sp];
              if (api.atFront() && push(seat, line, 'npc', line.sp ? -1 : 1, convo.mood)) { bubbles[bubbles.length - 1].convo = true; convo.k++; convo.wait = 0; }
              else if (convo.wait > 12) convo = null;
            }
          }
        }
      }
      if (!api.atFront()) return;
      g.forEach((p, i) => {
        if (!p || p.ev) return;
        const c = st(p);
        // suasana hati berubah: menunggu lama bikin kesal, masakan enak bikin hati membaik
        if (p.state === 'wait' && p.t > 50 && c.pers !== 'santai' && c.mood !== 'kesal' && !c.waited) { c.waited = true; if (Math.random() < 0.6) c.mood = 'kesal'; }
        if (p.state === 'eat' && !c.ate) {
          c.ate = true;
          if (p.stars >= 3 && ['sedih', 'capek', 'kesal'].includes(c.mood) && Math.random() < 0.6) c.better = true;
          if (p.stars <= 1 && Math.random() < 0.5) c.mood = 'kesal';
        }
        if (bubbles.some(b => b.seat === i) || (convo && convo.seats.includes(i))) return;
        for (const [m, cond] of MOMENTS) {
          if (c.done[m] || !cond(p)) continue;
          c.done[m] = true;
          if (Math.random() < CHANCE * (PERS_MUL[c.pers] || 1)) say(i, p, m);
          break;
        }
      });
    },
    draw(g) {
      if (api.blocked()) return;
      bubbles.forEach(b => {
        const r = layout(b), k = Math.min(1, b.t / 0.18, (b.life - b.t) / 0.3), rise = Math.round((1 - Math.min(1, b.t / 0.18)) * 3);
        if (k <= 0) return;
        const npc = b.kind === 'npc', y = r.y + rise;
        const fillC = npc ? '#e4ebe6' : '#fbf3e1', hi = npc ? '#f4f8f5' : '#fffaf0', ink = npc ? '#24332d' : '#3a2822';
        const edge = npc ? '#33433d' : b.mood === 'kesal' ? '#6b2a22' : b.mood === 'sedih' ? '#2e3a55' : '#2c1d1b';
        g.globalAlpha = k * 0.35; px(g, r.x + 2, y + 3, r.w, r.h, '#120c10');
        g.globalAlpha = k;
        px(g, r.x - 1, y, r.w + 2, r.h, edge); px(g, r.x, y - 1, r.w, r.h + 2, edge);
        px(g, r.x, y, r.w, r.h, fillC); px(g, r.x + 1, y, r.w - 2, 1, hi);
        const tx = Math.round(Math.min(r.x + r.w - 8, Math.max(r.x + 6, r.ax + b.dir * 10))), by = y + r.h;
        [[3, 0], [2, 1], [1, 2], [0, 3]].forEach(([d, j]) => { px(g, tx - d, by + j, d * 2 + 1, 1, fillC); px(g, tx - d - 1, by + j, 1, 1, edge); px(g, tx + d + 1, by + j, 1, 1, edge); });
        px(g, tx, by + 4, 1, 1, edge);
        if (npc) px(g, r.x + 3, y + 3, 2, r.h - 6, '#8fa89c');
        r.lines.forEach((l, i) => glyphs(g, l, r.x + (npc ? 9 : 7), y + 5 + i * 9, ink));
        g.globalAlpha = 1;
      });
    },
    // untuk pengujian
    debug: () => ({ bubbles: bubbles.map(b => ({ seat: b.seat, text: b.text, kind: b.kind })), convo: convo && { seats: convo.seats, k: convo.k, n: convo.lines.length }, moods: api.guests().map(p => p && p._ch ? p._ch.mood + '/' + p._ch.pers : null) }),
    say: (seat, key) => { const p = api.guests()[seat]; const item = take(key); if (p && item && !Array.isArray(item)) return push(seat, item, 'player', 0, st(p).mood); if (Array.isArray(item)) { convo = { seats: [seat, seat + 1], lines: item, k: 0, wait: 0, mood: 'biasa' }; return true; } return false; },
    flags, pools,
  };
}

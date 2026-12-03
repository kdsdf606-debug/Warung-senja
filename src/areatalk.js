// Obrolan di luar warung (kebun, nanti pelabuhan, bus, dll.): panel dialog yang sama gayanya dengan event warung,
// tapi berdiri sendiri (tidak butuh pelanggan/masakan). Naskah memakai format buildRounds (event.js):
// node = { lines: [{ id, en, sp? }], choices: [{ t: { id, en }, mood, next }], next, end }.
// Gaya v27: panel gelap di BAWAH layar, potret besar tokoh berdiri di samping (kiri/kanan) dan badannya
// tertutup panel, papan nama oranye di tepi atas panel, pilihan berupa daftar teks dengan penanda segitiga.
// opts: { look (npcSprite), side: 'left'|'right' }. Potret masuk dengan geser + memudar, keluar memudar.

function createAreaTalk(opts = {}) {
  const PANEL = { x: 36, y: 228, w: 568, h: 124 }, TEXT_W = PANEL.w - 24, CHAR_SPEED = 55;
  const PORT = { scale: 2.6, side: opts.side === 'right' ? 'right' : 'left' };
  let portrait = null, inT = 0, outT = 0;
  let talk = null, node = null, line = 0, chars = 0, mood = 0, picks = 0, total = 6, name = () => '', onEnd = null, fill = s => s, t = 0, mouse = [0, 0];

  const say = l => fill(pick2(l.id, l.en));
  const cur = () => talk[node];
  const curLine = () => say(cur().lines[line]);
  const lastLine = () => line >= cur().lines.length - 1;
  const typed = () => chars >= curLine().length;
  const showChoices = () => lastLine() && typed() && !!cur().choices;
  const nextOf = nx => (typeof nx === 'function' ? nx({ mood }) : nx);

  const gw = ch => (ch === ' ' ? 3 : GLYPHS[ch] ? GLYPHS[ch].split(' ')[0].length + 1 : 0);
  const width = s => [...s].reduce((n, ch) => n + gw(ch), -1);
  function draw1(g, s, x, y, c, z = 1) {
    x = Math.round(x); y = Math.round(y); g.fillStyle = c;
    for (const ch of s) {
      if (ch === ' ') { x += 3 * z; continue; }
      const rows = GLYPHS[ch] ? GLYPHS[ch].split(' ') : null; if (!rows) continue;
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') g.fillRect(x + i * z, y + j * z, z, z); });
      x += (rows[0].length + 1) * z;
    }
  }
  function wrap(s, maxW) { const out = []; let c = ''; s.split(' ').forEach(w => { const tt = c ? c + ' ' + w : w; if (width(tt) * 2 > maxW && c) { out.push(c); c = w; } else c = tt; }); if (c) out.push(c); return out; }
  const choiceRect = i => ({ x: PANEL.x + 10, y: PANEL.y + 46 + i * 24, w: PANEL.w - 20, h: 20 });

  function go(id) { node = id; line = 0; chars = 0; sfx('ticket'); }
  function finish(end) { const cb = onEnd; talk = null; node = null; outT = 0.35; if (cb) cb(end, mood); }
  function advance() {
    const n = cur();
    if (!lastLine()) { line++; chars = 0; sfx('uiTap'); return; }
    if (n.choices) return;
    if (n.next) { go(nextOf(n.next)); return; }
    finish(n.end);
  }

  return {
    active: () => !!talk,
    // talkObj: kumpulan node; start: id node awal; o: { name(), picks, fill(s), onEnd(end, mood) }
    open(talkObj, start, o = {}) {
      talk = talkObj; inT = 0; outT = 0; mood = 0; picks = 0; total = o.picks || 6; name = o.name || (() => ''); fill = o.fill || (s => s); onEnd = o.onEnd || null;
      go(start);
    },
    close() { talk = null; node = null; outT = 0; },
    move(x, y) { mouse = [x, y]; },
    update(dt) { t += dt; inT = Math.min(1, inT + dt / 0.28); outT = Math.max(0, outT - dt); if (talk) chars = Math.min(curLine().length, chars + dt * CHAR_SPEED); },
    clickable(x, y) { if (!talk) return false; if (showChoices()) return cur().choices.some((_, i) => inRect(choiceRect(i), x, y)); return true; },
    down(x, y) {
      if (!talk) return false;
      mouse = [x, y];
      if (!typed()) { chars = curLine().length; return true; }
      if (showChoices()) {
        const i = cur().choices.findIndex((_, k) => inRect(choiceRect(k), x, y));
        if (i >= 0) { const ch = cur().choices[i]; mood += ch.mood || 0; picks++; go(nextOf(ch.next)); }
        return true;
      }
      advance();
      return true;
    },
    state: () => ({ active: !!talk, node, line, picks, mood, choices: !!talk && showChoices(), typed: !!talk && typed() }),
    draw(g) {
      if (!talk && outT <= 0) return;
      // potret tokoh: berdiri di samping, bagian bawah badan tertutup panel
      if (opts.look) {
        if (!portrait) portrait = npcSprite(opts.look);
        const w = CHAR_W * PORT.scale, h = CHAR_H * PORT.scale, k = talk ? 1 - Math.pow(1 - inT, 3) : outT / 0.35;
        const slide = Math.round((1 - k) * 46) * (PORT.side === 'left' ? -1 : 1);
        const typing = talk && !typed() ? Math.round(Math.abs(Math.sin(t * 9))) : 0;
        const x = (PORT.side === 'left' ? 14 : 640 - 14 - w) + slide, y = PANEL.y - Math.round(h * 0.86) + Math.round(Math.sin(t * 1.7)) - typing;
        g.globalAlpha = 0.18 * k; g.fillStyle = '#120c14'; g.fillRect(0, 0, 640, 360);
        g.globalAlpha = Math.max(0, Math.min(1, k)); g.imageSmoothingEnabled = false;
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + w * 0.2, PANEL.y - 4, w * 0.6, 4);
        g.drawImage(portrait, Math.round(x), y, w, h); g.globalAlpha = 1;
      }
      if (!talk) return;
      const P = PANEL, side = PORT.side;
      // panel gelap berbingkai dua garis terang, sudut terpotong
      g.globalAlpha = 0.25; g.fillStyle = '#120c14'; g.fillRect(0, P.y - 20, 640, 380 - P.y); g.globalAlpha = 1;
      const cut = 6;
      const shape = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x + cut, y, w - cut * 2, h); g.fillRect(x, y + cut, w, h - cut * 2); for (let i = 1; i < cut; i++) { g.fillRect(x + cut - i, y + i, 1, h - i * 2); g.fillRect(x + w - cut + i - 1, y + i, 1, h - i * 2); } };
      shape(P.x - 3, P.y - 3, P.w + 6, P.h + 6, '#0d0a0e');
      shape(P.x - 2, P.y - 2, P.w + 4, P.h + 4, '#e9dcc0');
      shape(P.x - 1, P.y - 1, P.w + 2, P.h + 2, '#0d0a0e');
      shape(P.x, P.y, P.w, P.h, '#231b24');
      g.fillStyle = '#2d2330'; g.fillRect(P.x + cut, P.y + 1, P.w - cut * 2, 1);
      g.fillStyle = '#6b5a4e'; g.fillRect(P.x + 10, P.y + P.h - 5, P.w - 20, 1);
      // papan nama oranye, di sisi potret
      const nm = name(), nw = width(nm) + 16, nx = side === 'left' ? P.x + 150 : P.x + P.w - 150 - nw;
      g.fillStyle = '#0d0a0e'; g.fillRect(nx - 1, P.y - 12, nw + 2, 15);
      g.fillStyle = '#e8834a'; g.fillRect(nx, P.y - 11, nw, 13);
      g.fillStyle = '#ffb27a'; g.fillRect(nx, P.y - 11, nw, 1);
      draw1(g, nm, nx + 8, P.y - 7, '#2a1510');
      for (let k = 0; k < total; k++) { g.fillStyle = k < picks ? '#e8834a' : '#4a3d45'; g.fillRect(P.x + P.w - 12 - total * 9 + k * 9, P.y + 8, 6, 6); }
      const full = curLine(), shown = full.slice(0, Math.floor(chars));
      let used = 0;
      wrap(full, TEXT_W - 100).forEach((ln, k) => { const part = shown.slice(used, used + ln.length); used += ln.length + 1; draw1(g, part, P.x + 14, P.y + 12 + k * 15, '#f4ead5', 2); });
      if (showChoices()) {
        g.fillStyle = '#4a3d45'; g.fillRect(P.x + 14, P.y + 43, P.w - 28, 1);
        cur().choices.forEach((ch, i) => {
          const r = choiceRect(i), hot = inRect(r, mouse[0], mouse[1]);
          if (hot) { g.globalAlpha = 0.5; g.fillStyle = '#3a2b33'; g.fillRect(r.x, r.y, r.w, r.h); g.globalAlpha = 1; }
          const ax = r.x + 8 + (hot ? Math.round(Math.sin(t * 8)) + 1 : 0), ay = r.y + 6;
          g.fillStyle = hot ? '#ffd98f' : '#8a7a6a';
          for (let k = 0; k < 4; k++) g.fillRect(ax + k, ay + k, 1, 8 - k * 2);
          draw1(g, say(ch.t), r.x + 20, r.y + 5, hot ? '#ffd98f' : '#d9ccb4', 2);
        });
      } else if (typed()) {
        const bob = Math.round(Math.sin(t * 5)), x = P.x + P.w - 18, y = P.y + P.h - 16 + bob;
        g.fillStyle = '#e8834a'; g.fillRect(x, y, 7, 1); g.fillRect(x + 1, y + 1, 5, 1); g.fillRect(x + 2, y + 2, 3, 1); g.fillRect(x + 3, y + 3, 1, 1);
        const tap = pick2('KETUK', 'TAP'); draw1(g, tap, x - 4 - width(tap), P.y + P.h - 15, '#8a7a6a');
      }
    },
  };
}

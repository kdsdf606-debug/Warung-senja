// Jam meja (meja tengah, tampilan DEPAN): regulator kecil dari walnut dan kuningan tua, kepala bundar, jendela bandul.
// Sprite 41 x 54, diletakkan di DeskClock.x / y (di kiri meja tengah, di bawah toples kerupuk).
// Digambar tiap frame dari ambient.room(); jarum jam/menit mengikuti waktu game, jarum detik dan bandul mengikuti waktu ambient (selaras dengan bunyi clockTick).
const DeskClock = (() => {
const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const noise=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const p=hex(a),q=hex(b);return '#'+[0,1,2].map(i=>Math.round(p[i]+(q[i]-p[i])*t).toString(16).padStart(2,'0')).join('')};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function ell(g,cx,cy,rx,ry,c){g.fillStyle=c;for(let j=-ry;j<=ry;j++){const s=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+0.3))**2)));g.fillRect(Math.round(cx-s),Math.round(cy+j),s*2+1,1)}}
// ---------- ukuran dan palet ----------
const W = 41, H = 54, CX = 20.5, CY = 16.5;          // titik tengah muka (tengah piksel 20,16)
const WOOD = ['#241711', '#3d281f', '#4a2c1f', '#5f3d2c', '#82593c', '#a57a54'];   // gelap ke terang
const BRASS = ['#3e2f16', '#5e4824', '#7a6030', '#9a7c3e', '#b8964a'];            // kuningan tua, tanpa kilap putih
const ink = '#2c1d1b', rim = '#1f1410';
const ramp = (arr, t) => arr[Math.max(0, Math.min(arr.length - 1, Math.round(t * (arr.length - 1))))];

// ---------- bagian diam (digambar sekali) ----------
function paintBase() {
  const c = mk(W, H), g = c.getContext('2d');
  // bayangan di meja
  g.globalAlpha = 0.38; ell(g, 20, 52, 19, 2, '#120a08'); g.globalAlpha = 1;
  // alas: walnut dengan inlay kuningan
  px(g, 4, 52, 3, 1, rim); px(g, 34, 52, 3, 1, rim);
  px(g, 2, 46, 37, 6, WOOD[2]);
  px(g, 3, 46, 35, 1, WOOD[5]); px(g, 2, 47, 37, 1, WOOD[4]); px(g, 2, 46, 1, 6, WOOD[3]);
  px(g, 38, 47, 1, 5, WOOD[1]); px(g, 2, 51, 37, 1, WOOD[0]);
  for (let x = 4; x < 37; x += 1) if (noise(x, 3.1) > 0.7) px(g, x, 48 + (noise(x, 9) > 0.5 ? 1 : 0), 2, 1, WOOD[1]);
  px(g, 6, 49, 29, 1, BRASS[2]); px(g, 6, 49, 29, 1, BRASS[2]); px(g, 6, 49, 12, 1, BRASS[3]); px(g, 6, 50, 29, 1, BRASS[0]);
  [[3, 49], [36, 49]].forEach(([x, y]) => { px(g, x, y, 2, 2, BRASS[2]); px(g, x, y, 1, 1, BRASS[4]); });
  // badan (trunk) walnut
  px(g, 11, 30, 19, 17, WOOD[2]);
  px(g, 11, 30, 1, 17, WOOD[4]); px(g, 12, 30, 1, 17, WOOD[3]); px(g, 29, 30, 1, 17, WOOD[0]); px(g, 28, 30, 1, 17, WOOD[1]);
  for (let y = 31; y < 46; y++) if (noise(3.3, y) > 0.55) px(g, 12 + (y % 3), y, 1, 1, WOOD[1]);
  // jendela kaca: bingkai kuningan + ruang gelap
  px(g, 13, 33, 15, 13, BRASS[1]); px(g, 13, 33, 15, 1, BRASS[3]); px(g, 13, 33, 1, 13, BRASS[2]); px(g, 27, 33, 1, 13, BRASS[0]); px(g, 13, 45, 15, 1, BRASS[0]);
  px(g, 14, 34, 13, 11, '#16100e');
  px(g, 14, 34, 13, 1, '#0d0908'); px(g, 14, 35, 1, 10, '#0d0908');
  for (let y = 36; y < 45; y++) px(g, 15, y, 11, 1, y < 40 ? '#1d1511' : '#241b15');   // papan belakang
  px(g, 15, 44, 11, 1, '#2d2218');
  // engsel bandul (kuningan kecil)
  px(g, 19, 34, 3, 1, BRASS[3]); px(g, 20, 35, 1, 1, BRASS[4]);

  // ---------- kepala bundar ----------
  const R_CASE = 16.5, R_BEZEL = 14.5, R_FACE = 12.5;
  const L = [-0.62, -0.78];                           // arah cahaya (kiri atas)
  for (let y = 0; y < 34; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - CX, dy = y + 0.5 - CY, d = Math.hypot(dx, dy);
    if (d > R_CASE) continue;
    const lit = d ? (dx * L[0] + dy * L[1]) / d : 0;        // -1..1
    let col;
    if (d > R_BEZEL) {                                     // bingkai kayu
      const t = 0.5 + lit * 0.42 + (noise(x, y) - 0.5) * 0.12;
      col = ramp(WOOD, t * 0.9 + 0.1);
      if (d > R_CASE - 0.9) col = lit > 0 ? WOOD[3] : WOOD[0];
    } else if (d > R_FACE + 1) {                             // cincin kuningan luar
      const t = 0.45 + lit * 0.42;
      col = ramp(BRASS, t);
      if (d > R_BEZEL - 0.8) col = lit > 0.2 ? BRASS[3] : BRASS[1];
    } else if (d > R_FACE) {                                 // bibir dalam kuningan (terbalik terhadap cahaya)
      col = ramp(BRASS, 0.35 - lit * 0.3);
    } else {                                                 // muka krem pudar
      let col0 = mix('#d9cdac', '#b9a881', Math.pow(d / R_FACE, 3) * 0.85);
      if (d > R_FACE - 2 && lit > 0.2) col0 = mix(col0, '#a89870', Math.min(1, lit) * 0.55);   // bayangan bibir
      const n = noise(x * 1.3, y * 1.7);
      if (n > 0.93) col0 = mix(col0, '#a99968', 0.5); else if (n < 0.04) col0 = mix(col0, '#efe6c8', 0.5);
      col = col0;
    }
    px(g, x, y, 1, 1, col);
  }
  // leher: sambungan kepala ke badan
  px(g, 17, 32, 7, 1, BRASS[1]); px(g, 17, 32, 3, 1, BRASS[2]);
  // tanda jam di muka (12 diganti jendela matahari / bulan)
  const tick = (k, r0, r1, w) => {
    const a = k / 12 * Math.PI * 2 - Math.PI / 2;
    for (let r = r0; r <= r1; r += 0.35) {
      const x = Math.floor(CX + Math.cos(a) * r), y = Math.floor(CY + Math.sin(a) * r);
      px(g, x, y, 1, 1, ink);
      if (w > 1) px(g, x + (Math.abs(Math.cos(a)) > 0.7 ? 0 : 1), y + (Math.abs(Math.cos(a)) > 0.7 ? 1 : 0), 1, 1, ink);
    }
  };
  for (let k = 1; k < 12; k++) k % 3 === 0 ? tick(k, 9, 11.6, 2) : tick(k, 10.3, 11.6, 1);
  // 12: pita kecil di bawah jendela
  px(g, 20, 14, 1, 1, '#8e7a50');
  // jendela matahari/bulan: bingkai kuningan
  for (let y = 5; y < 15; y++) for (let x = 15; x < 26; x++) {
    const d = Math.hypot(x + 0.5 - 20.5, y + 0.5 - 10.5);
    if (d <= 3.5 && d > 2.7) px(g, x, y, 1, 1, ((x - 20.5) * L[0] + (y - 10.5) * L[1]) > 0 ? BRASS[1] : BRASS[3]);
    if (d <= 2.7) px(g, x, y, 1, 1, '#16100e');
  }
  // sekrup kuningan kecil di bingkai kayu (empat arah)
  [[20, 1], [20, 31], [5, 16], [36, 16]].forEach(([x, y]) => { px(g, x, y, 1, 1, BRASS[3]); });
  return c;
}

// ---------- sub-dial matahari / bulan ----------
function drawAperture(g, m, t) {
  const night = m < 345 || m >= 1110, dusk = (m >= 1020 && m < 1110) || (m >= 345 && m < 420);
  const sky = night ? '#262d4c' : dusk ? '#8c5a40' : '#6f8f9f', sky2 = night ? '#1b2139' : dusk ? '#6e4434' : '#5f7d8c';
  // posisi benda: busur melintas tiap 12 jam (06:00-18:00 matahari, 18:00-06:00 bulan)
  const p = Math.min(1, Math.max(0, night ? (((m - 1110 + 1440) % 1440) / 735) : ((m - 345) / 765)));
  const bx = 20.5 + (p - 0.5) * 4.6, by = 12.6 - Math.sin(p * Math.PI) * 3.0;
  for (let y = 7; y < 14; y++) for (let x = 17; x < 25; x++) {
    const d = Math.hypot(x + 0.5 - 20.5, y + 0.5 - 10.5);
    if (d > 2.7) continue;
    let c = y < 10 ? sky : sky2;
    if (!night && y >= 12) c = '#4d4a3a';                                // garis bukit samar
    if (night && y >= 12) c = '#12162a';
    const bd = Math.hypot(x + 0.5 - bx, y + 0.5 - by);
    if (night) {
      if (bd < 1.5) c = '#d9d2b6';
      if (bd < 1.5 && Math.hypot(x + 0.5 - (bx + 0.8), y + 0.5 - (by - 0.4)) < 1.3) c = sky;      // sabit
      if (((x * 7 + y * 3) % 11 === 0) && bd > 2.4 && y < 11 && (Math.floor(t * 0.9 + x) % 3)) c = '#b5b196';
    } else if (bd < 1.5) c = bd < 0.9 ? '#d9b14e' : '#b98f36';
    px(g, x, y, 1, 1, c);
  }
}

// ---------- jarum (garis piksel tanpa antialias) ----------
function hand(g, ang, len, tail, col, w) {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let r = -tail; r <= len; r += 0.4) {
    const x = Math.floor(CX + dx * r), y = Math.floor(CY + dy * r);
    px(g, x, y, 1, 1, col);
    if (w > 1 && r > 0.5 && r < len - 1) px(g, x + (Math.abs(dx) < Math.abs(dy) ? 1 : 0), y + (Math.abs(dx) < Math.abs(dy) ? 0 : 1), 1, 1, col);
  }
}
function drawHands(g, m, secAng) {
  const minA = (m % 60) / 60 * Math.PI * 2 - Math.PI / 2, hourA = (m % 720) / 720 * Math.PI * 2 - Math.PI / 2;
  g.save(); g.translate(1, 1); g.globalAlpha = 0.22;
  hand(g, hourA, 6.2, 1.5, '#000', 2); hand(g, minA, 9.4, 2, '#000', 1); g.restore();
  hand(g, hourA, 6.2, 1.5, ink, 2);
  // ujung jarum jam: bentuk sekop kecil
  px(g, Math.floor(CX + Math.cos(hourA) * 5.3), Math.floor(CY + Math.sin(hourA) * 5.3), 1, 1, '#4a3a2a');
  hand(g, minA, 9.4, 2, ink, 1);
  hand(g, secAng, 10.6, 3, '#8f2f27', 1);
  px(g, Math.floor(CX + Math.cos(secAng) * -3), Math.floor(CY + Math.sin(secAng) * -3), 1, 1, '#b03e33');
  // poros: kuningan
  px(g, 19, 15, 3, 3, BRASS[1]); px(g, 19, 15, 2, 2, BRASS[3]); px(g, 19, 15, 1, 1, BRASS[4]); px(g, 21, 17, 1, 1, BRASS[0]);
  px(g, 20, 16, 1, 1, '#5a1f1a');
}

// ---------- bandul ----------
function drawPendulum(g, th) {
  const L = 7.6, sx = 20.5, sy = 35.5;
  const bx = sx + Math.sin(th) * L, by = sy + Math.cos(th) * L;
  // batang
  for (let r = 0; r <= L - 1.5; r += 0.4) px(g, sx + Math.sin(th) * r - 0.5, sy + Math.cos(th) * r, 1, 1, BRASS[3]);
  // cakram bandul (lenticular): tepi gelap, tengah terang di kiri atas
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
    const d = Math.hypot(x + 0.5, y + 0.5);
    if (d > 3) continue;
    const lit = (-(x + 0.5) * 0.62 - (y + 0.5) * 0.78) / (d || 1);
    px(g, bx + x - 0.5, by + y - 0.5, 1, 1, d > 2.2 ? BRASS[0] : ramp(BRASS, 0.5 + lit * 0.45 * (1 - d / 4)));
  }
  px(g, bx - 1.5, by - 1.5, 1, 1, BRASS[4]);
  // kaca jendela: pantulan samar
  g.globalAlpha = 0.09; px(g, 15, 35, 1, 9, '#fff'); px(g, 16, 35, 1, 5, '#fff');
  g.globalAlpha = 0.05; px(g, 22, 35, 2, 9, '#fff'); g.globalAlpha = 1;
}

// ---------- kilau kaca muka ----------
function drawGlass(g, t) {
  g.globalAlpha = 0.2;
  for (let y = 0; y < 30; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - CX, dy = y + 0.5 - CY, d = Math.hypot(dx, dy);
    if (d > 12.4 || d < 8.5) continue;
    const lit = (dx * -0.62 + dy * -0.78) / d;
    if (lit > 0.78) px(g, x, y, 1, 1, '#fffbe8');               // busur terang tetap di kiri atas
  }
  // pita kilau berjalan tiap ~11 detik
  const ph = (t % 11) / 1.4;
  if (ph < 1) {
    const pos = -14 + ph * 40;
    g.globalAlpha = 0.18 * Math.sin(ph * Math.PI);
    for (let y = 4; y < 29; y++) for (let x = 8; x < 34; x++) {
      const dx = x + 0.5 - CX, dy = y + 0.5 - CY;
      if (Math.hypot(dx, dy) > 12.2) continue;
      const u = (x - y * 0.7) - pos;
      if (u > 0 && u < 2.2) px(g, x, y, 1, 1, '#fff6dc');
    }
  }
  g.globalAlpha = 1;
}


const X = 22, Y = 206;
let base = null, buf = null, strikeT = -1, lastHour = -1;
function frame(t, m) {
  if (!base) { base = paintBase(); buf = mk(W, H); buf.getContext('2d', { willReadFrequently: true }); }
  const g = buf.getContext('2d', { willReadFrequently: true });
  g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0);
  drawAperture(g, m, t);
  const amp = 0.42 + (strikeT >= 0 && strikeT < 1.2 ? 0.1 * Math.exp(-strikeT * 2.4) : 0);
  drawPendulum(g, amp * Math.cos(Math.PI * t));
  drawGlass(g, t);
  const s = Math.floor(t), f = t - s, over = f < 0.22 ? Math.sin(f / 0.22 * Math.PI) * Math.exp(-f * 9) * 5.5 : 0;
  drawHands(g, m, ((s % 60) * 6 + over) * Math.PI / 180 - Math.PI / 2);
  if (typeof tintLayer === 'function') tintLayer(g, W, H);
  return buf;
}
return {
  x: X, y: Y, w: W, h: H,
  rect: { x: X, y: Y, w: W, h: H - 3 },
  // true saat jam bergeser ke jam penuh berikutnya (lompatan waktu besar tidak dihitung)
  update(dt, m, audible) {
    if (strikeT >= 0) { strikeT += dt; if (strikeT > 3) strikeT = -1; }
    const h = Math.floor(m / 60);
    if (lastHour < 0) { lastHour = h; return false; }
    if (h === lastHour) return false;
    const step = (h - lastHour + 24) % 24;
    lastHour = h;
    if (step !== 1 || m % 60 > 8 || !audible) return false;
    strikeT = 0; return true;
  },
  draw(g, t, m) {
    const f = frame(t, m % 1440), ox = strikeT >= 0 && strikeT < 1.1 ? Math.round(Math.sin(strikeT * 80) * Math.exp(-strikeT * 2.6) * 1.4) : 0;
    g.drawImage(f, X + ox, Y);
  },
};
})();

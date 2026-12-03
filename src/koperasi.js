// Koperasi Senja (lantai bawah gedung KANTOR): pinjam dan bayar hutang.
// Dilihat dari atas meja seperti kos, tanpa tokoh: di ujung meja ada sekat loket berkaca buram dengan celah loket.
// Buku Pinjaman di tengah: formulir pinjam -> tanda tangan -> cap DISETUJUI -> amplop keluar dari celah loket.
// Saat berhutang buku langsung terbuka di halaman tagihan: pilih jumlah -> serahkan uang -> baki masuk loket -> cap LUNAS/DITERIMA.

// ---------- aturan pinjaman (dipakai juga oleh cooking.js) ----------
const KOP = {
  limits: [100000, 250000, 500000],               // batas pinjaman menurut tingkat kepercayaan
  terms: [{ days: 3, rate: 0.05 }, { days: 7, rate: 0.10 }, { days: 14, rate: 0.18 }],
  lateRate: 0.02, lateMax: 0.2,                   // denda per hari telat dari pokok, paling banyak 20%
  cutAfter: 3, cut: 0.3,                          // mulai telat 3 hari, 30% setoran laci dipotong
  step: 25000,
};
const kopScore = credit => Math.max(0, (credit && credit.score) || 0);
const loanLimit = credit => (kopScore(credit) >= 3 ? KOP.limits[2] : kopScore(credit) >= 1 ? KOP.limits[1] : KOP.limits[0]);
const loanStars = credit => (kopScore(credit) >= 3 ? 3 : kopScore(credit) >= 1 ? 2 : 1);
const loanLateDays = (loan, day) => Math.max(0, day - loan.due);
const loanFee = (loan, day) => Math.round(loan.amount * Math.min(KOP.lateMax, KOP.lateRate * loanLateDays(loan, day)) / 100) * 100;
const loanOwed = (loan, day) => Math.max(0, loan.amount + loan.interest + loanFee(loan, day) - loan.paid);

function createKoperasi(shop, onLeave) {
  // ---------- tata letak ----------
  const BACK = { x: 6, y: 5, w: 58, h: 13 };
  const COVER = { x: 146, y: 96, w: 348, h: 244 }, SPINE = 320, BLOCK = 174;
  const LP = { x: 152, y: 102, w: 168, h: 232 }, RP = { x: 320, y: 102, w: 168, h: 232 };
  const MINUS = { x: LP.x + 12, y: 158, w: 22, h: 22 }, PLUS = { x: LP.x + LP.w - 36, y: 158, w: 22, h: 22 };
  const TERMS = [0, 1, 2].map(i => ({ x: LP.x + 6, y: 216 + i * 29, w: LP.w - 14, h: 28 }));
  const HIST = { x: LP.x + LP.w - 70, y: 316, w: 62, h: 13 };
  const SIGN = { x: 330, y: 240, w: 148, h: 84 };
  const PAY_ALL = { x: RP.x + 8, y: 148, w: RP.w - 20, h: 30 }, PAY_PART = { x: RP.x + 8, y: 182, w: RP.w - 20, h: 52 };
  const P_MINUS = { x: RP.x + 16, y: 208, w: 20, h: 18 }, P_PLUS = { x: RP.x + RP.w - 42, y: 208, w: 20, h: 18 };
  const GIVE = { x: RP.x + 18, y: 290, w: RP.w - 38, h: 26 };
  const CALC = { x: 22, y: 100, w: 92, h: 64 }, CARD = { x: 20, y: 176, w: 104, h: 64 }, RATES = { x: 16, y: 252, w: 116, h: 92 };
  const PAD = { x: 512, y: 98, w: 116, h: 54 }, GREEN = { x: 540, y: 125 }, RED = { x: 600, y: 125 };
  const payNotes = amount => { const out = []; Object.entries(moneyBreakdown(amount)).sort((p, q) => q[0] - p[0]).forEach(([d, n]) => { if (+d >= 1000) for (let i = 0; i < n; i++) out.push(+d); }); return out.length ? out.slice(0, 7) : [1000]; };
  const TRAY = { x: 510, y: 196, w: 120, h: 100 }, TRAY_C = { x: 570, y: 246 };
  const TEA = { x: 590, y: 322 }, BELL = { x: 532, y: 308, w: 30, h: 30 }, SLOT = { x: 250, y: 80, w: 140, h: 10, cx: 320 };
  const GLASS = { x: 150, y: 10, w: 340, h: 66 };
  const STAMP_OK = { x: 404, y: 282 }, STAMP_PAID = { x: 236, y: 290 };

  // ---------- perkakas ----------
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => { const v = clamp(k); return v * v * (3 - 2 * v); };
  const easeOut = k => 1 - (1 - clamp(k)) ** 3;
  const lerp = (a, b, k) => a + (b - a) * k;
  const rp = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const alpha = (g, a, fn) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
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
  function put(g, spr, x, y, a = 0, ox = spr.width / 2, oy = spr.height / 2, s = 1) {
    g.save(); g.translate(Math.round(x), Math.round(y)); if (a) g.rotate(a); if (s !== 1) g.scale(s, s);
    g.imageSmoothingEnabled = false; g.drawImage(spr, -ox, -oy); g.restore();
  }
  function hand(g, s, x, y, c, k = 1) {
    s = tr(s);
    const n = Math.ceil([...s].length * k); let cx = x, i = 0;
    for (const ch of s) {
      if (i++ >= n) break;
      if (ch === ' ') { cx += 3; continue; }
      if (!GLYPHS[ch]) continue;
      const rows = GLYPHS[ch].split(' '), jy = Math.round((noise(i, 3.1 + cx * 0.01) - 0.5) * 1.6);
      rows.forEach((row, j) => [...row].forEach((b, a) => { if (b === '1') px(g, cx + a + (j < 2 ? 1 : 0), y + j + jy, 1, 1, c); }));
      cx += rows[0].length + 1;
    }
  }
  const handW = s => textW(s) + 1;
  const dashRect = (g, r, c) => {
    for (let x = r.x; x < r.x + r.w; x += 6) { px(g, x, r.y, 3, 1, c); px(g, x, r.y + r.h - 1, 3, 1, c); }
    for (let y = r.y; y < r.y + r.h; y += 6) { px(g, r.x, y, 1, 3, c); px(g, r.x + r.w - 1, y, 1, 3, c); }
  };
  function button(g, r, label, on, hot, tone = '#2f6b4f') {
    rr(g, r.x, r.y + 1, r.w, r.h, 3, '#3a2c20');
    rr(g, r.x, r.y, r.w, r.h, 3, !on ? '#b9ad94' : hot ? '#4f8f6a' : tone);
    px(g, r.x + 3, r.y + 1, r.w - 6, 1, 'rgba(255,255,255,.3)');
    txtC(g, label, r.x + r.w / 2, r.y + Math.round((r.h - 5) / 2), '#fff6e2');
  }
  const day = () => World.day;

  // ---------- keadaan ----------
  let T = 0, t = 0, mouse = [320, 180], note = '', noteT = 0, fired = {};
  let view = 'form';          // form (pinjam), bill (tagihan), hist (riwayat)
  let pick = 1, amount = 50000, payPick = 0, part = KOP.step, writeK = 0, markK = 1;
  let paidSnap = null, afterT = 0; // tagihan yang baru lunas, tetap ditampilkan sebentar bersama cap LUNAS
  let seq = null;             // adegan berjalan: { kind: 'approve' | 'pay', T, ... }
  let envelope = null;        // amplop di baki: { t, taken }
  let signing = false, last = null, len = 0, minX = 1e9, maxX = -1e9, scratchD = 0, scratchAt = 0, inkFade = 0, ghostT = 0, touched = false;
  const once = (id, at, fn) => { if (seq && seq.T >= at && !seq.fired[id]) { seq.fired[id] = true; fn(); } };
  const say = (text, d = 2.6) => { note = text; noteT = d; };
  const loan = () => shop.loan();
  const credit = () => shop.credit();
  const term = () => KOP.terms[pick];

  // ---------- gambar: meja kaca dan perabot tetap ----------
  const deskArt = layer(640, 360, q => {
    // Sekat loket kayu di ujung meja, dengan kaca buram di tengah.
    px(q, 0, 0, 640, 90, '#5a3a26');
    for (let x = 0; x < 640; x += 40) { px(q, x, 0, 1, 90, '#3e2818'); px(q, x + 1, 0, 1, 90, '#6e4a32'); }
    px(q, 0, 0, 640, 6, '#3e2818'); px(q, 0, 76, 640, 8, '#6e4a32'); px(q, 0, 76, 640, 1, '#9a7050');
    const G = GLASS;
    px(q, G.x - 5, G.y - 5, G.w + 10, G.h + 10, '#2a180e'); px(q, G.x - 3, G.y - 3, G.w + 6, G.h + 6, '#8a6040');
    for (let y = 0; y < G.h; y++) px(q, G.x, G.y + y, G.w, 1, ['#c9d8d2', '#bfd0ca', '#b4c7c1', '#aabdb7'][Math.min(3, Math.floor(y / G.h * 4))]);
    // bayangan samar ruang di balik kaca: rak arsip, lampu, pot
    const blur = (x, y, w, h, c, a) => { for (let i = 0; i < 4; i++) alpha(q, a / 4, () => rr(q, x - i * 2, y - i * 2, w + i * 4, h + i * 4, 4 + i * 2, c)); };
    blur(G.x + 18, G.y + 14, 44, 52, '#5a6a68', 0.55); blur(G.x + 72, G.y + 20, 30, 46, '#6a7472', 0.4);
    blur(G.x + 250, G.y + 12, 56, 54, '#5a6a68', 0.5); blur(G.x + 200, G.y + 30, 16, 36, '#4a6a50', 0.35);
    blur(G.x + 150, G.y + 6, 40, 14, '#fff0c0', 0.5);
    for (let i = 0; i < 2600; i++) alpha(q, 0.25, () => px(q, G.x + noise(i, 7.3) * G.w, G.y + noise(i, 2.9) * G.h, 1, 1, i % 2 ? '#e4eeea' : '#9fb3ad'));
    for (let i = 0; i < 3; i++) { const x = G.x + 30 + i * 120; alpha(q, 0.18, () => poly(q, [[x, G.y], [x + 22, G.y], [x - 20, G.y + G.h], [x - 42, G.y + G.h]], '#ffffff')); }
    px(q, G.x + G.w / 2 - 1, G.y, 2, G.h, '#8a6040');
    // papan antrean dan papan nama di kiri-kanan kaca
    rr(q, 24, 22, 104, 40, 4, '#1a1210'); rr(q, 26, 24, 100, 36, 3, '#0e0a0a'); txtC(q, 'ANTREAN', 76, 28, '#7a4a3a');
    rr(q, 510, 24, 108, 36, 4, '#2a180e'); rr(q, 512, 26, 104, 32, 3, '#2f6b4f'); txtC(q, 'KOPERASI SENJA', 564, 34, '#f1d98c'); px(q, 524, 44, 80, 1, '#c9a24a');
    // celah loket di tepi meja: lubang gelap berbibir kuningan
    const S = SLOT;
    rr(q, S.x - 4, S.y - 4, S.w + 8, S.h + 8, 4, '#6a4a1c'); rr(q, S.x - 3, S.y - 3, S.w + 6, S.h + 6, 4, '#c9a24a'); px(q, S.x, S.y - 3, S.w, 1, '#f1d98c');
    px(q, S.x, S.y, S.w, S.h, '#0a0606'); px(q, S.x, S.y, S.w, 2, '#1e1410');
    // Meja jati gelap.
    const tone = ['#2c1b16', '#35211a', '#3e281e', '#48301f', '#53392a'];
    for (let y = 84, i = 0; y < 360; y += 30, i++) {
      px(q, 0, y, 640, 30, tone[(i * 3 + 1) % 5]);
      for (let k = 0; k < 34; k++) {
        const gy = y + 2 + Math.floor(noise(k, i) * 26), gx = Math.floor(noise(i, k * 3) * 640), gl = 30 + Math.floor(noise(k, i + 9) * 170);
        alpha(q, 0.5, () => px(q, gx, gy, gl, 1, noise(k + 5, i) > 0.5 ? '#26170f' : '#5f4332'));
      }
      px(q, 0, y, 640, 1, '#1b100d');
    }
    px(q, 0, 84, 640, 3, '#1b100d'); px(q, 0, 87, 640, 1, '#7a5a40');
    // Kertas suku bunga di bawah kaca.
    const r = RATES;
    alpha(q, 0.4, () => px(q, r.x + 3, r.y + 3, r.w, r.h, '#050303'));
    px(q, r.x, r.y, r.w, r.h, '#efe6cf'); px(q, r.x, r.y, r.w, 12, '#2f6b4f');
    txtC(q, 'SUKU BUNGA', r.x + r.w / 2, r.y + 4, '#f4ead5');
    KOP.terms.forEach((tm, i) => {
      const y = r.y + 18 + i * 12; txt(q, tm.days + ' HARI', r.x + 8, y, '#3a2a1e');
      const p = Math.round(tm.rate * 100) + '%'; txt(q, p, r.x + r.w - 8 - textW(p), y, '#2f6b4f');
      for (let x = r.x + 40; x < r.x + r.w - 22; x += 3) px(q, x, y + 4, 1, 1, '#c9b995');
    });
    px(q, r.x + 6, r.y + 55, r.w - 12, 1, '#c9b995');
    txt(q, 'TELAT: DENDA 2% / HARI', r.x + 6, r.y + 60, '#a83c32');
    txt(q, 'TELAT 3 HARI: SETORAN', r.x + 6, r.y + 70, '#7a5a42');
    txt(q, 'LACI DIPOTONG 30%', r.x + 6, r.y + 79, '#7a5a42');
    // Kartu nama petugas di bawah kaca.
    // Bantalan tinta dan dua cap.
    const p = PAD;
    alpha(q, 0.4, () => rr(q, p.x + 4, p.y + 5, p.w, p.h, 6, '#050303'));
    rr(q, p.x, p.y, p.w, p.h, 6, '#1c1c22'); rr(q, p.x + 2, p.y + 2, p.w - 4, p.h - 4, 5, '#585866');
    rr(q, p.x + 6, p.y + 6, 46, p.h - 12, 3, '#1f4a33'); rr(q, p.x + 7, p.y + 7, 44, p.h - 14, 2, '#2f7a4a');
    rr(q, p.x + 62, p.y + 6, 46, p.h - 12, 3, '#5a1614'); rr(q, p.x + 63, p.y + 7, 44, p.h - 14, 2, '#8a2420');
    // Kalkulator.
    const c = CALC;
    alpha(q, 0.4, () => rr(q, c.x + 4, c.y + 5, c.w, c.h, 5, '#050303'));
    rr(q, c.x, c.y, c.w, c.h, 5, '#1c1c22'); rr(q, c.x + 1, c.y + 1, c.w - 2, c.h - 2, 4, '#3a3d46');
    px(q, c.x + 6, c.y + 5, c.w - 12, 14, '#20242a'); px(q, c.x + 7, c.y + 6, c.w - 14, 12, '#9fb39a');
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const kx = c.x + 7 + i * 13, ky = c.y + 24 + j * 12; px(q, kx, ky, 11, 9, '#16181c'); px(q, kx, ky, 11, 8, i === 5 ? '#c9683a' : '#d8d4c8'); px(q, kx, ky, 11, 1, '#ffffff'); }
    // Kilau kaca di seluruh meja.
    for (let i = 0; i < 7; i++) { const x = 30 + i * 96; alpha(q, 0.05, () => poly(q, [[x, 88], [x + 26, 88], [x - 120, 360], [x - 146, 360]], '#dff4ff')); }
    alpha(q, 0.35, () => px(q, 0, 88, 640, 1, '#cfe8f0'));
  });

  // Buku: sampul kain hijau, halaman krem.
  const bookBase = layer(640, 360, q => {
    rr(q, COVER.x, COVER.y, COVER.w, COVER.h, 7, '#0c1a12'); rr(q, COVER.x + 1, COVER.y + 1, COVER.w - 2, COVER.h - 2, 6, '#2a5a3e');
    for (let i = 0; i < 900; i++) px(q, COVER.x + 2 + noise(i, 2.3) * (COVER.w - 4), COVER.y + 2 + noise(i, 6.7) * (COVER.h - 4), 1, 1, i % 2 ? '#224d34' : '#336b4a');
    [[LP.x - 3, LP.y + 2, 3, LP.h - 2], [RP.x + RP.w, RP.y + 2, 3, RP.h - 2]].forEach(([x, y, w, h]) => { px(q, x, y, w, h, '#bfae88'); px(q, x + (x < SPINE ? 1 : 0), y, 1, h, '#ebe0c4'); });
    for (let i = 0; i < 5; i++) px(q, LP.x - 3, LP.y + LP.h + i, LP.w + RP.w + 6, 1, i % 2 ? '#bfae88' : '#ebe0c4');
    px(q, LP.x, LP.y, LP.w, LP.h, '#f2ecd6'); px(q, RP.x, RP.y, RP.w, RP.h, '#f5efdc');
    for (let i = 0; i < 900; i++) alpha(q, 0.3, () => px(q, LP.x + noise(i, 1.1) * (LP.w + RP.w), LP.y + noise(i, 4.4) * LP.h, 1, 1, i % 3 ? '#d3c4a0' : '#e8dcc0'));
    // garis buku besar hijau pucat
    for (let y = LP.y + 44; y < LP.y + LP.h - 6; y += 11) alpha(q, 0.35, () => { px(q, LP.x + 6, y, LP.w - 12, 1, '#9cc4ac'); px(q, RP.x + 6, y, RP.w - 12, 1, '#9cc4ac'); });
    alpha(q, 0.5, () => { px(q, LP.x + 24, LP.y, 1, LP.h, '#d89a8a'); px(q, RP.x + 24, RP.y, 1, RP.h, '#d89a8a'); });
    for (let d = 0; d < 16; d++) { const a = 0.34 * (1 - d / 16) ** 2; alpha(q, a, () => { px(q, SPINE - 1 - d, LP.y, 1, LP.h, '#4a5a40'); px(q, SPINE + d, RP.y, 1, RP.h, '#4a5a40'); }); }
    alpha(q, 0.7, () => px(q, SPINE - 1, LP.y, 2, LP.h, '#3a4a30'));
    px(q, SPINE - 3, 100, 7, 250, '#6a5a18'); px(q, SPINE - 2, 100, 5, 250, '#c9a24a'); px(q, SPINE - 2, 100, 1, 250, '#f1d98c');
    poly(q, [[SPINE - 3, 350], [SPINE + 4, 350], [SPINE + 4, 358], [SPINE, 354], [SPINE - 3, 358]], '#c9a24a');
  });
  const coverOuter = layer(BLOCK, COVER.h, q => {
    const W = BLOCK, H = COVER.h;
    rr(q, 0, 0, W, H, 7, '#0c1a12'); rr(q, 1, 1, W - 2, H - 2, 6, '#2a5a3e');
    for (let i = 0; i < 1100; i++) px(q, 2 + noise(i, 2.3) * (W - 4), 2 + noise(i, 6.7) * (H - 4), 1, 1, i % 2 ? '#224d34' : '#336b4a');
    px(q, 0, 0, 16, H, '#183a26'); px(q, 14, 0, 2, H, '#0c1a12');
    [34, 78, 122, 166, 210].forEach(y => { px(q, 0, y, 16, 3, '#c9a24a'); px(q, 0, y, 16, 1, '#f1d98c'); });
    const cx = 16 + (W - 16) / 2;
    [[28, 12, W - 40, H - 24, '#c9a24a'], [32, 16, W - 48, H - 32, '#8a6a2a']].forEach(([x, y, w, h, c]) => { px(q, x, y, w, 1, c); px(q, x, y + h - 1, w, 1, c); px(q, x, y, 1, h, c); px(q, x + w - 1, y, 1, h, c); });
    rr(q, cx - 54, 52, 108, 54, 4, '#0c1a12'); rr(q, cx - 53, 53, 106, 52, 3, '#c9a24a'); rr(q, cx - 51, 55, 102, 48, 2, '#183a26');
    { const t = pickL({ id: ['BUKU', 'PINJAMAN'], en: ['LOAN', 'BOOK'], fil: ['LIBRO NG', 'PAUTANG'], ms: ['BUKU', 'PINJAMAN'] }); txtCRaw(q, t[0], cx, 62, '#e8c872', 2); txtCRaw(q, t[1], cx, 76, '#e8c872', 2); } px(q, cx - 36, 92, 72, 1, '#8a6a2a'); txtC(q, 'KOPERASI SENJA', cx, 95, '#c9a24a');
    // lambang tumpukan koin
    for (let i = 0; i < 4; i++) { ell(q, cx, 170 - i * 6, 18, 6, '#0c1a12'); ell(q, cx, 169 - i * 6, 17, 5, '#c9a24a'); ell(q, cx, 168 - i * 6, 13, 3, '#e8c872'); }
  });

  // Cap: huruf dalam bingkai, tinta tidak rata, sedikit miring.
  function makeStamp(text, c, scale) {
    const w = textW(text) * scale + 28, h = 5 * scale + 22;
    const flat = layer(w, h, q => {
      const frame = (x, y, fw, fh, th) => { for (let i = 0; i < th; i++) { px(q, x + i, y + i, fw - i * 2, 1, c); px(q, x + i, y + fh - 1 - i, fw - i * 2, 1, c); px(q, x + i, y + i, 1, fh - i * 2, c); px(q, x + fw - 1 - i, y + i, 1, fh - i * 2, c); } };
      frame(2, 2, w - 4, h - 4, 2); frame(6, 6, w - 12, h - 12, 1);
      txtC(q, text, w / 2, 11, c, scale);
      const d = q.getImageData(0, 0, w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4 + 3; if (d.data[i] && noise(x * 1.31, y * 1.77) > 0.87) d.data[i] = 0; else if (d.data[i]) d.data[i] = noise(x * 0.7, y * 0.9) > 0.5 ? 235 : 190; }
      q.putImageData(d, 0, 0);
    });
    return layer(w, h + 12, q => { for (let x = 0; x < w; x++) q.drawImage(flat, x, 0, 1, h, x, 6 + Math.round((w / 2 - x) * -0.1), 1, h); });
  }
  const STAMPS = { ok: makeStamp('DISETUJUI', '#2f7a4a', 2), paid: makeStamp('LUNAS', '#b0302a', 3), part: makeStamp('DITERIMA', '#2f5a9a', 2) };
  const stampSprite = col => layer(28, 28, q => {
    ell(q, 14, 14, 13, 13, '#1b100a'); ell(q, 14, 14, 12, 12, '#6a4430'); ell(q, 14, 14, 9, 9, '#a8764f'); ell(q, 14, 14, 6, 6, col);
    alpha(q, 0.5, () => ell(q, 10, 9, 5, 2, '#e0b080')); ell(q, 14, 14, 3, 3, '#d8b45a');
  });
  const handleG = stampSprite('#2f7a4a'), handleR = stampSprite('#a8322a');
  // Uang di baki memakai lembaran Toko Makmur (kNoteSprite di kasir.js), nominalnya mengikuti jumlah yang dibayar.
  const envSprite = layer(60, 36, q => {
    rr(q, 0, 0, 60, 36, 2, '#8a7650'); rr(q, 1, 1, 58, 34, 2, '#e8d8a8'); poly(q, [[1, 1], [59, 1], [30, 20]], '#d8c690'); line(q, 1, 1, 30, 20, '#b9a678'); line(q, 59, 1, 30, 20, '#b9a678');
    ell(q, 30, 20, 4, 4, '#8a2420'); ell(q, 30, 20, 3, 3, '#b0302a'); txt(q, 'KOPERASI', 8, 27, '#8a7650');
  });
  const penSprite = layer(62, 10, q => {
    poly(q, [[0, 5], [10, 1], [10, 9]], '#2a1c10'); poly(q, [[2, 5], [10, 3], [10, 7]], '#e8c872');
    px(q, 10, 2, 11, 6, '#14131a'); px(q, 21, 1, 2, 8, '#c9a24a'); px(q, 23, 1, 34, 8, '#0c3a24'); px(q, 23, 1, 34, 2, '#2f7a4a'); px(q, 57, 2, 3, 6, '#c9a24a');
  });

  // ---------- tanda tangan ----------
  const inkCv = layer(SIGN.w, SIGN.h, () => {}), ik = inkCv.getContext('2d');
  function nib(x, y) { ik.fillStyle = '#1c2c74'; ik.fillRect(x - 1, y + 1, 1, 1); ik.fillRect(x, y, 1, 1); ik.fillRect(x + 1, y - 1, 1, 1); }
  function inkSeg(x0, y0, x1, y1) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) nib(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n))); }
  const clearInk = () => { ik.clearRect(0, 0, SIGN.w, SIGN.h); len = 0; minX = 1e9; maxX = -1e9; last = null; signing = false; inkFade = 0; touched = false; };
  function penMove(x, y) {
    if (!inRect(SIGN, x, y)) { last = null; return; }
    const lx = Math.round(x - SIGN.x), ly = Math.round(y - SIGN.y);
    if (last) { const d = Math.hypot(lx - last[0], ly - last[1]); if (d > 0) { inkSeg(last[0], last[1], lx, ly); len += d; scratchD += d; if (scratchD >= 6 && t - scratchAt > 0.032) { sfx('penScratch', clamp(d / 9)); scratchD = 0; scratchAt = t; } } }
    else { inkSeg(lx, ly, lx, ly); sfx('penScratch', 0.15); }
    last = [lx, ly]; minX = Math.min(minX, lx); maxX = Math.max(maxX, lx); touched = true;
  }

  // ---------- isi halaman ----------
  function stars(g, x, y, n) { for (let i = 0; i < 3; i++) { const c = i < n ? '#d8a030' : '#cdbd9a'; px(g, x + i * 10 + 2, y, 3, 7, c); px(g, x + i * 10, y + 2, 7, 3, c); } }
  function pageForm(g) {
    const lim = loanLimit(credit()), cx = LP.x + LP.w / 2 + 6;
    txtC(g, 'PINJAMAN', cx, 111, '#1f4a33', 2); txtC(g, 'FORMULIR ANGGOTA', cx, 129, '#8a8a6a');
    px(g, LP.x + 12, 140, LP.w - 22, 1, '#6a7a5a'); px(g, LP.x + 12, 142, LP.w - 22, 1, '#6a7a5a');
    txt(g, 'JUMLAH', LP.x + 30, 148, '#4a3426');
    const busy = !!seq;
    [[MINUS, '-', amount > KOP.step], [PLUS, '+', amount < lim]].forEach(([r, s, on]) => {
      const hot = on && !busy && inRect(r, mouse[0], mouse[1]);
      rr(g, r.x, r.y, r.w, r.h, 4, on ? (hot ? '#4f8f6a' : '#2f6b4f') : '#cdbd9a'); txtC(g, s, r.x + r.w / 2, r.y + 6, '#fff6e2', 2);
    });
    txtC(g, rp(amount), cx, 163, '#1c2c74', 2);
    // tumpukan uang kecil ikut menebal
    txt(g, 'BATAS ' + rp(lim), LP.x + 30, 190, '#8a7658'); stars(g, LP.x + LP.w - 38, 189, loanStars(credit()));
    px(g, LP.x + 12, 202, LP.w - 22, 1, '#6a7a5a'); txt(g, 'JANGKA WAKTU', LP.x + 30, 206, '#4a3426');
    TERMS.forEach((r, i) => {
      const tm = KOP.terms[i], on = i === pick, hot = !busy && inRect(r, mouse[0], mouse[1]);
      if (hot || on) alpha(g, on ? 0.38 : 0.2, () => px(g, r.x, r.y + 1, r.w, r.h - 2, on ? '#bfe0b0' : '#e6f2cf'));
      px(g, r.x + 8, r.y + 9, 9, 9, '#4a3426'); px(g, r.x + 9, r.y + 10, 7, 7, '#f5efdc');
      if (on) { const k = markK; if (k > 0) line(g, r.x + 9, r.y + 13, r.x + 12, r.y + 16, '#1c2c74'); if (k > 0.5) line(g, r.x + 12, r.y + 16, r.x + 19, r.y + 6, '#1c2c74'); }
      txt(g, tm.days + ' HARI', r.x + 24, r.y + 7, '#4a3426'); txt(g, 'BUNGA ' + Math.round(tm.rate * 100) + '%', r.x + 24, r.y + 17, '#8a7658');
      const back = rp(amount + Math.round(amount * tm.rate)); txt(g, back, r.x + r.w - 6 - textW(back), r.y + 12, on ? '#2f6b4f' : '#9a8662');
    });
    txt(g, 'KETUK UNTUK MEMILIH', LP.x + 30, 306, '#b5a681');
  }
  function pageFormRight(g) {
    const tm = term(), xl = RP.x + 30, xr = RP.x + RP.w - 12, cx = RP.x + RP.w / 2 + 6, w = clamp(writeK);
    txtC(g, 'RINCIAN', cx, 111, '#1f4a33', 2); txtC(g, 'DIISI PETUGAS', cx, 129, '#8a8a6a');
    px(g, RP.x + 12, 140, RP.w - 22, 1, '#6a7a5a'); px(g, RP.x + 12, 142, RP.w - 22, 1, '#6a7a5a');
    const interest = Math.round(amount * tm.rate);
    const field = (label, val, y, k, col = '#1c2c74') => {
      txt(g, label, xl, y, '#8a7658');
      for (let x = xl + textW(label) + 4; x < xr - handW(val) - 4; x += 3) px(g, x, y + 5, 1, 1, '#c9b995');
      hand(g, val, xr - handW(val), y - 1, col, k);
    };
    field('PINJAMAN', rp(amount), 152, clamp(w * 5));
    field('BUNGA ' + Math.round(tm.rate * 100) + '%', rp(interest), 164, clamp(w * 5 - 1));
    field('TOTAL KEMBALI', rp(amount + interest), 176, clamp(w * 5 - 2), '#2f6b4f');
    field('JATUH TEMPO', 'HARI ' + (day() + tm.days), 188, clamp(w * 5 - 3));
    field('LAMA PINJAM', tm.days + ' HARI', 200, clamp(w * 5 - 4));
    px(g, xl - 18, 214, xr - xl + 18, 1, '#6a7a5a');
    txt(g, 'SAYA BERJANJI MEMBAYAR', xl - 18, 220, '#9a8662'); txt(g, 'TEPAT WAKTU.', xl - 18, 229, '#9a8662');
    alpha(g, 0.35, () => px(g, SIGN.x, SIGN.y, SIGN.w, SIGN.h, '#e6dfbf')); dashRect(g, SIGN, '#b9a883');
    hand(g, 'X', SIGN.x + 8, SIGN.y + SIGN.h - 30, '#8a7658');
    for (let x = SIGN.x + 6; x < SIGN.x + SIGN.w - 6; x += 3) px(g, x, SIGN.y + SIGN.h - 22, 1, 1, '#9a8662');
    txtC(g, 'TANDA TANGAN', SIGN.x + SIGN.w / 2, SIGN.y + SIGN.h - 17, '#9a8662');
  }
  function pageBill(g) {
    const L = loan() || paidSnap, cx = LP.x + LP.w / 2 + 6, xl = LP.x + 30, xr = LP.x + LP.w - 12;
    txtC(g, 'TAGIHAN', cx, 111, '#7a1f1c', 2); txtC(g, 'PINJAMAN AKTIF', cx, 129, '#8a8a6a');
    px(g, LP.x + 12, 140, LP.w - 22, 1, '#6a7a5a'); px(g, LP.x + 12, 142, LP.w - 22, 1, '#6a7a5a');
    if (!L) { hand(g, 'TIDAK ADA HUTANG', xl, 160, '#2f6b4f'); return; }
    const fee = loanFee(L, day()), late = loanLateDays(L, day()), owed = loanOwed(L, day());
    const field = (label, val, y, col = '#1c2c74') => { txt(g, label, xl, y, '#8a7658'); for (let x = xl + textW(label) + 4; x < xr - handW(val) - 4; x += 3) px(g, x, y + 5, 1, 1, '#c9b995'); hand(g, val, xr - handW(val), y - 1, col); };
    field('POKOK', rp(L.amount), 150);
    field('BUNGA', rp(L.interest), 162);
    field('DENDA', rp(fee), 174, fee ? '#a83c32' : '#1c2c74');
    field('DIBAYAR', '- ' + rp(L.paid), 186, '#2f6b4f');
    px(g, xl - 18, 198, xr - xl + 18, 1, '#6a7a5a');
    txt(g, 'SISA', xl, 205, '#4a3426'); txtC(g, rp(owed), cx, 216, '#7a1f1c', 2);
    px(g, xl - 18, 232, xr - xl + 18, 1, '#6a7a5a');
    txt(g, 'JATUH TEMPO HARI ' + L.due, xl, 238, '#4a3426');
    const left = L.due - day();
    if (late) {
      txt(g, 'TELAT ' + late + ' HARI', xl, 250, '#a83c32');
      txt(g, late >= KOP.cutAfter ? 'SETORAN LACI DIPOTONG 30%' : 'MULAI HARI KE-3 TELAT,', xl, 262, '#a83c32');
      if (late < KOP.cutAfter) txt(g, 'SETORAN LACI DIPOTONG 30%', xl, 272, '#a83c32');
    } else txt(g, left === 0 ? 'JATUH TEMPO HARI INI' : 'SISA ' + left + ' HARI', xl, 250, left <= 1 ? '#c9683a' : '#2f6b4f');
  }
  function pageBillRight(g) {
    const L = loan(), cx = RP.x + RP.w / 2 + 6, owed = L ? loanOwed(L, day()) : 0, busy = !!seq;
    txtC(g, 'BAYAR', cx, 111, '#1f4a33', 2); txtC(g, 'PILIH JUMLAH', cx, 129, '#8a8a6a');
    px(g, RP.x + 12, 140, RP.w - 22, 1, '#6a7a5a'); px(g, RP.x + 12, 142, RP.w - 22, 1, '#6a7a5a');
    if (!L) return;
    part = Math.min(part, owed);
    [[PAY_ALL, 0], [PAY_PART, 1]].forEach(([r, i]) => {
      const on = payPick === i, hot = !busy && inRect(r, mouse[0], mouse[1]);
      if (hot || on) alpha(g, on ? 0.38 : 0.2, () => px(g, r.x, r.y, r.w, r.h, on ? '#bfe0b0' : '#e6f2cf'));
      px(g, r.x + 6, r.y + 8, 9, 9, '#4a3426'); px(g, r.x + 7, r.y + 9, 7, 7, '#f5efdc');
      if (on) { line(g, r.x + 7, r.y + 12, r.x + 10, r.y + 15, '#1c2c74'); line(g, r.x + 10, r.y + 15, r.x + 17, r.y + 5, '#1c2c74'); }
    });
    txt(g, 'BAYAR SEMUA', PAY_ALL.x + 22, PAY_ALL.y + 6, '#4a3426'); txt(g, rp(owed), PAY_ALL.x + 22, PAY_ALL.y + 17, '#2f6b4f');
    txt(g, 'BAYAR SEBAGIAN', PAY_PART.x + 22, PAY_PART.y + 6, '#4a3426');
    [[P_MINUS, '-', part > KOP.step], [P_PLUS, '+', part < owed]].forEach(([r, s, on]) => {
      const hot = on && !busy && inRect(r, mouse[0], mouse[1]);
      rr(g, r.x, r.y, r.w, r.h, 3, on ? (hot ? '#4f8f6a' : '#2f6b4f') : '#cdbd9a'); txtC(g, s, r.x + r.w / 2, r.y + 6, '#fff6e2');
    });
    txtC(g, rp(part), cx, P_MINUS.y + 7, '#1c2c74');
    px(g, RP.x + 12, 244, RP.w - 22, 1, '#6a7a5a');
    const pay = payPick ? part : owed, can = shop.money() >= pay;
    txt(g, 'UANG DI LACI', RP.x + 30, 252, '#8a7658'); const m = rp(shop.money()); txt(g, m, RP.x + RP.w - 12 - textW(m), 252, can ? '#2f6b4f' : '#a83c32');
    txt(g, 'DISERAHKAN', RP.x + 30, 266, '#8a7658'); const p = rp(pay); txt(g, p, RP.x + RP.w - 12 - textW(p), 266, '#1c2c74');
    button(g, GIVE, 'SERAHKAN UANG', can && !busy, inRect(GIVE, mouse[0], mouse[1]));
  }
  function pageHist(g) {
    const c = credit(), list = (c.history || []).slice(-8).reverse(), cx = LP.x + LP.w / 2 + 6;
    txtC(g, 'RIWAYAT', cx, 111, '#1f4a33', 2); txtC(g, 'PINJAMAN SEBELUMNYA', cx, 129, '#8a8a6a');
    px(g, LP.x + 12, 140, LP.w - 22, 1, '#6a7a5a'); px(g, LP.x + 12, 142, LP.w - 22, 1, '#6a7a5a');
    if (!list.length) hand(g, 'BELUM ADA', LP.x + 30, 152, '#9a8662');
    list.forEach((h, i) => {
      const y = 150 + i * 19;
      hand(g, 'HARI ' + h.day, LP.x + 30, y, '#1c2c74'); hand(g, rp(h.amount), LP.x + 30, y + 8, '#4a3426');
      const tag = h.late ? 'TELAT' : 'LUNAS', col = h.late ? '#c9683a' : '#b0302a', tw = textW(tag) + 6, x = LP.x + LP.w - 14 - tw;
      g.save(); g.translate(x + tw / 2, y + 6); g.rotate(-0.12); px(g, -tw / 2, -6, tw, 12, col); px(g, -tw / 2 + 1, -5, tw - 2, 10, '#f5efdc'); txtC(g, tag, 0, -2, col); g.restore();
    });
  }
  function pageHistRight(g) {
    const c = credit(), cx = RP.x + RP.w / 2 + 6, hist = c.history || [];
    txtC(g, 'KARTU', cx, 111, '#1f4a33', 2); txtC(g, 'ANGGOTA', cx, 129, '#8a8a6a');
    const k = { x: RP.x + 26, y: 146, w: 132, h: 80 };
    alpha(g, 0.3, () => rr(g, k.x + 3, k.y + 4, k.w, k.h, 5, '#050303'));
    rr(g, k.x, k.y, k.w, k.h, 5, '#1f4a33'); rr(g, k.x + 2, k.y + 2, k.w - 4, k.h - 4, 4, '#2f6b4f');
    txt(g, 'KOPERASI SENJA', k.x + 8, k.y + 7, '#f1d98c'); px(g, k.x + 8, k.y + 15, k.w - 16, 1, '#c9a24a');
    txt(g, 'PEMILIK WARUNG SENJA', k.x + 8, k.y + 22, '#f4ead5');
    stars(g, k.x + 8, k.y + 34, loanStars(c));
    txt(g, 'BATAS ' + rp(loanLimit(c)), k.x + 8, k.y + 48, '#f4ead5');
    txt(g, 'NO. 01207', k.x + 8, k.y + 62, '#bfe0b0');
    const onTime = hist.filter(h => !h.late).length, late = hist.length - onTime;
    txt(g, 'TEPAT WAKTU', RP.x + 30, 240, '#8a7658'); txt(g, String(onTime), RP.x + RP.w - 20, 240, '#2f6b4f');
    txt(g, 'TELAT', RP.x + 30, 252, '#8a7658'); txt(g, String(late), RP.x + RP.w - 20, 252, '#a83c32');
    txt(g, 'LUNAS TEPAT WAKTU', RP.x + 30, 270, '#9a8662'); txt(g, 'MENAIKKAN BATAS.', RP.x + 30, 279, '#9a8662');
    txt(g, '1 KALI: ' + rp(KOP.limits[1]), RP.x + 30, 292, '#9a8662'); txt(g, '3 KALI: ' + rp(KOP.limits[2]), RP.x + 30, 302, '#9a8662');
  }

  // ---------- adegan ----------
  // Posisi tangan kanan (cap) dan kiri (kalkulator, amplop, hitung uang) dari waktu adegan.
  function path(points, k) {
    // points: [[t, x, y], ...] terurut; interpolasi halus antar titik
    if (k <= points[0][0]) return { x: points[0][1], y: points[0][2] };
    for (let i = 1; i < points.length; i++) {
      const [t1, x1, y1] = points[i], [t0, x0, y0] = points[i - 1];
      if (k <= t1) { const u = ease((k - t0) / Math.max(0.001, t1 - t0)); return { x: lerp(x0, x1, u), y: lerp(y0, y1, u) }; }
    }
    const p = points[points.length - 1]; return { x: p[1], y: p[2] };
  }
  // Garis waktu adegan. Cap bergerak sendiri: [waktu, x, y, tinggi angkat 0..1].
  const APPROVE = {
    stamp: [[1.0, GREEN.x, GREEN.y, 0], [1.12, GREEN.x, GREEN.y, 1], [1.55, STAMP_OK.x, STAMP_OK.y, 1], [1.75, STAMP_OK.x, STAMP_OK.y, 0], [1.85, STAMP_OK.x, STAMP_OK.y, 0], [1.97, STAMP_OK.x, STAMP_OK.y, 1], [2.35, GREEN.x, GREEN.y, 1], [2.47, GREEN.x, GREEN.y, 0]],
    keys: [0.25, 0.4, 0.55, 0.7, 0.85], stampAt: 1.75, envAt: 2.55, envLand: 3.15, end: 3.4,
  };
  const PAYSEQ = {
    stamp: [[2.4, RED.x, RED.y, 0], [2.52, RED.x, RED.y, 1], [2.95, STAMP_PAID.x, STAMP_PAID.y, 1], [3.15, STAMP_PAID.x, STAMP_PAID.y, 0], [3.25, STAMP_PAID.x, STAMP_PAID.y, 0], [3.37, STAMP_PAID.x, STAMP_PAID.y, 1], [3.75, RED.x, RED.y, 1], [3.87, RED.x, RED.y, 0]],
    inFrom: 1.0, inTo: 1.5, countFrom: 1.6, countTo: 2.3, stampAt: 3.15, end: 3.95,
  };
  function stampPose(pts, k) {
    if (k <= pts[0][0]) return { x: pts[0][1], y: pts[0][2], h: 0 };
    for (let i = 1; i < pts.length; i++) {
      const [t1, x1, y1, h1] = pts[i], [t0, x0, y0, h0] = pts[i - 1];
      if (k <= t1) { const u = ease((k - t0) / Math.max(0.001, t1 - t0)); return { x: lerp(x0, x1, u), y: lerp(y0, y1, u) - Math.sin(u * Math.PI) * (x0 !== x1 ? 18 : 0), h: lerp(h0, h1, u) }; }
    }
    const p = pts[pts.length - 1]; return { x: p[1], y: p[2], h: 0 };
  }
  function startApprove() {
    const tm = term();
    if (loan()) return;
    seq = { kind: 'approve', T: 0, fired: {}, amount, days: tm.days };
    sfx('inkMark');
  }
  function startPay() {
    const L = loan(); if (!L) return;
    const owed = loanOwed(L, day()), pay = Math.min(owed, payPick ? part : owed);
    if (shop.money() < pay) { say('UANG DI LACI KURANG ' + rp(pay - shop.money())); sfx('deny'); return; }
    seq = { kind: 'pay', T: 0, fired: {}, pay, notes: payNotes(pay), done: false };
  }
  function updateSeq(dt) {
    const s = seq; if (!s) return;
    s.T += dt;
    if (s.kind === 'approve') {
      APPROVE.keys.forEach((at, i) => once('b' + i, at, () => sfx('scanBeep')));
      once('lift', 1.05, () => sfx('stampLift')); once('lift2', 1.9, () => sfx('stampLift'));
      once('stamp', APPROVE.stampAt, () => {
        sfx('lunasStamp');
        if (!shop.borrow(s.amount, s.days)) { seq = null; say('PINJAMAN DITOLAK'); sfx('deny'); }
      });
      if (!seq) return;
      once('env', APPROVE.envAt, () => sfx('bookSlide'));
      once('land', APPROVE.envLand, () => { sfx('billSlide'); envelope = { t: 0, amount: s.amount }; say('KETUK AMPLOP UNTUK MENGAMBIL UANG', 4); });
      if (s.T >= APPROVE.end) seq = null;
    } else {
      for (let i = 0; i < s.notes.length; i++) once('in' + i, 0.1 + i * 0.1, () => sfx('billSlide'));
      once('slide', PAYSEQ.inFrom, () => sfx('bookSlide'));
      for (let i = 0; i < 6; i++) once('c' + i, PAYSEQ.countFrom + i * ((PAYSEQ.countTo - PAYSEQ.countFrom) / 6), () => sfx('page'));
      once('slideOut', PAYSEQ.countTo + 0.05, () => sfx('bookSlide'));
      once('lift', 2.45, () => sfx('stampLift'));
      once('stamp', PAYSEQ.stampAt, () => {
        const snap = { ...loan() };
        const res = shop.repay(s.pay);
        if (res && res.done) { snap.paid = snap.amount + snap.interest + loanFee(snap, day()); paidSnap = snap; }
        s.done = !!(res && res.done); s.applied = true;
        sfx('lunasStamp');
        say(s.done ? (res.late ? 'LUNAS, TAPI TELAT. BATAS TIDAK NAIK' : 'LUNAS! TERIMA KASIH') : 'CICILAN DITERIMA ' + rp(s.pay), 3.4);
      });
      if (s.T >= PAYSEQ.end) {
        seq = null; part = KOP.step;
        if (!loan()) afterT = 1.8;
      }
    }
  }

  // ---------- gambar ----------
  let mark = null;              // cap yang menempel di halaman: { sprite, x, y }
  function drawBook(g, flip, slide) {
    const off = Math.round(-220 * slide);
    if (flip >= 0.998) { alpha(g, 0.34, () => rr(g, SPINE + 5, COVER.y + 7 + off, BLOCK, COVER.h, 8, '#050303')); g.drawImage(coverOuter, SPINE, COVER.y + off); return; }
    alpha(g, 0.34, () => rr(g, COVER.x + 5, COVER.y + 7, COVER.w, COVER.h, 8, '#050303'));
    g.drawImage(bookBase, 0, 0);
    if (view === 'form') { pageForm(g); pageFormRight(g); g.drawImage(inkCv, SIGN.x, SIGN.y); }
    else if (view === 'bill') { pageBill(g); pageBillRight(g); }
    else { pageHist(g); pageHistRight(g); }
    if (mark) g.drawImage(mark.sprite, Math.round(mark.x - mark.sprite.width / 2), Math.round(mark.y - mark.sprite.height / 2));
    // tombol riwayat / kembali di kaki halaman kiri
    if (!seq) { const hot = inRect(HIST, mouse[0], mouse[1]); rr(g, HIST.x, HIST.y, HIST.w, HIST.h, 3, hot ? '#4f8f6a' : '#6a7a5a'); txtC(g, view === 'hist' ? '< KEMBALI' : 'RIWAYAT', HIST.x + HIST.w / 2, HIST.y + 4, '#fff6e2'); }
    const s = Math.cos(flip * Math.PI);
    if (s > 0.02 && flip > 0.01) { const w = BLOCK * s; g.drawImage(bookBase, COVER.x, COVER.y, BLOCK, COVER.h, SPINE - w, COVER.y, w, COVER.h); alpha(g, (1 - s) * 0.35, () => px(g, SPINE - w, COVER.y, w, COVER.h, '#0a0506')); }
    else if (s < -0.02) { const w = BLOCK * -s; g.drawImage(coverOuter, 0, 0, BLOCK, COVER.h, SPINE, COVER.y, w, COVER.h); }
  }
  function drawCalcScreen(g) {
    const c = CALC, s = seq;
    let val = view === 'form' ? String(amount / 1000).replace('.', ',') : loan() ? String(loanOwed(loan(), day()) / 1000).replace('.', ',') : '0';
    if (s && s.kind === 'approve' && s.T < 1) val = String(Math.round(s.amount * (1 + KOP.terms.find(x => x.days === s.days).rate) * clamp(s.T / 0.8)) / 1000).replace('.', ',');
    txt(g, val.slice(-9), c.x + c.w - 9 - textW(val.slice(-9)), c.y + 9, '#26352a');
  }
  function drawMemberCard(g) {
    const k = CARD, c = credit();
    alpha(g, 0.35, () => rr(g, k.x + 3, k.y + 4, k.w, k.h, 5, '#050303'));
    rr(g, k.x, k.y, k.w, k.h, 5, '#1f4a33'); rr(g, k.x + 2, k.y + 2, k.w - 4, k.h - 4, 4, '#2f6b4f');
    txt(g, 'KARTU ANGGOTA', k.x + 7, k.y + 6, '#f1d98c'); px(g, k.x + 7, k.y + 14, k.w - 14, 1, '#c9a24a');
    stars(g, k.x + 7, k.y + 20, loanStars(c));
    txt(g, 'BATAS', k.x + 7, k.y + 34, '#bfe0b0'); txt(g, rp(loanLimit(c)), k.x + 7, k.y + 44, '#f4ead5');
  }
  // Baki (bergeser masuk ke celah loket saat bayar), uang di atasnya, dan amplop dari celah.
  function trayShift() {
    const s = seq; if (!s || s.kind !== 'pay') return 0;
    if (s.T < PAYSEQ.inFrom) return 0;
    if (s.T < PAYSEQ.inTo) return ease((s.T - PAYSEQ.inFrom) / (PAYSEQ.inTo - PAYSEQ.inFrom));
    if (s.T < PAYSEQ.countTo) return 1;
    return 1 - ease((s.T - PAYSEQ.countTo) / 0.4);
  }
  function drawTrayContents(g) {
    const s = seq, k = trayShift();
    if (s && s.kind === 'pay' && s.T < PAYSEQ.countTo) {
      for (let i = 0; i < s.notes.length; i++) {
        const t0 = 0.1 + i * 0.1, e = s.T - t0; if (e < 0) continue;
        const u = easeOut(e / 0.4), bx = TRAY_C.x + (noise(i, 3) - 0.5) * 20, by = TRAY_C.y - 6 + (noise(3, i) - 0.5) * 14, a = (noise(i, 7) - 0.5) * 0.5;
        let x = lerp(320, bx, u), y = lerp(390, by, u) - Math.sin(u * Math.PI) * 18;
        x = lerp(x, SLOT.cx + (bx - TRAY_C.x) * 0.6, k); y = lerp(y, SLOT.y + 2, k);
        if (k >= 0.98) continue;
        g.save(); g.beginPath(); g.rect(0, SLOT.y + 2, 640, 360); g.clip();
        put(g, kNoteSprite(s.notes[i]), x, y, a * (1 - k), 24, 12, 1 - k * 0.35);
        g.restore();
      }
    }
    if (envelope) {
      const kk = envelope.taken ? clamp(envelope.t / 0.5) : 0;
      if (kk < 1) put(g, envSprite, TRAY_C.x, lerp(TRAY_C.y - 6, 400, easeOut(kk)), -0.08, 30, 18);
      if (!envelope.taken) { const hot = inRect({ x: TRAY_C.x - 32, y: TRAY_C.y - 26, w: 64, h: 40 }, mouse[0], mouse[1]); if (hot || Math.sin(t * 5) > 0) { px(g, TRAY_C.x - 32, TRAY_C.y - 25, 64, 1, '#ffd36f'); px(g, TRAY_C.x - 32, TRAY_C.y + 14, 64, 1, '#ffd36f'); } }
    }
    if (s && s.kind === 'approve' && s.T > APPROVE.envAt && s.T < APPROVE.envLand) {
      // amplop meluncur keluar dari celah loket ke baki
      const u = ease((s.T - APPROVE.envAt) / (APPROVE.envLand - APPROVE.envAt));
      g.save(); g.beginPath(); g.rect(0, SLOT.y + 2, 640, 360); g.clip();
      put(g, envSprite, lerp(SLOT.cx, TRAY_C.x, u), lerp(SLOT.y - 6, TRAY_C.y - 6, u) - Math.sin(u * Math.PI) * 10, lerp(0, -0.08, u), 30, 18, lerp(0.8, 1, u));
      g.restore();
    }
  }
  // Baki uang digambar terpisah supaya bisa bergeser ke celah loket.
  const trayArt = layer(TRAY.w, TRAY.h, q => {
    rr(q, 0, 0, TRAY.w, TRAY.h, 8, '#6a5a44'); rr(q, 2, 2, TRAY.w - 4, TRAY.h - 4, 7, '#d8cdb4'); rr(q, 8, 8, TRAY.w - 16, TRAY.h - 16, 4, '#bfb294');
    px(q, 10, 9, TRAY.w - 20, 1, '#a89c80'); txtC(q, 'BAKI UANG', TRAY.w / 2, TRAY.h - 13, '#8a7c60');
  });
  function drawTray(g) {
    const k = trayShift(), sc = 1 - k * 0.4, x = lerp(TRAY.x, SLOT.cx - TRAY.w * sc / 2, k), y = lerp(TRAY.y, SLOT.y - TRAY.h * sc * 0.5, k);
    alpha(g, 0.4 * (1 - k * 0.5), () => rr(g, x + 4, y + 6, TRAY.w * sc, TRAY.h * sc, 8, '#050303'));
    g.save(); g.beginPath(); g.rect(0, SLOT.y + 2, 640, 360); g.clip(); g.translate(x, y); g.scale(sc, sc); g.drawImage(trayArt, 0, 0); g.restore();
  }
  function drawStamps(g) {
    const s = seq, mk = (spr, home, pts) => {
      const p = s && pts ? stampPose(pts, s.T) : { x: home.x, y: home.y, h: 0 }, sc = 1 + 0.25 * p.h;
      alpha(g, 0.34 * (1 - p.h * 0.4), () => put(g, spr, p.x + 2 + p.h * 10, p.y + 3 + p.h * 14, 0, 14, 14, sc));
      put(g, spr, p.x, p.y, 0, 14, 14, sc);
    };
    mk(handleG, GREEN, s && s.kind === 'approve' ? APPROVE.stamp : null);
    mk(handleR, RED, s && s.kind === 'pay' ? PAYSEQ.stamp : null);
  }
  function drawCalcKeys(g) {
    const s = seq; if (!s || s.kind !== 'approve') return;
    APPROVE.keys.forEach((at, i) => {
      if (s.T < at || s.T > at + 0.12) return;
      const kx = CALC.x + 7 + ((i * 2 + 1) % 6) * 13, ky = CALC.y + 24 + (i % 3) * 12;
      alpha(g, 0.7, () => px(g, kx, ky, 11, 8, '#ffe9a6'));
    });
  }
  let bellT = 9, queue = 7;
  function drawBell(g) {
    const cx = BELL.x + 15, cy = BELL.y + 15, press = bellT < 0.12 ? 1 : 0;
    alpha(g, 0.4, () => ell(g, cx + 3, cy + 4, 15, 15, '#050303'));
    ell(g, cx, cy, 15, 15, '#1f150a'); ell(g, cx, cy, 14, 14, '#7a5a22'); ell(g, cx, cy, 12, 12, '#c9a24a'); ell(g, cx, cy, 9, 9, '#d8b45a'); ell(g, cx, cy, 6, 6, '#e8c872');
    alpha(g, 0.7, () => ell(g, cx - 6, cy - 7, 5, 2, '#fff6d0'));
    const r = press ? 2 : 3; ell(g, cx, cy + press, r + 1, r + 1, '#3a2810'); ell(g, cx, cy + press, r, r, '#a8822e');
  }
  function drawQueue(g) {
    // nomor antrean merah menyala; berkedip saat bel ditekan
    const on = bellT > 0.6 || Math.floor(bellT * 8) % 2 === 0, n = String(queue).padStart(2, '0');
    if (on) { alpha(g, 0.22, () => ell(g, 76, 46, 24, 9, '#ff5a3a')); txtC(g, n, 76, 37, '#ff5a3a', 3); }
  }
  function drawTea(g) {
    alpha(g, 0.4, () => ell(g, TEA.x + 3, TEA.y + 4, 15, 15, '#050303'));
    ell(g, TEA.x, TEA.y, 15, 15, '#6a5a44'); ell(g, TEA.x, TEA.y, 14, 14, '#e8dcc0'); ell(g, TEA.x, TEA.y, 11, 11, '#8a4a1c'); ell(g, TEA.x - 3, TEA.y - 3, 3, 2, '#c07a3a');
    const k = (t * 0.5) % 1; alpha(g, 0.25 * Math.sin(k * Math.PI), () => ell(g, TEA.x + 2, TEA.y - 6 - k * 10, 4, 2, '#ffffff'));
  }
  function drawPen(g) {
    const [mx, my] = mouse, lift = signing ? 0 : inRect(SIGN, mx, my) ? 7 : 12;
    alpha(g, 0.3, () => put(g, penSprite, mx + 2 + lift, my + 3 + lift * 1.4, -0.62, 1, 5));
    put(g, penSprite, mx, my - (signing ? 0 : lift * 0.5), -0.62, 1, 5);
  }

  const ready = () => T >= 1.0;
  return {
    enter() {
      T = 0; noteT = 0; seq = null; envelope = null; mark = null; fired = {}; paidSnap = null; afterT = 0; clearInk(); writeK = 0; markK = 0; ghostT = 0;
      const L = loan(); view = L ? 'bill' : 'form';
      amount = Math.min(Math.max(KOP.step, amount), loanLimit(credit())); payPick = 0; part = KOP.step;
      note = ''; say(L ? (loanLateDays(L, day()) ? 'PINJAMAN SUDAH LEWAT JATUH TEMPO' : 'SILAKAN BAYAR DI LOKET INI') : 'SELAMAT DATANG DI KOPERASI SENJA', 3);
    },
    move(x, y) { mouse = [x, y]; if (signing) penMove(x, y); },
    busy: () => !!seq,
    penCursor: (x, y) => ready() && view === 'form' && !seq && !loan() && (signing || inRect(SIGN, x, y)),
    clickable(x, y) {
      if (inRect(BACK, x, y)) return !seq;
      if (!ready() || seq || afterT > 0) return false;
      if (envelope && !envelope.taken && inRect({ x: TRAY_C.x - 32, y: TRAY_C.y - 26, w: 64, h: 40 }, x, y)) return true;
      if (inRect(HIST, x, y) || inRect(BELL, x, y)) return true;
      if (view === 'form') return [MINUS, PLUS, ...TERMS].some(r => inRect(r, x, y));
      if (view === 'bill') return [PAY_ALL, PAY_PART, P_MINUS, P_PLUS, GIVE].some(r => inRect(r, x, y));
      return false;
    },
    down(x, y) {
      mouse = [x, y];
      if (seq) return;
      if (inRect(BACK, x, y)) {
        if (envelope && !envelope.taken) envelope.taken = true; // uang sudah tercatat saat cap, amplop ikut dibawa
        sfx('uiTap'); onLeave(); return;
      }
      if (!ready() || afterT > 0) return;
      if (inRect(BELL, x, y)) { bellT = 0; queue = queue % 99 + 1; sfx('deskBell'); return; }
      if (envelope && !envelope.taken && inRect({ x: TRAY_C.x - 32, y: TRAY_C.y - 26, w: 64, h: 40 }, x, y)) {
        envelope.taken = true; envelope.t = 0; sfx('cashIn'); say('+' + rp(envelope.amount) + ' MASUK LACI UANG KERTAS', 3);
        return;
      }
      if (inRect(HIST, x, y)) { view = view === 'hist' ? (loan() ? 'bill' : 'form') : 'hist'; mark = null; sfx('pageTurn'); return; }
      if (view === 'form') {
        if (loan()) return;
        const lim = loanLimit(credit());
        if (inRect(MINUS, x, y)) { if (amount > KOP.step) { amount -= KOP.step; writeK = 0; sfx('uiTap'); } else sfx('deny'); return; }
        if (inRect(PLUS, x, y)) { if (amount + KOP.step <= lim) { amount += KOP.step; writeK = 0; sfx('uiTap'); } else { say('BATAS PINJAMANMU ' + rp(lim)); sfx('deny'); } return; }
        const i = TERMS.findIndex(r => inRect(r, x, y));
        if (i >= 0) { if (i !== pick) { pick = i; markK = 0; writeK = 0; sfx('inkMark'); } return; }
        if (inRect(SIGN, x, y)) { if (inkFade > 0) clearInk(); signing = true; last = null; scratchD = 0; penMove(x, y); }
        return;
      }
      if (view === 'bill') {
        const L = loan(); if (!L) return;
        const owed = loanOwed(L, day());
        if (inRect(PAY_ALL, x, y)) { payPick = 0; sfx('inkMark'); return; }
        if (inRect(P_MINUS, x, y)) { payPick = 1; part = Math.max(KOP.step, part - KOP.step); sfx('uiTap'); return; }
        if (inRect(P_PLUS, x, y)) { payPick = 1; part = Math.min(owed, part + KOP.step); sfx('uiTap'); return; }
        if (inRect(PAY_PART, x, y)) { payPick = 1; sfx('inkMark'); return; }
        if (inRect(GIVE, x, y)) startPay();
      }
    },
    up() {
      if (!signing) return;
      signing = false; last = null;
      if (len >= 110 && maxX - minX >= 44) startApprove();
      else if (len > 0) { say('GESER LEBIH PANJANG'); sfx('deny'); inkFade = 0.6; }
    },
    update(dt) {
      bellT += dt; t += dt; T += dt; noteT = Math.max(0, noteT - dt); ghostT += dt;
      markK = Math.min(1, markK + dt * 3.2);
      if (T >= 0.9) writeK = Math.min(1, writeK + dt * 1.1);
      if (T > 0.15 && !fired.slide) { fired.slide = true; sfx('bookSlide'); }
      if (T > 0.5 && !fired.open) { fired.open = true; sfx('bookOpen'); }
      if (inkFade > 0) { inkFade -= dt; ik.globalCompositeOperation = 'destination-out'; ik.fillStyle = 'rgba(0,0,0,.2)'; ik.fillRect(0, 0, SIGN.w, SIGN.h); ik.globalCompositeOperation = 'source-over'; if (inkFade <= 0) clearInk(); }
      if (envelope) { envelope.t += dt; if (envelope.taken && envelope.t > 0.6) { envelope = null; view = 'bill'; mark = null; clearInk(); sfx('pageTurn'); } }
      if (afterT > 0 && (afterT -= dt) <= 0) { paidSnap = null; mark = null; view = 'form'; writeK = 0; markK = 0; clearInk(); amount = Math.min(amount, loanLimit(credit())); sfx('pageTurn'); }
      const before = seq && seq.fired.stamp;
      updateSeq(dt);
      if (seq && !before && seq.fired.stamp) mark = seq.kind === 'approve' ? { sprite: STAMPS.ok, x: STAMP_OK.x, y: STAMP_OK.y } : { sprite: seq.done ? STAMPS.paid : STAMPS.part, x: STAMP_PAID.x, y: STAMP_PAID.y };
    },
    draw(g) {
      g.imageSmoothingEnabled = false;
      const flip = 1 - ease((T - 0.45) / 0.5), slide = 1 - ease((T - 0.1) / 0.35);
      g.drawImage(deskArt, 0, 0);
      drawCalcScreen(g); drawCalcKeys(g); drawMemberCard(g); drawTea(g); drawBell(g); drawQueue(g);
      drawBook(g, flip, slide);
      drawTray(g);
      drawTrayContents(g);
      drawStamps(g);
      // petunjuk tanda tangan
      if (view === 'form' && !loan() && !seq && flip < 0.05 && !touched) {
        const a2 = 0.55 + 0.35 * Math.sin(t * 4); alpha(g, a2, () => txtC(g, 'GESER JARI UNTUK TTD', SIGN.x + SIGN.w / 2, SIGN.y + 8, '#5d6a9c'));
      }
      if (view === 'form' && !loan() && flip < 0.05 && !seq && (signing || inRect(SIGN, mouse[0], mouse[1]))) drawPen(g);
      // malam: ruangan sedikit redup
      if (World.dark > 0.05) alpha(g, World.dark * 0.28, () => px(g, 0, 0, 640, 360, '#0a0820'));
      // pesan dari loket
      if (noteT > 0) {
        const a = clamp(noteT * 2), w = textW(note) + 16;
        // papan pesan kecil yang ditempel di kaca loket
        alpha(g, a, () => { px(g, 320 - w / 2, 50, w, 17, '#1a1210'); px(g, 321 - w / 2, 51, w - 2, 15, '#0e1a12'); txtC(g, note, 320, 56, '#ffc66a'); });
      }
      const hotBack = inRect(BACK, mouse[0], mouse[1]);
      g.globalAlpha = seq ? 0.45 : 1; hudPlate(g, BACK.x, BACK.y, BACK.w, BACK.h, hotBack); g.globalAlpha = 1;
      txtC(g, '< KELUAR', BACK.x + BACK.w / 2, BACK.y + 4, hotBack ? '#ffd98f' : '#fff6e2');
      World.drawChip(g, -1, -1);
      const cash = rp(shop.money()), cw = textW(cash) + 14;
      hudPlate(g, 634 - cw, 5, cw, 13, false);
      txt(g, cash, 641 - cw, 9, '#ffe2a6');
    },
  };
}

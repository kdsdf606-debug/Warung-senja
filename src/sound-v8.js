// Perkakas suara V8: DSP sampel demi sampel (resonator modal, gesekan, butiran, formant) untuk
// merakit suara tanpa file audio. Suara-suaranya ada di sound-v8-sfx.js dan sound-v8-ambience.js.

function makeV8Tools(k) {
  const { c, out, wet, rnd } = k;
  const SR = c.sampleRate, TAU = Math.PI * 2;
  const rr = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];

  // ---------- Inti DSP (per sampel) ----------
  function biquad(type, f, q = 0.707, db = 0, sr = SR) {
    let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    const set = (freq, qq = q, gain = db) => {
      const w = TAU * Math.max(10, Math.min(freq, sr * 0.45)) / sr, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * qq), A = 10 ** (gain / 40);
      let B0, B1, B2, A0, A1, A2;
      if (type === 'lp') { B0 = (1 - cs) / 2; B1 = 1 - cs; B2 = B0; A0 = 1 + al; A1 = -2 * cs; A2 = 1 - al; }
      else if (type === 'hp') { B0 = (1 + cs) / 2; B1 = -(1 + cs); B2 = B0; A0 = 1 + al; A1 = -2 * cs; A2 = 1 - al; }
      else if (type === 'bp') { B0 = al; B1 = 0; B2 = -al; A0 = 1 + al; A1 = -2 * cs; A2 = 1 - al; }
      else if (type === 'peak') { B0 = 1 + al * A; B1 = -2 * cs; B2 = 1 - al * A; A0 = 1 + al / A; A1 = -2 * cs; A2 = 1 - al / A; }
      else if (type === 'ls' || type === 'hs') {
        const s = type === 'ls' ? 1 : -1, sq = 2 * Math.sqrt(A) * al;
        B0 = A * ((A + 1) - s * (A - 1) * cs + sq); B1 = 2 * s * A * ((A - 1) - s * (A + 1) * cs); B2 = A * ((A + 1) - s * (A - 1) * cs - sq);
        A0 = (A + 1) + s * (A - 1) * cs + sq; A1 = -2 * s * ((A - 1) + s * (A + 1) * cs); A2 = (A + 1) + s * (A - 1) * cs - sq;
      }
      b0 = B0 / A0; b1 = B1 / A0; b2 = B2 / A0; a1 = A1 / A0; a2 = A2 / A0;
    };
    set(f, q, db);
    return { set, run(x) { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; } };
  }
  // Resonator dua kutub: dipukul impuls menghasilkan sinus yang meluruh (satu mode getar benda).
  function resonator(f, t60, sr = SR) {
    const r = Math.exp(-6.9078 / (Math.max(0.002, t60) * sr)), w = TAU * Math.min(f, sr * 0.45) / sr, c1 = 2 * r * Math.cos(w), c2 = -r * r, g = Math.sin(w);
    let y1 = 0, y2 = 0;
    return x => { const y = c1 * y1 + c2 * y2 + x; y2 = y1; y1 = y; return y * g; };
  }
  const pinkGen = () => { let b0 = 0, b1 = 0, b2 = 0; return () => { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; return (b0 + b1 + b2 + w * 0.1848) * 0.22; }; };
  const brownGen = () => { let l = 0; return () => { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; return l * 3.5; }; };
  const whiteGen = () => () => Math.random() * 2 - 1;
  const gen = color => color === 'pink' ? pinkGen() : color === 'brown' ? brownGen() : whiteGen();

  // ---------- Studio kecil: lapisan dicampur ke array, lalu dijadwalkan ----------
  const buf = sec => new Float32Array(Math.max(1, Math.ceil(sec * SR)));
  function add(dst, src, at = 0, g = 1) { const o = Math.round(at * SR); for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * g; return dst; }
  // Ketukan: eksitasi setengah-sinus (lebar = kekerasan) ke bank mode [frek, t60, amp].
  function impact(o) {
    const modes = o.modes, dur = o.dur || Math.max(...modes.map(m => m[1])) * 1.2 + 0.01, d = buf(dur), w = Math.max(1, Math.round((o.hard || 0.0008) * SR));
    const res = modes.map(([f, t60]) => resonator(f * (o.p || 1), t60));
    const amps = modes.map(m => m[2]);
    const nz = o.noise ? biquad(o.noiseType || 'bp', o.noiseF || 2500, o.noiseQ || 0.8) : null, nd = o.noiseDecay || 0.006, ng = o.noise || 0, white = whiteGen();
    for (let i = 0; i < d.length; i++) {
      const ex = i < w ? Math.sin(Math.PI * i / w) / w * 2 : 0;
      let v = 0;
      for (let m = 0; m < res.length; m++) v += res[m](ex) * amps[m];
      if (nz) v += nz.run(white()) * ng * Math.exp(-i / (nd * SR));
      d[i] = v;
    }
    return d;
  }
  // Desis berbentuk: warna noise, filter yang bergerak, dan amplop serang-tahan-luruh.
  function noise(o) {
    const d = buf(o.dur), src = gen(o.color || 'white'), fl = (o.filters || []).map(([type, f0, f1, q, db]) => ({ bq: biquad(type, f0, q || 0.7, db || 0), f0, f1: f1 || f0, q: q || 0.7, db: db || 0 }));
    const a = Math.max(1, (o.a || 0.002) * SR), h = (o.h || 0) * SR, dec = (o.d || o.dur) * SR, curve = o.curve || 1, am = o.am || null, n = d.length;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) fl.forEach(f => { if (f.f1 !== f.f0) f.bq.set(f.f0 * (f.f1 / f.f0) ** (i / n), f.q, f.db); });
      let v = src();
      for (let j = 0; j < fl.length; j++) v = fl[j].bq.run(v);
      const env = i < a ? i / a : i < a + h ? 1 : Math.max(0, 1 - (i - a - h) / dec) ** curve;
      d[i] = v * env * (am ? am(i / SR) : 1);
    }
    return d;
  }
  // Nada dengan kontur pitch, getaran, dan amplop; bentuk gelombang: sine/tri/soft (saw lembut).
  function voice(o) {
    const d = buf(o.dur), n = d.length, a = Math.max(1, (o.a || 0.005) * SR), rel = (o.r || 0.05) * SR;
    let ph = Math.random() * TAU;
    for (let i = 0; i < n; i++) {
      const k = i / n, f = o.f(k, i / SR);
      ph += TAU * f / SR;
      const s = o.wave === 'tri' ? (2 / Math.PI) * Math.asin(Math.sin(ph)) : o.wave === 'soft' ? Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.18 * Math.sin(3 * ph) + 0.09 * Math.sin(4 * ph) : Math.sin(ph);
      const env = Math.min(1, i / a, (n - i) / rel) * (o.env ? o.env(k, i / SR) : 1);
      d[i] = s * env;
    }
    return d;
  }
  function lowpass(d, f, q = 0.7) { const bq = biquad('lp', f, q); for (let i = 0; i < d.length; i++) d[i] = bq.run(d[i]); return d; }
  function highpass(d, f, q = 0.7) { const bq = biquad('hp', f, q); for (let i = 0; i < d.length; i++) d[i] = bq.run(d[i]); return d; }
  function bandpass(d, f, q = 1) { const bq = biquad('bp', f, q); for (let i = 0; i < d.length; i++) d[i] = bq.run(d[i]); return d; }
  function peakNorm(d, target) { let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); if (m > 0) for (let i = 0; i < d.length; i++) d[i] *= target / m; return d; }
  function fadeTail(d, sec = 0.01) { const n = Math.min(d.length, Math.round(sec * SR)); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; return d; }
  // Meja mixer: penguatan per suara diatur di satu tempat (lihat LEVELS di sound-v8-sfx.js).
  const desk = { gain: 1 };
  function mixDesk(S, levels) {
    Object.entries(levels).forEach(([name, g]) => {
      const fn = S[name];
      if (!fn) return;
      S[name] = (t, p, arg) => { const before = desk.gain; desk.gain = before * g; try { fn(t, p, arg); } finally { desk.gain = before; } };
    });
  }
  // Jadwalkan array mono: volume, posisi kiri-kanan, dan kiriman ke gema ruangan.
  function emit(t, d, o = {}) {
    fadeTail(d, 0.004);
    const b = c.createBuffer(1, d.length, SR); b.getChannelData(0).set(d);
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; g.gain.value = (o.gain === undefined ? 1 : o.gain) * desk.gain;
    src.connect(g);
    let node = g;
    if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); node = p; }
    node.connect(o.dest || out);
    if (wet && (o.send || 0) > 0) { const s = c.createGain(); s.gain.value = o.send; node.connect(s); s.connect(wet); }
    src.start(Math.max(t, c.currentTime || 0));
  }
  function emitStereo(t, L, R, o = {}) {
    const b = c.createBuffer(2, L.length, SR); b.getChannelData(0).set(L); b.getChannelData(1).set(R);
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; g.gain.value = (o.gain === undefined ? 1 : o.gain) * desk.gain;
    src.connect(g); g.connect(o.dest || out);
    if (wet && (o.send || 0) > 0) { const s = c.createGain(); s.gain.value = o.send; g.connect(s); s.connect(wet); }
    src.start(Math.max(t, c.currentTime || 0));
  }

  // ---------- Bahan dan kejadian yang sering dipakai ----------
  const MAT = {
    woodCounter: p => [[190 * p, 0.05, 1], [430 * p, 0.035, 0.5], [870 * p, 0.022, 0.26], [1520 * p, 0.012, 0.12]],
    woodPlate: p => [[520 * p, 0.07, 1], [1290 * p, 0.05, 0.55], [2370 * p, 0.032, 0.3], [3640 * p, 0.02, 0.14]],
    woodSmall: p => [[860 * p, 0.04, 1], [2050 * p, 0.025, 0.45], [3700 * p, 0.014, 0.2]],
    stone: p => [[1180 * p, 0.03, 1], [2560 * p, 0.02, 0.6], [4100 * p, 0.012, 0.35], [620 * p, 0.04, 0.4]],
    plastic: p => [[340 * p, 0.04, 1], [880 * p, 0.03, 0.6], [1730 * p, 0.018, 0.35], [2900 * p, 0.01, 0.2]],
    coin: p => [[1900 * p, 0.3, 1], [4500 * p, 0.2, 0.45], [6800 * p, 0.1, 0.14], [3200 * p, 0.17, 0.25]],
    key: p => [[2300 * p, 0.18, 1], [4900 * p, 0.11, 0.38], [3500 * p, 0.14, 0.36]],
    sheetMetal: p => [[410 * p, 0.32, 1], [930 * p, 0.26, 0.7], [1580 * p, 0.2, 0.55], [2310 * p, 0.15, 0.4], [3290 * p, 0.1, 0.25], [4710 * p, 0.07, 0.15]],
    shell: p => [[3300 * p, 0.012, 1], [6200 * p, 0.008, 0.5], [1900 * p, 0.015, 0.4]],
    switchPlastic: p => [[2350 * p, 0.012, 1], [4600 * p, 0.008, 0.5], [1150 * p, 0.018, 0.4]],
    ice: p => [[3800 * p, 0.03, 1], [6900 * p, 0.018, 0.5], [2400 * p, 0.02, 0.3]],
  };
  // Ketukan yang sering dipakai disimpan (pitch dibulatkan 1,5%) supaya HP tidak menghitung ulang.
  const knockCache = new Map();
  const knock = (mat, p, v, hard, extra = {}) => {
    if (Object.keys(extra).length) return peakNorm(impact({ modes: MAT[mat](p), hard, ...extra }), v);
    const q = Math.round(Math.log(p) / Math.log(1.015)), key = mat + q + ':' + hard;
    let base = knockCache.get(key);
    if (!base) {
      base = peakNorm(impact({ modes: MAT[mat](1.015 ** q), hard }), 1);
      knockCache.set(key, base);
      if (knockCache.size > 180) knockCache.delete(knockCache.keys().next().value);
    }
    const d = new Float32Array(base.length);
    for (let i = 0; i < d.length; i++) d[i] = base[i] * v;
    return d;
  };
  // Getaran acak yang ditahan sebentar (bukan per sampel, supaya tidak menambah desis).
  const jitter = (lo, hi, minDt = 0.004, maxDt = 0.014) => { let j = hi, nx = 0; return tt => { if (tt > nx) { j = rr(lo, hi); nx = tt + rr(minDt, maxDt); } return j; }; };
  // Gesekan/goresan: noise bandpass dengan getaran tak beraturan (stick-slip).
  function scrape(dur, f0, f1, q, v, color = 'white', rough = 0.6) {
    let j = 0, nx = 0;
    return peakNorm(noise({ dur, color, filters: [['bp', f0, f1, q]], a: dur * 0.15, d: dur * 0.85, curve: 1.4, am: tt => { if (tt > nx) { j = rr(1 - rough, 1); nx = tt + rr(0.004, 0.014); } return j; } }), v);
  }
  // Butiran: banyak ketukan kecil acak (remah, plastik keresek, es).
  function grains(dur, rate, make, shape = 1) {
    const d = buf(dur + 0.08);
    let tt = 0;
    while (tt < dur) { const k = tt / dur, g = make(k); if (g) add(d, g.d, tt, g.v * (shape === 1 ? 1 : (1 - k) ** shape)); tt += -Math.log(1 - Math.random()) / rate; }
    return d;
  }
  const crinkleGrain = (f, v) => ({ d: peakNorm(noise({ dur: rr(0.004, 0.012), filters: [['bp', f, f, rr(2, 5)]], a: 0.0004, d: 0.008, curve: 2 }), 1), v });
  // Langkah kaki: tumit (klik keras) lalu telapak (dentum lembut) dan sedikit gesekan.
  function footstep(v = 1, floor = 'tile', p = 1) {
    const d = buf(0.22);
    if (floor === 'tile') add(d, knock('stone', 0.55 * p * rr(0.95, 1.05), 0.55, 0.0006), 0, v);
    else add(d, knock('woodCounter', 1.6 * p * rr(0.95, 1.05), 0.6, 0.0012), 0, v);
    add(d, peakNorm(noise({ dur: 0.07, color: 'brown', filters: [['lp', 380, 180, 0.7]], a: 0.004, d: 0.06, curve: 1.6 }), 0.7), 0.035, v);
    add(d, scrape(0.05, 900, 600, 1.1, 0.18, 'pink'), 0.045, v);
    return d;
  }
  // Bunyi lonceng kecil logam (kunci, gantungan, bel pintu toko).
  function chime(f, v, dur = 0.9) { return peakNorm(impact({ modes: [[f, dur, 1], [f * 2.76, dur * 0.55, 0.36], [f * 5.4, dur * 0.3, 0.07], [f * 1.003, dur * 0.95, 0.6]], hard: 0.0006 }), v); }
  // Marimba kayu: dipakai untuk suara UI yang ramah.
  function marimba(f, v, dur = 0.35) { return peakNorm(impact({ modes: [[f, dur, 1], [f * 3.93, dur * 0.35, 0.32], [f * 9.2, dur * 0.12, 0.08]], hard: 0.0012, noise: 0.15, noiseF: f * 4, noiseQ: 1, noiseDecay: 0.003 }), v); }

  // ---------- Buffer loop (tekstur panjang yang diputar berulang) ----------
  const loopCache = {};
  function loopRender(seconds, fill, stereo = true, rate = SR) {
    const fade = Math.floor(rate * 0.25), len = Math.floor(rate * seconds), b = c.createBuffer(stereo ? 2 : 1, len, rate);
    for (let ch = 0; ch < (stereo ? 2 : 1); ch++) {
      const tmp = new Float32Array(len + fade); fill(tmp, ch, rate);
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = i < fade ? tmp[i] * (i / fade) + tmp[len + i] * (1 - i / fade) : tmp[i];
    }
    return b;
  }

  return { SR, TAU, desk, mixDesk, jitter, rr, pick, biquad, resonator, pinkGen, brownGen, whiteGen, gen, buf, add, impact, noise, voice, lowpass, highpass, bandpass, peakNorm, fadeTail, emit, emitStereo, MAT, knock, scrape, grains, crinkleGrain, footstep, chime, marimba, loopCache, loopRender };
}

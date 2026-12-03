// Suara V8 untuk suasana: burung, jangkrik, ayam jago, guntur, dan tekstur loop panjang
// (obrolan pelanggan, ulekan, kocokan, penggiling, lap, blender, hujan, dengung toko, malam).

function makeAmbienceV8(T, S, k) {
  const { c } = k;
  const { rr, pick, buf, add, impact, noise, peakNorm, emit, emitStereo, knock, biquad, resonator, pinkGen, brownGen, whiteGen, loopRender, loopCache, TAU, SR } = T;

  // ===== Burung pagi =====
  // Satu nada burung: kontur pitch (naik/turun/getar/siul), sedikit harmonik, amplop lonceng.
  function birdNote(kind, f0, dur, v) {
    const d = buf(dur), n = d.length, rate = rr(32, 52), depth = rr(0.06, 0.13);
    let ph = Math.random() * TAU;
    for (let i = 0; i < n; i++) {
      const k2 = i / n, tt = i / SR;
      let f = f0;
      if (kind === 'up') f = f0 * 0.78 * (1.25 / 0.78) ** (k2 ** 0.8);
      else if (kind === 'down') f = f0 * 1.32 * (0.72 / 1.32) ** (k2 ** 0.7);
      else if (kind === 'vee') f = f0 * (1.18 - 0.4 * Math.sin(Math.PI * k2));
      else if (kind === 'trill') f = f0 * (1 + depth * Math.sin(TAU * rate * tt));
      else f = f0 * (1 + 0.012 * Math.sin(TAU * 6 * tt));
      ph += TAU * f / SR;
      let env = Math.sin(Math.PI * Math.min(1, k2)) ** (kind === 'whistle' ? 0.6 : 1.4);
      if (kind === 'trill') env *= 0.55 + 0.45 * Math.sin(TAU * rate * tt) ** 2;
      d[i] = (Math.sin(ph) + 0.12 * Math.sin(2 * ph) + 0.03 * Math.sin(3 * ph)) * env * v;
    }
    return d;
  }
  // Burung gereja (cip-cip) atau kutilang (siulan bermelodi), dipilih acak.
  S.birdChirp = (t, p = 1, x = 0) => {
    const d = buf(2.4);
    if (Math.random() < 0.55) {
      const f = rr(2700, 3600), count = 2 + Math.floor(Math.random() * 4);
      let at = 0;
      for (let i = 0; i < count; i++) { add(d, birdNote(pick(['vee', 'up', 'vee']), f * rr(0.94, 1.06), rr(0.05, 0.085), 1), at, rr(0.6, 1)); at += rr(0.13, 0.26); }
    } else {
      const base = rr(1700, 2300), phrase = pick([[1, 1.25, 1.5, 1.25], [1.5, 1.33, 1, 1.12, 1.5], [1, 1.5, 1.33, 1.68], [1.25, 1, 1.25, 1.5, 2]]);
      let at = 0;
      phrase.forEach((r, i) => { const kind = i === phrase.length - 1 ? pick(['down', 'whistle', 'trill']) : pick(['whistle', 'up', 'vee', 'whistle']); const dur = kind === 'trill' ? rr(0.22, 0.32) : rr(0.08, 0.17); add(d, birdNote(kind, base * r, dur, 1), at, rr(0.7, 1)); at += dur + rr(0.03, 0.09); });
    }
    emit(t, peakNorm(d, 0.022), { pan: x || 0, send: 0.4 });
  };

  // ===== Jangkrik malam =====
  function cricketChirp(f, pulses, v) {
    const pl = rr(0.014, 0.019), gap = rr(0.011, 0.016), d = buf(pulses * (pl + gap) + 0.02);
    for (let p2 = 0; p2 < pulses; p2++) {
      const o = Math.round(p2 * (pl + gap) * SR), n = Math.round(pl * SR);
      let ph = Math.random() * TAU;
      for (let i = 0; i < n; i++) {
        const k2 = i / n, ff = f * (1 - 0.025 * k2);
        ph += TAU * ff / SR;
        d[o + i] += (Math.sin(ph) + 0.1 * Math.sin(2 * ph)) * Math.sin(Math.PI * k2) ** 1.5 * v * (1 - p2 * 0.06);
      }
    }
    return d;
  }
  S.cricket = (t, p = 1, x = 0) => {
    const d = buf(1.4), f = rr(3700, 4300), groups = 1 + Math.floor(Math.random() * 3), pulses = 3 + Math.floor(Math.random() * 2);
    for (let g = 0; g < groups; g++) add(d, cricketChirp(f, pulses, 1), g * rr(0.33, 0.45), 1);
    emit(t, peakNorm(d, 0.011), { pan: x || 0, send: 0.45 });
  };

  // ===== Ayam jago: ku-ku-ruu-yuuuk =====
  // Sumber suara: pulsa glotis kasar (jitter) disaring formant, ditambah desah serak.
  function crowSegment(dur, f0, f1, vib, formants) {
    const d = buf(dur), n = d.length, fl = formants.map(([f, q]) => biquad('bp', f, q)), asp = biquad('bp', formants[1][0], 2), white = whiteGen();
    let ph = 0, jit = 0, nx = 0;
    for (let i = 0; i < n; i++) {
      const k2 = i / n, tt = i / SR;
      if (tt > nx) { jit = rr(-0.03, 0.03); nx = tt + rr(0.002, 0.006); }
      const f = (f0 + (f1 - f0) * (k2 < 0.25 ? k2 / 0.25 * 0.6 : 0.6 + 0.4 * (k2 - 0.25) / 0.75)) * (1 + jit + vib * Math.sin(TAU * 7.5 * tt));
      ph += f / SR; if (ph >= 1) ph -= 1;
      const src = (ph < 0.35 ? Math.sin(Math.PI * ph / 0.35) : 0) * 2 - 0.4;
      const env = Math.min(1, k2 / 0.08, (1 - k2) / 0.18);
      let v = 0;
      for (let j = 0; j < fl.length; j++) v += fl[j].run(src) * [1, 0.7, 0.35][j];
      v += asp.run(white()) * 0.18;
      d[i] = v * env;
    }
    return d;
  }
  S.rooster = (t, p = 1, x = -0.45) => {
    const d = buf(2.2), A = [[650, 5], [1250, 7], [2600, 8]], U = [[480, 5], [980, 7], [2400, 8]];
    add(d, crowSegment(0.13, 560, 620, 0.01, U), 0, 0.7);
    add(d, crowSegment(0.15, 600, 680, 0.01, U), 0.18, 0.8);
    add(d, crowSegment(0.42, 680, 820, 0.025, A), 0.38, 1);
    add(d, crowSegment(0.55, 840, 560, 0.04, A), 0.86, 0.95);
    const out = T.lowpass(d, 3600);
    emit(t, peakNorm(out, 0.03), { pan: x || 0, send: 0.6 });
  };

  // ===== Camar dari kejauhan (pelabuhan, tempat mancing) =====
  // Tiap seruan naik cepat lalu turun panjang ("kyaau"), nada bulat disaring formant, terdengar jauh dan lembut.
  function gullNote(dur, f0, v) {
    const d = buf(dur), n = d.length, f1 = biquad('bp', 1450, 2.6), f2 = biquad('bp', 2500, 3.5);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const k2 = i / n, f = f0 * (k2 < 0.18 ? 0.84 + 0.28 * (k2 / 0.18) : 1.12 - 0.4 * ((k2 - 0.18) / 0.82) ** 1.2) * (1 + 0.012 * Math.sin(TAU * 23 * i / SR));
      ph += f / SR; if (ph >= 1) ph -= 1;
      const src = Math.sin(TAU * ph) * 0.6 + Math.sin(2 * TAU * ph) * 0.32 + Math.sin(3 * TAU * ph) * 0.14;
      const env = Math.min(1, k2 / 0.07) * (1 - k2) ** 1.5;
      d[i] = (f1.run(src) + f2.run(src) * 0.45 + src * 0.3) * env * v;
    }
    return d;
  }
  S.gull = (t, p = 1, x = 0) => {
    const d = buf(2.4), f = rr(780, 960), calls = 2 + Math.floor(Math.random() * 3);
    let at = 0;
    for (let i = 0; i < calls; i++) { const dur = rr(0.24, 0.36); add(d, gullNote(dur, f * rr(0.97, 1.03) * (1 - i * 0.03), 1), at, rr(0.75, 1) * (1 - i * 0.12)); at += dur + rr(0.07, 0.15); }
    emit(t, peakNorm(T.lowpass(d, 2600), 0.016), { pan: x || 0, send: 0.55 });
  };

  // ===== Guntur: retakan jauh lalu gemuruh bergulung =====
  S.thunder = (t, p = 1, x = 0) => {
    const rate = 11025, len = Math.floor(rate * 5.2), b = c.createBuffer(2, len, rate);
    const L = b.getChannelData(0), R = b.getChannelData(1), br = brownGen(), lp = biquad('lp', 150, 0.7, 0, rate), lp2 = biquad('lp', 2400, 0.6, 0, rate), hp = biquad('hp', 260, 0.7, 0, rate), white = whiteGen();
    const rolls = Array.from({ length: 6 }, () => [rr(0.15, 3.6), rr(0.25, 0.9), rr(0.35, 1)]);
    const crackAt = rr(0.03, 0.12);
    let boomPh = 0;
    for (let i = 0; i < len; i++) {
      const tt = i / rate;
      let rumble = 0;
      for (const [at, w, a] of rolls) rumble += a * Math.exp(-(((tt - at) / w) ** 2));
      rumble *= Math.exp(-tt / 2.6) * Math.min(1, tt / 0.35);
      let v = lp.run(br()) * rumble * 1.6;
      const ct = tt - crackAt;
      if (ct > 0 && ct < 0.8) { const env = (1 - Math.exp(-ct / 0.03)) * Math.exp(-ct / 0.16) + 0.3 * Math.exp(-(((ct - 0.16) / 0.06) ** 2)); v += lp2.run(hp.run(white())) * env * 0.13; }
      boomPh += TAU * (44 - tt * 3) / rate;
      v += Math.sin(boomPh) * Math.exp(-tt / 1.2) * Math.min(1, tt / 0.4) * 0.1;
      const pan = (x || 0) * 0.6 + Math.sin(tt * 0.9) * 0.15;
      L[i] = v * Math.sqrt(0.5 - pan * 0.5); R[i] = v * Math.sqrt(0.5 + pan * 0.5);
    }
    let m = 0; for (let i = 0; i < len; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
    const g = 0.1 / (m || 1); for (let i = 0; i < len; i++) { L[i] *= g; R[i] *= g; }
    const src = c.createBufferSource(), gn = c.createGain(); src.buffer = b; gn.gain.value = T.desk.gain;
    src.connect(gn); gn.connect(k.out);
    if (k.wet) { const s = c.createGain(); s.gain.value = 0.45; gn.connect(s); s.connect(k.wet); }
    src.start(Math.max(t, c.currentTime || 0));
  };

  // ===== Tekstur loop =====
  function normRms(b, target) {
    let s = 0, n = 0;
    for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) { s += d[i] * d[i]; n++; } }
    const g = target / (Math.sqrt(s / n) || 1);
    for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] *= g; }
    return b;
  }
  const VOWELS = [[800, 1200], [300, 2300], [330, 850], [450, 1900], [500, 900], [650, 1700]];
  const BUILD = {
    // Obrolan pelanggan dari kejauhan: beberapa "suara" bersuku kata dengan formant vokal.
    murmur: () => normRms(loopRender(6, (d, ch, rate) => {
      for (let v = 0; v < 5; v++) {
        const f0 = v % 2 ? rr(170, 230) : rr(95, 135), F1 = biquad('bp', 500, 4, 0, rate), F2 = biquad('bp', 1500, 6, 0, rate);
        let tt = rr(0, 1.5), ph = 0;
        while (tt < d.length / rate - 0.3) {
          const syl = rr(0.09, 0.21), [a, bb] = pick(VOWELS), start = Math.floor(tt * rate), n = Math.floor(syl * rate), fs = f0 * rr(0.92, 1.12);
          F1.set(a, 4); F2.set(bb, 6);
          for (let i = 0; i < n && start + i < d.length; i++) {
            const k2 = i / n, f = fs * (1.06 - 0.12 * k2);
            ph += f / rate; if (ph >= 1) ph -= 1;
            const src = (ph < 0.4 ? Math.sin(Math.PI * ph / 0.4) : 0) - 0.25;
            d[start + i] += (F1.run(src) + 0.6 * F2.run(src)) * Math.sin(Math.PI * k2) ** 0.7 * 0.5;
          }
          tt += syl + (Math.random() < 0.18 ? rr(0.35, 1.1) : rr(0.02, 0.08));
        }
      }
      const lp = biquad('lp', 1700, 0.6, 0, rate);
      for (let i = 0; i < d.length; i++) d[i] = lp.run(d[i]);
    }, true, 22050), 0.1),
    // Ulekan batu: gesekan berpasir, butiran pecah, sambal yang lembek.
    grind: () => normRms(loopRender(3, (d, ch, rate) => {
      const w = whiteGen(), br = brownGen(), g1 = biquad('bp', 2200, 1.1, 0, rate), g2 = biquad('bp', 320, 1, 0, rate), g3 = biquad('bp', 700, 2, 0, rate);
      let j = 1, nx = 0, sw = 0;
      for (let i = 0; i < d.length; i++) {
        const tt = i / rate;
        if (tt > nx) { j = rr(0.15, 1); nx = tt + rr(0.002, 0.01); }
        sw = 0.6 + 0.4 * Math.sin(TAU * (5 / 3) * tt + ch);
        d[i] = g1.run(w()) * j * 0.5 * sw + g2.run(br()) * 0.9 * sw + g3.run(w()) * 0.25 * (0.5 + 0.5 * Math.sin(TAU * (2 / 3) * tt));
      }
      // Butiran batu: resonator kecil yang dipukul acak (dihitung langsung di laju loop).
      const stones = [rr(1100, 1300), rr(2400, 2700), rr(3800, 4300)].map(f => resonator(f, 0.012, rate));
      let next = 0;
      for (let i = 0; i < d.length; i++) {
        let ex = 0;
        if (i >= next) { ex = rr(0.1, 0.4); next = i + Math.floor(rr(0.01, 0.05) * rate); }
        d[i] += (stones[0](ex) + stones[1](ex) * 0.6 + stones[2](ex) * 0.35) * 0.9;
      }
    }, true, 22050), 0.1),
    // Kocokan kawat di mangkuk: adonan berdesir dan kawat beradu dengan mangkuk.
    whisk: () => normRms(loopRender(3, (d, ch, rate) => {
      const w = whiteGen(), s1 = biquad('bp', 1100, 1.4, 0, rate);
      for (let i = 0; i < d.length; i++) {
        const tt = i / rate, sw = Math.max(0, Math.sin(TAU * 4 * tt + ch * 0.6));
        if ((i & 63) === 0) s1.set(800 + 900 * sw, 1.4);
        d[i] = s1.run(w()) * (0.2 + 0.8 * sw ** 2) * 0.6;
      }
      // Kawat beradu dengan mangkuk: tiga mode logam kecil dipukul tak beraturan (dihitung di laju loop).
      const wires = [[rr(2600, 3400), 0.05, 1], [rr(4800, 5600), 0.03, 0.5], [rr(1500, 1800), 0.04, 0.3]].map(([f, t60, a]) => [resonator(f, t60, rate), a]);
      let next = Math.floor(rr(0, 0.05) * rate);
      for (let i = 0; i < d.length; i++) {
        let ex = 0;
        if (i >= next) { ex = rr(0.05, 0.16) * 3; next = i + Math.floor((1 / 8.4 + rr(-0.02, 0.02)) * rate); }
        let v = 0;
        for (const [r, a] of wires) v += r(ex) * a;
        d[i] += v;
      }
    }, true, 22050), 0.1),
    // Penggiling kayu di atas adonan: gelinding lembut dan adonan yang lengket.
    roll: () => normRms(loopRender(3, (d, ch, rate) => {
      const br = brownGen(), w = whiteGen(), lp = biquad('lp', 260, 0.7, 0, rate), cr = biquad('bp', 1300, 1.5, 0, rate);
      for (let i = 0; i < d.length; i++) {
        const tt = i / rate, roll = 0.55 + 0.45 * Math.sin(TAU * 2 * tt + ch * 0.3);
        d[i] = lp.run(br()) * roll * 1.2 + (Math.random() < 0.004 ? cr.run(w()) * 3 : cr.run(0) * 0.6) * 0.15;
      }
    }, true, 22050), 0.1),
    // Lap kain digosok: desir kain lembut.
    rub: () => normRms(loopRender(3, (d, ch, rate) => {
      const p2 = pinkGen(), bp = biquad('bp', 1150, 0.9, 0, rate), hs = biquad('hs', 3000, 0.7, -6, rate);
      for (let i = 0; i < d.length; i++) { const tt = i / rate, sw = 0.5 + 0.5 * Math.sin(TAU * (10 / 3) * tt + ch); d[i] = hs.run(bp.run(p2())) * (0.35 + 0.65 * sw ** 1.5); }
    }, true, 22050), 0.1),
    // Blender: motor berdengung, pisau mencacah, gelas bergetar.
    blend: () => normRms(loopRender(3, (d, ch, rate) => {
      const w = whiteGen(), chop = biquad('bp', 720, 1.3, 0, rate), hs = biquad('hs', 2500, 0.7, -8, rate);
      let ph = 0;
      for (let i = 0; i < d.length; i++) {
        const tt = i / rate, f = 182 * (1 + 0.01 * Math.sin(TAU * 1 * tt));
        ph += f / rate;
        const motor = Math.sin(TAU * ph) * 0.5 + Math.sin(TAU * 2 * ph) * 0.3 + Math.sin(TAU * 3 * ph) * 0.18 + Math.sin(TAU * 5 * ph) * 0.06;
        const ch2 = chop.run(w()) * (0.55 + 0.45 * Math.sin(TAU * 26 * tt)) * 1.4;
        d[i] = hs.run(motor * 0.35 + ch2);
      }
    }, true, 22050), 0.1),
    // Hujan: desis lembut + butiran tetes yang tersebar + gemuruh atap rendah.
    rain: () => normRms(loopRender(6, (d, ch, rate) => {
      const p2 = pinkGen(), br = brownGen(), hp = biquad('hp', 420, 0.6, 0, rate), lp = biquad('lp', 5000, 0.5, 0, rate), low = biquad('lp', 220, 0.6, 0, rate);
      for (let i = 0; i < d.length; i++) d[i] = lp.run(hp.run(p2())) * 0.55 + low.run(br()) * 0.35;
      let tt = 0;
      while (tt < d.length / rate - 0.05) {
        const f = rr(1800, 4800), r = resonator(f, rr(0.004, 0.012), rate), o = Math.floor(tt * rate), a = rr(0.1, 0.6) * (Math.random() < 0.05 ? 2.5 : 1);
        for (let i = 0; i < 0.03 * rate && o + i < d.length; i++) d[o + i] += r(i === 0 ? a : 0) * 0.5;
        tt += -Math.log(1 - Math.random()) / 260;
      }
    }, true, 22050), 0.1),
    // Toko: dengung lampu neon, kulkas minuman, dan hembusan AC yang sangat pelan.
    storeHum: () => normRms(loopRender(4, (d, ch, rate) => {
      const p2 = pinkGen(), air = biquad('lp', 900, 0.5, 0, rate), buzz = biquad('bp', 1200, 3, 0, rate), w = whiteGen();
      for (let i = 0; i < d.length; i++) {
        const tt = i / rate, hum = Math.sin(TAU * 100 * tt) * 0.5 + Math.sin(TAU * 200 * tt) * 0.25 + Math.sin(TAU * 300 * tt) * 0.12 + Math.sin(TAU * 50 * tt + ch) * 0.35;
        d[i] = hum * 0.25 + air.run(p2()) * 0.9 + buzz.run(w()) * 0.06 * (0.6 + 0.4 * Math.sin(TAU * 100 * tt));
      }
    }, true, 22050), 0.1),
    // Ombak pantai: desir panjang yang naik-turun pelan (dua gelombang tumpang tindih) dan debur rendah di bawahnya.
    surf: () => normRms(loopRender(8, (d, ch, rate) => {
      const p2 = pinkGen(), br = brownGen(), lp = biquad('lp', 1800, 0.5, 0, rate), low = biquad('lp', 160, 0.6, 0, rate);
      for (let i = 0; i < d.length; i++) {
        const tt = i / rate, swell = Math.pow(0.5 + 0.5 * Math.sin(TAU * (1 / 8) * tt + ch * 0.7), 2) * 0.7 + Math.pow(0.5 + 0.5 * Math.sin(TAU * (3 / 8) * tt + 1.3 + ch), 3) * 0.3;
        d[i] = lp.run(p2()) * (0.12 + swell * 0.9) * 0.6 + low.run(br()) * (0.2 + swell * 0.6) * 0.5;
      }
    }, true, 22050), 0.1),
    // Malam: paduan jangkrik di kejauhan dan angin sangat pelan.
    nightBed: () => normRms(loopRender(6, (d, ch, rate) => {
      const p2 = pinkGen(), wind = biquad('bp', 380, 0.8, 0, rate);
      for (let i = 0; i < d.length; i++) d[i] = wind.run(p2()) * 0.25 * (0.6 + 0.4 * Math.sin(TAU * (1 / 6) * i / rate + ch));
      for (let cr = 0; cr < 4; cr++) {
        const f = rr(4100, 5000), gain = (cr % 2 === ch ? 1 : 0.45) * rr(0.4, 1), period = rr(0.42, 0.7);
        let tt = rr(0, period);
        while (tt < d.length / rate - 0.15) {
          const pulses = 3 + Math.floor(Math.random() * 2), pl = 0.016, gap = 0.013;
          for (let p3 = 0; p3 < pulses; p3++) {
            const o = Math.floor((tt + p3 * (pl + gap)) * rate), n = Math.floor(pl * rate);
            let ph = Math.random() * TAU;
            for (let i = 0; i < n && o + i < d.length; i++) { ph += TAU * f * (1 - 0.02 * i / n) / rate; d[o + i] += Math.sin(ph) * Math.sin(Math.PI * i / n) ** 1.5 * gain * 0.35; }
          }
          tt += period * rr(0.9, 1.1);
        }
      }
    }, true, 22050), 0.1),
  };
  function loopBuffer(name) {
    if (!BUILD[name]) return null;
    if (!loopCache[name]) loopCache[name] = BUILD[name]();
    return loopCache[name];
  }
  return { loopBuffer, LOOP_NAMES: Object.keys(BUILD) };
}

// Semua suara Warung Senja dibuat dari sintesis: tidak ada file audio atau sound pack.

const Sound = (() => {
  const SAVE = 'warung-senja-audio';
  const volumes = { music: 0.6, sfx: 1, radio: 0 };
  try { Object.assign(volumes, JSON.parse(localStorage.getItem(SAVE)) || {}); } catch (e) { /* pakai bawaan */ }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mtof = m => 440 * 2 ** ((m - 69) / 12);

  // Kit suara bisa dipakai saat bermain dan saat diuji secara offline.
  function makeKit(c, out, wet) {
    const sr = c.sampleRate;
    const fill = (sec, fn) => { const b = c.createBuffer(1, Math.floor(sr * sec), sr), d = b.getChannelData(0); fn(d); return b; };
    const white = fill(2, d => { let soft = 0; for (let i = 0; i < d.length; i++) { soft += ((Math.random() * 2 - 1) - soft) * 0.52; d[i] = soft * 1.45; } });
    const pink = fill(3, d => { let a = 0, b = 0, e = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = 0.99765 * a + w * 0.099; b = 0.963 * b + w * 0.2965; e = 0.57 * e + w * 1.0527; d[i] = (a + b + e + w * 0.1848) * 0.2; } });
    const brown = fill(3, d => { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } });
    const NOISE = { white, pink, brown };
    // level: penguat per suara (tabel SOUND_LEVELS), diatur oleh Sound.play sebelum suara dibuat.
    let level = 1;
    const amp = (t, v, a, d, send = 0, dest = out) => {
      const g = c.createGain();
      a = Math.max(a, 0.0025);   // serangan paling cepat 2,5 ms supaya tidak ada bunyi klik yang menusuk
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(v * level, 0.0002), t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
      g.connect(dest);
      if (send && wet) { const s = c.createGain(); s.gain.value = send; g.connect(s); s.connect(wet); }
      return g;
    };
    const tone = (t, f, to, v, d, type = 'sine', send = 0, a = 0.004, dest = out) => {
      const o = c.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (to && to !== f) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
      o.connect(amp(t, v, a, d, send, dest)); o.start(t); o.stop(t + a + d + 0.03);
    };
    const hiss = (t, kind, ftype0, f0, to0, q0, v, d, send = 0, a = 0.003, dest = out) => {
      // Desis tinggi diubah jadi desis hangat supaya tidak ada suara yang menusuk telinga.
      const bright = ftype0 === 'highpass', ftype = bright ? 'bandpass' : ftype0, q = bright ? Math.min(q0, 0.8) : q0;
      const f = Math.min(bright ? f0 * 0.62 : f0, 4200), to = to0 ? Math.min(bright ? to0 * 0.62 : to0, 4200) : to0;
      const s = c.createBufferSource(), fl = c.createBiquadFilter();
      s.buffer = NOISE[kind]; s.loop = true; fl.type = ftype; fl.Q.value = q;
      fl.frequency.setValueAtTime(f, t);
      if (to && to !== f) fl.frequency.exponentialRampToValueAtTime(to, t + a + d);
      s.connect(fl); fl.connect(amp(t, v, a, d, send, dest));
      s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.03);
    };
    const modal = (t, freqs, v, d, send = 0.12, p = 1, dest = out) => freqs.forEach((f, i) => { if (f * p <= 6400) tone(t, f * p, 0, v / (1 + i * 1.2), d / (1 + i * 0.55), 'sine', send, 0.003, dest); });

    // Bahan: tiap benda punya nada dan peluruhan sendiri.
    const ceramic = (t, v = 0.07, p = 1) => { modal(t, [1380, 2710, 4230, 6120], v, 0.11, 0.1, p); hiss(t, 'white', 'bandpass', 3000, 0, 1, v * 0.5, 0.012); tone(t, 210 * p, 120, v * 0.8, 0.04); };
    const glass = (t, v = 0.05, p = 1) => { modal(t, [2150, 4450, 6300], v, 0.2, 0.18, p); hiss(t, 'pink', 'bandpass', 2600, 0, 0.8, v * 0.22, 0.008); };
    const iron = (t, v = 0.09, p = 1) => { modal(t, [262, 618, 1187, 1893, 2710], v, 0.34, 0.14, p); tone(t, 140 * p, 84, v * 0.62, 0.075); hiss(t, 'pink', 'bandpass', 1500, 0, 0.8, v * 0.4, 0.02, 0, 0.004); };
    const steel = (t, v = 0.08, p = 1) => { modal(t, [412, 987, 1640, 2480], v, 0.26, 0.14, p); tone(t, 160 * p, 96, v * 0.6, 0.06); };
    const wood = (t, v = 0.1, p = 1) => { tone(t, 215 * p, 118, v, 0.05); tone(t, 520 * p, 340, v * 0.35, 0.025); hiss(t, 'pink', 'bandpass', 1250 * p, 0, 1.1, v * 0.42, 0.016); };
    const soft = (t, v = 0.07, p = 1) => { tone(t, 150 * p, 92, v, 0.05); hiss(t, 'pink', 'lowpass', 900, 300, 0.7, v * 0.5, 0.035); };
    const coin = (t, v = 0.022, p = 1) => modal(t, [2950, 4130, 5900], v, 0.17, 0.2, p);
    const water = (t, v = 0.05, p = 1) => { tone(t, 280 * p, 720 * p, v, 0.055); tone(t + 0.03, 420 * p, 980 * p, v * 0.5, 0.04); };
    const pluck = (t, m, v = 0.06, d = 0.75, send = 0.34, dest = out) => { const f = mtof(m); tone(t, f, 0, v, d, 'sine', send, 0.003, dest); tone(t, f * 2.01, 0, v * 0.3, d * 0.45, 'sine', send, 0.002, dest); tone(t, f * 5.43, 0, v * 0.045, d * 0.1, 'sine', send, 0.002, dest); };
    const saron = (t, m, v = 0.035, dest = out) => { const f = mtof(m); [[1, 1], [2.76, 0.43], [5.42, 0.12]].forEach(([r, a], i) => { tone(t, f * r, 0, v * a, 1.25 / (1 + i), 'sine', 0.4, 0.003, dest); tone(t, f * r * 1.006, 0, v * 0.6 * a, 1.1 / (1 + i), 'sine', 0.3, 0.003, dest); }); };
    const keys = (t, m, v, d, dest = out) => {
      const f = mtof(m), car = c.createOscillator(), mod = c.createOscillator(), idx = c.createGain();
      mod.frequency.value = f * 2; idx.gain.setValueAtTime(f * 1.1, t); idx.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.5);
      car.frequency.value = f; mod.connect(idx); idx.connect(car.frequency); car.connect(amp(t, v, 0.012, d, 0.25, dest));
      car.start(t); mod.start(t); car.stop(t + d + 0.05); mod.stop(t + d + 0.05);
    };
    const bass = (t, m, v, d, dest = out) => { const f = mtof(m); tone(t, f, 0, v, d, 'sine', 0, 0.012, dest); tone(t, f * 2, 0, v * 0.18, d * 0.6, 'triangle', 0, 0.012, dest); };
    const kick = (t, v, dest = out) => { tone(t, 118, 44, v, 0.17, 'sine', 0, 0.002, dest); hiss(t, 'pink', 'lowpass', 500, 0, 0.7, v * 0.2, 0.02, 0, 0.002, dest); };
    const snare = (t, v, dest = out) => { hiss(t, 'pink', 'bandpass', 1750, 900, 0.7, v, 0.14, 0.2, 0.003, dest); tone(t, 190, 130, v * 0.45, 0.05, 'triangle', 0, 0.002, dest); };
    const hat = (t, v, d, dest = out) => hiss(t, 'white', 'highpass', 6800, 0, 0.8, v, d, 0.04, 0.002, dest);

    const S = {
      chop: (t, p) => { wood(t, 0.17, p); tone(t, 165 * p, 70, 0.17, 0.08); modal(t, [3180, 5120], 0.018, 0.03, 0, p); },
      chopSoft: (t, p) => wood(t, 0.06, p * 1.2),
      slice: (t, p) => { hiss(t, 'white', 'bandpass', 2600 * p, 5600 * p, 2.2, 0.06, 0.085); modal(t + 0.05, [4700], 0.006, 0.05, 0, p); },
      pickFood: (t, p) => { hiss(t, 'pink', 'bandpass', 900 * p, 1500, 1, 0.045, 0.04); tone(t, 200 * p, 260, 0.025, 0.03); },
      pickWet: (t, p) => { water(t, 0.035, p); hiss(t, 'pink', 'bandpass', 1500, 2400, 1, 0.025, 0.05); },
      softPlace: (t, p) => soft(t, 0.075, p),
      foodBoard: (t, p) => { soft(t, 0.07, p); wood(t + 0.006, 0.05, p * 1.15); },
      foodPlate: (t, p) => { soft(t, 0.055, p); ceramic(t + 0.006, 0.025, p); },
      cobekDrop: (t, p) => { tone(t, 150 * p, 84, 0.09, 0.05); hiss(t, 'brown', 'bandpass', 620, 0, 1, 0.1, 0.035); modal(t, [860, 1730], 0.012, 0.05, 0, p); },
      wokDrop: (t, p) => { iron(t, 0.045, p); hiss(t + 0.012, 'white', 'highpass', 3800, 2800, 0.7, 0.05, 0.3, 0.05); for (let i = 0; i < 4; i++) tone(t + rnd(0.02, 0.2), rnd(2200, 4200), 0, 0.006, 0.012); },
      potDrop: (t, p) => { tone(t, 180 * p, 520 * p, 0.07, 0.09); hiss(t, 'pink', 'bandpass', 1500, 500, 0.9, 0.09, 0.16, 0.12); water(t + 0.07, 0.03, p); },
      eggCrack: (t, p) => { for (let i = 0; i < 3; i++) hiss(t + i * 0.022, 'white', 'bandpass', rnd(2600, 4200), 0, 3, 0.06, 0.012); hiss(t + 0.07, 'pink', 'lowpass', 1100, 420, 0.8, 0.045, 0.09); water(t + 0.09, 0.022, p * 0.9); },
      glassPick: (t, p) => { modal(t, [1720, 3480], 0.012, 0.13, 0.14, p); hiss(t, 'pink', 'bandpass', 1400, 0, 1, 0.012, 0.02, 0, 0.003); },
      glassDown: (t, p) => { glass(t, 0.042, p); soft(t, 0.025, p * 1.4); },
      glassFull: (t, p) => { tone(t, 900 * p, 1450 * p, 0.018, 0.11, 'sine', 0.2, 0.008); glass(t + 0.08, 0.012, p * 0.9); },
      platePick: (t, p) => { ceramic(t, 0.045, p); ceramic(t + 0.035, 0.025, p * 1.03); },
      plateDown: (t, p) => { ceramic(t, 0.078, p * 0.94); wood(t + 0.004, 0.04, p); },
      ceramicPick: (t, p) => ceramic(t, 0.036, p * 0.84),
      ceramicDown: (t, p) => { ceramic(t, 0.068, p * 0.8); wood(t + 0.004, 0.038, p); },
      plateSlide: (t, p) => { hiss(t, 'pink', 'bandpass', 1500, 760, 1.3, 0.1, 0.25); ceramic(t + 0.2, 0.04, p); },
      metalDown: (t, p) => steel(t, 0.085, p * 0.86),
      toolPick: (t, p, id) => {
        if (KNIVES[id]) { hiss(t, 'pink', 'bandpass', 2300, 3000, 1.4, 0.022, 0.07, 0.08, 0.012); modal(t + 0.02, [1850, 3150], 0.008, 0.12, 0.14, p); }
        else if (SAUCE_BY_ID[id] || id === 'minyak') glass(t, 0.03, p * 0.48);
        else if (id === 'garam') { glass(t, 0.018, p * 0.8); hiss(t + 0.01, 'white', 'highpass', 6000, 0, 1, 0.022, 0.05); }
        else if (id === 'wok') { iron(t, 0.04, p); }
        else if (id === 'pot') { steel(t, 0.05, p * 0.72); water(t + 0.05, 0.016, 0.8); }
        else if (id === 'lap' || id === 'lap2' || id === 'lap3' || id === 'spons') hiss(t, 'pink', 'bandpass', 1000, 1700, 0.7, 0.05, 0.08);
        else if (id === 'pestle') { tone(t, 330 * p, 240, 0.03, 0.04); hiss(t, 'brown', 'bandpass', 900, 0, 1, 0.05, 0.02); }
        else if (id === 'pin') wood(t, 0.06, p * 1.1);
        else modal(t, [1460, 3240], 0.018, 0.08, 0.1, p);
      },
      toolDown: (t, p, id) => {
        if (KNIVES[id]) { modal(t, [1900, 3350, 5200], 0.012, 0.13, 0.14, p); wood(t, 0.05, p * 1.25); }
        else if (SAUCE_BY_ID[id] || id === 'minyak') { glass(t, 0.04, p * 0.46); wood(t, 0.05, p); }
        else if (id === 'garam') { glass(t, 0.022, p * 0.8); wood(t, 0.035, p * 1.4); }
        else if (id === 'wok') iron(t, 0.1, p);
        else if (id === 'pot') { steel(t, 0.09, p * 0.72); tone(t, 118, 72, 0.035, 0.07); }
        else if (id === 'pestle') { tone(t, 190 * p, 110, 0.08, 0.05); hiss(t, 'brown', 'bandpass', 760, 0, 1, 0.1, 0.03); }
        else if (id === 'pin' || id === 'spatula') { wood(t, 0.06, p); modal(t, [2100], 0.012, 0.06, 0.1, p); }
        else if (id === 'lap' || id === 'lap2' || id === 'lap3' || id === 'spons') soft(t, 0.03, p * 1.3);
        else if (id === 'blender') { glass(t, 0.03, p * 0.55); tone(t, 130 * p, 86, 0.06, 0.06); }
        else if (id === 'batterBowl') ceramic(t, 0.05, p * 0.76);
        else modal(t, [1700, 3500], 0.024, 0.11, 0.12, p);
      },
      jarPick: (t, p) => { glass(t, 0.022, p * 0.68); hiss(t, 'white', 'bandpass', 5200, 0, 1, 0.014, 0.05); },
      jarDown: (t, p) => { glass(t, 0.03, p * 0.62); wood(t, 0.03, p * 1.3); },
      whiskPick: (t, p) => { for (let i = 0; i < 3; i++) modal(t + i * 0.014, [1900 + i * 260, 3700 + i * 400], 0.007, 0.08, 0.1, p); },
      flourScoop: (t, p) => { hiss(t, 'pink', 'bandpass', 700 * p, 1300, 0.7, 0.07, 0.11); hiss(t + 0.04, 'white', 'highpass', 4000, 0, 0.7, 0.012, 0.08); },
      flourPour: (t, p) => hiss(t, 'pink', 'lowpass', 1800 * p, 500, 0.5, 0.09, 0.2, 0.08),
      flourCoat: (t, p) => hiss(t, 'pink', 'bandpass', 1300 * p, 2200, 0.8, 0.07, 0.15),
      crumbs: (t, p) => { for (let i = 0; i < 7; i++) hiss(t + i * 0.018, 'white', 'bandpass', rnd(2500, 6200), 0, 4, 0.05, 0.012); },
      dip: (t, p) => { tone(t, 150 * p, 340 * p, 0.045, 0.07); hiss(t, 'brown', 'lowpass', 900, 400, 1, 0.08, 0.1); },
      doughPlop: (t, p) => { tone(t, 120 * p, 66, 0.12, 0.08); hiss(t, 'brown', 'lowpass', 620, 220, 0.8, 0.11, 0.05); },
      doughLift: (t, p) => { tone(t, 90 * p, 170, 0.05, 0.06); hiss(t, 'brown', 'lowpass', 700, 0, 1, 0.05, 0.04); },
      doughDone: (t) => { pluck(t, 76, 0.04, 0.45); pluck(t + 0.09, 81, 0.04, 0.6); },
      mixDone: (t) => { pluck(t, 74, 0.04, 0.42); pluck(t + 0.08, 79, 0.042, 0.6); },
      blendDone: (t) => { pluck(t, 72, 0.04, 0.4); pluck(t + 0.08, 76, 0.04, 0.45); pluck(t + 0.16, 84, 0.04, 0.7); },
      dropBlender: (t, p) => { soft(t, 0.05, p); glass(t + 0.01, 0.018, p * 0.6); },
      pourDone: (t) => { saron(t, 72, 0.026); saron(t + 0.1, 76, 0.026); saron(t + 0.2, 81, 0.028); },
      riceLidOpen: (t, p) => { steel(t, 0.03, p * 1.5); hiss(t + 0.03, 'white', 'highpass', 3500, 1400, 0.7, 0.04, 0.42, 0.1, 0.05); },
      riceLidClose: (t, p) => { steel(t, 0.06, p * 1.25); soft(t, 0.05, p); },
      riceScoop: (t, p) => { hiss(t, 'pink', 'bandpass', 1100, 700, 1, 0.07, 0.07); soft(t + 0.03, 0.025, p * 1.2); },
      ladleScoop: (t, p) => { water(t, 0.07, p * 0.8); hiss(t, 'pink', 'bandpass', 1300, 2800, 1, 0.05, 0.1, 0.1); modal(t, [1740], 0.008, 0.08, 0.1, p); },
      flipUp: (t, p) => { hiss(t, 'pink', 'bandpass', 700, 2300, 1, 0.06, 0.1); tone(t, 280 * p, 520, 0.02, 0.08); },
      fritterLand: (t, p) => { soft(t, 0.07, p); hiss(t + 0.01, 'white', 'highpass', 4300, 3000, 0.7, 0.05, 0.16); },
      spatulaScoop: (t, p) => { modal(t, [1320, 2860], 0.02, 0.07, 0.08, p); hiss(t, 'pink', 'bandpass', 1900, 1000, 2, 0.05, 0.06); },
      wokToss: (t, p) => { iron(t, 0.05, p); hiss(t, 'pink', 'bandpass', 500, 2200, 0.8, 0.03, 0.13); hiss(t + 0.17, 'white', 'highpass', 3600, 2600, 0.7, 0.012, 0.28, 0.06); },
      gasOn: (t, p) => { for (let i = 0; i < 4; i++) hiss(t + i * 0.04, 'white', 'bandpass', 3400, 0, 5, 0.09, 0.006); hiss(t + 0.15, 'pink', 'bandpass', 620, 900, 0.6, 0.11, 0.28, 0.05, 0.03); modal(t, [1100], 0.012, 0.03, 0, p); },
      gasOff: (t, p) => { modal(t, [940, 1800], 0.025, 0.035, 0, p); hiss(t, 'pink', 'bandpass', 800, 260, 0.8, 0.06, 0.13); },
      switch: (t, p) => { tone(t, 1800 * p, 900, 0.03, 0.012, 'square'); hiss(t, 'white', 'bandpass', 3800, 0, 2, 0.05, 0.008); },
      tapOn: (t, p) => { modal(t, [840, 1910], 0.03, 0.07, 0.08, p); hiss(t + 0.03, 'white', 'bandpass', 900, 2600, 0.8, 0.05, 0.12, 0.1); },
      tapOff: (t, p) => { modal(t, [720, 1530], 0.034, 0.08, 0.08, p); for (let i = 0; i < 3; i++) water(t + 0.12 + i * 0.13, 0.016, p * (1.4 - i * 0.1)); },
      plugIn: (t, p) => { tone(t, 310 * p, 150, 0.08, 0.05); modal(t + 0.03, [1500, 3100], 0.01, 0.05, 0, p); },
      plugOut: (t, p) => { tone(t, 180 * p, 640 * p, 0.09, 0.06); water(t + 0.06, 0.04, p); },
      potFull: (t, p) => { tone(t, 620 * p, 1100 * p, 0.022, 0.13, 'sine', 0.2); modal(t + 0.11, [1040], 0.012, 0.15, 0.2, p); },
      potEmpty: (t, p) => { for (let i = 0; i < 3; i++) water(t + i * 0.09, 0.03 - i * 0.008, p * (0.9 + i * 0.2)); steel(t + 0.26, 0.02, p); },
      overflow: (t, p) => { hiss(t, 'pink', 'bandpass', 900, 2200, 0.8, 0.08, 0.3, 0.14, 0.03); water(t + 0.04, 0.03, p); },
      boil: (t, p) => { for (let i = 0; i < 7; i++) water(t + i * rnd(0.04, 0.08), rnd(0.018, 0.042), p * rnd(0.72, 1.3)); },
      binOpen: (t, p) => { modal(t, [940, 2160], 0.022, 0.09, 0.1, p); hiss(t, 'pink', 'bandpass', 1200, 2000, 0.8, 0.025, 0.08); },
      binClose: (t, p) => { steel(t, 0.07, p * 1.1); tone(t, 100, 58, 0.07, 0.07); },
      trash: (t, p) => { hiss(t, 'pink', 'bandpass', 620, 260, 0.8, 0.09, 0.15, 0.1); tone(t + 0.1, 110 * p, 60, 0.07, 0.09); },
      cleanSparkle: (t, p) => { [0, 0.08, 0.17].forEach((o, i) => { const f = 1047 * 1.25 ** i; tone(t + o, f * p, 0, 0.012, 0.5, 'sine', 0.45, 0.004); tone(t + o, f * 2.01 * p, 0, 0.0035, 0.22, 'sine', 0.4, 0.003); }); },
      wipeDone: (t, p) => { hiss(t, 'pink', 'bandpass', 900, 2200, 1, 0.035, 0.08, 0, 0.01); pluck(t + 0.06, 79, 0.016, 0.55); pluck(t + 0.13, 84, 0.012, 0.6); },
      utensil: (t, p, i = 0) => modal(t, [980 + i * 170, 2310 + i * 330, 3860], 0.022, 0.5, 0.2, p),
      fridgeOpen: (t, p) => { tone(t, 90, 150, 0.05, 0.07); hiss(t + 0.03, 'white', 'lowpass', 2100, 800, 0.6, 0.05, 0.42, 0.16, 0.08); modal(t + 0.02, [410], 0.012, 0.12, 0.1, p); },
      cabinetOpen: (t, p) => { wood(t, 0.075, p * 0.8); tone(t + 0.03, 520 * p, 780 * p, 0.007, 0.13, 'sawtooth'); },
      drawerOpen: (t, p) => { hiss(t, 'brown', 'bandpass', 420, 720, 1.2, 0.13, 0.18); wood(t + 0.16, 0.08, p * 0.86); [0, 0.03].forEach(o => coin(t + 0.16 + o, 0.009, p)); },
      drawerClose: (t, p) => { hiss(t, 'brown', 'bandpass', 720, 390, 1.2, 0.12, 0.13); wood(t + 0.12, 0.13, p * 0.7); coin(t + 0.14, 0.008, p); },
      coinsPick: (t, p) => { for (let i = 0; i < 3; i++) coin(t + i * 0.035, 0.014, p * rnd(0.94, 1.08)); hiss(t, 'white', 'bandpass', 4300, 0, 1.2, 0.018, 0.05); },
      coinsDown: (t, p) => { for (let i = 0; i < 5; i++) coin(t + i * rnd(0.035, 0.07), 0.016, p * rnd(0.9, 1.12)); },
      cashIn: (t, p) => { for (let i = 0; i < 5; i++) coin(t + i * 0.04, 0.018, p * rnd(0.9, 1.15)); wood(t + 0.2, 0.05, 0.8); [84, 91].forEach((m, i) => pluck(t + 0.21 + i * 0.09, m, 0.024, 0.5)); },
      ticket: (t, p) => { hiss(t, 'white', 'bandpass', 3400, 2100, 1.4, 0.05, 0.05); pluck(t + 0.02, 81, 0.016, 0.24); },
      page: (t, p) => hiss(t, 'pink', 'bandpass', 1500, 4200, 0.7, 0.06, 0.13, 0.05, 0.02),
      orderBell: (t, p) => { [[1047, 0.03, 1.1], [2650, 0.009, 0.5], [4060, 0.0025, 0.22]].forEach(([f, v, d]) => tone(t, f, 0, v, d, 'sine', 0.42, 0.006)); [[1047, 0.012, 0.8], [2650, 0.0035, 0.35]].forEach(([f, v, d]) => tone(t + 0.16, f * 1.002, 0, v, d, 'sine', 0.42, 0.006)); },
      serveBell: (t) => { saron(t, 76, 0.028); saron(t + 0.12, 81, 0.03); },
      combo: (t) => { pluck(t, 72, 0.042, 0.5); pluck(t + 0.07, 76, 0.042, 0.5); pluck(t + 0.14, 79, 0.044, 0.55); pluck(t + 0.21, 84, 0.046, 0.8); },
      stars: (t, p, n = 3) => { [72, 76, 79].slice(0, n).forEach((m, i) => { pluck(t + i * 0.14, m + 12, 0.05, 0.9); saron(t + i * 0.14, m, 0.022); }); if (n === 3) saron(t + 0.46, 84, 0.03); },
      doorChime: (t) => { [79, 76, 72].forEach((m, i) => { const f = mtof(m); [[1, 1, 1], [2.71, 0.3, 0.5], [5.2, 0.08, 0.25]].forEach(([r, a, dd]) => tone(t + i * 0.1, f * r, 0, 0.022 * a, 1.1 * dd, 'sine', 0.55, 0.005)); }); },
    };
    const bank = makeSoundBank({ c, out, wet, tone, hiss, modal, ceramic, glass, iron, steel, wood, soft, coin, pluck, rnd });
    Object.assign(S, bank.S);
    // V8: suara baru dan pengganti (dirakit sampel demi sampel), plus tekstur loop.
    const v8 = typeof makeSoundV8 === 'function' ? makeSoundV8({ c, out, wet, tone, hiss, modal, pluck, saron, rnd, mtof, NOISE }) : null;
    if (v8) Object.assign(S, v8.S);
    const setLevel = v => { level = v; if (v8) v8.T.desk.gain = v; };
    const kitObj = { c, wet, S, tone, hiss, water, bubble: bank.bubble, pluck, saron, keys, bass, kick, snare, hat, NOISE, loopBuffer: v8 && v8.loopBuffer ? v8.loopBuffer : null, T: v8 ? v8.T : null, setLevel, getLevel: () => level };
    // Jalur keluaran bisa dipindah (dipakai musik: tiap lagu punya jalurnya sendiri).
    kitObj.route = (o, w) => { out = o; wet = w; kitObj.wet = w; };
    return kitObj;
  }

  let c = null, kit = null, musicKit = null, nodes = null, timer = null;

  // ================= MUSIK =================
  // Satu panggung musik: radio warung (RADIO_SONGS) atau musik tempat (AREA_SONGS).
  // Tiap lagu yang diputar punya jalur sendiri (sesi), jadi saat berganti lagu lama memudar habis
  // di jalurnya sendiri dan lagu baru naik pelan dari sunyi: tidak ada nada yang menyela tiba-tiba.
  const FADE_OUT = 1.6, FADE_IN = 2.8, LOOKAHEAD = 1.2;
  const mus = { want: null, muffle: false, paused: false, cur: null, all: [], log: [], check: 0, restart: false };
  let radioGone = false, radioBar = 0, radioPass = 0, radioClock = 0;
  const radioOn = () => !radioGone && Number.isInteger(volumes.radio) && volumes.radio >= 0 && !!RADIO_SONGS[volumes.radio];
  const radioSong = () => (radioOn() ? RADIO_SONGS[volumes.radio] : null);
  // Di warung dan jalan depannya, radio (kalau sudah dibeli dan menyala) menggantikan musik warung.
  const wantedKey = () => (mus.want === 'warung' && radioOn() ? 'radio' : mus.want);
  const musicGain = () => volumes.music * 2.6 * (mus.paused ? 0.45 : 1);
  const musicVol = () => volumes.music / 0.6 * (mus.paused ? 0.45 : 1);
  // Radio terdengar seperti dari speaker kecil; dari jalan (muffle) semua musik teredam dinding.
  const muffleFreq = (radio, muffle) => (radio ? (muffle ? 950 : 6200) : muffle ? 1150 : 16000);
  const barLen = song => (60 / song.bpm / 4) * 16;
  // Pudar dengan kurva desibel: kerasnya naik/turun rata di telinga (garis lurus amplitudo terasa langsung
  // melonjak di awal). Nol didekati dari -40 dB. start: kapan mulai (default sekarang), from: nilai awal.
  function fadeTo(param, target, dur, start, from) {
    const now = c.currentTime, t0 = start && start > now ? start : now;
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now); else { param.cancelScheduledValues(now); param.setValueAtTime(param.value, now); }
    const v0 = from !== undefined ? from : param.value;
    param.setValueAtTime(v0, now); if (t0 > now) param.setValueAtTime(v0, t0);
    const a = Math.max(v0, 0.01), b = Math.max(target, 0.01), n = 8;
    for (let i = 1; i <= n; i++) param.linearRampToValueAtTime(i === n ? target : a * (b / a) ** (i / n), t0 + Math.max(0.03, dur) * i / n);
  }
  function ramp(param, target, dur, from) {
    const now = c.currentTime;
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now); else { param.cancelScheduledValues(now); param.setValueAtTime(param.value, now); }
    if (from !== undefined) param.setValueAtTime(from, now);
    param.linearRampToValueAtTime(target, now + Math.max(0.02, dur));
  }
  // Radio tetap "berjalan" saat pemain pergi: kembali ke warung, lagunya lanjut di tempat yang semestinya.
  function radioCatchUp(at) {
    if (!radioClock || !radioOn()) { radioClock = 0; return; }
    let t = radioClock, guard = 0;
    while (t < at && guard++ < 3000) {
      t += barLen(RADIO_SONGS[volumes.radio]);
      radioBar++; if (radioBar % 16 === 0) radioPass++;
      if (radioPass >= 2) { volumes.radio = (volumes.radio + 1) % RADIO_SONGS.length; radioBar = 0; radioPass = 0; }
    }
    radioClock = 0; saveAudio();
  }
  function openSession(key, start, fadeIn = FADE_IN) {
    const radio = key === 'radio', song = radio ? radioSong() : AREA_SONGS[key];
    if (!song) return null;
    const dry = c.createGain(), wet = c.createGain(), lp = c.createBiquadFilter(), wlp = c.createBiquadFilter(), f = muffleFreq(radio, mus.muffle);
    lp.type = 'lowpass'; wlp.type = 'lowpass'; lp.Q.value = 0.4; wlp.Q.value = 0.4; lp.frequency.value = f; wlp.frequency.value = f;
    dry.connect(lp); lp.connect(nodes.musicIn); wet.connect(wlp); wlp.connect(nodes.musicWet);
    [dry.gain, wet.gain].forEach(p => fadeTo(p, 1, fadeIn, start, 0));
    return { key, radio, song, dry, wet, lp, wlp, next: start, bar: 0, pass: 0, live: true, end: 0 };
  }
  function closeSession(s, dur = FADE_OUT) {
    if (!s || !s.live) return;
    s.live = false;
    if (s.radio) { radioClock = s.next; }
    [s.dry.gain, s.wet.gain].forEach(p => fadeTo(p, 0, dur));
    // Nada yang sudah dijadwalkan habis di jalur yang sudah sunyi, lalu jalurnya dilepas.
    s.end = c.currentTime + dur + 4;
  }
  // Permintaan ganti lagu ditunggu sebentar sampai stabil (misalnya radio baru dipastikan ada di warung),
  // supaya tidak ada lagu yang baru mulai lalu langsung diganti.
  // quick: ganti saluran radio oleh pemain, langsung dan lebih cepat (tetap memudar, tidak memotong).
  function refreshMusic(restart = false, quick = false) {
    if (!c) return;
    if (quick) { mus.check = 0; mus.restart = false; applyMusic(restart, true); return; }
    mus.check = c.currentTime + 0.3; mus.restart = mus.restart || restart;
  }
  function applyMusic(restart, quick = false) {
    const key = wantedKey(), cur = mus.cur;
    restart = restart && cur && cur.live && cur.radio && key === 'radio';
    if (cur && cur.live && cur.key === key && !restart) return;
    const now = c.currentTime;
    // Kembali ke lagu yang baru saja memudar: naikkan lagi lagu itu, jangan mulai dari awal.
    const back = !restart && !quick && key && mus.all.find(s => !s.live && s.key === key && s.end - now > 3.2 && (!s.radio || radioOn()));
    if (cur) closeSession(cur, quick ? 0.7 : FADE_OUT);
    mus.log.push([+now.toFixed(2), key, back ? 'back' : 'new']); if (mus.log.length > 30) mus.log.shift();
    if (back) {
      back.live = true; back.end = 0;
      if (back.radio) radioClock = 0;
      [back.dry.gain, back.wet.gain].forEach(p => fadeTo(p, 1, 1.6));
      if (back.next < now + 0.05) back.next = now + 0.3;
      mus.cur = back; return;
    }
    if (!key) { mus.cur = null; return; }
    // Lagu baru masuk setelah lagu lama sudah agak pelan (sedikit tumpang tindih, terasa seperti crossfade).
    const start = now + (quick ? 0.5 : cur ? FADE_OUT * 0.6 : 0.12);
    if (key === 'radio') radioCatchUp(start);
    const s = openSession(key, start, quick ? 1.6 : FADE_IN);
    if (s) mus.all.push(s);
    mus.cur = s;
  }
  function scheduleBar(s) {
    const radio = s.radio, song = radio ? radioSong() : s.song;
    if (!song) return false;
    musicKit.route(s.dry, s.wet);
    musicKit.setLevel(song.gain || 1);
    try { scheduleRadioBar(musicKit, song, radio ? radioBar : s.bar, s.next, s.dry, radio ? radioPass : s.pass); } finally { musicKit.setLevel(1); }
    s.next += barLen(song);
    if (!radio) { s.bar++; if (s.bar % 16 === 0) s.pass++; return true; }
    radioBar++; if (radioBar % 16 === 0) radioPass++;
    if (radioPass >= 2) {
      // Lagu radio selesai dua putaran: turunkan pelan di akhir lagu, beri jeda, lagu berikutnya naik pelan.
      volumes.radio = (volumes.radio + 1) % RADIO_SONGS.length; radioBar = 0; radioPass = 0; saveAudio();
      const tEnd = s.next, gap = 0.9;
      [s.dry.gain, s.wet.gain].forEach(p => { p.setValueAtTime(1, Math.max(c.currentTime, tEnd - 1.6)); p.linearRampToValueAtTime(0.22, tEnd + gap); p.linearRampToValueAtTime(1, tEnd + gap + 2.4); });
      s.next = tEnd + gap; s.song = RADIO_SONGS[volumes.radio];
    }
    return true;
  }
  function pumpMusic() {
    const now = c.currentTime;
    if (mus.check && now >= mus.check) { const r = mus.restart; mus.check = 0; mus.restart = false; applyMusic(r); }
    for (let i = mus.all.length - 1; i >= 0; i--) {
      const s = mus.all[i];
      if (!s.live && s.end && now > s.end) { try { s.dry.disconnect(); s.wet.disconnect(); s.lp.disconnect(); s.wlp.disconnect(); } catch (e) { /* sudah lepas */ } mus.all.splice(i, 1); }
    }
    const s = mus.cur;
    if (!s || !s.live || volumes.music <= 0) return;
    let guard = 0;
    while (s.next < now + LOOKAHEAD && guard++ < 3) {
      // Terlambat (HP sibuk atau baru kembali dari latar): mulai dari sekarang, jangan menumpuk bar.
      if (s.next < now + 0.02) s.next = now + 0.08;
      if (!scheduleBar(s)) break;
    }
  }

  // ================= API KOMPOR =================
  let fryOn = false, fryOil = 0, fryFood = 0, fryHeat = 0, fireLevel = 0, fireVoices = null;
  const fireBuffers = [null, null];
  const fireBuffer = n => fireBuffers[n] || (fireBuffers[n] = renderCampfire(c, n === 1));
  // Kompor bersuara seperti api unggun: tenang saat menyala, lebih hidup saat wajan dipakai.
  function fireVoice(lively) {
    const src = c.createBufferSource(), gain = c.createGain();
    src.buffer = fireBuffer(lively ? 1 : 0); src.loop = true; gain.gain.value = 0;
    src.connect(gain); gain.connect(nodes.sfx); src.start(0, Math.random() * 7);
    return gain;
  }
  const FIRE_GAIN = { calm: 0.5, lively: 0.5 };   // hasil ukur: api lebih pelan supaya tidak menutupi suara lain
  function updateFire(dt) {
    const burning = fireLevel > 0;
    fryHeat = Math.max(0, Math.min(1, fryHeat + (burning ? dt / 2.4 : -dt)));
    const warm = 0.45 + fryHeat * 0.55, active = fryOn && (fryOil > 0.2 || fryFood > 0);
    const calm = burning ? fireLevel * warm * (active ? 0.45 : 1) : 0, lively = burning && active ? fireLevel * warm * (fryFood ? 1 : 0.72) : 0;
    if (!fireVoices && calm + lively <= 0) return;
    if (!fireVoices) fireVoices = { calm: fireVoice(false), lively: fireVoice(true) };
    fireVoices.calm.gain.setTargetAtTime(calm * FIRE_GAIN.calm, c.currentTime, 0.28);
    fireVoices.lively.gain.setTargetAtTime(lively * FIRE_GAIN.lively, c.currentTime, 0.32);
  }

  // ================= SUASANA =================
  let scene = 'street', view = 0, pourKind = 'water';
  const timers = { rain: 0.5, gutter: 3, vendor: 38, rice: 20, cricket: 2, bird: 3, gull: 6 };
  let weather = { rain: 0, wind: 0.14, wet: 0, dark: 0, morning: false };
  const loops = {}, rubs = {};

  // Kompresor musik yang lembut: dentuman awal birama diredam sedikit dan ekor nada diangkat, jadi musik
  // terasa rata dan tenang (tidak berdenyut). Chrome menambah penguat otomatis; trim mengembalikannya.
  const MUSIC_COMP = { threshold: -32, knee: 12, ratio: 3, attack: 0.01, release: 0.5 };
  // Kompresi menurunkan musik rata-rata sekitar 3 dB; penguat sesudahnya mengembalikan loudness lagu.
  const MUSIC_POST = 1.41;
  let musicTrim = null;
  // Ukur penguat otomatis kompresor dengan nada sangat pelan (jauh di bawah ambang), lalu trim = kebalikannya.
  async function measureTrim(comp) {
    try {
      const sr = 22050, off = new OfflineAudioContext(1, sr / 2, sr), o = off.createOscillator(), g = off.createGain(), k = off.createDynamicsCompressor();
      o.frequency.value = 440; g.gain.value = 0.001;
      k.threshold.value = comp.threshold; k.knee.value = comp.knee; k.ratio.value = comp.ratio; k.attack.value = comp.attack; k.release.value = comp.release;
      o.connect(g); g.connect(k); k.connect(off.destination); o.start();
      const d = (await off.startRendering()).getChannelData(0);
      let sum = 0, n = 0;
      for (let i = d.length >> 1; i < d.length; i++) { sum += d[i] * d[i]; n++; }
      const rms = Math.sqrt(sum / n), t = (0.001 / Math.SQRT2) / (rms || 1);
      return t > 0.05 && t < 2 ? t : 0.5;
    } catch (e) { return 0.5; }
  }
  function buildGraph(ctx, comp = MUSIC_COMP) {
    const master = ctx.createGain(), sfx = ctx.createGain(), music = ctx.createGain(), amb = ctx.createGain(), ambLp = ctx.createBiquadFilter(), room = ctx.createConvolver(), roomGain = ctx.createGain();
    // Jalur akhir: buang dengung sangat rendah, pembatas puncak dekat 0 dB (hampir tanpa penguat tambahan),
    // lalu pemotong lembut supaya suara yang bertumpuk tidak pernah pecah.
    const sub = ctx.createBiquadFilter(), limit = ctx.createDynamicsCompressor(), clip = ctx.createWaveShaper(), out = ctx.createGain();
    sub.type = 'highpass'; sub.frequency.value = 32; sub.Q.value = 0.6;
    limit.threshold.value = -3; limit.knee.value = 2; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.15;
    const curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) { const x = i / 1024 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.72 ? a : 0.72 + 0.27 * Math.tanh((a - 0.72) / 0.27)); }
    clip.curve = curve; clip.oversample = '2x';
    master.gain.value = 1.15; master.connect(sub); sub.connect(limit); limit.connect(clip); clip.connect(out); out.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 1.1), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let last = 0; for (let i = 0; i < len; i++) { const k = i / len, n = (Math.random() * 2 - 1) * (1 - k) ** 3.4; last += (n - last) * (0.42 - k * 0.3); d[i] = last; } }
    room.buffer = ir; roomGain.gain.value = 0.5; room.connect(roomGain); roomGain.connect(master);
    ambLp.type = 'lowpass'; ambLp.frequency.value = 7800; ambLp.Q.value = 0.3;
    // Efek suara: rak rendah sedikit diturunkan (dentum tidak membebani speaker HP), atas dihangatkan.
    const lowCut = ctx.createBiquadFilter(), soften = ctx.createBiquadFilter(), warm = ctx.createBiquadFilter(), air = ctx.createBiquadFilter();
    lowCut.type = 'lowshelf'; lowCut.frequency.value = 140; lowCut.gain.value = -4;
    // Daerah 3 kHz (paling peka di telinga) sedikit diturunkan supaya denting dan desis tidak menusuk.
    soften.type = 'peaking'; soften.frequency.value = 3200; soften.Q.value = 0.8; soften.gain.value = -2.5;
    warm.type = 'highshelf'; warm.frequency.value = 4200; warm.gain.value = -5;
    air.type = 'lowpass'; air.frequency.value = 8500; air.Q.value = 0.4;
    // Musik: buang sub-bas di bawah 45 Hz yang hanya membuat speaker HP bergetar.
    const musicHp = ctx.createBiquadFilter(); musicHp.type = 'highpass'; musicHp.frequency.value = 45; musicHp.Q.value = 0.6;
    const mComp = ctx.createDynamicsCompressor(), mTrim = ctx.createGain();
    if (comp) { mComp.threshold.value = comp.threshold; mComp.knee.value = comp.knee; mComp.ratio.value = comp.ratio; mComp.attack.value = comp.attack; mComp.release.value = comp.release; }
    mTrim.gain.value = comp ? (musicTrim || 0.5) * MUSIC_POST : 1;
    // Urutan: lagu -> musicIn (level acuan tetap) -> kompresor -> trim -> music (volume pemain, menu jeda) -> master.
    // Volume ada SETELAH kompresor, jadi mengecilkan musik benar-benar mengecilkan (tidak dilawan kompresor).
    const musicIn = ctx.createGain(); musicIn.gain.value = 0.6 * 2.6;
    musicIn.connect(musicHp);
    if (comp) { musicHp.connect(mComp); mComp.connect(mTrim); } else musicHp.connect(mTrim);
    mTrim.connect(music); music.connect(master);
    amb.connect(ambLp); ambLp.connect(master);
    sfx.connect(lowCut); lowCut.connect(soften); soften.connect(warm); warm.connect(air); air.connect(master);
    const musicWet = ctx.createGain(), sfxWet = ctx.createGain();
    musicWet.connect(room); sfxWet.connect(room);
    music.gain.value = 0; musicWet.gain.value = 0;
    return { master, limit, clip, out, sfx, music, musicIn, amb, ambLp, room, musicWet, sfxWet, mComp, mTrim };
  }
  function applyVolumes() {
    if (!c) return;
    ramp(nodes.music.gain, musicVol(), 1.2); ramp(nodes.musicWet.gain, musicGain(), 1.2);
    nodes.sfx.gain.setTargetAtTime(volumes.sfx * 2.6, c.currentTime, 0.04);
    nodes.sfxWet.gain.setTargetAtTime(volumes.sfx * 2.6, c.currentTime, 0.04);
    nodes.amb.gain.setTargetAtTime(Math.max(volumes.sfx, volumes.music) * 0.9, c.currentTime, 0.3);
  }
  // Suara yang berjalan terus: api, air, kipas, hujan, dan gerakan tangan.
  // peak: hasil ukur loudness (lab audio) supaya semua loop setara dan tidak ada yang menonjol.
  const LOOP_DEF = {
    boil: { noise: 'brown', parts: [['bandpass', 260, 0.7]], peak: 0.07, lfo: [1.7, 0.3] },
    tap: { noise: 'pink', parts: [['bandpass', 1450, 0.45], ['highshelf', 3600, 0.7, -8]], peak: 0.075, lfo: [9, 0.1] },
    drain: { noise: 'brown', parts: [['bandpass', 460, 1.8]], peak: 0.1, lfo: [4.6, 0.55] },
    fan: { noise: 'pink', parts: [['lowpass', 520, 0.6]], peak: 0.05, hum: [98, 0.007], lfo: [19, 0.05] },
    blend: { noise: 'pink', buffer: 'blend', parts: [], peak: 0.1 },
    pour: { noise: 'pink', parts: [['bandpass', 1150, 0.7]], peak: 0.065, lfo: [8, 0.22] },
    stir: { noise: 'pink', parts: [['bandpass', 1500, 1.2]], peak: 0.085, fast: true },
    grind: { noise: 'brown', buffer: 'grind', parts: [], peak: 0.08, fast: true },
    whisk: { noise: 'pink', buffer: 'whisk', parts: [], peak: 0.063, fast: true },
    rub: { noise: 'pink', buffer: 'rub', parts: [], peak: 0.1, fast: true },
    scrub: { noise: 'pink', parts: [['bandpass', 1500, 1]], peak: 0.07, fast: true, lfo: [14, 0.4] },
    roll: { noise: 'brown', buffer: 'roll', parts: [], peak: 0.1, fast: true },
    shake: { noise: 'pink', parts: [['bandpass', 3400, 1.4]], peak: 0.07, fast: true, lfo: [20, 0.6] },
    rain: { noise: 'pink', buffer: 'rain', parts: [], peak: 0.14, bed: true, lfo: [0.13, 0.12] },
    traffic: { noise: 'brown', parts: [['lowpass', 220, 0.6]], peak: 0.06, bed: true, lfo: [0.07, 0.34] },
    room: { noise: 'pink', parts: [['lowpass', 380, 0.5]], peak: 0.014, bed: true, hum: [60, 0.002] },
    wind: { noise: 'pink', parts: [['bandpass', 390, 0.9], ['lowshelf', 180, 0.7, -6]], peak: 0.046, bed: true, lfo: [0.09, 0.6] },
    fridge: { noise: 'brown', parts: [['lowpass', 180, 0.7]], peak: 0.028, hum: [100, 0.004] },
    murmur: { noise: 'pink', buffer: 'murmur', parts: [], peak: 0.075, bed: true },
    storeHum: { noise: 'pink', buffer: 'storeHum', parts: [], peak: 0.07, bed: true },
    nightBed: { noise: 'pink', buffer: 'nightBed', parts: [], peak: 0.04, bed: true },
    surf: { noise: 'pink', buffer: 'surf', parts: [], peak: 0.09, bed: true },
  };
  if (typeof LOOP_LEVELS !== 'undefined') Object.entries(LOOP_LEVELS).forEach(([id, g]) => { if (LOOP_DEF[id]) LOOP_DEF[id].peak *= g; });
  if (typeof FIRE_LEVELS !== 'undefined') Object.assign(FIRE_GAIN, FIRE_LEVELS);
  // Tiap lagu dinormalkan ke loudness yang sama, jadi berpindah tempat tidak membuat musik tiba-tiba lebih keras.
  if (typeof SONG_LEVELS !== 'undefined') [...RADIO_SONGS, ...(typeof AREA_SONGS !== 'undefined' ? Object.values(AREA_SONGS) : [])].forEach(song => { if (SONG_LEVELS[song.name]) song.gain = SONG_LEVELS[song.name]; });
  function makeLoop(id, ctx = c, bus = nodes, kitObj = kit) {
    const d = LOOP_DEF[id], src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = (d.buffer && kitObj.loopBuffer && kitObj.loopBuffer(d.buffer)) || kitObj.NOISE[d.noise]; src.loop = true;
    let last = src;
    d.parts.forEach(([type, f, q, db]) => { const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; if (db !== undefined) fl.gain.value = db; last.connect(fl); last = fl; });
    const shape = ctx.createGain();
    last.connect(shape); shape.connect(gain); gain.gain.value = 0;
    const target = d.bed ? bus.amb : bus.sfx;
    if (d.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = d.pan; gain.connect(p); p.connect(target); } else gain.connect(target);
    if (d.lfo) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = d.lfo[0]; a.gain.value = d.lfo[1]; shape.gain.value = 1 - d.lfo[1] * 0.5; l.connect(a); a.connect(shape.gain); l.start(); }
    if (d.hum) { const o = ctx.createOscillator(), a = ctx.createGain(), fl = ctx.createBiquadFilter(); o.type = d.hum[2] || 'sine'; o.frequency.value = d.hum[0]; a.gain.value = d.hum[1]; fl.type = 'lowpass'; fl.frequency.value = 900; o.connect(fl); fl.connect(a); a.connect(gain); o.start(); }
    src.start(0, Math.random() * 1.5);
    return { gain, level: 0, peak: d.peak, fast: d.fast, bed: d.bed };
  }
  function setLoop(id, level) {
    if (!c || !LOOP_DEF[id]) return;
    if (!loops[id]) { if (level <= 0) return; loops[id] = makeLoop(id); }
    const l = loops[id], v = Math.max(0, Math.min(1, level));
    if (Math.abs(l.level - v) < 0.01) return;
    l.level = v;
    // Suasana (hujan, jalan, angin) berganti pelan saat pindah tempat; gerakan tangan tetap cepat.
    l.gain.gain.setTargetAtTime(v * l.peak, c.currentTime, l.fast ? 0.025 : l.bed ? 0.45 : 0.12);
  }
  function saveAudio() { try { localStorage.setItem(SAVE, JSON.stringify(volumes)); } catch (e) { /* penyimpanan opsional */ } }

  // ================= LATAR BELAKANG =================
  // Saat aplikasi ke belakang suara memudar lalu berhenti; saat kembali suara naik pelan dari sunyi.
  let away = false;
  function fadeInOut() { fadeTo(nodes.out.gain, 1, 1.8, 0, 0); }
  function setAway(on) {
    if (!c) return;
    if (on) {
      if (away) return;
      away = true;
      ramp(nodes.out.gain, 0, 0.12);
      setTimeout(() => { if (away && c.state === 'running') c.suspend().catch(() => {}); }, 180);
    } else {
      if (!away) return;
      away = false;
      c.resume().then(fadeInOut).catch(() => {});
    }
  }
  let waking = false;
  function wake() {
    // Dipanggil tiap ketukan dan berkala: kalau sistem menghentikan audio (telepon masuk, app lain), hidupkan lagi pelan.
    if (!c || away || document.hidden) return;
    if (c.state !== 'running' && !waking) { waking = true; c.resume().then(() => { waking = false; fadeInOut(); }, () => { waking = false; }); }
  }

  function pump() {
    if (!c) return;
    if (c.state !== 'running') { wake(); return; }
    pumpMusic();
  }
  // Di dalam toko dan kos suara luar teredam dinding; di jalan terdengar penuh.
  const OUTDOOR = { street: 1, pasar: 1, desa: 1, kebun: 1, pelabuhan: 1, mancing: 1, bus: 1 };
  const SHOP_LOOPS = ['boil', 'tap', 'drain', 'fan', 'blend', 'pour', 'murmur', 'fridge'];
  function applyScene() {
    if (!c) return;
    const shop = scene === 'shop';
    const mix = shop ? VIEW_MIX[view] : SCENE_MIX[scene] || SCENE_MIX.street;
    setLoop('rain', mix.rain * Math.pow(weather.rain, 0.8));
    setLoop('traffic', mix.traffic * (weather.busy === undefined ? 1 - weather.dark * 0.45 : 0.08 + weather.busy * 0.92));
    setLoop('wind', mix.wind * (0.12 + weather.wind * 0.88));
    setLoop('room', mix.room ? 1 : 0);
    setLoop('storeHum', scene === 'market' ? 1 : 0);
    setLoop('surf', scene === 'pelabuhan' ? 1 : scene === 'mancing' ? 0.85 : 0);
    // Pasar Besar: keramaian pembeli dari kejauhan; di warung keramaian diatur oleh jumlah pelanggan.
    if (!shop) SHOP_LOOPS.forEach(id => { if (scene !== 'pasar' || id !== 'murmur') setLoop(id, 0); });
    if (scene === 'pasar') setLoop('murmur', 0.6 * (1 - weather.dark * 0.6));
    if (scene !== 'kos') setLoop('nightBed', 0);
    nodes.ambLp.frequency.setTargetAtTime(mix.tone, c.currentTime, 0.5);
  }
  const SCENE_MIX = {
    library: { rain: 0.36, traffic: 0.1, wind: 0.18, tone: 2200, room: 1 }, street: { rain: 1, traffic: 0.8, wind: 0.8, tone: 7800 },
    market: { rain: 0.3, traffic: 0.18, wind: 0.1, tone: 2400 }, kos: { rain: 0.42, traffic: 0.14, wind: 0.25, tone: 2600, room: 1 },
    koperasi: { rain: 0.38, traffic: 0.22, wind: 0.15, tone: 2400, room: 1 }, bus: { rain: 0.6, traffic: 0.7, wind: 0.4, tone: 3600 },
    desa: { rain: 1, traffic: 0, wind: 1, tone: 9000 }, kebun: { rain: 1, traffic: 0, wind: 0.9, tone: 9000 },
    pasar: { rain: 1, traffic: 0.45, wind: 0.6, tone: 7600 }, pelabuhan: { rain: 1, traffic: 0.12, wind: 1, tone: 8200 }, mancing: { rain: 1, traffic: 0.04, wind: 1, tone: 8200 },
    alat: { rain: 0.34, traffic: 0.16, wind: 0.12, tone: 2400, room: 1 }, perabot: { rain: 0.34, traffic: 0.14, wind: 0.1, tone: 2400, room: 1 }, bibit: { rain: 0.36, traffic: 0.14, wind: 0.14, tone: 2600, room: 1 },
  };
  // Tiap meja mendengar luar secara berbeda: depan terbuka, dapur lebih teredam.
  const VIEW_MIX = { '-1': { rain: 0.46, traffic: 0.1, wind: 0.34, tone: 3000, room: 1 }, 0: { rain: 0.74, traffic: 0.24, wind: 0.62, tone: 7000, room: 1 }, 1: { rain: 0.32, traffic: 0.07, wind: 0.22, tone: 2100, room: 1 } };
  let unlocked = false;
  function unlock() {
    try {
      if (!c) {
        c = new (window.AudioContext || window.webkitAudioContext)();
        nodes = buildGraph(c);
        measureTrim(MUSIC_COMP).then(t => { musicTrim = t; nodes.mTrim.gain.setTargetAtTime(t * MUSIC_POST, c.currentTime, 0.05); });
        kit = makeKit(c, nodes.sfx, nodes.sfxWet);
        musicKit = makeKit(c, nodes.musicIn, nodes.musicWet);
        if (!Number.isInteger(volumes.radio) || volumes.radio < -1 || volumes.radio >= RADIO_SONGS.length) volumes.radio = 0;
        // Suara game naik pelan saat pertama hidup.
        fadeInOut();
        applyVolumes();
        refreshMusic();
        timer = setInterval(pump, 150);
        // Suara api disiapkan lebih awal supaya kompor tidak tersendat saat pertama menyala.
        setTimeout(() => fireBuffer(0), 700); setTimeout(() => fireBuffer(1), 1400);
        // Tekstur loop V8 juga disiapkan satu per satu selagi pemain masih di menu.
        if (kit.loopBuffer) ['rain', 'murmur', 'grind', 'whisk', 'roll', 'rub', 'blend', 'storeHum', 'nightBed', 'surf'].forEach((n, i) => setTimeout(() => { try { kit.loopBuffer(n); } catch (e) { /* dibuat saat dibutuhkan */ } }, 2200 + i * 450));
        document.addEventListener('visibilitychange', () => setAway(document.hidden));
        // Hanya pagehide asli dari browser (penyimpan save juga mengirim pagehide buatan, itu bukan tanda keluar).
        addEventListener('pagehide', e => { if (e.isTrusted) setAway(true); });
        addEventListener('pageshow', () => { if (!document.hidden) setAway(false); });
        // Dipanggil App.js (APK) saat aplikasi ke latar belakang / kembali aktif.
        window.__warungAudio = on => setAway(!on);
      }
      // Ketukan berarti pemain sedang di game: kalau suara masih tertahan (latar belakang, panggilan masuk), hidupkan lagi.
      if (away && !document.hidden) setAway(false);
      else if (c.state !== 'running') c.resume().then(() => { if (unlocked) fadeInOut(); unlocked = true; }).catch(() => {});
      else unlocked = true;
      applyScene();
    } catch (e) { c = null; }
  }

  // ================= EFEK SUARA =================
  // Penjaga tumpukan: suara yang sama yang terpicu hampir bersamaan (misalnya beberapa koin sekaligus) tidak boleh
  // menumpuk jadi keras. Pengulangan berirama (memotong cepat) tetap utuh; dalam satu kejap paling banyak 10 suara.
  const recent = {}; let burstAt = 0, burstCount = 0;
  const MIN_GAP = { penScratch: 0.02, eatSpoon: 0.03, coinTender: 0.03, noteTender: 0.03, chopFine: 0.03, chopCrisp: 0.03, chopSoft: 0.03, uiTap: 0.03, clockTick: 0.3 };
  function admit(name) {
    const now = c.currentTime, list = recent[name] || (recent[name] = []);
    while (list.length && now - list[0] > 0.1) list.shift();
    if (list.length && now - list[list.length - 1] < (MIN_GAP[name] || 0.045)) return 0;
    if (list.length >= 2) return 0;
    if (now - burstAt > 0.12) { burstAt = now; burstCount = 0; }
    if (++burstCount > 10) return 0;
    list.push(now);
    return 0.75 ** (list.length - 1);
  }
  const levelOf = (name, arg) => {
    if (typeof SOUND_LEVELS === 'undefined') return 1;
    const v = (arg !== undefined && arg !== null && typeof arg !== 'object' && SOUND_LEVELS[name + ':' + arg]) || SOUND_LEVELS[name];
    return v || 1;
  };
  function playOn(k, name, t, arg, extra = 1) {
    const fn = k.S[name];
    if (!fn) return;
    k.setLevel(levelOf(name, name === 'toolPick' || name === 'toolDown' ? toolKind(name, arg) : arg) * extra);
    try { fn(t, rnd(0.97, 1.03), arg); } catch (e) { /* suara tidak boleh menghentikan game */ } finally { k.setLevel(1); }
  }
  // toolPick/toolDown: id alat di game dipetakan ke jenis bunyi yang diukur di lab (pisau, botol, wajan, ...).
  function toolKind(name, id) {
    if (typeof KNIVES !== 'undefined' && KNIVES[id]) return 'knife';
    if ((typeof SAUCE_BY_ID !== 'undefined' && SAUCE_BY_ID[id]) || id === 'minyak') return 'kecap';
    if (['garam', 'wok', 'pot', 'pestle', 'pin'].includes(id)) return id;
    if (['lap', 'lap2', 'lap3', 'spons'].includes(id)) return 'lap';
    if (name === 'toolDown' && (id === 'blender' || id === 'batterBowl')) return id;
    if (name === 'toolDown' && id === 'spatula') return 'pin';
    return 'other';
  }

  let bubble = 0, pourGrain = 0, tapGrain = 0, vendorNext = 0;
  // Peristiwa acak di sekitar pemain supaya suasana tidak pernah terasa berulang (semuanya pelan dan jauh).
  const NATURE = {
    shop: { bird: 0.5, cricket: 0.6, rain: 1, vendor: 1 }, street: { bird: 0.7, cricket: 0.8, rain: 1, vendor: 1 },
    pasar: { bird: 0.4, cricket: 0.4, rain: 1, vendor: 1.6 }, bus: { bird: 0.5, cricket: 0.6, rain: 0.8 },
    desa: { bird: 1.4, cricket: 1.4, rain: 1 }, kebun: { bird: 1.5, cricket: 1.5, rain: 1 },
    pelabuhan: { bird: 0.3, cricket: 0.4, rain: 1, gull: 1 }, mancing: { bird: 0.3, cricket: 0.6, rain: 1, gull: 0.6 },
  };
  function worldTick(dt) {
    const nat = NATURE[scene];
    if (!nat || volumes.sfx <= 0) return;
    const at = c.currentTime + 0.01, open = scene === 'shop' ? (view === 0 ? 1 : view === -1 ? 0.55 : 0.34) : 1.1;
    Object.keys(timers).forEach(id => { timers[id] -= dt; });
    const S = kit.S;
    if (timers.rain <= 0) { timers.rain = rnd(0.06, 0.42) / ((0.45 + open) * (0.4 + weather.rain * 1.8)); if (weather.rain > 0.04 && Math.random() < (0.3 + open * 0.7) * nat.rain) playOn(kit, 'rainTick', at, rnd(-0.85, 0.85)); }
    if (timers.gutter <= 0) { timers.gutter = rnd(1.8, 6.5); if (weather.wet > 0.25 && Math.random() < (0.3 + open * 0.7) * weather.wet) playOn(kit, 'gutterDrop', at, rnd(-0.7, 0.7)); }
    if (timers.cricket <= 0) { timers.cricket = rnd(0.9, 3.4); if (weather.dark > 0.7 && weather.rain < 0.3 && Math.random() < (0.3 + open * 0.6) * Math.min(1, nat.cricket)) playOn(kit, 'cricket', at, rnd(-0.8, 0.8), nat.cricket > 1 ? 1.2 : 1); }
    if (timers.bird <= 0) { timers.bird = rnd(2.5, 9) / Math.max(0.6, nat.bird); if (weather.morning && weather.rain < 0.2 && Math.random() < (0.3 + open * 0.6) * Math.min(1, nat.bird)) playOn(kit, 'birdChirp', at, rnd(-0.8, 0.8)); }
    if (timers.gull <= 0) { timers.gull = rnd(9, 22); if (nat.gull && weather.dark < 0.6 && weather.rain < 0.4 && Math.random() < nat.gull) playOn(kit, 'gull', at, rnd(-0.8, 0.8)); }
    if (timers.rice <= 0) { timers.rice = rnd(34, 62); if (scene === 'shop' && view === -1) playOn(kit, 'riceTick', at, 1); }
    if (timers.vendor <= 0) {
      timers.vendor = rnd(75, 135) / (nat.vendor || 1);
      if (nat.vendor && weather.rain < 0.5 && (scene !== 'shop' || view === 0 || Math.random() < 0.5)) { vendorNext = (vendorNext + 1) % 2; playOn(kit, vendorNext ? 'vendorTing' : 'vendorTek', at, rnd(0.35, 0.8) * (Math.random() < 0.5 ? -1 : 1)); }
    }
  }
  return {
    unlock,
    play(name, arg) {
      if (!c || !kit || c.state !== 'running' || away || volumes.sfx <= 0) return;
      if (!kit.S[name]) return;
      const g = admit(name);
      if (g <= 0) return;
      playOn(kit, name, c.currentTime + 0.004, arg, g);
    },
    loop: setLoop,
    rub(id, amount = 1) { rubs[id] = Math.min(1, Math.max(rubs[id] || 0, 0.42 + Math.min(amount, 16) / 24)); },
    tick(dt) {
      if (!c) return;
      if (c.state !== 'running') return;
      pumpMusic();
      Object.keys(rubs).forEach(id => { setLoop(id, rubs[id]); rubs[id] = Math.max(0, rubs[id] - dt * 7.5); if (rubs[id] <= 0) { setLoop(id, 0); delete rubs[id]; } });
      updateFire(dt);
      const boil = loops.boil ? loops.boil.level : 0;
      bubble -= dt;
      if (boil > 0.05 && bubble <= 0 && volumes.sfx > 0) { bubble = rnd(0.018, 0.1); kit.setLevel(levelOf('bubble')); kit.bubble(c.currentTime + 0.002, rnd(0.008, 0.03), rnd(210, 860)); kit.setLevel(1); }
      pourGrain -= dt; tapGrain -= dt;
      const pouring = loops.pour ? loops.pour.level : 0, tapRun = loops.tap ? loops.tap.level : 0;
      if (pouring > 0.1 && pourGrain <= 0 && volumes.sfx > 0) {
        const thick = pourKind === 'thick';
        pourGrain = thick ? rnd(0.09, 0.2) : rnd(0.016, 0.07);
        kit.setLevel(levelOf('bubble')); kit.bubble(c.currentTime + 0.002, thick ? rnd(0.03, 0.055) : rnd(0.008, 0.024), thick ? rnd(150, 300) : rnd(560, 1500)); kit.setLevel(1);
      }
      if (tapRun > 0.1 && tapGrain <= 0 && volumes.sfx > 0) { tapGrain = rnd(0.012, 0.05); kit.setLevel(levelOf('bubble')); kit.bubble(c.currentTime + 0.002, rnd(0.004, 0.014), rnd(620, 1900)); kit.setLevel(1); }
      worldTick(dt);
    },
    setScene(next) { scene = next; applyScene(); },
    // Musik tempat yang diminta (id AREA_SONGS; 'warung' diganti radio kalau radio menyala). muffle = terdengar dari luar.
    setArea(id, muffle = false) {
      const want = id && typeof AREA_SONGS !== 'undefined' && AREA_SONGS[id] ? id : null;
      if (muffle !== mus.muffle) {
        mus.muffle = muffle;
        if (c && mus.cur) { const f = muffleFreq(mus.cur.radio, muffle); mus.cur.lp.frequency.setTargetAtTime(f, c.currentTime, 0.4); mus.cur.wlp.frequency.setTargetAtTime(f, c.currentTime, 0.4); }
      }
      if (want === mus.want) return;
      mus.want = want; refreshMusic();
    },
    // Menu jeda: musik dikecilkan, tidak dihentikan.
    setPaused(p) { p = !!p; if (p === mus.paused) return; mus.paused = p; if (c) { ramp(nodes.music.gain, musicVol(), 0.8); ramp(nodes.musicWet.gain, musicGain(), 0.8); } },
    setView(next) { if (next !== view) { view = next; applyScene(); } },
    setWeather(next) { weather = next; applyScene(); },
    setPour(kind) { pourKind = kind; },
    fry(on, oil, food) { fryOn = !!on; fryOil = oil || 0; fryFood = food || 0; },
    fire(level) { fireLevel = Math.max(0, Math.min(1, level || 0)); },
    radioNext() {
      const index = volumes.radio, next = index >= RADIO_SONGS.length - 1 ? -1 : index + 1;
      volumes.radio = next; radioBar = 0; radioPass = 0; radioClock = 0; saveAudio();
      if (c) refreshMusic(true, true);
      this.play(next >= 0 ? 'radioTune' : 'radioClick');
      return this.radioInfo();
    },
    setRadioPresent(on) {
      if (radioGone === !on) return;
      radioGone = !on;
      refreshMusic();
    },
    radioInfo() { const song = radioSong(); return { on: !!song, index: volumes.radio, name: song ? song.name : 'MATI', total: RADIO_SONGS.length }; },
    radioPlaying() { return !!radioSong() && volumes.music > 0 && !!mus.cur && mus.cur.live && mus.cur.radio; },
    stopShop() { fryOn = false; fryHeat = 0; fireLevel = 0; if (fireVoices && c) { fireVoices.calm.gain.setTargetAtTime(0, c.currentTime, 0.05); fireVoices.lively.gain.setTargetAtTime(0, c.currentTime, 0.05); } SHOP_LOOPS.forEach(id => setLoop(id, 0)); },
    level: kind => volumes[kind],
    // Untuk pengujian: keadaan mesin suara saat ini.
    debug() {
      if (!c) return null;
      const cur = mus.cur && mus.cur.live ? mus.cur : null;
      return { c, nodes, state: c.state, away, log: mus.log, want: mus.want, paused: mus.paused, sessions: mus.all.length, area: cur && !cur.radio ? cur.song.name : null, radio: cur && cur.radio && radioSong() ? radioSong().name : null, cur: cur ? cur.key : null, bar: cur ? (cur.radio ? radioBar : cur.bar) : 0, loops: Object.fromEntries(Object.entries(loops).map(([k, v]) => [k, +v.level.toFixed(2)])) };
    },
    cycle(kind) {
      const steps = kind === 'music' ? [0.6, 0.3, 0] : [1, 0.5, 0], at = steps.findIndex(v => Math.abs(v - volumes[kind]) < 0.01);
      volumes[kind] = steps[(at + 1) % steps.length];
      saveAudio();
      applyVolumes();
      if (kind === 'sfx' && volumes.sfx > 0) this.play('switch');
    },
    // Lab audio: render satu suara tanpa speaker lewat jalur suara yang sama dengan game, untuk diperiksa.
    lab: {
      names() {
        const off = new OfflineAudioContext(1, 128, 44100);
        return { sfx: Object.keys(makeKit(off, off.destination, null).S), loops: Object.keys(LOOP_DEF), songs: RADIO_SONGS.map(song => song.name), areas: typeof AREA_SONGS === 'undefined' ? [] : Object.keys(AREA_SONGS) };
      },
      async render(spec) {
        if (!musicTrim) musicTrim = await measureTrim(MUSIC_COMP);
        const sr = 44100, seconds = spec.seconds || 2, off = new OfflineAudioContext(2, Math.floor(sr * seconds), sr), g = buildGraph(off, spec.comp === undefined ? MUSIC_COMP : spec.comp);
        if (spec.comp) g.mTrim.gain.value = (await measureTrim(spec.comp)) * MUSIC_POST;
        // raw: tanpa jalur akhir (pembatas), supaya loudness asli tiap suara bisa diukur.
        // (Penguat master 0,9 dipakai sebagai acuan ukur; di game master 1,15 plus pembatas.)
        if (spec.raw) { g.master.disconnect(); g.master.connect(off.destination); g.master.gain.value = 0.9; }
        g.sfx.gain.value = 2.6; g.sfxWet.gain.value = 2.6; g.amb.gain.value = 0.9;
        g.music.gain.value = 1; g.musicWet.gain.value = 0.6 * 2.6;
        if (spec.kind === 'sfx') {
          const k = makeKit(off, g.sfx, g.sfxWet);
          k.setLevel(spec.unleveled ? 1 : levelOf(spec.id, spec.arg));
          k.S[spec.id](0.02, 1, spec.arg);
        } else if (spec.kind === 'loop') {
          const k = makeKit(off, g.sfx, g.sfxWet), loop = makeLoop(spec.id, off, g, k);
          loop.gain.gain.setValueAtTime(0, 0); loop.gain.gain.linearRampToValueAtTime(loop.peak * (spec.level || 1), 0.15);
          loop.gain.gain.setValueAtTime(loop.peak * (spec.level || 1), seconds - 0.3); loop.gain.gain.linearRampToValueAtTime(0, seconds - 0.02);
        } else if (spec.kind === 'fire') {
          const src = off.createBufferSource(), gg = off.createGain(); src.buffer = renderCampfire(off, !!spec.lively); gg.gain.value = FIRE_GAIN[spec.lively ? 'lively' : 'calm']; src.connect(gg); gg.connect(g.sfx); src.start();
        } else if (spec.kind === 'song' || spec.kind === 'area') {
          const song = spec.kind === 'song' ? RADIO_SONGS[spec.id] : AREA_SONGS[spec.id], bar = barLen(song), k = makeKit(off, g.musicIn, g.musicWet);
          const dry = off.createGain(), wet = off.createGain(), lp = off.createBiquadFilter(), wlp = off.createBiquadFilter(), f = muffleFreq(spec.kind === 'song', !!spec.muffled);
          lp.type = 'lowpass'; wlp.type = 'lowpass'; lp.Q.value = 0.4; wlp.Q.value = 0.4; lp.frequency.value = f; wlp.frequency.value = f;
          dry.connect(lp); lp.connect(g.musicIn); wet.connect(wlp); wlp.connect(g.musicWet); k.route(dry, wet);
          for (let b = 0; b < (spec.bars || 16); b++) { k.setLevel(spec.unleveled ? 1 : spec.gain != null ? spec.gain : song.gain || 1); scheduleRadioBar(k, song, b + (spec.from || 0), 0.05 + b * bar, dry, spec.pass === undefined ? Math.floor((b + (spec.from || 0)) / 16) : spec.pass); }
        }
        const buf = await off.startRendering();
        return [buf.getChannelData(0), buf.getChannelData(1)];
      },
    },
  };
})();
function sfx(name, arg) { Sound.play(name, arg); }

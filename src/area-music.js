// Musik latar per tempat: menu judul, warung, Toko Makmur, lobi kos, nina bobo, perpustakaan, Pasar Besar,
// toko-toko kecil, desa dan kebun, pelabuhan, dan perjalanan bus. Semua lagu orisinal dan disintesis.
// Lagu yang lama diputar (warung) berganti suasana tiap putaran supaya tidak terasa berulang.
// Formatnya sama dengan lagu radio (scheduleRadioBar), semua nada disintesis.

const AREA_SONGS = (() => {
  const _ = -1;
  const PITCH = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  const SHAPES = { maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], add9: [0, 4, 7, 14], m9: [0, 3, 7, 14], sus: [0, 5, 7, 10] };
  const chord = text => {
    const [note, shape] = text.split(':'), pc = PITCH[note];
    const notes = SHAPES[shape].map(step => { let m = 60 + pc + step; while (m > 72) m -= 12; while (m < 55) m += 12; return m; }).sort((a, b) => a - b);
    return { root: 36 + pc, notes };
  };
  const list = texts => texts.map(chord);
  const hitsOf = (bar, each) => bar.forEach((m, n) => { if (m === _) return; let gap = 1; while (n + gap < bar.length && bar[n + gap] === _) gap++; each(m, n, gap); });
  const mtof = m => 440 * 2 ** ((m - 69) / 12);
  // Kotak musik: logam kecil dipetik, harmonik cepat hilang, sedikit bunyi mekanik.
  const musicBox = (k, t, m, v, dest) => {
    const f = mtof(m);
    [[1, 1, 1.7], [2, 0.32, 0.8], [3.01, 0.1, 0.45], [4.2, 0.04, 0.25]].forEach(([r, a, d]) => k.tone(t, f * r, 0, v * a, d, 'sine', 0.5, 0.002, dest));
    k.hiss(t, 'white', 'bandpass', 5200, 0, 3, v * 0.08, 0.006, 0.1, 0.001, dest);
  };

  return {
    // Menu judul: lofi hangat, piano lembut di atas Rhodes, drum sapu yang santai.
    menu: {
      name: 'SENJA DI WARUNG', bpm: 74, swing: 0.18,
      chords: list(['D:maj7', 'B:m7', 'G:maj7', 'A:7', 'Gb:m7', 'B:m7', 'E:m7', 'A:7']),
      a: [[78, _, 76, 74, _, 73, 74, _], [_, _, 71, 74, _, 78, 76, _], [74, _, 71, _, 67, _, 71, 74], [73, _, _, 76, _, 73, 69, _],
        [69, _, 73, 76, _, 78, 76, _], [74, _, 73, 71, _, 74, _, 78], [79, _, 78, 76, _, 74, 71, _], [73, _, 76, _, 69, _, _, _]],
      b: [[81, _, 78, _, 76, 78, 81, _], [83, _, 81, 78, _, 74, _, _], [79, _, 78, 76, _, 74, 71, _], [76, _, 73, _, 69, _, 73, 76],
        [78, _, 81, _, 78, 76, 73, _], [74, _, 78, 81, _, 83, 81, _], [79, _, 76, _, 74, _, 71, 73], [74, _, _, _, _, _, _, _]],
      play(k, x) {
        x.notes.forEach((m, n) => k.keys(x.at(0) + n * 0.02, m, 0.016, x.step * 12, x.dest));
        x.notes.slice(1).forEach((m, n) => k.keys(x.at(10) + n * 0.016, m, 0.008, x.step * 5, x.dest));
        [[0, 0, 6], [7, 7, 2], [10, 0, 5]].forEach(([s, o, d]) => k.bass(x.at(s), x.root + o, 0.05, x.step * d, x.dest));
        if (x.bar >= 1 || x.pass > 0) { k.kick(x.at(0), 0.05, x.dest); k.kick(x.at(9), 0.034, x.dest); [4, 12].forEach(s => x.brush(x.at(s), 0.02, 0.12)); }
        for (let s = 2; s < 16; s += 4) x.shaker(x.at(s), 0.006);
        hitsOf(x.line, (m, n, gap) => x.felt(x.at(n * 2), m, 0.03, 1.1 + gap * 0.25));
      },
    },
    // Toko Makmur: bossa ringan, gitar nilon, vibrafon, klik rim.
    market: {
      name: 'BELANJA DI MAKMUR', bpm: 104, swing: 0,
      chords: list(['C:maj7', 'A:m7', 'D:m7', 'G:7', 'E:m7', 'A:7', 'D:m7', 'G:7']),
      a: [[76, _, 79, _, 76, 74, 72, _], [_, 72, 76, _, 79, _, 81, _], [77, _, 74, _, 72, 74, 77, _], [79, _, 77, 74, _, 71, _, _],
        [76, _, 79, 83, _, 81, 79, _], [76, _, 73, _, 76, 79, 81, _], [77, 76, 74, _, 72, _, 74, 77], [76, _, 74, _, 72, _, _, _]],
      b: [[84, _, 83, 81, _, 79, 76, _], [81, _, 79, 76, _, 72, _, 76], [77, _, 81, 84, _, 81, 77, _], [79, _, 83, _, 86, _, 83, _],
        [83, _, 81, 79, _, 76, 79, _], [81, _, 85, _, 81, 79, 76, _], [77, _, 74, 77, _, 81, 79, 77], [76, _, 72, _, _, _, _, _]],
      play(k, x) {
        [0, 3, 6, 10, 12].forEach((s, n) => x.notes.slice(1).forEach((m, i) => x.nylon(x.at(s) + i * 0.01, m, n === 0 ? 0.017 : 0.012, x.step * 2.4)));
        [[0, 0], [6, 7], [8, 0], [14, 7]].forEach(([s, o]) => k.bass(x.at(s), x.root + o, 0.046, x.step * 2.6, x.dest));
        for (let s = 0; s < 16; s++) x.shaker(x.at(s), s % 4 === 0 ? 0.01 : s % 2 ? 0.0035 : 0.006);
        [0, 3, 6, 10, 13].forEach(s => x.rim(x.at(s), 0.008));
        hitsOf(x.line, (m, n, gap) => x.vibes(x.at(n * 2), m, 0.022, 0.6 + gap * 0.18));
      },
    },
    // Lobi kos: nuansa keroncong, cak-cuk ukulele, bas petik, seruling.
    kos: {
      name: 'LOBI KOS SENJA', bpm: 88, swing: 0,
      chords: list(['F:maj7', 'D:m7', 'G:m7', 'C:7', 'A:m7', 'D:m7', 'G:m7', 'C:7']),
      a: [[72, _, _, 69, _, 72, 77, _], [76, _, 74, _, _, _, 69, _], [70, _, 74, 77, _, 74, 70, _], [72, _, _, _, 67, _, _, _],
        [69, _, 72, 76, _, 79, 76, _], [74, _, _, 77, _, 74, 72, _], [70, _, 72, 74, _, 70, 67, _], [72, _, _, _, _, _, _, _]],
      b: [[77, _, 76, 74, _, 72, 74, _], [77, _, _, 81, _, 79, 77, _], [74, _, 77, _, 79, _, 77, 74], [72, _, 70, _, 69, _, 67, _],
        [69, _, 72, _, 76, 77, 76, _], [74, _, 77, 81, _, 79, 77, _], [79, _, 77, 74, _, 70, 72, _], [77, _, _, _, _, _, _, _]],
      play(k, x) {
        // Cak (tinggi) dan cuk (rendah) bergantian di ketukan lemah.
        [2, 6, 10, 14].forEach((s, n) => { const top = n % 2 ? x.notes.slice(1) : x.notes.slice(0, 3); top.forEach((m, i) => x.nylon(x.at(s) + i * 0.008, m + (n % 2 ? 12 : 0), 0.011, x.step * 1.2)); });
        [[0, 0], [5, 7], [8, 12], [12, 7]].forEach(([s, o]) => k.bass(x.at(s), x.root + o, 0.044, x.step * 1.8, x.dest));
        [4, 12].forEach(s => x.brush(x.at(s), 0.012, 0.1));
        hitsOf(x.line, (m, n, gap) => x.flute(x.at(n * 2), m, 0.02, x.step * 2 * gap * 0.92));
      },
    },
    // Nina bobo saat tidur: kotak musik di atas pad yang sangat lembut.
    sleep: {
      name: 'NINA BOBO KAMAR 7', bpm: 64, swing: 0.1,
      chords: list(['G:maj7', 'E:m7', 'C:maj7', 'D:7', 'B:m7', 'E:m7', 'A:m7', 'D:7']),
      a: [[79, _, 83, _, 86, _, 83, _], [79, _, _, 76, _, 79, _, _], [76, _, 79, _, 84, _, 79, _], [78, _, _, 74, _, _, _, _],
        [74, _, 78, _, 83, _, 81, _], [79, _, 76, _, 79, _, _, _], [76, _, 72, _, 76, _, 79, 81], [78, _, _, _, 74, _, _, _]],
      b: [[86, _, 83, _, 79, _, 83, _], [88, _, _, 86, _, 83, _, _], [84, _, 83, _, 79, _, 76, _], [78, _, 81, _, 86, _, _, _],
        [83, _, 81, _, 78, _, 74, _], [76, _, 79, _, 83, _, _, _], [81, _, 79, _, 76, _, 72, _], [79, _, _, _, _, _, _, _]],
      play(k, x) {
        x.notes.forEach((m, n) => k.keys(x.at(0) + n * 0.03, m, 0.006, x.step * 15, x.dest));
        k.bass(x.at(0), x.root + 12, 0.03, x.step * 14, x.dest);
        hitsOf(x.line, (m, n) => musicBox(k, x.at(n * 2), m + 12, 0.022, x.dest));
      },
    },
    // Warung tanpa radio: sore yang santai, piano lembut, kalimba, bas pelan. Putaran ketiga tiap siklus lebih sepi.
    warung: {
      name: 'SORE DI WARUNG', bpm: 70, swing: 0.14,
      chords: list(['F:maj7', 'E:m7', 'D:m7', 'C:add9', 'Bb:maj7', 'A:m7', 'G:m7', 'C:sus']),
      a: [[72, _, 76, _, 77, _, 76, _], [74, _, _, 71, _, 72, _, _], [69, _, 72, _, 74, _, 77, _], [76, _, _, _, 74, _, _, _],
        [74, _, 77, _, 81, _, 79, _], [76, _, _, 72, _, 74, _, 76], [77, _, 74, _, 70, _, 72, _], [72, _, _, _, _, _, _, _]],
      b: [[81, _, 79, _, 77, _, 76, 77], [79, _, _, 76, _, 74, _, _], [77, _, 76, 74, _, 72, _, 69], [74, _, _, 76, _, _, _, _],
        [77, _, 81, _, 84, _, 81, _], [79, _, 76, _, 72, _, 76, _], [74, _, 77, _, 76, _, 74, _], [72, _, _, _, _, _, _, _]],
      play(k, x) {
        const calm = x.pass % 3 === 2, alt = x.pass % 2 === 1;
        x.notes.forEach((m, n) => x.felt(x.at(0) + n * 0.03, m, calm ? 0.008 : 0.009, 3.2));
        x.notes.slice(1).forEach((m, n) => x.felt(x.at(10) + n * 0.018, m, 0.0065, 1.4));
        // Pad tipis di bawah semuanya supaya ruang antar-akor tidak kosong (musik terasa mengalir, bukan berdenyut).
        x.pad(x.at(0), x.notes, calm ? 0.02 : 0.016, x.step * 16 + 0.9);
        k.bass(x.at(0), x.root, 0.04, x.step * 7, x.dest); k.bass(x.at(8), x.root + 7, 0.026, x.step * 6, x.dest);
        if (!calm && (x.bar >= 2 || x.pass > 0)) [4, 12].forEach(s => x.brush(x.at(s), 0.011, 0.14));
        if (!calm) [2, 6, 10, 14].forEach(s => x.shaker(x.at(s), 0.0035));
        if (calm) { if (x.bar % 2 === 0) hitsOf(x.line.map((m, n) => (n % 4 === 0 ? m : _)), (m, n) => x.kalimba(x.at(n * 2), m, 0.016, 1.6)); }
        else if (alt) hitsOf(x.line, (m, n, gap) => x.felt(x.at(n * 2) + 0.01, m, 0.022, 1.1 + gap * 0.25));
        else hitsOf(x.line, (m, n, gap) => x.kalimba(x.at(n * 2), m, 0.024, 0.9 + gap * 0.25));
      },
    },
    // Perjalanan bus: bossa pelan, gitar nilon, seruling, rim tipis.
    jalan: {
      name: 'JALAN SORE', bpm: 84, swing: 0,
      chords: list(['G:maj7', 'E:m7', 'C:maj7', 'D:7', 'B:m7', 'E:m7', 'A:m7', 'D:sus']),
      a: [[74, _, _, _, 71, _, 74, _], [76, _, _, _, 79, _, 78, 76], [76, _, _, 74, _, 72, _, _], [74, _, _, _, _, _, 69, _],
        [71, _, 74, _, 78, _, _, _], [79, _, 78, _, 76, _, 74, _], [72, _, 76, _, 74, _, 72, _], [74, _, _, _, _, _, _, _]],
      b: [[79, _, _, 78, _, 74, _, _], [76, _, _, _, 71, _, _, _], [72, _, 76, _, 79, _, 76, _], [78, _, _, _, 74, _, _, _],
        [74, _, 78, _, 81, _, 78, _], [79, _, _, _, 76, _, _, _], [76, _, 74, _, 72, _, 69, _], [74, _, _, _, _, _, _, _]],
      play(k, x) {
        [0, 3, 6, 10, 13].forEach((s, n) => x.notes.slice(1).forEach((m, i) => x.nylon(x.at(s) + i * 0.012, m, n === 0 ? 0.013 : 0.0095, x.step * 2.6)));
        [[0, 0], [6, 7], [8, 0], [14, 7]].forEach(([s, o]) => k.bass(x.at(s), x.root + o, 0.034, x.step * 2.5, x.dest));
        for (let s = 0; s < 16; s += 2) x.shaker(x.at(s), s % 4 === 0 ? 0.007 : 0.0045);
        [3, 10].forEach(s => x.rim(x.at(s), 0.0055));
        if (x.pass % 3 === 2 && x.bar % 2) return;
        hitsOf(x.line, (m, n, gap) => x.flute(x.at(n * 2), m, 0.019, x.step * 2 * gap * 0.92));
      },
    },
    // Perpustakaan dan koperasi: tenang seperti membalik halaman, pad hangat dan piano pelan, tanpa drum.
    perpus: {
      name: 'HALAMAN TENANG', bpm: 62, swing: 0.08,
      chords: list(['C:maj7', 'A:m7', 'F:maj7', 'G:sus', 'E:m7', 'A:m7', 'D:m7', 'G:sus']),
      a: [[79, _, _, _, 76, _, _, _], [72, _, _, 76, _, _, 74, _], [72, _, _, _, 69, _, _, _], [74, _, _, _, _, _, _, _],
        [71, _, 74, _, 79, _, _, _], [76, _, _, _, 72, _, _, _], [74, _, 77, _, 76, _, 74, _], [74, _, _, _, _, _, _, _]],
      b: [[84, _, _, _, 83, _, 79, _], [81, _, _, _, 76, _, _, _], [77, _, 76, _, 72, _, _, _], [74, _, _, _, 79, _, _, _],
        [79, _, 76, _, 71, _, _, _], [72, _, _, _, 76, _, _, _], [77, _, _, 76, _, 74, _, _], [79, _, _, _, _, _, _, _]],
      play(k, x) {
        x.pad(x.at(0), x.notes, 0.018, x.step * 16 + 0.9);
        [2, 6, 10, 14].forEach((s, j) => x.felt(x.at(s), x.notes[[1, 2, 3, 2][j]], 0.0055, 1.6));
        k.bass(x.at(0), x.root, 0.03, x.step * 15, x.dest);
        hitsOf(x.line, (m, n, gap) => x.felt(x.at(n * 2) + 0.01, m, x.pass % 2 ? 0.018 : 0.021, 1.3 + gap * 0.3));
      },
    },
    // Pasar Besar: gamelan kecil yang riang tapi lembut, saron rendah, bonang tipis, kendang, gong tiap empat birama.
    pasar: {
      name: 'RIUH PASAR', bpm: 88, swing: 0,
      chords: list(['D:add9', 'B:m7', 'G:maj7', 'A:sus', 'D:add9', 'B:m7', 'G:maj7', 'A:7']),
      a: [[74, _, 76, _, 78, _, 81, _], [83, _, 81, _, 78, _, _, _], [79, _, 78, _, 76, _, 74, _], [76, _, _, _, 81, _, _, _],
        [78, _, 81, _, 83, _, 86, _], [83, _, _, 81, _, 78, _, _], [76, _, 78, _, 79, _, 76, _], [76, _, _, _, _, _, _, _]],
      b: [[81, _, 78, _, 76, _, 78, _], [83, _, 86, _, 83, _, 81, _], [79, _, _, _, 83, _, 81, _], [76, _, _, _, _, _, _, _],
        [86, _, 83, _, 81, _, 78, _], [81, _, 83, _, 81, _, 78, _], [79, _, 76, _, 74, _, 76, _], [74, _, _, _, _, _, _, _]],
      play(k, x) {
        x.pad(x.at(0), x.notes, 0.013, x.step * 16 + 0.8);
        k.bass(x.at(0), x.root, 0.034, x.step * 6, x.dest); k.bass(x.at(8), x.root + 7, 0.024, x.step * 5, x.dest);
        x.notes.slice(0, 3).forEach((m, n) => x.felt(x.at(0) + n * 0.02, m, 0.006, 2.2));
        if (x.bar % 4 === 0) x.gong(x.at(0), x.root + 12, 0.015);
        [[0, false], [3, true], [6, false], [8, false], [11, true], [14, true]].forEach(([s, hi]) => x.kendang(x.at(s), 0.026, hi));
        [2, 6, 10, 14].forEach((s, j) => x.bonang(x.at(s), x.notes[j % 4] + 12, 0.0055));
        [0, 4, 8, 12].forEach(s => x.shaker(x.at(s), 0.0045));
        hitsOf(x.line, (m, n) => k.saron(x.at(n * 2), m - 12, 0.017, x.dest));
      },
    },
    // Toko Alat, Toko Perabot, Toko Bibit: toko kecil yang rapi, vibrafon dan gitar nilon.
    toko: {
      name: 'TOKO KECIL', bpm: 86, swing: 0.1,
      chords: list(['A:maj7', 'Gb:m7', 'B:m7', 'E:7', 'Db:m7', 'Gb:m7', 'B:m7', 'E:sus']),
      a: [[76, _, 73, _, 76, _, 80, _], [81, _, _, 78, _, 76, _, _], [74, _, 78, _, 81, _, 78, _], [80, _, _, _, 76, _, _, _],
        [73, _, 76, _, 80, _, 83, _], [81, _, _, _, 78, _, 76, _], [78, _, 74, _, 73, _, 71, _], [76, _, _, _, _, _, _, _]],
      b: [[85, _, 83, _, 81, _, 80, _], [81, _, _, 78, _, _, 73, _], [74, _, 78, _, 83, _, 81, _], [80, _, 76, _, 74, _, 71, _],
        [76, _, 80, _, 83, _, 80, _], [81, _, 78, _, 76, _, 73, _], [74, _, _, 76, _, 78, _, _], [76, _, _, _, _, _, _, _]],
      play(k, x) {
        x.pad(x.at(0), x.notes, 0.012, x.step * 16 + 0.8);
        [0, 6, 10].forEach((s, n) => x.notes.slice(1).forEach((m, i) => x.nylon(x.at(s) + i * 0.012, m, n === 0 ? 0.012 : 0.0085, x.step * 3)));
        [[0, 0], [7, 7], [10, 0]].forEach(([s, o]) => k.bass(x.at(s), x.root + o, 0.032, x.step * 2.8, x.dest));
        if (x.bar >= 1 || x.pass > 0) [4, 12].forEach(s => x.brush(x.at(s), 0.0095, 0.12));
        hitsOf(x.line, (m, n, gap) => x.vibes(x.at(n * 2), m, 0.019, 0.7 + gap * 0.2));
      },
    },
    // Desa dan kebun: angin di sawah, seruling bambu, petikan nilon, lonceng angin sesekali.
    desa: {
      name: 'ANGIN SAWAH', bpm: 70, swing: 0,
      chords: list(['D:add9', 'G:maj7', 'B:m7', 'A:sus', 'D:add9', 'G:maj7', 'E:m7', 'A:sus']),
      a: [[78, _, _, _, 76, _, 74, _], [71, _, _, _, 74, _, _, _], [78, _, _, 76, _, 74, _, _], [76, _, _, _, _, _, _, _],
        [81, _, _, _, 78, _, 76, _], [74, _, _, _, 71, _, _, _], [74, _, 76, _, 78, _, 76, _], [76, _, _, _, _, _, _, _]],
      b: [[86, _, _, _, 83, _, 81, _], [79, _, _, _, 78, _, _, _], [78, _, 81, _, 83, _, _, _], [81, _, _, _, _, _, _, _],
        [83, _, _, 81, _, 78, _, _], [79, _, _, _, 74, _, _, _], [76, _, _, 78, _, 76, _, _], [74, _, _, _, _, _, _, _]],
      play(k, x) {
        x.pad(x.at(0), x.notes, 0.013, x.step * 16 + 0.8);
        const roll = [0, 2, 1, 3, 2, 1, 3, 2];
        for (let s = 0; s < 16; s += 2) x.nylon(x.at(s), x.notes[roll[s / 2]], s % 8 === 0 ? 0.0095 : 0.0065, x.step * 2.5);
        k.bass(x.at(0), x.root, 0.032, x.step * 14, x.dest);
        if (x.bar % 4 === 3) x.chimes(x.at(8), 0.0055, [81, 83, 86, 88, 90]);
        if (x.pass % 3 === 2 && x.bar % 2) return;
        hitsOf(x.line, (m, n, gap) => x.flute(x.at(n * 2), m, 0.017, x.step * 2 * gap * 0.92));
      },
    },
    // Pelabuhan dan tempat mancing: ombak senja, petikan nilon pelan, vibrafon, pad seperti angin laut.
    laut: {
      name: 'OMBAK SENJA', bpm: 64, swing: 0.1,
      chords: list(['E:maj7', 'Db:m7', 'A:maj7', 'B:sus', 'Ab:m7', 'Db:m7', 'Gb:m7', 'B:7']),
      a: [[80, _, _, _, 76, _, 75, _], [73, _, _, _, 76, _, _, _], [76, _, 80, _, 81, _, 80, _], [78, _, _, _, _, _, _, _],
        [75, _, 78, _, 80, _, 83, _], [80, _, _, _, 76, _, _, _], [78, _, 81, _, 80, _, 78, _], [75, _, _, _, _, _, _, _]],
      b: [[83, _, _, 80, _, 76, _, _], [81, _, _, _, 80, _, _, _], [81, _, 85, _, 83, _, 81, _], [80, _, _, _, 78, _, _, _],
        [78, _, 80, _, 83, _, _, _], [85, _, _, _, 80, _, _, _], [81, _, 80, _, 78, _, 76, _], [78, _, _, _, _, _, _, _]],
      play(k, x) {
        x.pad(x.at(0), x.notes, 0.012, x.step * 16 + 0.8);
        [0, 6, 8, 14].forEach((s, n) => x.notes.forEach((m, i) => x.nylon(x.at(s) + i * 0.02, m, n === 0 ? 0.0105 : 0.0068, x.step * 3)));
        k.bass(x.at(0), x.root, 0.032, x.step * 8, x.dest); k.bass(x.at(8), x.root + 7, 0.022, x.step * 7, x.dest);
        [4, 12].forEach(s => x.brush(x.at(s), 0.0065, 0.22));
        hitsOf(x.line, (m, n, gap) => x.vibes(x.at(n * 2), m, 0.019, 0.9 + gap * 0.25));
      },
    },
  };
})();

// CERITA PEMBUKA: Tante Marni mewariskan Warung Senja.
// Tutorial bercerita yang WAJIB diikuti sampai selesai, untuk game baru dan juga untuk save lama yang belum pernah
// melihatnya (save lama tanpa world.kisah ikut memulai cerita ini sekali saat dilanjutkan).
// Selama cerita berjalan:
//  - obrolan memakai panel yang sama dengan obrolan di luar warung (src/areatalk.js), potret Tante di kiri;
//  - setiap langkah punya satu tujuan. Tujuan bersorot: hanya kotak yang disorot yang bisa diklik, layar lain digelapkan.
//    Tujuan bebas (memasak, melayani, belanja): semua bisa diklik kecuali tombol KELUAR di pojok kiri atas;
//  - tombol LEWATI tutorial dapur disembunyikan (shop.setTutLock);
//  - papan toko TUTUP selama tutorial dapur (shop.storyTutorial) dan tetap tutup sesudahnya; tutorial selesai setelah pelanggan
//    kedua bayar, lalu Tante memuji (d1), warung ditutup rolling door, dan belanja ke Toko Makmur. Papan dibuka pemain sendiri nanti.
// Data: world.kisah = { step, talked, bought, tutReset, asked, skipped, done, v }. asked/skipped: pilihan awal ikut atau lewati cerita. v = 2: 9 langkah (save lama 10 langkah dipetakan di ensure()).

const MARNI_LOOK = { seed: 990070, skin: 2, hairColor: 4, hair: 8, clothes: 2, clothColor: 4, eyes: 4, nose: 0, mouth: 2, face: 1, extra: 4, scarf: 0 };

const Story = (() => {
  let shop = null, go = null, talk = null, entered = false, note = '', noteT = 0, shake = 0, t = 0, endT = 0, mouse = [320, 180];
  const L = (id, en) => ({ id, en });
  const C = (id, en, next, mood = 0) => ({ t: { id, en }, next, mood });

  // ---------- naskah ----------
  const TALK = {
    // Z. Pilihan awal: ikut cerita pembuka + tutorial, atau lewati semuanya
    z0: { lines: [L('SELAMAT DATANG DI WARUNG SENJA, NAK. MAU TANTE ANTAR DULU LEWAT CERITA PEMBUKA DAN TUTORIAL?', 'WELCOME TO WARUNG SENJA, DEAR. SHALL I WALK YOU THROUGH THE OPENING STORY AND TUTORIAL FIRST?')],
      choices: [C('IKUT CERITA DAN TUTORIAL', 'YES, GUIDE ME THROUGH IT', 'z1', 1), C('LEWATI, LANGSUNG MAIN', 'SKIP IT, I WANT TO JUST PLAY', 'z2')] },
    z1: { lines: [L('BAGUS. IKUT TANTE, KITA JALAN PELAN-PELAN.', 'GOOD. COME ALONG, WE WILL TAKE IT SLOWLY.')], end: 'play' },
    z2: { lines: [L('BAIK. WARUNG INI SEKARANG MILIKMU. KALAU BINGUNG, TUTORIAL DAPUR BISA DIULANG DARI BUKU RESEP.', 'ALL RIGHT. THE SHOP IS YOURS NOW. IF YOU GET STUCK, YOU CAN REPLAY THE KITCHEN TUTORIAL FROM THE RECIPE BOOK.')], end: 'skip' },

    // A. Tiba di halte, sore hari
    a1: { lines: [L('AKHIRNYA SAMPAI JUGA KAMU, NAK. TANTE SUDAH MENUNGGU DI HALTE INI SEJAK SIANG.', 'THERE YOU ARE, DEAR. I HAVE BEEN WAITING AT THIS BUS STOP SINCE NOON.'),
      L('TANTE MARNI. MASIH INGAT? DULU KAMU MASIH SETINGGI MEJA WARUNG.', 'AUNT MARNI. REMEMBER ME? YOU WERE AS TALL AS THE SHOP COUNTER BACK THEN.')],
      choices: [C('MASIH INGAT, TANTE. APA KABAR?', 'OF COURSE, AUNTIE. HOW ARE YOU?', 'a2a', 1), C('MAAF, TANTE. SAYA LUPA-LUPA INGAT.', 'SORRY, AUNTIE. I BARELY REMEMBER.', 'a2b'), C('PERJALANANNYA JAUH SEKALI.', 'IT WAS A VERY LONG TRIP.', 'a2c')] },
    a2a: { lines: [L('KABAR BAIK. CUMA LUTUT INI YANG SUDAH TIDAK MAU DIAJAK KERJA SAMA.', 'I AM WELL. ONLY THESE KNEES REFUSE TO COOPERATE NOW.')], next: 'a3' },
    a2b: { lines: [L('TIDAK APA. WAJAHMU MASIH SAMA, CUMA SEKARANG LEBIH TINGGI.', 'THAT IS ALL RIGHT. SAME FACE, JUST TALLER NOW.')], next: 'a3' },
    a2c: { lines: [L('TANTE TAHU. MAKANYA SUDAH TANTE SIAPKAN TEH HANGAT DI WARUNG.', 'I KNOW. THAT IS WHY THERE IS WARM TEA WAITING AT THE SHOP.')], next: 'a3' },
    a3: { lines: [L('SURAT TANTE SUDAH KAMU BACA? TIGA PULUH TAHUN TANTE MENJAGA WARUNG SENJA.', 'DID YOU READ MY LETTER? I HAVE KEPT WARUNG SENJA FOR THIRTY YEARS.'),
      L('ANAK TANTE MINTA TANTE PINDAH IKUT DIA. TAPI TANTE TIDAK MAU WARUNG ITU DIJUAL KE ORANG LAIN.', 'MY DAUGHTER WANTS ME TO MOVE IN WITH HER. BUT I WILL NOT SELL THE SHOP TO A STRANGER.'),
      L('JADI TANTE TITIPKAN KE KAMU. MAU, KAN?', 'SO I AM LEAVING IT TO YOU. WILL YOU TAKE IT?')],
      choices: [C('SAYA MAU BELAJAR, TANTE.', 'I WANT TO LEARN, AUNTIE.', 'a4a', 1), C('SAYA BELUM PERNAH MASAK UNTUK ORANG BANYAK.', 'I HAVE NEVER COOKED FOR A CROWD.', 'a4b'), C('KENAPA SAYA, TANTE?', 'WHY ME, AUNTIE?', 'a4c')] },
    a4a: { lines: [L('BAGUS. SEMANGAT BELAJAR ITU BUMBU YANG PALING PENTING.', 'GOOD. THE WILL TO LEARN IS THE MOST IMPORTANT SPICE.')], next: 'a5' },
    a4b: { lines: [L('TANTE DULU JUGA BEGITU. TANGANMU AKAN TERBIASA, NANTI KAMU LIHAT SENDIRI.', 'NEITHER HAD I. YOUR HANDS WILL LEARN, YOU WILL SEE.')], next: 'a5' },
    a4c: { lines: [L('KARENA DULU CUMA KAMU YANG BETAH DUDUK DI DAPUR TANTE SAMPAI MALAM.', 'BECAUSE YOU WERE THE ONLY ONE WHO SAT IN MY KITCHEN UNTIL LATE AT NIGHT.')], next: 'a5' },
    a5: { lines: [L('AYO KE WARUNG. TANTE JALAN PELAN, KAMU DULUAN SAJA.', 'COME, LET US GO TO THE SHOP. I WALK SLOWLY, YOU GO AHEAD.')], end: 'ok' },

    // B. Di dalam warung
    b1: { lines: [L('INILAH WARUNG SENJA. NAMANYA DARI JAM BUKA KAMI DULU, SAAT MATAHARI TURUN.', 'THIS IS WARUNG SENJA. WE NAMED IT AFTER OUR OPENING HOUR, WHEN THE SUN GOES DOWN.'),
      L('OM KAMU YANG MEMBERI NAMA. SEJAK DIA TIADA, TANTE MEMBUKANYA SENDIRIAN.', 'YOUR UNCLE CHOSE THE NAME. SINCE HE PASSED, I HAVE RUN IT ALONE.')],
      choices: [C('NAMANYA BAGUS, TANTE.', 'IT IS A LOVELY NAME, AUNTIE.', 'b2a', 1), C('TANTE PASTI KANGEN OM.', 'YOU MUST MISS HIM.', 'b2b', 1), C('SAYA AKAN MENJAGA NAMA ITU.', 'I WILL TAKE CARE OF THAT NAME.', 'b2c', 1)] },
    b2a: { lines: [L('TERIMA KASIH. DIA PASTI SENANG KALAU LAMPU WARUNG INI TETAP MENYALA.', 'THANK YOU. HE WOULD BE HAPPY TO SEE ITS LIGHTS STILL ON.')], next: 'b3' },
    b2b: { lines: [L('SETIAP HARI. TAPI DI DAPUR INI DIA SEPERTI MASIH ADA.', 'EVERY DAY. BUT IN THIS KITCHEN HE FEELS CLOSE.')], next: 'b3' },
    b2c: { lines: [L('TANTE PEGANG JANJIMU, YA.', 'I WILL HOLD YOU TO THAT.')], next: 'b3' },
    b3: { lines: [L('WARUNG BELUM BUKA RESMI. YANG DATANG NANTI LANGGANAN TANTE YANG MAU MENCOBA MASAKANMU.', 'THE SHOP IS NOT OFFICIALLY OPEN YET. THE ONES WHO COME ARE MY REGULARS, HERE TO TRY YOUR COOKING.'),
      L('SEKARANG KITA KELILING DULU. IKUTI ARAHAN DI KARTU ATAS, TANTE TEMANI DARI SINI.', 'NOW LET US LOOK AROUND. FOLLOW THE CARD AT THE TOP, I WILL BE RIGHT HERE.')], end: 'ok' },

    // C. Setelah tutorial (pelanggan kopi dan nasi goreng sudah dilayani)
    d1: { lines: [L('KOPI DAN NASI GORENG PERTAMAMU HABIS. LIHAT, GELAS DAN PIRINGNYA KOSONG. ITU PUJIAN PALING JUJUR DI DUNIA.', 'YOUR FIRST COFFEE AND FRIED RICE ARE GONE. LOOK, THE CUP AND THE PLATE ARE EMPTY. THAT IS THE MOST HONEST PRAISE THERE IS.')],
      choices: [C('SAYA DEG-DEGAN TERUS, TANTE.', 'MY HEART WAS POUNDING, AUNTIE.', 'd2a'), C('TERNYATA SERU, TANTE.', 'THAT WAS FUN, AUNTIE.', 'd2b', 1), C('MASIH BANYAK YANG SAYA BINGUNG.', 'I AM STILL CONFUSED ABOUT A LOT.', 'd2c')] },
    d2a: { lines: [L('WAJAR. DULU TANTE SAMPAI MENUMPAHKAN KUAH KE BAJU PELANGGAN.', 'THAT IS NORMAL. I ONCE SPILLED SOUP ON A CUSTOMER.')], next: 'd3' },
    d2b: { lines: [L('NAH, ITU YANG TANTE TUNGGU DARI TADI.', 'THERE IT IS. THAT IS WHAT I WAS WAITING FOR.')], next: 'd3' },
    d2c: { lines: [L('TIDAK APA. BINGUNG ITU TANDA KAMU SEDANG BELAJAR.', 'THAT IS FINE. CONFUSION MEANS YOU ARE LEARNING.')], next: 'd3' },
    d3: { lines: [L('TAPI STOK DAPUR TINGGAL SEDIKIT. KITA BELANJA DULU KE TOKO MAKMUR.', 'BUT THE KITCHEN IS RUNNING LOW. LET US GO SHOPPING AT TOKO MAKMUR FIRST.'),
      L('WARUNG MASIH TUTUP, JADI TARIK SAJA ROLLING DOOR-NYA DI DEPAN, LALU KELUAR.', 'THE SHOP IS STILL CLOSED, SO JUST PULL DOWN THE ROLLING DOOR AT THE FRONT AND HEAD OUT.')], end: 'ok' },

    // E. Di Toko Makmur
    e1: { lines: [L('INI TOKO MAKMUR. TANTE BELANJA DI SINI SEJAK PEMILIKNYA MASIH BUJANG.', 'THIS IS TOKO MAKMUR. I HAVE SHOPPED HERE SINCE THE OWNER WAS A YOUNG MAN.'),
      L('AMBIL BARANG DARI RAK KE KERANJANG, LALU BAYAR DI KASIR.', 'TAKE ITEMS FROM THE SHELVES INTO THE BASKET, THEN PAY AT THE COUNTER.')],
      choices: [C('APA YANG PALING PENTING DIBELI?', 'WHAT SHOULD I BUY FIRST?', 'e2a'), C('UANG SAYA CUKUP, TANTE?', 'DO I HAVE ENOUGH MONEY?', 'e2b'), C('SAYA PILIH SENDIRI SAJA.', 'I WILL PICK MYSELF.', 'e2c', 1)] },
    e2a: { lines: [L('BAHAN UNTUK MENU YANG BISA KAMU MASAK. LIHAT BUKU RESEP, JANGAN BELI ASAL MURAH.', 'INGREDIENTS FOR DISHES YOU CAN COOK. CHECK THE RECIPE BOOK, DO NOT JUST BUY WHAT IS CHEAP.')], end: 'ok' },
    e2b: { lines: [L('CUKUP UNTUK BEBERAPA BAHAN. BELANJA SECUKUPNYA, SISAKAN UNTUK BESOK.', 'ENOUGH FOR A FEW ITEMS. BUY WHAT YOU NEED AND KEEP SOME FOR TOMORROW.')], end: 'ok' },
    e2c: { lines: [L('BAGUS. TANTE TUNGGU DI DEKAT KASIR.', 'GOOD. I WILL WAIT BY THE COUNTER.')], end: 'ok' },

    // F. Sesudah membayar
    f1: { lines: [L('STOKNYA LANGSUNG DIANTAR KE DAPUR. TIDAK PERLU DIANGKUT SENDIRI, ENAK, KAN?', 'THEY DELIVER THE STOCK STRAIGHT TO THE KITCHEN. NO CARRYING, NICE, RIGHT?'),
      L('AYO PULANG KE WARUNG. ADA YANG MAU TANTE BICARAKAN.', 'LET US GO BACK TO THE SHOP. THERE IS SOMETHING I WANT TO TELL YOU.')], end: 'ok' },

    // G. Pamit
    g1: { lines: [L('NAK, BUS TANTE BERANGKAT MALAM INI. TANTE TIDAK PANDAI BERPAMITAN, JADI TANTE BILANG SEKARANG.', 'DEAR, MY BUS LEAVES TONIGHT. I AM BAD AT GOODBYES, SO I WILL SAY IT NOW.'),
      L('BUKU RESEP DI MEJA ITU PUNYA TANTE. CATATAN DI PINGGIRNYA TULISAN OM. SIMPAN BAIK-BAIK.', 'THE RECIPE BOOK ON THE COUNTER WAS MINE. THE NOTES IN THE MARGINS ARE YOUR UNCLE\'S. KEEP IT SAFE.')],
      choices: [C('TERIMA KASIH SUDAH PERCAYA, TANTE.', 'THANK YOU FOR TRUSTING ME.', 'g2a', 1), C('TANTE JANGAN LUPA KABARI SAYA.', 'PLEASE KEEP IN TOUCH, AUNTIE.', 'g2b', 1), C('SAYA TAKUT MENGECEWAKAN TANTE.', 'I AM AFRAID I WILL LET YOU DOWN.', 'g2c')] },
    g2a: { lines: [L('KAMU YANG BERANI DATANG. ITU SUDAH SETENGAH JALAN.', 'YOU WERE BRAVE ENOUGH TO COME. THAT IS HALF THE WAY.')], next: 'g3' },
    g2b: { lines: [L('TANTE KIRIM SURAT. BALAS, YA. CERITAKAN SIAPA SAJA YANG MAMPIR.', 'I WILL WRITE. WRITE BACK AND TELL ME WHO DROPS BY.')], next: 'g3' },
    g2c: { lines: [L('WARUNG INI TIDAK BUTUH ORANG YANG SEMPURNA. CUKUP ORANG YANG MAU BUKA SETIAP HARI.', 'THIS SHOP DOES NOT NEED SOMEONE PERFECT. JUST SOMEONE WHO OPENS IT EVERY DAY.')], next: 'g3' },
    g3: { lines: [L('KALAU CAPEK, TIDUR DI KOS SEBELAH. KALAU UANG KURANG, KOPERASI DI UJUNG JALAN BISA MEMBANTU.', 'WHEN YOU ARE TIRED, SLEEP AT THE BOARDING HOUSE. IF MONEY RUNS SHORT, THE CO-OP DOWN THE STREET CAN HELP.'),
      L('KALAU ADA UANG LEBIH, BELI RESEP BARU DI PERPUSTAKAAN. JANGAN MASAK ITU-ITU SAJA.', 'WHEN YOU HAVE MONEY TO SPARE, BUY NEW RECIPES AT THE LIBRARY. DO NOT COOK THE SAME THINGS FOREVER.')],
      choices: [C('JAGA KESEHATAN, TANTE.', 'TAKE CARE OF YOURSELF, AUNTIE.', 'g4a', 1), C('SAMPAI KETEMU LAGI, TANTE.', 'SEE YOU AGAIN, AUNTIE.', 'g4b', 1), C('SAYA PELUK DULU, TANTE.', 'LET ME HUG YOU, AUNTIE.', 'g4c', 1)] },
    g4a: { lines: [L('KAMU JUGA. MAKAN YANG BENAR, JANGAN CUMA MENCICIPI.', 'YOU TOO. EAT PROPER MEALS, NOT JUST TASTINGS.')], next: 'g5' },
    g4b: { lines: [L('PASTI. NANTI TANTE DATANG SEBAGAI PELANGGAN. SIAPKAN KURSI TERBAIK.', 'OF COURSE. I WILL COME BACK AS A CUSTOMER. SAVE ME THE BEST SEAT.')], next: 'g5' },
    g4c: { lines: [L('SINI. SUDAH, SUDAH. NANTI TANTE KETINGGALAN BUS.', 'COME HERE. THERE, THERE. I WILL MISS MY BUS.')], next: 'g5' },
    g5: { lines: [L('WARUNG SENJA SEKARANG MILIKMU, NAK. NYALAKAN TERUS, YA.', 'WARUNG SENJA IS YOURS NOW, DEAR. KEEP ITS LIGHTS ON.')], end: 'ok' },
  };
  const PICKS = { a1: 2, b1: 1, d1: 1, e1: 1, g1: 2 };

  // ---------- langkah ----------
  const EXIT_R = { x: 2, y: 2, w: 60, h: 19 };
  const SPOT = { WARUNG: () => ({ x: WARUNG.x, y: WARUNG.y + 8, w: WARUNG.w, h: 62 }), TOKO: () => TOKO };
  const st = () => shop.worldState().kisah;
  const STEPS = [
    { mode: 'street', talk: 'a1', goal: 'MASUK KE WARUNG', spot: SPOT.WARUNG, done: m => m === 'shop' },
    { mode: 'shop', talk: 'b1', goal: null, free: true, enter: () => { if (!st().tutReset) { shop.storyTutorial(); st().tutReset = 1; } }, done: () => shop.tutDone() },
    { mode: 'shop', talk: 'd1', goal: null, free: true, done: () => true },
    { mode: 'shop', goal: 'TARIK ROLLING DOOR DI DEPAN, LALU KELUAR', spot: () => EXIT_R, open: true, enter: () => shop.storyClose(), done: m => m === 'street' },
    { mode: 'street', goal: 'BELANJA DI TOKO MAKMUR', spot: SPOT.TOKO, done: m => m === 'market' },
    { mode: 'market', talk: 'e1', goal: 'BELI BAHAN, LALU BAYAR DI KASIR', free: true, done: () => !!st().bought },
    { mode: 'market', talk: 'f1', goal: 'KELUAR DARI TOKO', spot: () => EXIT_R, done: m => m === 'street' },
    { mode: 'street', goal: 'KEMBALI KE WARUNG', spot: SPOT.WARUNG, done: m => m === 'shop' },
    { mode: 'shop', talk: 'g1', goal: null, done: () => true },
  ];
  // Save cerita lama (tanpa k.v) memakai 10 langkah (ada "layani dua pelanggan" dan "klik papan untuk menutup"); dipetakan ke 9 langkah.
  const OLD_STEP = [0, 1, 2, 3, 3, 4, 5, 6, 7, 8];
  const cur = () => STEPS[st().step];
  const active = () => !!shop && !!shop.worldState() && !(shop.worldState().kisah && shop.worldState().kisah.done);
  function ensure() {
    const w = shop.worldState();
    if (!w.kisah) w.kisah = { step: 0, talked: 0, v: 2 };
    const k = w.kisah;
    if (k.v !== 2) {
      k.v = 2;
      if (!k.done && Number.isFinite(k.step)) {
        const old = k.step;
        k.step = OLD_STEP[Math.max(0, Math.min(9, old))];
        // Langkah lama "layani dua pelanggan" (2) dan "klik papan" yang dialognya belum selesai (3): ulang dari pujian Tante.
        if (old === 2 || (old === 3 && !k.talked)) { k.step = 2; k.talked = 0; }
      }
    }
    return k;
  }
  const save = () => { try { shop.saveNow(); } catch (e) { /* save menyusul */ } };

  function nextStep() {
    const k = st();
    k.step++; k.talked = 0; entered = false;
    if (k.step >= STEPS.length) { k.done = 1; shop.setTutLock(false); shop.setStoryHold(false); endT = 4; sfx('lunasStamp'); }
    else sfx('ticket');
    save();
  }
  const blockedNote = () => { note = 'IKUTI ARAHAN TANTE DULU'; noteT = 1.6; shake = 0.35; sfx('deny'); };

  return {
    _talk: TALK,
    init(s, goFn) { shop = s; go = goFn; talk = createAreaTalk({ look: MARNI_LOOK, side: 'left' }); },
    active,
    // Tempat yang dituju saat game dilanjutkan; null bila cerita sudah selesai.
    startMode() {
      if (!active()) return null;
      const k = ensure();
      if (k.step === 5 || k.step === 6) k.step = k.bought ? 7 : 4;   // di tengah belanja: ulangi dari jalan
      entered = false;
      return STEPS[k.step].mode === 'market' ? 'street' : STEPS[k.step].mode;
    },
    event(name) { if (active() && name === 'belanja' && st().step === 5) { st().bought = 1; save(); } },
    update(dt, mode, busy) {
      t += dt; noteT = Math.max(0, noteT - dt); shake = Math.max(0, shake - dt); endT = Math.max(0, endT - dt);
      if (!talk) return;
      talk.update(dt);
      if (!active()) return;
      ensure(); shop.setTutLock(true);
      // Setelah tutorial warung tetap tutup: tahan tamu baru, dan pulangkan tamu yang belum makan (sisa save lama).
      { const k0 = st();
        shop.setStoryHold(k0.step >= 2);
        if (k0.step === 3 && mode === 'shop') shop.storyClear(); }
      if (busy) return;
      // Toko Makmur keburu tutup: lewati bagian belanja, langsung pulang ke warung untuk berpamitan.
      if (st().step >= 4 && st().step <= 6 && typeof shopClosed === 'function' && shopClosed('market') && mode !== 'market') { st().step = 7; st().talked = 0; entered = false; save(); }
      const s0 = cur(), k = st();
      // Pertanyaan awal (sekali): ikut cerita pembuka atau lewati. Hanya untuk cerita yang belum dimulai.
      if (k.step === 0 && !k.asked && mode === 'street') {
        if (!talk.active()) talk.open(TALK, 'z0', { picks: 0, name: () => pick2('TANTE MARNI', 'AUNT MARNI'), onEnd: end => {
          const k1 = st(); k1.asked = 1;
          if (end === 'skip') { k1.done = 1; k1.skipped = 1; shop.skipTutorial(); shop.setTutLock(false); shop.setStoryHold(false); sfx('lunasStamp'); }
          save();
        } });
        return;
      }
      if (!entered) {
        if (mode !== s0.mode) { if (s0.spot && s0.done(mode)) nextStep(); return; }
        entered = true;
        if (s0.enter) s0.enter();
        if (s0.talk && !k.talked) talk.open(TALK, s0.talk, { picks: PICKS[s0.talk] || 0, name: () => pick2('TANTE MARNI', 'AUNT MARNI'), onEnd: () => { st().talked = 1; save(); } });
        return;
      }
      if (talk.active()) return;
      if ((!s0.talk || k.talked) && s0.done(mode)) nextStep();
    },
    // true = klik dipakai cerita (tidak diteruskan ke tempat).
    down(x, y, mode) {
      if (!active() || !talk) return false;
      if (talk.active()) { talk.down(x, y); return true; }
      const s0 = cur();
      if (!entered || mode !== s0.mode) return false;
      if (s0.open) return false;   // langkah terbuka: semua boleh diklik (perlu membereskan pelanggan dulu)
      if (s0.spot) { if (inRect(s0.spot(), x, y)) return false; blockedNote(); return true; }
      if (s0.free && inRect(EXIT_R, x, y)) { blockedNote(); return true; }
      return false;
    },
    move(x, y) { mouse = [x, y]; if (talk) talk.move(x, y); },
    busyTalk: () => !!talk && talk.active(),
    clickable(x, y, mode) { if (!active() || !talk) return null; if (talk.active()) return talk.clickable(x, y); const s0 = cur(); if (entered && s0.spot && !s0.open && mode === s0.mode) return inRect(s0.spot(), x, y); return null; },
    draw(g, mode) {
      if (!talk) return;
      if (active()) {
        const s0 = cur();
        if (entered && !talk.active() && mode === s0.mode) {
          if (s0.spot && !s0.open) {
            const r = s0.spot(), pad = 3, x0 = r.x - pad, y0 = r.y - pad, x1 = r.x + r.w + pad, y1 = r.y + r.h + pad;
            g.globalAlpha = 0.62; g.fillStyle = '#0c0910';
            g.fillRect(0, 0, 640, y0); g.fillRect(0, y1, 640, 360 - y1); g.fillRect(0, y0, x0, y1 - y0); g.fillRect(x1, y0, 640 - x1, y1 - y0);
            g.globalAlpha = 0.65 + Math.sin(t * 5) * 0.3;
            for (let x = x0; x < x1; x += 4) { px(g, x, y0, 2, 1, '#ffd95a'); px(g, x, y1 - 1, 2, 1, '#ffd95a'); }
            for (let y = y0; y < y1; y += 4) { px(g, x0, y, 1, 2, '#ffd95a'); px(g, x1 - 1, y, 1, 2, '#ffd95a'); }
            g.globalAlpha = 1;
            // panah memantul di bawah kotak bila kotak dekat atas layar, di atasnya bila tidak
            const below = y0 < 40, ax = Math.round((x0 + x1) / 2), bob = Math.round(Math.sin(t * 6) * 3);
            for (let i = 0; i < 6; i++) {
              const yy = below ? y1 + 4 + bob + i : y0 - 5 + bob - i, ww = (6 - i) * 2 - 1;
              px(g, ax - (ww >> 1) - 1, yy, ww + 2, 1, '#1c1519'); px(g, ax - (ww >> 1), yy, ww, 1, '#ffd95a');
            }
          }
          if (s0.goal) {
            const label = tr(s0.goal), who = pick2('TANTE MARNI', 'AUNT MARNI'), w = Math.max(textWRaw(label), textWRaw(who)) + 24;
            const x = Math.round(320 - w / 2 + (shake > 0 ? Math.sin(shake * 60) * 3 : 0)), y = s0.spot && s0.spot().y < 40 ? 300 : 24;
            px(g, x, y, w, 26, '#0d0a0e'); px(g, x + 1, y + 1, w - 2, 24, '#231b24'); px(g, x + 1, y + 1, w - 2, 1, '#3a2e38');
            px(g, x + 1, y + 1, 3, 24, '#e8834a');
            txtRaw(g, who, x + 10, y + 5, '#e8834a');
            txtRaw(g, label, x + 10, y + 15, '#f4ead5');
          }
        }
      }
      talk.draw(g);
      if (noteT > 0) { const s1 = tr(note), w = textWRaw(s1) + 14; g.globalAlpha = Math.min(1, noteT * 3); px(g, 320 - w / 2, 56, w, 13, '#1c1519'); txtRaw(g, s1, 320 - w / 2 + 7, 60, '#ffd98f'); g.globalAlpha = 1; }
      if (endT > 0) {
        const s1 = tr('CERITA PEMBUKA SELESAI. WARUNG SENJA SEKARANG MILIKMU'), w = textWRaw(s1) + 20;
        g.globalAlpha = Math.min(1, endT); px(g, 320 - w / 2, 150, w, 20, '#1c1519'); px(g, 320 - w / 2, 169, w, 1, '#e8b64c'); txtRaw(g, s1, 320 - w / 2 + 10, 157, '#ffe9bd'); g.globalAlpha = 1;
      }
    },
  };
})();

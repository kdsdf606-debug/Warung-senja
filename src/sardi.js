// PAK SARDI: petani sawah bertingkat di atas lahan kebunmu (Desa Sukamaju). Obrolan di luar warung pertama.
// Muncul LANGSUNG saat kamu tiba di kebun (kalau hari itu dia ada): melongok dari balik pagar depan, tanda "..." di atas kepala.
// Ketuk dia untuk mengobrol. Tidak diketuk = dia cuma bagian pemandangan. Setelah mengobrol, hari itu dia tidak muncul lagi.
//  - Cerita bersambung 4 kunjungan: kenalan -> anaknya Bayu & tawaran beli sawah -> minta pendapatmu -> hasil keputusannya.
//    Akhir buruk = dia tidak menyapa lagi (cerita tamat). Kunjungan 4 memberi benih dari sawahnya.
//  - Di antara dan setelah cerita: obrolan singkat acak yang membaca isi kebunmu, cuaca, dan jam.
// Kemunculan acak (tanpa jadwal); jarak antar kunjungan cerita 3-8 hari. MODE UJI (EVENT_TEST): selalu ada tiap masuk kebun.
// Data: world.sardi = { stage 0-4, next, failed, advice, rolled, here, dayDone, chats: [riwayat obrolan singkat] }.

TR_RULES.push([/^DAPAT (\d+) KANTONG BENIH (.+) DARI PAK SARDI$/, m => 'GOT ' + m[1] + ' BAGS OF ' + trCore(m[2]) + ' SEEDS FROM MR. SARDI']);
const SARDI_LOOK = { seed: 990060, skin: 4, hairColor: 4, hair: 10, clothes: 0, clothColor: 1, eyes: 4, nose: 2, mouth: 0, face: 2, extra: 5, scarf: 1 };

{
  const X = 0;
  const V1 = buildRounds('sd', {
    rounds: [
      { w: { lines: [[X, 'SAYA SARDI. SAWAH BERTINGKAT DI ATAS ITU PUNYA SAYA. WARISAN KAKEK.', 'I AM SARDI. THE TERRACED RICE FIELDS UP THERE ARE MINE. FROM MY GRANDFATHER.']],
        choices: [
          ['SAWAHNYA INDAH SEKALI, PAK.', 'YOUR FIELDS ARE BEAUTIFUL.', 1],
          ['SUDAH BERAPA LAMA BERTANI, PAK?', 'HOW LONG HAVE YOU BEEN FARMING?', 1],
          ['SAYA KIRA ITU SAWAH DESA.', 'I THOUGHT THOSE BELONGED TO THE VILLAGE.', 0]] } },
      { w: { lines: [[X, 'EMPAT PULUH TAHUN. TANGAN SAYA INI LEBIH KENAL LUMPUR DARIPADA SABUN.', 'FORTY YEARS. THESE HANDS KNOW MUD BETTER THAN SOAP.']],
        choices: [
          ['PANTAS SAWAHNYA RAPI.', 'NO WONDER THE FIELDS ARE SO NEAT.', 1],
          ['SAYA BARU BELAJAR, PAK.', 'I AM STILL LEARNING.', 1],
          ['TIDAK BOSAN, PAK?', 'NEVER BORED?', 0]] },
        c: { lines: [[X, 'MAAF, SAYA ASAL MENYAPA. ORANG DESA MEMANG BEGINI.', 'SORRY FOR BARGING IN. VILLAGE FOLK ARE LIKE THIS.']],
        choices: [
          ['TIDAK APA, PAK. SENANG DISAPA.', 'IT IS FINE. I LIKE IT.', 2],
          ['TIDAK APA.', 'NO PROBLEM.', 1],
          ['SAYA SEDANG SIBUK, PAK.', 'I AM BUSY, SIR.', -1]] } },
      { w: { lines: [[X, 'KATANYA KAMU PUNYA WARUNG DI KOTA. HASIL KEBUN INI KAMU MASAK SENDIRI?', 'THEY SAY YOU HAVE A SHOP IN TOWN. YOU COOK WHAT YOU GROW HERE?']],
        choices: [
          ['IYA, PAK. LANGSUNG KE WAJAN.', 'YES. STRAIGHT TO THE WOK.', 1],
          ['LEBIH HEMAT DARIPADA BELI.', 'CHEAPER THAN BUYING.', 1],
          ['KADANG, PAK.', 'SOMETIMES.', 0]] },
        c: { lines: [[X, 'KAMU ORANG KOTA, YA? TANGANNYA MASIH BERSIH.', 'YOU ARE FROM TOWN, RIGHT? YOUR HANDS ARE STILL CLEAN.']],
        choices: [
          ['SEBENTAR LAGI JUGA KOTOR, PAK.', 'THEY WILL GET DIRTY SOON.', 2],
          ['IYA, PAK.', 'YES.', 0],
          ['MEMANG KENAPA?', 'SO WHAT?', -1]] } },
      { w: { lines: [[X, 'BAGUS. SAYUR YANG DIPETIK PAGI LALU DIMASAK SORE, RASANYA LAIN.', 'GOOD. VEGETABLES PICKED IN THE MORNING AND COOKED BY EVENING TASTE DIFFERENT.']],
        choices: [
          ['SAYA SETUJU, PAK.', 'I AGREE.', 1],
          ['BAPAK PERNAH KE WARUNG SAYA?', 'HAVE YOU BEEN TO MY SHOP?', 1],
          ['MASA, PAK?', 'REALLY?', 0]] },
        c: { lines: [[X, 'TANAH DI SINI KERAS KALAU KEMARAU. SABAR SAJA.', 'THE SOIL HERE GETS HARD IN DRY SEASON. BE PATIENT.']],
        choices: [
          ['TERIMA KASIH SARANNYA, PAK.', 'THANKS FOR THE TIP.', 2],
          ['BAIK, PAK.', 'OKAY.', 1],
          ['SAYA SUDAH TAHU.', 'I KNOW.', -1]] } },
      { w: { lines: [[X, 'SAYA PAMIT DULU. KERBAU SAYA SUDAH MENUNGGU DI PEMATANG.', 'I SHOULD GO. MY WATER BUFFALO IS WAITING ON THE DIKE.']],
        choices: [
          ['MAMPIR LAGI, PAK.', 'DROP BY AGAIN.', 1, 'good'],
          ['IYA, PAK.', 'OKAY.', 0, 'soso'],
          ['SILAKAN.', 'GO AHEAD.', -1, 'bad']] },
        c: { lines: [[X, 'YA SUDAH. SAYA KE SAWAH LAGI.', 'ALRIGHT. BACK TO THE FIELDS.']],
        choices: [
          ['HATI-HATI, PAK. SAMPAI KETEMU.', 'TAKE CARE. SEE YOU.', 1, 'good'],
          ['IYA.', 'OKAY.', 0, 'soso'],
          ['HMM.', 'HMM.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[X, 'NANTI KALAU LEWAT, SAYA SAPA LAGI. JAGA TANAHMU BAIK-BAIK.', 'NEXT TIME I PASS, I WILL SAY HELLO. TAKE CARE OF YOUR SOIL.']], end: 'good' },
      soso: { lines: [[X, 'YA. SELAMAT BERKEBUN.', 'RIGHT. HAPPY FARMING.']], end: 'soso' },
      bad: { lines: [[X, '...MAAF MENGGANGGU. SAYA TIDAK AKAN MENYAPA LAGI.', '...SORRY TO BOTHER YOU. I WILL NOT SAY HELLO AGAIN.']], end: 'bad' },
    },
  });

  const V2 = buildRounds('sd', {
    rounds: [
      { w: { lines: [[X, 'KEMARIN ANAK SAYA, BAYU, PULANG DARI KOTA. DIA KERJA DI PABRIK.', 'MY SON BAYU CAME HOME FROM THE CITY YESTERDAY. HE WORKS IN A FACTORY.']],
        choices: [
          ['PASTI BAPAK SENANG.', 'YOU MUST BE HAPPY.', 1],
          ['PABRIK APA, PAK?', 'WHAT KIND OF FACTORY?', 1],
          ['JARANG PULANG, YA?', 'HE RARELY COMES HOME?', 0]] } },
      { w: { lines: [[X, 'SENANG. TAPI DIA BAWA KABAR. ADA ORANG KOTA MAU BELI SAWAH SAYA UNTUK PERUMAHAN.', 'HAPPY. BUT HE BROUGHT NEWS. CITY PEOPLE WANT TO BUY MY FIELDS FOR HOUSING.']],
        choices: [
          ['WAH. BAPAK MAU JUAL?', 'OH. WILL YOU SELL?', 1],
          ['SAYANG SEKALI SAWAHNYA.', 'WHAT A SHAME FOR THE FIELDS.', 1],
          ['HARGANYA PASTI MAHAL.', 'IT MUST BE A GOOD PRICE.', 0]] },
        c: { lines: [[X, 'KAMU KELIHATAN SIBUK. SAYA CERITA SEDIKIT SAJA.', 'YOU LOOK BUSY. I WILL KEEP IT SHORT.']],
        choices: [
          ['CERITA SAJA, PAK.', 'GO AHEAD.', 2],
          ['BOLEH.', 'SURE.', 1],
          ['IYA, CEPAT SAJA.', 'YES, QUICKLY.', -1]] } },
      { w: { lines: [[X, 'BAYU BILANG, UANGNYA BISA BUAT SAYA ISTIRAHAT. TIDAK USAH KE SAWAH LAGI.', 'BAYU SAYS THE MONEY COULD LET ME REST. NO MORE FIELD WORK.']],
        choices: [
          ['DIA PEDULI SAMA BAPAK.', 'HE CARES ABOUT YOU.', 1],
          ['TAPI BAPAK SUKA KE SAWAH.', 'BUT YOU LOVE THE FIELDS.', 1],
          ['MASUK AKAL, PAK.', 'THAT MAKES SENSE.', 0]] },
        c: { lines: [[X, 'TANAMANMU ITU, JANGAN TERLALU RAPAT. BIAR ANGIN LEWAT.', 'DO NOT PLANT TOO CLOSE. LET THE WIND THROUGH.']],
        choices: [
          ['TERIMA KASIH, PAK.', 'THANK YOU.', 2],
          ['OH, BEGITU.', 'I SEE.', 1],
          ['SUDAH CUKUP RENGGANG.', 'THEY ARE FINE.', -1]] } },
      { w: { lines: [[X, 'ISTIRAHAT? KALAU TIDAK KE SAWAH, SAYA BINGUNG BANGUN PAGI UNTUK APA.', 'REST? WITHOUT THE FIELDS, WHY WOULD I EVEN WAKE UP EARLY?']],
        choices: [
          ['SAYA MENGERTI, PAK.', 'I UNDERSTAND.', 1],
          ['BAPAK SUDAH BILANG KE BAYU?', 'HAVE YOU TOLD BAYU THAT?', 1],
          ['BISA CARI KEGIATAN LAIN.', 'YOU COULD FIND SOMETHING ELSE.', 0]] },
        c: { lines: [[X, 'SUDAH, NAK. JANGAN DIPIKIRKAN.', 'NEVER MIND. DO NOT WORRY ABOUT IT.']],
        choices: [
          ['SEMOGA KEPUTUSANNYA BAIK, PAK.', 'I HOPE YOU DECIDE WELL.', 2],
          ['BAIK, PAK.', 'OKAY.', 1],
          ['IYA.', 'SURE.', 0]] } },
      { w: { lines: [[X, 'BELUM. SAYA TIDAK TAHU CARA BILANGNYA. SAYA PIKIR DULU.', 'NOT YET. I DO NOT KNOW HOW TO SAY IT. I WILL THINK FIRST.']],
        choices: [
          ['KALAU MAU CERITA, SAYA ADA DI SINI.', 'IF YOU WANT TO TALK, I AM HERE.', 1, 'good'],
          ['SEMOGA LANCAR, PAK.', 'GOOD LUCK.', 0, 'soso'],
          ['ITU URUSAN KELUARGA BAPAK.', 'THAT IS YOUR FAMILY BUSINESS.', -1, 'bad']] },
        c: { lines: [[X, 'SAYA PAMIT, NAK.', 'I WILL GO NOW.']],
        choices: [
          ['SAMPAI KETEMU, PAK.', 'SEE YOU.', 1, 'good'],
          ['IYA, PAK.', 'OKAY.', 0, 'soso'],
          ['HMM.', 'HMM.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[X, 'TERIMA KASIH, NAK. ENAK JUGA PUNYA TETANGGA KEBUN YANG MAU MENDENGAR.', 'THANK YOU. NICE TO HAVE A GARDEN NEIGHBOR WHO LISTENS.']], end: 'good' },
      soso: { lines: [[X, 'YA. SAYA PERGI DULU.', 'RIGHT. I WILL BE OFF.']], end: 'soso' },
      bad: { lines: [[X, '...BENAR JUGA. MAAF, SAYA TIDAK AKAN CERITA LAGI.', '...FAIR ENOUGH. SORRY, I WILL NOT BRING IT UP AGAIN.']], end: 'bad' },
    },
  });

  const V3 = buildRounds('sd', {
    rounds: [
      { w: { lines: [[X, 'NAK, SAYA MAU TANYA PENDAPATMU. ORANG KOTA ITU KASIH WAKTU SAMPAI AKHIR BULAN.', 'I WANT YOUR OPINION. THE CITY PEOPLE GAVE ME UNTIL THE END OF THE MONTH.']],
        choices: [
          ['TANYA SAJA, PAK.', 'ASK AWAY.', 1],
          ['SAYA DENGARKAN.', 'I AM LISTENING.', 1],
          ['SAYA BUKAN ORANG YANG TEPAT, PAK.', 'I MAY NOT BE THE RIGHT PERSON.', 0]] } },
      { w: { lines: [[X, 'KALAU DIJUAL, BAYU TIDAK PERLU LEMBUR LAGI. DIA BISA PULANG KE DESA, BUKA USAHA.', 'IF I SELL, BAYU NEED NOT WORK OVERTIME. HE COULD COME HOME AND START A BUSINESS.']],
        choices: [
          ['ITU ALASAN YANG BAIK.', 'THAT IS A GOOD REASON.', 1],
          ['APA BAYU MAU PULANG?', 'DOES BAYU WANT TO COME HOME?', 1],
          ['UANG BUKAN SEGALANYA, PAK.', 'MONEY IS NOT EVERYTHING.', 1]] },
        c: { lines: [[X, 'KAMU TIDAK SUKA SAYA CERITA, YA?', 'YOU DO NOT LIKE MY STORIES, DO YOU?']],
        choices: [
          ['BUKAN BEGITU, PAK. MAAF.', 'IT IS NOT THAT. SORRY.', 2],
          ['CERITA SAJA.', 'GO ON.', 1],
          ['AGAK PANJANG, PAK.', 'THEY ARE LONG.', -1]] } },
      { w: { lines: [[X, 'TAPI KALAU DIJUAL, SAWAH KAKEK JADI ASPAL. TIDAK ADA YANG BISA SAYA WARISKAN.', 'BUT IF I SELL, GRANDFATHER\'S FIELDS BECOME ASPHALT. NOTHING LEFT TO PASS ON.']],
        choices: [
          ['BAYU SENDIRI MAU MEWARISI SAWAH?', 'DOES BAYU EVEN WANT THE FIELDS?', 1],
          ['BERAT SEKALI, PAK.', 'THAT IS HEAVY.', 1],
          ['ITU MASA LALU, PAK.', 'THAT IS THE PAST.', 0]] },
        c: { lines: [[X, 'MENURUTMU SAYA TERLALU KERAS KEPALA?', 'DO YOU THINK I AM TOO STUBBORN?']],
        choices: [
          ['TIDAK, PAK. BAPAK SAYANG SAWAH ITU.', 'NO. YOU LOVE THOSE FIELDS.', 2],
          ['SEDIKIT, PAK.', 'A LITTLE.', 1],
          ['IYA.', 'YES.', -1]] } },
      { w: { lines: [[X, 'KATA BAYU, DIA SEBENARNYA RINDU SAWAH. TAPI DIA TAKUT TIDAK BISA HIDUP DARI SAWAH.', 'BAYU SAYS HE MISSES THE FIELDS. BUT HE FEARS HE CANNOT LIVE OFF THEM.']],
        choices: [
          ['MUNGKIN BISA DIGARAP BERDUA.', 'MAYBE YOU COULD FARM THEM TOGETHER.', 1],
          ['TAKUTNYA MASUK AKAL.', 'HIS FEAR MAKES SENSE.', 1],
          ['ANAK MUDA MEMANG BEGITU.', 'YOUNG PEOPLE ARE LIKE THAT.', 0]] },
        c: { lines: [[X, 'JADI, MENURUTMU BAGAIMANA?', 'SO, WHAT DO YOU THINK?']],
        choices: [
          ['SAYA DENGARKAN DULU SEMUANYA.', 'LET ME HEAR IT ALL FIRST.', 2],
          ['SUSAH, PAK.', 'IT IS HARD.', 1],
          ['TERSERAH BAPAK.', 'UP TO YOU.', -1]] } },
      { w: { lines: [[X, 'JADI, NAK. KALAU KAMU JADI SAYA... JUAL ATAU TIDAK?', 'SO. IF YOU WERE ME... SELL OR NOT?']],
        choices: [
          ['JANGAN DIJUAL. AJAK BAYU MENGGARAP BERSAMA.', 'DO NOT SELL. FARM IT WITH BAYU.', 1, 'keep'],
          ['JUAL SEBAGIAN, SISAKAN SATU PETAK.', 'SELL PART. KEEP ONE PLOT FOR YOURSELF.', 1, 'sell'],
          ['SAYA TIDAK BISA MEMUTUSKAN UNTUK BAPAK.', 'I CANNOT DECIDE FOR YOU.', 0, 'soso']] },
        c: { lines: [[X, 'JADI, NAK... JUAL ATAU TIDAK?', 'SO... SELL OR NOT?']],
        choices: [
          ['PERTAHANKAN, PAK.', 'KEEP IT.', 1, 'keep'],
          ['JUAL SAJA. LEBIH PRAKTIS.', 'JUST SELL. IT IS SIMPLER.', 0, 'sell'],
          ['TERSERAH, PAK.', 'WHATEVER YOU WANT.', -1, 'bad']] } },
    ],
    ends: {
      keep: { lines: [[X, '...AJAK BAYU MENGGARAP. KENAPA SAYA TIDAK PERNAH TERPIKIR, YA.', '...FARM IT WITH BAYU. WHY HAD I NEVER THOUGHT OF THAT.']], end: 'keep' },
      sell: { lines: [[X, 'SEBAGIAN, YA. SATU PETAK UNTUK SAYA, SISANYA UNTUK MASA DEPAN BAYU.', 'PART OF IT. ONE PLOT FOR ME, THE REST FOR BAYU\'S FUTURE.']], end: 'sell' },
      soso: { lines: [[X, 'IYA. MEMANG BUKAN KEPUTUSANMU. TERIMA KASIH SUDAH MENDENGAR.', 'RIGHT. IT IS NOT YOURS TO MAKE. THANKS FOR LISTENING.']], end: 'soso' },
      bad: { lines: [[X, '...TERSERAH, YA. BAIK. SAYA PERGI.', '...WHATEVER, HUH. FINE. I WILL GO.']], end: 'bad' },
    },
  });

  const giftRound = (ln, c) => ({ w: { lines: [ln],
      choices: [
        ['TERIMA KASIH BANYAK, PAK.', 'THANK YOU SO MUCH.', 1, 'good'],
        ['TIDAK USAH, PAK... TAPI BAIKLAH.', 'NO NEED... BUT ALRIGHT.', 0, 'good'],
        ['SAYA SUDAH PUNYA BANYAK BENIH.', 'I ALREADY HAVE PLENTY OF SEEDS.', -1, 'plain']] },
    c: { lines: [c],
      choices: [
        ['SALAM UNTUK BAYU, PAK.', 'SAY HI TO BAYU.', 1, 'good'],
        ['HATI-HATI, PAK.', 'TAKE CARE.', 0, 'good'],
        ['IYA.', 'OKAY.', -1, 'plain']] } });

  const V4K = buildRounds('sd', {
    rounds: [
      { w: { lines: [[X, 'NAK! BAYU PULANG KE DESA. KAMI GARAP SAWAH BERDUA SEKARANG.', 'BAYU CAME HOME! WE FARM THE FIELDS TOGETHER NOW.']],
        choices: [
          ['WAH, SELAMAT, PAK!', 'THAT IS WONDERFUL!', 1],
          ['BAGAIMANA BAYU?', 'HOW IS BAYU DOING?', 1],
          ['CEPAT JUGA, YA.', 'THAT WAS QUICK.', 0]] } },
      { w: { lines: [[X, 'DIA MENANAM CABAI DI PEMATANG. KATANYA MAU DIJUAL KE WARUNG-WARUNG DI KOTA.', 'HE PLANTS CHILIES ON THE DIKES. HE WANTS TO SELL TO SHOPS IN TOWN.']],
        choices: [
          ['WARUNG SAYA MAU JADI LANGGANAN.', 'MY SHOP WILL BUY.', 1],
          ['IDE BAGUS.', 'GOOD IDEA.', 1],
          ['SEMOGA LAKU.', 'HOPE IT SELLS.', 0]] },
        c: { lines: [[X, 'TANGAN BAYU MASIH LEMBEK. TAPI DIA BELAJAR CEPAT.', 'BAYU\'S HANDS ARE STILL SOFT. BUT HE LEARNS FAST.']],
        choices: [
          ['NANTI JUGA KERAS SEPERTI TANGAN BAPAK.', 'THEY WILL TOUGHEN LIKE YOURS.', 2],
          ['BAGUS.', 'GOOD.', 1],
          ['HMM.', 'HMM.', 0]] } },
      { w: { lines: [[X, 'ORANG KOTA ITU MARAH. TAPI SAYA BILANG: SAWAH INI MASIH ADA YANG MENGURUS.', 'THE CITY PEOPLE WERE ANGRY. BUT I TOLD THEM: SOMEONE STILL TENDS THESE FIELDS.']],
        choices: [
          ['BAPAK BERANI.', 'YOU ARE BRAVE.', 1],
          ['KAKEK BAPAK PASTI BANGGA.', 'YOUR GRANDFATHER WOULD BE PROUD.', 1],
          ['SEMOGA TIDAK MENYESAL.', 'HOPE YOU WILL NOT REGRET IT.', 0]] },
        c: { lines: [[X, 'KAMU YANG KASIH SAYA IDE ITU.', 'YOU GAVE ME THAT IDEA.']],
        choices: [
          ['BAPAK YANG BERANI MENJALANKANNYA.', 'YOU WERE BRAVE ENOUGH TO DO IT.', 2],
          ['SAMA-SAMA, PAK.', 'YOU ARE WELCOME.', 1],
          ['KEBETULAN SAJA.', 'JUST LUCK.', 0]] } },
      giftRound([X, 'INI, NAK. BENIH {BENIH} DARI SAWAH KAMI. ANGGAP SAJA TANDA TERIMA KASIH.', 'HERE. {BENIH} SEEDS FROM OUR FIELDS. A SMALL THANK YOU.'],
        [X, 'SAYA KE SAWAH DULU. BAYU MENUNGGU. INI, BENIH {BENIH} UNTUKMU.', 'OFF TO THE FIELDS. BAYU IS WAITING. HERE, SOME {BENIH} SEEDS FOR YOU.']),
    ],
    ends: {
      good: { lines: [[X, 'KALAU KAMU PANEN, BAWA SATU KE SAWAH. KITA BANDINGKAN PUNYA SIAPA LEBIH BAGUS.', 'WHEN YOU HARVEST, BRING ONE UP. WE WILL SEE WHOSE IS BETTER.']], end: 'good' },
      plain: { lines: [[X, 'YA SUDAH. SAYA SIMPAN SAJA UNTUK BAYU.', 'ALRIGHT. I WILL KEEP THEM FOR BAYU.']], end: 'plain' },
    },
  });

  const V4S = buildRounds('sd', {
    rounds: [
      { w: { lines: [[X, 'NAK, SAYA SUDAH TANDA TANGAN. SEBAGIAN SAWAH SUDAH BUKAN MILIK SAYA.', 'I SIGNED. PART OF THE FIELDS IS NO LONGER MINE.']],
        choices: [
          ['BAGAIMANA PERASAAN BAPAK?', 'HOW DO YOU FEEL?', 1],
          ['SEMOGA ITU YANG TERBAIK.', 'I HOPE IT IS FOR THE BEST.', 1],
          ['CEPAT SEKALI, PAK.', 'THAT WAS FAST.', 0]] } },
      { w: { lines: [[X, 'LEGA DAN SEDIH SEKALIGUS. TAPI SATU PETAK DI DEKAT KEBUNMU INI TETAP SAYA GARAP.', 'RELIEVED AND SAD AT ONCE. BUT I KEPT THE ONE PLOT NEAR YOUR GARDEN.']],
        choices: [
          ['JADI KITA TETAP TETANGGA.', 'SO WE ARE STILL NEIGHBORS.', 1],
          ['SATU PETAK JUGA SUDAH CUKUP.', 'ONE PLOT IS ENOUGH.', 1],
          ['PETAK YANG MANA?', 'WHICH ONE?', 0]] },
        c: { lines: [[X, 'KADANG SAYA MASIH BANGUN SUBUH, LALU LUPA SAWAHNYA SUDAH TIDAK ADA.', 'SOMETIMES I STILL WAKE AT DAWN AND FORGET THE FIELDS ARE GONE.']],
        choices: [
          ['MASIH ADA SATU PETAK, PAK.', 'THERE IS STILL ONE PLOT.', 2],
          ['PELAN-PELAN, PAK.', 'GIVE IT TIME.', 1],
          ['NANTI JUGA TERBIASA.', 'YOU WILL GET USED TO IT.', 0]] } },
      { w: { lines: [[X, 'BAYU PAKAI UANGNYA BUKA BENGKEL KECIL DI DESA. SEKARANG DIA PULANG TIAP HARI.', 'BAYU USED THE MONEY TO OPEN A SMALL WORKSHOP HERE. NOW HE COMES HOME EVERY DAY.']],
        choices: [
          ['ITU YANG BAPAK MAU, KAN?', 'THAT IS WHAT YOU WANTED, RIGHT?', 1],
          ['SYUKURLAH.', 'THANK GOODNESS.', 1],
          ['SAWAHNYA TETAP BERKURANG, PAK.', 'STILL, THE FIELDS ARE SMALLER.', -1]] },
        c: { lines: [[X, 'TAPI BAYU SEKARANG PULANG TIAP HARI. ITU YANG PENTING.', 'BUT BAYU COMES HOME EVERY DAY NOW. THAT IS WHAT MATTERS.']],
        choices: [
          ['ITU KABAR BAIK, PAK.', 'THAT IS GOOD NEWS.', 2],
          ['SYUKURLAH.', 'THANK GOODNESS.', 1],
          ['OH.', 'OH.', 0]] } },
      giftRound([X, 'INI, NAK. BENIH {BENIH} DARI PANEN TERAKHIR SAWAH BESAR SAYA. LEBIH BAIK KAMU TANAM.', 'HERE. {BENIH} SEEDS FROM MY LAST BIG HARVEST. BETTER YOU PLANT THEM.'],
        [X, 'SAYA KE PETAK SAYA DULU. INI, BENIH {BENIH} UNTUKMU.', 'OFF TO MY PLOT. HERE, SOME {BENIH} SEEDS FOR YOU.']),
    ],
    ends: {
      good: { lines: [[X, 'MULAI SEKARANG KITA TETANGGA KEBUN BETULAN. SAYA SAPA KAMU TIAP LEWAT.', 'FROM NOW ON WE ARE TRUE GARDEN NEIGHBORS. I WILL SAY HELLO WHENEVER I PASS.']], end: 'good' },
      plain: { lines: [[X, 'YA SUDAH. SAYA SIMPAN SAJA.', 'ALRIGHT. I WILL KEEP THEM.']], end: 'plain' },
    },
  });

  // ---------- obrolan singkat: 1 kalimat pembuka + 3 pilihan, tiap pilihan dijawab satu kalimat ----------
  // when(i): i = { empty, ready: [nama], growing: [nama], kinds, wx, ph, stage }
  const CHATS = [
    { when: i => i.ready.length > 0, line: ['WAH, {TANAMAN} KAMU SUDAH SIAP PETIK. JANGAN KELAMAAN, NANTI DIMAKAN BURUNG.', 'YOUR {TANAMAN} IS READY. DO NOT WAIT OR THE BIRDS WILL GET IT.'],
      ch: [['IYA, PAK. INI MAU DIPANEN.', 'YES, ABOUT TO HARVEST.', 'BAGUS. PANEN PAGI ITU PALING SEGAR.', 'GOOD. MORNING HARVESTS ARE THE FRESHEST.'],
        ['BURUNGNYA BANYAK, PAK?', 'LOTS OF BIRDS?', 'PIPIT. MEREKA LEBIH RAJIN DARI KITA.', 'SPARROWS. THEY ARE MORE DILIGENT THAN US.'],
        ['NANTI SAJA, PAK.', 'LATER.', 'YA SUDAH. JANGAN SAMPAI MENYESAL.', 'ALRIGHT. DO NOT REGRET IT.']] },
    { when: i => i.empty, line: ['LAHANMU KOSONG. TANAH KOSONG ITU SEPERTI PERUT LAPAR, NAK.', 'YOUR PLOT IS EMPTY. EMPTY SOIL IS LIKE A HUNGRY STOMACH.'],
      ch: [['SAYA BELUM BELI BENIH, PAK.', 'I HAVE NOT BOUGHT SEEDS YET.', 'TOKO BIBIT DI PASAR BESAR. BILANG SARDI YANG SURUH. HARGANYA TETAP SAMA, HEHE.', 'THE SEED SHOP AT THE BIG MARKET. SAY SARDI SENT YOU. SAME PRICE, HEH.'],
        ['MAU SAYA ISTIRAHATKAN DULU TANAHNYA.', 'I AM LETTING THE SOIL REST.', 'PINTAR. TANAH JUGA PERLU TIDUR.', 'SMART. SOIL NEEDS SLEEP TOO.'],
        ['NANTI, PAK.', 'LATER.', 'JANGAN KELAMAAN. RUMPUT LEBIH CEPAT DARI KITA.', 'NOT TOO LONG. WEEDS ARE FASTER THAN US.']] },
    { when: i => i.growing.length > 0, line: ['{TANAMAN} KAMU TUMBUH BAGUS. DAUNNYA HIJAU TUA, TANDA TANAHNYA SEHAT.', 'YOUR {TANAMAN} IS GROWING WELL. DARK GREEN LEAVES MEAN HEALTHY SOIL.'],
      ch: [['TERIMA KASIH, PAK.', 'THANK YOU.', 'TANAMAN ITU SENANG KALAU SERING DIJENGUK.', 'PLANTS LIKE BEING VISITED.'],
        ['ADA TIPS, PAK?', 'ANY TIPS?', 'JANGAN DISIRAM SIANG BOLONG. PAGI ATAU SORE SAJA.', 'DO NOT WATER AT HIGH NOON. MORNING OR EVENING ONLY.'],
        ['BIASA SAJA, PAK.', 'IT IS NOTHING SPECIAL.', 'JANGAN MERENDAH. TANAH TIDAK BISA DIBOHONGI.', 'DO NOT BE MODEST. SOIL CANNOT BE FOOLED.']] },
    { when: i => i.kinds >= 3, line: ['KEBUNMU RAMAI SEKARANG. ADA {TANAMAN}, MACAM-MACAM. SEPERTI PASAR KECIL.', 'YOUR GARDEN IS LIVELY NOW. {TANAMAN} AND MORE. LIKE A LITTLE MARKET.'],
      ch: [['SEMUA BUAT WARUNG, PAK.', 'ALL FOR THE SHOP.', 'PANTAS. KOKI YANG BAIK MENANAM SENDIRI.', 'OF COURSE. A GOOD COOK GROWS THEIR OWN.'],
        ['SAYA COBA-COBA SAJA.', 'JUST EXPERIMENTING.', 'BEGITU CARA BELAJAR BERTANI.', 'THAT IS HOW ONE LEARNS TO FARM.'],
        ['MERAWATNYA CAPEK, PAK.', 'IT IS TIRING TO TEND.', 'CAPEKNYA DIBAYAR WAKTU PANEN.', 'THE HARVEST PAYS YOU BACK.']] },
    { when: i => i.ready.length >= 6, line: ['BANYAK SEKALI YANG SIAP PANEN. FREEZER WARUNGMU CUKUP?', 'SO MUCH READY TO HARVEST. DOES YOUR FREEZER HAVE ROOM?'],
      ch: [['SEMOGA CUKUP, PAK.', 'I HOPE SO.', 'KALAU TIDAK MUAT, BIARKAN DI SINI DULU. TANAMAN BISA MENUNGGU.', 'IF IT DOES NOT FIT, LEAVE IT HERE. PLANTS CAN WAIT.'],
        ['NANTI SAYA MASAK BANYAK.', 'I WILL COOK A LOT.', 'WARUNGMU PASTI RAMAI.', 'YOUR SHOP MUST BE BUSY.'],
        ['ITU URUSAN SAYA, PAK.', 'THAT IS MY BUSINESS.', 'IYA, IYA. MAAF.', 'YES, YES. SORRY.']] },
    { when: i => i.wx === 'hujan' || i.wx === 'badai', line: ['HUJAN BEGINI TANAMAN SENANG, TAPI SAYA KEDINGINAN.', 'PLANTS LOVE THIS RAIN. I, HOWEVER, AM FREEZING.'],
      ch: [['BERTEDUH DI SAUNG, PAK.', 'SHELTER IN THE HUT.', 'NANTI. SAYA LIHAT DULU AIR DI SAWAH, JANGAN SAMPAI MELUAP.', 'LATER. I MUST CHECK THE FIELD WATER FIRST.'],
        ['UNTUNG SAYA TIDAK PERLU MENYIRAM.', 'AT LEAST I DO NOT NEED TO WATER.', 'HAHA, ITU BERKAHNYA HUJAN.', 'HA, THAT IS THE BLESSING OF RAIN.'],
        ['SAYA MAU CEPAT PULANG.', 'I WANT TO GO HOME.', 'IYA, JANGAN SAMPAI MASUK ANGIN.', 'YES, DO NOT CATCH A CHILL.']] },
    { when: i => i.wx === 'terik', line: ['PANAS BEGINI, KERBAU SAYA SAJA MALAS JALAN.', 'IN THIS HEAT EVEN MY BUFFALO REFUSES TO WALK.'],
      ch: [['KASIHAN KERBAUNYA.', 'POOR BUFFALO.', 'DIA BERENDAM DI KUBANGAN. LEBIH PINTAR DARI SAYA.', 'HE IS SOAKING IN THE MUD. SMARTER THAN ME.'],
        ['BAPAK JUGA ISTIRAHAT, YA.', 'YOU SHOULD REST TOO.', 'SETELAH SEGELAS TEH, SAYA ISTIRAHAT.', 'AFTER A GLASS OF TEA, I WILL.'],
        ['TANAH SAYA RETAK, PAK.', 'MY SOIL IS CRACKING.', 'SIRAM SORE HARI. TANAH YANG HAUS JANGAN DIKAGETKAN.', 'WATER IN THE EVENING. DO NOT SHOCK THIRSTY SOIL.']] },
    { when: i => i.wx === 'kabut' || i.wx === 'mendung', line: ['KABUT TURUN DARI GUNUNG. SEBENTAR LAGI SAWAH SAYA TIDAK KELIHATAN.', 'FOG IS ROLLING DOWN THE MOUNTAIN. SOON I CANNOT SEE MY FIELDS.'],
      ch: [['SEPERTI DI ATAS AWAN, PAK.', 'LIKE BEING ABOVE THE CLOUDS.', 'IYA. TAPI AWANNYA DINGIN.', 'YES. BUT A COLD ONE.'],
        ['HATI-HATI JALANNYA, PAK.', 'CAREFUL WALKING.', 'SAYA HAFAL PEMATANGNYA. MEREM PUN BISA.', 'I KNOW THE DIKES BY HEART. EYES CLOSED.'],
        ['SAYA PULANG SAJA.', 'I WILL GO HOME.', 'IYA. JANGAN TERSESAT DI KABUT.', 'YES. DO NOT GET LOST IN THE FOG.']] },
    { when: i => i.ph === 'pagi', line: ['PAGI, NAK. EMBUNNYA MASIH ADA. JAM SEGINI TANAH PALING RAMAH.', 'MORNING. THE DEW IS STILL HERE. THE SOIL IS FRIENDLIEST NOW.'],
      ch: [['PAGI, PAK. BAPAK SUDAH DARI SUBUH?', 'MORNING. OUT SINCE DAWN?', 'SEJAK AYAM BELUM BANGUN.', 'SINCE BEFORE THE ROOSTERS.'],
        ['UDARANYA SEGAR SEKALI.', 'THE AIR IS SO FRESH.', 'ITU HADIAH ORANG DESA.', 'THAT IS THE VILLAGE\'S GIFT.'],
        ['SAYA MASIH NGANTUK, PAK.', 'I AM STILL SLEEPY.', 'CUCI MUKA DI PARIT. LANGSUNG MELEK.', 'SPLASH YOUR FACE AT THE DITCH. INSTANTLY AWAKE.']] },
    { when: i => i.ph === 'sore' || i.ph === 'malam', line: ['SUDAH SORE. SEBENTAR LAGI KUNANG-KUNANG KELUAR DI SAWAH.', 'IT IS GETTING LATE. FIREFLIES WILL COME OUT OVER THE FIELDS SOON.'],
      ch: [['MASIH ADA KUNANG-KUNANG DI SINI?', 'THERE ARE STILL FIREFLIES?', 'MASIH. SELAMA SAWAHNYA MASIH ADA.', 'YES. AS LONG AS THE FIELDS REMAIN.'],
        ['PASTI CANTIK, PAK.', 'MUST BE LOVELY.', 'LIHAT SAJA DARI GERBANG NANTI.', 'WATCH FROM THE GATE LATER.'],
        ['SAYA HARUS PULANG, PAK.', 'I HAVE TO GO HOME.', 'IYA. BUS TERAKHIR JANGAN SAMPAI KETINGGALAN.', 'YES. DO NOT MISS THE LAST BUS.']] },
    { generic: true, when: () => true, line: ['TADI KERBAU SAYA HAMPIR MASUK KE LAHANMU. UNTUNG SAYA TARIK.', 'MY BUFFALO NEARLY WANDERED INTO YOUR PLOT. LUCKILY I PULLED HIM BACK.'],
      ch: [['TERIMA KASIH, PAK!', 'THANK YOU!', 'DIA SUKA DAUN KOL. HATI-HATI KALAU TANAM KOL.', 'HE LOVES CABBAGE LEAVES. CAREFUL IF YOU PLANT IT.'],
        ['NAMANYA SIAPA, PAK?', 'WHAT IS HIS NAME?', 'SI GEMBUL. SUDAH DUA BELAS TAHUN SAMA SAYA.', 'GEMBUL. TWELVE YEARS WITH ME.'],
        ['IKAT YANG KUAT, PAK.', 'TIE HIM UP TIGHTER.', 'IYA, IYA. DIA MEMANG NAKAL.', 'YES, YES. HE IS NAUGHTY.']] },
    { generic: true, when: () => true, line: ['NAK, KAMU TAHU KENAPA ORANG DESA MENANAM SAMBIL BERNYANYI?', 'DO YOU KNOW WHY VILLAGERS SING WHILE PLANTING?'],
      ch: [['SUPAYA TIDAK BOSAN?', 'SO THEY DO NOT GET BORED?', 'ITU JUGA. TAPI KATANYA TANAMAN IKUT DENGAR.', 'THAT TOO. BUT THEY SAY THE PLANTS LISTEN.'],
        ['TRADISI, PAK?', 'TRADITION?', 'TRADISI DAN DOA. BEDANYA TIPIS.', 'TRADITION AND PRAYER. A THIN LINE.'],
        ['SAYA TIDAK BISA NYANYI.', 'I CANNOT SING.', 'HAHA. TANAMAN TIDAK PILIH-PILIH.', 'HA. PLANTS ARE NOT PICKY.']] },
    { generic: true, when: () => true, line: ['HARGA PUPUK NAIK LAGI. UNTUNG SAYA PAKAI KOTORAN KERBAU.', 'FERTILIZER PRICES WENT UP AGAIN. LUCKY I USE BUFFALO DUNG.'],
      ch: [['HEMAT DAN ALAMI.', 'CHEAP AND NATURAL.', 'DAN BAUNYA GRATIS.', 'AND THE SMELL IS FREE.'],
        ['MANJUR, PAK?', 'DOES IT WORK?', 'LIHAT SAJA PADI SAYA.', 'JUST LOOK AT MY RICE.'],
        ['IH, BAU, PAK.', 'EW, SMELLY.', 'BAU ITU BAU REZEKI, NAK.', 'THAT IS THE SMELL OF A GOOD HARVEST.']] },
    { when: i => i.stage >= 2, line: ['BAYU KIRIM SALAM. KATANYA KAPAN-KAPAN MAU MAKAN DI WARUNGMU.', 'BAYU SAYS HELLO. HE WANTS TO EAT AT YOUR SHOP SOMEDAY.'],
      ch: [['SALAM BALIK, PAK. SAYA TUNGGU.', 'HELLO BACK. I WILL BE WAITING.', 'NANTI SAYA AJAK DIA NAIK BUS KE KOTA.', 'I WILL BRING HIM ON THE BUS SOMETIME.'],
        ['BAPAK IKUT JUGA, YA.', 'COME ALONG TOO.', 'HAHA, ORANG DESA KE KOTA, NANTI NYASAR.', 'HA, A VILLAGER IN TOWN WILL GET LOST.'],
        ['BOLEH.', 'SURE.', 'IYA.', 'ALRIGHT.']] },
  ];
  const chatTalk = k => {
    const c = CHATS[k], T = { c: { lines: [Object.assign(L2(c.line[0], c.line[1]), { sp: 0 })], choices: c.ch.map((x, j) => ({ t: L2(x[0], x[1]), mood: 0, next: 'r' + j })) } };
    c.ch.forEach((x, j) => { T['r' + j] = { lines: [Object.assign(L2(x[2], x[3]), { sp: 0 })], end: 'chat' }; });
    return T;
  };

  window.SARDI_TALKS = { V1, V2, V3, V4K, V4S, chats: CHATS.map((c, k) => chatTalk(k)) }; // untuk pengujian
  // Kalimat pembuka kunjungan cerita: membaca kebun saat itu.
  function openingLine(i) {
    if (i.ready.length) return L2('{TANAMAN} KAMU SUDAH SIAP PETIK, LHO. PERMISI, NAK.', 'YOUR {TANAMAN} IS READY TO PICK. EXCUSE ME.');
    if (i.growing.length) return L2('PERMISI, NAK. {TANAMAN} KAMU TUMBUH SUBUR, YA.', 'EXCUSE ME. YOUR {TANAMAN} IS DOING WELL.');
    if (i.wx === 'hujan' || i.wx === 'badai') return L2('PERMISI, NAK. HUJAN-HUJAN BEGINI MASIH KE KEBUN?', 'EXCUSE ME. STILL GARDENING IN THIS RAIN?');
    return L2('PERMISI, NAK. LAHANMU MASIH KOSONG, YA. SAYANG, TANAHNYA BAGUS.', 'EXCUSE ME. YOUR PLOT IS STILL EMPTY. SHAME, THE SOIL IS GOOD.');
  }

  // ---------- tokoh di kebun ----------
  window.createSardi = function (shop, farmInfo) {
    const talk = createAreaTalk({ look: SARDI_LOOK, side: 'right' });
    const SPR = { cx: 480, y: 272, scale: 1.25 };
    const HIT = { x: 446, y: 292, w: 68, h: 68 };
    let here = false, hereLot = 0, kind = null, chatIdx = -1, fade = 0, t = 0, leaving = false, sprite = null, tmp = null, mouse = [0, 0], tagT = 0;
    const W = () => shop.worldState();
    const st = () => { const w = W(); if (!w.sardi) w.sardi = { stage: 0, next: 0 }; return w.sardi; };
    const phase = () => { const m = World.minute; return m < 300 ? 'larut' : m < 630 ? 'pagi' : m < 900 ? 'siang' : m < 1080 ? 'sore' : m < 1320 ? 'malam' : 'larut'; };
    const weather = () => { const f = World.fx; return f.storm > 0.5 ? 'badai' : f.rain > 0.2 ? 'hujan' : f.heat > 0.5 ? 'terik' : f.fog > 0.5 ? 'kabut' : f.cloud > 0.7 ? 'mendung' : 'cerah'; };
    const cropName = id => { const sd = SEEDS.find(q => q.id === id); return sd ? tr(sd.name) : ''; };
    function info() {
      const f = farmInfo(), r = st();
      return { empty: f.planted.length === 0, ready: f.ready, growing: f.growing, kinds: new Set(f.planted).size, wx: weather(), ph: phase(), stage: r.stage };
    }
    let fillWord = '', giftWord = '';
    const fill = s => s.split('{TANAMAN}').join(fillWord).split('{BENIH}').join(giftWord);
    const storyOk = () => { const r = st(); return !r.failed && r.stage < 4 && World.day >= (r.next || 0); };

    function pickChat() {
      const r = st(), i = info(), used = r.chats || (r.chats = []);
      const ok = CHATS.map((c, k) => k).filter(k => CHATS[k].when(i));
      let free = ok.filter(k => !used.includes(k));
      if (!free.length) { r.chats = used.slice(-Math.floor(ok.length / 2)); free = ok.filter(k => !r.chats.includes(k)); }
      if (!free.length) free = ok;
      // obrolan yang membaca kebun/cuaca lebih disukai daripada yang umum
      const special = free.filter(k => !CHATS[k].generic);
      const pool = special.length && Math.random() < 0.7 ? special : free;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    return {
      // Dipanggil saat masuk kebun: hari ini Pak Sardi ada atau tidak (sekali diundi per hari).
      arrive(lot) {
        const r = st(), day = World.day;
        here = false; leaving = false; fade = 0; talk.close();
        if (r.failed) return;
        if (EVENT_TEST) { here = true; }
        else {
          if (r.dayDone === day) return;
          if (r.rolled !== day) { r.rolled = day; r.here = storyOk() ? Math.random() < (r.stage === 0 ? 0.8 : 0.55) : r.stage >= 1 && Math.random() < 0.3; }
          here = !!r.here;
        }
        if (!here) return;
        hereLot = lot;
        kind = storyOk() ? 'story' : r.stage >= 1 ? 'chat' : null;
        if (!kind) { here = false; return; }
      },
      talking: () => talk.active(),
      present: lot => here && lot === hereLot,
      hit(x, y, lot) { return here && !leaving && lot === hereLot && !talk.active() && inRect(HIT, x, y); },
      clickable(x, y, lot) { return talk.active() ? talk.clickable(x, y) : this.hit(x, y, lot); },
      move(x, y) { mouse = [x, y]; talk.move(x, y); },
      down(x, y, lot) {
        if (talk.active()) { talk.down(x, y); return true; }
        if (!this.hit(x, y, lot)) return false;
        const r = st(), i = info(), plants = [...i.ready, ...i.growing];
        fillWord = cropName(plants[Math.floor(Math.random() * plants.length)] || 'chili');
        sfx('uiOpen');
        if (kind === 'story') {
          let T = [V1, V2, V3, r.advice === 'sell' ? V4S : V4K][r.stage];
          const gift = r.stage === 3 ? SEEDS[Math.floor(Math.random() * SEEDS.length)] : null;
          giftWord = gift ? cropName(gift.id) : '';
          T = Object.assign({}, T, { intro: { lines: [Object.assign(openingLine(i), { sp: 0 })], next: () => 'start' } });
          talk.open(T, 'intro', {
            name: () => pick2('PAK SARDI - PETANI', 'MR. SARDI - FARMER'), picks: 5, fill,
            onEnd: end => {
              const day = World.day; r.dayDone = day; leaving = true;
              let tag = null;
              if (end === 'bad') { r.failed = true; tag = 'PAK SARDI TIDAK AKAN MENYAPA LAGI'; }
              else if (end === 'soso' && r.stage < 3) { r.next = day + 3 + Math.floor(Math.random() * 6); }
              else {
                if (end === 'keep' || end === 'sell') r.advice = end;
                if (r.stage === 3 && end === 'good' && gift) { const got = shop.giveSeed(gift.id, 3); if (got) tag = 'DAPAT ' + got + ' KANTONG BENIH ' + gift.name + ' DARI PAK SARDI'; }
                r.stage++; r.next = day + 3 + Math.floor(Math.random() * 6);
              }
              shop.saveNow();
              if (tag) { tagT = 3.2; this._tag = tag; }
            },
          });
        } else {
          chatIdx = pickChat();
          const used = r.chats || (r.chats = []); used.push(chatIdx);
          talk.open(chatTalk(chatIdx), 'c', {
            name: () => pick2('PAK SARDI - PETANI', 'MR. SARDI - FARMER'), picks: 1, fill,
            onEnd: () => { r.dayDone = World.day; leaving = true; shop.saveNow(); },
          });
        }
        return true;
      },
      update(dt) {
        t += dt; tagT = Math.max(0, tagT - dt); talk.update(dt);
        if (here && !leaving) fade = Math.min(1, fade + dt * 2.5);
        if (leaving) { fade -= dt * 1.2; if (fade <= 0) { fade = 0; here = false; leaving = false; } }
      },
      drawFigure(g, lot, sliding) {
        if (!here || sliding || lot !== hereLot || fade <= 0) return;
        if (!sprite) { sprite = npcSprite(SARDI_LOOK); tmp = document.createElement('canvas'); tmp.width = 200; tmp.height = 230; }
        const q = tmp.getContext('2d'), w = Math.round(CHAR_W * SPR.scale), h = Math.round(CHAR_H * SPR.scale);
        q.clearRect(0, 0, 200, 230); q.imageSmoothingEnabled = false;
        q.drawImage(sprite, 0, 0, w, h);
        // ikut gelap-terang hari
        const dark = World.dark || 0;
        if (dark > 0.02) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = Math.min(0.62, dark * 0.62); q.fillStyle = '#10131f'; q.fillRect(0, 0, 200, 230); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
        const bob = Math.round(Math.sin(t * 1.6) * 1), x = SPR.cx - w / 2, y = SPR.y + bob + Math.round((1 - fade) * 18);
        g.globalAlpha = fade; g.drawImage(tmp, Math.round(x), Math.round(y)); g.globalAlpha = 1;
        if (!talk.active() && !leaving) {
          // tanda "..." di atas kepala
          const bx = SPR.cx - 12, by = SPR.y + 4 + Math.round(Math.sin(t * 3) * 1.5), hot = inRect(HIT, mouse[0], mouse[1]);
          px(g, bx - 1, by - 1, 26, 13, '#2c1d1b'); px(g, bx, by, 24, 11, hot ? '#ffe9a8' : '#fbf3e1');
          px(g, bx + 9, by + 11, 6, 1, hot ? '#ffe9a8' : '#fbf3e1'); px(g, bx + 10, by + 12, 4, 1, hot ? '#ffe9a8' : '#fbf3e1'); px(g, bx + 11, by + 13, 2, 1, '#2c1d1b');
          for (let k = 0; k < 3; k++) { const on = Math.floor(t * 3) % 3 >= k; px(g, bx + 5 + k * 6, by + 5, 2, 2, on ? '#3a2822' : '#b8a888'); }
          if (hot) { const label = 'PAK SARDI', tw = textW(label) + 10; px(g, SPR.cx - tw / 2, by - 15, tw, 11, '#1c1519'); txtC(g, label, SPR.cx, by - 12, '#ffe9bd'); }
        }
      },
      drawTalk(g) {
        talk.draw(g);
        if (tagT > 0 && this._tag) { const s = tr(this._tag), nw = textW(s) + 16; g.globalAlpha = Math.min(1, tagT * 2); px(g, 320 - nw / 2, 336, nw, 15, '#1c1519'); txtC(g, this._tag, 320, 341, '#ffe9bd'); g.globalAlpha = 1; }
      },
      // untuk pengujian
      debug: () => ({ here, hereLot, kind, talk: talk.state(), st: st() }),
    };
  };
}

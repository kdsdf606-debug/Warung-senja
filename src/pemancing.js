// PAK YUSUF ("PAK DIAM"): pemancing pendiam di ujung dermaga Pelabuhan Ikan. Obrolan di luar warung (mode mancing).
// Muncul LANGSUNG saat kamu tiba di ujung dermaga (kalau hari itu dia ada): duduk di sisi kiri dermaga dengan joran bambu,
// senarnya turun ke pelampung yang mengapung di air. Tidak datang saat badai. Ketuk dia (saat kamu tidak sedang memancing) untuk mengobrol.
//  - Cerita 4 kunjungan, bicaranya bertambah pelan-pelan: diam total -> beberapa kata -> bercerita (mantan masinis kapal barang,
//    anak-anak yang jauh) -> anaknya datang, dan dia membagi rahasia memancing (sesuai aturan mancing yang sebenarnya).
//    Akhir buruk = dia pindah ke ujung lain dan tidak pernah menyapa lagi.
//  - Bereaksi ke tangkapanmu (gelembung kecil): ikan besar / sedang / kecil, ikan lepas, terlambat mengetuk.
//    Sebelum akrab cuma "HM." atau mengangguk.
//  - Setelah kenal: obrolan singkat acak yang membaca cuaca, jam, hasil mancingmu, dan freezer.
// Kemunculan acak (diundi sekali per hari), jarak antar kunjungan cerita 3-8 hari. MODE UJI (EVENT_TEST): selalu ada.
// Data: world.yusuf = { stage 0-4, next, failed, rolled, here, dayDone, chats }.

const YUSUF_LOOK = { seed: 990061, skin: 4, hairColor: 4, hair: 0, clothes: 4, clothColor: 2, eyes: 3, nose: 2, mouth: 1, face: 2, extra: 6, scarf: 2 };

{
  const X = 0;
  const V1 = buildRounds('ys', {
    rounds: [
      { w: { lines: [[X, '...', '...']],
        choices: [
          ['SORE, PAK. DAPAT BANYAK?', 'HELLO. CATCHING MUCH?', 1],
          ['BOLEH SAYA MANCING DI SEBELAH, PAK?', 'MAY I FISH NEXT TO YOU?', 1],
          ['PAK? HALO?', 'SIR? HELLO?', 0]] } },
      { w: { lines: [[X, '(DIA MENGANGKAT EMBERNYA. ISINYA DUA EKOR IKAN KECIL.)', '(HE LIFTS HIS BUCKET. TWO SMALL FISH INSIDE.)']],
        choices: [
          ['LUMAYAN, PAK.', 'NOT BAD.', 1],
          ['MASIH SEPI, YA.', 'STILL SLOW, HUH.', 1],
          ['CUMA DUA?', 'ONLY TWO?', -1]] },
        c: { lines: [[X, 'HM.', 'HM.']],
        choices: [
          ['MAAF MENGGANGGU, PAK.', 'SORRY TO BOTHER YOU.', 2],
          ['SAYA DIAM SAJA, YA.', 'I WILL KEEP QUIET.', 1],
          ['BAPAK TIDAK BISA BICARA?', 'CAN YOU NOT SPEAK?', -1]] } },
      { w: { lines: [[X, '(DIA MENUNJUK LAUT DI KEJAUHAN, LALU MENGANGGUK PELAN.)', '(HE POINTS FAR OUT TO SEA, THEN NODS SLOWLY.)']],
        choices: [
          ['TERIMA KASIH, PAK.', 'THANK YOU.', 1, 'good'],
          ['DI SANA BANYAK IKAN?', 'LOTS OF FISH OUT THERE?', 1, 'good'],
          ['BAPAK INI ANEH.', 'YOU ARE STRANGE.', -1, 'bad']] },
        c: { lines: [[X, '...', '...']],
        choices: [
          ['SELAMAT MANCING, PAK.', 'HAPPY FISHING.', 1, 'good'],
          ['YA SUDAH.', 'OKAY THEN.', 0, 'soso'],
          ['TERSERAH.', 'WHATEVER.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[X, '(DIA TERSENYUM TIPIS, LALU KEMBALI MENATAP PELAMPUNGNYA.)', '(A FAINT SMILE, THEN HIS EYES RETURN TO HIS FLOAT.)']], end: 'good' },
      soso: { lines: [[X, '(DIA TIDAK MENJAWAB.)', '(HE DOES NOT ANSWER.)']], end: 'soso' },
      bad: { lines: [[X, '(DIA MENGGULUNG SENARNYA DAN PINDAH KE UJUNG LAIN.)', '(HE REELS IN AND MOVES TO THE OTHER END.)']], end: 'bad' },
    },
  });

  const V2 = buildRounds('ys', {
    rounds: [
      { w: { lines: [[X, 'SORE.', 'EVENING.']],
        choices: [
          ['SORE, PAK! AKHIRNYA BAPAK BICARA.', 'EVENING! YOU FINALLY SPOKE.', 1],
          ['SORE, PAK.', 'EVENING.', 1],
          ['WAH, BISA BICARA.', 'OH, YOU CAN TALK.', -1]] } },
      { w: { lines: [[X, 'KAMU SERING LEMPAR TERLALU DEKAT. IKAN BESAR TIDAK SUKA DEKAT DERMAGA.', 'YOU OFTEN CAST TOO CLOSE. BIG FISH AVOID THE PIER.']],
        choices: [
          ['JADI HARUS LEMPAR JAUH?', 'SO I SHOULD CAST FAR?', 1],
          ['TERIMA KASIH TIPSNYA, PAK.', 'THANKS FOR THE TIP.', 1],
          ['SAYA SUDAH TAHU.', 'I KNOW.', -1]] },
        c: { lines: [[X, '...BERISIK.', '...TOO NOISY.']],
        choices: [
          ['MAAF, PAK. SAYA PELANKAN.', 'SORRY. I WILL BE QUIETER.', 2],
          ['IKANNYA TAKUT, YA?', 'SCARING THE FISH?', 1],
          ['INI TEMPAT UMUM.', 'THIS IS A PUBLIC PLACE.', -1]] } },
      { w: { lines: [[X, 'JAUH. TAPI SABAR. YANG BESAR LAMA DATANGNYA.', 'FAR. BUT BE PATIENT. THE BIG ONES TAKE TIME.']],
        choices: [
          ['SEPERTI HIDUP, YA, PAK.', 'LIKE LIFE, HUH.', 1],
          ['BAPAK SUDAH LAMA MANCING DI SINI?', 'HAVE YOU FISHED HERE LONG?', 1],
          ['SAYA TIDAK SABARAN.', 'I AM NOT PATIENT.', 0]] },
        c: { lines: [[X, 'HM.', 'HM.']],
        choices: [
          ['NAMA BAPAK SIAPA?', 'WHAT IS YOUR NAME?', 2],
          ['YA SUDAH.', 'ALRIGHT.', 0],
          ['BAPAK TIDAK RAMAH.', 'YOU ARE NOT FRIENDLY.', -1]] } },
      { w: { lines: [[X, 'YUSUF. ORANG SINI PANGGIL SAYA PAK DIAM. TIDAK APA. ITU BENAR.', 'YUSUF. PEOPLE HERE CALL ME MR. QUIET. THAT IS FINE. IT IS TRUE.']],
        choices: [
          ['SENANG KENAL, PAK YUSUF.', 'NICE TO MEET YOU, MR. YUSUF.', 1, 'good'],
          ['PAK DIAM. COCOK JUGA.', 'MR. QUIET. IT SUITS YOU.', 0, 'good'],
          ['PANTAS.', 'MAKES SENSE.', -1, 'soso']] },
        c: { lines: [[X, 'SUDAH. MANCING SAJA.', 'ENOUGH. JUST FISH.']],
        choices: [
          ['BAIK, PAK.', 'OKAY.', 1, 'good'],
          ['IYA.', 'SURE.', 0, 'soso'],
          ['GALAK SEKALI.', 'SO GRUMPY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[X, '(DIA MENGANGGUK. KALI INI LEBIH LAMA.)', '(HE NODS. LONGER THIS TIME.)']], end: 'good' },
      soso: { lines: [[X, '...', '...']], end: 'soso' },
      bad: { lines: [[X, '(DIA BERBALIK MEMUNGGUNGIMU.)', '(HE TURNS HIS BACK TO YOU.)']], end: 'bad' },
    },
  });

  const V3 = buildRounds('ys', {
    rounds: [
      { w: { lines: [[X, 'TIGA PULUH TAHUN SAYA DI KAPAL BARANG. MASINIS. JARANG SEKALI DI DARAT.', 'THIRTY YEARS ON CARGO SHIPS. AN ENGINEER. RARELY ON LAND.']],
        choices: [
          ['PANTAS BAPAK AKRAB DENGAN LAUT.', 'NO WONDER THE SEA FEELS LIKE HOME TO YOU.', 1],
          ['KE MANA SAJA, PAK?', 'WHERE DID YOU GO?', 1],
          ['PASTI GAJINYA BESAR.', 'MUST HAVE PAID WELL.', 0]] } },
      { w: { lines: [[X, 'SEMUA PELABUHAN BESAR. TAPI TIAP BERANGKAT, SAYA MELAMBAI DARI DERMAGA INI.', 'EVERY BIG PORT. BUT EACH TIME I LEFT, I WAVED FROM THIS VERY PIER.']],
        choices: [
          ['MELAMBAI KE SIAPA, PAK?', 'WAVING TO WHOM?', 1],
          ['TEMPAT INI PENUH KENANGAN, YA.', 'THIS PLACE HOLDS MEMORIES.', 1],
          ['ROMANTIS JUGA.', 'KIND OF ROMANTIC.', 0]] },
        c: { lines: [[X, 'KAMU TIDAK PERLU MENEMANI ORANG TUA BEGINI.', 'YOU DO NOT HAVE TO KEEP AN OLD MAN COMPANY.']],
        choices: [
          ['SAYA MAU, PAK.', 'I WANT TO.', 2],
          ['SEBENTAR SAJA.', 'JUST FOR A BIT.', 1],
          ['MEMANG TIDAK.', 'I KNOW.', -1]] } },
      { w: { lines: [[X, 'KE ANAK-ANAK SAYA. DUA. MEREKA BESAR TANPA SAYA.', 'TO MY CHILDREN. TWO OF THEM. THEY GREW UP WITHOUT ME.']],
        choices: [
          ['PASTI BERAT, PAK.', 'THAT MUST BE HARD.', 1],
          ['BAPAK BEKERJA UNTUK MEREKA.', 'YOU WORKED FOR THEM.', 1],
          ['SEKARANG MEREKA DI MANA?', 'WHERE ARE THEY NOW?', 1]] },
        c: { lines: [[X, 'TANGKAPANMU SUDAH LUMAYAN. KAMU BELAJAR CEPAT.', 'YOUR CATCHES ARE NOT BAD NOW. YOU LEARN FAST.']],
        choices: [
          ['BERKAT TIPS BAPAK.', 'THANKS TO YOUR TIP.', 2],
          ['TERIMA KASIH.', 'THANKS.', 1],
          ['KEBETULAN.', 'LUCK.', 0]] } },
      { w: { lines: [[X, 'SEKARANG MEREKA JAUH DAN JARANG MENELEPON. DULU SAYA JUGA JARANG PULANG. ADIL.', 'NOW THEY LIVE FAR AWAY AND RARELY CALL. I RARELY CAME HOME EITHER. FAIR.']],
        choices: [
          ['BELUM TERLAMBAT, PAK.', 'IT IS NOT TOO LATE.', 1],
          ['BAPAK RINDU MEREKA?', 'DO YOU MISS THEM?', 1],
          ['MEMANG ADIL.', 'IT IS FAIR.', -1]] },
        c: { lines: [[X, 'SUDAHLAH. ITU CERITA LAMA.', 'NEVER MIND. OLD STORY.']],
        choices: [
          ['SAYA MAU DENGAR, PAK.', 'I WANT TO HEAR IT.', 2],
          ['BAIK, PAK.', 'OKAY.', 0],
          ['IYA.', 'SURE.', -1]] } },
      { w: { lines: [[X, 'ANAK PEREMPUAN SAYA MAU DATANG. PERTAMA KALI DALAM LIMA TAHUN.', 'MY DAUGHTER IS COMING TO VISIT. FIRST TIME IN FIVE YEARS.'], [X, 'SAYA TIDAK TAHU HARUS BILANG APA.', 'I DO NOT KNOW WHAT TO SAY TO HER.']],
        choices: [
          ['AJAK DIA MANCING DI SINI, PAK.', 'BRING HER FISHING HERE.', 1, 'good'],
          ['BILANG SAJA BAPAK RINDU.', 'JUST TELL HER YOU MISSED HER.', 1, 'good'],
          ['NANTI JUGA TAHU SENDIRI.', 'YOU WILL FIGURE IT OUT.', 0, 'soso']] },
        c: { lines: [[X, 'SAYA MANCING DULU.', 'I WILL FISH NOW.']],
        choices: [
          ['SEMOGA DAPAT YANG BESAR, PAK.', 'HOPE YOU CATCH A BIG ONE.', 1, 'good'],
          ['IYA.', 'OKAY.', 0, 'soso'],
          ['TERSERAH.', 'WHATEVER.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[X, '...IYA. MUNGKIN BEGITU. TERIMA KASIH, NAK.', '...YES. MAYBE. THANK YOU.']], end: 'good' },
      soso: { lines: [[X, 'HM. MUNGKIN.', 'HM. MAYBE.']], end: 'soso' },
      bad: { lines: [[X, '(DIA DIAM. DIAM YANG LAIN DARI BIASANYA.)', '(HE GOES QUIET. A DIFFERENT KIND OF QUIET.)']], end: 'bad' },
    },
  });

  const V4 = buildRounds('ys', {
    rounds: [
      { w: { lines: [[X, 'NAK! KEMARIN ANAK SAYA DATANG. KAMI MANCING DI SINI BERDUA.', 'YESTERDAY MY DAUGHTER CAME. WE FISHED HERE TOGETHER.']],
        choices: [
          ['WAH, SENANG DENGARNYA, PAK!', 'SO GOOD TO HEAR!', 1],
          ['DAPAT IKAN?', 'DID YOU CATCH ANYTHING?', 1],
          ['AKHIRNYA, PAK.', 'FINALLY.', 1]] } },
      { w: { lines: [[X, 'DAPAT SATU. KECIL. DIA TERTAWA SAMPAI MENANGIS.', 'ONE. A SMALL ONE. SHE LAUGHED UNTIL SHE CRIED.']],
        choices: [
          ['ITU TANGKAPAN TERBAIK BAPAK.', 'THAT IS YOUR BEST CATCH.', 1],
          ['BAPAK IKUT TERTAWA?', 'DID YOU LAUGH TOO?', 1],
          ['CUMA SATU?', 'JUST ONE?', -1]] },
        c: { lines: [[X, 'KAMU BENAR. SAYA BILANG SAYA RINDU.', 'YOU WERE RIGHT. I TOLD HER I MISSED HER.']],
        choices: [
          ['DAN DIA?', 'AND HER?', 2],
          ['SYUKURLAH.', 'I AM GLAD.', 1],
          ['BAGUS.', 'GOOD.', 0]] } },
      { w: { lines: [[X, 'DIA BILANG DIA JUGA. LIMA TAHUN KAMI SAMA-SAMA MENUNGGU YANG LAIN MENELEPON DULUAN.', 'SHE SAID SHE DID TOO. FIVE YEARS, EACH WAITING FOR THE OTHER TO CALL.']],
        choices: [
          ['GENGSI MEMANG MAHAL, PAK.', 'PRIDE COSTS A LOT.', 1],
          ['YANG PENTING SEKARANG.', 'WHAT MATTERS IS NOW.', 1],
          ['LUCU JUGA.', 'KIND OF FUNNY.', 0]] },
        c: { lines: [[X, 'DIA AKAN DATANG TIAP BULAN SEKARANG.', 'SHE WILL VISIT EVERY MONTH NOW.']],
        choices: [
          ['ITU KABAR TERBAIK, PAK.', 'THE BEST NEWS.', 2],
          ['BAGUS SEKALI.', 'WONDERFUL.', 1],
          ['OH.', 'OH.', 0]] } },
      { w: { lines: [[X, 'SATU RAHASIA UNTUK TEMAN MANCING SAYA.', 'ONE SECRET FOR MY FISHING FRIEND.'], [X, 'LEMPAR JAUH. IKAN BESAR TINGGAL DI SANA. TAPI DATANGNYA LAMA, DAN TARIKANNYA LEBIH SUSAH.', 'CAST FAR. THE BIG FISH LIVE OUT THERE. BUT THEY COME SLOWLY AND FIGHT HARDER.']],
        choices: [
          ['TERIMA KASIH, PAK YUSUF.', 'THANK YOU, MR. YUSUF.', 1, 'good'],
          ['TEMAN MANCING? SAYA TERHARU.', 'FISHING FRIEND? I AM TOUCHED.', 1, 'good'],
          ['ITU SAJA RAHASIANYA?', 'THAT IS THE SECRET?', -1, 'plain']] },
        c: { lines: [[X, 'SUDAH. MANCING LAGI.', 'ENOUGH. BACK TO FISHING.']],
        choices: [
          ['AYO, PAK.', 'LET US FISH.', 1, 'good'],
          ['IYA.', 'OKAY.', 0, 'good'],
          ['HMM.', 'HMM.', -1, 'plain']] } },
    ],
    ends: {
      good: { lines: [[X, 'ORANG SINI BOLEH PANGGIL SAYA PAK DIAM. TAPI KAMU PANGGIL SAJA PAK YUSUF.', 'FOLKS CAN CALL ME MR. QUIET. BUT YOU CALL ME YUSUF.']], end: 'good' },
      plain: { lines: [[X, 'HM. MEMANG CUMA ITU. LAUT ITU SEDERHANA.', 'HM. THAT IS ALL. THE SEA IS SIMPLE.']], end: 'plain' },
    },
  });

  // ---------- obrolan singkat setelah kenal (stage >= 2) ----------
  // i = { caught, big, lost, wx, ph, full, stage }
  const CHATS = [
    { when: i => i.big > 0, line: ['IKAN BESAR TADI. TARIKANMU SUDAH BAGUS.', 'THAT BIG ONE EARLIER. YOUR PULL IS GOOD NOW.'],
      ch: [['BERKAT BAPAK.', 'THANKS TO YOU.', 'BERKAT SABARMU.', 'THANKS TO YOUR PATIENCE.'],
        ['TANGAN SAYA PEGAL, PAK.', 'MY ARMS ACHE.', 'ITU TANDA IKANNYA JUJUR.', 'THAT MEANS THE FISH WAS HONEST.'],
        ['KEBETULAN SAJA.', 'JUST LUCK.', 'LAUT TIDAK KENAL KEBETULAN.', 'THE SEA DOES NOT KNOW LUCK.']] },
    { when: i => i.lost > 0, line: ['TADI ADA YANG LEPAS. JANGAN BURU-BURU MENGETUK.', 'ONE GOT AWAY. DO NOT TAP TOO EAGERLY.'],
      ch: [['SUSAH, PAK.', 'IT IS HARD.', 'KETUK SAAT TANDANYA DI TENGAH. JANGAN SEBELUM.', 'TAP WHEN THE MARK IS CENTERED. NOT BEFORE.'],
        ['IKANNYA KUAT.', 'THE FISH WAS STRONG.', 'YANG KUAT ITU YANG ENAK DIMASAK.', 'THE STRONG ONES COOK BEST.'],
        ['SAYA SEBAL.', 'I AM ANNOYED.', 'SEBAL ITU UMPAN YANG BURUK.', 'ANNOYANCE MAKES BAD BAIT.']] },
    { when: i => i.caught === 0, line: ['BELUM DAPAT? LAUT JUGA PUNYA SUASANA HATI.', 'NOTHING YET? THE SEA HAS MOODS TOO.'],
      ch: [['KAPAN IKANNYA DATANG, PAK?', 'WHEN WILL THE FISH COME?', 'KADANG CEPAT, KADANG LAMA. ITU LAUT.', 'SOMETIMES FAST, SOMETIMES SLOW. THAT IS THE SEA.'],
        ['SAYA COBA LEMPAR JAUH.', 'I WILL CAST FAR.', 'JAUH ITU LAMA, TAPI BESAR.', 'FAR MEANS SLOW, BUT BIG.'],
        ['SAYA PULANG SAJA.', 'I WILL JUST GO HOME.', 'PULANG KOSONG JUGA PELAJARAN.', 'GOING HOME EMPTY IS A LESSON TOO.']] },
    { when: i => i.full, line: ['TIDAK ADA TEMPAT LAGI? JANGAN SERAKAH. LAUT MENYIMPAN UNTUK BESOK.', 'NO MORE ROOM? DO NOT BE GREEDY. THE SEA KEEPS SOME FOR TOMORROW.'],
      ch: [['IYA, PAK. SAYA PULANG MASAK.', 'YES. I WILL GO COOK.', 'BAGUS. IKAN PALING ENAK DIMASAK HARI INI JUGA.', 'GOOD. FISH IS BEST COOKED THE SAME DAY.'],
        ['SAYANG SEKALI.', 'WHAT A SHAME.', 'BESOK LAUT MASIH DI SINI.', 'THE SEA WILL BE HERE TOMORROW.'],
        ['SAYA MAU TERUS MANCING.', 'I WANT TO KEEP FISHING.', 'HM. TIDAK ADA TEMPAT, TIDAK ADA IKAN.', 'HM. NO ROOM, NO FISH.']] },
    { when: i => i.wx === 'hujan', line: ['HUJAN. ORANG-ORANG PULANG, LAUT JADI MILIK KITA.', 'RAIN. EVERYONE GOES HOME, THE SEA IS OURS.'],
      ch: [['BAPAK TIDAK KEDINGINAN?', 'ARE YOU NOT COLD?', 'DI KAPAL DULU LEBIH DINGIN.', 'IT WAS COLDER ON THE SHIPS.'],
        ['SUARA HUJAN DI LAUT ENAK, YA.', 'RAIN ON THE SEA SOUNDS NICE.', 'SEPERTI RIBUAN JARUM KECIL.', 'LIKE A THOUSAND TINY NEEDLES.'],
        ['SAYA BASAH, PAK.', 'I AM SOAKED.', 'IKAN JUGA BASAH. KITA SERAGAM.', 'THE FISH ARE WET TOO. WE MATCH.']] },
    { when: i => i.wx === 'terik', line: ['PANAS. TOPIMU MANA?', 'HOT. WHERE IS YOUR HAT?'],
      ch: [['LUPA, PAK.', 'FORGOT IT.', 'LAIN KALI JANGAN. MATAHARI LAUT ITU DUA KALI LIPAT.', 'DO NOT FORGET. THE SUN HITS TWICE AS HARD AT SEA.'],
        ['BAPAK TIDAK KEPANASAN?', 'ARE YOU NOT HOT?', 'KULIT SAYA SUDAH JADI KULIT KAPAL.', 'MY SKIN IS SHIP HULL NOW.'],
        ['TIDAK APA, PAK.', 'I AM FINE.', 'HM. NANTI KAMU TAHU.', 'HM. YOU WILL SEE.']] },
    { when: i => i.ph === 'malam' || i.ph === 'larut', line: ['LIHAT MERCUSUAR ITU. TIAP MALAM DIA MENGHITUNG KAPAL YANG PULANG.', 'SEE THAT LIGHTHOUSE. EVERY NIGHT IT COUNTS THE SHIPS COMING HOME.'],
      ch: [['DULU BAPAK JUGA DIHITUNG?', 'DID IT COUNT YOU TOO?', 'SETIAP KALI. TIDAK PERNAH LUPA.', 'EVERY TIME. IT NEVER FORGOT.'],
        ['INDAH SEKALI.', 'BEAUTIFUL.', 'PALING INDAH DILIHAT DARI LAUT.', 'MOST BEAUTIFUL SEEN FROM THE SEA.'],
        ['SUDAH MALAM, PAK.', 'IT IS LATE.', 'MALAM ITU WAKTUNYA ORANG TUA BERCERITA.', 'NIGHT IS WHEN OLD MEN TELL STORIES.']] },
    { when: i => i.ph === 'pagi', line: ['PAGI. PERAHU NELAYAN BARU PULANG MELAUT.', 'MORNING. THE FISHING BOATS JUST CAME HOME.'],
      ch: [['BAPAK SUDAH DARI SUBUH?', 'OUT SINCE DAWN?', 'SEJAK LAMPU MERCUSUAR MASIH MENYALA.', 'SINCE THE LIGHTHOUSE WAS STILL LIT.'],
        ['RAMAI DI TPI, YA.', 'BUSY AT THE AUCTION HALL.', 'LELANG PAGI. TERIAKANNYA SAMPAI KE SINI.', 'MORNING AUCTION. THE SHOUTING CARRIES.'],
        ['SAYA BELUM SARAPAN.', 'I HAVE NOT HAD BREAKFAST.', 'KEDAI KOPI NELAYAN SUDAH BUKA. KOPINYA KERAS.', 'THE FISHERMEN\'S COFFEE STALL IS OPEN. STRONG COFFEE.']] },
    { generic: true, when: () => true, line: ['KAMU TAHU BEDANYA DIAM DAN SEPI?', 'DO YOU KNOW THE DIFFERENCE BETWEEN QUIET AND LONELY?'],
      ch: [['APA, PAK?', 'WHAT IS IT?', 'DIAM ITU PILIHAN. SEPI ITU BUKAN.', 'QUIET IS A CHOICE. LONELY IS NOT.'],
        ['BAPAK YANG MANA?', 'WHICH ARE YOU?', 'DULU SEPI. SEKARANG DIAM SAJA.', 'I USED TO BE LONELY. NOW JUST QUIET.'],
        ['TIDAK TAHU, PAK.', 'NO IDEA.', 'NANTI KAMU TAHU SENDIRI.', 'YOU WILL FIND OUT.']] },
    { generic: true, when: () => true, line: ['CAMAR ITU SELALU MENUNGGU SAYA MEMBUANG IKAN KECIL.', 'THAT GULL ALWAYS WAITS FOR ME TO TOSS THE SMALL ONES.'],
      ch: [['BAPAK KASIH MAKAN?', 'YOU FEED IT?', 'SATU EKOR SEHARI. DIA TEMAN LAMA.', 'ONE A DAY. HE IS AN OLD FRIEND.'],
        ['CAMARNYA GENDUT.', 'THE GULL IS CHUBBY.', 'SALAH SAYA.', 'MY FAULT.'],
        ['NANTI DIA MANJA.', 'HE WILL GET SPOILED.', 'SUDAH TERLAMBAT.', 'TOO LATE FOR THAT.']] },
    { when: i => i.stage >= 4, line: ['ANAK SAYA KIRIM FOTO. CUCU SAYA PEGANG PANCING MAINAN.', 'MY DAUGHTER SENT A PHOTO. MY GRANDCHILD HOLDING A TOY ROD.'],
      ch: [['CALON PEMANCING HEBAT.', 'A FUTURE GREAT ANGLER.', 'NANTI SAYA AJARI DI SINI.', 'I WILL TEACH HER HERE.'],
        ['LUCU SEKALI, PAK.', 'SO CUTE.', 'MATANYA MIRIP NENEKNYA.', 'SHE HAS HER GRANDMOTHER\'S EYES.'],
        ['WAH.', 'WOW.', 'HM. IYA.', 'HM. YES.']] },
  ];
  const chatTalk = k => {
    const c = CHATS[k], T = { c: { lines: [L2(c.line[0], c.line[1])], choices: c.ch.map((x, j) => ({ t: L2(x[0], x[1]), mood: 0, next: 'r' + j })) } };
    c.ch.forEach((x, j) => { T['r' + j] = { lines: [L2(x[2], x[3])], end: 'chat' }; });
    return T;
  };
  // Reaksi ke tangkapanmu: [sebelum akrab, setelah akrab]
  const REACT = {
    big: [[['HM!', 'HM!'], ['(MATANYA MELEBAR SEDIKIT)', '(HIS EYES WIDEN A LITTLE)']], [['BESAR!', 'A BIG ONE!'], ['NAH, ITU DIA.', 'THERE IT IS.'], ['IKAN BAGUS.', 'FINE FISH.'], ['TANGAN KAMU SUDAH JADI.', 'YOUR HANDS ARE READY NOW.']]],
    mid: [[['HM.', 'HM.'], ['(MENGANGGUK)', '(NODS)']], [['LUMAYAN.', 'NOT BAD.'], ['BAGUS.', 'GOOD.'], ['CUKUP UNTUK SEPIRING.', 'ENOUGH FOR A PLATE.']]],
    small: [[['...', '...']], [['KECIL, TAPI TETAP IKAN.', 'SMALL, BUT STILL A FISH.'], ['YANG KECIL ENAK DIGORENG.', 'SMALL ONES FRY WELL.'], ['HM. LEMPAR LEBIH JAUH.', 'HM. CAST FARTHER.']]],
    lost: [[['(MENGGELENG PELAN)', '(SHAKES HIS HEAD SLOWLY)']], [['SABAR.', 'PATIENCE.'], ['TERLALU CEPAT TADI.', 'TOO QUICK THERE.'], ['LAUT MENANG KALI INI.', 'THE SEA WINS THIS ONE.']]],
    late: [[['HM.', 'HM.']], [['TERLAMBAT SEDIKIT.', 'A LITTLE LATE.'], ['PERHATIKAN PELAMPUNGNYA.', 'WATCH THE FLOAT.']]],
  };
  window.YUSUF_TALKS = { V1, V2, V3, V4, chats: CHATS.map((c, k) => chatTalk(k)), react: REACT }; // untuk pengujian

  window.createYusuf = function (shop, env) {
    const talk = createAreaTalk({ look: YUSUF_LOOK, side: 'left' });
    const SPR = { cx: 118, y: 262, scale: 1.3 };
    const HIT = { x: 78, y: 284, w: 82, h: 76 };
    const TIP = { x: 26, y: 236 }, FLOAT = { x: 58, y: 284 };
    let here = false, kind = null, fade = 0, t = 0, leaving = false, sprite = null, tmp = null, mouse = [0, 0];
    let prevSt = 'idle', sess = { caught: 0, big: 0, lost: 0 }, bubble = null, bubbleCD = 0;
    const st = () => { const w = shop.worldState(); if (!w.yusuf) w.yusuf = { stage: 0, next: 0 }; return w.yusuf; };
    const phase = () => { const m = World.minute; return m < 300 ? 'larut' : m < 630 ? 'pagi' : m < 900 ? 'siang' : m < 1080 ? 'sore' : m < 1320 ? 'malam' : 'larut'; };
    const weather = () => { const f = World.fx; return f.storm > 0.5 ? 'badai' : f.rain > 0.2 ? 'hujan' : f.heat > 0.5 ? 'terik' : 'cerah'; };
    const storyOk = () => { const r = st(); return !r.failed && r.stage < 4 && World.day >= (r.next || 0); };
    const name = () => (st().stage >= 2 ? pick2('PAK YUSUF - PEMANCING', 'MR. YUSUF - ANGLER') : pick2('PEMANCING PENDIAM', 'QUIET ANGLER'));
    function info() { const r = st(); return Object.assign({ wx: weather(), ph: phase(), full: !env.freezerOk(), stage: r.stage }, sess); }
    function pickChat() {
      const r = st(), i = info(), used = r.chats || (r.chats = []);
      const ok = CHATS.map((c, k) => k).filter(k => CHATS[k].when(i));
      let free = ok.filter(k => !used.includes(k));
      if (!free.length) { r.chats = used.slice(-Math.floor(ok.length / 2)); free = ok.filter(k => !r.chats.includes(k)); }
      if (!free.length) free = ok;
      const special = free.filter(k => !CHATS[k].generic);
      const pool = special.length && Math.random() < 0.7 ? special : free;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function react(type) {
      if (!here || talk.active() || bubbleCD > 0 || Math.random() > 0.55) return;
      const set = REACT[type][st().stage >= 2 ? 1 : 0], l = set[Math.floor(Math.random() * set.length)];
      bubble = { text: pick2(l[0], l[1]), t: 0, life: 3.2 }; bubbleCD = 4;
    }

    return {
      arrive() {
        const r = st(), day = World.day;
        here = false; leaving = false; fade = 0; talk.close(); bubble = null; prevSt = 'idle'; sess = { caught: 0, big: 0, lost: 0 };
        if (r.failed || weather() === 'badai') return;
        if (EVENT_TEST) here = true;
        else {
          if (r.rolled !== day) { r.rolled = day; r.here = storyOk() ? Math.random() < (r.stage === 0 ? 0.7 : 0.5) : r.stage >= 2 && Math.random() < 0.35; }
          here = !!r.here;
          // sudah mengobrol hari ini: dia tetap duduk memancing, tapi tidak mengajak bicara lagi
          if (here && r.dayDone === day) { leaving = true; kind = 'done'; return; }
        }
        kind = storyOk() ? 'story' : r.stage >= 2 ? 'chat' : null;
        // tetap duduk memancing walau tidak ada yang mau dibicarakan (hari tanpa cerita sebelum akrab: tidak muncul)
        if (!kind) here = false;
      },
      talking: () => talk.active(),
      hit(x, y, fishSt) { return here && !leaving && !talk.active() && fishSt === 'idle' && inRect(HIT, x, y); },
      clickable(x, y, fishSt) { return talk.active() ? talk.clickable(x, y) : this.hit(x, y, fishSt); },
      move(x, y) { mouse = [x, y]; talk.move(x, y); },
      down(x, y, fishSt) {
        if (talk.active()) { talk.down(x, y); return true; }
        if (!this.hit(x, y, fishSt)) return false;
        const r = st();
        sfx('uiOpen'); bubble = null;
        if (kind === 'story') {
          const T = [V1, V2, V3, V4][r.stage];
          talk.open(T, 'start', {
            name, picks: [3, 4, 5, 4][r.stage],
            onEnd: end => {
              const day = World.day; r.dayDone = day; leaving = true;
              if (end === 'bad') r.failed = true;
              else if (end === 'soso' && r.stage < 3) r.next = day + 3 + Math.floor(Math.random() * 6);
              else { r.stage++; r.next = day + 3 + Math.floor(Math.random() * 6); }
              shop.saveNow();
            },
          });
        } else {
          const k = pickChat(); (r.chats || (r.chats = [])).push(k);
          talk.open(chatTalk(k), 'c', { name, picks: 1, onEnd: () => { r.dayDone = World.day; leaving = true; shop.saveNow(); } });
        }
        return true;
      },
      // fishSt = keadaan mancing pemain, got = hasil tangkapan ({ size }) saat 'result'
      update(dt, fishSt, got) {
        t += dt; talk.update(dt); bubbleCD = Math.max(0, bubbleCD - dt);
        if (bubble) { bubble.t += dt; if (bubble.t > bubble.life) bubble = null; }
        if (fishSt !== prevSt) {
          if (fishSt === 'result' && got) { sess.caught++; if (got.size === 2) sess.big++; react(['small', 'mid', 'big'][got.size]); }
          if (fishSt === 'reel' && prevSt === 'fight') { sess.lost++; react('lost'); }
          if (fishSt === 'reel' && prevSt === 'bite') react('late');
          prevSt = fishSt;
        }
        if (here && !leaving) fade = Math.min(1, fade + dt * 2.5);
        // selesai mengobrol: dia tetap duduk memancing (tidak pergi), hanya tanda "..." hilang
        if (leaving) fade = Math.min(1, fade + dt);
      },
      drawFigure(g) {
        if (!here || fade <= 0) return;
        if (!sprite) { sprite = npcSprite(YUSUF_LOOK); tmp = document.createElement('canvas'); tmp.width = 200; tmp.height = 230; }
        const q = tmp.getContext('2d'), w = Math.round(CHAR_W * SPR.scale), h = Math.round(CHAR_H * SPR.scale);
        q.clearRect(0, 0, 200, 230); q.imageSmoothingEnabled = false; q.drawImage(sprite, 0, 0, w, h);
        const dark = World.dark || 0;
        if (dark > 0.02) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = Math.min(0.62, dark * 0.62); q.fillStyle = '#10131f'; q.fillRect(0, 0, 200, 230); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
        g.globalAlpha = fade;
        // pelampung dan riak di air, senar dari ujung joran
        const fy = FLOAT.y + Math.round(Math.sin(t * 2.2) * 1.2);
        g.strokeStyle = 'rgba(30,40,46,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(FLOAT.x + 1, FLOAT.y + 5, 6 + Math.sin(t * 2.2) * 1.5, 1.6, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = 'rgba(235,235,225,.55)'; g.beginPath(); g.moveTo(TIP.x, TIP.y); g.quadraticCurveTo(TIP.x + 10, TIP.y + 30, FLOAT.x + 1, fy); g.stroke();
        px(g, FLOAT.x, fy, 3, 2, '#d8402f'); px(g, FLOAT.x, fy + 2, 3, 2, '#f2efe6'); px(g, FLOAT.x + 1, fy - 2, 1, 2, '#2c2420');
        // orangnya, lalu joran bambu di depan tubuhnya
        g.drawImage(tmp, Math.round(SPR.cx - w / 2), SPR.y + Math.round(Math.sin(t * 1.3) * 0.8));
        g.strokeStyle = '#6d4a2c'; g.lineWidth = 3; g.beginPath(); g.moveTo(94, 358); g.lineTo(TIP.x, TIP.y); g.stroke();
        g.strokeStyle = '#c9a060'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(93, 356); g.lineTo(TIP.x, TIP.y); g.stroke();
        [0.3, 0.55, 0.78].forEach(k => { const x = 94 + (TIP.x - 94) * k, y = 358 + (TIP.y - 358) * k; px(g, x - 1, y - 1, 3, 2, '#5a3a20'); });
        g.globalAlpha = 1;
        if (!talk.active() && !leaving && !bubble) {
          const bx = SPR.cx - 12, by = SPR.y + 8 + Math.round(Math.sin(t * 3) * 1.5), hot = inRect(HIT, mouse[0], mouse[1]);
          px(g, bx - 1, by - 1, 26, 13, '#2c1d1b'); px(g, bx, by, 24, 11, hot ? '#ffe9a8' : '#fbf3e1');
          px(g, bx + 9, by + 11, 6, 1, hot ? '#ffe9a8' : '#fbf3e1'); px(g, bx + 10, by + 12, 4, 1, hot ? '#ffe9a8' : '#fbf3e1'); px(g, bx + 11, by + 13, 2, 1, '#2c1d1b');
          for (let k = 0; k < 3; k++) { const on = Math.floor(t * 3) % 3 >= k; px(g, bx + 5 + k * 6, by + 5, 2, 2, on ? '#3a2822' : '#b8a888'); }
          if (hot) { const label = st().stage >= 2 ? 'PAK YUSUF' : 'PEMANCING', tw = textW(label) + 10; px(g, SPR.cx - tw / 2, by - 15, tw, 11, '#1c1519'); txtC(g, label, SPR.cx, by - 12, '#ffe9bd'); }
        }
        if (bubble) {
          // gelembung reaksi kecil (teks sendiri tanpa tr, sudah dua bahasa)
          const s = bubble.text, gw = ch => (ch === ' ' ? 3 : GLYPHS[ch] ? GLYPHS[ch].split(' ')[0].length + 1 : 0), tw = [...s].reduce((n, ch) => n + gw(ch), -1);
          const k = Math.min(1, bubble.t / 0.15, (bubble.life - bubble.t) / 0.3), bw = tw + 14, bx = Math.max(6, SPR.cx - bw / 2 + 20), by = SPR.y - 2;
          g.globalAlpha = k;
          px(g, bx - 1, by - 1, bw + 2, 15, '#2c1d1b'); px(g, bx, by, bw, 13, '#fbf3e1');
          px(g, SPR.cx - 2, by + 13, 5, 1, '#fbf3e1'); px(g, SPR.cx - 1, by + 14, 3, 1, '#fbf3e1'); px(g, SPR.cx, by + 15, 1, 1, '#2c1d1b');
          let x = bx + 7; g.fillStyle = '#3a2822';
          for (const ch of s) { if (ch === ' ') { x += 3; continue; } const rows = GLYPHS[ch] ? GLYPHS[ch].split(' ') : null; if (!rows) continue; rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') g.fillRect(x + i, by + 4 + j, 1, 1); }); x += rows[0].length + 1; }
          g.globalAlpha = 1;
        }
      },
      drawTalk(g) { talk.draw(g); },
      debug: () => ({ here, kind, talk: talk.state(), st: st(), sess, bubble: bubble && bubble.text }),
    };
  };
}

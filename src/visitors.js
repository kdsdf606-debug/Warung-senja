// Event pengunjung toko: SEKALI per toko, langsung terjadi saat pertama kali masuk toko itu.
// Toko tetap tanpa penjaga: tokohnya sesama pengunjung. Obrolan langsung dimulai: potret besar tokoh di samping,
// panel di bawah (areatalk.js), lalu dia pamit dan potretnya memudar. Setelah itu toko kembali seperti biasa dan event ini tidak terulang.
// MODE UJI (EVENT_TEST): event terjadi lagi setiap kali masuk, supaya mudah dicoba.
// Data: world.visits = { makmur: hari, koperasi: hari, ... } (toko yang eventnya sudah terjadi).
//  - makmur  (Toko Makmur)   : BU HANA, ibu rumah tangga langganan toko.
//  - koperasi(Koperasi Senja): MAS ANTON, penjual bakso gerobak yang gugup mau pinjam pertama kali.
//  - perpus  (Perpustakaan)  : PAK HARSO, pensiunan guru yang tiap hari membaca di sana.
//  - alat    (Toko Alat)     : BU ENDAH, juru masak katering yang sedang memilih pisau.
//  - bibit   (Toko Bibit)    : NENEK ASIH, penggemar tanaman pot. Akhir hangat: memberi 2 kantong benih kelebihannya.
//  - perabot (Toko Perabot)  : MBAK NOVI, pengantin baru yang sedang mengisi rumah.

const VISITORS = {};
{
  const X = 0;
  const R = (lines, choices, c) => (c ? { w: { lines, choices }, c } : { w: { lines, choices } });
  const ENDS = (warm, ok, cold) => ({ warm: { lines: [warm], end: 'warm' }, ok: { lines: [ok], end: 'ok' }, cold: { lines: [cold], end: 'cold' } });

  VISITORS.makmur = {
    look: { seed: 990070, skin: 2, hairColor: 1, hair: 9, clothes: 2, clothColor: 9, eyes: 4, nose: 0, mouth: 0, face: 1, extra: 0, scarf: 9 },
    name: ['BU HANA - PEMBELI', 'MRS. HANA - SHOPPER'],
    talk: buildRounds('vm', {
      rounds: [
        R([[X, 'EH, MUKA BARU. PERTAMA KALI BELANJA DI TOKO MAKMUR, YA?', 'OH, A NEW FACE. FIRST TIME SHOPPING AT TOKO MAKMUR?']],
          [['IYA, BU. SAYA PUNYA WARUNG DI JALAN INI.', 'YES. I RUN A SHOP ON THIS STREET.', 1], ['KELIHATAN, YA, BU?', 'IS IT THAT OBVIOUS?', 1], ['MEMANG KENAPA, BU?', 'WHY DO YOU ASK?', 0]]),
        R([[X, 'SAYA HANA. SUDAH SEPULUH TAHUN BELANJA DI SINI. ANAK SAYA LIMA, JADI KERANJANG SAYA SELALU PENUH.', 'I AM HANA. TEN YEARS SHOPPING HERE. FIVE KIDS, SO MY BASKET IS ALWAYS FULL.']],
          [['LIMA? PASTI MASAKNYA BANYAK, BU.', 'FIVE? YOU MUST COOK A LOT.', 1], ['SENANG KENAL, BU HANA.', 'NICE TO MEET YOU, MRS. HANA.', 1], ['BANYAK JUGA.', 'THAT IS A LOT.', 0]],
          { lines: [[X, 'MAAF, SAYA MEMANG SUKA SOK AKRAB.', 'SORRY, I GET FRIENDLY TOO FAST.']],
            choices: [['TIDAK APA, BU. SENANG DISAPA.', 'IT IS FINE. I LIKE IT.', 2], ['TIDAK APA.', 'NO PROBLEM.', 1], ['SAYA AGAK BURU-BURU, BU.', 'I AM IN A BIT OF A HURRY.', -1]] }),
        R([[X, 'TIPS DARI SAYA: BOTOL MINYAK, KECAP, DAN GARAM ITU CUKUP UNTUK BEBERAPA KALI MASAK. JANGAN BORONG.', 'A TIP: A BOTTLE OF OIL, SOY, OR SALT LASTS SEVERAL DISHES. DO NOT OVERBUY.']],
          [['WAH, TERIMA KASIH, BU.', 'OH, THANK YOU.', 1], ['YANG MAHAL APA, BU?', 'WHAT IS EXPENSIVE HERE?', 1], ['SAYA SUDAH TAHU.', 'I KNOW.', -1]],
          { lines: [[X, 'KAMU MASAK APA DI WARUNGMU?', 'WHAT DO YOU COOK AT YOUR SHOP?']],
            choices: [['MACAM-MACAM, BU.', 'ALL SORTS.', 2], ['YANG SEDERHANA SAJA.', 'SIMPLE THINGS.', 1], ['RAHASIA, BU.', 'A SECRET.', -1]] }),
        R([[X, 'DAGING DAN HASIL LAUT YANG PALING MAHAL. SAYUR DAN BAHAN POKOK MURAH. ATUR SAJA MENUNYA.', 'MEAT AND SEAFOOD COST THE MOST. VEGETABLES AND STAPLES ARE CHEAP. PLAN AROUND THAT.']],
          [['SARAN YANG BAGUS, BU.', 'GOOD ADVICE.', 1], ['ANAK-ANAK IBU SUKA APA?', 'WHAT DO YOUR KIDS LIKE?', 1], ['HMM.', 'HMM.', 0]],
          { lines: [[X, 'YA SUDAH, SAYA LANJUT BELANJA.', 'ALRIGHT, BACK TO MY SHOPPING.']],
            choices: [['SELAMAT BELANJA, BU.', 'HAPPY SHOPPING.', 2], ['IYA, BU.', 'OKAY.', 0], ['SILAKAN.', 'GO AHEAD.', -1]] }),
        R([[X, 'NANTI SAYA MAMPIR KE WARUNGMU. KALAU ENAK, SAYA BAWA LIMA ANAK SAYA.', 'I WILL STOP BY YOUR SHOP. IF IT IS GOOD, I WILL BRING ALL FIVE KIDS.']],
          [['SAYA TUNGGU, BU!', 'I WILL BE WAITING!', 1, 'warm'], ['BOLEH, BU.', 'SURE.', 0, 'ok'], ['SIAPKAN UANG BANYAK, BU.', 'BRING A LOT OF MONEY.', -1, 'cold']],
          { lines: [[X, 'SAYA PERMISI DULU.', 'EXCUSE ME, THEN.']],
            choices: [['MAMPIR KE WARUNG SAYA, BU.', 'COME VISIT MY SHOP.', 1, 'warm'], ['IYA, BU.', 'OKAY.', 0, 'ok'], ['SILAKAN.', 'GO AHEAD.', -1, 'cold']] }),
      ],
      ends: ENDS([X, 'HAHA, SIAPKAN KURSI BANYAK, YA! SAMPAI KETEMU.', 'HA, GET LOTS OF CHAIRS READY! SEE YOU.'],
        [X, 'SAMPAI KETEMU. JANGAN LUPA KERANJANGNYA.', 'SEE YOU. DO NOT FORGET YOUR BASKET.'],
        [X, '...HMM. YA SUDAH. PERMISI.', '...HMM. ALRIGHT. EXCUSE ME.']),
    }),
    tags: { warm: 'BU HANA AKAN MAMPIR KE WARUNG', ok: 'BU HANA LANJUT BELANJA', cold: 'BU HANA LANJUT BELANJA' },
  };

  VISITORS.koperasi = {
    look: { seed: 990071, skin: 3, hairColor: 0, hair: 1, clothes: 0, clothColor: 7, eyes: 2, nose: 1, mouth: 3, face: 0, extra: 0, scarf: 7 },
    name: ['MAS ANTON - PENJUAL BAKSO', 'ANTON - MEATBALL VENDOR'],
    talk: buildRounds('vk', {
      rounds: [
        R([[X, 'PERMISI... KAKAK MAU PINJAM JUGA? SAYA PERTAMA KALI KE SINI. TANGAN SAYA DINGIN.', 'EXCUSE ME... ARE YOU BORROWING TOO? MY FIRST TIME HERE. MY HANDS ARE COLD.']],
          [['SAMA, SAYA JUGA BARU PERTAMA.', 'SAME, IT IS MY FIRST TIME TOO.', 1], ['TENANG SAJA, MAS.', 'RELAX.', 1], ['SAYA CUMA LIHAT-LIHAT.', 'I AM JUST LOOKING.', 0]]),
        R([[X, 'SAYA ANTON. JUALAN BAKSO GEROBAK. GEROBAK SAYA SUDAH REOT, MAU GANTI YANG BARU.', 'I AM ANTON. I SELL MEATBALLS FROM A CART. MINE IS FALLING APART. I WANT A NEW ONE.']],
          [['ITU ALASAN YANG BAGUS.', 'THAT IS A GOOD REASON.', 1], ['BAKSO? NANTI SAYA COBA.', 'MEATBALLS? I WILL TRY THEM.', 1], ['MAHAL, YA, GEROBAK?', 'CARTS ARE EXPENSIVE?', 0]],
          { lines: [[X, 'MAAF, SAYA CEREWET KALAU GUGUP.', 'SORRY, I TALK A LOT WHEN NERVOUS.']],
            choices: [['TIDAK APA, MAS.', 'IT IS OKAY.', 2], ['SAYA JUGA BEGITU.', 'ME TOO.', 1], ['MEMANG CEREWET.', 'YOU ARE CHATTY.', -1]] }),
        R([[X, 'KATANYA KALAU TELAT BAYAR, DENDANYA JALAN TERUS SETIAP HARI. BETUL?', 'THEY SAY IF YOU PAY LATE, THE FINE GROWS EVERY DAY. IS THAT TRUE?']],
          [['BETUL. JADI PINJAM SECUKUPNYA SAJA.', 'TRUE. SO ONLY BORROW WHAT YOU NEED.', 1], ['KATANYA BEGITU. HATI-HATI, MAS.', 'SO I HEAR. BE CAREFUL.', 1], ['JANGAN TELAT, BERES.', 'JUST DO NOT BE LATE.', 0]],
          { lines: [[X, 'SAYA DENGAR ADA PENAGIH YANG DATANG KE WARUNG-WARUNG.', 'I HEARD A COLLECTOR VISITS SHOPS.']],
            choices: [['ASAL TEPAT WAKTU, TIDAK APA.', 'IF YOU PAY ON TIME, IT IS FINE.', 2], ['IYA, MAS.', 'YES.', 1], ['SEREM, YA.', 'SCARY.', 0]] }),
        R([[X, 'TELAT LAMA, SETORAN LACI BISA DIPOTONG. SAYA TIDAK MAU BAKSO SAYA DISITA, HAHA.', 'LATE TOO LONG AND THEY CUT FROM YOUR DRAWER. I DO NOT WANT MY MEATBALLS SEIZED, HA.']],
          [['HAHA. HITUNG DULU UNTUNG SEHARI, MAS.', 'HA. WORK OUT YOUR DAILY PROFIT FIRST.', 1], ['MAS PASTI BISA.', 'YOU WILL MANAGE.', 1], ['ITU RISIKO, MAS.', 'THAT IS THE RISK.', 0]],
          { lines: [[X, 'GILIRAN SAYA SEBENTAR LAGI.', 'MY TURN IS COMING UP.']],
            choices: [['SEMOGA LANCAR, MAS.', 'GOOD LUCK.', 2], ['TARIK NAPAS DULU.', 'TAKE A DEEP BREATH.', 1], ['CEPAT SAJA.', 'BE QUICK.', -1]] }),
        R([[X, 'TERIMA KASIH, KAK. SAYA JADI LEBIH TENANG. NANTI MAMPIR KE GEROBAK SAYA.', 'THANKS. I FEEL CALMER. COME BY MY CART SOMETIME.']],
          [['PASTI, MAS. SEMOGA GEROBAKNYA JADI.', 'I WILL. HOPE YOU GET THAT CART.', 1, 'warm'], ['SAMA-SAMA, MAS.', 'YOU ARE WELCOME.', 0, 'ok'], ['JANGAN LUPA BAYAR, MAS.', 'DO NOT FORGET TO PAY IT BACK.', -1, 'cold']],
          { lines: [[X, 'SAYA DULUAN, YA.', 'I WILL GO FIRST, THEN.']],
            choices: [['SEMOGA BERHASIL, MAS.', 'GOOD LUCK.', 1, 'warm'], ['SILAKAN.', 'GO AHEAD.', 0, 'ok'], ['IYA.', 'SURE.', -1, 'cold']] }),
      ],
      ends: ENDS([X, 'NANTI SAYA KASIH BAKSO GRATIS SATU MANGKUK. JANJI!', 'I WILL GIVE YOU A FREE BOWL OF MEATBALLS. PROMISE!'],
        [X, 'DOAKAN, YA. PERMISI.', 'WISH ME LUCK. EXCUSE ME.'],
        [X, '...IYA, IYA. SAYA TAHU.', '...YES, YES. I KNOW.']),
    }),
    tags: { warm: 'MAS ANTON MASUK KE LOKET DENGAN TENANG', ok: 'MAS ANTON MASUK KE LOKET', cold: 'MAS ANTON MASUK KE LOKET' },
  };

  VISITORS.perpus = {
    look: { seed: 990072, skin: 1, hairColor: 4, hair: 1, clothes: 1, clothColor: 5, eyes: 0, nose: 3, mouth: 1, face: 2, extra: 4, scarf: 5 },
    name: ['PAK HARSO - PENSIUNAN GURU', 'MR. HARSO - RETIRED TEACHER'],
    talk: buildRounds('vp', {
      rounds: [
        R([[X, 'SSST... EH, MAAF. KEBIASAAN. SELAMAT DATANG DI PERPUSTAKAAN, ANAK MUDA.', 'SHH... OH, SORRY. OLD HABIT. WELCOME TO THE LIBRARY, YOUNG ONE.']],
          [['TERIMA KASIH, PAK.', 'THANK YOU.', 1], ['BAPAK PUSTAKAWANNYA?', 'ARE YOU THE LIBRARIAN?', 1], ['KAGET SAYA, PAK.', 'YOU STARTLED ME.', 0]]),
        R([[X, 'BUKAN. SAYA HARSO, PENSIUNAN GURU BAHASA. TIAP HARI SAYA MEMBACA DI SINI. LEBIH TENANG DARIPADA DI RUMAH.', 'NO. I AM HARSO, A RETIRED LANGUAGE TEACHER. I READ HERE DAILY. QUIETER THAN HOME.']],
          [['ENAK SEKALI, PAK.', 'SOUNDS LOVELY.', 1], ['BACA APA, PAK?', 'WHAT DO YOU READ?', 1], ['RUMAHNYA BERISIK, PAK?', 'IS YOUR HOUSE NOISY?', 0]],
          { lines: [[X, 'ANAK MUDA SEKARANG JARANG KE PERPUSTAKAAN.', 'YOUNG PEOPLE RARELY COME TO LIBRARIES NOW.']],
            choices: [['SAYA DATANG, PAK.', 'I CAME.', 2], ['MUNGKIN SIBUK, PAK.', 'MAYBE THEY ARE BUSY.', 1], ['ADA INTERNET, PAK.', 'THERE IS THE INTERNET.', -1]] }),
        R([[X, 'KAMU CARI BUKU RESEP? DI SINI SATU BUKU SATU RESEP. TIAP MINGGU ADA BUKU BARU.', 'LOOKING FOR RECIPE BOOKS? HERE IT IS ONE BOOK, ONE RECIPE. NEW BOOKS EVERY WEEK.']],
          [['WAH, TIAP MINGGU?', 'EVERY WEEK?', 1], ['IYA, PAK. UNTUK WARUNG SAYA.', 'YES. FOR MY SHOP.', 1], ['MAHAL TIDAK, PAK?', 'ARE THEY PRICEY?', 0]],
          { lines: [[X, 'BUKU RESEP ITU BUKU YANG PALING JUJUR. HASILNYA BISA DIMAKAN.', 'RECIPE BOOKS ARE THE MOST HONEST BOOKS. YOU CAN EAT THE RESULTS.']],
            choices: [['HAHA, BETUL, PAK.', 'HA, TRUE.', 2], ['MENARIK.', 'INTERESTING.', 1], ['NOVEL LEBIH SERU.', 'NOVELS ARE MORE FUN.', -1]] }),
        R([[X, 'YANG DATANG DULUAN BIASANYA YANG MURAH. YANG ISTIMEWA MENYUSUL. SABAR SAJA.', 'THE CHEAPER ONES USUALLY COME FIRST. THE SPECIAL ONES FOLLOW. BE PATIENT.']],
          [['TERIMA KASIH INFONYA, PAK.', 'THANKS FOR TELLING ME.', 1], ['BAPAK SUKA MASAK?', 'DO YOU LIKE TO COOK?', 1], ['SAYA TIDAK SABARAN.', 'I AM NOT PATIENT.', 0]],
          { lines: [[X, 'SUDAH, SAYA KEMBALI KE KORAN SAYA.', 'WELL, BACK TO MY NEWSPAPER.']],
            choices: [['SELAMAT MEMBACA, PAK.', 'ENJOY YOUR READING.', 2], ['IYA, PAK.', 'OKAY.', 0], ['SILAKAN.', 'GO AHEAD.', -1]] }),
        R([[X, 'ISTRI SAYA YANG JAGO MASAK. SAYA JAGO MEMBACA RESEPNYA KERAS-KERAS. KAMI TIM YANG BAIK.', 'MY WIFE IS THE COOK. I AM GOOD AT READING RECIPES OUT LOUD. WE MAKE A GOOD TEAM.']],
          [['TIM YANG HEBAT, PAK.', 'A GREAT TEAM.', 1, 'warm'], ['HAHA, BAGIAN YANG ENAK.', 'HA, THE EASY PART.', 0, 'ok'], ['ITU BUKAN MEMASAK, PAK.', 'THAT IS NOT COOKING.', -1, 'cold']],
          { lines: [[X, 'SILAKAN PILIH BUKUMU.', 'GO PICK YOUR BOOK.']],
            choices: [['TERIMA KASIH, PAK HARSO.', 'THANK YOU, MR. HARSO.', 1, 'warm'], ['IYA.', 'OKAY.', 0, 'ok'], ['HMM.', 'HMM.', -1, 'cold']] }),
      ],
      ends: ENDS([X, 'HAHA. SELAMAT MEMILIH. KALAU BINGUNG, SAYA ADA DI MEJA POJOK.', 'HA. HAPPY CHOOSING. IF YOU ARE STUCK, I AM AT THE CORNER TABLE.'],
        [X, 'SELAMAT MEMBACA.', 'HAPPY READING.'],
        [X, 'SSST. PERPUSTAKAAN, ANAK MUDA.', 'SHH. LIBRARY, YOUNG ONE.']),
    }),
    tags: { warm: 'PAK HARSO KEMBALI MEMBACA', ok: 'PAK HARSO KEMBALI MEMBACA', cold: 'PAK HARSO KEMBALI MEMBACA' },
  };

  VISITORS.alat = {
    look: { seed: 990073, skin: 3, hairColor: 0, hair: 8, clothes: 1, clothColor: 5, eyes: 5, nose: 0, mouth: 0, face: 1, extra: 0, scarf: 5 },
    name: ['BU ENDAH - JURU MASAK KATERING', 'MRS. ENDAH - CATERING COOK'],
    talk: buildRounds('va', {
      rounds: [
        R([[X, 'KAMU KOKI JUGA? KELIHATAN DARI CARA KAMU MELIHAT PISAU-PISAU ITU.', 'ARE YOU A COOK TOO? I CAN TELL BY HOW YOU LOOK AT THOSE KNIVES.']],
          [['IYA, BU. SAYA PUNYA WARUNG.', 'YES. I RUN A SHOP.', 1], ['KELIHATAN, YA?', 'IS IT OBVIOUS?', 1], ['CUMA LIHAT-LIHAT, BU.', 'JUST LOOKING.', 0]]),
        R([[X, 'SAYA ENDAH. KATERING NASI KOTAK. SEHARI BISA TIGA RATUS KOTAK.', 'I AM ENDAH. BOXED-MEAL CATERING. UP TO THREE HUNDRED BOXES A DAY.']],
          [['TIGA RATUS? HEBAT SEKALI, BU.', 'THREE HUNDRED? AMAZING.', 1], ['TANGAN IBU PASTI CEPAT.', 'YOUR HANDS MUST BE FAST.', 1], ['CAPEK, YA, BU.', 'MUST BE TIRING.', 0]],
          { lines: [[X, 'MAAF, SAYA GALAK KALAU SOAL PISAU.', 'SORRY, I GET STRICT ABOUT KNIVES.']],
            choices: [['TIDAK APA, BU. SAYA MAU BELAJAR.', 'IT IS FINE. I WANT TO LEARN.', 2], ['WAJAR, BU.', 'FAIR ENOUGH.', 1], ['MEMANG GALAK.', 'YOU ARE STRICT.', -1]] }),
        R([[X, 'SATU PISAU KOKI CUKUP UNTUK SEMUA. TAPI PISAU KHUSUS BIKIN KERJA JAUH LEBIH RAPI.', 'ONE CHEF KNIFE HANDLES EVERYTHING. BUT SPECIAL KNIVES MAKE THE WORK MUCH CLEANER.']],
          [['YANG MANA UNTUK APA, BU?', 'WHICH ONE IS FOR WHAT?', 1], ['SAYA BARU PUNYA PISAU KOKI.', 'I ONLY HAVE A CHEF KNIFE.', 1], ['PISAU YA PISAU, BU.', 'A KNIFE IS A KNIFE.', -1]],
          { lines: [[X, 'KAMU MASIH PAKAI SATU PISAU UNTUK SEMUA, YA?', 'YOU STILL USE ONE KNIFE FOR EVERYTHING?']],
            choices: [['IYA, BU. ADA SARAN?', 'YES. ANY ADVICE?', 2], ['SEJAUH INI CUKUP.', 'SO FAR IT IS ENOUGH.', 1], ['ITU URUSAN SAYA.', 'THAT IS MY BUSINESS.', -1]] }),
        R([[X, 'NAKIRI UNTUK SAYUR DAN BUAH. GOLOK UNTUK DAGING. FILET UNTUK IKAN DAN HASIL LAUT. INGAT ITU.', 'NAKIRI FOR VEGETABLES AND FRUIT. CLEAVER FOR MEAT. FILLET FOR FISH AND SEAFOOD. REMEMBER THAT.']],
          [['SAYA CATAT, BU. TERIMA KASIH.', 'NOTED. THANK YOU.', 1], ['IBU PAKAI YANG MANA?', 'WHICH DO YOU USE?', 1], ['BANYAK SEKALI.', 'THAT IS A LOT.', 0]],
          { lines: [[X, 'SAYA PILIH NAKIRI HARI INI. SAYUR KATERING SAYA BANYAK SEKALI.', 'I AM TAKING THE NAKIRI TODAY. SO MANY VEGETABLES FOR CATERING.']],
            choices: [['PILIHAN BAGUS, BU.', 'GOOD CHOICE.', 2], ['OH, BEGITU.', 'I SEE.', 1], ['MAHAL, YA.', 'EXPENSIVE, THOUGH.', -1]] }),
        R([[X, 'SEMUA. PISAU YANG TEPAT BUAT IRISAN LEBIH BAGUS, DAN PELANGGAN MERASAKANNYA.', 'ALL OF THEM. THE RIGHT KNIFE MAKES BETTER CUTS, AND CUSTOMERS TASTE IT.']],
          [['SAYA AKAN MENABUNG UNTUK ITU.', 'I WILL SAVE UP FOR THEM.', 1, 'warm'], ['MASUK AKAL, BU.', 'MAKES SENSE.', 0, 'ok'], ['SAYA RAGU, BU.', 'I DOUBT IT.', -1, 'cold']],
          { lines: [[X, 'SAYA KE KASIR DULU.', 'I AM OFF TO PAY.']],
            choices: [['TERIMA KASIH ILMUNYA, BU.', 'THANKS FOR THE LESSON.', 1, 'warm'], ['SILAKAN, BU.', 'GO AHEAD.', 0, 'ok'], ['IYA.', 'OKAY.', -1, 'cold']] }),
      ],
      ends: ENDS([X, 'BAGUS. KOKI YANG MERAWAT PISAUNYA, MERAWAT PELANGGANNYA JUGA.', 'GOOD. A COOK WHO CARES FOR KNIVES CARES FOR CUSTOMERS TOO.'],
        [X, 'SELAMAT MEMILIH.', 'HAPPY CHOOSING.'],
        [X, 'NANTI KAMU TAHU SENDIRI.', 'YOU WILL SEE FOR YOURSELF.']),
    }),
    tags: { warm: 'BU ENDAH PERGI KE KASIR', ok: 'BU ENDAH PERGI KE KASIR', cold: 'BU ENDAH PERGI KE KASIR' },
  };

  VISITORS.bibit = {
    look: { seed: 990074, skin: 2, hairColor: 4, hair: 8, clothes: 2, clothColor: 10, eyes: 4, nose: 0, mouth: 0, face: 1, extra: 4, scarf: 10 },
    name: ['NENEK ASIH - PENCINTA TANAMAN', 'GRANDMA ASIH - PLANT LOVER'],
    talk: buildRounds('vb', {
      rounds: [
        R([[X, 'NAK, BOLEH TOLONG BACAKAN TULISAN DI KANTONG INI? KACAMATA NENEK KETINGGALAN.', 'DEAR, COULD YOU READ THIS PACKET FOR ME? I LEFT MY GLASSES AT HOME.']],
          [['BOLEH, NEK. INI BENIH CABAI.', 'SURE. THESE ARE CHILI SEEDS.', 1], ['TENTU, NEK.', 'OF COURSE.', 1], ['KACAMATANYA DI KEPALA, NEK.', 'YOUR GLASSES ARE ON YOUR HEAD.', 1]]),
        R([[X, 'TERIMA KASIH. NENEK INI ASIH. RUMAH NENEK PENUH POT. ANAK-ANAK SUDAH PERGI, TANAMAN YANG TINGGAL.', 'OH, YES. THANK YOU. I AM ASIH. MY HOUSE IS FULL OF POTS. MY CHILDREN LEFT, THE PLANTS STAYED.']],
          [['PASTI RUMAHNYA HIJAU SEKALI, NEK.', 'YOUR HOUSE MUST BE SO GREEN.', 1], ['TANAMAN JUGA TEMAN, NEK.', 'PLANTS ARE FRIENDS TOO.', 1], ['BANYAK SEKALI, NEK.', 'THAT IS A LOT.', 0]],
          { lines: [[X, 'MAAF, NENEK MEREPOTKAN.', 'SORRY TO TROUBLE YOU.']],
            choices: [['TIDAK SAMA SEKALI, NEK.', 'NOT AT ALL.', 2], ['TIDAK APA, NEK.', 'IT IS OKAY.', 1], ['SEDIKIT, NEK.', 'A LITTLE.', -1]] }),
        R([[X, 'KAMU BERKEBUN JUGA? INGAT, SATU KANTONG ITU SATU TANAMAN. JANGAN DITANAM BERDESAKAN.', 'DO YOU GARDEN TOO? REMEMBER, ONE PACKET IS ONE PLANT. DO NOT CROWD THEM.']],
          [['SAYA PUNYA LAHAN DI DESA, NEK.', 'I HAVE A PLOT IN THE VILLAGE.', 1], ['BELUM, NEK. MAU MULAI.', 'NOT YET. I WANT TO START.', 1], ['SAYA BELI SAJA DI TOKO.', 'I JUST BUY AT THE STORE.', 0]],
          { lines: [[X, 'TANAMAN ITU TAHU KALAU DISAYANG, NAK.', 'PLANTS KNOW WHEN THEY ARE LOVED.']],
            choices: [['SAYA PERCAYA, NEK.', 'I BELIEVE THAT.', 2], ['MASA, NEK?', 'REALLY?', 1], ['ITU CUMA MITOS.', 'THAT IS A MYTH.', -1]] }),
        R([[X, 'NENEK TANAM CABAI DI POT. CUCU NENEK BILANG, NENEK INI PETANI BALKON.', 'I GROW CHILIES IN POTS. MY GRANDCHILD CALLS ME A BALCONY FARMER.']],
          [['JULUKAN YANG BAGUS, NEK.', 'A GREAT NICKNAME.', 1], ['CABAI NENEK PASTI PEDAS.', 'YOUR CHILIES MUST BE HOT.', 1], ['HAHA.', 'HA.', 0]],
          { lines: [[X, 'NENEK BELI KEBANYAKAN, LAGI. SELALU BEGITU.', 'I BOUGHT TOO MANY AGAIN. ALWAYS DO.']],
            choices: [['NANTI JUGA TERTANAM, NEK.', 'THEY WILL ALL GET PLANTED.', 2], ['SAYANG, NEK.', 'WHAT A WASTE.', 0], ['YA, NENEK BOROS.', 'YOU SPEND TOO MUCH.', -1]] }),
        R([[X, 'NENEK BELI KELEBIHAN. INI DUA KANTONG UNTUKMU. TANAMLAH DI LAHANMU.', 'I BOUGHT TOO MANY. HERE, TWO PACKETS FOR YOU. PLANT THEM IN YOUR PLOT.']],
          [['TERIMA KASIH BANYAK, NEK.', 'THANK YOU SO MUCH.', 1, 'warm'], ['TIDAK USAH, NEK... TAPI TERIMA KASIH.', 'NO NEED... BUT THANK YOU.', 0, 'warm'], ['SAYA TIDAK BUTUH, NEK.', 'I DO NOT NEED THEM.', -1, 'cold']],
          { lines: [[X, 'NENEK PULANG DULU, YA. TANAMAN NENEK BELUM DISIRAM.', 'I SHOULD GO HOME. MY PLANTS NEED WATERING.']],
            choices: [['HATI-HATI, NEK.', 'TAKE CARE.', 1, 'ok'], ['IYA, NEK.', 'OKAY.', 0, 'ok'], ['SILAKAN.', 'GO AHEAD.', -1, 'cold']] }),
      ],
      ends: ENDS([X, 'SAYANGI MEREKA, YA, NAK. NANTI MEREKA MEMBALAS DENGAN PANEN.', 'LOVE THEM, DEAR. THEY WILL REPAY YOU WITH A HARVEST.'],
        [X, 'HATI-HATI DI JALAN, NAK. SALAM UNTUK KEBUNMU.', 'SAFE TRAVELS, DEAR. MY REGARDS TO YOUR GARDEN.'],
        [X, 'OH... YA SUDAH. NENEK BAWA PULANG SAJA.', 'OH... ALRIGHT. I WILL TAKE THEM HOME.']),
    }),
    tags: { warm: null, ok: 'NENEK ASIH PULANG MENYIRAM TANAMAN', cold: 'NENEK ASIH PULANG' },
    gift: { seeds: 2 },
  };

  VISITORS.perabot = {
    look: { seed: 990075, skin: 1, hairColor: 2, hair: 6, clothes: 1, clothColor: 9, eyes: 2, nose: 0, mouth: 2, face: 0, extra: 0, scarf: 9 },
    name: ['MBAK NOVI - PENGANTIN BARU', 'NOVI - NEWLYWED'],
    talk: buildRounds('vf', {
      rounds: [
        R([[X, 'PERMISI! MENURUTMU PIRING PUTIH ATAU YANG BERMOTIF? SAYA SUDAH SETENGAH JAM DI SINI.', 'EXCUSE ME! WHITE PLATES OR PATTERNED? I HAVE BEEN HERE HALF AN HOUR.']],
          [['PUTIH. MAKANANNYA JADI KELIHATAN.', 'WHITE. THE FOOD STANDS OUT.', 1], ['YANG BERMOTIF, LEBIH CERIA.', 'PATTERNED. MORE CHEERFUL.', 1], ['TERSERAH, MBAK.', 'WHATEVER YOU LIKE.', -1]]),
        R([[X, 'SAYA NOVI. BARU MENIKAH BULAN LALU. RUMAH KAMI MASIH KOSONG, CUMA ADA KASUR DAN KOMPOR.', 'I AM NOVI. MARRIED LAST MONTH. OUR HOUSE IS STILL EMPTY. JUST A BED AND A STOVE.']],
          [['SELAMAT, MBAK!', 'CONGRATULATIONS!', 1], ['YANG PENTING ADA KOMPOR.', 'AT LEAST THERE IS A STOVE.', 1], ['KOSONG SEKALI.', 'VERY EMPTY.', 0]],
          { lines: [[X, 'MAAF, SAYA ASAL TANYA KE ORANG.', 'SORRY FOR ASKING A STRANGER.']],
            choices: [['TIDAK APA, MBAK. SENANG MEMBANTU.', 'IT IS FINE. HAPPY TO HELP.', 2], ['TIDAK APA.', 'NO PROBLEM.', 1], ['SAYA JUGA BINGUNG.', 'I AM CONFUSED TOO.', 0]] }),
        R([[X, 'KAMU BELANJA UNTUK RUMAH JUGA?', 'ARE YOU SHOPPING FOR A HOME TOO?']],
          [['UNTUK WARUNG SAYA, MBAK.', 'FOR MY SHOP.', 1], ['HIASAN UNTUK WARUNG.', 'DECORATIONS FOR MY SHOP.', 1], ['LIHAT-LIHAT SAJA.', 'JUST BROWSING.', 0]],
          { lines: [[X, 'SUAMI SAYA BILANG, BELI YANG PENTING DULU. TAPI SEMUANYA KELIHATAN PENTING.', 'MY HUSBAND SAYS BUY ESSENTIALS FIRST. BUT EVERYTHING LOOKS ESSENTIAL.']],
            choices: [['MULAI DARI ALAT MAKAN, MBAK.', 'START WITH TABLEWARE.', 2], ['SAYA MENGERTI, MBAK.', 'I UNDERSTAND.', 1], ['BELI SEMUA SAJA.', 'BUY EVERYTHING.', -1]] }),
        R([[X, 'WARUNG? ENAK, YA. HIASANNYA DIBELI SEKALI, LALU BISA DIATUR-ATUR SENDIRI DI WARUNG.', 'A SHOP? NICE. YOU BUY A DECORATION ONCE, THEN ARRANGE IT HOWEVER YOU LIKE.']],
          [['IYA, MBAK. SEPERTI MENGHIAS RUMAH.', 'YES. LIKE DECORATING A HOME.', 1], ['MBAK MAU LIHAT WARUNG SAYA?', 'WANT TO SEE MY SHOP?', 1], ['MAHAL JUGA, MBAK.', 'IT ADDS UP, THOUGH.', 0]],
          { lines: [[X, 'OKE, SAYA AMBIL YANG PUTIH. EH, ATAU BERMOTIF?', 'OKAY, I WILL TAKE THE WHITE. OR THE PATTERNED?']],
            choices: [['YANG PUTIH, MBAK. PERCAYA SAYA.', 'THE WHITE. TRUST ME.', 2], ['DUA-DUANYA SAJA.', 'BOTH.', 1], ['ASTAGA.', 'GOOD GRIEF.', -1]] }),
        R([[X, 'NANTI KALAU RUMAH KAMI SUDAH JADI, KAMI MAKAN DI WARUNGMU UNTUK MERAYAKAN.', 'WHEN OUR HOUSE IS DONE, WE WILL CELEBRATE AT YOUR SHOP.']],
          [['SAYA TUNGGU, MBAK. BAWA SUAMINYA.', 'I WILL BE WAITING. BRING YOUR HUSBAND.', 1, 'warm'], ['BOLEH, MBAK.', 'SURE.', 0, 'ok'], ['ASAL BAYAR, MBAK.', 'AS LONG AS YOU PAY.', -1, 'cold']],
          { lines: [[X, 'TERIMA KASIH SARANNYA. SAYA KE KASIR DULU.', 'THANKS FOR THE ADVICE. OFF TO PAY.']],
            choices: [['SELAMAT MENGISI RUMAH, MBAK.', 'HAPPY HOMEMAKING.', 1, 'warm'], ['SAMA-SAMA.', 'YOU ARE WELCOME.', 0, 'ok'], ['IYA.', 'OKAY.', -1, 'cold']] }),
      ],
      ends: ENDS([X, 'PASTI! PIRING PUTIH PERTAMA KAMI, KAMU YANG PILIHKAN.', 'DEFINITELY! YOU PICKED OUR VERY FIRST WHITE PLATES.'],
        [X, 'TERIMA KASIH. SELAMAT BELANJA JUGA.', 'THANK YOU. HAPPY SHOPPING TO YOU TOO.'],
        [X, '...HAHA. IYA. PERMISI.', '...HA. RIGHT. EXCUSE ME.']),
    }),
    tags: { warm: 'MBAK NOVI AKAN MERAYAKAN DI WARUNGMU', ok: 'MBAK NOVI PERGI KE KASIR', cold: 'MBAK NOVI PERGI KE KASIR' },
  };
}

// Pasang event pengunjung ke modul toko (market, koperasi, dll.) tanpa mengubah isi modulnya:
// enter -> mungkin memulai event; selama obrolan, ketukan dan kursor diambil alih panel; lalu tokohnya pamit.
function attachVisitor(mod, key, shop) {
  const def = VISITORS[key]; if (!def || !mod) return;
  const talk = createAreaTalk({ look: def.look, side: key === 'perpus' || key === 'bibit' || key === 'koperasi' ? 'left' : 'right' });
  let on = false, t = 0, fade = 0, leaving = false, wait = 0, tag = null, tagT = 0;
  const world = () => shop.worldState();
  const done = () => !!((world().visits || {})[key]);
  const o = { enter: mod.enter, down: mod.down, clickable: mod.clickable, update: mod.update, draw: mod.draw, move: mod.move };
  function start() {
    sfx('uiOpen');
    talk.open(def.talk, 'start', {
      name: () => pick2(def.name[0], def.name[1]), picks: 5,
      onEnd: end => {
        const w = world(); w.visits = Object.assign({}, w.visits); w.visits[key] = World.day;
        tag = def.tags[end] || null;
        if (def.gift && def.gift.seeds && end === 'warm') {
          const sd = SEEDS[Math.floor(Math.random() * SEEDS.length)], got = shop.giveSeed(sd.id, def.gift.seeds);
          if (got) tag = 'DAPAT ' + got + ' KANTONG BENIH ' + sd.name + ' DARI NENEK ASIH';
        }
        tagT = tag ? 3 : 0; leaving = true; shop.saveNow();
      },
    });
  }
  mod.enter = function (...a) {
    const r = o.enter.apply(this, a);
    talk.close(); on = false; leaving = false; fade = 0; wait = 0; tagT = 0;
    if (EVENT_TEST || !done()) { on = true; wait = 0.55; }   // saat cerita pembuka berjalan, obrolan menunggu dialog Tante selesai (lihat update)
    return r;
  };
  mod.down = function (x, y) {
    if (talk.active()) { talk.down(x, y); return; }
    if (on && !leaving) return;              // menunggu obrolan dimulai
    return o.down.call(this, x, y);
  };
  mod.clickable = function (x, y) { if (talk.active()) return talk.clickable(x, y); return o.clickable ? o.clickable.call(this, x, y) : false; };
  mod.move = function (x, y) { talk.move(x, y); return o.move ? o.move.call(this, x, y) : undefined; };
  mod.update = function (dt) {
    t += dt; tagT = Math.max(0, tagT - dt); talk.update(dt);
    if (on && !leaving) { fade = Math.min(1, fade + dt * 3); if (wait > 0) { if (typeof Story !== 'undefined' && Story.active() && Story.busyTalk()) wait = Math.max(wait, 0.5); else { wait -= dt; if (wait <= 0) start(); } } }
    if (leaving) { fade -= dt * 1.6; if (fade <= 0) { fade = 0; on = false; leaving = false; } }
    return o.update.call(this, dt);
  };
  mod.draw = function (g) {
    const r = o.draw.call(this, g);
    talk.draw(g);
    if (tagT > 0 && tag) { const nw = textW(tag) + 16; g.globalAlpha = Math.min(1, tagT * 2); px(g, 320 - nw / 2, 336, nw, 15, '#1c1519'); txtC(g, tag, 320, 341, '#ffe9bd'); g.globalAlpha = 1; }
    return r;
  };
  mod.visitor = () => ({ on, leaving, talk: talk.state(), done: done() });
}
TR_RULES.push([/^DAPAT (\d+) KANTONG BENIH (.+) DARI NENEK ASIH$/, m => 'GOT ' + m[1] + ' BAGS OF ' + trCore(m[2]) + ' SEEDS FROM GRANDMA ASIH']);

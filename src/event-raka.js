// Event bersambung: RAKA, anak Kos Senja (kamar ujung), datang 3 kali.
//  Kunjungan 1: kiriman uang telat, dia lapar.            Hadiah: tidak ada (awal pertemanan).
//  Kunjungan 2: kiriman datang, dia bawa mangga dari ibu.  Hadiah: 8 mangga.
//  Kunjungan 3: pamit ke Cebu menjaga warung neneknya.     Hadiah: resep ADOBONG BABI.
// Tiap kunjungan: 8 kali memilih, 3 akhir:
//  - baik   : cerita lanjut ke kunjungan berikutnya (+ hadiahnya)
//  - biasa  : dia pulang, kunjungan yang sama diulang lagi nanti
//  - buruk  : dia pulang sedih dan ceritanya TAMAT (tidak datang lagi)
// Jarak tiap kunjungan berikutnya (baik maupun ulang): 20-28 hari (EVENT_GAP).
// Data tersimpan di world.raka = { stage: 0-3, next: hari paling cepat datang lagi, dish, gift: sisa mangga yang belum muat }.

const RAKA_SEED = 990002;
const RAKA_LOOK = { seed: RAKA_SEED, skin: 2, hairColor: 0, hair: 3, clothes: 3, clothColor: 2, eyes: 4, nose: 0, mouth: 0, face: 0, extra: 0, scarf: 3 };
const RAKA_GIFT = { id: 'mangga', n: 8 };
const RAKA_RECIPE = 'adobobabi';

// Naskah dibuat dengan buildRounds (event.js): tiap babak punya versi hangat (w) dan dingin (c).
const rakaVisit = buildRounds;

const RAKA_TALK = [
  // ================= KUNJUNGAN 1: lapar, kiriman telat =================
  rakaVisit('a', {
    rounds: [
      { w: { lines: [
        ['PERMISI, KAK... MASIH BUKA?', 'EXCUSE ME... ARE YOU STILL OPEN?'],
        ['SAYA RAKA, KAMAR UJUNG DI KOS SENJA. KITA SATU KOS.', 'I AM RAKA, END ROOM AT KOS SENJA. WE LIVE IN THE SAME PLACE.'],
        ['ANU... KIRIMAN UANG DARI RUMAH TELAT. SAYA BELUM MAKAN DARI KEMARIN.', 'UM... MY MONEY FROM HOME IS LATE. I HAVE NOT EATEN SINCE YESTERDAY.']],
        choices: [
          ['WAH, DUDUK DULU. MAU MAKAN APA?', 'OH, SIT DOWN FIRST. WHAT WOULD YOU LIKE?', 1],
          ['TERUS, BISA BAYAR TIDAK?', 'SO, CAN YOU PAY OR NOT?', 0],
          ['WARUNG INI BUKAN TEMPAT NGUTANG.', 'THIS SHOP DOES NOT DO CREDIT.', -2]] } },
      { w: { lines: [['SAYA ADA UANG RECEH SEDIKIT... TAPI CUMA CUKUP BUAT TEH.', 'I HAVE A FEW COINS... ONLY ENOUGH FOR TEA.']],
        choices: [
          ['SIMPAN SAJA UANGMU.', 'KEEP YOUR MONEY.', 1],
          ['TEH DULU, NANTI KITA LIHAT.', 'TEA FIRST, WE WILL SEE.', 0],
          ['YA SUDAH, TEH SAJA.', 'FINE, JUST TEA THEN.', -1]] },
        c: { lines: [['IYA KAK, SAYA NGERTI. MAAF GANGGU...', 'I UNDERSTAND. SORRY TO BOTHER YOU...']],
        choices: [
          ['EH, TUNGGU. JANGAN PERGI DULU.', 'HEY, WAIT. DO NOT GO YET.', 2],
          ['KENAPA KIRIMANNYA TELAT?', 'WHY IS YOUR MONEY LATE?', 0],
          ['IYA, MAAF YA.', 'YEAH, SORRY.', -1]] } },
      { w: { lines: [['IBU SAYA JUALAN SAYUR DI KAMPUNG. KALAU PANEN JELEK, KIRIMANNYA IKUT TELAT.', 'MY MOTHER SELLS VEGETABLES BACK HOME. BAD HARVEST, LATE MONEY.']],
        choices: [
          ['KAMPUNGMU DI MANA?', 'WHERE IS YOUR HOMETOWN?', 1],
          ['KAMU KULIAH DI SINI?', 'ARE YOU STUDYING HERE?', 0],
          ['SEMUA ORANG JUGA SUSAH.', 'EVERYONE HAS IT HARD.', -1]] },
        c: { lines: [['SAYA SEBENARNYA MALU MASUK. DARI TADI SAYA LEWAT DEPAN TIGA KALI.', 'I WAS EMBARRASSED TO COME IN. I WALKED PAST THREE TIMES.']],
        choices: [
          ['KENAPA MALU? SANTAI SAJA.', 'WHY BE EMBARRASSED? RELAX.', 2],
          ['PANTAS ADA YANG MONDAR-MANDIR.', 'SO THAT WAS YOU PACING OUTSIDE.', 0],
          ['LAIN KALI JANGAN MONDAR-MANDIR.', 'DO NOT PACE OUTSIDE NEXT TIME.', -1]] } },
      { w: { lines: [['DI DESA DEKAT KEBUN MANGGA. KALAU MUSIM, POHONNYA PENUH SAMPAI DAHANNYA TURUN.', 'A VILLAGE BY A MANGO ORCHARD. IN SEASON THE BRANCHES HANG LOW.']],
        choices: [
          ['ENAK TUH, MANGGA SEGAR.', 'FRESH MANGOES, NICE.', 1],
          ['KAMU KANGEN RUMAH?', 'DO YOU MISS HOME?', 1],
          ['DI SINI MANGGA MAHAL.', 'MANGOES ARE EXPENSIVE HERE.', 0]] },
        c: { lines: [['SAYA KULIAH SAMBIL KERJA SERABUTAN. BULAN INI KERJAANNYA SEPI.', 'I STUDY AND DO ODD JOBS. WORK HAS BEEN SLOW THIS MONTH.']],
        choices: [
          ['WAH, PASTI BERAT.', 'THAT MUST BE HARD.', 2],
          ['CARI KERJA LAIN SAJA.', 'FIND ANOTHER JOB THEN.', 0],
          ['ITU BUKAN URUSAN WARUNG SAYA.', 'THAT IS NOT MY SHOP\'S PROBLEM.', -2]] } },
      { w: { lines: [['KAKAK SENDIRI ASLI SINI? WARUNGNYA ENAK, LAMPUNYA HANGAT.', 'ARE YOU FROM HERE? THIS PLACE FEELS WARM.']],
        choices: [
          ['SAYA JUGA PERANTAU, MULAI DARI NOL.', 'I AM FROM ELSEWHERE TOO. STARTED FROM NOTHING.', 1],
          ['WARUNG INI MASIH KECIL.', 'IT IS STILL A SMALL SHOP.', 0],
          ['KAMU BANYAK TANYA YA.', 'YOU ASK A LOT OF QUESTIONS.', -1]] },
        c: { lines: [['MAAF KAK, SAYA JADI CERITA. PERUT KOSONG BIKIN SAYA NGOMONG TERUS.', 'SORRY, I KEEP TALKING. AN EMPTY STOMACH DOES THAT.']],
        choices: [
          ['TIDAK APA-APA, CERITA SAJA.', 'IT IS FINE, KEEP TALKING.', 2],
          ['IYA, LANGSUNG SAJA.', 'YEAH, GET TO THE POINT.', 0],
          ['SAYA LAGI SIBUK.', 'I AM BUSY.', -1]] } },
      { w: { lines: [['PANTAS. ORANG YANG PERNAH SUSAH BIASANYA LEBIH NGERTI.', 'THAT EXPLAINS IT. PEOPLE WHO STRUGGLED UNDERSTAND MORE.']],
        choices: [
          ['KITA SATU KOS, HARUS SALING BANTU.', 'SAME KOS, WE HELP EACH OTHER.', 1],
          ['TAPI SAYA JUGA BUTUH UANG.', 'BUT I NEED MONEY TOO.', 0],
          ['JANGAN SOK AKRAB.', 'DO NOT ACT SO FAMILIAR.', -2]] },
        c: { lines: [['SAYA BISA CUCI PIRING ATAU SAPU LANTAI, KAK. APA SAJA.', 'I CAN WASH DISHES OR SWEEP. ANYTHING.']],
        choices: [
          ['TIDAK PERLU, KAMU TAMU.', 'NO NEED, YOU ARE A GUEST.', 2],
          ['BOLEH, PIRING KOTOR BANYAK.', 'SURE, THERE ARE PLENTY OF DIRTY DISHES.', 0],
          ['NANTI MALAH PECAH.', 'YOU WOULD JUST BREAK THEM.', -1]] } },
      { w: { lines: [['SAYA JANJI, KALAU KIRIMAN DATANG, SAYA BALAS.', 'I PROMISE, WHEN MY MONEY ARRIVES, I WILL REPAY YOU.']],
        choices: [
          ['TIDAK USAH JANJI. MAKAN SAJA DULU.', 'NO PROMISES. JUST EAT FIRST.', 1],
          ['OKE, SAYA INGAT YA.', 'OKAY, I WILL REMEMBER THAT.', 0],
          ['JANJI ITU GAMPANG.', 'PROMISES ARE EASY.', -1]] },
        c: { lines: [['KAK... JUJUR SAJA, SAYA BOLEH MAKAN DI SINI ATAU TIDAK?', 'HONESTLY... CAN I EAT HERE OR NOT?']],
        choices: [
          ['BOLEH. TUNGGU SEBENTAR.', 'YES. WAIT A MOMENT.', 2],
          ['TERGANTUNG.', 'DEPENDS.', 0],
          ['MAAF, TIDAK BISA.', 'SORRY, YOU CANNOT.', -2]] } },
      { w: { lines: [['JADI... SAYA BOLEH PESAN SESUATU, KAK?', 'SO... CAN I ORDER SOMETHING?']],
        choices: [
          ['SAYA MASAKKAN {DISH}. GRATIS.', 'I WILL COOK YOU {DISH}. ON THE HOUSE.', 1, 'kind'],
          ['TEH TAWAR DULU, SAMBIL NUNGGU KIRIMAN.', 'PLAIN TEA FOR NOW, UNTIL YOUR MONEY COMES.', 0, 'tea'],
          ['MAAF, HARI INI TIDAK BISA.', 'SORRY, NOT TODAY.', -1, 'chase']] },
        c: { lines: [['SEPERTINYA SAYA PULANG SAJA YA, KAK.', 'I THINK I SHOULD JUST GO HOME.']],
        choices: [
          ['JANGAN. SAYA MASAKKAN {DISH} DULU.', 'DO NOT. LET ME COOK YOU {DISH}.', 1, 'kind'],
          ['INI TEH TAWAR GRATIS. CUMA ITU YANG BISA.', 'HERE, FREE PLAIN TEA. THAT IS ALL I CAN DO.', 0, 'tea'],
          ['IYA, PULANG SAJA.', 'YES, GO HOME.', -1, 'chase']] } },
    ],
    ends: {
      kind: { lines: [['SERIUS, KAK? ...TERIMA KASIH BANYAK.', 'REALLY? ...THANK YOU SO MUCH.']], end: 'cook' },
      ate: { lines: [['INI MAKANAN PALING ENAK MINGGU INI.', 'THIS IS THE BEST MEAL I HAVE HAD ALL WEEK.'], ['SAYA TIDAK AKAN LUPA, KAK. NANTI SAYA BALAS.', 'I WILL NOT FORGET THIS. I WILL PAY YOU BACK SOMEDAY.']], end: 'good' },
      tea: { lines: [['TEH HANGAT JUGA SUDAH CUKUP, KAK. TERIMA KASIH.', 'WARM TEA IS ENOUGH. THANK YOU.'], ['NANTI SAYA MAMPIR LAGI.', 'I WILL DROP BY AGAIN.']], end: 'soso' },
      chase: { lines: [['OH... IYA, KAK. MAAF GANGGU.', 'OH... OKAY. SORRY TO BOTHER YOU.']], end: 'bad' },
      refused: { lines: [['OH... TIDAK JADI YA, KAK. TIDAK APA-APA.', 'OH... NEVER MIND THEN. IT IS OKAY.']], end: 'bad' },
    },
  }),

  // ================= KUNJUNGAN 2: kiriman datang, bawa mangga =================
  rakaVisit('b', {
    rounds: [
      { w: { lines: [
        ['KAK! MASIH INGAT SAYA? RAKA, YANG WAKTU ITU NUMPANG MAKAN.', 'HEY! REMEMBER ME? RAKA, THE ONE YOU FED THAT NIGHT.'],
        ['KIRIMAN DARI RUMAH SUDAH DATANG. IBU IKUT TITIP SEKERANJANG MANGGA DARI KEBUN.', 'MY MONEY CAME. MOM SENT A BASKET OF MANGOES FROM THE ORCHARD TOO.']],
        choices: [
          ['WAH, MANGGANYA HARUM SEKALI.', 'WOW, THOSE MANGOES SMELL AMAZING.', 1],
          ['KAMU TIDAK PERLU REPOT-REPOT.', 'YOU DID NOT HAVE TO.', 0],
          ['MANGGA? SAYA KIRA UANG.', 'MANGOES? I THOUGHT YOU WOULD BRING MONEY.', -2]] } },
      { w: { lines: [['KATA IBU, ORANG YANG MENOLONG HARUS DIBALAS DENGAN YANG TERBAIK DARI KEBUN.', 'MOM SAYS KINDNESS IS REPAID WITH THE BEST FROM THE ORCHARD.']],
        choices: [
          ['IBUMU PASTI ORANG BAIK.', 'YOUR MOTHER MUST BE A GOOD PERSON.', 1],
          ['KAMU CERITA KE IBUMU SOAL SAYA?', 'YOU TOLD YOUR MOM ABOUT ME?', 0],
          ['PADAHAL CUMA SEPIRING NASI.', 'IT WAS JUST ONE PLATE.', -1]] },
        c: { lines: [['IYA, CUMA MANGGA... TAPI INI YANG PALING BAGUS DARI POHON IBU.', 'YES, JUST MANGOES... BUT THE BEST ONES FROM MOM\'S TREE.']],
        choices: [
          ['MAAF, SAYA BERCANDA. TERIMA KASIH.', 'SORRY, I WAS JOKING. THANK YOU.', 2],
          ['MANGGA JUGA BOLEH.', 'MANGOES ARE FINE TOO.', 0],
          ['YA SUDAH, TARUH SAJA.', 'FINE, JUST PUT THEM DOWN.', -1]] } },
      { w: { lines: [['SAYA CERITA SEMUA. IBU SAMPAI NANGIS DI TELEPON.', 'I TOLD HER EVERYTHING. SHE CRIED ON THE PHONE.']],
        choices: [
          ['SAYA JADI MALU.', 'NOW I AM EMBARRASSED.', 1],
          ['KAMU SUDAH MAKAN TERATUR SEKARANG?', 'ARE YOU EATING PROPERLY NOW?', 1],
          ['JANGAN DIBESAR-BESARKAN.', 'DO NOT MAKE A BIG DEAL OF IT.', -1]] },
        c: { lines: [['SAYA TIDAK PUNYA UANG LEBIH, KAK. KIRIMANNYA PAS-PASAN.', 'I DO NOT HAVE EXTRA MONEY. IT IS BARELY ENOUGH.']],
        choices: [
          ['TIDAK APA-APA. JANGAN DIPIKIRKAN.', 'IT IS FINE. DO NOT WORRY.', 2],
          ['SUDAH BAYAR KOS BELUM?', 'HAVE YOU PAID YOUR RENT?', 0],
          ['LAIN KALI BAWA UANG SAJA.', 'BRING MONEY NEXT TIME.', -1]] } },
      { w: { lines: [['SEKARANG SAYA KERJA SAMBILAN DI PELABUHAN. ANGKAT PETI IKAN TIAP SUBUH.', 'I WORK AT THE HARBOR NOW, CARRYING FISH CRATES AT DAWN.']],
        choices: [
          ['HEBAT. PASTI CAPEK.', 'IMPRESSIVE. MUST BE TIRING.', 1],
          ['SAMBIL KULIAH? KUAT JUGA.', 'WHILE STUDYING? YOU ARE TOUGH.', 1],
          ['KERJA KASAR YA.', 'HARD LABOR, HUH.', -1]] },
        c: { lines: [['SAYA CUMA MAU BILANG TERIMA KASIH. ITU SAJA.', 'I JUST WANTED TO SAY THANK YOU. THAT IS ALL.']],
        choices: [
          ['SAMA-SAMA, RAKA.', 'YOU ARE WELCOME, RAKA.', 2],
          ['SUDAH, TIDAK USAH DIUNGKIT.', 'NO NEED TO BRING IT UP.', 0],
          ['IYA, SUDAH DITERIMA.', 'YEAH, NOTED.', -1]] } },
      { w: { lines: [['DI PELABUHAN SAYA KENAL BANYAK ORANG. NELAYAN, PEDAGANG DARI LUAR PULAU.', 'I MEET ALL SORTS AT THE HARBOR. FISHERMEN, TRADERS FROM OTHER ISLANDS.']],
        choices: [
          ['KAMU GAMPANG BERGAUL YA.', 'YOU MAKE FRIENDS EASILY.', 1],
          ['ADA YANG JUAL BAHAN MURAH?', 'ANYONE SELLING CHEAP INGREDIENTS?', 0],
          ['HATI-HATI, BANYAK PENIPU.', 'CAREFUL, LOTS OF SCAMMERS THERE.', 0]] },
        c: { lines: [['KAKAK KELIHATAN CAPEK. WARUNG LAGI RAMAI?', 'YOU LOOK TIRED. HAS THE SHOP BEEN BUSY?']],
        choices: [
          ['LUMAYAN. CAPEK, TAPI SENANG.', 'PRETTY BUSY. TIRED, BUT HAPPY.', 2],
          ['IYA, MAKANYA SAYA BURU-BURU.', 'YES, THAT IS WHY I AM IN A HURRY.', 0],
          ['BUKAN URUSANMU.', 'NONE OF YOUR BUSINESS.', -2]] } },
      { w: { lines: [['OH IYA, NENEK SAYA ORANG CEBU, FILIPINA. DIA YANG AJARI IBU MASAK.', 'BY THE WAY, MY GRANDMA IS FROM CEBU. SHE TAUGHT MOM TO COOK.']],
        choices: [
          ['PANTAS KAMU SUKA MAKANAN ENAK.', 'NO WONDER YOU LOVE GOOD FOOD.', 1],
          ['MASAKAN APA YANG DIA AJARKAN?', 'WHAT DISHES DID SHE TEACH?', 1],
          ['FILIPINA? JAUH JUGA.', 'THE PHILIPPINES? THAT IS FAR.', 0]] },
        c: { lines: [['KALAU SAYA SERING MAMPIR, KAKAK KEBERATAN TIDAK?', 'WOULD YOU MIND IF I DROP BY OFTEN?']],
        choices: [
          ['MAMPIR SAJA KAPAN-KAPAN.', 'COME BY ANYTIME.', 2],
          ['ASAL JANGAN PAS RAMAI.', 'JUST NOT WHEN IT IS BUSY.', 0],
          ['JANGAN TERLALU SERING.', 'NOT TOO OFTEN.', -1]] } },
      { w: { lines: [['NANTI KALAU NENEK KIRIM SURAT, SAYA CERITAKAN SOAL WARUNG KAKAK.', 'WHEN GRANDMA WRITES, I WILL TELL HER ABOUT YOUR SHOP.']],
        choices: [
          ['SALAM BUAT NENEKMU YA.', 'SEND HER MY REGARDS.', 1],
          ['BOLEH, SEKALIAN PROMOSI.', 'SURE, FREE ADVERTISING.', 0],
          ['TIDAK PERLU.', 'NO NEED.', -1]] },
        c: { lines: [['SAYA TARUH MANGGANYA DI SINI YA, KAK?', 'SHALL I LEAVE THE MANGOES HERE?']],
        choices: [
          ['IYA, TERIMA KASIH.', 'YES, THANK YOU.', 2],
          ['BOLEH, TAPI NANTI SAYA BAYAR.', 'SURE, BUT I WILL PAY FOR THEM.', 0],
          ['BAWA PULANG SAJA.', 'TAKE THEM HOME.', -2]] } },
      { w: { lines: [['JADI, MANGGANYA DITERIMA YA, KAK?', 'SO, WILL YOU ACCEPT THE MANGOES?']],
        choices: [
          ['TERIMA KASIH, RAKA. SAYA TERIMA.', 'THANK YOU, RAKA. I ACCEPT.', 1, 'gift'],
          ['SAYA BAYAR SAJA YA, BIAR ADIL.', 'LET ME PAY FOR THEM, TO BE FAIR.', 0, 'paid'],
          ['BAWA PULANG SAJA, BUAT KAMU.', 'TAKE THEM HOME, THEY ARE YOURS.', -1, 'nope']] },
        c: { lines: [['MANGGANYA... MAU DITERIMA ATAU TIDAK, KAK?', 'THE MANGOES... WILL YOU TAKE THEM OR NOT?']],
        choices: [
          ['MAAF TADI. SAYA TERIMA DENGAN SENANG.', 'SORRY ABOUT EARLIER. I WOULD LOVE THEM.', 1, 'gift'],
          ['SAYA BAYAR SAJA.', 'I WILL PAY FOR THEM.', 0, 'paid'],
          ['TIDAK USAH.', 'NO THANKS.', -1, 'nope']] } },
    ],
    ends: {
      gift: { lines: [['SYUKURLAH! INI DELAPAN BUAH, YANG PALING MATANG.', 'GREAT! HERE ARE EIGHT, THE RIPEST ONES.'], ['NANTI SAYA MAMPIR LAGI, KAK.', 'I WILL COME BY AGAIN.']], end: 'good' },
      paid: { lines: [['BAYAR? JANGAN, KAK... SAYA TIDAK MAU JUALAN KE KAKAK.', 'PAY? NO... I DO NOT WANT TO SELL THEM TO YOU.'], ['MANGGANYA SAYA BAWA PULANG DULU. NANTI SAYA COBA LAGI.', 'I WILL TAKE THEM HOME FOR NOW. I WILL TRY AGAIN.']], end: 'soso' },
      nope: { lines: [['OH... IYA SUDAH, KAK.', 'OH... OKAY THEN.']], end: 'bad' },
    },
  }),

  // ================= KUNJUNGAN 3: pamit ke Cebu, resep adobo =================
  rakaVisit('c', {
    rounds: [
      { w: { lines: [
        ['KAK... SAYA MAU PAMIT.', 'HEY... I CAME TO SAY GOODBYE.'],
        ['NENEK DI CEBU SAKIT. SAYA DISURUH BANTU JAGA WARUNGNYA DI SANA.', 'GRANDMA IN CEBU IS SICK. I AM GOING TO HELP RUN HER STALL.'],
        ['KAPAL SAYA BERANGKAT DARI PELABUHAN BESOK PAGI.', 'MY SHIP LEAVES THE HARBOR TOMORROW MORNING.']],
        choices: [
          ['SECEPAT ITU? SAYA IKUT SEDIH.', 'SO SOON? I AM SAD TO HEAR THAT.', 1],
          ['KULIAHMU BAGAIMANA?', 'WHAT ABOUT YOUR STUDIES?', 0],
          ['OH. HATI-HATI DI JALAN.', 'OH. SAFE TRAVELS.', -1]] } },
      { w: { lines: [['SAYA CUTI SATU SEMESTER DULU. NENEK LEBIH PENTING.', 'I AM TAKING A SEMESTER OFF. GRANDMA COMES FIRST.']],
        choices: [
          ['KAMU CUCU YANG BAIK.', 'YOU ARE A GOOD GRANDSON.', 1],
          ['NANTI BALIK LAGI KE SINI?', 'WILL YOU COME BACK HERE?', 1],
          ['SAYANG KULIAHNYA.', 'SHAME ABOUT YOUR STUDIES.', 0]] },
        c: { lines: [['IYA KAK... MAAF SAYA DATANG CUMA BUAT PAMIT.', 'YES... SORRY, I ONLY CAME TO SAY GOODBYE.']],
        choices: [
          ['MAAF, SAYA TADI KAGET SAJA.', 'SORRY, I WAS JUST SURPRISED.', 2],
          ['TIDAK APA-APA.', 'IT IS FINE.', 0],
          ['SAYA LAGI SIBUK, RAKA.', 'I AM BUSY, RAKA.', -1]] } },
      { w: { lines: [['KALAU NENEK SUDAH SEHAT, SAYA PASTI PULANG. KOS SENJA SUDAH JADI RUMAH KEDUA.', 'WHEN SHE IS BETTER, I WILL BE BACK. KOS SENJA IS MY SECOND HOME.']],
        choices: [
          ['KAMARMU NANTI SAYA JAGA.', 'I WILL KEEP AN EYE ON YOUR ROOM.', 1],
          ['KOS JADI SEPI TANPA KAMU.', 'THE KOS WILL BE QUIET WITHOUT YOU.', 1],
          ['SEMOGA SAJA.', 'HOPEFULLY.', 0]] },
        c: { lines: [['WARUNG NENEK KECIL, DI PINGGIR PASAR. MIRIP WARUNG INI.', 'GRANDMA\'S STALL IS SMALL, BY THE MARKET. A LOT LIKE THIS ONE.']],
        choices: [
          ['WAH, KITA SAMA-SAMA PUNYA WARUNG.', 'SO WE WILL BOTH RUN A SHOP.', 2],
          ['KAMU BISA MASAK?', 'CAN YOU COOK?', 0],
          ['WARUNG KECIL SUSAH LAKU.', 'SMALL STALLS STRUGGLE.', -1]] } },
      { w: { lines: [['KAKAK INGAT WAKTU PERTAMA SAYA DATANG? LAPAR, TIDAK PUNYA UANG.', 'REMEMBER WHEN I FIRST CAME? HUNGRY, NO MONEY.']],
        choices: [
          ['INGAT. KAMU MONDAR-MANDIR DI DEPAN.', 'I DO. YOU WERE PACING OUTSIDE.', 1],
          ['SUDAH LAMA YA.', 'FEELS LIKE A WHILE AGO.', 0],
          ['SUDAH, JANGAN DIBAHAS.', 'LET US NOT GO THERE.', -1]] },
        c: { lines: [['SAYA BISA MASAK SEDIKIT. TAPI MASAKAN NENEK TIDAK ADA YANG BISA MENIRU.', 'I CAN COOK A LITTLE. BUT NO ONE COOKS LIKE GRANDMA.']],
        choices: [
          ['RESEP KELUARGA MEMANG BEDA.', 'FAMILY RECIPES ARE DIFFERENT.', 2],
          ['PASTI BISA KALAU LATIHAN.', 'YOU WILL GET THERE WITH PRACTICE.', 1],
          ['SEMUA MASAKAN SAMA SAJA.', 'ALL COOKING IS THE SAME.', -1]] } },
      { w: { lines: [['WAKTU ITU SAYA HAMPIR BERHENTI KULIAH. KAKAK YANG BIKIN SAYA BERTAHAN.', 'BACK THEN I ALMOST QUIT SCHOOL. YOU KEPT ME GOING.']],
        choices: [
          ['ITU KERJA KERASMU SENDIRI.', 'THAT WAS YOUR OWN HARD WORK.', 1],
          ['SAYA CUMA KASIH SEPIRING MAKAN.', 'I ONLY GAVE YOU ONE MEAL.', 0],
          ['JANGAN BERLEBIHAN.', 'DO NOT EXAGGERATE.', -1]] },
        c: { lines: [['NENEK PUNYA BUKU RESEP TULISAN TANGAN. SUDAH KUNING, BANYAK NODA KECAP.', 'GRANDMA HAS A HANDWRITTEN RECIPE BOOK. YELLOWED, SOY SAUCE STAINS.']],
        choices: [
          ['ITU HARTA KARUN.', 'THAT IS A TREASURE.', 2],
          ['ADA RESEP APA SAJA?', 'WHAT RECIPES ARE IN IT?', 1],
          ['BUKU TUA, YA.', 'AN OLD BOOK, HUH.', 0]] } },
      { w: { lines: [['SAYA MAU MINTA SATU HAL TERAKHIR, KAK.', 'I WANT TO ASK ONE LAST THING.']],
        choices: [
          ['APA SAJA, RAKA.', 'ANYTHING, RAKA.', 1],
          ['APA ITU?', 'WHAT IS IT?', 0],
          ['ASAL JANGAN NGUTANG LAGI.', 'AS LONG AS IT IS NOT CREDIT AGAIN.', -1]] },
        c: { lines: [['ADA SATU RESEP YANG NENEK SURUH SAYA BAGIKAN KE ORANG YANG BAIK SAMA SAYA.', 'GRANDMA TOLD ME TO SHARE ONE RECIPE WITH SOMEONE WHO WAS KIND TO ME.']],
        choices: [
          ['WAH, SAYA TERSANJUNG.', 'I AM HONORED.', 2],
          ['KENAPA KE SAYA?', 'WHY ME?', 0],
          ['SAYA TIDAK BUTUH RESEP ORANG.', 'I DO NOT NEED OTHER PEOPLE\'S RECIPES.', -2]] } },
      { w: { lines: [['MASAKKAN SAYA {DISH} SEKALI LAGI. SEPERTI MALAM ITU.', 'COOK ME {DISH} ONE MORE TIME. LIKE THAT NIGHT.']],
        choices: [
          ['DENGAN SENANG HATI.', 'WITH PLEASURE.', 1],
          ['SAMA SEPERTI DULU? BOLEH.', 'JUST LIKE BEFORE? SURE.', 1],
          ['WARUNG HAMPIR TUTUP, RAKA.', 'WE ARE ABOUT TO CLOSE, RAKA.', -1]] },
        c: { lines: [['SEBELUM SAYA KASIH... BOLEH SAYA MAKAN DI SINI SEKALI LAGI?', 'BEFORE I GIVE IT... CAN I EAT HERE ONE LAST TIME?']],
        choices: [
          ['TENTU. DUDUK DULU.', 'OF COURSE. SIT DOWN.', 2],
          ['BOLEH, TAPI SEBENTAR YA.', 'SURE, BUT MAKE IT QUICK.', 0],
          ['SAYA SUDAH MAU TUTUP.', 'I AM CLOSING SOON.', -1]] } },
      { w: { lines: [['JADI... MALAM INI SAYA BOLEH MAKAN DI SINI, KAK?', 'SO... CAN I EAT HERE TONIGHT?']],
        choices: [
          ['SAYA MASAKKAN {DISH}. KAMU DUDUK SAJA.', 'I WILL COOK {DISH}. JUST SIT BACK.', 1, 'bye'],
          ['MALAM INI SIBUK. BESOK SEBELUM BERANGKAT?', 'TONIGHT IS BUSY. TOMORROW BEFORE YOU LEAVE?', 0, 'busy'],
          ['TIDAK BISA. SELAMAT JALAN SAJA.', 'I CANNOT. JUST HAVE A SAFE TRIP.', -1, 'cold']] },
        c: { lines: [['KALAU KAKAK SIBUK, SAYA PAMIT SAJA YA.', 'IF YOU ARE BUSY, I WILL JUST SAY GOODBYE.']],
        choices: [
          ['JANGAN. SAYA MASAKKAN {DISH} DULU.', 'WAIT. LET ME COOK YOU {DISH} FIRST.', 1, 'bye'],
          ['BESOK SAJA YA, SEBELUM KAPALNYA BERANGKAT.', 'TOMORROW, BEFORE YOUR SHIP LEAVES.', 0, 'busy'],
          ['IYA. SELAMAT JALAN.', 'OKAY. GOODBYE.', -1, 'cold']] } },
    ],
    ends: {
      bye: { lines: [['TERIMA KASIH, KAK. SAYA TUNGGU.', 'THANK YOU. I WILL WAIT.']], end: 'cook' },
      ate: { lines: [
        ['RASANYA SAMA SEPERTI MALAM ITU.', 'IT TASTES JUST LIKE THAT NIGHT.'],
        ['INI, HALAMAN DARI BUKU NENEK. ADOBONG BABI, BABI DIMASAK CUKA DAN KECAP.', 'HERE, A PAGE FROM GRANDMA\'S BOOK. ADOBONG BABOY, PORK IN VINEGAR AND SOY.'],
        ['JAGA WARUNGNYA, KAK. SAMPAI KETEMU LAGI.', 'TAKE CARE OF THE SHOP. SEE YOU AGAIN.']], end: 'good' },
      busy: { lines: [['IYA, KAK. SAYA COBA MINTA JADWAL KAPAL BERIKUTNYA.', 'OKAY. I WILL TRY TO GET A LATER SHIP.'], ['NANTI SAYA MAMPIR LAGI SEBELUM BERANGKAT.', 'I WILL COME BY AGAIN BEFORE I GO.']], end: 'soso' },
      cold: { lines: [['OH... BAIK, KAK. MAAF MENGGANGGU.', 'OH... ALRIGHT. SORRY TO BOTHER YOU.']], end: 'bad' },
      refused: { lines: [['TIDAK JADI, YA... TIDAK APA-APA, KAK.', 'NOT TONIGHT, THEN... IT IS OKAY.']], end: 'soso' },
    },
  }),
];

const rakaState = api => api.world().raka || { stage: 0, next: 0 };

EVENT_DEFS.raka = {
  seed: RAKA_SEED, look: RAKA_LOOK, prio: 2,
  label: () => pick2('RAKA - ANAK KOS SENJA', 'RAKA - KOS SENJA RESIDENT'),
  window: [1080, 1230], chance: 0.6, // sore-malam, 18:00 - 20:30
  wants(api, test) {
    const r = rakaState(api);
    if (r.stage >= 3 || r.failed) return false;
    return test || api.day() >= Math.max(3, r.next || 0);
  },
  talk: api => RAKA_TALK[rakaState(api).stage],
  start: () => 'start',
  // Kunjungan 1 dan 3 butuh satu menu yang bisa dimasak (yang murah); kunjungan 2 tidak.
  pickDish(api) {
    const r = rakaState(api);
    if (r.stage === 1) return '';
    if (r.stage === 2 && r.dish && api.canCook(r.dish)) return r.dish;
    return api.pickDish('murah');
  },
  arrive: 'RAKA DATANG, LIHAT KE DEPAN',
  mission: d => 'MASAK ' + d + ' UNTUK RAKA',
  afterMeal(stars, api) { return 'abc'[rakaState(api).stage] + 'ate'; },
  refused: api => 'abc'[rakaState(api).stage] + 'refused',
  onEnd(end, api, ev) {
    const w = api.world(), r = w.raka = Object.assign({ stage: 0, next: 0 }, w.raka), day = api.day();
    if (end === 'good') {
      if (r.stage === 0) r.dish = ev.dish;
      if (r.stage === 1) { r.gift = (r.gift || 0) + RAKA_GIFT.n; this.tick(api, true); }
      if (r.stage === 2) api.learn(RAKA_RECIPE);
      r.stage++; r.next = day + EVENT_GAP();
      api.save();
      return ['', '', 'DAPAT 8 MANGGA DARI RAKA', 'RESEP BARU: ADOBONG BABI'][r.stage] || 'RAKA PULANG';
    }
    if (end === 'bad') r.failed = true; else r.next = day + EVENT_GAP();
    api.save();
    return end === 'bad' ? 'RAKA PULANG DENGAN SEDIH' : 'RAKA PULANG';
  },
  // Mangga yang tidak muat di freezer menunggu dan dimasukkan saat ada tempat.
  tick(api, now) {
    const r = api.world().raka;
    if (!r || !(r.gift > 0)) return;
    this._t = (this._t || 0) + 1;
    if (!now && this._t % 120) return;
    const got = api.giveStock(RAKA_GIFT.id, r.gift);
    if (got > 0) { r.gift -= got; api.save(); }
    if (now && r.gift > 0) api.nudge('FREEZER PENUH. SISA MANGGA DARI RAKA MASUK SAAT ADA TEMPAT');
  },
};

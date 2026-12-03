// Event cerita batch 4 (pakai mealChatDef dari event-meal.js dan buildRounds dari event.js):
//  - mirah   : BU MIRAH, penjual sayur keliling. BERSAMBUNG 3 kunjungan, pagi, mulai hari ke-9.
//              Kunjungan 1: roda gerobaknya patah.                Hadiah: tidak ada.
//              Kunjungan 2: membawa oleh-oleh sayur dari desa.    Hadiah: 6 tomat + 6 wortel (diberikan apa pun akhirnya).
//              Kunjungan 3: pamit pindah ke rumah anaknya.         Hadiah: resep kesukaan almarhum suaminya.
//              Akhir: baik = lanjut, biasa = kunjungan diulang 20-28 hari lagi, buruk = cerita TAMAT.
//              Kunjungan 3: baik dan biasa sama-sama memberi resep; buruk = tanpa resep, cerita tamat.
//  - hujan   : DOKO (kurir) & LINA (arsitek), berteduh dari hujan. Hanya datang saat benar-benar hujan. Sore.
//  - koki    : OM BENNY, mantan kepala dapur hotel pelabuhan.  Malam, mulai hari ke-18.
//  - pengamen: BANG JOJO, pengamen yang biasa bernyanyi di depan warung. Sore, mulai hari ke-14.
//  - turis   : KENJI, pelancong dari Osaka.                    Siang, mulai hari ke-16.
// Semua: pesan makan dulu, ngobrol sambil makan (8 pilihan), lalu bayar seperti pelanggan biasa.

TR_RULES.push(
  [/^DAPAT (\d+) TOMAT DAN (\d+) WORTEL DARI BU MIRAH$/, m => 'GOT ' + m[1] + ' TOMATOES AND ' + m[2] + ' CARROTS FROM MRS. MIRAH'],
);

// ======================= BU MIRAH (BERSAMBUNG) =======================
{
  const B = 0;
  const MIRAH = { seed: 990040, skin: 3, hairColor: 4, hair: 9, clothes: 2, clothColor: 7, eyes: 4, nose: 4, mouth: 0, face: 1, extra: 0, scarf: 7 };
  // Resep kesukaan almarhum suaminya: yang pertama belum kamu punya.
  const MIRAH_GIFTS = ['lodeh', 'sayurasem', 'capcay', 'bakwan', 'terongbalado', 'perkedel'];
  const MIRAH_VEG = [['tomat', 6], ['wortel', 6]];

  // ---------- kunjungan 1: roda gerobak patah ----------
  const V1 = buildRounds('mr', {
    rounds: [
      { w: { lines: [[B, 'NAMA IBU MIRAH. SUDAH DUA PULUH TAHUN KELILING JUALAN SAYUR DI JALAN INI.', 'MY NAME IS MIRAH. I HAVE SOLD VEGETABLES ON THIS STREET FOR TWENTY YEARS.']],
        choices: [
          ['DUA PULUH TAHUN? HEBAT, BU.', 'TWENTY YEARS? AMAZING.', 1],
          ['PANTAS SAYA SEPERTI KENAL SUARA IBU.', 'NO WONDER YOUR VOICE SOUNDS FAMILIAR.', 1],
          ['RODANYA BISA DIPERBAIKI, BU?', 'CAN THE WHEEL BE FIXED?', 0]] } },
      { w: { lines: [[B, 'TIAP PAGI IBU TERIAK: SAYUR, SAYUR! SEKARANG SUARA IBU SUDAH SERAK.', 'EVERY MORNING I CALL OUT: VEGETABLES! NOW MY VOICE IS HOARSE.']],
        choices: [
          ['NANTI SAYA BUATKAN TEH HANGAT, BU.', 'I WILL MAKE YOU SOME WARM TEA.', 1],
          ['SUARA ITU YANG DITUNGGU ORANG, BU.', 'PEOPLE WAIT FOR THAT VOICE.', 1],
          ['SEKARANG KAN BISA PAKAI PENGERAS SUARA.', 'YOU COULD USE A LOUDSPEAKER NOW.', 0]] },
        c: { lines: [[B, 'MAAF, NAK, IBU JADI MENGGANGGU WARUNGMU PAGI-PAGI.', 'SORRY, DEAR, I AM BOTHERING YOUR SHOP SO EARLY.']],
        choices: [
          ['TIDAK SAMA SEKALI, BU. SANTAI SAJA.', 'NOT AT ALL. TAKE YOUR TIME.', 2],
          ['TIDAK APA-APA, BU.', 'IT IS FINE.', 0],
          ['MEMANG AGAK REPOT, BU.', 'IT IS A BIT OF A HASSLE.', -1]] } },
      { w: { lines: [[B, 'GEROBAK ITU PEMBERIAN ALMARHUM SUAMI IBU. KAYUNYA DIA POTONG SENDIRI.', 'THAT CART WAS A GIFT FROM MY LATE HUSBAND. HE CUT THE WOOD HIMSELF.']],
        choices: [
          ['PANTAS IBU SAYANG SEKALI.', 'NO WONDER YOU LOVE IT SO.', 1],
          ['MBAH KARTO DI UJUNG JALAN BISA BANTU, BU.', 'MBAH KARTO DOWN THE STREET CAN HELP.', 1],
          ['GEROBAK BARU MUNGKIN LEBIH RINGAN.', 'A NEW CART MIGHT BE LIGHTER.', -1]] },
        c: { lines: [[B, 'IBU DULU LANGGANAN SAYUR BANYAK WARUNG. SEKARANG MEREKA BELANJA DI PASAR BESAR.', 'I USED TO SUPPLY MANY SHOPS. NOW THEY ALL BUY AT THE BIG MARKET.']],
        choices: [
          ['SAYA BOLEH JADI LANGGANAN IBU.', 'I COULD BE YOUR CUSTOMER.', 2],
          ['ZAMAN MEMANG BERUBAH, BU.', 'TIMES CHANGE.', 0],
          ['DI PASAR MEMANG LEBIH MURAH.', 'THE MARKET IS CHEAPER.', -1]] } },
      { w: { lines: [[B, 'SAYURNYA IBU AMBIL DARI KEBUN TETANGGA DI DESA. SUBUH SUDAH NAIK BUS PERTAMA.', 'I GET MY VEGETABLES FROM NEIGHBORS IN THE VILLAGE AND CATCH THE FIRST BUS AT DAWN.']],
        choices: [
          ['BUS PAK HENDRO, YA, BU?', 'MR. HENDRO\'S BUS?', 1],
          ['PANTAS SAYURNYA SEGAR.', 'NO WONDER THEY ARE SO FRESH.', 1],
          ['JAUH SEKALI, BU.', 'THAT IS FAR.', 0]] },
        c: { lines: [[B, 'MAKANANMU ENAK, NAK. BUMBUNYA TIDAK PELIT.', 'YOUR FOOD IS GOOD, DEAR. YOU DO NOT SKIMP ON SPICES.']],
        choices: [
          ['TERIMA KASIH, BU. ITU PUJIAN BESAR.', 'THANK YOU. THAT MEANS A LOT.', 2],
          ['SAYA BELAJAR DARI COBA-COBA, BU.', 'I LEARNED BY TRIAL AND ERROR.', 1],
          ['BUMBUNYA MAHAL, BU.', 'SPICES ARE EXPENSIVE.', -1]] } },
      { w: { lines: [[B, 'ANAK IBU SATU-SATUNYA, NINGSIH, KERJA DI KOTA. DIA SURUH IBU BERHENTI JUALAN.', 'MY ONLY DAUGHTER, NINGSIH, WORKS IN THE CITY. SHE WANTS ME TO STOP SELLING.']],
        choices: [
          ['DIA PASTI KHAWATIR SAMA IBU.', 'SHE MUST WORRY ABOUT YOU.', 1],
          ['IBU SENDIRI MAUNYA BAGAIMANA?', 'WHAT DO YOU WANT, THOUGH?', 1],
          ['BENAR JUGA, BU. SUDAH WAKTUNYA ISTIRAHAT.', 'SHE HAS A POINT. TIME TO REST.', 0]] },
        c: { lines: [[B, 'TUKANG BETULNYA BELUM DATANG, YA. IBU TIDAK MAU KELAMAAN DI SINI.', 'THE REPAIRMAN IS NOT HERE YET. I DO NOT WANT TO STAY TOO LONG.']],
        choices: [
          ['DUDUK SAJA, BU. TIDAK ADA YANG MENGUSIR.', 'STAY. NOBODY IS RUSHING YOU.', 2],
          ['SEBENTAR LAGI PASTI DATANG.', 'HE WILL COME SOON.', 0],
          ['IYA, BU, SAYA MAU BERES-BERES.', 'YES, I NEED TO TIDY UP.', -1]] } },
      { w: { lines: [[B, 'KALAU BERHENTI, IBU MAU NGAPAIN? DI RUMAH SENDIRIAN, CUMA DENGAR JAM DINDING.', 'IF I STOP, WHAT WOULD I DO? HOME ALONE, LISTENING TO THE CLOCK.']],
        choices: [
          ['BERKELILING ITU YANG MEMBUAT IBU SEHAT, YA.', 'THE ROUNDS KEEP YOU GOING.', 1],
          ['MAMPIR KE SINI SAJA, BU, KALAU SEPI.', 'COME HERE WHEN IT GETS QUIET.', 1],
          ['TIDUR SIANG ENAK, BU.', 'NAPS ARE NICE.', 0]] },
        c: { lines: [[B, 'DULU TEMPAT INI KOSONG. IBU SENANG SEKARANG ADA YANG BUKA WARUNG.', 'THIS SPOT USED TO BE EMPTY. I AM GLAD SOMEONE OPENED A SHOP.']],
        choices: [
          ['SAYA JUGA SENANG KENAL IBU.', 'I AM GLAD TO MEET YOU TOO.', 2],
          ['MASIH BELAJAR, BU.', 'STILL LEARNING.', 1],
          ['YA, BEGITULAH.', 'I GUESS.', 0]] } },
      { w: { lines: [[B, 'NAK, KAMU SENDIRI BELANJA SAYUR DI MANA?', 'DEAR, WHERE DO YOU BUY YOUR VEGETABLES?']],
        choices: [
          ['DI TOKO MAKMUR, BU. TAPI MAU COBA PUNYA IBU.', 'AT TOKO MAKMUR. BUT I WOULD LOVE TO TRY YOURS.', 1],
          ['KADANG DI PASAR, KADANG KEBUN SENDIRI.', 'THE MARKET, SOMETIMES MY OWN GARDEN.', 1],
          ['YANG PALING MURAH SAJA, BU.', 'WHEREVER IS CHEAPEST.', 0]] },
        c: { lines: [[B, 'IBU TIDAK BIASA CERITA BEGINI KE ORANG. BIASANYA CUMA TAWAR-MENAWAR.', 'I DO NOT USUALLY TALK LIKE THIS. MOSTLY I JUST HAGGLE.']],
        choices: [
          ['CERITA SAJA, BU. SAYA DENGARKAN.', 'GO ON. I AM LISTENING.', 2],
          ['SESEKALI TIDAK APA, BU.', 'IT IS FINE ONCE IN A WHILE.', 1],
          ['TAWAR-MENAWAR LEBIH SERU.', 'HAGGLING IS MORE FUN.', 0]] } },
      { w: { lines: [[B, 'ITU DIA, RODANYA SUDAH BERES. TERIMA KASIH SUDAH MENEMANI IBU, NAK.', 'THERE, THE WHEEL IS FIXED. THANK YOU FOR KEEPING ME COMPANY.']],
        choices: [
          ['HATI-HATI DI JALAN, BU. MAMPIR LAGI, YA.', 'TAKE CARE. DO COME BY AGAIN.', 1, 'good'],
          ['SAMA-SAMA, BU.', 'YOU ARE WELCOME.', 0, 'soso'],
          ['AKHIRNYA. SAYA MAU SIAP-SIAP BUKA, BU.', 'FINALLY. I NEED TO GET READY.', -1, 'bad']] },
        c: { lines: [[B, 'RODANYA SUDAH JADI. IBU PAMIT DULU.', 'THE WHEEL IS DONE. I WILL BE GOING.']],
        choices: [
          ['JANGAN SUNGKAN MAMPIR LAGI, BU.', 'PLEASE DO COME BACK.', 1, 'good'],
          ['IYA, BU. HATI-HATI.', 'OKAY. TAKE CARE.', 0, 'soso'],
          ['SILAKAN, BU.', 'GO AHEAD.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[B, 'LAIN KALI IBU MAMPIR LAGI. IBU BAWAKAN SAYUR YANG PALING SEGAR.', 'I WILL STOP BY AGAIN. I WILL BRING YOU MY FRESHEST VEGETABLES.']], end: 'good' },
      soso: { lines: [[B, 'YA SUDAH, IBU JALAN DULU. SAYUR, SAYUR!', 'ALRIGHT, OFF I GO. VEGETABLES! FRESH VEGETABLES!']], end: 'soso' },
      bad: { lines: [[B, 'MAAF SUDAH MENGGANGGU, NAK. IBU TIDAK AKAN LAMA-LAMA LAGI.', 'SORRY FOR THE TROUBLE, DEAR. I WILL NOT LINGER AGAIN.']], end: 'bad' },
    },
  });
  mealIntro(V1, 'mr', [
    [B, 'PERMISI, NAK. BOLEH IBU NUMPANG DUDUK? RODA GEROBAK SAYUR IBU PATAH DI DEPAN.', 'EXCUSE ME, DEAR. MAY I SIT? MY VEGETABLE CART LOST A WHEEL OUT FRONT.'],
    [B, 'SAMBIL MENUNGGU, IBU PESAN {DISH1}. DARI SUBUH IBU BELUM SARAPAN.', 'WHILE I WAIT, I WILL HAVE {DISH1}. NO BREAKFAST SINCE DAWN.']]);

  // ---------- kunjungan 2: oleh-oleh sayur, Ningsih mengajak pindah ----------
  const V2 = buildRounds('mr', {
    rounds: [
      { w: { lines: [[B, 'KEMARIN NINGSIH TELEPON. DIA SUDAH SIAPKAN KAMAR UNTUK IBU DI RUMAHNYA.', 'NINGSIH CALLED YESTERDAY. SHE HAS A ROOM READY FOR ME AT HER HOUSE.']],
        choices: [
          ['WAH, DIA SAYANG SEKALI SAMA IBU.', 'SHE REALLY LOVES YOU.', 1],
          ['IBU MAU PINDAH?', 'ARE YOU MOVING?', 1],
          ['ENAK, BU, TINGGAL DI KOTA.', 'CITY LIFE SOUNDS NICE.', 0]] } },
      { w: { lines: [[B, 'IBU BELUM JAWAB. DI KOTA SEMUA TERBURU-BURU. TETANGGA SAJA TIDAK SALING SAPA.', 'I HAVE NOT ANSWERED. EVERYONE RUSHES IN THE CITY. NEIGHBORS DO NOT EVEN SAY HELLO.']],
        choices: [
          ['DI SINI SEMUA ORANG KENAL IBU.', 'HERE EVERYONE KNOWS YOU.', 1],
          ['TIDAK SEMUA KOTA BEGITU, BU.', 'NOT EVERY CITY IS LIKE THAT.', 1],
          ['LAMA-LAMA PASTI TERBIASA.', 'YOU WOULD GET USED TO IT.', 0]] },
        c: { lines: [[B, 'MAAF, IBU DATANG-DATANG LANGSUNG CURHAT.', 'SORRY, I SHOW UP AND START POURING MY HEART OUT.']],
        choices: [
          ['SAYA SENANG IBU PERCAYA SAYA.', 'I AM GLAD YOU TRUST ME.', 2],
          ['TIDAK APA-APA, BU.', 'IT IS FINE.', 0],
          ['SAYA LAGI SIBUK SEBENARNYA.', 'I AM ACTUALLY BUSY.', -1]] } },
      { w: { lines: [[B, 'NINGSIH DULU IKUT IBU KELILING. DIA YANG HITUNG KEMBALIAN, PADAHAL BARU KELAS DUA.', 'NINGSIH USED TO COME ON MY ROUNDS. SHE COUNTED THE CHANGE AT SEVEN YEARS OLD.']],
        choices: [
          ['PANTAS SEKARANG DIA PINTAR.', 'NO WONDER SHE TURNED OUT SMART.', 1],
          ['PASTI IBU RINDU MASA ITU.', 'YOU MUST MISS THOSE DAYS.', 1],
          ['ANAK KECIL KOK DIAJAK KERJA, BU?', 'YOU TOOK A CHILD TO WORK?', -1]] },
        c: { lines: [[B, 'TOMATNYA IBU PILIH YANG MERAH SEMUA. WORTELNYA MANIS, COBA SAJA.', 'I PICKED ONLY THE REDDEST TOMATOES. THE CARROTS ARE SWEET, TRY ONE.']],
        choices: [
          ['TERIMA KASIH BANYAK, BU. INI BERARTI.', 'THANK YOU SO MUCH. THIS MEANS A LOT.', 2],
          ['NANTI SAYA PAKAI MASAK, BU.', 'I WILL COOK WITH THEM.', 1],
          ['SAYURNYA KECIL-KECIL, YA.', 'THEY ARE A BIT SMALL.', -1]] } },
      { w: { lines: [[B, 'SEKARANG DIA AKUNTAN DI GEDUNG TINGGI. IBU BANGGA, TAPI KAMI JARANG KETEMU.', 'NOW SHE IS AN ACCOUNTANT IN A TALL BUILDING. I AM PROUD, BUT WE RARELY MEET.']],
        choices: [
          ['IBU YANG MEMBUAT DIA SAMPAI DI SANA.', 'YOU ARE THE ONE WHO GOT HER THERE.', 1],
          ['MUNGKIN ITU SEBABNYA DIA MINTA IBU PINDAH.', 'MAYBE THAT IS WHY SHE WANTS YOU CLOSE.', 1],
          ['YANG PENTING DIA KIRIM UANG, BU.', 'AS LONG AS SHE SENDS MONEY.', -1]] },
        c: { lines: [[B, 'IBU SEBENARNYA TAKUT, NAK. TAKUT JADI BEBAN ANAK.', 'TRUTH IS, I AM AFRAID. AFRAID OF BEING A BURDEN TO HER.']],
        choices: [
          ['IBU BUKAN BEBAN. IBU ITU RUMAHNYA.', 'YOU ARE NOT A BURDEN. YOU ARE HER HOME.', 2],
          ['WAJAR TAKUT, BU.', 'IT IS NORMAL TO BE AFRAID.', 1],
          ['MEMANG REPOT, BU, MERAWAT ORANG TUA.', 'CARING FOR PARENTS IS HARD WORK.', -1]] } },
      { w: { lines: [[B, 'KALAU IBU PERGI, LANGGANAN IBU BELANJA DI MANA? BU RATIH SELALU TUNGGU IBU JAM TUJUH.', 'IF I LEAVE, WHERE WILL MY REGULARS SHOP? BU RATIH WAITS FOR ME AT SEVEN SHARP.']],
        choices: [
          ['MEREKA PASTI MENGERTI, BU.', 'THEY WILL UNDERSTAND.', 1],
          ['IBU MEMIKIRKAN SEMUA ORANG, YA.', 'YOU THINK OF EVERYONE.', 1],
          ['KAN ADA TOKO MAKMUR, BU.', 'THERE IS ALWAYS TOKO MAKMUR.', 0]] },
        c: { lines: [[B, 'MAKANANNYA ENAK, SAMA SEPERTI KEMARIN. KAMU KONSISTEN.', 'AS GOOD AS LAST TIME. YOU ARE CONSISTENT.']],
        choices: [
          ['ITU YANG SAYA JAGA, BU.', 'THAT IS WHAT I WORK FOR.', 2],
          ['TERIMA KASIH, BU.', 'THANK YOU.', 1],
          ['KEBETULAN SAJA.', 'JUST LUCK.', 0]] } },
      { w: { lines: [[B, 'SUAMI IBU DULU BILANG: MIRAH, KAMU INI TIDAK BISA DIAM. KALAU DIAM, KAMU SAKIT.', 'MY HUSBAND USED TO SAY: MIRAH, YOU CANNOT SIT STILL. IF YOU DO, YOU GET SICK.']],
        choices: [
          ['BELIAU KENAL IBU SEKALI.', 'HE KNEW YOU WELL.', 1],
          ['DI KOTA PASTI ADA KEGIATAN, BU.', 'THERE MUST BE THINGS TO DO IN THE CITY.', 1],
          ['BERARTI JANGAN PINDAH, BU.', 'THEN DO NOT MOVE.', 0]] },
        c: { lines: [[B, 'IBU HARUS JUALAN LAGI SEBENTAR. SAYURNYA KEBURU LAYU.', 'I SHOULD GET BACK TO SELLING. THE VEGETABLES WILL WILT.']],
        choices: [
          ['HABISKAN DULU MAKANNYA, BU.', 'FINISH YOUR FOOD FIRST.', 2],
          ['IYA, BU.', 'OKAY.', 0],
          ['SILAKAN, BU.', 'GO AHEAD.', -1]] } },
      { w: { lines: [[B, 'MENURUTMU, NAK... IBU HARUS IKUT NINGSIH?', 'WHAT DO YOU THINK, DEAR... SHOULD I GO WITH NINGSIH?']],
        choices: [
          ['IKUTI HATI IBU. TAPI DIA PASTI SENANG.', 'FOLLOW YOUR HEART. BUT SHE WOULD BE HAPPY.', 1],
          ['BICARAKAN DULU DENGAN NINGSIH, BU.', 'TALK IT THROUGH WITH NINGSIH FIRST.', 1],
          ['TERSERAH IBU SAJA.', 'THAT IS UP TO YOU.', 0]] },
        c: { lines: [[B, 'MAAF IBU TANYA YANG BERAT-BERAT.', 'SORRY FOR THE HEAVY QUESTIONS.']],
        choices: [
          ['TANYA APA SAJA, BU.', 'ASK ME ANYTHING.', 2],
          ['TIDAK APA-APA.', 'IT IS FINE.', 0],
          ['IYA, BERAT JUGA.', 'YES, THAT IS HEAVY.', -1]] } },
      { w: { lines: [[B, 'TERIMA KASIH, NAK. IBU PIKIRKAN LAGI. KAMU SUDAH SEPERTI ANAK SENDIRI.', 'THANK YOU, DEAR. I WILL THINK IT OVER. YOU ARE LIKE MY OWN CHILD.']],
        choices: [
          ['APA PUN KEPUTUSANNYA, MAMPIR LAGI, YA, BU.', 'WHATEVER YOU DECIDE, COME BY AGAIN.', 1, 'good'],
          ['SEMOGA LANCAR, BU.', 'GOOD LUCK.', 0, 'soso'],
          ['KEPUTUSAN IBU BUKAN URUSAN SAYA.', 'YOUR DECISION IS NOT MY BUSINESS.', -1, 'bad']] },
        c: { lines: [[B, 'SUDAH, IBU JALAN DULU.', 'ALRIGHT, I WILL BE OFF.']],
        choices: [
          ['TERIMA KASIH SAYURNYA, BU. MAMPIR LAGI.', 'THANKS FOR THE VEGETABLES. COME AGAIN.', 1, 'soso'],
          ['HATI-HATI, BU.', 'TAKE CARE.', 0, 'soso'],
          ['IYA, BU.', 'SURE.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[B, 'NANTI IBU KABARI KEPUTUSANNYA. KAMU ORANG PERTAMA YANG IBU KASIH TAHU.', 'I WILL TELL YOU WHAT I DECIDE. YOU WILL BE THE FIRST TO KNOW.']], end: 'good' },
      soso: { lines: [[B, 'YA SUDAH, IBU KELILING DULU. SAYURNYA DIMASAK, YA.', 'ALRIGHT, BACK TO MY ROUNDS. COOK THOSE VEGETABLES.']], end: 'soso' },
      bad: { lines: [[B, '...IYA, NAK. MAAF IBU SUDAH CERITA PANJANG.', '...YES, DEAR. SORRY I TALKED SO LONG.']], end: 'bad' },
    },
  });
  mealIntro(V2, 'mr', [
    [B, 'NAK! IBU BAWA OLEH-OLEH. TOMAT DAN WORTEL DARI KEBUN DESA, BARU DIPETIK.', 'DEAR! I BROUGHT YOU SOMETHING. TOMATOES AND CARROTS FROM THE VILLAGE, JUST PICKED.'],
    [B, 'SAYURNYA TIDAK USAH DIBAYAR. TAPI IBU PESAN {DISH1}, YANG ITU IBU BAYAR.', 'THE VEGETABLES ARE FREE. BUT I WILL ORDER {DISH1}, AND THAT I WILL PAY FOR.']]);

  // ---------- kunjungan 3: pamit, resep kesukaan suami ----------
  const V3 = buildRounds('mr', {
    rounds: [
      { w: { lines: [[B, 'GEROBAKNYA IBU TITIP KE MBAH KARTO. KATANYA MAU DIPAKAI CUCUNYA JUALAN ES.', 'I LEFT THE CART WITH MBAH KARTO. HIS GRANDSON WILL SELL ICE DRINKS FROM IT.']],
        choices: [
          ['GEROBAKNYA TETAP KELILING, YA, BU.', 'SO THE CART KEEPS DOING ROUNDS.', 1],
          ['MBAH KARTO PASTI MERAWATNYA.', 'MBAH KARTO WILL LOOK AFTER IT.', 1],
          ['DIJUAL SAJA, BU, LUMAYAN.', 'YOU COULD HAVE SOLD IT.', -1]] } },
      { w: { lines: [[B, 'NINGSIH SENANG SEKALI. DIA BILANG DAPURNYA SEKARANG JADI MILIK IBU.', 'NINGSIH IS SO HAPPY. SHE SAYS HER KITCHEN IS MINE NOW.']],
        choices: [
          ['IBU BISA MASAK UNTUK DIA LAGI.', 'YOU CAN COOK FOR HER AGAIN.', 1],
          ['ITU KEPUTUSAN YANG BAIK, BU.', 'THAT IS A GOOD DECISION.', 1],
          ['DAPUR KOTA KECIL-KECIL, BU.', 'CITY KITCHENS ARE TINY.', 0]] },
        c: { lines: [[B, 'KAMU KELIHATAN TIDAK SENANG IBU DATANG.', 'YOU DO NOT SEEM HAPPY TO SEE ME.']],
        choices: [
          ['MAAF, BU. SAYA CUMA SEDIH IBU MAU PERGI.', 'SORRY. I AM JUST SAD YOU ARE LEAVING.', 2],
          ['SAYA CAPEK SAJA, BU.', 'I AM JUST TIRED.', 0],
          ['BIASA SAJA, BU.', 'IT IS NOTHING.', -1]] } },
      { w: { lines: [[B, 'KEMARIN IBU KELILING SEKALI LAGI, PAMITAN. BU RATIH SAMPAI MENANGIS.', 'YESTERDAY I DID ONE LAST ROUND TO SAY GOODBYE. BU RATIH EVEN CRIED.']],
        choices: [
          ['IBU SUDAH JADI BAGIAN JALAN INI.', 'YOU ARE PART OF THIS STREET.', 1],
          ['PASTI BERAT PAMITAN, BU.', 'GOODBYES MUST BE HARD.', 1],
          ['NANTI JUGA LUPA, BU.', 'THEY WILL GET OVER IT.', -1]] },
        c: { lines: [[B, 'IBU CUMA MAU PAMIT. TIDAK LAMA.', 'I ONLY CAME TO SAY GOODBYE. I WILL NOT STAY LONG.']],
        choices: [
          ['LAMA JUGA TIDAK APA, BU.', 'STAY AS LONG AS YOU LIKE.', 2],
          ['IYA, BU.', 'OKAY.', 0],
          ['BAIK, BU.', 'FINE.', -1]] } },
      { w: { lines: [[B, 'TAHU TIDAK, NAK? DULU IBU DAN SUAMI MAU BUKA WARUNG. TAPI UANGNYA TIDAK PERNAH CUKUP.', 'YOU KNOW? MY HUSBAND AND I WANTED TO OPEN A SHOP. THE MONEY WAS NEVER ENOUGH.']],
        choices: [
          ['WARUNG SEPERTI INI, BU?', 'A SHOP LIKE THIS ONE?', 1],
          ['PASTI IMPIAN BERDUA, YA.', 'A DREAM YOU SHARED, THEN.', 1],
          ['BUKA WARUNG MEMANG MAHAL.', 'SHOPS ARE EXPENSIVE TO OPEN.', 0]] },
        c: { lines: [[B, 'MAKANANNYA... SAMA ENAKNYA. IBU AKAN RINDU.', 'THE FOOD... JUST AS GOOD. I WILL MISS IT.']],
        choices: [
          ['NANTI SAYA KIRIMI, BU.', 'I WILL SEND YOU SOME.', 2],
          ['TERIMA KASIH, BU.', 'THANK YOU.', 1],
          ['DI KOTA BANYAK RESTORAN.', 'THE CITY HAS LOTS OF RESTAURANTS.', -1]] } },
      { w: { lines: [[B, 'IYA. MAKANYA TIAP LEWAT SINI IBU SENANG. SEPERTI IMPIAN KAMI ADA YANG MENERUSKAN.', 'YES. THAT IS WHY I LOVE PASSING HERE. LIKE SOMEONE CARRIED ON OUR DREAM.']],
        choices: [
          ['SAYA AKAN MENJAGANYA, BU.', 'I WILL TAKE CARE OF IT.', 1],
          ['ITU KEHORMATAN BUAT SAYA.', 'THAT IS AN HONOR.', 1],
          ['INI WARUNG SAYA, BU.', 'THIS IS MY SHOP, THOUGH.', -1]] },
        c: { lines: [[B, 'NINGSIH BILANG JANGAN BAWA BARANG BANYAK. TAPI CETAKAN KUE NENEK TETAP IBU BAWA.', 'NINGSIH SAID PACK LIGHT. BUT I AM STILL BRINGING GRANDMA\'S CAKE MOLDS.']],
        choices: [
          ['BARANG KENANGAN HARUS IKUT.', 'KEEPSAKES MUST COME ALONG.', 2],
          ['SEDIKIT SAJA, BU.', 'JUST A FEW.', 1],
          ['NANTI SEMPIT, BU.', 'IT WILL GET CRAMPED.', -1]] } },
      { w: { lines: [[B, 'IBU MAU KASIH KAMU SESUATU. RESEP YANG PALING DISUKA SUAMI IBU. IBU TULIS DI SINI.', 'I WANT TO GIVE YOU SOMETHING. MY HUSBAND\'S FAVORITE RECIPE. I WROTE IT DOWN.']],
        choices: [
          ['BU... SAYA TIDAK TAHU HARUS BILANG APA.', 'I... DO NOT KNOW WHAT TO SAY.', 1],
          ['SAYA AKAN MEMASAKNYA DENGAN BAIK.', 'I WILL COOK IT WELL.', 1],
          ['RESEP APA, BU?', 'WHAT RECIPE?', 0]] },
        c: { lines: [[B, 'TULISAN IBU JELEK, NAK. TAPI SEMOGA BISA DIBACA.', 'MY HANDWRITING IS BAD. I HOPE YOU CAN READ IT.']],
        choices: [
          ['TULISAN IBU INDAH, BU.', 'IT IS LOVELY.', 2],
          ['BISA, BU, JELAS.', 'I CAN READ IT FINE.', 1],
          ['AGAK SUSAH, BU.', 'IT IS A BIT HARD.', -1]] } },
      { w: { lines: [[B, 'KUNCINYA CUMA SATU: SAYUR HARUS SEGAR, DAN MASAKLAH SAMBIL INGAT SIAPA YANG AKAN MAKAN.', 'ONE SECRET ONLY: FRESH VEGETABLES, AND COOK THINKING OF WHO WILL EAT IT.']],
        choices: [
          ['SAYA INGAT ITU SELAMANYA.', 'I WILL REMEMBER THAT FOREVER.', 1],
          ['ITU YANG SAYA RASAKAN DI SAYUR IBU.', 'THAT IS WHAT I TASTE IN YOUR VEGETABLES.', 1],
          ['SEKARANG SAYUR DARI MANA, BU?', 'WHERE DO I GET VEGETABLES NOW?', 0]] },
        c: { lines: [[B, 'IBU TIDAK PANDAI PAMITAN, NAK.', 'I AM NOT GOOD AT GOODBYES, DEAR.']],
        choices: [
          ['SAYA JUGA, BU.', 'NEITHER AM I.', 2],
          ['TIDAK APA-APA, BU.', 'THAT IS OKAY.', 1],
          ['CEPAT SAJA, BU.', 'KEEP IT SHORT, THEN.', -1]] } },
      { w: { lines: [[B, 'SUDAH, IBU TIDAK MAU MENANGIS DI WARUNG ORANG. JAGA DIRI, YA, NAK.', 'THERE. I WILL NOT CRY IN SOMEONE\'S SHOP. TAKE CARE OF YOURSELF, DEAR.']],
        choices: [
          ['IBU JUGA, YA. SALAM UNTUK NINGSIH.', 'YOU TOO. MY REGARDS TO NINGSIH.', 1, 'good'],
          ['HATI-HATI DI JALAN, BU.', 'SAFE TRAVELS.', 0, 'soso'],
          ['IYA, BU. SAMPAI JUMPA.', 'SURE. SEE YOU.', -1, 'bad']] },
        c: { lines: [[B, 'IBU PAMIT, NAK.', 'I WILL GO NOW, DEAR.']],
        choices: [
          ['TERIMA KASIH UNTUK SEMUANYA, BU.', 'THANK YOU FOR EVERYTHING.', 1, 'good'],
          ['HATI-HATI, BU.', 'TAKE CARE.', 0, 'soso'],
          ['IYA.', 'OKAY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [
        [B, 'INI RESEPNYA, {GIFT}. MASAKKAN UNTUK ORANG-ORANG DI JALAN INI, YA.', 'HERE IS THE RECIPE: {GIFT}. COOK IT FOR THE PEOPLE ON THIS STREET.'],
        [B, 'KALAU NINGSIH AJAK IBU MAIN KE SINI, IBU PASTI MAMPIR.', 'IF NINGSIH EVER BRINGS ME BACK, I WILL STOP BY.']], end: 'good' },
      soso: { lines: [[B, 'INI RESEPNYA, {GIFT}. SIMPAN BAIK-BAIK, YA, NAK.', 'HERE IS THE RECIPE: {GIFT}. KEEP IT SAFE, DEAR.']], end: 'soso' },
      bad: { lines: [[B, '...YA SUDAH. MUNGKIN RESEP INI LEBIH BAIK IBU BAWA SAJA.', '...ALRIGHT. MAYBE I SHOULD KEEP THIS RECIPE AFTER ALL.']], end: 'bad' },
    },
  });
  mealIntro(V3, 'mr', [
    [B, 'NAK, IBU SUDAH MEMUTUSKAN. MINGGU DEPAN IBU PINDAH KE RUMAH NINGSIH.', 'DEAR, I HAVE DECIDED. NEXT WEEK I MOVE IN WITH NINGSIH.'],
    [B, 'HARI INI IBU MAU MAKAN DI SINI SEKALI LAGI. IBU PESAN {DISH1}.', 'TODAY I WANT TO EAT HERE ONE MORE TIME. I WILL HAVE {DISH1}.']]);

  const VISITS = [V1, V2, V3];
  const st = api => api.world().mirah || { stage: 0, next: 0 };
  const gift = api => MIRAH_GIFTS.find(id => RECIPES[id] && !api.knows(id)) || null;
  const base = mealChatDef({
    key: 'mr', prio: 4.5, cast: [MIRAH], names: [['BU MIRAH - PENJUAL SAYUR', 'MRS. MIRAH - VEGETABLE SELLER']],
    window: [450, 660], chance: 0.45, fromDay: 9, talk: V1,
    arrive: 'BU MIRAH MAMPIR, LIHAT KE DEPAN', orderNudge: 'BU MIRAH PESAN MAKAN', endNudge: '',
  });
  const baseVars = base.vars;
  EVENT_DEFS.mirah = Object.assign(base, {
    wants(api, test) {
      const r = st(api);
      if (r.stage >= VISITS.length || r.failed) return false;
      return test || api.day() >= Math.max(9, r.next || 0);
    },
    talk: api => VISITS[Math.min(VISITS.length - 1, st(api).stage)],
    vars(api, ev) { const v = baseVars.call(this, api, ev), g = gift(api) || MIRAH_GIFTS[0]; v.GIFT = api.dishName(g); return v; },
    onEnd(end, api) {
      const w = api.world(), r = w.mirah = Object.assign({ stage: 0, next: 0 }, w.mirah), day = api.day();
      let tag = null;
      // Oleh-oleh sayur kunjungan 2 sudah dibawa, jadi diberikan apa pun akhirnya.
      if (r.stage === 1) { r.gift = (r.gift || []).concat(MIRAH_VEG.map(([id, n]) => ({ id, n }))); this.tick(api, true); tag = 'DAPAT 6 TOMAT DAN 6 WORTEL DARI BU MIRAH'; }
      if (r.stage === 2 && end !== 'bad') {
        const g = gift(api);
        if (g) { api.learn(g); tag = 'RESEP BARU: ' + RECIPES[g].name; } else tag = 'BU MIRAH PINDAH KE KOTA';
        r.stage = 3; api.save(); return tag;
      }
      if (end === 'good') { r.stage++; r.next = day + EVENT_GAP(); api.save(); return tag || 'BU MIRAH AKAN MAMPIR LAGI'; }
      if (end === 'bad') r.failed = true; else r.next = day + EVENT_GAP();
      api.save();
      return tag || (end === 'bad' ? 'BU MIRAH PERGI DAN TIDAK AKAN KEMBALI' : 'BU MIRAH KEMBALI BERKELILING');
    },
    // Sayur yang tidak muat menunggu, lalu dimasukkan saat ada tempat.
    tick(api, now) {
      const r = api.world().mirah;
      if (!r || !r.gift || !r.gift.length) return;
      this._t = (this._t || 0) + 1;
      if (!now && this._t % 120) return;
      r.gift = r.gift.filter(item => { const got = api.giveStock(item.id, item.n); item.n -= got; return item.n > 0; });
      api.save();
      if (now && r.gift.length) api.nudge('PENYIMPANAN PENUH. SISA SAYUR DARI BU MIRAH MASUK SAAT ADA TEMPAT');
    },
  });
}

// ======================= BERTEDUH DARI HUJAN =======================
// Hanya datang saat sedang hujan (atau deras / badai). Mode uji: hujan dinyalakan saat mereka datang.
{
  const D = 0, L = 1;
  const DOKO = { seed: 990041, skin: 4, hairColor: 0, hair: 1, clothes: 4, clothColor: 1, eyes: 0, nose: 2, mouth: 1, face: 2, extra: 0, scarf: 1 };
  const LINA = { seed: 990042, skin: 1, hairColor: 2, hair: 5, clothes: 1, clothColor: 5, eyes: 2, nose: 0, mouth: 3, face: 0, extra: 4, scarf: 0 };
  const T = buildRounds('hj', {
    rounds: [
      { w: { lines: [[L, 'MAAF, MAS, JAKETNYA MENETES KE TAS SAYA.', 'SORRY, YOUR JACKET IS DRIPPING ON MY BAG.'], [D, 'ADUH, MAAF, MBAK! SAYA GESER.', 'OH, SORRY, MISS! LET ME MOVE.']],
        choices: [
          ['ADA LAP DI SINI, MAS. PAKAI SAJA.', 'THERE IS A TOWEL HERE. USE IT.', 1],
          ['TASNYA AMAN, MBAK?', 'IS YOUR BAG OKAY?', 1],
          ['HATI-HATI, LANTAINYA JADI LICIN.', 'CAREFUL, THE FLOOR IS SLIPPERY NOW.', 0]] } },
      { w: { lines: [[D, 'SAYA DOKO, KURIR. HARI INI MASIH ADA EMPAT BELAS PAKET.', 'I AM DOKO, A COURIER. FOURTEEN PACKAGES LEFT TODAY.'], [L, 'EMPAT BELAS? DALAM HUJAN BEGINI?', 'FOURTEEN? IN THIS RAIN?']],
        choices: [
          ['BERAT SEKALI PEKERJAANNYA, MAS.', 'THAT IS TOUGH WORK.', 1],
          ['ISTIRAHAT DULU SAMPAI REDA.', 'REST UNTIL IT STOPS.', 1],
          ['PAKET SAYA ADA YANG BELUM SAMPAI, LHO.', 'ONE OF MY PACKAGES NEVER ARRIVED, YOU KNOW.', -1]] },
        c: { lines: [[D, 'MAAF, KAK, KAMI JADI MEMENUHI WARUNG.', 'SORRY, WE ARE CROWDING YOUR SHOP.']],
        choices: [
          ['TIDAK APA, BERTEDUH SAJA.', 'IT IS FINE, STAY DRY.', 2],
          ['MEMANG LAGI SEPI.', 'IT IS QUIET ANYWAY.', 0],
          ['ASAL PESAN, MAS.', 'AS LONG AS YOU ORDER.', -1]] } },
      { w: { lines: [[L, 'SAYA LINA, ARSITEK. TADI MEMERIKSA GEDUNG BARU DI UJUNG JALAN, LALU HUJAN.', 'I AM LINA, AN ARCHITECT. I WAS CHECKING THE NEW BUILDING DOWN THE STREET.']],
        choices: [
          ['GEDUNG YANG MANA, MBAK?', 'WHICH BUILDING?', 1],
          ['ARSITEK? KEREN.', 'AN ARCHITECT? COOL.', 1],
          ['PANTAS BAJUNYA RAPI.', 'THAT EXPLAINS THE NEAT CLOTHES.', 0]] },
        c: { lines: [[L, 'HUJANNYA TIDAK REDA-REDA. SAYA JADI TELAT RAPAT.', 'THE RAIN WILL NOT LET UP. I AM LATE FOR A MEETING.']],
        choices: [
          ['TELEPON SAJA, MBAK. ORANG PASTI MAKLUM.', 'JUST CALL. THEY WILL UNDERSTAND.', 2],
          ['SABAR, MBAK.', 'BE PATIENT.', 0],
          ['BUKAN SALAH SAYA, MBAK.', 'NOT MY FAULT.', -1]] } },
      { w: { lines: [[D, 'OH! SAYA SERING ANTAR PAKET KE GEDUNG ITU. LIFTNYA BELUM JADI, SAYA NAIK LIMA LANTAI.', 'OH! I DELIVER THERE ALL THE TIME. NO LIFT YET, SO I CLIMB FIVE FLOORS.'], [L, 'ITU... SALAH SAYA. MAAF, MAS.', 'THAT... IS MY FAULT. SORRY.']],
        choices: [
          ['HAHA, DUNIA SEMPIT, YA.', 'HA, SMALL WORLD.', 1],
          ['JADI MBAK YANG MERANCANG TANGGANYA?', 'SO YOU DESIGNED THE STAIRS?', 1],
          ['KASIHAN MASNYA.', 'POOR GUY.', 0]] },
        c: { lines: [[D, 'MAKANANNYA HANGAT, KAK. PAS SEKALI UNTUK CUACA BEGINI.', 'THE FOOD IS WARM. PERFECT FOR THIS WEATHER.']],
        choices: [
          ['MAKAN PELAN-PELAN, MAS.', 'TAKE YOUR TIME.', 2],
          ['TERIMA KASIH.', 'THANK YOU.', 1],
          ['HUJAN MEMANG BIKIN LAPAR.', 'RAIN MAKES PEOPLE HUNGRY.', 0]] } },
      { w: { lines: [[L, 'TAPI TIAP LANTAI SAYA BERI JENDELA BESAR. SUPAYA YANG NAIK BISA MELIHAT KOTA.', 'BUT I GAVE EVERY LANDING A BIG WINDOW. SO WHOEVER CLIMBS CAN SEE THE CITY.'], [D, '...IYA, JUGA. DI LANTAI EMPAT SAYA SUKA BERHENTI SEBENTAR.', '...TRUE. I LIKE TO STOP ON THE FOURTH FLOOR.']],
        choices: [
          ['JADI MAS DOKO SUDAH MENIKMATI KARYANYA.', 'SO YOU HAVE ENJOYED HER WORK ALREADY.', 1],
          ['DETAIL KECIL YANG BAIK, MBAK.', 'A KIND LITTLE DETAIL.', 1],
          ['TETAP SAJA CAPEK.', 'STILL TIRING.', 0]] },
        c: { lines: [[L, 'MAAF SAYA DIAM SAJA. SAYA MEMANG TIDAK PANDAI NGOBROL DENGAN ORANG BARU.', 'SORRY FOR BEING QUIET. I AM NOT GOOD WITH STRANGERS.']],
        choices: [
          ['TIDAK APA, MBAK. HUJAN ENAK UNTUK DIAM.', 'IT IS FINE. RAIN IS GOOD FOR SILENCE.', 2],
          ['SAMA, MBAK.', 'SAME HERE.', 1],
          ['KELIHATAN, MBAK.', 'I CAN TELL.', -1]] } },
      { w: { lines: [[D, 'DULU SAYA MAU JADI PILOT. TERNYATA YANG SAYA TERBANGKAN CUMA MOTOR.', 'I WANTED TO BE A PILOT. TURNS OUT I ONLY FLY A MOTORBIKE.'], [L, 'TAPI MAS HAFAL SEMUA JALAN DI KOTA INI, KAN?', 'BUT YOU KNOW EVERY STREET IN THIS CITY, RIGHT?']],
        choices: [
          ['ITU KEMAMPUAN LANGKA, MAS.', 'THAT IS A RARE SKILL.', 1],
          ['PILOT JALANAN, MAS.', 'A STREET PILOT, THEN.', 1],
          ['MASIH BISA DAFTAR SEKOLAH PILOT.', 'YOU COULD STILL APPLY TO PILOT SCHOOL.', 0]] },
        c: { lines: [[D, 'HUJAN BEGINI SELALU MENGINGATKAN SAYA PADA RUMAH DI KAMPUNG. ATAPNYA BOCOR DI TIGA TEMPAT.', 'RAIN LIKE THIS REMINDS ME OF HOME. THE ROOF LEAKED IN THREE SPOTS.']],
        choices: [
          ['PASTI DITAMPUNG PAKAI EMBER, YA.', 'A BUCKET UNDER EACH ONE, I BET.', 2],
          ['RINDU KAMPUNG, MAS?', 'HOMESICK?', 1],
          ['SEKARANG SUDAH DIBETULKAN?', 'IS IT FIXED NOW?', 0]] } },
      { w: { lines: [[L, 'KALAU KAMU, KAK? DULU MAU JADI APA?', 'AND YOU? WHAT DID YOU WANT TO BE?']],
        choices: [
          ['PERSIS INI. PUNYA WARUNG SENDIRI.', 'EXACTLY THIS. MY OWN SHOP.', 1],
          ['BANYAK. TAPI AKHIRNYA DI DAPUR.', 'MANY THINGS. BUT I ENDED UP IN A KITCHEN.', 1],
          ['RAHASIA.', 'THAT IS A SECRET.', 0]] },
        c: { lines: [[L, 'HUJANNYA MULAI REDA. AKHIRNYA.', 'THE RAIN IS EASING. FINALLY.']],
        choices: [
          ['SAYANG, PADAHAL LAGI SERU.', 'TOO BAD, IT WAS NICE.', 2],
          ['IYA, MBAK.', 'YES.', 0],
          ['SYUKURLAH, BISA BERES-BERES.', 'GOOD, I CAN CLEAN UP.', -1]] } },
      { w: { lines: [[D, 'HUJAN SUDAH REDA. BESOK SAYA ANTAR PAKET KE GEDUNG MBAK LINA.', 'THE RAIN HAS STOPPED. TOMORROW I DELIVER TO YOUR BUILDING.'], [L, 'NANTI SAYA TUNGGU DI LANTAI EMPAT. SAYA BAWAKAN KOPI.', 'I WILL WAIT ON THE FOURTH FLOOR. WITH COFFEE.']],
        choices: [
          ['SEPERTINYA HUJAN INI MEMBAWA BERKAH.', 'LOOKS LIKE THIS RAIN BROUGHT SOMETHING GOOD.', 1, 'warm'],
          ['HATI-HATI DI JALAN, BERDUA.', 'TAKE CARE, BOTH OF YOU.', 0, 'plain'],
          ['JANGAN LUPA BAYAR, YA.', 'DO NOT FORGET TO PAY.', -1, 'cold']] },
        c: { lines: [[D, 'SUDAH REDA. KAMI PERGI DULU, KAK.', 'IT HAS STOPPED. WE WILL GO NOW.']],
        choices: [
          ['MAMPIR LAGI KALAU HUJAN, YA.', 'COME BACK WHEN IT RAINS.', 1, 'warm'],
          ['HATI-HATI.', 'TAKE CARE.', 0, 'plain'],
          ['IYA.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[L, 'TERIMA KASIH TEMPAT BERTEDUHNYA, KAK.', 'THANK YOU FOR THE SHELTER.'], [D, 'KALAU HUJAN LAGI, SAYA TAHU HARUS BERTEDUH DI MANA.', 'NEXT TIME IT RAINS, I KNOW WHERE TO GO.']], end: 'done' },
      plain: { lines: [[D, 'TERIMA KASIH, KAK. AYO, MBAK, SEBELUM HUJAN LAGI.', 'THANK YOU. COME ON, BEFORE IT STARTS AGAIN.']], end: 'done' },
      cold: { lines: [[L, 'IYA, KAK. KAMI BAYAR SEKARANG.', 'YES. WE WILL PAY NOW.']], end: 'done' },
    },
  });
  mealIntro(T, 'hj', [
    [D, 'PERMISI! BOLEH BERTEDUH? HUJANNYA DERAS SEKALI, PAKETNYA BISA BASAH.', 'EXCUSE ME! CAN I TAKE SHELTER? IT IS POURING, THE PACKAGES WILL GET WET.'],
    [L, 'SAYA JUGA, KAK. PAYUNG SAYA RUSAK DITIUP ANGIN. SAYA PESAN {DISH2}.', 'ME TOO. THE WIND BROKE MY UMBRELLA. I WILL HAVE {DISH2}.'],
    [D, 'KALAU BEGITU SAYA {DISH1}. SEKALIAN MAKAN, MUMPUNG HUJAN.', 'THEN {DISH1} FOR ME. MIGHT AS WELL EAT WHILE IT RAINS.']]);
  const def = mealChatDef({
    key: 'hj', prio: 21, cast: [DOKO, LINA], names: [['DOKO - KURIR PAKET', 'DOKO - COURIER'], ['LINA - ARSITEK', 'LINA - ARCHITECT']],
    window: [930, 1140], chance: 0.7, fromDay: 12, talk: T,
    arrive: 'DUA ORANG BERTEDUH DARI HUJAN', orderNudge: 'DOKO DAN LINA PESAN MAKAN SAMBIL MENUNGGU REDA', endNudge: 'HUJAN REDA, TAMU PULANG',
  });
  const wantsBase = def.wants;
  const raining = () => World.fx.rain >= 0.25;
  EVENT_DEFS.hujan = Object.assign(def, {
    // Saat rencana harian dibuat (sebelum jamnya) belum perlu hujan; saat waktunya tiba, harus sedang hujan.
    wants(api, test) { return wantsBase.call(this, api, test) && (test || raining() || api.minute() < this.window[0]); },
    onArrive() { if (EVENT_TEST && !raining()) World.debugSet(World.minute, 'hujan'); },
  });
}

// ======================= MANTAN KOKI HOTEL =======================
{
  const O = 0;
  const BENNY = { seed: 990043, skin: 1, hairColor: 4, hair: 0, clothes: 1, clothColor: 5, eyes: 5, nose: 3, mouth: 1, face: 2, extra: 5, scarf: 6 };
  const T = buildRounds('kk', {
    rounds: [
      { w: { lines: [[O, 'TIGA PULUH TAHUN SAYA KEPALA DAPUR HOTEL DI PELABUHAN. SEKARANG CUMA MASAK UNTUK KUCING.', 'THIRTY YEARS AS HEAD CHEF AT A HARBOR HOTEL. NOW I ONLY COOK FOR MY CAT.']],
        choices: [
          ['PANTAS CARA OM MELIHAT DAPUR SAYA BEDA.', 'THAT EXPLAINS HOW YOU WATCH MY KITCHEN.', 1],
          ['KUCINGNYA PASTI MAKAN ENAK.', 'YOUR CAT MUST EAT WELL.', 1],
          ['WAH, SAYA JADI TAKUT.', 'NOW I AM SCARED.', 0]] } },
      { w: { lines: [[O, 'MASAKANMU BOLEH JUGA. KAMU TIDAK BELAJAR DI SEKOLAH MASAK, KAN?', 'NOT BAD AT ALL. YOU DID NOT GO TO CULINARY SCHOOL, DID YOU?']],
        choices: [
          ['TIDAK, OM. BELAJAR SENDIRI.', 'NO. SELF-TAUGHT.', 1],
          ['KELIHATAN, YA, OM?', 'IS IT THAT OBVIOUS?', 1],
          ['APA BEDANYA, OM?', 'DOES IT MATTER?', -1]] },
        c: { lines: [[O, 'SAYA TIDAK BERMAKSUD MENILAI. KEBIASAAN LAMA SUSAH HILANG.', 'I DO NOT MEAN TO JUDGE. OLD HABITS DIE HARD.']],
        choices: [
          ['SILAKAN MENILAI, OM. SAYA MAU BELAJAR.', 'PLEASE DO. I WANT TO LEARN.', 2],
          ['TIDAK APA, OM.', 'IT IS FINE.', 0],
          ['RASANYA SEPERTI UJIAN.', 'FEELS LIKE AN EXAM.', -1]] } },
      { w: { lines: [[O, 'BAGUS. ORANG YANG BELAJAR SENDIRI MASAK DENGAN LIDAH, BUKAN DENGAN BUKU.', 'GOOD. SELF-TAUGHT COOKS USE THEIR TONGUE, NOT A BOOK.']],
        choices: [
          ['TAPI SAYA JUGA BELI BUKU RESEP DI PERPUSTAKAAN.', 'BUT I DO BUY RECIPE BOOKS AT THE LIBRARY.', 1],
          ['LIDAH SAYA SERING SALAH JUGA, OM.', 'MY TONGUE IS OFTEN WRONG TOO.', 1],
          ['BUKU TETAP PENTING, OM.', 'BOOKS STILL MATTER.', 0]] },
        c: { lines: [[O, 'DI HOTEL, SATU PIRING BISA SAYA KEMBALIKAN TIGA KALI. DULU SAYA GALAK SEKALI.', 'AT THE HOTEL I WOULD SEND A PLATE BACK THREE TIMES. I WAS VERY STRICT.']],
        choices: [
          ['PASTI ITU YANG MEMBUAT DAPURNYA HEBAT.', 'THAT IS WHAT MADE THE KITCHEN GREAT.', 2],
          ['SEKARANG MASIH GALAK, OM?', 'STILL STRICT NOW?', 1],
          ['KASIHAN ANAK BUAHNYA.', 'POOR STAFF.', -1]] } },
      { w: { lines: [[O, 'SAYA PERNAH MASAK UNTUK MENTERI DAN ARTIS. TAPI BUKAN MEREKA YANG PALING SAYA INGAT.', 'I COOKED FOR MINISTERS AND STARS. BUT THEY ARE NOT THE ONES I REMEMBER MOST.']],
        choices: [
          ['LALU SIAPA, OM?', 'THEN WHO?', 1],
          ['PASTI BANYAK CERITA, OM.', 'YOU MUST HAVE MANY STORIES.', 1],
          ['MENTERI MAKANNYA APA, OM?', 'WHAT DO MINISTERS EAT?', 0]] },
        c: { lines: [[O, 'KUAHNYA SEDIKIT KURANG GARAM. TAPI TIDAK APA, LIDAH ORANG TUA MEMANG BEDA.', 'A TOUCH LOW ON SALT. BUT NEVER MIND, OLD TONGUES ARE DIFFERENT.']],
        choices: [
          ['TERIMA KASIH MASUKANNYA, OM. SAYA CATAT.', 'THANK YOU. I WILL NOTE THAT.', 2],
          ['NANTI SAYA COBA, OM.', 'I WILL TRY THAT.', 1],
          ['MENURUT SAYA SUDAH PAS.', 'I THINK IT IS FINE.', -1]] } },
      { w: { lines: [[O, 'TUKANG CUCI PIRING BERNAMA ASEP. TIAP MALAM DIA MAKAN NASI SISA DENGAN KECAP, SAMBIL TERSENYUM.', 'A DISHWASHER NAMED ASEP. EVERY NIGHT HE ATE LEFTOVER RICE WITH SOY SAUCE, SMILING.']],
        choices: [
          ['DIA BAHAGIA DENGAN YANG SEDERHANA.', 'HE WAS HAPPY WITH LITTLE.', 1],
          ['OM PERNAH MASAK UNTUK DIA?', 'DID YOU EVER COOK FOR HIM?', 1],
          ['KASIHAN, OM.', 'POOR GUY.', 0]] },
        c: { lines: [[O, 'KAMU MASAK SENDIRIAN TIAP HARI? TIDAK ADA YANG MEMBANTU?', 'YOU COOK ALONE EVERY DAY? NO HELP AT ALL?']],
        choices: [
          ['SENDIRI, OM. TAPI SAYA MENIKMATINYA.', 'ALONE. BUT I ENJOY IT.', 2],
          ['KADANG CAPEK JUGA.', 'IT GETS TIRING.', 1],
          ['MAU BANTU, OM?', 'WANT TO HELP?', 0]] } },
      { w: { lines: [[O, 'SUATU MALAM SAYA MASAKKAN DIA NASI GORENG. DIA MENANGIS. BELUM PERNAH ADA YANG MASAK UNTUKNYA.', 'ONE NIGHT I MADE HIM FRIED RICE. HE CRIED. NO ONE HAD EVER COOKED JUST FOR HIM.']],
        choices: [
          ['MUNGKIN ITU MASAKAN TERBAIK OM.', 'MAYBE THAT WAS YOUR BEST DISH.', 1],
          ['SAYA MENGERTI PERASAANNYA.', 'I UNDERSTAND HOW HE FELT.', 1],
          ['CUMA NASI GORENG, OM?', 'JUST FRIED RICE?', -1]] },
        c: { lines: [[O, 'SAYA PENSIUN WAKTU TANGAN MULAI GEMETAR. PISAU TIDAK MAU LAGI DIAJAK KERJA SAMA.', 'I RETIRED WHEN MY HANDS STARTED SHAKING. THE KNIFE STOPPED COOPERATING.']],
        choices: [
          ['PASTI BERAT MENINGGALKAN DAPUR, OM.', 'LEAVING THE KITCHEN MUST HAVE BEEN HARD.', 2],
          ['MASIH BISA MASAK PELAN-PELAN, OM.', 'YOU CAN STILL COOK SLOWLY.', 1],
          ['SUDAH WAKTUNYA ISTIRAHAT.', 'TIME TO REST.', 0]] } },
      { w: { lines: [[O, 'SATU NASIHAT DARI ORANG TUA: JANGAN MASAK UNTUK BINTANG. MASAKLAH UNTUK ORANG.', 'ONE PIECE OF ADVICE: DO NOT COOK FOR STARS. COOK FOR PEOPLE.']],
        choices: [
          ['SAYA SIMPAN NASIHAT ITU, OM.', 'I WILL KEEP THAT.', 1],
          ['ITU YANG SAYA COBA SETIAP HARI.', 'THAT IS WHAT I TRY EVERY DAY.', 1],
          ['TAPI BINTANG JUGA PENTING, OM.', 'BUT STARS MATTER TOO.', 0]] },
        c: { lines: [[O, 'SUDAH LARUT. SAYA TIDAK MAU MENAHANMU LAMA.', 'IT IS LATE. I DO NOT WANT TO KEEP YOU.']],
        choices: [
          ['SAYA SENANG DITEMANI, OM.', 'I ENJOY THE COMPANY.', 2],
          ['SANTAI SAJA, OM.', 'NO RUSH.', 1],
          ['IYA, SEBENTAR LAGI TUTUP.', 'YES, CLOSING SOON.', -1]] } },
      { w: { lines: [[O, 'TERIMA KASIH MAKAN MALAMNYA. SUDAH LAMA SAYA TIDAK DIMASAKKAN ORANG.', 'THANK YOU FOR DINNER. IT HAS BEEN A LONG TIME SINCE SOMEONE COOKED FOR ME.']],
        choices: [
          ['SEKARANG GILIRAN SAYA, OM. MAMPIR LAGI.', 'NOW IT IS MY TURN. COME BACK ANYTIME.', 1, 'warm'],
          ['SAMA-SAMA, OM.', 'YOU ARE WELCOME.', 0, 'plain'],
          ['JADI NILAINYA BERAPA, OM?', 'SO WHAT IS MY SCORE?', -1, 'cold']] },
        c: { lines: [[O, 'BAIK. SAYA PULANG DULU.', 'ALRIGHT. I WILL HEAD HOME.']],
        choices: [
          ['MAMPIR LAGI, OM. SAYA PERBAIKI GARAMNYA.', 'COME AGAIN. I WILL FIX THE SALT.', 1, 'warm'],
          ['HATI-HATI, OM.', 'TAKE CARE.', 0, 'plain'],
          ['IYA, OM.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[O, 'JAGA LIDAHMU, JAGA HATIMU. DUA-DUANYA ALAT MASAK TERBAIK.', 'KEEP YOUR TONGUE AND YOUR HEART. THEY ARE YOUR BEST TOOLS.'], [O, 'SALAM DARI KUCING SAYA.', 'MY CAT SENDS HIS REGARDS.']], end: 'done' },
      plain: { lines: [[O, 'TERIMA KASIH. MASAKANMU JUJUR, SEPERTI KATA ORANG.', 'THANK YOU. YOUR COOKING IS HONEST, JUST AS THEY SAID.']], end: 'done' },
      cold: { lines: [[O, 'NILAI? MAKANAN BUKAN UJIAN, NAK. SELAMAT MALAM.', 'A SCORE? FOOD IS NOT AN EXAM. GOOD NIGHT.']], end: 'done' },
    },
  });
  mealIntro(T, 'kk', [
    [O, 'SELAMAT MALAM. KATANYA WARUNG INI MASAKANNYA JUJUR. SAYA MAU MEMBUKTIKAN SENDIRI.', 'GOOD EVENING. THEY SAY THIS SHOP COOKS HONESTLY. I WANT TO SEE FOR MYSELF.'],
    [O, 'SAYA PESAN {DISH1}. JANGAN GUGUP, SAYA SUDAH PENSIUN.', 'I WILL HAVE {DISH1}. DO NOT BE NERVOUS, I AM RETIRED.']]);
  EVENT_DEFS.koki = mealChatDef({
    key: 'kk', prio: 22, cast: [BENNY], names: [['OM BENNY - MANTAN KOKI HOTEL', 'MR. BENNY - RETIRED HOTEL CHEF']],
    window: [1110, 1250], chance: 0.3, fromDay: 18, talk: T,
    arrive: 'MANTAN KOKI HOTEL MAMPIR', orderNudge: 'OM BENNY PESAN MAKAN MALAM', endNudge: 'OM BENNY PULANG',
  });
}

// ======================= PENGAMEN DEPAN WARUNG =======================
{
  const J = 0;
  const JOJO = { seed: 990044, skin: 4, hairColor: 0, hair: 4, clothes: 6, clothColor: 6, eyes: 3, nose: 1, mouth: 2, face: 0, extra: 6, scarf: 3 };
  const T = buildRounds('pg', {
    rounds: [
      { w: { lines: [[J, 'SAYA JOJO. GITAR INI SUDAH LIMA BELAS TAHUN IKUT SAYA. SENARNYA SUDAH GANTI RATUSAN KALI.', 'I AM JOJO. THIS GUITAR HAS BEEN WITH ME FIFTEEN YEARS. HUNDREDS OF NEW STRINGS.']],
        choices: [
          ['SUARA BANG JOJO SAYA DENGAR TIAP SORE.', 'I HEAR YOU EVERY EVENING.', 1],
          ['GITARNYA BAGUS, BANG.', 'NICE GUITAR.', 1],
          ['NGAMEN DAPATNYA BERAPA, BANG?', 'HOW MUCH DOES BUSKING PAY?', 0]] } },
      { w: { lines: [[J, 'KAKAK DENGAR? WAH, SAYA KIRA SUARA SAYA KALAH SAMA SUARA WAJAN.', 'YOU HEAR ME? I THOUGHT YOUR WOK DROWNED ME OUT.']],
        choices: [
          ['MALAH JADI TEMAN SAYA MASAK.', 'IT KEEPS ME COMPANY WHILE I COOK.', 1],
          ['LAGU YANG TENTANG HUJAN ITU BAGUS.', 'THE SONG ABOUT RAIN IS GOOD.', 1],
          ['KADANG AGAK BERISIK, BANG.', 'SOMETIMES IT IS A BIT LOUD.', -1]] },
        c: { lines: [[J, 'MAAF, KAK. BANYAK ORANG TIDAK SUKA PENGAMEN. SAYA MENGERTI.', 'SORRY. MANY PEOPLE DISLIKE BUSKERS. I UNDERSTAND.']],
        choices: [
          ['SAYA TIDAK BEGITU, BANG.', 'I AM NOT ONE OF THEM.', 2],
          ['TERGANTUNG LAGUNYA.', 'DEPENDS ON THE SONG.', 0],
          ['MEMANG KADANG MENGGANGGU.', 'IT CAN BE ANNOYING.', -1]] } },
      { w: { lines: [[J, 'ITU LAGU SAYA SENDIRI. SAYA TULIS WAKTU KEHUJANAN DI HALTE, TIDAK PUNYA ONGKOS PULANG.', 'THAT ONE IS MINE. I WROTE IT STUCK AT A BUS STOP IN THE RAIN, NO FARE HOME.']],
        choices: [
          ['LAGU YANG BAGUS MEMANG LAHIR DARI SUSAH.', 'GOOD SONGS COME FROM HARD TIMES.', 1],
          ['BANG JOJO BIKIN LAGU SENDIRI?', 'YOU WRITE YOUR OWN SONGS?', 1],
          ['KENAPA TIDAK MINTA TOLONG?', 'WHY NOT ASK FOR HELP?', 0]] },
        c: { lines: [[J, 'MAKANANNYA ENAK, KAK. BIASANYA SAYA CUMA MAKAN GORENGAN.', 'THIS IS GOOD. USUALLY I ONLY EAT FRITTERS.']],
        choices: [
          ['SESEKALI HARUS MAKAN YANG BENAR, BANG.', 'YOU NEED A REAL MEAL SOMETIMES.', 2],
          ['GORENGAN JUGA ENAK.', 'FRITTERS ARE GOOD TOO.', 1],
          ['PANTAS KURUS.', 'NO WONDER YOU ARE THIN.', -1]] } },
      { w: { lines: [[J, 'SAYA PUNYA TIGA PULUH LAGU. TAPI ORANG MINTANYA LAGU YANG SUDAH TERKENAL.', 'I HAVE THIRTY SONGS. BUT PEOPLE ONLY REQUEST FAMOUS ONES.']],
        choices: [
          ['NYANYIKAN SAJA LAGU SENDIRI, BANG.', 'SING YOUR OWN ANYWAY.', 1],
          ['LAMA-LAMA LAGU ABANG JUGA TERKENAL.', 'YOURS WILL GET FAMOUS TOO.', 1],
          ['YA, ORANG MAUNYA YANG DIKENAL.', 'PEOPLE LIKE WHAT THEY KNOW.', 0]] },
        c: { lines: [[J, 'KAKAK DIAM SAJA. SAYA TERLALU BANYAK OMONG, YA?', 'YOU ARE QUIET. AM I TALKING TOO MUCH?']],
        choices: [
          ['TIDAK, BANG. SAYA MENDENGARKAN.', 'NO. I AM LISTENING.', 2],
          ['SEDIKIT, BANG.', 'A LITTLE.', 0],
          ['IYA, BANG.', 'YES.', -1]] } },
      { w: { lines: [[J, 'DULU SAYA HAMPIR REKAMAN. PRODUSERNYA KABUR MEMBAWA UANG MUKA SAYA.', 'I ALMOST GOT A RECORD DEAL. THE PRODUCER RAN OFF WITH MY DEPOSIT.']],
        choices: [
          ['JAHAT SEKALI ORANG ITU.', 'WHAT A TERRIBLE PERSON.', 1],
          ['TAPI ABANG TIDAK BERHENTI MENYANYI.', 'BUT YOU NEVER STOPPED SINGING.', 1],
          ['HARUSNYA ABANG LAPOR.', 'YOU SHOULD HAVE REPORTED IT.', 0]] },
        c: { lines: [[J, 'KAKAK SUKA MUSIK APA? RADIO DI WARUNG INI SERING MEMUTAR LAGU LAMA.', 'WHAT MUSIC DO YOU LIKE? YOUR RADIO PLAYS OLD SONGS A LOT.']],
        choices: [
          ['YANG TENANG, BANG. TEMAN MASAK.', 'CALM ONES. GOOD FOR COOKING.', 2],
          ['APA SAJA, BANG.', 'ANYTHING.', 1],
          ['SAYA TIDAK TERLALU DENGAR.', 'I DO NOT REALLY LISTEN.', -1]] } },
      { w: { lines: [[J, 'SEKARANG SAYA NYANYI UNTUK DIRI SENDIRI SAJA. UANGNYA BONUS.', 'NOW I SING FOR MYSELF. THE MONEY IS A BONUS.']],
        choices: [
          ['ITU CARA TERBAIK BERMUSIK.', 'THAT IS THE BEST WAY TO MAKE MUSIC.', 1],
          ['SAMA SEPERTI SAYA MASAK, BANG.', 'THAT IS HOW I COOK.', 1],
          ['TAPI KAN TETAP HARUS MAKAN, BANG.', 'BUT YOU STILL HAVE TO EAT.', 0]] },
        c: { lines: [[J, 'BOLEH SAYA MINTA IZIN? SAYA MAU NGAMEN DI DEPAN WARUNG INI SETIAP SORE.', 'MAY I ASK PERMISSION? I WOULD LIKE TO BUSK OUT FRONT EVERY EVENING.']],
        choices: [
          ['TENTU, BANG. PEMBELI SAYA SUKA.', 'OF COURSE. MY CUSTOMERS LIKE IT.', 2],
          ['ASAL TIDAK TERLALU KERAS.', 'IF IT IS NOT TOO LOUD.', 1],
          ['JANGAN TIAP HARI, BANG.', 'NOT EVERY DAY.', -1]] } },
      { w: { lines: [[J, 'KAK, BOLEH SAYA NYANYIKAN SATU LAGU? ANGGAP SAJA BAYAR TEMPAT DUDUK.', 'MAY I SING ONE SONG? CALL IT RENT FOR THE SEAT.']],
        choices: [
          ['SILAKAN, BANG. LAGU SENDIRI, YA.', 'PLEASE. ONE OF YOURS.', 1],
          ['BOLEH, YANG PELAN SAJA.', 'SURE, SOMETHING SOFT.', 1],
          ['TIDAK USAH, BANG.', 'NO NEED.', -1]] },
        c: { lines: [[J, 'SUDAH SORE. SAYA HARUS KE PERSIMPANGAN, ORANG MULAI PULANG KERJA.', 'IT IS GETTING LATE. I SHOULD GO TO THE CROSSING, PEOPLE ARE HEADING HOME.']],
        choices: [
          ['SEMOGA RAMAI, BANG.', 'HOPE IT IS A GOOD CROWD.', 2],
          ['IYA, BANG.', 'OKAY.', 0],
          ['SILAKAN.', 'GO AHEAD.', -1]] } },
      { w: { lines: [
        [J, '(BERNYANYI PELAN) ...DI WARUNG SENJA LAMPU MENYALA, HUJAN PUN SINGGAH SEBENTAR...', '(SINGING SOFTLY) ...AT WARUNG SENJA THE LIGHTS ARE ON, EVEN THE RAIN STOPS BY...'],
        [J, 'ITU LAGU BARU. JUDULNYA WARUNG SENJA. BARU SAYA TULIS SAMBIL MAKAN TADI.', 'THAT ONE IS NEW. IT IS CALLED WARUNG SENJA. I WROTE IT WHILE EATING.']],
        choices: [
          ['BANG... ITU INDAH SEKALI.', 'THAT IS BEAUTIFUL.', 1, 'warm'],
          ['TERIMA KASIH, BANG.', 'THANK YOU.', 0, 'plain'],
          ['LUMAYAN, BANG.', 'NOT BAD.', -1, 'cold']] },
        c: { lines: [[J, 'SAYA PAMIT, KAK. TERIMA KASIH MAKANANNYA.', 'I WILL GO NOW. THANKS FOR THE FOOD.']],
        choices: [
          ['SAYA TUNGGU LAGUNYA BESOK SORE, BANG.', 'I WILL LISTEN FOR YOU TOMORROW.', 1, 'warm'],
          ['SAMA-SAMA, BANG.', 'YOU ARE WELCOME.', 0, 'plain'],
          ['IYA.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[J, 'LAGU INI SAYA NYANYIKAN TIAP SORE DI DEPAN. SUPAYA SEMUA ORANG TAHU WARUNG INI.', 'I WILL SING IT OUT FRONT EVERY EVENING. SO EVERYONE KNOWS THIS SHOP.']], end: 'done' },
      plain: { lines: [[J, 'SAMA-SAMA, KAK. SAMPAI KETEMU DI DEPAN.', 'ANYTIME. SEE YOU OUT FRONT.']], end: 'done' },
      cold: { lines: [[J, 'HEHE, IYA, KAK. NAMANYA JUGA LAGU BARU.', 'HEH, FAIR. IT IS A NEW SONG.']], end: 'done' },
    },
  });
  mealIntro(T, 'pg', [
    [J, 'PERMISI, KAK. SAYA BIASA NGAMEN DI DEPAN, TAPI HARI INI SAYA MAU JADI PEMBELI.', 'EXCUSE ME. I USUALLY BUSK OUT FRONT, BUT TODAY I AM A CUSTOMER.'],
    [J, 'SAYA PESAN {DISH1}. HASIL NYANYI SEHARIAN, CUKUP KOK.', 'I WILL HAVE {DISH1}. A DAY OF SINGING COVERS IT.']]);
  EVENT_DEFS.pengamen = mealChatDef({
    key: 'pg', prio: 23, cast: [JOJO], names: [['BANG JOJO - PENGAMEN', 'JOJO - STREET MUSICIAN']],
    window: [900, 1080], chance: 0.3, fromDay: 14, talk: T,
    arrive: 'PENGAMEN DEPAN WARUNG MASUK UNTUK MAKAN', orderNudge: 'BANG JOJO PESAN MAKAN', endNudge: 'BANG JOJO KEMBALI KE PERSIMPANGAN',
  });
}

// ======================= PELANCONG DARI OSAKA =======================
{
  const K = 0;
  const KENJI = { seed: 990045, skin: 0, hairColor: 0, hair: 2, clothes: 3, clothColor: 2, eyes: 1, nose: 0, mouth: 0, face: 0, extra: 0, scarf: 2 };
  const T = buildRounds('tr', {
    rounds: [
      { w: { lines: [[K, 'SAYA DARI OSAKA. TIGA BULAN JALAN-JALAN, BAWA TAS SAJA, TANPA RENCANA.', 'I AM FROM OSAKA. THREE MONTHS OF TRAVEL, JUST A BACKPACK, NO PLAN.']],
        choices: [
          ['SELAMAT DATANG DI KOTA KAMI!', 'WELCOME TO OUR TOWN!', 1],
          ['TANPA RENCANA? BERANI SEKALI.', 'NO PLAN? BRAVE.', 1],
          ['OSAKA? JAUH SEKALI.', 'OSAKA? THAT IS FAR.', 0]] } },
      { w: { lines: [[K, 'DI OSAKA ORANG BILANG: KUIDAORE. ARTINYA... MAKAN SAMPAI BANGKRUT.', 'IN OSAKA WE SAY: KUIDAORE. IT MEANS... EAT UNTIL YOU GO BROKE.']],
        choices: [
          ['HAHA, DI SINI JUGA BEGITU!', 'HA, SAME HERE!', 1],
          ['JADI ITU SEBABNYA KENJI KE SINI?', 'SO THAT IS WHY YOU CAME?', 1],
          ['JANGAN SAMPAI BANGKRUT, YA.', 'DO NOT GO BROKE, THOUGH.', 0]] },
        c: { lines: [[K, 'MAAF... SAYA SALAH BICARA? ORANG DI SINI SANGAT SOPAN, SAYA TAKUT SALAH.', 'SORRY... DID I SAY SOMETHING WRONG? PEOPLE HERE ARE SO POLITE.']],
        choices: [
          ['TIDAK, KENJI. BAHASAMU BAGUS.', 'NOT AT ALL. YOU SPEAK WELL.', 2],
          ['SANTAI SAJA.', 'RELAX.', 0],
          ['AGAK SUSAH DIMENGERTI.', 'IT IS A BIT HARD TO FOLLOW.', -1]] } },
      { w: { lines: [[K, 'INI ENAK! PEDAS... TAPI ENAK. LIDAH SAYA TERBAKAR, TAPI TANGAN SAYA TIDAK MAU BERHENTI.', 'THIS IS GOOD! SPICY... BUT GOOD. MY TONGUE IS ON FIRE BUT MY HAND WILL NOT STOP.']],
        choices: [
          ['MAU AIR, KENJI?', 'WANT SOME WATER?', 1],
          ['ITU TANDA MASAKAN ENAK.', 'THAT IS THE SIGN OF GOOD FOOD.', 1],
          ['MAAF, MUNGKIN TERLALU PEDAS.', 'SORRY, MAYBE TOO SPICY.', 0]] },
        c: { lines: [[K, 'DI JEPANG KAMI BILANG ITADAKIMASU SEBELUM MAKAN. DI SINI BILANG APA?', 'IN JAPAN WE SAY ITADAKIMASU BEFORE EATING. WHAT DO YOU SAY HERE?']],
        choices: [
          ['BIASANYA BERDOA, LALU SELAMAT MAKAN.', 'WE USUALLY PRAY, THEN SAY SELAMAT MAKAN.', 2],
          ['SELAMAT MAKAN, KENJI.', 'SELAMAT MAKAN, KENJI.', 1],
          ['LANGSUNG MAKAN SAJA.', 'WE JUST EAT.', 0]] } },
      { w: { lines: [[K, 'NENEK SAYA PUNYA WARUNG KECIL DI OSAKA. JUAL OKONOMIYAKI. SEPERTI INI, KECIL DAN HANGAT.', 'MY GRANDMA HAD A TINY SHOP IN OSAKA. OKONOMIYAKI. LIKE THIS ONE, SMALL AND WARM.']],
        choices: [
          ['MASIH BUKA SAMPAI SEKARANG?', 'IS IT STILL OPEN?', 1],
          ['PANTAS KENJI BETAH DI SINI.', 'NO WONDER YOU FEEL AT HOME.', 1],
          ['OKONOMI... APA ITU?', 'OKONOMI... WHAT?', 1]] },
        c: { lines: [[K, 'TEMPAT INI SEPI. APA SELALU SEPI SIANG HARI?', 'IT IS QUIET HERE. IS IT ALWAYS QUIET AT NOON?']],
        choices: [
          ['KEBETULAN SAJA. BIASANYA RAMAI.', 'JUST TODAY. USUALLY IT IS BUSY.', 2],
          ['KADANG-KADANG.', 'SOMETIMES.', 0],
          ['IYA, SEPI.', 'YES, QUIET.', -1]] } },
      { w: { lines: [[K, 'NENEK SUDAH TIADA. WARUNGNYA SEKARANG JADI PARKIRAN. SAYA BERKELANA MENCARI RASA ITU LAGI.', 'GRANDMA IS GONE. HER SHOP IS A PARKING LOT NOW. I TRAVEL TO FIND THAT FEELING AGAIN.']],
        choices: [
          ['SEMOGA DI SINI KENJI MENEMUKANNYA.', 'I HOPE YOU FIND IT HERE.', 1],
          ['RASA RUMAH MEMANG SUSAH DICARI.', 'THE TASTE OF HOME IS HARD TO FIND.', 1],
          ['SAYANG SEKALI, YA.', 'THAT IS A SHAME.', 0]] },
        c: { lines: [[K, 'BOLEH SAYA FOTO MAKANANNYA? UNTUK IBU SAYA DI JEPANG.', 'MAY I PHOTOGRAPH THE FOOD? FOR MY MOTHER IN JAPAN.']],
        choices: [
          ['BOLEH, FOTO SAJA YANG BANYAK.', 'SURE, TAKE AS MANY AS YOU LIKE.', 2],
          ['BOLEH.', 'SURE.', 1],
          ['CEPAT SAJA, YA.', 'MAKE IT QUICK.', -1]] } },
      { w: { lines: [[K, 'KAK, AJARI SAYA SATU KATA. KATA YANG PALING SERING KAKAK PAKAI DI WARUNG.', 'TEACH ME ONE WORD. THE WORD YOU USE MOST IN THIS SHOP.']],
        choices: [
          ['TERIMA KASIH.', 'TERIMA KASIH. IT MEANS THANK YOU.', 1],
          ['SILAKAN.', 'SILAKAN. IT MEANS PLEASE, GO AHEAD.', 1],
          ['AWAS PANAS!', 'AWAS PANAS! IT MEANS CAREFUL, HOT!', 1]] },
        c: { lines: [[K, 'SORE INI SAYA NAIK BUS KE PELABUHAN. KAPALNYA KE PULAU LAIN.', 'THIS EVENING I TAKE THE BUS TO THE HARBOR. MY BOAT GOES TO ANOTHER ISLAND.']],
        choices: [
          ['PERJALANANNYA PASTI SERU.', 'WHAT A TRIP THAT WILL BE.', 2],
          ['HATI-HATI, YA.', 'BE CAREFUL.', 1],
          ['JANGAN SAMPAI KETINGGALAN.', 'DO NOT MISS IT.', 0]] } },
      { w: { lines: [[K, 'SAYA TULIS DI BUKU HARIAN: HARI KESEMBILAN PULUH, WARUNG SENJA, PERUT DAN HATI KENYANG.', 'IN MY DIARY: DAY NINETY, WARUNG SENJA, FULL STOMACH AND FULL HEART.']],
        choices: [
          ['TULIS JUGA NAMA SAYA, KENJI.', 'WRITE MY NAME TOO.', 1],
          ['ITU HALAMAN YANG BAGUS.', 'THAT IS A GOOD PAGE.', 1],
          ['SEMBILAN PULUH HARI? LAMA JUGA.', 'NINETY DAYS? LONG TRIP.', 0]] },
        c: { lines: [[K, 'TERIMA KASIH SUDAH SABAR DENGAN BAHASA SAYA.', 'THANK YOU FOR BEING PATIENT WITH MY LANGUAGE.']],
        choices: [
          ['BAHASAMU LEBIH BAIK DARI BAHASA JEPANG SAYA.', 'BETTER THAN MY JAPANESE.', 2],
          ['SAMA-SAMA, KENJI.', 'YOU ARE WELCOME.', 1],
          ['IYA, AGAK SUSAH.', 'YES, IT WAS HARD.', -1]] } },
      { w: { lines: [[K, 'KALAU NANTI SAYA BUKA WARUNG DI OSAKA, FOTO MAKANAN INI SAYA PASANG DI DINDING.', 'IF I OPEN A SHOP IN OSAKA ONE DAY, A PHOTO OF THIS FOOD GOES ON THE WALL.']],
        choices: [
          ['DAN SAYA PASANG FOTO KENJI DI SINI.', 'AND I WILL HANG YOUR PHOTO HERE.', 1, 'warm'],
          ['SEMOGA TERWUJUD, KENJI.', 'I HOPE IT COMES TRUE.', 0, 'plain'],
          ['JANGAN LUPA BAYAR ROYALTI.', 'DO NOT FORGET MY ROYALTIES.', -1, 'cold']] },
        c: { lines: [[K, 'SAYA PERGI DULU. TERIMA KASIH, WARUNG SENJA.', 'I WILL GO NOW. THANK YOU, WARUNG SENJA.']],
        choices: [
          ['SELAMAT JALAN, KENJI. SAYONARA!', 'SAFE TRAVELS, KENJI. SAYONARA!', 1, 'warm'],
          ['HATI-HATI, YA.', 'TAKE CARE.', 0, 'plain'],
          ['IYA.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[K, 'ARIGATOU... EH, TERIMA KASIH! SUATU HARI SAYA PASTI KEMBALI.', 'ARIGATOU... I MEAN, TERIMA KASIH! I WILL COME BACK SOMEDAY.']], end: 'done' },
      plain: { lines: [[K, 'TERIMA KASIH! SELAMAT... SORE? SIANG? HAHA.', 'THANK YOU! GOOD... AFTERNOON? EVENING? HA.']], end: 'done' },
      cold: { lines: [[K, 'HAHA... BAIK. SAYA BAYAR SEKARANG.', 'HA... OKAY. I WILL PAY NOW.']], end: 'done' },
    },
  });
  mealIntro(T, 'tr', [
    [K, 'SE-LA-MAT SIANG! SAYA KENJI. MAAF, BAHASA INDONESIA SAYA... SEDIKIT.', 'GOOD AFTERNOON! I AM KENJI. SORRY, MY INDONESIAN IS... A LITTLE.'],
    [K, 'SAYA MAU... {DISH1}? BETUL CARA BACANYA?', 'I WOULD LIKE... {DISH1}? DID I SAY IT RIGHT?']]);
  EVENT_DEFS.turis = mealChatDef({
    key: 'tr', prio: 24, cast: [KENJI], names: [['KENJI - PELANCONG DARI OSAKA', 'KENJI - TRAVELER FROM OSAKA']],
    window: [660, 840], chance: 0.3, fromDay: 16, talk: T,
    arrive: 'PELANCONG DARI JEPANG MAMPIR', orderNudge: 'KENJI PESAN MAKAN SIANG', endNudge: 'KENJI MELANJUTKAN PERJALANAN',
  });
}

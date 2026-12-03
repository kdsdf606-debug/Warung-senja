// Event "makan sambil ngobrol" sekali jadi, batch 2 (pakai mealChatDef dari event-meal.js):
//  - arisan  : ibu-ibu arisan dadakan (4 tamu)          sore, mulai hari ke-12
//  - ronda   : bapak-bapak ronda sebelum keliling (4)  malam, mulai hari ke-18
//  - galau   : ADIT, anak muda patah hati               malam, mulai hari ke-8
//  - satpam  : PAK BAMBANG, satpam toko seberang        malam, mulai hari ke-20
//  - pelari  : RIO, pelari pagi                         pagi, mulai hari ke-9
//  - murid   : BU LARAS membawa tiga murid kelas dua    siang, mulai hari ke-25 (anak-anak di dapur, tidak duduk)

// ======================= IBU-IBU ARISAN =======================
{
  const R = 0, E = 1, T_ = 2, W = 3;
  const ENDANG = { seed: 990013, skin: 2, hairColor: 0, hair: 9, clothes: 2, clothColor: 3, eyes: 1, nose: 1, mouth: 2, face: 1, extra: 0, scarf: 3 };
  const TINI = { seed: 990014, skin: 1, hairColor: 2, hair: 5, clothes: 0, clothColor: 4, eyes: 4, nose: 0, mouth: 0, face: 0, extra: 4, scarf: 4 };
  const WATI = { seed: 990015, skin: 4, hairColor: 1, hair: 6, clothes: 2, clothColor: 1, eyes: 2, nose: 4, mouth: 5, face: 1, extra: 0, scarf: 1 };
  const RATIH = { seed: 990007, skin: 1, hairColor: 1, hair: 8, clothes: 2, clothColor: 4, eyes: 1, nose: 0, mouth: 2, face: 1, extra: 4, scarf: 4 };
  const T = buildRounds('x', {
    rounds: [
      { w: { lines: [[R, 'BIASANYA ARISAN DI RUMAH BU ENDANG, TAPI DAPURNYA SEDANG DIRENOVASI. JADI KAMI PINDAH KE SINI.', 'OUR GROUP USUALLY MEETS AT ENDANG\'S, BUT HER KITCHEN IS BEING REDONE. SO WE CAME HERE.'], [E, 'TIDAK APA-APA, KAN, KAK? KAMI JANJI TIDAK BERISIK.', 'THAT IS OKAY, RIGHT? WE PROMISE TO KEEP IT DOWN.']],
        choices: [
          ['SILAKAN, BU. WARUNG SAYA JADI RAMAI.', 'PLEASE, LADIES. MY SHOP GETS LIVELY.', 1],
          ['JANJI TIDAK BERISIK? HAHA, KITA LIHAT.', 'KEEP IT DOWN? HA, WE WILL SEE.', 1],
          ['ASAL MEJANYA TIDAK DIPAKAI LAMA.', 'JUST DO NOT HOG THE COUNTER.', -1]] } },
      { w: { lines: [[T_, 'BAIK, KOCOKAN ARISAN BULAN INI! SIAPA YANG KELUAR... BU WATI!', 'ALRIGHT, THIS MONTH\'S DRAW! THE NAME IS... WATI!'], [W, 'ALHAMDULILLAH! PAS SEKALI, ANAK SAYA MAU MASUK SEKOLAH.', 'THANK GOODNESS! PERFECT TIMING, MY KID STARTS SCHOOL SOON.']],
        choices: [
          ['SELAMAT, BU WATI!', 'CONGRATULATIONS, WATI!', 1],
          ['WAH, REZEKI DI WARUNG SAYA.', 'LUCK STRIKES IN MY SHOP.', 1],
          ['ARISAN ITU PERSIS SEPERTI UNDIAN, YA.', 'IT IS LIKE A LOTTERY, HUH.', 0]] },
        c: { lines: [[R, 'KAK, KAMI MEMANG BERISIK. TAPI KAMI PESAN BANYAK, KOK.', 'WE ARE LOUD, YES. BUT WE ORDER A LOT.']],
        choices: [
          ['HAHA, ITU TAWARAN YANG ADIL.', 'HA, FAIR DEAL.', 2],
          ['IYA, BU, SILAKAN.', 'SURE, GO AHEAD.', 0],
          ['SEDIKIT PELAN, YA, BU.', 'A LITTLE QUIETER, PLEASE.', -1]] } },
      { w: { lines: [[E, 'EH, KALIAN DENGAR? KATANYA MBAH KARTO SEKARANG DUDUK DI BENGKEL DIMAS. KURSI KHUSUS DEKAT PINTU!', 'DID YOU HEAR? MBAH KARTO SITS AT DIMAS\'S WORKSHOP NOW. HIS OWN CHAIR BY THE DOOR!'], [R, 'SUDAH LAMA, BU ENDANG. SAYA TAHU DULUAN.', 'OLD NEWS, ENDANG. I KNEW FIRST.']],
        choices: [
          ['BU RATIH MEMANG SELALU TAHU DULUAN.', 'MRS. RATIH ALWAYS KNOWS FIRST.', 1],
          ['KABAR DI JALAN INI CEPAT SEKALI.', 'NEWS ON THIS STREET TRAVELS FAST.', 1],
          ['SAYA TIDAK MAU IKUT GOSIP, BU.', 'I STAY OUT OF GOSSIP.', -1]] },
        c: { lines: [[T_, 'KAK, INI RESEPNYA RAHASIA, YA? BUMBUNYA BEDA DARI WARUNG LAIN.', 'IS THIS A SECRET RECIPE? THE SEASONING TASTES DIFFERENT.']],
        choices: [
          ['RAHASIA DAPUR, BU.', 'KITCHEN SECRET.', 2],
          ['CUMA SABAR SAJA, BU.', 'JUST PATIENCE.', 1],
          ['BIASA SAJA, BU.', 'NOTHING SPECIAL.', 0]] } },
      { w: { lines: [[W, 'BU TINI, ANAKMU YANG KULIAH ITU SUDAH LULUS?', 'TINI, DID YOUR KID FINISH UNIVERSITY?'], [T_, 'SUDAH! SEKARANG KERJA DI BANK. TIAP TELEPON CUMA BILANG: SIBUK, BU.', 'YES! WORKS AT A BANK NOW. EVERY CALL IT IS: BUSY, MOM.']],
        choices: [
          ['ANAK ZAMAN SEKARANG MEMANG SIBUK, BU.', 'KIDS THESE DAYS ARE BUSY.', 1],
          ['TAPI PASTI IBU BANGGA.', 'BUT YOU MUST BE PROUD.', 1],
          ['NANTI JUGA PULANG, BU.', 'THEY WILL VISIT EVENTUALLY.', 0]] },
        c: { lines: [[E, 'KAK, KERUPUKNYA RENYAH SEKALI. BELI DI MANA?', 'THESE CRACKERS ARE SO CRUNCHY. WHERE DO YOU BUY THEM?']],
        choices: [
          ['DI TOKO MAKMUR, BU. RAHASIANYA TOPLES TERTUTUP.', 'TOKO MAKMUR. THE SECRET IS A SEALED JAR.', 2],
          ['RAHASIA, BU.', 'A SECRET.', 0],
          ['DI TOKO BIASA SAJA.', 'JUST A REGULAR STORE.', 0]] } },
      { w: { lines: [[R, 'KAK, KAMU SUDAH MENIKAH? BU ENDANG PUNYA KEPONAKAN, LHO.', 'ARE YOU MARRIED? ENDANG HAS A NEPHEW, YOU KNOW.'], [E, 'GANTENG, KERJANYA DI KANTOR POS!', 'HANDSOME, WORKS AT THE POST OFFICE!']],
        choices: [
          ['HAHA, SAYA MENIKAH DENGAN WARUNG INI, BU.', 'HA, I AM MARRIED TO THIS SHOP.', 1],
          ['KENALKAN SAJA DULU, BU.', 'INTRODUCE US FIRST, THEN.', 1],
          ['TOLONG JANGAN, BU.', 'PLEASE DO NOT.', 0]] },
        c: { lines: [[W, 'MAAF, KAK, KAMI KALAU SUDAH NGOBROL LUPA WAKTU.', 'SORRY, WHEN WE START TALKING WE LOSE TRACK OF TIME.']],
        choices: [
          ['SANTAI, BU. WARUNG SEDANG SEPI.', 'RELAX. IT IS A QUIET HOUR.', 2],
          ['TIDAK APA-APA.', 'IT IS FINE.', 0],
          ['MEMANG SUDAH LAMA, BU.', 'IT HAS BEEN A WHILE.', -1]] } },
      { w: { lines: [[T_, 'ARISAN BULAN DEPAN DI SINI LAGI SAJA, YA? MAKANANNYA ENAK, TIDAK PERLU MASAK.', 'NEXT MONTH\'S GATHERING HERE AGAIN? THE FOOD IS GOOD AND NOBODY HAS TO COOK.'], [W, 'SETUJU! TUAN RUMAH JADI IKUT MAKAN, TIDAK REPOT.', 'AGREED! THE HOST GETS TO EAT TOO, NO FUSS.']],
        choices: [
          ['BOLEH, BU. NANTI SAYA SIAPKAN MEJA.', 'SURE. I WILL SAVE THE COUNTER.', 1],
          ['ASAL SEMUA PESAN, BU, HAHA.', 'AS LONG AS EVERYONE ORDERS, HA.', 1],
          ['LIHAT NANTI, BU.', 'WE WILL SEE.', 0]] },
        c: { lines: [[R, 'BAJU KERJAMU SUDAH DITAMBAL BELUM, KAK? NANTI SAYA TAGIH DI DEPAN SEMUA IBU-IBU.', 'DID YOU EVER GET THAT SHIRT PATCHED? I WILL SHAME YOU IN FRONT OF EVERYONE.']],
        choices: [
          ['AMPUN, BU. BESOK SAYA BAWA.', 'MERCY. I WILL BRING IT TOMORROW.', 2],
          ['HAHA, BELUM, BU.', 'HA, NOT YET.', 1],
          ['NANTI SAJA, BU.', 'LATER.', -1]] } },
      { w: { lines: [[E, 'KITA FOTO BERSAMA, YA! KAK, TOLONG FOTOKAN. YANG BAGUS, JANGAN KELIHATAN GEMUK.', 'GROUP PHOTO! WOULD YOU TAKE IT? A GOOD ONE, DO NOT MAKE US LOOK FAT.']],
        choices: [
          ['SIAP. SATU, DUA, TIGA... SENYUM!', 'READY. ONE, TWO, THREE... SMILE!', 1],
          ['MIRING SEDIKIT, BU, BIAR LANGSING.', 'TILT A LITTLE, IT IS SLIMMING.', 1],
          ['SAYA SEDANG SIBUK, BU.', 'I AM BUSY RIGHT NOW.', -1]] },
        c: { lines: [[T_, 'KAK, BOLEH MINTA KERUPUK LAGI? NGOBROL BIKIN LAPAR.', 'MORE CRACKERS, PLEASE? TALKING MAKES US HUNGRY.']],
        choices: [
          ['BOLEH, BU, AMBIL SAJA.', 'HELP YOURSELF.', 2],
          ['KERUPUKNYA BAYAR, YA, BU.', 'CRACKERS ARE EXTRA.', 0],
          ['SUDAH HABIS, BU.', 'ALL GONE.', -1]] } },
      { w: { lines: [[W, 'TERIMA KASIH, KAK. SUDAH LAMA KAMI TIDAK TERTAWA SEBANYAK INI.', 'THANK YOU. WE HAVE NOT LAUGHED THIS MUCH IN A LONG TIME.']],
        choices: [
          ['SAYA JUGA IKUT TERHIBUR, BU.', 'YOU ENTERTAINED ME TOO.', 1, 'warm'],
          ['SAMA-SAMA, BU.', 'YOU ARE WELCOME.', 0, 'plain'],
          ['TELINGA SAYA SAMPAI PANAS, BU.', 'MY EARS ARE RINGING.', -1, 'cold']] },
        c: { lines: [[R, 'SUDAH, IBU-IBU. KITA HABISKAN, LALU PULANG.', 'ALRIGHT, LADIES. LET US FINISH AND GO.']],
        choices: [
          ['TERIMA KASIH SUDAH ARISAN DI SINI.', 'THANKS FOR MEETING HERE.', 1, 'warm'],
          ['SILAKAN, BU.', 'GO AHEAD.', 0, 'plain'],
          ['IYA, BU.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[E, 'FOTONYA NANTI SAYA CETAK, SATU BUAT WARUNG!', 'I WILL PRINT THE PHOTO, ONE COPY FOR THE SHOP!'], [R, 'SAMPAI ARISAN BULAN DEPAN, KAK.', 'SEE YOU AT NEXT MONTH\'S GATHERING.']], end: 'done' },
      plain: { lines: [[T_, 'TERIMA KASIH, KAK.', 'THANK YOU.'], [W, 'PERMISI.', 'GOODBYE.']], end: 'done' },
      cold: { lines: [[E, 'IYA, IYA, KAMI PULANG.', 'FINE, WE ARE GOING.'], [R, 'MAAF BERISIK, KAK.', 'SORRY FOR THE NOISE.']], end: 'done' },
    },
  });
  mealIntro(T, 'x', [
    [R, 'KAK! MASIH ADA TEMPAT UNTUK EMPAT IBU-IBU LAPAR?', 'ANY ROOM FOR FOUR HUNGRY LADIES?'],
    [R, 'SAYA {DISH1}. BU ENDANG {DISH2}.', '{DISH1} FOR ME. {DISH2} FOR ENDANG.'],
    [T_, 'SAYA {DISH3}, KAK. BU WATI?', '{DISH3} FOR ME. WATI?'],
    [W, 'SAYA {DISH4}. SEKALIAN KERUPUKNYA, YA!', '{DISH4}. AND CRACKERS, PLEASE!']]);
  EVENT_DEFS.arisan = mealChatDef({
    key: 'x', prio: 7, cast: [RATIH, ENDANG, TINI, WATI],
    names: [['BU RATIH - PENJAHIT', 'MRS. RATIH - SEAMSTRESS'], ['BU ENDANG', 'MRS. ENDANG'], ['BU TINI', 'MRS. TINI'], ['BU WATI', 'MRS. WATI']],
    window: [840, 1020], chance: 0.3, fromDay: 12, talk: T,
    arrive: 'IBU-IBU ARISAN DATANG, LIHAT KE DEPAN', orderNudge: 'EMPAT IBU ARISAN PESAN MAKAN', endNudge: 'ARISAN SELESAI',
  });
}

// ======================= BAPAK-BAPAK RONDA =======================
{
  const DR = 0, J = 1, U = 2, DM = 3;
  const DARMO = { seed: 990016, skin: 3, hairColor: 4, hair: 10, clothes: 1, clothColor: 6, eyes: 5, nose: 2, mouth: 1, face: 2, extra: 5, scarf: 6 };
  const JOKO = { seed: 990017, skin: 4, hairColor: 0, hair: 0, clothes: 4, clothColor: 1, eyes: 0, nose: 1, mouth: 2, face: 1, extra: 0, scarf: 1 };
  const UDIN = { seed: 990018, skin: 2, hairColor: 0, hair: 3, clothes: 0, clothColor: 3, eyes: 3, nose: 4, mouth: 4, face: 1, extra: 6, scarf: 3 };
  const DIMAS = { seed: 990008, skin: 3, hairColor: 0, hair: 2, clothes: 6, clothColor: 6, eyes: 0, nose: 1, mouth: 4, face: 0, extra: 0, scarf: 6 };
  const T = buildRounds('y', {
    rounds: [
      { w: { lines: [[DR, 'GILIRAN RONDA KAMI MALAM INI. ISI TENAGA DULU SEBELUM KELILING.', 'OUR NIGHT WATCH SHIFT TONIGHT. WE NEED TO FUEL UP BEFORE THE ROUNDS.'], [J, 'PAK RT, KENTONGANNYA KETINGGALAN DI POS.', 'CHIEF, YOU LEFT THE ALARM DRUM AT THE POST.']],
        choices: [
          ['HAHA, RONDA TANPA KENTONGAN.', 'HA, A WATCH WITHOUT THE DRUM.', 1],
          ['NANTI SAYA PINJAMI PANCI, PAK.', 'YOU CAN BORROW A POT TO BANG.', 1],
          ['RONDA KOK MAKAN DULU, PAK?', 'EATING BEFORE THE WATCH?', -1]] } },
      { w: { lines: [[U, 'MINGGU LALU AYAM PAK HAJI HILANG DUA. KAMI CURIGA MALING.', 'LAST WEEK TWO OF THE HAJI\'S CHICKENS VANISHED. WE SUSPECT A THIEF.'], [DM, 'TERNYATA MUSANG, PAK UDIN. SAYA LIHAT SENDIRI.', 'IT WAS A CIVET, MR. UDIN. I SAW IT MYSELF.']],
        choices: [
          ['MALING BERBULU, HAHA.', 'A FURRY THIEF, HA.', 1],
          ['MUSANG? DI TENGAH KOTA?', 'A CIVET? IN THE CITY?', 1],
          ['KASIHAN PAK HAJI.', 'POOR HAJI.', 0]] },
        c: { lines: [[DR, 'MAAF, KAK. BAPAK-BAPAK KALAU KUMPUL MEMANG BERISIK.', 'SORRY. WHEN US MEN GATHER, IT GETS LOUD.']],
        choices: [
          ['TIDAK APA-APA, PAK. TERIMA KASIH SUDAH MENJAGA.', 'IT IS FINE. THANKS FOR KEEPING WATCH.', 2],
          ['SILAKAN, PAK.', 'GO AHEAD.', 0],
          ['AGAK BERISIK, MEMANG.', 'IT IS A BIT LOUD.', -1]] } },
      { w: { lines: [[J, 'BULAN LALU SAYA LIHAT BAYANGAN PUTIH DI POHON MANGGA. SAYA LARI SAMPAI SANDAL LEPAS.', 'LAST MONTH I SAW A WHITE SHAPE IN THE MANGO TREE. I RAN SO FAST I LOST MY SANDALS.'], [U, 'ITU KUCING BU TINI, JOKO.', 'THAT WAS TINI\'S CAT, JOKO.']],
        choices: [
          ['HAHA, KUCING YANG MENAKUTKAN.', 'HA, A TERRIFYING CAT.', 1],
          ['SANDALNYA KETEMU, MAS?', 'DID YOU FIND THE SANDALS?', 1],
          ['MAS JOKO PENAKUT, YA.', 'YOU SCARE EASILY.', 0]] },
        c: { lines: [[DM, 'KAK, KALAU MALAM WARUNG INI PALING TERANG DI JALAN. KAMI JADI ENAK LEWAT.', 'AT NIGHT YOUR SHOP IS THE BRIGHTEST ON THE STREET. EASIER FOR OUR ROUNDS.']],
        choices: [
          ['SAYA SENANG BISA MEMBANTU.', 'GLAD TO HELP.', 2],
          ['LAMPUNYA MAHAL, LHO, MAS.', 'THE LIGHTS ARE NOT CHEAP.', 0],
          ['BIASA SAJA, MAS.', 'NOTHING SPECIAL.', 0]] } },
      { w: { lines: [[DR, 'POS RONDA KITA ATAPNYA BOCOR. KALAU HUJAN, KAMI RONDA SAMBIL PAYUNGAN.', 'OUR WATCH POST ROOF LEAKS. WHEN IT RAINS, WE KEEP WATCH UNDER UMBRELLAS.']],
        choices: [
          ['KENAPA TIDAK DIPERBAIKI, PAK?', 'WHY NOT FIX IT?', 1],
          ['RONDA SAMBIL PAYUNGAN, ROMANTIS JUGA.', 'WATCH UNDER UMBRELLAS, QUITE ROMANTIC.', 1],
          ['ITU URUSAN RT, PAK.', 'THAT IS A NEIGHBORHOOD MATTER.', 0]] },
        c: { lines: [[U, 'MAKANANNYA ENAK, KAK. BIKIN MATA MELEK SAMPAI SUBUH.', 'THIS FOOD WILL KEEP ME AWAKE UNTIL DAWN.']],
        choices: [
          ['SEMANGAT RONDANYA, PAK.', 'GOOD LUCK ON THE WATCH.', 2],
          ['MAU KOPI SEKALIAN, PAK?', 'WANT A COFFEE TOO?', 1],
          ['JANGAN SAMPAI TERTIDUR, PAK.', 'DO NOT DOZE OFF.', 0]] } },
      { w: { lines: [[DM, 'SAYA BISA BETULKAN ATAPNYA, PAK RT. SEKALIAN MBAH KARTO PEGANG TANGGA.', 'I CAN FIX THE ROOF, CHIEF. MBAH KARTO CAN HOLD THE LADDER.'], [DR, 'NAH, BEGITU! GOTONG ROYONG.', 'THAT IS THE SPIRIT! COMMUNITY WORK.']],
        choices: [
          ['NANTI SAYA KIRIM NASI BUNGKUS.', 'I WILL SEND OVER BOXED MEALS.', 1],
          ['MBAH KARTO JANGAN NAIK TANGGA, YA.', 'DO NOT LET MBAH CLIMB.', 1],
          ['SEMOGA TIDAK BOCOR LAGI.', 'HOPE IT HOLDS.', 0]] },
        c: { lines: [[J, 'KAK, DI SINI PERNAH ADA MALING?', 'HAS THIS SHOP EVER BEEN ROBBED?']],
        choices: [
          ['BELUM, BERKAT BAPAK-BAPAK RONDA.', 'NOT YET, THANKS TO YOU.', 2],
          ['SEMOGA TIDAK PERNAH.', 'HOPE IT NEVER IS.', 1],
          ['KENAPA TANYA, MAS?', 'WHY DO YOU ASK?', -1]] } },
      { w: { lines: [[U, 'ISTRI SAYA BILANG SAYA RONDA CUMA ALASAN BUAT NGOPI DAN NGOBROL.', 'MY WIFE SAYS THE NIGHT WATCH IS JUST MY EXCUSE TO DRINK COFFEE AND CHAT.'], [J, 'MEMANG BENAR, PAK UDIN.', 'SHE IS RIGHT, MR. UDIN.']],
        choices: [
          ['NGOBROL JUGA MENJAGA KAMPUNG.', 'CHATTING KEEPS THE NEIGHBORHOOD SAFE TOO.', 1],
          ['HAHA, KETAHUAN.', 'HA, BUSTED.', 1],
          ['ISTRI BAPAK BENAR.', 'YOUR WIFE IS RIGHT.', 0]] },
        c: { lines: [[DR, 'KAK, KAMU TINGGAL SENDIRIAN DI KOS? KALAU ADA APA-APA, LAPOR KE POS, YA.', 'YOU LIVE ALONE AT THE KOS? IF ANYTHING HAPPENS, COME TO THE POST.']],
        choices: [
          ['TERIMA KASIH, PAK RT.', 'THANK YOU, CHIEF.', 2],
          ['IYA, PAK.', 'OKAY.', 0],
          ['SAYA BISA JAGA DIRI, PAK.', 'I CAN TAKE CARE OF MYSELF.', 0]] } },
      { w: { lines: [[DR, 'DULU WAKTU MUDA, SAYA RONDA SAMPAI SUBUH TIDAK MENGANTUK. SEKARANG JAM SEBELAS SUDAH MENGUAP.', 'WHEN I WAS YOUNG I KEPT WATCH TILL DAWN. NOW I AM YAWNING BY ELEVEN.']],
        choices: [
          ['GANTIAN SAMA YANG MUDA, PAK.', 'LET THE YOUNG ONES TAKE OVER.', 1],
          ['NANTI SAYA KIRIM KOPI KE POS.', 'I WILL SEND COFFEE TO THE POST.', 1],
          ['UMUR TIDAK BISA BOHONG, PAK.', 'AGE CATCHES UP WITH ALL OF US.', 0]] },
        c: { lines: [[DM, 'KAMI BERANGKAT SEBENTAR LAGI. KELILING EMPAT GANG, SAMPAI JAM DUA.', 'WE HEAD OUT SOON. FOUR ALLEYS, UNTIL TWO IN THE MORNING.']],
        choices: [
          ['HATI-HATI, MAS.', 'STAY SAFE.', 2],
          ['JAUH JUGA.', 'THAT IS A LONG ROUTE.', 0],
          ['JANGAN BERISIK DI JALAN, YA.', 'KEEP IT QUIET OUT THERE.', -1]] } },
      { w: { lines: [[DR, 'SUDAH, BAPAK-BAPAK. PERUT KENYANG, SAATNYA KELILING. TERIMA KASIH, KAK.', 'ALRIGHT, GENTLEMEN. FULL STOMACHS, TIME FOR ROUNDS. THANK YOU.']],
        choices: [
          ['SELAMAT BERTUGAS, PAK. SAYA KIRIM KOPI NANTI.', 'GOOD LUCK OUT THERE. I WILL SEND COFFEE LATER.', 1, 'warm'],
          ['SAMA-SAMA, PAK.', 'YOU ARE WELCOME.', 0, 'plain'],
          ['AKHIRNYA, PAK.', 'FINALLY.', -1, 'cold']] },
        c: { lines: [[J, 'AYO, PAK RT. SUDAH MALAM.', 'COME ON, CHIEF. IT IS LATE.']],
        choices: [
          ['TERIMA KASIH SUDAH MENJAGA KAMPUNG.', 'THANKS FOR GUARDING THE NEIGHBORHOOD.', 1, 'warm'],
          ['SILAKAN, PAK.', 'GO AHEAD.', 0, 'plain'],
          ['IYA, PAK.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[DR, 'KOPI DARI WARUNG SENJA! MALAM INI PASTI TIDAK ADA YANG TERTIDUR.', 'COFFEE FROM THE SHOP! NOBODY FALLS ASLEEP TONIGHT.'], [J, 'KENTONGANNYA SAYA AMBIL DULU, PAK.', 'I WILL GO GET THE DRUM, CHIEF.']], end: 'done' },
      plain: { lines: [[U, 'TERIMA KASIH, KAK.', 'THANK YOU.'], [DM, 'PERMISI, KAK.', 'GOOD NIGHT.']], end: 'done' },
      cold: { lines: [[DR, 'IYA, KAMI BERANGKAT.', 'YES, WE ARE OFF.'], [J, 'PERMISI.', 'EXCUSE US.']], end: 'done' },
    },
  });
  mealIntro(T, 'y', [
    [DR, 'SELAMAT MALAM, KAK. EMPAT PETUGAS RONDA MINTA DIISI PERUTNYA.', 'GOOD EVENING. FOUR NIGHT WATCHMEN NEED FEEDING.'],
    [DR, 'SAYA {DISH1}. MAS JOKO {DISH2}.', '{DISH1} FOR ME. {DISH2} FOR JOKO.'],
    [U, 'SAYA {DISH3}, KAK.', '{DISH3} FOR ME.'],
    [DM, 'SAYA {DISH4}. MALAM INI SAYA IKUT RONDA, GANTIKAN MBAH KARTO.', '{DISH4} FOR ME. I AM COVERING THE WATCH FOR MBAH KARTO TONIGHT.']]);
  EVENT_DEFS.ronda = mealChatDef({
    key: 'y', prio: 8, cast: [DARMO, JOKO, UDIN, DIMAS],
    names: [['PAK DARMO - KETUA RT', 'MR. DARMO - NEIGHBORHOOD CHIEF'], ['MAS JOKO', 'JOKO'], ['PAK UDIN', 'MR. UDIN'], ['DIMAS - MONTIR BENGKEL', 'DIMAS - MOTORBIKE MECHANIC']],
    window: [1200, 1320], chance: 0.3, fromDay: 18, talk: T,
    arrive: 'BAPAK-BAPAK RONDA DATANG, LIHAT KE DEPAN', orderNudge: 'EMPAT PETUGAS RONDA PESAN MAKAN', endNudge: 'BAPAK-BAPAK BERANGKAT RONDA',
  });
}

// ======================= ANAK MUDA PATAH HATI =======================
{
  const A = 0;
  const ADIT = { seed: 990019, skin: 2, hairColor: 1, hair: 2, clothes: 3, clothColor: 6, eyes: 3, nose: 0, mouth: 1, face: 0, extra: 7, scarf: 2 };
  const T = buildRounds('z', {
    rounds: [
      { w: { lines: [[A, 'TADINYA SAYA MAU PESAN DUA. SATU LAGI UNTUK... YA SUDAH. DIA TIDAK JADI DATANG.', 'I WAS GOING TO ORDER TWO. THE OTHER WAS FOR... NEVER MIND. SHE IS NOT COMING.']],
        choices: [
          ['MAU CERITA? SAYA DENGARKAN.', 'WANT TO TALK? I AM LISTENING.', 1],
          ['MAKAN DULU. PERUT KOSONG BIKIN SEDIH.', 'EAT FIRST. AN EMPTY STOMACH MAKES IT WORSE.', 1],
          ['OH. YA SUDAH.', 'OH. OKAY.', -1]] } },
      { w: { lines: [[A, 'TIGA TAHUN. KAMI JADIAN DI KAMPUS. TADI SIANG DIA BILANG MAU FOKUS KERJA DI KOTA LAIN.', 'THREE YEARS. WE MET AT UNIVERSITY. THIS AFTERNOON SHE SAID SHE IS MOVING CITIES FOR WORK.']],
        choices: [
          ['TIGA TAHUN ITU LAMA. WAJAR KALAU SAKIT.', 'THREE YEARS IS LONG. IT IS OKAY TO HURT.', 1],
          ['KOTA LAIN TIDAK HARUS BERARTI SELESAI.', 'ANOTHER CITY DOES NOT HAVE TO MEAN THE END.', 1],
          ['BANYAK YANG LAIN, MAS.', 'PLENTY OF FISH IN THE SEA.', -1]] },
        c: { lines: [[A, 'MAAF, KAK. SAYA DATANG CUMA BAWA MUKA SEDIH.', 'SORRY. I CAME IN WITH NOTHING BUT A SAD FACE.']],
        choices: [
          ['TIDAK APA-APA. DI SINI BOLEH SEDIH.', 'IT IS OKAY. YOU CAN BE SAD HERE.', 2],
          ['MAKAN SAJA DULU, MAS.', 'JUST EAT FIRST.', 1],
          ['IYA, KELIHATAN.', 'YES, I CAN TELL.', 0]] } },
      { w: { lines: [[A, 'LUCUNYA, DIA DULU YANG BILANG MAU COBA WARUNG INI. KATANYA PERNAH LEWAT DAN BAUNYA ENAK.', 'FUNNY THING, SHE WAS THE ONE WHO WANTED TO TRY THIS PLACE. SAID IT SMELLED GREAT.']],
        choices: [
          ['BERARTI DIA PUNYA SELERA BAGUS.', 'THEN SHE HAS GOOD TASTE.', 1],
          ['MAS DATANG MEWAKILI DIA, YA.', 'SO YOU CAME ON HER BEHALF.', 1],
          ['SAYANG SEKALI.', 'WHAT A SHAME.', 0]] },
        c: { lines: [[A, 'MAKANANNYA ENAK. SAYANG SAYA TIDAK BISA MENIKMATINYA SEPENUHNYA.', 'THE FOOD IS GOOD. SHAME I CANNOT FULLY ENJOY IT.']],
        choices: [
          ['PELAN-PELAN SAJA, MAS.', 'TAKE YOUR TIME.', 2],
          ['NANTI JUGA TERASA ENAKNYA.', 'IT WILL TASTE BETTER LATER.', 1],
          ['SAYANG, YA.', 'THAT IS A SHAME.', 0]] } },
      { w: { lines: [[A, 'SAYA MARAH, TAPI JUGA BANGGA. DIA DAPAT PEKERJAAN YANG DIA IMPIKAN DARI DULU.', 'I AM ANGRY, BUT ALSO PROUD. SHE GOT THE JOB SHE ALWAYS DREAMED OF.']],
        choices: [
          ['DUA PERASAAN ITU BOLEH ADA BERSAMAAN.', 'YOU CAN FEEL BOTH AT ONCE.', 1],
          ['KAMU ORANG BAIK, MAS.', 'YOU ARE A GOOD PERSON.', 1],
          ['LUPAKAN SAJA DIA.', 'JUST FORGET HER.', -1]] },
        c: { lines: [[A, 'KAKAK PERNAH PATAH HATI?', 'HAVE YOU EVER HAD YOUR HEART BROKEN?']],
        choices: [
          ['PERNAH. DAN SAYA MASIH DI SINI, MASIH MASAK.', 'I HAVE. AND I AM STILL HERE, STILL COOKING.', 2],
          ['SEMUA ORANG PERNAH, MAS.', 'EVERYONE HAS.', 1],
          ['RAHASIA.', 'THAT IS A SECRET.', 0]] } },
      { w: { lines: [[A, 'KAMI SUDAH JANJI MAU BUKA USAHA BERDUA. KEDAI KOPI KECIL. SEKARANG TINGGAL SAYA.', 'WE PROMISED TO OPEN A BUSINESS TOGETHER. A LITTLE COFFEE SHOP. NOW IT IS JUST ME.']],
        choices: [
          ['WARUNG INI JUGA DIMULAI SATU ORANG.', 'THIS SHOP WAS STARTED BY ONE PERSON TOO.', 1],
          ['MIMPINYA MASIH BISA KAMU KEJAR.', 'YOU CAN STILL CHASE THAT DREAM.', 1],
          ['BUKA USAHA ITU BERAT, MAS.', 'RUNNING A BUSINESS IS HARD.', 0]] },
        c: { lines: [[A, 'SAYA TIDAK TAHU HARUS CERITA KE SIAPA. TEMAN-TEMAN SAYA TEMAN DIA JUGA.', 'I DO NOT KNOW WHO TO TELL. ALL MY FRIENDS ARE HER FRIENDS TOO.']],
        choices: [
          ['KE SINI SAJA KALAU MAU CERITA.', 'COME HERE WHENEVER YOU NEED TO TALK.', 2],
          ['PASTI SUSAH, MAS.', 'THAT MUST BE HARD.', 1],
          ['CARI TEMAN BARU, MAS.', 'MAKE NEW FRIENDS.', 0]] } },
      { w: { lines: [[A, 'KAKAK, BOLEH SAYA TANYA? MENURUTMU, SAYA HARUS MENELEPON DIA ATAU TIDAK?', 'CAN I ASK YOU SOMETHING? DO YOU THINK I SHOULD CALL HER?']],
        choices: [
          ['TELEPON, UCAPKAN SELAMAT. SISANYA BIAR WAKTU.', 'CALL HER. CONGRATULATE HER. LET TIME DO THE REST.', 1],
          ['TUNGGU BESOK, SAAT HATIMU LEBIH TENANG.', 'WAIT UNTIL TOMORROW, WHEN YOU ARE CALMER.', 1],
          ['JANGAN. BIARKAN SAJA.', 'DO NOT. LET IT GO.', 0]] },
        c: { lines: [[A, 'HP SAYA DARI TADI SAYA TELUNGKUPKAN. TAKUT ADA PESAN, TAKUT JUGA TIDAK ADA.', 'I HAVE KEPT MY PHONE FACE DOWN. SCARED THERE IS A MESSAGE, SCARED THERE IS NOT.']],
        choices: [
          ['BIARKAN TELUNGKUP DULU. HABISKAN MAKANNYA.', 'LEAVE IT FACE DOWN. FINISH YOUR FOOD.', 2],
          ['LIHAT SAJA, MAS.', 'JUST LOOK.', 0],
          ['MATIKAN SAJA HP-NYA.', 'TURN IT OFF.', 0]] } },
      { w: { lines: [[A, 'ANEH, YA. SETELAH CERITA, PERUT SAYA BARU TERASA LAPAR.', 'FUNNY. AFTER TALKING, I AM FINALLY HUNGRY.']],
        choices: [
          ['ITU TANDA BAGUS, MAS.', 'THAT IS A GOOD SIGN.', 1],
          ['HABISKAN, NANTI SAYA TAMBAH KERUPUK.', 'FINISH UP, I WILL ADD CRACKERS.', 1],
          ['SUDAH DINGIN, MAS.', 'IT IS COLD NOW.', 0]] },
        c: { lines: [[A, 'TERIMA KASIH SUDAH MENDENGARKAN, KAK. PADAHAL KITA TIDAK SALING KENAL.', 'THANK YOU FOR LISTENING. EVEN THOUGH WE ARE STRANGERS.']],
        choices: [
          ['SEKARANG SUDAH KENAL, MAS.', 'NOT STRANGERS ANYMORE.', 2],
          ['SAMA-SAMA.', 'YOU ARE WELCOME.', 1],
          ['IYA.', 'SURE.', 0]] } },
      { w: { lines: [[A, 'SAYA SUDAH LEBIH TENANG. MUNGKIN SUATU HARI SAYA KE SINI LAGI, DENGAN CERITA YANG LEBIH BAIK.', 'I FEEL CALMER. MAYBE ONE DAY I WILL COME BACK WITH A BETTER STORY.']],
        choices: [
          ['SAYA TUNGGU CERITA BARUNYA, MAS.', 'I WILL BE WAITING FOR THAT STORY.', 1, 'warm'],
          ['HATI-HATI DI JALAN, MAS.', 'GET HOME SAFE.', 0, 'plain'],
          ['IYA, MAS.', 'OKAY.', -1, 'cold']] },
        c: { lines: [[A, 'SAYA PULANG DULU, KAK.', 'I WILL HEAD HOME.']],
        choices: [
          ['SEMOGA LEBIH BAIK BESOK, MAS.', 'HOPE TOMORROW IS BETTER.', 1, 'warm'],
          ['IYA, HATI-HATI.', 'OKAY, TAKE CARE.', 0, 'plain'],
          ['SILAKAN.', 'GO AHEAD.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[A, 'JANJI. DAN KALAU KEDAI KOPI SAYA JADI, KAKAK TAMU PERTAMANYA.', 'PROMISE. AND IF MY COFFEE SHOP EVER HAPPENS, YOU ARE THE FIRST GUEST.']], end: 'done' },
      plain: { lines: [[A, 'TERIMA KASIH, KAK. MAKANANNYA ENAK.', 'THANK YOU. THE FOOD WAS GOOD.']], end: 'done' },
      cold: { lines: [[A, 'IYA. PERMISI.', 'OKAY. GOODBYE.']], end: 'done' },
    },
  });
  mealIntro(T, 'z', [
    [A, 'PERMISI... MASIH BUKA?', 'EXCUSE ME... STILL OPEN?'],
    [A, 'SATU {DISH1} SAJA, KAK. SATU... SAJA.', 'JUST ONE {DISH1}. JUST... ONE.']]);
  EVENT_DEFS.galau = mealChatDef({
    key: 'z', prio: 9, cast: [ADIT], names: [['ADIT', 'ADIT']],
    window: [1140, 1290], chance: 0.3, fromDay: 8, talk: T,
    arrive: 'ADA PELANGGAN YANG KELIHATAN SEDIH DI DEPAN', orderNudge: 'ADIT PESAN SATU PORSI', endNudge: 'ADIT PULANG LEBIH TENANG',
  });
}

// ======================= SATPAM TOKO SEBERANG =======================
{
  const B = 0;
  const BAMBANG = { seed: 990020, skin: 4, hairColor: 0, hair: 0, clothes: 1, clothColor: 6, eyes: 5, nose: 2, mouth: 1, face: 2, extra: 5, scarf: 6 };
  const T = buildRounds('sp', {
    rounds: [
      { w: { lines: [[B, 'SAYA BAMBANG, SATPAM TOKO SEBERANG. TIAP MALAM SAYA LIHAT WARUNG INI DARI POS JAGA.', 'I AM BAMBANG, SECURITY AT THE STORE ACROSS THE STREET. I WATCH THIS SHOP FROM MY POST EVERY NIGHT.']],
        choices: [
          ['WAH, AKHIRNYA MAMPIR JUGA, PAK.', 'FINALLY STOPPING BY, SIR.', 1],
          ['APA SAJA YANG BAPAK LIHAT?', 'WHAT HAVE YOU SEEN?', 1],
          ['AGAK SERAM DIAWASI, PAK.', 'BEING WATCHED IS A LITTLE CREEPY.', -1]] } },
      { w: { lines: [[B, 'SAYA LIHAT KAKAK PERNAH MENGEJAR KERTAS PESANAN YANG TERBANG KENA ANGIN. SAYA TERTAWA SENDIRIAN DI POS.', 'I ONCE SAW YOU CHASE AN ORDER SLIP BLOWN AWAY BY THE WIND. I LAUGHED ALONE AT MY POST.']],
        choices: [
          ['ADUH, KETAHUAN.', 'OH NO, YOU SAW THAT.', 1],
          ['KERTASNYA KETEMU, LHO, PAK.', 'I DID CATCH IT, YOU KNOW.', 1],
          ['JANGAN DICERITAKAN KE ORANG LAIN.', 'DO NOT TELL ANYONE.', 0]] },
        c: { lines: [[B, 'MAAF, BUKAN MENGAWASI. JALAN INI SEPI, JADI WARUNG INI SATU-SATUNYA TONTONAN.', 'SORRY, NOT SPYING. THE STREET IS QUIET, YOUR SHOP IS THE ONLY SHOW IN TOWN.']],
        choices: [
          ['HAHA, SEMOGA TONTONANNYA SERU.', 'HA, HOPE IT IS A GOOD SHOW.', 2],
          ['OH, BEGITU.', 'OH, I SEE.', 0],
          ['TETAP SAJA ANEH.', 'STILL WEIRD.', -1]] } },
      { w: { lines: [[B, 'JAGA MALAM ITU SEPI. YANG LEWAT CUMA KUCING, TUKANG NASI GORENG, DAN SESEKALI ORANG MABUK NYANYI.', 'NIGHT DUTY IS LONELY. ONLY CATS, THE FRIED RICE CART, AND THE OCCASIONAL SINGING DRUNK.']],
        choices: [
          ['KONSER GRATIS, PAK.', 'FREE CONCERTS, THEN.', 1],
          ['PASTI MENGANTUK, YA, PAK.', 'YOU MUST GET SLEEPY.', 1],
          ['ENAK, KERJANYA CUMA DUDUK.', 'NICE, YOU JUST SIT.', -1]] },
        c: { lines: [[B, 'MAKANANNYA ENAK. SELAMA INI SAYA CUMA BAWA BEKAL NASI DAN TEMPE.', 'THE FOOD IS GOOD. ALL THIS TIME I ONLY BROUGHT RICE AND TEMPEH FROM HOME.']],
        choices: [
          ['SEKARANG MAMPIR SAJA, PAK.', 'COME BY ANYTIME NOW.', 2],
          ['BEKAL ISTRI PASTI ENAK JUGA.', 'HOME LUNCH MUST BE GOOD TOO.', 1],
          ['NASI TEMPE JUGA ENAK.', 'RICE AND TEMPEH IS FINE.', 0]] } },
      { w: { lines: [[B, 'SAYA PERNAH LIHAT KEJADIAN ANEH. JAM DUA PAGI, ADA KAMBING JALAN SENDIRIAN DI TENGAH JALAN.', 'I ONCE SAW SOMETHING STRANGE. TWO IN THE MORNING, A GOAT WALKING ALONE DOWN THE ROAD.']],
        choices: [
          ['KAMBING SIAPA, PAK?', 'WHOSE GOAT?', 1],
          ['MUNGKIN DIA KANGEN KANDANG LAMANYA, HAHA.', 'MAYBE IT MISSED ITS OLD PEN, HA.', 1],
          ['BAPAK MENGANTUK, MUNGKIN.', 'MAYBE YOU WERE DREAMING.', 0]] },
        c: { lines: [[B, 'KAKAK TIDAK TAKUT TUTUP SENDIRIAN MALAM-MALAM?', 'ARE YOU NOT SCARED CLOSING UP ALONE AT NIGHT?']],
        choices: [
          ['TIDAK, KAN ADA BAPAK DI SEBERANG.', 'NO, YOU ARE RIGHT ACROSS THE STREET.', 2],
          ['KADANG, PAK.', 'SOMETIMES.', 1],
          ['TIDAK PERNAH.', 'NEVER.', 0]] } },
      { w: { lines: [[B, 'ANAK SAYA DUA. YANG BESAR MAU JADI POLISI. SAYA BILANG: JADI SATPAM SAJA DULU, BIAR TAHU RASANYA BEGADANG.', 'I HAVE TWO KIDS. THE OLDER WANTS TO BE A POLICE OFFICER. I SAID: TRY SECURITY FIRST, LEARN THE NIGHT SHIFT.']],
        choices: [
          ['NASIHAT AYAH YANG BAGUS.', 'GOOD FATHERLY ADVICE.', 1],
          ['BAPAK PASTI BANGGA.', 'YOU MUST BE PROUD.', 1],
          ['POLISI LEBIH BAGUS, PAK.', 'POLICE IS BETTER, THOUGH.', 0]] },
        c: { lines: [[B, 'SAYA CUMA PUNYA LIMA BELAS MENIT ISTIRAHAT. TAPI DI SINI RASANYA LEBIH LAMA.', 'I ONLY HAVE A FIFTEEN-MINUTE BREAK. BUT HERE IT FEELS LONGER.']],
        choices: [
          ['NIKMATI SAJA, PAK.', 'ENJOY IT.', 2],
          ['SAYA TIDAK AKAN BILANG KE BOS BAPAK.', 'I WILL NOT TELL YOUR BOSS.', 1],
          ['JANGAN SAMPAI TERLAMBAT, PAK.', 'DO NOT BE LATE.', 0]] } },
      { w: { lines: [[B, 'WAKTU MATI LAMPU, CUMA WARUNG INI YANG BERCAHAYA. ORANG-ORANG MASUK SATU PER SATU.', 'ON THOSE BLACKOUT NIGHTS, THIS SHOP WAS THE ONLY GLOW. PEOPLE DRIFTED IN ONE BY ONE.']],
        choices: [
          ['BAPAK HARUSNYA IKUT MASUK.', 'YOU SHOULD HAVE COME IN.', 1],
          ['ITU MALAM-MALAM YANG HANGAT.', 'THOSE WERE WARM NIGHTS.', 1],
          ['ITU CUMA LILIN, PAK.', 'IT WAS JUST CANDLES.', 0]] },
        c: { lines: [[B, 'KALAU ADA APA-APA MALAM-MALAM, TERIAK SAJA. SAYA LARI KE SINI.', 'IF ANYTHING HAPPENS AT NIGHT, JUST SHOUT. I WILL RUN OVER.']],
        choices: [
          ['TERIMA KASIH, PAK. SAYA JADI TENANG.', 'THANK YOU. THAT IS REASSURING.', 2],
          ['SEMOGA TIDAK PERLU.', 'HOPE I NEVER NEED TO.', 1],
          ['SAYA BISA SENDIRI.', 'I CAN HANDLE IT.', 0]] } },
      { w: { lines: [[B, 'MULAI BESOK, KALAU SAYA LAMBAIKAN SENTER DUA KALI DARI POS, ARTINYA: SELAMAT MALAM.', 'FROM TOMORROW, IF I WAVE MY FLASHLIGHT TWICE FROM THE POST, IT MEANS: GOOD NIGHT.']],
        choices: [
          ['NANTI SAYA BALAS KEDIPKAN LAMPU WARUNG.', 'I WILL FLICKER THE SHOP LIGHTS BACK.', 1],
          ['KODE RAHASIA, YA.', 'A SECRET SIGNAL.', 1],
          ['NANTI SAYA KIRA ADA APA-APA.', 'I MIGHT THINK SOMETHING IS WRONG.', 0]] },
        c: { lines: [[B, 'SUDAH LIMA BELAS MENIT. SAYA HARUS KEMBALI KE POS.', 'FIFTEEN MINUTES ARE UP. BACK TO MY POST.']],
        choices: [
          ['SELAMAT BERTUGAS, PAK.', 'GOOD LUCK ON YOUR SHIFT.', 2],
          ['CEPAT SEKALI.', 'THAT WAS QUICK.', 0],
          ['IYA, PAK.', 'OKAY.', 0]] } },
      { w: { lines: [[B, 'TERIMA KASIH, KAK. ISTIRAHAT LIMA BELAS MENIT TERBAIK SELAMA SAYA JADI SATPAM.', 'THANK YOU. BEST FIFTEEN-MINUTE BREAK OF MY WHOLE CAREER.']],
        choices: [
          ['DATANG LAGI BESOK, PAK.', 'COME AGAIN TOMORROW.', 1, 'warm'],
          ['SAMA-SAMA, PAK.', 'YOU ARE WELCOME.', 0, 'plain'],
          ['IYA, PAK.', 'OKAY.', -1, 'cold']] },
        c: { lines: [[B, 'SAYA PERMISI, KAK.', 'I WILL BE GOING.']],
        choices: [
          ['HATI-HATI JAGANYA, PAK.', 'STAY SAFE ON DUTY.', 1, 'warm'],
          ['IYA, PAK.', 'OKAY.', 0, 'plain'],
          ['SILAKAN.', 'GO AHEAD.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[B, 'JANGAN LUPA: SENTER DUA KALI. SELAMAT MALAM, KAK.', 'REMEMBER: TWO FLASHES. GOOD NIGHT.']], end: 'done' },
      plain: { lines: [[B, 'SELAMAT MALAM, KAK.', 'GOOD NIGHT.']], end: 'done' },
      cold: { lines: [[B, 'PERMISI.', 'GOODBYE.']], end: 'done' },
    },
  });
  mealIntro(T, 'sp', [
    [B, 'SELAMAT MALAM. SAYA PUNYA LIMA BELAS MENIT ISTIRAHAT.', 'GOOD EVENING. I HAVE A FIFTEEN-MINUTE BREAK.'],
    [B, 'SATU {DISH1}, KAK. YANG CEPAT, YA.', 'ONE {DISH1}, PLEASE. A QUICK ONE.']]);
  EVENT_DEFS.satpam = mealChatDef({
    key: 'sp', prio: 10, cast: [BAMBANG], names: [['PAK BAMBANG - SATPAM', 'MR. BAMBANG - SECURITY GUARD']],
    window: [1200, 1320], chance: 0.3, fromDay: 20, talk: T,
    arrive: 'SATPAM TOKO SEBERANG MAMPIR', orderNudge: 'PAK BAMBANG PESAN MAKAN', endNudge: 'PAK BAMBANG KEMBALI KE POS JAGA',
  });
}

// ======================= PELARI PAGI =======================
{
  const RI = 0;
  const RIO = { seed: 990021, skin: 1, hairColor: 2, hair: 1, clothes: 0, clothColor: 3, eyes: 2, nose: 1, mouth: 2, face: 0, extra: 7, scarf: 3 };
  const T = buildRounds('pl', {
    rounds: [
      { w: { lines: [[RI, 'TIGA KILOMETER PAGI INI! SARAPAN ITU HADIAH, KATA PELATIH SAYA.', 'THREE KILOMETERS THIS MORNING! BREAKFAST IS THE REWARD, SAYS MY COACH.']],
        choices: [
          ['TIGA KILO? PAGI-PAGI? HEBAT.', 'THREE KILOMETERS? THIS EARLY? IMPRESSIVE.', 1],
          ['PELATIHMU BIJAK.', 'YOUR COACH IS WISE.', 1],
          ['SAYA BARU BANGUN, MAS.', 'I JUST WOKE UP.', 0]] } },
      { w: { lines: [[RI, 'KAKAK OLAHRAGA, TIDAK? BERDIRI SEHARIAN DI DAPUR ITU BISA BIKIN PEGAL.', 'DO YOU EXERCISE? STANDING IN A KITCHEN ALL DAY CAN WEAR YOU OUT.']],
        choices: [
          ['OLAHRAGA SAYA ANGKAT WAJAN.', 'MY WORKOUT IS LIFTING THE WOK.', 1],
          ['JALAN KE PASAR, ITU OLAHRAGA, KAN?', 'WALKING TO THE MARKET COUNTS, RIGHT?', 1],
          ['TIDAK SEMPAT, MAS.', 'NO TIME.', 0]] },
        c: { lines: [[RI, 'MAAF, KAK, SAYA BERKERINGAT. SAYA DUDUK DI UJUNG SAJA.', 'SORRY, I AM SWEATY. I WILL SIT AT THE END.']],
        choices: [
          ['TIDAK APA-APA, SILAKAN.', 'NO PROBLEM, GO AHEAD.', 2],
          ['ADA TISU DI MEJA.', 'THERE ARE TISSUES ON THE COUNTER.', 1],
          ['IYA, DI UJUNG SAJA.', 'YES, THE END IS BEST.', -1]] } },
      { w: { lines: [[RI, 'SAYA MULAI LARI SETELAH DOKTER BILANG KOLESTEROL SAYA TINGGI. SEKARANG MALAH KETAGIHAN.', 'I STARTED RUNNING WHEN MY DOCTOR WARNED ME ABOUT MY HEALTH. NOW I AM HOOKED.']],
        choices: [
          ['DARI TERPAKSA JADI SUKA.', 'FROM FORCED TO LOVING IT.', 1],
          ['WAH, SEKARANG SEHAT, YA.', 'AND YOU ARE HEALTHIER NOW.', 1],
          ['TAPI SARAPANNYA GORENGAN, MAS?', 'BUT YOU ARE HAVING FRIED FOOD?', 0]] },
        c: { lines: [[RI, 'PAGI DI JALAN INI SEPI SEKALI. CUMA SAYA, BURUNG, DAN TUKANG SAYUR.', 'MORNINGS ON THIS STREET ARE SO QUIET. JUST ME, THE BIRDS, AND THE VEGETABLE SELLER.']],
        choices: [
          ['PAGI MEMANG WAKTU TERBAIK.', 'MORNING IS THE BEST TIME.', 2],
          ['TUKANG SAYURNYA LANGGANAN SAYA.', 'THAT VEGETABLE SELLER SUPPLIES ME.', 1],
          ['SAYA LEBIH SUKA MALAM.', 'I PREFER NIGHTS.', 0]] } },
      { w: { lines: [[RI, 'TIAP PAGI SAYA LEWAT SINI, WARUNG INI SUDAH WANGI BAWANG. JAM BERAPA KAKAK BANGUN?', 'EVERY MORNING I PASS BY, IT ALREADY SMELLS OF GARLIC. WHAT TIME DO YOU WAKE UP?']],
        choices: [
          ['SEBELUM AYAM BERKOKOK, MAS.', 'BEFORE THE ROOSTER CROWS.', 1],
          ['RAHASIANYA BANYAK KOPI.', 'THE SECRET IS LOTS OF COFFEE.', 1],
          ['TERLALU PAGI, MAS.', 'TOO EARLY.', 0]] },
        c: { lines: [[RI, 'MAKANANNYA ENAK. TENAGA SAYA LANGSUNG KEMBALI.', 'THE FOOD IS GOOD. MY ENERGY IS COMING BACK.']],
        choices: [
          ['SYUKURLAH, MAS.', 'GLAD TO HEAR IT.', 2],
          ['MAU TAMBAH TEH?', 'MORE TEA?', 1],
          ['PELAN-PELAN MAKANNYA.', 'EAT SLOWLY.', 0]] } },
      { w: { lines: [[RI, 'BULAN DEPAN ADA LOMBA LARI LIMA KILO DI KOTA. KAKAK IKUT, YUK!', 'NEXT MONTH THERE IS A FIVE-K RUN IN TOWN. COME RUN WITH ME!']],
        choices: [
          ['SAYA JADI PENYEMANGAT SAJA.', 'I WILL CHEER FROM THE SIDELINES.', 1],
          ['NANTI SAYA BUKA STAN MINUMAN DI GARIS FINIS.', 'I WILL RUN A DRINK STAND AT THE FINISH.', 1],
          ['TIDAK, TERIMA KASIH.', 'NO THANKS.', 0]] },
        c: { lines: [[RI, 'KAKAK TERLIHAT CAPEK. MAU SAYA AJARI PEREGANGAN SEDERHANA?', 'YOU LOOK TIRED. WANT ME TO SHOW YOU A SIMPLE STRETCH?']],
        choices: [
          ['BOLEH, MAS. PUNGGUNG SAYA PEGAL.', 'SURE. MY BACK ACHES.', 2],
          ['NANTI SAJA.', 'MAYBE LATER.', 0],
          ['TIDAK PERLU.', 'NO NEED.', -1]] } },
      { w: { lines: [[RI, 'COBA BEGINI: TANGAN KE ATAS, TARIK NAPAS... TURUN PELAN-PELAN. ENAK, KAN?', 'TRY THIS: ARMS UP, BREATHE IN... LOWER SLOWLY. FEELS GOOD, RIGHT?']],
        choices: [
          ['(IKUT PEREGANGAN) WAH, ENAK JUGA.', '(STRETCH ALONG) OH, THAT IS NICE.', 1],
          ['PUNGGUNG SAYA BERBUNYI, HAHA.', 'MY BACK JUST CRACKED, HA.', 1],
          ['(TIDAK IKUT)', '(DO NOT JOIN IN)', -1]] },
        c: { lines: [[RI, 'MATAHARI SUDAH NAIK. SEBENTAR LAGI JALANAN RAMAI.', 'THE SUN IS UP. THE STREET WILL BE BUSY SOON.']],
        choices: [
          ['WAKTUNYA SAYA SIBUK.', 'TIME FOR ME TO GET BUSY.', 2],
          ['IYA, MAS.', 'YES.', 0],
          ['CEPAT HABISKAN, MAS.', 'FINISH UP QUICKLY.', -1]] } },
      { w: { lines: [[RI, 'BESOK PAGI SAYA LEWAT LAGI. KALAU KAKAK SUDAH DI DEPAN, KITA PEREGANGAN BARENG LIMA MENIT.', 'I WILL PASS BY TOMORROW MORNING. IF YOU ARE OUT FRONT, WE STRETCH TOGETHER FOR FIVE MINUTES.']],
        choices: [
          ['JANJI, LIMA MENIT SAJA.', 'DEAL, JUST FIVE MINUTES.', 1],
          ['KALAU SAYA SUDAH BANGUN, YA.', 'IF I AM AWAKE.', 1],
          ['SAYA SIBUK PAGI-PAGI.', 'I AM BUSY IN THE MORNING.', 0]] },
        c: { lines: [[RI, 'SAYA LANJUT LARI PULANG, KAK.', 'I WILL RUN THE REST OF THE WAY HOME.']],
        choices: [
          ['SEMANGAT, MAS.', 'GO GET IT.', 2],
          ['HATI-HATI, MAS.', 'CAREFUL.', 1],
          ['IYA.', 'OKAY.', 0]] } },
      { w: { lines: [[RI, 'TERIMA KASIH SARAPANNYA, KAK. SAATNYA DUA KILO TERAKHIR!', 'THANKS FOR BREAKFAST. TIME FOR THE LAST TWO KILOMETERS!']],
        choices: [
          ['SEMANGAT! SAMPAI BESOK PAGI.', 'GO FOR IT! SEE YOU TOMORROW MORNING.', 1, 'warm'],
          ['SAMA-SAMA, MAS.', 'YOU ARE WELCOME.', 0, 'plain'],
          ['JANGAN LARI SEHABIS MAKAN, MAS.', 'DO NOT RUN RIGHT AFTER EATING.', -1, 'cold']] },
        c: { lines: [[RI, 'SAYA PAMIT, KAK.', 'I AM OFF.']],
        choices: [
          ['SEMANGAT LARINYA!', 'ENJOY THE RUN!', 1, 'warm'],
          ['IYA, MAS.', 'OKAY.', 0, 'plain'],
          ['SILAKAN.', 'GO AHEAD.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[RI, 'BESOK PEREGANGAN LIMA MENIT, YA! JANGAN KABUR KE DAPUR!', 'FIVE-MINUTE STRETCH TOMORROW! NO HIDING IN THE KITCHEN!']], end: 'done' },
      plain: { lines: [[RI, 'TERIMA KASIH, KAK. SAMPAI JUMPA.', 'THANKS. SEE YOU.']], end: 'done' },
      cold: { lines: [[RI, 'HAHA, IYA. SAYA JALAN SANTAI DULU.', 'HA, OKAY. I WILL WALK IT OFF FIRST.']], end: 'done' },
    },
  });
  mealIntro(T, 'pl', [
    [RI, 'PAGI, KAK! SUDAH BUKA? HUFF... HUFF...', 'MORNING! ARE YOU OPEN? HUFF... HUFF...'],
    [RI, 'SATU {DISH1}, YA. SAYA BUTUH TENAGA.', 'ONE {DISH1}, PLEASE. I NEED THE ENERGY.']]);
  EVENT_DEFS.pelari = mealChatDef({
    key: 'pl', prio: 11, cast: [RIO], names: [['RIO - PELARI PAGI', 'RIO - MORNING RUNNER']],
    window: [420, 600], chance: 0.3, fromDay: 9, talk: T,
    arrive: 'ADA PELARI PAGI MAMPIR', orderNudge: 'RIO PESAN SARAPAN', endNudge: 'RIO LANJUT BERLARI',
  });
}

// ======================= MURID BU LARAS =======================
// Bu Laras duduk di depan; tiga murid kelas dua (Citra, Bagas, Nina) melihat-lihat dapur, jadi tidak tampil di kursi.
{
  const L = 0, C = 1, BG = 2, NI = 3;
  const LARAS = { seed: 990009, skin: 0, hairColor: 2, hair: 5, clothes: 1, clothColor: 0, eyes: 4, nose: 0, mouth: 0, face: 0, extra: 0, scarf: 0 };
  const T = buildRounds('ms', {
    rounds: [
      { w: { lines: [[C, 'BU GURU! DAPURNYA ADA WAJAN BESAR SEKALI!', 'TEACHER! THERE IS A HUGE WOK IN THE KITCHEN!'], [BG, 'BOLEH SAYA PEGANG SPATULANYA?', 'CAN I HOLD THE SPATULA?']],
        choices: [
          ['BOLEH, TAPI YANG DINGIN, YA.', 'YES, BUT ONLY THE COLD ONE.', 1],
          ['LIHAT SAJA DULU, JANGAN DIPEGANG.', 'LOOK, BUT DO NOT TOUCH.', 1],
          ['JANGAN MASUK DAPUR!', 'STAY OUT OF THE KITCHEN!', -1]] } },
      { w: { lines: [[NI, 'KAK, KENAPA BAWANG BIKIN MENANGIS?', 'WHY DO ONIONS MAKE YOU CRY?'], [L, 'PERTANYAAN BAGUS, NINA. AYO DENGARKAN KAKAK KOKI.', 'GOOD QUESTION, NINA. LET US LISTEN TO THE CHEF.']],
        choices: [
          ['KARENA BAWANG PUNYA GAS RAHASIA YANG MASUK KE MATA.', 'ONIONS HAVE A SECRET GAS THAT GETS IN YOUR EYES.', 1],
          ['KARENA BAWANG SEDIH MAU DIMASAK, HAHA.', 'BECAUSE THE ONION IS SAD TO BE COOKED, HA.', 1],
          ['NANTI KAMU TAHU SENDIRI.', 'YOU WILL FIND OUT SOMEDAY.', 0]] },
        c: { lines: [[L, 'MAAF, KAK. MEREKA SUDAH SEMINGGU MINTA KE SINI.', 'SORRY. THEY HAVE BEGGED TO COME HERE ALL WEEK.']],
        choices: [
          ['TIDAK APA-APA, BU. SAYA SENANG.', 'IT IS FINE. I AM HAPPY TO HAVE THEM.', 2],
          ['ASAL HATI-HATI, BU.', 'AS LONG AS THEY ARE CAREFUL.', 1],
          ['SEBENTAR SAJA, YA, BU.', 'JUST A SHORT VISIT.', -1]] } },
      { w: { lines: [[BG, 'SAYA MAU JADI KOKI! TAPI MASAKNYA CUMA MI GORENG.', 'I WANT TO BE A CHEF! BUT I ONLY MAKE FRIED NOODLES.'], [C, 'SAYA MAU BUKA WARUNG SEPERTI INI, TAPI WARNANYA MERAH MUDA.', 'I WANT A SHOP LIKE THIS, BUT PINK.']],
        choices: [
          ['SEMUA KOKI MULAI DARI MI GORENG.', 'EVERY CHEF STARTS WITH FRIED NOODLES.', 1],
          ['WARUNG MERAH MUDA PASTI CANTIK.', 'A PINK SHOP WOULD BE LOVELY.', 1],
          ['JADI KOKI ITU CAPEK, LHO.', 'BEING A CHEF IS TIRING.', 0]] },
        c: { lines: [[NI, 'KAK, KENAPA PAKAI CELEMEK?', 'WHY DO YOU WEAR AN APRON?']],
        choices: [
          ['BIAR BAJUNYA TIDAK KENA MINYAK.', 'SO MY CLOTHES STAY CLEAN.', 2],
          ['ITU SERAGAM KOKI.', 'IT IS A CHEF\'S UNIFORM.', 1],
          ['BIAR KEREN.', 'TO LOOK COOL.', 0]] } },
      { w: { lines: [[L, 'NINA MAU JADI PERAWAT, CITRA PEMILIK WARUNG, BAGAS KOKI. SEMUA GARA-GARA TUGAS MENGGAMBAR.', 'NINA WANTS TO BE A NURSE, CITRA A SHOP OWNER, BAGAS A CHEF. ALL FROM ONE DRAWING ASSIGNMENT.']],
        choices: [
          ['MBAK SINTA PASTI SENANG KETEMU NINA.', 'SINTA WOULD LOVE TO MEET NINA.', 1],
          ['TUGAS YANG MENGUBAH HIDUP, BU.', 'A LIFE-CHANGING ASSIGNMENT.', 1],
          ['CITA-CITA ANAK MUDAH BERUBAH.', 'KIDS CHANGE THEIR MINDS.', -1]] },
        c: { lines: [[BG, 'KAK, KAKAK PERNAH GOSONG MASAKNYA?', 'HAVE YOU EVER BURNED FOOD?']],
        choices: [
          ['SERING! DARI GOSONG SAYA BELAJAR.', 'OFTEN! BURNING TEACHES YOU.', 2],
          ['PERNAH, SEKALI-SEKALI.', 'ONCE OR TWICE.', 1],
          ['TIDAK PERNAH.', 'NEVER.', 0]] } },
      { w: { lines: [[C, 'KAK, BOLEH SAYA CICIP MAKANAN BU GURU?', 'CAN I TASTE TEACHER\'S FOOD?'], [L, 'CITRA, SATU SENDOK SAJA, YA.', 'CITRA, JUST ONE SPOON.']],
        choices: [
          ['NANTI KAKAK BUATKAN SATU PIRING KECIL UNTUK BERTIGA.', 'I WILL MAKE A SMALL PLATE FOR THE THREE OF YOU.', 1],
          ['SATU SENDOK, YA. SEPERTI KATA BU GURU.', 'ONE SPOON, LIKE TEACHER SAID.', 1],
          ['PESAN SENDIRI, YA.', 'ORDER YOUR OWN.', -1]] },
        c: { lines: [[NI, 'KAK, KAKAK TIDAK TAKUT API?', 'ARE YOU NOT SCARED OF FIRE?']],
        choices: [
          ['TIDAK, TAPI HARUS HATI-HATI. API ITU TEMAN YANG GALAK.', 'NO, BUT YOU MUST BE CAREFUL. FIRE IS A FIERCE FRIEND.', 2],
          ['DULU TAKUT, SEKARANG TIDAK.', 'I USED TO BE.', 1],
          ['TIDAK PERNAH TAKUT.', 'NEVER.', 0]] } },
      { w: { lines: [[BG, 'BU GURU, NANTI GAMBAR SAYA YANG WARUNG INI DIKASIH KE KAKAK, YA?', 'TEACHER, CAN I GIVE MY DRAWING OF THIS SHOP TO THE CHEF?'], [L, 'TENTU, BAGAS. KAMU BAWA, KAN?', 'OF COURSE, BAGAS. YOU BROUGHT IT, RIGHT?']],
        choices: [
          ['WAH, NANTI KAKAK PAJANG DI DINDING.', 'I WILL HANG IT ON THE WALL.', 1],
          ['TERIMA KASIH, BAGAS. BAGUS SEKALI.', 'THANK YOU, BAGAS. IT IS WONDERFUL.', 1],
          ['TARUH DI MEJA SAJA.', 'JUST LEAVE IT ON THE COUNTER.', 0]] },
        c: { lines: [[L, 'MEREKA PASTI CERITA SATU KELAS BESOK. KAKAK JADI TERKENAL DI KELAS DUA.', 'THEY WILL TELL THE WHOLE CLASS TOMORROW. YOU WILL BE FAMOUS IN SECOND GRADE.']],
        choices: [
          ['TERKENAL DI KELAS DUA, KEHORMATAN BESAR.', 'FAMOUS IN SECOND GRADE, A GREAT HONOR.', 2],
          ['HAHA, SEMOGA CERITANYA BAIK.', 'HA, HOPE THEY SAY NICE THINGS.', 1],
          ['WAH.', 'OH.', 0]] } },
      { w: { lines: [[NI, 'KAK, TERIMA KASIH SUDAH BOLEH LIHAT DAPUR. NANTI KALAU SAYA JADI PERAWAT, KAKAK SAYA RAWAT GRATIS!', 'THANK YOU FOR SHOWING US THE KITCHEN. WHEN I AM A NURSE, I WILL TAKE CARE OF YOU FOR FREE!']],
        choices: [
          ['JANJI, YA, NINA.', 'IT IS A DEAL, NINA.', 1],
          ['SEMOGA KAKAK TIDAK PERLU DIRAWAT, HAHA.', 'HOPE I NEVER NEED IT, HA.', 1],
          ['IYA, IYA.', 'SURE, SURE.', 0]] },
        c: { lines: [[L, 'AYO, ANAK-ANAK. SEBENTAR LAGI DIJEMPUT ORANG TUA.', 'COME ON, KIDS. YOUR PARENTS WILL PICK YOU UP SOON.']],
        choices: [
          ['TERIMA KASIH SUDAH BERKUNJUNG.', 'THANKS FOR VISITING.', 2],
          ['HATI-HATI DI JALAN.', 'GET HOME SAFE.', 1],
          ['IYA, BU.', 'OKAY.', 0]] } },
      { w: { lines: [[L, 'ANAK-ANAK, BILANG APA KE KAKAK KOKI?', 'KIDS, WHAT DO WE SAY TO THE CHEF?'], [C, 'TERIMA KASIH, KAKAK KOKI!', 'THANK YOU, CHEF!']],
        choices: [
          ['SAMA-SAMA! BELAJAR YANG RAJIN, YA, CALON KOKI.', 'YOU ARE WELCOME! STUDY HARD, FUTURE CHEFS.', 1, 'warm'],
          ['SAMA-SAMA, ANAK-ANAK.', 'YOU ARE WELCOME, KIDS.', 0, 'plain'],
          ['IYA. JANGAN LARI-LARI DI LUAR.', 'YES. NO RUNNING OUTSIDE.', -1, 'cold']] },
        c: { lines: [[L, 'TERIMA KASIH, KAK. KAMI PAMIT DULU.', 'THANK YOU. WE WILL BE GOING.']],
        choices: [
          ['DATANG LAGI, YA, ANAK-ANAK.', 'COME AGAIN, KIDS.', 1, 'warm'],
          ['SAMA-SAMA, BU.', 'YOU ARE WELCOME.', 0, 'plain'],
          ['IYA, BU.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[BG, 'SIAP, KAK! NANTI SAYA JADI KOKI PALING HEBAT!', 'YES, CHEF! I WILL BE THE BEST CHEF EVER!'], [L, 'GAMBAR BAGAS DIPAJANG, YA, KAK. DIA PASTI BANGGA.', 'PLEASE HANG BAGAS\'S DRAWING. HE WILL BE SO PROUD.']], end: 'done' },
      plain: { lines: [[NI, 'DADAH, KAK!', 'BYE BYE!'], [L, 'PERMISI, KAK.', 'GOODBYE.']], end: 'done' },
      cold: { lines: [[L, 'IYA, KAK. MAAF REPOT.', 'YES. SORRY FOR THE TROUBLE.'], [C, 'DADAH...', 'BYE...']], end: 'done' },
    },
  });
  mealIntro(T, 'ms', [
    [L, 'PERMISI, KAK! SAYA BAWA TIGA CALON KOKI. MEREKA MAU LIHAT DAPUR BETULAN.', 'HELLO! I BROUGHT THREE FUTURE CHEFS. THEY WANT TO SEE A REAL KITCHEN.'],
    [C, 'HALO, KAKAK KOKI!', 'HELLO, CHEF!'],
    [L, 'SAYA PESAN {DISH1}, KAK. ANAK-ANAK SUDAH MAKAN DI SEKOLAH.', '{DISH1} FOR ME. THE KIDS ALREADY ATE AT SCHOOL.']]);
  EVENT_DEFS.murid = mealChatDef({
    key: 'ms', prio: 12, cast: [LARAS],
    names: [['BU LARAS - GURU SD', 'MS. LARAS - SCHOOLTEACHER'], ['CITRA - MURID KELAS 2', 'CITRA - SECOND GRADER'], ['BAGAS - MURID KELAS 2', 'BAGAS - SECOND GRADER'], ['NINA - MURID KELAS 2', 'NINA - SECOND GRADER']],
    window: [780, 900], chance: 0.3, fromDay: 25, talk: T,
    arrive: 'BU LARAS DATANG BERSAMA TIGA MURID', orderNudge: 'BU LARAS PESAN MAKAN, MURIDNYA MELIHAT DAPUR', endNudge: 'CALON-CALON KOKI PULANG',
  });
}

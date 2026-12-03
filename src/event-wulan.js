// Event bersambung: WULAN, lulusan SMK tata boga dari desa, ingin belajar di warungmu. Datang 3 kali.
//  Kunjungan 1 (sore): minta izin belajar.                         Hadiah: tidak ada.
//  Kunjungan 2 (sore): kamu mencontohkan satu menu pilihannya.     Misi masak; dia mencicipi. Hadiah: tidak ada.
//  Kunjungan 3 (sore): dia membawa masakannya sendiri (rantang),   Hadiah: 1 resep keluarga (resep Indonesia
//                      lalu pamit membuka warung di desa.                  yang belum kamu punya, lihat WULAN_GIFTS).
// Tiap kunjungan: 8 kali memilih, 3 akhir:
//  - baik  : lanjut ke kunjungan berikutnya (20-28 hari lagi, EVENT_GAP)
//  - biasa : kunjungan yang sama diulang 20-28 hari lagi
//  - buruk : Wulan pergi dan ceritanya TAMAT
// Syarat kunjungan pertama: hari ke-7 ke atas, sudah punya minimal 6 resep, jam 15:00-17:00, peluang 50%.
// Data: world.wulan = { stage: 0-3, next, failed }.

const WULAN_SEED = 990005;
const WULAN_LOOK = { seed: WULAN_SEED, skin: 2, hairColor: 1, hair: 9, clothes: 1, clothColor: 3, eyes: 2, nose: 0, mouth: 0, face: 0, extra: 0, scarf: 1 };
// Resep keluarga yang diberikan di akhir: yang pertama belum kamu punya.
const WULAN_GIFTS = ['lodeh', 'sayurasem', 'perkedel', 'bakwan', 'opor', 'terongbalado'];

const WULAN_TALK = [
  // ================= KUNJUNGAN 1: minta izin belajar =================
  buildRounds('a', {
    rounds: [
      { w: { lines: [
        ['PERMISI... MAAF, SAYA WULAN.', 'EXCUSE ME... SORRY, I AM WULAN.'],
        ['SAYA LULUSAN SMK TATA BOGA. SAYA MAU BELAJAR MASAK DI SINI, KALAU BOLEH.', 'I GRADUATED FROM CULINARY SCHOOL. I WOULD LIKE TO LEARN HERE, IF I MAY.']],
        choices: [
          ['BELAJAR DI SINI? CERITA DULU.', 'LEARN HERE? TELL ME MORE.', 1],
          ['WARUNG INI KECIL, LHO.', 'THIS IS A SMALL SHOP, YOU KNOW.', 0],
          ['SAYA TIDAK BUTUH PEGAWAI.', 'I AM NOT HIRING.', -2]] } },
      { w: { lines: [['INI MAP NILAI SAYA. MASAK NUSANTARA DAPAT A, TAPI DI DAPUR BETULAN BELUM PERNAH.', 'HERE ARE MY GRADES. TOP MARKS, BUT I HAVE NEVER WORKED IN A REAL KITCHEN.']],
        choices: [
          ['NILAINYA BAGUS. KENAPA KE SINI?', 'GOOD GRADES. WHY COME HERE?', 1],
          ['DAPUR BETULAN MEMANG BEDA.', 'A REAL KITCHEN IS DIFFERENT.', 0],
          ['NILAI TIDAK MENJAMIN APA-APA.', 'GRADES DO NOT PROVE ANYTHING.', -1]] },
        c: { lines: [['SAYA TIDAK MINTA DIGAJI. CUMA MAU LIHAT DAN BELAJAR.', 'I DO NOT NEED PAY. I JUST WANT TO WATCH AND LEARN.']],
        choices: [
          ['OH, MAAF. SAYA KIRA MELAMAR KERJA.', 'OH, SORRY. I THOUGHT YOU WANTED A JOB.', 2],
          ['BELAJAR APA TEPATNYA?', 'LEARN WHAT EXACTLY?', 0],
          ['TETAP SAJA REPOT.', 'STILL A HASSLE.', -1]] } },
      { w: { lines: [['SUDAH TIGA WARUNG MENOLAK SAYA. KATANYA DAPUR BUKAN TEMPAT ANAK SEKOLAHAN.', 'THREE SHOPS TURNED ME DOWN. THEY SAID KITCHENS ARE NOT FOR SCHOOL KIDS.']],
        choices: [
          ['MEREKA YANG RUGI.', 'THEIR LOSS.', 1],
          ['MUNGKIN MEREKA SEDANG SIBUK.', 'MAYBE THEY WERE BUSY.', 0],
          ['MEREKA ADA BENARNYA.', 'THEY HAVE A POINT.', -1]] },
        c: { lines: [['SAYA LIHAT WARUNG INI DARI SEBERANG JALAN. RAMAI, TAPI KELIHATAN TENANG.', 'I WATCHED THIS SHOP FROM ACROSS THE STREET. BUSY, BUT CALM.']],
        choices: [
          ['TENANG DI LUAR SAJA, HAHA.', 'ONLY CALM ON THE OUTSIDE, HA.', 2],
          ['KAMU MENGAMATI WARUNG SAYA?', 'YOU WERE WATCHING MY SHOP?', 0],
          ['ITU AGAK ANEH.', 'THAT IS A BIT ODD.', -1]] } },
      { w: { lines: [['SAYA DARI DESA DI UJUNG JALUR BUS. IBU SAYA PUNYA WARUNG KECIL DI SANA.', 'I AM FROM A VILLAGE AT THE END OF THE BUS LINE. MY MOTHER RUNS A SMALL STALL.']],
        choices: [
          ['IBUMU YANG MENGAJARI MASAK?', 'DID YOUR MOTHER TEACH YOU?', 1],
          ['KENAPA TIDAK BELAJAR DI WARUNG IBU?', 'WHY NOT LEARN AT HER STALL?', 0],
          ['ANAK DESA, YA. PANTAS.', 'A VILLAGE GIRL. THAT EXPLAINS IT.', -2]] },
        c: { lines: [['MAAF KALAU SAYA KEBANYAKAN NGOMONG. SAYA GUGUP.', 'SORRY IF I TALK TOO MUCH. I AM NERVOUS.']],
        choices: [
          ['SANTAI SAJA. TARIK NAPAS.', 'RELAX. TAKE A BREATH.', 2],
          ['IYA, KELIHATAN.', 'YES, I CAN TELL.', 0],
          ['LANGSUNG KE INTINYA SAJA.', 'GET TO THE POINT.', -1]] } },
      { w: { lines: [['KATA IBU, SAYA HARUS LIHAT DAPUR KOTA DULU. BIAR TAHU CARA KERJA YANG CEPAT DAN RAPI.', 'MOM SAID I SHOULD SEE A CITY KITCHEN FIRST, TO LEARN TO WORK FAST AND NEAT.']],
        choices: [
          ['IBUMU BIJAK.', 'YOUR MOTHER IS WISE.', 1],
          ['CEPAT DAN RAPI ITU SUSAH.', 'FAST AND NEAT IS HARD.', 0],
          ['DAPUR SAYA TIDAK SELALU RAPI.', 'MY KITCHEN IS NOT ALWAYS NEAT.', 0]] },
        c: { lines: [['SAYA BISA DATANG SORE, SEBELUM RAMAI. TIDAK AKAN MENGGANGGU.', 'I CAN COME IN THE AFTERNOON, BEFORE IT GETS BUSY.']],
        choices: [
          ['JAMNYA PAS.', 'GOOD TIMING.', 2],
          ['KITA LIHAT NANTI.', 'WE WILL SEE.', 0],
          ['SORE JUGA SAYA SIBUK.', 'I AM BUSY IN THE AFTERNOON TOO.', -1]] } },
      { w: { lines: [['KAKAK SENDIRI BELAJAR MASAK DARI MANA?', 'WHERE DID YOU LEARN TO COOK?']],
        choices: [
          ['DARI BANYAK GAGAL.', 'FROM FAILING A LOT.', 1],
          ['DARI BUKU RESEP, PELAN-PELAN.', 'FROM RECIPE BOOKS, SLOWLY.', 1],
          ['RAHASIA.', 'THAT IS A SECRET.', -1]] },
        c: { lines: [['SAYA JANJI TIDAK MENYENTUH APA PUN TANPA IZIN.', 'I PROMISE NOT TO TOUCH ANYTHING WITHOUT ASKING.']],
        choices: [
          ['BAGUS, ITU PENTING DI DAPUR.', 'GOOD, THAT MATTERS IN A KITCHEN.', 2],
          ['HARUS BEGITU.', 'YOU HAD BETTER.', 0],
          ['SAYA BELUM BILANG BOLEH.', 'I HAVE NOT SAID YES.', -1]] } },
      { w: { lines: [['BERARTI KAKAK JUGA PERNAH SEPERTI SAYA, YA. BINGUNG MULAI DARI MANA.', 'SO YOU WERE LIKE ME ONCE. NOT KNOWING WHERE TO START.']],
        choices: [
          ['SEMUA ORANG PERNAH.', 'EVERYONE HAS BEEN THERE.', 1],
          ['IYA, DAN TIDAK ADA YANG MAU MENGAJARI.', 'YES, AND NOBODY WOULD TEACH ME.', 1],
          ['BEDA. SAYA LEBIH NEKAT.', 'DIFFERENT. I WAS BOLDER.', 0]] },
        c: { lines: [['KALAU RAGU, SAYA COBA SATU KALI DULU. KALAU TIDAK COCOK, SAYA PERGI.', 'IF YOU ARE UNSURE, LET ME TRY ONCE. IF IT DOES NOT WORK, I WILL GO.']],
        choices: [
          ['ITU ADIL.', 'THAT IS FAIR.', 2],
          ['SATU KALI SAJA, YA.', 'JUST ONCE.', 0],
          ['SAYA TETAP RAGU.', 'I AM STILL UNSURE.', -1]] } },
      { w: { lines: [['JADI... SAYA BOLEH BELAJAR DI SINI, KAK?', 'SO... MAY I LEARN HERE?']],
        choices: [
          ['BOLEH. DATANG LAGI, NANTI SAYA CONTOHKAN.', 'YES. COME BACK AND I WILL SHOW YOU.', 1, 'yes'],
          ['BELUM SEKARANG. COBA LAGI LAIN WAKTU.', 'NOT NOW. TRY AGAIN ANOTHER TIME.', 0, 'later'],
          ['TIDAK. CARI WARUNG LAIN SAJA.', 'NO. FIND ANOTHER SHOP.', -1, 'no']] },
        c: { lines: [['JADI, BAGAIMANA, KAK?', 'SO, WHAT DO YOU SAY?']],
        choices: [
          ['MAAF TADI KETUS. BOLEH, DATANG LAGI.', 'SORRY I WAS SHORT. YES, COME BACK.', 1, 'yes'],
          ['NANTI DULU, YA.', 'MAYBE LATER.', 0, 'later'],
          ['TIDAK BISA.', 'I CANNOT.', -1, 'no']] } },
    ],
    ends: {
      yes: { lines: [['TERIMA KASIH, KAK! SAYA PASTI DATANG LAGI.', 'THANK YOU! I WILL DEFINITELY COME BACK.'], ['SAYA BAWA BUKU CATATAN, BIAR TIDAK ADA YANG TERLEWAT.', 'I WILL BRING A NOTEBOOK SO I DO NOT MISS ANYTHING.']], end: 'good' },
      later: { lines: [['IYA, KAK. SAYA COBA LAGI NANTI.', 'OKAY. I WILL TRY AGAIN LATER.']], end: 'soso' },
      no: { lines: [['OH... BAIK. TERIMA KASIH SUDAH MENDENGARKAN.', 'OH... OKAY. THANK YOU FOR LISTENING.']], end: 'bad' },
    },
  }),

  // ================= KUNJUNGAN 2: belajar langsung =================
  buildRounds('b', {
    rounds: [
      { w: { lines: [
        ['KAK! SAYA DATANG. INI BUKU CATATAN SAYA, SUDAH SAYA SAMPUL.', 'HI! I CAME. HERE IS MY NOTEBOOK, I EVEN COVERED IT.'],
        ['SAYA SUDAH LIHAT BUKU RESEP DI MEJA. BOLEH SAYA LIHAT KAKAK MASAK {DISH}?', 'I SAW THE RECIPE BOOK. CAN I WATCH YOU MAKE {DISH}?']],
        choices: [
          ['PILIHAN BAGUS. ITU SALAH SATU ANDALAN.', 'GOOD PICK. THAT IS ONE OF MY BEST.', 1],
          ['BOLEH, TAPI SIMPAN DULU PERTANYAANMU.', 'SURE, BUT HOLD YOUR QUESTIONS.', 0],
          ['KENAPA YANG ITU? SUSAH.', 'WHY THAT ONE? IT IS HARD.', -1]] } },
      { w: { lines: [['DI SEKOLAH, KAMI MASAK PAKAI TIMBANGAN. SEMUA DITAKAR PER GRAM.', 'AT SCHOOL WE WEIGHED EVERYTHING. EVERY GRAM MEASURED.']],
        choices: [
          ['DI SINI PAKAI PERASAAN DAN PENGALAMAN.', 'HERE IT IS FEEL AND EXPERIENCE.', 1],
          ['TAKARAN ITU PENTING JUGA, KOK.', 'MEASURING MATTERS TOO.', 1],
          ['LUPAKAN SEKOLAHMU.', 'FORGET YOUR SCHOOL.', -1]] },
        c: { lines: [['MAAF, KAK. SAYA PILIH YANG LAIN SAJA, YA?', 'SORRY. SHOULD I PICK SOMETHING ELSE?']],
        choices: [
          ['TIDAK, YANG ITU SAJA. SAYA BISA.', 'NO, THAT ONE IS FINE. I CAN DO IT.', 2],
          ['TERSERAH.', 'WHATEVER.', 0],
          ['TIDAK USAH GANTI. CEPAT SAJA.', 'DO NOT CHANGE IT. LET US BE QUICK.', -1]] } },
      { w: { lines: [['YANG PALING SUSAH DARI DAPUR WARUNG APA, KAK?', 'WHAT IS THE HARDEST PART OF A SHOP KITCHEN?']],
        choices: [
          ['PESANAN DATANG BARENGAN.', 'ORDERS COMING ALL AT ONCE.', 1],
          ['MENJAGA RASA TETAP SAMA TIAP HARI.', 'KEEPING THE TASTE THE SAME EVERY DAY.', 1],
          ['CUCI PIRING.', 'THE DISHES.', 0]] },
        c: { lines: [['SAYA BOLEH DUDUK DI SINI SAJA? SUPAYA TIDAK MENGHALANGI.', 'CAN I JUST SIT HERE? SO I AM NOT IN THE WAY.']],
        choices: [
          ['BOLEH. DARI SITU KELIHATAN SEMUA.', 'SURE. YOU CAN SEE EVERYTHING FROM THERE.', 2],
          ['IYA, DI SITU SAJA.', 'YES, STAY THERE.', 0],
          ['JANGAN BERISIK.', 'NO NOISE.', -1]] } },
      { w: { lines: [['KALAU RASA MASAKAN BERUBAH, BIASANYA KARENA APA?', 'WHEN A DISH TASTES DIFFERENT, WHAT IS USUALLY THE CAUSE?']],
        choices: [
          ['API. KEBESARAN SEDIKIT SAJA SUDAH BEDA.', 'THE FLAME. A LITTLE TOO HIGH CHANGES IT.', 1],
          ['BUMBU. SATU SENDOK BISA MERUSAK.', 'SEASONING. ONE SPOON CAN RUIN IT.', 1],
          ['SUASANA HATI YANG MASAK.', 'THE COOK\'S MOOD.', 1]] },
        c: { lines: [['SAYA CATAT SEMUA YANG KAKAK BILANG, WALAU SEDIKIT.', 'I AM WRITING DOWN EVERYTHING YOU SAY, EVEN THE LITTLE THINGS.']],
        choices: [
          ['RAJIN SEKALI. BAGUS.', 'VERY DILIGENT. GOOD.', 2],
          ['CATAT YANG PENTING SAJA.', 'JUST WRITE WHAT MATTERS.', 0],
          ['TIDAK PERLU SEMUA.', 'YOU DO NOT NEED ALL OF IT.', -1]] } },
      { w: { lines: [['DI DESA, IBU MASAK PAKAI TUNGKU KAYU. KATANYA RASANYA LEBIH WANGI.', 'BACK HOME MOM COOKS ON A WOOD STOVE. SHE SAYS IT SMELLS BETTER.']],
        choices: [
          ['IBUMU BENAR. ASAP KAYU ITU BUMBU.', 'SHE IS RIGHT. WOOD SMOKE IS A SPICE.', 1],
          ['KOMPOR GAS LEBIH CEPAT.', 'GAS IS FASTER.', 0],
          ['ITU CARA KUNO.', 'THAT IS OLD-FASHIONED.', -1]] },
        c: { lines: [['KAK... KALAU SAYA SALAH TANYA, BILANG SAJA.', 'IF I ASK SOMETHING WRONG, JUST TELL ME.']],
        choices: [
          ['TIDAK ADA PERTANYAAN YANG SALAH.', 'THERE ARE NO WRONG QUESTIONS.', 2],
          ['IYA, NANTI SAYA BILANG.', 'OKAY, I WILL.', 0],
          ['SUDAH SALAH DARI TADI.', 'YOU HAVE BEEN ALL ALONG.', -2]] } },
      { w: { lines: [['SAYA INGIN SUATU HARI BUKA WARUNG SENDIRI. KECIL SAJA, DI DESA.', 'SOMEDAY I WANT MY OWN STALL. A SMALL ONE, IN THE VILLAGE.']],
        choices: [
          ['KAMU PASTI BISA.', 'YOU WILL MAKE IT.', 1],
          ['MULAI DARI KECIL ITU BENAR.', 'STARTING SMALL IS RIGHT.', 1],
          ['BUKA WARUNG ITU BERAT.', 'RUNNING A SHOP IS HARD.', 0]] },
        c: { lines: [['SAYA LIHAT KAKAK SELALU LAP MEJA DULU SEBELUM MASAK.', 'I NOTICED YOU ALWAYS WIPE THE COUNTER BEFORE COOKING.']],
        choices: [
          ['DAPUR BERSIH, PIKIRAN BERSIH.', 'CLEAN KITCHEN, CLEAR HEAD.', 2],
          ['KEBIASAAN SAJA.', 'JUST A HABIT.', 0],
          ['JANGAN MENGAMATI TERUS.', 'STOP STARING.', -1]] } },
      { w: { lines: [['BOLEH SAYA LIHAT DARI DEKAT WAKTU KAKAK MASAK {DISH}?', 'CAN I WATCH UP CLOSE WHEN YOU MAKE {DISH}?']],
        choices: [
          ['BOLEH. PERHATIKAN APINYA.', 'YES. WATCH THE FLAME.', 1],
          ['BOLEH, TAPI JAGA JARAK.', 'YES, BUT KEEP YOUR DISTANCE.', 0],
          ['DARI SITU SAJA.', 'FROM THERE IS FINE.', -1]] },
        c: { lines: [['SAYA SIAP, KAK. BUKU SUDAH TERBUKA.', 'I AM READY. NOTEBOOK IS OPEN.']],
        choices: [
          ['OKE, KITA MULAI.', 'OKAY, LET US START.', 2],
          ['SEBENTAR LAGI.', 'IN A MOMENT.', 0],
          ['JANGAN TERLALU BERHARAP.', 'DO NOT EXPECT MUCH.', -1]] } },
      { w: { lines: [['JADI, KAKAK MAU CONTOHKAN SEKARANG?', 'SO, WILL YOU SHOW ME NOW?']],
        choices: [
          ['IYA. SAYA MASAK {DISH}, KAMU PERHATIKAN.', 'YES. I WILL COOK {DISH}, YOU WATCH.', 1, 'show'],
          ['HARI INI TERLALU SIBUK. LAIN KALI.', 'TODAY IS TOO BUSY. ANOTHER TIME.', 0, 'later'],
          ['CUKUP. JANGAN DATANG LAGI.', 'ENOUGH. DO NOT COME BACK.', -1, 'no']] },
        c: { lines: [['KAK... HARI INI JADI, TIDAK?', 'ARE WE DOING THIS TODAY?']],
        choices: [
          ['JADI. SAYA MASAK {DISH} SEKARANG.', 'YES. I WILL MAKE {DISH} NOW.', 1, 'show'],
          ['LAIN KALI SAJA.', 'ANOTHER TIME.', 0, 'later'],
          ['TIDAK. PULANG SAJA.', 'NO. JUST GO HOME.', -1, 'no']] } },
    ],
    ends: {
      show: { lines: [['SIAP, KAK! SAYA PERHATIKAN DARI SINI.', 'READY! I WILL WATCH FROM HERE.']], end: 'cook' },
      ate2: { lines: [['...JADI RASANYA HARUS BEGINI. SAYA BARU PAHAM KENAPA API ITU PENTING.', '...SO THIS IS HOW IT SHOULD TASTE. NOW I GET WHY THE FLAME MATTERS.'], ['TERIMA KASIH, KAK. SAYA PULANG LATIHAN DULU.', 'THANK YOU. I WILL GO HOME AND PRACTICE.']], end: 'good' },
      ate1: { lines: [['HMM... ENAK, KAK. CUMA AGAK BEDA DARI YANG SAYA BAYANGKAN.', 'HMM... IT IS GOOD. JUST NOT QUITE WHAT I PICTURED.'], ['MUNGKIN LAIN KALI SAYA LIHAT SEKALI LAGI, YA.', 'MAYBE I WILL WATCH ONE MORE TIME, NEXT TIME.']], end: 'soso' },
      later: { lines: [['IYA, KAK. SAYA DATANG LAGI NANTI.', 'OKAY. I WILL COME BACK LATER.']], end: 'soso' },
      no: { lines: [['...BAIK, KAK. MAAF SUDAH MEREPOTKAN.', '...OKAY. SORRY FOR THE TROUBLE.']], end: 'bad' },
      refused: { lines: [['TIDAK JADI, KAK? BAIK... SAYA DATANG LAGI LAIN KALI.', 'NOT TODAY THEN? OKAY... I WILL COME AGAIN.']], end: 'soso' },
    },
  }),

  // ================= KUNJUNGAN 3: Wulan membawa masakannya, lalu pamit =================
  buildRounds('c', {
    rounds: [
      { w: { lines: [
        ['KAK! KALI INI GANTIAN. SAYA YANG BAWA MASAKAN.', 'HI! THIS TIME IT IS MY TURN. I BROUGHT FOOD.'],
        ['{GIFT}, RESEP IBU. SAYA MASAK SENDIRI TADI PAGI, PAKAI CATATAN DARI SINI.', '{GIFT}, MOM\'S RECIPE. I MADE IT THIS MORNING, WITH MY NOTES FROM HERE.']],
        choices: [
          ['WAH, BAUNYA SAMPAI SINI.', 'WOW, I CAN SMELL IT FROM HERE.', 1],
          ['KAMU YANG MASAK SENDIRI?', 'YOU MADE THIS YOURSELF?', 1],
          ['SEMOGA TIDAK KEASINAN.', 'HOPE IT IS NOT TOO SALTY.', -1]] } },
      { w: { lines: [['SILAKAN DICICIPI, KAK. JUJUR SAJA, YA.', 'PLEASE TASTE IT. BE HONEST.']],
        choices: [
          ['(MENCICIPI PELAN-PELAN)', '(TASTE IT SLOWLY)', 1],
          ['LANGSUNG SAYA HABISKAN, NIH.', 'I AM FINISHING ALL OF IT.', 1],
          ['(MENCICIPI SEDIKIT SAJA)', '(TAKE A SMALL TASTE)', 0]] },
        c: { lines: [['SAYA TAHU KAKAK SIBUK. TAPI CICIPI SEDIKIT SAJA, YA?', 'I KNOW YOU ARE BUSY. BUT JUST A TASTE?']],
        choices: [
          ['TENTU. SINI.', 'OF COURSE. HERE.', 2],
          ['SEDIKIT SAJA.', 'JUST A LITTLE.', 0],
          ['TARUH SAJA DI SITU.', 'JUST LEAVE IT THERE.', -1]] } },
      { w: { lines: [['BAGAIMANA, KAK? KUAHNYA TERLALU KENTAL, TIDAK?', 'HOW IS IT? IS IT TOO THICK?']],
        choices: [
          ['PAS. RASANYA LEMBUT.', 'JUST RIGHT. VERY SMOOTH.', 1],
          ['SEDIKIT KENTAL, TAPI ENAK.', 'A LITTLE THICK, BUT GOOD.', 1],
          ['TERLALU KENTAL.', 'TOO THICK.', -1]] },
        c: { lines: [['WAJAH KAKAK SUSAH DIBACA. ENAK ATAU TIDAK?', 'YOUR FACE IS HARD TO READ. GOOD OR NOT?']],
        choices: [
          ['ENAK. SAYA CUMA SERIUS.', 'GOOD. I AM JUST SERIOUS.', 2],
          ['LUMAYAN.', 'NOT BAD.', 0],
          ['MASIH JAUH.', 'STILL A LONG WAY TO GO.', -1]] } },
      { w: { lines: [['SAYA INGAT KATA KAKAK SOAL API. JADI SAYA MASAK PELAN-PELAN.', 'I REMEMBERED WHAT YOU SAID ABOUT THE FLAME. SO I COOKED IT SLOWLY.']],
        choices: [
          ['KELIHATAN. SAYURNYA TIDAK HANCUR.', 'IT SHOWS. THE VEGETABLES HELD UP.', 1],
          ['MURID YANG BAIK.', 'A GOOD STUDENT.', 1],
          ['MASIH PERLU LATIHAN.', 'STILL NEEDS PRACTICE.', 0]] },
        c: { lines: [['IBU BILANG, MASAKAN HARUS DINILAI ORANG LAIN, BUKAN DIPUJI SENDIRI.', 'MOM SAYS FOOD SHOULD BE JUDGED BY OTHERS, NOT BY THE COOK.']],
        choices: [
          ['IBUMU BENAR LAGI.', 'YOUR MOTHER IS RIGHT AGAIN.', 2],
          ['MAKANYA SAYA JUJUR.', 'THAT IS WHY I AM HONEST.', 0],
          ['YA SUDAH.', 'FINE.', -1]] } },
      { w: { lines: [['KAK, SAYA MAU KASIH KABAR. SAYA DAPAT TEMPAT DI PASAR DESA. SAYA MAU BUKA WARUNG.', 'I HAVE NEWS. I GOT A SPOT AT THE VILLAGE MARKET. I AM OPENING A STALL.']],
        choices: [
          ['SELAMAT! CEPAT SEKALI.', 'CONGRATULATIONS! THAT WAS FAST.', 1],
          ['KAMU YAKIN SUDAH SIAP?', 'ARE YOU SURE YOU ARE READY?', 0],
          ['NANTI JADI SAINGAN SAYA.', 'SO YOU WILL BE MY COMPETITION.', 0]] },
        c: { lines: [['SEBENARNYA SAYA MAU PAMIT, KAK. SAYA MAU BUKA WARUNG DI DESA.', 'ACTUALLY I CAME TO SAY GOODBYE. I AM OPENING A STALL IN THE VILLAGE.']],
        choices: [
          ['WAH, SELAMAT, WULAN.', 'CONGRATULATIONS, WULAN.', 2],
          ['SECEPAT ITU?', 'ALREADY?', 0],
          ['SEMOGA BERHASIL.', 'GOOD LUCK, I GUESS.', -1]] } },
      { w: { lines: [['MASIH TAKUT, SIH. TAPI KATA IBU, KALAU MENUNGGU SIAP, TIDAK AKAN PERNAH MULAI.', 'I AM STILL SCARED. BUT MOM SAYS IF YOU WAIT TO BE READY, YOU NEVER START.']],
        choices: [
          ['ITU NASIHAT TERBAIK.', 'BEST ADVICE THERE IS.', 1],
          ['TAKUT ITU WAJAR.', 'BEING SCARED IS NORMAL.', 1],
          ['TAPI JANGAN NEKAT.', 'BUT DO NOT BE RECKLESS.', 0]] },
        c: { lines: [['SAYA BELAJAR BANYAK DI SINI, WALAU KAKAK KADANG GALAK.', 'I LEARNED A LOT HERE, EVEN IF YOU WERE STRICT SOMETIMES.']],
        choices: [
          ['MAAF KALAU TERLALU KERAS.', 'SORRY IF I WAS TOO HARSH.', 2],
          ['GALAK ITU BAGIAN DARI BELAJAR.', 'STRICT IS PART OF LEARNING.', 0],
          ['MEMANG HARUS BEGITU.', 'THAT IS HOW IT SHOULD BE.', -1]] } },
      { w: { lines: [['IBU TITIP INI: RESEP {GIFT} TULISAN TANGANNYA. BUAT ORANG YANG MAU MENGAJARI ANAKNYA.', 'MOM SENT THIS: HER HANDWRITTEN {GIFT} RECIPE. FOR WHOEVER TAUGHT HER DAUGHTER.']],
        choices: [
          ['SAYA TERHARU. SAMPAIKAN TERIMA KASIH.', 'I AM TOUCHED. PLEASE THANK HER.', 1],
          ['INI RESEP KELUARGAMU. YAKIN?', 'THIS IS YOUR FAMILY RECIPE. ARE YOU SURE?', 1],
          ['RESEP SAYA SUDAH BANYAK.', 'I HAVE PLENTY OF RECIPES.', -2]] },
        c: { lines: [['SEBELUM PULANG, SAYA MAU TANYA SATU HAL, KAK.', 'BEFORE I GO, ONE LAST QUESTION.']],
        choices: [
          ['TANYA SAJA.', 'GO AHEAD.', 2],
          ['APA?', 'WHAT IS IT?', 0],
          ['CEPAT, YA.', 'MAKE IT QUICK.', -1]] } },
      { w: { lines: [['JADI MENURUT KAKAK, MASAKAN SAYA SUDAH PANTAS DIJUAL?', 'SO, IS MY COOKING READY TO SELL?']],
        choices: [
          ['SUDAH. JUJUR, INI ENAK. BUKA WARUNGMU.', 'YES. HONESTLY, IT IS GOOD. OPEN YOUR STALL.', 1, 'proud'],
          ['HAMPIR. LATIHAN SEDIKIT LAGI, LALU DATANG LAGI.', 'ALMOST. PRACTICE A BIT MORE, THEN COME BACK.', 0, 'almost'],
          ['BELUM. MASAKANMU MASIH JAUH.', 'NOT YET. YOU HAVE A LONG WAY TO GO.', -1, 'harsh']] },
        c: { lines: [['MENURUT KAKAK... SAYA SUDAH BISA BUKA WARUNG?', 'DO YOU THINK... I AM READY TO OPEN A STALL?']],
        choices: [
          ['BISA. MAAF TADI SAYA KERAS. KAMU SIAP.', 'YES. SORRY I WAS HARSH. YOU ARE READY.', 1, 'proud'],
          ['SEDIKIT LAGI. DATANG LAGI NANTI.', 'NEARLY. COME BACK LATER.', 0, 'almost'],
          ['BELUM. JANGAN DULU.', 'NO. NOT YET.', -1, 'harsh']] } },
    ],
    ends: {
      proud: { lines: [
        ['TERIMA KASIH, KAK! INI RESEP {GIFT} DARI IBU. SEKARANG JADI MILIK KAKAK JUGA.', 'THANK YOU! HERE IS MOM\'S {GIFT} RECIPE. IT IS YOURS TOO NOW.'],
        ['KALAU LEWAT DESA, MAMPIR KE WARUNG SAYA, YA.', 'IF YOU EVER PASS THE VILLAGE, VISIT MY STALL.']], end: 'good' },
      almost: { lines: [['BAIK, KAK. SAYA LATIHAN LAGI. NANTI SAYA BAWA YANG LEBIH ENAK.', 'OKAY. I WILL PRACTICE MORE AND BRING SOMETHING BETTER.']], end: 'soso' },
      harsh: { lines: [['...BAIK, KAK. TERIMA KASIH SUDAH JUJUR.', '...OKAY. THANK YOU FOR BEING HONEST.'], ['MUNGKIN SAYA MEMANG BELUM COCOK DI DAPUR.', 'MAYBE I AM JUST NOT MEANT FOR THE KITCHEN.']], end: 'bad' },
    },
  }),
];

const wulanState = api => api.world().wulan || { stage: 0, next: 0 };
const wulanGift = api => WULAN_GIFTS.find(id => RECIPES[id] && !api.knows(id)) || null;

// Rantang Wulan di meja (kunjungan 3).
function drawRantang(g, x, y) {
  px(g, x - 9, y - 1, 19, 2, '#5d5f63');
  [[-17, '#b9bec4'], [-11, '#c9ced4'], [-5, '#b9bec4']].forEach(([dy, c]) => { px(g, x - 8, y + dy, 17, 6, c); px(g, x - 8, y + dy, 17, 1, '#e3e7ea'); px(g, x - 8, y + dy + 5, 17, 1, '#8d9298'); });
  px(g, x - 7, y - 20, 15, 3, '#a8adb3'); px(g, x - 7, y - 20, 15, 1, '#d9dde1');
  px(g, x - 10, y - 26, 2, 22, '#6d4a2c'); px(g, x + 9, y - 26, 2, 22, '#6d4a2c'); px(g, x - 10, y - 27, 21, 2, '#7d5634');
}

EVENT_DEFS.wulan = {
  seed: WULAN_SEED, look: WULAN_LOOK, prio: 4,
  label: () => pick2('WULAN - LULUSAN TATA BOGA', 'WULAN - CULINARY GRADUATE'),
  window: [900, 1020], chance: 0.5, // sore, 15:00 - 17:00
  wants(api, test) {
    const r = wulanState(api);
    if (r.stage >= 3 || r.failed) return false;
    return test || (api.day() >= Math.max(7, r.next || 0) && api.knownCount() >= 6);
  },
  talk: api => WULAN_TALK[wulanState(api).stage],
  start: () => 'start',
  // Kunjungan 2 butuh satu menu yang bisa dimasak; kunjungan 1 dan 3 tidak.
  pickDish(api) { return wulanState(api).stage === 1 ? api.pickDish('mahal') : ''; },
  vars(api) { const gid = wulanGift(api) || WULAN_GIFTS[0]; return { GIFT: api.dishName(gid) }; },
  arrive: 'WULAN DATANG, LIHAT KE DEPAN',
  mission: d => 'MASAK ' + d + ', WULAN MEMPERHATIKAN',
  afterMeal: stars => (stars >= 2 ? 'bate2' : 'bate1'),
  refused: 'brefused',
  drawWorld(g, off, ev, api) { if (wulanState(api).stage === 2 && ev.phase !== 'pending') drawRantang(g, 300 + off, 181); },
  onEnd(end, api) {
    const w = api.world(), r = w.wulan = Object.assign({ stage: 0, next: 0 }, w.wulan), day = api.day();
    if (end === 'good') {
      let tag = ['WULAN AKAN DATANG LAGI UNTUK BELAJAR', 'WULAN PULANG MEMBAWA CATATANNYA', null][r.stage];
      if (r.stage === 2) {
        const gid = wulanGift(api);
        if (gid) { api.learn(gid); tag = 'RESEP BARU: ' + RECIPES[gid].name; } else tag = 'WULAN PAMIT MEMBUKA WARUNG DI DESA';
      }
      r.stage++; r.next = day + EVENT_GAP();
      api.save();
      return tag;
    }
    if (end === 'bad') r.failed = true; else r.next = day + EVENT_GAP();
    api.save();
    return end === 'bad' ? 'WULAN PERGI DAN TIDAK AKAN KEMBALI' : 'WULAN PULANG';
  },
};

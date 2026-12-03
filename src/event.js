// Event warung: tamu khusus yang datang sendirian dan diajak ngobrol.
// Mesin obrolan di file ini dipakai semua event; tiap event didaftarkan di EVENT_DEFS.
//  - barto (file ini): PAK BARTO, penagih dari Koperasi Senja, datang kalau pinjaman sudah telat.
//  - raka (event-raka.js): RAKA, anak Kos Senja, datang 3 kali dengan cerita bersambung.
// Selama event berjalan pelanggan biasa berhenti datang, jadi hanya dia yang ada di warung.
// Obrolan: 8 kali memilih (3 pilihan tiap kali). Tidak semua jalur berakhir dengan misi masak.

// MODE UJI: true = tamu event datang +-20 detik setelah warung buka (bergiliran Raka / Pak Barto),
// tanpa menunggu syarat hari dan jam. Ubah ke false untuk versi asli.
const EVENT_TEST = false;

TR_RULES.push(
  [/^MASAK (.+) UNTUK PAK BARTO$/, m => 'COOK ' + trCore(m[1]) + ' FOR MR. BARTO'],
  [/^MASAK (.+) UNTUK RAKA$/, m => 'COOK ' + trCore(m[1]) + ' FOR RAKA'],
  [/^MASAK (.+), WULAN MEMPERHATIKAN$/, m => 'COOK ' + trCore(m[1]) + ', WULAN IS WATCHING'],
  [/^RESEP BARU: (.+)$/, m => 'NEW RECIPE: ' + trCore(m[1])],
  [/^(.+) \(MODE UJI\)$/, m => trCore(m[1]) + ' (TEST MODE)'],
);
Object.assign(GLYPHS, { "'": '1 1 0 0 0', '(': '01 10 10 10 01', ')': '10 01 01 01 10' });

// Tampilan tetap Pak Barto: cepak hitam, jaket arang, mata tajam, kumis.
const BARTO_SEED = 990001;
const BARTO_LOOK = { seed: BARTO_SEED, skin: 3, hairColor: 0, hair: 0, clothes: 4, clothColor: 6, eyes: 5, nose: 2, mouth: 1, face: 2, extra: 5, scarf: 6 };

// ---------- naskah obrolan ----------
// Variabel: {OWED} total hutang, {HALF} setengahnya, {DAYS} hari telat, {DISH} makanan kesukaannya.
// Pilihan: mood = perubahan suasana hati (tidak terlihat), next = node berikut (boleh fungsi), need = syarat uang.
const L2 = (id, en) => ({ id, en });
// Alur 8 kali memilih, dalam 4 babak:
//  1-2 tagihan datang, 3-4 sisi lain Pak Barto, 5-6 keadaanmu, 7-8 keputusan.
// Suasana hati (mood) dijumlah diam-diam; akhir obrolan bergantung padanya.
const DEBT_TALK = {
  // ===== pilihan 1 =====
  start: {
    lines: [
      L2('PERMISI. SAYA BARTO, DARI KOPERASI SENJA.', 'EXCUSE ME. I AM BARTO, FROM KOPERASI SENJA.'),
      L2('PINJAMANMU SUDAH TELAT {DAYS} HARI. TOTALNYA SEKARANG {OWED}.', 'YOUR LOAN IS {DAYS} DAYS LATE. THE TOTAL IS NOW {OWED}.'),
    ],
    choices: [
      { t: L2('MAAF PAK, SAYA LUPA. BERAPA TADI?', 'SORRY SIR, I FORGOT. HOW MUCH WAS IT?'), mood: 1, next: 'polite' },
      { t: L2('WARUNG LAGI SEPI PAK. SAYA BELUM ADA UANG.', 'BUSINESS IS SLOW, SIR. I DO NOT HAVE THE MONEY YET.'), mood: 0, next: 'broke' },
      { t: L2('KOK NAGIH SAMPAI KE WARUNG? MALU SAMA PEMBELI.', 'WHY COLLECT AT MY SHOP? IT IS EMBARRASSING.'), mood: -1, next: 'rude' },
    ],
  },
  // ===== pilihan 2 =====
  polite: {
    lines: [L2('{OWED}. KALAU HARI INI LUNAS, URUSAN KITA SELESAI.', '{OWED}. PAY IT TODAY AND WE ARE DONE.')],
    choices: [
      { t: L2('BOLEH SAYA TAHU RINCIANNYA, PAK?', 'CAN I SEE THE BREAKDOWN, SIR?'), mood: 0, next: 'detail' },
      { t: L2('BAPAK SUDAH MAKAN? KELIHATAN CAPEK.', 'HAVE YOU EATEN, SIR? YOU LOOK TIRED.'), mood: 1, next: 'tired' },
      { t: L2('SAYA BAYAR SEKARANG, PAK.', 'I WILL PAY NOW, SIR.'), mood: 1, next: c => (c.money >= c.half ? 'eager' : 'short') },
    ],
  },
  broke: {
    lines: [L2('SEMUA ORANG BILANG BEGITU. TAPI DENDANYA TETAP JALAN, SETIAP HARI.', 'EVERYONE SAYS THAT. BUT THE FINE KEEPS GROWING, EVERY DAY.')],
    choices: [
      { t: L2('BAPAK SENDIRI PERNAH PUNYA USAHA?', 'HAVE YOU EVER RUN A BUSINESS YOURSELF?'), mood: 1, next: 'harbor' },
      { t: L2('SAYA JANJI LUNAS MINGGU INI.', 'I PROMISE TO PAY IT OFF THIS WEEK.'), mood: 0, next: 'promise' },
      { t: L2('YA SUDAH, TAGIH SAJA TERUS.', 'FINE, KEEP CHASING ME THEN.'), mood: -2, next: 'mad' },
    ],
  },
  rude: {
    lines: [
      L2('PEMBELIMU SUDAH PULANG SEMUA. SAYA SENGAJA MENUNGGU.', 'YOUR CUSTOMERS HAVE ALL LEFT. I WAITED ON PURPOSE.'),
      L2('SAYA DATANG BUKAN UNTUK BIKIN KAMU MALU.', 'I DID NOT COME TO EMBARRASS YOU.'),
    ],
    choices: [
      { t: L2('MAAF PAK, SAYA KAGET SAJA.', 'SORRY SIR, YOU JUST SURPRISED ME.'), mood: 1, next: 'tired' },
      { t: L2('TETAP SAJA, SAYA TIDAK SUKA CARA BEGINI.', 'STILL, I DO NOT LIKE THIS.'), mood: -1, next: 'mad' },
      { t: L2('BAPAK ORANG BARU DI KOPERASI, YA?', 'ARE YOU NEW AT THE KOPERASI?'), mood: 0, next: 'newguy' },
    ],
  },
  // ===== pilihan 3 =====
  detail: {
    lines: [L2('PINJAMAN, BUNGA, DITAMBAH DENDA {DAYS} HARI. SEMUA TERTULIS DI SINI.', 'LOAN, INTEREST, PLUS {DAYS} DAYS OF FINES. IT IS ALL WRITTEN HERE.')],
    choices: [
      { t: L2('DENDANYA BESAR JUGA YA, PAK.', 'THAT IS QUITE A FINE, SIR.'), mood: 0, next: 'ledger' },
      { t: L2('MASUK AKAL. SAYA YANG SALAH.', 'FAIR ENOUGH. IT IS MY FAULT.'), mood: 1, next: 'boss' },
      { t: L2('ITU NAMANYA MENCEKIK, PAK.', 'THAT IS DAYLIGHT ROBBERY, SIR.'), mood: -1, next: 'ledger' },
    ],
  },
  tired: {
    lines: [L2('SAYA KELILING DARI SUBUH. KAMU ORANG KEDELAPAN HARI INI.', 'I HAVE BEEN WALKING SINCE DAWN. YOU ARE MY EIGHTH STOP TODAY.')],
    choices: [
      { t: L2('PASTI CAPEK. DUDUK YANG SANTAI DULU, PAK.', 'YOU MUST BE TIRED. MAKE YOURSELF COMFORTABLE.'), mood: 1, next: 'kitchen' },
      { t: L2('BANYAK YANG TELAT BAYAR, YA?', 'SO MANY PEOPLE PAY LATE?'), mood: 0, next: 'ledger' },
      { t: L2('BERARTI SAYA BUKAN YANG PALING PARAH DONG.', 'SO I AM NOT THE WORST ONE THEN.'), mood: -1, next: 'ledger' },
    ],
  },
  eager: {
    lines: [L2('OH, UANGNYA ADA? JARANG ADA YANG LANGSUNG BEGINI.', 'OH, YOU HAVE IT? THAT IS RARE.')],
    choices: [
      { t: L2('SAYA TIDAK SUKA PUNYA HUTANG, PAK.', 'I DO NOT LIKE OWING MONEY, SIR.'), mood: 1, next: 'boss' },
      { t: L2('KEBETULAN KEMARIN WARUNG RAMAI.', 'THE SHOP WAS BUSY YESTERDAY.'), mood: 0, next: 'kitchen' },
      { t: L2('TAPI SAYA MAU TANYA SOAL DENDANYA DULU.', 'BUT FIRST I WANT TO ASK ABOUT THE FINE.'), mood: 0, next: 'ledger' },
    ],
  },
  short: {
    lines: [L2('UANGMU KURANG, YA? JANGAN JANJI YANG TIDAK BISA DITEPATI.', 'NOT ENOUGH MONEY, HUH? DO NOT MAKE PROMISES YOU CANNOT KEEP.')],
    choices: [
      { t: L2('MAAF PAK, SAYA KIRA CUKUP.', 'SORRY SIR, I THOUGHT IT WAS ENOUGH.'), mood: 0, next: 'boss' },
      { t: L2('UANGNYA KEPAKAI BUAT BELANJA BAHAN.', 'I SPENT IT ON INGREDIENTS.'), mood: 0, next: 'kitchen' },
      { t: L2('BAPAK TIDAK PERNAH SALAH HITUNG?', 'HAVE YOU NEVER MISCOUNTED?'), mood: -1, next: 'ledger' },
    ],
  },
  harbor: {
    lines: [
      L2('PERNAH. DULU SAYA JUGA PUNYA WARUNG.', 'I HAVE. I USED TO HAVE A SHOP TOO.'),
      L2('TUTUP KARENA HUTANG. MAKANYA SAYA KERJA BEGINI SEKARANG.', 'IT CLOSED BECAUSE OF DEBT. THAT IS WHY I DO THIS WORK NOW.'),
    ],
    choices: [
      { t: L2('WARUNG APA, PAK?', 'WHAT KIND OF SHOP, SIR?'), mood: 1, next: 'past' },
      { t: L2('BERARTI BAPAK PAHAM POSISI SAYA.', 'THEN YOU UNDERSTAND MY SITUATION.'), mood: 0, next: 'boss' },
      { t: L2('LALU KENAPA BAPAK TEGA NAGIH?', 'THEN HOW CAN YOU CHASE PEOPLE LIKE THIS?'), mood: -1, next: 'boss' },
    ],
  },
  promise: {
    lines: [L2('MINGGU INI? DI CATATAN, KAMU JUGA JANJI BEGITU WAKTU MEMINJAM.', 'THIS WEEK? MY NOTES SAY YOU PROMISED THAT WHEN YOU BORROWED.')],
    choices: [
      { t: L2('KALI INI BETUL, PAK. WARUNG MULAI RAMAI.', 'THIS TIME I MEAN IT. THE SHOP IS PICKING UP.'), mood: 0, next: 'kitchen' },
      { t: L2('CATATAN BAPAK LENGKAP SEKALI.', 'YOUR NOTES ARE VERY THOROUGH.'), mood: 0, next: 'ledger' },
      { t: L2('BAPAK TIDAK PERCAYA SAMA SAYA?', 'YOU DO NOT TRUST ME?'), mood: -1, next: 'boss' },
    ],
  },
  mad: {
    lines: [L2('NADA BICARAMU ITU... SAYA SUDAH SABAR DARI TADI.', 'THAT TONE OF YOURS... I HAVE BEEN PATIENT.')],
    choices: [
      { t: L2('MAAF PAK, SAYA LAGI PUSING.', 'SORRY SIR, I AM STRESSED.'), mood: 1, next: 'boss' },
      { t: L2('TERSERAH BAPAK.', 'WHATEVER YOU SAY.'), mood: -1, next: 'ledger' },
      { t: L2('BAPAK MAU MINUM DULU? BIAR SAMA-SAMA TENANG.', 'A DRINK FIRST? SO WE BOTH CALM DOWN.'), mood: 1, next: 'kitchen' },
    ],
  },
  newguy: {
    lines: [L2('BARU? SAYA SUDAH SEBELAS TAHUN DI KOPERASI. KAMU YANG BARU.', 'NEW? I HAVE BEEN THERE ELEVEN YEARS. YOU ARE THE NEW ONE.')],
    choices: [
      { t: L2('SEBELUMNYA BAPAK KERJA APA?', 'WHAT DID YOU DO BEFORE THAT?'), mood: 1, next: 'past' },
      { t: L2('PANTAS HAFAL SEMUA NAMA.', 'NO WONDER YOU KNOW EVERYONE.'), mood: 0, next: 'ledger' },
      { t: L2('LAMA JUGA, TAPI TETAP GALAK.', 'THAT LONG, AND STILL THIS STRICT.'), mood: -1, next: 'boss' },
    ],
  },
  // ===== pilihan 4 =====
  past: {
    lines: [
      L2('DULU SAYA JUALAN NASI KUNING DI PELABUHAN. TIAP PAGI ANTRE.', 'I SOLD YELLOW RICE AT THE HARBOR. THERE WAS A LINE EVERY MORNING.'),
      L2('TAPI SAYA PINJAM TERLALU BANYAK, BUAT GEROBAK KEDUA. LALU MUSIM HUJAN DATANG.', 'BUT I BORROWED TOO MUCH FOR A SECOND CART. THEN THE RAINY SEASON CAME.'),
    ],
    choices: [
      { t: L2('SAYANG SEKALI, PAK.', 'WHAT A SHAME, SIR.'), mood: 1, next: 'mine' },
      { t: L2('BAPAK MENYESAL?', 'DO YOU REGRET IT?'), mood: 0, next: 'why' },
      { t: L2('JADI SEKARANG BAPAK BALAS DENDAM?', 'SO NOW YOU TAKE IT OUT ON OTHERS?'), mood: -1, next: 'cold' },
    ],
  },
  boss: {
    lines: [L2('SAYA JUGA DITAGIH ATASAN. KALAU SETORAN KURANG, GAJI SAYA YANG DIPOTONG.', 'MY BOSS CHASES ME TOO. IF I COME BACK SHORT, MY PAY GETS CUT.')],
    choices: [
      { t: L2('WAH, BAPAK JUGA TERJEPIT, YA.', 'SO YOU ARE STUCK IN THE MIDDLE TOO.'), mood: 1, next: 'mine' },
      { t: L2('ATASAN BAPAK ORANGNYA BAGAIMANA?', 'WHAT IS YOUR BOSS LIKE?'), mood: 0, next: 'office' },
      { t: L2('ITU URUSAN BAPAK, BUKAN SAYA.', 'THAT IS YOUR PROBLEM, NOT MINE.'), mood: -2, next: 'cold' },
    ],
  },
  ledger: {
    lines: [L2('INI BUKU TAGIHAN SAYA. ADA DUA PULUH NAMA. SEPARUHNYA SUDAH TUTUP WARUNG.', 'THIS IS MY LEDGER. TWENTY NAMES. HALF OF THEM HAVE CLOSED THEIR SHOPS.')],
    choices: [
      { t: L2('SAYA TIDAK MAU JADI SALAH SATUNYA.', 'I DO NOT WANT TO BE ONE OF THEM.'), mood: 1, next: 'mine' },
      { t: L2('KENAPA MEREKA SAMPAI TUTUP?', 'WHY DID THEY CLOSE?'), mood: 0, next: 'why' },
      { t: L2('BAPAK MENAKUT-NAKUTI SAYA?', 'ARE YOU TRYING TO SCARE ME?'), mood: -1, next: 'cold' },
    ],
  },
  kitchen: {
    lines: [L2('DARI TADI BAU DAPURMU BIKIN LAPAR. WARUNG INI KAMU BANGUN SENDIRI?', 'YOUR KITCHEN SMELLS GREAT. DID YOU BUILD THIS SHOP YOURSELF?')],
    choices: [
      { t: L2('IYA PAK, DARI NOL.', 'YES SIR, FROM NOTHING.'), mood: 1, next: 'mine' },
      { t: L2('BAPAK SUKA MASAK JUGA?', 'DO YOU LIKE TO COOK TOO?'), mood: 1, next: 'smell' },
      { t: L2('BAPAK MAU BAHAS HUTANG ATAU WARUNG?', 'ARE WE TALKING DEBT OR MY SHOP?'), mood: -1, next: 'cold' },
    ],
  },
  // ===== pilihan 5 =====
  mine: {
    lines: [L2('LALU KENAPA DULU KAMU PINJAM UANG KE KOPERASI?', 'SO WHY DID YOU BORROW FROM THE KOPERASI?')],
    choices: [
      { t: L2('BUAT MODAL, BIAR WARUNG BISA JALAN.', 'FOR CAPITAL, TO KEEP THE SHOP RUNNING.'), mood: 1, next: 'plan' },
      { t: L2('WAKTU ITU TERPAKSA, PAK.', 'I HAD NO CHOICE BACK THEN.'), mood: 0, next: 'plan' },
      { t: L2('PERLU SAYA JELASKAN JUGA?', 'DO I HAVE TO EXPLAIN THAT TOO?'), mood: -1, next: 'rules' },
    ],
  },
  cold: {
    lines: [
      L2('BAIK. KALAU BEGITU KITA BICARA ATURAN SAJA.', 'FINE. THEN WE TALK ABOUT RULES ONLY.'),
      L2('TELAT TIGA HARI, SETORAN LACIMU DIPOTONG. ITU ATURANNYA.', 'THREE DAYS LATE AND YOUR DRAWER DEPOSITS GET CUT. THAT IS THE RULE.'),
    ],
    choices: [
      { t: L2('MAAF PAK, SAYA SALAH BICARA.', 'SORRY SIR, I SPOKE OUT OF LINE.'), mood: 2, next: 'soft' },
      { t: L2('SAYA TAHU ATURANNYA.', 'I KNOW THE RULES.'), mood: 0, next: 'rules' },
      { t: L2('SILAKAN SAJA.', 'GO AHEAD THEN.'), mood: -1, next: 'rules' },
    ],
  },
  why: {
    lines: [L2('KARENA MALU. MEREKA SEMBUNYI, BUNGANYA JALAN TERUS. SAYA DATANG, PINTUNYA DITUTUP.', 'SHAME. THEY HIDE WHILE THE INTEREST GROWS. I KNOCK, THEY SHUT THE DOOR.')],
    choices: [
      { t: L2('SAYA TIDAK AKAN SEMBUNYI, PAK.', 'I WILL NOT HIDE, SIR.'), mood: 1, next: 'plan' },
      { t: L2('BERAT JUGA PEKERJAAN BAPAK.', 'YOUR JOB SOUNDS HARD.'), mood: 1, next: 'soft' },
      { t: L2('MUNGKIN MEREKA MEMANG TIDAK MAMPU.', 'MAYBE THEY REALLY CANNOT AFFORD IT.'), mood: -1, next: 'rules' },
    ],
  },
  office: {
    lines: [L2('ATASAN SAYA TIDAK PERNAH KELUAR KANTOR. DIA CUMA LIHAT ANGKA DI BUKU BESAR.', 'MY BOSS NEVER LEAVES THE OFFICE. HE ONLY SEES NUMBERS IN THE BIG BOOK.')],
    choices: [
      { t: L2('KALAU BAPAK, LIHAT ORANGNYA LANGSUNG.', 'BUT YOU SEE THE PEOPLE THEMSELVES.'), mood: 1, next: 'soft' },
      { t: L2('PASTI ANGKA SAYA JELEK DI BUKUNYA.', 'MY NUMBERS MUST LOOK BAD IN THAT BOOK.'), mood: 0, next: 'plan' },
      { t: L2('KALAU BEGITU, BAPAK BISA BOHONG SEDIKIT.', 'THEN YOU COULD FUDGE THE NUMBERS A LITTLE.'), mood: -1, next: 'rules' },
    ],
  },
  smell: {
    lines: [L2('DULU IYA. SEKARANG MAKAN SAJA SERING LUPA.', 'I USED TO. NOW I EVEN FORGET TO EAT.')],
    choices: [
      { t: L2('JANGAN BEGITU, PAK. NANTI SAKIT.', 'DO NOT DO THAT, SIR. YOU WILL GET SICK.'), mood: 1, next: 'soft' },
      { t: L2('KENAPA BERHENTI MASAK?', 'WHY DID YOU STOP COOKING?'), mood: 0, next: 'soft' },
      { t: L2('PANTAS BAPAK GALAK, LAPAR TERUS.', 'NO WONDER YOU ARE GRUMPY, ALWAYS HUNGRY.'), mood: -1, next: 'rules' },
    ],
  },
  // ===== pilihan 6 =====
  plan: {
    lines: [L2('LALU RENCANAMU BAGAIMANA? UANG TIDAK DATANG DARI DOA SAJA.', 'SO WHAT IS YOUR PLAN? MONEY DOES NOT COME FROM PRAYING ALONE.')],
    choices: [
      { t: L2('SAYA MAU BUKA LEBIH PAGI DAN TAMBAH MENU.', 'I WILL OPEN EARLIER AND ADD MORE DISHES.'), mood: 1, next: 'weigh' },
      { t: L2('KALAU ADA REZEKI, LANGSUNG SAYA SETOR.', 'ANY EXTRA MONEY GOES STRAIGHT TO YOU.'), mood: 0, next: 'weigh' },
      { t: L2('SAYA BELUM TAHU, PAK.', 'I DO NOT KNOW YET, SIR.'), mood: -1, next: 'last' },
    ],
  },
  rules: {
    lines: [L2('SAYA CUMA MENJALANKAN TUGAS. JANGAN DIBAWA KE HATI.', 'I AM ONLY DOING MY JOB. DO NOT TAKE IT PERSONALLY.')],
    choices: [
      { t: L2('IYA PAK, SAYA MENGERTI.', 'YES SIR, I UNDERSTAND.'), mood: 1, next: 'weigh' },
      { t: L2('SUSAH TIDAK DIBAWA KE HATI, PAK.', 'HARD NOT TO, SIR.'), mood: 0, next: 'last' },
      { t: L2('TUGAS BAPAK MENYUSAHKAN ORANG.', 'YOUR JOB MAKES LIFE HARD FOR PEOPLE.'), mood: -1, next: 'last' },
    ],
  },
  soft: {
    lines: [L2('HAAH... MAAF, SAYA JADI BANYAK CERITA. PERUT KOSONG BIKIN SAYA CEREWET.', 'SIGH... SORRY, I TALK TOO MUCH. AN EMPTY STOMACH MAKES ME CHATTY.')],
    choices: [
      { t: L2('TIDAK APA-APA PAK, SAYA SENANG DENGARNYA.', 'IT IS FINE, SIR. I LIKE HEARING IT.'), mood: 1, next: 'hungry' },
      { t: L2('BAPAK BELUM MAKAN DARI PAGI?', 'YOU HAVE NOT EATEN SINCE MORNING?'), mood: 1, next: 'hungry' },
      { t: L2('IYA PAK, KITA BALIK KE URUSAN SAJA.', 'RIGHT, LET US GET BACK TO BUSINESS.'), mood: -1, next: 'weigh' },
    ],
  },
  // ===== pilihan 7 =====
  hungry: {
    lines: [L2('BELUM. TAPI JANGAN KIRA SAYA BISA DISOGOK, YA.', 'NOT YET. BUT DO NOT THINK YOU CAN BRIBE ME.')],
    choices: [
      { t: L2('BUKAN SOGOKAN PAK, CUMA MAKAN.', 'NOT A BRIBE, SIR. JUST A MEAL.'), mood: 1, next: 'food' },
      { t: L2('KITA BAHAS UANGNYA SAJA DULU.', 'LET US TALK ABOUT THE MONEY FIRST.'), mood: 0, next: c => (c.money >= c.half ? 'pay' : 'decide') },
      { t: L2('SAYANG, PADAHAL MASAKAN SAYA ENAK.', 'TOO BAD, MY COOKING IS GOOD.'), mood: 0, next: 'food' },
    ],
  },
  weigh: {
    lines: [
      L2('HMM. SAYA BISA CATAT KAMU SEBAGAI ORANG YANG SERIUS.', 'HMM. I COULD NOTE YOU DOWN AS SOMEONE SERIOUS.'),
      L2('TAPI SAYA BUTUH BUKTI, BUKAN CUMA KATA-KATA.', 'BUT I NEED PROOF, NOT JUST WORDS.'),
    ],
    choices: [
      { t: L2('SAYA BAYAR SEKARANG, PAK.', 'I WILL PAY NOW, SIR.'), mood: 1, next: c => (c.money >= c.half ? 'pay' : 'decide') },
      { t: L2('BIAR SAYA MASAKKAN SESUATU DULU.', 'LET ME COOK YOU SOMETHING FIRST.'), mood: 1, next: 'food' },
      { t: L2('BUKTI APA LAGI, PAK?', 'WHAT MORE PROOF DO YOU NEED?'), mood: -1, next: 'decide' },
    ],
  },
  last: {
    lines: [L2('INI KESEMPATAN TERAKHIR SEBELUM SAYA LAPOR KE KANTOR.', 'THIS IS YOUR LAST CHANCE BEFORE I REPORT TO THE OFFICE.')],
    choices: [
      { t: L2('SAYA BAYAR YANG SAYA BISA.', 'I WILL PAY WHAT I CAN.'), mood: 1, next: c => (c.money >= c.half ? 'pay' : 'decide') },
      { t: L2('TOLONG PAK, BERI SAYA KESEMPATAN.', 'PLEASE SIR, GIVE ME A CHANCE.'), mood: 1, next: 'decide' },
      { t: L2('LAPORKAN SAJA.', 'GO AHEAD AND REPORT IT.'), mood: -2, next: 'decide' },
    ],
  },
  // ===== pilihan 8 (keputusan) =====
  pay: {
    lines: [L2('TOTALNYA {OWED}. MAU LUNAS, ATAU SETENGAH DULU ({HALF})?', 'THE TOTAL IS {OWED}. PAY IT ALL, OR HALF FIRST ({HALF})?')],
    choices: [
      { t: L2('LUNAS SEMUA, PAK.', 'ALL OF IT, SIR.'), mood: 1, need: 'owed', next: 'endPay' },
      { t: L2('SETENGAH DULU, PAK.', 'HALF FOR NOW, SIR.'), mood: 0, need: 'half', next: 'endHalf' },
      { t: L2('SAYA BELUM SIAP, PAK.', 'I AM NOT READY YET, SIR.'), mood: -1, next: c => (c.mood >= 1 ? 'endLeave' : 'endAngry') },
    ],
  },
  food: {
    lines: [L2('KALAU BOLEH JUJUR... SUDAH LAMA SAYA TIDAK MAKAN {DISH} YANG ENAK.', 'TO BE HONEST... IT HAS BEEN A WHILE SINCE I HAD A GOOD {DISH}.')],
    choices: [
      { t: L2('SAYA MASAKKAN {DISH}, PAK. TUNGGU SEBENTAR.', 'I WILL COOK YOU {DISH}, SIR. PLEASE WAIT.'), mood: 1, next: 'endCook' },
      { t: L2('WAH, BAHAN {DISH} LAGI HABIS, PAK.', 'OH, I AM OUT OF {DISH} INGREDIENTS, SIR.'), mood: -1, next: 'lie' },
      { t: L2('BOLEH, TAPI BAPAK BAYAR YA.', 'SURE, BUT YOU HAVE TO PAY.'), mood: -1, next: 'endCheap' },
    ],
  },
  decide: {
    lines: [L2('JADI BAGAIMANA? SAYA HARUS PULANG MEMBAWA KABAR.', 'SO WHAT NOW? I HAVE TO GO BACK WITH AN ANSWER.')],
    choices: [
      { t: L2('SAYA BAYAR LUNAS SEKARANG.', 'I WILL PAY IT ALL NOW.'), mood: 1, need: 'owed', next: 'endPay' },
      { t: L2('TOLONG KASIH WAKTU 2 HARI LAGI.', 'PLEASE GIVE ME 2 MORE DAYS.'), mood: 0, next: c => (c.mood >= 3 ? 'endAsk' : c.mood >= 0 ? 'endLeave' : 'endAngry') },
      { t: L2('SAYA TIDAK BISA JANJI APA-APA.', 'I CANNOT PROMISE ANYTHING.'), mood: -1, next: c => (c.mood >= 2 ? 'endLeave' : 'endAngry') },
    ],
  },
  // ===== akhir =====
  lie: {
    lines: [L2('HABIS? TADI SAYA LIHAT BAHANNYA DI LEMARIMU.', 'OUT? I SAW THE INGREDIENTS IN YOUR CABINET.')],
    next: c => (c.mood >= 5 ? 'endLeave' : 'endAngry'),
  },
  endPay: { lines: [L2('LUNAS. INI TANDA TERIMANYA.', 'PAID IN FULL. HERE IS YOUR RECEIPT.'), L2('JAGA WARUNGMU BAIK-BAIK.', 'TAKE GOOD CARE OF YOUR SHOP.')], end: 'pay' },
  endHalf: { lines: [L2('SETENGAH SUDAH SAYA CATAT. SISANYA JANGAN LAMA-LAMA.', 'HALF IS NOTED. DO NOT TAKE LONG WITH THE REST.')], end: 'half' },
  endLeave: { lines: [L2('YA SUDAH. HARI INI SAYA PULANG DULU.', 'ALRIGHT. I WILL GO HOME FOR TODAY.'), L2('TAPI INGAT, DENDANYA TETAP JALAN.', 'BUT REMEMBER, THE FINE KEEPS GROWING.')], end: 'leave' },
  endCheap: { lines: [L2('KAMU INI... MASIH SEMPAT JUALAN KE PENAGIH.', 'YOU... SELLING FOOD TO YOUR DEBT COLLECTOR.'), L2('SUDAHLAH. SAYA PULANG.', 'FORGET IT. I AM LEAVING.')], end: 'leave' },
  endAsk: { lines: [L2('DUA HARI, YA? SAYA BISA BICARA KE KANTOR...', 'TWO DAYS, HUH? I COULD TALK TO THE OFFICE...'), L2('TAPI PERUT SAYA KOSONG. MASAKKAN SAYA {DISH} DULU.', 'BUT MY STOMACH IS EMPTY. COOK ME {DISH} FIRST.')], end: 'cook' },
  endCook: { lines: [L2('BAIK. SAYA TUNGGU DI SINI.', 'ALRIGHT. I WILL WAIT HERE.')], end: 'cook' },
  endAngry: {
    lines: [
      L2('CUKUP. SAYA BERI KAMU PERINGATAN.', 'ENOUGH. THIS IS YOUR WARNING.'),
      L2('MULAI BESOK, SETORAN LACIMU DIPOTONG UNTUK HUTANG.', 'FROM TOMORROW, YOUR DRAWER DEPOSITS GET CUT FOR THE DEBT.'),
    ],
    end: 'angry',
  },
  // Setelah makan, menurut bintang masakan.
  ate3: { lines: [L2('...INI ENAK SEKALI. SEPERTI NASI KUNING SAYA DULU, WAKTU MASIH ANTRE.', '...THIS IS DELICIOUS. LIKE MY OLD YELLOW RICE, BACK WHEN PEOPLE LINED UP.'), L2('BAIK. SAYA CATAT, KAMU DAPAT 2 HARI LAGI. DENDANYA SAYA HAPUS.', 'ALRIGHT. YOU GET 2 MORE DAYS. I WILL CLEAR THE FINE.')], end: 'mercy2' },
  ate2: { lines: [L2('LUMAYAN. TERIMA KASIH.', 'NOT BAD. THANK YOU.'), L2('SAYA KASIH 2 HARI LAGI. JANGAN TELAT LAGI.', 'I WILL GIVE YOU 2 MORE DAYS. DO NOT BE LATE AGAIN.')], end: 'mercy2' },
  ate1: { lines: [L2('HMM... RASANYA KURANG.', 'HMM... IT IS NOT GREAT.'), L2('TAPI KAMU SUDAH BERUSAHA. SAYA KASIH 1 HARI.', 'BUT YOU TRIED. I WILL GIVE YOU 1 DAY.')], end: 'mercy1' },
  refused: { lines: [L2('JADI TIDAK JADI MASAK? KAMU MEMPERMAINKAN SAYA.', 'SO YOU ARE NOT COOKING? YOU ARE PLAYING WITH ME.')], next: () => 'endAngry' },
};


// Pembuat naskah bertahap (dipakai Raka dan Mati Lampu).
// Tiap babak punya versi hangat (w) dan dingin (c); babak berikutnya dipilih dari suasana hati:
// mood >= 0 hangat, di bawah itu dingin. Baris: [ID, EN] atau [pembicara, ID, EN].
// Pilihan: [teks ID, teks EN, perubahan mood, (opsional) akhir tujuan]. fx = efek saat babak dimulai.
function buildRounds(p, spec) {
  const T = {}, n = spec.rounds.length;
  const id = (r, side) => p + 'r' + r + side;
  const line = l => (l.length === 3 ? Object.assign(L2(l[1], l[2]), { sp: l[0] }) : L2(l[0], l[1]));
  spec.rounds.forEach((round, r) => {
    ['w', 'c'].forEach(side => {
      const src = round[side] || round.w;
      T[id(r, side)] = {
        fx: round.fx || src.fx,
        lines: src.lines.map(line),
        choices: src.choices.map(([a, b, mood, to]) => ({
          t: L2(a, b), mood,
          next: to ? p + to : (r < n - 1 ? c => id(r + 1, c.mood >= 0 ? 'w' : 'c') : null),
        })),
      };
    });
  });
  Object.entries(spec.ends).forEach(([k, e]) => { T[p + k] = { lines: e.lines.map(line), end: e.end, fx: e.fx }; });
  T.start = T[id(0, 'w')];
  return T;
}

// Aturan jarak event (hari game):
//  - EVENT_GAP: event YANG SAMA muncul lagi (tahap cerita berikutnya / ulang setelah akhir biasa-buruk): acak 20-28 hari.
//  - EVENT_REST: setelah event APA PUN selesai, event berikutnya (apa saja) paling cepat 10-14 hari kemudian.
// Kebanyakan event hanya terjadi sekali; cerita bertahap berhenti setelah tahap terakhir.
const EVENT_GAP = () => 20 + Math.floor(Math.random() * 9);
const EVENT_REST = () => 10 + Math.floor(Math.random() * 5);

// ---------- daftar event ----------
const EVENT_DEFS = {};

EVENT_DEFS.barto = {
  seed: BARTO_SEED, look: BARTO_LOOK, prio: 1,
  label: () => pick2('PAK BARTO - KOPERASI SENJA', 'MR. BARTO - KOPERASI SENJA'),
  window: [600, 1080], chance: 0.7,
  wants: (api, test) => { if (test) return true; const L = api.loan(); return !!L && api.lateDays() >= 1 && !L.warn && !L.bartoCame; }, // sekali untuk tiap pinjaman yang telat
  talk: () => DEBT_TALK, start: () => 'start',
  vars(api) {
    const owed = api.owed(), late = api.lateDays(), o = owed === null ? 75000 : owed; // mode uji tanpa hutang: angka contoh
    return { owed: o, half: Math.ceil(o / 2 / 500) * 500, days: owed === null ? 2 : Math.max(1, late), fmt: { OWED: o, HALF: Math.ceil(o / 2 / 500) * 500 }, DAYS: String(owed === null ? 2 : Math.max(1, late)) };
  },
  // makanan dulu, dipilih acak dari 3 menu termahal yang bisa dimasak; tanpa menu, dia tidak datang
  pickDish: api => api.pickDish('mahal'),
  arrive: 'PAK BARTO DATANG, LIHAT KE DEPAN',
  mission: d => 'MASAK ' + d + ' UNTUK PAK BARTO',
  afterMeal: stars => (stars >= 3 ? 'ate3' : stars === 2 ? 'ate2' : 'ate1'),
  refused: 'refused',
  onEnd(end, api, ev) {
    const v = this.vars(api), hadLoan = api.hasLoan();
    if (api.loan()) api.loan().bartoCame = true; // pinjaman ini sudah ditagih; pinjaman baru yang telat bisa memanggilnya lagi
    if (end === 'pay') api.pay(v.owed);
    else if (end === 'half') api.pay(v.half);
    else if (end === 'angry') api.warn();
    else if (end === 'mercy2') api.extend(2);
    else if (end === 'mercy1') api.extend(1);
    const tag = { pay: 'HUTANG LUNAS', half: 'SETENGAH HUTANG DIBAYAR', angry: 'PERINGATAN: SETORAN LACI DIPOTONG MULAI BESOK', mercy2: 'TENGGAT HUTANG DIPERPANJANG 2 HARI', mercy1: 'TENGGAT HUTANG DIPERPANJANG 1 HARI', leave: 'PAK BARTO PULANG' }[end];
    return tag && (hadLoan || end === 'leave' ? tag : tag + ' (MODE UJI)');
  },
};

// ---------- mesin event ----------
// api disediakan cooking.js (createShop) supaya modul ini tidak perlu tahu isi warung.
function createDebtEvent(api) {
  const ev = { phase: 'idle', vis: {}, def: null, key: null, talk: null, node: null, line: 0, chars: 0, mood: 0, picks: 0, dish: null, seat: 1, waitT: 0, planDay: -1, planAt: 0, planKey: null, turn: 0, announced: false };
  const PANEL = { x: 36, y: 228, w: 568, h: 124 };
  const TEXT_W = PANEL.w - 24, CHAR_SPEED = 55;

  const fmt = n => (Math.round(n) / 1000).toLocaleString(NUM_LOC, { maximumFractionDigits: 2 }) + ' LM';
  const vars = () => (ev.def.vars ? ev.def.vars(api, ev) : {});
  const ctx = () => Object.assign({ money: api.money(), mood: ev.mood, dish: ev.dish }, vars());
  const fill = s => {
    const v = vars();
    s = s.replace(/\{DISH\}/g, ev.dish ? api.dishName(ev.dish) : '');
    Object.entries(v.fmt || {}).forEach(([k, n]) => { s = s.split('{' + k + '}').join(fmt(n)); });
    Object.entries(v).forEach(([k, val]) => { if (typeof val === 'string') s = s.split('{' + k + '}').join(val); });
    return s;
  };
  const say = l => fill(pick2(l.id, l.en));
  const node = () => ev.talk[ev.node];
  const curLine = () => say(node().lines[ev.line]);
  const lastLine = () => ev.line >= node().lines.length - 1;
  const typed = () => ev.chars >= curLine().length;
  const showChoices = () => lastLine() && typed() && !!node().choices;
  const choiceOk = ch => { if (!ch.need) return true; const c = ctx(); return c.money >= (ch.need === 'owed' ? c.owed : c.half); };
  const nextOf = (nx, c) => (typeof nx === 'function' ? nx(c) : nx);

  // Teks sendiri (tanpa tr) supaya kalimat bahasa Inggris tidak ikut diterjemahkan kata per kata.
  const gw = ch => (ch === ' ' ? 3 : GLYPHS[ch] ? GLYPHS[ch].split(' ')[0].length + 1 : 0);
  const width = s => [...s].reduce((n, ch) => n + gw(ch), -1);
  function draw1(g, s, x, y, c, z = 1) {
    x = Math.round(x); y = Math.round(y);
    for (const ch of s) {
      if (ch === ' ') { x += 3 * z; continue; }
      const rows = GLYPHS[ch] ? GLYPHS[ch].split(' ') : null;
      if (!rows) continue;
      g.fillStyle = c;
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') g.fillRect(x + i * z, y + j * z, z, z); });
      x += (rows[0].length + 1) * z;
    }
  }
  function wrap(s, maxW) {
    const out = []; let cur = '';
    s.split(' ').forEach(word => { const t = cur ? cur + ' ' + word : word; if (width(t) * 2 > maxW && cur) { out.push(cur); cur = word; } else cur = t; });
    if (cur) out.push(cur);
    return out;
  }
  const choiceRect = i => ({ x: PANEL.x + 10, y: PANEL.y + 46 + i * 24, w: PANEL.w - 20, h: 20 });

  function go(id) {
    ev.node = id; ev.line = 0; ev.chars = 0;
    const n = ev.talk[id];
    if (n && n.fx && ev.def.fx) ev.def.fx(n.fx, ev, api);
    api.sfx('ticket');
  }
  function advance() {
    const n = node();
    if (!lastLine()) { ev.line++; ev.chars = 0; api.sfx('uiTap'); return; }
    if (n.choices) return;
    if (n.next) { go(nextOf(n.next, ctx())); return; }
    finish(n.end);
  }
  function pick(i) {
    const ch = node().choices[i];
    if (!choiceOk(ch)) { api.sfx('deny'); api.nudge('UANGMU TIDAK CUKUP'); return; }
    ev.mood += ch.mood || 0; ev.picks++;
    go(nextOf(ch.next, ctx()));
  }
  function finish(end) {
    if (end === 'order') {
      ev.phase = 'mission';
      // Diperiksa sekali lagi tepat sebelum memesan: stok bisa terpakai selama obrolan pembuka.
      const cur = ev.orders || ev.def._orders;
      if (cur && !api.ordersOk(cur)) { const fixed = api.pickDishN(cur.length, cur); if (fixed) { ev.orders = fixed; ev.def._orders = fixed; } }
      ev.def.order(ev, api); return;
    }
    if (ev.def.pays) {
      // Tamu yang membayar (makan sambil ngobrol): selesai makan lalu bayar seperti pelanggan biasa.
      const tag = ev.def.onEnd(end, api, ev);
      if (tag) api.nudge(tag);
      ev.phase = 'leaving'; ev.release = true;
      // yang masih makan menghabiskan suapan terakhir (+-6 detik), lalu bayar dan pulang
      api.evGuests().forEach(p => { if (p.state === 'eat') p.t = Math.max(p.t, EAT_TIME - 6); else if (p.state !== 'pay') { p.state = 'leave'; p.t = 0; } });
      return;
    }
    if (end === 'cook') {
      ev.phase = 'mission';
      if (ev.dish && !api.canCook(ev.dish)) { const d = ev.def.pickDish(api); if (d) ev.dish = d; }
      api.setGuest({ state: 'wait', t: 0, order: ev.dish });
      api.nudge(ev.def.mission(api.dishRaw(ev.dish)));
      return;
    }
    const tag = ev.def.onEnd(end, api, ev);
    if (tag) api.nudge(tag);
    ev.phase = 'leaving';
    api.setGuest({ state: 'leave', t: 0 });
    api.sfx(end === 'angry' ? 'deny' : 'guestLeave', ev.seat);
  }
  // Tamu siapa yang boleh datang sekarang (urut prioritas). Mode uji: bergiliran.
  function candidates(test) {
    return Object.keys(EVENT_DEFS).filter(k => EVENT_DEFS[k].wants(api, test)).sort((a, b) => (EVENT_DEFS[a].prio || 9) - (EVENT_DEFS[b].prio || 9));
  }
  function begin(key) {
    const def = EVENT_DEFS[key];
    const dish = def.pickDish(api);
    if (dish === null) return false; // tidak ada resep + bahan untuknya: hari ini dia tidak datang
    ev.key = key; ev.def = def; ev.talk = def.talk(api); ev.dish = dish || null; ev.vis = {}; ev.release = false;
    // tokoh dan nama pembicara boleh berupa fungsi (misal seri Mati Lampu yang tokohnya berganti tiap episode)
    ev.cast = typeof def.cast === 'function' ? def.cast(api) : def.cast; ev.speakers = typeof def.speakers === 'function' ? def.speakers(api) : def.speakers;
    ev.phase = 'pending'; ev.announced = false; ev.mood = 0; ev.picks = 0; ev.orders = null; ev.checked = false;
    return true;
  }

  return {
    // Pelanggan biasa ditahan selama event menunggu atau berjalan.
    holdGuests: () => ev.phase !== 'idle',
    // Tamu event membayar makanannya (Mati Lampu) dan makannya ditahan sampai obrolan selesai.
    pays: () => !!(ev.def && ev.def.pays && ev.phase !== 'idle'),
    holdEat: () => !!(ev.def && ev.def.pays && ev.phase !== 'idle' && !ev.release),
    dark: () => ev.phase !== 'idle' && ev.vis.dark > 0.05,
    visible() { return ev.phase === 'talk' && api.atFront() && !api.busyUI(); },
    talking: () => ev.phase === 'talk',
    update(dt) {
      const day = api.day(), m = api.minute();
      if (ev.phase !== 'idle' && ev.def && ev.def.tickVis) ev.def.tickVis(dt, ev, api);
      Object.values(EVENT_DEFS).forEach(d => d.tick && d.tick(api));
      if (ev.phase === 'idle') {
        if (!api.ready() || (typeof Story !== 'undefined' && Story.active()) || (!EVENT_TEST && (api.lastDay() === day || day < (api.world().evRestUntil || 0)))) return;
        if (EVENT_TEST) {
          // mode uji: datang 20 detik setelah warung siap, lalu lagi 40 detik setelah tamu pulang
          ev.waitT += dt; if (ev.waitT < 20) return; ev.waitT = -20;
          const list = candidates(true).reverse(); // mode uji: event terbaru duluan
          for (let k = 0; k < list.length; k++) if (begin(list[(ev.turn + k) % list.length])) { ev.turn = (ev.turn + k + 1) % list.length; break; }
          return;
        }
        if (ev.planDay !== day) {
          // Sekali sehari: tamu dengan prioritas tertinggi yang memenuhi syarat, jam acak di jendelanya.
          ev.planDay = day;
          // Penagih hutang dan cerita bersambung (prio < 5) didahulukan sesuai urutan;
          // event sekali jadi dipilih acak supaya event baru tidak selalu menunggu event lama habis.
          const list = candidates(false), story = list.filter(k => (EVENT_DEFS[k].prio || 9) < 5);
          const key = story[0] || list[Math.floor(Math.random() * list.length)], def = key && EVENT_DEFS[key];
          ev.planKey = key || null;
          ev.planAt = def && Math.random() < def.chance ? def.window[0] + Math.random() * (def.window[1] - def.window[0]) : 9999;
        }
        if (!ev.planKey || m < ev.planAt || m > EVENT_DEFS[ev.planKey].window[1] + 60) return;
        if (!EVENT_DEFS[ev.planKey].wants(api, false) || !begin(ev.planKey)) { ev.planKey = null; }
        return;
      }
      if (ev.phase === 'pending') {
        if (!api.shopOpen()) { ev.phase = 'idle'; ev.vis = {}; api.markDay(day); return; }
        if (!ev.announced) { ev.announced = true; api.nudge(ev.def.announce || 'SEPERTINYA ADA TAMU KHUSUS. PELANGGAN LAIN BERHENTI DATANG'); }
        if (api.guestCount() > 0) return;
        // Sekali, sebelum tamu cerita masuk: semua pesanannya (bersama-sama) harus masih bisa dimasak dari stok.
        // Kalau tidak ada susunan yang muat, tamu cerita tidak datang hari ini.
        if (!ev.checked) {
          ev.checked = true;
          if (ev.def.order) {
            const n = (ev.cast || []).length || 1, cur = ev.def._orders;
            if (!api.ordersOk(cur)) { const fixed = api.pickDishN(n, cur || []); if (!fixed) { ev.phase = 'idle'; ev.vis = {}; api.markDay(day); return; } ev.def._orders = fixed; }
          } else if (ev.dish && !api.canCook(ev.dish)) { const d = ev.def.pickDish(api); if (d === null) { ev.phase = 'idle'; ev.vis = {}; api.markDay(day); return; } ev.dish = d || null; }
        }
        if (ev.def.beforeArrive && !ev.def.beforeArrive(dt, ev, api)) return;
        // Satu tamu (seed/look) atau beberapa sekaligus (cast: [{ seat, seed, look }]).
        const cast = ev.cast || [{ seat: 1, seed: ev.def.seed, look: ev.def.look }];
        ev.seat = cast[0].seat;
        const planned = ev.orders || ev.def._orders || [];
        cast.forEach((c, k) => api.placeGuest(c.seat, { seed: c.seed, look: c.look, ev: ev.key, evIdx: k, order: ev.dish || planned[k] || api.anyDish(), state: 'arrive', t: 0, stars: 0, pay: 0 }));
        if (ev.def.onArrive) ev.def.onArrive(ev, api);
        api.sfx('guestArrive', ev.seat);
        if (!api.atFront()) api.nudge(ev.def.arrive);
        ev.phase = 'arrive';
        return;
      }
      const p = api.guest();
      if (!p) { if (ev.phase !== 'idle') { ev.phase = 'idle'; ev.vis = {}; api.world().evRestUntil = day + EVENT_REST(); api.markDay(day); } return; }
      if (ev.phase === 'arrive' && p.state === 'talk') { ev.phase = 'talk'; go(ev.def.start(api)); }
      // Beberapa tamu pesan makan: obrolan utama mulai setelah semua pesanan disajikan (atau ditolak).
      if (ev.phase === 'mission' && ev.def.order && api.evGuests().every(q => q.state !== 'wait')) { ev.phase = 'talk'; go(ev.def.afterOrder); }
      if (ev.phase === 'talk' && api.atFront() && !api.busyUI()) ev.chars = Math.min(curLine().length, ev.chars + dt * CHAR_SPEED);
    },
    // Dipanggil cooking.js setelah tamu event selesai makan.
    afterMeal(stars) { ev.phase = 'talk'; go(ev.def.afterMeal(stars, api)); },
    // Pemain menekan X pada pesanannya.
    refused(p) {
      if (ev.def.order) { p.state = 'talk'; p.t = 0; p.noFood = true; api.sfx('guestLeave', ev.seat); return; }
      ev.phase = 'talk'; api.setGuest({ state: 'talk', t: 0 }); go(typeof ev.def.refused === 'function' ? ev.def.refused(api) : ev.def.refused); },
    reset() { ev.phase = 'idle'; ev.planDay = -1; ev.waitT = 0; ev.vis = {}; },
    // Efek di atas dunia warung (misal gelap saat mati lampu), digambar sebelum HUD. off = geser layar depan.
    drawWorld(g, off) { if (ev.phase !== 'idle' && ev.def && ev.def.drawWorld) ev.def.drawWorld(g, off, ev, api); },
    typed: () => ev.phase === 'talk' && !!ev.node && typed(),
    state: () => ({ phase: ev.phase, key: ev.key, node: ev.node, line: ev.line, picks: ev.picks, mood: ev.mood, dish: ev.dish, choices: ev.phase === 'talk' && !!ev.node && showChoices() }),
    down(x, y) {
      if (!this.visible()) return false;
      if (!typed()) { ev.chars = curLine().length; return true; }
      if (showChoices()) {
        const i = node().choices.findIndex((ch, n) => inRect(choiceRect(n), x, y));
        if (i >= 0) pick(i);
        return true;
      }
      advance();
      return true;
    },
    draw(g) {
      if (!this.visible()) return;
      const [mx, my] = api.mouse(), n = node();
      // panel pendek saat hanya ada kalimat, tinggi saat pilihan muncul
      const P = showChoices() ? PANEL : { x: PANEL.x, y: PANEL.y + 70, w: PANEL.w, h: 54 };
      // layar sedikit diredupkan, Pak Barto tetap terlihat di kursinya
      if (!(ev.vis.dark > 0.05)) { g.globalAlpha = 0.28; g.fillStyle = '#120c14'; g.fillRect(0, 0, 640, 360); g.globalAlpha = 1; }
      g.fillStyle = '#1c1519'; g.fillRect(P.x - 2, P.y - 2, P.w + 4, P.h + 4);
      g.fillStyle = '#e8b64c'; g.fillRect(P.x - 1, P.y - 1, P.w + 2, P.h + 2);
      g.fillStyle = '#f4ead5'; g.fillRect(P.x, P.y, P.w, P.h);
      g.fillStyle = '#fffaf0'; g.fillRect(P.x, P.y, P.w, 1);
      // label nama
      const ln = node().lines[ev.line], name = ln.sp !== undefined && ev.speakers ? ev.speakers[ln.sp]() : ev.def.label(), nw = width(name) + 12;
      // penanda siapa yang bicara saat tamunya lebih dari satu
      if (ln.sp !== undefined && ev.cast && ev.cast[ln.sp]) { const sx = api.seatX(ev.cast[ln.sp].seat), by = 84 + Math.round(Math.sin(api.time() * 4) * 1.5); g.fillStyle = '#1c1519'; g.fillRect(sx - 4, by - 1, 9, 2); g.fillStyle = '#ffe2a6'; g.fillRect(sx - 3, by, 7, 1); g.fillRect(sx - 2, by + 1, 5, 1); g.fillRect(sx - 1, by + 2, 3, 1); g.fillRect(sx, by + 3, 1, 1); }
      g.fillStyle = '#1c1519'; g.fillRect(P.x + 8, P.y - 9, nw, 12);
      g.fillStyle = '#7a2f2a'; g.fillRect(P.x + 9, P.y - 8, nw - 2, 10);
      draw1(g, name, P.x + 14, P.y - 6, '#ffe2a6');
      // titik kemajuan: berapa kali sudah memilih (8, atau sesuai def.picks)
      const total = (typeof ev.def.picks === 'function' ? ev.def.picks(api) : ev.def.picks) || 8; for (let k = 0; k < total; k++) { g.fillStyle = k < ev.picks ? '#7a2f2a' : '#d8ccb2'; g.fillRect(P.x + P.w - 8 - total * 9 + k * 9, P.y + 6, 6, 6); }
      // kalimat Pak Barto, diketik huruf per huruf
      const full = curLine(), shown = full.slice(0, Math.floor(ev.chars));
      const lines = wrap(full, TEXT_W - 100);
      let used = 0;
      lines.forEach((ln, k) => {
        const part = shown.slice(used, used + ln.length); used += ln.length + 1;
        draw1(g, part, P.x + 12, P.y + 12 + k * 15, '#3a2822', 2);
      });
      if (showChoices()) {
        n.choices.forEach((ch, i) => {
          const r = choiceRect(i), ok = choiceOk(ch), hot = inRect(r, mx, my);
          g.fillStyle = hot && ok ? '#7a2f2a' : '#1c1519'; g.fillRect(r.x, r.y, r.w, r.h);
          g.fillStyle = !ok ? '#cfc4ae' : hot ? '#fff3d6' : '#efe2c6'; g.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
          g.fillStyle = ok ? '#7a2f2a' : '#a8997e'; g.fillRect(r.x + 6, r.y + 8, 4, 4); g.fillRect(r.x + 7, r.y + 7, 2, 6); g.fillRect(r.x + 5, r.y + 9, 6, 2);
          let label = say(ch.t);
          if (!ok) label += ' - ' + pick2('UANG KURANG', 'NOT ENOUGH MONEY');
          draw1(g, label, r.x + 16, r.y + 5, ok ? '#3a2822' : '#8a7a62', 2);
        });
      } else if (typed()) {
        // tanda "ketuk untuk lanjut"
        const bob = Math.round(Math.sin(api.time() * 5)), x = P.x + P.w - 18, y = P.y + P.h - 14 + bob;
        g.fillStyle = '#7a2f2a'; g.fillRect(x, y, 7, 1); g.fillRect(x + 1, y + 1, 5, 1); g.fillRect(x + 2, y + 2, 3, 1); g.fillRect(x + 3, y + 3, 1, 1);
        const tap = pick2('KETUK', 'TAP'); draw1(g, tap, x - 4 - width(tap), P.y + P.h - 13, '#a8997e');
      }
    },
  };
}

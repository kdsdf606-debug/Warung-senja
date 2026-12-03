// Event MATI LAMPU (seri 9 episode): listrik satu jalan padam, dua tetangga berteduh di warung.
// 6 tokoh tetangga, tiap episode dua orang (BLACKOUT_EPISODES, episode 2 dst. di event-blackout-eps.js).
// Episode 1: MBAH KARTO (tukang tambal ban) membawa lilin, SINTA (perawat) menyusul dengan lilin aromaterapi.
// Alur: listrik padam -> mereka masuk, Mbah menyalakan lilin -> keduanya PESAN MAKAN (pemain masak dalam gelap,
// senter HP mengikuti jari di dapur) -> setelah semua disajikan, obrolan dimulai sambil mereka makan.
// 11 kali memilih, 3 pilihan tiap kali. Lampu kembali menyala tepat sebelum pilihan terakhir.
// Mereka membayar makanannya seperti pelanggan biasa setelah obrolan selesai; selain itu tidak ada hadiah.
// Hanya terjadi saat warung kosong; pelanggan lain tidak datang.
// Tiap kemunculan memutar episode berikutnya (world.blackoutEp). Episode pertama mulai hari ke-5;
// berikutnya paling cepat 20-28 hari kemudian (EVENT_GAP), lalu peluang kecil tiap malam. Tidak bisa gagal, tanpa hadiah.

const MBAH_LOOK = { seed: 990003, skin: 3, hairColor: 4, hair: 0, clothes: 1, clothColor: 1, eyes: 3, nose: 2, mouth: 0, face: 2, extra: 5, scarf: 0 };
const SINTA_LOOK = { seed: 990004, skin: 1, hairColor: 1, hair: 7, clothes: 1, clothColor: 5, eyes: 2, nose: 0, mouth: 3, face: 0, extra: 0, scarf: 2 };
const M = 0, S = 1; // pembicara: Mbah Karto, Sinta

const BLACKOUT_EP1 = buildRounds('k', {
  rounds: [
    // 1 - mulai makan di bawah cahaya lilin
    { w: { lines: [
      [S, 'HMM... MAKAN DI BAWAH CAHAYA LILIN. SEPERTI DI RESTORAN MAHAL.', 'MMM... DINNER BY CANDLELIGHT. LIKE A FANCY RESTAURANT.'],
      [M, 'BEDANYA, DI SINI HARGANYA BERSAHABAT.', 'EXCEPT HERE THE PRICES ARE FRIENDLY.']],
      choices: [
        ['ANGGAP SAJA MAKAN MALAM SPESIAL.', 'CALL IT A SPECIAL DINNER.', 1],
        ['MAAF YA, KALAU MAKANANNYA KURANG KELIHATAN.', 'SORRY IF YOU CANNOT SEE YOUR FOOD.', 0],
        ['GELAP BEGINI SAYA RUGI.', 'I LOSE MONEY IN THE DARK.', -1]] } },
    // 2 - perkenalan
    { w: { lines: [
        [M, 'MBAH KARTO, TUKANG TAMBAL BAN UJUNG JALAN. KAMU YANG PUNYA WARUNG INI, YA?', 'I AM KARTO, I FIX TIRES DOWN THE STREET. YOU RUN THIS PLACE?'],
        [S, 'SAYA SINTA. PERAWAT DI RUMAH SAKIT KOTA, BARU PULANG JAGA MALAM.', 'I AM SINTA. A NURSE AT THE CITY HOSPITAL, JUST OFF NIGHT SHIFT.']],
        choices: [
          ['IYA. SENANG KENAL KALIAN.', 'YES. NICE TO MEET YOU BOTH.', 1],
          ['MBAK SINTA PASTI CAPEK.', 'YOU MUST BE TIRED, SINTA.', 1],
          ['IYA, BEGITULAH.', 'YES, THAT IS ME.', 0]] },
      c: { lines: [
        [M, 'MAAF KAMI MASUK TIBA-TIBA. MBAH KARTO, TUKANG TAMBAL BAN.', 'SORRY TO BARGE IN. I AM KARTO, THE TIRE REPAIRMAN.'],
        [S, 'SAYA SINTA, PERAWAT. MAKANANNYA ENAK, KOK.', 'I AM SINTA, A NURSE. THE FOOD IS GOOD, BY THE WAY.']],
        choices: [
          ['TERIMA KASIH. SILAKAN, SANTAI SAJA.', 'THANK YOU. TAKE YOUR TIME.', 2],
          ['IYA, SILAKAN DIHABISKAN.', 'SURE, FINISH UP.', 0],
          ['JANGAN TERLALU LAMA, YA.', 'DO NOT STAY TOO LONG.', -1]] } },
    // 3
    { w: { lines: [[M, 'MATI LAMPU BEGINI MBAH JADI INGAT DULU. TAHUN DELAPAN PULUHAN, HAMPIR TIAP MALAM GELAP.', 'THIS REMINDS ME OF THE EIGHTIES. IT WAS DARK ALMOST EVERY NIGHT.']],
        choices: [
          ['WAH, TERUS DULU BAGAIMANA, MBAH?', 'REALLY? HOW DID PEOPLE MANAGE?', 1],
          ['PASTI REPOT, YA.', 'THAT MUST HAVE BEEN HARD.', 0],
          ['ZAMAN SUDAH BEDA, MBAH.', 'TIMES HAVE CHANGED.', -1]] },
      c: { lines: [[S, 'DI RUMAH SAKIT ADA GENSET. BARU KELUAR, MALAH GELAP SEMUA.', 'THE HOSPITAL HAS A GENERATOR. I STEP OUT AND IT IS ALL DARK.']],
        choices: [
          ['UNTUNG MBAK SAMPAI SINI DENGAN SELAMAT.', 'GOOD THING YOU GOT HERE SAFELY.', 2],
          ['RUMAH MBAK JAUH?', 'DO YOU LIVE FAR?', 0],
          ['SAYA JUGA TIDAK TAHU KAPAN NYALA.', 'I DO NOT KNOW WHEN IT COMES BACK EITHER.', -1]] } },
    // 4
    { w: { lines: [[M, 'DULU MBAH JUALAN WEDANG DI TENDA, PAKAI PETROMAKS. RAMAI, KARENA CUMA TENDA MBAH YANG TERANG.', 'I SOLD HOT DRINKS IN A TENT WITH A KEROSENE LAMP. MINE WAS THE ONLY LIGHT.']],
        choices: [
          ['JADI MBAH DULU JUGA PUNYA WARUNG?', 'SO YOU HAD A STALL TOO?', 1],
          ['PETROMAKS YANG BERDESIS ITU, KAN?', 'THE HISSING KIND OF LAMP, RIGHT?', 1],
          ['SEKARANG MALAH TAMBAL BAN.', 'AND NOW YOU FIX TIRES.', -1]] },
      c: { lines: [[S, 'MAAF YA, KAMI JADI GANGGU WARUNGNYA.', 'SORRY, WE ARE GETTING IN THE WAY OF YOUR SHOP.']],
        choices: [
          ['TIDAK GANGGU. MALAH ADA TEMAN.', 'NOT AT ALL. NICE TO HAVE COMPANY.', 2],
          ['TIDAK APA-APA, PELANGGAN JUGA TIDAK ADA.', 'IT IS FINE, NO CUSTOMERS ANYWAY.', 0],
          ['SEDIKIT, SIH.', 'A LITTLE.', -1]] } },
    // 5
    { w: { lines: [[S, 'KALAU KAKAK, KENAPA BUKA WARUNG?', 'WHAT ABOUT YOU, WHY DID YOU OPEN A SHOP?']],
        choices: [
          ['SAYA SUKA LIHAT ORANG MAKAN DENGAN SENANG.', 'I LIKE WATCHING PEOPLE ENJOY FOOD.', 1],
          ['BIAR BISA HIDUP SENDIRI.', 'TO SUPPORT MYSELF.', 0],
          ['PANJANG CERITANYA.', 'LONG STORY.', -1]] },
      c: { lines: [[S, 'SAYA DUA BELAS JAM BERDIRI HARI INI. KAKI RASANYA BUKAN KAKI LAGI.', 'I WAS ON MY FEET FOR TWELVE HOURS. MY LEGS FEEL LIKE WOOD.']],
        choices: [
          ['SELONJORKAN SAJA KAKINYA, MBAK.', 'STRETCH YOUR LEGS, GO AHEAD.', 2],
          ['PEKERJAAN MBAK BERAT, YA.', 'YOUR JOB IS TOUGH.', 1],
          ['SAYA JUGA BERDIRI SEHARIAN.', 'I STAND ALL DAY TOO.', -1]] } },
    // 6
    { w: { lines: [
      [M, 'DENGAR, TIDAK? KALAU LISTRIK MATI, JANGKRIKNYA KEDENGARAN.', 'LISTEN. WHEN THE POWER IS OUT, YOU CAN HEAR THE CRICKETS.'],
      [S, 'IYA... BIASANYA KALAH SAMA SUARA MOTOR.', 'YES... USUALLY THE MOTORBIKES DROWN THEM OUT.']],
        choices: [
          ['SAYA BARU SADAR, ENAK JUGA SEPI BEGINI.', 'I NEVER NOTICED. THE QUIET IS NICE.', 1],
          ['IYA, JADI SEPERTI DI DESA.', 'LIKE BEING IN A VILLAGE.', 1],
          ['SAYA LEBIH SUKA RAMAI.', 'I PREFER IT BUSY.', -1]] },
      c: { lines: [[M, 'KOK DIAM SEMUA? MBAH CERITA LAGI, YA?', 'WHY SO QUIET? SHALL I TELL ANOTHER STORY?']],
        choices: [
          ['BOLEH, MBAH. CERITA SAJA.', 'GO AHEAD, I AM LISTENING.', 2],
          ['TERSERAH MBAH.', 'UP TO YOU.', 0],
          ['NANTI SAJA, MBAH.', 'MAYBE LATER.', -1]] } },
    // 7 - lilin kedua
    { fx: { candles: 2 },
      w: { lines: [
        [S, 'EH, DI TAS SAYA ADA LILIN AROMATERAPI. HADIAH ULANG TAHUN, BELUM PERNAH DIPAKAI.', 'OH, I HAVE A SCENTED CANDLE IN MY BAG. A BIRTHDAY GIFT, NEVER USED.'],
        [M, 'NYALAKAN SAJA, NAK. BIAR TAMBAH TERANG.', 'LIGHT IT, DEAR. MORE LIGHT.']],
        choices: [
          ['WANGINYA APA, MBAK?', 'WHAT DOES IT SMELL LIKE?', 1],
          ['SAYANG, KAN HADIAH.', 'BUT IT WAS A GIFT.', 0],
          ['ASAL JANGAN BIKIN PUSING.', 'JUST NOT TOO STRONG.', -1]] },
      c: { lines: [
        [S, 'SAYA ADA LILIN DI TAS. SAYA NYALAKAN, YA.', 'I HAVE A CANDLE IN MY BAG. I WILL LIGHT IT.'],
        [M, 'BAGUS, NAK.', 'GOOD IDEA.']],
        choices: [
          ['TERIMA KASIH, MBAK.', 'THANK YOU, SINTA.', 2],
          ['BOLEH.', 'SURE.', 0],
          ['TIDAK PERLU, NANTI JUGA NYALA.', 'NO NEED, IT WILL COME BACK.', -1]] } },
    // 8
    { w: { lines: [
      [S, 'WANGI MELATI. KATA TEMAN SAYA BIAR TIDURNYA NYENYAK.', 'JASMINE. MY FRIEND SAID IT HELPS YOU SLEEP.'],
      [M, 'MELATI... ALMARHUMAH ISTRI MBAH SUKA MENANAM MELATI DI DEPAN RUMAH.', 'JASMINE... MY LATE WIFE USED TO GROW IT BY THE DOOR.']],
        choices: [
          ['CERITAKAN TENTANG ISTRI MBAH.', 'TELL US ABOUT HER.', 1],
          ['PASTI MBAH KANGEN.', 'YOU MUST MISS HER.', 1],
          ['OH... MAAF, MBAH.', 'OH... I AM SORRY.', 0]] },
      c: { lines: [[M, 'ISTRI MBAH DULU TIDAK PERNAH TAKUT GELAP. DIA MALAH MASAK SAMBIL BERNYANYI.', 'MY LATE WIFE WAS NEVER AFRAID OF THE DARK. SHE WOULD COOK AND SING.']],
        choices: [
          ['DIA MASAK APA, MBAH?', 'WHAT DID SHE COOK?', 2],
          ['KEDENGARANNYA ORANG YANG BAIK.', 'SHE SOUNDS LOVELY.', 1],
          ['HMM.', 'HMM.', -1]] } },
    // 9 - bintang di jendela
    { w: { lines: [
      [M, 'TIAP MATI LAMPU, DIA AJAK MBAH DUDUK DI TERAS LIHAT BINTANG.', 'EVERY BLACKOUT SHE MADE ME SIT ON THE PORCH TO WATCH THE STARS.'],
      [S, 'LIHAT KE JENDELA! BINTANGNYA KELIHATAN, PADAHAL INI TENGAH KOTA.', 'LOOK OUT THE WINDOW! YOU CAN SEE STARS, RIGHT IN THE CITY.']],
        choices: [
          ['BAGUS SEKALI. BELUM PERNAH SEBANYAK INI.', 'BEAUTIFUL. NEVER SEEN SO MANY HERE.', 1],
          ['BERARTI LAMPU KOTA SELAMA INI MENUTUPINYA.', 'SO THE CITY LIGHTS HIDE THEM.', 1],
          ['CUMA BINTANG.', 'JUST STARS.', -1]] },
      c: { lines: [[S, 'EH, LIHAT KE JENDELA. ADA BINTANG.', 'HEY, LOOK OUT THE WINDOW. STARS.']],
        choices: [
          ['WAH, IYA. BANYAK SEKALI.', 'WOW, THERE ARE SO MANY.', 2],
          ['TUMBEN KELIHATAN.', 'RARE TO SEE THEM.', 0],
          ['NANTI JUGA HILANG LAGI.', 'THEY WILL BE GONE SOON.', -1]] } },
    // 10
    { w: { lines: [[S, 'KALAU LISTRIK NYALA, SEMUA SIBUK SAMA HP. MALAM INI KITA MALAH NGOBROL.', 'WITH THE POWER ON, EVERYONE IS ON THEIR PHONES. TONIGHT WE ACTUALLY TALKED.']],
        choices: [
          ['IYA, JARANG-JARANG BEGINI.', 'YES, THIS DOES NOT HAPPEN OFTEN.', 1],
          ['MUNGKIN SESEKALI PERLU MATI LAMPU.', 'MAYBE WE NEED A BLACKOUT NOW AND THEN.', 1],
          ['TAPI JUALAN SAYA RUGI MALAM INI.', 'BUT I LOST SALES TONIGHT.', -1]] },
      c: { lines: [[M, 'MBAH SENANDUNG SEDIKIT, YA. LAGU LAMA. BIAR TIDAK SEPI.', 'LET ME HUM AN OLD TUNE. TO FILL THE SILENCE.']],
        choices: [
          ['BOLEH, MBAH. SAYA DENGARKAN.', 'GO AHEAD, I AM LISTENING.', 2],
          ['SILAKAN.', 'SURE.', 0],
          ['JANGAN KERAS-KERAS, MBAH.', 'NOT TOO LOUD, PLEASE.', -1]] } },
    // 11 - lampu menyala sebelum pilihan terakhir
    { fx: { lights: true },
      w: { lines: [
        [S, 'EH... EH! LAMPUNYA BERKEDIP!', 'WAIT... THE LIGHTS ARE FLICKERING!'],
        [M, 'NAH, NYALA! MALAM INI SELESAI JUGA.', 'THERE IT IS! WELL, THAT IS THE END OF TONIGHT.']],
        choices: [
          ['SAYANG, PADAHAL LAGI ENAK NGOBROL.', 'A SHAME, I WAS ENJOYING THE TALK.', 1, 'warm'],
          ['AKHIRNYA! SAYA BISA LANJUT JUALAN.', 'FINALLY! I CAN GET BACK TO WORK.', 0, 'plain'],
          ['SUDAH MALAM. SILAKAN PULANG.', 'IT IS LATE. TIME TO GO HOME.', -1, 'cold']] },
      c: { lines: [
        [S, 'LAMPUNYA NYALA!', 'THE LIGHTS ARE BACK!'],
        [M, 'SYUKURLAH. KAMI PAMIT, YA.', 'THANK GOODNESS. WE WILL HEAD OFF.']],
        choices: [
          ['TERIMA KASIH SUDAH MENEMANI.', 'THANKS FOR KEEPING ME COMPANY.', 1, 'warm'],
          ['IYA, HATI-HATI DI JALAN.', 'OKAY, GET HOME SAFE.', 0, 'plain'],
          ['IYA, SILAKAN.', 'OKAY, BYE.', -1, 'cold']] } },
  ],
  ends: {
    warm: { lines: [
      [M, 'LAIN KALI MATI LAMPU, KITA KUMPUL DI SINI LAGI, YA.', 'NEXT BLACKOUT, WE MEET HERE AGAIN.'],
      [S, 'TERIMA KASIH, KAK. MALAM INI JADI TIDAK SEPI.', 'THANK YOU. TONIGHT WAS NOT LONELY AFTER ALL.']], end: 'done' },
    plain: { lines: [
      [S, 'SEMOGA RAMAI LAGI, KAK.', 'HOPE BUSINESS PICKS UP.'],
      [M, 'MBAH PULANG DULU. LILINNYA MBAH BAWA, YA.', 'I WILL HEAD HOME. TAKING MY CANDLE.']], end: 'done' },
    cold: { lines: [
      [M, 'IYA, IYA. MAAF SUDAH MENGGANGGU.', 'ALRIGHT. SORRY FOR THE TROUBLE.'],
      [S, 'PERMISI.', 'EXCUSE US.']], end: 'done' },
  },
});

// Pembuka (tanpa pilihan): masuk dalam gelap, lilin dinyalakan, lalu keduanya pesan makan.
BLACKOUT_EP1.kintro = { lines: [
  L2('HALO? ADA ORANG? SEMUA LAMPU DI JALAN MATI.', 'HELLO? ANYONE HERE? EVERY LIGHT ON THE STREET IS OUT.'),
  L2('PELAN-PELAN, NAK. MBAH HAMPIR NABRAK KURSI.', 'EASY THERE. I NEARLY WALKED INTO A CHAIR.'),
].map((l, k) => Object.assign(l, { sp: k ? M : S })), next: 'kcandle' };
BLACKOUT_EP1.kcandle = { fx: { candles: 1 }, lines: [
  Object.assign(L2('MBAH BAWA LILIN. NAH, TERANG SEDIKIT.', 'I BROUGHT A CANDLE. THERE, A LITTLE LIGHT.'), { sp: M }),
  Object.assign(L2('KOMPOR GAS KAN TIDAK PERLU LISTRIK. MASIH BISA MASAK, TO? MBAH PESAN {DISH1}.', 'GAS STOVES DO NOT NEED POWER, RIGHT? I WILL HAVE {DISH1}.'), { sp: M }),
  Object.assign(L2('SAYA LAPAR SEKALI, BARU PULANG KERJA. SAYA {DISH2}, YA.', 'I AM STARVING, JUST GOT OFF WORK. {DISH2} FOR ME, PLEASE.'), { sp: S }),
], end: 'order' };

// Daftar episode. Tiap episode: tokoh (cast, kursi 1 dan 2), nama pembicara, naskah, gaya cahaya, siapa yang pesan.
const blackoutPerson = (look, id, en) => ({ look, name: () => pick2(id, en) });
const BLACKOUT_PEOPLE = {
  karto: blackoutPerson(MBAH_LOOK, 'MBAH KARTO - TUKANG TAMBAL BAN', 'MBAH KARTO - TIRE REPAIRMAN'),
  sinta: blackoutPerson(SINTA_LOOK, 'SINTA - PERAWAT', 'SINTA - NURSE'),
};
const BLACKOUT_EPISODES = [
  { who: ['karto', 'sinta'], talk: BLACKOUT_EP1, intro: 'kintro', lights: 'candle', order: 'MBAH KARTO DAN SINTA PESAN MAKAN. MASAK PAKAI SENTER HP' },
];

// ---------- gambar kegelapan ----------
const BLACKOUT = { layer: null, stars: null };
function blackoutLayer() {
  if (!BLACKOUT.layer) { BLACKOUT.layer = document.createElement('canvas'); BLACKOUT.layer.width = 640; BLACKOUT.layer.height = 360; }
  if (!BLACKOUT.stars) {
    const r = seededRandom(4242); BLACKOUT.stars = [];
    for (let i = 0; i < 70; i++) BLACKOUT.stars.push({ x: OPENING.x + 4 + r() * (OPENING.w - 8), y: OPENING.y + 4 + r() * 78, b: r(), big: r() < 0.12, ph: r() * 6 });
  }
  return BLACKOUT.layer;
}
// Lubang cahaya di lapisan gelap (destination-out).
function blackoutHole(q, x, y, r, a) {
  const gr = q.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(0.45, 'rgba(0,0,0,' + a * 0.7 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2);
}
function blackoutGlow(g, x, y, r, a, c) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, 'rgba(' + c + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
// Lilin batang Mbah Karto.
function drawStickCandle(g, x, y, t, k) {
  px(g, x - 5, y, 11, 2, '#6d5c4c'); px(g, x - 4, y, 9, 1, '#8a7762');
  px(g, x - 2, y - 10, 5, 10, '#efe6d0'); px(g, x - 2, y - 10, 1, 10, '#cfc2a6'); px(g, x + 2, y - 7, 1, 4, '#f8f2e4');
  px(g, x - 1, y - 11, 3, 1, '#e2d6bc'); px(g, x, y - 12, 1, 1, '#2a2020');
  if (k > 0) drawCandleFlame(g, x, y - 13, t, k);
}
// Lilin aromaterapi Sinta (dalam gelas).
function drawJarCandle(g, x, y, t, k) {
  px(g, x - 4, y - 7, 9, 7, '#a9c2bb'); px(g, x - 3, y - 4, 7, 4, '#f1dde8'); px(g, x - 3, y - 7, 1, 7, '#d3e3de'); px(g, x + 4, y - 6, 1, 5, '#7e9a92');
  px(g, x - 4, y - 8, 9, 1, '#c8dbd5'); px(g, x, y - 6, 1, 2, '#2a2020');
  if (k > 0) drawCandleFlame(g, x, y - 7, t, k);
}
function drawCandleFlame(g, x, y, t, k) {
  const h = (Math.sin(t * 17 + x) > 0.4 ? 1 : 0) + Math.round(k * 2), sway = Math.sin(t * 9 + x * 0.3) > 0.7 ? 1 : 0;
  px(g, x - 1 + sway, y - h - 2, 3, h + 3, '#f4a640');
  px(g, x + sway, y - h - 3, 1, 1, '#f4a640');
  px(g, x + sway, y - h - 1, 1, h + 2, '#ffe9a0');
}

// Lampu minyak kecil (pelita) Bu Ratih.
function drawPelita(g, x, y, t, k) {
  px(g, x - 5, y - 1, 11, 2, '#8a6a32'); px(g, x - 4, y - 6, 9, 5, '#b98d3e'); px(g, x - 4, y - 6, 9, 1, '#e0b862'); px(g, x - 1, y - 9, 3, 3, '#8a6a32');
  px(g, x + 4, y - 5, 3, 2, '#8a6a32'); px(g, x, y - 10, 1, 1, '#2a2020');
  if (k > 0) drawCandleFlame(g, x, y - 11, t, k);
}
// Lampu darurat LED dari bus Pak Hendro.
function drawBusLantern(g, x, y, t, k) {
  px(g, x - 6, y - 1, 13, 2, '#2c2e33'); px(g, x - 5, y - 14, 11, 13, '#3a3d44'); px(g, x - 3, y - 12, 7, 9, k > 0 ? '#eef6ff' : '#7d8794');
  px(g, x - 5, y - 16, 11, 2, '#2c2e33'); px(g, x - 2, y - 19, 5, 1, '#2c2e33'); px(g, x - 3, y - 18, 1, 2, '#2c2e33'); px(g, x + 3, y - 18, 1, 2, '#2c2e33');
}
function topBusLantern(g, x, y, t, k) { g.globalAlpha = 0.6 + k * 0.4; px(g, x - 3, y - 12, 7, 9, '#f6fbff'); px(g, x - 1, y - 11, 3, 7, '#ffffff'); g.globalAlpha = 1; }
// Lilin ulang tahun warna-warni Bu Laras (dalam gelas).
const PARTY = ['#e85d75', '#5fb7e8', '#f2c94c'];
function drawPartyCandles(g, x, y, t, k) {
  px(g, x - 6, y - 6, 13, 6, '#d8e4e8'); px(g, x - 6, y - 6, 13, 1, '#f2f7f9'); px(g, x + 6, y - 5, 1, 5, '#a9b9bf');
  PARTY.forEach((c, i) => { const cx = x - 4 + i * 4; px(g, cx, y - 13, 2, 8, c); px(g, cx, y - 13, 1, 8, '#ffffff55'); px(g, cx, y - 14, 1, 1, '#2a2020'); });
  if (k > 0) topPartyCandles(g, x, y, t, k);
}
function topPartyCandles(g, x, y, t, k) { PARTY.forEach((c, i) => drawCandleFlame(g, x - 4 + i * 4, y - 15, t + i, k * 0.6)); }
// Senter kepala Dimas (dipakai di kepala tamu kursi 1).
function drawHeadlamp(g, x, y, t, k) { px(g, x - 7, y, 15, 2, '#2a2a2a'); px(g, x - 2, y - 1, 5, 4, '#3d3d3d'); if (k > 0) px(g, x - 1, y, 3, 2, '#fffbe8'); }
function topHeadlamp(g, x, y, t, k) { px(g, x - 1, y, 3, 2, '#ffffff'); }

// Petromaks Mbah Karto (lampu minyak bertekanan, terang dan berdesis).
function drawPetromaks(g, x, y, t, k) {
  px(g, x - 6, y - 2, 13, 2, '#7a5a2a'); px(g, x - 4, y - 7, 9, 5, '#a8823e'); px(g, x - 4, y - 7, 9, 1, '#d4ad5c');
  px(g, x - 4, y - 16, 9, 9, k > 0 ? '#fff1c8' : '#c9c2b0'); px(g, x - 4, y - 16, 1, 9, '#e8e0cc');
  px(g, x - 5, y - 18, 11, 2, '#a8823e'); px(g, x - 2, y - 21, 5, 3, '#7a5a2a'); px(g, x - 3, y - 23, 7, 2, '#a8823e');
  px(g, x + 5, y - 6, 2, 2, '#5a4220');
}
function topPetromaks(g, x, y, t, k) { const f = Math.sin(t * 30) > 0 ? 1 : 0; px(g, x - 3, y - 15, 7, 7, '#fff8e0'); px(g, x - 1, y - 14 + f, 3, 4, '#ffffff'); }
// Senter besar Dimas, berdiri menghadap langit-langit.
function drawTorch(g, x, y, t, k) {
  px(g, x - 3, y - 14, 7, 14, '#2f4a6a'); px(g, x - 3, y - 14, 1, 14, '#4a6a8f'); px(g, x - 4, y - 18, 9, 4, '#3a3a3a'); px(g, x - 3, y - 19, 7, 1, k > 0 ? '#fffbe8' : '#8d8d8d');
  px(g, x - 1, y - 9, 3, 3, '#c94a3a');
}
function topTorch(g, x, y, t, k) { px(g, x - 3, y - 19, 7, 1, '#ffffff'); g.globalAlpha = 0.18 * k; for (let i = 1; i < 26; i++) px(g, x - 3 - Math.floor(i / 3), y - 19 - i * 2, 7 + Math.floor(i / 3) * 2, 2, '#fffbe8'); g.globalAlpha = 1; }
// Lampu tali LED Bu Laras, dibentangkan di sepanjang meja.
const FAIRY = ['#ff8a8a', '#ffd36b', '#8ee6a0', '#8ec9ff', '#e2a0ff'];
function drawFairy(g, x, y, t, k) {
  for (let i = 0; i < 13; i++) { const bx = x - 84 + i * 14, by = y + Math.round(Math.sin(i * 0.9) * 2); px(g, bx - 7, by - 1, 14, 1, '#3a3a2a'); px(g, bx, by, 2, 3, k > 0 ? FAIRY[i % 5] : '#6d6a60'); }
}
function topFairy(g, x, y, t, k) { for (let i = 0; i < 13; i++) { const bx = x - 84 + i * 14, by = y + Math.round(Math.sin(i * 0.9) * 2), on = Math.sin(t * 2 + i * 1.7) > -0.6; if (on) px(g, bx, by, 2, 3, FAIRY[i % 5]); } }

// Lampu jepit jahit Bu Ratih (baterai), leher lentur menghadap meja.
function drawClipLamp(g, x, y, t, k) {
  px(g, x - 4, y - 2, 9, 2, '#4a4a52'); px(g, x - 1, y - 14, 2, 12, '#6a6a72'); px(g, x - 1, y - 16, 8, 2, '#6a6a72');
  px(g, x + 4, y - 19, 7, 4, '#c94a6a'); px(g, x + 5, y - 15, 5, 1, k > 0 ? '#fff6dc' : '#9a9a9a');
}
function topClipLamp(g, x, y, t, k) { px(g, x + 5, y - 15, 5, 1, '#ffffff'); g.globalAlpha = 0.16 * k; for (let i = 1; i < 9; i++) px(g, x + 6 - i, y - 15 + i * 1.6, 3 + i * 2, 2, '#fff6dc'); g.globalAlpha = 1; }

// Gaya cahaya tiap episode: dua sumber (dinyalakan oleh fx candles: 1 lalu 2).
// x,y = posisi di layar depan; hole = [geser y, jari-jari, kekuatan]; glow = [geser y, jari-jari, kekuatan, warna].
const BLACKOUT_LIGHTS = {
  candle: [
    { x: 306, y: 181, draw: drawStickCandle, top: (g, x, y, t, k) => drawCandleFlame(g, x, y - 13, t, k), hole: [-18, 105, 0.95], glow: [-16, 70, 0.2, '255,150,60'] },
    { x: 336, y: 181, draw: drawJarCandle, top: (g, x, y, t, k) => drawCandleFlame(g, x, y - 7, t, k), hole: [-14, 85, 0.9], glow: [-12, 55, 0.16, '255,170,110'] },
  ],
  lantern: [
    { x: 316, y: 181, draw: drawBusLantern, top: topBusLantern, steady: true, hole: [-14, 125, 0.97], glow: [-10, 80, 0.12, '200,220,255'] },
    { x: 346, y: 181, draw: drawPelita, top: (g, x, y, t, k) => drawCandleFlame(g, x, y - 11, t, k), hole: [-14, 70, 0.85], glow: [-12, 50, 0.16, '255,150,60'] },
  ],
  petromaks: [
    { x: 312, y: 181, draw: drawPetromaks, top: topPetromaks, steady: true, hole: [-14, 150, 0.98], glow: [-12, 95, 0.2, '255,190,110'] },
    { x: 352, y: 181, draw: drawTorch, top: topTorch, steady: true, hole: [-70, 85, 0.7], glow: [-60, 60, 0.08, '255,250,225'] },
  ],
  fairy: [
    { x: 300, y: 181, draw: drawJarCandle, top: (g, x, y, t, k) => drawCandleFlame(g, x, y - 7, t, k), hole: [-14, 85, 0.9], glow: [-12, 55, 0.16, '255,170,110'] },
    { x: 320, y: 194, draw: drawFairy, top: topFairy, hole: [-14, 140, 0.8], glow: [-2, 100, 0.1, '255,200,220'] },
  ],
  storm: [
    { x: 300, y: 181, draw: drawPetromaks, top: topPetromaks, steady: true, hole: [-14, 150, 0.98], glow: [-12, 95, 0.2, '255,190,110'] },
    { x: 344, y: 181, draw: drawBusLantern, top: topBusLantern, steady: true, hole: [-14, 110, 0.9], glow: [-10, 70, 0.1, '200,220,255'] },
  ],
  sewing: [
    { x: 296, y: 181, draw: drawClipLamp, top: topClipLamp, steady: true, hole: [4, 100, 0.92], glow: [2, 65, 0.14, '255,240,210'] },
    { x: 340, y: 181, draw: drawJarCandle, top: (g, x, y, t, k) => drawCandleFlame(g, x, y - 7, t, k), hole: [-14, 85, 0.9], glow: [-12, 55, 0.16, '255,170,110'] },
  ],
  craft: [
    { x: 296, y: 181, draw: drawClipLamp, top: topClipLamp, steady: true, hole: [4, 100, 0.92], glow: [2, 65, 0.14, '255,240,210'] },
    { x: 320, y: 194, draw: drawFairy, top: topFairy, hole: [-14, 140, 0.8], glow: [-2, 100, 0.1, '255,200,220'] },
  ],
  // episode terakhir, empat tamu: cahaya harus menjangkau keempat kursi
  gather: [
    { x: 306, y: 181, draw: drawPetromaks, top: topPetromaks, steady: true, hole: [-14, 215, 0.98], glow: [-12, 130, 0.2, '255,190,110'] },
    { x: 338, y: 181, draw: drawBusLantern, top: topBusLantern, steady: true, hole: [-14, 190, 0.9], glow: [-10, 110, 0.1, '200,220,255'] },
  ],
  party: [
    { x: 320, y: 181, draw: drawPartyCandles, top: topPartyCandles, hole: [-18, 95, 0.92], glow: [-16, 65, 0.18, '255,160,150'] },
    { x: 263, y: 123, draw: drawHeadlamp, top: topHeadlamp, steady: true, hole: [40, 85, 0.85], glow: [30, 60, 0.1, '255,250,220'] },
  ],
};

const blackoutEp = api => Math.max(0, api.world().blackoutEp || (api.world().blackoutDone ? 1 : 0));

EVENT_DEFS.blackout = {
  prio: 3, pays: true,
  picks(api) { return this.episode(api).picks || 11; },
  // tokoh dan naskah mengikuti episode yang sedang diputar
  episode: api => BLACKOUT_EPISODES[Math.min(blackoutEp(api), BLACKOUT_EPISODES.length - 1)],
  // dua tamu duduk di kursi tengah (1, 2); empat tamu memakai keempat kursi depan (0-3)
  cast(api) { const who = this.episode(api).who; return who.map((k, i) => ({ seat: who.length > 2 ? i : i + 1, seed: BLACKOUT_PEOPLE[k].look.seed, look: BLACKOUT_PEOPLE[k].look })); },
  speakers(api) { return this.episode(api).who.map(k => BLACKOUT_PEOPLE[k].name); },
  label: () => 'MATI LAMPU',
  window: [1140, 1290], chance: 0.08, // 19:00 - 21:30, sangat acak
  wants(api, test) {
    const ep = blackoutEp(api);
    if (test) return true; // mode uji: episode berikutnya (berputar ke awal setelah episode terakhir)
    return ep < BLACKOUT_EPISODES.length && api.day() >= Math.max(5, api.world().blackoutNext || 0);
  },
  talk(api) { return this.episode(api).talk; },
  start(api) { return this.episode(api).intro; }, afterOrder: 'start',
  // Dua pesanan dipilih saat event dimulai; tanpa satu pun menu yang bisa dimasak, mati lampu tidak terjadi hari itu.
  pickDish(api) { this._orders = api.pickDishN(this.episode(api).who.length); return this._orders ? '' : null; },
  vars(api, ev) { const o = ev.orders || this._orders || [], v = {}; [0, 1, 2, 3].forEach(i => { v['DISH' + (i + 1)] = o[i] ? api.dishName(o[i]) : ''; }); return v; },
  // Setelah pembuka: dua tetangga menunggu pesanan (gelembung pesanan tetap terlihat di atas gelap).
  order(ev, api) {
    ev.orders = ev.orders || this._orders || [];
    api.evGuests().forEach(p => { const d = ev.orders[p.evIdx]; if (d) { p.order = d; p.state = 'wait'; p.t = 0; } });
    api.sfx('orderBell');
    api.nudge(ev.ep.order);
  },
  announce: 'LAMPU JALAN BERKEDIP-KEDIP... PELANGGAN BERHENTI DATANG',
  arrive: 'ADA TETANGGA MASUK KE WARUNG, LIHAT KE DEPAN',
  // Listrik padam dulu, 2,5 detik kemudian dua tetangga masuk dalam gelap.
  beforeArrive(dt, ev, api) {
    const v = ev.vis;
    if (!v.cut) { ev.ep = this.episode(api); ev.orders = this._orders; v.cut = true; v.cutT = 0; v.target = 1; v.flick = 0.7; v.dark = v.dark || 0; v.candles = 0; v.lit = [0, 0]; v.phone = 1; api.sfx('uiClose'); api.nudge('LISTRIK PADAM SATU JALAN'); }
    v.cutT += dt;
    return v.cutT > 2.5;
  },
  fx(fx, ev, api) {
    const v = ev.vis;
    if (fx.candles) { v.candles = Math.max(v.candles || 0, fx.candles); api.sfx('uiTap'); }
    if (fx.lights) { v.target = 0; v.flick = 1.1; v.phone = 0; }
  },
  tickVis(dt, ev, api) {
    const v = ev.vis; if (!v.cut) return;
    v.t = (v.t || 0) + dt;
    if (v.flick > 0) {
      // berkedip: lampu hidup-mati cepat sebelum mantap
      v.flick -= dt;
      v.dark = v.flick > 0 ? (Math.sin(v.t * 47) + Math.sin(v.t * 23) > 0.3 ? v.target : 1 - v.target) : v.target;
    } else v.dark += (v.target - v.dark) * Math.min(1, dt * 6);
    for (let i = 0; i < 2; i++) v.lit[i] = Math.min(1, v.lit[i] + (i < (v.candles || 0) ? dt * 1.6 : 0));
    // episode badai: kilat sesekali di jendela, petir menyusul
    if (ev.ep && ev.ep.storm && v.dark > 0.3) {
      v.boltT = (v.boltT === undefined ? 4 : v.boltT) - dt; v.flash = Math.max(0, (v.flash || 0) - dt * 2.5);
      if (v.boltT <= 0) { v.boltT = 6 + Math.random() * 9; v.flash = 1; v.thunderIn = 0.5 + Math.random() * 0.8; }
      if (v.thunderIn > 0 && (v.thunderIn -= dt) <= 0) api.sfx('thunder');
    }
    if ((v.candles || 0) > 0) v.phone = Math.max(0, v.phone - dt * 0.8);
  },
  drawWorld(g, off, ev, api) {
    const v = ev.vis; if (!v.cut) return;
    const t = v.t || 0, d = Math.max(0, Math.min(1, v.dark || 0));
    const L = BLACKOUT_LIGHTS[ev.ep && ev.ep.lights || 'candle'], P = L.map(l => ({ x: l.x + off, y: l.y }));
    // sumber cahaya tetap di meja sampai tamu pulang, walau lampu sudah menyala
    L.forEach((l, i) => { if (i < (v.candles || 0) || v.lit[i] > 0) l.draw(g, P[i].x, P[i].y, t, v.lit[i]); });
    if (d <= 0.01) return;
    const q = blackoutLayer().getContext('2d');
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 640, 360);
    q.fillStyle = '#05040c'; q.fillRect(0, 0, 640, 360);
    q.globalCompositeOperation = 'destination-out';
    // cahaya bulan tipis lewat jendela
    q.globalAlpha = 0.1; q.fillStyle = '#000'; q.fillRect(OPENING.x + off, OPENING.y, OPENING.w, OPENING.h); q.globalAlpha = 1;
    const fl = k => 1 + Math.sin(t * 11 + k) * 0.03 + Math.sin(t * 23 + k * 2) * 0.02;
    if (v.phone > 0) blackoutHole(q, 320 + off + Math.sin(t * 0.9) * 14, 150 + Math.sin(t * 1.3) * 6, 70, 0.75 * v.phone);
    // di dapur (layar depan tidak terlihat): senter HP mengikuti jari / kursor
    const away = Math.min(1, Math.abs(off) / 320), [mx, my] = api.mouse();
    if (away > 0) blackoutHole(q, mx, my, 115, 0.95 * away);
    L.forEach((l, i) => { if (v.lit[i] > 0) blackoutHole(q, P[i].x, P[i].y + l.hole[0], l.hole[1] * (l.steady ? 1 : fl(i * 3 + 1)) * (0.5 + v.lit[i] * 0.5), l.hole[2] * v.lit[i]); });
    q.globalCompositeOperation = 'source-over';
    g.globalAlpha = (0.93 - 0.13 * away) * d; g.drawImage(BLACKOUT.layer, 0, 0); g.globalAlpha = 1;
    // bintang di jendela: kota gelap, langit kelihatan
    BLACKOUT.stars.forEach(s => {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + s.b) + s.ph));
      g.globalAlpha = d * tw * (0.35 + s.b * 0.5);
      px(g, s.x + off, s.y, 1, 1, '#e8ecff');
      if (s.big) { px(g, s.x + off - 1, s.y, 3, 1, '#c9d2ff'); px(g, s.x + off, s.y - 1, 1, 3, '#c9d2ff'); }
    });
    g.globalAlpha = 1;
    if (v.flash > 0) {
      // kilat: jendela memutih sekejap, ruangan ikut terang tipis
      const f = v.flash * v.flash;
      g.globalAlpha = f * 0.75 * d; px(g, OPENING.x + off, OPENING.y, OPENING.w, OPENING.h, '#dfe6ff');
      g.globalAlpha = f * 0.18 * d; px(g, 0, 0, 640, 360, '#c9d2ff'); g.globalAlpha = 1;
    }
    // cahaya hangat lilin + kilau senter HP
    g.globalCompositeOperation = 'lighter';
    L.forEach((l, i) => { if (v.lit[i] > 0) blackoutGlow(g, P[i].x, P[i].y + l.glow[0], l.glow[1] * (l.steady ? 1 : fl(i * 3 + 2)), l.glow[2] * d * v.lit[i], l.glow[3]); });
    if (away > 0) blackoutGlow(g, mx, my, 80, 0.07 * d * away, '210,225,255');
    if (v.phone > 0) blackoutGlow(g, 320 + off + Math.sin(t * 0.9) * 14, 150 + Math.sin(t * 1.3) * 6, 50, 0.08 * d * v.phone, '190,210,255');
    g.globalCompositeOperation = 'source-over';
    // nyala api digambar lagi di atas gelap supaya tetap terang
    L.forEach((l, i) => { if (v.lit[i] > 0 && l.top) l.top(g, P[i].x, P[i].y, t, v.lit[i]); });
  },
  onEnd(end, api) {
    const w = api.world();
    w.blackoutDay = api.day(); w.blackoutEp = blackoutEp(api) + 1; w.blackoutNext = api.day() + EVENT_GAP();
    if (EVENT_TEST && w.blackoutEp >= BLACKOUT_EPISODES.length) w.blackoutEp = 0; // mode uji: putar ulang
    api.save();
    return end === 'cold' ? null : 'TETANGGA PULANG. LISTRIK SUDAH NORMAL';
  },
};

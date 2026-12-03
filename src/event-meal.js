// Event "makan sambil ngobrol" sekali jadi (pola sama dengan Mati Lampu, tanpa gelap):
// tamu masuk -> pembuka singkat -> pesan makan -> setelah disajikan, ngobrol sambil makan (8 pilihan, 3 akhir)
// -> selesai makan, bayar seperti pelanggan biasa. Tidak bisa gagal, tanpa hadiah. Hanya terjadi sekali (world.evDone).
//  - sensus      : PAK YUDI, petugas sensus usaha (siang, mulai hari ke-10)
//  - anniversary : KAKEK SUMARNO & NENEK SRI, ulang tahun pernikahan ke-50 (sore-malam, mulai hari ke-15)

function mealChatDef(o) {
  return {
    prio: o.prio, pays: true, picks: () => o.picks || 8,
    // 1 tamu: kursi 1; 2 tamu: kursi 1-2; 3-4 tamu: kursi 0-3
    cast: () => o.cast.map((c, i) => ({ seat: o.cast.length === 1 ? 1 : o.cast.length > 2 ? i : i + 1, seed: c.seed, look: c })),
    speakers: () => o.names.map(n => () => pick2(n[0], n[1])),
    label: () => pick2(o.names[0][0], o.names[0][1]),
    window: o.window, chance: o.chance,
    wants(api, test) {
      const done = (api.world().evDone || {})[o.key];
      return test ? !done || EVENT_TEST : !done && api.day() >= o.fromDay;
    },
    talk: () => o.talk, start: () => o.key + 'intro', afterOrder: 'start',
    pickDish(api) { this._orders = api.pickDishN(o.cast.length); return this._orders ? '' : null; },
    vars(api, ev) { const d = ev.orders || this._orders || [], v = {}; [0, 1, 2, 3].forEach(i => { v['DISH' + (i + 1)] = d[i] ? api.dishName(d[i]) : ''; }); return v; },
    order(ev, api) {
      ev.orders = ev.orders || this._orders || [];
      api.evGuests().forEach(p => { const d = ev.orders[p.evIdx]; if (d) { p.order = d; p.state = 'wait'; p.t = 0; } });
      api.sfx('orderBell');
      api.nudge(o.orderNudge);
    },
    arrive: o.arrive,
    onEnd(end, api) {
      const w = api.world(); w.evDone = Object.assign({}, w.evDone);
      if (!EVENT_TEST) w.evDone[o.key] = api.day();
      api.save();
      return o.endNudge;
    },
  };
}
function mealIntro(T, key, lines) {
  T[key + 'intro'] = { lines: lines.map(([sp, a, b]) => Object.assign(L2(a, b), { sp })), end: 'order' };
  return T;
}

// ======================= PETUGAS SENSUS =======================
{
  const Y = 0;
  const YUDI_LOOK = { seed: 990010, skin: 2, hairColor: 0, hair: 1, clothes: 1, clothColor: 5, eyes: 0, nose: 3, mouth: 0, face: 1, extra: 4, scarf: 2 };
  const T = buildRounds('v', {
    rounds: [
      { w: { lines: [[Y, 'PERTANYAAN PERTAMA, SESUAI FORMULIR: NAMA USAHA?', 'FIRST QUESTION, PER THE FORM: NAME OF THE BUSINESS?']],
        choices: [
          ['WARUNG SENJA, PAK.', 'WARUNG SENJA, SIR.', 1],
          ['TULIS SAJA WARUNG KECIL.', 'JUST WRITE: SMALL FOOD STALL.', 0],
          ['HARUS DIJAWAB SEMUA, PAK?', 'DO I HAVE TO ANSWER EVERYTHING?', -1]] } },
      { w: { lines: [[Y, 'SUDAH BERAPA LAMA BERDIRI? BERAPA ORANG PEKERJANYA?', 'HOW LONG HAS IT BEEN OPEN? HOW MANY WORKERS?']],
        choices: [
          ['BELUM LAMA. PEKERJANYA SAYA SENDIRI.', 'NOT LONG. THE WORKER IS JUST ME.', 1],
          ['SATU ORANG, MERANGKAP SEMUA.', 'ONE PERSON, DOING EVERYTHING.', 1],
          ['RAHASIA DAGANG, PAK.', 'TRADE SECRET.', -1]] },
        c: { lines: [[Y, 'MAAF, SAYA CUMA MENJALANKAN TUGAS. SEMUA DATA DIRAHASIAKAN, KOK.', 'SORRY, I AM JUST DOING MY JOB. ALL DATA IS CONFIDENTIAL.']],
        choices: [
          ['OH, BEGITU. SILAKAN, PAK.', 'OH, I SEE. GO AHEAD.', 2],
          ['DIRAHASIAKAN BETULAN?', 'REALLY CONFIDENTIAL?', 0],
          ['TETAP SAJA SAYA RAGU.', 'I AM STILL WARY.', -1]] } },
      { w: { lines: [[Y, 'SENDIRIAN? MASAK, MELAYANI, CUCI PIRING? SAYA TULIS: PEMILIK MERANGKAP SEGALANYA.', 'ALONE? COOK, SERVE, WASH UP? I WILL WRITE: OWNER DOES EVERYTHING.']],
        choices: [
          ['TULIS JUGA: MERANGKAP KASIR.', 'ADD: ALSO THE CASHIER.', 1],
          ['HAHA, LENGKAP SEKALI.', 'HA, VERY THOROUGH.', 1],
          ['MEMANG BEGITU, PAK.', 'THAT IS HOW IT IS.', 0]] },
        c: { lines: [[Y, 'SAYA SUDAH KE DUA PULUH WARUNG HARI INI. KAKI SAYA PEGAL.', 'I HAVE VISITED TWENTY SHOPS TODAY. MY LEGS ACHE.']],
        choices: [
          ['DUDUK YANG LAMA, PAK.', 'SIT AS LONG AS YOU LIKE.', 2],
          ['BANYAK JUGA, PAK.', 'THAT IS A LOT.', 0],
          ['ITU KAN PEKERJAAN BAPAK.', 'THAT IS YOUR JOB, THOUGH.', -1]] } },
      { w: { lines: [[Y, 'DULU SAYA GURU HONORER. GAJINYA KECIL, JADI PINDAH KE SENSUS. TERNYATA SAYA SUKA KELILING.', 'I WAS A CONTRACT TEACHER. LOW PAY, SO I MOVED TO CENSUS WORK. TURNS OUT I LOVE WANDERING.']],
        choices: [
          ['KELILING KOTA, KENAL BANYAK ORANG.', 'SEE THE CITY, MEET EVERYONE.', 1],
          ['GURU JUGA PEKERJAAN MULIA, PAK.', 'TEACHING IS NOBLE TOO.', 1],
          ['SAMA-SAMA CAPEK, YA.', 'BOTH ARE TIRING.', 0]] },
        c: { lines: [[Y, 'MAKANANNYA ENAK. SAYA CATAT DI BUKU PRIBADI: WARUNG YANG HARUS DIDATANGI LAGI.', 'THE FOOD IS GOOD. I AM NOTING IT IN MY OWN BOOK: SHOPS TO REVISIT.']],
        choices: [
          ['WAH, MASUK DAFTAR, YA.', 'OH, I MADE THE LIST.', 2],
          ['TERIMA KASIH, PAK.', 'THANK YOU.', 1],
          ['ITU BUKAN DATA RESMI, KAN?', 'THAT IS NOT OFFICIAL DATA, RIGHT?', 0]] } },
      { w: { lines: [[Y, 'PERTANYAAN BERIKUTNYA: KENDALA TERBESAR USAHA?', 'NEXT QUESTION: BIGGEST CHALLENGE FOR THE BUSINESS?']],
        choices: [
          ['HARGA BAHAN NAIK TURUN.', 'INGREDIENT PRICES GO UP AND DOWN.', 1],
          ['PELANGGAN DATANG BARENGAN SEMUA.', 'CUSTOMERS ALL ARRIVE AT ONCE.', 1],
          ['LISTRIKNYA SUKA MATI, PAK.', 'THE POWER KEEPS GOING OUT.', 1]] },
        c: { lines: [[Y, 'KALAU BOLEH TAHU, PENDAPATAN SEHARI KIRA-KIRA BERAPA?', 'IF I MAY ASK, ROUGHLY HOW MUCH DO YOU EARN A DAY?']],
        choices: [
          ['CUKUP UNTUK HIDUP, PAK.', 'ENOUGH TO GET BY.', 2],
          ['TIDAK MENENTU.', 'IT VARIES.', 0],
          ['ITU PRIBADI.', 'THAT IS PRIVATE.', -1]] } },
      { w: { lines: [[Y, 'BUKU SAYA INI PENUH CERITA. ADA NENEK SEMBILAN PULUH TAHUN YANG MASIH JUALAN JAMU KELILING.', 'MY BOOK IS FULL OF STORIES. A NINETY-YEAR-OLD GRANDMA STILL SELLING HERBAL DRINKS ON FOOT.']],
        choices: [
          ['HEBAT SEKALI NENEK ITU.', 'WHAT AN AMAZING WOMAN.', 1],
          ['BAPAK CATAT JUGA CERITANYA?', 'YOU WRITE DOWN THEIR STORIES TOO?', 1],
          ['BUAT APA DICATAT, PAK?', 'WHY WRITE THAT DOWN?', -1]] },
        c: { lines: [[Y, 'SAYA KADANG MERASA SEPERTI PENGGANGGU. ORANG SIBUK, SAYA DATANG BAWA FORMULIR.', 'SOMETIMES I FEEL LIKE A NUISANCE. PEOPLE ARE BUSY, AND I SHOW UP WITH FORMS.']],
        choices: [
          ['TIDAK, PAK. SAYA SENANG DITANYA.', 'NOT AT ALL. I LIKE BEING ASKED.', 2],
          ['NAMANYA JUGA TUGAS.', 'IT IS YOUR JOB.', 0],
          ['MEMANG AGAK MENGGANGGU.', 'IT IS A LITTLE ANNOYING.', -1]] } },
      { w: { lines: [[Y, 'DI JALAN INI SAYA SUDAH DATA TUKANG TAMBAL BAN YANG SUDAH TUA DAN SOPIR BUS YANG MAU PENSIUN.', 'ON THIS STREET I ALREADY SURVEYED AN OLD TIRE REPAIRMAN AND A BUS DRIVER ABOUT TO RETIRE.']],
        choices: [
          ['MEREKA TETANGGA YANG BAIK SEMUA.', 'THEY ARE ALL GOOD NEIGHBORS.', 1],
          ['JALAN INI PENUH CERITA, PAK.', 'THIS STREET IS FULL OF STORIES.', 1],
          ['BAPAK TAHU BANYAK, YA.', 'YOU KNOW A LOT.', 0]] },
        c: { lines: [[Y, 'PERTANYAAN FORMULIR TERAKHIR: RENCANA USAHA SETAHUN KE DEPAN?', 'LAST FORM QUESTION: BUSINESS PLANS FOR THE COMING YEAR?']],
        choices: [
          ['BERTAHAN DAN TERUS BELAJAR.', 'KEEP GOING AND KEEP LEARNING.', 2],
          ['MUNGKIN TAMBAH MENU.', 'MAYBE ADD MORE DISHES.', 1],
          ['BELUM TAHU.', 'NOT SURE YET.', 0]] } },
      { w: { lines: [[Y, 'SATU LAGI, DAN INI BUKAN DARI FORMULIR: KAKAK BAHAGIA PUNYA WARUNG INI?', 'ONE MORE, AND IT IS NOT ON THE FORM: ARE YOU HAPPY RUNNING THIS SHOP?']],
        choices: [
          ['BAHAGIA, PAK. CAPEK, TAPI BAHAGIA.', 'HAPPY. TIRED, BUT HAPPY.', 1, 'happy'],
          ['KADANG IYA, KADANG TIDAK.', 'SOMETIMES YES, SOMETIMES NO.', 0, 'honest'],
          ['ITU TIDAK ADA HUBUNGANNYA, PAK.', 'THAT HAS NOTHING TO DO WITH ANYTHING.', -1, 'cold']] },
        c: { lines: [[Y, 'SUDAH, ITU SAJA. TERIMA KASIH WAKTUNYA.', 'THAT IS ALL. THANK YOU FOR YOUR TIME.']],
        choices: [
          ['SAMA-SAMA. SEMOGA LANCAR KELILINGNYA, PAK.', 'YOU ARE WELCOME. SAFE ROUNDS.', 1, 'happy'],
          ['IYA, PAK.', 'SURE.', 0, 'honest'],
          ['AKHIRNYA SELESAI.', 'FINALLY, DONE.', -1, 'cold']] } },
    ],
    ends: {
      happy: { lines: [[Y, 'SAYA TULIS DI BUKU PRIBADI: PEMILIK WARUNG SENJA, BAHAGIA. DATA PALING BAGUS HARI INI.', 'I AM WRITING IN MY OWN BOOK: OWNER OF WARUNG SENJA, HAPPY. BEST DATA OF THE DAY.']], end: 'done' },
      honest: { lines: [[Y, 'JAWABAN PALING JUJUR HARI INI. TERIMA KASIH, KAK.', 'THE MOST HONEST ANSWER I HAVE HEARD TODAY. THANK YOU.']], end: 'done' },
      cold: { lines: [[Y, 'BAIK. MAAF MENGGANGGU. SAYA HABISKAN MAKANNYA DULU.', 'ALRIGHT. SORRY TO BOTHER YOU. I WILL FINISH MY FOOD.']], end: 'done' },
    },
  });
  mealIntro(T, 'v', [
    [Y, 'SELAMAT SIANG! SAYA YUDI, PETUGAS SENSUS USAHA.', 'GOOD AFTERNOON! I AM YUDI, A BUSINESS CENSUS OFFICER.'],
    [Y, 'BOLEH SAYA WAWANCARA SAMBIL ISTIRAHAT? SAYA PESAN {DISH1}. DARI PAGI BELUM MAKAN.', 'MAY I INTERVIEW YOU WHILE I REST? I WILL ORDER {DISH1}. HAVE NOT EATEN SINCE MORNING.']]);
  EVENT_DEFS.sensus = mealChatDef({
    key: 'v', prio: 5, cast: [YUDI_LOOK], names: [['PAK YUDI - PETUGAS SENSUS', 'MR. YUDI - CENSUS OFFICER']],
    window: [600, 840], chance: 0.3, fromDay: 10, talk: T,
    arrive: 'ADA PETUGAS SENSUS DI DEPAN', orderNudge: 'PAK YUDI PESAN MAKAN SAMBIL WAWANCARA', endNudge: 'WAWANCARA SENSUS SELESAI',
  });
}

// ======================= ULANG TAHUN PERNIKAHAN KE-50 =======================
{
  const K = 0, N = 1;
  const KAKEK_LOOK = { seed: 990011, skin: 3, hairColor: 4, hair: 10, clothes: 2, clothColor: 1, eyes: 3, nose: 2, mouth: 0, face: 2, extra: 6, scarf: 0 };
  const NENEK_LOOK = { seed: 990012, skin: 2, hairColor: 4, hair: 8, clothes: 2, clothColor: 0, eyes: 4, nose: 0, mouth: 0, face: 1, extra: 0, scarf: 3 };
  const T = buildRounds('w', {
    rounds: [
      { w: { lines: [[N, 'KENAPA DI SINI? KARENA LIMA PULUH TAHUN LALU, DI TEMPAT INI KAMI PERTAMA KALI BERTEMU.', 'WHY HERE? BECAUSE FIFTY YEARS AGO, RIGHT ON THIS SPOT, WE FIRST MET.']],
        choices: [
          ['DI SINI? DI TEMPAT WARUNG INI?', 'HERE? WHERE THIS SHOP IS?', 1],
          ['WAH, PASTI ROMANTIS.', 'HOW ROMANTIC.', 1],
          ['DULU TEMPAT INI APA, NEK?', 'WHAT WAS HERE BACK THEN?', 0]] } },
      { w: { lines: [[K, 'DULU DI SINI ADA TENDA WEDANG. YANG JUAL ANAK MUDA, NAMANYA KARTO.', 'THERE WAS A HOT DRINK TENT HERE. RUN BY A YOUNG MAN NAMED KARTO.'], [N, 'KAKEK DULU PESAN WEDANG JAHE TIAP MALAM, PADAHAL TIDAK SUKA JAHE.', 'HE ORDERED GINGER TEA EVERY NIGHT, EVEN THOUGH HE HATES GINGER.']],
        choices: [
          ['MBAH KARTO?! TUKANG TAMBAL BAN UJUNG JALAN?', 'MBAH KARTO?! THE TIRE REPAIRMAN DOWN THE STREET?', 1],
          ['HAHA, DEMI KETEMU NENEK, YA?', 'HA, ALL TO SEE YOU, RIGHT?', 1],
          ['KENAPA PESAN YANG TIDAK DISUKA?', 'WHY ORDER SOMETHING YOU HATE?', 0]] },
        c: { lines: [[K, 'MAAF, NAK, ORANG TUA MEMANG BANYAK CERITA.', 'SORRY, OLD FOLKS TALK A LOT.']],
        choices: [
          ['SAYA SUKA MENDENGAR, KEK.', 'I LOVE LISTENING.', 2],
          ['SILAKAN, KEK.', 'GO AHEAD.', 0],
          ['JANGAN TERLALU LAMA, YA.', 'NOT TOO LONG, PLEASE.', -1]] } },
      { w: { lines: [[N, 'NENEK DULU JUALAN KEMBANG DI PASAR. PULANGNYA LEWAT SINI, MAMPIR KARENA TENDANYA PALING TERANG.', 'I SOLD FLOWERS AT THE MARKET. ON THE WAY HOME I STOPPED HERE, THE BRIGHTEST TENT.']],
        choices: [
          ['PETROMAKS MBAH KARTO, PASTI.', 'MBAH KARTO\'S KEROSENE LAMP, SURELY.', 1],
          ['TERANG DAN HANGAT, YA, NEK.', 'BRIGHT AND WARM.', 1],
          ['KEBETULAN SAJA, YA.', 'JUST A COINCIDENCE.', 0]] },
        c: { lines: [[N, 'MAKANANNYA ENAK, NAK. LEMBUT, PAS UNTUK GIGI NENEK.', 'THE FOOD IS LOVELY. SOFT, PERFECT FOR MY TEETH.']],
        choices: [
          ['SYUKURLAH, NEK.', 'I AM SO GLAD.', 2],
          ['SAYA MASAK PELAN-PELAN, NEK.', 'I COOKED IT SLOWLY.', 1],
          ['SEMUA MENU SAMA SAJA.', 'ALL DISHES ARE THE SAME.', -1]] } },
      { w: { lines: [[K, 'BUTUH SETAHUN SAYA BERANI BICARA. SETIAP MALAM CUMA DUDUK, MINUM WEDANG JAHE, DIAM.', 'IT TOOK ME A YEAR TO SPEAK UP. EVERY NIGHT I JUST SAT, DRANK GINGER TEA, SILENT.']],
        choices: [
          ['SETAHUN?! SABAR SEKALI, KEK.', 'A YEAR?! SO PATIENT.', 1],
          ['APA YANG AKHIRNYA KAKEK KATAKAN?', 'WHAT DID YOU FINALLY SAY?', 1],
          ['LAMA SEKALI, KEK.', 'THAT IS A LONG TIME.', 0]] },
        c: { lines: [[K, 'KAMI TIDAK PUNYA ANAK, NAK. JADI ULANG TAHUN BEGINI SELALU CUMA BERDUA.', 'WE NEVER HAD CHILDREN. SO ANNIVERSARIES ARE ALWAYS JUST THE TWO OF US.']],
        choices: [
          ['MALAM INI BERTIGA, DENGAN SAYA.', 'TONIGHT IT IS THREE, WITH ME.', 2],
          ['BERDUA JUGA SUDAH INDAH, KEK.', 'TWO IS BEAUTIFUL TOO.', 1],
          ['OH, BEGITU.', 'OH, I SEE.', 0]] } },
      { w: { lines: [[N, 'DIA BILANG: BESOK SAYA YANG BAYAR WEDANGMU. ITU SAJA. LIMA PULUH TAHUN DIMULAI DARI SEGELAS WEDANG.', 'HE SAID: TOMORROW, YOUR TEA IS ON ME. THAT WAS IT. FIFTY YEARS, STARTED BY ONE GLASS OF TEA.']],
        choices: [
          ['KALIMAT PALING ROMANTIS YANG PERNAH SAYA DENGAR.', 'THE MOST ROMANTIC LINE I HAVE EVER HEARD.', 1],
          ['SEDERHANA, TAPI MANIS.', 'SIMPLE, BUT SWEET.', 1],
          ['MURAH JUGA, YA.', 'CHEAP DATE, HUH.', -1]] },
        c: { lines: [[N, 'TEMPAT INI SEMPAT JADI KANDANG KAMBING. KAMI SEDIH, SAMPAI KAMU BUKA WARUNG.', 'THIS PLACE BECAME A GOAT PEN FOR A WHILE. WE WERE SAD, UNTIL YOU OPENED THIS SHOP.']],
        choices: [
          ['SAYA SENANG BISA MENGHIDUPKANNYA LAGI.', 'I AM GLAD TO BRING IT BACK TO LIFE.', 2],
          ['SAYA TIDAK TAHU SEJARAHNYA, NEK.', 'I DID NOT KNOW ITS HISTORY.', 1],
          ['KANDANG KAMBING? WAH.', 'A GOAT PEN? WOW.', 0]] } },
      { w: { lines: [[K, 'RAHASIA LIMA PULUH TAHUN? JANGAN PERNAH TIDUR DALAM KEADAAN MARAH.', 'THE SECRET TO FIFTY YEARS? NEVER GO TO SLEEP ANGRY.'], [N, 'DAN SELALU MAKAN MALAM BERSAMA, SEMARAH APA PUN.', 'AND ALWAYS HAVE DINNER TOGETHER, HOWEVER ANGRY.']],
        choices: [
          ['SAYA CATAT, KEK, NEK.', 'I AM WRITING THAT DOWN.', 1],
          ['MAKAN BERSAMA MEMANG PENTING.', 'EATING TOGETHER REALLY MATTERS.', 1],
          ['SUSAH DIPRAKTIKKAN.', 'HARD TO PRACTICE.', 0]] },
        c: { lines: [[K, 'KAMU MASIH MUDA. JAGA WARUNG INI, YA. TEMPAT INI PUNYA KEBERUNTUNGAN.', 'YOU ARE YOUNG. TAKE CARE OF THIS SHOP. THIS SPOT IS LUCKY.']],
        choices: [
          ['SAYA JAGA, KEK.', 'I WILL.', 2],
          ['KEBERUNTUNGAN APA, KEK?', 'WHAT KIND OF LUCK?', 1],
          ['CUMA TEMPAT, KEK.', 'IT IS JUST A PLACE.', -1]] } },
      { w: { lines: [[N, 'NAK, BOLEH MINTA TOLONG? NYALAKAN RADIO, CARI LAGU LAMA. KAKEK MAU MENGAJAK NENEK BERDANSA.', 'DEAR, A FAVOR? TURN ON THE RADIO, FIND AN OLD SONG. HE WANTS TO DANCE WITH ME.']],
        choices: [
          ['DENGAN SENANG HATI. (MENYALAKAN RADIO)', 'WITH PLEASURE. (TURN ON THE RADIO)', 1],
          ['DI WARUNG? BOLEH, SILAKAN!', 'IN THE SHOP? SURE, GO AHEAD!', 1],
          ['NANTI JATUH, NEK.', 'YOU MIGHT FALL.', 0]] },
        c: { lines: [[N, 'KAKEK SEKARANG SUKA LUPA. TAPI ULANG TAHUN KAMI TIDAK PERNAH LUPA.', 'HE FORGETS THINGS NOW. BUT HE NEVER FORGETS OUR ANNIVERSARY.']],
        choices: [
          ['ITU YANG PALING PENTING, NEK.', 'THAT IS WHAT MATTERS MOST.', 2],
          ['MANIS SEKALI.', 'THAT IS SO SWEET.', 1],
          ['NAMANYA JUGA SUDAH TUA.', 'THAT IS OLD AGE.', -1]] } },
      { w: { lines: [[K, 'TERIMA KASIH, NAK. MALAM INI RASANYA SEPERTI LIMA PULUH TAHUN LALU.', 'THANK YOU. TONIGHT FEELS JUST LIKE FIFTY YEARS AGO.']],
        choices: [
          ['SELAMAT ULANG TAHUN PERNIKAHAN, KEK, NEK.', 'HAPPY ANNIVERSARY, BOTH OF YOU.', 1, 'warm'],
          ['TAHUN DEPAN KE SINI LAGI, YA.', 'COME BACK NEXT YEAR.', 0, 'promise'],
          ['WARUNG SUDAH MAU TUTUP, KEK.', 'I AM ABOUT TO CLOSE.', -1, 'cold']] },
        c: { lines: [[K, 'SUDAH, NEK. KITA HABISKAN LALU PULANG.', 'COME ON, DEAR. LET US FINISH AND GO HOME.']],
        choices: [
          ['SELAMAT ULANG TAHUN, KEK, NEK.', 'HAPPY ANNIVERSARY.', 1, 'warm'],
          ['DATANG LAGI TAHUN DEPAN, YA.', 'COME AGAIN NEXT YEAR.', 0, 'promise'],
          ['IYA, KEK.', 'OKAY.', -1, 'cold']] } },
    ],
    ends: {
      warm: { lines: [[N, 'TERIMA KASIH, NAK. INI ULANG TAHUN TERBAIK KAMI.', 'THANK YOU, DEAR. THIS IS OUR BEST ANNIVERSARY.'], [K, 'KALAU KETEMU KARTO, BILANG: WEDANG JAHENYA MASIH SAYA INGAT.', 'IF YOU SEE KARTO, TELL HIM I STILL REMEMBER HIS GINGER TEA.']], end: 'done' },
      promise: { lines: [[K, 'KALAU UMUR SAMPAI, NAK. KAMI PASTI DATANG.', 'IF WE ARE STILL HERE, WE WILL COME.'], [N, 'SIAPKAN MEJA YANG SAMA, YA.', 'SAVE US THE SAME SPOT.']], end: 'done' },
      cold: { lines: [[N, 'IYA, NAK. MAAF KAMI LAMA.', 'YES, DEAR. SORRY WE STAYED SO LONG.'], [K, 'AYO, NEK.', 'COME ON, DEAR.']], end: 'done' },
    },
  });
  mealIntro(T, 'w', [
    [N, 'PERMISI, NAK. MASIH BUKA? KAMI MAU MAKAN MALAM DI SINI.', 'EXCUSE ME, DEAR. STILL OPEN? WE WOULD LIKE TO HAVE DINNER HERE.'],
    [K, 'HARI INI ULANG TAHUN PERNIKAHAN KAMI YANG KELIMA PULUH. SAYA PESAN {DISH1}.', 'TODAY IS OUR FIFTIETH WEDDING ANNIVERSARY. I WILL HAVE {DISH1}.'],
    [N, 'NENEK {DISH2}, NAK. GIGI NENEK TINGGAL SEDIKIT, JADI PELAN-PELAN MAKANNYA.', '{DISH2} FOR ME, DEAR. NOT MANY TEETH LEFT, SO I EAT SLOWLY.']]);
  EVENT_DEFS.anniversary = mealChatDef({
    key: 'w', prio: 6, cast: [KAKEK_LOOK, NENEK_LOOK],
    names: [['KAKEK SUMARNO', 'GRANDPA SUMARNO'], ['NENEK SRI', 'GRANDMA SRI']],
    window: [1020, 1200], chance: 0.3, fromDay: 15, talk: T,
    arrive: 'ADA PASANGAN TUA DI DEPAN', orderNudge: 'KAKEK SUMARNO DAN NENEK SRI PESAN MAKAN MALAM', endNudge: 'SELAMAT ULANG TAHUN PERNIKAHAN KE-50',
  });
}

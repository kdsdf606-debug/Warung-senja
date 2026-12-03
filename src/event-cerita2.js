// Event cerita batch 5 (pakai mealChatDef dari event-meal.js dan buildRounds dari event.js):
//  - hantu   : HANTU WARUNG SENJA. BERSAMBUNG 3 malam, larut malam (20:50-23:20), mulai hari ke-16.
//              1: Dimas mendengar piring berdenting tiap tengah malam.   2: Dimas & Sinta berjaga (lampu berkedip).
//              3: PAK ASEP, mantan tukang cuci piring hotel, datang sendiri. Hadiah: resep nasi goreng (yang belum punya).
//  - taruhan : OPA LIEM & PAK KOMAR, dua sahabat 60 tahun yang bertaruh menebak bumbu rahasia. BERSAMBUNG 3 kunjungan,
//              siang-sore, mulai hari ke-13. Hadiah akhir: 60 LM dari kaleng uang taruhan.
//  - perantau: SEKAR. BERSAMBUNG 3 kunjungan lintas waktu (berangkat merantau, pulang bersama Tama, pulang punya anak),
//              sore, mulai hari ke-11. Hadiah akhir: resep keluarga ibunya.
//  - kencan  : RANI & GILANG, kencan buta. Sekali jadi, malam, mulai hari ke-15.
// Bersambung: akhir baik = lanjut, biasa = kunjungan diulang 20-28 hari lagi (perantau: biasa juga lanjut),
// buruk = cerita TAMAT. Kunjungan terakhir: baik dan biasa sama-sama memberi hadiah.

// ---------- pembantu: cerita bersambung "makan sambil ngobrol" yang tokohnya boleh berganti tiap kunjungan ----------
// o: { key, prio, window, chance, fromDay, visits: [{ talk, cast: [look], names: [[id, en]], arrive, order, goodTag, sosoTag, badTag }],
//      onGood(stage, api, end) -> tag, vars(api) -> {...}, sosoAdvances, drawWorld(g, off, ev, api, stage) }
function mealSerialDef(o) {
  const SK = o.key + 'S';
  const st = api => api.world()[SK] || { stage: 0, next: 0 };
  const visit = api => o.visits[Math.min(o.visits.length - 1, st(api).stage)];
  const v0 = o.visits[0];
  const base = mealChatDef({ key: o.key, prio: o.prio, cast: v0.cast, names: v0.names, window: o.window, chance: o.chance, fromDay: o.fromDay, talk: v0.talk, arrive: v0.arrive, orderNudge: v0.order, endNudge: '' });
  const baseVars = base.vars, seatOf = (n, i) => (n === 1 ? 1 : n > 2 ? i : i + 1);
  let cur = v0;
  return Object.assign(base, {
    wants(api, test) {
      const r = st(api);
      if (r.stage >= o.visits.length || r.failed) return false;
      return test || api.day() >= Math.max(o.fromDay, r.next || 0);
    },
    talk(api) { cur = visit(api); this.arrive = cur.arrive; return cur.talk; },
    cast: api => { const v = visit(api); return v.cast.map((c, i) => ({ seat: seatOf(v.cast.length, i), seed: c.seed, look: c })); },
    speakers: api => visit(api).names.map(n => () => pick2(n[0], n[1])),
    label: () => pick2(cur.names[0][0], cur.names[0][1]),
    pickDish(api) { this._orders = api.pickDishN(visit(api).cast.length); return this._orders ? '' : null; },
    vars(api, ev) { return Object.assign(baseVars.call(this, api, ev), o.vars ? o.vars(api) : {}); },
    order(ev, api) {
      ev.orders = ev.orders || this._orders || [];
      api.evGuests().forEach(p => { const d = ev.orders[p.evIdx]; if (d) { p.order = d; p.state = 'wait'; p.t = 0; } });
      api.sfx('orderBell');
      api.nudge(cur.order);
    },
    drawWorld: o.drawWorld ? (g, off, ev, api) => o.drawWorld(g, off, ev, api, st(api).stage) : undefined,
    onEnd(end, api) {
      const w = api.world(), r = w[SK] = Object.assign({ stage: 0, next: 0 }, w[SK]), day = api.day();
      const v = o.visits[r.stage] || cur, last = r.stage === o.visits.length - 1;
      let tag;
      if (end === 'good' || (end === 'soso' && (o.sosoAdvances || last))) {
        tag = (o.onGood && o.onGood(r.stage, api, end)) || v.goodTag;
        r.stage++; r.next = day + EVENT_GAP();
      } else if (end === 'bad') { r.failed = true; tag = v.badTag; }
      else { r.next = day + EVENT_GAP(); tag = v.sosoTag; }
      api.save();
      return tag;
    },
  });
}
// Hadiah resep: yang pertama belum dipunya. null kalau semua sudah.
const giftRecipe = (api, list) => list.find(id => RECIPES[id] && !api.knows(id)) || null;

// ======================= HANTU WARUNG SENJA (BERSAMBUNG) =======================
{
  const D = 0, S = 1, A = 0;
  const ASEP = { seed: 990050, skin: 3, hairColor: 4, hair: 0, clothes: 0, clothColor: 6, eyes: 3, nose: 2, mouth: 3, face: 1, extra: 0, scarf: 0 };
  const GIFTS = ['nasicina', 'nasikampung', 'pattaya'];

  const V1 = buildRounds('ht', {
    rounds: [
      { w: { lines: [[D, 'TIGA MALAM INI, LEWAT JAM DUA BELAS, ADA BUNYI PIRING BERDENTING DI BELAKANG.', 'THREE NIGHTS NOW, PAST MIDNIGHT, I HEAR PLATES CLINKING OUT BACK.']],
        choices: [
          ['MUNGKIN KUCING, DIMAS.', 'MAYBE A CAT, DIMAS.', 1],
          ['PIRING SAYA KAN DI DALAM SEMUA.', 'BUT ALL MY PLATES ARE INSIDE.', 1],
          ['JANGAN MENAKUT-NAKUTI, AH.', 'STOP TRYING TO SCARE ME.', 0]] } },
      { w: { lines: [[D, 'KUCING TIDAK BISA MENYUSUN PIRING, KAK. BUNYINYA RAPI, SEPERTI ORANG MENCUCI.', 'CATS DO NOT STACK PLATES. IT SOUNDS NEAT, LIKE SOMEONE WASHING UP.']],
        choices: [
          ['MENCUCI? TENGAH MALAM?', 'WASHING? AT MIDNIGHT?', 1],
          ['MUNGKIN TETANGGA, DIMAS.', 'MAYBE A NEIGHBOR.', 1],
          ['KAMU YAKIN BUKAN MIMPI?', 'ARE YOU SURE YOU WERE NOT DREAMING?', 0]] },
        c: { lines: [[D, 'MAAF, KAK. SAYA BUKAN MAU BIKIN TAKUT. SAYA SENDIRI YANG TAKUT.', 'SORRY. I DO NOT MEAN TO SCARE YOU. I AM THE ONE WHO IS SCARED.']],
        choices: [
          ['TIDAK APA, CERITA SAJA.', 'IT IS OKAY, TELL ME.', 2],
          ['SAYA JUGA JADI TAKUT.', 'NOW I AM SCARED TOO.', 1],
          ['BADAN BESAR, TAKUT HANTU.', 'BIG GUY, SCARED OF GHOSTS.', -1]] } },
      { w: { lines: [[D, 'BENGKEL SAYA PERSIS DI BELAKANG. KEMARIN SAYA INTIP, TAPI CUMA LIHAT BAYANGAN.', 'MY WORKSHOP IS RIGHT BEHIND. I PEEKED LAST NIGHT, BUT ONLY SAW A SHADOW.']],
        choices: [
          ['BAYANGAN SEPERTI APA?', 'WHAT KIND OF SHADOW?', 1],
          ['KENAPA TIDAK DIKEJAR?', 'WHY NOT CHASE IT?', 0],
          ['MUNGKIN BAYANGANMU SENDIRI.', 'MAYBE IT WAS YOUR OWN SHADOW.', 0]] },
        c: { lines: [[D, 'MAKANANNYA ENAK. KALAU DIMAKAN HANTU, SETIDAKNYA SAYA SUDAH KENYANG.', 'THE FOOD IS GOOD. IF A GHOST GETS ME, AT LEAST I WILL BE FULL.']],
        choices: [
          ['HAHA, JANGAN BEGITU.', 'HA, DO NOT SAY THAT.', 2],
          ['HANTU TIDAK MAKAN ORANG, DIMAS.', 'GHOSTS DO NOT EAT PEOPLE.', 1],
          ['SIAPA TAHU.', 'WHO KNOWS.', -1]] } },
      { w: { lines: [[D, 'PENDEK, AGAK BUNGKUK. JALANNYA PELAN. SEPERTI ORANG TUA.', 'SHORT, A LITTLE HUNCHED. WALKS SLOWLY. LIKE AN OLD MAN.']],
        choices: [
          ['ORANG TUA? MALAM-MALAM?', 'AN OLD MAN? THAT LATE?', 1],
          ['MUNGKIN ADA YANG BUTUH TEMPAT TIDUR.', 'MAYBE SOMEONE NEEDS A PLACE TO SLEEP.', 1],
          ['ITU PASTI HANTU KAKEK-KAKEK.', 'THAT IS DEFINITELY AN OLD GHOST.', -1]] },
        c: { lines: [[D, 'SAYA SUDAH CERITA KE MBAH KARTO. KATANYA TEMPAT INI PUNYA KISAH LAMA.', 'I TOLD MBAH KARTO. HE SAID THIS PLACE HAS AN OLD STORY.']],
        choices: [
          ['KISAH APA?', 'WHAT STORY?', 2],
          ['MBAH KARTO TAHU SEMUA.', 'MBAH KARTO KNOWS EVERYTHING.', 1],
          ['MBAH KARTO SUKA MENGARANG.', 'MBAH KARTO MAKES THINGS UP.', -1]] } },
      { w: { lines: [[D, 'KATA MBAH KARTO, DULU ADA ORANG TINGGAL DI GUDANG BELAKANG. TAPI SUDAH LAMA SEKALI.', 'MBAH KARTO SAYS SOMEONE ONCE LIVED IN THE SHED OUT BACK. LONG AGO.']],
        choices: [
          ['SIAPA ORANGNYA?', 'WHO WAS IT?', 1],
          ['GUDANG ITU SEKARANG KOSONG, KAN?', 'THAT SHED IS EMPTY NOW, RIGHT?', 1],
          ['NAH, BERARTI HANTU.', 'SEE, A GHOST.', -1]] },
        c: { lines: [[D, 'KAKAK TIDUR DI KOS, YA? JADI TIDAK PERNAH DI SINI TENGAH MALAM.', 'YOU SLEEP AT THE BOARDING HOUSE? SO YOU ARE NEVER HERE AT MIDNIGHT.']],
        choices: [
          ['MUNGKIN SUDAH WAKTUNYA SAYA BERJAGA.', 'MAYBE IT IS TIME I STAYED.', 2],
          ['BETUL.', 'RIGHT.', 0],
          ['DAN SAYA TIDAK MAU.', 'AND I DO NOT WANT TO.', -1]] } },
      { w: { lines: [[D, 'NAMANYA DIA LUPA. YANG DIA INGAT, ORANG ITU DULU KERJA DI DAPUR HOTEL.', 'HE FORGOT THE NAME. ONLY THAT THE MAN WORKED IN A HOTEL KITCHEN.']],
        choices: [
          ['HOTEL PELABUHAN YANG SUDAH TUTUP ITU?', 'THE HARBOR HOTEL THAT CLOSED DOWN?', 1],
          ['MENARIK.', 'INTERESTING.', 1],
          ['SEMAKIN ANEH.', 'STRANGER AND STRANGER.', 0]] },
        c: { lines: [[D, 'SUDAH LARUT. KALAU SAYA DENGAR LAGI, SAYA KABARI, YA.', 'IT IS LATE. IF I HEAR IT AGAIN, I WILL TELL YOU.']],
        choices: [
          ['KABARI SAYA, DIMAS.', 'PLEASE DO.', 2],
          ['IYA.', 'OKAY.', 0],
          ['TIDAK USAH.', 'NO NEED.', -1]] } },
      { w: { lines: [[D, 'KAK, BAGAIMANA KALAU NANTI KITA JAGA BERSAMA? SAYA BAWA SENTER.', 'HOW ABOUT WE KEEP WATCH TOGETHER SOMETIME? I WILL BRING A FLASHLIGHT.']],
        choices: [
          ['SETUJU. SAYA SIAPKAN KOPI.', 'DEAL. I WILL MAKE COFFEE.', 1],
          ['AJAK SINTA JUGA. DIA BERANI.', 'BRING SINTA TOO. SHE IS BRAVE.', 1],
          ['KAMU SAJA SENDIRI.', 'DO IT YOURSELF.', -1]] },
        c: { lines: [[D, 'SAYA PULANG DULU. SEMOGA MALAM INI SEPI.', 'I AM HEADING HOME. HOPE TONIGHT IS QUIET.']],
        choices: [
          ['HATI-HATI, DIMAS.', 'BE CAREFUL.', 2],
          ['SAMA-SAMA.', 'YOU TOO.', 0],
          ['IYA.', 'SURE.', -1]] } },
      { w: { lines: [[D, '(TING... TING...) ...KAK. KAKAK DENGAR ITU?', '(CLINK... CLINK...) ...DID YOU HEAR THAT?']],
        choices: [
          ['DENGAR. DARI BELAKANG.', 'I HEARD IT. FROM OUT BACK.', 1, 'good'],
          ['MUNGKIN SENDOK JATUH.', 'PROBABLY A SPOON FELL.', 0, 'soso'],
          ['SUDAH, PULANG SANA.', 'ENOUGH, GO HOME.', -1, 'bad']] },
        c: { lines: [[D, 'YA SUDAH. SAYA PAMIT.', 'ALRIGHT. GOOD NIGHT.']],
        choices: [
          ['KITA SELIDIKI BERSAMA NANTI, YA.', 'WE WILL INVESTIGATE TOGETHER LATER.', 1, 'good'],
          ['HATI-HATI.', 'TAKE CARE.', 0, 'soso'],
          ['JANGAN BAWA CERITA HANTU LAGI.', 'NO MORE GHOST STORIES.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[D, 'NANTI SAYA DATANG LAGI. SAYA BAWA SENTER, KAKAK BAWA KOPI.', 'I WILL COME BACK. I BRING THE FLASHLIGHT, YOU BRING THE COFFEE.']], end: 'good' },
      soso: { lines: [[D, '...MUNGKIN BENAR, SENDOK JATUH. SELAMAT MALAM, KAK.', '...MAYBE IT WAS A SPOON. GOOD NIGHT.']], end: 'soso' },
      bad: { lines: [[D, 'MAAF SUDAH MENGGANGGU. SAYA TIDAK AKAN CERITA LAGI.', 'SORRY TO BOTHER YOU. I WILL NOT MENTION IT AGAIN.']], end: 'bad' },
    },
  });
  mealIntro(V1, 'ht', [
    [D, 'KAK, MASIH BUKA? SAYA BARU TUTUP BENGKEL. SAYA PESAN {DISH1}.', 'STILL OPEN? I JUST CLOSED THE WORKSHOP. I WILL HAVE {DISH1}.'],
    [D, 'EH, KAK... PERNAH DENGAR SUARA ANEH DARI BELAKANG WARUNG INI?', 'HEY... EVER HEARD STRANGE SOUNDS BEHIND THIS SHOP?']]);

  const V2 = buildRounds('ht', {
    rounds: [
      { w: { lines: [[S, 'JUJUR, SAYA TIDAK PERCAYA HANTU. DI RUMAH SAKIT, YANG MENAKUTKAN ITU TAGIHAN.', 'HONESTLY, I DO NOT BELIEVE IN GHOSTS. AT THE HOSPITAL, THE SCARY THING IS THE BILL.']],
        choices: [
          ['HAHA, BETUL JUGA.', 'HA, FAIR POINT.', 1],
          ['TAPI DIMAS DENGAR SENDIRI.', 'BUT DIMAS HEARD IT HIMSELF.', 1],
          ['SAYA SETUJU DENGAN SINTA.', 'I AGREE WITH SINTA.', 0]] } },
      { w: { lines: [[D, 'LAMPUNYA BARUSAN BERKEDIP, KAN? KALIAN LIHAT?', 'THE LIGHTS JUST FLICKERED, RIGHT? DID YOU SEE?'], [S, 'ITU TEGANGAN TURUN, DIMAS. TIAP MALAM JUGA BEGITU.', 'THAT IS A VOLTAGE DROP. IT HAPPENS EVERY NIGHT.']],
        choices: [
          ['TAPI WAKTUNYA PAS SEKALI.', 'BUT THE TIMING IS SUSPICIOUS.', 1],
          ['SINTA BENAR, LISTRIK DI SINI MEMANG BEGITU.', 'SINTA IS RIGHT, THE POWER HERE IS LIKE THAT.', 1],
          ['SAYA MAU PULANG SAJA.', 'I WANT TO GO HOME.', -1]] },
        c: { lines: [[S, 'KAKAK KELIHATAN TEGANG. MAU SAYA CEK DENYUT NADINYA?', 'YOU LOOK TENSE. WANT ME TO CHECK YOUR PULSE?']],
        choices: [
          ['HAHA, TIDAK USAH. SAYA BAIK.', 'HA, NO NEED. I AM FINE.', 2],
          ['MUNGKIN PERLU.', 'MAYBE I SHOULD.', 1],
          ['SAYA TIDAK TEGANG.', 'I AM NOT TENSE.', -1]] } },
      { w: { lines: [[S, 'DIMAS BILANG KAKAK BELUM PERNAH LIHAT ISI GUDANG BELAKANG. KENAPA?', 'DIMAS SAYS YOU HAVE NEVER LOOKED IN THE BACK SHED. WHY?']],
        choices: [
          ['KUNCINYA HILANG SEJAK SAYA PINDAH KE SINI.', 'THE KEY HAS BEEN MISSING SINCE I MOVED IN.', 1],
          ['TAKUT, JUJUR SAJA.', 'HONESTLY? I WAS SCARED.', 1],
          ['TIDAK PERNAH TERPIKIR.', 'NEVER THOUGHT ABOUT IT.', 0]] },
        c: { lines: [[D, 'MAKANANNYA ENAK. KALAU HANTUNYA DATANG, KITA TAWARI SEPIRING.', 'THE FOOD IS GOOD. IF THE GHOST COMES, WE OFFER IT A PLATE.']],
        choices: [
          ['IDE BAGUS.', 'GOOD IDEA.', 2],
          ['HANTU MAKAN JUGA?', 'DO GHOSTS EAT?', 1],
          ['JANGAN BERCANDA.', 'DO NOT JOKE.', -1]] } },
      { w: { lines: [[D, 'KUNCI HILANG? BERARTI ADA ORANG YANG MASIH PEGANG.', 'A MISSING KEY? THEN SOMEONE STILL HAS IT.'], [S, 'ATAU DIBAWA PENGHUNI LAMANYA.', 'OR THE OLD TENANT TOOK IT.']],
        choices: [
          ['PENGHUNI LAMA YANG KERJA DI HOTEL ITU?', 'THE OLD TENANT WHO WORKED AT THE HOTEL?', 1],
          ['MASUK AKAL.', 'THAT MAKES SENSE.', 1],
          ['KALIAN INI DETEKTIF, YA.', 'YOU TWO ARE DETECTIVES NOW.', 0]] },
        c: { lines: [[S, 'ORANG YANG JALAN SENDIRIAN JAM SEGINI BIASANYA BUKAN HANTU. BIASANYA KESEPIAN.', 'PEOPLE WALKING ALONE AT THIS HOUR ARE USUALLY NOT GHOSTS. USUALLY LONELY.']],
        choices: [
          ['KAMU BENAR, SINTA.', 'YOU ARE RIGHT, SINTA.', 2],
          ['ITU SEDIH JUGA.', 'THAT IS SAD TOO.', 1],
          ['ATAU MALING.', 'OR A THIEF.', -1]] } },
      { w: { lines: [[S, 'ADA PASIEN TUA DI RUMAH SAKIT YANG SELALU MAU MENCUCI PIRINGNYA SENDIRI.', 'AN OLD PATIENT AT THE HOSPITAL ALWAYS INSISTS ON WASHING HIS OWN PLATE.'], [S, 'KATANYA TANGANNYA GATAL KALAU TIDAK MENCUCI.', 'HE SAYS HIS HANDS ITCH IF HE DOES NOT WASH SOMETHING.']],
        choices: [
          ['SEPERTI BUNYI PIRING DI BELAKANG.', 'LIKE THE PLATE SOUNDS OUT BACK.', 1],
          ['KEBIASAAN MEMANG SUSAH HILANG.', 'HABITS DIE HARD.', 1],
          ['ANEH.', 'WEIRD.', 0]] },
        c: { lines: [[D, '(TING...) ITU! KALIAN DENGAR?', '(CLINK...) THERE! DID YOU HEAR?']],
        choices: [
          ['DENGAR! AYO LIHAT.', 'I HEARD! LET US LOOK.', 2],
          ['MUNGKIN DARI DAPUR SEBELAH.', 'MAYBE FROM NEXT DOOR.', 0],
          ['SAYA TIDAK DENGAR APA-APA.', 'I HEARD NOTHING.', -1]] } },
      { w: { lines: [[D, '(TING... TING...) ITU DIA! DARI BELAKANG!', '(CLINK... CLINK...) THAT IS IT! FROM OUT BACK!'], [S, 'SSST. JANGAN BERISIK. KITA INTIP PELAN-PELAN.', 'SHH. QUIET. WE PEEK SLOWLY.']],
        choices: [
          ['SAYA DI DEPAN. KALIAN DI BELAKANG SAYA.', 'I WILL GO FIRST. STAY BEHIND ME.', 1],
          ['NYALAKAN SENTERNYA, DIMAS.', 'TURN ON THE FLASHLIGHT, DIMAS.', 1],
          ['KALIAN SAJA YANG INTIP.', 'YOU TWO GO LOOK.', -1]] },
        c: { lines: [[S, 'KITA HABISKAN DULU MAKANANNYA. HANTU BISA MENUNGGU.', 'LET US FINISH EATING. GHOSTS CAN WAIT.']],
        choices: [
          ['SETUJU.', 'AGREED.', 2],
          ['BAIK.', 'OKAY.', 0],
          ['TERSERAH.', 'WHATEVER.', -1]] } },
      { w: { lines: [[D, 'ADA ORANG! KAKEK-KAKEK, SEDANG MENCUCI PIRING DI KERAN BELAKANG!', 'SOMEONE IS THERE! AN OLD MAN, WASHING PLATES AT THE BACK TAP!'], [S, 'DIA LARI! PELAN SEKALI LARINYA...', 'HE IS RUNNING! SO SLOWLY...']],
        choices: [
          ['JANGAN DIKEJAR. NANTI DIA JATUH.', 'DO NOT CHASE HIM. HE MIGHT FALL.', 1],
          ['PAK! TUNGGU! KAMI TIDAK MARAH!', 'SIR! WAIT! WE ARE NOT ANGRY!', 1],
          ['TANGKAP DIA!', 'CATCH HIM!', -1]] },
        c: { lines: [[D, 'TADI ADA BAYANGAN LEWAT, TAPI SUDAH HILANG.', 'A SHADOW WENT BY, BUT IT IS GONE.']],
        choices: [
          ['KITA TUNGGU DIA KEMBALI.', 'WE WILL WAIT FOR HIM TO RETURN.', 2],
          ['SUDAHLAH.', 'FORGET IT.', 0],
          ['PASTI MALING.', 'DEFINITELY A THIEF.', -1]] } },
      { w: { lines: [[S, 'DIA MENINGGALKAN INI. PIRING KAKAK, SUDAH BERSIH DAN TERSUSUN RAPI.', 'HE LEFT THESE. YOUR PLATES, WASHED AND NEATLY STACKED.']],
        choices: [
          ['DIA MENCUCI PIRING SAYA SELAMA INI...', 'HE HAS BEEN WASHING MY PLATES ALL THIS TIME...', 1, 'good'],
          ['ANEH, TAPI TIDAK BERBAHAYA.', 'STRANGE, BUT HARMLESS.', 0, 'soso'],
          ['BESOK SAYA PASANG GEMBOK.', 'TOMORROW I AM PUTTING ON A LOCK.', -1, 'bad']] },
        c: { lines: [[D, 'SUDAH LARUT. KITA PULANG, KAK.', 'IT IS LATE. WE ARE HEADING HOME.']],
        choices: [
          ['TERIMA KASIH SUDAH MENEMANI.', 'THANKS FOR KEEPING ME COMPANY.', 1, 'good'],
          ['HATI-HATI.', 'TAKE CARE.', 0, 'soso'],
          ['JANGAN DATANG MALAM-MALAM LAGI.', 'DO NOT COME AT NIGHT AGAIN.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[S, 'BESOK MALAM, TINGGALKAN SEPIRING MAKANAN DI KERAN BELAKANG. SIAPA TAHU DIA KEMBALI.', 'TOMORROW NIGHT, LEAVE A PLATE BY THE BACK TAP. MAYBE HE WILL COME BACK.'], [D, 'DAN JANGAN LUPA KOPINYA.', 'AND DO NOT FORGET THE COFFEE.']], end: 'good' },
      soso: { lines: [[D, 'YA SUDAH. YANG PENTING BUKAN HANTU. SELAMAT MALAM.', 'OKAY. AT LEAST IT IS NOT A GHOST. GOOD NIGHT.']], end: 'soso' },
      bad: { lines: [[S, '...KASIHAN DIA, KAK. TAPI ITU KEPUTUSAN KAKAK.', '...I FEEL FOR HIM. BUT IT IS YOUR CALL.']], end: 'bad' },
    },
  });
  mealIntro(V2, 'ht', [
    [D, 'KAK, KAMI DATANG SESUAI JANJI. SAYA BAWA SENTER, SINTA BAWA KEBERANIAN.', 'WE CAME AS PROMISED. I BROUGHT A FLASHLIGHT, SINTA BROUGHT THE COURAGE.'],
    [S, 'SAYA BARU SELESAI SHIFT MALAM. SAYA PESAN {DISH2}. DIMAS, KAMU {DISH1}, KAN?', 'I JUST FINISHED A NIGHT SHIFT. {DISH2} FOR ME. DIMAS, YOU WANTED {DISH1}?'],
    [D, 'IYA. MAKAN DULU, BARU BERBURU HANTU.', 'YES. EAT FIRST, THEN GHOST HUNTING.']]);

  const V3 = buildRounds('ht', {
    rounds: [
      { w: { lines: [[A, 'DULU SAYA TUKANG CUCI PIRING DI HOTEL PELABUHAN. TIGA PULUH TAHUN.', 'I WAS A DISHWASHER AT THE HARBOR HOTEL. THIRTY YEARS.']],
        choices: [
          ['HOTEL PELABUHAN YANG SUDAH TUTUP ITU?', 'THE HARBOR HOTEL THAT CLOSED?', 1],
          ['TIGA PULUH TAHUN? LAMA SEKALI.', 'THIRTY YEARS? THAT IS LONG.', 1],
          ['KENAPA MASUK DIAM-DIAM, PAK?', 'WHY SNEAK IN, SIR?', 0]] } },
      { w: { lines: [[A, 'KEPALA DAPURNYA, BENNY, PERNAH MEMASAKKAN SAYA NASI GORENG. SATU-SATUNYA ORANG YANG PERNAH.', 'THE HEAD CHEF, BENNY, ONCE MADE ME FRIED RICE. THE ONLY PERSON WHO EVER DID.']],
        choices: [
          ['PASTI ITU KENANGAN YANG BERHARGA.', 'THAT MUST BE A PRECIOUS MEMORY.', 1],
          ['KEPALA DAPUR YANG BAIK.', 'A KIND HEAD CHEF.', 1],
          ['CUMA NASI GORENG?', 'JUST FRIED RICE?', 0]] },
        c: { lines: [[A, 'MAAF, KAK. SAYA TIDAK BERMAKSUD MENCURI. SAYA CUMA MENCUCI.', 'I AM SORRY. I NEVER MEANT TO STEAL. I ONLY WASHED.']],
        choices: [
          ['SAYA TAHU, PAK. SAYA TIDAK MARAH.', 'I KNOW, SIR. I AM NOT ANGRY.', 2],
          ['TAPI KENAPA, PAK?', 'BUT WHY?', 1],
          ['TETAP SAJA MASUK TANPA IZIN.', 'STILL, YOU CAME IN WITHOUT ASKING.', -1]] } },
      { w: { lines: [[A, 'SETELAH HOTEL TUTUP, SAYA TIDAK PUNYA TEMPAT. GUDANG BELAKANG INI DULU RUMAH SAYA.', 'AFTER THE HOTEL CLOSED, I HAD NOWHERE TO GO. THIS BACK SHED WAS MY HOME.']],
        choices: [
          ['JADI BAPAK PENGHUNI LAMANYA.', 'SO YOU WERE THE OLD TENANT.', 1],
          ['BERAPA LAMA, PAK?', 'FOR HOW LONG?', 1],
          ['PANTAS KUNCINYA HILANG.', 'THAT EXPLAINS THE MISSING KEY.', 0]] },
        c: { lines: [[A, 'MAKANANNYA... HANGAT. SUDAH LAMA SAYA TIDAK MAKAN DI MEJA.', 'THE FOOD... IT IS WARM. IT HAS BEEN SO LONG SINCE I ATE AT A TABLE.']],
        choices: [
          ['MAKAN PELAN-PELAN, PAK.', 'TAKE YOUR TIME, SIR.', 2],
          ['NIKMATI, PAK.', 'ENJOY IT.', 1],
          ['SEKARANG BAPAK MAKAN DI MANA?', 'WHERE DO YOU EAT NOW?', 0]] } },
      { w: { lines: [[A, 'SEPULUH TAHUN. LALU SAYA PINDAH KE RUMAH KEPONAKAN. TAPI KUNCINYA TIDAK PERNAH SAYA KEMBALIKAN.', 'TEN YEARS. THEN I MOVED IN WITH MY NEPHEW. BUT I NEVER GAVE BACK THE KEY.']],
        choices: [
          ['KENAPA KEMBALI KE SINI, PAK?', 'WHY COME BACK HERE?', 1],
          ['KEPONAKANNYA BAIK?', 'IS YOUR NEPHEW KIND?', 1],
          ['KUNCINYA HARUS DIKEMBALIKAN, PAK.', 'YOU SHOULD RETURN THE KEY.', 0]] },
        c: { lines: [[A, 'DI RUMAH KEPONAKAN, SAYA TIDAK BOLEH MENCUCI APA-APA. KATANYA SAYA SUDAH TUA.', 'AT MY NEPHEW\'S HOUSE I AM NOT ALLOWED TO WASH ANYTHING. THEY SAY I AM TOO OLD.']],
        choices: [
          ['TAPI BAPAK RINDU BEKERJA.', 'BUT YOU MISS WORKING.', 2],
          ['DIA PASTI SAYANG BAPAK.', 'HE MUST CARE ABOUT YOU.', 2],
          ['BETUL JUGA KATANYA.', 'HE HAS A POINT.', -1]] } },
      { w: { lines: [[A, 'TANGAN SAYA INI SUDAH BIASA BEKERJA. KALAU DIAM, RASANYA SAYA HILANG.', 'THESE HANDS ARE USED TO WORK. WHEN THEY ARE STILL, I FEEL LIKE I DISAPPEAR.']],
        choices: [
          ['SAYA MENGERTI, PAK.', 'I UNDERSTAND.', 1],
          ['PIRING SAYA TIDAK PERNAH SEBERSIH ITU.', 'MY PLATES HAVE NEVER BEEN THAT CLEAN.', 1],
          ['TAPI BAPAK PERLU ISTIRAHAT.', 'BUT YOU NEED REST.', 0]] },
        c: { lines: [[A, 'SAYA KIRA KAKAK AKAN LAPOR POLISI.', 'I THOUGHT YOU WOULD CALL THE POLICE.']],
        choices: [
          ['TIDAK, PAK. TIDAK SAMA SEKALI.', 'NO. NOT AT ALL.', 2],
          ['SEMPAT TERPIKIR.', 'IT CROSSED MY MIND.', 0],
          ['MASIH BISA.', 'I STILL COULD.', -1]] } },
      { w: { lines: [[A, 'BENNY DULU SELALU BILANG: ASEP, PIRING BERSIH ITU SETENGAH DARI MASAKAN ENAK.', 'BENNY USED TO SAY: ASEP, A CLEAN PLATE IS HALF OF A GOOD MEAL.']],
        choices: [
          ['DIA BENAR.', 'HE WAS RIGHT.', 1],
          ['KATA-KATA YANG BAGUS.', 'WISE WORDS.', 1],
          ['YA, MUNGKIN.', 'MAYBE.', 0]] },
        c: { lines: [[A, 'SAYA KEMBALIKAN KUNCINYA, KAK. INI.', 'I AM RETURNING THE KEY. HERE.']],
        choices: [
          ['SIMPAN SAJA, PAK.', 'KEEP IT, SIR.', 2],
          ['TERIMA KASIH, PAK.', 'THANK YOU.', 1],
          ['AKHIRNYA.', 'FINALLY.', -1]] } },
      { w: { lines: [[A, 'SATU LAGI. NASI GORENG BENNY ITU... SAYA HAFAL RESEPNYA. SAYA MAU KAKAK YANG MENYIMPANNYA.', 'ONE MORE THING. BENNY\'S FRIED RICE... I KNOW IT BY HEART. I WANT YOU TO HAVE IT.']],
        choices: [
          ['SAYA AKAN MENJAGANYA, PAK.', 'I WILL TAKE GOOD CARE OF IT.', 1],
          ['BAPAK YAKIN?', 'ARE YOU SURE?', 1],
          ['RESEP APA ITU?', 'WHAT RECIPE IS IT?', 0]] },
        c: { lines: [[A, 'SUDAH, KAK. SAYA TIDAK MAU MEREPOTKAN LAGI.', 'THAT IS ALL. I DO NOT WANT TO TROUBLE YOU ANY MORE.']],
        choices: [
          ['BAPAK TIDAK MEREPOTKAN.', 'YOU ARE NO TROUBLE.', 2],
          ['BAIK, PAK.', 'OKAY.', 0],
          ['TERIMA KASIH SUDAH JUJUR.', 'THANKS FOR BEING HONEST.', 0]] } },
      { w: { lines: [[A, 'KAK... BOLEH SAYA SESEKALI MAMPIR? TIDAK USAH DIBAYAR. SAYA CUMA MAU MENCUCI PIRING.', 'MAY I DROP BY NOW AND THEN? NO PAY NEEDED. I JUST WANT TO WASH DISHES.']],
        choices: [
          ['KUNCINYA SIMPAN SAJA, PAK. PINTU BELAKANG SELALU TERBUKA.', 'KEEP THE KEY. THE BACK DOOR IS ALWAYS OPEN.', 1, 'good'],
          ['BOLEH, PAK, KALAU SAYA ADA.', 'SURE, WHEN I AM HERE.', 0, 'soso'],
          ['MAAF, PAK. TIDAK BISA.', 'SORRY. I CANNOT ALLOW THAT.', -1, 'bad']] },
        c: { lines: [[A, 'SAYA PAMIT, KAK. MAAF SUDAH MENAKUTI JALAN INI.', 'I WILL GO. SORRY FOR SCARING THE WHOLE STREET.']],
        choices: [
          ['MAMPIR LAGI, PAK. KAPAN SAJA.', 'COME BACK ANYTIME.', 1, 'good'],
          ['HATI-HATI, PAK.', 'TAKE CARE.', 0, 'soso'],
          ['JANGAN DIULANGI, PAK.', 'DO NOT DO IT AGAIN.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[A, 'TERIMA KASIH, KAK. INI RESEPNYA: {GIFT}. MASAKLAH UNTUK ORANG YANG LAPAR.', 'THANK YOU. HERE IS THE RECIPE: {GIFT}. COOK IT FOR HUNGRY PEOPLE.'], [A, 'DAN BILANG KE DIMAS, HANTUNYA SUDAH PENSIUN.', 'AND TELL DIMAS THE GHOST HAS RETIRED.']], end: 'good' },
      soso: { lines: [[A, 'INI RESEPNYA, {GIFT}. TERIMA KASIH SUDAH MENDENGARKAN ORANG TUA.', 'HERE IS THE RECIPE: {GIFT}. THANK YOU FOR LISTENING TO AN OLD MAN.']], end: 'soso' },
      bad: { lines: [[A, '...SAYA MENGERTI. SAYA TIDAK AKAN DATANG LAGI.', '...I UNDERSTAND. I WILL NOT COME AGAIN.']], end: 'bad' },
    },
  });
  mealIntro(V3, 'ht', [
    [A, 'PERMISI... MAAF. SAYA YANG SETIAP MALAM ADA DI BELAKANG.', 'EXCUSE ME... SORRY. I AM THE ONE WHO COMES OUT BACK EVERY NIGHT.'],
    [A, 'NAMA SAYA ASEP. TERIMA KASIH UNTUK MAKANAN YANG KAKAK TINGGALKAN.', 'MY NAME IS ASEP. THANK YOU FOR THE FOOD YOU LEFT OUT.'],
    [A, 'HARI INI SAYA MAU MAKAN DI DEPAN. DAN BAYAR. {DISH1}, KALAU BOLEH.', 'TODAY I WANT TO EAT AT THE FRONT. AND PAY. {DISH1}, IF I MAY.']]);

  EVENT_DEFS.hantu = mealSerialDef({
    key: 'ht', prio: 4.6, window: [1250, 1400], chance: 0.6, fromDay: 16,
    vars: api => { const g = giftRecipe(api, GIFTS) || GIFTS[0]; return { GIFT: api.dishName(g) }; },
    onGood(stage, api) {
      if (stage !== 2) return null;
      const g = giftRecipe(api, GIFTS);
      if (g) { api.learn(g); return 'RESEP BARU: ' + RECIPES[g].name; }
      api.gift(50000); return 'PAK ASEP MENINGGALKAN 50 LM DI LACI';
    },
    // Malam kedua: lampu warung sesekali berkedip.
    drawWorld(g, off, ev, api, stage) {
      if (stage !== 1 || ev.phase === 'pending') return;
      const t = api.time(), blink = Math.sin(t * 11) > 0.96 || Math.sin(t * 2.3 + 1) > 0.992;
      g.globalAlpha = blink ? 0.42 : 0.1; g.fillStyle = '#0b0a14'; g.fillRect(off, 0, 640, 360); g.globalAlpha = 1;
    },
    visits: [
      { talk: V1, cast: [DIMAS_LOOK], names: [['DIMAS - MONTIR', 'DIMAS - MECHANIC']], arrive: 'DIMAS MAMPIR LARUT MALAM', order: 'DIMAS PESAN MAKAN',
        goodTag: 'DIMAS AKAN DATANG LAGI UNTUK BERJAGA', sosoTag: 'DIMAS PULANG', badTag: 'CERITA HANTU WARUNG SENJA TAMAT' },
      { talk: V2, cast: [DIMAS_LOOK, SINTA_LOOK], names: [['DIMAS - MONTIR', 'DIMAS - MECHANIC'], ['SINTA - PERAWAT', 'SINTA - NURSE']], arrive: 'DIMAS DAN SINTA DATANG BERJAGA', order: 'DIMAS DAN SINTA PESAN MAKAN',
        goodTag: 'MISTERI HANTU BELUM SELESAI...', sosoTag: 'DIMAS DAN SINTA PULANG', badTag: 'CERITA HANTU WARUNG SENJA TAMAT' },
      { talk: V3, cast: [ASEP], names: [['PAK ASEP', 'MR. ASEP']], arrive: 'SEORANG KAKEK MASUK DARI PINTU BELAKANG', order: 'PAK ASEP PESAN MAKAN',
        goodTag: 'PAK ASEP PULANG', sosoTag: 'PAK ASEP PULANG', badTag: 'PAK ASEP PERGI DAN TIDAK KEMBALI' },
    ],
  });
}

// ======================= TARUHAN DUA SAHABAT (BERSAMBUNG) =======================
{
  const L = 0, K = 1;
  const LIEM = { seed: 990051, skin: 0, hairColor: 4, hair: 1, clothes: 1, clothColor: 5, eyes: 1, nose: 0, mouth: 0, face: 0, extra: 4, scarf: 5 };
  const KOMAR = { seed: 990052, skin: 4, hairColor: 4, hair: 10, clothes: 5, clothColor: 1, eyes: 3, nose: 2, mouth: 2, face: 2, extra: 5, scarf: 1 };

  const V1 = buildRounds('tb', {
    rounds: [
      { w: { lines: [[L, 'KAMI SUDAH BERTEMAN ENAM PULUH TAHUN. DAN SELAMA ITU KAMI TERUS BERTARUH.', 'WE HAVE BEEN FRIENDS FOR SIXTY YEARS. AND BETTING THE WHOLE TIME.']],
        choices: [
          ['ENAM PULUH TAHUN? HEBAT.', 'SIXTY YEARS? AMAZING.', 1],
          ['SIAPA YANG LEBIH SERING MENANG?', 'WHO WINS MORE?', 1],
          ['TARUHAN APA SAJA?', 'BETTING ON WHAT?', 0]] } },
      { w: { lines: [[K, 'SAYA. SERATUS DUA BELAS KALI.', 'ME. ONE HUNDRED AND TWELVE TIMES.'], [L, 'BOHONG. KAMU MENGHITUNG KEKALAHANMU SEBAGAI MENANG.', 'LIES. YOU COUNT YOUR LOSSES AS WINS.']],
        choices: [
          ['HAHA, SIAPA YANG BENAR?', 'HA, WHO IS RIGHT?', 1],
          ['KALIAN PUNYA CATATANNYA?', 'DO YOU KEEP A RECORD?', 1],
          ['SAYA TIDAK MAU IKUT CAMPUR.', 'I AM STAYING OUT OF THIS.', 0]] },
        c: { lines: [[L, 'MAAF, KAMI BERISIK. ORANG TUA KALAU BERTEMU MEMANG BEGINI.', 'SORRY, WE ARE NOISY. OLD MEN ARE LIKE THIS.']],
        choices: [
          ['SAYA SUKA KERAMAIANNYA.', 'I ENJOY THE NOISE.', 2],
          ['TIDAK APA.', 'IT IS FINE.', 0],
          ['AGAK BERISIK MEMANG.', 'IT IS A BIT LOUD.', -1]] } },
      { w: { lines: [[K, 'NAH, KITA MULAI. SAYA RASA... ADA SEREH DI SINI.', 'NOW, LET US BEGIN. I TASTE... LEMONGRASS IN HERE.'], [L, 'SEREH? LIDAHMU SUDAH PENSIUN, KOMAR. INI JAHE.', 'LEMONGRASS? YOUR TONGUE RETIRED, KOMAR. THIS IS GINGER.']],
        choices: [
          ['DUA-DUANYA SALAH, HEHE.', 'YOU ARE BOTH WRONG, HEHE.', 1],
          ['OPA LIEM LEBIH DEKAT.', 'MR. LIEM IS CLOSER.', 1],
          ['RAHASIA DAPUR, PAK.', 'KITCHEN SECRET, SIRS.', 0]] },
        c: { lines: [[K, 'KOK DIAM SAJA, KAK? TAKUT RAHASIANYA KETAHUAN?', 'WHY SO QUIET? AFRAID WE WILL FIND OUT?']],
        choices: [
          ['SAYA MENIKMATI TONTONANNYA.', 'I AM ENJOYING THE SHOW.', 2],
          ['SEDIKIT.', 'A LITTLE.', 1],
          ['SAYA SIBUK.', 'I AM BUSY.', -1]] } },
      { w: { lines: [[L, 'KAK, KAMU JURINYA. TAPI JANGAN KASIH TAHU SEKARANG. BIAR DIA PENASARAN.', 'YOU ARE THE JUDGE. BUT DO NOT TELL NOW. LET HIM WONDER.']],
        choices: [
          ['BAIK, SAYA SIMPAN DULU.', 'ALRIGHT, I WILL KEEP IT.', 1],
          ['PETUNJUK KECIL: WARNANYA HIJAU.', 'A SMALL HINT: IT IS GREEN.', 1],
          ['SAYA JURI YANG ADIL, YA.', 'I AM A FAIR JUDGE.', 0]] },
        c: { lines: [[K, 'MAKANANNYA ENAK. SAYANG KALAU DIBUAT TARUHAN.', 'THE FOOD IS GOOD. SHAME TO TURN IT INTO A BET.']],
        choices: [
          ['MAKAN SAJA DULU, PAK.', 'JUST EAT FIRST.', 2],
          ['TARUHAN KAN TRADISI.', 'BETTING IS TRADITION.', 1],
          ['YA SUDAH, TIDAK USAH.', 'THEN DO NOT.', -1]] } },
      { w: { lines: [[K, 'HIJAU? DAUN JERUK!', 'GREEN? LIME LEAF!'], [L, 'DAUN SALAM! PASTI DAUN SALAM!', 'BAY LEAF! IT HAS TO BE BAY LEAF!']],
        choices: [
          ['MASIH BELUM, BAPAK-BAPAK.', 'NOT YET, GENTLEMEN.', 1],
          ['SALAH SATU DARI KALIAN HAMPIR BENAR.', 'ONE OF YOU IS CLOSE.', 1],
          ['MENYERAH SAJA.', 'JUST GIVE UP.', -1]] },
        c: { lines: [[L, 'KITA DULU SATU SEKOLAH. DIA SELALU MENYONTEK SAYA.', 'WE WENT TO SCHOOL TOGETHER. HE ALWAYS COPIED ME.']],
        choices: [
          ['HAHA, BENAR, PAK KOMAR?', 'HA, IS THAT TRUE?', 2],
          ['TEMAN LAMA MEMANG BEGITU.', 'OLD FRIENDS ARE LIKE THAT.', 1],
          ['DUA-DUANYA SAMA SAJA.', 'YOU ARE BOTH THE SAME.', -1]] } },
      { w: { lines: [[L, 'KOMAR DULU MAU JADI KOKI, LHO. TAPI DIA TAKUT MINYAK PANAS.', 'KOMAR WANTED TO BE A COOK, YOU KNOW. BUT HE FEARS HOT OIL.'], [K, 'DAN LIEM MAU JADI PENYANYI. TAPI SUARANYA SEPERTI PINTU KARATAN.', 'AND LIEM WANTED TO SING. BUT HE SOUNDS LIKE A RUSTY DOOR.']],
        choices: [
          ['KALIAN SALING KENAL SEKALI.', 'YOU REALLY KNOW EACH OTHER.', 1],
          ['MASIH ADA WAKTU UNTUK MENCOBA.', 'STILL TIME TO TRY.', 1],
          ['HAHA, KASIHAN.', 'HA, POOR YOU.', 0]] },
        c: { lines: [[K, 'KAMI SERING BERTENGKAR, TAPI JANGAN KHAWATIR. BESOK JUGA BAIKAN.', 'WE ARGUE A LOT, BUT DO NOT WORRY. WE MAKE UP BY TOMORROW.']],
        choices: [
          ['ITU PERSAHABATAN SEJATI.', 'THAT IS TRUE FRIENDSHIP.', 2],
          ['SYUKURLAH.', 'GOOD.', 1],
          ['SEMOGA.', 'I HOPE SO.', 0]] } },
      { w: { lines: [[L, 'JADI, JURI? SIAPA YANG MENANG HARI INI?', 'SO, JUDGE? WHO WINS TODAY?']],
        choices: [
          ['OPA LIEM LEBIH DEKAT. SATU-NOL.', 'MR. LIEM WAS CLOSER. ONE TO NIL.', 1],
          ['PAK KOMAR LEBIH DEKAT. SATU-NOL.', 'MR. KOMAR WAS CLOSER. ONE TO NIL.', 1],
          ['SERI. DUA-DUANYA SALAH.', 'A DRAW. BOTH WRONG.', 1]] },
        c: { lines: [[K, 'SUDAH SORE. KITA PULANG, LIEM.', 'IT IS LATE. LET US GO, LIEM.']],
        choices: [
          ['LAIN KALI TERUSKAN DI SINI.', 'CONTINUE HERE NEXT TIME.', 2],
          ['HATI-HATI, PAK.', 'TAKE CARE.', 0],
          ['IYA.', 'OKAY.', -1]] } },
      { w: { lines: [[K, 'BAIK. TARUHAN BELUM SELESAI. KAMI AKAN KEMBALI.', 'FINE. THE BET IS NOT OVER. WE WILL BE BACK.']],
        choices: [
          ['SAYA TUNGGU, BAPAK-BAPAK.', 'I WILL BE WAITING.', 1, 'good'],
          ['SILAKAN.', 'SURE.', 0, 'soso'],
          ['JANGAN BIKIN RIBUT LAGI.', 'NO MORE RUCKUS.', -1, 'bad']] },
        c: { lines: [[L, 'TERIMA KASIH, KAK. MAAF SUDAH BERISIK.', 'THANK YOU. SORRY WE WERE LOUD.']],
        choices: [
          ['DATANG LAGI. TARUHANNYA BELUM SELESAI.', 'COME AGAIN. THE BET IS NOT DONE.', 1, 'good'],
          ['SAMA-SAMA.', 'YOU ARE WELCOME.', 0, 'soso'],
          ['IYA.', 'OKAY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[L, 'NANTI RONDE DUA. KOMAR, SIAPKAN DOMPETMU.', 'ROUND TWO NEXT TIME. KOMAR, GET YOUR WALLET READY.'], [K, 'KAMU YANG SIAPKAN, LIEM.', 'YOU GET YOURS READY, LIEM.']], end: 'good' },
      soso: { lines: [[K, 'BAIK. LAIN KALI KITA LANJUTKAN, KALAU SEMPAT.', 'OKAY. WE WILL CONTINUE SOMETIME, IF WE CAN.']], end: 'soso' },
      bad: { lines: [[L, 'MAAF. KAMI TIDAK AKAN DATANG LAGI.', 'SORRY. WE WILL NOT COME AGAIN.']], end: 'bad' },
    },
  });
  mealIntro(V1, 'tb', [
    [L, 'KOMAR, KITA DUDUK SINI. YANG KALAH BAYAR, SEPERTI BIASA.', 'KOMAR, WE SIT HERE. LOSER PAYS, AS USUAL.'],
    [K, 'TARUHAN KALI INI: SIAPA YANG BISA MENEBAK BUMBU RAHASIA WARUNG INI.', 'THIS TIME THE BET IS: WHO CAN GUESS THIS SHOP\'S SECRET SPICE.'],
    [L, 'SAYA PESAN {DISH1}. KOMAR, KAMU {DISH2}.', '{DISH1} FOR ME. KOMAR, YOU HAVE {DISH2}.']]);

  const V2 = buildRounds('tb', {
    rounds: [
      { w: { lines: [[K, 'BUKU INI ISINYA SEMUA TARUHAN KAMI SEJAK TAHUN ENAM PULUHAN.', 'THIS BOOK HAS EVERY BET WE HAVE MADE SINCE THE SIXTIES.']],
        choices: [
          ['BOLEH SAYA LIHAT?', 'MAY I SEE?', 1],
          ['TULISANNYA MASIH BISA DIBACA?', 'IS THE WRITING STILL READABLE?', 1],
          ['BANYAK SEKALI.', 'THAT IS A LOT.', 0]] } },
      { w: { lines: [[L, 'HALAMAN PERTAMA: SIAPA YANG BERANI LOMPAT KE SUNGAI. SAYA MENANG.', 'PAGE ONE: WHO DARED JUMP IN THE RIVER. I WON.'], [K, 'KAMU MENANG KARENA SAYA TERPELESET DULUAN.', 'YOU WON BECAUSE I SLIPPED IN FIRST.']],
        choices: [
          ['HAHA, ITU TETAP DIHITUNG?', 'HA, DOES THAT COUNT?', 1],
          ['KALIAN SUDAH NAKAL SEJAK KECIL.', 'TROUBLEMAKERS SINCE CHILDHOOD.', 1],
          ['BAHAYA ITU.', 'THAT IS DANGEROUS.', 0]] },
        c: { lines: [[K, 'LIEM BATUK TERUS DARI TADI. SAYA SURUH KE DOKTER, DIA TIDAK MAU.', 'LIEM HAS BEEN COUGHING. I TOLD HIM TO SEE A DOCTOR, HE REFUSES.']],
        choices: [
          ['OPA, DENGAR KATA PAK KOMAR.', 'LISTEN TO HIM, SIR.', 2],
          ['MAU SAYA BUATKAN YANG HANGAT?', 'SHALL I MAKE SOMETHING WARM?', 2],
          ['ITU URUSAN MEREKA.', 'THAT IS THEIR BUSINESS.', -1]] } },
      { w: { lines: [[K, 'RONDE DUA. SAYA MENEBAK LEWAT BAU. INI... KEMIRI!', 'ROUND TWO. I GUESS BY SMELL. THIS IS... CANDLENUT!'], [L, 'KEMIRI? KAMU SELALU BILANG KEMIRI. INI KETUMBAR.', 'CANDLENUT? YOU ALWAYS SAY CANDLENUT. THIS IS CORIANDER.']],
        choices: [
          ['PAK KOMAR BENAR KALI INI!', 'MR. KOMAR GOT IT THIS TIME!', 1],
          ['OPA LIEM YANG BENAR.', 'MR. LIEM IS RIGHT.', 1],
          ['DUA-DUANYA ADA, SEBENARNYA.', 'ACTUALLY, BOTH ARE IN THERE.', 1]] },
        c: { lines: [[L, 'SAYA BAIK-BAIK SAJA. CUMA BATUK ORANG TUA.', 'I AM FINE. JUST AN OLD MAN\'S COUGH.']],
        choices: [
          ['TETAP PERIKSAKAN, OPA.', 'STILL GET IT CHECKED.', 2],
          ['SEMOGA CEPAT SEMBUH.', 'GET WELL SOON.', 1],
          ['OKE.', 'OKAY.', 0]] } },
      { w: { lines: [[L, 'DUA-DUANYA? JADI SERI LAGI?', 'BOTH? SO ANOTHER DRAW?'], [K, 'SERI TIDAK ADA DI BUKU SAYA. SAYA TULIS: KOMAR HAMPIR MENANG.', 'DRAWS ARE NOT IN MY BOOK. I WILL WRITE: KOMAR ALMOST WON.']],
        choices: [
          ['ITU CURANG, PAK.', 'THAT IS CHEATING.', 1],
          ['TULIS SAJA SERI.', 'WRITE A DRAW.', 1],
          ['TERSERAH BAPAK.', 'UP TO YOU.', 0]] },
        c: { lines: [[K, 'KAMU TAHU, KAK, SATU TARUHAN KAMI BELUM PERNAH SELESAI.', 'YOU KNOW, ONE OF OUR BETS HAS NEVER BEEN SETTLED.']],
        choices: [
          ['TARUHAN APA?', 'WHICH BET?', 2],
          ['YANG MANA?', 'WHICH ONE?', 1],
          ['TIDAK PENTING.', 'NOT IMPORTANT.', -1]] } },
      { w: { lines: [[L, 'KOMAR, CERITAKAN SAJA TARUHAN YANG ITU.', 'KOMAR, JUST TELL THEM ABOUT THAT BET.'], [K, 'EMPAT PULUH TAHUN LALU KAMI BERTENGKAR. SIAPA YANG SALAH, BELUM ADA YANG MENGAKU.', 'FORTY YEARS AGO WE FOUGHT. NEITHER OF US HAS ADMITTED FAULT.']],
        choices: [
          ['SOAL APA, PAK?', 'ABOUT WHAT?', 1],
          ['EMPAT PULUH TAHUN? LAMA SEKALI.', 'FORTY YEARS? THAT IS LONG.', 1],
          ['GENGSI ORANG TUA.', 'OLD-MAN PRIDE.', 0]] },
        c: { lines: [[L, 'MAKANANNYA ENAK. BATUK SAYA JADI BERKURANG SEDIKIT.', 'THE FOOD IS GOOD. MY COUGH EASED A LITTLE.']],
        choices: [
          ['SYUKURLAH, OPA.', 'I AM GLAD.', 2],
          ['MAKAN LAGI, OPA.', 'HAVE SOME MORE.', 1],
          ['KEBETULAN SAJA.', 'COINCIDENCE.', 0]] } },
      { w: { lines: [[L, 'SOAL WARUNG. KAMI DULU MAU BUKA WARUNG BERSAMA. LALU BERTENGKAR SOAL NAMA.', 'ABOUT A SHOP. WE WANTED TO OPEN ONE TOGETHER. THEN WE FOUGHT OVER THE NAME.']],
        choices: [
          ['NAMANYA APA, OPA?', 'WHAT WAS THE NAME?', 1],
          ['KARENA NAMA? HAHA.', 'OVER A NAME? HA.', 1],
          ['SAYANG SEKALI.', 'WHAT A SHAME.', 0]] },
        c: { lines: [[K, 'KAMI BERDUA KERAS KEPALA. ITU MASALAHNYA.', 'WE ARE BOTH STUBBORN. THAT IS THE PROBLEM.']],
        choices: [
          ['TAPI KALIAN TETAP BERTEMAN.', 'BUT YOU STAYED FRIENDS.', 2],
          ['KELIHATAN.', 'I CAN TELL.', 1],
          ['MEMANG.', 'INDEED.', -1]] } },
      { w: { lines: [[K, 'SAYA MAU NAMA WARUNG SENJA. LIEM MAU WARUNG FAJAR.', 'I WANTED WARUNG SENJA. LIEM WANTED WARUNG FAJAR.'], [L, 'DAN SEKARANG ADA WARUNG SENJA BETULAN. KOMAR MAKIN SOMBONG.', 'AND NOW THERE IS A REAL WARUNG SENJA. KOMAR IS UNBEARABLE.']],
        choices: [
          ['HAHA! JADI NAMA WARUNG INI MEMBUAT PAK KOMAR MENANG?', 'HA! SO MY SHOP\'S NAME MADE MR. KOMAR WIN?', 1],
          ['DUNIA KECIL SEKALI.', 'SMALL WORLD.', 1],
          ['KEBETULAN SAJA.', 'JUST A COINCIDENCE.', 0]] },
        c: { lines: [[L, 'SUDAH. KITA PULANG, KOMAR. SAYA LELAH.', 'ENOUGH. LET US GO, KOMAR. I AM TIRED.']],
        choices: [
          ['ISTIRAHAT YANG CUKUP, OPA.', 'GET SOME REST.', 2],
          ['HATI-HATI.', 'TAKE CARE.', 0],
          ['IYA.', 'OKAY.', -1]] } },
      { w: { lines: [[K, 'RONDE TERAKHIR NANTI. YANG KALAH HARUS MINTA MAAF DULUAN. SETUJU, LIEM?', 'THE LAST ROUND IS NEXT. THE LOSER APOLOGIZES FIRST. DEAL, LIEM?']],
        choices: [
          ['SAYA JADI SAKSINYA.', 'I WILL BE YOUR WITNESS.', 1, 'good'],
          ['SEMOGA ADIL.', 'MAY IT BE FAIR.', 0, 'soso'],
          ['TARUHAN KALIAN KEKANAK-KANAKAN.', 'YOUR BETS ARE CHILDISH.', -1, 'bad']] },
        c: { lines: [[L, 'KAMI PULANG DULU.', 'WE WILL GO NOW.']],
        choices: [
          ['RONDE TERAKHIR SAYA TUNGGU.', 'I AWAIT THE FINAL ROUND.', 1, 'good'],
          ['HATI-HATI.', 'TAKE CARE.', 0, 'soso'],
          ['IYA.', 'OKAY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[L, 'SETUJU. KAK, SIAPKAN MENU YANG PALING SUSAH DITEBAK.', 'DEAL. MAKE YOUR HARDEST-TO-GUESS DISH NEXT TIME.']], end: 'good' },
      soso: { lines: [[K, 'NANTI KAMI LANJUTKAN, KALAU BATUK LIEM SUDAH REDA.', 'WE WILL CONTINUE WHEN LIEM\'S COUGH CALMS DOWN.']], end: 'soso' },
      bad: { lines: [[L, '...KEKANAK-KANAKAN, YA. AYO PULANG, KOMAR.', '...CHILDISH, HUH. LET US GO, KOMAR.']], end: 'bad' },
    },
  });
  mealIntro(V2, 'tb', [
    [K, 'KAMI KEMBALI! RONDE DUA. SAYA BAWA BUKU CATATAN.', 'WE ARE BACK! ROUND TWO. I BROUGHT A NOTEBOOK.'],
    [L, 'SAYA PESAN {DISH1}. KOMAR, {DISH2}. JANGAN MENYONTEK PESANAN SAYA.', '{DISH1} FOR ME. KOMAR, {DISH2}. DO NOT COPY MY ORDER.']]);

  const V3 = buildRounds('tb', {
    rounds: [
      { w: { lines: [[L, 'KATA DOKTER SAYA SEHAT. CUMA DISURUH KURANGI GORENGAN.', 'THE DOCTOR SAYS I AM FINE. JUST EAT FEWER FRIED SNACKS.']],
        choices: [
          ['SYUKURLAH, OPA!', 'THANK GOODNESS!', 1],
          ['DENGAR, PAK KOMAR?', 'DID YOU HEAR, MR. KOMAR?', 1],
          ['GORENGAN DI SINI ENAK, LHO.', 'THE FRITTERS HERE ARE GOOD THOUGH.', 0]] } },
      { w: { lines: [[K, 'SAYA SENANG. TAPI JANGAN BILANG SIAPA-SIAPA.', 'I AM GLAD. BUT DO NOT TELL ANYONE.'], [L, 'KOMAR MENANGIS DI RUANG TUNGGU, LHO.', 'KOMAR CRIED IN THE WAITING ROOM, YOU KNOW.']],
        choices: [
          ['PAK KOMAR SAYANG OPA, YA.', 'HE REALLY CARES ABOUT YOU.', 1],
          ['HAHA, RAHASIA TERBONGKAR.', 'HA, SECRET IS OUT.', 1],
          ['SAYA PURA-PURA TIDAK DENGAR.', 'I WILL PRETEND I DID NOT HEAR.', 1]] },
        c: { lines: [[K, 'LANGSUNG SAJA. RONDE TERAKHIR.', 'STRAIGHT TO IT. FINAL ROUND.']],
        choices: [
          ['SIAP, PAK.', 'READY.', 2],
          ['BAIK.', 'OKAY.', 0],
          ['CEPAT SAJA, YA.', 'MAKE IT QUICK.', -1]] } },
      { w: { lines: [[K, 'TEBAKAN SAYA: ADA LENGKUAS DI MASAKAN INI.', 'MY GUESS: GALANGAL IS IN THIS DISH.'], [L, 'TEBAKAN SAYA: GULA MERAH. SEDIKIT SEKALI, TAPI ADA.', 'MY GUESS: PALM SUGAR. JUST A TOUCH, BUT IT IS THERE.']],
        choices: [
          ['HMM... SAYA PIKIR DULU.', 'HMM... LET ME THINK.', 1],
          ['DUA TEBAKAN YANG BAGUS.', 'TWO GOOD GUESSES.', 1],
          ['SAYA TIDAK MAU JADI JURI LAGI.', 'I DO NOT WANT TO JUDGE ANYMORE.', -1]] },
        c: { lines: [[L, 'KAK, KENAPA DIAM? TARUHAN INI PENTING.', 'WHY SO QUIET? THIS BET MATTERS.']],
        choices: [
          ['SAYA TAHU, OPA. SAYA SERIUS.', 'I KNOW. I AM TAKING IT SERIOUSLY.', 2],
          ['MAAF, OPA.', 'SORRY.', 1],
          ['BIASA SAJA.', 'IT IS FINE.', -1]] } },
      { w: { lines: [[L, 'SEBELUM DIUMUMKAN... KOMAR, SEBENARNYA SAYA SUDAH LAMA MAU MINTA MAAF.', 'BEFORE THE ANSWER... KOMAR, I HAVE WANTED TO APOLOGIZE FOR A LONG TIME.'], [K, 'HAH? JANGAN DULU! NANTI TARUHANNYA TIDAK SAH!', 'WHAT? NOT YET! THE BET WILL BE VOID!']],
        choices: [
          ['HAHA, BIARKAN OPA BICARA, PAK.', 'HA, LET HIM SPEAK.', 1],
          ['INI LEBIH PENTING DARI TARUHAN.', 'THIS MATTERS MORE THAN THE BET.', 1],
          ['ATURAN TETAP ATURAN.', 'RULES ARE RULES.', -1]] },
        c: { lines: [[K, 'SAYA BAHKAN SUDAH TIDAK INGAT KENAPA KAMI BERTENGKAR. CUMA INGAT GENGSINYA.', 'I DO NOT EVEN REMEMBER WHY WE FOUGHT. ONLY THE PRIDE.']],
        choices: [
          ['BERARTI SUDAH WAKTUNYA BERDAMAI.', 'THEN IT IS TIME TO MAKE PEACE.', 2],
          ['SERING BEGITU.', 'IT OFTEN GOES THAT WAY.', 1],
          ['GENGSI ITU BERAT.', 'PRIDE IS HEAVY.', 0]] } },
      { w: { lines: [[L, 'WARUNG FAJAR ITU NAMA YANG JELEK. WARUNG SENJA LEBIH BAGUS. KAMU BENAR, KOMAR.', 'WARUNG FAJAR WAS A BAD NAME. WARUNG SENJA IS BETTER. YOU WERE RIGHT, KOMAR.'], [K, '...EMPAT PULUH TAHUN SAYA MENUNGGU KALIMAT ITU.', '...FORTY YEARS I WAITED FOR THOSE WORDS.']],
        choices: [
          ['AKHIRNYA.', 'FINALLY.', 1],
          ['ITU BERANI SEKALI, OPA.', 'THAT TOOK COURAGE.', 1],
          ['JADI SIAPA YANG MENANG?', 'SO WHO WON?', 0]] },
        c: { lines: [[L, 'SAYA RASA TARUHAN KAMI SUDAH TERLALU LAMA.', 'I THINK OUR BET HAS GONE ON TOO LONG.']],
        choices: [
          ['MUNGKIN SUDAH WAKTUNYA SELESAI.', 'MAYBE IT IS TIME TO END IT.', 2],
          ['TERSERAH BAPAK-BAPAK.', 'UP TO YOU BOTH.', 0],
          ['MEMANG.', 'INDEED.', -1]] } },
      { w: { lines: [[K, 'SAYA JUGA MINTA MAAF, LIEM. SAYA YANG KERAS KEPALA.', 'I AM SORRY TOO, LIEM. I WAS THE STUBBORN ONE.']],
        choices: [
          ['DUA-DUANYA MENANG HARI INI.', 'YOU BOTH WON TODAY.', 1],
          ['SAYA HAMPIR MENANGIS.', 'I AM ALMOST CRYING.', 1],
          ['AKHIRNYA SERI JUGA.', 'A DRAW AFTER ALL.', 1]] },
        c: { lines: [[K, 'KAK, JAWABANNYA APA? LENGKUAS ATAU GULA MERAH?', 'WHAT IS THE ANSWER? GALANGAL OR PALM SUGAR?']],
        choices: [
          ['DUA-DUANYA BENAR.', 'BOTH ARE RIGHT.', 2],
          ['RAHASIA.', 'IT IS A SECRET.', 1],
          ['DUA-DUANYA SALAH.', 'BOTH WRONG.', -1]] } },
      { w: { lines: [[L, 'JURI, JAWABANNYA?', 'JUDGE, THE ANSWER?']],
        choices: [
          ['DUA-DUANYA BENAR. LENGKUAS DAN GULA MERAH.', 'BOTH RIGHT. GALANGAL AND PALM SUGAR.', 1],
          ['RAHASIANYA: MASAK SAMBIL INGAT ORANG YANG MAKAN.', 'THE SECRET: COOK THINKING OF WHO WILL EAT.', 1],
          ['SATU-SATU. SERI.', 'ONE EACH. A DRAW.', 1]] },
        c: { lines: [[K, 'SUDAH SORE. AYO PULANG, LIEM.', 'IT IS LATE. LET US GO HOME, LIEM.']],
        choices: [
          ['DATANG LAGI, YA.', 'COME BACK, OKAY?', 2],
          ['HATI-HATI.', 'TAKE CARE.', 0],
          ['IYA.', 'OKAY.', -1]] } },
      { w: { lines: [[K, 'UANG TARUHAN KAMI SUDAH TERKUMPUL DI KALENG. KAMI MAU KASIH KE JURI KAMI.', 'OUR BET MONEY IS ALL IN A TIN. WE WANT TO GIVE IT TO OUR JUDGE.']],
        choices: [
          ['TERIMA KASIH. SAYA PAKAI UNTUK WARUNG INI.', 'THANK YOU. IT WILL GO INTO THIS SHOP.', 1, 'good'],
          ['TIDAK USAH, PAK... TAPI BAIKLAH.', 'NO NEED... BUT ALRIGHT.', 0, 'soso'],
          ['SAYA TIDAK MAU UANG TARUHAN.', 'I DO NOT WANT BET MONEY.', -1, 'bad']] },
        c: { lines: [[L, 'TERIMA KASIH SUDAH JADI SAKSI, KAK.', 'THANK YOU FOR BEING OUR WITNESS.']],
        choices: [
          ['SAMA-SAMA. DATANG LAGI, YA.', 'ANYTIME. COME BACK SOON.', 1, 'good'],
          ['SAMA-SAMA.', 'YOU ARE WELCOME.', 0, 'soso'],
          ['IYA.', 'OKAY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[L, 'MULAI SEKARANG KAMI MAKAN DI SINI TIAP MINGGU. TANPA TARUHAN.', 'FROM NOW ON WE EAT HERE EVERY WEEK. NO BETS.'], [K, '...MUNGKIN SATU TARUHAN KECIL.', '...MAYBE ONE SMALL BET.']], end: 'good' },
      soso: { lines: [[K, 'AMBIL, KAK. ANGGAP SAJA BAYARAN SAKSI.', 'TAKE IT. CALL IT A WITNESS FEE.']], end: 'soso' },
      bad: { lines: [[L, 'BAIK. KALAU BEGITU UANGNYA KAMI SUMBANGKAN. TERIMA KASIH, KAK.', 'ALRIGHT. THEN WE WILL DONATE IT. THANK YOU.']], end: 'bad' },
    },
  });
  mealIntro(V3, 'tb', [
    [L, 'RONDE TERAKHIR. SAYA SUDAH KE DOKTER, KOMAR. PUAS?', 'FINAL ROUND. I SAW THE DOCTOR, KOMAR. HAPPY?'],
    [K, 'PUAS. SAYA PESAN {DISH2}. LIEM, {DISH1}. KAK, KAMU JURI DAN SAKSINYA.', 'HAPPY. {DISH2} FOR ME. LIEM, {DISH1}. YOU ARE JUDGE AND WITNESS.']]);

  const names = [['OPA LIEM', 'MR. LIEM'], ['PAK KOMAR', 'MR. KOMAR']];
  EVENT_DEFS.taruhan = mealSerialDef({
    key: 'tb', prio: 4.7, window: [840, 1020], chance: 0.45, fromDay: 13,
    onGood(stage, api) { if (stage !== 2) return null; api.gift(60000); return 'DAPAT 60 LM DARI KALENG TARUHAN'; },
    visits: [
      { talk: V1, cast: [LIEM, KOMAR], names, arrive: 'DUA KAKEK BERSAHABAT MAMPIR', order: 'OPA LIEM DAN PAK KOMAR PESAN MAKAN',
        goodTag: 'TARUHAN BERLANJUT LAIN KALI', sosoTag: 'OPA LIEM DAN PAK KOMAR PULANG', badTag: 'OPA LIEM DAN PAK KOMAR TIDAK AKAN DATANG LAGI' },
      { talk: V2, cast: [LIEM, KOMAR], names, arrive: 'OPA LIEM DAN PAK KOMAR KEMBALI', order: 'OPA LIEM DAN PAK KOMAR PESAN MAKAN',
        goodTag: 'RONDE TERAKHIR MENUNGGU', sosoTag: 'OPA LIEM DAN PAK KOMAR PULANG', badTag: 'OPA LIEM DAN PAK KOMAR TIDAK AKAN DATANG LAGI' },
      { talk: V3, cast: [LIEM, KOMAR], names, arrive: 'OPA LIEM DAN PAK KOMAR KEMBALI', order: 'OPA LIEM DAN PAK KOMAR PESAN MAKAN',
        goodTag: 'OPA LIEM DAN PAK KOMAR BERDAMAI', sosoTag: 'OPA LIEM DAN PAK KOMAR BERDAMAI', badTag: 'OPA LIEM DAN PAK KOMAR BERDAMAI' },
    ],
  });
}

// ======================= PERANTAU LINTAS WAKTU (BERSAMBUNG) =======================
{
  const S = 0, T = 1;
  const SEKAR = { seed: 990053, skin: 2, hairColor: 1, hair: 7, clothes: 1, clothColor: 8, eyes: 2, nose: 0, mouth: 0, face: 0, extra: 0, scarf: 8 };
  const TAMA = { seed: 990054, skin: 3, hairColor: 0, hair: 2, clothes: 1, clothColor: 2, eyes: 4, nose: 1, mouth: 0, face: 1, extra: 0, scarf: 2 };
  const GIFTS = ['rawon', 'soto', 'sayurasem', 'opor'];

  const V1 = buildRounds('pr', {
    rounds: [
      { w: { lines: [[S, 'SAYA BARU WISUDA MINGGU LALU. DAPAT KERJA DI IBU KOTA. TAKUT, TAPI SENANG.', 'I GRADUATED LAST WEEK. GOT A JOB IN THE CAPITAL. SCARED, BUT HAPPY.']],
        choices: [
          ['SELAMAT, SEKAR!', 'CONGRATULATIONS, SEKAR!', 1],
          ['KERJA APA?', 'WHAT KIND OF JOB?', 1],
          ['IBU KOTA ITU KERAS, LHO.', 'THE CAPITAL IS TOUGH, YOU KNOW.', 0]] } },
      { w: { lines: [[S, 'DI KANTOR ARSITEK. BUKAN JADI ARSITEKNYA. SAYA YANG MENGGAMBAR ULANG DENAH.', 'AT AN ARCHITECT\'S OFFICE. NOT AS THE ARCHITECT. I REDRAW THE FLOOR PLANS.']],
        choices: [
          ['TETAP KEREN.', 'STILL COOL.', 1],
          ['SEMUA MULAI DARI BAWAH.', 'EVERYONE STARTS SOMEWHERE.', 1],
          ['GAJINYA BESAR?', 'IS THE PAY GOOD?', 0]] },
        c: { lines: [[S, 'SEMUA ORANG BILANG BEGITU. TAPI SAYA HARUS COBA.', 'EVERYONE SAYS THAT. BUT I HAVE TO TRY.']],
        choices: [
          ['BENAR. KAMU PASTI BISA.', 'RIGHT. YOU CAN DO IT.', 2],
          ['NANTI JUGA TERBIASA.', 'YOU WILL GET USED TO IT.', 1],
          ['SEMOGA SAJA.', 'HOPEFULLY.', 0]] } },
      { w: { lines: [[S, 'SAYA SERING MAKAN DI SINI WAKTU SKRIPSI. KAKAK MUNGKIN TIDAK INGAT.', 'I ATE HERE A LOT DURING MY THESIS. YOU MIGHT NOT REMEMBER.']],
        choices: [
          ['YANG SELALU BAWA LAPTOP?', 'THE ONE WITH THE LAPTOP?', 1],
          ['MAAF, SAYA LUPA. TAPI SEKARANG SAYA INGAT.', 'SORRY, I FORGOT. BUT NOW I WILL REMEMBER.', 1],
          ['BANYAK MAHASISWA KE SINI.', 'LOTS OF STUDENTS COME HERE.', 0]] },
        c: { lines: [[S, 'MAKANANNYA... SAYA PASTI KANGEN.', 'THE FOOD... I WILL DEFINITELY MISS IT.']],
        choices: [
          ['NANTI KALAU PULANG, MAMPIR.', 'COME BY WHEN YOU ARE HOME.', 2],
          ['PASTI.', 'SURELY.', 1],
          ['DI SANA JUGA BANYAK MAKANAN.', 'THERE IS PLENTY OF FOOD THERE.', 0]] } },
      { w: { lines: [[S, 'IBU SAYA DI DESA TIDAK TAHU SAYA TAKUT. SAYA BILANG SAYA SIAP.', 'MY MOTHER IN THE VILLAGE DOES NOT KNOW I AM SCARED. I SAID I WAS READY.']],
        choices: [
          ['TAKUT ITU WAJAR.', 'BEING SCARED IS NORMAL.', 1],
          ['IBU PASTI BANGGA.', 'YOUR MOTHER MUST BE PROUD.', 1],
          ['MUNGKIN SEBAIKNYA JUJUR.', 'MAYBE YOU SHOULD BE HONEST.', 0]] },
        c: { lines: [[S, 'SAYA BAWA SATU KOPER SAJA. HIDUP SAYA MUAT DI SATU KOPER.', 'I AM TAKING ONE SUITCASE. MY WHOLE LIFE FITS IN ONE.']],
        choices: [
          ['NANTI ISINYA BERTAMBAH.', 'IT WILL FILL UP OVER TIME.', 2],
          ['RINGKAS.', 'EFFICIENT.', 1],
          ['KOPERNYA BESAR?', 'BIG SUITCASE?', 0]] } },
      { w: { lines: [[S, 'KAK, DULU KAKAK JUGA MERANTAU? BUKA WARUNG DI KOTA ORANG?', 'DID YOU MOVE AWAY TOO? OPEN A SHOP IN SOMEONE ELSE\'S TOWN?']],
        choices: [
          ['IYA. AWALNYA SAYA JUGA TAKUT.', 'YES. I WAS SCARED AT FIRST TOO.', 1],
          ['KOTA INI SEKARANG RUMAH SAYA.', 'THIS TOWN IS HOME NOW.', 1],
          ['RAHASIA.', 'THAT IS A SECRET.', 0]] },
        c: { lines: [[S, 'MAAF SAYA BANYAK BICARA. SAYA GUGUP.', 'SORRY I TALK SO MUCH. I AM NERVOUS.']],
        choices: [
          ['BICARA SAJA. SAYA DENGARKAN.', 'KEEP TALKING. I AM LISTENING.', 2],
          ['WAJAR.', 'THAT IS NATURAL.', 1],
          ['IYA.', 'SURE.', -1]] } },
      { w: { lines: [[S, 'KALAU SAYA GAGAL DI SANA, BAGAIMANA?', 'WHAT IF I FAIL OUT THERE?']],
        choices: [
          ['PULANG SAJA. WARUNG INI MASIH DI SINI.', 'THEN COME HOME. THIS SHOP WILL STILL BE HERE.', 1],
          ['GAGAL ITU GURU.', 'FAILURE IS A TEACHER.', 1],
          ['JANGAN BERPIKIR BEGITU.', 'DO NOT THINK THAT WAY.', 0]] },
        c: { lines: [[S, 'SAYA HARUS PACKING. KERETANYA JAM ENAM PAGI.', 'I HAVE TO PACK. THE TRAIN LEAVES AT SIX.']],
        choices: [
          ['HABISKAN DULU MAKANNYA.', 'FINISH YOUR FOOD FIRST.', 2],
          ['JANGAN SAMPAI KETINGGALAN.', 'DO NOT MISS IT.', 1],
          ['SILAKAN.', 'GO AHEAD.', -1]] } },
      { w: { lines: [[S, 'KAK, BOLEH SAYA FOTO WARUNG INI? BUAT DI KAMAR KOS BARU.', 'MAY I TAKE A PHOTO OF THE SHOP? FOR MY NEW ROOM.']],
        choices: [
          ['FOTO SAJA. SAYA JUGA MAU IKUT.', 'GO AHEAD. I WILL BE IN IT TOO.', 1],
          ['TENTU.', 'OF COURSE.', 1],
          ['JANGAN LAMA-LAMA.', 'MAKE IT QUICK.', -1]] },
        c: { lines: [[S, 'TERIMA KASIH SUDAH MENDENGAR, KAK.', 'THANK YOU FOR LISTENING.']],
        choices: [
          ['KAPAN SAJA, SEKAR.', 'ANYTIME, SEKAR.', 2],
          ['SAMA-SAMA.', 'YOU ARE WELCOME.', 1],
          ['IYA.', 'SURE.', -1]] } },
      { w: { lines: [[S, 'BAIK. SAYA BERANGKAT. DOAKAN, YA, KAK.', 'OKAY. I AM OFF. WISH ME LUCK.']],
        choices: [
          ['SEMOGA LANCAR. KABARI KALAU PULANG.', 'GOOD LUCK. LET ME KNOW WHEN YOU ARE BACK.', 1, 'good'],
          ['HATI-HATI, SEKAR.', 'TAKE CARE, SEKAR.', 0, 'soso'],
          ['YA SUDAH.', 'ALRIGHT.', -1, 'bad']] },
        c: { lines: [[S, 'SAYA PAMIT, KAK.', 'GOODBYE.']],
        choices: [
          ['PULANGLAH KE SINI KAPAN-KAPAN.', 'COME BACK HERE SOMEDAY.', 1, 'good'],
          ['HATI-HATI.', 'TAKE CARE.', 0, 'soso'],
          ['IYA.', 'OKAY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[S, 'KALAU PULANG KAMPUNG, SAYA PASTI MAMPIR. JANJI.', 'WHEN I COME HOME, I WILL STOP BY. PROMISE.']], end: 'good' },
      soso: { lines: [[S, 'TERIMA KASIH, KAK. SAMPAI JUMPA LAGI.', 'THANK YOU. SEE YOU AGAIN.']], end: 'soso' },
      bad: { lines: [[S, '...IYA. SELAMAT TINGGAL, KAK.', '...RIGHT. GOODBYE.']], end: 'bad' },
    },
  });
  mealIntro(V1, 'pr', [
    [S, 'SORE, KAK. SAYA SEKAR. KOS SAYA DI GANG SEBELAH.', 'EVENING. I AM SEKAR. I LIVE IN THE ALLEY NEXT DOOR.'],
    [S, 'BESOK SAYA BERANGKAT MERANTAU. MALAM INI MAKAN TERAKHIR DI SINI. {DISH1}, YA.', 'TOMORROW I LEAVE FOR WORK FAR AWAY. MY LAST MEAL HERE. {DISH1}, PLEASE.']]);

  const V2 = buildRounds('pr', {
    rounds: [
      { w: { lines: [[T, 'SEKAR CERITA SOAL WARUNG INI TERUS. SAYA SAMPAI PENASARAN.', 'SEKAR KEEPS TALKING ABOUT THIS SHOP. I HAD TO SEE IT.']],
        choices: [
          ['SELAMAT UNTUK KALIAN BERDUA!', 'CONGRATULATIONS, BOTH OF YOU!', 1],
          ['SEMOGA TIDAK MENGECEWAKAN.', 'HOPE IT LIVES UP TO IT.', 1],
          ['CERITA APA SAJA?', 'WHAT DID SHE SAY?', 0]] } },
      { w: { lines: [[S, 'FOTO WARUNG INI SAYA TEMPEL DI KAMAR KOS. SETIAP CAPEK, SAYA LIHAT.', 'THE PHOTO OF THIS SHOP IS ON MY WALL. WHENEVER I AM TIRED, I LOOK AT IT.']],
        choices: [
          ['SAYA TERHARU.', 'I AM TOUCHED.', 1],
          ['FOTONYA BAGUS?', 'IS IT A GOOD PHOTO?', 1],
          ['WAH, JADI TERKENAL.', 'WOW, I AM FAMOUS.', 0]] },
        c: { lines: [[T, 'MAAF, KAMI DATANG MENDADAK.', 'SORRY FOR SHOWING UP UNANNOUNCED.']],
        choices: [
          ['TIDAK APA. SENANG LIHAT KALIAN.', 'IT IS FINE. GLAD TO SEE YOU.', 2],
          ['TIDAK APA-APA.', 'NO PROBLEM.', 1],
          ['LAIN KALI KABARI.', 'LET ME KNOW NEXT TIME.', -1]] } },
      { w: { lines: [[S, 'AWALNYA BERAT. SAYA MENANGIS TIAP MALAM SEBULAN PERTAMA.', 'IT WAS HARD AT FIRST. I CRIED EVERY NIGHT THE FIRST MONTH.'], [T, 'LALU DIA KETEMU SAYA. MENANGISNYA BERKURANG.', 'THEN SHE MET ME. LESS CRYING.']],
        choices: [
          ['HAHA, PERCAYA DIRI SEKALI.', 'HA, SO CONFIDENT.', 1],
          ['SYUKURLAH ADA YANG MENEMANI.', 'GLAD SOMEONE WAS THERE.', 1],
          ['MERANTAU MEMANG BERAT.', 'MOVING AWAY IS HARD.', 0]] },
        c: { lines: [[S, 'MAKANANNYA MASIH SAMA ENAKNYA. SYUKURLAH.', 'THE FOOD IS JUST AS GOOD. THANK GOODNESS.']],
        choices: [
          ['SAYA JAGA RASANYA.', 'I KEPT IT THE SAME.', 2],
          ['TERIMA KASIH.', 'THANK YOU.', 1],
          ['SAMA SAJA.', 'SAME AS EVER.', 0]] } },
      { w: { lines: [[T, 'KAMI KETEMU DI KANTOR. SAYA SALAH KIRIM DENAH, DIA YANG MEMPERBAIKI.', 'WE MET AT WORK. I SENT THE WRONG FLOOR PLAN, SHE FIXED IT.']],
        choices: [
          ['AWAL YANG ROMANTIS.', 'A ROMANTIC START.', 1],
          ['SEKAR MEMANG TELITI.', 'SEKAR IS VERY CAREFUL.', 1],
          ['KESALAHAN YANG MENGUNTUNGKAN.', 'A LUCKY MISTAKE.', 1]] },
        c: { lines: [[T, 'SEKAR BILANG KAKAK YANG MEMBUAT DIA BERANI BERANGKAT.', 'SEKAR SAYS YOU GAVE HER THE COURAGE TO LEAVE.']],
        choices: [
          ['DIA SENDIRI YANG BERANI.', 'SHE WAS BRAVE ON HER OWN.', 2],
          ['SAYA CUMA MENDENGARKAN.', 'I ONLY LISTENED.', 2],
          ['OH, BEGITU.', 'OH, REALLY.', 0]] } },
      { w: { lines: [[S, 'KAK, KAMI MAU MINTA TOLONG. BOLEH KAKAK MASAK UNTUK SYUKURAN KECIL KAMI?', 'WE HAVE A FAVOR. COULD YOU COOK FOR OUR SMALL THANKSGIVING GATHERING?']],
        choices: [
          ['DENGAN SENANG HATI.', 'WITH PLEASURE.', 1],
          ['ACARANYA DI MANA?', 'WHERE IS IT?', 1],
          ['SAYA SIBUK SEKALI.', 'I AM VERY BUSY.', -1]] },
        c: { lines: [[S, 'KAMI CUMA SEBENTAR DI SINI. BESOK KE DESA, KETEMU IBU.', 'WE ARE ONLY HERE BRIEFLY. TOMORROW WE VISIT MY MOTHER.']],
        choices: [
          ['SALAM UNTUK IBU.', 'SEND MY REGARDS.', 2],
          ['HATI-HATI DI JALAN.', 'SAFE TRAVELS.', 1],
          ['OKE.', 'OKAY.', 0]] } },
      { w: { lines: [[T, 'CUMA KELUARGA DI DESA. KATA SEKAR, MASAKAN KAKAK RASANYA SEPERTI RUMAH.', 'JUST FAMILY IN THE VILLAGE. SEKAR SAYS YOUR COOKING TASTES LIKE HOME.']],
        choices: [
          ['ITU PUJIAN TERBAIK.', 'THAT IS THE BEST COMPLIMENT.', 1],
          ['SAYA BUATKAN BEKAL UNTUK DIBAWA.', 'I WILL PACK SOMETHING FOR YOU TO BRING.', 1],
          ['NANTI SAYA PIKIRKAN.', 'I WILL THINK ABOUT IT.', 0]] },
        c: { lines: [[T, 'KAK, SEKAR SERING CERITA SOAL KAKAK SEPERTI KAKAKNYA SENDIRI.', 'SEKAR TALKS ABOUT YOU LIKE AN OLDER SIBLING.']],
        choices: [
          ['SAYA SENANG MENDENGARNYA.', 'I AM HAPPY TO HEAR THAT.', 2],
          ['WAH.', 'WOW.', 1],
          ['BERLEBIHAN.', 'SHE EXAGGERATES.', -1]] } },
      { w: { lines: [[S, 'TERIMA KASIH, KAK. TANPA MALAM ITU, MUNGKIN SAYA TIDAK JADI BERANGKAT.', 'THANK YOU. WITHOUT THAT NIGHT, MAYBE I WOULD NOT HAVE LEFT.']],
        choices: [
          ['DAN TIDAK KETEMU TAMA.', 'AND NEVER MET TAMA.', 1],
          ['SAYA IKUT BAHAGIA.', 'I AM SO HAPPY FOR YOU.', 1],
          ['ITU KEPUTUSANMU SENDIRI.', 'THAT WAS YOUR OWN CHOICE.', 0]] },
        c: { lines: [[S, 'SUDAH MALAM. KAMI PAMIT DULU, KAK.', 'IT IS GETTING LATE. WE SHOULD GO.']],
        choices: [
          ['MAMPIR LAGI, YA.', 'COME BY AGAIN.', 2],
          ['HATI-HATI.', 'TAKE CARE.', 0],
          ['IYA.', 'OKAY.', -1]] } },
      { w: { lines: [[T, 'NANTI KALAU KAMI PULANG LAGI, KAMI BAWA KABAR BAIK.', 'NEXT TIME WE COME HOME, WE WILL BRING GOOD NEWS.']],
        choices: [
          ['SAYA TUNGGU KABARNYA.', 'I WILL WAIT FOR IT.', 1, 'good'],
          ['SEMOGA LANCAR PERNIKAHANNYA.', 'HAPPY WEDDING.', 0, 'soso'],
          ['TERSERAH.', 'WHATEVER.', -1, 'bad']] },
        c: { lines: [[S, 'TERIMA KASIH, KAK.', 'THANK YOU.']],
        choices: [
          ['KAPAN-KAPAN PULANG LAGI.', 'COME HOME AGAIN SOMETIME.', 1, 'good'],
          ['SAMA-SAMA.', 'YOU ARE WELCOME.', 0, 'soso'],
          ['IYA.', 'OKAY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[S, 'PASTI, KAK. WARUNG INI SELALU JADI TEMPAT PERTAMA KAMI MAMPIR.', 'DEFINITELY. THIS SHOP WILL ALWAYS BE OUR FIRST STOP.']], end: 'good' },
      soso: { lines: [[T, 'TERIMA KASIH. SAMPAI JUMPA.', 'THANK YOU. SEE YOU.']], end: 'soso' },
      bad: { lines: [[S, '...OH. BAIK, KAK. MAAF MENGGANGGU.', '...OH. OKAY. SORRY TO BOTHER YOU.']], end: 'bad' },
    },
  });
  mealIntro(V2, 'pr', [
    [S, 'KAK! MASIH INGAT SAYA? SEKAR! YANG DULU MERANTAU!', 'REMEMBER ME? SEKAR! THE ONE WHO MOVED AWAY!'],
    [S, 'INI TAMA. KAMI MAU MENIKAH BULAN DEPAN. SAYA PESAN {DISH1}, DIA {DISH2}.', 'THIS IS TAMA. WE ARE GETTING MARRIED NEXT MONTH. {DISH1} FOR ME, {DISH2} FOR HIM.']]);

  const V3 = buildRounds('pr', {
    rounds: [
      { w: { lines: [[S, 'NAMANYA SENJA. TEBAK DARI MANA.', 'HER NAME IS SENJA. GUESS WHERE THAT CAME FROM.']],
        choices: [
          ['...DARI WARUNG INI?', '...FROM THIS SHOP?', 1],
          ['NAMA YANG INDAH.', 'A BEAUTIFUL NAME.', 1],
          ['DARI LANGIT SORE?', 'FROM THE EVENING SKY?', 1]] } },
      { w: { lines: [[T, 'SAYA MAU NAMA LAIN. TAPI SEKAR MENANG. SEPERTI BIASA.', 'I WANTED ANOTHER NAME. BUT SEKAR WON. AS USUAL.']],
        choices: [
          ['KEPUTUSAN YANG TEPAT.', 'THE RIGHT DECISION.', 1],
          ['SAYA TERHARU SEKALI.', 'I AM SO TOUCHED.', 1],
          ['KASIHAN TAMA.', 'POOR TAMA.', 0]] },
        c: { lines: [[S, 'KAKAK KELIHATAN CAPEK. WARUNGNYA RAMAI TERUS, YA?', 'YOU LOOK TIRED. ALWAYS BUSY HERE?']],
        choices: [
          ['CAPEK YANG MENYENANGKAN.', 'A GOOD KIND OF TIRED.', 2],
          ['LUMAYAN.', 'SOMEWHAT.', 1],
          ['BEGITULAH.', 'THAT IS LIFE.', 0]] } },
      { w: { lines: [[S, 'JADI IBU ITU... SEPERTI MERANTAU LAGI. SEMUA BARU, SEMUA MENAKUTKAN.', 'BEING A MOTHER... IS LIKE MOVING AWAY AGAIN. EVERYTHING NEW AND SCARY.']],
        choices: [
          ['DAN KAMU BERANI LAGI.', 'AND YOU ARE BRAVE AGAIN.', 1],
          ['KAMU PASTI IBU YANG HEBAT.', 'YOU MUST BE A GREAT MOTHER.', 1],
          ['PASTI CAPEK.', 'MUST BE EXHAUSTING.', 0]] },
        c: { lines: [[T, 'MAKANANNYA TETAP ENAK. KAKAK TIDAK BERUBAH.', 'THE FOOD IS STILL GREAT. YOU HAVE NOT CHANGED.']],
        choices: [
          ['KALIAN YANG BERUBAH.', 'YOU TWO HAVE.', 2],
          ['TERIMA KASIH.', 'THANK YOU.', 1],
          ['BISA JADI.', 'MAYBE.', 0]] } },
      { w: { lines: [[T, 'KAMI MAU PINDAH KEMBALI KE SINI. SUPAYA SENJA DEKAT DENGAN NENEKNYA.', 'WE WANT TO MOVE BACK HERE. SO SENJA CAN BE NEAR HER GRANDMA.']],
        choices: [
          ['SELAMAT DATANG KEMBALI!', 'WELCOME HOME!', 1],
          ['KEPUTUSAN YANG INDAH.', 'A BEAUTIFUL DECISION.', 1],
          ['BAGAIMANA PEKERJAANNYA?', 'WHAT ABOUT WORK?', 0]] },
        c: { lines: [[S, 'KAK, KAMI TIDAK LAMA. SENJA HARUS MINUM SUSU JAM DELAPAN.', 'WE CANNOT STAY LONG. SENJA FEEDS AT EIGHT.']],
        choices: [
          ['TIDAK APA. SENANG BISA KETEMU.', 'IT IS OKAY. GLAD I SAW YOU.', 2],
          ['MENGERTI.', 'I UNDERSTAND.', 1],
          ['YA SUDAH.', 'ALRIGHT.', -1]] } },
      { w: { lines: [[S, 'SAYA DAPAT KERJA DI KOTA INI. GAJI LEBIH KECIL, TAPI HATI LEBIH TENANG.', 'I FOUND WORK IN THIS TOWN. SMALLER PAY, BUT A CALMER HEART.']],
        choices: [
          ['ITU YANG PALING PENTING.', 'THAT IS WHAT MATTERS MOST.', 1],
          ['KOTA INI BERUNTUNG DAPAT KAMU LAGI.', 'THIS TOWN IS LUCKY TO HAVE YOU BACK.', 1],
          ['SEMOGA CUKUP.', 'HOPE IT IS ENOUGH.', 0]] },
        c: { lines: [[T, 'SEKAR TIDAK BERHENTI BICARA SOAL KAKAK DI PERJALANAN.', 'SEKAR WOULD NOT STOP TALKING ABOUT YOU ON THE WAY.']],
        choices: [
          ['SAYA SENANG.', 'I AM GLAD.', 2],
          ['HAHA.', 'HA.', 1],
          ['BERLEBIHAN.', 'TOO MUCH.', -1]] } },
      { w: { lines: [[S, 'IBU SAYA TITIP RESEP KELUARGA. KATANYA UNTUK ORANG YANG DULU MENJAGA ANAKNYA.', 'MY MOTHER SENT A FAMILY RECIPE. FOR THE ONE WHO LOOKED AFTER HER CHILD, SHE SAID.']],
        choices: [
          ['SAYA TIDAK MENJAGA, CUMA MEMASAK.', 'I DID NOT LOOK AFTER YOU. I JUST COOKED.', 1],
          ['SAMPAIKAN TERIMA KASIH SAYA.', 'PLEASE THANK HER FOR ME.', 1],
          ['RESEP APA?', 'WHAT RECIPE?', 0]] },
        c: { lines: [[S, 'IBU SAYA MAU KETEMU KAKAK KAPAN-KAPAN.', 'MY MOTHER WANTS TO MEET YOU SOMEDAY.']],
        choices: [
          ['SAYA JUGA MAU.', 'I WOULD LIKE THAT.', 2],
          ['BOLEH.', 'SURE.', 1],
          ['MUNGKIN.', 'MAYBE.', 0]] } },
      { w: { lines: [[T, 'NANTI KALAU SENJA SUDAH BESAR, KAMI AJAK DIA MAKAN DI SINI. MEJA YANG SAMA.', 'WHEN SENJA GROWS UP, WE WILL BRING HER HERE. SAME TABLE.']],
        choices: [
          ['SAYA SIAPKAN KURSI KECIL.', 'I WILL HAVE A LITTLE CHAIR READY.', 1],
          ['SAYA TUNGGU.', 'I WILL BE WAITING.', 1],
          ['ASAL MASIH BUKA.', 'IF I AM STILL OPEN.', 0]] },
        c: { lines: [[S, 'KAMI HARUS PULANG, KAK.', 'WE HAVE TO GO.']],
        choices: [
          ['SALAM SAYANG UNTUK SENJA.', 'GIVE SENJA MY LOVE.', 2],
          ['HATI-HATI.', 'TAKE CARE.', 0],
          ['IYA.', 'OKAY.', -1]] } },
      { w: { lines: [[S, 'TERIMA KASIH UNTUK SEMUANYA, KAK. DARI MALAM SEBELUM BERANGKAT, SAMPAI HARI INI.', 'THANK YOU FOR EVERYTHING. FROM THE NIGHT BEFORE I LEFT UNTIL TODAY.']],
        choices: [
          ['SELAMAT DATANG PULANG, SEKAR.', 'WELCOME HOME, SEKAR.', 1, 'good'],
          ['SAMA-SAMA.', 'YOU ARE WELCOME.', 0, 'soso'],
          ['IYA, IYA.', 'YEAH, YEAH.', -1, 'bad']] },
        c: { lines: [[T, 'KAMI PAMIT, KAK.', 'WE WILL GO NOW.']],
        choices: [
          ['MAMPIR KAPAN SAJA. INI JUGA RUMAH KALIAN.', 'COME ANYTIME. THIS IS YOUR HOME TOO.', 1, 'good'],
          ['HATI-HATI.', 'TAKE CARE.', 0, 'soso'],
          ['IYA.', 'OKAY.', -1, 'bad']] } },
    ],
    ends: {
      good: { lines: [[S, 'INI RESEPNYA: {GIFT}. DARI DAPUR IBU SAYA, KE DAPUR KAKAK.', 'HERE IS THE RECIPE: {GIFT}. FROM MY MOTHER\'S KITCHEN TO YOURS.'], [T, 'SAMPAI KETEMU, TETANGGA.', 'SEE YOU, NEIGHBOR.']], end: 'good' },
      soso: { lines: [[S, 'INI RESEP DARI IBU, {GIFT}. SAMPAI JUMPA, KAK.', 'HERE IS MOM\'S RECIPE, {GIFT}. SEE YOU.']], end: 'soso' },
      bad: { lines: [[S, '...OH. YA SUDAH. RESEPNYA SAYA SIMPAN DULU.', '...OH. OKAY. I WILL KEEP THE RECIPE FOR NOW.']], end: 'bad' },
    },
  });
  mealIntro(V3, 'pr', [
    [S, 'KAK! KAMI PULANG LAGI. SEKARANG BERTIGA, TAPI YANG KECIL TIDUR DI RUMAH NENEKNYA.', 'WE ARE BACK! THREE OF US NOW, BUT THE LITTLE ONE IS ASLEEP AT GRANDMA\'S.'],
    [T, 'ANAK KAMI LAHIR TIGA BULAN LALU. SAYA PESAN {DISH2}, SEKAR {DISH1}.', 'OUR BABY WAS BORN THREE MONTHS AGO. {DISH2} FOR ME, {DISH1} FOR SEKAR.']]);

  const names2 = [['SEKAR', 'SEKAR'], ['TAMA', 'TAMA']];
  EVENT_DEFS.perantau = mealSerialDef({
    key: 'pr', prio: 4.8, window: [960, 1140], chance: 0.45, fromDay: 11, sosoAdvances: true,
    vars: api => { const g = giftRecipe(api, GIFTS) || GIFTS[0]; return { GIFT: api.dishName(g) }; },
    onGood(stage, api) {
      if (stage !== 2) return null;
      const g = giftRecipe(api, GIFTS);
      if (g) { api.learn(g); return 'RESEP BARU: ' + RECIPES[g].name; }
      return 'SEKAR DAN TAMA PINDAH KEMBALI KE KOTA INI';
    },
    visits: [
      { talk: V1, cast: [SEKAR], names: [['SEKAR - LULUSAN BARU', 'SEKAR - NEW GRADUATE']], arrive: 'SEKAR MAMPIR, LIHAT KE DEPAN', order: 'SEKAR PESAN MAKAN',
        goodTag: 'SEKAR BERANGKAT MERANTAU', sosoTag: 'SEKAR BERANGKAT MERANTAU', badTag: 'SEKAR PERGI DAN TIDAK AKAN MAMPIR LAGI' },
      { talk: V2, cast: [SEKAR, TAMA], names: names2, arrive: 'SEKAR PULANG KAMPUNG BERSAMA TAMA', order: 'SEKAR DAN TAMA PESAN MAKAN',
        goodTag: 'SEKAR DAN TAMA AKAN PULANG LAGI', sosoTag: 'SEKAR DAN TAMA AKAN PULANG LAGI', badTag: 'SEKAR DAN TAMA TIDAK AKAN MAMPIR LAGI' },
      { talk: V3, cast: [SEKAR, TAMA], names: names2, arrive: 'SEKAR DAN TAMA PULANG LAGI', order: 'SEKAR DAN TAMA PESAN MAKAN',
        goodTag: 'SEKAR DAN TAMA PULANG', sosoTag: 'SEKAR DAN TAMA PULANG', badTag: 'SEKAR DAN TAMA PULANG' },
    ],
  });
}

// ======================= KENCAN BUTA (SEKALI JADI) =======================
{
  const R = 0, G = 1;
  const RANI = { seed: 990055, skin: 1, hairColor: 2, hair: 6, clothes: 1, clothColor: 9, eyes: 2, nose: 0, mouth: 2, face: 0, extra: 0, scarf: 9 };
  const GILANG = { seed: 990056, skin: 3, hairColor: 0, hair: 1, clothes: 1, clothColor: 1, eyes: 0, nose: 3, mouth: 0, face: 2, extra: 4, scarf: 1 };
  const T = buildRounds('kb', {
    rounds: [
      { w: { lines: [[G, 'JADI... DEWI BILANG KAMU SUKA KUCING?', 'SO... DEWI SAYS YOU LIKE CATS?'], [R, 'SAYA ALERGI KUCING.', 'I AM ALLERGIC TO CATS.']],
        choices: [
          ['(MENYELA) KALIAN BERDUA SUKA MAKAN PEDAS?', '(CUTTING IN) DO YOU BOTH LIKE SPICY FOOD?', 1],
          ['HAHA, DEWI SALAH INFO.', 'HA, DEWI GOT IT WRONG.', 1],
          ['(DIAM SAJA SAMBIL MENGELAP MEJA)', '(STAY QUIET AND WIPE THE TABLE)', 0]] } },
      { w: { lines: [[R, 'PEDAS? SAYA SUKA SEKALI!', 'SPICY? I LOVE IT!'], [G, 'SAYA JUGA! SAYA PERNAH MAKAN SEPULUH CABAI RAWIT SEKALIGUS.', 'ME TOO! I ONCE ATE TEN BIRD\'S EYE CHILIES AT ONCE.']],
        choices: [
          ['DAN SELAMAT?', 'AND YOU SURVIVED?', 1],
          ['KALIAN BISA LOMBA DI SINI.', 'YOU TWO COULD HAVE A CONTEST HERE.', 1],
          ['ITU TIDAK SEHAT.', 'THAT IS NOT HEALTHY.', 0]] },
        c: { lines: [[G, 'JADI... KAMU KERJA APA?', 'SO... WHAT DO YOU DO?'], [R, 'GURU TK.', 'KINDERGARTEN TEACHER.']],
        choices: [
          ['WAH, PASTI SABAR SEKALI.', 'WOW, YOU MUST BE SO PATIENT.', 2],
          ['ANAK-ANAK LUCU, YA.', 'KIDS ARE FUN.', 1],
          ['CAPEK, PASTI.', 'TIRING, SURELY.', 0]] } },
      { w: { lines: [[G, 'SAYA SAMPAI PINGSAN, SEBENARNYA. DIBAWA KE KLINIK.', 'I ACTUALLY FAINTED. THEY TOOK ME TO A CLINIC.'], [R, 'HAHAHA! MAAF, MAAF. ITU LUCU SEKALI.', 'HAHAHA! SORRY, SORRY. THAT IS SO FUNNY.']],
        choices: [
          ['TAWANYA BAGUS, MBAK.', 'YOU HAVE A NICE LAUGH.', 1],
          ['GILANG, KAMU PEMBERANI.', 'GILANG, YOU ARE BRAVE.', 1],
          ['JANGAN DIULANGI.', 'DO NOT DO IT AGAIN.', 0]] },
        c: { lines: [[R, 'MAAF, SAYA GUGUP. INI KENCAN BUTA PERTAMA SAYA.', 'SORRY, I AM NERVOUS. THIS IS MY FIRST BLIND DATE.']],
        choices: [
          ['SANTAI SAJA. ANGGAP DI RUMAH SENDIRI.', 'RELAX. MAKE YOURSELF AT HOME.', 2],
          ['GILANG JUGA KELIHATAN GUGUP.', 'GILANG LOOKS NERVOUS TOO.', 2],
          ['KELIHATAN.', 'I CAN TELL.', -1]] } },
      { w: { lines: [[R, 'KAMU KERJA APA, GILANG?', 'WHAT DO YOU DO, GILANG?'], [G, 'SAYA PENJAGA MERCUSUAR DI PELABUHAN. BERCANDA. SAYA AKUNTAN.', 'I AM A LIGHTHOUSE KEEPER. KIDDING. I AM AN ACCOUNTANT.']],
        choices: [
          ['AKUNTAN YANG LUCU. LANGKA.', 'A FUNNY ACCOUNTANT. RARE.', 1],
          ['MERCUSUAR LEBIH SERU.', 'LIGHTHOUSE SOUNDS MORE FUN.', 1],
          ['PANTAS KEMEJANYA RAPI.', 'THAT EXPLAINS THE NEAT SHIRT.', 0]] },
        c: { lines: [[G, 'MAKANANNYA ENAK. SETIDAKNYA ADA YANG BERHASIL MALAM INI.', 'THE FOOD IS GOOD. AT LEAST SOMETHING WORKED TONIGHT.']],
        choices: [
          ['MALAMNYA BELUM SELESAI.', 'THE NIGHT IS NOT OVER.', 2],
          ['TERIMA KASIH.', 'THANKS.', 1],
          ['HAHA, KASIHAN.', 'HA, POOR YOU.', -1]] } },
      { w: { lines: [[R, 'SEBENARNYA SAYA HAMPIR TIDAK DATANG. SAYA BERDIRI DI DEPAN WARUNG SEPULUH MENIT.', 'ACTUALLY I ALMOST DID NOT COME. I STOOD OUTSIDE FOR TEN MINUTES.'], [G, 'SAYA DUA PULUH MENIT. DI SEBERANG JALAN.', 'I STOOD TWENTY. ACROSS THE STREET.']],
        choices: [
          ['JADI KALIAN SALING MENUNGGU.', 'SO YOU WERE WAITING FOR EACH OTHER.', 1],
          ['UNTUNG DUA-DUANYA MASUK.', 'GOOD THING YOU BOTH CAME IN.', 1],
          ['BUANG WAKTU, YA.', 'WHAT A WASTE OF TIME.', -1]] },
        c: { lines: [[R, 'SAYA RASA KAMI KURANG COCOK, KAK.', 'I DO NOT THINK WE CLICK.']],
        choices: [
          ['KASIH KESEMPATAN SATU OBROLAN LAGI.', 'GIVE IT ONE MORE CONVERSATION.', 2],
          ['TIDAK APA-APA KALAU BEGITU.', 'THAT IS OKAY TOO.', 1],
          ['MEMANG KELIHATAN.', 'IT SHOWS.', -1]] } },
      { w: { lines: [[G, 'KAK, LAGU DI RADIO ITU... BISA DIKERASKAN SEDIKIT?', 'THAT SONG ON THE RADIO... COULD YOU TURN IT UP A LITTLE?'], [R, 'ITU LAGU KESUKAAN SAYA.', 'THAT IS MY FAVORITE SONG.']],
        choices: [
          ['(MENGERASKAN RADIO SEDIKIT)', '(TURN THE RADIO UP A LITTLE)', 1],
          ['KEBETULAN SEKALI.', 'WHAT A COINCIDENCE.', 1],
          ['RADIONYA RUSAK.', 'THE RADIO IS BROKEN.', -1]] },
        c: { lines: [[G, 'MUNGKIN KITA BISA JADI TEMAN SAJA.', 'MAYBE WE CAN JUST BE FRIENDS.'], [R, 'IYA... MUNGKIN.', 'YES... MAYBE.']],
        choices: [
          ['TEMAN JUGA AWAL YANG BAIK.', 'FRIENDSHIP IS A GOOD START TOO.', 2],
          ['TIDAK ADA YANG SALAH.', 'NOTHING WRONG WITH THAT.', 1],
          ['YA SUDAH.', 'OKAY THEN.', 0]] } },
      { w: { lines: [[R, 'GILANG... KAMU MAU KE PASAR MALAM MINGGU DEPAN?', 'GILANG... DO YOU WANT TO GO TO THE NIGHT MARKET NEXT WEEK?'], [G, 'MAU! MAU SEKALI. EH, MAKSUDNYA, BOLEH.', 'YES! VERY MUCH. I MEAN, SURE.']],
        choices: [
          ['(PURA-PURA SIBUK, SAMBIL TERSENYUM)', '(PRETEND TO BE BUSY, SMILING)', 1],
          ['CIE.', 'OOH.', 1],
          ['JANGAN LUPA BAYAR DULU.', 'PAY BEFORE YOU GO.', -1]] },
        c: { lines: [[R, 'SUDAH MALAM. SAYA PULANG DULU.', 'IT IS LATE. I SHOULD GO.']],
        choices: [
          ['GILANG, ANTAR MBAK RANI SAMPAI HALTE.', 'GILANG, WALK RANI TO THE BUS STOP.', 2],
          ['HATI-HATI, MBAK.', 'TAKE CARE.', 0],
          ['SILAKAN.', 'GO AHEAD.', -1]] } },
      { w: { lines: [[G, 'KAK, TERIMA KASIH. KALAU KAMI JADIAN, KAKAK YANG KAMI UNDANG PERTAMA.', 'THANK YOU. IF THIS WORKS OUT, YOU ARE THE FIRST WE INVITE.']],
        choices: [
          ['SAYA TUNGGU UNDANGANNYA.', 'I WILL WAIT FOR THE INVITATION.', 1, 'love'],
          ['SEMOGA LANCAR.', 'GOOD LUCK.', 0, 'friends'],
          ['JANGAN TERLALU BERHARAP.', 'DO NOT GET YOUR HOPES UP.', -1, 'flop']] },
        c: { lines: [[R, 'TERIMA KASIH, KAK. MALAM YANG... MENARIK.', 'THANK YOU. AN... INTERESTING NIGHT.']],
        choices: [
          ['DATANG LAGI, BERDUA ATAU SENDIRI.', 'COME AGAIN, TOGETHER OR ALONE.', 1, 'friends'],
          ['SAMA-SAMA.', 'YOU ARE WELCOME.', 0, 'friends'],
          ['IYA.', 'OKAY.', -1, 'flop']] } },
    ],
    ends: {
      love: { lines: [[R, '(TERSENYUM) DEWI PASTI SOMBONG BESOK.', '(SMILING) DEWI WILL BE SO SMUG TOMORROW.'], [G, 'BIARKAN SAJA. DIA PANTAS SOMBONG.', 'LET HER. SHE EARNED IT.']], end: 'done' },
      friends: { lines: [[G, 'SETIDAKNYA KAMI DAPAT TEMAN BARU. DAN TEMPAT MAKAN BARU.', 'AT LEAST WE MADE A NEW FRIEND. AND FOUND A NEW PLACE TO EAT.']], end: 'done' },
      flop: { lines: [[R, '...KAMI BAYAR SENDIRI-SENDIRI, YA.', '...WE WILL PAY SEPARATELY.']], end: 'done' },
    },
  });
  mealIntro(T, 'kb', [
    [R, 'PERMISI... SAYA MENUNGGU SESEORANG. KENCAN... BUTA.', 'EXCUSE ME... I AM WAITING FOR SOMEONE. A... BLIND DATE.'],
    [G, 'MBAK RANI? SAYA GILANG. TEMANNYA DEWI. MAAF TELAT.', 'RANI? I AM GILANG. DEWI\'S FRIEND. SORRY I AM LATE.'],
    [R, 'TIDAK APA. SAYA PESAN {DISH1}.', 'IT IS FINE. I WILL HAVE {DISH1}.'],
    [G, 'SAYA... SAMA. EH, {DISH2} SAJA. SUPAYA BEDA.', 'SAME... OH, {DISH2} INSTEAD. TO BE DIFFERENT.']]);
  EVENT_DEFS.kencan = mealChatDef({
    key: 'kb', prio: 25, cast: [RANI, GILANG], names: [['RANI', 'RANI'], ['GILANG', 'GILANG']],
    window: [1110, 1230], chance: 0.3, fromDay: 15, talk: T,
    arrive: 'ADA KENCAN BUTA DI WARUNG', orderNudge: 'RANI DAN GILANG PESAN MAKAN', endNudge: 'KENCAN BUTA SELESAI',
  });
}

// ---------- gosip pelanggan tentang cerita-cerita ini (dipakai chatter.js) ----------
CHAT_TEXT_PARTS.push(`
@gs.hantu
A KATANYA ADA SUARA PIRING TENGAH MALAM DI BELAKANG WARUNG INI. | THEY SAY PLATES CLINK BEHIND THIS SHOP AT MIDNIGHT.
B DIMAS YANG CERITA? DIA MEMANG PENAKUT. | DID DIMAS TELL YOU? HE SCARES EASILY.
A TAPI KATANYA PIRINGNYA JADI BERSIH SEMUA. | BUT APPARENTLY THE PLATES END UP CLEAN.
B HANTU YANG RAJIN. SAYA MAU SATU DI RUMAH. | A HARDWORKING GHOST. I WANT ONE AT HOME.
@gs.hantu3
A HANTU WARUNG SENJA TERNYATA KAKEK TUKANG CUCI PIRING. | THE WARUNG SENJA GHOST WAS AN OLD DISHWASHER.
B PAK ASEP? SEKARANG DIA SERING DUDUK DI DEPAN, SENYUM-SENYUM. | MR. ASEP? NOW HE SITS OUT FRONT, SMILING.
@gs.taruhan
A DUA KAKEK ITU BERTARUH LAGI DI SINI. | THOSE TWO OLD MEN WERE BETTING HERE AGAIN.
B OPA LIEM DAN PAK KOMAR? MEREKA SUDAH BERTARUH SEJAK SAYA BELUM LAHIR. | MR. LIEM AND MR. KOMAR? THEY HAVE BEEN BETTING SINCE BEFORE I WAS BORN.
@gs.taruhan3
A KATANYA OPA LIEM DAN PAK KOMAR AKHIRNYA SALING MINTA MAAF. | I HEARD LIEM AND KOMAR FINALLY APOLOGIZED TO EACH OTHER.
B SETELAH EMPAT PULUH TAHUN? DI WARUNG INI? | AFTER FORTY YEARS? IN THIS SHOP?
A WARUNG INI MEMANG AJAIB. | THIS PLACE REALLY IS MAGIC.
@gs.perantau
A SEKAR YANG DULU KOS DI GANG SEBELAH SEKARANG KERJA DI IBU KOTA. | SEKAR FROM THE NEXT ALLEY WORKS IN THE CAPITAL NOW.
B YANG SELALU BAWA LAPTOP KE WARUNG INI? HEBAT. | THE ONE WHO ALWAYS BROUGHT A LAPTOP HERE? GOOD FOR HER.
@gs.perantau3
A SEKAR PULANG, LHO. ANAKNYA DINAMAI SENJA. | SEKAR CAME BACK. SHE NAMED HER BABY SENJA.
B SEPERTI WARUNG INI? MANIS SEKALI. | LIKE THIS SHOP? THAT IS SO SWEET.
@gs.evkb
A KAMU DENGAR? ADA YANG KENCAN BUTA DI SINI. | DID YOU HEAR? SOMEONE HAD A BLIND DATE HERE.
B DAN? BERHASIL? | AND? DID IT WORK?
A KATANYA MINGGU DEPAN MEREKA KE PASAR MALAM. | APPARENTLY THEY ARE GOING TO THE NIGHT MARKET NEXT WEEK.
@gp.hantu3
KAK, BETUL HANTU DI SINI TERNYATA KAKEK BAIK HATI? | IS IT TRUE THE GHOST HERE WAS A KIND OLD MAN?
@gp.taruhan3
KAK, KAKAK JURI TARUHAN EMPAT PULUH TAHUN ITU, YA? | WERE YOU THE JUDGE OF THAT FORTY-YEAR BET?
@gp.perantau3
KAK, NAMA ANAK SEKAR ITU DARI WARUNG INI, YA? | WAS SEKAR'S BABY NAMED AFTER THIS SHOP?
`);

// Pilihan bahasa: 'id' (bawaan), 'en' (Inggris), 'fil' (Filipino), 'ms' (Melayu).
// Kode game tetap memakai teks Indonesia; terjemahan terjadi saat digambar:
//  - tr(s)         : teks antarmuka. Dicari utuh di kamus bahasa aktif (kunci = teks Indonesia), lalu lewat pola
//                    (TR_RULES per bahasa) untuk teks yang berisi angka/nama, lalu per anak kalimat.
//  - pick2(id, en) : naskah obrolan yang sudah membawa pasangan Indonesia-Inggris (L2, [sp, id, en], chatter).
//                    Filipino dan Melayu dicari di kamus bahasa itu dengan kunci teks Indonesia.
// Kamus: lang-en.js (EN_TEXT), lang-fil.js (FIL_TEXT), lang-ms.js (MS_TEXT). Satu baris: TEKS INDONESIA | TERJEMAHAN.
// Kalau terjemahan Filipino/Melayu tidak lengkap, dipakai kalimat Inggris utuh (tidak dicampur kata per kata),
// dan kalimatnya dicatat di TR.miss supaya mudah dicari (lihat trReport()).
// Ganti bahasa memuat ulang halaman, jadi bahasa tidak berubah selama permainan berjalan.

const LANG_KEY = 'warung-senja-lang';
const LANGS = ['id', 'en', 'fil', 'ms'];
// Nama tiap bahasa ditulis dalam bahasanya sendiri (dipakai di pemilih bahasa).
const LANG_NAME = { id: 'BAHASA INDONESIA', en: 'ENGLISH', fil: 'FILIPINO', ms: 'BAHASA MELAYU' };
let LANG = 'id';
try { const v = localStorage.getItem(LANG_KEY); if (LANGS.includes(v)) LANG = v; } catch (e) { /* penyimpanan tidak tersedia */ }
// Angka: Indonesia memakai 1.250,5; Inggris, Filipino, dan Melayu memakai 1,250.5
const NUM_LOC = LANG === 'id' ? 'id-ID' : 'en-US';
const fmtNum = (n, d = 2) => n.toLocaleString(NUM_LOC, { maximumFractionDigits: d });
// Pilih dari daftar per bahasa: pickL({ id: .., en: .., fil: .., ms: .. }); kalau kosong pakai Inggris.
const pickL = o => (o[LANG] !== undefined ? o[LANG] : o.en);

const TR = { map: null, cache: new Map(), maxWords: 1, loc: null, en: null, miss: new Set(), comp: new Set() };
function trParse(text) {
  const map = new Map(); let maxWords = 1;
  (typeof text === 'string' ? text : '').split('\n').forEach(line => {
    line = line.trim();
    const i = line.indexOf(' | ');
    if (!line || line.startsWith('#') || i < 0) return;
    const key = line.slice(0, i).trim(), val = line.slice(i + 3).trim();
    map.set(key, val);
    if (key.endsWith(':') && val.endsWith(':') && !map.has(key.slice(0, -1))) map.set(key.slice(0, -1), val.slice(0, -1));
    // Potongan yang dicatat dengan koma di depan (", KLIK UNTUK GANTI") juga dipakai tanpa koma,
    // karena kalimat dipecah per anak kalimat sebelum dicari per kata.
    if (key.startsWith(', ') && val.startsWith(', ') && !map.has(key.slice(2))) map.set(key.slice(2), val.slice(2));
    maxWords = Math.max(maxWords, key.split(' ').length);
  });
  return { map, maxWords };
}
// Aturan Filipino/Melayu ditulis dengan pola yang sama persis dengan aturan Inggris; urutannya mengikuti TR_RULES.
function trOrderRules(list) {
  const by = new Map(list.map(r => [String(r[0]), r])), out = [];
  TR_RULES.forEach(([re]) => { const r = by.get(String(re)); if (r) out.push(r); });
  list.forEach(r => { if (!TR_RULES.some(e => String(e[0]) === String(r[0]))) out.push(r); });
  return out;
}
function trBuild() {
  const en = trParse(typeof EN_TEXT === 'string' ? EN_TEXT : '');
  TR.en = { map: en.map, maxWords: en.maxWords, rules: TR_RULES };
  if (LANG === 'fil' || LANG === 'ms') {
    const loc = trParse(LANG === 'fil' ? (typeof FIL_TEXT === 'string' ? FIL_TEXT : '') : (typeof MS_TEXT === 'string' ? MS_TEXT : ''));
    TR.loc = { map: loc.map, maxWords: loc.maxWords, rules: trOrderRules(LANG === 'fil' ? TR_RULES_FIL : TR_RULES_MS) };
  } else TR.loc = TR.en;
  TR.map = TR.loc.map; TR.maxWords = TR.loc.maxWords;
}
// Nama hari per bahasa. 'MINGGU' di bahasa Indonesia bisa berarti hari Minggu atau satu minggu,
// jadi nama hari tidak lewat kamus kata.
const DAY_ID = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU'];
const DAY_LOCAL = {
  id: DAY_ID,
  en: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
  fil: ['LUNES', 'MARTES', 'MIYERKULES', 'HUWEBES', 'BIYERNES', 'SABADO', 'LINGGO'],
  ms: ['ISNIN', 'SELASA', 'RABU', 'KHAMIS', 'JUMAAT', 'SABTU', 'AHAD'],
};
const dayName = i => (DAY_LOCAL[LANG] || DAY_ID)[i] || DAY_ID[i];
// Judul lagu radio per bahasa (PULANG di sini judul lagu, bukan tombol pulang).
const SONG_LOCAL = {
  en: { 'HUJAN SENJA': 'DUSK RAIN', 'KOPI PAGI': 'MORNING COFFEE', 'LAMPU JALAN': 'STREETLIGHTS', 'PASAR MALAM': 'NIGHT MARKET', PULANG: 'HOMEWARD' },
  fil: { 'HUJAN SENJA': 'ULAN SA DAPITHAPON', 'KOPI PAGI': 'KAPE SA UMAGA', 'LAMPU JALAN': 'ILAW SA KALYE', 'PASAR MALAM': 'PERYA SA GABI', PULANG: 'PAUWI' },
  ms: { 'HUJAN SENJA': 'HUJAN SENJA', 'KOPI PAGI': 'KOPI PAGI', 'LAMPU JALAN': 'LAMPU JALAN', 'PASAR MALAM': 'PASAR MALAM', PULANG: 'PULANG' },
};
const songName = (lang, s) => (SONG_LOCAL[lang] && SONG_LOCAL[lang][s]) || trCore(s);
// Nama tempat umum dalam bahasa Inggris memakai THE (THE LIBRARY); nama diri tidak (TOKO MAKMUR, WARUNG SENJA).
const theEN = s => (/^(TOKO MAKMUR|WARUNG SENJA|DESA SUKAMAJU|KOS SENJA)$/.test(s) ? '' : 'THE ') + trCore(s);
// Pola yang urutan katanya berubah di bahasa Inggris.
const TR_RULES = [
  // Gabungan isi gelas, rasa masakan, toko perabot, dan hiasan.
  [/^(.+) \+ (.+)$/, m => trCore(m[1]) + ' + ' + trCore(m[2])],
  [/^RASA ((?:SPICY|AROMATIC|WARM|SWEET|SAVORY|SOUR|FRESH)(?: \+ (?:SPICY|AROMATIC|WARM|SWEET|SAVORY|SOUR|FRESH))?)$/, m => 'TASTE: ' + m[1]],
  [/^(.+) DIBELI! ADA DI REL PISAU DAPUR$/, m => trCore(m[1]) + ' BOUGHT! IT IS ON THE KNIFE RAIL'],
  [/^(.+) DIBELI! SUDAH ADA DI DAPUR$/, m => trCore(m[1]) + ' BOUGHT! NOW IN THE KITCHEN'],
  [/^(.+) SUDAH ADA DI DAPURMU$/, m => trCore(m[1]) + ' IS ALREADY IN YOUR KITCHEN'],
  [/^(PIRING|GELAS|MANGKUK|DULANG KAYU|GELAS MEJA RACIK) SUDAH LENGKAP$/, m => ({ PIRING: 'PLATES', GELAS: 'GLASSES', MANGKUK: 'BOWLS', 'DULANG KAYU': 'WOODEN TRAYS', 'GELAS MEJA RACIK': 'PREP GLASSES' })[m[1]] + ': FULL SET'],
  [/^(.+) SUDAH DIBELI$/, m => trCore(m[1]) + ' - ALREADY OWNED'],
  [/^(.+) BERTAMBAH, SEKARANG (\d+)\/(\d+)$/, m => trCore(m[1]) + ' ADDED, NOW ' + m[2] + '/' + m[3]],
  [/^BELI (.+) DULU$/, m => 'BUY THE ' + trCore(m[1]) + ' FIRST'],
  [/^(.+) MASUK GUDANG, PASANG LEWAT EDIT WARUNG$/, m => trCore(m[1]) + ' GOES TO STORAGE, PLACE IT WITH EDIT SHOP'],
  [/^(.+) DIPASANG DI (.+)$/, m => m[2] === 'LAMPU HIAS' ? trCore(m[1]) + ' HUNG FROM THE CEILING' : m[2] === 'KAIN MEJA' ? trCore(m[1]) + ' SPREAD ON THE TABLE' : m[2] === 'POJOK KANAN' ? trCore(m[1]) + ' PLACED IN THE RIGHT CORNER' : trCore(m[1]) + ' PLACED ON THE ' + trCore(m[2])],
  [/^(.+) DIPASANG$/, m => trCore(m[1]) + ' PLACED'],
  [/^(.+) DIKOSONGKAN$/, m => trCore(m[1]) + ' CLEARED'],
  // Teks rakitan dapur, kasir, dan toko. Lebih khusus, jadi dicoba lebih dulu.
  [/^(.+) SUDAH HALUS, ANGKAT TEKONYA$/, m => trCore(m[1]) + ' IS SMOOTH, LIFT THE JUG'],
  [/^(.+) SUDAH HALUS, ANGKAT BLENDERNYA$/, m => trCore(m[1]) + ' IS SMOOTH, LIFT THE BLENDER'],
  [/^(JUS .+) SEDIKIT$/, m => 'A LITTLE ' + trCore(m[1])],
  [/^TUTUP\. SELESAIKAN (\d+) PELANGGAN DULU$/, m => 'CLOSED. FINISH SERVING ' + m[1] + (m[1] === '1' ? ' CUSTOMER' : ' CUSTOMERS') + ' FIRST'],
  [/^(\d+) PELANGGAN LAGI$/, m => m[1] + (m[1] === '1' ? ' MORE CUSTOMER' : ' MORE CUSTOMERS')],
  [/^BAYAR (\d[\d.,]* LM), KEMBALI (\d[\d.,]* LM)\. SERET UANG KE LACI$/, m => 'PAID ' + m[1] + ', CHANGE ' + m[2] + '. DRAG THE MONEY TO THE DRAWER'],
  [/^UANG (\d[\d.,]* LM) DI MEJA, SERET KE LACI KASIR$/, m => m[1] + ' ON THE COUNTER, DRAG IT TO THE CASH DRAWER'],
  [/^(.+) MULAI KOTOR, LAP PAKAI KAIN$/, m => trCore(m[1]) + ' IS GETTING DIRTY, WIPE IT WITH A CLOTH'],
  [/^AMBIL (TELUR|NASI), MASUKKAN KE (WAJAN|PANCI)$/, m => 'TAKE THE ' + trCore(m[1]) + ', PUT IT IN THE ' + trCore(m[2])],
  [/^(TEH|KOPI) BUTUH AIR PANAS, BUANG DULU$/, m => 'THE ' + trCore(m[1]) + ' NEEDS HOT WATER, EMPTY IT FIRST'],
  [/^(TEH|KOPI)NYA MASIH KENTAL, TAMBAH AIR$/, m => 'THE ' + trCore(m[1]) + ' IS STILL TOO STRONG, ADD WATER'],
  [/^BARU AIR PANAS, TAMBAHKAN (DAUN TEH|KOPI)$/, m => 'ONLY HOT WATER SO FAR, ADD ' + trCore(m[1])],
  [/^DULANG KAYU PENUH, MAKS (\d+) BAHAN$/, m => 'TRAY FULL, MAX ' + m[1] + ' INGREDIENTS'],
  [/^ADONAN (ENCER|KENTAL|PAS), CELUP IRISAN BAHAN$/, m => ({ ENCER: 'RUNNY', KENTAL: 'THICK', PAS: 'GOOD' })[m[1]] + ' BATTER, DIP THE SLICES'],
  [/^(.+) - (\d+) LANGKAH$/, m => trCore(m[1]) + ' - ' + m[2] + ' STEPS'],
  [/^MINGGU (\d+)-(\d+)  -  HARI (\d+)-(\d+)$/, m => 'WEEKS ' + m[1] + '-' + m[2] + '  -  DAYS ' + m[3] + '-' + m[4]],
  [/^HUTANG TELAT (\d+) HARI - DENDA (\d[\d.,]* LM) - TOTAL (\d[\d.,]* LM)$/, m => 'DEBT ' + m[1] + (m[1] === '1' ? ' DAY' : ' DAYS') + ' LATE - LATE FEE ' + m[2] + ' - TOTAL ' + m[3]],
  [/^HASIL HARI INI (\d[\d.,]* LM) - TERSAJI (\d+) PORSI$/, m => 'EARNED TODAY ' + m[1] + ' - ' + m[2] + ' SERVED'],
  [/^MINGGU (\d+) - (\d+) HARI (LAGI|LALU)$/, m => 'WEEK ' + m[1] + ' - ' + (m[3] === 'LAGI' ? 'IN ' + m[2] + (m[2] === '1' ? ' DAY' : ' DAYS') : m[2] + (m[2] === '1' ? ' DAY AGO' : ' DAYS AGO'))],
  [/^(.+) - (\d+) HARI LAGI$/, m => trCore(m[1]) + ' - ' + m[2] + (m[2] === '1' ? ' DAY LEFT' : ' DAYS LEFT')],
  [/^CUCIAN (\d+), PAKAI SPONS$/, m => m[1] + ' TO WASH, USE THE SPONGE'],
  [/^UANG KURANG (\d[\d.,]* LM), KETUK BARANG UNTUK BATAL$/, m => 'SHORT BY ' + m[1] + ', TAP AN ITEM TO CANCEL'],
  [/^LAHAN (KIRI|TENGAH|KANAN) MILIKMU!$/, m => 'THE ' + trCore(m[1]) + ' LOT IS YOURS!'],
  [/^LAHAN (KIRI|TENGAH|KANAN) DI DESA SUKAMAJU$/, m => trCore(m[1]) + ' LOT IN SUKAMAJU VILLAGE'],
  [/^HARI KE-(\d+) - (SENIN|SELASA|RABU|KAMIS|JUMAT|SABTU|MINGGU)$/, m => 'DAY ' + m[1] + ' - ' + DAY_LOCAL.en[DAY_ID.indexOf(m[2])]],
  [/^HARI KE-(\d+)$/, m => 'DAY ' + m[1]],
  [/^FREEZER PENUH! HANYA (\d+) PORSI MUAT$/, m => 'FREEZER FULL! ONLY ' + m[1] + (m[1] === '1' ? ' SERVING FITS' : ' SERVINGS FIT')],
  [/^(\d+) (KARUNG|BUNGKUS|KALENG|WADAH), ISI (\d+)%$/, m => m[1] + ' ' + ({ KARUNG: 'SACK', BUNGKUS: 'PACK', KALENG: 'TIN', WADAH: 'CONTAINER' })[m[2]] + (m[1] === '1' ? '' : 'S') + ', ' + m[3] + '% FULL'],
  [/^MAKS (\d+) PER SLOT$/, m => 'MAX ' + m[1] + ' PER SLOT'],
  [/^(.+): (SANGAT COCOK|BISA|KURANG COCOK) UNTUK (.+)$/, m => trCore(m[1]) + ': ' + ({ 'SANGAT COCOK': 'PERFECT MATCH', BISA: 'WORKS', 'KURANG COCOK': 'POOR MATCH' })[m[2]] + ' FOR ' + trCore(m[3])],
  [/^(.+) HABIS, BELI DI TOKO MAKMUR$/, m => 'OUT OF ' + trCore(m[1]) + ', BUY MORE AT TOKO MAKMUR'],
  [/^BUTUH (.+), BELI DI TOKO PERABOT PASAR BESAR$/, m => 'NEEDS ' + trCore(m[1]) + ', BUY IT AT THE FURNITURE SHOP IN THE BIG MARKET'],
  [/^KELUARKAN (.+) DARI (WAJAN|PANCI) DULU$/, m => 'TAKE THE ' + trCore(m[1]) + ' OUT OF THE ' + (m[2] === 'WAJAN' ? 'WOK' : 'POT') + ' FIRST'],
  [/^BUTUH (.+) - (\d+) LANGKAH$/, m => 'NEEDS ' + trCore(m[1]) + ' - ' + m[2] + ' STEPS'],
  [/^PESANAN DITOLAK, BELUM PUNYA (.+)$/, m => 'ORDER DECLINED, NO ' + trCore(m[1]) + ' YET'],
  [/^AIR ([A-Z ]+)$/, m => trCore(m[1]) + ' WATER'],
  [/^RADIO: (.+), KLIK UNTUK GANTI$/, m => 'RADIO: ' + songName('en', m[1]) + ', CLICK TO CHANGE'],
  [/^RADIO (\d+)\/(\d+) - (.+)$/, m => 'RADIO ' + m[1] + '/' + m[2] + ' - ' + songName('en', m[3])],
  [/^JADI (.+)!$/, m => trCore(m[1]) + ' IS READY!'],
  [/^KEMBALI (\d[\d.,]* LM)$/, m => 'CHANGE ' + m[1]],
  [/^PESANANNYA (.+)$/, m => 'ORDER: ' + trCore(m[1])],
  [/^(BLENDER|COBEK|MANGKUK ADONAN|WAJAN|PANCI|KOMPOR) BERSIH$/, m => trCore(m[1]) + ' IS CLEAN'],
  [/^(COBEK|PANCI) (KOTOR|AGAK KOTOR)$/, m => (m[2] === 'KOTOR' ? 'DIRTY ' : 'SLIGHTLY DIRTY ') + trCore(m[1])],
  [/^ADONAN (SAGU )?(ENCER|KENTAL|PAS)( TELUR)?$/, m => ({ ENCER: 'RUNNY', KENTAL: 'THICK', PAS: 'GOOD' })[m[2]] + (m[1] ? ' SAGO' : '') + ' BATTER' + (m[3] ? ' WITH EGG' : '')],
  [/^(.+) TERBALUR ADONAN (ENCER|KENTAL|PAS)$/, m => trCore(m[1]) + ' DIPPED IN ' + ({ ENCER: 'RUNNY', KENTAL: 'THICK', PAS: 'GOOD' })[m[2]] + ' BATTER'],
  [/^(.+) - ANDALAN: (.+)$/, m => trCore(m[1]) + ' - BEST FOR: ' + (m[2] === 'DAGING' ? 'MEAT' : trCore(m[2]))],
  [/^MASIH ADA (.+) DI MEJA$/, m => 'THERE IS STILL ' + trCore(m[1]) + ' ON THE TABLE'],
  [/^HUTANG (\d[\d.,]* LM) - (.+)$/, m => 'DEBT ' + m[1] + ' - ' + trCore(m[2])],
  [/^PURNAMA (\d+) HARI LAGI$/, m => 'FULL MOON IN ' + m[1] + (m[1] === '1' ? ' DAY' : ' DAYS')],
  [/^BULAN (SABIT MUDA|SABIT|SEPARUH|CEMBUNG|PURNAMA|SABIT TUA)$/, m => ({ 'SABIT MUDA': 'WAXING CRESCENT', SABIT: 'CRESCENT', SEPARUH: 'HALF', CEMBUNG: 'GIBBOUS', PURNAMA: 'FULL', 'SABIT TUA': 'WANING CRESCENT' })[m[1]] + ' MOON'],
  [/^PINJAM DI KOPERASI (\d[\d.,]* LM) UNTUK (\d+) HARI$/, m => 'BORROWED ' + m[1] + ' FROM THE CO-OP FOR ' + m[2] + (m[2] === '1' ? ' DAY' : ' DAYS')],
  [/^SISA (\d+)%$/, m => m[1] + '% LEFT'],
  [/^JAM (\d\d:\d\d) - (.+)$/, m => m[1] + ' - ' + trCore(m[2])],
  [/^(.+) X(\d+)\/(\d+)$/, m => trCore(m[1]) + ' X' + m[2] + '/' + m[3]],
  [/^UANG DI LACI KURANG (\d[\d.,]* LM)$/, m => 'NOT ENOUGH IN THE DRAWER, SHORT BY ' + m[1]],
  // Tumpukan piring.
  [/^DITUMPUK, (\d+) PIRING$/, m => 'STACKED, ' + m[1] + ' PLATES'],
  [/^DITUMPUK, (\d+) PIRING\. AMBIL ATAS UNTUK SATU, PEGANG BAWAH UNTUK SEMUA$/, m => 'STACKED, ' + m[1] + ' PLATES. TAKE THE TOP FOR ONE, HOLD THE BOTTOM FOR ALL'],
  [/^ANGKAT TUMPUKAN (\d+) PIRING$/, m => 'LIFT THE STACK OF ' + m[1] + ' PLATES'],
  [/^(.+), TUMPUKAN (\d+)$/, m => trCore(m[1]) + ', STACK OF ' + m[2]],
  [/^(\d+) PIRING MASUK CUCIAN$/, m => m[1] + ' PLATES INTO THE SINK'],
  [/^(\d+) PIRING KEMBALI KE TUMPUKAN$/, m => m[1] + ' PLATES BACK ON THE STACK'],
  [/^(.+) SUDAH TUTUP, BUKA LAGI JAM (\d\d:\d\d)$/, m => theEN(m[1]) + ' IS CLOSED, OPENS AGAIN AT ' + m[2]],
  [/^(.+) AKAN TUTUP SEBENTAR LAGI$/, m => theEN(m[1]) + ' CLOSES SOON'],
  [/^(.+) TUTUP, WAKTUNYA PULANG$/, m => theEN(m[1]) + ' IS CLOSING, TIME TO HEAD HOME'],
  [/^TOPLES KERUPUK, SISA (\d+)%$/, m => 'CRACKER JAR, ' + m[1] + '% LEFT'],
  [/^BERI KEMBALIAN (.+) DARI LACI$/, m => 'GIVE ' + m[1] + ' CHANGE FROM THE DRAWER'],
  [/^KEMBALIAN (\d[\d.,]* LM)$/, m => 'CHANGE ' + m[1]],
  [/^DIBERIKAN (\d[\d.,]* LM)$/, m => 'GIVEN ' + m[1]],
  [/^TIBA DI (.+)$/, m => 'ARRIVED AT ' + theEN(m[1])],
  [/^(\d+) BUKU BARU DATANG$/, m => m[1] + (m[1] === '1' ? ' NEW BOOK ARRIVED' : ' NEW BOOKS ARRIVED')],
  [/^LAHAN (KIRI|TENGAH|KANAN) BELUM DIBELI$/, m => 'THE ' + (m[1] === 'KIRI' ? 'LEFT' : m[1] === 'KANAN' ? 'RIGHT' : 'MIDDLE') + ' LOT IS NOT BOUGHT YET'],
  [/^(\d+) KANTONG$/, m => m[1] + (m[1] === '1' ? ' BAG' : ' BAGS')],
  [/^(.+) PER KANTONG$/, m => trCore(m[1]) + ' PER BAG'],
  [/^TUMBUH (\d+) HARI, PANEN (\d+) BUAH$/, m => 'GROWS IN ' + m[1] + ' DAYS, YIELDS ' + m[2]],
  [/^STOKMU: (\d+) KANTONG$/, m => 'YOUR STOCK: ' + m[1] + (m[1] === '1' ? ' BAG' : ' BAGS')],
  [/^(\d+) KANTONG BENIH (.+) DIBELI$/, m => m[1] + (m[1] === '1' ? ' BAG' : ' BAGS') + ' OF ' + trCore(m[2]) + ' SEEDS BOUGHT'],
  [/^MAKS (\d+) KANTONG LAGI$/, m => 'MAX ' + m[1] + (m[1] === '1' ? ' MORE BAG' : ' MORE BAGS')],
  [/^PEMILIK TOKO MEMBERI (\d+) KOPI GRATIS$/, m => 'THE OWNER GIVES YOU ' + m[1] + (m[1] === '1' ? ' FREE PACK' : ' FREE PACKS') + ' OF COFFEE'],
  [/^BUKU INI TIBA MINGGU (\d+)$/, m => 'THIS BOOK ARRIVES IN WEEK ' + m[1]],
  [/^STOK (.+) PENUH, MAKS (\d+)$/, m => trCore(m[1]) + ' STOCK FULL, MAX ' + m[2]],
  [/^TOTAL (.+)$/, m => 'TOTAL ' + trCore(m[1])],
  [/^MILIKMU: (\d+) DARI (\d+) HIASAN$/, m => 'OWNED: ' + m[1] + ' OF ' + m[2] + ' DECORATIONS'],
  [/^(.+) (\d+)\/(\d+)$/, m => trCore(m[1]) + ' ' + m[2] + '/' + m[3]],
  [/^TANAM DI SLOT (\d+)$/, m => 'PLANT IN SLOT ' + m[1]],
  [/^(.+) DITANAM DI SLOT (\d+)$/, m => trCore(m[1]) + ' PLANTED IN SLOT ' + m[2]],
  [/^(.+) - HARI (\d+) DARI (\d+)$/, m => trCore(m[1]) + ' - DAY ' + m[2] + ' OF ' + m[3]],
  [/^(.+) - SIAP PANEN$/, m => trCore(m[1]) + ' - READY TO HARVEST'],
  [/^(.+) - BARU DITANAM$/, m => trCore(m[1]) + ' - JUST PLANTED'],
  [/^(.+) - SIAP PANEN - SISA (\d+)$/, m => trCore(m[1]) + ' - READY TO HARVEST - ' + m[2] + ' LEFT'],
  [/^PANEN (.+) \+(\d+)\. SISA (\d+) MENUNGGU DI KEBUN$/, m => 'HARVESTED +' + m[2] + ' ' + trCore(m[1]) + '. ' + m[3] + ' LEFT WAITING IN THE GARDEN'],
  [/^PANEN (.+) \+(\d+)\. MASUK FREEZER$/, m => 'HARVESTED +' + m[2] + ' ' + trCore(m[1]) + '. STORED IN THE FREEZER'],
  [/^STOK (.+) PENUH, MAKS (\d+)\. PAKAI DULU$/, m => trCore(m[1]) + ' STOCK FULL, MAX ' + m[2] + '. USE SOME FIRST'],
  [/^FREEZER PENUH\. TIDAK ADA SLOT UNTUK (.+)$/, m => 'FREEZER FULL. NO SLOT FOR ' + trCore(m[1])],
  [/^BENIH (.+) HABIS\. BELI DI TOKO BIBIT$/, m => 'OUT OF ' + trCore(m[1]) + ' SEEDS. BUY MORE AT THE SEED SHOP'],
  [/^STOK (\d+)$/, m => 'STOCK ' + m[1]],
  [/^TELAT (\d+) HARI$/, m => m[1] + (m[1] === '1' ? ' DAY LATE' : ' DAYS LATE')],
  [/^SISA (\d+) HARI$/, m => m[1] + (m[1] === '1' ? ' DAY LEFT' : ' DAYS LEFT')],
  [/^(\d+) HARI LAGI$/, m => m[1] + (m[1] === '1' ? ' DAY LEFT' : ' DAYS LEFT')],
  [/^(\d+) HARI$/, m => m[1] + (m[1] === '1' ? ' DAY' : ' DAYS')],
  [/^(\d+) JAM$/, m => m[1] + (m[1] === '1' ? ' HOUR' : ' HOURS')],
  [/^(\d+) PORSI$/, m => m[1] + (m[1] === '1' ? ' SERVING' : ' SERVINGS')],
  [/^BANGUN (\d\d:\d\d)$/, m => 'WAKE AT ' + m[1]],
  [/^(\d+) KALI$/, m => m[1] + 'X'],
  [/^(\d+) KALI: (.+)$/, m => m[1] + 'X: ' + m[2]],
  [/^BUNGA (\d+)%$/, m => m[1] + '% INTEREST'],
  [/^JUS (.+)$/, m => trCore(m[1]) + ' JUICE'],
  [/^RAK (.+)$/, m => trCore(m[1]) + ' SHELF'],
  [/^(\d+)RB$/, m => m[1] + 'K'],
  [/^(.+) DALAM (\d+) HARI$/, m => trCore(m[1]) + ' IN ' + m[2] + (m[2] === '1' ? ' DAY' : ' DAYS')],
  [/^DIPAKAI (\d+) RESEPMU$/, m => 'USED IN ' + m[1] + ' OF YOUR RECIPES'],
  [/^TUANG (.+) KE (WAJAN|PANCI) SAMPAI ZONA KUNING$/, m => 'POUR ' + trCore(m[1]) + ' INTO THE ' + trCore(m[2]) + ' TO THE YELLOW ZONE'],
  [/^AMBIL (.+) DARI LEMARI$/, m => 'TAKE ' + trCore(m[1]) + ' FROM THE CABINET'],
  [/^BUKA (.+), AMBIL (.+), (TABUR|MASUKKAN) KE (WAJAN|PANCI|MANGKUK)$/, m => 'OPEN ' + trCore(m[1]) + ', TAKE ' + trCore(m[2]) + ', ' + (m[3] === 'TABUR' ? 'SPRINKLE INTO THE ' : 'ADD IT TO THE ') + trCore(m[4])],
  [/^AMBIL (.+), MASUKKAN KE (WAJAN|PANCI)$/, m => 'TAKE ' + trCore(m[1]) + ', ADD IT TO THE ' + trCore(m[2])],
  [/^MASUKKAN (.+)$/, m => 'ADD ' + trCore(m[1])],
  [/^AMBIL (.+), TABUR KE (WAJAN|PANCI)$/, m => 'TAKE ' + trCore(m[1]) + ', SPRINKLE INTO THE ' + trCore(m[2])],
  [/^BAWA (.+) KE (WAJAN|PANCI|BLENDER|COBEK|PIRING|MANGKUK)$/, m => 'BRING ' + trCore(m[1]) + ' TO THE ' + trCore(m[2])],
  [/^TARUH (.+) DI TALENAN$/, m => 'PUT ' + trCore(m[1]) + ' ON THE BOARD'],
  [/^(.+) KE (WAJAN|PANCI)$/, m => trCore(m[1]) + ' INTO THE ' + trCore(m[2])],
  [/^BUKA (.+) DI BAWAH MEJA$/, m => 'OPEN THE ' + trCore(m[1]) + ' UNDER THE TABLE'],
  [/^(PIRING|MANGKUK|GELAS) ISI (.+)$/, m => trCore(m[1]) + ' OF ' + trCore(m[2])],
];
// Aturan Filipino dan Melayu (diisi di lang-fil.js dan lang-ms.js).
const TR_RULES_FIL = [];
const TR_RULES_MS = [];
let TRD = null, trUnknown = 0, trComposed = false;   // kamus yang sedang dipakai trCore, dan catatan kata yang tidak dikenal
// Pecah kalimat jadi potongan yang ada di kamus. Dipilih susunan dengan kata tak terjemah paling sedikit,
// lalu potongan paling sedikit (contoh: IRIS + BAWANG PUTIH, bukan IRIS BAWANG + PUTIH).
function trWords(part) {
  const words = part.split(' '), n = words.length, best = new Array(n + 1).fill(null);
  best[n] = { cost: 0, out: [], miss: 0 };
  for (let i = n - 1; i >= 0; i--) {
    if (!words[i]) { best[i] = { cost: best[i + 1].cost, out: ['', ...best[i + 1].out], miss: best[i + 1].miss }; continue; }
    const plain = /^[0-9.,:%+\-/()']+$/.test(words[i]) || words[i] === 'LM';   // angka dan tanda baca tidak perlu diterjemahkan
    let pick = { cost: (plain ? 1 : 10) + best[i + 1].cost + 1, out: [words[i], ...best[i + 1].out], miss: best[i + 1].miss + (plain ? 0 : 1) };
    for (let k = 1; k <= Math.min(TRD.maxWords, n - i); k++) {
      const hit = TRD.map.get(words.slice(i, i + k).join(' '));
      if (hit === undefined) continue;
      const cost = 1 + best[i + k].cost;
      if (cost < pick.cost) pick = { cost, out: [hit, ...best[i + k].out], miss: best[i + k].miss };
    }
    best[i] = pick;
  }
  trUnknown += best[0].miss; trComposed = true;
  return best[0].out.join(' ');
}
function trPiece(body) {
  let hit = TRD.map.get(body);
  if (hit === undefined) for (const [re, fn] of TRD.rules) { const m = body.match(re); if (m) { hit = fn(m); break; } }
  return hit;
}
function trCore(s) {
  const lead = s.match(/^ */)[0], trail = s.match(/ *$/)[0], body = s.trim();
  if (!body) return s;
  let hit = trPiece(body);
  if (hit === undefined) {
    // Pecah per anak kalimat (koma, titik, titik dua, seru, tanya), lalu per kata.
    hit = body.split(/([,.:!?](?: +|$))/).map(p => {
      if (!p || /^[,.:!?] *$/.test(p)) return p;
      const core = p.trim(), one = trPiece(core);
      return p.replace(core, one !== undefined ? one : trWords(core));
    }).join('');
  }
  return lead + hit + trail;
}
function trGlyphs(s) { return [...s].filter(ch => ch === ' ' || (typeof GLYPHS !== 'undefined' && GLYPHS[ch])).join(''); }
function tr(s) {
  if (LANG === 'id' || !s || typeof s !== 'string') return s;
  let out = TR.cache.get(s);
  if (out !== undefined) return out;
  if (!TR.map) trBuild();
  if (LANG === 'en') { TRD = TR.en; trUnknown = 0; trComposed = false; out = trCore(s); if (trUnknown > 0) TR.miss.add(s); else if (trComposed) TR.comp.add(s); }
  else {
    TRD = TR.loc; trUnknown = 0; trComposed = false;
    out = trCore(s);
    if (trUnknown > 0) {
      // Tidak lengkap di kamus bahasa ini: pakai kalimat Inggris utuh (kalau memang teks Indonesia).
      TRD = TR.en; trUnknown = 0;
      const en = trCore(s);
      out = en; TR.miss.add(s);
    } else if (trComposed) TR.comp.add(s);
  }
  out = trGlyphs(out);
  TR.cache.set(s, out);
  return out;
}
// Naskah obrolan berpasangan (Indonesia, Inggris). Filipino/Melayu dari kamus dengan kunci teks Indonesia.
function pick2(id, en) {
  if (LANG === 'id') return id;
  if (LANG === 'en' || !id) return en;
  if (!TR.map) trBuild();
  const v = TR.map.get(id) !== undefined ? TR.map.get(id) : TR.map.get(String(id).trim());
  if (v !== undefined) return v;
  TR.miss.add(id);
  return en;
}
// Untuk pemeriksaan: teks yang tidak punya terjemahan di bahasa aktif, dan aturan Inggris yang belum punya pasangan.
function trReport() {
  if (!TR.map) trBuild();
  const own = LANG === 'fil' ? TR_RULES_FIL : LANG === 'ms' ? TR_RULES_MS : TR_RULES;
  const rulesMissing = TR_RULES.filter(([re]) => !own.some(r => String(r[0]) === String(re))).map(r => String(r[0]));
  return { lang: LANG, miss: [...TR.miss], composed: [...TR.comp], rulesMissing };
}
function setLang(next) {
  LANG = LANGS.includes(next) ? next : 'id';
  TR.cache.clear(); TR.map = null;
  try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* penyimpanan tidak tersedia */ }
}

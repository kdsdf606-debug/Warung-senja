// Resep Indonesia, Malaysia, dan Filipina. Langkah masak dibuat otomatis dari bahan, bumbu, dan cara masaknya.

const RECIPE_BOOK = [
  // Indonesia
  ['rendangsapi', 'RENDANG SAPI', 'id', 'pot', 'PADANG, KAYA REMPAH', ['beef+', 'bumbu'], ['santan', 'lengkuas', 'serai', 'kunyit'], ['#3f2118', '#6b3a22', '#a8652f']],
  ['ayamlengkuas', 'AYAM LENGKUAS', 'id', 'wok', 'GURIH DAN HARUM', ['ayam+'], ['lengkuas', 'kunyit', 'ketumbar'], ['#7c4a22', '#c9812f', '#e9c27a']],
  ['miejawa', 'MIE GORENG JAWA', 'id', 'wok', 'MANIS KECAP', ['mie', 'egg', 'kol+'], ['kemiri', 'lada'], ['#5a3320', '#94602f', '#d2a058'], ['kecap']],
  ['sayurasem', 'SAYUR ASEM', 'id', 'pot', 'SEGAR DAN ASAM', ['tomat+', 'kol+'], ['asam', 'lengkuas', 'salam'], ['#8f6b2c', '#c49a45', '#ead07f']],
  ['rawon', 'RAWON', 'id', 'pot', 'KUAH HITAM JAWA TIMUR', ['beef+', 'bumbu'], ['kemiri', 'serai', 'lengkuas'], ['#1f1614', '#3a2822', '#5f463a']],
  ['opor', 'OPOR AYAM', 'id', 'pot', 'KUAH SANTAN LEMBUT', ['ayam+', 'shallot+'], ['santan', 'ketumbar', 'serai'], ['#c9a765', '#ecd39a', '#fbeecb']],
  ['capcay', 'CAP CAY', 'id', 'wok', 'TUMIS SAYUR UDANG', ['wortel+', 'kol+', 'udang+'], ['lada'], ['#6f8a4a', '#c98a45', '#e8c98a'], ['tiram']],
  ['ikanbalado', 'IKAN BALADO', 'id', 'wok', 'PEDAS MINANG', ['ikan+', 'bumbu'], ['asam'], ['#7a241c', '#b6382c', '#e0705a']],
  ['tongseng', 'TONGSENG KAMBING', 'id', 'pot', 'MANIS PEDAS SOLO', ['kambing+', 'kol+', 'tomat+'], ['gulamerah', 'ketumbar', 'kunyit'], ['#5a3320', '#8f5a30', '#c99a58'], ['kecap']],
  ['terongbalado', 'TERONG BALADO', 'id', 'wok', 'LEMBUT DAN PEDAS', ['terong+', 'bumbu'], ['gula'], ['#4a2438', '#a8382c', '#d9705a']],
  ['bebekgoreng', 'BEBEK GORENG', 'id', 'wok', 'GURIH SAMBAL SURABAYA', ['bebek+', 'bumbu'], ['kunyit', 'ketumbar'], ['#4f2a1a', '#8f5228', '#d09a58']],
  ['gulaikambing', 'GULAI KAMBING', 'id', 'pot', 'KUAH KUNING BEREMPAH', ['kambing+', 'bumbu'], ['santan', 'kunyit', 'ketumbar', 'jinten'], ['#a8611f', '#dc9838', '#f4ca6c']],
  ['sopiga', 'SOP IGA', 'id', 'pot', 'BENING DAN HANGAT', ['beef+', 'wortel+', 'kentang+'], ['pala', 'lada', 'cengkeh'], ['#a88a55', '#d8bd80', '#f2e2b0']],
  ['ricarica', 'AYAM RICA RICA', 'id', 'wok', 'PEDAS MANADO', ['ayam+', 'bumbu', 'tomat+'], ['jahe', 'serai', 'jeruk'], ['#8a2318', '#cf4630', '#ef8a62']],
  ['cumiasam', 'CUMI ASAM MANIS', 'id', 'wok', 'SEGAR DAN LEMBUT', ['cumi+', 'tomat+'], ['gula'], ['#a83f2c', '#e0704a', '#f6d2bc'], ['cuka']],
  ['udangbalado', 'UDANG BALADO', 'id', 'wok', 'PEDAS GURIH MINANG', ['udang+', 'bumbu'], ['asam', 'bawanggoreng'], ['#8a2a1c', '#d24a30', '#f29a70']],
  ['perkedel', 'PERKEDEL KENTANG', 'id', 'wok', 'GORENG LEMBUT', ['kentang~'], ['lada', 'bawanggoreng', 'pala'], ['#8a5a26', '#d09a48', '#f0d08a']],
  ['bakwan', 'BAKWAN SAYUR', 'id', 'wok', 'GORENGAN RENYAH', ['wortel~', 'kol~'], ['lada', 'ketumbar'], ['#8a5f26', '#cf9440', '#a8b860']],
  ['martabaktelur', 'MARTABAK TELUR', 'id', 'wok', 'KULIT ISI BAWANG', ['kulit', 'egg', 'shallot+'], ['lada', 'kari'], ['#8f5a26', '#dca044', '#f4d488']],
  ['lodeh', 'SAYUR LODEH', 'id', 'pot', 'SANTAN SAYUR JAWA', ['terong+', 'kol+', 'wortel+'], ['santan', 'lengkuas', 'salam'], ['#c0a062', '#e8d09a', '#9fb56a']],
  // Malaysia
  ['nasilemak', 'NASI LEMAK', 'my', 'wok', 'SANTAN DAN SAMBAL', ['rice', 'bumbu', 'egg'], ['santan', 'salam', 'kacang'], ['#b98f50', '#efe3c8', '#c7473a']],
  ['nasikampung', 'NASI KAMPUNG', 'my', 'wok', 'IKAN DAN CILI', ['rice', 'bumbu', 'ikan+'], ['terasi'], ['#6d3f28', '#a9683b', '#d9a05a'], ['kecap']],
  ['pattaya', 'NASI PATTAYA', 'my', 'wok', 'BERSELIMUT TELUR', ['rice', 'egg', 'ayam+', 'tomat+'], ['lada'], ['#c99a3c', '#f0cf6b', '#fff0b0'], ['kecapasin']],
  ['meemamak', 'MEE GORENG MAMAK', 'my', 'wok', 'PEDAS GAYA MAMAK', ['mie', 'egg', 'tomat+', 'kol+'], ['cabe', 'kari'], ['#7a3320', '#b9602f', '#e8a258'], ['kecap']],
  ['kwayteow', 'CHAR KWAY TEOW', 'my', 'wok', 'WANGI API PENANG', ['mie', 'udang+', 'egg'], ['bawanggoreng', 'cabe'], ['#4f2f1c', '#8a5426', '#c98f4a'], ['kecapasin', 'kecap']],
  ['asamlaksa', 'ASAM LAKSA', 'my', 'pot', 'KUAH IKAN ASAM', ['mie', 'ikan+', 'bumbu'], ['asam', 'serai', 'lengkuas'], ['#8f4a2c', '#c9743f', '#eab06f']],
  ['currylaksa', 'KARI LAKSA', 'my', 'pot', 'SANTAN PEDAS', ['mie', 'udang+', 'bumbu'], ['santan', 'kari', 'serai'], ['#b9662a', '#e39a3f', '#f6cf7c']],
  ['rendangtok', 'RENDANG TOK', 'my', 'pot', 'PERAK, PEKAT', ['beef+', 'bumbu'], ['santan', 'kayumanis', 'lawang', 'kapulaga'], ['#2f1a12', '#54301c', '#8a5430']],
  ['masakmerah', 'AYAM MASAK MERAH', 'my', 'wok', 'TOMAT PEDAS MANIS', ['ayam+', 'bumbu', 'tomat+'], ['gula', 'kayumanis', 'lawang'], ['#7a1f18', '#c23a2e', '#e8735a']],
  ['ayampercik', 'AYAM PERCIK', 'my', 'wok', 'BAKAR SANTAN KELANTAN', ['ayam+', 'shallot+'], ['santan', 'kunyit', 'serai'], ['#8a4f22', '#d08a3a', '#f0c878']],
  ['sambaludang', 'SAMBAL UDANG', 'my', 'wok', 'PEDAS MANIS', ['udang+', 'bumbu'], ['asam', 'gula'], ['#8f2a1f', '#d04f33', '#f09a6a']],
  ['sotongsambal', 'SOTONG SAMBAL', 'my', 'wok', 'CUMI PEDAS', ['cumi+', 'bumbu'], ['asam', 'terasi'], ['#7a241c', '#c2452f', '#f0d2c0']],
  ['asampedas', 'IKAN ASAM PEDAS', 'my', 'pot', 'MELAKA, ASAM PEDAS', ['ikan+', 'bumbu', 'tomat+'], ['asam', 'kunyit'], ['#8f2f1f', '#c9502f', '#ec9460']],
  ['karikepala', 'KARI IKAN', 'my', 'pot', 'KARI TERONG SANTAN', ['ikan+', 'terong+'], ['santan', 'kari', 'jinten'], ['#a8561f', '#dc8f35', '#f4c46a']],
  ['kariayam', 'KARI AYAM', 'my', 'pot', 'KENTANG DAN SANTAN', ['ayam+', 'kentang+'], ['santan', 'kari', 'kayumanis'], ['#b0611f', '#e09a38', '#f6cd72']],
  ['supkambing', 'SUP KAMBING', 'my', 'pot', 'HANGAT BEREMPAH', ['kambing+', 'wortel+', 'kentang+'], ['ketumbar', 'lada', 'jinten', 'lawang'], ['#a8854a', '#d6b673', '#f0dca4']],
  ['kurma', 'KURMA DAGING', 'my', 'pot', 'LEMBUT TIDAK PEDAS', ['beef+', 'kentang+'], ['santan', 'ketumbar', 'jinten', 'kapulaga'], ['#b98f50', '#e3c07a', '#f8e4b0']],
  ['murtabak', 'MURTABAK', 'my', 'wok', 'KULIT ISI DAGING', ['kulit', 'egg', 'beef+'], ['kari', 'ketumbar'], ['#8a5426', '#d99a3f', '#f2cf7c']],
  ['cucurudang', 'CUCUR UDANG', 'my', 'wok', 'GORENGAN UDANG', ['udang~'], ['kunyit'], ['#7c4a22', '#c9812f', '#efc070']],
  ['ketamlemak', 'KETAM MASAK LEMAK', 'my', 'pot', 'KEPITING SANTAN', ['kepiting+', 'kentang+'], ['santan', 'kunyit', 'serai'], ['#c9702f', '#eeb04f', '#fbdf96']],
  ['ayamberempah', 'AYAM BEREMPAH', 'my', 'wok', 'GORENG SERAI KUNYIT', ['ayam+', 'shallot+'], ['serai', 'kunyit', 'ketumbar', 'jinten'], ['#7a4418', '#c47e2c', '#ecc070']],
  ['ikanbakar', 'IKAN BAKAR', 'my', 'wok', 'SAMBAL ASAM BAKAR', ['ikan+', 'bumbu'], ['kunyit', 'asam', 'santan'], ['#5a2c1a', '#a8542c', '#e09a5c']],
  ['lemakcili', 'LEMAK CILI API', 'my', 'pot', 'NEGERI SEMBILAN', ['ayam+', 'bumbu'], ['santan', 'kunyit'], ['#c98a24', '#efbb3f', '#fbe08a']],
  ['sambaltelur', 'SAMBAL TELUR', 'my', 'wok', 'TELUR SAMBAL MANIS', ['egg', 'bumbu'], ['gula', 'asam'], ['#8f2c1f', '#d4553a', '#f8e2a8']],
  ['supayam', 'SUP AYAM', 'my', 'pot', 'REMPAH KAYU MANIS', ['ayam+', 'wortel+', 'kentang+'], ['lada', 'kayumanis', 'lawang', 'cengkeh'], ['#b0935a', '#dcc488', '#f4e6b8']],
  ['meerebus', 'MEE REBUS', 'my', 'pot', 'KUAH KENTANG MANIS', ['mie', 'egg', 'kentang+'], ['kacang', 'gula'], ['#a8682a', '#d9983f', '#f0c878']],
  ['meesup', 'MEE SUP', 'my', 'pot', 'KUAH AYAM RINGAN', ['mie', 'ayam+', 'kol+'], ['lada', 'bawanggoreng'], ['#b39a62', '#dfc994', '#f5e8c0'], ['kecapasin']],
  ['nasicina', 'NASI GORENG CINA', 'my', 'wok', 'TELUR DAN UDANG', ['rice', 'egg', 'udang+'], ['lada'], ['#b98a3a', '#e8c468', '#f8e6a8'], ['kecapasin']],
  ['dagingkicap', 'DAGING KICAP', 'my', 'wok', 'MANIS KECAP', ['beef+', 'shallot+'], ['lada', 'lawang'], ['#2f1a14', '#5a3222', '#94603a'], ['kecap']],
  ['pajeri', 'PAJERI NANAS', 'my', 'pot', 'KARI NANAS MANIS', ['nanas+', 'bumbu'], ['santan', 'kayumanis', 'lawang', 'kari'], ['#c28a24', '#ecbc42', '#fbe58a']],
  // Filipina
  ['adobomanok', 'ADOBONG MANOK', 'ph', 'wok', 'AYAM MARINASI CUKA KECAP', ['ayam+', 'bawangputih+', 'shallot+'], ['lada', 'gula'], ['#3a2216', '#6b3f24', '#a8703e']],
  ['adobobabi', 'ADOBONG BABI', 'ph', 'wok', 'BABI MARINASI CUKA KECAP', ['babi+', 'bawangputih+', 'shallot+'], ['lada', 'gula'], ['#33201a', '#6a4030', '#a56e48']],
  ['sinigangbaka', 'SINIGANG NA BAKA', 'ph', 'pot', 'SUP SAPI ASAM SEGAR', ['beef+', 'tomat+', 'kol+'], ['asam', 'lada'], ['#9a7a3a', '#c9a85a', '#e8d49a'], ['kecapikan']],
  ['sinigangipon', 'SINIGANG NA HIPON', 'ph', 'pot', 'SUP UDANG ASAM', ['udang+', 'tomat+', 'terong+'], ['asam', 'jahe'], ['#c06a3a', '#e8a060', '#f6d6a8'], ['kecapikan']],
  ['karekare', 'KARE-KARE', 'ph', 'pot', 'SAPI KUAH KACANG', ['beef+', 'terong+', 'kol+'], ['kacang', 'bawanggoreng', 'gula'], ['#9a4a1f', '#d07a2f', '#f0b060']],
  ['tinola', 'TINOLA', 'ph', 'pot', 'SUP AYAM JAHE', ['ayam+', 'bawangputih+', 'kol+'], ['jahe', 'lada'], ['#b8a46a', '#e0d09a', '#f6ecc8'], ['kecapikan']],
  ['bulalo', 'BULALO', 'ph', 'pot', 'SUP SUMSUM SAPI BATANGAS', ['beef+', 'kentang+', 'kol+'], ['lada', 'bawanggoreng'], ['#a8905a', '#d6c088', '#f2e6bc'], ['kecapikan']],
  ['pancitcanton', 'PANCIT CANTON', 'ph', 'wok', 'MIE PESTA ULANG TAHUN', ['mie', 'ayam+', 'wortel+', 'kol+'], ['lada', 'bawanggoreng'], ['#8a5a26', '#c98e40', '#e6c27a'], ['kecapasin', 'tiram']],
  ['lumpiashanghai', 'LUMPIANG SHANGHAI', 'ph', 'wok', 'LUMPIA DAGING RENYAH', ['kulit', 'beef+', 'wortel+'], ['lada', 'bawanggoreng'], ['#9a5a1e', '#d6913a', '#f2c878'], ['kecapasin']],
  ['lumpianggulay', 'LUMPIANG GULAY', 'ph', 'wok', 'LUMPIA SAYUR', ['kulit', 'wortel+', 'kol+', 'kentang+'], ['lada'], ['#8a6a26', '#c9a040', '#a8b860'], ['kecapasin']],
  ['tortangtalong', 'TORTANG TALONG', 'ph', 'wok', 'TELUR DADAR TERONG', ['terong+', 'egg'], ['lada', 'kaldu'], ['#6a3a4a', '#c99a3f', '#f2d47a']],
  ['bistek', 'BISTEK TAGALOG', 'ph', 'wok', 'SAPI KECAP JERUK', ['beef+', 'shallot+', 'jeruk+'], ['lada'], ['#2f1a14', '#5a3222', '#c9b060'], ['kecapasin']],
  ['inasal', 'CHICKEN INASAL', 'ph', 'wok', 'AYAM BAKAR BACOLOD', ['ayam+', 'jeruk+', 'bawangputih+'], ['serai', 'jahe', 'gula'], ['#8a3a18', '#d0702c', '#f0b05a'], ['cuka']],
  ['ginataanghipon', 'GINATAANG HIPON', 'ph', 'pot', 'UDANG SANTAN', ['udang+', 'kentang+'], ['santan', 'jahe'], ['#d08a4a', '#eeb878', '#fbe2b8'], ['kecapikan']],
  ['ginataangmanok', 'GINATAANG MANOK', 'ph', 'pot', 'AYAM SANTAN JAHE', ['ayam+', 'kentang+', 'wortel+'], ['santan', 'jahe', 'lada'], ['#c9a060', '#eccf98', '#fbf0d0'], ['kecapikan']],
  ['ginataangalimasag', 'GINATAANG ALIMASAG', 'ph', 'pot', 'KEPITING SANTAN', ['kepiting+', 'terong+'], ['santan', 'jahe', 'cabe'], ['#c8642a', '#eea050', '#fbdcaa']],
  ['bicolexpress', 'BICOL EXPRESS', 'ph', 'wok', 'PEDAS SANTAN BICOL', ['beef+', 'bumbu'], ['santan', 'terasi'], ['#a8542a', '#d88a48', '#f2c890']],
  ['caldereta', 'KALDERETANG BAKA', 'ph', 'pot', 'SAPI KUAH TOMAT', ['beef+', 'kentang+', 'wortel+', 'tomat+'], ['laurel', 'lada', 'cabe'], ['#8a2a1a', '#c84a2c', '#ec8a5a']],
  ['afritada', 'AFRITADA', 'ph', 'pot', 'AYAM KUAH TOMAT', ['ayam+', 'kentang+', 'wortel+', 'tomat+'], ['laurel', 'lada'], ['#a83a24', '#dc6a3c', '#f4a874'], ['kecapikan']],
  ['pinakbet', 'PINAKBET', 'ph', 'wok', 'SAYUR ILOCOS', ['terong+', 'tomat+', 'udang+'], ['terasi', 'bawanggoreng'], ['#4a5a2a', '#8a8a3a', '#d0703a']],
  ['arrozcaldo', 'ARROZ CALDO', 'ph', 'pot', 'BUBUR AYAM JAHE', ['rice', 'ayam+'], ['jahe', 'bawanggoreng', 'lada'], ['#d8b860', '#f0dc98', '#fbf2d2'], ['kecapikan']],
  ['sinangag', 'SINANGAG', 'ph', 'wok', 'NASI GORENG BAWANG PUTIH', ['rice', 'bawangputih+'], ['bawanggoreng', 'lada'], ['#c9a050', '#eeda98', '#fbf4d6']],
  ['tapsilog', 'TAPSILOG', 'ph', 'wok', 'SAPI, NASI, TELUR', ['beef+', 'rice', 'egg'], ['bawanggoreng', 'gula'], ['#5a2e1c', '#e8c468', '#fff0b0'], ['kecapasin']],
  ['tocilog', 'TOCILOG AYAM', 'ph', 'wok', 'AYAM MANIS, NASI, TELUR', ['ayam+', 'rice', 'egg'], ['gula', 'lada'], ['#b83a2a', '#e8c468', '#fff0b0'], ['kecapasin']],
  ['daingisda', 'DAING NA BANGUS', 'ph', 'wok', 'IKAN GORENG CUKA', ['ikan+', 'bawangputih+'], ['lada'], ['#7a4a22', '#c98a40', '#efc878'], ['cuka']],
  ['paksiw', 'PAKSIW NA ISDA', 'ph', 'pot', 'IKAN REBUS CUKA JAHE', ['ikan+', 'terong+'], ['jahe', 'lada'], ['#8a7a4a', '#b8a870', '#e0d4a8'], ['cuka']],
  ['camaronrebosado', 'CAMARON REBOSADO', 'ph', 'wok', 'UDANG GORENG TEPUNG', ['udang~'], ['lada', 'kaldu'], ['#c9782a', '#efb050', '#fbe0a0']],
  ['okoy', 'OKOY', 'ph', 'wok', 'BAKWAN UDANG RENYAH', ['udang~', 'wortel~'], ['lada'], ['#b0682a', '#e09a48', '#f4cc88']],
  ['turon', 'TURON', 'ph', 'wok', 'LUMPIA PISANG MANIS', ['kulit', 'banana+'], ['gula', 'kayumanis'], ['#9a5a1a', '#d89a3a', '#f6d27a']],
];

function recipeSteps(r) {
  const steps = [], pot = r.method === 'pot', vessel = pot ? 'PANCI' : 'WAJAN', label = f => FOOD_LABEL[f] || 'BAHAN', added = new Set();
  const add = (key, n, v, spot, text, extra) => { if (!added.has(key)) { added.add(key); steps.push({ key, n, v, spot, text, ...extra }); } };
  // Adonan: tepung, air, kocok adalah langkah resmi (dulu tersembunyi di dalam satu langkah). 'dough' dipakai panduan untuk tahu jenis adonannya.
  const batter = (kind, val) => {
    const dough = { kind, val };
    add('dFlour', 'TEPUNG KE MANGKUK', LEFT, 'flour', kind === 'mk' ? 'SERET TEPUNG DARI KARUNG KE MANGKUK, BUAT ADONAN KENTAL' : 'SERET TEPUNG DARI KARUNG KE MANGKUK', { dough });
    add('dWater', 'AIR KE MANGKUK', LEFT, 'dough', 'ISI GELAS DI KERAN, TUANG AIR KE MANGKUK', { dough });
    add('dMix', 'KOCOK ADONAN', LEFT, 'dough', 'PEGANG KOCOKAN, ADUK DI MANGKUK SAMPAI RATA', { dough });
    return dough;
  };
  const cut = type => add('cut:' + type, 'IRIS ' + label(type), LEFT, 'board', 'TARUH ' + label(type) + ' DI TALENAN');
  [...r.items].sort((a, b) => (b === 'bumbu') - (a === 'bumbu')).forEach(f => {
    if (f === 'bumbu') {
      add('cutChili', 'IRIS CABAI', LEFT, 'board', 'TARUH CABAI DI TALENAN');
      add('cutShallot', 'IRIS BAWANG', LEFT, 'board', 'TARUH BAWANG DI TALENAN');
      if (pot) {
        add('toCobek', 'KE BLENDER', LEFT, 'blender', 'KUAH BUTUH BUMBU HALUS, BAWA IRISAN KE BLENDER');
        add('ground', 'BLENDER BUMBU', LEFT, 'blender', 'TAHAN TOMBOL BLENDER SAMPAI HALUS');
      } else {
        add('toCobek', 'KE COBEK', LEFT, 'cobek', 'TUMISAN BUTUH BUMBU ULEK, BAWA IRISAN KE COBEK');
        add('ground', 'ULEK BUMBU', LEFT, 'cobek', 'PEGANG ULEKAN, GOSOK DI COBEK');
      }
    } else if (f === 'mie' || f === 'kulit') {
      const dough = batter('mk', f);
      if (f === 'mie') {
        add('dRoll', 'GILAS ADONAN', LEFT, 'dough', 'AMBIL ADONAN, GILAS DI TALENAN', { dough });
        add('mk:mie', 'IRIS MIE', LEFT, 'dough', 'IRIS KULIT JADI MIE', { dough });
      } else add('mk:kulit', 'GILAS KULIT', LEFT, 'dough', 'AMBIL ADONAN, GILAS DI TALENAN', { dough });
    }
    else if (f.endsWith('~')) { const type = f.slice(0, -1); cut(type); const dough = batter('bat', type); add('bat:' + type, 'BALUR ' + label(type), LEFT, 'board', 'CELUP IRISAN KE MANGKUK ADONAN', { dough }); }
    else if (f.endsWith('+')) cut(f.slice(0, -1));
  });
  if (pot) {
    add('fill', 'ISI AIR PANCI', RIGHT, 'sink', 'ISI PANCI DI WASTAFEL SAMPAI PENUH');
    add('boil', 'DIDIHKAN', RIGHT, 'knobR', 'NYALAKAN API KANAN, BAHAN BARU MATANG DI AIR PANAS');
  }
  else {
    add('oil', 'TUANG MINYAK', RIGHT, 'minyak', 'TUANG MINYAK KE WAJAN, AGAR BAHAN TIDAK LENGKET');
    add('fire', 'NYALAKAN API', RIGHT, 'knobL', 'NYALAKAN API KIRI SUPAYA WAJAN PANAS');
  }
  r.items.forEach(f => add((pot ? 'pin:' : 'in:') + f, label(f) + ' KE ' + vessel, LEFT, 'board', 'BAWA ' + label(f) + ' KE ' + vessel));
  (r.sauces || []).forEach(id => add('sc:' + id, 'TUANG ' + SAUCE_BY_ID[id].name, RIGHT, id, 'TUANG ' + SAUCE_BY_ID[id].name + ' KE ' + vessel + ' SAMPAI ZONA KUNING'));
  r.spices.forEach(id => add('sp:' + id, spiceVerb(id) + ' ' + SPICE_BY_ID[id].name, RIGHT, pot ? 'pot' : 'wok', 'AMBIL ' + SPICE_BY_ID[id].name + ' DARI LEMARI'));
  if (pot) {
    add('potSalt', 'TABUR GARAM', RIGHT, 'salt', 'TABUR GARAM DI ATAS PANCI, AGAR KUAH BERASA');
    add('simmer', 'REBUS', RIGHT, 'pot', 'TUNGGU KUAH MATANG DAN BUMBU MERESAP, LIHAT METER DI PANCI');
    add('bowlOut', 'SIAPKAN MANGKUK', RIGHT, 'bowls', 'TARUH MANGKUK DI ALAS PIRING');
    add('ladled', 'CIDUK KUAH', RIGHT, 'ladle', 'CIDUK KUAH, TUANG KE MANGKUK SAMPAI ZONA KUNING');
    add('served', 'SAJIKAN', RIGHT, 'mat', 'BAWA MANGKUK KE TEMPAT SAJI');
  } else {
    add('salt', 'TABUR GARAM', RIGHT, 'salt', 'GOYANGKAN GARAM SAMPAI ZONA KUNING, AGAR MASAKAN BERASA');
    add('cooked', 'MASAK', RIGHT, 'spatula', 'PEGANG SUTIL, ADUK SAMPAI MATANG, AGAR TIDAK GOSONG');
    add('plateOut', 'SIAPKAN PIRING', RIGHT, 'plates', 'TARUH PIRING DI ALAS PIRING');
    add('plated', 'ANGKAT MASAKAN', RIGHT, 'wok', 'PEGANG GAGANG WAJAN, MIRINGKAN KE PIRING');
    add('served', 'SAJIKAN', RIGHT, 'mat', 'BAWA PIRING KE TEMPAT SAJI');
  }
  return steps;
}

RECIPE_BOOK.forEach(([id, name, region, method, note, items, spices, art, sauces]) => {
  const r = { name, note, region, method, items, spices, art, sauces: sauces || [], auto: true, wok: method === 'wok' ? items : [] };
  if (method === 'pot') { r.soup = items; SOUP_COLORS[id] = art; }
  r.steps = recipeSteps(r);
  RECIPES[id] = r;
  DISH_NAMES[id] = name;
});

// Adobo: daging direndam dulu di mangkuk (daging, sedikit cuka, kecap asin, garam, lada), didiamkan, lalu bawang putih dan bawang merah
// ditumis di wajan, kemudian daging beserta rendamannya dituang dan dimasak sampai empuk. Gula ditaburkan di akhir.
const MARINADE_TIME = 20;
{ ['adobomanok', 'adobobabi'].forEach(id => {
  const r = RECIPES[id], meat = r.items[0], base = f => f.replace(/\+$/, ''), L = f => FOOD_LABEL[f] || 'BAHAN';
  const auto = Object.fromEntries(recipeSteps(r).map(st => [st.key, st]));
  r.marinate = { meat, time: MARINADE_TIME };
  r.steps = [
    auto['cut:' + base(meat)], auto['cut:bawangputih'], auto['cut:shallot'],
    { key: 'mBowl', n: 'SIAPKAN MANGKUK', v: RIGHT, spot: 'bowls', text: 'AMBIL MANGKUK, TARUH DI MEJA' },
    { key: 'mIn', n: L(meat) + ' KE MANGKUK', v: LEFT, spot: 'board', text: 'BAWA ' + L(meat) + ' KE MANGKUK' },
    { key: 'mSc:cuka', n: 'SEDIKIT CUKA', v: RIGHT, spot: 'cuka', text: 'TUANG VINEGAR (CUKA) KE MANGKUK, JANGAN BANYAK' },
    { key: 'mSc:kecapasin', n: 'KECAP ASIN', v: RIGHT, spot: 'kecapasin', text: 'TUANG SOY SAUCE (KECAP ASIN) KE MANGKUK' },
    { key: 'mSalt', n: 'TABUR GARAM', v: RIGHT, spot: 'salt', text: 'TABUR GARAM KE MANGKUK' },
    { key: 'mSp:lada', n: 'TABUR LADA', v: RIGHT, spot: 'wok', text: 'AMBIL PEPPER (LADA), TABUR KE MANGKUK' },
    { key: 'marinate', n: 'DIAMKAN', v: FRONT, spot: 'plate', text: 'DIAMKAN MANGKUK SAMPAI MARINASI MERESAP' },
    auto.oil, auto.fire, auto['in:bawangputih+'], auto['in:shallot+'],
    { ...auto['in:' + meat], n: 'TUANG MARINASI', text: 'TUANG ISI MANGKUK KE WAJAN' },
    auto['sp:gula'], auto.cooked, auto.plateOut, auto.plated, auto.served,
  ];
}); }

// Sup dan soto memakai bumbu halus dari blender, sama seperti masakan berkuah lain.
RECIPES.soto.steps.forEach(st => {
  if (st.key === 'toCobek') Object.assign(st, { n: 'KE BLENDER', spot: 'blender', text: 'KUAH BUTUH BUMBU HALUS, BAWA IRISAN KE BLENDER' });
  if (st.key === 'ground') Object.assign(st, { n: 'BLENDER BUMBU', spot: 'blender', text: 'TAHAN TOMBOL BLENDER SAMPAI HALUS' });
  if (st.key === 'potBumbu') Object.assign(st, { spot: 'blender', text: 'ANGKAT BLENDER, TUANG BUMBU KE PANCI' });
});

// Minuman segar dari blender.
const DRINK_BY_NAME = {};
[
  ['jusmangga', 'mangga', 'MANIS DAN SEGAR'],
  ['jusnanas', 'nanas', 'ASAM MANIS TROPIS'],
  ['juspisang', 'banana', 'KENTAL DAN LEMBUT'],
  ['jusjeruk', 'jeruk', 'ASAM PENGHILANG HAUS'],
  ['juswortel', 'wortel', 'MANIS DAN SEHAT'],
  ['justomat', 'tomat', 'SEGAR SEDIKIT ASAM'],
].forEach(([id, fruit, note]) => {
  const label = FOOD_LABEL[fruit], name = 'JUS ' + label;
  RECIPES[id] = {
    name, note, drink: fruit, wok: [], steps: [
      { key: 'cut:' + fruit, n: 'IRIS ' + label, v: LEFT, spot: 'board', text: 'TARUH ' + label + ' DI TALENAN' },
      { key: 'blIn', n: 'KE BLENDER', v: LEFT, spot: 'blender', text: 'BAWA IRISAN KE BLENDER' },
      { key: 'blWater', n: 'TAMBAH AIR', v: LEFT, spot: 'blender', text: 'BAWA GELAS AIR, TAHAN DI ATAS BLENDER' },
      { key: 'blend', n: 'BLENDER', v: LEFT, spot: 'blender', text: 'TAHAN TOMBOL BLENDER SAMPAI HALUS' },
      { key: 'jPour', n: 'TUANG KE GELAS', v: LEFT, spot: 'blender', text: 'ANGKAT BLENDER, TUANG KE GELAS' },
      { key: 'served', n: 'SAJIKAN', v: FRONT, spot: 'plate', text: 'TARUH JUS DI TEMPAT SAJI' },
    ],
  };
  DISH_NAMES[id] = name;
  DRINK_BY_NAME[name] = id;
});

// Tabel level suara hasil pengukuran lab audio (loudness K-weighted gaya EBU R128, render tanpa limiter).
// Tiap suara diarahkan ke loudness target kategorinya: tombol halus, aksi memasak sedang, jingle sedikit di atasnya,
// suasana jauh dan pelan. Dibuat otomatis oleh alat ukur (test/levels.py); angka 1 berarti tidak diubah.
const SOUND_LEVELS = {
  aisleWalk: 1.641, bagFill: 1.23, bagTie: 1.479, basketLand: 0.966, billSlide: 0.977, billSlot: 1.928, binClose: 0.851, binOpen: 1.679,
  birdChirp: 1.567, blendDone: 0.668, blenderButton: 1.413, boil: 1.012, bookClose: 1.189, bookOpen: 1.259, bookSlide: 1.012, cabinetClose: 1.429,
  cabinetOpen: 1.641, carPass: 1.95, cashIn: 1.259, ceramicDown: 0.923, ceramicPick: 1.496, chop: 1.012, chopCrisp: 1.072, chopFine: 0.977,
  chopHeavy: 0.977, chopSoft: 1.585, cleanSparkle: 1.679, clockStrike: 0.881, clockTick: 0.75, cobekDrop: 1.122, coinSlot: 1.096, coinTender: 1.288,
  coinToss: 1.148, coinsDown: 1.349, coinsPick: 1.479, combo: 0.668, cricket: 2.138, crumbs: 1.047, deny: 1.135, deskBell: 0.977, dip: 1.023,
  doorChime: 0.75, doughDone: 0.804, doughLift: 1.38, doughPlop: 1.035, drawerClose: 1.698, drawerOpen: 1.641, dripPlink: 1.549, dropBlender: 1.718,
  eatDone: 3.273, eatSip: 1.585, eatSpoon: 3.35, eggCrack: 1.318, flipUp: 5, flourCoat: 1.334, flourPour: 1.148, flourScoop: 1.429, foodBoard: 1.567,
  foodBurning: 3.02, foodPlate: 1.585, foodReady: 1.758, foodTray: 1.023, freezerClose: 1.413, freezerOpen: 0.977, fridgeClose: 1.603, fridgeOpen: 1.0,
  fritterLand: 2.018, gasOff: 2.371, gasOn: 1.161, glassDown: 0.966, glassFull: 2.851, glassPick: 3.467, guestArrive: 2.512, guestLeave: 2.291,
  gull: 1.202, gutterDrop: 2.188, inkMark: 1.303, jarDown: 1.445, jarPick: 1.622, keyDrop: 1.202, keyJingle: 1.758, keyUnhook: 1.109, kosDoor: 2.317,
  krupukCrunch: 1.161, krupukTake: 2.6, ladleScoop: 1.622, ledgerShut: 1.429, loadChime: 1.514, lunasStamp: 1.698, marketDoor: 1.585, metalDown: 0.661,
  mixDone: 0.804, noteTender: 1.679, orderBell: 0.759, overflow: 1.274, page: 1.778, pageTurn: 1.841, penScratch: 1.738, pickBoard: 1.148,
  pickEgg: 1.245, pickFood: 2.399, pickFruit: 1.189, pickMeat: 1.303, pickPack: 1.23, pickRecipe: 1.202, pickSeafood: 1.462, pickVeg: 1.175,
  pickWet: 2.163, plateDown: 0.912, platePick: 1.148, plateSlide: 1.318, plugIn: 1.175, plugOut: 1.012, potDrop: 1.072, potEmpty: 1.189,
  potFull: 2.483, pourDone: 0.519, radioClick: 3.126, radioTune: 1.758, rainTick: 3.548, receiptPrint: 1.318, register: 1.303, riceLidClose: 1.161,
  riceLidOpen: 1.413, riceScoop: 1.349, riceTick: 3.126, rooster: 0.785, saveChime: 2.018, scanBeep: 1.567, scanVoid: 1.096, scoopPaste: 1.148,
  serveBell: 0.638, shutterRoll: 1.758, shutterSlam: 1.318, signFlip: 1.303, slice: 2.754, softPlace: 1.567, spatulaScoop: 3.126, stamp: 1.189,
  stampLift: 1.514, 'stars:1': 0.733, 'stars:2': 0.582, 'stars:3': 0.55, storeReturn: 1.072, streetDoor: 2.483, switch: 1.035, tapOff: 1.799,
  tapOn: 1.718, thunder: 1.603, ticket: 2.265, timeFlow: 1.862, 'toolDown:batterBowl': 1.259, 'toolDown:blender': 1.349, 'toolDown:garam': 1.531,
  'toolDown:kecap': 1.109, 'toolDown:knife': 1.862, 'toolDown:lap': 2.723, 'toolDown:other': 2.265, 'toolDown:pestle': 1.718, 'toolDown:pin': 1.82,
  'toolDown:pot': 0.624, 'toolDown:wok': 0.513, 'toolPick:garam': 1.884, 'toolPick:kecap': 1.429, 'toolPick:knife': 4.898, 'toolPick:lap': 4.842,
  'toolPick:other': 3.126, 'toolPick:pestle': 3.236, 'toolPick:pin': 1.698, 'toolPick:pot': 0.923, 'toolPick:wok': 1.0, tossWhoosh: 1.718,
  trash: 1.718, trayDown: 1.148, trayPick: 1.012, trayRack: 0.989, turnView: 3.936, uiClose: 1.778, uiOpen: 2.113, uiTap: 0.822, utensil: 1.216,
  vendorTek: 2.917, vendorTing: 2.427, wakeChime: 1.072, whiskPick: 3.631, wipeDone: 1.531, wokDrop: 1.679, wokToss: 1.995,
};
// Penguat tekstur loop (dikalikan dengan puncak bawaan LOOP_DEF).
const LOOP_LEVELS = {
  blend: 1.109, boil: 1.135, drain: 1.259, fan: 0.776, fridge: 0.977, grind: 1.202, murmur: 1.841, nightBed: 1.549, pour: 1.084, rain: 1.303,
  roll: 1.679, room: 1.862, rub: 0.912, scrub: 1.072, shake: 1.109, stir: 0.891, storeHum: 1.622, surf: 2.291, tap: 0.861, traffic: 1.303,
  whisk: 1.274, wind: 1.514,
};
// Api kompor (tenang saat menyala, hidup saat menggoreng).
const FIRE_LEVELS = {
  calm: 0.601, lively: 0.629,
};
// Penguat per lagu (diukur sesudah kompresor musik) supaya semua lagu terdengar sama keras (sekitar -30 LUFS).
const SONG_LEVELS = {
  'ANGIN SAWAH': 1.029, 'BELANJA DI MAKMUR': 2.037, 'HALAMAN TENANG': 1.193, 'HUJAN SENJA': 1.817, 'JALAN SORE': 1.043, 'KOPI PAGI': 0.825,
  'LAMPU JALAN': 1.733, 'LOBI KOS SENJA': 1.024, 'NINA BOBO KAMAR 7': 1.071, 'OMBAK SENJA': 1.995, 'PASAR MALAM': 1.606, 'PULANG': 1.514,
  'RIUH PASAR': 1.913, 'SENJA DI WARUNG': 1.274, 'SORE DI WARUNG': 1.445, 'TOKO KECIL': 2.065,
};

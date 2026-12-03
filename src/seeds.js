// Daftar benih sayur (dijual di Toko Bibit, Pasar Besar; ditanam di kebun Desa Sukamaju).
// Satu kantong benih berisi 3 bibit (`inside`) = satu kali tanam di satu slot kebun (digambar 3 rumpun). Id sama dengan id bahan di dapur (chili, tomat, ...), jadi hasil panen nanti jadi bahan itu.
// Semua angka benih diatur dari sini. price = harga satu kantong; days = lama tumbuh dalam hari game (tanaman siap panen setelah days hari sejak ditanam);
// yield = jumlah buah per panen (dipakai di bagian panen); color = warna pita kantong di toko dan petak di panel tanam.
const SEED_MAX = 99;   // batas simpan per jenis benih
const SEED_INSIDE = 3;   // jumlah bibit di dalam satu kantong
const SEEDS = [
  // Cabai (desain ketiga): 3 rumpun x 8 buah = 24 buah per panen. Harga benih = 50% dari harga beli 24 cabai di Toko Makmur (24 x Rp 1.000 = Rp 24.000), jadi Rp 12.000 per kantong.
  { id: 'chili', color: '#c9402f', name: 'CABAI', price: 12000, days: 5, yield: 24 },
  // Bawang merah (desain kedelapan): 3 rumpun x 6 umbi = 18 umbi per panen. Harga benih = 50% dari harga beli 18 bawang merah di Toko Makmur (18 x Rp 1.000 = Rp 18.000), jadi Rp 9.000 per kantong.
  { id: 'shallot', color: '#a65a64', name: 'BAWANG MERAH', price: 9000, days: 5, yield: 18 },
  // Bawang putih (desain kesembilan): 3 rumpun x 4 umbi = 12 umbi per panen. Harga benih = 50% dari harga beli 12 bawang putih di Toko Makmur (12 x Rp 1.000 = Rp 12.000), jadi Rp 6.000 per kantong.
  { id: 'bawangputih', color: '#9a8a68', name: 'BAWANG PUTIH', price: 6000, days: 5, yield: 12 },
  // Tomat (desain pertama): 3 rumpun x 6 buah = 18 buah per panen. Harga benih = 50% dari harga beli 18 tomat di Toko Makmur (18 x Rp 1.000 = Rp 18.000), jadi Rp 9.000 per kantong.
  { id: 'tomat', color: '#d2402f', name: 'TOMAT', price: 9000, days: 5, yield: 18 },
  // Wortel (desain keempat): 3 rumpun x 6 buah = 18 buah per panen. Harga benih = 50% dari harga beli 18 wortel di Toko Makmur (18 x Rp 1.000 = Rp 18.000), jadi Rp 9.000 per kantong.
  { id: 'wortel', color: '#e97f2c', name: 'WORTEL', price: 9000, days: 5, yield: 18 },
  // Kentang (desain keenam): 3 rumpun x 4 umbi = 12 umbi per panen. Harga benih = 50% dari harga beli 12 kentang di Toko Makmur (12 x Rp 1.500 = Rp 18.000), jadi Rp 9.000 per kantong.
  { id: 'kentang', color: '#b8965c', name: 'KENTANG', price: 9000, days: 5, yield: 12 },
  // Kol (desain ketujuh): 3 rumpun x 2 krop = 6 krop per panen. Harga benih = 50% dari harga beli 6 kol di Toko Makmur (6 x Rp 1.500 = Rp 9.000), jadi Rp 4.500 per kantong.
  { id: 'kol', color: '#6f9a55', name: 'KOL', price: 4500, days: 5, yield: 6 },
  // Terong (desain kedua): 3 rumpun x 4 buah = 12 buah per panen. Harga benih = 50% dari harga beli 12 terong di Toko Makmur (12 x Rp 1.500 = Rp 18.000), jadi Rp 9.000 per kantong.
  { id: 'terong', color: '#5b2f6b', name: 'TERONG', price: 9000, days: 5, yield: 12 },
];

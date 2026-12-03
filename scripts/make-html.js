// Gabungkan index.html + src/*.js (urutan sama seperti loader di index.html) -> src/gameHtml.js
// Semua di-inline jadi satu string HTML, dimuat WebView di App.js. Tidak ada aset eksternal.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// daftar & urutan script diambil dari array di index.html, jadi tidak perlu diubah dua kali
const m = html.match(/for \(const name of \[([^\]]+)\]\)/);
if (!m) throw new Error('daftar script tidak ditemukan di index.html');
const names = m[1].split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);

const scripts = names.map(n => {
  const f = path.join(root, 'src', n + '.js');
  if (!fs.existsSync(f)) throw new Error('src/' + n + '.js tidak ada');
  return '<script>\n' + fs.readFileSync(f, 'utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>';
}).join('\n');

// ganti loader dinamis dengan script inline (urutan dipertahankan)
const loader = /<script>\s*\/\/ Selalu muat[\s\S]*?<\/script>/;
if (!loader.test(html)) throw new Error('blok loader di index.html tidak dikenali');
html = html.replace(loader, () => scripts);

if (/document\.createElement\('script'\)/.test(html)) throw new Error('masih ada loader dinamis');
fs.writeFileSync(path.join(root, 'src', 'gameHtml.js'), 'module.exports = ' + JSON.stringify(html) + ';\n');
console.log('OK', names.length + ' script,', (html.length / 1024).toFixed(0) + ' KB');

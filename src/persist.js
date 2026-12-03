// Penyimpanan cadangan untuk versi APK.
// WebView Android kadang belum menulis localStorage ke disk saat aplikasi ditutup atau dimatikan sistem,
// sehingga save bisa hilang. Di APK, setiap perubahan save juga dikirim ke aplikasi (App.js) yang
// menyimpannya sebagai file di memori HP, lalu dimasukkan kembali ke localStorage saat game dibuka.
// Di browser biasa (tanpa ReactNativeWebView) file ini tidak melakukan apa-apa.
(function () {
  const PREFIX = 'warung-senja';
  const bridge = () => window.ReactNativeWebView;
  if (!bridge()) return;
  const pending = {};
  let timer = null;
  function flush() {
    if (timer) { clearTimeout(timer); timer = null; }
    const keys = Object.keys(pending);
    if (!keys.length || !bridge()) return;
    const batch = {};
    keys.forEach(k => { batch[k] = pending[k]; delete pending[k]; });
    try { bridge().postMessage(JSON.stringify({ type: 'storage', batch })); } catch (e) { /* aplikasi tidak menjawab */ }
  }
  const queue = (key, value) => {
    pending[key] = value;
    if (!timer) timer = setTimeout(flush, 1200);
  };
  const setItem = Storage.prototype.setItem, removeItem = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (key, value) {
    setItem.call(this, key, value);
    if (this === window.localStorage && String(key).startsWith(PREFIX)) queue(String(key), String(value));
  };
  Storage.prototype.removeItem = function (key) {
    removeItem.call(this, key);
    if (this === window.localStorage && String(key).startsWith(PREFIX)) queue(String(key), null);
  };
  // Dipanggil App.js saat aplikasi masuk latar belakang atau akan ditutup: simpan dulu, lalu kirim.
  window.__warungBackground = function () {
    try { window.dispatchEvent(new Event('pagehide')); } catch (e) { /* abaikan */ }
    flush();
  };
  addEventListener('pagehide', () => setTimeout(flush, 0));
  document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(flush, 0); });
})();

// Plat HUD (tombol & penanda bar atas): opak, berbingkai gelap, ada garis terang di atas dan garis emas di bawah,
// supaya tetap kelihatan di atas latar apa pun. hot = sedang disorot/ditekan.
function hudPlate(g, x, y, w, h, hot) {
  g.fillStyle = '#0f0a0d'; g.fillRect(x, y, w, h);
  g.fillStyle = hot ? '#5a3f26' : '#2a1d1f'; g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = hot ? '#8a6a3e' : '#4d3a35'; g.fillRect(x + 1, y + 1, w - 2, 1);
  g.fillStyle = hot ? '#ffd98f' : '#b98c3e'; g.fillRect(x + 1, y + h - 2, w - 2, 1);
}

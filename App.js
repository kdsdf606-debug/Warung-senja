import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, BackHandler, Linking, AppState } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import * as FileSystem from 'expo-file-system';

// hasil scripts/make-html.js (index.html + semua src/*.js dalam satu string)
const html = require('./src/gameHtml');
const BASE = 'https://warungsenja.local/'; // origin tetap -> localStorage (save game) konsisten antar sesi

// Save game juga disimpan sebagai file di HP, karena localStorage WebView bisa hilang
// kalau aplikasi ditutup sebelum sempat ditulis ke disk.
const STORE_FILE = FileSystem.documentDirectory + 'warung-senja-save.json';
const STORE_TMP = FileSystem.documentDirectory + 'warung-senja-save.tmp';

async function readStore() {
  try {
    const info = await FileSystem.getInfoAsync(STORE_FILE);
    if (!info.exists) return {};
    const data = JSON.parse(await FileSystem.readAsStringAsync(STORE_FILE));
    return data && typeof data === 'object' ? data : {};
  } catch (e) {
    return {};
  }
}

// Isi localStorage dari file sebelum game dimuat (string JSON di-escape agar aman disisipkan).
const restoreScript = data => {
  const text = JSON.stringify(JSON.stringify(data)).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return `(function(){try{var d=JSON.parse(${text});for(var k in d){if(d[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,d[k]);}}catch(e){}})();`;
};
// Skrip pemulihan diletakkan paling awal di HTML, jadi pasti jalan sebelum game membaca save.
const withRestore = data => html.replace('<script>', () => '<script>' + restoreScript(data) + '</script>\n<script>');

// tombol back = tombol Escape di game: buka menu jeda (dari jalan/toko), kembali dari layar menu, atau lanjutkan.
// Tekan back 2x cepat (< 0.7 dtk) untuk keluar dari aplikasi.
const BACK_JS = `(function(){try{window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));}catch(e){}})();true;`;
const SAVE_NOW_JS = `(function(){try{window.__warungBackground&&window.__warungBackground();}catch(e){}})();true;`;
// Suara game: dipelankan lalu dihentikan saat aplikasi ke latar belakang, dinyalakan lagi pelan saat kembali.
const AUDIO_JS = on => `(function(){try{window.__warungAudio&&window.__warungAudio(${on ? 'true' : 'false'});}catch(e){}})();true;`;

export default function App() {
  const webRef = useRef(null);
  const lastBack = useRef(0);
  const store = useRef(null);
  const writing = useRef(Promise.resolve());
  const [boot, setBoot] = useState(null);

  useEffect(() => {
    readStore().then(data => { store.current = data; setBoot(withRestore(data)); });
  }, []);

  // Tulis ke file sementara lalu pindahkan, supaya file save tidak rusak kalau HP mati di tengah penulisan.
  const writeStore = useCallback(() => {
    const text = JSON.stringify(store.current || {});
    writing.current = writing.current.then(async () => {
      try {
        await FileSystem.writeAsStringAsync(STORE_TMP, text);
        await FileSystem.moveAsync({ from: STORE_TMP, to: STORE_FILE });
      } catch (e) {
        try { await FileSystem.writeAsStringAsync(STORE_FILE, text); } catch (err) { /* penyimpanan HP penuh */ }
      }
    });
    return writing.current;
  }, []);

  const onMessage = useCallback(e => {
    let msg;
    try { msg = JSON.parse(e.nativeEvent.data); } catch (err) { return; }
    if (!msg || msg.type !== 'storage' || !msg.batch) return;
    const data = store.current || (store.current = {});
    Object.entries(msg.batch).forEach(([k, v]) => { if (v === null) delete data[k]; else data[k] = String(v); });
    writeStore();
  }, [writeStore]);

  useEffect(() => {
    // layar penuh: sembunyikan navigation bar (usap dari tepi untuk memunculkannya sebentar)
    const immersive = () => {
      NavigationBar.setVisibilityAsync?.('hidden').catch?.(() => {});
      NavigationBar.setBehaviorAsync?.('overlay-swipe').catch?.(() => {});
      NavigationBar.setBackgroundColorAsync?.('#1d1826').catch?.(() => {});
    };
    immersive();
    const vis = NavigationBar.addVisibilityListener?.(({ visibility }) => { if (visibility === 'visible') setTimeout(immersive, 1500); });

    // aplikasi ke latar belakang (home, kunci layar, pindah app): simpan saat itu juga dan hentikan suara;
    // saat kembali aktif suara naik lagi pelan-pelan.
    const appState = AppState.addEventListener('change', state => {
      if (state !== 'active') { webRef.current?.injectJavaScript(SAVE_NOW_JS); webRef.current?.injectJavaScript(AUDIO_JS(false)); }
      else webRef.current?.injectJavaScript(AUDIO_JS(true));
    });

    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      const now = Date.now();
      if (now - lastBack.current < 700) {
        // simpan dulu, beri waktu pesan save sampai dan ditulis, baru keluar
        webRef.current?.injectJavaScript(SAVE_NOW_JS);
        setTimeout(() => { writing.current.finally(() => BackHandler.exitApp()); }, 450);
        return true;
      }
      lastBack.current = now;
      webRef.current?.injectJavaScript(BACK_JS);
      return true;
    });
    return () => { back.remove(); vis?.remove?.(); appState.remove(); };
  }, []);

  const isOwn = (u) => !u || u.startsWith(BASE) || u.startsWith('about:') || u.startsWith('data:') || u.startsWith('blob:');
  const openExternal = (u) => { if (/^https?:/i.test(u)) Linking.openURL(u).catch(() => {}); };

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {boot !== null && (
        <WebView
          ref={webRef}
          source={{ html: boot, baseUrl: BASE }}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          onMessage={onMessage}
          onShouldStartLoadWithRequest={(r) => { if (isOwn(r.url)) return true; openExternal(r.url); return false; }}
          onOpenWindow={(e) => openExternal(e.nativeEvent.targetUrl)}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          overScrollMode="never"
          bounces={false}
          setBuiltInZoomControls={false}
          androidLayerType="hardware"
          style={styles.web}
          containerStyle={styles.web}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1d1826' },
  web: { flex: 1, backgroundColor: '#1d1826' },
});

// 🎯 Direkt motor testlerinin ortak parçası: motor kodunu index.html'den çıkarır, tam sayım yapar.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
export const kok = new URL('../../', import.meta.url);
export const dosya = readFileSync(new URL('data/kapsama-tasarimlari.json', kok));
export const json = JSON.parse(dosya.toString('utf8'));
export const garantiDosya = readFileSync(new URL('data/garanti-tasarimlari.json', kok));
export const garanti = JSON.parse(garantiDosya.toString('utf8'));
export const OYUN = { super: { id: 'super', max: 60, count: 6 }, sans: { id: 'sans', max: 34, count: 5, bonusMax: 14 }, onnumara: { id: 'onnumara', max: 80, count: 10 } };
const src = readFileSync(new URL('index.html', kok), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i > 0 && j > i, 'bulunamadı: ' + a); return src.slice(i, j); };
export function motor(sahte = {}) {
  const kod = [cut('function _qtHash(', '\n'), cut('function _buRng(', 'function _buKar('), cut('function _buAyrik(', '// ═══ 📒 CANLI KARNE'),
    cut('// ═══ 🎯 DİREKT MOTOR', '// ── direkt motor sonu ──')].join('\n');
  const ad = ['getGame', 'fetch', 'showToast', 'console', '_oynYukle', '_oynModel', '_ai3Skorlar', '_kbGetDraws'];
  const v = { getGame: id => OYUN[id], fetch: async url => ({ ok: true, json: async () => String(url).includes('garanti') ? garanti : json }), showToast: () => {}, console: { warn: () => {} },
    _oynYukle: async () => ({}), _oynModel: () => null, _ai3Skorlar: () => ({ puan: null }), _kbGetDraws: () => [], ...sahte };
  return new Function(...ad, kod + '\nreturn {_direktUret,_direktKur,_direktTamAdet,_garantiGecerli,_direktTasarimGecerli,_direktSira,_direktEsleme,_direktEsle,_direktEtiketSira,_buAyrik,_buRng,_direktYukle,_direktYakinSira,_direktYakin,_aiYakinBilet,_aiTohum,_qtHash,_kimlikPuan,_dortNetGecerli,_direktKur,_YAKIN_DESEN};')(...ad.map(a => v[a]));
}
// TAM SAYIM: tüm çekilişleri gezer. Dönüş: ilk[i] = ilk kez i. bilette (0 tabanlı) 3+ net alan çekiliş sayısı.
export function tamSayim(biletler, M, K) {
  const B = 64, T = biletler.length, ilk3 = new Int32Array(B * B * B).fill(T);
  biletler.forEach((b, t) => { const s = b.slice().sort((x, y) => x - y);
    for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) for (let k = j + 1; k < K; k++) { const h = (s[i] * B + s[j]) * B + s[k]; if (t < ilk3[h]) ilk3[h] = t; } });
  const say = new Float64Array(T + 1), d = new Int32Array(K);
  (function gez(derin, bas, enk) {
    for (let v = bas; v <= M - (K - derin) + 1; v++) {
      d[derin] = v; let m = enk;
      for (let i = 0; i < derin; i++) for (let j = i + 1; j < derin; j++) { const x = ilk3[(d[i] * B + d[j]) * B + v]; if (x < m) m = x; }
      if (derin === K - 1) say[m]++; else gez(derin + 1, v + 1, m);
    }
  })(0, 1, T);
  return say;
}
export const kom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
export function oranDenetle(say, oran, M, K) {
  const top = kom(M, K); let kum = 0, enBuyuk = 0, tam = 0;
  oran.forEach((o, i) => { kum += say[i]; const p = kum / top; enBuyuk = Math.max(enBuyuk, Math.abs(p - o)); if (!tam && kum === top) tam = i + 1; });
  assert.equal(say.reduce((a, b) => a + b, 0), top, 'toplam çekiliş');
  return { toplam: top, acik: top - kum, enBuyukFark: enBuyuk, tamBilet: tam, p: n => say.slice(0, n).reduce((a, b) => a + b, 0) / top };
}
export function karisik(M, r) { const s = Array.from({ length: M }, (_, i) => i + 1); for (let i = M - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }

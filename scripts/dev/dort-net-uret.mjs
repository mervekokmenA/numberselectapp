// 4+ net (On Numara 7+) olasılıkları → data/dort-net.json. Süper/Şans: tüm çekilişler TAM SAYIM; On Numara: sabit tohumlu benzetim.
// Kullanım: node scripts/dev/dort-net-uret.mjs
import { writeFileSync } from 'node:fs';
import { json, garanti, motor, kom, kok } from '../test/direkt-ortak.mjs';

// ilk[t] = ilk kez t. bilette (0 tabanlı) 4+ net veren çekiliş sayısı; tek geçişte tüm adetler
export function dortSayim(biletler, M, K) {
  const B = 64, T = biletler.length, ilk4 = new Int32Array(B * B * B * B).fill(T);
  biletler.forEach((b, t) => { const s = b.slice().sort((x, y) => x - y);
    for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) for (let k = j + 1; k < K; k++) for (let l = k + 1; l < K; l++) {
      const h = ((s[i] * B + s[j]) * B + s[k]) * B + s[l]; if (t < ilk4[h]) ilk4[h] = t; } });
  const say = new Float64Array(T + 1), d = new Int32Array(K);
  (function gez(derin, bas, enk) {
    for (let v = bas; v <= M - (K - derin) + 1; v++) {
      d[derin] = v; let m = enk;
      for (let i = 0; i < derin; i++) for (let j = i + 1; j < derin; j++) for (let k = j + 1; k < derin; k++) {
        const x = ilk4[((d[i] * B + d[j]) * B + d[k]) * B + v]; if (x < m) m = x; }
      if (derin === K - 1) say[m]++; else gez(derin + 1, v + 1, m);
    }
  })(0, 1, T);
  return say;
}
const yuvarla = x => Math.round(x * 1e6) / 1e6;
function birikimli(say, M, K) { const top = kom(M, K); let kum = 0; return Array.from(say).slice(0, -1).map(v => (kum += v, yuvarla(kum / top))); }

const out = { surum: 1 };
for (const [gid, M, K] of [['super', 60, 6], ['sans', 34, 5]]) {
  const kap = birikimli(dortSayim(json[gid].biletler, M, K), M, K);
  const gar = birikimli(dortSayim(garanti[gid].biletler, M, K), M, K);
  out[gid] = { kapsama: kap, garanti: gar[gar.length - 1] };
  console.log(gid, [3, 10, 37, 57, 161, 571].filter(n => n <= kap.length).map(n => n + ':' + kap[n - 1]).join(' '), '| garanti', out[gid].garanti);
}
// On Numara: 80'den 22 sayı; her adedin yapısı (1..60) ayrı (_buAyrik, kimlik puanı)
const m = motor(), N = 2000000, M = 80, g = { id: 'onnumara', max: 80, count: 10 };
const bas = [], icinde = Array.from({ length: M + 1 }, () => []);
let T = 0;
for (let a = 1; a <= 60; a++) { bas.push(T); m._buAyrik(g, 10, a, 1, { puan: m._kimlikPuan(M) }).forEach(b => { b.forEach(n => icinde[n].push(T)); T++; }); }
bas.push(T);
const liste = icinde.map(l => Int32Array.from(l)), say = new Uint8Array(T), tut = new Float64Array(61), rnd = m._buRng(20261231);
const s = Array.from({ length: M }, (_, i) => i + 1);
for (let c = 0; c < N; c++) {
  say.fill(0);
  for (let i = 0; i < 22; i++) { const j = i + Math.floor(rnd() * (M - i)); const t = s[i]; s[i] = s[j]; s[j] = t; const l = liste[s[i]]; for (let x = 0; x < l.length; x++) say[l[x]]++; }
  for (let a = 0; a < 60; a++) for (let x = bas[a]; x < bas[a + 1]; x++) if (say[x] >= 7) { tut[a + 1]++; break; }
}
out.onnumara = Array.from(tut, v => yuvarla(v / N));
console.log('onnumara 7+', [3, 10, 30, 60].map(n => n + ':' + out.onnumara[n]).join(' '));
writeFileSync(new URL('data/dort-net.json', kok), JSON.stringify(out) + '\n');

// 🧲 Yakın + ayrık düzen testi: node scripts/test/yakin.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { json, garanti, OYUN, motor, tamSayim, karisik, kom, kok } from './direkt-ortak.mjs';

const m = motor(); await m._direktYukle();
const gun = i => new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10);
const perm = (a, M) => a.length === M && new Set(a).size === M && a.every(n => Number.isInteger(n) && n >= 1 && n <= M);
const on = n => m._buAyrik(OYUN.onnumara, 10, n, 1, { puan: m._kimlikPuan(80) });
const TABAN = { super: json.super.biletler, sans: json.sans.biletler, onnumara: on(10) };
const duzen = (gid, adet, sira, hedef) => { const M = OYUN[gid].max, t = TABAN[gid];
  const y = m._direktYakinSira(t, M, sira, m._YAKIN_DESEN[gid], m._aiTohum(gid, hedef));
  return { y, b: m._direktEsle(t, m._direktEsleme(t, M, y), adet) }; };

// 1) 200 tarih: geçerli permütasyon, aynı tarih aynı sonuç, 200 farklı takım
for (const gid of ['super', 'sans', 'onnumara']) {
  const M = OYUN[gid].max, sira = karisik(M, m._buRng(5)), gor = new Set();
  for (let i = 0; i < 200; i++) { const a = duzen(gid, 10, sira, gun(i)); assert(perm(a.y, M), gid + ' permütasyon');
    assert.deepEqual(a.y, duzen(gid, 10, sira, gun(i)).y); gor.add(JSON.stringify(a.b)); }
  assert.equal(gor.size, 200, gid + ' farklı takım');
}
// 2) ayrıklık
for (let i = 0; i < 20; i++) {
  const s = gid => duzen(gid, 10, karisik(OYUN[gid].max, m._buRng(i + 1)), gun(i)).b;
  assert.equal(new Set(s('super').flat()).size, 60);
  assert.equal(new Set(s('sans').slice(0, 6).flat()).size, 30);
  assert.equal(new Set(s('onnumara').slice(0, 8).flat()).size, 80);
}
// 3) 3+ tam sayımı eskisiyle AYNI
const ucSay = (b, M, K, n) => tamSayim(b, M, K).slice(0, n).reduce((a, x) => a + x, 0);
for (const [gid, n] of [['super', 10], ['sans', 10], ['sans', 37]]) {
  const g = OYUN[gid], eski = ucSay(json[gid].biletler.slice(0, n), g.max, g.count, n);
  const yeni = ucSay(duzen(gid, n, karisik(g.max, m._buRng(3)), gun(1)).b, g.max, g.count, n);
  assert.equal(yeni - eski, 0, gid + ' ' + n); console.log('3+', gid, n, '| eski', eski, '| yeni', yeni, '| %' + (yeni / kom(g.max, g.count) * 100).toFixed(2));
}
// 4) 10 bilet, 200.000 çekiliş, 50 farklı takım: en iyi bilette net+yakın
function netYakin(gid, takimlar, N) {
  const g = OYUN[gid], M = g.max, D = { super: 6, sans: 5, onnumara: 22 }[gid], rnd = m._buRng(2026), s = Array.from({ length: M }, (_, i) => i + 1), dag = new Float64Array(g.count + 1);
  const c = new Uint8Array(M + 2);
  for (let k = 0; k < N; k++) {
    c.fill(0); for (let i = 0; i < D; i++) { const j = i + Math.floor(rnd() * (M - i)); const t = s[i]; s[i] = s[j]; s[j] = t; c[s[i]] = 1; }
    let en = 0; for (const b of takimlar[k % takimlar.length]) { let x = 0; for (const n of b) if (c[n] || c[n - 1] || c[n + 1]) x++; if (x > en) en = x; }
    dag[en]++;
  }
  return esik => dag.slice(esik).reduce((a, x) => a + x, 0) / N;
}
const N = 200000, takim = gid => Array.from({ length: 50 }, (_, i) => duzen(gid, 10, karisik(OYUN[gid].max, m._buRng(100 + i)), gun(i)).b);
const hata = [];
for (const [gid, esik, sinir] of [['super', 4, .70], ['super', 5, .35], ['sans', 4, .68], ['sans', 5, .25], ['onnumara', 9, .70]]) {
  const p = netYakin(gid, takim(gid), N)(esik); console.log('net+yakın', gid, esik + '+', '%' + (p * 100).toFixed(1), '(sınır %' + sinir * 100 + ')');
  if (!(p >= sinir)) hata.push(gid + ' ' + esik + '+ ' + p);
}
// 5) eski kilitli kupon birebir aynı (yayından önceki kodun çıktısı)
const ref = JSON.parse(readFileSync(new URL('scripts/test/yakin-eski-kupon.json', kok), 'utf8'));
for (const k of ref) {
  const u = m._direktKur(k.oyun, k.hedef, k.adet, k.sira, k.arti, k.oyun === 'onnumara' ? null : json, k.oyun === 'onnumara' ? null : garanti, k.oyun === 'onnumara' ? k.tasarim : k.tasarim);
  assert.deepEqual(u.biletler, k.biletler, 'eski kupon ' + k.oyun + ' ' + k.adet);
}
// 6) AI son adımı: 10 bilette 3+ (On Numara 6+) — farklı analiz puanları
const puanlar = [() => 0, n => n, n => -n, n => Math.sin(n * 7), n => (n % 9)];
for (const gid of ['super', 'sans', 'onnumara']) {
  const g = OYUN[gid], set = puanlar.map((f, i) => m._aiYakinBilet(gid, Array.from({ length: g.max + 1 }, (_, n) => f(n)), 10, m._aiTohum(gid, gun(i))));
  set.forEach(b => { assert.equal(b.length, 10); b.forEach(t => assert.equal(new Set(t).size, g.count)); });
  assert(new Set(set.map(b => JSON.stringify(b))).size === set.length, 'analizler farklı kümeler');
  if (gid === 'onnumara') { const rnd = m._buRng(9), s = Array.from({ length: 80 }, (_, i) => i + 1); let t = 0;
    for (let k = 0; k < N; k++) { const c = new Set(); for (let i = 0; i < 22; i++) { const j = i + Math.floor(rnd() * (80 - i)); [s[i], s[j]] = [s[j], s[i]]; c.add(s[i]); }
      if (set[k % set.length].some(b => b.reduce((a, n) => a + (c.has(n) ? 1 : 0), 0) >= 6)) t++; }
    console.log('AI 6+ onnumara %' + (t / N * 100).toFixed(2)); assert(t / N >= .21);
  } else for (const b of set) { const p = ucSay(b, g.max, g.count, 10) / kom(g.max, g.count); assert(p >= (gid === 'super' ? .10 : .144), gid + ' ' + p); }
  console.log('AI', gid, 'tamam');
}
// 7) 4+ tablosu
const d = m._dortNetGecerli(JSON.parse(readFileSync(new URL('data/dort-net.json', kok), 'utf8'))); assert(d, 'dört net dosyası');
for (const [gid, n, v] of [['super', 3, .0013], ['super', 10, .0044], ['super', 57, .0248], ['super', 161, .0695], ['super', 571, .2289], ['sans', 3, .0016], ['sans', 10, .0052], ['sans', 37, .0194]])
  assert(Math.abs(d[gid].kapsama[n - 1] - v) <= .0001, gid + ' ' + n);
assert(Math.abs(d.super.garanti - .2002) <= .0001); assert(Math.abs(d.sans.garanti - .0714) <= .0001);
assert.equal(m._dortNetGecerli({ surum: 1 }), null);
// 8) bozuk girdi çökme yapmaz
for (const p of [undefined, null, [], [NaN, NaN], '<img>', new Array(5).fill(Infinity)]) {
  assert.equal(m._aiYakinBilet('super', p, 10, 1).length, 10); assert.equal(m._aiYakinBilet('onnumara', p, 10, 1).length, 10);
}
assert.deepEqual(m._aiYakinBilet('sayisal', [], 10, 1), []);
assert.equal(m._aiYakinBilet('super', [], NaN, NaN).length, 1);
const bozukSira = [1, 1, 2]; assert.equal(m._direktYakin('super', json.super.biletler, 60, bozukSira, 1), bozukSira);
assert(!m._direktKur('super', '2027-01-01', 10, null, null, json, garanti).biletler);
// _direktUret: yeni düzen, tekrarlanabilir; On Numara tasarim 1
for (const gid of ['super', 'sans', 'onnumara']) {
  const a = await m._direktUret(gid, '2027-01-03', 10), b = await m._direktUret(gid, '2027-01-03', 10);
  assert(!a.hata, a.hata); assert.deepEqual(a.biletler, b.biletler);
  const k = m._direktKur(gid, a.hedef, 10, a.sira, a.arti, gid === 'onnumara' ? null : json, gid === 'onnumara' ? null : garanti, a.tasarim);
  assert.deepEqual(k.biletler, a.biletler, gid + ' kilit yeniden kurma');
  if (gid === 'onnumara') assert.equal(a.tasarim, 1);
}
assert.equal((await m._direktUret('super', '2027-01-03', 571)).yontem, 'tasarim');
assert.deepEqual(hata, [], 'kabul sınırları');
console.log('TAMAM');

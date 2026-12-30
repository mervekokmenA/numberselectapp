// 🎯 Direkt motor testi: node scripts/test/direkt.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { dosya, json, OYUN, motor, tamSayim, oranDenetle, karisik } from './direkt-ortak.mjs';
assert.equal(createHash('sha256').update(dosya).digest('hex'), 'cd7e6536ae1332ae762f252d5a79e0cd66910c3ad2cda2c10a92acb59ee57a54', 'SHA-256');
const m = motor();
assert(m._direktTasarimGecerli(json, id => OYUN[id]), 'tasarım geçerli');
// bozuk dosyalar reddedilir
const boz = f => { const k = structuredClone(json); f(k); assert.equal(m._direktTasarimGecerli(k, id => OYUN[id]), null); };
boz(k => { k.super.biletler[0][0] = 61; });
boz(k => { k.super.biletler[0][0] = k.super.biletler[0][1]; });
boz(k => { k.sans.biletler[0].pop(); });
boz(k => { k.sans.biletler[1] = k.sans.biletler[0].slice(); });
boz(k => { k.super.oran.pop(); });
boz(k => { k.sans.biletler[0][0] = '<img>'; });
boz(k => { delete k.surum; });
// Şans Topu tam sayım (278.256 çekiliş), tasarım + rastgele eşleme
const s = oranDenetle(tamSayim(json.sans.biletler, 34, 5), json.sans.oran, 34, 5);
assert.equal(s.acik, 0); assert(s.enBuyukFark < 1e-5, 'Şans oran farkı ' + s.enBuyukFark);
for (let d = 1; d <= 3; d++) {
  const e = m._direktEsleme(json.sans.biletler, 34, karisik(34, m._buRng(d)));
  assert.equal(new Set(e.slice(1)).size, 34, 'birebir');
  const r = oranDenetle(tamSayim(m._direktEsle(json.sans.biletler, e, 273), 34, 5), json.sans.oran, 34, 5);
  assert.equal(r.acik, 0); assert(r.enBuyukFark < 1e-5);
}
console.log('Şans: bilet', json.sans.biletler.length, '| açık', s.acik, '| tam', s.tamBilet, '| en büyük oran farkı', s.enBuyukFark.toExponential(1),
  '| 37/76/103/273:', [37, 76, 103, 273].map(n => (s.p(n) * 100).toFixed(2)).join(' '));
// Süper: birebir eşleme (tam sayım direkt-super-tam.test.mjs'te)
const es = m._direktEsleme(json.super.biletler, 60, karisik(60, m._buRng(9)));
assert.equal(new Set(es.slice(1)).size, 60);
// etiket sırası: ilk 3 bilet önce
const et = m._direktEtiketSira(json.super.biletler, 60);
assert.deepEqual(et.slice(0, 18), json.super.biletler.slice(0, 3).flat()); assert.equal(new Set(et).size, 60);
// sıra: az oynanan önce, eşitlikte puanı yüksek, puan yalnız eşitlikte istenir
let cag = 0; const kat = [0, 3, 1, 1, 2];
assert.deepEqual(m._direktSira(4, kat, () => { cag++; return [0, 0, 1, 5, 0]; }, 1), [3, 2, 4, 1]); assert.equal(cag, 1);
cag = 0; assert.deepEqual(m._direktSira(3, [0, 3, 1, 2], () => { cag++; return []; }, 1), [2, 3, 1]); assert.equal(cag, 0);
// _direktUret: tekrarlanabilirlik, geçerlilik, sınırlar
const gecerli = (r, g, n) => { assert(!r.hata, r.hata); assert.equal(r.adet, n); assert.equal(r.biletler.length, n);
  r.biletler.forEach(b => { assert.equal(b.main.length, g.count); assert.equal(new Set(b.main).size, g.count); assert(b.main.every(v => Number.isInteger(v) && v >= 1 && v <= g.max));
    if (g.id === 'sans') assert(b.bonus.length === 1 && b.bonus[0] >= 1 && b.bonus[0] <= 14); else assert.equal(b.bonus.length, 0); }); };
for (const [gid, n] of [['super', 10], ['super', 572], ['sans', 136], ['onnumara', 8], ['onnumara', 60]]) {
  const a = await m._direktUret(gid, '2026-12-29', n), b = await motor()._direktUret(gid, '2026-12-29', n);
  gecerli(a, OYUN[gid], n); assert.deepEqual(a.biletler, b.biletler, 'tekrarlanabilir ' + gid);
}
assert.equal((await m._direktUret('super', '2026-12-29', 5000)).adet, 572);   // tam garanti adedine ulaşınca fazlası verilmez
assert.equal((await m._direktUret('onnumara', '2026-12-29', 100)).adet, 60);
assert.notDeepEqual((await m._direktUret('super', '2026-12-29', 3)).biletler, (await m._direktUret('super', '2026-12-31', 3)).biletler);
for (const h of [['sayisal', '2026-12-29', 3], ['super', null, 3], ['super', '2026-12-29', 0]]) assert((await m._direktUret(...h)).hata);
// Şans artı: ilk 14 bilet farklı, 15. başa döner
const sa = await m._direktUret('sans', '2026-12-29', 15);
assert.equal(new Set(sa.biletler.slice(0, 14).map(b => b.bonus[0])).size, 14); assert.equal(sa.biletler[14].bonus[0], sa.biletler[0].bonus[0]);
// On Numara: ilk 8 bilet ortak sayısız (her adette) → 22 sayılık çekilişte en az bir bilette 3+ (güvercin yuvası)
for (const n of [8, 10, 30, 60]) { const r = await m._direktUret('onnumara', '2026-12-29', n);
  assert.equal(new Set(r.biletler.slice(0, 8).flatMap(b => b.main)).size, 80, 'ilk 8 ayrık ' + n); }
// tasarım yüklenemezse yedek: en çok 30 bilet
const y = await motor({ fetch: async () => ({ ok: false, status: 404 }) })._direktUret('super', '2026-12-29', 830);
gecerli(y, OYUN.super, 30); assert.equal(y.yontem, 'yedek');
// On Numara 6+ oranı (benzetim, 200.000 çekiliş)
for (const n of [30, 60]) { const r = await m._direktUret('onnumara', '2026-12-29', n), rnd = m._buRng(77); let k = 0; const N = 200000;
  const d = Uint8Array.from({ length: 80 }, (_, i) => i + 1), var_ = new Uint8Array(81), bil = r.biletler.map(b => b.main);
  for (let t = 0; t < N; t++) { var_.fill(0); for (let i = 0; i < 22; i++) { const j = i + Math.floor(rnd() * (80 - i)); const x = d[i]; d[i] = d[j]; d[j] = x; var_[d[i]] = 1; }
    for (const b of bil) { let c = 0; for (const v of b) c += var_[v]; if (c >= 6) { k++; break; } } }
  console.log('On Numara', n, 'bilet 6+:', (100 * k / N).toFixed(2) + '%'); }
// harita sabitken bile çekilişler farklı bilet verir; en az oynanan 30 sayı kümesi (ilk 5 bilet) korunur
{ const h = motor({ _oynModel: () => ({ katsayi: Array.from({ length: 61 }, (_, i) => i), egitim_bitis: '2026-12-27' }) });
  const a = await h._direktUret('super', '2026-12-29', 10), b = await h._direktUret('super', '2026-12-31', 10);
  assert.notDeepEqual(a.biletler, b.biletler);
  for (const u of [a, b]) assert.deepEqual(u.biletler.slice(0, 5).flatMap(t => t.main).sort((x, y) => x - y), Array.from({ length: 30 }, (_, i) => i + 1)); }
console.log('direkt testi geçti');

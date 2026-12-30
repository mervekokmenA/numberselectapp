// 🎯 Tam garanti takımı + eski kilitlerin yeniden kurulması: node scripts/test/garanti.test.mjs   (Süper tam sayımı: … --super)
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { garanti, garantiDosya, json, OYUN, motor, tamSayim, kom, karisik } from './direkt-ortak.mjs';
assert.equal(createHash('sha256').update(garantiDosya).digest('hex'), 'fef0f5541d878df43f5f165c3aa5b46b9e3df0b77ba0eb0775db74bc7bc17f9e', 'SHA-256');
const m = motor(), O = id => OYUN[id];
assert(m._garantiGecerli(garanti, O));
const boz = f => { const k = structuredClone(garanti); f(k); assert.equal(m._garantiGecerli(k, O), null); };
boz(k => { k.surum = 1; }); boz(k => { k.super.biletler.pop(); }); boz(k => { k.sans.biletler[0][0] = 35; });
boz(k => { k.super.biletler[0][1] = k.super.biletler[0][0]; }); boz(k => { k.sans.biletler[1] = k.sans.biletler[0].slice(); }); boz(k => { k.sans.biletler[0].push(1); });
const acik = (biletler, M, K) => kom(M, K) - tamSayim(biletler, M, K).slice(0, biletler.length).reduce((a, b) => a + b, 0);
const oyunlar = process.argv.includes('--super') ? ['sans', 'super'] : ['sans'];
for (const g of oyunlar) {
  const t = garanti[g];
  assert.equal(acik(t.biletler, t.M, t.K), 0, g + ' tasarım');
  for (let d = 1; d <= 2; d++) { const e = m._direktEsleme(t.biletler, t.M, karisik(t.M, m._buRng(d)));
    assert.equal(new Set(e.slice(1)).size, t.M, 'birebir'); assert.equal(acik(m._direktEsle(t.biletler, e, t.biletler.length), t.M, t.K), 0, g + ' eşleme ' + d); }
  const u = await m._direktUret(g, '2099-01-01', t.biletler.length);
  assert.equal(u.tasarim, 2); assert(u.tam); assert.equal(acik(u.biletler.map(b => b.main), t.M, t.K), 0, g + ' uygulama bileti');
  console.log(g, ':', t.biletler.length, 'bilet,', kom(t.M, t.K), 'çekilişin tamamında 3+ (açık 0; 2 rastgele eşleme + uygulama çıktısı)');
}
// yarısı garanti vermez
assert(acik(garanti.sans.biletler.slice(0, 68), 34, 5) > 0);
// eski kilit (sürüm 1, 830/273 bilet) eski dosyadan, sürüm 2 yeni dosyadan kurulur
const eski = m._direktTasarimGecerli(json, O), yeni = m._garantiGecerli(garanti, O);
for (const [g, n1, n2] of [['super', 830, 572], ['sans', 273, 136]]) {
  const M = OYUN[g].max, sira = karisik(M, m._buRng(5));
  const a = m._direktKur(g, '2026-12-29', n1, sira, null, eski, yeni, 1), b = m._direktKur(g, '2026-12-29', n2, sira, null, eski, yeni, 2);
  assert.equal(a.tasarim, 1); assert.equal(b.tasarim, 2); assert.equal(a.adet, n1); assert.equal(b.adet, n2);
  assert.deepEqual(a.biletler.map(x => x.main), m._direktEsle(json[g].biletler, m._direktEsleme(json[g].biletler, M, sira), n1));
  assert.deepEqual(b.biletler.map(x => x.main), m._direktEsle(garanti[g].biletler, m._direktEsleme(garanti[g].biletler, M, sira), n2));
  // sürüm 1 kaydı yeni dosyayı hiç kullanmaz; sürüm 2 ara adet eski (kapsama) dosyasından
  assert.equal(m._direktKur(g, '2026-12-29', n2, sira, null, eski, yeni, 1).tam, false);
  assert.deepEqual(m._direktKur(g, '2026-12-29', 10, sira, null, eski, yeni, 2).biletler, m._direktKur(g, '2026-12-29', 10, sira, null, eski, yeni, 1).biletler);
  // yeni dosya yoksa: %100 eski takım (830/273); sürüm 2 tam kayıt kurulamaz
  assert.equal(m._direktTamAdet(g, eski, null), n1); assert.equal(m._direktTamAdet(g, eski, yeni), n2); assert.equal(m._direktTamAdet(g, null, null), 0);
  const c = m._direktKur(g, '2026-12-29', n1, sira, null, eski, null); assert.equal(c.tasarim, 1); assert(c.tam);
  assert(m._direktKur(g, '2026-12-29', n2, sira, null, eski, null, 2).hata);
}
console.log('garanti testi geçti');

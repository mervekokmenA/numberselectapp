// ⚖️ Aynı bütçe karşılaştırması + 💾 kupon yedeği: node scripts/test/butce-yedek.test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const oku = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8'), src = oku('index.html');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i > 0 && j > i, 'bulunamadı: ' + a); return src.slice(i, j); };
const kod = [cut('const _CEKILIS_SAAT=', '// ── kilit saati sonu ──'), cut('var _BO_GRUP=', 'var _BO_ESIK='), cut('function _boPerm(', 'function _direktKilitOku('),
  cut('function _direktTamAdet(', '\n'), cut('function _boButceP(', 'const _boTL='), cut('function _boYedekCoz(', 'function _boYedekAl(')].join('\n');
const M = { super: 60, sans: 34, onnumara: 80 };
const f = new Function('getGame', '_DIREKT_OYUN', kod + '\nreturn {_boButceP,_boYedekCoz,_boYedekBirles};')(id => ({ max: M[id], bonusMax: 14 }), Object.keys(M));
const tas = JSON.parse(oku('data/kapsama-tasarimlari.json')), gar = JSON.parse(oku('data/garanti-tasarimlari.json'));
// bütçe → olasılık
const b = (g, t) => f._boButceP(g, t, tas, gar);
assert.deepEqual(b('super', 250), { adet: 10, p: tas.super.oran[9], tutar: 250 });
assert.deepEqual(b('sans', 250), { adet: 16, p: tas.sans.oran[15], tutar: 240 });
assert.deepEqual(b('sans', 100000), { adet: 136, p: 1, tutar: 2040 });
assert.deepEqual(b('super', 14300), { adet: 572, p: 1, tutar: 14300 });
assert.equal(b('super', 24).adet, 0); assert.equal(b('onnumara', 250), null); assert.equal(b('super', NaN), null);
assert.equal(f._boButceP('super', 250, null, gar), null); assert.equal(f._boButceP('super', 250, null, null), null);
for (let t = 25; t < 2000; t += 25) assert(b('sans', t).p > b('super', t).p, 'Şans ≥ Süper ' + t);
// yedek
const sira = n => Array.from({ length: n }, (_, i) => i + 1);
const k = (o = {}) => ({ oyun: 'super', hedef: '2027-01-03', adet: 10, tasarim: 1, yontem: 'tasarim', sira: sira(60), arti: null, kilit: '2027-01-02T10:00:00Z', oynandi: false, ...o });
const y = (kilit, ek = {}) => JSON.stringify({ tur: 'bunu-oyna-yedek', surum: 1, kilit, fiyat: {}, ...ek });
for (const x of ['', '{', 'null', '[]', '{"tur":"x"}', y(5), 'x'.repeat(2e6 + 1)]) assert(f._boYedekCoz(x).hata, 'reddedilmeli');
const r = f._boYedekCoz(y([k(), k({ hedef: '<img onerror=1>' }), k({ sira: sira(59) }), k({ kilit: '2027-01-04T10:00:00Z' }), null], { fiyat: { onnumara: 5000 } }));
assert.equal(r.kilit.length, 1); assert.equal(r.atlanan, 4); assert.equal(r.fiyat, null);
assert.equal(f._boYedekCoz(y([], { fiyat: { onnumara: 20 } })).fiyat, 20);
// cihazdaki kayıt korunur, oynadım işareti eklenir, işaret silinmez
const ters = sira(60).reverse(), m = f._boYedekBirles([k()], [k({ sira: ters, oynandi: true }), k({ adet: 57, kilit: '2027-01-02T11:00:00Z' })]);
assert.equal(m.yeni, 1); assert.deepEqual(m.liste.map(x => x.adet), [57, 10]); assert.deepEqual(m.liste[1].sira, sira(60)); assert.equal(m.liste[1].oynandi, true);
assert.equal(f._boYedekBirles([k({ oynandi: true })], [k()]).liste[0].oynandi, true);
console.log('✓ bütçe karşılaştırması + yedek');

// 🎯 Süper Loto TAM SAYIM (50.063.860 çekiliş, iki kez): node scripts/test/direkt-super-tam.test.mjs
import assert from 'node:assert/strict';
import { json, motor, tamSayim, oranDenetle, karisik } from './direkt-ortak.mjs';
const m = motor();
for (const [ad, b] of [['tasarım', json.super.biletler], ['rastgele eşleme', m._direktEsle(json.super.biletler, m._direktEsleme(json.super.biletler, 60, karisik(60, m._buRng(5))), 830)]]) {
  const t0 = Date.now(), r = oranDenetle(tamSayim(b, 60, 6), json.super.oran, 60, 6);
  assert.equal(r.toplam, 50063860); assert.equal(r.acik, 0); assert(r.enBuyukFark < 1e-5, 'oran farkı ' + r.enBuyukFark);
  console.log('Süper', ad, '| açık', r.acik, '| tam', r.tamBilet, '| en büyük oran farkı', r.enBuyukFark.toExponential(1),
    '| 57/117/161/830:', [57, 117, 161, 830].map(n => (r.p(n) * 100).toFixed(2)).join(' '), '|', ((Date.now() - t0) / 1000).toFixed(1), 'sn');
}
console.log('süper tam sayım geçti');

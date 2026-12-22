// Devir göstergesi birim testi: node scripts/test/devir.test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const i = src.indexOf('const _DEVIR_N='), j = src.indexOf('let _devirVeri=null;');
assert(i > 0 && j > i, 'devir kodu bulunamadı');
const { _devirHesap, _devirAyarGecerli, _devirNet, _DEVIR_P, _DEVIR_N } = new Function(src.slice(i, j) + '; return {_devirHesap,_devirAyarGecerli,_devirNet,_DEVIR_P,_DEVIR_N};')();
// kombinasyon sayıları
const C = (n, k) => { let r = 1; for (let x = 1; x <= k; x++) r = r * (n - k + x) / x; return Math.round(r); };
assert.equal(_DEVIR_N, C(60, 6));
for (const k of [5, 4, 3, 2]) assert.equal(_DEVIR_P[k], C(6, k) * C(54, 6 - k), 'P' + k);
assert.equal(_DEVIR_P[6], 1);
// vergi
assert.equal(_devirNet(50000, .2, 66935), 50000);
assert.equal(_devirNet(166935, .2, 66935), 66935 + 100000 * .8);
// hesap
const g = { devir: 1.29e9, kolon: 25, vergi: .2, istisna: 66935, tutar: { 5: 301107.6, 4: 5696.6, 3: 272.4, 2: 28.9 }, kolonSayisi: 4.5e6 };
const h = _devirHesap(g);
const L = 4.5e6 / _DEVIR_N, pay = (1 - Math.exp(-L)) / L;
assert(Math.abs(h.pay - pay) < 1e-12);
assert(Math.abs(h.buy - 1.29e9 * .8 / _DEVIR_N * pay) < 1e-9);
assert(Math.abs(h.toplam - (h.alt + h.buy)) < 1e-12);
// eşikte toplam = kolon bedeli
const e = _devirHesap({ ...g, devir: h.esik });
assert(Math.abs(e.toplam - 25) < 1e-6, 'eşik toplamı ' + e.toplam);
// devir arttıkça getiri artar
assert(_devirHesap({ ...g, devir: 2e9 }).toplam > h.toplam);
assert(h.pHic > 0.89 && h.pHic < 0.90);
// ayar doğrulama
assert.deepEqual(_devirAyarGecerli(null), { devir: null, kolon: 25, vergi: .2, istisna: 66935 });
assert.deepEqual(_devirAyarGecerli({ devir: '<x>', kolon: -5, vergi: 9, istisna: -1 }), { devir: null, kolon: 25, vergi: .2, istisna: 66935 });
assert.equal(_devirAyarGecerli({ devir: 2e9, kolon: 30 }).kolon, 30);
console.log('devir testleri tamam');

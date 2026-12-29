// 🎯 Direkt kupon kilidi: node scripts/test/direkt-kilit.test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i > 0 && j > i, 'bulunamadı: ' + a); return src.slice(i, j); };
const kod = [cut('const _CEKILIS_SAAT=', '// ── kilit saati sonu ──'), cut('function _boPerm(', '// Sayı grubundan en az 3')].join('\n');
const depo = {};
const ls = { getItem: k => depo[k] ?? null, setItem: (k, v) => { depo[k] = v; } };
const M = { super: 60, sans: 34, onnumara: 80 };
const f = new Function('getGame', 'localStorage', '_lsOku', '_DIREKT_OYUN', '_dbAcikMi', kod + ';return {_direktKilitle,_direktKilitOku,_direktKilitGecerli};')(
  id => ({ max: M[id], bonusMax: 14 }), ls, (k, v) => { try { return JSON.parse(ls.getItem(k)) ?? v; } catch { return v; } }, ['super', 'sans', 'onnumara'], () => false);
const sira = Array.from({ length: 60 }, (_, i) => i + 1);
const u = { oyun: 'super', hedef: '2099-01-01', adet: 10, tasarim: 1, yontem: 'tasarim', sira };
assert.equal(f._direktKilitle(u), 'yeni');
assert.equal(f._direktKilitle({ ...u, sira: sira.slice().reverse() }), 'var');                 // değiştirilemez
assert.deepEqual(f._direktKilitOku()[0].sira, sira);
assert.equal(f._direktKilitle({ ...u, adet: 57 }), 'yeni');
assert(f._direktKilitle({ ...u, hedef: '2020-01-01' }).hata);                                  // saat geçmiş
assert(f._direktKilitle({ ...u, adet: 3, sira: sira.slice(1) }).hata);                         // bozuk eşleme
const k = f._direktKilitOku()[0];
assert.equal(f._direktKilitGecerli({ ...k, kilit: '2099-01-02T00:00:00Z' }), null);            // çekiliş sonrası damga
assert.equal(f._direktKilitGecerli({ ...k, hedef: '<img>' }), null);
depo._direktKilit = '{bozuk'; assert.deepEqual(f._direktKilitOku(), []);
// sunucu aynı kuralları uygular
const api = readFileSync(new URL('../../api/direkt.js', import.meta.url), 'utf8');
const sb = api.slice(api.indexOf('const M = '), api.indexOf('function yazmaYetkisi')).replace(/export /g, '');
const s = new Function(sb + ';return kuponGecerli;')();
assert(s({ ...u, arti: null }));
for (const bad of [{ oyun: '__proto__' }, { adet: 0 }, { sira: sira.slice(1) }, { arti: [1] }, { yontem: 'x' }, { hedef: "1'; drop" }]) assert.equal(s({ ...u, arti: null, ...bad }), null);
console.log('direkt kilit testi geçti');

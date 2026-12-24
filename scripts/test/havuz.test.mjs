// Az oynananlar havuz kuralı testi: node scripts/test/havuz.test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i > 0 && j > i, 'bulunamadı: ' + a); return src.slice(i, j); };
const kod = cut('const _OYN_TABAN=', 'function _oynToggle') .split('// Ayar:')[0] // yalnız taban + havuz boyu
  + '\n' + cut('function _buRng(', 'function _buKar(') + cut('function _buAyrik(', '// ═══ 📒 CANLI KARNE');
const MAXS = { super: 60, sans: 34, onnumara: 80, sayisal: 90 };
const f = new Function('getGame', kod.replace(/function _oynAzOynanan[\s\S]*?\n/, '') + '; return {_oynHavuzBoy,_buAyrik};')(id => ({ id, max: MAXS[id] }));
const { _oynHavuzBoy, _buAyrik } = f;
// havuz = min(M, max(taban, adet×K))
assert.equal(_oynHavuzBoy('super', 3, 6), 18);
assert.equal(_oynHavuzBoy('super', 5, 6), 30);
assert.equal(_oynHavuzBoy('super', 10, 6), 60);
assert.equal(_oynHavuzBoy('sans', 3, 5), 15);
assert.equal(_oynHavuzBoy('sans', 10, 5), 34);
assert.equal(_oynHavuzBoy('onnumara', 3, 10), 40);
assert.equal(_oynHavuzBoy('onnumara', 10, 10), 80);
// 3 bilette ortak ana sayı 0 (havuz 18 içinde)
const g = { id: 'super', max: 60 };
const hv = new Set(Array.from({ length: 18 }, (_, i) => i + 1));
const b = _buAyrik(g, 6, 3, 7, { havuz: hv });
assert.equal(b.length, 3); b.forEach(t => assert(t.every(n => hv.has(n))));
for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.equal(b[i].filter(n => b[j].includes(n)).length, 0);
// 10 bilet: havuz 60 (tüm sayılar) → bilet çiftleri ortak sayı 0, havuz kısıtı yok
const d = _buAyrik(g, 6, 10, 7, { havuz: undefined, esit: new Float64Array(61).map((_, i) => i / 60) });
const kul = new Set(d.flat()); assert.equal(kul.size, 60);
// eşitlik bozucu: puan eşitken az oynanan (esit büyük) önce gelir
const e = _buAyrik(g, 6, 1, 7, { esit: new Float64Array(61).map((_, i) => (i === 60 ? 1 : 0)) });
assert(e[0].includes(60));
console.log('havuz testi geçti');

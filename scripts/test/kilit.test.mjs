// Kilit saati testi: istemci (index.html) ve sunucu (api/tahmin.js) aynı kuralı uygular.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const blok = src.slice(src.indexOf('const _CEKILIS_SAAT='), src.indexOf('// ── kilit saati sonu ──'));
const c = new Function(blok + ';return {_CEKILIS_SAAT,_kilitAcik,_karneHedef};')();
const api = readFileSync(new URL('../../api/tahmin.js', import.meta.url), 'utf8');
const sb = api.slice(api.indexOf('export const CEKILIS_SAAT'), api.indexOf('function yazmaYetkisi')).replace(/export /g, '');
const s = new Function(sb + ';return {CEKILIS_SAAT,kilitAcik};')();
assert.deepEqual(c._CEKILIS_SAAT, s.CEKILIS_SAAT);
for (const [g, d, saat] of [['super', '2026-12-24', '21:30'], ['sans', '2026-12-27', '20:00'], ['onnumara', '2026-12-28', '20:00']]) {
  const t = Date.parse(`${d}T${saat}:00+03:00`);
  for (const f of [c._kilitAcik, s.kilitAcik]) { assert.equal(f(g, d, t - 1000), true); assert.equal(f(g, d, t), false); assert.equal(f(g, d, t + 1000), false); }
}
assert.equal(c._karneHedef('super', Date.parse('2026-12-24T12:00:00+03:00')), '2026-12-24');
assert.equal(c._karneHedef('super', Date.parse('2026-12-24T21:30:00+03:00')), '2026-12-27');
assert.equal(c._karneHedef('sans', Date.parse('2026-12-24T12:00:00+03:00')), '2026-12-27');
assert.equal(s.kilitAcik('super', 'bozuk'), false);
console.log('kilit testi geçti');

// 🎯 Kart mantığı: 7 günün açılışı, bütçe, ikramiye, kilit saati, "Oynadım": node scripts/test/direkt-kart.test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i > 0 && j > i, 'bulunamadı: ' + a); return src.slice(i, j); };
const kod = [cut('const _CEKILIS_SAAT=', '// ── kilit saati sonu ──'), cut('var _BO_DUGME=', 'function _boGid('), cut('function _boButceGecerli(', 'function _boAyarOku('),
  cut('function _boPerm(', '// Sayı grubundan en az 3'), cut('function _boSiklik(', 'const _boTL='), cut('function _boIkramiye(', '// Sonucu belli kilitli')].join('\n');
const depo = {}, ls = { getItem: k => depo[k] ?? null, setItem: (k, v) => { depo[k] = v; } };
const M = { super: 60, sans: 34, onnumara: 80 };
const f = new Function('getGame', 'localStorage', '_lsOku', '_DIREKT_OYUN', '_dbAcikMi', 'setTimeout', 'window',
  kod + ';return {_karneHedef,_boKartOyun,_boAdet,_direktAyarGecerli,_direktKilitle,_direktKilitOku,_direktKilitGecerli,_direktOynandi,_boP,_boSiklik,_boIkramiye};')(
  id => ({ max: M[id], bonusMax: 14 }), ls, (k, v) => { try { return JSON.parse(ls.getItem(k)) ?? v; } catch { return v; } }, ['super', 'sans', 'onnumara'], () => false, () => 0, { addEventListener() {} });
const an = s => Date.parse(s + '+03:00');
// ── 7 gün: açılışta seçili oyun (uygulamanın güne göre kuralı) → kart her zaman dolu bir odak oyunu ──
const acilis = d => { const sch = { super: [0, 2, 4], sayisal: [1, 3, 6], sans: [3, 0], onnumara: [1, 5] }; return ['super', 'sayisal', 'sans', 'onnumara'].find(g => sch[g].includes(d)) || 'super'; };
assert(src.includes('const sch={super:[0,2,4],sayisal:[1,3,6],sans:[3,0],onnumara:[1,5]}'), 'açılış kuralı değişmemiş');
const beklenen = { '2027-01-03': ['super', '2027-01-03', 'super,sans'], '2027-01-04': ['onnumara', '2027-01-04'], '2027-01-05': ['super', '2027-01-05'],
  '2027-01-06': ['sans', '2027-01-06'], '2027-01-07': ['super', '2027-01-07'], '2027-01-08': ['onnumara', '2027-01-08'], '2027-01-09': ['super', '2027-01-10', 'super,sans'] };
for (const [gun, [oyun, hedef, ikili]] of Object.entries(beklenen)) {
  const t = an(gun + 'T12:00:00'), k = f._boKartOyun(acilis(new Date(gun + 'T12:00:00Z').getUTCDay()), null, t);
  assert.equal(k.gid, oyun, gun + ' oyun'); assert.equal(f._karneHedef(k.gid, t), hedef, gun + ' tarih');
  assert.equal(k.ayni.length > 1 ? k.ayni.join() : undefined, ikili, gun + ' geçiş düğmesi');
}
// pazar geçiş düğmesi; saat geçince sıradaki
assert.equal(f._boKartOyun('super', 'sans', an('2027-01-03T12:00:00')).gid, 'sans');
assert.equal(f._boKartOyun('super', 'onnumara', an('2027-01-03T12:00:00')).gid, 'super');
assert.equal(f._boKartOyun('sayisal', null, an('2027-01-04T20:30:00')).gid, 'super');       // pazartesi On Numara geçti → salı Süper
assert.equal(f._boKartOyun('sayisal', null, an('2027-01-03T20:30:00')).gid, 'super');       // pazar Şans geçti → Süper 21:30
assert.equal(f._karneHedef('sans', an('2027-01-03T20:30:00')), '2027-01-06');
// ── bütçe ──
assert.equal(f._boAdet('super', { butce: 250 }, 572, false, 25), 10);
assert.equal(f._boAdet('sans', { butce: 2040 }, 136, false, 15), 136);
assert.equal(f._boAdet('sans', { butce: 100000 }, 136, false, 15), 136);
assert.equal(f._boAdet('super', { butce: 100000 }, 572, false, 25), 572);
assert.equal(f._boAdet('super', { butce: 24 }, 572, false, 25), 0);
assert.equal(f._boAdet('onnumara', { butce: 100000 }, 0, false, 15), 60);
assert.equal(f._boAdet('onnumara', { butce: 500 }, 0, false, null), 10);
assert.equal(f._boAdet('super', 'tam', 830, false, 25), 830);
assert.equal(f._boAdet('super', 57, 0, true, 25), 30);
for (const bozuk of [{ butce: 0 }, { butce: 100001 }, { butce: 2.5 }, { butce: '5' }, 'x', null, 999, -1]) assert.equal(f._direktAyarGecerli('super', bozuk), 10);
assert.equal(f._direktAyarGecerli('super', 830), 'tam'); assert.equal(f._direktAyarGecerli('sans', 136), 'tam');
assert.deepEqual(f._direktAyarGecerli('super', { butce: 250 }), { butce: 250 });
// "kaç çekilişte bir": Süper≈10, Şans≈7, On Numara≈5 (10 bilet)
const oran = JSON.parse(readFileSync(new URL('../../data/kapsama-tasarimlari.json', import.meta.url), 'utf8'));
assert.equal(f._boSiklik(oran.super.oran[9]), 'ortalama 10 çekilişte bir');
assert.equal(f._boSiklik(oran.sans.oran[9]), 'ortalama 7 çekilişte bir');
assert.equal(f._boSiklik(f._boP({ oyun: 'onnumara', adet: 10 })), 'ortalama 5 çekilişte bir');
for (let n = 1; n <= 60; n++) assert(f._boP({ oyun: 'onnumara', adet: n }) > (f._boP({ oyun: 'onnumara', adet: n - 1 }) || 0), 'On Numara tablo ' + n);
assert.equal(f._boP({ oyun: 'super', adet: 572, tam: true }), 1);
// ── ikramiye: elle hesaplanan 3 kupon ──
const b = (main, bonus) => ({ main, bonus: bonus ? [bonus] : [] });
const sup = { ik: [['6', 0, 0], ['5', 2, 1000], ['4', 10, 100], ['3', 100, 10.5], ['2', 1000, 2.25]] };
// Süper: 3 net (10,5) + 2 net (2,25) + 1 net (0) + 4 net (100) = 112,75
assert.deepEqual(f._boIkramiye('super', sup, [b([1, 2, 3, 40, 41, 42]), b([4, 5, 30, 31, 32, 33]), b([6, 34, 35, 36, 37, 38]), b([1, 2, 3, 4, 50, 51])], new Set([1, 2, 3, 4, 5, 6])), { tl: 112.75, bilinmiyor: false });
const san = { ik: [['5+1', 0, 0], ['4+1', 5, 3000], ['4', 20, 300], ['3+1', 50, 160], ['3', 200, 50], ['2+1', 900, 60], ['1+1', 5000, 34.25], ['0+1', 6000, 34.15]] };
// Şans (artı 7): 3+artı (160) + 3 artısız (50) + 0+artı (34,15) + 2 artısız (0) = 244,15
assert.deepEqual(f._boIkramiye('sans', san, [b([1, 2, 3, 20, 21], 7), b([1, 2, 3, 22, 23], 8), b([24, 25, 26, 27, 28], 7), b([1, 2, 29, 30, 31], 9)], new Set([1, 2, 3, 4, 5]), 7), { tl: 244.15, bilinmiyor: false });
const on = { ik: [['10', 0, 0], ['9', 3, 40000], ['8', 30, 2000], ['7', 300, 400], ['6', 2000, 70], ['0', 4000, 48.1]] };
const cek = new Set(Array.from({ length: 22 }, (_, i) => i + 1));
// On Numara: 0 net (48,1) + 6 net (70) + 7 net (400) + 5 net (0) = 518,1
assert.deepEqual(f._boIkramiye('onnumara', on, [b([30, 31, 32, 33, 34, 35, 36, 37, 38, 39]), b([1, 2, 3, 4, 5, 6, 40, 41, 42, 43]), b([1, 2, 3, 4, 5, 6, 7, 50, 51, 52]), b([1, 2, 3, 4, 5, 60, 61, 62, 63, 64])], cek), { tl: 518.1, bilinmiyor: false });
assert.equal(f._boIkramiye('super', sup, [b([1, 2, 3, 4, 5, 6])], new Set([1, 2, 3, 4, 5, 6])).bilinmiyor, true);
// ── kilit saati, değişmezlik, "Oynadım" ──
const sira = Array.from({ length: 60 }, (_, i) => i + 1), u = { oyun: 'super', hedef: '2099-01-01', adet: 10, tasarim: 2, yontem: 'tasarim', sira };
assert.equal(f._direktKilitle(u), 'yeni');
assert.equal(f._direktKilitOku()[0].oynandi, false, 'otomatik/yeni kilit oynanmış sayılmaz');
assert.equal(f._direktKilitle({ ...u, sira: sira.slice().reverse() }), 'var');
assert(f._direktKilitle({ ...u, hedef: '2020-01-01' }).hata);
assert(f._direktKilitle({ ...u, adet: 3, sira: sira.slice(1) }).hata);
const once = f._direktKilitOku()[0];
assert(f._direktOynandi('super', '2099-01-01', 10, true));
const sonra = f._direktKilitOku()[0];
assert.equal(sonra.oynandi, true); assert.deepEqual({ ...sonra, oynandi: false }, once, 'işaret biletleri değiştirmez');
assert.equal(f._direktOynandi('super', '2099-01-01', 3, true), false);
assert.equal(f._direktKilitGecerli({ ...once, oynandi: undefined }).oynandi, false, 'eski kayıt false');
assert.equal(f._direktKilitGecerli({ ...once, kilit: '2099-01-01T19:00:00Z' }), null);   // 22:00 TR > 21:30
assert(f._direktKilitGecerli({ ...once, kilit: '2099-01-01T18:00:00Z' }));
assert.equal(f._direktKilitGecerli({ ...once, hedef: '<img>' }), null);
depo._direktKilit = '{bozuk'; assert.deepEqual(f._direktKilitOku(), []);
// sunucu aynı kuralları uygular
const api = readFileSync(new URL('../../api/direkt.js', import.meta.url), 'utf8');
const sb = api.slice(api.indexOf('const M = '), api.indexOf('function yazmaYetkisi')).replace(/export /g, '');
const [kupon, oyna] = new Function(sb + ';return [kuponGecerli,oynamaGecerli];')();
assert(kupon({ ...u, arti: null }));
for (const bad of [{ oyun: '__proto__' }, { adet: 0 }, { sira: sira.slice(1) }, { arti: [1] }, { yontem: 'x' }, { hedef: "1'; drop" }]) assert.equal(kupon({ ...u, arti: null, ...bad }), null);
const o = { islem: 'oynandi', oyun: 'super', hedef: '2099-01-01', adet: 10, oynandi: true };
assert(oyna(o));
for (const bad of [{ oyun: 'x' }, { oynandi: 1 }, { adet: -1 }, { hedef: 'a' }, { islem: 'sil' }]) assert.equal(oyna({ ...o, ...bad }), null);
console.log('direkt kart testi geçti');

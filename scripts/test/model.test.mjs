// Oynanma modeli kabul testi: eski çekilişlerle eğit, YALNIZ en yeni çekilişlerle sına. node scripts/test/model.test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i > 0 && j > i, 'bulunamadı: ' + a); return src.slice(i, j); };
const { _oynRidge } = new Function(cut('function _oynRidge(', '// Oyun için model') + '; return {_oynRidge};')();
const veri = JSON.parse(readFileSync(new URL('../../data/ikramiye.json', import.meta.url), 'utf8'));
const MAXS = { super: 60, sans: 34, onnumara: 80 };
// Şans artı sayısı arşivin bonus alanından (ikramiye.json'da yok)
const artiHarita = {}; { const i = src.indexOf('\nsans:`'), j = src.indexOf('`', i + 8); for (const l of src.slice(i + 7, j).split('\n')) { const m = l.match(/^(\d{4}-\d{2}-\d{2}) [\d ]+\| (\d+)/); if (m) artiHarita[m[1]] = +m[2]; } }
assert(Object.keys(artiHarita).length > 1000, 'Şans arşivi okunamadı');
const kademe = (k, ad) => k.ik.find(x => x[0] === ad);
// hedef tanımları: [pay kademesi, payda kademesi]; girdi: ana sayılar | artı sayı (bonus)
function satirlar(gid, h, tur) {
  const o = veri[gid], out = [];
  for (const d of Object.keys(o).filter(x => /^\d{4}-/.test(x)).sort()) {
    const k = o[d], a = kademe(k, h[0]), b = kademe(k, h[1]); if (!a || !b || !(a[1] > 0) || !(b[1] > 0)) continue;
    let x = gid === 'sans' ? k.n.slice(0, 5) : k.n;
    if (tur === 'arti') { if (!(artiHarita[d] >= 1 && artiHarita[d] <= 14)) continue; x = [artiHarita[d]]; }
    out.push({ d, x, y: Math.log(a[1] / b[1]) });
  }
  return out;
}
function kor(gid, S, M, yeniN, lam) {
  const tr = S.slice(0, S.length - yeniN), te = S.slice(S.length - yeniN), f = _oynRidge(tr, M, lam); assert(f, 'model kurulamadı');
  const tah = te.map(r => r.x.reduce((s, v) => s + f.beta[v], 0) + f.yb), y = te.map(r => r.y);
  const ort = a => a.reduce((x, z) => x + z, 0) / a.length, my = ort(y), mt = ort(tah);
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < y.length; i++) { sxy += (y[i] - my) * (tah[i] - mt); sxx += (tah[i] - mt) ** 2; syy += (y[i] - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
}
const sonuc = [];
function sina(ad, gid, h, esik, yeniN, tur) {
  const S = satirlar(gid, h, tur); const M = tur === 'arti' ? 14 : MAXS[gid];
  const r = kor(gid, S, M, yeniN, tur === 'arti' ? 1 : 10); sonuc.push(`${ad}: n=${S.length} sınama=${yeniN} r=${r.toFixed(3)} (≥${esik})`);
  assert(r >= esik, `${ad} korelasyon ${r.toFixed(3)} < ${esik}`);
}
sina('Süper ln(3/2)', 'super', ['3', '2'], 0.45, 70);
sina('On Numara ln(6/0)', 'onnumara', ['6', '0'], 0.75, 80);
sina('Şans ana ln(2+1/1+1)', 'sans', ['2+1', '1+1'], 0.65, 48);
sina('Şans artı ln(3+1/3)', 'sans', ['3+1', '3'], 0.60, 48, 'arti');
sina('Şans eski ana ln(3+1/2+1) (kıyas)', 'sans', ['3+1', '2+1'], -1, 48);
console.log(sonuc.join('\n')); console.log('model testi geçti');

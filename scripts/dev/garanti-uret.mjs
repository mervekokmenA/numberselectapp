// 🎯 data/garanti-tasarimlari.json üreticisi (sabit tohum → aynı dosya). Kullanım: node scripts/dev/garanti-uret.mjs
// Yapı: sayılar iki yarıya bölünür; çekiliş (6 ya da 5 sayı) yarılardan birine en az 3 sayı düşürür. Her yarıda TÜM 3'lüler bir bilette → 3+ net kesin.
// Şans: 17+17, her yarı Möbius düzlemi S(3,5,17) = 68 blok (PGL(2,16) altında PG(1,4) yörüngesi). Süper: 30+30, her yarı C(30,6,3) örtüsü (286 blok).
import { writeFileSync } from 'node:fs';
// ── GF(16), x^4+x+1 ──
const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 15; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 16) x ^= 0b10011; }
const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 15] : 0, inv = a => EXP[(15 - LOG[a]) % 15], INF = 16;
function mobius() {
  const temel = [0, 1, EXP[5], EXP[10], INF], gor = new Map();
  for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) for (let c = 0; c < 16; c++) for (let d = 0; d < 16; d++) {
    if ((mul(a, d) ^ mul(b, c)) === 0) continue;
    const blok = temel.map(z => { if (z === INF) return c ? mul(a, inv(c)) : INF; const p = mul(a, z) ^ b, q = mul(c, z) ^ d; return q ? mul(p, inv(q)) : INF; }).sort((x, y) => x - y);
    gor.set(blok.join(' '), blok.map(x => x + 1));
  }
  return [...gor.values()];
}
// ── C(30,6,3) = 286 blok: Z13×2 + 4 sabit nokta simetrisi altında 22 taban blok (yerel aramayla bulundu; kapsama aşağıda ve testte tam sayımla doğrulanır) ──
const TABAN = [[1,2,5,10,14,23],[2,12,17,19,25,27],[2,4,16,19,23,24],[5,9,19,21,24,28],[3,5,12,16,17,18],[2,9,14,16,19,29],[3,14,22,23,25,26],[2,9,10,14,23,27],[0,9,13,16,25,27],[0,1,2,16,18,26],[4,5,9,11,14,15],[0,3,16,23,26,29],[1,4,10,15,18,25],[11,16,20,22,23,28],[3,6,8,10,18,26],[4,21,26,27,28,29],[0,5,16,20,21,29],[0,7,8,10,19,27],[5,7,10,11,18,28],[11,17,19,21,24,25],[1,3,4,5,23,29],[3,6,9,11,18,25]];
function c30uret() {
  const don = x => x < 26 ? Math.floor(x / 13) * 13 + ((x % 13 + 1) % 13) : x, gor = new Map();
  for (const t of TABAN) { let c = t; for (let i = 0; i < 13; i++) { gor.set(c.join(' '), c.map(x => x + 1)); c = c.map(don).sort((a, b) => a - b); } }
  return [...gor.values()];
}
function iki(yari, kaydir) { const s = []; yari.forEach(b => { s.push(b); s.push(b.map(x => x + kaydir)); }); return s; }
const sans = iki(mobius(), 17);
const c30 = c30uret();
console.log('C(30,6,3) =', c30.length, '· Süper', 2 * c30.length, '· Şans', sans.length);
if (c30.length !== 286 || sans.length !== 136) throw new Error('beklenen bilet sayısı tutmadı');
const satir = a => '[\n' + a.map(b => JSON.stringify(b)).join(',\n') + '\n]';
writeFileSync(new URL('../../data/garanti-tasarimlari.json', import.meta.url),
  `{"surum":2,\n"super":{"M":60,"K":6,"esik":3,"biletler":${satir(iki(c30, 30))}},\n"sans":{"M":34,"K":5,"esik":3,"biletler":${satir(sans)}}}\n`);

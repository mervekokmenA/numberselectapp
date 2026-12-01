// Çekiliş arşivi denetimi: index.html içindeki DRAW_DATA'yı okur; her oyunun yıllık takvimini (haftagünü ≥%12) çıkarır,
// takvime göre EKSİK tarihleri ve takvim dışı (kayık/hatalı tarihli) satırları, ayrıca sayı adedi bozuk satırları listeler.
// Kullanım: node scripts/check-draw-gaps.mjs [index.html]
import fs from 'node:fs';
const src = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const a = src.indexOf('const DRAW_DATA = {');
const adet = { super: 6, sans: 5, sayisal: 7, onnumara: 22 };
const bugun = new Date(); const gun = (d) => new Date(d + 'T00:00:00Z');
for (const g of Object.keys(adet)) {
  const m = src.slice(a).match(new RegExp('\\n' + g + ':`([^`]*)`'));
  const L = m[1].split('\n').filter((l) => /^\d{4}-\d{2}-\d{2} /.test(l));
  const D = L.map((l) => [l.slice(0, 10), l]);
  const have = new Set(D.map((x) => x[0]));
  const by = {};
  for (const [d] of D) { const y = d.slice(0, 4), w = gun(d).getUTCDay(); (by[y] ||= {})[w] = (by[y][w] || 0) + 1; }
  console.log('\n' + g + ' (' + D.length + ' çekiliş, ' + D[D.length - 1][0] + ' → ' + D[0][0] + ')');
  for (const y of Object.keys(by).sort()) {
    if (+y < 2021) continue;
    const tot = Object.values(by[y]).reduce((p, c) => p + c, 0);
    const cal = new Set(Object.entries(by[y]).filter(([, c]) => c >= tot * 0.12).map(([w]) => +w));
    const eksik = [], aykiri = [];
    for (let t = gun(y + '-01-01'); t <= bugun && t.getUTCFullYear() == +y; t = new Date(t.getTime() + 864e5)) {
      const s = t.toISOString().slice(0, 10);
      if (cal.has(t.getUTCDay()) && !have.has(s)) eksik.push(s);
    }
    for (const [d] of D) if (d.startsWith(y) && !cal.has(gun(d).getUTCDay())) aykiri.push(d);
    if (eksik.length || aykiri.length) console.log(' ', y, 'eksik:', eksik.join(' ') || '-', '| takvim dışı:', aykiri.join(' ') || '-');
  }
  const bozuk = L.filter((l) => (l.slice(10).split('|')[0].match(/\d+/g) || []).length !== adet[g]);
  if (bozuk.length) console.log('  sayı adedi bozuk:', bozuk.slice(0, 5));
}
console.log('\nNot: eksik + komşu günde takvim dışı satır = tatil kayması olabilir; eksik tarihleri internetten doğrula.');

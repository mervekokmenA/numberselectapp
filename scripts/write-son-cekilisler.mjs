#!/usr/bin/env node
// Tarayıcı güncellemesi için SUNUCU TARAFI veri dosyası: index.html'deki DRAW_DATA'nın her oyun için son N satırı → data/son-cekilisler.json.
// Mevcut "Çekiliş Verilerini Güncelle" iş akışı (update-draws.yml) update-draws.mjs'den sonra bunu çalıştırır; tarayıcı artık herkese açık CORS vekillerine DEĞİL bu dosyaya (aynı kaynak) bakar.
// Şema: {guncelleme:'ISO', oyunlar:{sayisal|super|sans|onnumara:['YYYY-MM-DD n n … | …']}}; satırlar tarayıcıda yeniden doğrulanır.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const KOK = fileURLToPath(new URL('..', import.meta.url));
const src = readFileSync(KOK + 'index.html', 'utf8'), i0 = src.indexOf('const DRAW_DATA = {'), i1 = src.indexOf('\n};', i0);
if (i0 < 0 || i1 < 0) { console.error('DRAW_DATA bulunamadı'); process.exit(1); }
const DD = new Function(src.slice(i0, i1 + 3) + '; return DRAW_DATA;')();
const N = +process.argv[2] || 40, oyunlar = {};
for (const g of ['sayisal', 'super', 'sans', 'onnumara']) {
  oyunlar[g] = (DD[g] || '').split('\n').map(l => l.trim()).filter(l => /^\d{4}-\d{2}-\d{2} /.test(l)).sort().slice(-N);
}
const son = Object.values(oyunlar).flat().map(l => l.slice(0, 10)).sort().pop() || '';
let eski = null; try { eski = JSON.parse(readFileSync(KOK + 'data/son-cekilisler.json', 'utf8')); } catch (e) {}
const ayni = eski && JSON.stringify(eski.oyunlar) === JSON.stringify(oyunlar);
mkdirSync(KOK + 'data', { recursive: true });
if (!ayni) writeFileSync(KOK + 'data/son-cekilisler.json', JSON.stringify({ guncelleme: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), sonTarih: son, oyunlar }) + '\n');
console.log(ayni ? 'son-cekilisler.json değişmedi' : 'son-cekilisler.json yazıldı, son tarih ' + son);

#!/usr/bin/env node
// Çekiliş arşivi sağlık denetimi (Aşama 1 kabul ölçütleri): `node scripts/check-draw-data.mjs`
// - aynı sayı kümesi iki farklı tarihte (kopya) · takvim dışı gün · Sayısal joker · Süper 6/60 sayı sıklığı
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const src = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');
const i = src.indexOf('const DRAW_DATA = {'), j = src.indexOf('\n};', i);
const DD = new Function(src.slice(i, j + 3) + '; return DRAW_DATA;')();
const ESKI = { super: '2020-08-09' };
// Tatil kayması: bayram/yılbaşı arifesinde çekiliş bir gün öne/arkaya kaydı; komşu günün çekilişi arşivde YOK (eşleşen çift).
const TATIL = new Set(['2021-01-30', '2021-09-10', '2022-12-30', '2023-05-19', '2023-12-30', '2025-12-30', '2021-12-30']);
const DAYS = { super: [2, 4, 0], sans: [3, 0], sayisal: [1, 3, 6], onnumara: [1, 5] };
let hata = 0;
const say = (m) => { console.log(m); };
for (const g of Object.keys(DD)) {
  const rows = DD[g].trim().split('\n').map(l => {
    const m = l.match(/^(\d{4}-\d{2}-\d{2}) ([\d ]+?)(?: \| ([^|]*))?(?: \| J(\d+))?$/);
    return m ? { d: m[1], n: m[2].trim().split(/\s+/).map(Number), b: m[3] || '', j: m[4] ? +m[4] : null } : { bad: l };
  });
  const bad = rows.filter(r => r.bad); if (bad.length) { say(`${g}: biçim bozuk satır ${bad.length}`); hata += bad.length; }
  const ok = rows.filter(r => r.d);
  const seen = new Map(); const kopya = [];
  for (const r of ok) { const k = [...r.n].sort((a, b) => a - b).join(' ') + '|' + r.b.trim(); if (seen.has(k)) kopya.push([seen.get(k), r.d]); else seen.set(k, r.d); }
  const gunHata = ok.filter(r => !DAYS[g] || (!DAYS[g].includes(new Date(r.d + 'T12:00:00Z').getUTCDay()))).map(r => r.d).filter(d => !TATIL.has(d));
  say(`${g}: ${ok.length} satır · kopya çift ${kopya.length} ${JSON.stringify(kopya)} · takvim dışı (tatil kayması hariç) ${gunHata.length} ${JSON.stringify(gunHata.slice(0, 12))}`);
  hata += kopya.length;
  if (g === 'sayisal') {
    const jokersiz = ok.filter(r => !(r.j && r.n.includes(r.j))).map(r => r.d);
    say(`  Sayısal joker eksik: ${jokersiz.length} ${JSON.stringify(jokersiz)}`);
  }
  if (g === 'super') {
    const yeni = ok.filter(r => r.d >= ESKI.super), eski = ok.filter(r => r.d < ESKI.super);
    const f = new Array(61).fill(0); yeni.forEach(r => r.n.forEach(n => { if (n >= 1 && n <= 60) f[n]++; }));
    const e = yeni.length * 6 / 60; let chi = 0; for (let n = 1; n <= 60; n++) chi += (f[n] - e) ** 2 / e;
    const y5560 = f.slice(55).reduce((a, b) => a + b, 0), beklenen = e * 6;
    say(`  Süper: eski format ${eski.length} (analize girmez) · 6/60 dönemi ${yeni.length} çekiliş · ki-kare ${chi.toFixed(1)} (sd 59; p>0.05 için <77.9) · 55–60 sayıları ${y5560} (beklenen ${beklenen.toFixed(0)})`);
  }
}
if (hata) { console.error('HATA var'); process.exit(1); }

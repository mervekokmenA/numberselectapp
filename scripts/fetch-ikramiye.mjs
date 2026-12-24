#!/usr/bin/env node
// Çekiliş başına ikramiye kademeleri (kazanan kişi sayısı + kişi başı tutar) — mynet.com sonuç sayfasından.
// Kullanım: NODE_USE_ENV_PROXY=1 node scripts/fetch-ikramiye.mjs [--game=super] [--from=2024-09-01 | --gun=21] [--max=400] [--bekle=1500]
// Çıktı: data/ikramiye.json  { "<oyun>": { "<YYYY-MM-DD>": { n:[ana sayılar], joker, ik:[[kademe,kişi,tutar],…] } }, "_yok": {…} }
// KURALLAR: istekler YAVAŞ (varsayılan 1,5 sn), sonuç önbellekte (data/ikramiye.json; var olan tarih tekrar istenmez),
// 403/429 gelirse HEMEN DURUR (çıkış kodu 3), 404 = o gün çekiliş yok (`_yok`'a yazılır), ağ hatasında en çok 2 deneme.
// Güvenlik: yalnız sayılar ayıklanır (HTML saklanmaz); sayılar arşivle (DRAW_DATA) karşılaştırılır, çelişki `_celiski`'ye yazılır (kayıt beklemeye alınır).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const KOK = fileURLToPath(new URL('..', import.meta.url));
const INDEX = KOK + 'index.html', CIKTI = KOK + 'data/ikramiye.json';
const arg = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([^=]+)=(.*)$/.exec(a); return m ? [m[1], m[2]] : [a.replace(/^--/, ''), '1']; }));
const BEKLE = Math.max(800, +arg.bekle || 1500), MAX = Math.max(1, +arg.max || 400), GUN = Math.max(0, +arg.gun || 0), BASLA = GUN ? new Date(Date.now() - GUN * 864e5).toISOString().slice(0, 10) : /^\d{4}-\d{2}-\d{2}$/.test(arg.from || '') ? arg.from : '2024-09-01';
const TAZE = new Date(Date.now() - 4 * 864e5).toISOString().slice(0, 10);   // son 4 günde 404 = henüz yayınlanmamış olabilir; kalıcı _yok'a yazılmaz
const SLUG = { super: 'super-loto-sonuclari', sans: 'sans-topu-sonuclari', sayisal: 'sayisal-loto-sonuclari', onnumara: 'on-numara-sonuclari' };
const AY = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];
const AYTR = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
const bekle = ms => new Promise(r => setTimeout(r, ms));
const kaynak = readFileSync(INDEX, 'utf8'), i0 = kaynak.indexOf('const DRAW_DATA = {'), i1 = kaynak.indexOf('\n};', i0);
const DD = new Function(kaynak.slice(i0, i1 + 3) + '; return DRAW_DATA;')();
const veri = existsSync(CIKTI) ? JSON.parse(readFileSync(CIKTI, 'utf8')) : {};
for (const g of Object.keys(SLUG)) veri[g] = veri[g] || {};
veri._yok = veri._yok || {}; veri._celiski = veri._celiski || {};
function arsivTarihleri(g) { return (DD[g] || '').split('\n').map(l => /^(\d{4}-\d{2}-\d{2}) ([\d ]+)/.exec(l)).filter(Boolean).map(m => ({ d: m[1], n: m[2].trim().split(/\s+/).map(Number) })).filter(x => x.d >= BASLA).sort((a, b) => b.d.localeCompare(a.d)); }
function ayristir(g, html, istenen) {
  const tm = /data-name="cekilis-tarihi">\s*([^<]+?)\s*</.exec(html); if (!tm) return null;
  const x = /(\d+)\s+(\S+)\s+(\d{4})/.exec(tm[1]); if (!x) return null;
  const ay = AYTR.indexOf(x[2].toLocaleLowerCase('tr')); if (ay < 0) return null;
  const sayfa = `${x[3]}-${String(ay + 1).padStart(2, '0')}-${String(+x[1]).padStart(2, '0')}`;
  if (sayfa !== istenen) return null;   // sayfa başka tarihi gösteriyorsa reddet
  const i = html.indexOf('kazanan-numaralar-box'); if (i < 0) return null;
  const seg = html.slice(i, i + 1600), n = []; let joker = null;
  for (const m of seg.matchAll(/<div class="([^"]*ball-box[^"]*)">\s*(\d+)\s*<\/div>/g)) { const c = m[1].replace(/\s+/g, ' ').trim(), v = +m[2]; if (c === 'ball-box') n.push(v); else if (/ball-joker/.test(c)) joker = v; }
  const ik = [];
  for (const m of html.slice(i).matchAll(/<strong>([^<]*?) bilen kişi sayısı:<\/strong>\s*([\d.]+)\s*<\/div>\s*<div class="bonus-amount"><strong>[^<]*<\/strong>\s*<span>([\d.,]+)<\/span>/g)) {
    ik.push([m[1].trim(), parseInt(m[2].replace(/\./g, ''), 10), parseFloat(m[3].replace(/\./g, '').replace(',', '.'))]);
  }
  if (!n.length || !ik.length) return null;
  return { n, joker, ik };
}
async function getir(url) {
  for (let d = 0; d < 3; d++) {
    try {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
      const r = await fetch(url, { headers: { 'User-Agent': 'numberselectapp-veri-guncelleme (kisisel kullanim)' }, signal: ac.signal }); clearTimeout(t);
      if (r.status === 403 || r.status === 429) { console.error(`DUR: kaynak ${r.status} verdi (${url}). Daha sonra tekrar deneyin.`); kaydet(); process.exit(3); }
      if (r.status === 404) return { yok: true };
      if (r.status >= 500) throw new Error('HTTP ' + r.status);
      return { html: await r.text() };
    } catch (e) { if (d === 2) return { hata: String(e && e.message || e) }; await bekle(2000 * (d + 1)); }
  }
}
function kaydet() { mkdirSync(KOK + 'data', { recursive: true }); writeFileSync(CIKTI, JSON.stringify(veri)); }
let istek = 0;
const oyunlar = arg.game ? [arg.game] : Object.keys(SLUG);
for (const g of oyunlar) {
  if (!SLUG[g]) { console.error('bilinmeyen oyun', g); continue; }
  for (const { d, n: arsivN } of arsivTarihleri(g)) {
    if (veri[g][d] || (veri._yok[g] || []).includes(d) || veri._celiski[g + '|' + d]) continue;
    if (istek >= MAX) { console.log('MAX istek sınırına ulaşıldı'); kaydet(); process.exit(0); }
    const [y, m, dd] = d.split('-').map(Number);
    const url = `https://www.mynet.com/sans-oyunlari/${SLUG[g]}/${String(dd).padStart(2, '0')}-${AY[m - 1]}-${y}`;
    istek++; const r = await getir(url);
    if (r.yok) { if (d < TAZE) (veri._yok[g] = veri._yok[g] || []).push(d); }
    else if (r.hata) console.warn('hata', g, d, r.hata);
    else {
      const k = ayristir(g, r.html, d);
      if (!k) console.warn('ayrıştırılamadı/tarih uyuşmadı', g, d);
      else {
        const a = (g === 'sans' ? k.n.slice(0, 5) : g === 'sayisal' ? k.n.slice(0, 6) : k.n).slice().sort((x, y2) => x - y2).join(' '), b = (g === 'sayisal' ? arsivN.filter(v => k.n.includes(v)).sort((x, y2) => x - y2) : arsivN.slice(0, g === 'sans' ? 5 : arsivN.length).sort((x, y2) => x - y2)).join(' ');
        const arsivSet = new Set(arsivN), tam = (g === 'sayisal' ? k.n.slice(0, 6).every(v => arsivSet.has(v)) : a === b);
        if (!tam) { veri._celiski[g + '|' + d] = { mynet: k.n, arsiv: arsivN }; console.warn('ÇELİŞKİ (beklemeye alındı)', g, d); }
        else veri[g][d] = k;
      }
    }
    if (istek % 25 === 0) { kaydet(); console.log(g, d, 'istek', istek); }
    await bekle(BEKLE);
  }
}
kaydet(); console.log('bitti, istek', istek);

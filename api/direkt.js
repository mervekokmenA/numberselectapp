// 🎯 Kilitli direkt kuponlar. Yazma APP_KEY GEREKTİRİR (tanımlı değilse kapalı: 503). Parametreli SQL; güncelleme/silme yok.
// Biletler saklanmaz: oyun + tarih + adet + tasarım sürümü + sayı eşlemesi (sira) + Şans artı sırası.
// "Oynadım" işareti ayrı tabloda (direkt_oynama, göç 004): kilitli kayıt değişmez.
import { timingSafeEqual } from 'node:crypto';
import { sql, cors, govde, hata } from './_db.js';
import { kilitAcik } from './tahmin.js';

const M = { super: 60, sans: 34, onnumara: 80 };
const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const perm = (a, n) => Array.isArray(a) && a.length === n && a.every(x => Number.isInteger(x) && x >= 1 && x <= n) && new Set(a).size === n;

export function kuponGecerli(b) {
  if (!b || !Object.hasOwn(M, b.oyun) || !TARIH.test(b.hedef || '')) return null;
  if (!Number.isInteger(b.adet) || b.adet < 1 || b.adet > 2000 || !Number.isInteger(b.tasarim) || b.tasarim < 0 || b.tasarim > 1e6) return null;
  if (!['tasarim', 'ayrik', 'yedek'].includes(b.yontem) || !perm(b.sira, M[b.oyun])) return null;
  const arti = b.arti == null ? null : (b.oyun === 'sans' && perm(b.arti, 14) ? b.arti : undefined);
  if (arti === undefined) return null;
  return { oyun: b.oyun, hedef: b.hedef, adet: b.adet, tasarim: b.tasarim, yontem: b.yontem, sira: b.sira, arti };
}

export function oynamaGecerli(b) {
  if (!b || b.islem !== 'oynandi' || !Object.hasOwn(M, b.oyun) || !TARIH.test(b.hedef || '')) return null;
  if (!Number.isInteger(b.adet) || b.adet < 1 || b.adet > 2000 || typeof b.oynandi !== 'boolean') return null;
  return { oyun: b.oyun, hedef: b.hedef, adet: b.adet, oynandi: b.oynandi };
}

function yazmaYetkisi(req) {
  const beklenen = process.env.APP_KEY || '';
  if (!beklenen) return 'kapali';
  const g = Buffer.from(String(req.headers['x-app-key'] || '')), b = Buffer.from(beklenen);
  return g.length === b.length && timingSafeEqual(g, b) ? 'ok' : 'red';
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      const oyun = String((req.query && req.query.oyun) || '');
      if (!Object.hasOwn(M, oyun)) return hata(res, 400, 'Geçersiz oyun');
      const q = sql();
      const r = await q`select oyun, to_char(hedef_tarih,'YYYY-MM-DD') as hedef, adet, tasarim, yontem, sira, arti, kilit_zamani
                        from direkt_kupon where oyun = ${oyun} order by hedef_tarih desc, adet limit 500`;
      let oynanan = [];
      try {
        oynanan = await q`select to_char(hedef_tarih,'YYYY-MM-DD') as hedef, adet from direkt_oynama
                          where oyun = ${oyun} and oynandi order by hedef_tarih desc limit 500`;
      } catch (e) { if (!e || e.code !== '42P01') throw e; }
      return res.status(200).json({ ok: true, kayitlar: r, oynanan });
    }
    if (req.method !== 'POST') return hata(res, 405, 'Desteklenmeyen yöntem');
    const y = yazmaYetkisi(req);
    if (y === 'kapali') return hata(res, 503, 'Yazma kapalı: sunucuda APP_KEY tanımlı değil');
    if (y !== 'ok') return hata(res, 401, 'Geçersiz anahtar');
    const gelen = await govde(req);
    if (gelen && gelen.islem === 'oynandi') {
      const o = oynamaGecerli(gelen);
      if (!o) return hata(res, 400, 'Geçersiz alan');
      const q2 = sql();
      await q2`insert into direkt_oynama (oyun, hedef_tarih, adet, oynandi) values (${o.oyun}, ${o.hedef}, ${o.adet}, ${o.oynandi})
               on conflict (oyun, hedef_tarih, adet) do update set oynandi = excluded.oynandi, guncelleme = now()`;
      return res.status(200).json({ ok: true });
    }
    const k = kuponGecerli(gelen);
    if (!k) return hata(res, 400, 'Geçersiz alan');
    if (!kilitAcik(k.oyun, k.hedef)) return hata(res, 400, 'Çekiliş saati geçti; kilitlenemez');
    const q = sql();
    const r = await q`insert into direkt_kupon (oyun, hedef_tarih, adet, tasarim, yontem, sira, arti)
                      values (${k.oyun}, ${k.hedef}, ${k.adet}, ${k.tasarim}, ${k.yontem}, ${JSON.stringify(k.sira)}::jsonb, ${k.arti ? JSON.stringify(k.arti) : null}::jsonb)
                      on conflict (oyun, hedef_tarih, adet) do nothing returning kilit_zamani`;
    if (!r.length) return hata(res, 409, 'Bu kupon zaten kilitli; değiştirilemez');
    return res.status(200).json({ ok: true, kilit_zamani: r[0].kilit_zamani });
  } catch (e) {
    if (e && e.code === '42P01') return hata(res, 503, 'Kupon tablosu henüz kurulmadı');
    hata(res, 500, 'Sunucu hatası');
  }
}

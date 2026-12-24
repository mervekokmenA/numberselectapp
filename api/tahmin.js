// Canlı karne — KİLİTLİ tahminler. Yazma uçları APP_KEY GEREKTİRİR (APP_KEY tanımlı değilse yazma KAPALI: 503).
// Sorgular parametrelidir (neon etiketli şablon); gövde/dizi/değer sınırlıdır; kilitli kayıt değiştirilemez (409; ayrıca veritabanı tetikleyicisi).
import { timingSafeEqual } from 'node:crypto';
import { sql, cors, govde, hata } from './_db.js';

const OYUN = new Set(['sayisal', 'super', 'sans', 'onnumara']);
const MAX = { sayisal: 90, super: 60, sans: 34, onnumara: 80 };
const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const KAYNAK = /^[a-z0-9_]{1,40}$/;
// Çekiliş saati (Europe/Istanbul, +03:00) — index.html _CEKILIS_SAAT ile aynı. Saat geçtikten sonra kilit reddedilir (sunucu saatiyle).
export const CEKILIS_SAAT = { super: '21:30', sans: '20:00', onnumara: '20:00', sayisal: '20:00' };
export function kilitAcik(oyun, hedef, simdi = Date.now()) {
  const t = Date.parse(`${hedef}T${CEKILIS_SAAT[oyun]}:00+03:00`);
  return Number.isFinite(t) && simdi < t;
}

function yazmaYetkisi(req) {
  const beklenen = process.env.APP_KEY || '';
  if (!beklenen) return 'kapali';                       // anahtar yoksa yazma yok (kimlik doğrulamasız yazma ASLA)
  const g = Buffer.from(String(req.headers['x-app-key'] || ''));
  const b = Buffer.from(beklenen);
  return g.length === b.length && timingSafeEqual(g, b) ? 'ok' : 'red';
}
function biletlerGecerli(oyun, x) {
  if (!Array.isArray(x) || x.length < 1 || x.length > 30) return null;
  const m = MAX[oyun], out = [];
  for (const t of x) {
    if (!Array.isArray(t) || t.length < 1 || t.length > 12) return null;
    const s = t.map(Number);
    if (!s.every(n => Number.isInteger(n) && n >= 1 && n <= m) || new Set(s).size !== s.length) return null;
    out.push(s.sort((a, b) => a - b));
  }
  return out;
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    const q = sql();
    if (req.method === 'GET') {
      const oyun = String((req.query && req.query.oyun) || '');
      if (!OYUN.has(oyun)) return hata(res, 400, 'Geçersiz oyun');
      const r = await q`select oyun, to_char(hedef_tarih,'YYYY-MM-DD') as hedef, kaynak, biletler, rastgele, arti, kilit_zamani, sonuc
                        from tahmin where oyun = ${oyun} order by hedef_tarih desc, kaynak limit 500`;
      return res.status(200).json({ ok: true, kayitlar: r });
    }
    const y = yazmaYetkisi(req);
    if (y === 'kapali') return hata(res, 503, 'Yazma kapalı: sunucuda APP_KEY tanımlı değil');
    if (y !== 'ok') return hata(res, 401, 'Geçersiz anahtar');
    const b = await govde(req);
    if (req.method === 'POST') {            // KİLİTLE
      const oyun = String(b.oyun || ''), hedef = String(b.hedef || ''), kaynak = String(b.kaynak || '');
      if (!OYUN.has(oyun) || !TARIH.test(hedef) || !KAYNAK.test(kaynak)) return hata(res, 400, 'Geçersiz alan');
      const biletler = biletlerGecerli(oyun, b.biletler), rastgele = biletlerGecerli(oyun, b.rastgele);
      if (!biletler || !rastgele) return hata(res, 400, 'Geçersiz bilet');
      if (!kilitAcik(oyun, hedef)) return hata(res, 400, 'Çekiliş saati geçti; kilitlenemez');
      let arti = null;
      if (b.arti != null) {
        if (oyun !== 'sans' || !Array.isArray(b.arti) || b.arti.length !== biletler.length || !b.arti.every(n => Number.isInteger(n) && n >= 1 && n <= 14)) return hata(res, 400, 'Geçersiz artı sayı');
        arti = JSON.stringify(b.arti);
      }
      const r = await q`insert into tahmin (oyun, hedef_tarih, kaynak, biletler, rastgele, arti)
                        values (${oyun}, ${hedef}, ${kaynak}, ${JSON.stringify(biletler)}::jsonb, ${JSON.stringify(rastgele)}::jsonb, ${arti}::jsonb)
                        on conflict (oyun, hedef_tarih, kaynak) do nothing returning kilit_zamani`;
      if (!r.length) return hata(res, 409, 'Bu tahmin zaten kilitli; değiştirilemez');
      return res.status(200).json({ ok: true, kilit_zamani: r[0].kilit_zamani });
    }
    if (req.method === 'PUT') {             // SONUÇ (bir kez)
      const oyun = String(b.oyun || ''), hedef = String(b.hedef || ''), kaynak = String(b.kaynak || '');
      if (!OYUN.has(oyun) || !TARIH.test(hedef) || !KAYNAK.test(kaynak)) return hata(res, 400, 'Geçersiz alan');
      const s = biletlerGecerli(oyun, [b.sonuc]);
      if (!s) return hata(res, 400, 'Geçersiz sonuç');
      const r = await q`update tahmin set sonuc = ${JSON.stringify(s[0])}::jsonb
                        where oyun = ${oyun} and hedef_tarih = ${hedef} and kaynak = ${kaynak} and sonuc is null returning id`;
      if (!r.length) return hata(res, 409, 'Kayıt yok ya da sonuç zaten yazılmış');
      return res.status(200).json({ ok: true });
    }
    return hata(res, 405, 'Desteklenmeyen yöntem');   // DELETE yok: kilitli kayıt silinmez
  } catch (e) {
    hata(res, 500, 'Sunucu hatası');
  }
}

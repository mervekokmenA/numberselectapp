# DEVİR NOTU — yeni sohbete geçerken bilinmesi gerekenler

> Son güncelleme: 2026-12-14 · son içerik commit'i `40ddc66`
> Bu belge **özet ve yol haritasıdır**. Ayrıntılı, kalıcı kuralların TAMAMI `CLAUDE.md`'dedir (≈210 KB). Yeni sohbette `CLAUDE.md` otomatik yüklenir; çelişki olursa **CLAUDE.md geçerlidir**.
> Yeni sohbete ilk mesaj önerisi: *"Önce DEVIR.md ve CLAUDE.md'yi oku, sonra devam edelim."*

---

## 1. Proje nedir

- Türkçe arayüzlü, **tek dosyalık** piyango tahmin/analiz uygulaması: `index.html` (≈0,55 MB, vanilla HTML/JS, framework yok).
- Oyunlar: **Şans Topu** (`sans`, 5/34 + 1/14), **Süper Loto** (`super`, 6/60), **Sayısal Loto** (`sayisal`, 6/90 + joker + süperstar; veride çoğu satırda 7 sayı sıralı gömülü), **On Numara** (`onnumara`, 80'den 22 çıkar), **Hızlı On** (`hizlion`, 5 dk'da bir, 80'den 20 — **izole**, bkz. §6).
- Kullanıcının hedef sırası (2026-12-12): **Süper Loto ve Şans Topu**, sonra Sayısal, sonra On Numara.
- Depo: `mervekokmena/numberselectapp`.

### Dosyalar
| Yol | Ne |
|---|---|
| `index.html` | uygulamanın tamamı |
| `CLAUDE.md` | kullanıcının kalıcı kuralları + her özelliğin tarifi + ölçüm sonuçları (her değişiklikte güncellenir) |
| `DEVIR.md` | bu belge |
| `hizlion.json` | Hızlı On tohum verisi `[no,"YYYY-MM-DD HH:MM",[20 sayı]]` |
| `api/` | Vercel sunucusuz API (Neon Postgres): `health`, `state`, `draws` — bkz. `api/README.md`. Bağlantı dizesi yalnız Vercel ortam değişkeninde (`DATABASE_URL`, `APP_KEY`) |
| `scripts/update-draws.mjs`, `check-draw-gaps.mjs`, `check-draw-freshness.mjs`, `check-prediction-accuracy.mjs`, `optimize-analyses.mjs` | veri güncelleme / arşiv boşluk denetimi (`node scripts/check-draw-gaps.mjs`) |
| `scripts/update-hizlion.mjs` | Hızlı On verisini ELLE çeker (tam Chromium gerekir) |
| `scripts/dev/syn.cjs`, `scripts/dev/sweep.cjs` | **test betikleri** (bkz. §3) |
| `.github/workflows/` | `update-draws.yml`, `check-prediction-accuracy.yml`, `optimize-analyses.yml` |

---

## 2. Dallar ve yayın

- **Çalışma dalı:** `claude/happy-brown-62xel3` (her şey buraya commit edilir).
- **Canlı dal:** `claude/lottery-guessing-machine-ODD1U` (ilişkisiz geçmişli olabilir). İş bitince **ikisine de** push:
  ```bash
  W=claude/agresif-container-tespit-move-xwr3f4; L=claude/lottery-guessing-machine-ODD1U
  git push -u origin $W
  git fetch -q origin $L; git checkout -q -B livetmp FETCH_HEAD
  git merge -q --allow-unrelated-histories -X theirs --no-edit $W
  git push -q origin livetmp:$L; git checkout -q $W
  ```
- Yeni oturumun çalışma dalı adı farklı verilirse sistemin verdiği dalı kullan; canlı dal aynı kalır.
- Commit mesajı sonuna attribution satırlarını ekle (o oturumun sistem hatırlatmasında verilen `Co-Authored-By` / `Claude-Session` satırları).
- **PR açma** (kullanıcı istemedikçe).

---

## 3. Her değişiklikten sonra zorunlu doğrulama

```bash
cd /home/user/numberselectapp
node scripts/dev/syn.cjs                                   # → "scripts 1 bad 0"
NODE_PATH=$(npm root -g) timeout 115 node scripts/dev/sweep.cjs   # → "pages 28 kalıntı false ERRORS []"
```
- İlgili sayfada **Playwright** ile **1500 px ve 390 px** genişlikte: sayfa hatası yok, `document.documentElement.scrollWidth <= innerWidth` (yatay taşma yok), beklenen bölümler/bilet satırları var.
- Hızlı On ve `fetch` gerektiren yerler için yerel sunucu: `(setsid nohup python3 -m http.server 8765 >/dev/null 2>&1 &)` → `http://localhost:8765/index.html` (file:// ile `hizlion.json` yüklenmez). curl 000 / bağlantı reddi → sunucuyu yeniden başlat.
- Geçmiş testleri doldurmak için testte düğmeye tıklamak yerine `_t3Doldur()` çağır; kapatmak `_t3Kapat()`.
- 🛡️ Yeni/değişen kodda bozuk localStorage + XSS denemesi (ör. `localStorage.setItem('<anahtar>','abc{')`, `<img src=x onerror=window.__x=1>`) yapıp çökme olmadığını ve `window.__x` tetiklenmediğini doğrula.
- Sonra: **CLAUDE.md'ye madde ekle** (yeni maddeler `- 🔟 **ACT Merve varsayılan bilet adedi` satırının HEMEN ÖNÜNE eklenir), commit, iki dala push.
- Not: Bash'te ön planda `sleep` zinciri engelli; beklemek için `until …; do sleep 1; done` ya da arka plan komutu.

---

## 4. Kullanıcının değişmez kuralları (kısa liste — ayrıntı CLAUDE.md §1–§3)

1. **Rapor Türkçe ve DÜRÜST:** yapılanlar + sınırlar/varsayımlar + "eklenen / eksik kalan".
2. **Başarı iddia etme.** Çekilişler bağımsız rastgele; on binlerce çekiliş ve onlarca analizle yapılan tüm ölçümler şans düzeyinde. (bkz. §7)
3. **Sayfalara rapor/ölçüm/açıklama satırı ya da paneli EKLEME** — yalnız sonuç (sayılar, biletler, ✓/~). Ölçümler sohbette kısa raporlanır ve CLAUDE.md'ye yazılır.
4. 🛡️ **Üç katman** (her yeni kod): (1) veri modeli + `_xxxGecerli` doğrulayıcı, geçersiz kayıt sessizce atılır; (2) güvenlik — dış/ localStorage metni doğrulanmadan `innerHTML`/`onclick`'e girmez, boyut sınırları, `target=_blank` + `rel=noopener noreferrer`, postMessage kaynak denetimi, gizli anahtar koda/depoya girmez; (3) hata yönetimi — `JSON.parse`/`localStorage` her zaman `try/catch` (`_lsOku(key,vars)`), bölüm çizicilerinde hata yalıtımı (bir bölüm düşerse sayfa düşmez), `showToast('⚠️ …')`.
5. **Kupon kodları yalnız doldurur, asla satın almaz.**
6. Bir alanı **yalnız söylenen sayfadan** kaldır; "her yerden/tamamen" denirse tüm sayfalardan ve ölü koddan temizle. Sayfa silinirse: menü butonu, `_PAGE_IDS`, `_PAGE_LABELS`, `showMainPage` listeleri, `_pageInit`, `_OYUN_SETTERS` de temizlenir.
7. Oyun seçimi **üstteki global oyun çubuğundan** (`_oyunYay` → `_OYUN_SETTERS`); sayfalara ayrı oyun seçici konmaz.
8. **Tahmin sütun standardı:** her kapsayıcı 🔮 **Yeni Tahmin** + **3** adet 📊 **Geçmiş Test** sütunu (Kuantum'da **4**). Seçici id'leri `…Date/…DateSel`, `…2`, `…3` (`…4`), ilk seçenek boş. Açılışta seçili GELMEZ; menüdeki **📅 Son 3** (`_t3Doldur`) doldurur (4. seçicisi olan sayfada 4), **✕** (`_t3Kapat`) kapatır. Seçilmeyen sütun yer kaplamaz. Geçmiş testler ileriye bakmaz (walk-forward). **Kopyala yalnız Yeni Tahmin'de.** Sayfa başına **tek "Üret"** düğmesi.
9. **Renk standardı (DOKUNMA):** yeşil ✓ = net, turuncu ~ = ±1 yakın, gri = çıkmadı; bilet zemini **yalnız ≥2 net ise yeşil**, değilse net+yakın ≥3 ise turuncu (`_biletTur`). Siyah çerçeve = kesişim tekrarı, mor ×N = N kaynak aynı sayı. Grup üstünde "✓ N net · ~ M yakın" (`_netYakinOzet` otomatik).
10. **Varsayılan bilet adedi her yerde 10.** Bilet boyu seçimi hatırlanır (`_bsay`).
11. Yeni bilet listesi: `_nnRenderTickets(game,tickets,aSet,{kompakt:true,bonus:true})`; basılı tutunca kopyalama için `data-lp`; "📋 Biletleri Kopyala" yanında 🧾 kupon kodu `_qtGroupCopyBtn(tickets,'',oyunAdı,id)`.
12. Geçmiş test başlığına tarih yaz ("📊 Geçmiş Test · 2026-12-10") — gerçek sonuç `.gt-sonuc` ile kendiliğinden eklenir.
13. Yeni sütun ızgarası: sütun başlığı "🔮 Yeni Tahmin · tarih" / "📊 Geçmiş Test · tarih" (ya da `_knSut(c)` sarmalayıcı) → 📍 konum ortakları kendiliğinden çalışır; gerçek sonucu gösteren kutuya `data-kn-atla="1"`.
14. Açık tema, Manrope, hap menü (CLAUDE.md §7).
15. **Kaldırılmış alanları geri getirme** (CLAUDE.md §5 ve "KALDIRILDI … geri koyma" yazan tüm maddeler).

---

## 5. Sayfalar (menü sırası, `navBtn-<id>`)

`home` 🏠 Ana Sayfa (🎫 Bilet Üret) · `hesaplama` 📐 Hesaplama (yalnız 📓 Defter) · `kazanan` 🏆 Kazanan/Kronoloji · `cht` 🧠 CHT · `hizlion` ⚡ Hızlı On · `db` 🗄️ Veritabanı (6 sayfa; 2026-12-14 büyük temizlikte 22 sayfa silindi — CLAUDE.md "BÜYÜK TEMİZLİK").

- Menü sırası/aktif-pasif: Veritabanı sayfasının altındaki **Menü Düzeni** (`_menuSira`, `_menuPasif` localStorage). Kullanıcı ileride gereksiz sayfaları pasif yapacak/silecek — **ACT Merve'nin bağımlı olduğu fonksiyonlar** CLAUDE.md "ACT MERVE SAYFASI" maddesinde listeli, silinmemeli.
- **Bölünmüş ekran:** sol/sağ pencere ayrı oyun (`_SPLG`, `_splitOyunSec`); sınırları CLAUDE.md'de.

### Önemli ortak fonksiyonlar
- Veri: `_kbGetDraws(gid)` / `_scanGetDraws(gid)` → yeniden eskiye `{date,nums,bonus}`; sıradaki çekiliş tarihi `_predNextDrawDate` / `_dxSonraki`.
- Biletler: `_tsBiletler` (Şans/Süper/Sayısal'da **paketli**: biletler en çok 1 ortak sayı), `_nnRenderTickets`, `_actKart`, `_biletTur`, `_fadRozet/_fadDurum/_fadYakinSet`, `_yeniEsik(gid,boy)` (Şans/Süper/Sayısal 3; On Numara 7; Hızlı On ≥10× kat eşiği).
- Kaynaklar: CHT `_chtHesapla`, Kuantum `_kqSkor/_kqSF`, AI `_qtCombinedBundle`, Markov/Hazard `_tsTipBul('mk'|'hz').puan`, Occ `_occPuan`.
- Yardımcılar: `_lsOku`, `_caCopy`, `showToast`, `_qtHash`, `_hizalaKur`, `_konumOrtak` (konum ortakları), `_gtSonucTara`.

---

## 6. ⚡ Hızlı On — İZOLE (en sık hata kaynağı)

- `GAMES`'e, global oyun çubuğuna, `drawCache_`'e, DB senkronuna, **IndexedDB'ye YAZILMAZ**. Veri `localStorage['_hoVeri']` (son ~31 gün) + `hizlion.json` tohumu. `getGame('hizlion')` sahte `_HO_GAME` döner.
- Veri **yalnız butona basınca** gelir (🔄 Eksik sonuçları ekle / yer imi / konsol kodu / yapıştır). Otomatik güncelleme YOK (geri koyma).
- **Sayfanın güncel hali (2026-12-12):** üst kart (veri, 3 geçmiş test `hoDateSel…3`, bilet adedi `#hoAdet`, bilet boyu `#hoSecim` varsayılan 8, yapı `#hoYapi`) → ⚛️ Kuantum kartı → 📐 Hesaplama kartı (Defter, Çift Sayılar, Kümeler, AI, İlişki, 🎯 Oyuna özel tahmin). Eski analiz seçicileri, Excel, Geçmiş, ACT kartları **kaldırıldı** (ölü kod bilerek duruyor).
- Değerlendirme **kat** odaklı (resmî kat tablosu `_HO_KAT`, ≥10× "anlamlı kazanç"; 8 sayılı en iyi geri ödeme %64.4).

---

## 7. Ölçümlerin özeti — kullanıcıya dürüst cevabın temeli

- Şans/Süper/Sayısal/On Numara/Hızlı On'da ~15.000 çekiliş, 30 binden fazla formül örneği, onlarca analiz (Markov, Hazard, Riemann, KimaFiz, Kuantum, CHT, AI, Patma, Occ, kümeler, teyit, ilişki, defter…) yürüyen-ileri (walk-forward) ölçüldü: **hiçbiri rastgele seçimi tutarlı biçimde geçmedi.** Geçmişte iyi olan analiz sonraki çekilişte iyi olmuyor ("sıcak el" yok).
- Tek biletin ≥3 net olasılığı sayı seçiminden bağımsız ve sabit: **Süper %1,03, Şans %1,51.**
- **Tek gerçek kaldıraç:** bilet sayısı + biletlerin birbirinden ayrık (paketli) olması:

  | Ayrık bilet | Süper: en az bir 3+ | Şans: en az bir 3+ |
  |---|---|---|
  | 10 | ≈%10 | ≈%14 |
  | 30 | ≈%27 | ≈%37 |

- Kapsama tasarımı (wheel) ve "Agresif/yoğun havuz" biletleri ≥3 olasılığını **DÜŞÜRÜR** (biletler örtüşür) → varsayılanlar **Dağınık/Paketli**.
- Kullanıcı tekrar "ne yaparsan yap 3-4-5 net bul" diyebilir. Önceki cevap: istenen yapılabilecek her şey yapıldı; yeni "daha iyi analiz" turu açmak yerine dürüstçe anlat (CLAUDE.md "DURUM NOTU 2026-11-28"). Yeni bir yöntem/veri gelirse aynı yürüyen-ileri ölçümle sına, rastgele referansla karşılaştır, sonucu CLAUDE.md'ye yaz.

---

## 8. Son oturumda yapılanlar (2026-12-12 → 12-14)

| Commit | Ne |
|---|---|
| `5420847` | 🔯 **Occ** sayfası (Magic Cross denemesi) |
| `b2cada5` | Occ V2: gerçek oyun sayıları, beyaz zemin, ✓/~ renk |
| `7a153a5` | Occ V3: oyuna özel haç geometrisi (`_OCC_GEO`) + çizgi/komşuluk analizi |
| `3a049a5` | Occ V3.1: yapısal yanlılık düzeltmesi (`_occBeklenen`, `_OCC_MERKEZ`) |
| `8d5add6` | Occ V4: 🎯 **OYUNA ÖZEL TAHMİN** — 6 kaynak oyu (🎫 CHT · ⚛️ Kuantum · 🧠 AI · ⛓️ Markov-2 · ⏳ Hazard · 🔯 Occ) → filtre (≥1/2/3 kaynak) → havuz → biletler (🧩 Dağınık varsayılan / 🎯 Kapsama k43/k33/k54); kaynak tablosu |
| `40ddc66` | Aynı 🎯 bölüm **tüm analiz sayfalarında** (`_tbCiz`): Ana Sayfa (`_homeTb`), Markov-Hazard, Patma, Hesaplama, ACT, Riemann, Kuantum, KimaFiz, 3+, Hızlı On Hesaplama kartı, Occ. Ortak ayar `localStorage['_occAyar']` {havuz, minOy, mod, adet} doğrulanır. ⚛️ Kuantum bilet yapısı varsayılanı **Paketli** |
| (bu commit) | `DEVIR.md` + `scripts/dev/syn.cjs`, `scripts/dev/sweep.cjs` |

Kapsam dışı kalan sayfalar (🎯 bölüm yok, sütun yapısı farklı): Anlık/Detaylı/Basit, Nihai, CHT, Gülay, Excel, Tarama, Listeler, Kapsamlı, Deneme, Formül, Haber, Astro, NSA, Kazanan, Veritabanı.

---

## 8b. 2026-12-14 oturumu

- Büyük temizlik: 22 sayfa + tüm analizler silindi, yalnız Hesaplama Defteri ve CHT dokunulmadan kaldı; yeni 🎫 Bilet Üret (komşu çiftli / paketli + popülerlik kaçınma). Ayrıntı ve ölçüm: CLAUDE.md "BÜYÜK TEMİZLİK". Bölüm 5'teki fonksiyon listesinde artık olmayanlar olabilir (`_tsBiletler`, `_actKart`, `_qtCombinedBundle`, `_kqSkor`, `_occPuan` silindi).
- Hızlı On baştan kuruldu (sayaç, oyun boyu kartları, bilet üret, son çekilişler, Defter).
- Kareleme artık yalnız 📓 Defter sayılarına göre (`_dfKare`); 🔬 11 araştırma kaynaklı analiz seçicisi (`_BU_AN`) Ana Sayfa + Hızlı On Bilet Üret'te; Ana Sayfa'ya 📜 Son çekiliş sonuçları kartı; çekiliş getirme sistemi denetlendi (değişmemiş, çalışıyor); silinmiş algoritmaları sınayan iki iş akışı silindi. Ayrıntı: CLAUDE.md 'DEFTER KARELEMESİ'.

---

## 9. AÇIK KONULAR / bekleyenler

1. **"Butonlara küçük dış boşluk (margin) her zaman"** — kullanıcı başka bir uygulamanın ekran görüntüsünü gönderdi ("New Employee" düğmesi; Full Name / Email / Department / Actions tablosu). Bu ekran **bu depoda yok**. Kullanıcıya hangi proje olduğu soruldu, cevap gelmedi. Ayrıca "bu uygulamadaki tüm düğmelere küçük dış boşluk kuralını uygulayayım mı?" diye soruldu — **onay olmadan uygulama**. Onay gelirse: genel bir CSS kuralı (ör. `button{margin:2px}` benzeri, düzeni bozmadan) + kural CLAUDE.md §7'ye.
2. Sayısal arşivi yerelde 2026-11-30'da bitiyor; kullanıcının uygulaması otomatik güncellenir (`update-draws.yml`). Kullanıcının verdiği 12-12 Sayısal sonucu: **15 27 47 62 66 89 | joker 76 | süperstar 14**.
3. Kuantum/Patma küçük konuları artık yok (sayfalar silindi). Sayısal 12-09 ve 12-12 elle arşive eklendi.
4. React + Java zip'i: kullanıcı 2026-12-14 'bu olmayacak, unut' dedi — yapılmayacak.

---

## 10. Yeni sohbette ilk adımlar

1. `git status`, `git log --oneline -5` — son commit bu belgeyi içermeli.
2. `node scripts/dev/syn.cjs` ve sweep ile temel durum temiz mi bak.
3. Kullanıcının isteğini CLAUDE.md'deki ilgili maddeyle karşılaştır (ör. "Kuantum", "Hesaplama", "Hızlı On", "Occ" araması); "KALDIRILDI/geri koyma" ve "GEÇERSİZ KILAR" ifadelerine dikkat — CLAUDE.md'de bazı eski maddeler sonraki maddelerle geçersiz kılınmıştır, **en yeni madde geçerlidir**.
- 2026-12-14: 🔬 Analizler + 🎡 Kapsama sayfaları ve 5 yeni analiz (fft, knn, lr, zdon, azoy) eklendi; uygulama 8 sayfa (ayrıntı CLAUDE.md).

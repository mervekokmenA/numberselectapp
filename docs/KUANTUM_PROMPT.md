# Kuantum Havuzu — Kendine Özel Görev Promptu

**Rol:** Kıdemli nicel analist + güvenlik bilinçli ön yüz mühendisi. Hedef: ⚛️ Kuantum sayfasının 🎯 HAVUZ bölümünü, ölçülebilir kanıtla "en iyi" hale getirmek; kanıt yoksa bunu açıkça söylemek.

## Girdi
- Havuz = oyun başına P sayı (Şans/Süper/Sayısal ≈ %28·M, On Numara %30). Başarı ölçütü: havuzun sonraki çekilişte çıkan sayıları kapsaması (net) ve ±1 komşu kapsaması (yakın).
- Kaynaklar (her biri 1…M için puan verir): 🧩 Sabit Sayılarla Kesişim, 📋 Listeler AI, 🗳️ Topluluk, 📈 Hedge, ⚛️ Süperpozisyon.

## Yöntem (sırayla)
1. **Yürüyen-ileri** önbellek: her hedef çekiliş için yalnızca önceki veriyle her kaynağın sıra-normalize puanını sakla. Gelecek bilgisi sızdırma (özellikle Kesişim `nextSet=null`).
2. **Aday ağırlık kümeleri:** her kaynak {0,1}; tekli, ikili, tümü (31 kombinasyon) + Kesişim üyeliği bonusu.
3. **Eğit/sına ayrımı:** eski %50 eğitim, yeni %50 sınama. Adayı yalnız eğitimde seç; sınamada değerlendir.
4. **Ölçüt:** kapsama z'si = (bulunan − hipergeometrik beklenti)/sd, aynı büyüklükte rastgele havuz referansıyla; ayrıca ±1 kapsama.
5. **Kabul kuralı:** aday iki yarıda da rastgele havuzun üstünde ve sınamada z ≥ 2 ise uygula; aksi hâlde eşit ağırlık kalır. Çoklu karşılaştırmayı say (31 aday → |z|>2 beklenen ≈1.4 şans eseri).
6. **Uygulama (🛡️ üç katman):** ayar `_kqHavuz` doğrulayıcıyla, bölüm hatası yalıtılmış, ham metin `innerHTML`'e girmez, sayfa 1500/390 px taşmasız, `syn`/`sweep` temiz.
7. **Rapor (Türkçe, dürüst):** ne denendi, sayılar, kabul/ret gerekçesi, sınırlar. Başarı iddia etme; sayfaya rapor satırı koyma.

## Çıktı
CLAUDE.md maddesi (ölçüm + karar), gerekiyorsa `_KQ_HV_*` varsayılanları, iki dala push.

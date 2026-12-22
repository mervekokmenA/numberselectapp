# Analiz birleşimi araştırması — 2026-12-22

## Soru
Hangi analizleri bir arada kullanırsak AI bilet tahminleri en iyi sonucu verir?

## Yöntem
- 4 oyun (Süper Loto, Şans Topu, Sayısal, On Numara), her biri son ~400 çekiliş.
- Her hedef çekiliş için yalnız ÖNCEKİ çekilişler kullanıldı (ileriye bakma yok).
- 48 kaynak: 21 Ana Sayfa analizi (sıcak, gecikmiş, Bayes, çift, konum, tekrar, Markov, FFT, kNN, lojistik regresyon, z-dönüşü, Pyrz, Hedge…), 14 eski ana sayfa algoritması (`e_ax*`, Sislcg, Smart, Gülsis, entropi, tarih kayması), 12 kuantum analizi ve AI uzlaşı (`aiB`).
- Ölçüt: her kaynağın sayı sırası, çıkan sayılara kaç puan veriyor (AUC). Rastgele = 0,500.
  Bu ölçüt "en iyi K sayı" ölçütünden çok daha güçlüdür (tüm 60/90 sayının sıralamasını kullanır).
- Topluluk denemeleri: tümü eşit ağırlık, son 40 çekilişte en iyi 3/8 kaynak, eğitim yarısında en iyi 3/8/15 kaynağı seçip sınama yarısında ölçme.

## Sonuçlar
| Oyun | En iyi tek kaynak (AUC, z) | |z|>2 kaynak | Tümü eşit ağırlık | Eğitimde seçilen topluluk → sınama |
|---|---|---|---|---|
| Süper | FFT 0,507 (z 1,2) | 0 / 48 | 0,498 (z −0,8) | z −0,6 … −1,4 |
| Şans | q_paket 0,5125 (z 2,1) | 1 / 48 | 0,502 (z 0,8) | z −0,1 … +0,8 |
| Sayısal | Keskin sıklık 0,520 (z 3,6) | 10 / 48 | 0,502 (z 1,0) | z +1,7 … +2,6 |
| On Numara | Çift 0,504 (z 1,5) | 0 / 48 | 0,500 (z 0,4) | z −0,3 … +0,3 |

- Süper, Şans ve On Numara'da tüm kaynakların ortalama z değeri 0 civarı (−0,27 / +0,27 / +0,16).
  48 test içinde tek |z|>2 çıkması şansla beklenen düzeydedir.
- Birleştirmek (eşit ağırlık, geçmişte iyi olanı seçme, eğitim/sınama) hiçbir oyunda
  rastgeleyi tutarlı biçimde geçmedi.
- **Sayısal tek istisna:** son 400 çekilişte sıklık temelli analizler (sıcak, Bayes, keskin/yakınlık
  ağırlıklı sıklık, Fermi, öz-durum) iki yarıda da pozitif (z 2–3,6), gecikmiş sayılar negatif (z −3,6).
  Daha eski 300 çekilişte (400–700. hedefler) aynı kaynaklar sönüyor (sıcak z 0,5, Bayes −0,4, gecikmiş −0,8).
  Yani sinyal tutarlı değil; yakın dönem rejimi ya da şans. Çi-kare sayı sıklığı normal (95/89).
- Süper'de sıcak/Bayes iki ayrı dönemde küçük ve aynı yönde pozitif (z 0,8–1,4 her biri);
  birleşik z ≈ 1,5–2, anlamlılık eşiği altında, etkisi AUC +0,006–0,009.

## Yorum
- Çekilişler bağımsız rastgele ise hiçbir kaynak birleşimi bir sonraki çekilişi öngöremez.
  48 kaynağın sonuçları buna uyuyor: tek tek kaynakların dağılımı sıfır etrafında.
- "En iyi kombinasyon" bulunamadı. Sayısal'daki yakın dönem sinyali izlenmeye değer ama doğrulanmadı.
- Ölçülen gerçek kaldıraçlar yalnız bilet YAPISIDIR (sayı seçimi değil):
  1. Biletleri birbirinden ayrık kurmak → "en az bir bilet ≥3 net" olasılığı tavana çıkar
     (Şans ≈%14, Süper ≈%9,8, Sayısal ≈%7,7; 10 bilet).
  2. Komşu çiftli bilet → "1 net + 1 yakın" oranı yapısal yükselir (yakın ödül kazandırmaz).
  3. Popüler desenlerden kaçınmak → kazanılırsa ikramiye daha az kişiyle bölünür (kazanma olasılığı aynı).
  4. Hızlı On'da 8 sayılı oyun boyu en yüksek geri ödeme (%64,4) — sayı seçiminden bağımsız.

## Sınırlar
- Her oyun için tek bir 400 çekilişlik pencere; Sayısal yalnız 1006 çekiliş.
- 48 kaynak × 4 oyun = 192 test; birkaç |z|>2 şansla beklenir.
- CHT havuzu ve Listeler AI sinyalleri bu taramaya girmedi (önceki ölçümlerde şans düzeyindeydi).

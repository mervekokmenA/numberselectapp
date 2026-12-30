-- GERİ göç 004: yalnız "Oynadım" tablosunu kaldırır (işaretler silinir; kilitli kuponlar kalır).
begin;
drop table if exists direkt_oynama;
commit;

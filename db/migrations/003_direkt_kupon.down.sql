-- GERİ ALMA 003. Tablodaki kilitli kuponlar silinir.
begin;
drop table if exists direkt_kupon;
drop function if exists direkt_kupon_kilit();
commit;

-- GERİ ALMA 001 — yalnız bu göçün eklediği tablolar silinir (app_state/draws'a dokunmaz). Önce yedek al.
begin;
drop trigger if exists tahmin_kilit_tr on tahmin;
drop function if exists tahmin_kilit();
drop table if exists tahmin;
drop table if exists oynanma;
drop table if exists ikramiye;
drop table if exists cekilis;
commit;

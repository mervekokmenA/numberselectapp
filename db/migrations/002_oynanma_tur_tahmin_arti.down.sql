-- GERİ ALMA 002. 'arti' türündeki oynanma satırları silinir.
begin;
create or replace function tahmin_kilit() returns trigger as $$
begin
  if new.biletler is distinct from old.biletler or new.rastgele is distinct from old.rastgele
     or new.kilit_zamani is distinct from old.kilit_zamani or new.oyun is distinct from old.oyun
     or new.hedef_tarih is distinct from old.hedef_tarih or new.kaynak is distinct from old.kaynak then
    raise exception 'kilitli tahmin değiştirilemez';
  end if;
  if old.sonuc is not null and new.sonuc is distinct from old.sonuc then
    raise exception 'sonuç bir kez yazılır';
  end if;
  return new;
end $$ language plpgsql;
alter table tahmin drop column if exists arti;
delete from oynanma where tur = 'arti';
drop index if exists oynanma_oyun_tur_sayi_surum;
alter table oynanma drop column if exists tur;
alter table oynanma add constraint oynanma_oyun_sayi_surum_key unique (oyun, sayi, surum);
commit;

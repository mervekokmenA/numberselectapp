-- İLERİ göç 002 — önce Neon yedek dalında dene. Yalnız ekleme: mevcut veriler korunur.
begin;
alter table oynanma add column if not exists tur text not null default 'ana' check (tur in ('ana','arti'));
alter table oynanma drop constraint if exists oynanma_oyun_sayi_surum_key;
create unique index if not exists oynanma_oyun_tur_sayi_surum on oynanma (oyun, tur, sayi, surum);
alter table tahmin add column if not exists arti jsonb;   -- Şans Topu artı sayıları (biletlerle aynı sırada)
create or replace function tahmin_kilit() returns trigger as $$
begin
  if new.biletler is distinct from old.biletler or new.rastgele is distinct from old.rastgele or new.arti is distinct from old.arti
     or new.kilit_zamani is distinct from old.kilit_zamani or new.oyun is distinct from old.oyun
     or new.hedef_tarih is distinct from old.hedef_tarih or new.kaynak is distinct from old.kaynak then
    raise exception 'kilitli tahmin değiştirilemez';
  end if;
  if old.sonuc is not null and new.sonuc is distinct from old.sonuc then
    raise exception 'sonuç bir kez yazılır';
  end if;
  return new;
end $$ language plpgsql;
commit;

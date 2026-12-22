-- İLERİ göç 001 — YEDEK ALMADAN ÇALIŞTIRMA (örn. Neon'da `create_branch`/snapshot ya da `pg_dump`).
-- Mevcut tablolar (app_state, draws) DEĞİŞTİRİLMEZ; yalnız yeni tablolar eklenir.
begin;
create table if not exists cekilis (
  id bigserial primary key,
  oyun text not null check (oyun in ('sayisal','super','sans','onnumara')),
  tarih date not null,
  sayilar integer[] not null check (cardinality(sayilar) between 1 and 30),
  joker integer,
  format text not null default 'guncel' check (format in ('guncel','eski')),
  durum text not null default 'dogru' check (durum in ('dogru','supheli','jokereksik','beklemede')),
  kaynak text not null default '' check (length(kaynak) <= 200),
  olusturma timestamptz not null default now(),
  unique (oyun, tarih)
);
create table if not exists ikramiye (
  id bigserial primary key,
  cekilis_id bigint not null references cekilis(id) on delete cascade,
  kademe text not null check (length(kademe) <= 12),
  kisi integer not null check (kisi >= 0),
  tutar numeric(18,2) not null check (tutar >= 0),
  unique (cekilis_id, kademe)
);
create table if not exists oynanma (
  id bigserial primary key,
  oyun text not null check (oyun in ('sayisal','super','sans','onnumara')),
  sayi integer not null check (sayi between 1 and 99),
  katsayi double precision not null check (katsayi > 0),
  surum text not null,
  egitim_bitis date not null,
  unique (oyun, sayi, surum)
);
create table if not exists tahmin (
  id bigserial primary key,
  oyun text not null check (oyun in ('sayisal','super','sans','onnumara')),
  hedef_tarih date not null,
  kaynak text not null check (length(kaynak) between 1 and 40),
  biletler jsonb not null,
  rastgele jsonb not null,
  kilit_zamani timestamptz not null default now(),
  sonuc jsonb,
  unique (oyun, hedef_tarih, kaynak)
);
-- KİLİT: kilitlenmiş tahminin biletleri/kilit zamanı sonradan DEĞİŞTİRİLEMEZ; yalnız boş sonuç bir kez yazılabilir.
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
drop trigger if exists tahmin_kilit_tr on tahmin;
create trigger tahmin_kilit_tr before update on tahmin for each row execute function tahmin_kilit();
commit;

-- İLERİ göç 003 — önce Neon yedek dalında dene. Yalnız yeni tablo; mevcut veriye dokunmaz.
-- Biletler saklanmaz: oyun + tarih + adet + tasarım sürümü + sayı eşlemesinden yeniden kurulur.
begin;
create table if not exists direkt_kupon (
  id           bigserial primary key,
  oyun         text not null check (oyun in ('super','sans','onnumara')),
  hedef_tarih  date not null,
  adet         int  not null check (adet between 1 and 2000),
  tasarim      int  not null default 0 check (tasarim >= 0),
  yontem       text not null check (yontem in ('tasarim','ayrik','yedek')),
  sira         jsonb not null check (jsonb_typeof(sira) = 'array' and jsonb_array_length(sira) between 34 and 80),
  arti         jsonb check (arti is null or (jsonb_typeof(arti) = 'array' and jsonb_array_length(arti) = 14)),
  kilit_zamani timestamptz not null default now(),
  unique (oyun, hedef_tarih, adet)
);
create or replace function direkt_kupon_kilit() returns trigger as $$
begin
  raise exception 'kilitli kupon değiştirilemez';
end $$ language plpgsql;
drop trigger if exists direkt_kupon_kilit on direkt_kupon;
create trigger direkt_kupon_kilit before update or delete on direkt_kupon for each row execute function direkt_kupon_kilit();
commit;

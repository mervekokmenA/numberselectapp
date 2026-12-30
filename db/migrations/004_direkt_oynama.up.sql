-- İLERİ göç 004 — önce Neon yedek dalı + test dalı. Yalnız yeni tablo; mevcut tablolara (direkt_kupon dahil) dokunmaz.
-- "Oynadım" işareti. Kilitli kupon (direkt_kupon) değişmez kalır.
begin;
create table if not exists direkt_oynama (
  oyun        text not null check (oyun in ('super','sans','onnumara')),
  hedef_tarih date not null,
  adet        int  not null check (adet between 1 and 2000),
  oynandi     boolean not null default false,
  guncelleme  timestamptz not null default now(),
  primary key (oyun, hedef_tarih, adet)
);
commit;

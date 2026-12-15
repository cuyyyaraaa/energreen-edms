-- Energreen EDMS: jalankan sekali di Supabase > SQL Editor

create table if not exists doc_types (
  code text primary key,
  name text not null,
  prefix text not null
);
insert into doc_types(code,name,prefix) values
  ('quotation','Quotation','QT'),
  ('surat_keluar','Surat Keluar','SK'),
  ('surat_tugas','Surat Tugas','ST')
on conflict (code) do nothing;

-- penghitung nomor urut per jenis per tahun (reset tiap 1 Januari)
create table if not exists doc_counters (
  doc_type text references doc_types(code),
  yr int not null,
  last int not null default 0,
  primary key (doc_type, yr)
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  doc_type text not null references doc_types(code),
  seq int not null,
  year int not null,
  number text not null unique,
  title text,
  recipient text,
  data jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','terkirim','disetujui','batal')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists documents_created_idx on documents(created_at desc);
create index if not exists documents_type_idx on documents(doc_type, year);

-- nomor dan jenis tidak boleh diubah setelah terbit
create or replace function lock_number() returns trigger language plpgsql as $$
begin
  new.number := old.number; new.seq := old.seq; new.year := old.year; new.doc_type := old.doc_type;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists documents_lock on documents;
create trigger documents_lock before update on documents for each row execute function lock_number();

-- penerbitan nomor atomik (aman walau 2-5 orang menyimpan bersamaan)
create or replace function create_document(p_type text, p_title text, p_recipient text, p_data jsonb)
returns documents language plpgsql security definer set search_path = public as $$
declare
  v_now timestamp := now() at time zone 'Asia/Jakarta';
  v_year int := extract(year from v_now);
  v_mo int := extract(month from v_now);
  v_roman text[] := array['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  v_prefix text; v_seq int; r documents;
begin
  if auth.uid() is null then raise exception 'Harus login'; end if;
  select prefix into v_prefix from doc_types where code = p_type;
  if v_prefix is null then raise exception 'Jenis dokumen tidak dikenal: %', p_type; end if;
  insert into doc_counters(doc_type, yr, last) values (p_type, v_year, 1)
    on conflict (doc_type, yr) do update set last = doc_counters.last + 1
    returning last into v_seq;
  insert into documents(doc_type, seq, year, number, title, recipient, data)
    values (p_type, v_seq, v_year,
      lpad(v_seq::text, 3, '0') || '/ENG/' || v_prefix || '/' || v_roman[v_mo] || '/' || v_year,
      p_title, p_recipient, coalesce(p_data, '{}'::jsonb))
    returning * into r;
  return r;
end $$;
revoke all on function create_document(text,text,text,jsonb) from public;
grant execute on function create_document(text,text,text,jsonb) to authenticated;

alter table doc_types enable row level security;
alter table doc_counters enable row level security;
alter table documents enable row level security;
drop policy if exists "types_read" on doc_types;
create policy "types_read" on doc_types for select to authenticated using (true);
drop policy if exists "docs_read" on documents;
create policy "docs_read" on documents for select to authenticated using (true);
drop policy if exists "docs_update" on documents;
create policy "docs_update" on documents for update to authenticated using (true) with check (true);
-- tidak ada policy insert/delete: dokumen hanya terbit lewat create_document(), dan dibatalkan lewat status 'batal'

-- ====== KATALOG PRODUK + STORAGE (quotation/invoice) ======
insert into doc_types(code,name,prefix) values ('invoice','Invoice','INV') on conflict (code) do nothing;

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'produk' check (kind in ('produk','jasa')),
  category text,
  name text not null,
  warna text, kebutuhan text, spesifikasi text, fitur text,
  unit text not null default 'Unit',
  price numeric not null default 0,
  image_url text, datasheet_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table products enable row level security;
drop policy if exists "prod_all" on products;
create policy "prod_all" on products for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public) values ('edms-assets','edms-assets', true) on conflict (id) do nothing;
drop policy if exists "assets_read" on storage.objects;
create policy "assets_read" on storage.objects for select using (bucket_id = 'edms-assets');
drop policy if exists "assets_write" on storage.objects;
create policy "assets_write" on storage.objects for insert to authenticated with check (bucket_id = 'edms-assets');
drop policy if exists "assets_update" on storage.objects;
create policy "assets_update" on storage.objects for update to authenticated using (bucket_id = 'edms-assets');

-- contoh katalog awal (harga 0: isi harga Energreen sendiri di menu Produk)
insert into products(kind,category,name,warna,kebutuhan,spesifikasi,fitur,unit,price)
select * from (values
 ('produk','Panel Surya','Panel Surya - Monocrystalline','Hitam','Mounting Structure, Solar Cable, Inverter','Isi daya (Wp), efisiensi, dimensi, bobot sesuai panel yang dipakai','Produksi daya sesuai rating panel
Efisiensi tinggi
Tahan hujan deras dan suhu tinggi
Bergaransi produk dan garansi performa','Unit',0),
 ('produk','Inverter','Inverter - Hybrid - WiFi Dongle','Putih','Solar Panel, Input AC, Baterai, Router','Rating daya, tegangan baterai, input AC, PV maks. sesuai tipe','Kompatibel dengan baterai lithium dan lead acid
Pure sinewave, aman untuk peralatan elektronik
Waktu transfer cepat
Dilengkapi proteksi over current / over voltage','Unit',0),
 ('produk','Baterai','Baterai LiFePO4 - 51.2V','Putih','Solar Panel, Inverter','Voltase 51.2V, kapasitas (Ah), siklus pengecasan, bobot sesuai tipe','Kapasitas sesuai tipe
Siklus pengecasan tinggi
Dilengkapi BMS dan sertifikat','Unit',0),
 ('produk','Kabel','PV Cable - Twin Core - 2x4mm','Hitam','Solar Panel','Inti tembaga 4mm2 serabut berlapis timah, rating 1000VDC','Fleksibel
Tahan cuaca ekstrem
Kapasitas tegangan 1000VDC','Meter',0),
 ('produk','Kabel','Battery Cable - NYAF','Hitam-Merah','Baterai','Tembaga serabut, rating 450/750V; pilih penampang sesuai arus','Fleksibel
Kapasitas tegangan 450/750V
Berstandar SNI','Meter',0),
 ('produk','Kabel','Power Input/Output Cable - NYY - 3x4mm','Putih','Input/Output AC','Tembaga 4mm2, rating 300/500V','Durabilitas tinggi
Kapasitas tegangan 300/500V
Berstandar SNI','Meter',0),
 ('produk','Bracket','Bracket Mounting - PV Rail - 2.4m','Silver','Panel Surya, Atap','Material aluminium, panjang 2400mm','Dudukan untuk panel surya
Material aluminium berkualitas
Tahan cuaca bertahun-tahun','Unit',0),
 ('produk','Bracket','Bracket Mounting - Rail Splice Kit','Silver','Panel Surya, PV Rail','Material aluminium, termasuk bolt','Sambungan dudukan PV Rail
Material aluminium berkualitas','Unit',0),
 ('produk','Bracket','Bracket Mounting - End Clamp','Silver','Panel Surya','Material aluminium, termasuk D-Nut dan fastener bolt','Dudukan ujung panel surya
Material aluminium berkualitas','Unit',0),
 ('produk','Bracket','Bracket Mounting - Mid Clamp','Silver','Panel Surya','Material aluminium, termasuk D-Nut dan fastener bolt','Dudukan tengah panel surya
Material aluminium berkualitas','Unit',0),
 ('produk','Bracket','Bracket Mounting - Grounding Lug','Silver','Panel Surya, Ground Cable','Material aluminium, termasuk D-Nut dan fastener bolt','Dudukan grounding panel surya
Material aluminium berkualitas','Unit',0),
 ('produk','Proteksi','String/Distribution Box','Putih','MCB, SPD, MCCB, Fuse','Material plastik ABS, termasuk terminal neutral dan grounding','Wadah MCB, SPD, MCCB, fuse
Material ABS berkualitas
IP65, tahan debu dan percikan air','Unit',0),
 ('produk','Proteksi','MCB DC 2P','Abu-Abu','Panel Surya','Rated voltage 550VDC, breaking capacity 6kA; pilih arus sesuai desain','Perlindungan over current / short circuit
Rating tegangan hingga 550VDC','Unit',0),
 ('produk','Proteksi','MCB AC 2P','Putih','Listrik AC','Rated voltage 230/400VAC, breaking capacity 6kA; pilih arus sesuai desain','Perlindungan over current / short circuit
Rating tegangan hingga 230/400VAC','Unit',0),
 ('produk','Proteksi','SPD AC 2P','Putih','Listrik AC','Max continuous operating voltage 275VAC','Perlindungan surge
Reliabilitas tinggi','Unit',0),
 ('produk','Proteksi','SPD DC 2P','Abu-Abu','Panel Surya','Rated voltage 500VDC','Perlindungan surge
Reliabilitas tinggi','Unit',0),
 ('produk','Kabel','Ground Cable - NYA - 1x4mm','Kuning','Sistem PLTS','Tembaga tunggal 4mm2, rating 450/750V','Durabilitas tinggi
Kapasitas tegangan 450/750V
Berstandar SNI','Meter',0),
 ('jasa','Jasa','Jasa Pasang',null,null,'Area: Jabodetabek','Termasuk pemasangan seluruh perangkat PLTS
Termasuk konfigurasi seluruh perangkat
Termasuk commissioning sistem PLTS
Termasuk user training','Set',0),
 ('jasa','Jasa','Material PLTS',null,null,null,'Termasuk material dan aksesoris pendukung instalasi
Meliputi isolasi, pipa, flexible, sok, klem, cable skun, cable tray, coupler MC4, baut, sekrup, mur, dll','Set',0),
 ('jasa','Jasa','Transportasi dan Mobilisasi',null,null,'Area: Jabodetabek','Termasuk transportasi untuk wilayah Jabodetabek
Termasuk mobilisasi seluruh perangkat PLTS','Set',0)
) as v(kind,category,name,warna,kebutuhan,spesifikasi,fitur,unit,price)
where not exists (select 1 from products);

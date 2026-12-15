# EDMS Energreen Nusantara (Next.js + Supabase)

Penomoran otomatis, Quotation, Surat Keluar, dan Surat Tugas; cetak ke PDF A4. Untuk tim 2-5 orang.

## 1. Supabase
1. Buat proyek di supabase.com (paket Free cukup).
2. SQL Editor > New query > tempel isi `supabase/schema.sql` > Run.
3. Authentication > Users > Add user (buat akun tiap anggota tim, centang Auto Confirm).
4. Authentication > Sign In / Providers > matikan "Allow new users to sign up" supaya orang luar tidak bisa mendaftar.
5. Project Settings > API: salin Project URL dan anon public key.

## 2. Jalankan lokal
```
cp .env.example .env.local   # isi URL dan anon key
npm install
npm run dev                  # http://localhost:3000
```

## 3. Deploy ke Vercel
Push ke GitHub, Import di Vercel, isi Environment Variables `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Deploy.

## Quotation dan Invoice (format PDF seperti contoh)
- Menu **Produk**: isi katalog (nama, warna, peruntukan, spesifikasi, fitur, satuan, harga), unggah gambar (PNG/JPG) dan datasheet (PDF). Katalog awal berisi contoh item dengan harga 0; isi harga Energreen sendiri.
- **Buat baru > Quotation**: pilih item dari katalog, atur qty dan harga, diskon, PPN opsional, keterangan. Satu file PDF berisi cover, tabel item bergambar, total, keterangan, tanda tangan, lalu halaman "Data Sheet of Product" dan datasheet PDF produk yang dipilih.
- **Invoice**: dari halaman quotation klik "Buat invoice dari quotation ini" (DP 50% bisa diubah), atau buat baru.
- Data perusahaan, rekening bank (blok Payment Method), dan nama penandatangan di `lib/company.ts`. Blok Payment Method baru muncul bila rekening diisi.
- Keterangan memuat penanda `[isi]` yang harus diganti (garansi, lama proses). Ubah teks bawaannya di `lib/docs.ts` (KET_QUOTATION, KET_INVOICE).
- PDF dibuat di browser (react-pdf + pdf-lib), jadi tidak butuh server tambahan.

## Catatan
- Format nomor: `001/ENG/QT/XII/2026` (urut per jenis, reset tiap tahun, bulan romawi, zona Asia/Jakarta). Ubah kode "ENG" di fungsi `create_document` pada schema.sql bila perlu.
- Nomor diterbitkan atomik oleh database dan tidak bisa diubah. Dokumen tidak dihapus; gunakan status "batal".
- Data perusahaan di kop: `lib/company.ts` (alamat masih kosong). Template dokumen: `components/DocView.tsx`.
- PDF: tombol "Cetak / Simpan PDF" memakai fitur cetak browser (A4, margin Tidak ada).

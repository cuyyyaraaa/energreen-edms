export type DocType = 'quotation' | 'invoice' | 'surat_keluar' | 'surat_tugas';
export const isCommercial = (t: string) => t === 'quotation' || t === 'invoice';
export const TYPES: { code: DocType; name: string; desc: string }[] = [
  { code: 'quotation', name: 'Quotation', desc: 'Penawaran harga: cover, tabel item bergambar, syarat, dan lampiran datasheet (1 file PDF)' },
  { code: 'invoice', name: 'Invoice', desc: 'Invoice DP / termin dengan format yang sama dengan quotation' },
  { code: 'surat_keluar', name: 'Surat Keluar', desc: 'Surat resmi umum ke pihak luar' },
  { code: 'surat_tugas', name: 'Surat Tugas', desc: 'Penugasan personel ke lokasi / kegiatan' },
];
export const typeName = (c: string) => TYPES.find((t) => t.code === c)?.name ?? c;
export type Doc = {
  id: string; doc_type: DocType; number: string; title: string | null; recipient: string | null;
  data: any; status: string; created_at: string; updated_at: string;
};
export const STATUSES = ['draft', 'terkirim', 'disetujui', 'batal'];

export const todayJkt = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
const BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
export function tglID(s?: string) {
  if (!s) return '';
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return s;
  return `${d} ${BLN[m - 1]} ${y}`;
}
export const rp = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');

const sat = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
function tb(n: number): string {
  if (n < 12) return sat[n];
  if (n < 20) return tb(n - 10) + ' belas';
  if (n < 100) return tb(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + tb(n % 10) : '');
  if (n < 200) return 'seratus' + (n % 100 ? ' ' + tb(n % 100) : '');
  if (n < 1000) return tb(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + tb(n % 100) : '');
  if (n < 2000) return 'seribu' + (n % 1000 ? ' ' + tb(n % 1000) : '');
  if (n < 1e6) return tb(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + tb(n % 1000) : '');
  if (n < 1e9) return tb(Math.floor(n / 1e6)) + ' juta' + (n % 1e6 ? ' ' + tb(n % 1e6) : '');
  if (n < 1e12) return tb(Math.floor(n / 1e9)) + ' miliar' + (n % 1e9 ? ' ' + tb(n % 1e9) : '');
  return String(n);
}
export const terbilang = (n: number) => { n = Math.round(n); return n === 0 ? 'nol rupiah' : tb(n) + ' rupiah'; };

export type Item = {
  kind: 'produk' | 'jasa'; product_id?: string | null; name: string; warna?: string; kebutuhan?: string; spesifikasi?: string;
  fitur?: string; unit: string; qty: number; price: number; image_url?: string | null; datasheet_url?: string | null;
};
export function totals(d: any) {
  const items: Item[] = d.items ?? [];
  const sub = items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
  const disc = Number(d.diskon) || 0;
  const dpp = Math.max(sub - disc, 0);
  const ppn = d.ppn ? Math.round(dpp * 0.11) : 0;
  const total = dpp + ppn;
  const dpPct = Number(d.dp_persen) || 0;
  return { sub, disc, dpp, ppn, total, dpPct, dp: Math.round((total * dpPct) / 100) };
}
export const KET_QUOTATION = [
  'Harga penawaran berlaku hingga tanggal {berlaku}.',
  'Harga penawaran sudah termasuk pemasangan, konfigurasi, pengetesan dan user training untuk seluruh perangkat PLTS.',
  'Harga penawaran akan disesuaikan kembali jika terdapat hal teknis yang mengharuskan penyesuaian setelah survei.',
  'Merek perangkat mengikuti yang tertera pada uraian atau setara.',
  'Garansi pemasangan [isi] tahun.',
  'Garansi perangkat: panel surya [isi] tahun, inverter [isi] tahun, baterai [isi] tahun, perangkat lainnya [isi] tahun.',
  'DP minimal 50% dibayarkan sebelum dilakukan pemasangan.',
  'Sisa pembayaran 50% dilunasi setelah pemasangan semua perangkat dan pengetesan.',
  'Produk yang sudah terpasang tidak dapat dikembalikan.',
  'Proses pekerjaan meliputi PO [isi] hari, pemasangan dan pengetesan [isi] hari.',
  'Pemasangan dilakukan setelah DP diterima pada tanggal yang disepakati.',
  'Apabila ada pertanyaan, hubungi WhatsApp Energreen Nusantara di {wa}.',
  'Kebisingan selama proses instalasi merupakan risiko pekerjaan yang tidak dapat dihindari; mohon pengertian pelanggan.',
].join('\n');
export const KET_INVOICE = [
  'Harga invoice berlaku hingga tanggal {berlaku}.',
  'Harga invoice sudah termasuk pemasangan, konfigurasi, pengetesan dan user training untuk seluruh perangkat PLTS.',
  'Merek perangkat mengikuti yang tertera pada uraian atau setara.',
  'Garansi pemasangan [isi] tahun.',
  'Garansi perangkat: panel surya [isi] tahun, inverter [isi] tahun, baterai [isi] tahun, perangkat lainnya [isi] tahun.',
  'DP minimal {dp}% dibayarkan sebelum dilakukan pemasangan.',
  'Pembayaran berikutnya [isi]% dibayarkan setelah perangkat utama tiba di lokasi.',
  'Sisa pembayaran [isi]% dilunasi setelah pemasangan semua perangkat dan pengetesan.',
  'Produk yang sudah terpasang tidak dapat dikembalikan.',
  'Proses pekerjaan meliputi PO [isi] hari, pemasangan dan pengetesan [isi] hari.',
  'Pemasangan dilakukan setelah DP diterima pada tanggal yang disepakati.',
  'Apabila ada pertanyaan, hubungi WhatsApp Energreen Nusantara di {wa}.',
].join('\n');
export function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
}

export function defaults(t: DocType): any {
  const tgl = todayJkt();
  if (t === 'quotation' || t === 'invoice') return {
    tanggal: tgl, kepada: '', alamat: '', lokasi: '', sistem: '', rincian: '', berlaku: addDays(tgl, t === 'invoice' ? 30 : 14),
    items: [] as Item[], diskon: 0, ppn: false, dp_persen: t === 'invoice' ? 50 : 0,
    keterangan: t === 'invoice' ? KET_INVOICE : KET_QUOTATION, datasheets: [] as { title: string; url: string }[],
    penandatangan: '', jabatan: 'Direktur',
  };
  if (t === 'surat_keluar') return {
    tanggal: tgl, kepada: '', alamat: '', lampiran: '-', sifat: 'Biasa', perihal: '',
    pembuka: 'Dengan hormat,',
    isi: '',
    penutup: 'Demikian surat ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.',
    penandatangan: '', jabatan: 'Direktur',
  };
  return {
    tanggal: tgl, nama: '', jabatan_petugas: '', tugas: '', lokasi: '', mulai: tgl, selesai: tgl,
    penutup: 'Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.',
    penandatangan: '', jabatan: 'Direktur',
  };
}
export function metaOf(t: DocType, d: any) {
  if (isCommercial(t)) return { title: [d.sistem, d.rincian].filter(Boolean).join(' - ') || d.kepada || '', recipient: d.kepada || '' };
  if (t === 'surat_tugas') return { title: `Surat Tugas - ${d.nama || ''}`.trim(), recipient: d.nama || '' };
  return { title: d.perihal || '', recipient: d.kepada || '' };
}

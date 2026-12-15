'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sb } from '@/lib/supabase';
import { Doc, DocType, defaults, metaOf } from '@/lib/docs';
import DocView from './DocView';
import QuotationForm from './QuotationForm';

export default function DocForm({ type, doc }: { type: DocType; doc?: Doc }) {
  if (type === 'quotation' || type === 'invoice') return <QuotationForm type={type} doc={doc} />;
  return <LetterForm type={type} doc={doc} />;
}

function LetterForm({ type, doc }: { type: DocType; doc?: Doc }) {
  const r = useRouter();
  const [d, setD] = useState<any>(doc?.data ?? defaults(type));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: string, v: any) => setD((o: any) => ({ ...o, [k]: v }));
  const T = (k: string, label: string, p: any = {}) => (
    <label>{label}<input value={d[k] ?? ''} onChange={(e) => set(k, e.target.value)} {...p} /></label>
  );
  const A = (k: string, label: string, rows = 4) => (
    <label>{label}<textarea rows={rows} value={d[k] ?? ''} onChange={(e) => set(k, e.target.value)} /></label>
  );
  async function save() {
    setBusy(true); setErr('');
    const m = metaOf(type, d);
    if (doc) {
      const { error } = await sb().from('documents').update({ title: m.title, recipient: m.recipient, data: d }).eq('id', doc.id);
      if (error) setErr(error.message); else r.push(`/dokumen/${doc.id}`);
    } else {
      const { data, error } = await sb().rpc('create_document', { p_type: type, p_title: m.title, p_recipient: m.recipient, p_data: d });
      if (error) setErr(error.message); else r.push(`/dokumen/${(data as Doc).id}`);
    }
    setBusy(false);
  }

  return (
    <div className="split">
      <div className="card form no-print">
        <h3>{doc ? `Edit ${doc.number}` : 'Isi dokumen'}</h3>
        {T('tanggal', 'Tanggal', { type: 'date' })}
        {type === 'surat_keluar' && <>
          {T('kepada', 'Kepada')}{T('alamat', 'Alamat / kota (opsional)')}{T('sifat', 'Sifat')}{T('lampiran', 'Lampiran')}
          {T('perihal', 'Perihal')}{T('pembuka', 'Kalimat pembuka')}{A('isi', 'Isi surat (pisahkan paragraf dengan baris kosong)', 8)}{A('penutup', 'Penutup', 3)}
        </>}
        {type === 'surat_tugas' && <>
          {T('nama', 'Nama petugas')}{T('jabatan_petugas', 'Jabatan petugas')}{A('tugas', 'Tugas', 3)}{T('lokasi', 'Lokasi')}
          {T('mulai', 'Mulai', { type: 'date' })}{T('selesai', 'Selesai', { type: 'date' })}{A('penutup', 'Penutup', 2)}
        </>}
        {T('penandatangan', 'Nama penandatangan')}{T('jabatan', 'Jabatan penandatangan')}
        {err && <div className="err">{err}</div>}
        <button className="btn p" disabled={busy} onClick={save}>{busy ? 'Menyimpan...' : doc ? 'Simpan perubahan' : 'Simpan dan terbitkan nomor'}</button>
      </div>
      <div className="prev"><DocView type={type} number={doc?.number} data={d} /></div>
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Shell from '@/components/Shell';
import DocView from '@/components/DocView';
import { sb } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import PdfPanel from '@/components/PdfPanel';
import { Doc, isCommercial, metaOf, KET_INVOICE, todayJkt, addDays } from '@/lib/docs';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const r = useRouter();
  const [d, setD] = useState<Doc | null>(null); const [err, setErr] = useState('');
  async function toInvoice() {
    if (!d) return;
    const nd = { ...d.data, tanggal: todayJkt(), berlaku: addDays(todayJkt(), 30), dp_persen: 50, keterangan: KET_INVOICE, datasheets: [] };
    const m = metaOf('invoice', nd);
    const { data, error } = await sb().rpc('create_document', { p_type: 'invoice', p_title: m.title, p_recipient: m.recipient, p_data: nd });
    if (error) setErr(error.message); else r.push(`/dokumen/${(data as Doc).id}/edit`);
  }
  useEffect(() => {
    sb().from('documents').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error) setErr(error.message); else setD(data as Doc);
    });
  }, [id]);
  return (
    <Shell>
      <div className="pad">
        {err && <div className="err">{err}</div>}
        {d && <>
          <div className="bar no-print">
            {!isCommercial(d.doc_type) && <button className="btn p" onClick={() => window.print()}>Cetak / Simpan PDF</button>}
            <Link className="btn" href={`/dokumen/${d.id}/edit`}>Edit isi</Link>
            {d.doc_type === 'quotation' && <button className="btn" onClick={toInvoice}>Buat invoice dari quotation ini</button>}
            <Link className="btn" href="/">Kembali</Link>
            {!isCommercial(d.doc_type) && <span className="muted sm">Pada dialog cetak pilih "Simpan sebagai PDF", A4, margin Tidak ada.</span>}
          </div>
          {isCommercial(d.doc_type)
            ? <PdfPanel type={d.doc_type as 'quotation' | 'invoice'} number={d.number} data={d.data} />
            : <div className="prev"><DocView type={d.doc_type} number={d.number} data={d.data} /></div>}
        </>}
      </div>
    </Shell>
  );
}

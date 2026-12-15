'use client';
import { useEffect, useState } from 'react';

export default function PdfPanel({ type, number, data, auto = true }: { type: 'quotation' | 'invoice'; number: string; data: any; auto?: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string[]>([]);
  const [err, setErr] = useState('');
  async function build() {
    setBusy(true); setErr('');
    try {
      const { buildCommercialPdf } = await import('@/lib/pdf/build');
      const { blob, warnings } = await buildCommercialPdf({ type, number, data });
      setWarn(warnings);
      setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob); });
    } catch (e: any) { setErr(e?.message || 'Gagal membuat PDF'); }
    setBusy(false);
  }
  useEffect(() => { if (auto) build(); /* eslint-disable-next-line */ }, []);
  const fname = `${type === 'invoice' ? 'Invoice' : 'Quotation'}_${number.replace(/[\/\s]/g, '-')}.pdf`;
  return (
    <div>
      <div className="bar no-print">
        <button className="btn" onClick={build} disabled={busy}>{busy ? 'Membuat PDF...' : url ? 'Perbarui pratinjau' : 'Buat pratinjau PDF'}</button>
        {url && <a className="btn p" href={url} download={fname}>Unduh PDF</a>}
      </div>
      {err && <div className="err">{err}</div>}
      {warn.map((w, i) => <div className="err" key={i}>{w}. Periksa tautan file datasheet di menu Produk.</div>)}
      {url && <iframe src={url} className="pdfv" title="PDF" />}
    </div>
  );
}

import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { PDFDocument } from 'pdf-lib';
import { CommercialPdf } from './doc';

// Membuat 1 file PDF: halaman quotation/invoice + lampiran datasheet (PDF dari Supabase Storage) bila ada.
export async function buildCommercialPdf(opts: { type: 'quotation' | 'invoice'; number: string; data: any; logo?: string }) {
  const { type, number, data } = opts;
  const logo = opts.logo ?? '/logo.png';
  const main = await pdf(<CommercialPdf type={type} number={number} data={data} logo={logo} />).toBlob();
  const sheets: { title: string; url: string }[] = type === 'quotation' ? data.datasheets ?? [] : [];
  const warnings: string[] = [];
  if (!sheets.length) return { blob: main, warnings };
  const out = await PDFDocument.create();
  const base = await PDFDocument.load(await main.arrayBuffer());
  (await out.copyPages(base, base.getPageIndices())).forEach((p) => out.addPage(p));
  for (const s of sheets) {
    try {
      const res = await fetch(s.url);
      if (!res.ok) throw new Error(String(res.status));
      const src = await PDFDocument.load(await res.arrayBuffer(), { ignoreEncryption: true });
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
    } catch (e) { warnings.push(`Datasheet "${s.title}" gagal dimuat`); }
  }
  const bytes = await out.save();
  return { blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }), warnings };
}

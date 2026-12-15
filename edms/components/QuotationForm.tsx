'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { sb } from '@/lib/supabase';
import { Doc, DocType, defaults, metaOf, totals, rp, Item } from '@/lib/docs';
import PdfPanel from './PdfPanel';

type Prod = { id: string; kind: 'produk' | 'jasa'; category: string | null; name: string; warna: string | null; kebutuhan: string | null; spesifikasi: string | null; fitur: string | null; unit: string; price: number; image_url: string | null; datasheet_url: string | null };

export default function QuotationForm({ type, doc }: { type: 'quotation' | 'invoice'; doc?: Doc }) {
  const r = useRouter();
  const [d, setD] = useState<any>(doc?.data ?? defaults(type as DocType));
  const [prods, setProds] = useState<Prod[]>([]);
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [prev, setPrev] = useState(0);
  const set = (k: string, v: any) => setD((o: any) => ({ ...o, [k]: v }));
  useEffect(() => { sb().from('products').select('*').eq('active', true).order('category').order('name').then(({ data }) => setProds((data as Prod[]) ?? [])); }, []);
  const items: Item[] = d.items ?? [];
  const setItem = (i: number, k: keyof Item, v: any) => set('items', items.map((it, n) => (n === i ? { ...it, [k]: v } : it)));

  function addProduct() {
    const p = prods.find((x) => x.id === pick); if (!p) return;
    const it: Item = { kind: p.kind, product_id: p.id, name: p.name, warna: p.warna ?? '', kebutuhan: p.kebutuhan ?? '', spesifikasi: p.spesifikasi ?? '',
      fitur: p.fitur ?? '', unit: p.unit, qty: 1, price: Number(p.price) || 0, image_url: p.image_url, datasheet_url: p.datasheet_url };
    const next = [...items, it];
    const ds = [...(d.datasheets ?? [])];
    if (p.datasheet_url && !ds.some((x: any) => x.url === p.datasheet_url)) ds.push({ title: p.name, url: p.datasheet_url });
    setD((o: any) => ({ ...o, items: next, datasheets: ds })); setPick('');
  }
  const addCustom = () => set('items', [...items, { kind: 'jasa', name: '', unit: 'Set', qty: 1, price: 0, fitur: '' } as Item]);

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
  const T = (k: string, label: string, p: any = {}) => (<label>{label}<input value={d[k] ?? ''} onChange={(e) => set(k, e.target.value)} {...p} /></label>);
  const t = totals(d);
  return (
    <div className="qgrid">
      <div className="card form">
        <h3>{doc ? `Edit ${doc.number}` : type === 'invoice' ? 'Invoice baru' : 'Quotation baru'}</h3>
        <div className="two">{T('tanggal', 'Tanggal', { type: 'date' })}{T('berlaku', 'Berlaku sampai', { type: 'date' })}</div>
        {T('kepada', 'Kepada (nama klien)')}{T('alamat', 'Alamat klien')}{T('lokasi', 'Lokasi proyek (untuk cover)')}
        {T('sistem', 'Nama paket / sistem, mis. 3500VA - STARTER')}{T('rincian', 'Rincian, mis. Solar 3150WP + Storage 10.24KWH')}

        <div className="items"><b>Item</b>
          <div className="pickrow">
            <select value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">Pilih dari katalog produk...</option>
              {prods.map((p) => <option key={p.id} value={p.id}>{p.category ? p.category + ' - ' : ''}{p.name}</option>)}
            </select>
            <button type="button" className="btn p" onClick={addProduct} disabled={!pick}>Tambah</button>
          </div>
          {!prods.length && <div className="muted sm">Katalog kosong. Isi dulu di menu Produk.</div>}
          {items.map((it, i) => (
            <div className="qitem" key={i}>
              <input className="nm" placeholder="Nama produk / jasa" value={it.name} onChange={(e) => setItem(i, 'name', e.target.value)} />
              <input type="number" placeholder="Qty" value={it.qty} onChange={(e) => setItem(i, 'qty', e.target.value)} />
              <input placeholder="Unit" value={it.unit} onChange={(e) => setItem(i, 'unit', e.target.value)} />
              <input type="number" placeholder="Harga satuan" value={it.price} onChange={(e) => setItem(i, 'price', e.target.value)} />
              <button type="button" className="btn sm" onClick={() => set('items', items.filter((_, n) => n !== i))}>Hapus</button>
              <textarea className="ft" rows={2} placeholder="Fitur (satu baris = satu poin)" value={it.fitur ?? ''} onChange={(e) => setItem(i, 'fitur', e.target.value)} />
            </div>))}
          <button type="button" className="btn" onClick={addCustom}>+ Baris manual</button>
        </div>

        <div className="two">{T('diskon', 'Diskon (Rp)', { type: 'number' })}{type === 'invoice' && T('dp_persen', 'DP (%)', { type: 'number' })}</div>
        <label className="chk"><input type="checkbox" checked={!!d.ppn} onChange={(e) => set('ppn', e.target.checked)} /> Tambahkan PPN 11%</label>
        <div className="muted sm">Total: <b>{rp(t.total)}</b>{type === 'invoice' && <> &middot; DP {t.dpPct}%: <b>{rp(t.dp)}</b></>}</div>

        {type === 'quotation' && (d.datasheets ?? []).length > 0 && (
          <div className="items"><b>Lampiran datasheet (digabung ke PDF)</b>
            {d.datasheets.map((x: any, i: number) => (
              <div className="dsrow" key={i}><span>{x.title}</span>
                <button type="button" className="btn sm" onClick={() => set('datasheets', d.datasheets.filter((_: any, n: number) => n !== i))}>Lepas</button></div>))}
          </div>)}

        <label>Keterangan / syarat (satu baris = satu poin; {'{berlaku}'}, {'{wa}'}, {'{dp}'} otomatis terisi)
          <textarea rows={9} value={d.keterangan ?? ''} onChange={(e) => set('keterangan', e.target.value)} /></label>
        {T('penandatangan', 'Nama penandatangan')}{T('jabatan', 'Jabatan penandatangan')}
        {err && <div className="err">{err}</div>}
        <button className="btn p" disabled={busy} onClick={save}>{busy ? 'Menyimpan...' : doc ? 'Simpan perubahan' : 'Simpan dan terbitkan nomor'}</button>
      </div>
      <div>
        <button className="btn" onClick={() => setPrev((n) => n + 1)}>{prev ? 'Perbarui pratinjau PDF' : 'Pratinjau PDF'}</button>
        {!!prev && <PdfPanel key={prev} type={type} number={doc?.number ?? '(nomor terbit saat disimpan)'} data={d} />}
        {!prev && <p className="muted sm">Klik Pratinjau PDF untuk melihat hasil akhir (cover, tabel item, total, keterangan, lampiran datasheet).</p>}
      </div>
    </div>
  );
}

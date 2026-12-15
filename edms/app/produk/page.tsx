'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { sb } from '@/lib/supabase';
import { rp } from '@/lib/docs';

type P = { id?: string; kind: 'produk' | 'jasa'; category: string; name: string; warna: string; kebutuhan: string; spesifikasi: string; fitur: string; unit: string; price: number; image_url: string | null; datasheet_url: string | null; active: boolean };
const blank: P = { kind: 'produk', category: '', name: '', warna: '', kebutuhan: '', spesifikasi: '', fitur: '', unit: 'Unit', price: 0, image_url: null, datasheet_url: null, active: true };

async function upload(file: File, folder: string) {
  const path = `${folder}/${crypto.randomUUID()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
  const { error } = await sb().storage.from('edms-assets').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  return sb().storage.from('edms-assets').getPublicUrl(path).data.publicUrl;
}

function Page() {
  const [list, setList] = useState<P[]>([]);
  const [f, setF] = useState<P | null>(null);
  const [q, setQ] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const load = () => sb().from('products').select('*').order('category').order('name').then(({ data, error }) => { if (error) setErr(error.message); else setList(data as P[]); });
  useEffect(() => { load(); }, []);
  const set = (k: keyof P, v: any) => setF((o) => (o ? { ...o, [k]: v } : o));
  async function save() {
    if (!f) return; setBusy(true); setErr('');
    const row: any = { ...f, price: Number(f.price) || 0 }; delete row.created_at;
    const { error } = f.id ? await sb().from('products').update(row).eq('id', f.id) : await sb().from('products').insert(row);
    if (error) setErr(error.message); else { setF(null); load(); }
    setBusy(false);
  }
  async function file(e: React.ChangeEvent<HTMLInputElement>, k: 'image_url' | 'datasheet_url') {
    const fl = e.target.files?.[0]; if (!fl) return; setErr('');
    try { set(k, await upload(fl, k === 'image_url' ? 'images' : 'datasheets')); } catch (x: any) { setErr(x.message); }
  }
  const T = (k: keyof P, label: string, p: any = {}) => (<label>{label}<input value={(f as any)?.[k] ?? ''} onChange={(e) => set(k, e.target.value)} {...p} /></label>);
  const rows = list.filter((p) => !q || `${p.category} ${p.name}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="pad">
      <div className="bar"><h2 style={{ margin: 0 }}>Katalog produk dan jasa</h2><span className="sp" />
        <input placeholder="Cari produk" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn p" onClick={() => setF({ ...blank })}>Produk baru</button></div>
      {err && <div className="err">{err}</div>}
      {f && (
        <div className="card" style={{ marginBottom: 14 }}>
          <h3 style={{ marginTop: 0 }}>{f.id ? 'Edit produk' : 'Produk baru'}</h3>
          <div className="pform">
            <label>Jenis<select value={f.kind} onChange={(e) => set('kind', e.target.value)}><option value="produk">Produk</option><option value="jasa">Jasa</option></select></label>
            {T('category', 'Kategori (Panel Surya, Inverter, Baterai, ...)')}
            <div className="full">{T('name', 'Nama produk / jasa')}</div>
            {T('warna', 'Warna')}{T('kebutuhan', 'Peruntukan instalasi')}
            <div className="full">{T('spesifikasi', 'Spesifikasi')}</div>
            <label className="full">Fitur (satu baris = satu poin)<textarea rows={4} value={f.fitur} onChange={(e) => set('fitur', e.target.value)} /></label>
            {T('unit', 'Satuan (Unit, Meter, Set)')}{T('price', 'Harga satuan (Rp)', { type: 'number' })}
            <label>Gambar produk (PNG atau JPG)<input type="file" accept="image/png,image/jpeg" onChange={(e) => file(e, 'image_url')} />
              {f.image_url && <img className="thumb" src={f.image_url} alt="" />}</label>
            <label>Datasheet (PDF, ikut dilampirkan di quotation)<input type="file" accept="application/pdf" onChange={(e) => file(e, 'datasheet_url')} />
              {f.datasheet_url && <a href={f.datasheet_url} target="_blank" className="sm">Lihat datasheet</a>}</label>
            <label className="chk"><input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} /> Aktif (muncul di pilihan quotation)</label>
          </div>
          <div className="bar" style={{ marginTop: 12 }}><button className="btn p" onClick={save} disabled={busy || !f.name}>{busy ? 'Menyimpan...' : 'Simpan'}</button><button className="btn" onClick={() => setF(null)}>Batal</button></div>
        </div>)}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="list"><thead><tr><th /><th>Kategori</th><th>Nama</th><th>Satuan</th><th>Harga</th><th>Datasheet</th><th /></tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p.id} className={p.active ? '' : 'void'}>
              <td>{p.image_url && <img className="thumb" src={p.image_url} alt="" />}</td><td>{p.category}</td><td><b>{p.name}</b></td><td>{p.unit}</td>
              <td>{Number(p.price) ? rp(p.price) : <span className="muted">belum diisi</span>}</td><td>{p.datasheet_url ? 'Ada' : '-'}</td>
              <td><button className="btn sm" onClick={() => setF(p)}>Edit</button></td></tr>))}
          </tbody></table>
      </div>
    </div>
  );
}
export default function Produk() { return <Shell><Page /></Shell>; }

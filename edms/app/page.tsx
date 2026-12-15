'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import { sb } from '@/lib/supabase';
import { Doc, STATUSES, TYPES, typeName, tglID, todayJkt } from '@/lib/docs';

const jkt = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });

function Dash() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [q, setQ] = useState(''); const [t, setT] = useState(''); const [err, setErr] = useState('');
  async function load() {
    const { data, error } = await sb().from('documents').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) setErr(error.message); else setDocs(data as Doc[]);
  }
  useEffect(() => { load(); }, []);
  async function setStatus(id: string, status: string) {
    await sb().from('documents').update({ status }).eq('id', id); load();
  }
  const today = todayJkt(), month = today.slice(0, 7);
  const nToday = docs.filter((d) => jkt(d.created_at) === today).length;
  const nMonth = docs.filter((d) => jkt(d.created_at).startsWith(month)).length;
  const rows = useMemo(() => docs.filter((d) =>
    (!t || d.doc_type === t) && (!q || `${d.number} ${d.title} ${d.recipient}`.toLowerCase().includes(q.toLowerCase()))), [docs, q, t]);
  return (
    <div className="pad">
      <div className="stats">
        <div className="card"><b>{nToday}</b><span>dokumen hari ini</span></div>
        <div className="card"><b>{nMonth}</b><span>dokumen bulan ini</span></div>
        {TYPES.map((x) => <div className="card" key={x.code}><b>{docs.filter((d) => d.doc_type === x.code && d.status !== 'batal').length}</b><span>{x.name}</span></div>)}
      </div>
      <div className="bar">
        <input placeholder="Cari nomor, perihal, penerima" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={t} onChange={(e) => setT(e.target.value)}><option value="">Semua jenis</option>{TYPES.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select>
        <Link className="btn p" href="/baru">Buat dokumen</Link>
      </div>
      {err && <div className="err">{err}</div>}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="list"><thead><tr><th>Nomor</th><th>Jenis</th><th>Perihal</th><th>Penerima</th><th>Dibuat</th><th>Status</th><th /></tr></thead>
          <tbody>{rows.map((d) => (
            <tr key={d.id} className={d.status === 'batal' ? 'void' : ''}>
              <td><Link href={`/dokumen/${d.id}`}><b>{d.number}</b></Link></td><td>{typeName(d.doc_type)}</td>
              <td>{d.title}</td><td>{d.recipient}</td><td>{tglID(jkt(d.created_at))}</td>
              <td><select value={d.status} onChange={(e) => setStatus(d.id, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
              <td><Link href={`/dokumen/${d.id}/edit`} className="sm">Edit</Link></td>
            </tr>))}
            {!rows.length && <tr><td colSpan={7} className="muted">Belum ada dokumen.</td></tr>}
          </tbody></table>
      </div>
    </div>
  );
}
export default function Page() { return <Shell><Dash /></Shell>; }

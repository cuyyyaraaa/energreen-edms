'use client';
import { useState } from 'react';
import Shell from '@/components/Shell';
import DocForm from '@/components/DocForm';
import { DocType, TYPES } from '@/lib/docs';

export default function Page() {
  const [t, setT] = useState<DocType | null>(null);
  return (
    <Shell>
      <div className="pad">
        {!t ? (<>
          <h2>Pilih jenis dokumen</h2>
          <div className="stats">{TYPES.map((x) => (
            <button key={x.code} className="card pick" onClick={() => setT(x.code)}><b>{x.name}</b><span>{x.desc}</span></button>))}</div>
        </>) : (<>
          <button className="btn no-print" onClick={() => setT(null)}>Ganti jenis</button>
          <DocForm type={t} />
        </>)}
      </div>
    </Shell>
  );
}

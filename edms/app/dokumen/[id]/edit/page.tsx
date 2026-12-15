'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Shell from '@/components/Shell';
import DocForm from '@/components/DocForm';
import { sb } from '@/lib/supabase';
import { Doc } from '@/lib/docs';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const [d, setD] = useState<Doc | null>(null); const [err, setErr] = useState('');
  useEffect(() => {
    sb().from('documents').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error) setErr(error.message); else setD(data as Doc);
    });
  }, [id]);
  return <Shell><div className="pad">{err && <div className="err">{err}</div>}{d && <DocForm type={d.doc_type} doc={d} />}</div></Shell>;
}

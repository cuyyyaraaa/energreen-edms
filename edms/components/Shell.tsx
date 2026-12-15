'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { sb } from '@/lib/supabase';

export default function Shell({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [f, setF] = useState({ email: '', pw: '' });
  const [err, setErr] = useState('');
  useEffect(() => {
    const c = sb();
    c.auth.getSession().then(({ data }) => { setEmail(data.session?.user.email ?? null); setReady(true); });
    const { data: sub } = c.auth.onAuthStateChange((_e, s) => setEmail(s?.user.email ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);
  async function login(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const { error } = await sb().auth.signInWithPassword({ email: f.email, password: f.pw });
    if (error) setErr('Email atau kata sandi salah.');
  }
  if (!ready) return <div className="pad">Memuat...</div>;
  if (!email) return (
    <div className="login">
      <form onSubmit={login} className="card">
        <img src="/logo.png" alt="Energreen" style={{ height: 40 }} />
        <h2>EDMS Energreen</h2><p className="muted">Masuk dengan akun tim.</p>
        <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Kata sandi<input type="password" required value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} /></label>
        {err && <div className="err">{err}</div>}
        <button className="btn p">Masuk</button>
      </form>
    </div>
  );
  return (
    <>
      <header className="top no-print">
        <Link href="/"><img src="/logo.png" alt="Energreen" /></Link>
        <nav><Link href="/">Dokumen</Link><Link href="/baru">Buat baru</Link><Link href="/produk">Produk</Link></nav>
        <span className="sp" /><span className="muted sm">{email}</span>
        <button className="btn" onClick={() => sb().auth.signOut()}>Keluar</button>
      </header>
      {children}
    </>
  );
}

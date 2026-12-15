import { COMPANY } from '@/lib/company';
import { DocType, tglID } from '@/lib/docs';

function Kop() {
  return (
    <div className="kop">
      <img src="/logo.png" alt="Energreen Nusantara" />
      <div className="kop-t">
        <b>{COMPANY.name}</b>
        {COMPANY.address && <span>{COMPANY.address}</span>}
        <span>{COMPANY.email} &middot; {COMPANY.phone}</span>
      </div>
    </div>
  );
}
const Paras = ({ text }: { text: string }) => (
  <>{(text || '').split('\n').map((p, i) => (p.trim() ? <p key={i}>{p}</p> : null))}</>
);
function Ttd({ d }: { d: any }) {
  return (
    <div className="ttd">
      <div>Hormat kami,</div>
      <div className="ttd-sp" />
      <b>{d.penandatangan || '..............................'}</b>
      <div>{d.jabatan}</div>
    </div>
  );
}

export default function DocView({ type, number, data: d }: { type: DocType; number?: string; data: any }) {
  const no = number || '(nomor terbit otomatis saat disimpan)';
  if (type === 'surat_keluar') {
    return (
      <div className="sheet"><Kop />
        <div className="rt">{tglID(d.tanggal)}</div>
        <table className="meta"><tbody>
          <tr><td>Nomor</td><td>: {no}</td></tr>
          <tr><td>Sifat</td><td>: {d.sifat}</td></tr>
          <tr><td>Lampiran</td><td>: {d.lampiran}</td></tr>
          <tr><td>Perihal</td><td>: <b>{d.perihal}</b></td></tr>
        </tbody></table>
        <p className="kpd">Kepada Yth.<br /><b>{d.kepada}</b>{d.alamat && <><br />{d.alamat}</>}</p>
        <p>{d.pembuka}</p><Paras text={d.isi} /><p>{d.penutup}</p>
        <Ttd d={d} />
      </div>
    );
  }
  return (
    <div className="sheet"><Kop />
      <h2 className="jdl">SURAT TUGAS</h2>
      <div className="ctr">Nomor: {no}</div>
      <p>Yang bertanda tangan di bawah ini menugaskan:</p>
      <table className="meta"><tbody>
        <tr><td>Nama</td><td>: <b>{d.nama}</b></td></tr>
        <tr><td>Jabatan</td><td>: {d.jabatan_petugas}</td></tr>
        <tr><td>Tugas</td><td>: {d.tugas}</td></tr>
        <tr><td>Lokasi</td><td>: {d.lokasi}</td></tr>
        <tr><td>Waktu</td><td>: {tglID(d.mulai)}{d.selesai && d.selesai !== d.mulai ? ' s.d. ' + tglID(d.selesai) : ''}</td></tr>
      </tbody></table>
      <p>{d.penutup}</p>
      <div className="rt" style={{ marginTop: 18 }}>{tglID(d.tanggal)}</div>
      <Ttd d={d} />
    </div>
  );
}

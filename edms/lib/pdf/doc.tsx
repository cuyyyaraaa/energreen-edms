import React from 'react';
import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import { COMPANY } from '../company';
import { Item, tglID, totals, rp } from '../docs';

const INK = '#2b2218', GOLD = '#f7bf45', AMBER = '#f08a24', CREAM = '#fdf6e6', LINE = '#d9cfb5', MUT = '#6f624c';
const W = { qty: 7, unit: 7, img: 10, prod: 29, fit: 27, hs: 10, tot: 10 }; // persen

const S = StyleSheet.create({
  page: { paddingTop: 26, paddingHorizontal: 26, paddingBottom: 54, fontFamily: 'Helvetica', fontSize: 6.8, color: '#111' },
  cover: { padding: 0, fontFamily: 'Helvetica', color: INK },
  head: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  logo: { width: 150, height: 32, objectFit: 'contain' },
  hInfo: { fontSize: 6.8, color: '#333', marginTop: 4, lineHeight: 1.35 },
  title: { fontSize: 17, fontFamily: 'Helvetica-Bold', textAlign: 'right' },
  sub: { fontSize: 10.5, fontFamily: 'Helvetica-Bold', color: AMBER, textAlign: 'right', marginTop: 2 },
  sub2: { fontSize: 9, textAlign: 'right', color: INK },
  dn: { fontSize: 6.8, fontFamily: 'Helvetica-Bold', textAlign: 'right', marginTop: 2 },
  to: { marginBottom: 6, borderTopWidth: 2, borderTopColor: GOLD, paddingTop: 5 },
  th: { flexDirection: 'row', backgroundColor: INK, color: '#fff', fontFamily: 'Helvetica-Bold', fontSize: 7, alignItems: 'center' },
  row: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: LINE },
  cell: { paddingHorizontal: 3, paddingVertical: 3.5 },
  pname: { fontFamily: 'Helvetica-Bold', textDecoration: 'underline', fontSize: 7, marginBottom: 1.5 },
  li: { fontSize: 6.3, color: '#333', lineHeight: 1.3 },
  bar: { flexDirection: 'row', marginTop: 0, fontFamily: 'Helvetica-BoldOblique' },
  ket: { flexDirection: 'row', marginBottom: 2.2, fontSize: 7 },
  foot: { position: 'absolute', bottom: 16, left: 26, right: 26, backgroundColor: INK, color: '#fff', flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, paddingHorizontal: 10, fontSize: 7.5, borderRadius: 3 },
});
const pc = (n: number) => ({ width: n + '%' });

function Head({ type, number, d, logo }: { type: string; number: string; d: any; logo: string }) {
  const isInv = type === 'invoice';
  return (
    <View>
      <View style={S.head}>
        <View style={{ width: '52%' }}>
          <Image src={logo} style={S.logo} />
          <Text style={[S.hInfo, { fontFamily: 'Helvetica-Bold', fontSize: 8 }]}>{COMPANY.name}</Text>
          {!!COMPANY.address && <Text style={S.hInfo}>{COMPANY.address}</Text>}
          <Text style={S.hInfo}>{COMPANY.phone}   {COMPANY.email}</Text>
        </View>
        <View style={{ width: '46%' }}>
          <Text style={S.title}>{isInv ? `INVOICE DP${d.dp_persen || ''}%` : 'QUOTATION FORM'}</Text>
          {!!d.sistem && <Text style={S.sub}>{d.sistem}</Text>}
          {!!d.rincian && <Text style={S.sub2}>{d.rincian}</Text>}
          <Text style={S.dn}>DATE : {tglID(d.tanggal)}</Text>
          <Text style={S.dn}>NO : {number}</Text>
        </View>
      </View>
      <View style={S.to}>
        <Text style={{ fontFamily: 'Helvetica-Bold' }}>TO :</Text>
        <Text style={{ fontFamily: 'Helvetica-Bold' }}>{d.kepada}</Text>
        {!!d.alamat && <Text>{d.alamat}</Text>}
      </View>
    </View>
  );
}

function Bars({ type, d }: { type: string; d: any }) {
  const t = totals(d);
  const mk = (label: string, val: string, bg: string, fg = '#fff') => (
    <View style={[S.bar, { backgroundColor: bg, color: fg }]} wrap={false}>
      <Text style={{ width: '78%', textAlign: 'right', padding: 4, fontSize: 7.5 }}>{label}</Text>
      <Text style={{ width: '22%', textAlign: 'right', padding: 4, fontSize: 8 }}>{val}</Text>
    </View>
  );
  return (
    <View wrap={false}>
      {mk('TOTAL', rp(t.sub), INK)}
      {t.disc > 0 && mk('DISKON', rp(t.disc), '#4fa23a')}
      {t.disc > 0 && mk('TOTAL - DISKON (SPECIAL PRICE)', rp(t.dpp), INK)}
      {d.ppn && mk('PPN 11%', rp(t.ppn), INK)}
      {d.ppn && mk('TOTAL + PPN', rp(t.total), INK)}
      {type === 'invoice' && mk(`DOWNPAYMENT ${t.dpPct}%`, rp(t.dp), GOLD, INK)}
    </View>
  );
}

function Items({ items }: { items: Item[] }) {
  return (
    <View>
      <View style={S.th} fixed>
        <Text style={[S.cell, pc(W.qty), { textAlign: 'center' }]}>Jumlah</Text>
        <Text style={[S.cell, pc(W.unit), { textAlign: 'center' }]}>Unit</Text>
        <Text style={[S.cell, pc(W.img), { textAlign: 'center' }]}>Gambar</Text>
        <Text style={[S.cell, pc(W.prod)]}>Produk / Jasa</Text>
        <Text style={[S.cell, pc(W.fit)]}>Fitur</Text>
        <Text style={[S.cell, pc(W.hs), { textAlign: 'right' }]}>Harga Satuan</Text>
        <Text style={[S.cell, pc(W.tot), { textAlign: 'right' }]}>Total Harga</Text>
      </View>
      {items.map((it, i) => {
        const q = Number(it.qty) || 0, p = Number(it.price) || 0;
        return (
          <View key={i} style={[S.row, { backgroundColor: i % 2 ? '#fff' : CREAM }]} wrap={false}>
            <Text style={[S.cell, pc(W.qty), { textAlign: 'center', fontFamily: 'Helvetica-Bold' }]}>{q}</Text>
            <Text style={[S.cell, pc(W.unit), { textAlign: 'center' }]}>{it.unit}</Text>
            <View style={[S.cell, pc(W.img), { alignItems: 'center', justifyContent: 'center' }]}>
              {it.image_url ? <Image src={it.image_url} style={{ width: 34, height: 34, objectFit: 'contain' }} /> : null}
            </View>
            <View style={[S.cell, pc(W.prod)]}>
              <Text style={S.pname}>{it.name}</Text>
              {!!it.warna && <Text style={S.li}>Warna: {it.warna}</Text>}
              {!!it.kebutuhan && <Text style={S.li}>Peruntukan Instalasi: {it.kebutuhan}</Text>}
              {!!it.spesifikasi && <Text style={S.li}>Spesifikasi: {it.spesifikasi}</Text>}
            </View>
            <View style={[S.cell, pc(W.fit)]}>
              {(it.fitur || '').split('\n').filter((x) => x.trim()).map((x, k) => <Text key={k} style={S.li}>- {x}</Text>)}
            </View>
            <Text style={[S.cell, pc(W.hs), { textAlign: 'right' }]}>{rp(p)}</Text>
            <Text style={[S.cell, pc(W.tot), { textAlign: 'right', fontFamily: 'Helvetica-Bold' }]}>{rp(q * p)}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Footer() {
  return (
    <View style={S.foot} fixed>
      <Text>{COMPANY.name}</Text>
      <Text>{COMPANY.phone}     {COMPANY.email}</Text>
    </View>
  );
}

export function fillKet(text: string, d: any) {
  const t = totals(d);
  return (text || '').split('\n').filter((x) => x.trim()).map((x) =>
    x.replace('{berlaku}', tglID(d.berlaku)).replace('{wa}', COMPANY.whatsapp).replace('{dp}', String(t.dpPct || 50)));
}

export function CommercialPdf({ type, number, data: d, logo }: { type: 'quotation' | 'invoice'; number: string; data: any; logo: string }) {
  const hasDs = (d.datasheets ?? []).length > 0;
  const bank = COMPANY.bank;
  return (
    <Document title={`${type === 'invoice' ? 'Invoice' : 'Quotation'} ${number}`} author={COMPANY.name}>
      {type === 'quotation' && (
        <Page size="A4" style={S.cover}>
          <View style={{ height: '100%', padding: 60, justifyContent: 'space-between' }}>
            <View style={{ marginTop: 90 }}>
              <Image src={logo} style={{ width: 230, height: 50, objectFit: 'contain', marginBottom: 40 }} />
              <View style={{ width: 70, height: 5, backgroundColor: AMBER, marginBottom: 14 }} />
              <Text style={{ fontSize: 26, fontFamily: 'Helvetica-Bold', lineHeight: 1.15 }}>QUOTATION FORM</Text>
              {hasDs && <Text style={{ fontSize: 26, lineHeight: 1.15 }}>& DATASHEET OF PRODUCT</Text>}
              {!!d.sistem && <Text style={{ fontSize: 12, color: AMBER, fontFamily: 'Helvetica-Bold', marginTop: 16 }}>{d.sistem}</Text>}
              {!!d.rincian && <Text style={{ fontSize: 10, color: MUT, marginTop: 2 }}>{d.rincian}</Text>}
            </View>
            <View>
              <View style={{ flexDirection: 'row', marginBottom: 6, fontSize: 12 }}>
                <Text style={{ width: 80, color: MUT }}>Client</Text><Text style={{ fontFamily: 'Helvetica-Bold' }}>: {d.kepada}</Text></View>
              <View style={{ flexDirection: 'row', marginBottom: 6, fontSize: 12 }}>
                <Text style={{ width: 80, color: MUT }}>Location</Text><Text style={{ fontFamily: 'Helvetica-Bold' }}>: {d.lokasi || d.alamat}</Text></View>
              <View style={{ flexDirection: 'row', marginBottom: 6, fontSize: 12 }}>
                <Text style={{ width: 80, color: MUT }}>No.</Text><Text>: {number}</Text></View>
              <View style={{ flexDirection: 'row', fontSize: 12 }}>
                <Text style={{ width: 80, color: MUT }}>Date</Text><Text>: {tglID(d.tanggal)}</Text></View>
            </View>
            <View style={{ backgroundColor: INK, color: '#fff', padding: 12, borderRadius: 4, fontSize: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
              <View><Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 9, marginBottom: 2 }}>{COMPANY.name}</Text>
                {!!COMPANY.address && <Text>{COMPANY.address}</Text>}<Text>{COMPANY.email}   {COMPANY.phone}</Text></View>
              <Text style={{ color: GOLD, alignSelf: 'center' }}>{COMPANY.tagline}</Text>
            </View>
          </View>
        </Page>
      )}
      <Page size="A4" style={S.page}>
        <Head type={type} number={number} d={d} logo={logo} />
        <Items items={d.items ?? []} />
        <Bars type={type} d={d} />
        <View style={{ marginTop: 12 }} wrap={false}>
          <Text style={{ fontFamily: 'Helvetica-Bold', marginBottom: 3 }}>Keterangan :</Text>
          {fillKet(d.keterangan, d).map((k, i) => (
            <View key={i} style={S.ket}><Text style={{ width: 16, textAlign: 'center' }}>{i + 1}</Text><Text style={{ flex: 1 }}>{k}</Text></View>))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }} wrap={false}>
          {bank.name ? (
            <View style={{ width: '52%' }}>
              <Text style={{ backgroundColor: GOLD, fontFamily: 'Helvetica-Bold', padding: 4, textAlign: 'center' }}>PAYMENT METHOD</Text>
              <View style={{ backgroundColor: INK, color: '#fff', padding: 9, lineHeight: 1.5 }}>
                <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 9 }}>{bank.name}</Text>
                <Text>A/N : {bank.accountName}</Text><Text>A/C : {bank.accountNo}</Text>
              </View>
            </View>
          ) : <View style={{ width: '52%' }} />}
          <View style={{ width: '40%', alignItems: 'center' }}>
            <Text>{COMPANY.name}</Text>
            <View style={{ height: 52 }} />
            <Text style={{ fontFamily: 'Helvetica-Bold', textDecoration: 'underline' }}>{d.penandatangan || '..............................'}</Text>
            <Text>{d.jabatan}</Text>
          </View>
        </View>
        <Footer />
      </Page>
      {type === 'quotation' && hasDs && (
        <Page size="A4" style={S.cover}>
          <View style={{ height: '100%', padding: 60, justifyContent: 'center' }}>
            <View style={{ width: 70, height: 5, backgroundColor: AMBER, marginBottom: 14 }} />
            <Text style={{ fontSize: 26, fontFamily: 'Helvetica-Bold' }}>Data Sheet</Text>
            <Text style={{ fontSize: 26 }}>of Product</Text>
            <View style={{ marginTop: 24 }}>
              {d.datasheets.map((x: any, i: number) => <Text key={i} style={{ fontSize: 10, color: MUT, marginBottom: 3 }}>{i + 1}. {x.title}</Text>)}
            </View>
          </View>
        </Page>
      )}
    </Document>
  );
}

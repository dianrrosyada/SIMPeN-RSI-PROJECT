import { useState } from 'react';
import { NotaStatusBadge } from '../components/Badge';
import FormField from '../components/FormField';
import Icon from '../components/Icon';
import Link from '../components/Link';
import NotaVerifikasiAksi from '../components/NotaVerifikasiAksi';
import NoteBox from '../components/NoteBox';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '../components/StatePanel';
import { useToast } from '../context/toastContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { refreshNotaRingkasan, useNotaRingkasan } from '../hooks/useNotaRingkasan';
import { listNota, openNota } from '../lib/api';
import { getErrorMessage } from '../lib/errors';
import { formatRupiah, formatTanggal, formatWaktu } from '../lib/format';
import {
  buttonGhost,
  chip,
  filterCard,
  inputClass,
  tableBase,
  tableWrap,
  tdBase,
  thBase,
} from '../lib/styles';
import type { NotaItem, NotaQuery, NotaStatus } from '../types';

type Tab = NotaStatus | 'SEMUA';

const tabs: { value: Tab; label: string }[] = [
  { value: 'MENUNGGU', label: 'Menunggu verifikasi' },
  { value: 'DITOLAK', label: 'Ditolak' },
  { value: 'DISETUJUI', label: 'Disetujui' },
  { value: 'SEMUA', label: 'Semua' },
];

const emptyText: Record<Tab, string> = {
  MENUNGGU: 'Tidak ada nota yang menunggu verifikasi.',
  DITOLAK: 'Tidak ada nota yang ditolak.',
  DISETUJUI: 'Belum ada nota yang disetujui.',
  SEMUA: 'Belum ada nota yang diunggah.',
};

const detailUrl = (item: NotaItem) => `${item.jenis === 'penjualan' ? '/transaksi' : '/supply'}/${item.id}`;

/** Verifikasi Nota (Superadmin): nota penjualan dan supply yang diunggah kasir maupun pemilik sendiri. */
export default function VerifikasiNotaPage() {
  const { show } = useToast();
  const ringkasan = useNotaRingkasan();
  const [tab, setTab] = useState<Tab>('MENUNGGU');
  const [jenis, setJenis] = useState<'' | 'penjualan' | 'supply'>('');
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const applyQ = useDebouncedCallback((value: string) => {
    setQ(value.trim());
    setPage(1);
  });

  const query: NotaQuery = {
    status: tab,
    jenis: jenis || undefined,
    q: q || undefined,
    page,
    per_page: 15,
  };
  const list = useApiQuery(listNota, query);

  const pindahTab = (next: Tab) => {
    setTab(next);
    setPage(1);
  };

  const lihat = async (item: NotaItem) => {
    try {
      await openNota(item.jenis === 'penjualan' ? 'sales' : 'supplies', item.id);
    } catch (error) {
      show({ type: 'error', message: getErrorMessage(error) });
    }
  };

  const selesai = () => {
    list.reload();
    void refreshNotaRingkasan();
  };

  return (
    <>
      <PageHeader
        title="Verifikasi Nota"
        subtitle="Periksa nota yang diunggah pada catat penjualan dan catat supply, lalu setujui atau tolak (beserta alasannya)."
      />

      <NoteBox icon="info" className="mb-5">
        {ringkasan.menunggu > 0
          ? `Ada ${ringkasan.menunggu} nota yang menunggu verifikasi Anda. `
          : 'Tidak ada nota yang menunggu verifikasi. '}
        Nota yang ditolak dapat diunggah ulang oleh kasir (atau Anda) dari halaman detail transaksi/supply.
      </NoteBox>

      <div role="tablist" aria-label="Status nota" className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = tab === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => pindahTab(t.value)}
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold transition ${
                active
                  ? 'border-primary bg-primary bg-button-gradient text-white shadow-button'
                  : 'border-input bg-surface text-text hover:border-primary/40 hover:bg-primary-softer'
              }`}
            >
              {t.label}
              {t.value === 'MENUNGGU' && ringkasan.menunggu > 0 ? (
                <span
                  className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-black ${
                    active ? 'bg-white/25 text-white' : 'bg-danger text-white'
                  }`}
                >
                  {ringkasan.menunggu}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <form onSubmit={(e) => e.preventDefault()} noValidate className={`${filterCard} md:grid-cols-2`}>
        <FormField id="q" label="Cari">
          <input
            id="q"
            className={inputClass(false)}
            placeholder="No., konsumen/supplier, atau pencatat…"
            maxLength={100}
            autoComplete="off"
            value={qInput}
            onChange={(e) => {
              setQInput(e.target.value);
              applyQ.run(e.target.value);
            }}
          />
        </FormField>
        <FormField id="jenis" label="Jenis">
          <select
            id="jenis"
            className={inputClass(false)}
            value={jenis}
            onChange={(e) => {
              setJenis(e.target.value as typeof jenis);
              setPage(1);
            }}
          >
            <option value="">Penjualan dan supply</option>
            <option value="penjualan">Penjualan</option>
            <option value="supply">Supply</option>
          </select>
        </FormField>
      </form>

      {list.error ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : !list.data ? (
        <LoadingState />
      ) : list.data.length === 0 ? (
        <EmptyState message={q || jenis ? 'Data tidak ditemukan.' : emptyText[tab]} />
      ) : (
        <>
          <div className={`${tableWrap} ${list.isLoading ? 'opacity-60' : ''}`} aria-busy={list.isLoading}>
            <table className={`${tableBase} min-w-[860px]`}>
              <thead>
                <tr>
                  <th className={thBase}>Jenis</th>
                  <th className={thBase}>No. / Tanggal</th>
                  <th className={thBase}>Konsumen / Supplier</th>
                  <th className={`${thBase} text-right`}>Total</th>
                  <th className={thBase}>Diunggah</th>
                  <th className={thBase}>Status</th>
                  <th className={thBase}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((item) => (
                  <tr key={`${item.jenis}:${item.id}`} className="transition hover:bg-primary-softer/50">
                    <td className={tdBase}>
                      <span className={chip}>{item.jenis === 'penjualan' ? 'Penjualan' : 'Supply'}</span>
                    </td>
                    <td className={tdBase}>
                      <span className="block font-black text-text">{item.nomor}</span>
                      <span className="text-xs text-text-muted">{formatTanggal(item.tanggal)}</span>
                    </td>
                    <td className={`${tdBase} font-bold`}>{item.pihak}</td>
                    <td className={`${tdBase} tabular text-right font-bold`}>{formatRupiah(item.total_harga)}</td>
                    <td className={tdBase}>
                      <span className="block">{item.pencatat}</span>
                      <span className="text-xs text-text-muted">{formatWaktu(item.nota_diunggah_pada)}</span>
                    </td>
                    <td className={tdBase}>
                      <NotaStatusBadge status={item.nota_status} />
                      {item.nota_status === 'DITOLAK' && item.nota_alasan_tolak ? (
                        <span className="mt-1 block max-w-56 text-xs text-danger">{item.nota_alasan_tolak}</span>
                      ) : null}
                      {item.nota_status !== 'MENUNGGU' && item.nota_diverifikasi_oleh ? (
                        <span className="mt-1 block text-xs text-text-muted">
                          {item.nota_diverifikasi_oleh} · {formatWaktu(item.nota_diverifikasi_pada)}
                        </span>
                      ) : null}
                    </td>
                    <td className={tdBase}>
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" className={buttonGhost} onClick={() => void lihat(item)}>
                          <Icon name="eye" size={14} />
                          Lihat nota
                        </button>
                        {item.nota_status === 'MENUNGGU' ? (
                          <NotaVerifikasiAksi
                            compact
                            jenis={item.jenis === 'penjualan' ? 'sales' : 'supplies'}
                            id={item.id}
                            nomor={item.nomor}
                            onDone={selesai}
                          />
                        ) : null}
                        <Link to={detailUrl(item)} className={buttonGhost}>
                          Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.meta ? <Pagination meta={list.meta} onChange={setPage} /> : null}
        </>
      )}
    </>
  );
}

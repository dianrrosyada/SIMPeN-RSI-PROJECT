import { useEffect, useRef, useState, type FormEvent } from 'react';
import { NotaStatusBadge } from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField from '../components/FormField';
import Icon from '../components/Icon';
import Link from '../components/Link';
import NotaVerifikasiAksi from '../components/NotaVerifikasiAksi';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '../components/StatePanel';
import { useAuth } from '../context/authContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { refreshNotaRingkasan } from '../hooks/useNotaRingkasan';
import {
  getSale,
  getSupply,
  listSales,
  listSupplies,
  NOTA_ACCEPT,
  NOTA_MAX_BYTES,
  openNota,
  toQueryString,
  uploadNota,
  type ApiResponse,
} from '../lib/api';
import { getErrorMessage } from '../lib/errors';
import { useToast } from '../context/toastContext';
import { formatRupiah, formatTanggal, formatWaktu, kedudukanLabel } from '../lib/format';
import { canRecordTransactions, canVerifyNota } from '../lib/permissions';
import { navigate } from '../lib/router';
import {
  buttonGhost,
  buttonGhostActive,
  buttonPrimary,
  buttonSecondary,
  cardBase,
  filterCard,
  inputClass,
  tableBase,
  tableWrap,
  tdBase,
  tfootCell,
  thBase,
} from '../lib/styles';
import type { HistoryQuery, NotaStatus, Sale, Supply } from '../types';

type Kind = 'penjualan' | 'supply';

interface Row {
  id: string;
  tanggal: string;
  nomor: string;
  pihak: string;
  total: number;
  produk: string;
  notaStatus: NotaStatus | null;
  notaAlasan: string | null;
}

const base: Record<Kind, string> = { penjualan: '/transaksi', supply: '/supply' };

const fetchList = ({ kind, query }: { kind: Kind; query: HistoryQuery }) =>
  kind === 'penjualan'
    ? listSales(query).then((r) => ({
        ...r,
        data: r.data.map<Row>((s) => ({
          id: s.transaksi_id,
          tanggal: s.tanggal,
          nomor: s.no_transaksi,
          pihak: `${s.nama_konsumen} (${kedudukanLabel[s.kedudukan_konsumen]})`,
          total: s.total_harga,
          produk: s.daftar_produk,
          notaStatus: s.nota_status,
          notaAlasan: s.nota_alasan_tolak,
        })),
      }))
    : listSupplies(query).then((r) => ({
        ...r,
        data: r.data.map<Row>((s) => ({
          id: s.supply_id,
          tanggal: s.tanggal,
          nomor: s.no_supply,
          pihak: s.nama_supplier,
          total: s.total_harga,
          produk: s.daftar_produk,
          notaStatus: s.nota_status,
          notaAlasan: s.nota_alasan_tolak,
        })),
      }));

/** Filter dibaca dari / ditulis ke query string, supaya tetap ada saat detail dibuka atau tombol Back ditekan. */
type NotaFilter = NotaStatus | 'BELUM_ADA' | '';

function readQuery(search: string): { q: string; tanggal: string; nota: NotaFilter; page: number } {
  const params = new URLSearchParams(search);
  const nota = params.get('nota_status') ?? '';
  return {
    q: params.get('q') ?? '',
    tanggal: params.get('tanggal') ?? '',
    nota: (['MENUNGGU', 'DISETUJUI', 'DITOLAK', 'BELUM_ADA'].includes(nota) ? nota : '') as NotaFilter,
    page: Math.max(1, Math.floor(Number(params.get('page')) || 1)),
  };
}

interface RiwayatPageProps {
  kind: Kind;
  detailId?: string;
  search: string;
}

/** SCR-07 Riwayat Transaksi / SCR-10 Riwayat Supply, dengan panel detail SCR-08 / SCR-11. */
export default function RiwayatPage({ kind, detailId, search }: RiwayatPageProps) {
  const initial = readQuery(search);
  const [q, setQ] = useState(initial.q);
  const [tanggal, setTanggal] = useState(initial.tanggal);

  // Satu tanggal di form = filter tanggal_awal & tanggal_akhir yang sama.
  const query: HistoryQuery = {
    q: initial.q || undefined,
    tanggal_awal: initial.tanggal || undefined,
    tanggal_akhir: initial.tanggal || undefined,
    nota_status: initial.nota || undefined,
    page: initial.page,
    per_page: 15,
  };
  const list = useApiQuery(fetchList, { kind, query });

  const searchString = (next: { q?: string; tanggal?: string; nota?: string; page?: number }) =>
    toQueryString({
      q: next.q || undefined,
      tanggal: next.tanggal || undefined,
      nota_status: next.nota || undefined,
      page: next.page && next.page > 1 ? next.page : undefined,
    });

  const go = (next: { q: string; tanggal: string; nota?: string }) =>
    navigate(
      `${base[kind]}${searchString({ q: next.q.trim(), tanggal: next.tanggal, nota: next.nota ?? initial.nota, page: 1 })}`,
      { keepScroll: true },
    );

  // Pencarian langsung: kata kunci menunggu pengguna berhenti mengetik, tanggal langsung berlaku.
  const debounced = useDebouncedCallback((text: string) => go({ q: text, tanggal }));

  const changeQ = (text: string) => {
    setQ(text);
    debounced.run(text);
  };

  const changeTanggal = (value: string) => {
    setTanggal(value);
    debounced.cancel();
    go({ q, tanggal: value });
  };

  // Enter: tampilkan hasil sekarang juga, tanpa menunggu jeda.
  const submitNow = (event: FormEvent) => {
    event.preventDefault();
    debounced.cancel();
    go({ q, tanggal });
  };

  const reset = () => {
    debounced.cancel();
    setQ('');
    setTanggal('');
    navigate(base[kind], { keepScroll: true });
  };

  const changeKind = (next: Kind) =>
    navigate(`${base[next]}${searchString({ nota: initial.nota })}`);
  const currentSearch = searchString({ q: initial.q, tanggal: initial.tanggal, nota: initial.nota, page: initial.page });

  return (
    <>
      <PageHeader title="Riwayat Transaksi / Supply" subtitle="Cari catatan transaksi atau supply dan lihat rinciannya" />

      <form onSubmit={submitNow} className={`${filterCard} md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1.5fr_auto] xl:items-end`}>
        <FormField id="jenis" label="Jenis">
          <select id="jenis" className={`${inputClass(false)} font-bold`} value={kind} onChange={(e) => changeKind(e.target.value as Kind)}>
            <option value="penjualan">Transaksi penjualan</option>
            <option value="supply">Supply</option>
          </select>
        </FormField>
        <FormField id="tanggal" label="Tanggal">
          <input id="tanggal" type="date" className={inputClass(false)} value={tanggal} onChange={(e) => changeTanggal(e.target.value)} />
        </FormField>
        <FormField id="nota_status" label="Status nota">
          <select
            id="nota_status"
            className={inputClass(false)}
            value={initial.nota}
            onChange={(e) => go({ q, tanggal, nota: e.target.value })}
          >
            <option value="">Semua status nota</option>
            <option value="MENUNGGU">Menunggu konfirmasi</option>
            <option value="DISETUJUI">Sudah terkonfirmasi</option>
            <option value="DITOLAK">Ditolak — ganti nota</option>
            <option value="BELUM_ADA">Belum ada nota</option>
          </select>
        </FormField>
        <FormField id="q" label="Nomor atau nama">
          <div className="relative">
            <Icon
              name="search"
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-muted"
            />
            <input
              id="q"
              className={`${inputClass(false)} pl-10`}
              placeholder={kind === 'penjualan' ? 'No. transaksi atau nama konsumen' : 'No. supply atau nama supplier'}
              maxLength={100}
              autoComplete="off"
              value={q}
              onChange={(e) => changeQ(e.target.value)}
            />
          </div>
        </FormField>
        <button
          type="button"
          className={`${buttonSecondary} xl:w-40`}
          onClick={reset}
          disabled={!q && !tanggal && !initial.q && !initial.tanggal && !initial.nota}
        >
          Hapus filter
        </button>
      </form>

      {list.error ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : list.isLoading && !list.data ? (
        <LoadingState />
      ) : list.data && list.data.length === 0 ? (
        <EmptyState
          message={
            initial.q || initial.tanggal || initial.nota
              ? 'Data tidak ditemukan.'
              : kind === 'penjualan'
                ? 'Belum ada transaksi penjualan.'
                : 'Belum ada data supply.'
          }
        />
      ) : list.data ? (
        <>
          <div className={`${tableWrap} ${list.isLoading ? 'opacity-60' : ''}`} aria-busy={list.isLoading}>
            <table className={tableBase}>
              <thead>
                <tr>
                  <th className={thBase}>Tanggal</th>
                  <th className={thBase}>No.</th>
                  <th className={thBase}>{kind === 'penjualan' ? 'Konsumen' : 'Supplier'}</th>
                  <th className={`${thBase} text-right`}>Total</th>
                  <th className={thBase}>Nota</th>
                  <th className={`${thBase} w-28`}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((row) => {
                  const selected = detailId?.toLowerCase() === row.id.toLowerCase();
                  return (
                    <tr key={row.id} className={selected ? 'bg-primary-soft/60' : 'transition hover:bg-primary-softer/50'}>
                      <td className={`${tdBase} whitespace-nowrap`}>{formatTanggal(row.tanggal)}</td>
                      <td className={`${tdBase} font-black ${selected ? 'text-primary' : 'text-text'}`}>{row.nomor}</td>
                      <td className={tdBase}>
                        <span className={`block ${selected ? 'font-bold' : ''}`}>{row.pihak}</span>
                        {row.produk ? <span className="mt-0.5 line-clamp-1 text-xs text-text-muted">{row.produk}</span> : null}
                      </td>
                      <td className={`${tdBase} tabular text-right font-bold text-text`}>{formatRupiah(row.total)}</td>
                      <td className={tdBase}>
                        {row.notaStatus ? (
                          <>
                            <NotaStatusBadge status={row.notaStatus} />
                            {row.notaStatus === 'DITOLAK' && row.notaAlasan ? (
                              <span className="mt-1 block max-w-52 text-xs text-danger">{row.notaAlasan}</span>
                            ) : null}
                          </>
                        ) : (
                          <span className="text-xs font-bold text-text-muted">Belum ada nota</span>
                        )}
                      </td>
                      <td className={tdBase}>
                        <Link
                          to={`${base[kind]}/${row.id}${currentSearch}`}
                          className={selected ? buttonGhostActive : buttonGhost}
                          aria-current={selected ? 'true' : undefined}
                        >
                          <Icon name="eye" size={14} />
                          Detail
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {list.meta ? (
            <Pagination
              meta={list.meta}
              onChange={(page) =>
                navigate(`${base[kind]}${searchString({ q: initial.q, tanggal: initial.tanggal, nota: initial.nota, page })}`, {
                  keepScroll: true,
                })
              }
            />
          ) : null}
        </>
      ) : null}

      {detailId ? <DetailPanel kind={kind} id={detailId} closeTo={`${base[kind]}${currentSearch}`} /> : null}
    </>
  );
}

const fetchDetail = ({ kind, id }: { kind: Kind; id: string }): Promise<ApiResponse<Sale | Supply>> =>
  kind === 'penjualan' ? getSale(id) : getSupply(id);

/** SCR-08 / SCR-11: panel "Rincian". Item produk nonaktif tetap tampil. */
function DetailPanel({ kind, id, closeTo }: { kind: Kind; id: string; closeTo: string }) {
  const { user } = useAuth();
  const detail = useApiQuery(fetchDetail, { kind, id });
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (detail.data) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [detail.data]);

  const sale = kind === 'penjualan' ? (detail.data as Sale | null) : null;
  const supply = kind === 'supply' ? (detail.data as Supply | null) : null;
  const record = sale ?? supply;

  return (
    <section
      ref={panelRef}
      aria-labelledby="detail-title"
      className={`${cardBase} mt-6 scroll-mt-20 border-t-4 border-t-primary-dark px-5 py-6 sm:px-7`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="detail-title" className="text-xl font-black text-text">
          Detail data
          {record ? (
            <span className="ml-2 font-normal text-text-muted">· {sale?.no_transaksi ?? supply?.no_supply}</span>
          ) : null}
        </h2>
        <div className="flex items-center gap-2.5">
          {record && canRecordTransactions(user) ? (
            <Link to={`${base[kind]}/${id}/koreksi`} className={`${buttonPrimary} h-10 px-4`}>
              <Icon name="pencil" size={15} />
              Koreksi
            </Link>
          ) : null}
          <Link
            to={closeTo}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/10 bg-primary-soft text-primary-dark transition hover:bg-primary/15"
            aria-label="Tutup detail"
          >
            <Icon name="close" size={16} />
          </Link>
        </div>
      </div>

      {detail.error ? (
        <div className="mt-4">
          <ErrorState error={detail.error} onRetry={detail.reload} />
        </div>
      ) : !record ? (
        <div className="mt-4">
          <LoadingState />
        </div>
      ) : (
        <>
          <dl className="mt-5 grid gap-4 rounded-xl border border-border bg-primary-softer/70 px-4 py-3.5 text-sm sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <dt className="text-xs text-text-muted">Waktu dicatat</dt>
              <dd className="font-bold">{formatWaktu(record.waktu_pencatatan)}</dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">Dicatat oleh</dt>
              <dd className="font-bold">{record.pencatat}</dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">{sale ? 'Konsumen' : 'Supplier'}</dt>
              <dd className="font-bold">
                {sale ? `${sale.nama_konsumen} (${kedudukanLabel[sale.kedudukan_konsumen]})` : supply?.nama_supplier}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">Tanggal</dt>
              <dd className="font-bold">{formatTanggal(record.tanggal)}</dd>
            </div>
          </dl>

          <h3 className="mt-6 mb-2 text-sm font-bold text-text">Daftar barang</h3>
          <div className="relative overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th className={thBase}>Produk</th>
                  <th className={`${thBase} text-right`}>Jumlah</th>
                  <th className={`${thBase} text-right`}>{sale ? 'Harga satuan saat transaksi' : 'Harga beli'}</th>
                  <th className={`${thBase} text-right`}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {sale
                  ? sale.items.map((item) => (
                      <tr key={item.detail_id}>
                        <td className={`${tdBase} font-bold`}>{item.nama_produk}</td>
                        <td className={`${tdBase} tabular text-right`}>
                          {item.jumlah} {item.satuan}
                        </td>
                        <td className={`${tdBase} tabular text-right`}>{formatRupiah(item.harga_satuan)}</td>
                        <td className={`${tdBase} tabular text-right font-bold`}>{formatRupiah(item.subtotal)}</td>
                      </tr>
                    ))
                  : supply?.items.map((item) => (
                      <tr key={item.detail_id}>
                        <td className={`${tdBase} font-bold`}>{item.nama_produk}</td>
                        <td className={`${tdBase} tabular text-right`}>
                          {item.jumlah} {item.satuan}
                        </td>
                        <td className={`${tdBase} tabular text-right`}>{formatRupiah(item.harga_beli_satuan)}</td>
                        <td className={`${tdBase} tabular text-right font-bold`}>{formatRupiah(item.subtotal)}</td>
                      </tr>
                    ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className={`${tfootCell} text-right font-black`}>
                    Total
                  </td>
                  <td className={`${tfootCell} text-right font-black text-primary-dark tabular`}>
                    {formatRupiah(record.total_harga)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <NotaSection
            kind={kind}
            id={id}
            nomor={sale?.no_transaksi ?? supply?.no_supply ?? ''}
            tipe={record.nota_tipe}
            status={record.nota_status}
            alasanTolak={record.nota_alasan_tolak}
            onUploaded={detail.reload}
          />
        </>
      )}
    </section>
  );
}

const notaLabel: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/jpeg': 'gambar JPG',
  'image/png': 'gambar PNG',
};

/**
 * Nota: lihat nota, unggah bila belum ada, unggah ulang bila ditolak.
 * Superadmin juga bisa langsung menyetujui/menolak dari panel ini.
 */
function NotaSection({
  kind,
  id,
  nomor,
  tipe,
  status,
  alasanTolak,
  onUploaded,
}: {
  kind: Kind;
  id: string;
  nomor: string;
  tipe: string | null;
  status: NotaStatus | null;
  alasanTolak: string | null;
  onUploaded: () => void;
}) {
  const { show } = useToast();
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [fileMenunggu, setFileMenunggu] = useState<File | null>(null);
  const jenis = kind === 'penjualan' ? 'sales' : 'supplies';
  const ditolak = status === 'DITOLAK';
  const bolehUnggah = !tipe || ditolak;

  const lihat = async () => {
    try {
      await openNota(jenis, id);
    } catch (error) {
      show({ type: 'error', message: getErrorMessage(error) });
    }
  };

  const unggah = (file: File | undefined) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
      show({ type: 'error', message: 'File nota harus berupa JPG, PNG, atau PDF.' });
      return;
    }
    if (file.size > NOTA_MAX_BYTES) {
      show({ type: 'error', message: 'Ukuran file nota maksimal 2 MB.' });
      return;
    }
    // Minta konfirmasi dulu sebelum benar-benar mengunggah.
    setFileMenunggu(file);
  };

  const unggahSekarang = async () => {
    if (!fileMenunggu) return;
    setBusy(true);
    try {
      const res = await uploadNota(jenis, id, fileMenunggu);
      show({ type: 'success', message: res.message || 'Nota berhasil diunggah.' });
      void refreshNotaRingkasan();
      onUploaded();
    } catch (error) {
      show({ type: 'error', message: getErrorMessage(error) });
    } finally {
      setBusy(false);
      setFileMenunggu(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3.5">
      <div className="text-sm">
        <p className="flex flex-wrap items-center gap-2 font-bold text-text">
          Nota
          {status ? <NotaStatusBadge status={status} /> : null}
        </p>
        <p className="text-text-muted">
          {ditolak
            ? `Nota ditolak${alasanTolak ? `: ${alasanTolak}` : ''}. Silakan unggah ulang nota yang benar.`
            : tipe
              ? `Sudah diunggah (${notaLabel[tipe] ?? 'file'}). Nota tidak dapat diganti.`
              : 'Belum ada nota. JPG, PNG, atau PDF, maks. 2 MB. Nota akan diverifikasi Superadmin.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {tipe ? (
          <button type="button" className={`${buttonSecondary} h-10 px-4`} onClick={lihat}>
            <Icon name="eye" size={15} />
            Lihat nota
          </button>
        ) : null}
        {status === 'MENUNGGU' && canVerifyNota(user) ? (
          <NotaVerifikasiAksi jenis={jenis} id={id} nomor={nomor} onDone={onUploaded} />
        ) : null}
        {bolehUnggah ? (
          <>
            <button
              type="button"
              className={`${buttonPrimary} h-10 px-4`}
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <Icon name="plus" size={15} />
              {busy ? 'Mengunggah…' : ditolak ? 'Upload ulang nota' : 'Upload nota'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept={NOTA_ACCEPT}
              className="sr-only"
              aria-label="Pilih file nota"
              onChange={(e) => unggah(e.target.files?.[0])}
            />
          </>
        ) : null}
      </div>

      {fileMenunggu ? (
        <ConfirmDialog
          title="Upload nota?"
          message="Yakin mengunggah nota ini?"
          confirmLabel="Ya, unggah"
          busy={busy}
          onConfirm={() => void unggahSekarang()}
          onCancel={() => {
            setFileMenunggu(null);
            if (inputRef.current) inputRef.current.value = '';
          }}
        />
      ) : null}
    </div>
  );
}

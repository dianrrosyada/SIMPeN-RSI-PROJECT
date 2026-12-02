import { useEffect, useRef, useState, type FormEvent } from 'react';
import FormField from '../components/FormField';
import Icon from '../components/Icon';
import Link from '../components/Link';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '../components/StatePanel';
import { useAuth } from '../context/authContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { getSale, getSupply, listSales, listSupplies, toQueryString, type ApiResponse } from '../lib/api';
import { formatRupiah, formatTanggal, formatWaktu, kedudukanLabel } from '../lib/format';
import { canManageData } from '../lib/permissions';
import { navigate } from '../lib/router';
import {
  buttonGhost,
  buttonPrimary,
  buttonSecondary,
  cardBase,
  inputClass,
  tableBase,
  tableWrap,
  tdBase,
  thBase,
} from '../lib/styles';
import type { HistoryQuery, Sale, Supply } from '../types';

type Kind = 'penjualan' | 'supply';

interface Row {
  id: string;
  tanggal: string;
  nomor: string;
  pihak: string;
  total: number;
  produk: string;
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
        })),
      }));

/** Filter dibaca dari / ditulis ke query string, supaya tetap ada saat detail dibuka atau tombol Back ditekan. */
function readQuery(search: string): { q: string; tanggal: string; page: number } {
  const params = new URLSearchParams(search);
  return {
    q: params.get('q') ?? '',
    tanggal: params.get('tanggal') ?? '',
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
    page: initial.page,
    per_page: 15,
  };
  const list = useApiQuery(fetchList, { kind, query });

  const searchString = (next: { q?: string; tanggal?: string; page?: number }) =>
    toQueryString({ q: next.q || undefined, tanggal: next.tanggal || undefined, page: next.page && next.page > 1 ? next.page : undefined });

  const go = (next: { q: string; tanggal: string }) =>
    navigate(`${base[kind]}${searchString({ q: next.q.trim(), tanggal: next.tanggal, page: 1 })}`, { keepScroll: true });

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

  const changeKind = (next: Kind) => navigate(base[next]);
  const currentSearch = searchString({ q: initial.q, tanggal: initial.tanggal, page: initial.page });

  return (
    <>
      <PageHeader title="Riwayat Transaksi / Supply" subtitle="Cari catatan transaksi atau supply dan lihat rinciannya" />

      <form onSubmit={submitNow} className={`${cardBase} mb-7 grid gap-5 px-6 py-6 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1.5fr_auto] xl:items-end`}>
        <FormField id="jenis" label="Jenis">
          <select id="jenis" className={inputClass(false)} value={kind} onChange={(e) => changeKind(e.target.value as Kind)}>
            <option value="penjualan">Transaksi penjualan</option>
            <option value="supply">Supply</option>
          </select>
        </FormField>
        <FormField id="tanggal" label="Tanggal">
          <input id="tanggal" type="date" className={inputClass(false)} value={tanggal} onChange={(e) => changeTanggal(e.target.value)} />
        </FormField>
        <FormField id="q" label="Nomor atau nama">
          <input
            id="q"
            className={inputClass(false)}
            placeholder={kind === 'penjualan' ? 'No. transaksi atau nama konsumen' : 'No. supply atau nama supplier'}
            maxLength={100}
            autoComplete="off"
            value={q}
            onChange={(e) => changeQ(e.target.value)}
          />
        </FormField>
        <button type="button" className={`${buttonSecondary} xl:w-40`} onClick={reset} disabled={!q && !tanggal && !initial.q && !initial.tanggal}>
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
            initial.q || initial.tanggal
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
                  <th className={`${thBase} w-28`}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((row) => {
                  const selected = detailId?.toLowerCase() === row.id.toLowerCase();
                  return (
                    <tr key={row.id} className={selected ? 'bg-surface-muted/60' : undefined}>
                      <td className={`${tdBase} whitespace-nowrap`}>{formatTanggal(row.tanggal)}</td>
                      <td className={`${tdBase} font-bold`}>{row.nomor}</td>
                      <td className={tdBase}>
                        <span className="block">{row.pihak}</span>
                        {row.produk ? <span className="mt-0.5 line-clamp-1 text-xs text-text-muted">{row.produk}</span> : null}
                      </td>
                      <td className={`${tdBase} tabular text-right`}>{formatRupiah(row.total)}</td>
                      <td className={tdBase}>
                        <Link
                          to={`${base[kind]}/${row.id}${currentSearch}`}
                          className={buttonGhost}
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
                navigate(`${base[kind]}${searchString({ q: initial.q, tanggal: initial.tanggal, page })}`, { keepScroll: true })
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
    <section ref={panelRef} aria-labelledby="detail-title" className={`${cardBase} mt-8 scroll-mt-6 px-6 py-6 sm:px-8`}>
      <div className="flex items-start justify-between gap-4">
        <h2 id="detail-title" className="text-xl font-bold text-text">
          Detail data
          {record ? (
            <span className="ml-2 font-normal text-text-muted">· {sale?.no_transaksi ?? supply?.no_supply}</span>
          ) : null}
        </h2>
        <Link to={closeTo} className="-m-1.5 rounded-control p-1.5 text-text-muted hover:bg-surface-muted hover:text-text" aria-label="Tutup detail">
          <Icon name="close" />
        </Link>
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
          <dl className="mt-5 grid gap-4 text-[0.95rem] md:grid-cols-3">
            <div>
              <dt className="text-sm text-text-muted">Waktu dicatat</dt>
              <dd className="font-bold">{formatWaktu(record.waktu_pencatatan)}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-muted">Dicatat oleh</dt>
              <dd className="font-bold">{record.pencatat}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-muted">{sale ? 'Konsumen' : 'Supplier'}</dt>
              <dd className="font-bold">
                {sale ? `${sale.nama_konsumen} (${kedudukanLabel[sale.kedudukan_konsumen]})` : supply?.nama_supplier}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-text-muted">Tanggal</dt>
              <dd className="font-bold">{formatTanggal(record.tanggal)}</dd>
            </div>
          </dl>

          <h3 className="mt-6 mb-2 text-sm font-bold text-text">Daftar barang</h3>
          <div className="relative overflow-x-auto rounded-control border border-border">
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
                        <td className={tdBase}>{item.nama_produk}</td>
                        <td className={`${tdBase} tabular text-right`}>
                          {item.jumlah} {item.satuan}
                        </td>
                        <td className={`${tdBase} tabular text-right`}>{formatRupiah(item.harga_satuan)}</td>
                        <td className={`${tdBase} tabular text-right`}>{formatRupiah(item.subtotal)}</td>
                      </tr>
                    ))
                  : supply?.items.map((item) => (
                      <tr key={item.detail_id}>
                        <td className={tdBase}>{item.nama_produk}</td>
                        <td className={`${tdBase} tabular text-right`}>
                          {item.jumlah} {item.satuan}
                        </td>
                        <td className={`${tdBase} tabular text-right`}>{formatRupiah(item.harga_beli_satuan)}</td>
                        <td className={`${tdBase} tabular text-right`}>{formatRupiah(item.subtotal)}</td>
                      </tr>
                    ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className="border-t border-border px-4 py-3 text-right font-bold">
                    Total
                  </td>
                  <td className="border-t border-border px-4 py-3 text-right font-black tabular">
                    {formatRupiah(record.total_harga)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {canManageData(user) ? (
            <div className="mt-6">
              <Link to={`${base[kind]}/${id}/koreksi`} className={`${buttonPrimary} sm:min-w-48`}>
                <Icon name="pencil" size={15} />
                Koreksi
              </Link>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

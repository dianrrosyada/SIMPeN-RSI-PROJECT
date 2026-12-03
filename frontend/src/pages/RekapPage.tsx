import { useState, type FormEvent } from 'react';
import FormField, { fieldA11y } from '../components/FormField';
import Icon from '../components/Icon';
import Link from '../components/Link';
import PageHeader from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/StatePanel';
import { useApiQuery } from '../hooks/useApiQuery';
import { getSalesReport, getSuppliesReport, toQueryString } from '../lib/api';
import { firstDayOfMonthIso, formatRupiah, formatTanggal, kedudukanLabel, todayIso } from '../lib/format';
import { navigate } from '../lib/router';
<<<<<<< HEAD
import {
  buttonGhost,
  buttonPrimary,
  cardBase,
  filterCard,
  inputClass,
  tableBase,
  tableWrap,
  tdBase,
  tfootCell,
  thBase,
} from '../lib/styles';
=======
import { buttonGhost, buttonPrimary, cardBase, inputClass, tableBase, tableWrap, tdBase, thBase } from '../lib/styles';
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
import { checkPeriod, required } from '../lib/validation';
import type { ReportQuery } from '../types';

type Kind = 'penjualan' | 'supply';

interface Summary {
  total: number;
  jumlah: number;
  rows: { id: string; tanggal: string; nomor: string; pihak: string; total: number }[];
}

const path: Record<Kind, string> = { penjualan: '/laporan/penjualan', supply: '/laporan/supply' };

const fetchReport = ({ kind, query }: { kind: Kind; query: ReportQuery }) =>
  kind === 'penjualan'
    ? getSalesReport(query).then((r) => ({
        ...r,
        data: {
          total: r.data.total_nilai,
          jumlah: r.data.total_transaksi,
          rows: r.data.rincian.map((x) => ({
            id: x.transaksi_id,
            tanggal: x.tanggal,
            nomor: x.no_transaksi,
            pihak: `${x.nama_konsumen} (${kedudukanLabel[x.kedudukan_konsumen]})`,
            total: x.total_harga,
          })),
        } satisfies Summary,
      }))
    : getSuppliesReport(query).then((r) => ({
        ...r,
        data: {
          total: r.data.total_nilai,
          jumlah: r.data.total_supply,
          rows: r.data.rincian.map((x) => ({
            id: x.supply_id,
            tanggal: x.tanggal,
            nomor: x.no_supply,
            pihak: x.nama_supplier,
            total: x.total_harga,
          })),
        } satisfies Summary,
      }));

/** SCR-12 Rekap Penjualan / SCR-13 Rekap Supply (FSD-2.15, 2.16). Periode disimpan di query string. */
export default function RekapPage({ kind, search }: { kind: Kind; search: string }) {
  const params = new URLSearchParams(search);
  const period: ReportQuery = {
    tanggal_awal: params.get('awal') || firstDayOfMonthIso(),
    tanggal_akhir: params.get('akhir') || todayIso(),
  };
  const periodValid = !checkPeriod(period.tanggal_awal, period.tanggal_akhir);

  const [awal, setAwal] = useState(period.tanggal_awal);
  const [akhir, setAkhir] = useState(period.tanggal_akhir);
  const [errors, setErrors] = useState<{ awal?: string; akhir?: string }>({});

  const report = useApiQuery(fetchReport, { kind, query: period }, periodValid);

  const go = (nextKind: Kind, a: string, b: string) =>
    navigate(`${path[nextKind]}${toQueryString({ awal: a, akhir: b })}`, { keepScroll: true });

  /** Validasi periode di form; bila valid, tampilkan rekap untuk jenis yang dipilih. */
  const show = (nextKind: Kind) => {
    const next = {
      awal: awal ? checkPeriod(awal, akhir) : required('Tanggal Awal'),
      akhir: akhir ? undefined : required('Tanggal Akhir'),
    };
    setErrors(next);
    if (next.awal || next.akhir) return;
    go(nextKind, awal, akhir);
  };

  const apply = (event: FormEvent) => {
    event.preventDefault();
    show(kind);
  };

  const label = kind === 'penjualan' ? 'transaksi' : 'supply';

  return (
    <>
      <PageHeader title="Rekap Penjualan / Supply" subtitle="Pilih jenis dan periode untuk melihat ringkasan" />

      <form
        onSubmit={apply}
        noValidate
<<<<<<< HEAD
        className={`${filterCard} md:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_auto] xl:items-start`}
      >
        <FormField id="jenis" label="Jenis" required>
          <select id="jenis" className={`${inputClass(false)} font-bold`} value={kind} onChange={(e) => show(e.target.value as Kind)}>
=======
        className={`${cardBase} mb-7 grid gap-5 px-6 py-6 md:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_auto] xl:items-start`}
      >
        <FormField id="jenis" label="Jenis" required>
          <select id="jenis" className={inputClass(false)} value={kind} onChange={(e) => show(e.target.value as Kind)}>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            <option value="penjualan">Penjualan</option>
            <option value="supply">Supply</option>
          </select>
        </FormField>
        <FormField id="tanggal_awal" label="Tanggal awal" error={errors.awal} required>
          <input
            {...fieldA11y('tanggal_awal', errors.awal)}
            type="date"
            className={inputClass(Boolean(errors.awal))}
            value={awal}
            onChange={(e) => setAwal(e.target.value)}
          />
        </FormField>
        <FormField id="tanggal_akhir" label="Tanggal akhir" error={errors.akhir} required>
          <input
            {...fieldA11y('tanggal_akhir', errors.akhir)}
            type="date"
            className={inputClass(Boolean(errors.akhir))}
            value={akhir}
            onChange={(e) => setAkhir(e.target.value)}
          />
        </FormField>
<<<<<<< HEAD
        <button type="submit" className={`${buttonPrimary} md:col-span-3 xl:col-span-1 xl:mt-[1.625rem] xl:w-56`}>
=======
        <button type="submit" className={`${buttonPrimary} md:col-span-3 xl:col-span-1 xl:mt-[1.85rem] xl:w-56`}>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
          Tampilkan rekap
        </button>
      </form>

      {!periodValid ? (
        <ErrorState error={new Error('Tanggal awal tidak boleh lebih dari tanggal akhir.')} />
      ) : report.error ? (
        <ErrorState error={report.error} onRetry={report.reload} />
      ) : !report.data ? (
        <LoadingState label="Menyusun rekap…" />
      ) : (
        <div className={report.isLoading ? 'opacity-60' : undefined} aria-busy={report.isLoading}>
<<<<<<< HEAD
          <div className="mb-5 grid gap-4 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-card bg-primary bg-brand-gradient px-7 py-6 text-white shadow-button">
              <span
                className="pointer-events-none absolute -right-16 -bottom-24 h-56 w-56 rounded-full border border-white/10"
                aria-hidden="true"
              />
              <p className="relative text-sm font-bold text-white/85">Total keseluruhan</p>
              <p className="relative mt-3 text-3xl font-black tabular sm:text-4xl">{formatRupiah(report.data.total)}</p>
              <p className="relative mt-2 text-sm text-white/85">
                {formatTanggal(period.tanggal_awal)} – {formatTanggal(period.tanggal_akhir)}
              </p>
            </div>
            <div className={`${cardBase} border-l-4 border-l-primary-dark px-7 py-6`}>
              <p className="text-sm font-bold text-text-muted">Jumlah catatan</p>
              <p className="mt-3 text-3xl font-black text-primary-dark tabular sm:text-4xl">{report.data.jumlah}</p>
              <p className="mt-2 text-sm text-text-muted">{label} pada periode ini</p>
=======
          <div className="mb-7 grid gap-5 md:grid-cols-2">
            <div className={`${cardBase} px-7 py-6`}>
              <p className="text-text-muted">Total keseluruhan</p>
              <p className="mt-3 text-3xl font-black tabular text-text sm:text-4xl">{formatRupiah(report.data.total)}</p>
              <p className="mt-1 text-sm text-text-muted">
                {formatTanggal(period.tanggal_awal)} – {formatTanggal(period.tanggal_akhir)}
              </p>
            </div>
            <div className={`${cardBase} px-7 py-6`}>
              <p className="text-text-muted">Jumlah catatan</p>
              <p className="mt-3 text-3xl font-black tabular text-text sm:text-4xl">{report.data.jumlah}</p>
              <p className="mt-1 text-sm text-text-muted">{label} pada periode ini</p>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            </div>
          </div>

          {report.data.rows.length === 0 ? (
            <EmptyState message={report.message || 'Tidak ada data pada periode yang dipilih.'} />
          ) : (
            <div className={tableWrap}>
              <table className={tableBase}>
                <thead>
                  <tr>
                    <th className={thBase}>Tanggal</th>
                    <th className={thBase}>No.</th>
                    <th className={thBase}>{kind === 'penjualan' ? 'Konsumen' : 'Supplier'}</th>
                    <th className={`${thBase} text-right`}>Total</th>
                    <th className={`${thBase} w-28`}>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {report.data.rows.map((row) => (
<<<<<<< HEAD
                    <tr key={row.id} className="transition hover:bg-primary-softer/50">
                      <td className={`${tdBase} whitespace-nowrap`}>{formatTanggal(row.tanggal)}</td>
                      <td className={`${tdBase} font-black`}>{row.nomor}</td>
                      <td className={tdBase}>{row.pihak}</td>
                      <td className={`${tdBase} tabular text-right font-bold text-text`}>{formatRupiah(row.total)}</td>
=======
                    <tr key={row.id}>
                      <td className={`${tdBase} whitespace-nowrap`}>{formatTanggal(row.tanggal)}</td>
                      <td className={`${tdBase} font-bold`}>{row.nomor}</td>
                      <td className={tdBase}>{row.pihak}</td>
                      <td className={`${tdBase} tabular text-right`}>{formatRupiah(row.total)}</td>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                      <td className={tdBase}>
                        <Link to={`${kind === 'penjualan' ? '/transaksi' : '/supply'}/${row.id}`} className={buttonGhost}>
                          <Icon name="eye" size={14} />
                          Lihat
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
<<<<<<< HEAD
                    <td colSpan={3} className={`${tfootCell} text-right font-black`}>
                      Total periode
                    </td>
                    <td className={`${tfootCell} text-right font-black text-primary-dark tabular`}>
                      {formatRupiah(report.data.total)}
                    </td>
                    <td className={tfootCell} />
=======
                    <td colSpan={3} className="border-t border-border px-4 py-3 text-right font-bold">
                      Total periode
                    </td>
                    <td className="border-t border-border px-4 py-3 text-right font-black tabular">
                      {formatRupiah(report.data.total)}
                    </td>
                    <td className="border-t border-border" />
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}

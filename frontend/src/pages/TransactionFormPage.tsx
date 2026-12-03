import { useMemo, useState, type FormEvent } from 'react';
import FormField, { fieldA11y } from '../components/FormField';
import Icon, { Spinner } from '../components/Icon';
<<<<<<< HEAD
import NoteBox from '../components/NoteBox';
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
import PageHeader from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StatePanel';
import { useToast } from '../context/toastContext';
import { useApiQuery } from '../hooks/useApiQuery';
import {
  createSale,
  createSupply,
  getSale,
  getSupply,
  listAllProducts,
  updateSale,
  updateSupply,
  type ApiResponse,
} from '../lib/api';
import { getErrorMessage, getFieldErrors } from '../lib/errors';
import { formatRupiah, todayIso } from '../lib/format';
import { navigate } from '../lib/router';
<<<<<<< HEAD
import { buttonPrimary, buttonSecondary, cardBase, inputClass, thBase } from '../lib/styles';
=======
import { buttonPrimary, buttonSecondary, cardBase, inputClass, noteBox, thBase } from '../lib/styles';
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
import { checkPositive, checkText, required, toNumber, type FormErrors } from '../lib/validation';
import type { Kedudukan, Product, Sale, Supply } from '../types';

/*
 * SCR-06 Form Transaksi Penjualan (FSD-2.7, 2.8, 2.9) dan
 * SCR-09 Form Supply (FSD-2.10, 2.8, 2.11). Keduanya berupa header + baris item.
 *
 * Penjualan : harga satuan TIDAK diisi pengguna. Untuk baris baru dipakai harga
 *             jual berlaku; untuk baris lama saat koreksi dipakai harga snapshot
 *             (BR-23). Total final tetap dihitung backend.
 * Supply    : harga beli per baris diisi pengguna.
 */

type Kind = 'penjualan' | 'supply';

interface Row {
  key: number;
  detail_id?: string;
  /** Produk asli baris lama (koreksi). Bila produk diganti, harga snapshot tidak berlaku lagi. */
  original_produk_id?: string;
  /** Harga satuan snapshot baris lama (penjualan). */
  original_harga?: number;
  produk_id: string;
  jumlah: string;
  harga_beli: string;
}

interface Option {
  produk_id: string;
  label: string;
  satuan: string;
  harga_jual: number;
  aktif: boolean;
}

const fetchActiveProducts = () =>
  listAllProducts({ status: 'AKTIF' }).then((data) => ({ data, meta: null, message: 'OK' }));

const fetchRecord = ({ kind, id }: { kind: Kind; id: string }): Promise<ApiResponse<Sale | Supply>> =>
  kind === 'penjualan' ? getSale(id) : getSupply(id);

let rowSeq = 0;
const newRow = (): Row => ({ key: ++rowSeq, produk_id: '', jumlah: '', harga_beli: '' });

/** Baris item dari data tersimpan (mode koreksi). */
function rowsFrom(kind: Kind, record: Sale | Supply): Row[] {
  if (kind === 'penjualan') {
    return (record as Sale).items.map((item) => ({
      key: ++rowSeq,
      detail_id: item.detail_id,
      original_produk_id: item.produk_id,
      original_harga: item.harga_satuan,
      produk_id: item.produk_id,
      jumlah: String(item.jumlah),
      harga_beli: '',
    }));
  }
  return (record as Supply).items.map((item) => ({
    key: ++rowSeq,
    detail_id: item.detail_id,
    original_produk_id: item.produk_id,
    produk_id: item.produk_id,
    jumlah: String(item.jumlah),
    harga_beli: String(item.harga_beli_satuan),
  }));
}

const copy = {
  penjualan: {
    title: 'Catat Transaksi Penjualan',
    titleKoreksi: 'Koreksi Transaksi Penjualan',
    subtitle: 'Harga mengikuti harga jual produk yang berlaku saat ini',
    nomorLabel: 'No. transaksi',
    nomorField: 'no_transaksi',
    pihakLabel: 'Nama konsumen',
    pihakField: 'nama_konsumen',
    simpan: 'Simpan transaksi',
    koreksi: 'Koreksi transaksi',
    validasi: 'Pastikan semua kolom sudah diisi, jumlah barang lebih dari 0, dan nomor transaksi belum pernah digunakan.',
    riwayat: '/transaksi',
  },
  supply: {
    title: 'Catat Data Supply',
    titleKoreksi: 'Koreksi Data Supply',
    subtitle: 'Catat barang masuk dari supplier',
    nomorLabel: 'No. supply',
    nomorField: 'no_supply',
    pihakLabel: 'Nama supplier',
    pihakField: 'nama_supplier',
    simpan: 'Simpan supply',
    koreksi: 'Koreksi supply',
    validasi: 'Pastikan semua kolom sudah diisi, jumlah dan harga beli lebih dari 0, dan nomor supply belum pernah digunakan.',
    riwayat: '/supply',
  },
} as const;

interface PageProps {
  kind: Kind;
  editId?: string;
}

/** Mode koreksi: muat data dulu, baru tampilkan form yang terisi. */
export default function TransactionFormPage({ kind, editId }: PageProps) {
  const text = copy[kind];
  const record = useApiQuery(fetchRecord, { kind, id: editId ?? '' }, Boolean(editId));

  if (editId && (record.error || !record.data)) {
    return (
      <>
        <PageHeader title={text.titleKoreksi} />
        {record.error ? <ErrorState error={record.error} onRetry={record.reload} /> : <LoadingState />}
      </>
    );
  }

  return <TransactionForm kind={kind} editId={editId} initial={editId ? (record.data as Sale | Supply) : null} />;
}

function TransactionForm({ kind, editId, initial }: PageProps & { initial: Sale | Supply | null }) {
  const { show } = useToast();
  const text = copy[kind];
  const isEdit = Boolean(editId);
  const sale = kind === 'penjualan' ? (initial as Sale | null) : null;
  const supply = kind === 'supply' ? (initial as Supply | null) : null;

  const [nomor, setNomor] = useState(sale?.no_transaksi ?? supply?.no_supply ?? '');
  const [tanggal, setTanggal] = useState(initial?.tanggal ?? todayIso());
  const [pihak, setPihak] = useState(sale?.nama_konsumen ?? supply?.nama_supplier ?? '');
  const [kedudukan, setKedudukan] = useState<Kedudukan | ''>(sale?.kedudukan_konsumen ?? 'PERORANGAN');
  const [rows, setRows] = useState<Row[]>(() => (initial ? rowsFrom(kind, initial) : [newRow()]));
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  const products = useApiQuery(fetchActiveProducts, null);

  // Pilihan produk = produk aktif + produk nonaktif yang sudah ada di data lama (agar tetap terbaca).
  const options = useMemo<Option[]>(() => {
    const list: Option[] = (products.data ?? []).map((p: Product) => ({
      produk_id: p.produk_id,
      label: `${p.nama_produk} — ${formatRupiah(p.harga_jual)}/${p.satuan}`,
      satuan: p.satuan,
      harga_jual: p.harga_jual,
      aktif: true,
    }));
    const known = new Set(list.map((o) => o.produk_id.toLowerCase()));
    const items = initial ? initial.items : [];
    for (const item of items) {
      if (known.has(item.produk_id.toLowerCase())) continue;
      known.add(item.produk_id.toLowerCase());
      list.push({
        produk_id: item.produk_id,
        label: `${item.nama_produk} (nonaktif)`,
        satuan: item.satuan,
        harga_jual: 'harga_satuan' in item ? item.harga_satuan : 0,
        aktif: false,
      });
    }
    return list;
  }, [products.data, initial]);

  const optionById = useMemo(() => new Map(options.map((o) => [o.produk_id.toLowerCase(), o])), [options]);

  /** Harga satuan baris (penjualan): snapshot bila baris lama dengan produk sama, selain itu harga berlaku. */
  const hargaBaris = (row: Row): number | null => {
    if (kind === 'supply') {
      const n = toNumber(row.harga_beli);
      return Number.isFinite(n) && n > 0 ? n : null;
    }
    if (!row.produk_id) return null;
    if (row.detail_id && row.original_produk_id?.toLowerCase() === row.produk_id.toLowerCase()) {
      return row.original_harga ?? null;
    }
    const option = optionById.get(row.produk_id.toLowerCase());
    return option?.aktif ? option.harga_jual : null;
  };

  const subtotal = (row: Row): number | null => {
    const harga = hargaBaris(row);
    const jumlah = toNumber(row.jumlah);
    if (harga === null || !Number.isInteger(jumlah) || jumlah <= 0) return null;
    return Math.round(harga * 100 * jumlah) / 100;
  };

  const total = rows.reduce((sum, row) => sum + (subtotal(row) ?? 0), 0);

  /** Hapus pesan error sebuah kolom begitu pengguna mengubahnya. */
  const clearError = (field: string) =>
    setErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });

  const updateRow = (key: number, patch: Partial<Row>) => {
    const index = rows.findIndex((row) => row.key === key);
    if (patch.produk_id !== undefined) clearError(`items.${index}.produk_id`);
    if (patch.jumlah !== undefined) clearError(`items.${index}.jumlah`);
    if (patch.harga_beli !== undefined) clearError(`items.${index}.harga_beli_satuan`);
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const removeRow = (key: number) => setRows((current) => current.filter((row) => row.key !== key));

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    const nomorError = checkText(nomor, text.nomorLabel, 50);
    if (nomorError) next[text.nomorField] = nomorError;
    if (!tanggal) next.tanggal = required('Tanggal');
    const pihakError = checkText(pihak, text.pihakLabel, 150);
    if (pihakError) next[text.pihakField] = pihakError;
    if (kind === 'penjualan' && !kedudukan) next.kedudukan_konsumen = required('Kedudukan Konsumen');
    if (rows.length === 0) next.items = 'Tambahkan minimal satu produk.';

    rows.forEach((row, i) => {
      if (!row.produk_id) {
        next[`items.${i}.produk_id`] = 'Pilih produk terlebih dahulu.';
      } else {
        const option = optionById.get(row.produk_id.toLowerCase());
        const keepsOld = row.detail_id && row.original_produk_id?.toLowerCase() === row.produk_id.toLowerCase();
        if (!option?.aktif && !keepsOld) next[`items.${i}.produk_id`] = 'Produk ini sudah tidak tersedia. Pilih produk lain.';
      }
      const jumlahError = checkPositive(row.jumlah, 'Jumlah', true);
      if (jumlahError) next[`items.${i}.jumlah`] = jumlahError;
      if (kind === 'supply') {
        const hargaError = checkPositive(row.harga_beli, 'Harga Beli');
        if (hargaError) next[`items.${i}.harga_beli_satuan`] = hargaError;
      }
    });
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      show({ type: 'error', message: 'Periksa kembali isian yang ditandai.' });
      return;
    }

    setSaving(true);
    try {
      let savedId: string;
      if (kind === 'penjualan') {
        const payload = {
          no_transaksi: nomor.trim(),
          tanggal,
          nama_konsumen: pihak.trim(),
          kedudukan_konsumen: kedudukan as Kedudukan,
          items: rows.map((row) => ({
            ...(isEdit && row.detail_id ? { detail_id: row.detail_id } : {}),
            produk_id: row.produk_id,
            jumlah: toNumber(row.jumlah),
          })),
        };
        const res = editId ? await updateSale(editId, payload) : await createSale(payload);
        savedId = res.data.transaksi_id;
        show({ type: 'success', message: res.message });
      } else {
        const payload = {
          no_supply: nomor.trim(),
          tanggal,
          nama_supplier: pihak.trim(),
          items: rows.map((row) => ({
            ...(isEdit && row.detail_id ? { detail_id: row.detail_id } : {}),
            produk_id: row.produk_id,
            jumlah: toNumber(row.jumlah),
            harga_beli_satuan: toNumber(row.harga_beli),
          })),
        };
        const res = editId ? await updateSupply(editId, payload) : await createSupply(payload);
        savedId = res.data.supply_id;
        show({ type: 'success', message: res.message });
      }
      // Alur FSD 3.3: setelah simpan -> riwayat (dengan panel detail data yang baru disimpan).
      navigate(`${text.riwayat}/${savedId}`);
    } catch (error) {
      setErrors(getFieldErrors(error));
      show({ type: 'error', message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={isEdit ? text.titleKoreksi : text.title}
        subtitle={
          isEdit
            ? 'Total akan menyesuaikan secara otomatis. Harga barang yang sudah tercatat tidak ikut berubah.'
            : text.subtitle
        }
      />

      <form onSubmit={handleSubmit} noValidate className={`${cardBase} px-5 py-6 sm:px-8 sm:py-7`}>
        <div className={`grid gap-x-7 gap-y-5 md:grid-cols-3`}>
          <FormField id={text.nomorField} label={text.nomorLabel} error={errors[text.nomorField]} required>
            <input
              {...fieldA11y(text.nomorField, errors[text.nomorField])}
              className={inputClass(Boolean(errors[text.nomorField]))}
              placeholder={`Masukkan ${text.nomorLabel.toLowerCase()}`}
              maxLength={50}
              value={nomor}
              onChange={(e) => {
                setNomor(e.target.value);
                clearError(text.nomorField);
              }}
            />
          </FormField>
          <FormField id="tanggal" label="Tanggal" error={errors.tanggal} required>
            <input
              {...fieldA11y('tanggal', errors.tanggal)}
              type="date"
              className={inputClass(Boolean(errors.tanggal))}
              value={tanggal}
              onChange={(e) => {
                setTanggal(e.target.value);
                clearError('tanggal');
              }}
            />
          </FormField>
          <FormField id={text.pihakField} label={text.pihakLabel} error={errors[text.pihakField]} required>
            <input
              {...fieldA11y(text.pihakField, errors[text.pihakField])}
              className={inputClass(Boolean(errors[text.pihakField]))}
              maxLength={150}
              value={pihak}
              onChange={(e) => {
                setPihak(e.target.value);
                clearError(text.pihakField);
              }}
            />
          </FormField>
          {kind === 'penjualan' ? (
            <FormField id="kedudukan_konsumen" label="Kedudukan" error={errors.kedudukan_konsumen} required>
              <select
                {...fieldA11y('kedudukan_konsumen', errors.kedudukan_konsumen)}
                className={inputClass(Boolean(errors.kedudukan_konsumen))}
                value={kedudukan}
                onChange={(e) => setKedudukan(e.target.value as Kedudukan)}
              >
                <option value="PERORANGAN">Perorangan</option>
                <option value="KELOMPOK">Kelompok</option>
              </select>
            </FormField>
          ) : null}
        </div>

        {/* Tabel item */}
        <div className="mt-7">
          {products.error ? (
            <ErrorState error={products.error} onRetry={products.reload} />
          ) : products.isLoading ? (
            <LoadingState label="Memuat daftar produk…" />
          ) : (
<<<<<<< HEAD
            <div className="relative overflow-x-auto rounded-xl border border-border">
=======
            <div className="relative overflow-x-auto rounded-control border border-border">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th className={`${thBase} w-[42%]`}>Produk</th>
                    <th className={`${thBase} w-32`}>Jumlah</th>
                    <th className={thBase}>{kind === 'penjualan' ? 'Harga satuan' : 'Harga beli'}</th>
                    <th className={`${thBase} text-right`}>Subtotal</th>
                    <th className={`${thBase} w-12`}>
                      <span className="sr-only">Hapus baris</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => {
                    const produkErr = errors[`items.${i}.produk_id`];
                    const jumlahErr = errors[`items.${i}.jumlah`];
                    const hargaErr = errors[`items.${i}.harga_beli_satuan`];
                    const harga = hargaBaris(row);
                    const sub = subtotal(row);
                    const snapshot =
                      kind === 'penjualan' &&
                      row.detail_id &&
                      row.original_produk_id?.toLowerCase() === row.produk_id.toLowerCase();
                    return (
                      <tr key={row.key} className="align-top">
<<<<<<< HEAD
                        <td className="border-t border-line px-4 py-3">
=======
                        <td className="border-t border-border px-3 py-2.5">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                          <select
                            {...fieldA11y(`items.${i}.produk_id`, produkErr)}
                            aria-label={`Produk baris ${i + 1}`}
                            className={inputClass(Boolean(produkErr))}
                            value={row.produk_id}
                            onChange={(e) => updateRow(row.key, { produk_id: e.target.value })}
                          >
                            <option value="">Pilih produk</option>
                            {options.map((o) => (
                              <option key={o.produk_id} value={o.produk_id} disabled={!o.aktif && o.produk_id !== row.original_produk_id}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                          {produkErr ? (
                            <p id={`items.${i}.produk_id-error`} className="mt-1 text-xs font-bold text-danger">
                              {produkErr}
                            </p>
                          ) : null}
                        </td>
<<<<<<< HEAD
                        <td className="border-t border-line px-4 py-3">
                          <input
                            {...fieldA11y(`items.${i}.jumlah`, jumlahErr)}
                            aria-label={`Jumlah baris ${i + 1}`}
                            className={`${inputClass(Boolean(jumlahErr))} font-bold tabular`}
=======
                        <td className="border-t border-border px-3 py-2.5">
                          <input
                            {...fieldA11y(`items.${i}.jumlah`, jumlahErr)}
                            aria-label={`Jumlah baris ${i + 1}`}
                            className={`${inputClass(Boolean(jumlahErr))} tabular`}
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                            inputMode="numeric"
                            value={row.jumlah}
                            onChange={(e) => updateRow(row.key, { jumlah: e.target.value })}
                          />
                          {jumlahErr ? (
                            <p id={`items.${i}.jumlah-error`} className="mt-1 text-xs font-bold text-danger">
                              {jumlahErr}
                            </p>
                          ) : null}
                        </td>
<<<<<<< HEAD
                        <td className="border-t border-line px-4 py-3">
                          {kind === 'penjualan' ? (
                            <div className="flex h-11 flex-col justify-center">
                              <span className="font-bold tabular">{harga === null ? 'Rp 0' : formatRupiah(harga)}</span>
                              {snapshot ? (
                                <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-primary">
                                  <Icon name="lock" size={11} />
                                  harga saat dicatat
                                </span>
                              ) : null}
=======
                        <td className="border-t border-border px-3 py-2.5">
                          {kind === 'penjualan' ? (
                            <div className="flex h-11 flex-col justify-center">
                              <span className="tabular">{harga === null ? 'Rp 0' : formatRupiah(harga)}</span>
                              {snapshot ? <span className="text-xs text-text-muted">harga saat dicatat</span> : null}
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                            </div>
                          ) : (
                            <>
                              <div className="relative">
<<<<<<< HEAD
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-bold text-text-muted">
=======
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-text-muted">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                                  Rp
                                </span>
                                <input
                                  {...fieldA11y(`items.${i}.harga_beli_satuan`, hargaErr)}
                                  aria-label={`Harga beli baris ${i + 1}`}
<<<<<<< HEAD
                                  className={`${inputClass(Boolean(hargaErr))} pl-9 font-bold tabular`}
=======
                                  className={`${inputClass(Boolean(hargaErr))} pl-9 tabular`}
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                                  inputMode="decimal"
                                  value={row.harga_beli}
                                  onChange={(e) => updateRow(row.key, { harga_beli: e.target.value })}
                                />
                              </div>
                              {hargaErr ? (
                                <p id={`items.${i}.harga_beli_satuan-error`} className="mt-1 text-xs font-bold text-danger">
                                  {hargaErr}
                                </p>
                              ) : null}
                            </>
                          )}
                        </td>
<<<<<<< HEAD
                        <td className="border-t border-line px-4 py-3 text-right">
                          <span className="flex h-11 items-center justify-end font-black tabular">
                            {sub === null ? 'Rp 0' : formatRupiah(sub)}
                          </span>
                        </td>
                        <td className="border-t border-line px-3 py-3">
=======
                        <td className="border-t border-border px-3 py-2.5 text-right">
                          <span className="flex h-11 items-center justify-end tabular">
                            {sub === null ? 'Rp 0' : formatRupiah(sub)}
                          </span>
                        </td>
                        <td className="border-t border-border px-2 py-2.5">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                          <button
                            type="button"
                            onClick={() => removeRow(row.key)}
                            disabled={rows.length === 1}
<<<<<<< HEAD
                            className="mt-1 flex h-9 w-9 items-center justify-center rounded-lg border border-danger/25 bg-danger-bg/50 text-danger transition hover:border-danger/50 hover:bg-danger-bg disabled:pointer-events-none disabled:opacity-30"
                            aria-label={`Hapus baris ${i + 1}`}
                          >
                            <Icon name="trash" size={16} />
=======
                            className="flex h-11 w-9 items-center justify-center rounded-control text-text-muted transition hover:bg-danger-bg hover:text-danger disabled:pointer-events-none disabled:opacity-30"
                            aria-label={`Hapus baris ${i + 1}`}
                          >
                            <Icon name="trash" size={17} />
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {errors.items ? <p className="mt-2 text-xs font-bold text-danger">{errors.items}</p> : null}

<<<<<<< HEAD
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
=======
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            <button type="button" className={`${buttonSecondary} sm:min-w-48`} onClick={() => setRows((r) => [...r, newRow()])}>
              <Icon name="plus" size={16} />
              Tambah baris
            </button>
<<<<<<< HEAD
            <p className="flex items-center justify-between gap-5 rounded-xl border border-primary/15 bg-primary-soft/80 px-6 py-3.5 sm:min-w-[19rem]">
              <span className="text-sm font-bold text-text-muted">Total:</span>
              <span className="text-2xl font-black text-primary-dark tabular sm:text-[1.65rem]">
                {total > 0 ? formatRupiah(total) : 'Rp 0'}
              </span>
=======
            <p className="text-xl font-black text-text sm:text-2xl">
              Total: <span className="tabular">{total > 0 ? formatRupiah(total) : 'Rp 0'}</span>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            </p>
          </div>
        </div>

<<<<<<< HEAD
        <NoteBox className="mt-6">{text.validasi}</NoteBox>
=======
        <p className={`${noteBox} mt-6`}>{text.validasi}</p>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="submit" className={`${buttonPrimary} sm:min-w-60`} disabled={saving || products.isLoading}>
            {saving ? <Spinner size={16} /> : null}
            {isEdit ? 'Simpan koreksi' : text.simpan}
          </button>
          {isEdit ? (
            <button
              type="button"
              className={`${buttonSecondary} sm:min-w-48`}
              onClick={() => navigate(`${text.riwayat}/${editId}`)}
              disabled={saving}
            >
              Batal
            </button>
          ) : (
            <button
              type="button"
              className={`${buttonSecondary} sm:min-w-60`}
              onClick={() => navigate(text.riwayat)}
              disabled={saving}
              title="Pilih catatan di Riwayat, lalu tekan Koreksi"
            >
              <Icon name="pencil" size={15} />
              {text.koreksi}
            </button>
          )}
        </div>
        {!isEdit ? (
          <p className="mt-3 text-xs text-text-muted">
            Ingin memperbaiki catatan lama? Buka menu Riwayat, pilih catatannya, lalu tekan Koreksi.
          </p>
        ) : null}
      </form>
    </>
  );
}

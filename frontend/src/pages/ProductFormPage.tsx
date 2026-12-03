import { useMemo, useState, type FormEvent } from 'react';
import { StatusBadge } from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField, { fieldA11y } from '../components/FormField';
import { Spinner } from '../components/Icon';
<<<<<<< HEAD
import NoteBox from '../components/NoteBox';
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
import PageHeader from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StatePanel';
import { useToast } from '../context/toastContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { createProduct, listAllProducts, listCategories, setProductStatus, updateProduct } from '../lib/api';
import { getErrorMessage, getFieldErrors } from '../lib/errors';
import { formatRupiah } from '../lib/format';
import { navigate } from '../lib/router';
<<<<<<< HEAD
import { buttonPrimary, buttonSecondary, cardBase, inputClass } from '../lib/styles';
=======
import { buttonPrimary, buttonSecondary, cardBase, inputClass, noteBox } from '../lib/styles';
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
import { checkPositive, checkText, compact, toNumber, type FormErrors } from '../lib/validation';
import type { Product, ProductInput, StatusAktif } from '../types';

type Aksi = 'tambah' | 'ubah' | 'status';
type Field = 'nama_produk' | 'kategori' | 'satuan' | 'harga_jual' | 'status';

interface FormState {
  nama_produk: string;
  kategori: string;
  satuan: string;
  harga_jual: string;
  status: StatusAktif;
}

const emptyForm: FormState = { nama_produk: '', kategori: '', satuan: '', harga_jual: '', status: 'AKTIF' };

const fromProduct = (p: Product): FormState => ({
  nama_produk: p.nama_produk,
  kategori: p.kategori,
  satuan: p.satuan,
  harga_jual: String(p.harga_jual),
  status: p.status,
});

const fetchAllProducts = () => listAllProducts().then((data) => ({ data, meta: null, message: 'OK' }));

const aksiOptions: { value: Aksi; label: string }[] = [
  { value: 'tambah', label: 'Tambah' },
  { value: 'ubah', label: 'Ubah' },
  { value: 'status', label: 'Nonaktifkan' },
];

/** SCR-04 Kelola Data Produk: tambah, ubah, nonaktifkan / aktifkan kembali (FSD-2.4, 2.18). */
export default function ProductFormPage({ productId }: { productId?: string }) {
  const [aksi, setAksi] = useState<Aksi>(productId ? 'ubah' : 'tambah');
  const [selectedId, setSelectedId] = useState(productId ?? '');

  const categories = useApiQuery(listCategories, null);
  const products = useApiQuery(fetchAllProducts, null, aksi !== 'tambah');
  const selected = useMemo(
    () => products.data?.find((p) => p.produk_id.toLowerCase() === selectedId.toLowerCase()) ?? null,
    [products.data, selectedId],
  );
  const needsProduct = aksi !== 'tambah';

  const changeAksi = (next: Aksi) => {
    setAksi(next);
    if (next === 'tambah') {
      setSelectedId('');
      navigate('/produk/tambah', { replace: true, keepScroll: true, silent: true });
    }
  };

  const pickProduct = (id: string) => {
    setSelectedId(id);
    navigate(id ? `/produk/${id}/ubah` : '/produk/tambah', { replace: true, keepScroll: true, silent: true });
  };

  return (
    <>
      <PageHeader title="Kelola Data Produk" subtitle="Tambah, ubah, atau nonaktifkan produk" />

      <div className={`${cardBase} px-6 py-7 sm:px-8`}>
        <fieldset>
          <legend className="mb-2 text-sm font-bold text-text">Aksi</legend>
<<<<<<< HEAD
          <div
            className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-primary-soft/70 p-1.5"
            role="radiogroup"
            aria-label="Aksi"
          >
=======
          <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Aksi">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            {aksiOptions.map((option) => {
              const active = aksi === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => changeAksi(option.value)}
<<<<<<< HEAD
                  className={`h-10 min-w-28 rounded-lg px-6 text-sm font-bold transition sm:min-w-36 ${
                    active
                      ? 'bg-primary bg-button-gradient text-white shadow-button'
                      : 'text-text-muted hover:bg-white/80 hover:text-text'
=======
                  className={`h-12 min-w-36 rounded-control border px-6 text-sm font-bold transition sm:min-w-56 ${
                    active ? 'border-primary bg-primary text-white' : 'border-input bg-surface text-text hover:bg-surface-muted'
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {needsProduct ? (
<<<<<<< HEAD
          <div className="mt-6 max-w-xl">
=======
          <div className="mt-7 max-w-xl">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            {products.error ? (
              <ErrorState error={products.error} onRetry={products.reload} />
            ) : products.isLoading ? (
              <LoadingState label="Memuat daftar produk…" />
            ) : (
              <FormField id="produk" label="Pilih produk" required>
                <select
                  id="produk"
<<<<<<< HEAD
                  className={`${inputClass(false)} font-bold ${selected ? 'border-primary/60' : ''}`}
=======
                  className={inputClass(false)}
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                  value={selected?.produk_id ?? ''}
                  onChange={(e) => pickProduct(e.target.value)}
                >
                  <option value="">Pilih produk</option>
                  {(products.data ?? []).map((p) => (
                    <option key={p.produk_id} value={p.produk_id}>
                      {p.nama_produk}
                      {p.status === 'NONAKTIF' ? ' (nonaktif)' : ''}
                    </option>
                  ))}
                </select>
              </FormField>
            )}
            {productId && products.data && !selected ? (
              <p className="mt-2 text-sm font-bold text-danger">Produk tidak ditemukan.</p>
            ) : null}
          </div>
        ) : null}
<<<<<<< HEAD
        {needsProduct ? <hr className="mt-6 border-border" /> : null}
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de

        <ProductEditor
          key={`${aksi}:${selected?.produk_id ?? ''}`}
          aksi={aksi}
          selected={selected}
          categories={categories.data ?? []}
        />
      </div>
    </>
  );
}

interface EditorProps {
  aksi: Aksi;
  selected: Product | null;
  categories: string[];
}

/** Isian form. Diberi `key` per aksi + produk, sehingga terisi ulang saat pilihan berubah. */
function ProductEditor({ aksi, selected, categories }: EditorProps) {
  const { show } = useToast();
  const [form, setForm] = useState<FormState>(() => (aksi !== 'tambah' && selected ? fromProduct(selected) : emptyForm));
  const [errors, setErrors] = useState<FormErrors<Field>>({});
  const [saving, setSaving] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);
  const needsProduct = aksi !== 'tambah';

  const set = (key: keyof FormState) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const validate = (): FormErrors<Field> =>
    compact({
      nama_produk: checkText(form.nama_produk, 'Nama Produk', 150),
      kategori: checkText(form.kategori, 'Kategori', 50),
      satuan: checkText(form.satuan, 'Satuan', 30),
      harga_jual: checkPositive(form.harga_jual, 'Harga'),
    });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (aksi === 'status') {
      if (selected) setConfirmStatus(true);
      return;
    }

    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload: ProductInput = {
      nama_produk: form.nama_produk.trim(),
      kategori: form.kategori.trim(),
      satuan: form.satuan.trim(),
      harga_jual: toNumber(form.harga_jual),
      status: form.status,
    };

    setSaving(true);
    try {
      if (aksi === 'tambah') {
        const res = await createProduct(payload);
        show({ type: 'success', message: res.message || 'Produk berhasil ditambahkan.' });
      } else if (selected) {
        const changes: Partial<Omit<ProductInput, 'status'>> = {};
        if (payload.nama_produk !== selected.nama_produk) changes.nama_produk = payload.nama_produk;
        if (payload.kategori !== selected.kategori) changes.kategori = payload.kategori;
        if (payload.satuan !== selected.satuan) changes.satuan = payload.satuan;
        if (payload.harga_jual !== selected.harga_jual) changes.harga_jual = payload.harga_jual;
        const statusChanged = payload.status !== selected.status;

        if (Object.keys(changes).length === 0 && !statusChanged) {
          show({ type: 'error', message: 'Tidak ada data yang diubah.' });
          return;
        }
        if (Object.keys(changes).length > 0) await updateProduct(selected.produk_id, changes);
        if (statusChanged) await setProductStatus(selected.produk_id, payload.status);
        show({
          type: 'success',
          message:
            changes.harga_jual !== undefined
              ? 'Perubahan produk berhasil disimpan. Riwayat perubahan harga dapat dilihat di menu Histori Harga.'
              : 'Perubahan produk berhasil disimpan.',
        });
      }
      navigate('/produk');
    } catch (error) {
      setErrors(getFieldErrors(error));
      show({ type: 'error', message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async () => {
    if (!selected) return;
    const target: StatusAktif = selected.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF';
    setSaving(true);
    try {
      await setProductStatus(selected.produk_id, target);
      show({
        type: 'success',
        message: target === 'NONAKTIF' ? 'Produk dinonaktifkan.' : 'Produk diaktifkan kembali.',
      });
      setConfirmStatus(false);
      navigate('/produk');
    } catch (error) {
      show({ type: 'error', message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  const readOnly = aksi === 'status';

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mt-7 grid gap-x-8 gap-y-6 md:grid-cols-2">
          <FormField id="nama_produk" label="Nama produk" error={errors.nama_produk} required={!readOnly}>
            <input
              {...fieldA11y('nama_produk', errors.nama_produk)}
              className={inputClass(Boolean(errors.nama_produk))}
              maxLength={150}
              value={form.nama_produk}
              onChange={(e) => set('nama_produk')(e.target.value)}
              disabled={readOnly || (needsProduct && !selected)}
            />
          </FormField>
          <FormField id="kategori" label="Kategori" error={errors.kategori} required={!readOnly}>
            <input
              {...fieldA11y('kategori', errors.kategori)}
              className={inputClass(Boolean(errors.kategori))}
              list="daftar-kategori"
              placeholder="Pilih atau ketik kategori"
              maxLength={50}
              value={form.kategori}
              onChange={(e) => set('kategori')(e.target.value)}
              disabled={readOnly || (needsProduct && !selected)}
            />
            <datalist id="daftar-kategori">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </FormField>
          <FormField id="satuan" label="Satuan" error={errors.satuan} required={!readOnly}>
            <input
              {...fieldA11y('satuan', errors.satuan)}
              className={inputClass(Boolean(errors.satuan))}
              placeholder="Contoh: pcs, box"
              maxLength={30}
              value={form.satuan}
              onChange={(e) => set('satuan')(e.target.value)}
              disabled={readOnly || (needsProduct && !selected)}
            />
          </FormField>
          <FormField id="harga_jual" label="Harga jual" error={errors.harga_jual} required={!readOnly} hint="Masukkan harga yang sudah termasuk pajak">
            <div className="relative">
<<<<<<< HEAD
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-bold text-text-muted">Rp</span>
              <input
                {...fieldA11y('harga_jual', errors.harga_jual, 'Masukkan harga yang sudah termasuk pajak')}
                className={`${inputClass(Boolean(errors.harga_jual))} pl-10 font-bold tabular`}
=======
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-text-muted">Rp</span>
              <input
                {...fieldA11y('harga_jual', errors.harga_jual, 'Masukkan harga yang sudah termasuk pajak')}
                className={`${inputClass(Boolean(errors.harga_jual))} pl-10 tabular`}
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                inputMode="decimal"
                value={form.harga_jual}
                onChange={(e) => set('harga_jual')(e.target.value)}
                disabled={readOnly || (needsProduct && !selected)}
              />
            </div>
          </FormField>
          <FormField id="status" label="Status" error={errors.status}>
            {readOnly ? (
              <div className="flex h-11 items-center">{selected ? <StatusBadge status={selected.status} /> : '-'}</div>
            ) : (
              <select
                {...fieldA11y('status', errors.status)}
                className={inputClass(Boolean(errors.status))}
                value={form.status}
                onChange={(e) => set('status')(e.target.value)}
                disabled={needsProduct && !selected}
              >
                <option value="AKTIF">Aktif</option>
                <option value="NONAKTIF">Nonaktif</option>
              </select>
            )}
          </FormField>
<<<<<<< HEAD
          <NoteBox className="self-end">
            Setiap perubahan harga dapat dilihat kembali di menu Histori Harga. Produk yang dinonaktifkan tetap tersimpan, tetapi tidak dapat dipilih saat mencatat penjualan atau supply.
          </NoteBox>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button type="submit" className={`${buttonPrimary} sm:min-w-48`} disabled={saving || (needsProduct && !selected)}>
=======
          <p className={`${noteBox} self-end leading-relaxed`}>
            Setiap perubahan harga dapat dilihat kembali di menu Histori Harga. Produk yang dinonaktifkan tetap tersimpan, tetapi tidak dapat dipilih saat mencatat penjualan atau supply.
          </p>
        </div>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <button type="submit" className={`${buttonPrimary} sm:min-w-56`} disabled={saving || (needsProduct && !selected)}>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            {saving ? <Spinner size={16} /> : null}
            {aksi === 'status'
              ? selected?.status === 'NONAKTIF'
                ? 'Aktifkan kembali'
                : 'Nonaktifkan'
              : 'Simpan'}
          </button>
<<<<<<< HEAD
          <button type="button" className={`${buttonSecondary} sm:min-w-36`} onClick={() => navigate('/produk')} disabled={saving}>
=======
          <button type="button" className={`${buttonSecondary} sm:min-w-48`} onClick={() => navigate('/produk')} disabled={saving}>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
            Batal
          </button>
        </div>
      </form>

      {confirmStatus && selected ? (
        <ConfirmDialog
          title={selected.status === 'AKTIF' ? 'Nonaktifkan produk?' : 'Aktifkan kembali produk?'}
          message={
            selected.status === 'AKTIF'
              ? `"${selected.nama_produk}" (${formatRupiah(selected.harga_jual)}) tidak dapat dipilih lagi saat mencatat penjualan atau supply, tetapi tetap muncul di riwayat. Data produk tidak dihapus.`
              : `"${selected.nama_produk}" dapat dipilih kembali saat mencatat penjualan atau supply.`
          }
          confirmLabel={selected.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan kembali'}
          tone={selected.status === 'AKTIF' ? 'danger' : 'primary'}
          busy={saving}
          onConfirm={toggleStatus}
          onCancel={() => setConfirmStatus(false)}
        />
      ) : null}
    </>
  );
}

import { useState, type FormEvent } from 'react';
<<<<<<< HEAD
import { CategoryBadge, StatusBadge } from '../components/Badge';
=======
import { StatusBadge } from '../components/Badge';
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
import FormField from '../components/FormField';
import Icon from '../components/Icon';
import Link from '../components/Link';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { EmptyState, ErrorState, LoadingState } from '../components/StatePanel';
import { useAuth } from '../context/authContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { listCategories, listProducts } from '../lib/api';
import { formatRupiah } from '../lib/format';
import { canManageData } from '../lib/permissions';
import {
  buttonGhost,
  buttonPrimary,
  buttonSecondary,
<<<<<<< HEAD
  filterCard,
=======
  cardBase,
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
  inputClass,
  tableBase,
  tableWrap,
  tdBase,
  thBase,
} from '../lib/styles';
import type { ProductQuery } from '../types';

/** SCR-03 Daftar Produk (FSD-2.5, 2.6). Tanpa tombol hapus. */
export default function ProductListPage() {
  const { user } = useAuth();
  const canManage = canManageData(user);

  const [q, setQ] = useState('');
  const [kategori, setKategori] = useState('');
  const [query, setQuery] = useState<ProductQuery>({ page: 1, per_page: 15 });

  const categories = useApiQuery(listCategories, null);
  const products = useApiQuery(listProducts, query);

  // Pencarian langsung: kata kunci menunggu pengguna berhenti mengetik, pilihan kategori langsung berlaku.
  const search = useDebouncedCallback((text: string) =>
    setQuery((c) => ({ ...c, q: text.trim() || undefined, page: 1 })),
  );

  const changeQ = (text: string) => {
    setQ(text);
    search.run(text);
  };

  const changeKategori = (value: string) => {
    setKategori(value);
    setQuery((c) => ({ ...c, kategori: value || undefined, page: 1 }));
  };

  // Enter: tampilkan hasil sekarang juga, tanpa menunggu jeda.
  const submitNow = (event: FormEvent) => {
    event.preventDefault();
    search.cancel();
    setQuery((c) => ({ ...c, q: q.trim() || undefined, page: 1 }));
  };

  const reset = () => {
    search.cancel();
    setQ('');
    setKategori('');
    setQuery({ page: 1, per_page: 15 });
  };

  const filtered = Boolean(query.q || query.kategori);

  return (
    <>
      <PageHeader
        title="Daftar Produk"
        subtitle="Cari produk berdasarkan nama atau kategori"
        actions={
          canManage ? (
            <Link to="/produk/tambah" className={buttonPrimary}>
              <Icon name="plus" size={17} />
              Tambah produk
            </Link>
          ) : null
        }
      />

<<<<<<< HEAD
      <form onSubmit={submitNow} className={`${filterCard} md:grid-cols-[1.4fr_1fr_auto] md:items-end`}>
        <FormField id="q" label="Kata kunci">
          <div className="relative">
            <Icon
              name="search"
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-muted"
            />
            <input
              id="q"
              className={`${inputClass(false)} pl-10`}
              placeholder="Ketik nama produk…"
              maxLength={100}
              autoComplete="off"
              value={q}
              onChange={(e) => changeQ(e.target.value)}
            />
          </div>
=======
      <form onSubmit={submitNow} className={`${cardBase} mb-7 grid gap-5 px-6 py-6 md:grid-cols-[1.4fr_1fr_auto] md:items-end`}>
        <FormField id="q" label="Kata kunci">
          <input
            id="q"
            className={inputClass(false)}
            placeholder="Ketik nama produk…"
            maxLength={100}
            autoComplete="off"
            value={q}
            onChange={(e) => changeQ(e.target.value)}
          />
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
        </FormField>
        <FormField id="kategori" label="Kategori">
          <select id="kategori" className={inputClass(false)} value={kategori} onChange={(e) => changeKategori(e.target.value)}>
            <option value="">Semua kategori</option>
            {(categories.data ?? []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </FormField>
        <button type="button" className={`${buttonSecondary} md:w-48`} onClick={reset} disabled={!q && !kategori && !filtered}>
          Hapus filter
        </button>
      </form>

      {products.error ? (
        <ErrorState error={products.error} onRetry={products.reload} />
      ) : products.isLoading && !products.data ? (
        <LoadingState />
      ) : products.data && products.data.length === 0 ? (
        <EmptyState message={filtered ? 'Produk tidak ditemukan.' : 'Belum ada produk.'} />
      ) : products.data ? (
        <>
          <div className={`${tableWrap} ${products.isLoading ? 'opacity-60' : ''}`} aria-busy={products.isLoading}>
            <table className={tableBase}>
              <thead>
                <tr>
                  <th className={thBase}>Nama</th>
                  <th className={thBase}>Kategori</th>
                  <th className={thBase}>Satuan</th>
                  <th className={`${thBase} text-right`}>Harga jual</th>
                  <th className={thBase}>Status</th>
                  {canManage ? <th className={`${thBase} w-24`}>Aksi</th> : null}
                </tr>
              </thead>
              <tbody>
                {products.data.map((p) => (
<<<<<<< HEAD
                  <tr
                    key={p.produk_id}
                    className={p.status === 'NONAKTIF' ? 'bg-primary-softer/70 text-text-muted' : 'transition hover:bg-primary-softer/50'}
                  >
                    <td className={`${tdBase} font-bold ${p.status === 'NONAKTIF' ? 'text-text-muted' : 'text-text'}`}>
                      {p.nama_produk}
                    </td>
                    <td className={tdBase}>
                      <CategoryBadge label={p.kategori} />
                    </td>
                    <td className={tdBase}>{p.satuan}</td>
                    <td className={`${tdBase} tabular text-right font-bold ${p.status === 'NONAKTIF' ? '' : 'text-text'}`}>
                      {formatRupiah(p.harga_jual)}
                    </td>
=======
                  <tr key={p.produk_id} className={p.status === 'NONAKTIF' ? 'text-text-muted' : undefined}>
                    <td className={`${tdBase} font-bold text-text`}>{p.nama_produk}</td>
                    <td className={tdBase}>{p.kategori}</td>
                    <td className={tdBase}>{p.satuan}</td>
                    <td className={`${tdBase} tabular text-right`}>{formatRupiah(p.harga_jual)}</td>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
                    <td className={tdBase}>
                      <StatusBadge status={p.status} />
                    </td>
                    {canManage ? (
                      <td className={tdBase}>
                        <Link to={`/produk/${p.produk_id}/ubah`} className={buttonGhost}>
                          <Icon name="pencil" size={14} />
                          Ubah
                        </Link>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {products.meta ? (
            <Pagination meta={products.meta} onChange={(page) => setQuery((current) => ({ ...current, page }))} />
          ) : null}
        </>
      ) : null}
    </>
  );
}

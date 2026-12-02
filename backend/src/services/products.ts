import { withTransaction } from '../config/db';
import * as productsRepo from '../repositories/products';
import { Errors } from '../utils/appError';
import { pageMeta, toJakartaIso, toMoney } from '../utils/format';
import { AuthUser } from '../types';
import {
  CreateProductInput,
  ListPriceHistoriesQuery,
  ListProductsQuery,
  UpdateProductInput,
} from '../schemas/products';

export const toProduct = (p: productsRepo.ProdukRow) => ({
  produk_id: p.produk_id,
  nama_produk: p.nama_produk,
  kategori: p.kategori,
  satuan: p.satuan,
  harga_jual: toMoney(p.harga_jual) as number,
  status: p.status,
  created_at: toJakartaIso(p.created_at),
  updated_at: toJakartaIso(p.updated_at),
});

export const listProducts = async (q: ListProductsQuery) => {
  const { rows, total } = await productsRepo.list({
    q: q.q,
    kategori: q.kategori,
    status: q.status,
    offset: (q.page - 1) * q.per_page,
    limit: q.per_page,
  });
  return { data: rows.map(toProduct), meta: pageMeta(q.page, q.per_page, total) };
};

export const listCategories = () => productsRepo.categories();

export const getProduct = async (id: string) => {
  const p = await productsRepo.findById(id);
  if (!p) throw Errors.notFound();
  return toProduct(p);
};

/** Tambah produk + histori harga awal dalam satu transaksi DB (FSD-2.4, 2.18). */
export const createProduct = async (actor: AuthUser, input: CreateProductInput) => {
  const id = await withTransaction((newRequest) =>
    productsRepo.insertWithHistory(newRequest, input, actor.user_id),
  );
  return getProduct(id);
};

/** Ubah produk. Bila harga berubah, histori harga dicatat di transaksi DB yang sama. */
export const updateProduct = async (actor: AuthUser, id: string, input: UpdateProductInput) => {
  const existing = await productsRepo.findById(id);
  if (!existing) throw Errors.notFound();

  const hargaLama = toMoney(existing.harga_jual) as number;
  const hargaBerubah = input.harga_jual !== undefined && input.harga_jual !== hargaLama;

  await withTransaction(async (newRequest) => {
    await productsRepo.update(newRequest, id, {
      nama_produk: input.nama_produk,
      kategori: input.kategori,
      satuan: input.satuan,
      harga_jual: hargaBerubah ? input.harga_jual : undefined,
    });
    if (hargaBerubah) {
      await productsRepo.insertPriceHistory(newRequest, id, hargaLama, input.harga_jual as number, actor.user_id);
    }
  });
  return getProduct(id);
};

/** Nonaktifkan / aktifkan kembali. Produk tidak pernah dihapus (BR AC-07). */
export const setProductStatus = async (id: string, status: 'AKTIF' | 'NONAKTIF') => {
  const existing = await productsRepo.findById(id);
  if (!existing) throw Errors.notFound();
  await withTransaction((newRequest) => productsRepo.update(newRequest, id, { status }));
  const p = await getProduct(id);
  return { produk_id: p.produk_id, status: p.status, updated_at: p.updated_at };
};

// -------------------------------------------------------------- histori harga
export const listPriceHistories = async (q: ListPriceHistoriesQuery) => {
  const { rows, total } = await productsRepo.listPriceHistories({
    produkId: q.produk_id,
    tanggalAwal: q.tanggal_awal,
    tanggalAkhir: q.tanggal_akhir,
    offset: (q.page - 1) * q.per_page,
    limit: q.per_page,
  });

  let message = 'OK';
  if (rows.length === 0) {
    // ERR-DATA-03 bila memang belum ada histori sama sekali, selain itu ERR-DATA-02.
    message = (await productsRepo.countPriceHistories()) === 0
      ? 'Belum ada perubahan harga.'
      : 'Data tidak ditemukan.';
  }

  return {
    data: rows.map((r) => ({
      riwayat_id: r.riwayat_id,
      produk_id: r.produk_id,
      nama_produk: r.nama_produk,
      harga_lama: toMoney(r.harga_lama),
      harga_baru: toMoney(r.harga_baru) as number,
      waktu_perubahan: toJakartaIso(r.waktu_perubahan),
      diubah_oleh: r.diubah_oleh,
    })),
    meta: pageMeta(q.page, q.per_page, total),
    message,
  };
};

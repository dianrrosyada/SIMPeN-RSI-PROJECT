import * as productsRepo from '../repositories/products';
import { Errors } from '../utils/appError';
import { toMoney } from '../utils/format';

/*
 * Aturan item yang sama untuk transaksi penjualan dan supply:
 * - produk harus terdaftar dan AKTIF (ERR-VAL-04), kecuali item lama yang
 *   dipertahankan saat koreksi (BR-23: harga snapshot tidak berubah);
 * - total dihitung server: Σ jumlah × harga (AC-09).
 */

export interface ExistingDetail {
  detail_id: string;
  produk_id: string;
  harga: number;
}

export interface ItemInput {
  detail_id?: string;
  produk_id: string;
  jumlah: number;
  /** Supply: harga beli dari klien. Penjualan: undefined (pakai harga berlaku). */
  harga?: number;
}

export interface ResolvedItem {
  detail_id?: string;
  produk_id: string;
  jumlah: number;
  harga: number;
}

export const resolveItems = async (
  items: ItemInput[],
  existing: ExistingDetail[] = [],
): Promise<{ items: ResolvedItem[]; total: number }> => {
  const products = await productsRepo.findManyByIds(items.map((i) => i.produk_id));
  const oldById = new Map(existing.map((d) => [d.detail_id.toLowerCase(), d]));
  const usedDetailIds = new Set<string>();
  const badFields: string[] = [];
  const resolved: ResolvedItem[] = [];

  items.forEach((item, index) => {
    const key = item.detail_id?.toLowerCase();
    const old = key ? oldById.get(key) : undefined;
    const keepOld =
      old !== undefined &&
      !usedDetailIds.has(key as string) &&
      old.produk_id.toLowerCase() === item.produk_id.toLowerCase();

    if (keepOld) {
      usedDetailIds.add(key as string);
      resolved.push({
        detail_id: old.detail_id,
        produk_id: old.produk_id,
        jumlah: item.jumlah,
        // Penjualan: harga snapshot lama dipertahankan. Supply: harga beli dari input.
        harga: item.harga ?? old.harga,
      });
      return;
    }

    const product = products.get(item.produk_id.toLowerCase());
    if (!product || product.status !== 'AKTIF') {
      badFields.push(`items.${index}.produk_id`);
      return;
    }
    resolved.push({
      produk_id: product.produk_id,
      jumlah: item.jumlah,
      harga: item.harga ?? (toMoney(product.harga_jual) as number),
    });
  });

  if (badFields.length > 0) throw Errors.productUnavailable(badFields);

  const totalSen = resolved.reduce((sum, i) => sum + Math.round(i.harga * 100) * i.jumlah, 0);
  return { items: resolved, total: totalSen / 100 };
};

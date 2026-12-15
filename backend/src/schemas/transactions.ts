import { z } from 'zod';
import {
  dateField,
  transactionDate,
  correctionDate,
  optionalDate,
  optionalSearch,
  optionalUuid,
  pageFields,
  itemQuantity,
  produkIdField,
  refinePeriod,
  requiredString,
} from './common';

/*
 * Skema transaksi penjualan (sales) dan supply. Keduanya berbentuk
 * header + daftar item, jadi dikumpulkan di satu file.
 */

const itemsArray = <T extends z.ZodTypeAny>(item: T) =>
  z
    .array(item, {
      required_error: 'Minimal satu item produk wajib diisi.',
      invalid_type_error: 'Minimal satu item produk wajib diisi.',
    })
    .min(1, 'Minimal satu item produk wajib diisi.')
    .max(200, 'Maksimal 200 item per data.');

const kedudukan = z.enum(['PERORANGAN', 'KELOMPOK'], {
  errorMap: () => ({ message: 'Kolom Kedudukan Konsumen wajib diisi.' }),
});

// ------------------------------------------------------------------ sales
const saleItem = z.object({
  detail_id: optionalUuid,
  produk_id: produkIdField,
  jumlah: itemQuantity('Jumlah'),
});

// No. transaksi tidak diisi pengguna: dibuat server (TRX-YYYYMMDD-0001, YYYYMMDD = tanggal pencatatan).
export const createSaleSchema = z.object({
  tanggal: transactionDate('Tanggal'),
  nama_konsumen: requiredString('Nama Konsumen', 150),
  kedudukan_konsumen: kedudukan,
  items: itemsArray(saleItem.omit({ detail_id: true })),
});

export const updateSaleSchema = z
  .object({
    tanggal: correctionDate('Tanggal').optional(),
    nama_konsumen: requiredString('Nama Konsumen', 150).optional(),
    kedudukan_konsumen: kedudukan.optional(),
    items: itemsArray(saleItem).optional(),
  })
  .superRefine((d, ctx) => {
    if (Object.values(d).every((v) => v === undefined)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Tidak ada data yang diubah.' });
    }
  });

export const listSalesQuerySchema = z
  .object({
    q: optionalSearch('q'),
    no_transaksi: optionalSearch('no_transaksi', 50),
    nama_konsumen: optionalSearch('nama_konsumen', 150),
    produk: optionalSearch('produk', 150),
    tanggal_awal: optionalDate('Tanggal Awal'),
    tanggal_akhir: optionalDate('Tanggal Akhir'),
    ...pageFields,
  })
  .superRefine(refinePeriod);

// --------------------------------------------------------------- supplies
// Harga beli tidak dikirim: diambil dari harga masuk produk di Daftar Produk.
const supplyItem = z.object({
  detail_id: optionalUuid,
  produk_id: produkIdField,
  jumlah: itemQuantity('Jumlah'),
});

// No. supply dibuat server (SUP-YYYYMMDD-0001, YYYYMMDD = tanggal pencatatan).
export const createSupplySchema = z.object({
  tanggal: transactionDate('Tanggal'),
  nama_supplier: requiredString('Nama Supplier', 150),
  items: itemsArray(supplyItem.omit({ detail_id: true })),
});

export const updateSupplySchema = z
  .object({
    tanggal: correctionDate('Tanggal').optional(),
    nama_supplier: requiredString('Nama Supplier', 150).optional(),
    items: itemsArray(supplyItem).optional(),
  })
  .superRefine((d, ctx) => {
    if (Object.values(d).every((v) => v === undefined)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Tidak ada data yang diubah.' });
    }
  });

export const listSuppliesQuerySchema = z
  .object({
    q: optionalSearch('q'),
    no_supply: optionalSearch('no_supply', 50),
    nama_supplier: optionalSearch('nama_supplier', 150),
    produk: optionalSearch('produk', 150),
    tanggal_awal: optionalDate('Tanggal Awal'),
    tanggal_akhir: optionalDate('Tanggal Akhir'),
    ...pageFields,
  })
  .superRefine(refinePeriod);

// ---------------------------------------------------------------- reports
export const reportQuerySchema = z
  .object({
    tanggal_awal: dateField('Tanggal Awal'),
    tanggal_akhir: dateField('Tanggal Akhir'),
  })
  .superRefine(refinePeriod);

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type UpdateSaleInput = z.infer<typeof updateSaleSchema>;
export type ListSalesQuery = z.infer<typeof listSalesQuerySchema>;
export type CreateSupplyInput = z.infer<typeof createSupplySchema>;
export type UpdateSupplyInput = z.infer<typeof updateSupplySchema>;
export type ListSuppliesQuery = z.infer<typeof listSuppliesQuerySchema>;
export type ReportQuery = z.infer<typeof reportQuerySchema>;

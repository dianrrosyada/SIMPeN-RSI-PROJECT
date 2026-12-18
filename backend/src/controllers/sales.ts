import { Request, Response } from 'express';
import * as salesService from '../services/sales';
import { createSaleSchema, listSalesQuerySchema, updateSaleSchema } from '../schemas/transactions';
import { parse } from '../utils/validate';
import { created, success } from '../utils/response';
import { assertUuid, currentUser } from '../utils/format';
import { catatAudit, kolomDiubah, rupiah } from '../services/auditTrail';
import { deteksiJenis } from '../services/nota';

const LABEL_KOLOM: Record<string, string> = {
  tanggal: 'tanggal',
  nama_konsumen: 'nama konsumen',
  kedudukan_konsumen: 'kedudukan',
  items: 'item barang',
};
import { Errors } from '../utils/appError';

/** POST /sales — SUPERADMIN, KASIR. */
export const createSale = async (req: Request, res: Response): Promise<void> => {
  const input = parse(createSaleSchema, req.body);
  const data = await salesService.createSale(currentUser(res), input);
  await catatAudit(req, res, 'SALE_CREATED', {
    dataId: data.transaksi_id,
    keterangan: `${data.no_transaksi} · ${data.nama_konsumen} · ${rupiah(data.total_harga)}`,
  });
  created(res, data, 'Transaksi berhasil dicatat');
};

/** GET /sales — SUPERADMIN, KASIR. */
export const listSales = async (req: Request, res: Response): Promise<void> => {
  const query = parse(listSalesQuerySchema, req.query);
  const { data, meta } = await salesService.listSales(query);
  success(res, data, data.length === 0 ? 'Data tidak ditemukan.' : 'OK', 200, meta);
};

/** GET /sales/{id} — SUPERADMIN, KASIR. */
export const getSale = async (req: Request, res: Response): Promise<void> => {
  success(res, await salesService.getSale(assertUuid(String(req.params.id))));
};

/** PATCH /sales/{id} — SUPERADMIN, KASIR (koreksi). */
export const updateSale = async (req: Request, res: Response): Promise<void> => {
  const id = assertUuid(String(req.params.id));
  const input = parse(updateSaleSchema, req.body);
  const data = await salesService.updateSale(id, input);
  // Setiap koreksi dicatat di audit_log (siapa, kapan, data mana, kolom apa).
  await catatAudit(req, res, 'SALE_UPDATED', {
    dataId: data.transaksi_id,
    keterangan: `${data.no_transaksi} · ${kolomDiubah(input, LABEL_KOLOM)} · total ${rupiah(data.total_harga)}`,
  });
  success(res, data, 'Koreksi transaksi berhasil disimpan');
};

/** DELETE /sales/{id} — selalu 405 ERR-BIZ-01. */
export const deleteSale = async (_req: Request, _res: Response): Promise<void> => {
  throw Errors.cannotDelete();
};

/** PUT /sales/{id}/nota — unggah nota (JPG, PNG, PDF, maks. 2 MB). Nota yang sudah ada tidak bisa diganti (409), kecuali nota yang ditolak. */
export const uploadNota = async (req: Request, res: Response): Promise<void> => {
  const id = assertUuid(String(req.params.id));
  const file = req.file as Express.Multer.File;
  const data = await salesService.uploadNota(id, { buffer: file.buffer, size: file.size });
  await catatAudit(req, res, 'SALE_NOTA_UPLOADED', {
    dataId: data.transaksi_id,
    keterangan: `${data.no_transaksi} · nota diunggah (${(deteksiJenis(file.buffer) ?? '-').toUpperCase()})`,
  });
  success(res, data, 'Nota berhasil diunggah');
};

/** GET /sales/{id}/nota — tampilkan file nota (butuh login). */
export const getNota = async (req: Request, res: Response): Promise<void> => {
  const nota = await salesService.notaFile(assertUuid(String(req.params.id)));
  res.setHeader('Content-Type', nota.contentType);
  res.setHeader('Content-Disposition', `inline; filename="${nota.downloadName}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(nota.path);
};

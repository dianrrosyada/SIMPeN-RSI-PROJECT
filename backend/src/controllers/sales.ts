import { Request, Response } from 'express';
import * as salesService from '../services/sales';
import { createSaleSchema, listSalesQuerySchema, updateSaleSchema } from '../schemas/transactions';
import { parse } from '../utils/validate';
import { created, success } from '../utils/response';
import { assertUuid, currentUser } from '../utils/format';
import { Errors } from '../utils/appError';

/** POST /sales — SUPERADMIN, ADMIN. */
export const createSale = async (req: Request, res: Response): Promise<void> => {
  const input = parse(createSaleSchema, req.body);
  created(res, await salesService.createSale(currentUser(res), input), 'Transaksi berhasil dicatat');
};

/** GET /sales — semua peran. */
export const listSales = async (req: Request, res: Response): Promise<void> => {
  const query = parse(listSalesQuerySchema, req.query);
  const { data, meta } = await salesService.listSales(query);
  success(res, data, data.length === 0 ? 'Data tidak ditemukan.' : 'OK', 200, meta);
};

/** GET /sales/{id} — semua peran. */
export const getSale = async (req: Request, res: Response): Promise<void> => {
  success(res, await salesService.getSale(assertUuid(String(req.params.id))));
};

/** PATCH /sales/{id} — SUPERADMIN, ADMIN (koreksi). */
export const updateSale = async (req: Request, res: Response): Promise<void> => {
  const id = assertUuid(String(req.params.id));
  const input = parse(updateSaleSchema, req.body);
  success(res, await salesService.updateSale(id, input), 'Koreksi transaksi berhasil disimpan');
};

/** DELETE /sales/{id} — selalu 405 ERR-BIZ-01. */
export const deleteSale = async (_req: Request, _res: Response): Promise<void> => {
  throw Errors.cannotDelete();
};

import { Request, Response } from 'express';
import * as suppliesService from '../services/supplies';
import { createSupplySchema, listSuppliesQuerySchema, updateSupplySchema } from '../schemas/transactions';
import { parse } from '../utils/validate';
import { created, success } from '../utils/response';
import { assertUuid, currentUser } from '../utils/format';
import { Errors } from '../utils/appError';

/** POST /supplies — SUPERADMIN, ADMIN. */
export const createSupply = async (req: Request, res: Response): Promise<void> => {
  const input = parse(createSupplySchema, req.body);
  created(res, await suppliesService.createSupply(currentUser(res), input), 'Supply berhasil dicatat');
};

/** GET /supplies — semua peran. */
export const listSupplies = async (req: Request, res: Response): Promise<void> => {
  const query = parse(listSuppliesQuerySchema, req.query);
  const { data, meta } = await suppliesService.listSupplies(query);
  success(res, data, data.length === 0 ? 'Data tidak ditemukan.' : 'OK', 200, meta);
};

/** GET /supplies/{id} — semua peran. */
export const getSupply = async (req: Request, res: Response): Promise<void> => {
  success(res, await suppliesService.getSupply(assertUuid(String(req.params.id))));
};

/** PATCH /supplies/{id} — SUPERADMIN, ADMIN (koreksi). */
export const updateSupply = async (req: Request, res: Response): Promise<void> => {
  const id = assertUuid(String(req.params.id));
  const input = parse(updateSupplySchema, req.body);
  success(res, await suppliesService.updateSupply(id, input), 'Koreksi supply berhasil disimpan');
};

/** DELETE /supplies/{id} — selalu 405 ERR-BIZ-01. */
export const deleteSupply = async (_req: Request, _res: Response): Promise<void> => {
  throw Errors.cannotDelete();
};

import { Request, Response } from 'express';
import * as notaService from '../services/notaVerifikasi';
import { listNotaQuerySchema } from '../schemas/transactions';
import { parse } from '../utils/validate';
import { success } from '../utils/response';

/** GET /nota/ringkasan — SUPERADMIN, KASIR: jumlah nota menunggu verifikasi & ditolak (notifikasi). */
export const ringkasan = async (_req: Request, res: Response): Promise<void> => {
  success(res, await notaService.ringkasanNota(), 'OK');
};

/** GET /nota — SUPERADMIN: daftar nota (default: yang menunggu verifikasi). */
export const listNota = async (req: Request, res: Response): Promise<void> => {
  const query = parse(listNotaQuerySchema, req.query);
  const { data, meta } = await notaService.listNota(query);
  success(res, data, data.length === 0 ? 'Data tidak ditemukan.' : 'OK', 200, meta);
};

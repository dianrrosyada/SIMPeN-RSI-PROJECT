import { Request, Response } from 'express';
import * as notaService from '../services/notaVerifikasi';
import { listNotaQuerySchema, verifyNotaSchema } from '../schemas/transactions';
import { assertUuid, currentUser } from '../utils/format';
import { catatAudit } from '../services/auditTrail';
import { AuditAction } from '../types';
import { AppError } from '../utils/appError';
import { parse } from '../utils/validate';
import { success } from '../utils/response';

/** GET /nota/ringkasan — SUPERADMIN, KASIR: jumlah nota menunggu verifikasi & ditolak (notifikasi). */
export const ringkasan = async (_req: Request, res: Response): Promise<void> => {
  success(res, await notaService.ringkasanNota(), 'OK');
};

/** GET /nota/ditolak — SUPERADMIN, KASIR: nota yang ditolak, untuk notifikasi Beranda. */
export const listNotaDitolak = async (_req: Request, res: Response): Promise<void> => {
  const { data } = await notaService.listNota({ status: 'DITOLAK', page: 1, per_page: 20 });
  success(res, data, 'OK');
};

/** GET /nota — SUPERADMIN: daftar nota (default: yang menunggu verifikasi). */
export const listNota = async (req: Request, res: Response): Promise<void> => {
  const query = parse(listNotaQuerySchema, req.query);
  const { data, meta } = await notaService.listNota(query);
  success(res, data, data.length === 0 ? 'Data tidak ditemukan.' : 'OK', 200, meta);
};

/** PATCH /nota/{jenis}/{id}/verifikasi — SUPERADMIN: setujui / tolak nota (tolak wajib beralasan). */
export const verifyNota = async (req: Request, res: Response): Promise<void> => {
  if (req.params.jenis !== 'sales' && req.params.jenis !== 'supplies') {
    throw new AppError(404, 'ERR-DATA-01', 'Data tidak ditemukan.');
  }
  const jenis = req.params.jenis;
  const id = assertUuid(String(req.params.id));
  const input = parse(verifyNotaSchema, req.body);
  const data = await notaService.verifyNota(currentUser(res), jenis, id, input);
  const action: AuditAction =
    jenis === 'sales'
      ? data.nota_status === 'DISETUJUI'
        ? 'SALE_NOTA_APPROVED'
        : 'SALE_NOTA_REJECTED'
      : data.nota_status === 'DISETUJUI'
        ? 'SUPPLY_NOTA_APPROVED'
        : 'SUPPLY_NOTA_REJECTED';
  await catatAudit(req, res, action, {
    dataId: id,
    keterangan:
      data.nota_status === 'DISETUJUI'
        ? `${data.nomor} · nota disetujui`
        : `${data.nomor} · nota ditolak: ${data.nota_alasan_tolak}`,
  });
  success(res, data, data.nota_status === 'DISETUJUI' ? 'Nota disetujui.' : 'Nota ditolak.');
};

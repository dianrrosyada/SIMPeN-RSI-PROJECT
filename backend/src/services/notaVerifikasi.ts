import * as notaRepo from '../repositories/nota';
import { ListNotaQuery, VerifyNotaInput } from '../schemas/transactions';
import { Errors } from '../utils/appError';
import { AuthUser } from '../types';
import { pageMeta, toDateOnly, toJakartaIso, toMoney } from '../utils/format';
import { notaTipe } from './nota';

/**
 * Notifikasi nota. Superadmin: jumlah nota yang perlu diverifikasi (menunggu).
 * Kasir: jumlah nota yang ditolak dan perlu diunggah ulang. Angka yang sama dikirim ke
 * keduanya; frontend memilih yang relevan menurut peran.
 */
export const ringkasanNota = async () => notaRepo.hitungStatus();

/** Daftar nota untuk halaman Verifikasi Nota (Superadmin). Default: yang menunggu. */
export const listNota = async (q: ListNotaQuery) => {
  const { rows, total } = await notaRepo.list({
    // Tanpa status = hanya yang menunggu; 'SEMUA' = semua status.
    status: q.status === 'SEMUA' ? undefined : (q.status ?? 'MENUNGGU'),
    jenis: q.jenis,
    q: q.q,
    offset: (q.page - 1) * q.per_page,
    limit: q.per_page,
  });
  return {
    data: rows.map((r) => ({
      jenis: r.jenis,
      id: r.id,
      nomor: r.nomor,
      tanggal: toDateOnly(r.tanggal),
      pihak: r.pihak,
      total_harga: toMoney(r.total_harga) as number,
      nota_tipe: notaTipe(r.nota_path),
      nota_status: r.nota_status,
      nota_alasan_tolak: r.nota_status === 'DITOLAK' ? r.nota_alasan_tolak : null,
      nota_diunggah_pada: toJakartaIso(r.nota_diunggah_at),
      nota_diverifikasi_oleh: r.nota_status === 'MENUNGGU' ? null : r.verifikator,
      nota_diverifikasi_pada: r.nota_status === 'MENUNGGU' ? null : toJakartaIso(r.nota_diverifikasi_at),
      pencatat: r.pencatat,
    })),
    meta: pageMeta(q.page, q.per_page, total),
  };
};

/**
 * Keputusan verifikasi nota (Superadmin). Menyetujui mengunci nota selamanya;
 * menolak wajib beralasan dan membuka unggah ulang untuk kasir/pemilik.
 */
export const verifyNota = async (actor: AuthUser, jenis: notaRepo.NotaJenisApi, id: string, input: VerifyNotaInput) => {
  const keadaan = await notaRepo.cariKeadaan(jenis, id);
  if (!keadaan) throw Errors.notFound();
  if (!keadaan.nota_path) throw Errors.notaNotFound();
  if ((keadaan.nota_status ?? 'MENUNGGU') !== 'MENUNGGU') throw Errors.notaSudahDiputuskan();

  const status = input.keputusan === 'SETUJU' ? 'DISETUJUI' : 'DITOLAK';
  const alasan = status === 'DITOLAK' ? (input.alasan as string) : null;
  const nomor = await notaRepo.putuskan(jenis, id, status, alasan, actor.user_id);
  if (!nomor) throw Errors.notaSudahDiputuskan(); // kalah balapan dengan keputusan lain
  return { jenis, id, nomor, nota_status: status, nota_alasan_tolak: alasan };
};

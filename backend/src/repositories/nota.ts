import { getRequest, sql } from '../config/db';
import { likePattern } from '../utils/format';
import { NotaStatus } from '../types';

export interface NotaListRow {
  jenis: 'penjualan' | 'supply';
  id: string;
  nomor: string;
  tanggal: Date;
  pihak: string;
  total_harga: number;
  nota_path: string;
  nota_status: NotaStatus;
  nota_alasan_tolak: string | null;
  nota_diunggah_at: Date | null;
  nota_diverifikasi_at: Date | null;
  pencatat: string;
  verifikator: string | null;
}

export interface NotaFilter {
  status?: NotaStatus;
  jenis?: 'penjualan' | 'supply';
  q?: string;
  offset: number;
  limit: number;
}

/** Jumlah nota per status (nota lama tanpa status dihitung MENUNGGU). */
export const hitungStatus = async (): Promise<{ menunggu: number; ditolak: number }> => {
  const req = await getRequest();
  const r = await req.query<{ menunggu: number; ditolak: number }>(`
    SELECT
      SUM(CASE WHEN s = 'MENUNGGU' THEN 1 ELSE 0 END) AS menunggu,
      SUM(CASE WHEN s = 'DITOLAK' THEN 1 ELSE 0 END) AS ditolak
    FROM (
      SELECT ISNULL(nota_status, 'MENUNGGU') AS s FROM dbo.transaksi WHERE nota_path IS NOT NULL
      UNION ALL
      SELECT ISNULL(nota_status, 'MENUNGGU') FROM dbo.supply WHERE nota_path IS NOT NULL
    ) x`);
  const row = r.recordset[0];
  return { menunggu: row?.menunggu ?? 0, ditolak: row?.ditolak ?? 0 };
};

/**
 * Daftar nota penjualan + supply (gabungan) untuk halaman Verifikasi Nota.
 * Urut: yang menunggu paling lama diunggah di atas, selebihnya terbaru di atas.
 */
export const list = async (f: NotaFilter): Promise<{ rows: NotaListRow[]; total: number }> => {
  const gabungan = `
    SELECT 'penjualan' AS jenis, t.transaksi_id AS id, t.no_transaksi AS nomor, t.tanggal,
           t.nama_konsumen AS pihak, t.total_harga, t.nota_path,
           ISNULL(t.nota_status, 'MENUNGGU') AS nota_status, t.nota_alasan_tolak,
           t.nota_diunggah_at, t.nota_diverifikasi_at,
           u.nama_lengkap AS pencatat, vu.nama_lengkap AS verifikator
    FROM dbo.transaksi t
         JOIN dbo.users u ON u.user_id = t.dicatat_oleh
         LEFT JOIN dbo.users vu ON vu.user_id = t.nota_diverifikasi_oleh
    WHERE t.nota_path IS NOT NULL
    UNION ALL
    SELECT 'supply', t.supply_id, t.no_supply, t.tanggal, t.nama_supplier, t.total_harga, t.nota_path,
           ISNULL(t.nota_status, 'MENUNGGU'), t.nota_alasan_tolak,
           t.nota_diunggah_at, t.nota_diverifikasi_at,
           u.nama_lengkap, vu.nama_lengkap
    FROM dbo.supply t
         JOIN dbo.users u ON u.user_id = t.dicatat_oleh
         LEFT JOIN dbo.users vu ON vu.user_id = t.nota_diverifikasi_oleh
    WHERE t.nota_path IS NOT NULL`;
  const where = `
    WHERE (@status IS NULL OR g.nota_status = @status)
      AND (@jenis IS NULL OR g.jenis = @jenis)
      AND (@q IS NULL OR g.nomor LIKE @q OR g.pihak LIKE @q OR g.pencatat LIKE @q)`;

  const req = await getRequest();
  const r = await req
    .input('status', sql.VarChar(10), f.status ?? null)
    .input('jenis', sql.VarChar(10), f.jenis ?? null)
    .input('q', sql.NVarChar(310), likePattern(f.q))
    .input('offset', sql.Int, f.offset)
    .input('limit', sql.Int, f.limit).query(`
      SELECT g.* FROM (${gabungan}) g ${where}
      ORDER BY CASE WHEN g.nota_status = 'MENUNGGU' THEN 0 ELSE 1 END,
               CASE WHEN g.nota_status = 'MENUNGGU' THEN g.nota_diunggah_at END ASC,
               g.nota_diunggah_at DESC, g.id
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

      SELECT COUNT(*) AS total FROM (${gabungan}) g ${where};
    `);
  const sets = r.recordsets as unknown as [NotaListRow[], { total: number }[]];
  return { rows: sets[0], total: sets[1][0]?.total ?? 0 };
};

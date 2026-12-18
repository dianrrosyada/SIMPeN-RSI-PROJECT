import { getRequest, sql } from '../config/db';
import { likePattern } from '../utils/format';
import { NotaStatus } from '../types';

export interface TransaksiRow {
  nota_path: string | null;
  nota_status: NotaStatus | null;
  nota_alasan_tolak: string | null;
  transaksi_id: string;
  no_transaksi: string;
  tanggal: Date;
  nama_konsumen: string;
  kedudukan_konsumen: 'PERORANGAN' | 'KELOMPOK';
  total_harga: number;
  waktu_pencatatan: Date;
  dicatat_oleh: string;
  pencatat: string;
}

export interface DetailTransaksiRow {
  detail_id: string;
  produk_id: string;
  nama_produk: string;
  satuan: string;
  jumlah: number;
  harga_satuan: number;
  subtotal: number;
}

export interface RiwayatTransaksiRow {
  transaksi_id: string;
  no_transaksi: string;
  tanggal: Date;
  nama_konsumen: string;
  kedudukan_konsumen: 'PERORANGAN' | 'KELOMPOK';
  total_harga: number;
  waktu_pencatatan: Date;
  pencatat: string;
  daftar_produk: string | null;
  nota_path: string | null;
  nota_status: NotaStatus | null;
  nota_alasan_tolak: string | null;
}

export interface SaleListFilter {
  q?: string;
  noTransaksi?: string;
  namaKonsumen?: string;
  produk?: string;
  tanggalAwal?: string;
  tanggalAkhir?: string;
  notaStatus?: NotaStatus | 'BELUM_ADA';
  offset: number;
  limit: number;
}

export interface NewDetail {
  detail_id?: string;
  produk_id: string;
  jumlah: number;
  harga_satuan: number;
}

export const list = async (f: SaleListFilter): Promise<{ rows: RiwayatTransaksiRow[]; total: number }> => {
  const where = `
    WHERE (@q IS NULL OR v.no_transaksi LIKE @q OR v.nama_konsumen LIKE @q)
      AND (@no IS NULL OR v.no_transaksi LIKE @no)
      AND (@konsumen IS NULL OR v.nama_konsumen LIKE @konsumen)
      AND (@produk IS NULL OR EXISTS (
            SELECT 1 FROM dbo.detail_transaksi d JOIN dbo.produk p ON p.produk_id = d.produk_id
            WHERE d.transaksi_id = v.transaksi_id AND p.nama_produk LIKE @produk))
      AND (@awal IS NULL OR v.tanggal >= CAST(@awal AS DATE))
      AND (@akhir IS NULL OR v.tanggal <= CAST(@akhir AS DATE))
      AND (@nota_status IS NULL
           OR (@nota_status = 'BELUM_ADA' AND t.nota_path IS NULL)
           OR (t.nota_path IS NOT NULL AND ISNULL(t.nota_status, 'MENUNGGU') = @nota_status))`;

  const req = await getRequest();
  const r = await req
    .input('q', sql.NVarChar(310), likePattern(f.q))
    .input('no', sql.NVarChar(160), likePattern(f.noTransaksi))
    .input('konsumen', sql.NVarChar(460), likePattern(f.namaKonsumen))
    .input('produk', sql.NVarChar(460), likePattern(f.produk))
    .input('awal', sql.VarChar(10), f.tanggalAwal ?? null)
    .input('akhir', sql.VarChar(10), f.tanggalAkhir ?? null)
    .input('nota_status', sql.VarChar(10), f.notaStatus ?? null)
    .input('offset', sql.Int, f.offset)
    .input('limit', sql.Int, f.limit).query(`
      SELECT v.transaksi_id, v.no_transaksi, v.tanggal, v.nama_konsumen, v.kedudukan_konsumen,
             v.total_harga, v.waktu_pencatatan, v.pencatat, v.daftar_produk,
             t.nota_path, t.nota_status, t.nota_alasan_tolak
      FROM dbo.v_riwayat_transaksi v JOIN dbo.transaksi t ON t.transaksi_id = v.transaksi_id ${where}
      ORDER BY v.tanggal DESC, v.waktu_pencatatan DESC, v.transaksi_id
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

      SELECT COUNT(*) AS total FROM dbo.v_riwayat_transaksi v JOIN dbo.transaksi t ON t.transaksi_id = v.transaksi_id ${where};
    `);
  const sets = r.recordsets as unknown as [RiwayatTransaksiRow[], { total: number }[]];
  return { rows: sets[0], total: sets[1][0]?.total ?? 0 };
};

/** Header + item. null bila id tidak ada. */
export const findById = async (id: string): Promise<{ header: TransaksiRow; items: DetailTransaksiRow[] } | null> => {
  const req = await getRequest();
  const r = await req.input('id', sql.UniqueIdentifier, id).query(`
    SELECT t.transaksi_id, t.no_transaksi, t.tanggal, t.nama_konsumen, t.kedudukan_konsumen,
           t.total_harga, t.waktu_pencatatan, t.dicatat_oleh, u.nama_lengkap AS pencatat, t.nota_path, t.nota_status, t.nota_alasan_tolak
    FROM dbo.transaksi t JOIN dbo.users u ON u.user_id = t.dicatat_oleh
    WHERE t.transaksi_id = @id;

    SELECT detail_id, produk_id, nama_produk, satuan, jumlah, harga_satuan, subtotal
    FROM dbo.v_detail_transaksi
    WHERE transaksi_id = @id
    ORDER BY nama_produk, detail_id;
  `);
  const sets = r.recordsets as unknown as [TransaksiRow[], DetailTransaksiRow[]];
  const header = sets[0][0];
  return header ? { header, items: sets[1] } : null;
};

const insertDetails = async (newRequest: () => sql.Request, transaksiId: string, items: NewDetail[]): Promise<void> => {
  for (const item of items) {
    await newRequest()
      .input('detail_id', sql.UniqueIdentifier, item.detail_id ?? null)
      .input('transaksi_id', sql.UniqueIdentifier, transaksiId)
      .input('produk_id', sql.UniqueIdentifier, item.produk_id)
      .input('jumlah', sql.Int, item.jumlah)
      .input('harga_satuan', sql.Decimal(14, 2), item.harga_satuan).query(`
        INSERT INTO dbo.detail_transaksi (detail_id, transaksi_id, produk_id, jumlah, harga_satuan)
        VALUES (ISNULL(@detail_id, NEWID()), @transaksi_id, @produk_id, @jumlah, @harga_satuan)
      `);
  }
};

/** INSERT header + detail. Dipanggil di dalam withTransaction. */
export const insert = async (
  newRequest: () => sql.Request,
  h: {
    no_transaksi: string;
    tanggal: string;
    nama_konsumen: string;
    kedudukan_konsumen: string;
    total_harga: number;
    dicatat_oleh: string;
  },
  items: NewDetail[],
): Promise<string> => {
  const r = await newRequest()
    .input('no', sql.NVarChar(50), h.no_transaksi)
    .input('tanggal', sql.VarChar(10), h.tanggal)
    .input('konsumen', sql.NVarChar(150), h.nama_konsumen)
    .input('kedudukan', sql.VarChar(10), h.kedudukan_konsumen)
    .input('total', sql.Decimal(16, 2), h.total_harga)
    .input('user_id', sql.UniqueIdentifier, h.dicatat_oleh).query<{ transaksi_id: string }>(`
      INSERT INTO dbo.transaksi (no_transaksi, tanggal, nama_konsumen, kedudukan_konsumen, total_harga, dicatat_oleh)
      OUTPUT INSERTED.transaksi_id
      VALUES (@no, CAST(@tanggal AS DATE), @konsumen, @kedudukan, @total, @user_id)
    `);
  const id = r.recordset[0].transaksi_id;
  await insertDetails(newRequest, id, items);
  return id;
};

/**
 * Koreksi: update header; bila `items` diberikan, seluruh item lama diganti.
 * Waktu pencatatan dan pencatat asli tidak berubah. Dipanggil di dalam withTransaction.
 */
export const update = async (
  newRequest: () => sql.Request,
  id: string,
  h: {
    no_transaksi: string;
    tanggal: string;
    nama_konsumen: string;
    kedudukan_konsumen: string;
    total_harga: number;
  },
  items: NewDetail[] | null,
): Promise<void> => {
  await newRequest()
    .input('id', sql.UniqueIdentifier, id)
    .input('no', sql.NVarChar(50), h.no_transaksi)
    .input('tanggal', sql.VarChar(10), h.tanggal)
    .input('konsumen', sql.NVarChar(150), h.nama_konsumen)
    .input('kedudukan', sql.VarChar(10), h.kedudukan_konsumen)
    .input('total', sql.Decimal(16, 2), h.total_harga).query(`
      UPDATE dbo.transaksi
      SET no_transaksi = @no, tanggal = CAST(@tanggal AS DATE), nama_konsumen = @konsumen,
          kedudukan_konsumen = @kedudukan, total_harga = @total
      WHERE transaksi_id = @id
    `);

  if (items) {
    await newRequest()
      .input('id', sql.UniqueIdentifier, id)
      .query('DELETE FROM dbo.detail_transaksi WHERE transaksi_id = @id');
    await insertDetails(newRequest, id, items);
  }
};

/** Rincian per transaksi untuk tabel laporan (tidak dipaginasi). */
export const listForPeriod = async (awal: string, akhir: string): Promise<RiwayatTransaksiRow[]> => {
  const req = await getRequest();
  const r = await req.input('awal', sql.VarChar(10), awal).input('akhir', sql.VarChar(10), akhir)
    .query<RiwayatTransaksiRow>(`
      SELECT transaksi_id, no_transaksi, tanggal, nama_konsumen, kedudukan_konsumen,
             total_harga, waktu_pencatatan, pencatat, daftar_produk
      FROM dbo.v_riwayat_transaksi
      WHERE tanggal BETWEEN CAST(@awal AS DATE) AND CAST(@akhir AS DATE)
      ORDER BY tanggal, waktu_pencatatan, transaksi_id
    `);
  return r.recordset;
};

/** EXEC sp_rekap_penjualan (OUTPUT total + result set per tanggal). */
export const rekap = async (
  awal: string,
  akhir: string,
): Promise<{
  total: number;
  nilai: number;
  perTanggal: { tanggal: Date; jumlah_transaksi: number; total_nilai: number }[];
}> => {
  const req = await getRequest();
  const r = await req
    .input('tanggal_awal', sql.Date, new Date(`${awal}T00:00:00`))
    .input('tanggal_akhir', sql.Date, new Date(`${akhir}T00:00:00`))
    .output('total_transaksi', sql.Int)
    .output('total_nilai', sql.Decimal(16, 2))
    .execute('dbo.sp_rekap_penjualan');
  return {
    total: Number(r.output.total_transaksi ?? 0),
    nilai: Number(r.output.total_nilai ?? 0),
    perTanggal: r.recordset as unknown as { tanggal: Date; jumlah_transaksi: number; total_nilai: number }[],
  };
};

/**
 * Simpan path nota (relatif terhadap UPLOAD_DIR) hanya bila belum ada nota,
 * atau nota sebelumnya DITOLAK (unggah ulang: status kembali MENUNGGU, alasan
 * dan verifikator lama dibersihkan). Syaratnya di UPDATE yang sama (atomik),
 * jadi dua unggahan bersamaan pun hanya satu yang berhasil. true = tersimpan.
 */
export const setNotaPath = async (id: string, notaPath: string): Promise<boolean> => {
  const req = await getRequest();
  const r = await req.input('id', sql.UniqueIdentifier, id).input('nota_path', sql.NVarChar(260), notaPath).query(`
      UPDATE dbo.transaksi
      SET nota_path = @nota_path, nota_status = 'MENUNGGU', nota_diunggah_at = SYSDATETIME(),
          nota_alasan_tolak = NULL, nota_diverifikasi_oleh = NULL, nota_diverifikasi_at = NULL
      WHERE transaksi_id = @id AND (nota_path IS NULL OR nota_status = 'DITOLAK')`);
  return (r.rowsAffected[0] ?? 0) > 0;
};

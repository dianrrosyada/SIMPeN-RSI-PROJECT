/* =====================================================================
   SIMPeN — Migrasi 06: revisi dosen (Desember 2026)
   Jalankan SETELAH 04-migrasi-perbaikan.sql (dan 05-rapikan-akun.sql).
   Aman dijalankan ulang (idempoten). Pasangan rollback: 06-rollback-verifikasi-nota.sql

   Isi:
   1. Verifikasi nota oleh Superadmin (transaksi & supply)
        nota_status             MENUNGGU | DISETUJUI | DITOLAK (NULL bila belum ada nota)
        nota_diunggah_at        waktu nota terakhir diunggah
        nota_alasan_tolak       alasan penolakan (wajib diisi saat ditolak)
        nota_diverifikasi_oleh  Superadmin yang memutuskan
        nota_diverifikasi_at    waktu keputusan
      Nota yang sudah ada sebelum migrasi ini ditandai MENUNGGU supaya diperiksa pemilik.
      Nota yang DITOLAK boleh diunggah ulang (status kembali MENUNGGU).
   2. Aksi audit baru: SALE_NOTA_APPROVED, SALE_NOTA_REJECTED,
                       SUPPLY_NOTA_APPROVED, SUPPLY_NOTA_REJECTED

   Catatan revisi lain (tanpa perubahan database):
   - Popup konfirmasi ubah harga: backend + frontend.
   - Tanggal transaksi/supply maksimal 14 hari ke belakang: backend + frontend.
   ===================================================================== */
USE DBsimpen;
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET NOCOUNT ON;
GO

-- ------------------------------------------------ 1. kolom verifikasi
IF COL_LENGTH('dbo.transaksi', 'nota_status') IS NULL
    ALTER TABLE dbo.transaksi ADD
        nota_status            VARCHAR(10)      NULL,
        nota_diunggah_at       DATETIME2(3)     NULL,
        nota_alasan_tolak      NVARCHAR(300)    NULL,
        nota_diverifikasi_oleh UNIQUEIDENTIFIER NULL,
        nota_diverifikasi_at   DATETIME2(3)     NULL;
GO
IF COL_LENGTH('dbo.supply', 'nota_status') IS NULL
    ALTER TABLE dbo.supply ADD
        nota_status            VARCHAR(10)      NULL,
        nota_diunggah_at       DATETIME2(3)     NULL,
        nota_alasan_tolak      NVARCHAR(300)    NULL,
        nota_diverifikasi_oleh UNIQUEIDENTIFIER NULL,
        nota_diverifikasi_at   DATETIME2(3)     NULL;
GO

-- Nota lama (sebelum ada verifikasi) menunggu diperiksa pemilik.
UPDATE dbo.transaksi SET nota_status = 'MENUNGGU', nota_diunggah_at = SYSDATETIME()
WHERE nota_path IS NOT NULL AND nota_status IS NULL;
UPDATE dbo.supply SET nota_status = 'MENUNGGU', nota_diunggah_at = SYSDATETIME()
WHERE nota_path IS NOT NULL AND nota_status IS NULL;
GO

-- ------------------------------------------------------- 2. aturan data
IF OBJECT_ID('dbo.CK_transaksi_nota_status', 'C') IS NULL
    ALTER TABLE dbo.transaksi ADD CONSTRAINT CK_transaksi_nota_status CHECK (
        (nota_path IS NULL AND nota_status IS NULL)
        OR (nota_path IS NOT NULL AND nota_status IN ('MENUNGGU', 'DISETUJUI', 'DITOLAK')));
IF OBJECT_ID('dbo.CK_supply_nota_status', 'C') IS NULL
    ALTER TABLE dbo.supply ADD CONSTRAINT CK_supply_nota_status CHECK (
        (nota_path IS NULL AND nota_status IS NULL)
        OR (nota_path IS NOT NULL AND nota_status IN ('MENUNGGU', 'DISETUJUI', 'DITOLAK')));
-- Penolakan wajib punya alasan.
IF OBJECT_ID('dbo.CK_transaksi_nota_alasan', 'C') IS NULL
    ALTER TABLE dbo.transaksi ADD CONSTRAINT CK_transaksi_nota_alasan CHECK (
        nota_status IS NULL OR nota_status <> 'DITOLAK' OR ISNULL(LEN(LTRIM(RTRIM(nota_alasan_tolak))), 0) > 0);
IF OBJECT_ID('dbo.CK_supply_nota_alasan', 'C') IS NULL
    ALTER TABLE dbo.supply ADD CONSTRAINT CK_supply_nota_alasan CHECK (
        nota_status IS NULL OR nota_status <> 'DITOLAK' OR ISNULL(LEN(LTRIM(RTRIM(nota_alasan_tolak))), 0) > 0);
GO
IF OBJECT_ID('dbo.FK_transaksi_nota_verifikator', 'F') IS NULL
    ALTER TABLE dbo.transaksi ADD CONSTRAINT FK_transaksi_nota_verifikator
        FOREIGN KEY (nota_diverifikasi_oleh) REFERENCES dbo.users (user_id);
IF OBJECT_ID('dbo.FK_supply_nota_verifikator', 'F') IS NULL
    ALTER TABLE dbo.supply ADD CONSTRAINT FK_supply_nota_verifikator
        FOREIGN KEY (nota_diverifikasi_oleh) REFERENCES dbo.users (user_id);
GO

-- Mempercepat hitungan notifikasi & daftar verifikasi.
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_transaksi_nota_status' AND object_id = OBJECT_ID('dbo.transaksi'))
    CREATE INDEX IX_transaksi_nota_status ON dbo.transaksi (nota_status) WHERE nota_status IS NOT NULL;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_supply_nota_status' AND object_id = OBJECT_ID('dbo.supply'))
    CREATE INDEX IX_supply_nota_status ON dbo.supply (nota_status) WHERE nota_status IS NOT NULL;
GO

-- ------------------------------------------------- 3. aksi audit baru
IF EXISTS (SELECT 1 FROM sys.check_constraints
           WHERE name = 'CK_audit_log_action' AND definition NOT LIKE '%SALE_NOTA_APPROVED%')
    ALTER TABLE dbo.audit_log DROP CONSTRAINT CK_audit_log_action;
GO
IF OBJECT_ID('dbo.CK_audit_log_action', 'C') IS NULL
    ALTER TABLE dbo.audit_log ADD CONSTRAINT CK_audit_log_action CHECK (action_type IN (
        'LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT', 'ACCESS_DENIED',
        'ACCOUNT_UPDATED', 'PASSWORD_CHANGED',
        'USER_CREATED', 'USER_UPDATED', 'USER_STATUS_CHANGED',
        'SALE_CREATED', 'SALE_UPDATED', 'SALE_NOTA_UPLOADED', 'SALE_NOTA_APPROVED', 'SALE_NOTA_REJECTED',
        'SUPPLY_CREATED', 'SUPPLY_UPDATED', 'SUPPLY_NOTA_UPLOADED', 'SUPPLY_NOTA_APPROVED', 'SUPPLY_NOTA_REJECTED',
        'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_STATUS_CHANGED'));
GO

/* ---------- Cek cepat ---------- */
SELECT 'transaksi' AS tabel, nota_status, COUNT(*) AS jumlah FROM dbo.transaksi WHERE nota_path IS NOT NULL GROUP BY nota_status
UNION ALL
SELECT 'supply', nota_status, COUNT(*) FROM dbo.supply WHERE nota_path IS NOT NULL GROUP BY nota_status;
GO

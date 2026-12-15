/* =====================================================================
   SIMPeN — Rollback migrasi 04 (kembali ke skema 02-schema.sql)
   Jalankan dengan akun admin SQL Server (sa / Windows Authentication).

   PERHATIAN:
   - Nomor transaksi/supply yang sudah dibuat otomatis TETAP ada (datanya
     tidak dihapus), hanya tabel penghitung nomornya yang dibuang.
   - Path nota dibuang dari database. File nota di folder upload server
     tidak ikut terhapus; hapus manual bila perlu.
   - Harga jual produk yang ada sebelum migrasi dikembalikan dari tabel
     cadangan dbo.migrasi04_harga_lama. Perubahan harga SETELAH migrasi
     (lewat aplikasi) tetap tersimpan di produk & riwayat_harga.
   - Peran KASIR dikembalikan menjadi USER.
   - Catatan audit aksi baru (catat/koreksi/nota transaksi & supply, kelola produk)
     serta kolom audit_log.data_id & keterangan ikut dihapus.
   - Setelah rollback, jalankan backend versi lama (sebelum perbaikan).
   ===================================================================== */
USE DBsimpen;
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET NOCOUNT ON;
SET XACT_ABORT ON;
GO

BEGIN TRANSACTION;

-- 1) Kembalikan harga jual lama untuk produk yang belum diubah sejak migrasi
IF OBJECT_ID('dbo.migrasi04_harga_lama', 'U') IS NOT NULL
BEGIN
    UPDATE p SET harga_jual = m.harga_jual, updated_at = SYSDATETIME()
    FROM dbo.produk p
    JOIN dbo.migrasi04_harga_lama m ON m.produk_id = p.produk_id
    -- Perubahan lewat aplikasi baru selalu mengisi harga_modal_baru.
    WHERE NOT EXISTS (
        SELECT 1 FROM dbo.riwayat_harga r
        WHERE r.produk_id = p.produk_id
          AND r.harga_modal_baru IS NOT NULL
          AND (m.riwayat_id IS NULL OR r.riwayat_id <> m.riwayat_id));

    DELETE r FROM dbo.riwayat_harga r
    JOIN dbo.migrasi04_harga_lama m ON m.riwayat_id = r.riwayat_id;
END

COMMIT TRANSACTION;
GO

IF OBJECT_ID('dbo.migrasi04_harga_lama', 'U') IS NOT NULL DROP TABLE dbo.migrasi04_harga_lama;
GO

-- 2) View histori harga versi 02
CREATE OR ALTER VIEW dbo.v_histori_harga AS
SELECT r.riwayat_id, r.produk_id, p.nama_produk, r.harga_lama, r.harga_baru,
       r.waktu_perubahan, u.nama_lengkap AS diubah_oleh
FROM dbo.riwayat_harga r
JOIN dbo.produk p ON p.produk_id = r.produk_id
JOIN dbo.users  u ON u.user_id   = r.diubah_oleh;
GO

-- 3) Nomor otomatis
DROP PROCEDURE IF EXISTS dbo.sp_nomor_berikutnya;
DROP TABLE IF EXISTS dbo.nomor_urut;
GO

-- 4) Kolom nota
IF COL_LENGTH('dbo.transaksi', 'nota_path') IS NOT NULL ALTER TABLE dbo.transaksi DROP COLUMN nota_path;
IF COL_LENGTH('dbo.supply', 'nota_path') IS NOT NULL ALTER TABLE dbo.supply DROP COLUMN nota_path;
GO

-- 4b) Pengaman produk kembar (nama produk yang diberi akhiran "(duplikat N)" tetap)
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UX_produk_nama_satuan' AND object_id = OBJECT_ID('dbo.produk'))
    DROP INDEX UX_produk_nama_satuan ON dbo.produk;
GO
IF COL_LENGTH('dbo.produk', 'nama_kunci') IS NOT NULL
    ALTER TABLE dbo.produk DROP COLUMN nama_kunci, satuan_kunci;
GO

-- 4c) Aksi audit baru. Baris dengan aksi baru IKUT DIHAPUS (CHECK lama tidak mengenalnya).
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_audit_log_action' AND object_id = OBJECT_ID('dbo.audit_log'))
    DROP INDEX IX_audit_log_action ON dbo.audit_log;
IF OBJECT_ID('dbo.CK_audit_log_action', 'C') IS NOT NULL
    ALTER TABLE dbo.audit_log DROP CONSTRAINT CK_audit_log_action;
GO
DELETE FROM dbo.audit_log WHERE action_type IN (
    'SALE_CREATED', 'SALE_UPDATED', 'SALE_NOTA_UPLOADED',
    'SUPPLY_CREATED', 'SUPPLY_UPDATED', 'SUPPLY_NOTA_UPLOADED',
    'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_STATUS_CHANGED');
IF COL_LENGTH('dbo.audit_log', 'data_id') IS NOT NULL
    ALTER TABLE dbo.audit_log DROP COLUMN data_id, keterangan;
ALTER TABLE dbo.audit_log ADD CONSTRAINT CK_audit_log_action CHECK (action_type IN (
    'LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT', 'ACCESS_DENIED',
    'ACCOUNT_UPDATED', 'PASSWORD_CHANGED',
    'USER_CREATED', 'USER_UPDATED', 'USER_STATUS_CHANGED'));
GO

-- 5) Kolom harga masuk
IF COL_LENGTH('dbo.riwayat_harga', 'harga_modal_lama') IS NOT NULL
    ALTER TABLE dbo.riwayat_harga DROP COLUMN harga_modal_lama, harga_modal_baru;
IF OBJECT_ID('dbo.CK_produk_harga_modal', 'C') IS NOT NULL
    ALTER TABLE dbo.produk DROP CONSTRAINT CK_produk_harga_modal;
IF COL_LENGTH('dbo.produk', 'harga_modal') IS NOT NULL
    ALTER TABLE dbo.produk DROP COLUMN harga_modal;
GO

DROP FUNCTION IF EXISTS dbo.fn_hitung_harga_jual;
GO

-- 6) Peran KASIR kembali bernama USER
IF OBJECT_ID('dbo.CK_users_peran', 'C') IS NOT NULL ALTER TABLE dbo.users DROP CONSTRAINT CK_users_peran;
GO
UPDATE dbo.users SET peran = 'USER' WHERE peran = 'KASIR';
ALTER TABLE dbo.users ADD CONSTRAINT CK_users_peran CHECK (peran IN ('SUPERADMIN', 'ADMIN', 'USER'));
GO

PRINT 'Rollback migrasi 04 selesai.';
GO

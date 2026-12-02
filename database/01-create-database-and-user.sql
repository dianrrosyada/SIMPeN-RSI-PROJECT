USE master;
GO

-- 1) Database aplikasi (TSD 2.1: DBsimpen untuk Development).
IF DB_ID('DBsimpen') IS NULL
BEGIN
    CREATE DATABASE DBsimpen;
END
GO

-- 2) Login aplikasi (SQL Authentication -> SQL Server harus Mixed Mode).
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = 'simpen_user')
BEGIN
    CREATE LOGIN simpen_user
        WITH PASSWORD = N'Simpen2026!',
             DEFAULT_DATABASE = DBsimpen,
             CHECK_POLICY = OFF;
END
GO

-- 3) User di dalam database. Hak akses per tabel diberikan di 02-schema.sql
--    (hak terbatas sesuai TSD: tanpa DELETE).
USE DBsimpen;
GO

IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'simpen_user')
BEGIN
    CREATE USER simpen_user FOR LOGIN simpen_user;
END
GO
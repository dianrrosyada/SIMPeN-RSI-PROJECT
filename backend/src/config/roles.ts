import { Peran } from '../types';

/**
 * Pemetaan peran TSD -> peran proyek ini:
 *   TSD "ADMIN"   (kelola data + informasi)  -> SUPERADMIN dan ADMIN
 *   TSD "PEMILIK" (hanya informasi/laporan)  -> USER (user general)
 * Tambahan: SUPERADMIN satu-satunya yang boleh mengelola akun ADMIN/SUPERADMIN.
 */

/** Peran yang boleh MENULIS data (produk, transaksi, supply). Dipakai: authorize(...PENGELOLA_DATA). */
export const PENGELOLA_DATA: Peran[] = ['SUPERADMIN', 'ADMIN'];

/** Semua peran yang sudah login (endpoint baca / informasi). */
export const SEMUA_PERAN: Peran[] = ['SUPERADMIN', 'ADMIN', 'USER'];

const MENU_INFORMASI = [
  'produk',
  'riwayat-transaksi',
  'riwayat-supply',
  'histori-harga',
  'laporan-penjualan',
  'laporan-supply',
];

const MENU_KELOLA_DATA = ['kelola-produk', 'catat-transaksi', 'catat-supply'];

/**
 * Daftar menu per peran, dikirim di POST /auth/login dan GET /auth/me
 * supaya frontend tahu menu apa yang ditampilkan (menyembunyikan menu
 * BUKAN kontrol keamanan; API tetap menegakkan authorize).
 */
export const MENU_BY_ROLE: Record<Peran, string[]> = {
  SUPERADMIN: ['dashboard', 'manajemen-pengguna', ...MENU_KELOLA_DATA, ...MENU_INFORMASI, 'akun'],
  ADMIN: ['dashboard', 'manajemen-pengguna', ...MENU_KELOLA_DATA, ...MENU_INFORMASI, 'akun'],
  USER: ['dashboard', ...MENU_INFORMASI, 'akun'],
};

/**
 * Siapa boleh mengelola akun dengan peran target tertentu:
 * - SUPERADMIN : semua peran
 * - ADMIN      : hanya akun USER
 * - USER       : tidak bisa mengelola akun lain
 */
export const canManage = (actor: Peran, target: Peran): boolean => {
  if (actor === 'SUPERADMIN') return true;
  if (actor === 'ADMIN') return target === 'USER';
  return false;
};

import type { AuthUser, Peran } from '../types';

/*
 * Aturan di sini MENCERMINKAN backend (src/config/roles.ts). Frontend hanya
 * menyembunyikan menu dan tombol. Keputusan akhir tetap di backend, yang
 * menjawab 403 ERR-AUTH-03 bila aturan dilanggar.
 *
 *   SUPERADMIN : semua akses + kelola semua akun
 *   ADMIN      : kelola data (produk, transaksi, supply) + kelola akun USER
 *   USER       : hanya melihat informasi & laporan (read-only)
 */

export const roleLabels: Record<Peran, string> = {
  SUPERADMIN: 'Superadmin',
  ADMIN: 'Admin',
  USER: 'User',
};

export const PENGELOLA_DATA: Peran[] = ['SUPERADMIN', 'ADMIN'];

/** Tambah/ubah produk, catat & koreksi transaksi dan supply. */
export function canManageData(user: AuthUser | null): boolean {
  return Boolean(user && PENGELOLA_DATA.includes(user.peran));
}

/** Halaman Kelola Pengguna. */
export function canManageUsers(user: AuthUser | null): boolean {
  return canManageData(user);
}

/** Peran yang boleh dibuat/diatur oleh aktor (sama dengan canManage di backend). */
export function manageableRoles(actor: Peran): Peran[] {
  if (actor === 'SUPERADMIN') return ['SUPERADMIN', 'ADMIN', 'USER'];
  if (actor === 'ADMIN') return ['USER'];
  return [];
}

/** Ringkasan hak akses per peran, ditampilkan di Beranda dan Kelola Akun. */
export function accessSummary(peran: Peran): string {
  switch (peran) {
    case 'SUPERADMIN':
      return 'Superadmin melihat seluruh menu, mengelola data, dan mengelola semua akun.';
    case 'ADMIN':
      return 'Admin melihat seluruh menu, mengelola data, dan mengelola akun User.';
    case 'USER':
      return 'User hanya dapat melihat informasi dan laporan, tanpa bisa mengubah data.';
  }
}

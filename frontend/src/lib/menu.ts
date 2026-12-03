import type { AuthUser } from '../types';
import { canManageData, canManageUsers } from './permissions';
import type { Route } from './router';

/*
 * Menu samping & kartu pintasan Beranda (SCR-02). Urutan dan label mengikuti
 * mockup FSD. `visible` menentukan menu per peran (RBAC di sisi tampilan saja;
 * backend tetap menolak dengan 403 bila dilanggar).
 */
export interface MenuItem {
  label: string;
  to: string;
  description: string;
  screen: string;
  /** Nama rute yang membuat menu ini tampil aktif. */
  activeOn: Route['name'][];
  visible: (user: AuthUser) => boolean;
}

const semua = () => true;

export const MENU: MenuItem[] = [
  {
    label: 'Beranda',
    to: '/beranda',
    description: 'Ringkasan menu',
    screen: 'SCR-02',
    activeOn: ['beranda'],
    visible: semua,
  },
  {
    label: 'Daftar Produk',
    to: '/produk',
    description: 'Cari dan lihat produk',
    screen: 'SCR-03',
    activeOn: ['produk'],
    visible: semua,
  },
  {
    label: 'Kelola Data Produk',
    to: '/produk/tambah',
    description: 'Tambah, ubah, atau nonaktifkan produk',
    screen: 'SCR-04',
    activeOn: ['produk-tambah', 'produk-ubah'],
    visible: canManageData,
  },
  {
    label: 'Catat Transaksi Penjualan',
    to: '/transaksi/tambah',
    description: 'Catat penjualan baru',
    screen: 'SCR-06',
    activeOn: ['transaksi-tambah', 'transaksi-koreksi'],
    visible: canManageData,
  },
  {
    label: 'Catat Data Supply',
    to: '/supply/tambah',
    description: 'Catat barang yang masuk',
    screen: 'SCR-09',
    activeOn: ['supply-tambah', 'supply-koreksi'],
    visible: canManageData,
  },
  {
    label: 'Riwayat Transaksi / Supply',
    to: '/transaksi',
    description: 'Lihat dan cari catatan lama',
    screen: 'SCR-07 / SCR-10',
    activeOn: ['transaksi', 'transaksi-detail', 'supply', 'supply-detail'],
    visible: semua,
  },
  {
    label: 'Histori Harga',
    to: '/riwayat-harga',
    description: 'Lihat perubahan harga produk',
    screen: 'SCR-05',
    activeOn: ['riwayat-harga'],
    visible: semua,
  },
  {
    label: 'Rekap Penjualan / Supply',
    to: '/laporan/penjualan',
    description: 'Ringkasan berdasarkan tanggal',
    screen: 'SCR-12 / SCR-13',
    activeOn: ['laporan-penjualan', 'laporan-supply'],
    visible: semua,
  },
  {
    label: 'Kelola Pengguna',
    to: '/pengguna',
    description: 'Atur akun dan hak akses pengguna',
    screen: 'Tambahan',
    activeOn: ['pengguna'],
    visible: canManageUsers,
  },
  {
    label: 'Kelola Akun',
    to: '/akun',
    description: 'Ubah nama dan kata sandi Anda',
    screen: 'SCR-14',
    activeOn: ['akun'],
    visible: semua,
  },
];

export const menuFor = (user: AuthUser): MenuItem[] => MENU.filter((item) => item.visible(user));

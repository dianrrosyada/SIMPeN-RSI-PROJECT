<<<<<<< HEAD
import type { IconName } from '../components/Icon';
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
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
<<<<<<< HEAD
  /** Ikon di menu samping dan kartu Beranda. */
  icon: IconName;
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
  /** Nama rute yang membuat menu ini tampil aktif. */
  activeOn: Route['name'][];
  visible: (user: AuthUser) => boolean;
}

const semua = () => true;

export const MENU: MenuItem[] = [
  {
    label: 'Beranda',
    to: '/beranda',
<<<<<<< HEAD
    icon: 'home',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Ringkasan menu',
    screen: 'SCR-02',
    activeOn: ['beranda'],
    visible: semua,
  },
  {
    label: 'Daftar Produk',
    to: '/produk',
<<<<<<< HEAD
    icon: 'box',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Cari dan lihat produk',
    screen: 'SCR-03',
    activeOn: ['produk'],
    visible: semua,
  },
  {
    label: 'Kelola Data Produk',
    to: '/produk/tambah',
<<<<<<< HEAD
    icon: 'squarePen',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Tambah, ubah, atau nonaktifkan produk',
    screen: 'SCR-04',
    activeOn: ['produk-tambah', 'produk-ubah'],
    visible: canManageData,
  },
  {
    label: 'Catat Transaksi Penjualan',
    to: '/transaksi/tambah',
<<<<<<< HEAD
    icon: 'cart',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Catat penjualan baru',
    screen: 'SCR-06',
    activeOn: ['transaksi-tambah', 'transaksi-koreksi'],
    visible: canManageData,
  },
  {
    label: 'Catat Data Supply',
    to: '/supply/tambah',
<<<<<<< HEAD
    icon: 'truck',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Catat barang yang masuk',
    screen: 'SCR-09',
    activeOn: ['supply-tambah', 'supply-koreksi'],
    visible: canManageData,
  },
  {
    label: 'Riwayat Transaksi / Supply',
    to: '/transaksi',
<<<<<<< HEAD
    icon: 'history',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Lihat dan cari catatan lama',
    screen: 'SCR-07 / SCR-10',
    activeOn: ['transaksi', 'transaksi-detail', 'supply', 'supply-detail'],
    visible: semua,
  },
  {
    label: 'Histori Harga',
    to: '/riwayat-harga',
<<<<<<< HEAD
    icon: 'tag',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Lihat perubahan harga produk',
    screen: 'SCR-05',
    activeOn: ['riwayat-harga'],
    visible: semua,
  },
  {
    label: 'Rekap Penjualan / Supply',
    to: '/laporan/penjualan',
<<<<<<< HEAD
    icon: 'chart',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Ringkasan berdasarkan tanggal',
    screen: 'SCR-12 / SCR-13',
    activeOn: ['laporan-penjualan', 'laporan-supply'],
    visible: semua,
  },
  {
    label: 'Kelola Pengguna',
    to: '/pengguna',
<<<<<<< HEAD
    icon: 'users',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Atur akun dan hak akses pengguna',
    screen: 'Tambahan',
    activeOn: ['pengguna'],
    visible: canManageUsers,
  },
  {
    label: 'Kelola Akun',
    to: '/akun',
<<<<<<< HEAD
    icon: 'user',
=======
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
    description: 'Ubah nama dan kata sandi Anda',
    screen: 'SCR-14',
    activeOn: ['akun'],
    visible: semua,
  },
];

export const menuFor = (user: AuthUser): MenuItem[] => MENU.filter((item) => item.visible(user));

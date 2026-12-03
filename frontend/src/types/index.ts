// Bentuk data mengikuti respons backend SIMPeN (lihat Swagger: http://localhost:3000/docs).

export type Peran = 'SUPERADMIN' | 'ADMIN' | 'USER';
export type StatusAktif = 'AKTIF' | 'NONAKTIF';
export type Kedudukan = 'PERORANGAN' | 'KELOMPOK';

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface PageMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

// ------------------------------------------------------------------- auth
export interface AuthUser {
  user_id: string;
  nama_lengkap: string;
  email: string;
  peran: Peran;
}

export interface Me extends AuthUser {
  menu: string[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  token_type: 'Bearer';
  expires_in: number;
  user: AuthUser;
  menu: string[];
}

export interface UpdateAccountInput {
  nama_lengkap?: string;
  email?: string;
  password_lama?: string;
  password_baru?: string;
  konfirmasi_password?: string;
}

// ------------------------------------------------------------------ users
export interface User {
  user_id: string;
  nama_lengkap: string;
  email: string;
  peran: Peran;
  status: StatusAktif;
  last_login_at: string | null;
  created_at: string;
}

export interface UserQuery {
  q?: string;
  peran?: Peran | '';
  status?: StatusAktif | '';
  page?: number;
  per_page?: number;
}

export interface CreateUserInput {
  nama_lengkap: string;
  email: string;
  password: string;
  peran: Peran;
}

export interface UpdateUserInput {
  nama_lengkap?: string;
  email?: string;
  peran?: Peran;
  password_baru?: string;
}

// ----------------------------------------------------------------- produk
export interface Product {
  produk_id: string;
  nama_produk: string;
  kategori: string;
  satuan: string;
  harga_jual: number;
  status: StatusAktif;
  created_at: string;
  updated_at: string;
}

export interface ProductQuery {
  q?: string;
  kategori?: string;
  status?: StatusAktif | '';
  page?: number;
  per_page?: number;
}

export interface ProductInput {
  nama_produk: string;
  kategori: string;
  satuan: string;
  harga_jual: number;
  status: StatusAktif;
}

export interface PriceHistory {
  riwayat_id: string;
  produk_id: string;
  nama_produk: string;
  harga_lama: number | null;
  harga_baru: number;
  waktu_perubahan: string;
  diubah_oleh: string;
}

export interface PriceHistoryQuery {
  produk_id?: string;
  tanggal_awal?: string;
  tanggal_akhir?: string;
  page?: number;
  per_page?: number;
}

// ------------------------------------------------------ transaksi & supply
export interface SaleItem {
  detail_id: string;
  produk_id: string;
  nama_produk: string;
  satuan: string;
  jumlah: number;
  harga_satuan: number;
  subtotal: number;
}

export interface Sale {
  transaksi_id: string;
  no_transaksi: string;
  tanggal: string;
  nama_konsumen: string;
  kedudukan_konsumen: Kedudukan;
  items: SaleItem[];
  total_harga: number;
  waktu_pencatatan: string;
  dicatat_oleh: string;
  pencatat: string;
}

export interface SaleListItem {
  transaksi_id: string;
  no_transaksi: string;
  tanggal: string;
  nama_konsumen: string;
  kedudukan_konsumen: Kedudukan;
  total_harga: number;
  daftar_produk: string;
  waktu_pencatatan: string;
  pencatat: string;
}

export interface SaleInput {
  no_transaksi: string;
  tanggal: string;
  nama_konsumen: string;
  kedudukan_konsumen: Kedudukan;
  items: { detail_id?: string; produk_id: string; jumlah: number }[];
}

export interface SupplyItem {
  detail_id: string;
  produk_id: string;
  nama_produk: string;
  satuan: string;
  jumlah: number;
  harga_beli_satuan: number;
  subtotal: number;
}

export interface Supply {
  supply_id: string;
  no_supply: string;
  tanggal: string;
  nama_supplier: string;
  items: SupplyItem[];
  total_harga: number;
  waktu_pencatatan: string;
  dicatat_oleh: string;
  pencatat: string;
}

export interface SupplyListItem {
  supply_id: string;
  no_supply: string;
  tanggal: string;
  nama_supplier: string;
  total_harga: number;
  daftar_produk: string;
  waktu_pencatatan: string;
  pencatat: string;
}

export interface SupplyInput {
  no_supply: string;
  tanggal: string;
  nama_supplier: string;
  items: { detail_id?: string; produk_id: string; jumlah: number; harga_beli_satuan: number }[];
}

export interface HistoryQuery {
  q?: string;
  tanggal_awal?: string;
  tanggal_akhir?: string;
  page?: number;
  per_page?: number;
}

// ---------------------------------------------------------------- laporan
export interface ReportQuery {
  tanggal_awal: string;
  tanggal_akhir: string;
}

export interface SalesReport {
  tanggal_awal: string;
  tanggal_akhir: string;
  total_transaksi: number;
  total_nilai: number;
  items: { tanggal: string; jumlah_transaksi: number; total_nilai: number }[];
  rincian: {
    transaksi_id: string;
    no_transaksi: string;
    tanggal: string;
    nama_konsumen: string;
    kedudukan_konsumen: Kedudukan;
    total_harga: number;
  }[];
}

export interface SuppliesReport {
  tanggal_awal: string;
  tanggal_akhir: string;
  total_supply: number;
  total_nilai: number;
  items: { tanggal: string; jumlah_supply: number; total_nilai: number }[];
  rincian: {
    supply_id: string;
    no_supply: string;
    tanggal: string;
    nama_supplier: string;
    total_harga: number;
  }[];
}

// --------------------------------------------------------------------- UI
export interface ToastData {
  type: 'success' | 'error';
  message: string;
}

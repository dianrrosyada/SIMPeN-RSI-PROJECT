// Bentuk data mengikuti respons backend SIMPeN (lihat Swagger: http://localhost:3000/docs).

export type Peran = 'SUPERADMIN' | 'ADMIN' | 'KASIR';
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
export interface RincianHarga {
  harga_modal: number;
  biaya_operasional: number;
  untung: number;
  harga_sebelum_ppn: number;
  ppn: number;
  harga_jual: number;
}

export interface AturanHarga {
  persen_operasional: number;
  persen_untung: number;
  persen_ppn: number;
}

export interface Product {
  produk_id: string;
  nama_produk: string;
  kategori: string;
  satuan: string;
  /** Harga masuk (harga beli dari supplier). null = data lama yang belum diisi. */
  harga_modal: number | null;
  /** Harga jual = harga masuk + operasional + untung + PPN (dihitung backend). */
  harga_jual: number;
  rincian_harga: RincianHarga | null;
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
  /** Harga jual tidak dikirim: dihitung backend dari harga masuk. */
  harga_modal: number;
  status: StatusAktif;
}

export interface PriceHistory {
  riwayat_id: string;
  produk_id: string;
  nama_produk: string;
  harga_lama: number | null;
  harga_baru: number;
  harga_modal_lama: number | null;
  harga_modal_baru: number | null;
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
  nota_tipe: NotaTipe | null;
  nota_status: NotaStatus | null;
  nota_alasan_tolak: string | null;
}

export type NotaTipe = 'image/jpeg' | 'image/png' | 'application/pdf';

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
  nota_status: NotaStatus | null;
  nota_alasan_tolak: string | null;
}

/** No. transaksi tidak dikirim: dibuat otomatis oleh backend. */
export interface SaleInput {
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
  nota_tipe: NotaTipe | null;
  nota_status: NotaStatus | null;
  nota_alasan_tolak: string | null;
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
  nota_status: NotaStatus | null;
  nota_alasan_tolak: string | null;
}

/** No. supply tidak dikirim: dibuat otomatis oleh backend. */
export interface SupplyInput {
  tanggal: string;
  nama_supplier: string;
  /** Harga beli tidak dikirim: diambil dari harga masuk produk. */
  items: { detail_id?: string; produk_id: string; jumlah: number }[];
}

export interface HistoryQuery {
  q?: string;
  tanggal_awal?: string;
  tanggal_akhir?: string;
  nota_status?: NotaStatus | 'BELUM_ADA';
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

// -------------------------------------------------------------- audit log
export type AuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'ACCESS_DENIED'
  | 'ACCOUNT_UPDATED'
  | 'PASSWORD_CHANGED'
  | 'USER_CREATED'
  | 'USER_UPDATED'
  | 'USER_STATUS_CHANGED'
  | 'SALE_CREATED'
  | 'SALE_UPDATED'
  | 'SALE_NOTA_UPLOADED'
  | 'SALE_NOTA_APPROVED'
  | 'SALE_NOTA_REJECTED'
  | 'SUPPLY_CREATED'
  | 'SUPPLY_UPDATED'
  | 'SUPPLY_NOTA_UPLOADED'
  | 'SUPPLY_NOTA_APPROVED'
  | 'SUPPLY_NOTA_REJECTED'
  | 'PRODUCT_CREATED'
  | 'PRODUCT_UPDATED'
  | 'PRODUCT_STATUS_CHANGED';

export interface AuditLog {
  log_id: string;
  waktu: string;
  user_id: string | null;
  email: string;
  action_type: AuditAction;
  endpoint: string | null;
  ip_address: string;
  /** Ringkasan, mis. "TRX-20261210-0001 · diubah: tanggal". null untuk catatan lama. */
  keterangan: string | null;
  /** Data terkait (transaksi, supply, produk). */
  tautan: { jenis: 'penjualan' | 'supply' | 'produk'; id: string } | null;
}

export interface AuditLogQuery {
  q?: string;
  action_type?: AuditAction | '';
  tanggal_awal?: string;
  tanggal_akhir?: string;
  page?: number;
  per_page?: number;
}

// --------------------------------------------------------- verifikasi nota
export type NotaStatus = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';

/** Satu baris daftar Verifikasi Nota (gabungan penjualan + supply). */
export interface NotaItem {
  jenis: 'penjualan' | 'supply';
  id: string;
  nomor: string;
  tanggal: string;
  pihak: string;
  total_harga: number;
  nota_tipe: NotaTipe | null;
  nota_status: NotaStatus;
  nota_alasan_tolak: string | null;
  nota_diunggah_pada: string | null;
  nota_diverifikasi_oleh: string | null;
  nota_diverifikasi_pada: string | null;
  pencatat: string;
}

export interface NotaQuery {
  status?: NotaStatus | 'SEMUA';
  jenis?: 'penjualan' | 'supply';
  q?: string;
  page?: number;
  per_page?: number;
}

/** Notifikasi nota: menunggu = untuk Superadmin, ditolak = untuk Kasir. */
export interface NotaRingkasan {
  menunggu: number;
  ditolak: number;
}

// --------------------------------------------------------------------- UI
export interface ToastData {
  type: 'success' | 'error';
  message: string;
}

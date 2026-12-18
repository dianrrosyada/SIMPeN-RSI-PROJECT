export const PERAN = ['SUPERADMIN', 'ADMIN', 'KASIR'] as const;
export type Peran = (typeof PERAN)[number];

/** Baris tabel dbo.users. */
export interface UserRow {
  user_id: string;
  nama_lengkap: string;
  email: string;
  password_hash: string;
  peran: Peran;
  is_active: boolean;
  last_login_at: Date | null;
  created_at: Date;
}

/** Identitas pengguna yang sedang login (disimpan di res.locals.user). */
export interface AuthUser {
  user_id: string;
  nama_lengkap: string;
  email: string;
  peran: Peran;
}

export const AUDIT_ACTIONS = [
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
  'LOGOUT',
  'ACCESS_DENIED',
  'ACCOUNT_UPDATED',
  'PASSWORD_CHANGED',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_STATUS_CHANGED',
  'SALE_CREATED',
  'SALE_UPDATED',
  'SALE_NOTA_UPLOADED',
  'SALE_NOTA_APPROVED',
  'SALE_NOTA_REJECTED',
  'SUPPLY_CREATED',
  'SUPPLY_UPDATED',
  'SUPPLY_NOTA_UPLOADED',
  'SUPPLY_NOTA_APPROVED',
  'SUPPLY_NOTA_REJECTED',
  'PRODUCT_CREATED',
  'PRODUCT_UPDATED',
  'PRODUCT_STATUS_CHANGED',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** Status verifikasi nota oleh Superadmin. NULL di database = belum ada nota. */
export const NOTA_STATUS = ['MENUNGGU', 'DISETUJUI', 'DITOLAK'] as const;
export type NotaStatus = (typeof NOTA_STATUS)[number];

export interface FieldError {
  field: string;
  message: string;
}

export interface PageMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

/** Konteks request yang dipakai service untuk audit log. */
export interface RequestContext {
  ip: string;
  endpoint: string;
}

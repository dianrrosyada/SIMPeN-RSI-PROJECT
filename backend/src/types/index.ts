export const PERAN = ['SUPERADMIN', 'ADMIN', 'USER'] as const;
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

export type AuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'ACCESS_DENIED'
  | 'ACCOUNT_UPDATED'
  | 'PASSWORD_CHANGED'
  | 'USER_CREATED'
  | 'USER_UPDATED'
  | 'USER_STATUS_CHANGED';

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

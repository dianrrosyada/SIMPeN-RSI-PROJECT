import { roleLabels } from '../lib/permissions';
import { chip } from '../lib/styles';
import type { NotaStatus, Peran, StatusAktif } from '../types';

const pill = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap';

export function StatusBadge({ status }: { status: StatusAktif }) {
  const active = status === 'AKTIF';
  return (
    <span
      className={`${pill} ${
        active ? 'border-success/15 bg-success-bg text-success' : 'border-input/70 bg-[#efebf3] text-text-muted'
      }`}
    >
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}

const roleTone: Record<Peran, string> = {
  SUPERADMIN: 'border-primary-dark bg-primary-dark text-white',
  ADMIN: 'border-primary/20 bg-primary-soft text-primary-dark',
  KASIR: 'border-input bg-surface text-text-muted',
};

export function RoleBadge({ peran }: { peran: Peran }) {
  return <span className={`${pill} ${roleTone[peran]}`}>{roleLabels[peran]}</span>;
}

const notaTone: Record<NotaStatus, string> = {
  MENUNGGU: 'border-warning/30 bg-warning-bg text-warning',
  DISETUJUI: 'border-success/15 bg-success-bg text-success',
  DITOLAK: 'border-danger/20 bg-danger-bg text-danger',
};

const notaLabel: Record<NotaStatus, string> = {
  MENUNGGU: 'Menunggu konfirmasi',
  DISETUJUI: 'Sudah terkonfirmasi',
  DITOLAK: 'Ditolak — ganti nota',
};

/** Status verifikasi nota oleh Superadmin. */
export function NotaStatusBadge({ status }: { status: NotaStatus }) {
  return <span className={`${pill} ${notaTone[status]}`}>{notaLabel[status]}</span>;
}

/** Kategori produk sebagai chip ungu muda. */
export function CategoryBadge({ label }: { label: string }) {
  return <span className={chip}>{label}</span>;
}

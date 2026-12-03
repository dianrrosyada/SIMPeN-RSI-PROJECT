import { roleLabels } from '../lib/permissions';
<<<<<<< HEAD
import { chip } from '../lib/styles';
import type { Peran, StatusAktif } from '../types';

const pill = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap';

=======
import type { Peran, StatusAktif } from '../types';

>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
export function StatusBadge({ status }: { status: StatusAktif }) {
  const active = status === 'AKTIF';
  return (
    <span
<<<<<<< HEAD
      className={`${pill} ${
        active ? 'border-success/15 bg-success-bg text-success' : 'border-input/70 bg-[#efebf3] text-text-muted'
      }`}
    >
=======
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
        active ? 'bg-success-bg text-success' : 'bg-surface-muted text-text-muted'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-success' : 'bg-text-muted'}`} aria-hidden="true" />
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}

const roleTone: Record<Peran, string> = {
<<<<<<< HEAD
  SUPERADMIN: 'border-primary-dark bg-primary-dark text-white',
  ADMIN: 'border-primary/20 bg-primary-soft text-primary-dark',
  USER: 'border-input bg-surface text-text-muted',
};

export function RoleBadge({ peran }: { peran: Peran }) {
  return <span className={`${pill} ${roleTone[peran]}`}>{roleLabels[peran]}</span>;
}

/** Kategori produk sebagai chip ungu muda. */
export function CategoryBadge({ label }: { label: string }) {
  return <span className={chip}>{label}</span>;
=======
  SUPERADMIN: 'bg-sidebar text-sidebar-text',
  ADMIN: 'bg-primary text-white',
  USER: 'bg-surface-muted text-text',
};

export function RoleBadge({ peran }: { peran: Peran }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${roleTone[peran]}`}>
      {roleLabels[peran]}
    </span>
  );
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
}

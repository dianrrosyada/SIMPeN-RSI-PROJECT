import { roleLabels } from '../lib/permissions';
import type { Peran, StatusAktif } from '../types';

export function StatusBadge({ status }: { status: StatusAktif }) {
  const active = status === 'AKTIF';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
        active ? 'bg-success-bg text-success' : 'bg-surface-muted text-text-muted'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-success' : 'bg-text-muted'}`} aria-hidden="true" />
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}

const roleTone: Record<Peran, string> = {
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
}

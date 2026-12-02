import type { PageMeta } from '../types';
import Icon from './Icon';

interface PaginationProps {
  meta: PageMeta;
  onChange: (page: number) => void;
}

const navButton =
  'inline-flex h-9 items-center gap-1 rounded-control border border-border bg-surface px-3 text-sm font-bold text-text transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40';

export default function Pagination({ meta, onChange }: PaginationProps) {
  if (meta.total === 0) return null;
  const from = (meta.current_page - 1) * meta.per_page + 1;
  const to = Math.min(meta.current_page * meta.per_page, meta.total);

  return (
    <nav
      aria-label="Paginasi"
      className="mt-4 flex flex-col items-center justify-between gap-3 text-sm text-text-muted sm:flex-row"
    >
      <p>
        Menampilkan <span className="font-bold text-text">{from}</span>–<span className="font-bold text-text">{to}</span>{' '}
        dari <span className="font-bold text-text">{meta.total}</span> data
      </p>
      {meta.last_page > 1 ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={navButton}
            onClick={() => onChange(meta.current_page - 1)}
            disabled={meta.current_page <= 1}
          >
            <Icon name="chevronLeft" size={16} />
            Sebelumnya
          </button>
          <span className="px-1 tabular">
            {meta.current_page} / {meta.last_page}
          </span>
          <button
            type="button"
            className={navButton}
            onClick={() => onChange(meta.current_page + 1)}
            disabled={meta.current_page >= meta.last_page}
          >
            Berikutnya
            <Icon name="chevronRight" size={16} />
          </button>
        </div>
      ) : null}
    </nav>
  );
}

import type { ReactNode } from 'react';
import { buttonSecondary } from '../lib/styles';
import Icon, { Spinner } from './Icon';

/** Panel untuk keadaan memuat / gagal / kosong. */
export function LoadingState({ label = 'Memuat data…' }: { label?: string }) {
  return (
<<<<<<< HEAD
    <div className="flex items-center justify-center gap-3 rounded-card border border-border bg-surface px-6 py-12 text-sm text-text-muted shadow-card">
=======
    <div className="flex items-center justify-center gap-3 rounded-card border border-border bg-surface px-6 py-12 text-sm text-text-muted">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-card border border-danger/30 bg-danger-bg px-6 py-10 text-center"
    >
      <Icon name="alert" size={26} className="text-danger" />
<<<<<<< HEAD
      <p className="font-bold text-danger">{error.message}</p>
=======
      <div>
        <p className="font-bold text-danger">{error.message}</p>
        
      </div>
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
      {onRetry ? (
        <button type="button" className={buttonSecondary} onClick={onRetry}>
          <Icon name="refresh" size={16} />
          Coba lagi
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return (
<<<<<<< HEAD
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-input bg-surface px-6 py-12 text-center text-sm text-text-muted">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary-dark">
        <Icon name="inbox" size={24} />
      </span>
=======
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-sm text-text-muted">
      <Icon name="inbox" size={26} />
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
      <p>{message}</p>
      {children}
    </div>
  );
}

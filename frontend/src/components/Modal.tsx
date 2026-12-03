import { useEffect, useId, useRef, type ReactNode } from 'react';
import Icon from './Icon';

interface ModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  /** Saat menyimpan, modal tidak bisa ditutup dengan Esc / klik latar. */
  busy?: boolean;
  size?: 'md' | 'lg';
}

export default function Modal({ title, description, onClose, children, busy = false, size = 'md' }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const first = panelRef.current?.querySelector<HTMLElement>('input, select, textarea, button');
    first?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [busy, onClose]);

  return (
<<<<<<< HEAD
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-sidebar/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-6">
=======
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-sidebar/50 p-0 sm:items-center sm:p-6">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
      <div className="absolute inset-0" onClick={busy ? undefined : onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
<<<<<<< HEAD
        className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-dialog border border-border bg-surface shadow-dialog sm:rounded-dialog ${
          size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border bg-linear-to-br from-primary-soft/80 via-primary-softer to-surface px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="font-heading text-xl font-black tracking-tight text-text">
=======
        className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-dialog bg-surface p-5 shadow-dialog sm:rounded-dialog sm:p-7 ${
          size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg'
        }`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="font-heading text-xl font-bold text-text">
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
              {title}
            </h2>
            {description ? <p className="mt-1 text-sm text-text-muted">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
<<<<<<< HEAD
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/10 bg-primary-soft text-primary-dark transition hover:bg-primary/15 disabled:opacity-40"
            aria-label="Tutup"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
=======
            className="-m-1.5 rounded-control p-1.5 text-text-muted transition hover:bg-surface-muted hover:text-text disabled:opacity-40"
            aria-label="Tutup"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
      </div>
    </div>
  );
}

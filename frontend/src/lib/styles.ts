// Kumpulan kelas Tailwind yang dipakai berulang. Seluruh warna berasal dari @theme di index.css.

const inputBase =
  'w-full h-11 rounded-control border bg-surface px-3.5 text-sm text-text outline-none transition placeholder:text-text-muted/80 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-surface-muted/50 disabled:opacity-70';

export function inputClass(hasError: boolean): string {
  return `${inputBase} ${hasError ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-input'}`;
}

export const buttonPrimary =
  'inline-flex h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60';

export const buttonSecondary =
  'inline-flex h-11 items-center justify-center gap-2 rounded-control border border-input bg-surface px-5 text-sm font-bold text-text transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60';

export const buttonDanger =
  'inline-flex h-11 items-center justify-center gap-2 rounded-control bg-danger px-5 text-sm font-bold text-white transition hover:bg-danger/90 disabled:cursor-not-allowed disabled:opacity-60';

export const buttonGhost =
  'inline-flex h-8 items-center justify-center gap-1.5 rounded-control px-2.5 text-xs font-bold text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50';

export const cardBase = 'rounded-card border border-border bg-surface shadow-card';

export const noteBox = 'rounded-control bg-surface-muted px-4 py-3 text-sm text-text';

// Tabel ala mockup: header krem, baris dipisah garis tipis.
// `relative`: elemen sr-only (absolute) di dalam tabel ikut terpotong oleh area scroll,
// sehingga tidak melebarkan halaman di layar sempit.
export const tableWrap = 'relative overflow-x-auto rounded-card border border-border bg-surface';
export const tableBase = 'w-full min-w-[640px] border-collapse text-left text-sm';
export const thBase = 'bg-surface-muted px-4 py-3 font-bold text-text';
export const tdBase = 'border-t border-border px-4 py-3 align-top';

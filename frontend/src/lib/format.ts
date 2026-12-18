const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

/** 21700 -> "Rp 21.700" */
export function formatRupiah(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '-';
  return rupiahFormatter.format(value).replace(/\u00a0/g, ' ');
}

/** "2026-11-13" -> "13/11/2026" (format dd/mm/yyyy sesuai FSD). */
export function formatTanggal(isoDate: string | null | undefined): string {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '-';
  return dateFormatter.format(new Date(y, m - 1, d));
}

/** Waktu ISO dengan offset (+07:00) -> "13 Nov 2026 10.15" WIB. */
export function formatWaktu(iso: string | null | undefined): string {
  if (!iso) return '-';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '-' : dateTimeFormatter.format(date);
}

/** Hari ini menurut waktu Jakarta (WIB), format YYYY-MM-DD. Sama dengan aturan backend. */
export function todayIso(): string {
  return toIsoDate(new Date());
}

export function toIsoDate(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** Batas tanggal pencatatan ke belakang (hari). Sama dengan aturan backend. */
export const MAX_HARI_MUNDUR = 14;

/** Tanggal paling lampau yang boleh dicatat (hari ini - MAX_HARI_MUNDUR). */
export function earliestIso(): string {
  const [y, m, d] = todayIso().split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - MAX_HARI_MUNDUR)).toISOString().slice(0, 10);
}

/** Tanggal 1 bulan berjalan. Dipakai sebagai default periode rekap. */
export function firstDayOfMonthIso(): string {
  const now = new Date();
  return toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1));
}

export const kedudukanLabel = { PERORANGAN: 'Perorangan', KELOMPOK: 'Kelompok' } as const;

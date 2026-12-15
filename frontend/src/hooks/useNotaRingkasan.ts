import { useEffect, useSyncExternalStore } from 'react';
import { useAuth } from '../context/authContext';
import { getNotaRingkasan } from '../lib/api';
import { canRecordTransactions } from '../lib/permissions';
import type { NotaRingkasan } from '../types';

/*
 * Notifikasi nota. Satu penyimpanan bersama dipakai menu samping dan Beranda, jadi
 * hanya ada satu polling walau banyak komponen memakainya.
 *  - Superadmin: jumlah nota yang menunggu verifikasi
 *  - Kasir     : jumlah nota yang ditolak dan perlu diunggah ulang
 * Diperbarui tiap 60 detik, saat jendela kembali aktif, dan seketika setelah
 * ada nota yang diunggah atau diputuskan (refreshNotaRingkasan).
 */
const KOSONG: NotaRingkasan = { menunggu: 0, ditolak: 0 };
const INTERVAL_MS = 60_000;

let state: NotaRingkasan = KOSONG;
const listeners = new Set<() => void>();
let pelanggan = 0;
let timer: ReturnType<typeof setInterval> | null = null;
let permintaan = 0;

const set = (next: NotaRingkasan) => {
  if (next.menunggu === state.menunggu && next.ditolak === state.ditolak) return;
  state = next;
  listeners.forEach((l) => l());
};

/** Ambil angka terbaru. Gagal (mis. jaringan putus) diabaikan: angka lama tetap tampil. */
export async function refreshNotaRingkasan(): Promise<void> {
  const saya = ++permintaan;
  try {
    const response = await getNotaRingkasan();
    if (saya === permintaan) set(response.data);
  } catch {
    // notifikasi bersifat pelengkap; kegagalan tidak perlu mengganggu pengguna
  }
}

const saatFokus = () => {
  if (document.visibilityState === 'visible') void refreshNotaRingkasan();
};

function mulai() {
  void refreshNotaRingkasan();
  timer = setInterval(saatFokus, INTERVAL_MS);
  window.addEventListener('focus', saatFokus);
  document.addEventListener('visibilitychange', saatFokus);
}

function berhenti() {
  if (timer) clearInterval(timer);
  timer = null;
  window.removeEventListener('focus', saatFokus);
  document.removeEventListener('visibilitychange', saatFokus);
  permintaan++;
  set(KOSONG);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Hitungan nota untuk pengguna yang sedang login (nol bila perannya tidak berhak). */
export function useNotaRingkasan(): NotaRingkasan {
  const { user } = useAuth();
  const aktif = canRecordTransactions(user);
  const userId = user?.user_id ?? null;

  useEffect(() => {
    if (!aktif) return;
    if (pelanggan++ === 0) mulai();
    else void refreshNotaRingkasan();
    return () => {
      if (--pelanggan === 0) berhenti();
    };
  }, [aktif, userId]);

  const nilai = useSyncExternalStore(
    subscribe,
    () => state,
    () => KOSONG,
  );
  return aktif ? nilai : KOSONG;
}

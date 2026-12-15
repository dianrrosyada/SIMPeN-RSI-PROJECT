import { useState } from 'react';
import { useToast } from '../context/toastContext';
import { refreshNotaRingkasan } from '../hooks/useNotaRingkasan';
import { verifyNota, type NotaJenis } from '../lib/api';
import { getErrorMessage } from '../lib/errors';
import { buttonGhost, buttonGhostDanger } from '../lib/styles';
import ConfirmDialog from './ConfirmDialog';
import Icon from './Icon';
import TolakNotaDialog from './KeputusanNotaDialog';

interface NotaVerifikasiAksiProps {
  jenis: NotaJenis;
  id: string;
  nomor: string;
  /** Dipanggil setelah keputusan tersimpan (muat ulang data). */
  onDone: () => void;
  /** Tombol kecil (tabel) atau biasa (panel detail). */
  compact?: boolean;
}

/**
 * Tombol "Setujui" dan "Tolak" untuk Superadmin beserta popup konfirmasinya.
 * Menyetujui meminta konfirmasi Ya/Batal; menolak meminta alasan.
 */
export default function NotaVerifikasiAksi({ jenis, id, nomor, onDone, compact = false }: NotaVerifikasiAksiProps) {
  const { show } = useToast();
  const [dialog, setDialog] = useState<'setuju' | 'tolak' | null>(null);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  const putuskan = async (keputusan: 'SETUJU' | 'TOLAK', alasan?: string) => {
    setBusy(true);
    setServerError('');
    try {
      const res = await verifyNota(jenis, id, { keputusan, alasan });
      show({ type: 'success', message: res.message || (keputusan === 'SETUJU' ? 'Nota disetujui.' : 'Nota ditolak.') });
      setDialog(null);
      void refreshNotaRingkasan();
      onDone();
    } catch (error) {
      const message = getErrorMessage(error);
      if (keputusan === 'TOLAK') setServerError(message);
      else {
        show({ type: 'error', message });
        setDialog(null);
      }
      // Nota mungkin sudah diputuskan di tempat lain: segarkan tampilan.
      void refreshNotaRingkasan();
      onDone();
    } finally {
      setBusy(false);
    }
  };

  const kelas = compact ? buttonGhost : 'inline-flex h-10 items-center justify-center gap-2 rounded-control border border-success/30 bg-success-bg px-4 text-sm font-bold text-success transition hover:brightness-95 disabled:opacity-60';
  const kelasTolak = compact
    ? buttonGhostDanger
    : 'inline-flex h-10 items-center justify-center gap-2 rounded-control border border-danger/30 bg-danger-bg px-4 text-sm font-bold text-danger transition hover:brightness-95 disabled:opacity-60';

  return (
    <>
      <button type="button" className={kelas} onClick={() => setDialog('setuju')} disabled={busy}>
        <Icon name="check" size={15} />
        Setujui
      </button>
      <button type="button" className={kelasTolak} onClick={() => setDialog('tolak')} disabled={busy}>
        <Icon name="close" size={15} />
        Tolak
      </button>

      {dialog === 'setuju' ? (
        <ConfirmDialog
          title="Setujui nota?"
          message={`Pastikan nota ${nomor} sudah Anda periksa dan sesuai dengan data yang dicatat. Nota yang disetujui tidak dapat diganti lagi.`}
          confirmLabel="Ya, setujui"
          busy={busy}
          onConfirm={() => void putuskan('SETUJU')}
          onCancel={() => setDialog(null)}
        />
      ) : null}
      {dialog === 'tolak' ? (
        <TolakNotaDialog
          nomor={nomor}
          busy={busy}
          serverError={serverError}
          onSubmit={(alasan) => void putuskan('TOLAK', alasan)}
          onCancel={() => {
            setDialog(null);
            setServerError('');
          }}
        />
      ) : null}
    </>
  );
}

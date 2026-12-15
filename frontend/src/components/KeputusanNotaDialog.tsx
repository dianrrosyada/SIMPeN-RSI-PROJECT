import { useState, type FormEvent } from 'react';
import { buttonDanger, buttonSecondary, inputClass } from '../lib/styles';
import FormField from './FormField';
import { Spinner } from './Icon';
import Modal from './Modal';

export const ALASAN_MIN = 5;
export const ALASAN_MAX = 300;

interface TolakNotaDialogProps {
  /** Mis. "TRX-20261215-0001". */
  nomor: string;
  busy?: boolean;
  onSubmit: (alasan: string) => void;
  onCancel: () => void;
  /** Pesan galat dari server (mis. nota sudah diputuskan oleh orang lain). */
  serverError?: string;
}

/** Popup Superadmin untuk menolak nota. Alasan wajib diisi supaya pengunggah tahu apa yang harus diperbaiki. */
export default function TolakNotaDialog({ nomor, busy = false, onSubmit, onCancel, serverError }: TolakNotaDialogProps) {
  const [alasan, setAlasan] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const teks = alasan.trim();
    if (!teks) return setError('Alasan penolakan wajib diisi.');
    if (teks.length < ALASAN_MIN) return setError(`Alasan penolakan minimal ${ALASAN_MIN} karakter.`);
    if (teks.length > ALASAN_MAX) return setError(`Alasan penolakan maksimal ${ALASAN_MAX} karakter.`);
    setError('');
    onSubmit(teks);
  };

  const pesan = error || serverError || '';

  return (
    <Modal
      title="Tolak nota"
      description={`Nota ${nomor} akan ditolak. Pengunggah perlu mengunggah ulang nota yang benar.`}
      onClose={onCancel}
      busy={busy}
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormField id="alasan-tolak" label="Alasan penolakan" required error={pesan} hint={`${alasan.trim().length}/${ALASAN_MAX} karakter`}>
          <textarea
            id="alasan-tolak"
            rows={4}
            maxLength={ALASAN_MAX}
            className={`${inputClass(Boolean(pesan))} h-auto resize-y py-2.5`}
            placeholder="Contoh: Foto nota buram, total pada nota tidak sama dengan yang dicatat."
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            aria-invalid={pesan ? true : undefined}
            aria-describedby={pesan ? 'alasan-tolak-error' : 'alasan-tolak-hint'}
          />
        </FormField>
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <button type="button" className={buttonSecondary} onClick={onCancel} disabled={busy}>
            Batal
          </button>
          <button type="submit" className={buttonDanger} disabled={busy}>
            {busy ? <Spinner size={16} /> : null}
            Tolak nota
          </button>
        </div>
      </form>
    </Modal>
  );
}

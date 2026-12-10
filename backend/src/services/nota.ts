import { promises as fs } from 'fs';
import path from 'path';
import { env } from '../config/env';
import { Errors } from '../utils/appError';
import { logger } from '../utils/logger';

/*
 * Penyimpanan file nota (bukti transaksi/supply) di folder server (UPLOAD_DIR).
 * Database hanya menyimpan path relatif, mis. nota/transaksi/<id>-<waktu>.pdf.
 * Validasi: JPG / PNG / PDF, maksimal 2 MB (batas ukuran dicek multer).
 */

export interface NotaFile {
  buffer: Buffer;
  size: number;
}

export const NOTA_MAX_BYTES = 2 * 1024 * 1024;

const TIPE = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  png: 'image/png',
} as const;
type Ekstensi = keyof typeof TIPE;

/**
 * Jenis file dari isi (magic bytes), bukan dari nama/mimetype kiriman klien
 * yang bisa dipalsukan. null = bukan JPG/PNG/PDF.
 */
export const deteksiJenis = (buf: Buffer): Ekstensi | null => {
  if (buf.length >= 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'png';
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  return null;
};

const uploadRoot = (): string => path.resolve(env.UPLOAD_DIR);

/** Simpan file, kembalikan path relatif (pemisah '/'). */
export const simpanNota = async (jenis: 'transaksi' | 'supply', id: string, file: NotaFile): Promise<string> => {
  if (file.size > NOTA_MAX_BYTES) throw Errors.notaTooLarge();
  const ext = deteksiJenis(file.buffer);
  if (!ext) throw Errors.notaInvalid();

  const folder = path.join(uploadRoot(), 'nota', jenis);
  await fs.mkdir(folder, { recursive: true });
  const nama = `${id.toLowerCase()}-${Date.now()}.${ext}`;
  await fs.writeFile(path.join(folder, nama), file.buffer, { flag: 'wx' });
  return `nota/${jenis}/${nama}`;
};

/** Path relatif -> absolut, dan pastikan tetap di dalam UPLOAD_DIR (cegah path traversal). */
const absolut = (rel: string): string => {
  const root = uploadRoot();
  const full = path.resolve(root, rel);
  if (!full.startsWith(root + path.sep)) throw Errors.notFound();
  return full;
};

/** Hapus file nota yang tidak jadi dipakai. Kegagalan hanya dicatat, tidak menggagalkan operasi. */
export const hapusNota = async (rel: string | null): Promise<void> => {
  if (!rel) return;
  try {
    await fs.unlink(absolut(rel));
  } catch (e) {
    logger.warn('Gagal menghapus nota lama', { path: rel, error: (e as Error).message });
  }
};

export const notaTipe = (rel: string | null): string | null => {
  if (!rel) return null;
  const ext = path.extname(rel).slice(1).toLowerCase() as Ekstensi;
  return TIPE[ext] ?? null;
};

/** Lokasi file untuk dikirim ke klien. 404 bila belum ada nota. */
export const lokasiNota = async (rel: string | null, nomor: string) => {
  if (!rel) throw Errors.notaNotFound();
  const full = absolut(rel);
  try {
    await fs.access(full);
  } catch {
    throw Errors.notaNotFound();
  }
  const ext = path.extname(full).slice(1).toLowerCase();
  return {
    path: full,
    contentType: notaTipe(rel) ?? 'application/octet-stream',
    downloadName: `nota-${nomor.replace(/[^A-Za-z0-9-]/g, '_')}.${ext}`,
  };
};

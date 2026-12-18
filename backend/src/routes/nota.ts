import { Router } from 'express';
import { listNota, listNotaDitolak, ringkasan, verifyNota } from '../controllers/nota';
import { authorize } from '../middleware/authorize';
import { AKSES_TRANSAKSI, AKSES_VERIFIKASI_NOTA } from '../config/roles';

// Sudah dipasang di belakang `authenticate` pada routes/index.ts.
const router = Router();

/**
 * @swagger
 * /nota/ringkasan:
 *   get:
 *     summary: Jumlah nota menunggu verifikasi dan nota ditolak — untuk notifikasi (SUPERADMIN, KASIR)
 *     description: |
 *       `menunggu` = nota yang perlu diverifikasi Superadmin. `ditolak` = nota yang ditolak dan perlu diunggah ulang.
 *     tags: [Nota]
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccess'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         menunggu: { type: integer, example: 3 }
 *                         ditolak: { type: integer, example: 1 }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
router.get('/ringkasan', authorize(...AKSES_TRANSAKSI), ringkasan);

/**
 * @swagger
 * /nota/ditolak:
 *   get:
 *     summary: Nota yang ditolak dan perlu diunggah ulang — untuk notifikasi Beranda (SUPERADMIN, KASIR)
 *     tags: [Nota]
 *     responses:
 *       200: { description: OK }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
router.get('/ditolak', authorize(...AKSES_TRANSAKSI), listNotaDitolak);

/**
 * @swagger
 * /nota:
 *   get:
 *     summary: Daftar nota penjualan dan supply untuk diverifikasi (SUPERADMIN)
 *     description: Default menampilkan nota berstatus MENUNGGU (terlama di atas).
 *     tags: [Nota]
 *     parameters:
 *       - { in: query, name: status, schema: { type: string, enum: [MENUNGGU, DISETUJUI, DITOLAK, SEMUA] }, description: 'Default MENUNGGU; SEMUA = semua status' }
 *       - { in: query, name: jenis, schema: { type: string, enum: [penjualan, supply] } }
 *       - { in: query, name: q, schema: { type: string }, description: Cari nomor, nama konsumen/supplier, atau pencatat }
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PerPage'
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccess'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           jenis: { type: string, enum: [penjualan, supply] }
 *                           id: { type: string, format: uuid }
 *                           nomor: { type: string }
 *                           tanggal: { type: string, format: date }
 *                           pihak: { type: string }
 *                           total_harga: { type: number }
 *                           nota_tipe: { type: string, nullable: true }
 *                           nota_status: { type: string, enum: [MENUNGGU, DISETUJUI, DITOLAK] }
 *                           nota_alasan_tolak: { type: string, nullable: true }
 *                           nota_diunggah_pada: { type: string, format: date-time }
 *                           nota_diverifikasi_oleh: { type: string, nullable: true }
 *                           nota_diverifikasi_pada: { type: string, format: date-time, nullable: true }
 *                           pencatat: { type: string }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       422: { $ref: '#/components/responses/ValidationError' }
 */
router.get('/', authorize(...AKSES_VERIFIKASI_NOTA), listNota);

/**
 * @swagger
 * /nota/{jenis}/{id}/verifikasi:
 *   patch:
 *     summary: Setujui atau tolak nota (SUPERADMIN; tolak wajib beralasan)
 *     tags: [Nota]
 *     parameters:
 *       - { in: path, name: jenis, required: true, schema: { type: string, enum: [sales, supplies] } }
 *       - { in: path, name: id, required: true, schema: { type: string, format: uuid } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [keputusan]
 *             properties:
 *               keputusan: { type: string, enum: [SETUJU, TOLAK] }
 *               alasan: { type: string, maxLength: 300, description: 'Wajib bila keputusan TOLAK' }
 *     responses:
 *       200: { description: OK }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { description: Nota sudah diverifikasi }
 *       422: { $ref: '#/components/responses/ValidationError' }
 */
router.patch('/:jenis/:id/verifikasi', authorize(...AKSES_VERIFIKASI_NOTA), verifyNota);

export default router;

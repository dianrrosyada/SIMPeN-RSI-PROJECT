import { Router } from 'express';
import { createSupply, deleteSupply, getSupply, listSupplies, updateSupply } from '../controllers/supplies';
import { authorize } from '../middleware/authorize';
import { PENGELOLA_DATA, SEMUA_PERAN } from '../config/roles';

// Sudah dipasang di belakang `authenticate` pada routes/index.ts.
const router = Router();

/**
 * @swagger
 * /supplies:
 *   post:
 *     summary: Catat data supply (SUPERADMIN, ADMIN)
 *     description: |
 *       Total = Σ jumlah × harga_beli_satuan dihitung server. Sistem tidak mengelola stok/pembayaran.
 *       Produk harus AKTIF. USER ditolak 403.
 *     tags: [Supplies]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SupplyCreate' }
 *     responses:
 *       201:
 *         description: Supply berhasil dicatat
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccess'
 *                 - type: object
 *                   properties:
 *                     data: { $ref: '#/components/schemas/Supply' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/NumberTaken' }
 *       422:
 *         description: ERR-VAL-01 (kolom wajib) / ERR-VAL-02 (jumlah / harga beli > 0) / ERR-VAL-04 (produk tidak terdaftar / nonaktif)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiError' }
 *       500: { $ref: '#/components/responses/SaveFailed' }
 */
router.post('/', authorize(...PENGELOLA_DATA), createSupply);

/**
 * @swagger
 * /supplies:
 *   get:
 *     summary: Riwayat supply + cari/filter (semua peran)
 *     description: Terbaru lebih dulu. Beberapa filter digabung logika AND. Hasil kosong tetap 200 dengan data [].
 *     tags: [Supplies]
 *     parameters:
 *       - { in: query, name: q, schema: { type: string }, description: Cari parsial No. supply ATAU nama supplier }
 *       - { in: query, name: no_supply, schema: { type: string } }
 *       - { in: query, name: nama_supplier, schema: { type: string } }
 *       - { in: query, name: produk, schema: { type: string }, description: Nama produk }
 *       - $ref: '#/components/parameters/TanggalAwal'
 *       - $ref: '#/components/parameters/TanggalAkhir'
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
 *                     data: { type: array, items: { $ref: '#/components/schemas/SupplyListItem' } }
 *                     meta: { $ref: '#/components/schemas/PageMeta' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       422: { $ref: '#/components/responses/PeriodError' }
 */
router.get('/', authorize(...SEMUA_PERAN), listSupplies);

/**
 * @swagger
 * /supplies/{id}:
 *   get:
 *     summary: Detail supply (semua peran)
 *     tags: [Supplies]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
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
 *                     data: { $ref: '#/components/schemas/Supply' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', authorize(...SEMUA_PERAN), getSupply);

/**
 * @swagger
 * /supplies/{id}:
 *   patch:
 *     summary: Koreksi supply, total dihitung ulang (SUPERADMIN, ADMIN)
 *     description: Nomor milik supply ini sendiri tidak dianggap duplikat.
 *     tags: [Supplies]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SupplyUpdate' }
 *     responses:
 *       200:
 *         description: Koreksi supply berhasil disimpan
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiSuccess'
 *                 - type: object
 *                   properties:
 *                     data: { $ref: '#/components/schemas/Supply' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/NumberTaken' }
 *       422: { $ref: '#/components/responses/ValidationError' }
 *       500: { $ref: '#/components/responses/SaveFailed' }
 */
router.patch('/:id', authorize(...PENGELOLA_DATA), updateSupply);

/**
 * @swagger
 * /supplies/{id}:
 *   delete:
 *     summary: Hapus supply - SELALU ditolak (405)
 *     tags: [Supplies]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       405: { $ref: '#/components/responses/DeleteRejected' }
 */
router.delete('/:id', deleteSupply);

export default router;

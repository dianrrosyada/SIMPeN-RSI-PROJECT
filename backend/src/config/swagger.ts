import fs from 'fs';
import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

const errorResponse = (description: string, example?: { error_code: string; message: string }) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ApiError' },
      ...(example ? { example: { status: 'error', ...example, errors: null } } : {}),
    },
  },
});

const PERAN = ['SUPERADMIN', 'ADMIN', 'KASIR'];
const uuid = { type: 'string', format: 'uuid' };
const uang = { type: 'number', format: 'decimal', description: 'Rupiah, decimal(14,2), sudah termasuk pajak' };
const tanggal = { type: 'string', format: 'date', example: '2026-11-13' };
const waktu = { type: 'string', example: '2026-11-13T10:15:00.000+07:00' };

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SIMPeN API',
      version: '1.0.0',
      description:
        'Sistem Informasi Manajemen Penjualan (SIMPeN) - CV. Barokah Media Globalindo.\n\n' +
        '3 peran: **SUPERADMIN** (pemilik, semua fitur), **ADMIN** (kelola pengguna & lihat daftar produk), ' +
        '**KASIR** (semua fitur kecuali rekap & kelola pengguna).\n\n' +
        '**Cara mencoba:** (1) jalankan `POST /auth/login`, (2) salin `data.token`, ' +
        '(3) klik **Authorize** lalu tempel token, (4) coba endpoint lain.\n\n' +
        'Produk, transaksi, dan supply **tidak pernah dihapus**: `DELETE` selalu dijawab 405 `ERR-BIZ-01`.',
    },
    servers: [{ url: `http://localhost:${env.PORT}/api/v1`, description: 'Local development' }],
    tags: [
      { name: 'Auth', description: 'Login, logout, sesi aktif' },
      { name: 'Account', description: 'Akun milik sendiri (semua peran)' },
      { name: 'Users', description: 'Pengelolaan pengguna (SUPERADMIN & ADMIN)' },
      { name: 'Products', description: 'Master produk — baca: semua peran · tulis: SUPERADMIN & ADMIN' },
      { name: 'Price Histories', description: 'Histori perubahan harga — read-only, semua peran' },
      { name: 'Sales', description: 'Transaksi penjualan — baca: semua peran · tulis: SUPERADMIN & ADMIN' },
      { name: 'Supplies', description: 'Data supply — baca: semua peran · tulis: SUPERADMIN & ADMIN' },
      { name: 'Reports', description: 'Rekap per periode — hanya SUPERADMIN' },
      { name: 'Audit Log', description: 'Catatan audit (read-only) — hanya SUPERADMIN' },
    ],
    // Default: semua endpoint butuh JWT. Endpoint public menimpa dengan `security: []`.
    security: [{ bearerAuth: [] }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      parameters: {
        IdPath: { in: 'path', name: 'id', required: true, schema: uuid, description: 'UUID' },
        Page: { in: 'query', name: 'page', schema: { type: 'integer', default: 1, minimum: 1 } },
        PerPage: { in: 'query', name: 'per_page', schema: { type: 'integer', default: 15, minimum: 1, maximum: 100 } },
        TanggalAwal: { in: 'query', name: 'tanggal_awal', schema: tanggal, description: 'YYYY-MM-DD' },
        TanggalAkhir: {
          in: 'query',
          name: 'tanggal_akhir',
          schema: tanggal,
          description: 'YYYY-MM-DD, harus ≥ tanggal_awal',
        },
        TanggalAwalWajib: {
          in: 'query',
          name: 'tanggal_awal',
          required: true,
          schema: { ...tanggal, example: '2026-11-01' },
        },
        TanggalAkhirWajib: {
          in: 'query',
          name: 'tanggal_akhir',
          required: true,
          schema: { ...tanggal, example: '2026-11-30' },
        },
      },
      schemas: {
        ApiSuccess: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'success' },
            data: { nullable: true },
            message: { type: 'string', example: 'OK' },
            errors: { nullable: true, example: null },
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'error' },
            error_code: { type: 'string', example: 'ERR-AUTH-01' },
            message: { type: 'string', example: 'Anda harus login untuk mengakses halaman ini.' },
            errors: {
              type: 'array',
              nullable: true,
              items: {
                type: 'object',
                properties: { field: { type: 'string' }, message: { type: 'string' } },
              },
            },
          },
        },
        PageMeta: {
          type: 'object',
          properties: {
            current_page: { type: 'integer', example: 1 },
            per_page: { type: 'integer', example: 15 },
            total: { type: 'integer', example: 3 },
            last_page: { type: 'integer', example: 1 },
          },
        },

        // ---------------------------------------------------------- user
        User: {
          type: 'object',
          properties: {
            user_id: uuid,
            nama_lengkap: { type: 'string', example: 'Budi Santoso' },
            email: { type: 'string', format: 'email', example: 'pemilik@simpen.test' },
            peran: { type: 'string', enum: PERAN },
            status: { type: 'string', enum: ['AKTIF', 'NONAKTIF'] },
            last_login_at: { ...waktu, nullable: true },
            created_at: waktu,
          },
        },
        Me: {
          type: 'object',
          properties: {
            user_id: uuid,
            nama_lengkap: { type: 'string' },
            email: { type: 'string' },
            peran: { type: 'string', enum: PERAN },
            menu: { type: 'array', items: { type: 'string' }, example: ['dashboard', 'produk', 'akun'] },
          },
        },
        LoginResult: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            token_type: { type: 'string', example: 'Bearer' },
            expires_in: { type: 'integer', example: 86400 },
            user: {
              type: 'object',
              properties: {
                user_id: uuid,
                nama_lengkap: { type: 'string' },
                email: { type: 'string' },
                peran: { type: 'string', enum: PERAN },
              },
            },
            menu: { type: 'array', items: { type: 'string' } },
          },
        },

        // -------------------------------------------------------- produk
        Product: {
          type: 'object',
          properties: {
            produk_id: uuid,
            nama_produk: { type: 'string', example: 'Buku HET Kumer Kemendikdasmen SD - Matematika Kelas 1' },
            kategori: { type: 'string', example: 'Buku' },
            satuan: { type: 'string', example: 'eksemplar' },
            harga_modal: {
              ...uang,
              nullable: true,
              example: 17000,
              description: 'Harga masuk (harga beli dari supplier)',
            },
            harga_jual: {
              ...uang,
              example: 21700,
              description: 'Dihitung server: (harga masuk + operasional 5% + untung 10%) + PPN 11%',
            },
            rincian_harga: {
              type: 'object',
              nullable: true,
              properties: {
                harga_modal: { ...uang, example: 17000 },
                biaya_operasional: { ...uang, example: 850 },
                untung: { ...uang, example: 1700 },
                harga_sebelum_ppn: { ...uang, example: 19550 },
                ppn: { ...uang, example: 2151 },
                harga_jual: { ...uang, example: 21701 },
              },
            },
            status: { type: 'string', enum: ['AKTIF', 'NONAKTIF'] },
            created_at: waktu,
            updated_at: waktu,
          },
        },
        ProductCreate: {
          type: 'object',
          required: ['nama_produk', 'kategori', 'satuan', 'harga_modal', 'status'],
          properties: {
            nama_produk: { type: 'string', maxLength: 150, example: 'Pulpen Gel Hitam 0.5mm' },
            kategori: { type: 'string', maxLength: 50, example: 'ATK' },
            satuan: { type: 'string', maxLength: 30, example: 'pcs' },
            harga_modal: { ...uang, minimum: 0, exclusiveMinimum: true, example: 3000, description: 'Harga masuk' },
            status: { type: 'string', enum: ['AKTIF', 'NONAKTIF'], example: 'AKTIF' },
          },
        },
        ProductUpdate: {
          type: 'object',
          description: 'Hanya field yang dikirim yang diubah.',
          properties: {
            nama_produk: { type: 'string', maxLength: 150 },
            kategori: { type: 'string', maxLength: 50 },
            satuan: { type: 'string', maxLength: 30 },
            harga_modal: {
              ...uang,
              minimum: 0,
              exclusiveMinimum: true,
              example: 3500,
              description: 'Harga masuk baru',
            },
          },
        },
        PriceHistory: {
          type: 'object',
          properties: {
            riwayat_id: uuid,
            produk_id: uuid,
            nama_produk: { type: 'string' },
            harga_lama: { ...uang, nullable: true, example: 3500, description: 'NULL untuk harga awal produk baru' },
            harga_baru: { ...uang, example: 4000 },
            harga_modal_lama: { ...uang, nullable: true, example: 2700 },
            harga_modal_baru: { ...uang, nullable: true, example: 3134 },
            waktu_perubahan: waktu,
            diubah_oleh: { type: 'string', example: 'Rina Wulandari', description: 'Nama pengguna pengubah' },
          },
        },

        // ----------------------------------------------------- transaksi
        SaleItem: {
          type: 'object',
          properties: {
            detail_id: uuid,
            produk_id: uuid,
            nama_produk: { type: 'string' },
            satuan: { type: 'string', example: 'eksemplar' },
            jumlah: { type: 'integer', example: 10 },
            harga_satuan: { ...uang, example: 21700, description: 'Snapshot harga saat dicatat' },
            subtotal: { ...uang, example: 217000 },
          },
        },
        Sale: {
          type: 'object',
          properties: {
            transaksi_id: uuid,
            no_transaksi: { type: 'string', example: 'TRX-20261205-0001' },
            tanggal,
            nama_konsumen: { type: 'string', example: 'SD Negeri 1 Surakarta' },
            kedudukan_konsumen: { type: 'string', enum: ['PERORANGAN', 'KELOMPOK'] },
            items: { type: 'array', items: { $ref: '#/components/schemas/SaleItem' } },
            total_harga: { ...uang, example: 217000 },
            waktu_pencatatan: waktu,
            dicatat_oleh: uuid,
            pencatat: { type: 'string', example: 'Rina Wulandari' },
            nota_tipe: { type: 'string', nullable: true, enum: ['image/jpeg', 'image/png', 'application/pdf'] },
          },
        },
        SaleListItem: {
          type: 'object',
          properties: {
            transaksi_id: uuid,
            no_transaksi: { type: 'string' },
            tanggal,
            nama_konsumen: { type: 'string' },
            kedudukan_konsumen: { type: 'string', enum: ['PERORANGAN', 'KELOMPOK'] },
            total_harga: uang,
            daftar_produk: { type: 'string', example: 'Matematika Kelas 1, IPAS Kelas 4' },
            waktu_pencatatan: waktu,
            pencatat: { type: 'string' },
          },
        },
        SaleCreate: {
          type: 'object',
          required: ['tanggal', 'nama_konsumen', 'kedudukan_konsumen', 'items'],
          description:
            'no_transaksi dan harga_satuan TIDAK dikirim: server membuat nomor (TRX-YYYYMMDD-0001; YYYYMMDD = tanggal pencatatan WIB, bukan tanggal transaksi), ' +
            'memakai harga jual berlaku (sudah termasuk PPN), dan menghitung total.',
          properties: {
            tanggal,
            nama_konsumen: { type: 'string', maxLength: 150, example: 'SD Negeri 1 Surakarta' },
            kedudukan_konsumen: { type: 'string', enum: ['PERORANGAN', 'KELOMPOK'], example: 'KELOMPOK' },
            items: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['produk_id', 'jumlah'],
                properties: {
                  produk_id: { ...uuid, example: 'FD29C435-ED03-550B-9611-31C9ED1FBCB5' },
                  jumlah: { type: 'integer', minimum: 1, example: 10 },
                },
              },
            },
          },
        },
        SaleUpdate: {
          type: 'object',
          description:
            'Semua opsional. Jika `items` dikirim, menggantikan seluruh item lama (min 1). ' +
            'Item dengan detail_id & produk_id sama mempertahankan harga_satuan lama (BR-23).',
          properties: {
            tanggal,
            nama_konsumen: { type: 'string', maxLength: 150 },
            kedudukan_konsumen: { type: 'string', enum: ['PERORANGAN', 'KELOMPOK'] },
            items: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['produk_id', 'jumlah'],
                properties: {
                  detail_id: { ...uuid, description: 'Isi untuk item lama' },
                  produk_id: uuid,
                  jumlah: { type: 'integer', minimum: 1, example: 12 },
                },
              },
            },
          },
        },

        // -------------------------------------------------------- supply
        SupplyItem: {
          type: 'object',
          properties: {
            detail_id: uuid,
            produk_id: uuid,
            nama_produk: { type: 'string' },
            satuan: { type: 'string', example: 'eksemplar' },
            jumlah: { type: 'integer', example: 100 },
            harga_beli_satuan: { ...uang, example: 18000, description: 'Harga masuk produk saat supply dicatat' },
            subtotal: { ...uang, example: 1800000 },
          },
        },
        Supply: {
          type: 'object',
          properties: {
            supply_id: uuid,
            no_supply: { type: 'string', example: 'SUP-20261205-0001' },
            tanggal,
            nama_supplier: { type: 'string', example: 'PT Penerbit Nusantara' },
            items: { type: 'array', items: { $ref: '#/components/schemas/SupplyItem' } },
            total_harga: { ...uang, example: 1800000 },
            waktu_pencatatan: waktu,
            dicatat_oleh: uuid,
            pencatat: { type: 'string' },
            nota_tipe: { type: 'string', nullable: true, enum: ['image/jpeg', 'image/png', 'application/pdf'] },
          },
        },
        SupplyListItem: {
          type: 'object',
          properties: {
            supply_id: uuid,
            no_supply: { type: 'string' },
            tanggal,
            nama_supplier: { type: 'string' },
            total_harga: uang,
            daftar_produk: { type: 'string' },
            waktu_pencatatan: waktu,
            pencatat: { type: 'string' },
          },
        },
        SupplyCreate: {
          type: 'object',
          required: ['tanggal', 'nama_supplier', 'items'],
          description:
            'no_supply dan harga_beli_satuan TIDAK dikirim: server membuat nomor (SUP-YYYYMMDD-0001; YYYYMMDD = tanggal pencatatan WIB), ' +
            'memakai harga masuk produk di Daftar Produk sebagai harga beli, dan menghitung total.',
          properties: {
            tanggal,
            nama_supplier: { type: 'string', maxLength: 150, example: 'PT Penerbit Nusantara' },
            items: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['produk_id', 'jumlah'],
                properties: {
                  produk_id: { ...uuid, example: 'FD29C435-ED03-550B-9611-31C9ED1FBCB5' },
                  jumlah: { type: 'integer', minimum: 1, example: 100 },
                },
              },
            },
          },
        },
        SupplyUpdate: {
          type: 'object',
          description: 'Semua opsional. Jika `items` dikirim, menggantikan seluruh item lama (min 1).',
          properties: {
            tanggal,
            nama_supplier: { type: 'string', maxLength: 150 },
            items: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['produk_id', 'jumlah'],
                properties: {
                  detail_id: { ...uuid, description: 'Isi untuk item lama (harga beli lama dipertahankan)' },
                  produk_id: uuid,
                  jumlah: { type: 'integer', minimum: 1 },
                },
              },
            },
          },
        },

        // ------------------------------------------------------- laporan
        SalesReport: {
          type: 'object',
          properties: {
            tanggal_awal: tanggal,
            tanggal_akhir: tanggal,
            total_transaksi: { type: 'integer', example: 12 },
            total_nilai: { ...uang, example: 15400000 },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tanggal,
                  jumlah_transaksi: { type: 'integer', example: 3 },
                  total_nilai: { ...uang, example: 4200000 },
                },
              },
            },
            rincian: {
              type: 'array',
              description: 'Tambahan di luar TSD: daftar transaksi pada periode (tabel rekap SCR-12).',
              items: {
                type: 'object',
                properties: {
                  transaksi_id: uuid,
                  no_transaksi: { type: 'string' },
                  tanggal,
                  nama_konsumen: { type: 'string' },
                  kedudukan_konsumen: { type: 'string', enum: ['PERORANGAN', 'KELOMPOK'] },
                  total_harga: uang,
                },
              },
            },
          },
        },
        SuppliesReport: {
          type: 'object',
          properties: {
            tanggal_awal: tanggal,
            tanggal_akhir: tanggal,
            total_supply: { type: 'integer', example: 5 },
            total_nilai: { ...uang, example: 32000000 },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tanggal,
                  jumlah_supply: { type: 'integer', example: 1 },
                  total_nilai: { ...uang, example: 6400000 },
                },
              },
            },
            rincian: {
              type: 'array',
              description: 'Tambahan di luar TSD: daftar supply pada periode (tabel rekap SCR-13).',
              items: {
                type: 'object',
                properties: {
                  supply_id: uuid,
                  no_supply: { type: 'string' },
                  tanggal,
                  nama_supplier: { type: 'string' },
                  total_harga: uang,
                },
              },
            },
          },
        },
      },
      responses: {
        Unauthorized: errorResponse(
          'ERR-AUTH-01 (token tidak dikirim) atau ERR-AUTH-04 (token tidak valid / kedaluwarsa / akun nonaktif)',
        ),
        Forbidden: errorResponse('ERR-AUTH-03 - Peran tidak memiliki izin (dicatat ACCESS_DENIED)', {
          error_code: 'ERR-AUTH-03',
          message: 'Anda tidak memiliki izin untuk mengakses ini.',
        }),
        NotFound: errorResponse('ERR-DATA-01 - Data tidak ditemukan', {
          error_code: 'ERR-DATA-01',
          message: 'Data tidak ditemukan.',
        }),
        ValidationError: errorResponse('ERR-VAL-xx - Validasi input gagal'),
        PeriodError: errorResponse('ERR-VAL-05 - Tanggal awal melebihi tanggal akhir', {
          error_code: 'ERR-VAL-05',
          message: 'Tanggal awal tidak boleh lebih dari tanggal akhir.',
        }),
        NumberTaken: errorResponse('ERR-VAL-03 - Nomor sudah digunakan', {
          error_code: 'ERR-VAL-03',
          message: 'Nomor transaksi sudah digunakan. Gunakan nomor lain.',
        }),
        DeleteRejected: errorResponse('ERR-BIZ-01 - Data tidak dapat dihapus (header Allow: GET, PATCH)', {
          error_code: 'ERR-BIZ-01',
          message: 'Data tidak dapat dihapus.',
        }),
        SaveFailed: errorResponse('ERR-SYS-01 - Gagal simpan, transaksi DB di-rollback', {
          error_code: 'ERR-SYS-01',
          message: 'Data gagal disimpan. Silakan coba lagi.',
        }),
        ServiceUnavailable: errorResponse('ERR-SYS-02 - Database tidak tersedia', {
          error_code: 'ERR-SYS-02',
          message: 'Layanan tidak tersedia. Silakan coba lagi.',
        }),
      },
    },
  },
  // File yang di-scan untuk komentar @swagger (JSDoc) di atas tiap route.
  apis: routeFiles(),
};

/**
 * Daftar file route sebagai path absolut dengan garis miring "/".
 * JANGAN pakai glob dari path.join: di Windows hasilnya berisi "\" yang dibaca
 * glob sebagai escape, sehingga tidak ada file yang cocok dan Swagger kosong.
 * Mendukung .ts (npm run dev) maupun .js hasil build (npm start).
 */
function routeFiles(): string[] {
  const dir = path.join(__dirname, '../routes');
  const files = fs
    .readdirSync(dir)
    .filter((f) => /\.(ts|js)$/.test(f) && !f.endsWith('.d.ts'))
    .map((f) => path.join(dir, f).replace(/\\/g, '/'));
  if (files.length === 0) console.warn(`[swagger] Tidak ada file route di ${dir}`);
  return files;
}

export const swaggerSpec = swaggerJsdoc(options) as { paths?: Record<string, unknown> };

const jumlahPath = Object.keys(swaggerSpec.paths ?? {}).length;
console.log(`[swagger] ${jumlahPath} path terbaca dari ${options.apis?.length ?? 0} file route`);

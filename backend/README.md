# SIMPeN API (backend)

Express 5 + TypeScript + SQL Server (`mssql`) + JWT + bcryptjs + zod. Dokumentasi & pengujian lewat Swagger.
Cara menyiapkan database dan akun contoh ada di README utama (`../README.md`).

```bash
npm install
cp .env.example .env     # isi DB_PASSWORD (sama dengan 01-create-database-and-user.sql) dan JWT_SECRET
npm run dev              # http://localhost:3000, Swagger: http://localhost:3000/docs
```

Skrip lain: `npm run build` lalu `npm start` (hasil build), `npm run seed` (hanya 3 akun, tanpa data contoh).

## Endpoint (prefix `/api/v1`)

| Modul | Endpoint | Peran |
|---|---|---|
| Auth | `POST /auth/login` (public), `POST /auth/logout`, `GET /auth/me` | semua |
| Akun sendiri | `GET /account`, `PATCH /account` | semua |
| Pengguna | `GET/POST /users`, `GET/PATCH /users/{id}`, `PATCH /users/{id}/status` | Superadmin (semua akun), Admin (akun User) |
| Produk | `GET /products`, `GET /products/categories`, `GET /products/{id}` | semua |
| | `POST /products`, `PATCH /products/{id}`, `PATCH /products/{id}/status` | Superadmin, Admin |
| Histori harga | `GET /price-histories` | semua |
| Penjualan | `GET /sales`, `GET /sales/{id}` | semua |
| | `POST /sales`, `PATCH /sales/{id}` | Superadmin, Admin |
| Supply | `GET /supplies`, `GET /supplies/{id}` | semua |
| | `POST /supplies`, `PATCH /supplies/{id}` | Superadmin, Admin |
| Laporan | `GET /reports/sales`, `GET /reports/supplies` | semua |
| Hapus | `DELETE /{users,products,sales,supplies}/{id}` | selalu 405 `ERR-BIZ-01` |

Semua respons memakai envelope `{ status, data, message, errors }` (+ `meta` untuk daftar, + `error_code` untuk error).

## Aturan bisnis yang ditegakkan

- Harga satuan penjualan diambil server dari harga jual berlaku (snapshot). Saat koreksi, item lama tetap memakai harga lamanya (BR-23).
- Total transaksi/supply selalu dihitung server: Σ jumlah × harga.
- Produk nonaktif tidak bisa dipakai di transaksi/supply baru (`ERR-VAL-04`), tetapi tetap tampil di riwayat.
- Perubahan harga produk otomatis dicatat di `riwayat_harga`, dalam transaksi DB yang sama.
- Nomor transaksi/supply unik (`ERR-VAL-03`); nomor milik data itu sendiri tidak dianggap duplikat saat koreksi.
- Header + item disimpan dalam satu transaksi DB (all-or-nothing).
- Login, logout, perubahan akun, dan penolakan akses (403) dicatat di `audit_log`.

## Konsep OOP yang dipakai

| Konsep | Di mana |
|---|---|
| Inheritance (IS-A) | `NotFoundError` dan `ValidationError` turunan `AppError` (`utils/appError.ts`) |
| Method overriding | `ValidationError.toResponse()` menimpa `AppError.toResponse()` agar `errors` selalu array |
| Polymorphism | `errorHandler` cukup memanggil `err.toResponse()` tanpa tahu subclass-nya |
| Encapsulation | properti error `readonly`; body JSON dibentuk oleh object error sendiri |
| Overloading | `findUser(id)` dan `findUser(email, 'email')` (`repositories/users.ts`) |

`parse()` (zod) melempar `ValidationError`, `Errors.notFound()` mengembalikan `NotFoundError`,
dan `Errors.productUnavailable()` (ERR-VAL-04) juga memakai `ValidationError`.

## Struktur

```
src/
├── app.ts, server.ts
├── config/        env, db (pool + withTransaction), swagger, roles (peran & menu)
├── routes/        route + authorize + anotasi @swagger
├── controllers/   parse input → panggil service → kirim envelope
├── services/      business logic (auth, account, users, products, sales, supplies, items, reports, audit)
├── repositories/  query SQL berparameter
├── schemas/       validasi zod
├── middleware/    authenticate (JWT), authorize (RBAC), errorHandler
└── utils/         AppError, response, format, validate
```

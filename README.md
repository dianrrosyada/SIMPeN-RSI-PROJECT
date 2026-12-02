# SIMPeN — Sistem Informasi Manajemen Penjualan

CV. Barokah Media Globalindo · Kelompok 7 · Rekayasa Sistem Informasi 2026 Ganjil

Aplikasi web lengkap sesuai FSD & TSD, dengan **3 peran**: Superadmin, Admin, dan User.
Frontend React berkomunikasi dengan backend Express memakai **Fetch API** (tanpa Axios),
lewat satu modul `frontend/src/lib/api.ts`.

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Komunikasi HTTP | Fetch API, `frontend/src/lib/api.ts` |
| Backend | Express 5, TypeScript, `mssql`, zod, JWT, bcryptjs, Swagger |
| Database | SQL Server 2017+ (8 tabel, 2 function, 5 view, 2 stored procedure) |

## Struktur folder

```
simpen/
├── database/                     skrip SQL, jalankan berurutan
│   ├── 01-create-database-and-user.sql
│   ├── 02-schema.sql
│   └── 03-seed.sql               data dummy Jan–Nov 2026 + 5 akun
├── backend/                      API Express  → http://localhost:3000
│   ├── src/                      routes → controllers → services → repositories
│   └── .env.example
└── frontend/                     aplikasi React → http://localhost:5173
    ├── src/lib/api.ts            SELURUH request HTTP (fetch) ke backend
    ├── src/pages/                layar SCR-01 s.d. SCR-14 + Kelola Pengguna
    └── .env.example              VITE_API_BASE_URL
```

## Menjalankan

Prasyarat: Node.js 22, SQL Server dengan **Mixed Mode** (SQL Authentication) aktif.

### 1. Database

Buka SSMS dengan login admin/sa, lalu jalankan berurutan:

1. `database/01-create-database-and-user.sql` — membuat database `DBsimpen` dan login `simpen_user`.
   Password di skrip ini harus sama dengan `DB_PASSWORD` di `backend/.env`.
2. `database/02-schema.sql` — tabel, function, view, SP, dan hak akses.
3. `database/03-seed.sql` — data contoh. Skrip ini **mengosongkan semua tabel** dulu.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # isi DB_PASSWORD dan JWT_SECRET
npm run dev
```

Swagger untuk mengetes API: http://localhost:3000/docs

### 3. Frontend (terminal baru)

```bash
cd frontend
npm install
cp .env.example .env      # default sudah mengarah ke http://localhost:3000/api/v1
npm run dev
```

Buka http://localhost:5173

## Akun contoh (dari `03-seed.sql`)

Login memakai **email** dan kata sandi.

| Email | Password | Peran |
|---|---|---|
| `superadmin@simpen.test` | `Superadmin123` | Superadmin |
| `admin@simpen.test` | `Admin123` | Admin |
| `dewi.admin@simpen.test` | `Admin2026` | Admin |
| `pemilik@simpen.test` | `Pemilik123` | User |
| `agus@simpen.test` | `Nonaktif123` | Admin (nonaktif, tidak bisa login) |

## Hak akses

| Fitur | Superadmin | Admin | User |
|---|:-:|:-:|:-:|
| Beranda, Daftar Produk, Riwayat + Detail, Histori Harga, Rekap, Kelola Akun | ✅ | ✅ | ✅ |
| Kelola Data Produk (tambah / ubah / nonaktifkan) | ✅ | ✅ | ❌ |
| Catat & koreksi transaksi penjualan | ✅ | ✅ | ❌ |
| Catat & koreksi supply | ✅ | ✅ | ❌ |
| Kelola Pengguna | semua akun | hanya akun User | ❌ |
| Mengubah peran akun lain | ✅ | ❌ | ❌ |

Peran TSD **ADMIN** dipetakan ke Superadmin dan Admin, sedangkan **PEMILIK** dipetakan ke User.
Frontend menyembunyikan menu dan tombol sesuai peran, sementara backend tetap menolak dengan 403.
User yang membuka URL form langsung (mis. `/transaksi/tambah`) dikembalikan ke Beranda.

## Layar (FSD 3.1)

| Layar | Route | File |
|---|---|---|
| SCR-01 Login | `/login` | `pages/LoginPage.tsx` |
| SCR-02 Beranda | `/beranda` | `pages/BerandaPage.tsx` |
| SCR-03 Daftar Produk | `/produk` | `pages/ProductListPage.tsx` |
| SCR-04 Kelola Data Produk | `/produk/tambah`, `/produk/{id}/ubah` | `pages/ProductFormPage.tsx` |
| SCR-05 Histori Harga | `/riwayat-harga` | `pages/PriceHistoryPage.tsx` |
| SCR-06 / 09 Form Transaksi & Supply | `/transaksi/tambah`, `/transaksi/{id}/koreksi`, `/supply/...` | `pages/TransactionFormPage.tsx` |
| SCR-07 / 10 Riwayat + SCR-08 / 11 Detail | `/transaksi`, `/transaksi/{id}`, `/supply`, `/supply/{id}` | `pages/RiwayatPage.tsx` |
| SCR-12 / 13 Rekap | `/laporan/penjualan`, `/laporan/supply` | `pages/RekapPage.tsx` |
| SCR-14 Kelola Akun | `/akun` | `pages/AkunPage.tsx` |
| Kelola Pengguna (tambahan) | `/pengguna` | `pages/PenggunaPage.tsx` |

## Perbedaan dengan FSD/TSD

- 3 peran (lihat di atas), endpoint tambahan `/users`, serta `audit_log.action_type` +3 nilai untuk pengelolaan akun.
- SCR-14 punya kolom **Kata sandi lama** saat mengganti kata sandi. Backend memeriksanya supaya sesi yang tertinggal di komputer lain tidak bisa mengganti sandi.
- Kategori produk berupa isian dengan daftar pilihan, sehingga kategori baru tetap bisa diketik.
- Riwayat dan rekap memakai pencarian `q` (No. **atau** nama pihak), dan laporan menyertakan `rincian` per transaksi untuk tabel rekap di mockup.

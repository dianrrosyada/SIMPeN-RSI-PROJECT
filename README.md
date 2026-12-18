# SIMPeN — Sistem Informasi Manajemen Penjualan

CV. Barokah Media Globalindo · Kelompok 7 · Rekayasa Sistem Informasi 2026 Ganjil

Aplikasi web lengkap sesuai FSD & TSD, dengan **3 peran**: Superadmin (pemilik), Admin, dan Kasir.
Frontend React berkomunikasi dengan backend Express memakai **Fetch API**,
lewat satu modul `frontend/src/lib/api.ts`.

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Komunikasi HTTP | Fetch API, `frontend/src/lib/api.ts` |
| Backend | Express 5, TypeScript, `mssql`, zod, JWT, bcryptjs, Swagger |
| Database | SQL Server 2017+ (setelah migrasi 04: 10 tabel, 3 function, 5 view, 3 stored procedure) |

## Struktur folder

```
simpen/
├── database/                     skrip SQL, jalankan berurutan
│   ├── 01-create-database-and-user.sql
│   ├── 02-schema.sql
│   ├── 03-seed.sql               data dummy Jan–Nov 2026 + 4 akun
│   ├── 04-migrasi-perbaikan.sql  harga masuk, nomor otomatis, nota
│   ├── 05-rapikan-akun.sql       rapikan akun contoh jadi 3 pengguna
│   └── 06-migrasi-verifikasi-nota.sql  status verifikasi nota + aksi audit nota
├── backend/                      API Express  → http://localhost:3000
│   ├── src/                      routes → controllers → services → repositories
│   └── .env.example
└── frontend/                     aplikasi React → http://localhost:5173
    ├── src/lib/api.ts            SELURUH request HTTP (fetch) ke backend
    ├── src/pages/                layar SCR-01 s.d. SCR-14 + Kelola Pengguna + Verifikasi Nota + Audit Log
    └── .env.example              VITE_API_BASE_URL
```

## Menjalankan

Prasyarat: Node.js 22, SQL Server dengan **Mixed Mode** (SQL Authentication) aktif.

### 1. Database

Buka SSMS dengan login admin/sa, lalu jalankan berurutan:

1. `database/01-create-database-and-user.sql` — membuat database `DBsimpen` dan login `simpen_user`.
   Password tidak ditulis di skrip: aktifkan **Query > SQLCMD Mode** di SSMS dan isi baris `:setvar DB_PASSWORD`,
   atau `sqlcmd ... -v DB_PASSWORD="..."`. Nilainya harus sama dengan `DB_PASSWORD` di `backend/.env`.
2. `database/02-schema.sql` — 8 tabel, 2 function, 5 view, 2 SP, dan hak akses.
3. `database/03-seed.sql` — data contoh. Skrip ini **mengosongkan semua tabel** dulu.
4. `database/04-migrasi-perbaikan.sql` — menambah tabel `nomor_urut` dan `migrasi04_harga_lama` (cadangan
   untuk rollback), function `fn_hitung_harga_jual`, SP `sp_nomor_berikutnya`, kolom harga masuk & nota,
   peran KASIR, pengaman produk kembar, dan aksi audit koreksi.
5. `database/05-rapikan-akun.sql` — menghapus akun lama `superadmin@simpen.test` dan mengganti nama akun
   pemilik menjadi Mujazin, sehingga hanya ada 3 pengguna. Jalankan sekali setelah langkah 4.
   Jalankan lagi setiap kali habis menjalankan ulang `03-seed.sql`. Pembatalnya: `04-rollback-perbaikan.sql`.
6. `database/06-migrasi-verifikasi-nota.sql` — kolom status verifikasi nota (MENUNGGU/DISETUJUI/DITOLAK)
   pada transaksi & supply, alasan penolakan, verifikator, dan aksi audit persetujuan/penolakan nota.
   Wajib dijalankan sebelum backend versi ini dipakai.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # isi DB_PASSWORD dan JWT_SECRET
npm run dev
npm test                  # unit test (tanpa database)
```

Swagger untuk mengetes API: http://localhost:3000/docs (mati otomatis bila `NODE_ENV=production`)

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

Hanya untuk data contoh lokal. Jangan dipakai di VPS.

| Email | Password | Peran |
|---|---|---|
| `pemilik@simpen.test` | `Pemilik123` | Superadmin (Mujazin, pemilik) |
| `admin@simpen.test` | `Admin123` | Admin |
| `kasir@simpen.test` | `Kasir123` | Kasir |

## Hak akses

| Fitur | Superadmin (pemilik) | Admin | Kasir |
|---|:-:|:-:|:-:|
| Beranda, Kelola Akun | ✅ | ✅ | ✅ |
| Daftar Produk (lihat) | ✅ | ✅ | ✅ |
| Kelola Data Produk, Histori Harga | ✅ | ❌ | ✅ |
| Catat & koreksi penjualan, catat & koreksi supply, Riwayat, upload nota | ✅ | ❌ | ✅ |
| Rekap penjualan & supply | ✅ | ❌ | ❌ |
| Verifikasi Nota (setujui/tolak nota) | ✅ | ❌ | ❌ |
| Audit Log (baca saja) | ✅ | ❌ | ❌ |
| Kelola Pengguna | semua akun | hanya akun kasir | ❌ |
| Mengubah peran akun lain | ✅ | ❌ | ❌ |

## Aturan harga

Di Kelola Data Produk yang diisi adalah **harga masuk** (harga beli dari supplier). Harga jual dihitung otomatis:

```
harga dasar = harga masuk + operasional 5% + untung 10%
harga jual  = harga dasar + PPN 11%
contoh: 110.000 + 5.500 + 11.000 = 126.500 → + PPN 13.915 = 140.415
```

- Daftar Produk menampilkan kolom **Harga masuk** dan **Harga jual** (sudah termasuk operasional, untung, PPN).
- Mengubah harga masuk di Kelola Data Produk langsung mengubah harga jual di Daftar Produk, form Catat Transaksi Penjualan, dan harga beli di form Catat Data Supply.
- Harga beli di Catat Data Supply otomatis diambil dari harga masuk produk dan ikut berubah bila harga masuk diubah di Kelola Data Produk.
- Transaksi penjualan dan supply lama tidak berubah (harga saat dicatat tetap tersimpan).
- Rekap penjualan: total sudah termasuk PPN 11%. Rekap supply: harga beli, belum termasuk PPN.

## Aturan data lain

- Produk kembar ditolak: nama + satuan yang sama (huruf besar-kecil dan spasi di tepi diabaikan).
- Tanggal transaksi/supply tidak boleh setelah hari ini (waktu Jakarta) dan maksimal 14 hari ke belakang.
  Pada koreksi, tanggal lama boleh tetap selama tidak diubah.
- Jumlah per baris maksimal 100.000, dan total transaksi/supply dicek terhadap kapasitas kolom sebelum disimpan
  (pesan "Jumlah terlalu besar." / "Total terlalu besar. Kurangi jumlah atau jumlah barang.").
- Nomor transaksi/supply dibuat otomatis: `TRX-YYYYMMDD-0001` / `SUP-YYYYMMDD-0001`. `YYYYMMDD` adalah tanggal
  **pencatatan** (hari data diinput, WIB), bukan tanggal transaksi. Contoh: transaksi tanggal 1 Des yang diinput
  9 Des bernomor `TRX-20261209-0003`; bila tanggalnya dikoreksi jadi 2 Des, nomornya tetap. Rekap tetap memakai
  tanggal transaksi. Data contoh Jan–Nov memakai format lama; aturan ini berlaku untuk data baru.
- Data tidak dihapus. Salah input (termasuk tanggal) dibetulkan lewat koreksi.
- Nota (JPG/PNG/PDF, maks. 2 MB) yang diunggah berstatus MENUNGGU sampai Superadmin menyetujui atau
  menolaknya di menu Verifikasi Nota (menolak wajib beralasan). Nota yang disetujui tidak dapat diganti;
  nota yang ditolak boleh diunggah ulang dari Riwayat/Koreksi dan statusnya kembali MENUNGGU.
  Data yang belum punya nota masih boleh diberi nota.
- Semua aksi tulis dicatat di Audit Log (hanya superadmin yang bisa melihat): login/logout, gagal login, akses
  ditolak, ubah akun & kata sandi, kelola pengguna, tambah/ubah/status produk (termasuk harga lama → baru),
  catat & koreksi transaksi/supply, serta upload nota. Setiap baris berisi siapa, kapan, IP, data mana,
  dan keterangan singkat.

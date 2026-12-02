import { hash } from 'bcryptjs';
import { env } from '../config/env';
import { getRequest, pool, sql } from '../config/db';

/**
 * Seeding akun awal (TSD 4.3a: akun dibuat oleh pengembang).
 * Aman dijalankan berulang: akun yang sudah ada dilewati.
 *   npm run seed
 * GANTI kata sandi ini setelah login pertama (PATCH /account).
 */
const ACCOUNTS = [
  { nama_lengkap: 'Super Administrator', email: 'superadmin@simpen.test', password: 'Superadmin123', peran: 'SUPERADMIN' },
  { nama_lengkap: 'Administrator',       email: 'admin@simpen.test', password: 'Admin12345',    peran: 'ADMIN' },
  { nama_lengkap: 'User Umum',           email: 'user@simpen.test', password: 'User12345',     peran: 'USER' },
] as const;

async function main(): Promise<void> {
  for (const acc of ACCOUNTS) {
    const exists = await (await getRequest())
      .input('email', sql.NVarChar(100), acc.email)
      .query('SELECT 1 AS found FROM dbo.users WHERE email = @email');

    if (exists.recordset.length > 0) {
      console.log(`- ${acc.email}: sudah ada, dilewati`);
      continue;
    }

    await (await getRequest())
      .input('nama_lengkap', sql.NVarChar(100), acc.nama_lengkap)
      .input('email', sql.NVarChar(100), acc.email)
      .input('password_hash', sql.VarChar(255), await hash(acc.password, env.BCRYPT_COST))
      .input('peran', sql.VarChar(10), acc.peran)
      .query(`
        INSERT INTO dbo.users (nama_lengkap, email, password_hash, peran)
        VALUES (@nama_lengkap, @email, @password_hash, @peran)
      `);
    console.log(`+ ${acc.email} (${acc.peran}) dibuat, password awal: ${acc.password}`);
  }
}

main()
  .catch((e) => {
    console.error('Seed gagal:', (e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => pool.close());

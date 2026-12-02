import 'dotenv/config';

const required = ['DB_SERVER', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length > 0) {
  throw new Error(`Environment variable belum diisi di file .env: ${missing.join(', ')}`);
}

export const env = {
  PORT: Number(process.env.PORT ?? 3000),
  DB_SERVER: process.env.DB_SERVER as string,
  DB_PORT: Number(process.env.DB_PORT ?? 1433),
  DB_NAME: process.env.DB_NAME as string,
  DB_USER: process.env.DB_USER as string,
  DB_PASSWORD: process.env.DB_PASSWORD as string,
  JWT_SECRET: process.env.JWT_SECRET as string,
  JWT_EXPIRES_IN: 86400, // detik (TSD 3.3a: expires_in 86400)
  BCRYPT_COST: 12,       // AC-05
};

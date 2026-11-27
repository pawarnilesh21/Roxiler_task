import { readFile } from 'node:fs/promises';
import bcrypt from 'bcrypt';
import { db } from './db.js';
import { validateDetails, validatePassword } from './validation.js';

try {
  if (!process.env.DATABASE_URL) throw new Error('Add your Neon DATABASE_URL to backend/.env first.');
  const name = process.env.ADMIN_NAME || 'System Administrator';
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const address = 'Admin office';
  const error = validateDetails({ name, email, address }) || validatePassword(password);
  if (error) throw new Error(error);
  await db.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
  await db.query(
    `INSERT INTO users (name, email, password, address, role)
     VALUES ($1, $2, $3, $4, 'admin') ON CONFLICT (email) DO NOTHING`,
    [name.trim(), email, await bcrypt.hash(password, 10), address]
  );
  console.log('Database ready. Admin email:', email);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}

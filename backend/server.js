import { app } from './app.js';
import { db } from './db.js';

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  console.error('Set DATABASE_URL and JWT_SECRET in backend/.env before starting.');
  process.exit(1);
}

try {
  await db.query('SELECT 1 FROM users LIMIT 1');
  app.listen(process.env.PORT || 5000, () => console.log('Backend running on port', process.env.PORT || 5000));
} catch (error) {
  console.error('Database connection failed. Check .env and run npm run setup.', error.message);
  await db.end();
  process.exitCode = 1;
}

import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { authenticate, allowRole } from './middleware.js';
import { validateDetails, validatePassword } from './validation.js';

export const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

async function createUser(body, role) {
  const { name, email, password, address } = body;
  const hash = await bcrypt.hash(password, 10);
  const result = await db.query(
    'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role',
    [name.trim(), email.trim().toLowerCase(), hash, address.trim(), role]
  );
  return result.rows[0];
}

app.post('/api/auth/signup', async (req, res) => {
  const error = validateDetails(req.body) || validatePassword(req.body.password);
  if (error) return res.status(400).json({ message: error });
  await createUser(req.body, 'user');
  res.status(201).json({ message: 'Account created. Please log in.' });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required.' });
  }
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email.trim().toLowerCase()]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  delete user.password;
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user });
});

app.use('/api', authenticate);
app.get('/api/auth/me', (req, res) => res.json(req.user));
app.put('/api/auth/password', async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const error = validatePassword(newPassword);
  if (error) return res.status(400).json({ message: error });
  const result = await db.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
  if (typeof currentPassword !== 'string' || !(await bcrypt.compare(currentPassword, result.rows[0].password))) {
    return res.status(400).json({ message: 'Current password is incorrect.' });
  }
  await db.query('UPDATE users SET password = $1 WHERE id = $2', [await bcrypt.hash(newPassword, 10), req.user.id]);
  res.json({ message: 'Password updated.' });
});

app.get('/api/stores', async (req, res) => {
  const result = await db.query(
    `SELECT s.id, s.name, s.email, s.address,
       ROUND(AVG(r.rating), 1)::float AS rating,
       MAX(CASE WHEN r.user_id = $1 THEN r.rating END) AS my_rating
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     GROUP BY s.id ORDER BY s.name`, [req.user.id]
  );
  res.json(result.rows);
});

app.put('/api/stores/:id/rating', allowRole('user'), async (req, res) => {
  const storeId = Number(req.params.id);
  const { rating } = req.body;
  if (!Number.isInteger(storeId) || storeId < 1 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Choose a rating from 1 to 5.' });
  }
  const store = await db.query('SELECT id FROM stores WHERE id = $1', [storeId]);
  if (!store.rows.length) return res.status(404).json({ message: 'Store not found.' });
  await db.query(
    `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating`,
    [req.user.id, storeId, rating]
  );
  res.json({ message: 'Rating saved.' });
});

app.get('/api/admin/stats', allowRole('admin'), async (req, res) => {
  const result = await db.query(`SELECT
    (SELECT COUNT(*)::int FROM users) AS users,
    (SELECT COUNT(*)::int FROM stores) AS stores,
    (SELECT COUNT(*)::int FROM ratings) AS ratings`);
  res.json(result.rows[0]);
});

app.get('/api/admin/users', allowRole('admin'), async (req, res) => {
  const result = await db.query(`SELECT u.id, u.name, u.email, u.address, u.role,
    s.name AS store_name, ROUND(AVG(r.rating), 1)::float AS rating
    FROM users u LEFT JOIN stores s ON s.owner_id = u.id
    LEFT JOIN ratings r ON r.store_id = s.id
    GROUP BY u.id, s.id ORDER BY u.name`);
  res.json(result.rows);
});

app.post('/api/admin/users', allowRole('admin'), async (req, res) => {
  const error = validateDetails(req.body) || validatePassword(req.body.password);
  if (error) return res.status(400).json({ message: error });
  if (!['admin', 'user', 'owner'].includes(req.body.role)) {
    return res.status(400).json({ message: 'Choose a valid role.' });
  }
  res.status(201).json(await createUser(req.body, req.body.role));
});

app.post('/api/admin/stores', allowRole('admin'), async (req, res) => {
  const error = validateDetails(req.body);
  if (error) return res.status(400).json({ message: error });
  const { name, email, address, owner_id } = req.body;
  if (!Number.isInteger(owner_id)) return res.status(400).json({ message: 'Choose a store owner.' });
  const owner = await db.query("SELECT id FROM users WHERE id = $1 AND role = 'owner'", [owner_id]);
  if (!owner.rows.length) return res.status(400).json({ message: 'Choose a valid store owner.' });
  const result = await db.query(
    'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
    [name.trim(), email.trim().toLowerCase(), address.trim(), owner_id]
  );
  res.status(201).json(result.rows[0]);
});

app.get('/api/owner/dashboard', allowRole('owner'), async (req, res) => {
  const stores = await db.query(`SELECT s.id, s.name, ROUND(AVG(r.rating), 1)::float AS rating
    FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
    WHERE s.owner_id = $1 GROUP BY s.id`, [req.user.id]);
  const ratings = await db.query(`SELECT u.id, u.name, u.email, r.rating
    FROM ratings r JOIN users u ON u.id = r.user_id
    JOIN stores s ON s.id = r.store_id WHERE s.owner_id = $1 ORDER BY u.name`, [req.user.id]);
  res.json({ store: stores.rows[0] || null, ratings: ratings.rows });
});

app.use((error, req, res, next) => {
  if (error.code === '23505') {
    return res.status(409).json({ message: 'This email is already registered, or this owner already has a store.' });
  }
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid request body.' });
  console.error(error.message);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

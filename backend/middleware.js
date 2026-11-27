import jwt from 'jsonwebtoken';
import { db } from './db.js';

export async function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Please log in again.' });
  }
  const result = await db.query('SELECT id, name, email, address, role FROM users WHERE id = $1', [payload.id]);
  if (!result.rows[0]) return res.status(401).json({ message: 'User not found.' });
  req.user = result.rows[0];
  next();
}

export function allowRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) return res.status(403).json({ message: 'Access denied.' });
    next();
  };
}

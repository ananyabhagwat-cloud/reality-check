import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export async function optionalAuth(req, _res, next) {
  try {
    const token = req.cookies?.rc_token || req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(payload.sub).select('_id email displayName');
    }
  } catch { /* invalid or expired token is treated as signed out */ }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to access this resource.' });
  next();
}

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const credentials = z.object({ email: z.string().email().max(254), password: z.string().min(8).max(128), displayName: z.string().trim().min(1).max(80).optional() });
function issueCookie(res, userId) {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.cookie('rc_token', token, { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
}
router.post('/sign-up', async (req, res) => {
  const body = credentials.parse(req.body);
  const email = body.email.toLowerCase();
  if (await User.exists({ email })) return res.status(409).json({ error: 'An account with this email already exists.' });
  const user = await User.create({ email, displayName: body.displayName, passwordHash: await bcrypt.hash(body.password, 12) });
  issueCookie(res, user.id);
  res.status(201).json({ user: { id: user.id, email: user.email, displayName: user.displayName } });
});
router.post('/sign-in', async (req, res) => {
  const body = credentials.pick({ email: true, password: true }).parse(req.body);
  const user = await User.findOne({ email: body.email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
  issueCookie(res, user.id);
  res.json({ user: { id: user.id, email: user.email, displayName: user.displayName } });
});
router.post('/sign-out', (_req, res) => { res.clearCookie('rc_token', { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === 'true', path: '/' }); res.json({ success: true }); });
router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
export default router;

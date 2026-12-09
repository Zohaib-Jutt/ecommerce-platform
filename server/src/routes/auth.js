import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { User } from '../models/index.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { assertValid, HttpError, isEmail, str } from '../utils/http.js';

const router = Router();

// Small in-memory brute-force guard: 5 failed attempts per email+IP, then wait 1 minute.
const attempts = new Map();
const WINDOW_MS = 60 * 1000;

router.post('/login', async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = String(req.body?.password ?? '');
  const errors = {};
  if (!isEmail(email)) errors.email = 'Please enter a valid email address.';
  if (!password) errors.password = 'The password field is required.';
  assertValid(errors);

  const key = `${email}|${req.ip}`;
  const entry = attempts.get(key);
  if (entry && entry.count >= 5 && Date.now() - entry.first < WINDOW_MS) {
    throw new HttpError(429, 'Too many login attempts. Please try again in a minute.');
  }

  const user = await User.findOne({ email }).select('+password');
  const ok = user ? await bcrypt.compare(password, user.password) : false;
  if (!ok) {
    const fresh = !entry || Date.now() - entry.first >= WINDOW_MS;
    attempts.set(key, { count: fresh ? 1 : entry.count + 1, first: fresh ? Date.now() : entry.first });
    throw new HttpError(422, 'The provided credentials do not match our records.', {
      email: 'The provided credentials do not match our records.',
    });
  }
  attempts.delete(key);

  res.json({ token: signToken(user), user: { id: String(user._id), name: user.name, email: user.email } });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { id: String(req.user._id), name: req.user.name, email: req.user.email } });
});

export default router;

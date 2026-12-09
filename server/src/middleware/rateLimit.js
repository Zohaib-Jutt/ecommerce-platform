import { HttpError } from '../utils/http.js';

/**
 * Small in-memory rate limiter (per IP, per limiter). Good enough for a single server;
 * a multi-server deployment would keep the counts in a shared store instead.
 */
export function rateLimit({ windowMs, max, message }) {
  const hits = new Map(); // ip -> { start, count }
  return (req, _res, next) => {
    const now = Date.now();
    const entry = hits.get(req.ip);
    if (!entry || now - entry.start >= windowMs) {
      hits.set(req.ip, { start: now, count: 1 });
    } else if (entry.count >= max) {
      return next(new HttpError(429, message));
    } else {
      entry.count += 1;
    }
    if (hits.size > 10_000) {
      for (const [ip, e] of hits) if (now - e.start >= windowMs) hits.delete(ip);
    }
    return next();
  };
}

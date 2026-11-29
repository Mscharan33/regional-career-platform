import type { NextFunction, Request, Response } from 'express';

/**
 * Minimal fixed-window, in-memory rate limiter keyed by client IP.
 * Good enough for a single-instance prototype; swap for Redis-backed limiting in production.
 */
export function rateLimit(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      if (hits.size > 5000) {
        for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      }
      return next();
    }

    entry.count += 1;
    if (entry.count > limit) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000).toString());
      return res.status(429).json({
        error: 'rate_limited',
        message: 'Too many requests. Please wait a moment and try again.',
      });
    }
    return next();
  };
}

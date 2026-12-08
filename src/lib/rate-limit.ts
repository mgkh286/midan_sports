/**
 * In-memory sliding-window rate limiter — fine for a single dev/small
 * instance. A multi-instance production deployment must back this with
 * Redis (see REDIS_URL in .env.example) instead of a process-local Map,
 * since separate instances would each track their own counters.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, { max, windowMs }: { max: number; windowMs: number }) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1 };
  }

  if (bucket.count >= max) {
    return { allowed: false, remaining: 0, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { allowed: true, remaining: max - bucket.count };
}

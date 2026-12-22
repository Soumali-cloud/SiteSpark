// Tiny fixed-window limiter (per server instance). Enough to stop casual spam;
// a production setup would use Redis/Upstash so limits are shared across instances.
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const h = hits.get(key);
  if (!h || now > h.reset) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  h.count++;
  return h.count <= max;
}

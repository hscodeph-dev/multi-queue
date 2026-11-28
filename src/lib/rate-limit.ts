// Best-effort in-memory limiter. On serverless hosting each instance has its own memory, so this slows
// guessing but is not a hard guarantee; Supabase Auth applies its own server-side limits as well.
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { count: 1, reset: now + windowMs }); return true; }
  h.count += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  return h.count <= max;
}

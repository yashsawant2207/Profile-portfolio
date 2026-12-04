interface RateRecord {
  timestamps: number[];
}

const store = new Map<string, RateRecord>();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 5;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(key: string): RateLimitResult {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  // Periodic sweep to keep memory bounded
  if (store.size > 500) {
    for (const [k, rec] of store.entries()) {
      const fresh = rec.timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) {
        store.delete(k);
      } else {
        rec.timestamps = fresh;
      }
    }
  }

  const record = store.get(key) ?? { timestamps: [] };
  record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

  if (record.timestamps.length >= MAX_REQUESTS) {
    const oldest = record.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000)
    );
    store.set(key, record);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  record.timestamps.push(now);
  store.set(key, record);

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS - record.timestamps.length),
    retryAfterSeconds: 0,
  };
}

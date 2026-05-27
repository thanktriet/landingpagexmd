const buckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  max: number,
  windowMs: number,
  now: number = Date.now(),
): { allowed: boolean; retryAfterMs: number } {
  const cutoff = now - windowMs;
  const arr = (buckets.get(key) ?? []).filter((t) => t > cutoff);
  if (arr.length >= max) {
    const retryAfterMs = arr[0] + windowMs - now;
    buckets.set(key, arr);
    return { allowed: false, retryAfterMs: Math.max(0, retryAfterMs) };
  }
  arr.push(now);
  buckets.set(key, arr);
  return { allowed: true, retryAfterMs: 0 };
}

export function _resetRateLimit() {
  buckets.clear();
}

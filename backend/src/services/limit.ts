/**
 * Allow `max` requests for each visitor in a time window. The counts are in memory, so each running copy of the
 * server counts for itself. That slows misuse down. The spending limit at the AI service is the real stop.
 */
export function limiter(max: number, windowMs: number, now: () => number = Date.now) {
  const seen = new Map<string, number[]>();
  return (visitor: string): boolean => {
    const time = now();
    for (const [key, times] of seen) if (time - times[times.length - 1] >= windowMs) seen.delete(key);
    const recent = (seen.get(visitor) ?? []).filter((t) => time - t < windowMs);
    if (recent.length >= max) return false;
    seen.set(visitor, [...recent, time]);
    return true;
  };
}

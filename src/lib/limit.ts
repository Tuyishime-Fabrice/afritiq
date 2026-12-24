/** Simple sliding window per visitor. Held in memory, so it resets on restart; enough to stop a script on one server.
    Mobile networks often put many people behind one address, so the allowance is generous. */
const seen = new Map<string, number[]>();
export function allow(key: string, max = 20, windowMs = 10 * 60_000, now = Date.now()) {
  const recent = (seen.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { seen.set(key, recent); return false; }
  recent.push(now); seen.set(key, recent);
  if (seen.size > 5000) for (const [k, v] of seen) if (now - v[v.length - 1] > windowMs) seen.delete(k);
  return true;
}

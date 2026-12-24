/** Finds the page whose address or name comes closest to an address that does not exist. */
export interface Page { path: string; name: string }
const words = (s: string) => { let t = s; try { t = decodeURIComponent(s); } catch { /* a broken address stays as it is */ } return t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\.(html?|php|aspx?)$/, "").split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && w !== "index"); };
const pairs = (w: string) => { const t = `^${w}$`, o = new Map<string, number>(); for (let i = 0; i < t.length - 1; i++) o.set(t.slice(i, i + 2), (o.get(t.slice(i, i + 2)) ?? 0) + 1); return o; };
/** How alike two words are: 1 is the same, 0 has nothing in common. */
export function alike(a: string, b: string) { if (a === b) return 1; const p = pairs(a), q = pairs(b); let same = 0, all = 0; p.forEach((n, k) => { same += Math.min(n, q.get(k) ?? 0); all += n; }); q.forEach((n) => { all += n; }); return (2 * same) / all; }
export function closest<T extends Page>(address: string, pages: readonly T[], least = 0.4): T | undefined {
  const want = words(address); if (!want.length) return; let best: T | undefined, top = least;
  for (const p of pages) { const has = [...new Set([...words(p.path), ...words(p.name)])], own = words(p.path).length || 1; const score = want.reduce((s, w) => s + Math.max(0, ...has.map((h) => alike(w, h))), 0) / want.length - 0.02 * Math.abs(own - want.length); if (score > top) { top = score; best = p; } }
  return best;
}

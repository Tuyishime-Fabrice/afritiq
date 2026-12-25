/** The pages are built ahead, so a training can take place before the next build. From the day after it, its date makes way for the one that
    follows, or for "date to come". The markup is in src/components/Days.astro. */
export const today = new Date().toISOString().slice(0, 10);

for (const box of document.querySelectorAll<HTMLElement>("[data-days]")) {
  const all = [...box.children] as HTMLElement[], then = all.pop()!, ahead = all.filter((e) => e.dataset.until! >= today), show = box.dataset.days === "one" ? ahead.slice(0, 1) : ahead;
  for (const e of all) e.hidden = !show.includes(e); then.hidden = show.length > 0;
}
// On the board every date has its own row. A training whose dates have all passed keeps one row, at the end.
const rows = [...document.querySelectorAll<HTMLElement>("[data-board] tr[data-until]")], here = new Set(rows.filter((r) => r.dataset.until! >= today).map((r) => r.dataset.k));
for (const r of rows) if (r.dataset.until! < today) { if (here.has(r.dataset.k)) r.remove(); else { here.add(r.dataset.k); r.parentElement!.append(r); } }

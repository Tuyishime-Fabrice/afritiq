/** Movement on or off. The first answer comes from src/lib/live.ts, before the first paint. The visitor can change it at the foot of every page. */
const root = document.documentElement;
export const moves = () => root.classList.contains("live");
export const onMoves = (f: (on: boolean) => void) => document.addEventListener("moves", () => f(moves()));
export function setMoves(on: boolean, keep = true) {
  root.classList.toggle("live", on); if (keep) try { localStorage.setItem("afritiq.movement", on ? "on" : "off"); } catch { /* private windows may refuse storage */ }
  document.dispatchEvent(new Event("moves"));
}
matchMedia("(prefers-reduced-motion:reduce)").addEventListener("change", (e) => setMoves(!e.matches, false));

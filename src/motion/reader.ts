/** On every page: the small emblem in the corner and the icon in the browser tab gain rays for every step down the page. Also the switch for movement. */
import { W } from "@/copy/live";
import { moves, onMoves, setMoves } from "./moves";

/** The twelve rays of the icon, exactly as in public/favicon.svg. The first points to three o'clock, the others follow clockwise. */
export const ICON = "M23.725 14.6H29.76V17.4H23.725ZM20.332 17.655 28.472 21.918 27.361 23.842 19.271 18.716ZM18.682 19.304 23.695 27.446 22.065 28.387 17.693 20.294ZM16.724 23.725V29.76H15.276V23.725ZM14.199 20.186 9.705 28.254 8.535 27.579 13.421 19.408ZM12.608 18.595 4.47 23.549 3.697 22.211 11.796 17.782ZM8.275 17.4H2.24V14.6H8.275ZM11.668 14.345 3.528 10.082 4.639 8.158 12.729 13.284ZM13.318 12.696 8.305 4.554 9.935 3.613 14.307 11.706ZM15.276 8.275V2.24H16.724V8.275ZM17.801 11.814 22.295 3.746 23.465 4.421 18.579 12.592ZM19.392 13.405 27.53 8.451 28.303 9.789 20.204 14.218Z";
const reader = document.querySelector<HTMLAnchorElement>(".reader");
if (!document.querySelector("[data-dial]")) document.documentElement.classList.add("js", "run");          // a page with a dial says so itself, once the dial turns
if (reader) {
  const rays = [...reader.querySelectorAll("polygon")], g = document.createElement("canvas").getContext("2d"), twelve = ICON.split(/(?<=Z)/).map((d) => new Path2D(d)), icon = document.createElement("link"); let shown = -1, frame = 0, tab = -1, quiet = 0; icon.rel = "icon"; icon.type = "image/png";
  const paint = (n: number) => {
    if (!g || n === tab) return; tab = n; g.canvas.width = g.canvas.height = 64; g.scale(2, 2); g.fillStyle = "#002600"; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, 32, 32, 7); else g.rect(0, 0, 32, 32); g.fill();
    twelve.forEach((p, i) => { g.fillStyle = (i + 3) % 12 < n ? "#07E476" : "#24573A"; g.fill(p); });
    icon.href = g.canvas.toDataURL(); if (!icon.isConnected) { document.querySelectorAll('link[rel="icon"]').forEach((l) => l.remove()); document.head.append(icon); }
  };
  /** On a small screen the emblem would cover the ends of the lines. It is there while the page moves and at the end, and steps aside while one reads. */
  const rest = () => { clearTimeout(quiet); reader.classList.remove("rest"); if (scrollY < document.documentElement.scrollHeight - innerHeight - 8) quiet = setTimeout(() => reader.classList.add("rest"), 2200) as unknown as number; };
  const read = () => {
    frame = 0; rest(); const far = document.documentElement.scrollHeight - innerHeight, p = far > 0 ? Math.min(1, scrollY / far) : 1, n = Math.min(24, Math.floor(p * 24 + 0.02) + 1);
    reader.classList.toggle("on", scrollY > innerHeight * 0.7); if (n === shown) return; shown = n; rays.forEach((r, i) => r.classList.toggle("on", (i + 6) % 24 < n)); if (scrollY > 40 || tab >= 0) paint(Math.ceil(n / 2));
  };
  addEventListener("scroll", () => { frame ||= requestAnimationFrame(read); }, { passive: true }); addEventListener("resize", () => { frame ||= requestAnimationFrame(read); }); read();
  const wheel = document.querySelector(".wheel"); if (wheel) new IntersectionObserver(([e]) => reader.classList.toggle("aside", e.isIntersecting)).observe(wheel);          // on a phone the wheel is under the thumb
}
document.querySelectorAll<HTMLButtonElement>("[data-moves]").forEach((b) => { const say = () => { b.textContent = moves() ? W.movesOff : W.movesOn; }; b.hidden = false; b.onclick = () => setMoves(!moves()); onMoves(say); say(); });

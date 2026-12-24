/** Starts Home: the dial, the story above it, the questions to the network, and the heavy bar that follows the story along the names in the header. */
import { dial } from "./dial";
import { onMoves } from "./moves";
import { QUESTIONS } from "./pictures";
import { story } from "./story";

const root = document.documentElement, home = document.querySelector<HTMLElement>(".story")!, names = [...document.querySelectorAll<HTMLElement>(".top .bar a")], rail = document.querySelector<HTMLElement>(".top .bar i"); let mark = 0;
/** The bar in the header lies under the name of the part that stands in the middle of the screen. */
const lay = () => { const a = names[mark - 1]; if (!rail) return; rail.classList.toggle("on", !!a); if (a) { rail.style.setProperty("--x", `${a.offsetLeft}px`); rail.style.setProperty("--w", `${a.offsetWidth}`); } };
const wheel = dial(home.querySelector<HTMLElement>("[data-dial]")!), film = story(home, wheel);
root.classList.add("js", "run"); addEventListener("resize", lay); void document.fonts.ready.then(lay);
onMoves((on) => film.moves(on));
const parts = [...document.querySelectorAll<HTMLElement>(".act,[data-dial],main>section")], here = new Set<Element>(), middle = new IntersectionObserver((all) => {
  for (const e of all) if (e.isIntersecting) here.add(e.target); else here.delete(e.target);
  const part = parts.filter((p) => here.has(p)).pop(); if (part) { mark = Number(part.dataset.mark ?? 0); lay(); }
}, { rootMargin: "-49% 0px -50% 0px" }); parts.forEach((p) => middle.observe(p));

const asks = [...home.querySelectorAll<HTMLButtonElement>("[data-ask]")], answer = home.querySelector<HTMLElement>(".answer")!, stills = [...home.querySelectorAll<HTMLElement>(".still[data-q]")];
asks.forEach((b, k) => { b.onclick = () => { asks.forEach((o) => o.setAttribute("aria-pressed", String(o === b))); answer.textContent = QUESTIONS[k].answer; stills.forEach((s, i) => s.classList.toggle("on", i === k)); film.ask(k); }; });

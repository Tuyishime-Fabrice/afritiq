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
const parts = [...document.querySelectorAll<HTMLElement>(".act,[data-dial],main>section")]; let due = 0;
const find = () => { due = 0; const now = Number(parts.filter((p) => p.getBoundingClientRect().top <= innerHeight / 2).pop()?.dataset.mark ?? 0); if (now !== mark) { mark = now; lay(); } }, soon = () => { due ||= requestAnimationFrame(find); };
addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon); find();

const asks = [...home.querySelectorAll<HTMLButtonElement>("[data-ask]")], answer = home.querySelector<HTMLElement>(".answer")!, stills = [...home.querySelectorAll<HTMLElement>(".still[data-q]")];
asks.forEach((b, k) => { b.onclick = () => { asks.forEach((o) => o.setAttribute("aria-pressed", String(o === b))); answer.textContent = QUESTIONS[k].answer; stills.forEach((s, i) => s.classList.toggle("on", i === k)); film.ask(k); }; });

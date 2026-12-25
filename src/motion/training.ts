/** Starts the page Training: the dial, the list with its filters, the departure board and the ring beside the registration. */
import "./days";
import { dial } from "./dial";
import "./programmes";
import "./board";
import "./formring";

dial(document.querySelector<HTMLElement>("[data-dial]")!); document.documentElement.classList.add("js", "run");

/** Every text of the pages, one set for each language. Articles, trainings, products and legal pages lie in src/content, and the words that
    scripts write (in the pictures, on buttons that change) lie in live.ts. */
import { en } from "./en";
import { languages, main } from "./languages.mjs";
import { speak as pictures } from "./live";

/** Another language needs exactly the same texts. `npm run check` names every one that is missing. */
export type Copy = typeof en;
const all: Record<string, Copy> = { en };

export const copy = (lang: string = main): Copy => all[lang] ?? en;
/** The address of a page in a language. */
export const to = (lang: string | undefined, path: string) => (!lang || lang === main || !path.startsWith("/") ? path : `/${lang}${path}`);
/** The language of the page that is being built, its texts, and its addresses. */
export function speak(page: { currentLocale?: string }) { const lang = page.currentLocale ?? main; pictures(lang); return { lang, t: copy(lang), to: (path: string) => to(lang, path) }; }
/** For getStaticPaths: every page once for each language. */
export const everyLanguage = () => languages.map((l: string) => ({ params: { lang: l === main ? undefined : l } }));
/** The same for pages that are made from a list, such as the trainings. */
export async function everyEntry<T extends { slug: string }, P>(list: (lang: string) => Promise<T[]>, props: (entry: T, all: T[]) => P) {
  return (await Promise.all(languages.map(async (l: string) => { const items = await list(l); return items.map((e) => ({ params: { lang: l === main ? undefined : l, id: e.slug }, props: props(e, items) })); }))).flat();
}

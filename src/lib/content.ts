/** Articles, trainings, products and legal pages, for one language. They lie in src/content/<collection>/<language>/. */
import { getCollection, type CollectionEntry, type CollectionKey } from "astro:content";
import { main } from "@/copy/languages.mjs";

/** `slug` is the name in the address: the name of the file without its language. */
export type Own<K extends CollectionKey> = CollectionEntry<K> & { slug: string };
async function written<K extends CollectionKey>(name: K, lang: string) {
  return (await getCollection(name)).filter((e) => e.id.startsWith(`${lang}/`)).map((e) => ({ ...e, slug: e.id.slice(lang.length + 1) })) as Own<K>[];
}
/** What has no text in a language yet appears in the main language, so that no page is missing. */
async function complete<K extends CollectionKey>(name: K, lang: string) {
  const first = await written(name, main); if (lang === main) return first;
  const there = await written(name, lang); return first.map((e) => there.find((o) => o.slug === e.slug) ?? e);
}
export const trainings = async (lang: string) => (await complete("trainings", lang)).sort((a, b) => a.data.order - b.data.order);
export const products = async (lang: string) => (await complete("products", lang)).sort((a, b) => a.data.order - b.data.order);
export const legalPages = (lang: string) => complete("legal", lang);
/** Articles appear only in the languages they are written in. The newest comes first. */
export const articles = async (lang: string) => (await written("insights", lang)).filter((p) => !p.data.draft).sort((a, b) => +b.data.date - +a.data.date);

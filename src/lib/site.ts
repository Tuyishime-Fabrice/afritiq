import data from "../data/site.json";
/** Facts about the company that are the same in every language. */
export const site = data;
/** Text such as "[Phone number]" marks a detail that still has to be supplied. */
export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
export const fmtDate = (d: Date, lang = "en") => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
export const readingMinutes = (text: string) => Math.max(2, Math.round(text.trim().split(/\s+/).length / 210));
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

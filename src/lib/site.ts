import data from "../data/site.json";
/** Facts about the company that are the same in every language. */
export const site = data;
/** Text such as "[Phone number]" marks a detail that still has to be supplied. */
export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
const long = (lang: string) => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const fmtDate = (d: Date, lang = "en") => long(lang).format(d);
/** From one day to another: 15–19 March 2027. */
export const fmtDates = (a: Date, b: Date, lang = "en") => long(lang).formatRange(a, b).replace(/(\d)\s*–\s*(?=\d)/, "$1–");
/** The day as it stands on the departure board, short enough for 13 flaps: 14 Mar 2027. */
export const shortDate = (d: Date, lang = "en") => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d).slice(0, 13);
export const readingMinutes = (text: string) => Math.max(2, Math.round(text.trim().split(/\s+/).length / 210));
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

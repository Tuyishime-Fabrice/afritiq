/** Puts the answers from the page "AFRITIQ website facts" on the website:  node tools/put-facts.mjs answers.json
    The answers are one JSON object, as the button "Copy my answers" on that page gives it. What is not answered stays in [square brackets].
    It can be run again with more answers or with other ones. It says what it left out and what a person has to do.
    When no text in brackets is left, this file and tests/unit/facts.test.mjs have done their work and can go. */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SITE = "src/data/site.json", DATES = "src/data/intakes.json", COURSES = "src/content/trainings/en/", PRIVACY = "src/content/legal/en/privacy.md", TERMS = "src/content/legal/en/terms.md", OPEN = "docs/open-points.md";
/** Every file that holds facts, by its name. */
export const read = (root = ".") => Object.fromEntries([SITE, DATES, PRIVACY, TERMS, OPEN, ...readdirSync(`${root}/${COURSES}`).map((f) => COURSES + f)].map((f) => [f, readFileSync(`${root}/${f}`, "utf8")]));

/** The two services that can deliver the emails, and where they store them. */
const MAILERS = { Brevo: "the European Union", Resend: "the United States" };
/** What the privacy page says about the AI provider. */
const HELPERS = { Anthropic: "Anthropic. It stores them in the United States, may process them in other countries too, and as a rule deletes them within 30 days." };
const NETWORKS = { LinkedIn: /(^|\.)linkedin\.com$/, Instagram: /(^|\.)instagram\.com$/, Facebook: /(^|\.)(facebook|fb)\.com$/, X: /(^|\.)(x|twitter)\.com$/, YouTube: /(^|\.)(youtube\.com|youtu\.be)$/ };
const BOXES = { info: ["general", "website", "demo"], advisory: ["consultancy"], academy: ["training"], partnerships: ["partnership"] };

const clean = (s) => String(s ?? "").normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\n" ? c : c === "\t" ? " " : "")).trim(), lines = (s) => clean(s).split("\n").map((l) => l.replace(/^\s*[-•*]\s+/, "").replace(/\s+/g, " ").trim()).filter(Boolean);
const line = (s) => lines(s).join(" "), address = (s) => lines(s).map((l) => l.replace(/,$/, "")).join(", "), email = (s) => /^[^\s@<>()[\]\\"']+@[^\s@<>()[\]\\"']+\.[a-z]{2,}$/i.test(s), day = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
/** A text inside a page in Markdown means nothing but itself. */
const literal = (s) => s.replace(/[\\`*_[\]<>&]/g, "\\$&");
/** Every pattern has exactly one place. If the page was rewritten in the meantime, better stop than write to the wrong one. */
const swap = (text, at, to) => { let n = 0; const out = text.replace(at, (...m) => (n++, typeof to === "function" ? to(...m) : to)); if (n !== 1) throw new Error(`Nothing was changed: ${at} should stand once in its file, and stands ${n} times.`); return out; };

/** @returns the files with the answers in them, and what is left to say. Nothing is written here. */
export function put(files, answers, today = new Date()) {
  const f = { ...files }, say = [], a = (k) => clean(answers[k]), courses = Object.keys(f).filter((n) => n.startsWith(COURSES)), slug = (n) => n.slice(COURSES.length, -3);

  /* The company */
  const text = (key, v) => { f[SITE] = swap(f[SITE], new RegExp(`("${key}":\\s*)"(?:[^"\\\\]|\\\\.)*"`), (_, k) => k + JSON.stringify(v)); }, plain = (key, v) => { f[SITE] = swap(f[SITE], new RegExp(`("${key}":\\s*)(?:true|false|\\d+)`), (_, k) => k + v); };
  if (a("phone")) text("phone", line(a("phone")));
  if (a("address")) text("address", address(a("address")));
  if (a("hours")) text("hours", line(a("hours")));
  if (a("number")) text("registration", line(a("number")));
  plain("contactDetailsConfirmed", Object.entries(JSON.parse(f[SITE]).contact).every(([, v]) => !/^\[.*\]$/.test(v)));
  if (/^\d+$/.test(a("reply"))) plain("replyWithinWorkingDays", Number(a("reply")));
  for (const [name, host] of Object.entries(NETWORKS)) { const v = a(`social.${name}`); if (!v) continue; const u = URL.canParse(v) ? new URL(v) : null; if (u && /^https?:$/.test(u.protocol) && host.test(u.hostname)) text(name, u.href); else say.push(`Left out: "${v}" is no address at ${name}.`); }
  const works = Object.keys(BOXES).filter((b) => answers[`mail.${b}`] === true), other = a("mail.other"), missing = Object.keys(BOXES).filter((b) => !works.includes(b)).map((b) => `${b}@afritiq.com`);
  if (other && !email(other)) say.push(`Left out: "${other}" is no email address.`);
  if (works.length || email(other)) {
    const rest = works.includes("info") ? "info@afritiq.com" : email(other) ? other : `${works[0]}@afritiq.com`;
    f[SITE] = swap(f[SITE], /("contact":\s*\{\s*"email":\s*)"[^"]*"/, (_, k) => k + JSON.stringify(rest));
    for (const [box, types] of Object.entries(BOXES)) for (const t of types) f[SITE] = swap(f[SITE], new RegExp(`("type":\\s*"${t}",\\s*"email":\\s*)"[^"]*"`), (_, k) => k + JSON.stringify(works.includes(box) ? `${box}@afritiq.com` : rest));
    if (missing.length) say.push(`These mailboxes do not work yet: ${missing.join(", ")}. Their messages go to ${rest}.`);
  }

  /* The twelve trainings */
  for (const n of courses) {
    const id = slug(n), one = (key, v) => { f[n] = swap(f[n], new RegExp(`^${key}: .*$`, "m"), `${key}: ${typeof v === "boolean" ? v : JSON.stringify(v)}`); }, many = (key, list) => { f[n] = swap(f[n], new RegExp(`^${key}:\\n(?:  - .*\\n)+`, "m"), () => `${key}:\n${list.map((x) => `  - ${JSON.stringify(x)}\n`).join("")}`); };
    for (const key of ["audience", "summary"]) if (a(`${id}.${key}`)) one(key, line(a(`${id}.${key}`)));
    for (const key of ["outcomes", "topics"]) if (lines(a(`${id}.${key}`)).length) many(key, lines(a(`${id}.${key}`)));
    for (const key of ["format", "length", "fee"]) if (a(`${id}.${key}`) || a(key)) one(key, line(a(`${id}.${key}`) || a(key)));
    if (answers[`${id}.right`] === true) { one("contentConfirmed", true); one("audienceConfirmed", true); }
    const short = f[n].match(/^summary: "(.*)"$/m)?.[1] ?? ""; if (short.length > 170) say.push(`The sentence about ${id} has ${short.length} letters. Search engines show about 160.`);
  }

  /* Dates */
  const dates = []; for (const d of answers.dates ?? []) {
    const place = line(d.place), ends = d.ends || d.starts, wrong = !f[`${COURSES}${d.training}.md`] ? "it names no training" : !day(d.starts) ? "it has no first day" : !day(ends) || ends < d.starts ? "its last day is not right" : !place ? "it has no place" : "";
    if (wrong) say.push(`Left out: the date ${[d.training, d.starts, place].filter(Boolean).join(", ") || "without any entry"}, because ${wrong}.`); else dates.push({ training: d.training, starts: d.starts, ends, format: !/online/i.test(place) ? "In person" : /^\W*online\W*$/i.test(place) ? "Online" : "Hybrid", place, open: d.full !== true });
  }
  if (dates.length) f[DATES] = `{ "intakes": [\n${dates.sort((x, y) => x.starts.localeCompare(y.starts)).map((d) => `  { ${Object.entries(d).map((e) => e.map((x) => JSON.stringify(x)).join(": ")).join(", ")} }`).join(",\n")}\n] }\n`;
  else if (JSON.parse(f[DATES]).intakes.length) say.push("The answers hold no date. The dates on the website stay as they are.");

  /* The legal pages: whole sentences, so that an answer can be changed later */
  const law = (page, at, to) => { f[page] = swap(f[page], at, () => to); }, country = line(a("country")), authority = line(a("authority")).replace(/^the /i, "").replace(/\.$/, ""), number = line(a("number")), seat = address(a("registered")) || address(a("address"));
  if (MAILERS[a("mailer")]) law(PRIVACY, /They travel through our email service provider, .*?, which processes them on our behalf in .*?\.(?= )/, `They travel through our email service provider, ${a("mailer")}, which processes them on our behalf in ${MAILERS[a("mailer")]}.`);
  if (HELPERS[a("helper")]) { if (f[PRIVACY].includes("Questions to the assistant go to")) law(PRIVACY, /Questions to the assistant go to our AI provider, .*?(?= We do not sell)/, `Questions to the assistant go to our AI provider, ${HELPERS[a("helper")]}`); else say.push("The passages about the assistant were taken out of the legal pages earlier. Take them back from the history of the files."); }
  if (a("helper") === "none") {
    f[PRIVACY] = f[PRIVACY].replace(/\*\*When you ask our assistant:\*\* .*\n\n/, "").replace(/ Questions to the assistant go to our AI provider, .*?(?= We do not sell)/, "").replace(", a consultation request you have not finished, and a conversation you are taking to the contact form", " and a consultation request you have not finished");
    f[TERMS] = f[TERMS].replace(/## The AI assistant\n\n[^#]*/, "");
  }
  if (a("keep")) law(PRIVACY, /Messages that do not lead to work together are deleted after .*?\.(?= Newsletter)/, `Messages that do not lead to work together are deleted after ${literal(line(a("keep")).replace(/\.$/, ""))}.`);
  if (email(a("privacy"))) law(PRIVACY, /by writing to .*?\.(?= You may also complain)/, `by writing to ${a("privacy")}.`); else if (a("privacy")) say.push(`Left out: "${a("privacy")}" is no email address.`);
  if (authority) law(PRIVACY, /(?<=You may also complain to the data protection authority in your country\.) .*$/m, ` ${country ? `In ${literal(country)}, where` : "Where"} AFRITIQ is registered, this is the ${literal(authority)}.`);
  if (f[PRIVACY] !== files[PRIVACY]) law(PRIVACY, /(?<=Last updated: ).*\.$/m, `${new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(today)}.`);
  if (country) law(TERMS, /(?<=These terms are governed by the laws of ).*\.$/m, `${literal(country)}.`);
  if (seat) law(TERMS, /(?<=^AFRITIQ Technologies, ).*(?=, (?:\[)?company registration number)/m, literal(seat));
  if (number) law(TERMS, /(?<=^AFRITIQ Technologies, .*, )\[?company registration number.*\.$/m, `company registration number ${literal(number)}.`);

  for (const page of [PRIVACY, TERMS]) if (!/(?<!\\)\[[^\]]+\](?!\()/.test(f[page])) f[page] = f[page].replace(/^(notice: Draft for legal review\.) .*$/m, "$1");

  /* The list of open points: what is answered leaves it */
  const all = courses.map((n) => f[n]), still = (row) => {
    const field = row.match(/`(format|length|fee|contentConfirmed)`/)?.[1], bracket = row.match(/^\| [^|[]*(\[[^\]]+\])/)?.[1], order = row.match(/^\| (\d+)\. /)?.[1];
    if (field) return all.some((t) => new RegExp(field === "contentConfirmed" ? "^contentConfirmed: false$" : `^${field}: "\\[`, "m").test(t));
    if (bracket) return [f[SITE], f[PRIVACY], f[TERMS]].some((t) => t.includes(bracket)); if (order) return all.some((t) => new RegExp(`^order: ${order}$`, "m").test(t) && /^audienceConfirmed: false$/m.test(t)); return true;
  };
  f[OPEN] = f[OPEN].split("\n").filter((l) => !l.startsWith("| ") || still(l)).join("\n").replace(/(?:^|\n)[^\n|]*:\n\n\|[^\n]*\|\n\|(?:-+\|)+(?=\n\n|\n*$)/g, "");
  const gone = (at, answered) => { if (answered) f[OPEN] = f[OPEN].replace(at, ""); };
  gone(/When these four are right[^\n]*\n\n/, JSON.parse(f[SITE]).contactDetailsConfirmed); gone(/If you want to promise a reply time[^\n]*\n\n/, a("reply")); gone(/The one-line summary of each training is also a draft\.\n\n/, all.every((t) => /^contentConfirmed: true$/m.test(t)));
  gone(/- Do the mailboxes [^\n]*\n/, works.length === 4); gone(/- Is academy\.afritiq\.com online\?[^\n]*\n/, a("academy")); gone(/- The addresses of your social media pages\.[^\n]*\n/, Object.keys(NETWORKS).some((n) => a(`social.${n}`)));
  if (missing.length && missing.length < 4) f[OPEN] = f[OPEN].replace(/- Do the mailboxes [^\n]*/, () => `- These mailboxes do not work yet: ${missing.join(", ")}. Until they do, the forms write to another address (\`src/data/site.json\`).`);
  f[OPEN] = f[OPEN].replace(/\n{3,}/g, "\n\n").replace(/## [^\n]*\n\n(?=## )/g, "");

  if (a("academy") === "yes") say.push("academy.afritiq.com is online: the website needs a link to it.");
  if (a("else")) say.push(`Wrong or missing on the website: ${a("else")}`);
  return { files: Object.fromEntries(Object.entries(f).filter(([n, t]) => t !== files[n])), say };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { files, say } = put(read(), JSON.parse(readFileSync(process.argv[2], "utf8")));
  for (const [name, text] of Object.entries(files)) writeFileSync(name, text);
  console.log(`${Object.keys(files).length} files changed${Object.keys(files).map((n) => `\n  ${n}`).join("")}${say.map((s) => `\n- ${s}`).join("")}`);
}

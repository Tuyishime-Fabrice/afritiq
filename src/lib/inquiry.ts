import { z } from "zod";
import { copy } from "../copy/index";

export const KINDS = ["general", "website", "consultancy", "training", "demo", "partnership", "newsletter"] as const;
export type InquiryType = (typeof KINDS)[number];

/** The rules for every form, with the messages in the language of the page it was sent from. */
function rules(lang?: string) {
  const say = copy(lang).forms.server;
  const line = (max: number) => z.string().trim().max(max, say.long(max)), opt = (max: number) => line(max).optional().or(z.literal(""));
  const email = z.string().trim().max(200).regex(/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/, say.email), consent = z.literal("yes", { error: say.tick });
  const person = { name: line(120).min(2, say.name), email, organization: opt(160), role: opt(120), phone: opt(40), country: opt(80), consent };
  const several = z.preprocess((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]), z.array(line(80)).max(12)), organization = line(160).min(2, say.org);
  return z.discriminatedUnion("type", [
    z.object({ type: z.literal("general"), ...person, message: line(6000).min(10, say.sentence) }),
    z.object({ type: z.literal("website"), ...person, organization: line(160).min(2, say.business), sector: opt(80), currentSite: opt(200), wants: several, message: line(4000).min(10, say.site) }),
    z.object({ type: z.literal("consultancy"), ...person, organization, needs: several.refine((v) => v.length > 0, say.area), sector: opt(80), size: opt(40), timing: opt(40), dataState: opt(80), budget: opt(60), message: line(4000).min(20, say.problem) }),
    z.object({ type: z.literal("training"), ...person, training: opt(160), learners: opt(40), format: opt(40), message: opt(4000) }),
    z.object({ type: z.literal("demo"), ...person, product: line(160).min(2, say.product), message: opt(4000) }),
    z.object({ type: z.literal("partnership"), ...person, organization, partnerKind: opt(80), message: line(4000).min(20, say.partner) }),
    z.object({ type: z.literal("newsletter"), email, consent }),
  ]);
}
export type Inquiry = z.infer<ReturnType<typeof rules>>;

export function parse(input: Record<string, unknown>, lang?: string) {
  const r = rules(lang).safeParse(input);
  if (r.success) return { ok: true as const, data: r.data };
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) { const k = String(i.path[0] ?? "form"); errors[k] ??= k === "type" ? copy(lang).forms.server.type : i.message; }
  return { ok: false as const, errors };
}
/** Short code quoted to the sender and in the email subject, so both sides can find the message. */
export const reference = (now = new Date(), rnd = crypto.getRandomValues(new Uint8Array(3))) =>
  `AQ-${now.toISOString().slice(2, 10).replaceAll("-", "")}-${[...rnd].map((b) => "ABCDEFGHJKMNPQRSTVWXYZ23456789"[b % 30]).join("")}`;

// The email goes to AFRITIQ, so it is always written in the main language.
const LABELS: Record<string, string> = { needs: "Areas", dataState: "State of data", partnerKind: "Kind of partnership", size: "Organization size", currentSite: "Present website", wants: "What it should do" };
export const subject = (type: InquiryType) => copy().forms.types[type];
export function toText(d: Inquiry, ref: string) {
  const rows = Object.entries(d).filter(([k, v]) => !["type", "consent"].includes(k) && v && (!Array.isArray(v) || v.length));
  return [`${subject(d.type)}  ${ref}`, "", ...rows.map(([k, v]) => `${LABELS[k] ?? k[0].toUpperCase() + k.slice(1)}: ${Array.isArray(v) ? v.join(", ") : v}`), "", "Consent to reply: yes"].join("\n");
}

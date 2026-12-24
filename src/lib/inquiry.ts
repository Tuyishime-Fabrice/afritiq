import { z } from "zod";

export const TYPES = {
  general: "General inquiry", consultancy: "Consultancy request", training: "Training inquiry", demo: "Product demonstration", partnership: "Partnership proposal", newsletter: "Newsletter sign-up",
} as const;
export type InquiryType = keyof typeof TYPES;

const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const opt = (max: number) => line(max).optional().or(z.literal(""));
const email = z.string().trim().max(200).regex(/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/, "Enter an email address like name@company.com.");
const consent = z.literal("yes", { error: "Tick the box so we may use these details to reply to you." });
const person = { name: line(120).min(2, "Enter your name."), email, organization: opt(160), role: opt(120), phone: opt(40), country: opt(80), consent };

const needs = z.preprocess((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]), z.array(line(80)).max(12));
export const schema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("general"), ...person, message: line(4000).min(10, "Tell us a little more, at least a sentence.") }),
  z.object({ type: z.literal("consultancy"), ...person, organization: line(160).min(2, "Enter your organization's name."), needs: needs.refine((v) => v.length > 0, "Choose at least one area."), sector: opt(80), size: opt(40), timing: opt(40), dataState: opt(80), budget: opt(60), message: line(4000).min(20, "Describe the problem in a sentence or two.") }),
  z.object({ type: z.literal("training"), ...person, programme: opt(160), learners: opt(40), format: opt(40), message: opt(4000) }),
  z.object({ type: z.literal("demo"), ...person, product: line(160).min(2, "Choose a product."), message: opt(4000) }),
  z.object({ type: z.literal("partnership"), ...person, organization: line(160).min(2, "Enter your organization's name."), partnerKind: opt(80), message: line(4000).min(20, "Outline the partnership in a sentence or two.") }),
  z.object({ type: z.literal("newsletter"), email, consent }),
]);
export type Inquiry = z.infer<typeof schema>;

export function parse(input: Record<string, unknown>) {
  const r = schema.safeParse(input);
  if (r.success) return { ok: true as const, data: r.data };
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) { const k = String(i.path[0] ?? "form"); errors[k] ??= k === "type" ? "Choose what your message is about." : i.message; }
  return { ok: false as const, errors };
}
/** Short code quoted to the sender and in the email subject, so both sides can find the message. */
export const reference = (now = new Date(), rnd = crypto.getRandomValues(new Uint8Array(3))) =>
  `AQ-${now.toISOString().slice(2, 10).replaceAll("-", "")}-${[...rnd].map((b) => "ABCDEFGHJKMNPQRSTVWXYZ23456789"[b % 30]).join("")}`;

const LABELS: Record<string, string> = { needs: "Areas", dataState: "State of data", partnerKind: "Kind of partnership", size: "Organization size" };
export function toText(d: Inquiry, ref: string) {
  const rows = Object.entries(d).filter(([k, v]) => !["type", "consent"].includes(k) && v && (!Array.isArray(v) || v.length));
  return [`${TYPES[d.type]}  ${ref}`, "", ...rows.map(([k, v]) => `${LABELS[k] ?? k[0].toUpperCase() + k.slice(1)}: ${Array.isArray(v) ? v.join(", ") : v}`), "", "Consent to reply: yes"].join("\n");
}

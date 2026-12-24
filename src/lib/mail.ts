/** Sends mail through an HTTP email service. Works on Node and on edge hosts, with no extra packages. */
export type Mail = { to: string; subject: string; text: string; replyTo?: string };
type Env = Record<string, string | undefined>;
export const mailConfigured = (e: Env) => Boolean(e.MAIL_FROM && (e.RESEND_API_KEY || e.BREVO_API_KEY));

export async function send(m: Mail, e: Env): Promise<void> {
  const clean = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 200);
  let url: string, headers: Record<string, string>, body: unknown;
  if (e.RESEND_API_KEY) {
    url = e.RESEND_API_URL || "https://api.resend.com/emails"; headers = { Authorization: `Bearer ${e.RESEND_API_KEY}` };
    body = { from: e.MAIL_FROM, to: [m.to], subject: clean(m.subject), text: m.text, reply_to: m.replyTo };
  } else if (e.BREVO_API_KEY) {
    url = e.BREVO_API_URL || "https://api.brevo.com/v3/smtp/email"; headers = { "api-key": e.BREVO_API_KEY };
    const [, name, addr] = /^(.*)<(.+)>$/.exec(e.MAIL_FROM!) ?? [, "AFRITIQ", e.MAIL_FROM!];
    body = { sender: { name: name!.trim() || "AFRITIQ", email: addr }, to: [{ email: m.to }], subject: clean(m.subject), textContent: m.text, ...(m.replyTo ? { replyTo: { email: m.replyTo } } : {}) };
  } else throw new Error("No email service is configured");
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`Email service answered ${r.status}`);
}

/** Adds a newsletter reader to a Brevo list when BREVO_LIST_ID is set. Returns false when no list is configured. */
export async function subscribe(email: string, e: Env): Promise<boolean> {
  if (!e.BREVO_API_KEY || !e.BREVO_LIST_ID) return false;
  const r = await fetch(e.BREVO_CONTACTS_URL || "https://api.brevo.com/v3/contacts", { method: "POST", headers: { "Content-Type": "application/json", "api-key": e.BREVO_API_KEY }, body: JSON.stringify({ email, listIds: [Number(e.BREVO_LIST_ID)], updateEnabled: true }), signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`Newsletter service answered ${r.status}`);
  return true;
}

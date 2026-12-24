/** Makes every form with data-inquiry send in place, with field-level errors. Without JavaScript the same forms post normally. */
const said: Record<string, string> = { valueMissing: "Fill in this field.", typeMismatch: "Enter an email address like name@company.com.", tooShort: "Add a little more detail." };
function mark(el: HTMLElement, msg: string) {
  const inputs = el.matches("fieldset") ? [] : [el as HTMLInputElement], box = el.closest<HTMLElement>(".field, .choice, fieldset") ?? el.parentElement!;
  let e = box.querySelector<HTMLElement>(":scope > .err");
  if (!msg) { e?.remove(); inputs.forEach((i) => { i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); }); return; }
  if (!e) { e = document.createElement("p"); e.className = "err"; e.id = `e-${Math.random().toString(36).slice(2, 8)}`; box.append(e); }
  e.textContent = msg; inputs.forEach((i) => { i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-describedby", e!.id); });
}
export function check(scope: ParentNode): HTMLElement | null {
  let first: HTMLElement | null = null;
  scope.querySelectorAll<HTMLFieldSetElement>("fieldset[data-min]").forEach((f) => { const ok = f.closest("[hidden]") || f.querySelector("input:checked"); mark(f, ok ? "" : f.dataset.min!); if (!ok) first ??= f.querySelector("input"); });
  scope.querySelectorAll<HTMLInputElement>("input,select,textarea").forEach((i) => {
    if (i.closest("[hidden]") || i.disabled || i.type === "hidden" || i.closest("fieldset[data-min]")) return;
    const v = i.validity, k = Object.keys(said).find((n) => v[n as keyof ValidityState]), short = i.minLength > 0 && i.value.trim().length < i.minLength && i.required;
    const msg = i.type === "checkbox" && v.valueMissing ? i.dataset.msg || "Tick the box so we may use these details to reply to you." : k ? i.dataset.msg || said[k] : short ? i.dataset.msg || said.tooShort : "";
    mark(i, msg); if (msg) first ??= i;
  });
  return first;
}
document.querySelectorAll<HTMLFormElement>("form[data-inquiry]").forEach((form) => {
  const status = form.querySelector<HTMLElement>(".form-status")!, stamp = form.querySelector<HTMLInputElement>("[name=startedAt]");
  form.addEventListener("focusin", () => { if (stamp && !stamp.value) stamp.value = String(Date.now()); }, { once: true });
  form.addEventListener("input", (e) => { const t = e.target as HTMLElement; if (t.getAttribute("aria-invalid")) mark(t, ""); const f = t.closest<HTMLElement>("fieldset[data-min]"); if (f) mark(f, ""); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); const bad = check(form); if (bad) { bad.focus(); return; }
    const btn = form.querySelector<HTMLButtonElement>("button:not([type=button])")!, label = btn.textContent; btn.setAttribute("aria-busy", "true"); btn.textContent = "Sending"; status.className = "form-status"; status.textContent = "";
    try {
      const r = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } }), j = await r.json();
      if (j.ok) {
        form.dispatchEvent(new CustomEvent("sent", { detail: j })); const news = form.classList.contains("news"), box = document.createElement("div"); box.className = "sent"; box.tabIndex = -1;
        const h = document.createElement(news ? "p" : "h2"), p = document.createElement("p"); h.textContent = news ? "You're on the list." : "Your message has been sent."; box.append(h);
        if (!news) { p.textContent = `Your reference is ${j.ref}. We will reply to the email address you gave.`; box.append(p); }
        form.replaceWith(box); box.focus(); return;
      }
      let first: HTMLElement | null = null;
      for (const [k, m] of Object.entries((j.errors ?? {}) as Record<string, string>)) { const el = form.querySelector<HTMLElement>(`[name="${k}"]`); if (el) { mark(el, m); first ??= el; } }
      status.className = "form-status notice error"; status.textContent = j.message ?? "Something went wrong. Please try again."; (first as HTMLElement | null)?.focus();
    } catch { status.className = "form-status notice error"; status.textContent = "We could not reach the server. Check your connection and try again. What you typed is still here."; }
    btn.removeAttribute("aria-busy"); btn.textContent = label;
  });
});

/** Which fields of a form are finished. A field counts once the visitor has left it, so that nothing beside the form moves while somebody types. */
type Field = HTMLInputElement;
export function finished(form: HTMLFormElement, tell: (done: number, all: number) => void, before: (f: Field) => boolean = () => false) {
  const touched = new Set<string>(), fields = () => ([...form.elements] as Field[]).filter((e) => e.name && !e.disabled && e.type !== "hidden" && !e.closest(".trap,[hidden]:not([data-step])"));
  const full = (e: Field) => (e.type === "checkbox" ? e.checked : !!e.value.trim() && e.validity.valid && !(e.minLength > 0 && e.value.trim().length < e.minLength)), names = (f: Field[]) => new Set(f.map((e) => e.name)).size;
  const count = () => { const f = fields(); tell(names(f.filter((e) => touched.has(e.name) && full(e))), names(f)); };
  const touch = (e: Event) => { const f = e.target as Field; if (f.name) { touched.add(f.name); count(); } };
  form.addEventListener("focusout", touch); form.addEventListener("change", touch); for (const e of fields()) if (before(e) && full(e)) touched.add(e.name); count();
}

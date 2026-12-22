import { copySchema, type BusinessInput, type SiteCopy } from "../schema";

// LLMs are creative with JSON: they rename keys, skip a field, or return 2 items instead of 3.
// Rather than throw away a whole good answer because ONE field is wrong, we keep every valid
// piece from the AI and fill only the broken pieces from our fallback copy.
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const first = (o: Record<string, unknown>, keys: string[]) => keys.map((k) => str(o[k])).find(Boolean) ?? null;

export function mergeWithFallback(raw: unknown, base: SiteCopy, business: BusinessInput): { copy: SiteCopy; repaired: string[] } {
  const r = obj(raw);
  const repaired: string[] = [];
  const pick = (key: "heroTitle" | "heroSubtitle" | "about" | "ctaHeading" | "ctaButton") => {
    const v = str(r[key]);
    if (!v) repaired.push(key);
    return v ?? base[key];
  };

  const aiServices = Array.isArray(r.services) ? r.services.map(obj) : [];
  const services = business.services.map((name, i) => {
    // match by name first (models reorder), then by position
    const item = aiServices.find((s) => str(s.name)?.toLowerCase() === name.toLowerCase()) ?? aiServices[i] ?? {};
    const description = first(item, ["description", "text", "desc", "summary"]);
    if (!description) repaired.push(`services[${i}]`);
    return { name, description: description ?? base.services[i].description };
  });

  const highlights = (Array.isArray(r.highlights) ? r.highlights : [])
    .map(obj)
    .map((h) => ({ title: first(h, ["title", "name", "heading"]), text: first(h, ["text", "description", "desc"]) }))
    .filter((h): h is { title: string; text: string } => !!h.title && !!h.text)
    .slice(0, 3);
  if (highlights.length === 0) repaired.push("highlights");

  const faq = (Array.isArray(r.faq) ? r.faq : [])
    .map(obj)
    .map((f) => ({ q: first(f, ["q", "question"]), a: first(f, ["a", "answer"]) }))
    .filter((f): f is { q: string; a: string } => !!f.q && !!f.a)
    .slice(0, 3);
  if (faq.length === 0) repaired.push("faq");

  const copy = copySchema.parse({
    heroTitle: pick("heroTitle"),
    heroSubtitle: pick("heroSubtitle"),
    about: pick("about"),
    ctaHeading: pick("ctaHeading"),
    ctaButton: pick("ctaButton"),
    services,
    highlights: highlights.length ? highlights : base.highlights,
    faq: faq.length ? faq : base.faq,
  });
  return { copy, repaired };
}

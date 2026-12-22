import { describe, it, expect } from "vitest";
import { mergeWithFallback } from "@/lib/copy/normalize";
import { fallbackCopy } from "@/lib/copy/fallback";
import { businessSchema } from "@/lib/schema";

const biz = businessSchema.parse({ name: "Harbour Cafe", type: "cafe", city: "Bristol", services: ["Flat white", "Brunch", "Cakes"] });
const base = fallbackCopy(biz, "friendly");

describe("mergeWithFallback", () => {
  it("keeps valid AI text and fills only the missing service description (the bug seen in production)", () => {
    const raw = { heroTitle: "AI title", heroSubtitle: "AI sub", about: "AI about", ctaHeading: "AI cta", ctaButton: "Book",
      services: [{ name: "Flat white", description: "Smooth." }, { name: "Brunch" }, { name: "Cakes", description: "Sweet." }],
      highlights: [{ title: "A", text: "a" }], faq: [{ q: "Q?", a: "A." }] };
    const { copy, repaired } = mergeWithFallback(raw, base, biz);
    expect(copy.heroTitle).toBe("AI title");
    expect(copy.services[0].description).toBe("Smooth.");
    expect(copy.services[1].description).toBe(base.services[1].description);
    expect(repaired).toEqual(["services[1]"]);
  });
  it("accepts renamed keys and reordered services", () => {
    const raw = { heroTitle: "t", heroSubtitle: "s", about: "a", ctaHeading: "c", ctaButton: "b",
      services: [{ name: "cakes", text: "Cake text" }, { name: "Flat white", desc: "Coffee text" }, { name: "Brunch", description: "Brunch text" }],
      highlights: [{ name: "Fast", description: "Quick" }], faq: [{ question: "Why?", answer: "Because." }] };
    const { copy } = mergeWithFallback(raw, base, biz);
    expect(copy.services.map((s) => s.description)).toEqual(["Coffee text", "Brunch text", "Cake text"]);
    expect(copy.highlights[0]).toEqual({ title: "Fast", text: "Quick" });
    expect(copy.faq[0]).toEqual({ q: "Why?", a: "Because." });
  });
  it("falls back completely for garbage but never throws", () => {
    expect(mergeWithFallback("nonsense", base, biz).copy).toEqual(base);
    expect(mergeWithFallback(null, base, biz).copy.services).toHaveLength(3);
  });
});

import { describe, it, expect } from "vitest";
import { mergeSection } from "@/lib/copy/sections";
import { rateLimit } from "@/lib/rateLimit";
import { hashKey, slugify, newEditKey } from "@/lib/keys";
import { MemoryStore } from "@/lib/store/memory";
import type { SiteCopy } from "@/lib/schema";

const mk = (t: string): SiteCopy => ({ highlights: [], faq: [], heroTitle: t, heroSubtitle: t, about: t, services: [{ name: t, description: t }], ctaHeading: t, ctaButton: t });

describe("mergeSection", () => {
  it("replaces only the chosen section", () => {
    const r = mergeSection(mk("old"), mk("new"), "hero");
    expect(r.heroTitle).toBe("new");
    expect(r.heroSubtitle).toBe("new");
    expect(r.about).toBe("old");
  });
});

describe("rateLimit", () => {
  it("blocks after max hits and resets after the window", () => {
    expect(rateLimit("k", 2, 1000, 0)).toBe(true);
    expect(rateLimit("k", 2, 1000, 1)).toBe(true);
    expect(rateLimit("k", 2, 1000, 2)).toBe(false);
    expect(rateLimit("k", 2, 1000, 2000)).toBe(true);
  });
});

describe("keys", () => {
  it("hashes deterministically and slugifies safely", () => {
    const k = newEditKey();
    expect(hashKey(k)).toBe(hashKey(k));
    expect(hashKey(k)).not.toBe(k);
    expect(slugify("Joe's Café & Bar!")).toMatch(/^joe-s-cafe-bar-[0-9a-f]{4}$/);
    expect(slugify("!!!")).toMatch(/^site-/);
  });
});

describe("MemoryStore", () => {
  it("stores sites and counts views/submissions", async () => {
    const s = new MemoryStore();
    await s.create({ slug: "a", editKeyHash: "h", business: { name: "A", type: "cafe", city: "X", address: "", services: ["s"], hours: "", phone: "", logo: "", images: [], email: "" }, ownerId: null, copy: mk("c"), theme: "classic", tone: "friendly", buildSeconds: 60, createdAt: "" });
    await s.recordView("a");
    await s.addSubmission("a", { name: "n", email: "e@e.co", message: "hello" });
    expect(await s.stats("a")).toEqual({ views: 1, submissions: 1 });
    expect(await s.listSlugs()).toEqual(["a"]);
    expect(await s.getBySlug("nope")).toBeNull();
  });
});

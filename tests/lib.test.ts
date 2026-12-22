import { describe, it, expect } from "vitest";
import { businessSchema, copySchema } from "@/lib/schema";
import { fallbackCopy } from "@/lib/copy/fallback";
import { extractJson } from "@/lib/copy/prompt";
import { localBusinessJsonLd } from "@/lib/seo";

const valid = { name: "Joe's Cafe", type: "cafe", city: "Leeds", services: ["Coffee", "Cake"] };

describe("businessSchema", () => {
  it("accepts a minimal valid business and fills defaults", () => {
    const r = businessSchema.parse(valid);
    expect(r.phone).toBe("");
  });
  it("rejects empty services and bad email", () => {
    expect(businessSchema.safeParse({ ...valid, services: [] }).success).toBe(false);
    expect(businessSchema.safeParse({ ...valid, email: "nope" }).success).toBe(false);
  });
});

describe("fallbackCopy", () => {
  it("returns copy matching the schema, one entry per service", () => {
    const b = businessSchema.parse(valid);
    const c = fallbackCopy(b, "friendly");
    expect(copySchema.safeParse(c).success).toBe(true);
    expect(c.services).toHaveLength(2);
  });
});

describe("extractJson", () => {
  it("parses JSON wrapped in code fences", () => {
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });
  it("throws when there is no JSON", () => {
    expect(() => extractJson("sorry")).toThrow();
  });
});

describe("localBusinessJsonLd", () => {
  it("includes name and city, omits empty phone", () => {
    const ld = localBusinessJsonLd(businessSchema.parse(valid), "desc");
    expect(ld["@type"]).toBe("LocalBusiness");
    expect(ld.address.addressLocality).toBe("Leeds");
    expect("telephone" in ld).toBe(false);
  });
});

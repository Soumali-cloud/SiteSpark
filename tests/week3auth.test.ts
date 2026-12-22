import { describe, it, expect } from "vitest";
import { canEdit } from "@/lib/access";
import { detectImageType } from "@/lib/image";
import { hashKey } from "@/lib/keys";
import { businessSchema } from "@/lib/schema";
import { MemoryStore } from "@/lib/store/memory";
import type { StoredSite } from "@/lib/store/types";

const site = (over: Partial<StoredSite> = {}): StoredSite => ({
  slug: "a", ownerId: "user-1", editKeyHash: hashKey("secret"),
  business: businessSchema.parse({ name: "Ab", type: "cafe", city: "XY", services: ["s"] }),
  copy: { highlights: [], faq: [], heroTitle: "t", heroSubtitle: "t", about: "t", services: [{ name: "n", description: "d" }], ctaHeading: "t", ctaButton: "t" },
  theme: "classic", tone: "friendly", buildSeconds: null, createdAt: "", ...over,
});

describe("canEdit", () => {
  it("allows the owner or the key holder, nobody else", () => {
    expect(canEdit(site(), { userId: "user-1" })).toBe(true);
    expect(canEdit(site(), { key: "secret" })).toBe(true);
    expect(canEdit(site(), { userId: "user-2", key: "wrong" })).toBe(false);
    expect(canEdit(site(), {})).toBe(false);
  });
  it("does not let an anonymous (null-owner) site match a missing user", () => {
    expect(canEdit(site({ ownerId: null }), { userId: null })).toBe(false);
    expect(canEdit(site({ ownerId: null }), { userId: undefined })).toBe(false);
  });
});

describe("detectImageType", () => {
  it("recognises real image headers", () => {
    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.ext).toBe("jpg");
    expect(detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0]))?.ext).toBe("png");
    const webp = new Uint8Array([...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP")]);
    expect(detectImageType(webp)?.ext).toBe("webp");
  });
  it("rejects scripts renamed to .jpg", () => {
    expect(detectImageType(new Uint8Array(Buffer.from("<script>alert(1)</script>")))).toBeNull();
  });
});

describe("images in schema", () => {
  const base = { name: "Ab", type: "cafe", city: "XY", services: ["s"] };
  const png = "data:image/png;base64,iVBORw0KGgo=";
  it("accepts https and small data-URL images, rejects http, scripts and too many", () => {
    expect(businessSchema.safeParse({ ...base, images: [{ url: "https://x.co/a.jpg", placement: "hero" }] }).success).toBe(true);
    expect(businessSchema.safeParse({ ...base, logo: png, images: [{ url: png, placement: "banner" }] }).success).toBe(true);
    expect(businessSchema.safeParse({ ...base, images: [{ url: "http://x.co/a.jpg", placement: "hero" }] }).success).toBe(false);
    expect(businessSchema.safeParse({ ...base, logo: "javascript:alert(1)" }).success).toBe(false);
    expect(businessSchema.safeParse({ ...base, images: [{ url: "data:image/svg+xml;base64,AAAA", placement: "hero" }] }).success).toBe(false);
    expect(businessSchema.safeParse({ ...base, images: Array(9).fill({ url: "https://x.co/a.jpg", placement: "gallery" }) }).success).toBe(false);
  });
  it("rejects an invalid placement", () => {
    expect(businessSchema.safeParse({ ...base, images: [{ url: "https://x.co/a.jpg", placement: "footer" }] }).success).toBe(false);
  });
});

describe("MemoryStore.listByOwner", () => {
  it("returns only that owner's sites", async () => {
    const s = new MemoryStore();
    await s.create(site({ slug: "mine" }));
    await s.create(site({ slug: "theirs", ownerId: "user-2" }));
    expect((await s.listByOwner("user-1")).map((x) => x.slug)).toEqual(["mine"]);
  });
});

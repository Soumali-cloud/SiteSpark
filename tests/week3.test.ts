import { describe, it, expect } from "vitest";
import { buildSnapshot, extractStylesheetHrefs } from "@/lib/snapshot";
import { projectName } from "@/lib/vercel";
import { summarize } from "@/lib/summary";
import { POST as publish } from "@/app/api/sites/route";
import { POST as contact, OPTIONS } from "@/app/api/contact/route";
import { POST as track } from "@/app/api/track/route";
import { GET as stats } from "@/app/api/sites/[slug]/route";

const html = `<html><head><link rel="stylesheet" href="/_next/a.css"/><link rel="icon" href="/f.ico"/>
<script src="/x.js" async></script></head><body><script type="application/ld+json">{"a":1}</script>
<form id="contact-form"></form><script>self.__next_f.push([1,"x"])</script></body></html>`;

describe("snapshot", () => {
  it("finds stylesheet hrefs only", () => {
    expect(extractStylesheetHrefs(html)).toEqual(["/_next/a.css"]);
  });
  it("inlines css, strips app scripts/links, keeps JSON-LD, adds form script", () => {
    const out = buildSnapshot({ html, css: "body{color:red}", apiBase: "https://app.test", slug: "s</script>" });
    expect(out).toContain("<style>body{color:red}</style>");
    expect(out).not.toContain("/x.js");
    expect(out).not.toContain("__next_f");
    expect(out).not.toContain("<link");
    expect(out).toContain('application/ld+json');
    expect(out).toContain("https://app.test");
    expect(out).not.toContain('s</script>'); // slug cannot break out of the script tag
  });
});

describe("helpers", () => {
  it("makes valid Vercel project names", () => {
    expect(projectName("Joes_Cafe-1a2b")).toBe("site-joes-cafe-1a2b");
  });
  it("summarizes case studies", () => {
    expect(summarize([])).toBeNull();
    const c = { business: "A", type: "x", city: "y", siteUrl: "u" };
    expect(summarize([{ ...c, buildMinutes: 10, leads: 2 }, { ...c, buildMinutes: 20 }])).toEqual({ sites: 2, avgBuildMinutes: 15, totalLeads: 2 });
  });
});

const json = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
const copy = { heroTitle: "a", heroSubtitle: "b", about: "c", services: [{ name: "n", description: "d" }], ctaHeading: "e", ctaButton: "f", highlights: [], faq: [] };

describe("API routes (called directly, no server)", () => {
  it("publish -> view -> contact -> stats, with auth on stats", async () => {
    const res = await publish(json("http://x/api/sites", { business: { name: "Test Cafe", type: "cafe", city: "Leeds", services: ["Tea"] }, copy, theme: "classic", tone: "friendly" }));
    const { slug, editKey } = await res.json();
    expect(res.status).toBe(200);

    await track(json("http://x/api/track", { slug }, { "x-forwarded-for": "1.1.1.1" }));
    const c = await contact(json("http://x/api/contact", { slug, name: "Ann", email: "a@b.co", message: "Hello there" }, { "x-forwarded-for": "2.2.2.2" }));
    expect(c.status).toBe(200);
    expect(c.headers.get("access-control-allow-origin")).toBe("*");

    const ctx = { params: Promise.resolve({ slug }) };
    const ok = await stats(new Request(`http://x/api/sites/${slug}?key=${editKey}`), ctx);
    expect(await ok.json()).toMatchObject({ views: 1, submissions: 1 });
    const bad = await stats(new Request(`http://x/api/sites/${slug}?key=nope`), ctx);
    expect(bad.status).toBe(403);
  });

  it("honeypot submissions are silently ignored", async () => {
    const res = await publish(json("http://x/api/sites", { business: { name: "Bee Shop", type: "shop", city: "Bath", services: ["Honey"] }, copy, theme: "warm", tone: "friendly" }));
    const { slug, editKey } = await res.json();
    await contact(json("http://x/api/contact", { slug, name: "Bot", email: "b@b.co", message: "buy pills", website: "http://spam" }, { "x-forwarded-for": "3.3.3.3" }));
    const s = await stats(new Request(`http://x/api/sites/${slug}?key=${editKey}`), { params: Promise.resolve({ slug }) });
    expect((await s.json()).submissions).toBe(0);
  });

  it("rejects invalid publish bodies and answers CORS preflight", async () => {
    expect((await publish(json("http://x/api/sites", { nope: 1 }))).status).toBe(400);
    expect(OPTIONS().status).toBe(204);
  });
});

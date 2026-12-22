"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { authHeader, getBrowserClient } from "@/lib/supabaseBrowser";
import { BUSINESS_TYPES, TONES, THEMES, PLACEMENTS, businessSchema, type Placement, type SiteCopy, type Theme, type Tone } from "@/lib/schema";
import { blobToDataUrl, shrinkImage } from "@/lib/imageClient";
import { SECTIONS, type Section } from "@/lib/copy/sections";
import { SiteView } from "@/components/templates/SiteView";
import { BrowserFrame } from "@/components/BrowserFrame";
import { samples, type Sample } from "@/content/sample";

const empty = { name: "", type: "cafe", city: "", address: "", services: "", hours: "", phone: "", email: "" };
const MAX_IMAGES = 8;
const placementHelp: Record<Placement, string> = {
  hero: "Top of the page, next to the headline",
  about: "Under the About text",
  banner: "Wide image in the middle of the page",
  gallery: "Photo grid",
};
const field = "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-stone-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500";
type Published = { url: string; dashboard: string; editKey: string };

const swatches: Record<Theme, string> = {
  classic: "from-emerald-100 to-white", bold: "from-fuchsia-600 to-orange-500",
  warm: "from-amber-200 to-amber-50", minimal: "from-neutral-900 to-neutral-600",
};

const formFrom = (s: Sample) => {
  const b = s.business;
  return { name: b.name, type: b.type, city: b.city, address: b.address ?? "", services: b.services.join("\n"), hours: b.hours ?? "", phone: b.phone ?? "", email: "" };
};

export default function CreateClient({ initialSample }: { initialSample?: string }) {
  const start = samples.find((x) => x.label === initialSample); // from /create?sample=Bakery
  const [form, setForm] = useState(start ? formFrom(start) : empty);
  const [tone, setTone] = useState<Tone>("friendly");
  const [theme, setTheme] = useState<Theme>(start?.theme ?? "classic");
  const [copy, setCopy] = useState<SiteCopy | null>(start?.copy ?? null);
  const [source, setSource] = useState(start ? "sample" : "");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [published, setPublished] = useState<Published | null>(null);
  const [logo, setLogo] = useState("");
  const [place, setPlace] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [placeMsg, setPlaceMsg] = useState("");
  const [images, setImages] = useState<{ url: string; placement: Placement }[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const latestLookup = useRef("");
  const startedAt = useRef<number | null>(null); // powers the "built in X minutes" metric

  function loadSample(name: string) {
    const s = samples.find((x) => x.label === name);
    if (!s) return;
    setForm(formFrom(s));
    setPlace(null);
    setPlaceMsg("");
    setTheme(s.theme);
    setCopy(s.copy);
    setSource("sample");
    setPublished(null);
    startedAt.current ??= Date.now();
  }

  useEffect(() => {
    getBrowserClient()?.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    startedAt.current ??= Date.now();
    setForm({ ...form, [k]: e.target.value });
    if (k === "address" || k === "city") { setPlace(null); setPlaceMsg(""); latestLookup.current = ""; } // address changed: old pin is stale
  };

  // Free address check (OpenStreetMap). Runs when the user leaves the field, not on every keystroke.
  async function lookupAddress() {
    if (!form.address.trim() || !form.city.trim()) return;
    const q = `${form.address}, ${form.city}`;
    latestLookup.current = q;
    setPlaceMsg("Checking address…");
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const d = await res.json();
      if (latestLookup.current !== q) return; // the user changed the address meanwhile: ignore this stale answer
      if (d.found) { setPlace({ lat: d.lat, lng: d.lng, label: d.label }); setPlaceMsg(`📍 Found: ${d.label}`); }
      else setPlaceMsg("We could not find that address. Check the spelling, or add a postcode.");
    } catch {
      if (latestLookup.current === q) setPlaceMsg("Address check unavailable right now.");
    }
  }

  const toBusiness = () => ({ ...form, logo, images, lat: place?.lat, lng: place?.lng, services: form.services.split("\n").map((s) => s.trim()).filter(Boolean) });
  const parsed = businessSchema.safeParse(toBusiness());

  async function post(url: string, body: unknown) {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(await authHeader()) }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }

  async function run(text: string, fn: () => Promise<void>) {
    if (!parsed.success) return setErrors(parsed.error.issues.map((i) => i.message));
    setErrors([]);
    setBusy(text);
    try {
      await fn();
    } catch {
      setErrors(["Something went wrong. Please try again."]);
    } finally {
      setBusy("");
    }
  }

  const generate = () => run("Writing your website…", async () => {
    const data = await post("/api/generate", { business: parsed.data, tone });
    setCopy(data.copy);
    setSource(data.source);
  });
  const regenerate = (section: Section) => run(`Rewriting ${section}…`, async () => {
    const data = await post("/api/regenerate", { business: parsed.data, tone, section, copy });
    setCopy(data.copy);
  });
  const publish = () => run("Publishing…", async () => {
    const buildSeconds = startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : null;
    setPublished(await post("/api/sites", { business: parsed.data, copy, theme, tone, buildSeconds }));
  });

  // Resize in the browser, then store: in the cloud if signed in, otherwise inline in the site.
  async function addFile(file: File, kind: "logo" | "photo") {
    setBusy(kind === "logo" ? "Adding logo…" : "Adding image…");
    setErrors([]);
    try {
      const blob = await shrinkImage(file, kind);
      let url = "";
      if (signedIn) {
        const fd = new FormData();
        fd.append("file", blob, kind === "logo" ? "logo.png" : "photo.jpg");
        const res = await fetch("/api/upload", { method: "POST", headers: await authHeader(), body: fd });
        if (res.ok) url = (await res.json()).url;
      }
      if (!url) url = await blobToDataUrl(blob); // storage not configured: embed it
      if (kind === "logo") setLogo(url);
      else {
        // Sensible default: first image = hero, then about, then banner, then gallery.
        // Computed inside the updater so several images added at once each see the latest list.
        setImages((list) => [...list, { url, placement: PLACEMENTS[Math.min(list.length, PLACEMENTS.length - 1)] }]);
      }
    } catch {
      setErrors(["Could not read that image. Try a JPG or PNG."]);
    } finally {
      setBusy("");
    }
  }

  const onPick = (kind: "logo" | "photo") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, kind === "logo" ? 1 : MAX_IMAGES - images.length);
    e.target.value = "";
    files.reduce((p, f) => p.then(() => addFile(f, kind)), Promise.resolve());
  };

  const edit = (patch: Partial<SiteCopy>) => copy && setCopy({ ...copy, ...patch });
  const area = (text: string, key: "heroTitle" | "heroSubtitle" | "about" | "ctaHeading" | "ctaButton") => (
    <label className="block"><span className={label}>{text}</span>
      <textarea className={field} rows={key === "about" ? 4 : 2} value={copy![key]} onChange={(e) => edit({ [key]: e.target.value })} />
    </label>
  );
  const previewSlug = (form.name || "your-business").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-3">
        <Link href="/" className="font-display text-xl font-bold">Site<span className="text-orange-600">Spark</span></Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden text-stone-500 sm:inline">1 Details &nbsp;›&nbsp; 2 Style &nbsp;›&nbsp; 3 Edit &nbsp;›&nbsp; 4 Publish</span>
          <Link href={signedIn ? "/my-sites" : "/login"} className="rounded-full border border-stone-300 px-4 py-1.5 font-medium hover:bg-stone-50">{signedIn ? "My sites" : "Sign in"}</Link>
        </div>
      </header>

      <main className="grid lg:grid-cols-[420px_1fr]">
        <aside className="space-y-5 overflow-auto border-r border-stone-200 bg-stone-50 p-5 lg:h-[calc(100vh-57px)]">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-bold">Your business</h1>
            <select aria-label="Try a sample" value="" onChange={(e) => loadSample(e.target.value)} className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium">
              <option value="" disabled>Try a sample…</option>
              {samples.map((s) => <option key={s.label}>{s.label}</option>)}
            </select>
          </div>

          <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
            <label className="block"><span className={label}>Business name</span><input className={field} placeholder="Maple Street Bakery" value={form.name} onChange={set("name")} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className={label}>Type</span><select className={field} value={form.type} onChange={set("type")}>{BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="block"><span className={label}>City</span><input className={field} placeholder="Leeds" value={form.city} onChange={set("city")} onBlur={lookupAddress} /></label>
            </div>
            <label className="block"><span className={label}>Street address</span><input className={field} placeholder="Shows a map on your site" value={form.address} onChange={set("address")} onBlur={lookupAddress} />{placeMsg && <span className="mt-1 block text-[11px] leading-snug text-stone-500">{placeMsg}</span>}</label>
            <label className="block"><span className={label}>Services (one per line)</span><textarea className={field} rows={4} placeholder={"Haircut\nBeard trim"} value={form.services} onChange={set("services")} /></label>
            <label className="block"><span className={label}>Opening hours</span><textarea className={field} rows={2} placeholder="Mon-Fri 9-17" value={form.hours} onChange={set("hours")} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className={label}>Phone</span><input className={field} value={form.phone} onChange={set("phone")} /></label>
              <label className="block"><span className={label}>Email</span><input className={field} placeholder="Gets enquiries" value={form.email} onChange={set("email")} /></label>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
            <p className={label}>Logo</p>
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-dashed border-stone-300 bg-stone-50 text-[10px] text-stone-400">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {logo ? <img src={logo} alt="Logo" className="h-full w-full object-contain" /> : "No logo"}
              </div>
              <label className="cursor-pointer rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-medium hover:bg-stone-50">
                {logo ? "Change" : "Upload logo"}
                <input type="file" accept="image/*" className="hidden" disabled={!!busy} onChange={onPick("logo")} />
              </label>
              {logo && <button onClick={() => setLogo("")} className="text-xs text-stone-500 underline">Remove</button>}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className={label}>Images ({images.length}/{MAX_IMAGES})</p>
              <label className={`cursor-pointer rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-medium hover:bg-stone-50 ${images.length >= MAX_IMAGES ? "pointer-events-none opacity-50" : ""}`}>
                + Add images
                <input type="file" accept="image/*" multiple className="hidden" disabled={!!busy} onChange={onPick("photo")} />
              </label>
            </div>
            {images.length === 0 && <p className="text-xs text-stone-500">Add photos of your place, products or team, then choose where each one appears on the site.</p>}
            {images.map((img, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl bg-stone-50 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-14 w-14 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <select aria-label="Where to show this image" value={img.placement} onChange={(e) => setImages(images.map((x, j) => (j === i ? { ...x, placement: e.target.value as Placement } : x)))} className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs capitalize">
                    {PLACEMENTS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <p className="mt-1 truncate text-[11px] text-stone-500">{placementHelp[img.placement]}</p>
                </div>
                <button onClick={() => setImages(images.filter((_, j) => j !== i))} aria-label="Remove image" className="px-2 text-lg text-stone-400 hover:text-red-600">×</button>
              </div>
            ))}
            {!signedIn && images.length + (logo ? 1 : 0) > 0 && <p className="text-[11px] text-stone-400">Images are saved inside your site. <Link href="/login" className="underline">Sign in</Link> to store them in the cloud.</p>}
          </div>

          <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4">
            <div>
              <p className={label}>Voice</p>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button key={t} onClick={() => setTone(t)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition ${tone === t ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"}`}>{t}</button>
                ))}
              </div>
            </div>
            <div>
              <p className={label}>Template</p>
              <div className="grid grid-cols-4 gap-2">
                {THEMES.map((t) => (
                  <button key={t} onClick={() => setTheme(t)} aria-label={`${t} template`} className={`rounded-xl p-1.5 text-center text-xs font-medium capitalize ring-2 transition ${theme === t ? "ring-orange-500" : "ring-transparent hover:ring-stone-300"}`}>
                    <span className={`mb-1 block h-10 rounded-lg bg-gradient-to-br ${swatches[t]}`} />{t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errors.length > 0 && <ul className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
          <button onClick={generate} disabled={!!busy} className="w-full rounded-full bg-orange-600 py-3.5 font-semibold text-white shadow-lg shadow-orange-600/25 transition hover:bg-orange-700 disabled:opacity-60">
            {busy || (copy && source !== "sample" ? "Regenerate everything" : "✨ Generate my website")}
          </button>
          {source && source !== "sample" && <p className="text-center text-xs text-stone-500">Written by {source === "ai" ? "AI" : "the built-in writer (add a free AI key for richer copy)"}</p>}
          {source === "sample" && <p className="text-center text-xs text-stone-500">Sample loaded. Edit the details and press Generate for your own.</p>}

          {copy && (
            <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
              <h2 className="font-display text-xl font-bold">Edit before publishing</h2>
              {area("Headline", "heroTitle")}
              {area("Subheadline", "heroSubtitle")}
              {area("About", "about")}
              {area("Call-to-action heading", "ctaHeading")}
              {area("Button text", "ctaButton")}
              <div>
                <p className={label}>Rewrite a section in the voice above</p>
                <div className="flex flex-wrap gap-2">
                  {SECTIONS.map((s) => (
                    <button key={s} disabled={!!busy} onClick={() => regenerate(s)} className="rounded-full border border-stone-300 px-3 py-1 text-xs font-medium capitalize hover:bg-stone-50 disabled:opacity-50">↻ {s}</button>
                  ))}
                </div>
              </div>
              <button onClick={publish} disabled={!!busy} className="w-full rounded-full bg-emerald-600 py-3 font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:opacity-60">Publish my website</button>
              {published && (
                <div className="rounded-xl bg-emerald-50 p-4 text-sm">
                  <p className="font-semibold text-emerald-900">You are live! 🎉</p>
                  <p className="mt-1">Your site: <a className="font-semibold underline" href={published.url} target="_blank">{published.url}</a></p>
                  <p className="mt-1">Private dashboard (save it): <a className="underline" href={published.dashboard} target="_blank">open</a></p>
                </div>
              )}
            </section>
          )}
        </aside>

        <section className="flex flex-col p-4 lg:h-[calc(100vh-57px)]">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium text-stone-500">Live preview</p>
            <div className="flex rounded-full bg-white p-1 text-xs font-medium shadow-sm">
              {(["desktop", "mobile"] as const).map((d) => (
                <button key={d} onClick={() => setDevice(d)} className={`rounded-full px-3.5 py-1.5 capitalize ${device === d ? "bg-stone-900 text-white" : "text-stone-500"}`}>{d}</button>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <BrowserFrame url={`sitespark.app/s/${previewSlug}`} className={`mx-auto transition-all ${device === "mobile" ? "max-w-[390px]" : "max-w-full"}`}>
              {copy && parsed.success ? (
                <div className="max-h-[calc(100vh-160px)] overflow-auto">
                  <SiteView business={parsed.data} copy={copy} theme={theme} />
                </div>
              ) : (
                <div className="flex h-[60vh] flex-col items-center justify-center gap-3 p-10 text-center">
                  <span className="text-5xl">🪄</span>
                  <p className="font-display text-2xl font-bold">Your website appears here</p>
                  <p className="max-w-xs text-sm text-stone-500">Fill in your details and press Generate, or load a sample from the top-right of the form to see how it looks.</p>
                </div>
              )}
            </BrowserFrame>
          </div>
        </section>
      </main>
    </div>
  );
}

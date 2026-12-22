import Link from "next/link";
import { samples } from "@/content/sample";
import { ScaledPreview } from "@/components/ScaledPreview";
import { BrowserFrame } from "@/components/BrowserFrame";

const steps = [
  { n: "01", title: "Tell us about your business", text: "Name, services, hours, contact details and a few photos. About two minutes." },
  { n: "02", title: "AI writes and designs it", text: "Headlines, about text, services and FAQs in the voice you choose, on a template you like." },
  { n: "03", title: "Edit, publish, go live", text: "Tweak any line, rewrite a section in a new tone, then publish to a live link in one click." },
];

const features = [
  ["Writes like a human", "Copy in four tones, rewritten section by section whenever you like."],
  ["Beautiful on every screen", "Four hand-built templates, all mobile-first and fast."],
  ["Found on Google", "Meta tags, sitemap and local-business markup built in."],
  ["Leads that reach you", "A contact form that emails you, with spam protection."],
  ["Maps and photos", "Embedded map and a photo gallery from your own pictures."],
  ["Know what works", "Page views and enquiries counted for every site."],
  ["One-click deploy", "Its own standalone live site, hosted for free."],
  ["Yours to edit", "Change the text any time, no designer, no code."],
];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="font-display text-2xl font-bold">Site<span className="text-orange-600">Spark</span></span>
        <div className="flex items-center gap-6 text-sm font-medium">
          <a href="#how" className="hidden text-stone-600 hover:text-stone-900 sm:inline">How it works</a>
          <a href="#templates" className="hidden text-stone-600 hover:text-stone-900 sm:inline">Templates</a>
          <Link href="/case-studies" className="hidden text-stone-600 hover:text-stone-900 sm:inline">Case studies</Link>
          <Link href="/create" className="rounded-full bg-stone-900 px-5 py-2.5 text-white transition hover:bg-stone-700">Build my site</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative mx-auto max-w-6xl px-6 pb-24 pt-10 sm:pt-16">
        <div aria-hidden className="absolute -left-24 top-0 -z-10 h-96 w-96 rounded-full bg-orange-300/40 blur-3xl" />
        <div aria-hidden className="absolute -right-24 top-32 -z-10 h-96 w-96 rounded-full bg-fuchsia-300/30 blur-3xl" />
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-sm font-medium text-orange-800">
              <span className="h-2 w-2 rounded-full bg-orange-500" /> Built for local businesses
            </span>
            <h1 className="font-display mt-6 text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
              A beautiful website for your business, <span className="italic text-orange-600">in minutes.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-stone-600">
              Answer a few questions. Get professionally written text, a stunning mobile-friendly design, a contact form that works and a live link to share.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/create" className="rounded-full bg-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-orange-600/30 transition hover:-translate-y-0.5 hover:bg-orange-700">
                Build my website free
              </Link>
              <a href="#templates" className="rounded-full border border-stone-300 px-8 py-4 text-lg font-semibold transition hover:bg-white">See examples</a>
            </div>
            <p className="mt-5 text-sm text-stone-500">No design skills. No code. Typically ready in under 10 minutes.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[520px]">
            <div style={{ "--r": "3deg" } as React.CSSProperties} className="animate-float">
              <BrowserFrame url="maple-street-bakery.vercel.app">
                <ScaledPreview sample={samples[0]} scale={0.43} height={760} />
              </BrowserFrame>
            </div>
            <div style={{ "--r": "-4deg" } as React.CSSProperties} className="animate-float absolute -bottom-8 -left-6 w-56 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl [animation-delay:1.5s]">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Your input</p>
              <p className="mt-2 text-sm font-semibold">Maple Street Bakery</p>
              <p className="text-xs text-stone-500">Leeds · 3 services</p>
              <div className="mt-3 h-1.5 w-full rounded-full bg-stone-100"><div className="h-1.5 w-4/5 rounded-full bg-orange-500" /></div>
            </div>
            <div style={{ "--r": "5deg" } as React.CSSProperties} className="animate-float absolute -right-4 top-10 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-xl [animation-delay:3s]">
              <p className="text-xs text-stone-500">New enquiry</p>
              <p className="text-sm font-semibold">Can I order a cake? 🎂</p>
            </div>
          </div>
        </div>
      </section>

      {/* TYPES STRIP */}
      <section className="border-y border-stone-200 bg-white py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-2 px-6 text-sm font-medium uppercase tracking-widest text-stone-400">
          {["Cafes", "Barbers", "Salons", "Bakeries", "Gyms", "Plumbers", "Dentists", "Shops"].map((t) => <span key={t}>{t}</span>)}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="font-display text-4xl font-bold sm:text-5xl">From idea to live site in three steps</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-3xl border border-stone-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl">
              <span className="font-display text-5xl font-bold text-orange-500/30">{s.n}</span>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-stone-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TEMPLATES */}
      <section id="templates" className="bg-stone-900 py-24 text-stone-100">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-4xl font-bold sm:text-5xl">Pick a look that fits</h2>
          <p className="mt-4 max-w-xl text-stone-400">Four templates, generated from real examples. Every one is mobile-friendly and ready for search engines.</p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {samples.map((s) => (
              <div key={s.label} className="group relative">
                {/* Overlay link instead of wrapping: the preview contains its own links, and <a> inside <a> is invalid HTML. */}
                <Link href={`/create?sample=${encodeURIComponent(s.label)}`} aria-label={`Try the ${s.label} template`} className="absolute inset-0 z-10" />
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-white transition group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:shadow-orange-500/20">
                  <ScaledPreview sample={s} scale={0.24} height={900} />
                </div>
                <p className="mt-3 font-semibold">{s.label}</p>
                <p className="text-sm capitalize text-stone-400">{s.theme} template · Try it →</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="font-display text-4xl font-bold sm:text-5xl">Everything a local business needs</h2>
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(([t, d]) => (
            <div key={t}>
              <div className="mb-3 h-1 w-10 rounded-full bg-orange-500" />
              <h3 className="font-bold">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-orange-600 via-rose-600 to-fuchsia-700 px-8 py-16 text-center text-white">
          <h2 className="font-display text-4xl font-bold sm:text-5xl">Your customers are searching. Be there.</h2>
          <p className="mx-auto mt-4 max-w-md text-white/85">Build your website now. It takes less time than making a coffee.</p>
          <Link href="/create" className="mt-8 inline-block rounded-full bg-white px-8 py-4 text-lg font-semibold text-stone-900 transition hover:-translate-y-0.5 hover:shadow-xl">Start building</Link>
        </div>
      </section>

      <footer className="border-t border-stone-200 py-8 text-center text-sm text-stone-500">
        SiteSpark · A portfolio project · <Link href="/case-studies" className="underline">Case studies</Link>
      </footer>
    </main>
  );
}

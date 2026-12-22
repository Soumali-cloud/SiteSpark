import type { BusinessInput, Placement, SiteCopy, Theme } from "@/lib/schema";
import { faqJsonLd, localBusinessJsonLd } from "@/lib/seo";
import { ContactForm } from "@/components/ContactForm";
import { mapEmbedUrl, mapLink } from "@/lib/maps";

// One component, many looks: a theme is just a set of Tailwind classes.
// Adding template #5 later = adding one entry here, not a new component.
type Look = {
  page: string; nav: string; hero: string; heroSub: string; button: string; ghost: string;
  card: string; accent: string; chip: string; band: string; muted: string; num: string;
};

const themes: Record<Theme, Look> = {
  classic: {
    page: "bg-white text-slate-800", nav: "bg-white/85 border-slate-200",
    hero: "bg-gradient-to-b from-emerald-50 to-white text-slate-900", heroSub: "text-slate-600",
    button: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/25",
    ghost: "border border-slate-300 text-slate-800 hover:bg-slate-50",
    card: "border border-slate-200 bg-white shadow-sm", accent: "text-emerald-700",
    chip: "bg-emerald-100 text-emerald-800", band: "bg-emerald-700 text-white", muted: "bg-slate-50",
    num: "bg-emerald-600 text-white",
  },
  bold: {
    page: "bg-zinc-950 text-zinc-100", nav: "bg-zinc-950/80 border-zinc-800",
    hero: "bg-gradient-to-br from-fuchsia-700 via-rose-600 to-orange-500 text-white", heroSub: "text-white/85",
    button: "bg-yellow-300 text-zinc-900 hover:bg-yellow-200 shadow-lg shadow-yellow-300/20",
    ghost: "border border-white/40 text-white hover:bg-white/10",
    card: "border border-zinc-800 bg-zinc-900", accent: "text-yellow-300",
    chip: "bg-white/15 text-white", band: "bg-gradient-to-r from-fuchsia-700 to-orange-500 text-white", muted: "bg-zinc-900/60",
    num: "bg-yellow-300 text-zinc-900",
  },
  warm: {
    page: "bg-amber-50 text-stone-800", nav: "bg-amber-50/85 border-amber-200",
    hero: "bg-gradient-to-b from-amber-200 to-amber-50 text-stone-900", heroSub: "text-stone-700",
    button: "bg-orange-700 text-white hover:bg-orange-800 shadow-lg shadow-orange-700/25",
    ghost: "border border-stone-400 text-stone-800 hover:bg-amber-100",
    card: "border border-amber-200 bg-white shadow-sm", accent: "text-orange-800",
    chip: "bg-orange-100 text-orange-900", band: "bg-stone-900 text-amber-50", muted: "bg-amber-100/60",
    num: "bg-orange-700 text-white",
  },
  minimal: {
    page: "bg-white text-neutral-900", nav: "bg-white/85 border-neutral-200",
    hero: "bg-white text-neutral-900", heroSub: "text-neutral-600",
    button: "bg-neutral-900 text-white hover:bg-neutral-700",
    ghost: "border border-neutral-300 text-neutral-900 hover:bg-neutral-50",
    card: "border border-neutral-200 bg-white", accent: "text-neutral-900",
    chip: "bg-neutral-100 text-neutral-700", band: "bg-neutral-900 text-white", muted: "bg-neutral-50",
    num: "bg-neutral-900 text-white",
  },
};

// `slug` is only passed on the published site, so the preview has no live contact form.
export function SiteView({ business, copy, theme, slug }: { business: BusinessInput; copy: SiteCopy; theme: Theme; slug?: string }) {
  const t = themes[theme];
  const imgs = business.images ?? [];
  const pick = (p: Placement) => imgs.filter((i) => i.placement === p).map((i) => i.url);
  const hero = pick("hero")[0];
  const aboutImg = pick("about")[0];
  const banners = pick("banner");
  const gallery = pick("gallery");
  const contactHref = business.phone ? `tel:${business.phone}` : business.email ? `mailto:${business.email}` : "#contact";
  const faq = copy.faq ?? [];
  const highlights = copy.highlights ?? [];
  const ld = [localBusinessJsonLd(business, copy.about), faqJsonLd(faq)].filter(Boolean);

  return (
    <div className={`${t.page} min-h-full`}>
      {ld.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}

      <nav className={`${t.nav} sticky top-0 z-20 border-b backdrop-blur`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <a href="#top" className="font-display flex items-center gap-2.5 text-lg font-bold">
            {business.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={business.logo} alt={`${business.name} logo`} className="h-9 w-auto max-w-[120px] object-contain" />
            )}
            {business.name}
          </a>
          <div className="flex items-center gap-5 text-sm">
            <a href="#services" className="hidden opacity-80 hover:opacity-100 sm:inline">Services</a>
            <a href="#about" className="hidden opacity-80 hover:opacity-100 sm:inline">About</a>
            <a href="#contact" className="hidden opacity-80 hover:opacity-100 sm:inline">Contact</a>
            <a href={contactHref} className={`${t.button} rounded-full px-4 py-2 text-sm font-semibold`}>{copy.ctaButton}</a>
          </div>
        </div>
      </nav>

      <header id="top" className={`${t.hero} relative overflow-hidden`}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-16 sm:py-24 md:grid-cols-[1.2fr_1fr]">
          <div>
            <span className={`${t.chip} inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest`}>
              {business.type} · {business.city}
            </span>
            <h1 className="font-display mt-5 text-4xl font-bold leading-[1.05] sm:text-6xl">{copy.heroTitle}</h1>
            <p className={`${t.heroSub} mt-5 max-w-xl text-lg leading-relaxed`}>{copy.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={contactHref} className={`${t.button} rounded-full px-7 py-3.5 font-semibold transition`}>{copy.ctaButton}</a>
              <a href="#services" className={`${t.ghost} rounded-full px-7 py-3.5 font-semibold transition`}>Our services</a>
            </div>
          </div>
          {hero ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={hero} alt={business.name} className="aspect-[4/5] w-full rounded-3xl object-cover shadow-2xl" />
          ) : (
            <div aria-hidden className="relative hidden aspect-square md:block">
              <div className="absolute inset-4 rotate-6 rounded-[2.5rem] bg-current opacity-[0.07]" />
              <div className="absolute inset-10 -rotate-3 rounded-[2.5rem] bg-current opacity-[0.1]" />
              <div className={`${t.card} font-display absolute inset-16 flex items-center justify-center rounded-[2rem] p-6 text-center text-2xl font-bold`}>
                {business.name}
              </div>
            </div>
          )}
        </div>
      </header>

      {highlights.length > 0 && (
        <section className="mx-auto grid max-w-5xl gap-4 px-5 py-12 sm:grid-cols-3">
          {highlights.map((h, i) => (
            <div key={h.title} className={`${t.card} rounded-2xl p-6`}>
              <span className={`${t.num} flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold`}>{i + 1}</span>
              <h3 className="mt-4 font-semibold">{h.title}</h3>
              <p className="mt-1 text-sm leading-relaxed opacity-75">{h.text}</p>
            </div>
          ))}
        </section>
      )}

      <section id="services" className="mx-auto max-w-5xl px-5 py-12">
        <h2 className={`${t.accent} font-display text-3xl font-bold`}>What we offer</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {copy.services.map((s) => (
            <div key={s.name} className={`${t.card} rounded-2xl p-6 transition hover:-translate-y-1`}>
              <h3 className="font-display text-lg font-bold">{s.name}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-75">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="mx-auto grid max-w-5xl grid-cols-2 gap-3 px-5 pb-12 sm:grid-cols-3">
          {gallery.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`${business.name} photo`} loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
          ))}
        </section>
      )}

      {banners.map((src) => (
        <section key={src} className="mx-auto max-w-5xl px-5 pb-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={`${business.name}`} loading="lazy" className="aspect-[21/9] w-full rounded-3xl object-cover shadow-xl" />
        </section>
      ))}

      <section id="about" className={`${t.muted} py-14`}>
        <div className="mx-auto grid max-w-5xl gap-8 px-5 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className={`${t.accent} font-display text-3xl font-bold`}>About us</h2>
            <p className="mt-4 text-lg leading-relaxed opacity-85">{copy.about}</p>
            {aboutImg && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={aboutImg} alt={`About ${business.name}`} loading="lazy" className="mt-6 aspect-[16/10] w-full rounded-2xl object-cover shadow-lg" />
            )}
          </div>
          {(business.hours || business.address) && (
            <div className={`${t.card} rounded-2xl p-6 text-sm`}>
              {business.hours && (<><p className="font-semibold">Opening hours</p><p className="mt-2 whitespace-pre-line opacity-80">{business.hours}</p></>)}
              {business.address && (<><p className="mt-5 font-semibold">Find us</p><p className="mt-2 opacity-80">{business.address}, {business.city}</p></>)}
            </div>
          )}
        </div>
      </section>

      {faq.length > 0 && (
        <section className="mx-auto max-w-3xl px-5 py-14">
          <h2 className={`${t.accent} font-display text-3xl font-bold`}>Good to know</h2>
          <div className="mt-6 space-y-3">
            {faq.map((f) => (
              <details key={f.q} className={`${t.card} group rounded-xl p-5`}>
                <summary className="cursor-pointer list-none font-semibold">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed opacity-80">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section id="contact" className={`${t.band} px-5 py-16 text-center`}>
        <h2 className="font-display text-3xl font-bold sm:text-4xl">{copy.ctaHeading}</h2>
        <div className="mt-4 space-y-1 text-sm opacity-90">
          {business.phone && <p>{business.phone}</p>}
          {business.email && <p>{business.email}</p>}
        </div>
        {slug ? <ContactForm slug={slug} buttonClass="bg-white text-slate-900 hover:bg-slate-100" /> : (
          <a href={contactHref} className="mt-6 inline-block rounded-full bg-white px-7 py-3.5 font-semibold text-slate-900">{copy.ctaButton}</a>
        )}
      </section>

      {business.address && (
        <section className="relative">
          <iframe title={`Map showing ${business.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full border-0" src={mapEmbedUrl(business)} />
          {/* Works even if the embed is blocked (ad blockers, privacy settings) */}
          <a href={mapLink(business)} target="_blank" rel="noopener" className={`${t.button} absolute bottom-4 left-4 rounded-full px-4 py-2 text-sm font-semibold`}>
            Open in Google Maps
          </a>
        </section>
      )}

      <footer className="px-5 py-8 text-center text-xs opacity-60">
        {business.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={business.logo} alt="" className="mx-auto mb-3 h-8 w-auto opacity-80" />
        )}
        © {business.name}, {business.city}. Website made with SiteSpark.
      </footer>
    </div>
  );
}

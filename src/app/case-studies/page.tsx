import { caseStudies } from "@/content/clients";
import { summarize } from "@/lib/summary";

export const metadata = { title: "Case studies | SiteSpark" };

export default function CaseStudies() {
  const sum = summarize(caseStudies);
  return (
    <main className="mx-auto max-w-3xl space-y-8 p-8">
      <h1 className="text-3xl font-bold">Real businesses, real websites</h1>
      {!sum ? (
        <p className="text-slate-500">Case studies will appear here once the first client sites are live.</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="rounded-xl border p-4"><p className="text-2xl font-bold">{sum.sites}</p><p className="text-sm text-slate-500">sites built</p></div>
            <div className="rounded-xl border p-4"><p className="text-2xl font-bold">{sum.avgBuildMinutes} min</p><p className="text-sm text-slate-500">average build time</p></div>
            <div className="rounded-xl border p-4"><p className="text-2xl font-bold">{sum.totalLeads}</p><p className="text-sm text-slate-500">leads reported</p></div>
          </div>
          {caseStudies.map((c) => (
            <article key={c.siteUrl} className="space-y-2 rounded-xl border p-5">
              <h2 className="text-xl font-semibold">{c.business} <span className="text-sm font-normal text-slate-500">({c.type}, {c.city})</span></h2>
              <p className="text-sm">Built in {c.buildMinutes} min{c.previousApproach ? ` (before: ${c.previousApproach})` : ""}. <a className="underline" href={c.siteUrl}>Visit site</a></p>
              {c.testimonial && <blockquote className="border-l-4 pl-3 italic">&ldquo;{c.testimonial.quote}&rdquo; <span className="not-italic text-sm">- {c.testimonial.author}{c.testimonial.role ? `, ${c.testimonial.role}` : ""}</span></blockquote>}
            </article>
          ))}
        </>
      )}
    </main>
  );
}

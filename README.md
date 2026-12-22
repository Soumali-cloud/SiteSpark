# SiteSpark: Local Business Website Generator

![CI](../../actions/workflows/ci.yml/badge.svg)

A business owner fills in one form and gets an AI-written, mobile-friendly, SEO-ready website with a
working contact form, analytics, and a one-click deploy to its own live URL.

**Live demo:** _add link_ · **Demo video (2 min):** _add link_ · **Real client sites:** see below

## The problem
Local businesses lose customers without a website, but agencies cost hundreds and take days.
SiteSpark cuts that to minutes and a few cents of AI cost.

## Features
- AI-written copy (Claude) with validated output and an offline fallback
- 4 templates, live preview, edit-before-publish, rewrite any section in a different tone
- Publish to `/s/<slug>` with meta tags, Open Graph, sitemap, robots, LocalBusiness JSON-LD
- Logo and images with a chosen placement (hero, about, banner, gallery), resized in the browser; stored in Supabase Storage when signed in, otherwise embedded in the site
- Google Maps embed (keyless iframe), contact form (honeypot + rate limit + email via Resend)
- Passwordless sign-in, "My sites", per-site analytics (views, leads, minutes-to-build)
- One-click deploy of a standalone copy to Vercel through its REST API

## Architecture
```mermaid
flowchart LR
  B[Browser: form + live preview] -->|validated JSON| G[/api/generate, /api/regenerate/]
  G --> C[Claude API] --> G
  G -->|no key or error| F[Fallback copy]
  B --> P[/api/sites publish/]
  P --> S[(SiteStore)]
  S --- SB[(Supabase: Postgres + Auth + Storage)]
  S --- M[(In-memory, dev/tests)]
  V[Visitor] --> W[/s/slug public page/]
  W --> S
  V -->|contact form| K[/api/contact/] --> S
  K --> R[Resend email]
  D[/api/sites/slug/deploy/] --> S
  D -->|HTML snapshot via REST API| VC[Vercel: standalone site]
  VC -->|form + view beacon| K
```

## Tech choices (full reasoning in [docs/DECISIONS.md](docs/DECISIONS.md))
Next.js (App Router) + TypeScript + Tailwind · Zod validation shared by client and server ·
Supabase (Postgres, Auth, Storage, RLS) behind a `SiteStore` interface · Claude API ·
Vercel REST API · Vitest + GitHub Actions CI.

## Run it
```powershell
npm install
copy .env.example .env.local   # everything is optional: without keys the app still runs
npm run dev                    # http://localhost:3000
npm test ; npm run lint ; npm run typecheck ; npm run build
```
Without keys: copy comes from the fallback, sites live in memory, email is logged, upload and deploy return 503.

## Setting up the services
1. **Supabase**: create a project, run `supabase/migrations/0001..0003` in the SQL editor, set `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY` (server only!), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   Authentication > URL configuration: add your site URL and `/my-sites` as redirects.
2. **AI copy** (pick ONE, a free one is fine): `GEMINI_API_KEY` (free, aistudio.google.com/apikey), `GROQ_API_KEY` (free, console.groq.com/keys) or `ANTHROPIC_API_KEY` (paid). Force one with `LLM_PROVIDER`; override models with `GEMINI_MODEL`, `GROQ_MODEL`, `ANTHROPIC_MODEL`.
3. **Resend**: `RESEND_API_KEY`, `EMAIL_FROM` (verify a domain to email anyone; the test sender only emails you).
4. **Google Maps (recommended for reliable maps)**: in Google Cloud Console create a project, enable billing
   (the Embed API itself is free), enable **Maps Embed API**, create an API key, restrict it to that API and to
   HTTP referrers: your app domain AND `*.vercel.app/*` (deployed client sites run there), then set
   `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`. Without it the map uses a keyless embed that usually works but is not guaranteed.
5. **Vercel**: deploy this app, set all env vars there, `NEXT_PUBLIC_SITE_URL=https://<your-app>.vercel.app`,
   and create `VERCEL_TOKEN`. Tip: if a deployed client site asks for a Vercel login, turn off
   "Deployment Protection" for those projects (Team settings).

## Testing
Unit tests for schemas, prompt parsing, permissions (`canEdit`), image type detection, rate limiting,
snapshot builder, and API routes called directly (publish -> view -> contact -> stats). CI runs lint,
typecheck, tests and build on every push.

## Real client sites
_Add after you build them. See [docs/CLIENT_KIT.md](docs/CLIENT_KIT.md); results live in `src/content/clients.ts`
and render on `/case-studies`._

| Business | Live site | Built in | Leads | Testimonial |
|---|---|---|---|---|
| _tbd_ | | | | |

## Known limitations and future improvements
- Deployed snapshots are static: edits require "Redeploy". Per-site custom domains are not automated yet.
- Rate limiting is per server instance (use Redis/Upstash for production).
- Section regeneration regenerates all copy and keeps one section (cheap to optimise with a per-section prompt).
- Plain `<img>`; move to `next/image` with a remote-patterns allowlist.
- Add Playwright browser tests, Lighthouse CI, multi-language copy, QR-code flyer, Google review-request link.

# 3-week plan (~10 h/week)

## Week 1: Foundation + first generated page  (DONE in this repo)
- Next.js + Tailwind + TypeScript, Vitest, GitHub Actions CI
- Zod schema shared by form and API
- `/create`: form, live preview, 2 themes, tone selector
- `/api/generate`: Claude copy with validated output + offline fallback
- JSON-LD LocalBusiness markup
- **Start talking to real businesses now** (see Week 3). Ask 5, expect 3 to say yes.

## Week 2: Product features  (DONE, including Supabase Auth + photo upload)
- Supabase: auth, `sites` table, image storage (photos), Row Level Security
- Save/load drafts, edit-before-publish (inline text editing)
- Regenerate ONE section in another tone
- Templates 3 and 4
- Public site route `/s/[slug]` with meta tags, sitemap.xml, robots.txt, Open Graph
- Google Maps embed; contact form -> email (Resend) with rate limiting + honeypot spam trap
- Analytics: `page_views` and `submissions` tables, dashboard page

## Week 3: Deploy + real-world proof + polish  (code DONE; clients, video and live deploy are on you)
- One-click deploy through the Vercel API (or subdomain routing as a cheaper first step)
- Build 2-3 real client sites; time each build; record leads
- Collect testimonials; add a "Case studies" page
- README with architecture diagram, 2-minute demo video, Playwright smoke test
- Extras if time: custom domain help, QR code for the shop window, Google Business Profile checklist,
  multi-language copy, dark/light preview toggle, accessibility audit (Lighthouse 90+)

## Extra feature ideas added
1. **Lighthouse/SEO score card** on each generated site (shows measurable quality)
2. **QR-code + printable flyer** generator for the business
3. **Review-request link** (Google reviews short URL) on the site
4. **AI fallback mode** (done): app works without an API key
5. **Time-to-site metric** stored per site, powering your "10 minutes vs 2 days" claim

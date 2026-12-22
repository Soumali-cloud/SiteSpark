# Design decisions (interview talking points)

| Decision | Why |
|---|---|
| Zod schema shared by client and server | One definition = no drift; never trust the browser, validate again on the server. |
| AI output validated with Zod, JSON extracted defensively | LLMs return malformed text sometimes; validation turns a random failure into a handled one. |
| Offline fallback copy | The product degrades gracefully; tests and demos run with no API key or cost. |
| Prompt in its own file | Prompts are code: easy to review, tweak and test. |
| Themes = Tailwind class maps on ONE component | New template = ~10 lines, not a new component; keeps SEO markup consistent. |
| Small, cheap model by default (env override) | Short marketing copy does not need a large model; cost per site stays in cents. |
| Preview is a client component, API is a route handler | Keeps API key on the server; the browser never sees it. |
| JSON-LD from a pure function | Easy to unit test; structured data is a real local-SEO win. |
| `legacy-peer-deps` in `.npmrc` | ESLint 10 vs plugin peer ranges conflict; documented trade-off until plugins catch up. |

## Week 2
| Decision | Why |
|---|---|
| `SiteStore` interface with Supabase + in-memory implementations | App runs and tests without any account; switching is one env check. Classic dependency inversion. |
| Service-role key on the server only; RLS enabled with no public policies | Browser can never read or write tables directly; all access goes through validated API routes. |
| "Edit key" (hashed) instead of full auth for now | Owners need no signup to try the product; we store only a SHA-256 hash. Supabase Auth is the next upgrade (listed as future work). |
| Regenerate one section by merging into existing copy | The owner's manual edits in other sections are never overwritten. |
| Honeypot + rate limit on contact form; lead saved before email is sent | Cheap spam defence; an email outage never loses a lead. |
| View counted by client beacon, 1 per visitor per minute | Bots and refresh-spam don't inflate the numbers. |
| Maps via keyless iframe embed | No API key or billing to manage. |
| Turned `cacheComponents` off | Pages here are dynamic by nature (database reads); the classic model is simpler to reason about. |
| Time-to-site recorded from first keystroke to publish | Gives a real, honest number for the "built in X minutes" portfolio claim. |

## Auth + photos
| Decision | Why |
|---|---|
| Passwordless magic-link sign-in (Supabase Auth) | No passwords to store or leak; fewer screens and less code to get wrong. |
| Browser sends the access token as a Bearer header; the server asks Supabase who it belongs to | Works with plain route handlers, no cookie/session middleware. Trade-off: SSR pages can't know the user, so owner pages are client-rendered. |
| Never trust a user id from the request body | Identity always comes from the verified token. |
| Edit key kept alongside accounts (`canEdit`) | Anonymous demo flow still works; the permission rule is one tested pure function. |
| Uploads go through our API (service role), not straight from the browser | We can check sign-in, size (3 MB), rate limit and the file's real type before anything is stored. |
| Magic-byte image check instead of trusting `Content-Type` | A script renamed `.jpg` is rejected. |
| Public bucket + per-user folders; photos stored as https URLs in the site JSON | Published sites are public anyway, so public reads are fine; writes stay server-only. |
| Plain `<img>` instead of `next/image` | Avoids per-host config for user-supplied storage URLs; lazy loading kept. Optimisation is a listed improvement. |

## Week 3
| Decision | Why |
|---|---|
| Deploy = snapshot of the rendered page + inlined CSS, pushed through Vercel's REST API | Each client gets an independent, fast, free-tier static site; no build step per client. Trade-off: static, so edits need a redeploy. |
| Small inline script instead of Next.js JS in the snapshot | Only two behaviours are needed (form + view beacon); far lighter than shipping React. |
| CORS open only on `/api/contact` and `/api/track` | Deployed sites live on other origins; those endpoints are public, validated and rate limited. |
| Slug escaped with `\u003c` inside the inline script | Prevents breaking out of the `<script>` tag (injection). Covered by a test. |
| Case studies driven by a typed data file, empty by default | The page can never show invented results; numbers are computed from real entries. |
| API routes tested by calling handlers directly | Fast integration tests with no server or browser. |

## Design + generation upgrade
| Decision | Why |
|---|---|
| Provider-agnostic LLM layer (Gemini, Groq, Anthropic) over plain `fetch` | A free key is enough to run the product; swapping models is one env var; no vendor lock-in. |
| Prompt has voice guide, industry angle, hard "never invent facts" rules | Better, safer copy for real clients. Fake awards/prices on a real business site would be harmful. |
| Copy now includes highlights and FAQ, with FAQPage JSON-LD | More useful pages and a real SEO feature (rich results). New fields are optional so old saved sites still load. |
| One retry before falling back | LLM JSON failures are usually transient. |
| Landing page previews are the real `SiteView` scaled with CSS | The marketing page can never drift from the actual product. |
| Overlay link instead of wrapping previews in `<a>` | The preview contains links; nested anchors are invalid HTML and caused a hydration error (found in the browser, fixed). |

## Logo and images
| Decision | Why |
|---|---|
| Each image has a `placement` (hero, about, banner, gallery) | Owners control layout without a page builder; the template stays simple and consistent. |
| Resize in the browser (1600px photos, 480px PNG logos) before storing | Phone photos are huge; small images mean faster sites and cheaper storage. |
| Signed in: upload to Storage. Not signed in: embed as a data URL | The feature works with zero setup; cloud storage is an upgrade, not a requirement. |
| Schema accepts only https links or jpeg/png/webp data URLs (size-capped); SVG rejected | SVG can carry scripts; strict validation keeps user content safe. |
| Open Graph and JSON-LD use only https images | Social/Google crawlers cannot use inline data URLs. |

## Maps
| Decision | Why |
|---|---|
| Official Maps Embed API when a key is set, keyless embed otherwise | Reliable and supported in production; still works in demos with no setup. |
| "Open in Google Maps" button always shown | Guaranteed fallback if the iframe is blocked or the address pins imperfectly. |
| Key is `NEXT_PUBLIC_` and restricted by referrer, not hidden | Embed keys must reach the browser; restriction (not secrecy) is what protects them. |
| Free address check (OpenStreetMap Nominatim) feeds exact coordinates into the Google-style keyless map | The map shows the same look as Google and pins the exact verified spot, with no key or card. The form also tells the user what address was found, so typos are caught before publishing. |
| Nominatim called from our server with cache, rate limit and on-blur only | Follows their usage policy (no search-as-you-type, identifying User-Agent, about 1 request/second). |

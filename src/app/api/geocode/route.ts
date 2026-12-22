import { rateLimit } from "@/lib/rateLimit";

// Free address -> coordinates lookup using OpenStreetMap's Nominatim service.
// Their usage policy asks for: an identifying User-Agent, max ~1 request/second, caching,
// and no search-as-you-type. We debounce on the client, cache here and rate limit per visitor.
const cache = new Map<string, { found: boolean; lat?: number; lng?: number; label?: string }>();

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 5 || q.length > 200) return Response.json({ found: false }, { status: 400 });

  const hit = cache.get(q.toLowerCase());
  if (hit) return Response.json(hit);

  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`geo:${ip}`, 20, 10 * 60_000)) return Response.json({ found: false, error: "Too many lookups" }, { status: 429 });

  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`, {
      headers: { "User-Agent": "SiteSpark/1.0 (portfolio project)", "Accept-Language": "en" },
    });
    if (!res.ok) throw new Error(String(res.status));
    const [first] = (await res.json()) as { lat: string; lon: string; display_name: string }[];
    const out = first ? { found: true, lat: Number(first.lat), lng: Number(first.lon), label: first.display_name } : { found: false };
    cache.set(q.toLowerCase(), out);
    return Response.json(out);
  } catch {
    return Response.json({ found: false, error: "Lookup unavailable" }, { status: 502 });
  }
}

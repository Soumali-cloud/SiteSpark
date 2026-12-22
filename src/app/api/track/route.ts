import { corsJson, corsPreflight } from "@/lib/cors";
import { z } from "zod";
import { getStore } from "@/lib/store";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const parsed = z.object({ slug: z.string().min(1).max(80) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return corsJson({ ok: false }, { status: 400 });
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  // One counted view per visitor per site per minute: keeps refresh-spam out of the numbers.
  if (rateLimit(`view:${parsed.data.slug}:${ip}`, 1, 60_000)) await getStore().recordView(parsed.data.slug);
  return corsJson({ ok: true });
}

export const OPTIONS = corsPreflight;

import { z } from "zod";
import { businessSchema, copySchema, THEMES, TONES } from "@/lib/schema";
import { getStore } from "@/lib/store";
import { hashKey, newEditKey, slugify } from "@/lib/keys";
import { rateLimit } from "@/lib/rateLimit";
import { getUser } from "@/lib/auth";

const bodySchema = z.object({
  business: businessSchema,
  copy: copySchema,
  theme: z.enum(THEMES),
  tone: z.enum(TONES),
  buildSeconds: z.number().int().min(0).max(86400).nullable().default(null),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`publish:${ip}`, 10, 60 * 60 * 1000)) return Response.json({ error: "Too many sites, try later" }, { status: 429 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: z.flattenError(parsed.error) }, { status: 400 });

  const slug = slugify(parsed.data.business.name);
  const editKey = newEditKey();
  const user = await getUser(req);
  await getStore().create({ ...parsed.data, ownerId: user?.id ?? null, slug, editKeyHash: hashKey(editKey), createdAt: new Date().toISOString() });
  return Response.json({ slug, editKey, url: `/s/${slug}`, dashboard: `/dashboard/${slug}?key=${editKey}` });
}

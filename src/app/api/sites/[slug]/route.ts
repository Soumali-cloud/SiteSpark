import { z } from "zod";
import { copySchema } from "@/lib/schema";
import { getStore } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { canEdit } from "@/lib/access";

const bodySchema = z.object({ editKey: z.string().optional(), copy: copySchema });

// Update copy of a published site: allowed for the signed-in owner OR the holder of the edit key.
export async function PUT(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid body" }, { status: 400 });
  const site = await getStore().getBySlug(slug);
  const user = await getUser(req);
  if (!site || !canEdit(site, { userId: user?.id, key: parsed.data.editKey })) return Response.json({ error: "Not allowed" }, { status: 403 });
  await getStore().updateCopy(slug, parsed.data.copy);
  return Response.json({ ok: true });
}

// Stats for the dashboard: GET /api/sites/<slug>?key=<editKey>  (or signed in as the owner)
export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const key = new URL(req.url).searchParams.get("key");
  const site = await getStore().getBySlug(slug);
  const user = await getUser(req);
  if (!site || !canEdit(site, { userId: user?.id, key })) return Response.json({ error: "Not allowed" }, { status: 403 });
  return Response.json({ name: site.business.name, buildSeconds: site.buildSeconds, deployedUrl: site.deployedUrl ?? null, ...(await getStore().stats(slug)) });
}

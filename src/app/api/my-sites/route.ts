import { getUser } from "@/lib/auth";
import { getStore } from "@/lib/store";

export async function GET(req: Request) {
  const user = await getUser(req);
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const sites = await getStore().listByOwner(user.id);
  const withStats = await Promise.all(
    sites.map(async (s) => ({ slug: s.slug, name: s.business.name, createdAt: s.createdAt, ...(await getStore().stats(s.slug)) })),
  );
  return Response.json({ email: user.email, sites: withStats });
}

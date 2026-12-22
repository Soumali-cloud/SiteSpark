import { getStore } from "@/lib/store";
import { getUser } from "@/lib/auth";
import { canEdit } from "@/lib/access";
import { buildSnapshot, extractStylesheetHrefs } from "@/lib/snapshot";
import { deployStatic, projectName } from "@/lib/vercel";
import { rateLimit } from "@/lib/rateLimit";

// One-click deploy: snapshot the published page and push it to its own Vercel deployment.
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const token = process.env.VERCEL_TOKEN;
  const apiBase = process.env.NEXT_PUBLIC_SITE_URL;
  if (!token || !apiBase) return Response.json({ error: "Deploy is not configured (VERCEL_TOKEN, NEXT_PUBLIC_SITE_URL)" }, { status: 503 });

  const key = new URL(req.url).searchParams.get("key");
  const site = await getStore().getBySlug(slug);
  const user = await getUser(req);
  if (!site || !canEdit(site, { userId: user?.id, key })) return Response.json({ error: "Not allowed" }, { status: 403 });
  if (!rateLimit(`deploy:${slug}`, 5, 60 * 60_000)) return Response.json({ error: "Too many deploys, try later" }, { status: 429 });

  try {
    const page = await fetch(`${apiBase}/s/${slug}`);
    if (!page.ok) throw new Error("Could not render site");
    const html = await page.text();
    const css = (await Promise.all(extractStylesheetHrefs(html).map(async (h) => (await fetch(new URL(h, apiBase))).text()))).join("\n");

    const files = [
      { file: "index.html", data: buildSnapshot({ html, css, apiBase, slug }) },
      { file: "robots.txt", data: "User-agent: *\nAllow: /\n" },
    ];
    const url = await deployStatic({ name: projectName(slug), files, token, teamId: process.env.VERCEL_TEAM_ID });
    await getStore().setDeployedUrl(slug, url);
    return Response.json({ url });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Deploy failed" }, { status: 502 });
  }
}

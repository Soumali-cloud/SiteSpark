import type { MetadataRoute } from "next";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const slugs = await getStore().listSlugs();
  return [{ url: base }, ...slugs.map((s) => ({ url: `${base}/s/${s}` }))];
}

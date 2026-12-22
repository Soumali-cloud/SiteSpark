import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { publicImage } from "@/lib/seo";
import { getStore } from "@/lib/store";
import { SiteView } from "@/components/templates/SiteView";
import { Tracker } from "@/components/Tracker";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getStore().getBySlug((await params).slug);
  if (!site) return {};
  const title = `${site.business.name} | ${site.business.city}`;
  return {
    title,
    description: site.copy.heroSubtitle,
    openGraph: { title, description: site.copy.heroSubtitle, type: "website", images: publicImage(site.business) ? [publicImage(site.business)!] : [] },
  };
}

export default async function PublicSite({ params }: Props) {
  const { slug } = await params;
  const site = await getStore().getBySlug(slug);
  if (!site) notFound();
  return (
    <>
      <SiteView business={site.business} copy={site.copy} theme={site.theme} slug={slug} />
      <Tracker slug={slug} />
    </>
  );
}

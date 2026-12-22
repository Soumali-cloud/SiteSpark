import CreateClient from "./CreateClient";

export const metadata = { title: "Create your website | SiteSpark" };

export default async function Page({ searchParams }: { searchParams: Promise<{ sample?: string }> }) {
  return <CreateClient initialSample={(await searchParams).sample} />;
}

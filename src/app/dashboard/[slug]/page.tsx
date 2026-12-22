import DashboardClient from "./DashboardClient";

export const metadata = { title: "Site dashboard", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <DashboardClient slug={(await params).slug} />;
}

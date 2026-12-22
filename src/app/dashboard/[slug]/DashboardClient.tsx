"use client";
import { useEffect, useState } from "react";
import { authHeader } from "@/lib/supabaseBrowser";

type Stats = { deployedUrl: string | null; name: string; views: number; submissions: number; buildSeconds: number | null };

export default function DashboardClient({ slug }: { slug: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [deploying, setDeploying] = useState(false);

  useEffect(() => {
    const key = new URLSearchParams(window.location.search).get("key") ?? "";
    authHeader()
      .then((headers) => fetch(`/api/sites/${slug}?key=${encodeURIComponent(key)}`, { headers }))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setStats)
      .catch(() => setError("Wrong or missing dashboard key."));
  }, [slug]);

  async function deploy() {
    setDeploying(true);
    const key = new URLSearchParams(window.location.search).get("key") ?? "";
    const res = await fetch(`/api/sites/${slug}/deploy?key=${encodeURIComponent(key)}`, { method: "POST", headers: await authHeader() });
    const body = await res.json().catch(() => ({}));
    setDeploying(false);
    if (res.ok) setStats((s) => s && { ...s, deployedUrl: body.url });
    else setError(body.error ?? "Deploy failed");
  }

  if (error) return <p className="p-10 text-red-600">{error}</p>;
  if (!stats) return <p className="p-10">Loading…</p>;
  const tile = (label: string, value: string | number) => (
    <div className="rounded-xl border border-slate-200 p-6"><p className="text-3xl font-bold">{value}</p><p className="text-sm text-slate-500">{label}</p></div>
  );
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-bold">{stats.name}</h1>
      <p className="mb-6 text-sm text-slate-500">Your site: <a className="underline" href={`/s/${slug}`}>/s/{slug}</a></p>
      <div className="mb-6 rounded-xl border border-slate-200 p-4">
        {stats.deployedUrl ? (
          <p className="text-sm">Live standalone site: <a className="font-semibold underline" href={stats.deployedUrl}>{stats.deployedUrl}</a></p>
        ) : null}
        <button onClick={deploy} disabled={deploying} className="mt-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {deploying ? "Deploying…" : stats.deployedUrl ? "Redeploy to Vercel" : "Deploy to Vercel"}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {tile("Page views", stats.views)}
        {tile("Contact messages", stats.submissions)}
        {tile("Minutes to build", stats.buildSeconds != null ? (stats.buildSeconds / 60).toFixed(1) : "-")}
      </div>
    </main>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { authHeader, getBrowserClient } from "@/lib/supabaseBrowser";

type Row = { slug: string; name: string; views: number; submissions: number };

export default function MySites() {
  const [data, setData] = useState<{ email?: string; sites: Row[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const sb = getBrowserClient();
    // onAuthStateChange fires once the magic-link tokens in the URL have been processed.
    const { data: sub } = sb?.auth.onAuthStateChange(async (_e, session) => {
      if (!session) return;
      const res = await fetch("/api/my-sites", { headers: await authHeader() });
      if (res.ok) setData(await res.json());
      else setError("Could not load your sites.");
    }) ?? { data: null };
    sb?.auth.getSession().then(({ data }) => !data.session && setError("Please sign in first."));
    return () => sub?.subscription.unsubscribe();
  }, []);

  if (error) return <main className="p-10">{error} <Link className="underline" href="/login">Sign in</Link></main>;
  if (!data) return <main className="p-10">Loading…</main>;
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My sites</h1>
        <Link href="/create" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">New site</Link>
      </div>
      <p className="text-sm text-slate-500">Signed in as {data.email}</p>
      {data.sites.length === 0 && <p>No sites yet.</p>}
      {data.sites.map((s) => (
        <div key={s.slug} className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
          <div><p className="font-semibold">{s.name}</p><p className="text-xs text-slate-500">{s.views} views · {s.submissions} messages</p></div>
          <div className="flex gap-3 text-sm"><Link className="underline" href={`/s/${s.slug}`}>View</Link><Link className="underline" href={`/dashboard/${s.slug}`}>Stats</Link></div>
        </div>
      ))}
    </main>
  );
}

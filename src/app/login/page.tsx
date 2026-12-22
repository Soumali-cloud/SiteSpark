"use client";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabaseBrowser";

// Passwordless "magic link": nothing to leak, nothing to forget, and less code to get wrong.
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  const sb = getBrowserClient();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await sb!.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/my-sites` } });
    setState(error ? "error" : "sent");
  }

  if (!sb) return <main className="p-10">Sign-in is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.</main>;
  return (
    <main className="mx-auto max-w-sm space-y-4 p-10">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {state === "sent" ? (
        <p>Check your inbox for a sign-in link.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <button className="w-full rounded-lg bg-slate-900 py-2 font-semibold text-white">Email me a link</button>
          {state === "error" && <p className="text-sm text-red-600">Could not send the link. Try again.</p>}
        </form>
      )}
    </main>
  );
}

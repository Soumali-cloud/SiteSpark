"use client";
import { useState } from "react";

export function ContactForm({ slug, buttonClass }: { slug: string; buttonClass: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, ...Object.fromEntries(fd) }),
    });
    setState(res.ok ? "sent" : "error");
  }

  if (state === "sent") return <p className="mt-4 font-semibold">Thanks! We will get back to you soon.</p>;
  const cls = "w-full rounded-lg border border-black/20 bg-white/90 px-3 py-2 text-sm text-slate-900";
  return (
    <form id="contact-form" onSubmit={submit} className="mx-auto mt-6 max-w-md space-y-3 text-left">
      <input name="name" required placeholder="Your name" className={cls} />
      <input name="email" type="email" required placeholder="Your email" className={cls} />
      <textarea name="message" required minLength={5} rows={4} placeholder="How can we help?" className={cls} />
      {/* Honeypot: hidden from humans, bots fill it in */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button disabled={state === "sending"} className={`${buttonClass} w-full rounded-full px-6 py-3 font-semibold`}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      {state === "error" && <p className="text-sm text-red-500">Could not send. Please try again.</p>}
    </form>
  );
}

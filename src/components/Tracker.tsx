"use client";
import { useEffect } from "react";

// Counts one page view when the page loads in a real browser (bots rarely run JS).
export function Tracker({ slug }: { slug: string }) {
  useEffect(() => {
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }), keepalive: true });
  }, [slug]);
  return null;
}

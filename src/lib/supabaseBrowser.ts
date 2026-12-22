"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Browser client uses the public ANON key (safe to expose; RLS protects data).
let client: SupabaseClient | null | undefined;

export function getBrowserClient(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && key ? createClient(url, key) : null;
  return client;
}

export async function authHeader(): Promise<Record<string, string>> {
  const sb = getBrowserClient();
  const token = (await sb?.auth.getSession())?.data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

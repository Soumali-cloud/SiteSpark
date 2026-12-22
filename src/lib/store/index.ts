import { MemoryStore } from "./memory";
import { SupabaseStore } from "./supabase";
import type { SiteStore } from "./types";

// Keep one instance across hot reloads in dev.
const g = globalThis as unknown as { __store?: SiteStore };

export function getStore(): SiteStore {
  if (!g.__store) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    g.__store = url && key ? new SupabaseStore(url, key) : new MemoryStore();
  }
  return g.__store;
}

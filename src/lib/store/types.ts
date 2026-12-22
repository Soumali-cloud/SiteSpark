import type { BusinessInput, SiteCopy, Theme, Tone } from "../schema";

export type StoredSite = {
  slug: string;
  ownerId: string | null; // Supabase user id, null for anonymous (edit-key) sites
  editKeyHash: string;
  business: BusinessInput;
  copy: SiteCopy;
  theme: Theme;
  tone: Tone;
  buildSeconds: number | null;
  createdAt: string;
  deployedUrl?: string | null; // standalone copy on Vercel, once deployed
};

export type Stats = { views: number; submissions: number };

// The rest of the app only knows this interface, so storage can be swapped
// (Supabase in production, memory in tests/dev) without touching other code.
export interface SiteStore {
  create(site: StoredSite): Promise<void>;
  getBySlug(slug: string): Promise<StoredSite | null>;
  updateCopy(slug: string, copy: SiteCopy): Promise<void>;
  setDeployedUrl(slug: string, url: string): Promise<void>;
  listSlugs(): Promise<string[]>;
  listByOwner(ownerId: string): Promise<StoredSite[]>;
  recordView(slug: string): Promise<void>;
  addSubmission(slug: string, s: { name: string; email: string; message: string }): Promise<void>;
  stats(slug: string): Promise<Stats>;
}

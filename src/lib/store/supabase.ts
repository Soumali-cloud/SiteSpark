import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SiteStore, StoredSite } from "./types";

// Server-only: uses the service-role key, which bypasses Row Level Security.
// RLS is still ON with no public policies, so the browser can never read these tables directly.
export class SupabaseStore implements SiteStore {
  private db: SupabaseClient;
  constructor(url: string, serviceKey: string) {
    this.db = createClient(url, serviceKey, { auth: { persistSession: false } });
  }

  private async idFor(slug: string): Promise<string | null> {
    const { data } = await this.db.from("sites").select("id").eq("slug", slug).maybeSingle();
    return data?.id ?? null;
  }

  async create(s: StoredSite) {
    const { error } = await this.db.from("sites").insert({
      slug: s.slug, owner_id: s.ownerId, edit_key_hash: s.editKeyHash, business: s.business, copy: s.copy,
      theme: s.theme, tone: s.tone, build_seconds: s.buildSeconds,
    });
    if (error) throw error;
  }

  async getBySlug(slug: string): Promise<StoredSite | null> {
    const { data, error } = await this.db.from("sites").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.toSite(data);
  }

  // Database row (snake_case) -> app object (camelCase)
  private toSite(data: Record<string, any>): StoredSite { // eslint-disable-line @typescript-eslint/no-explicit-any
    return {
      slug: data.slug, ownerId: data.owner_id ?? null, editKeyHash: data.edit_key_hash, business: data.business,
      copy: data.copy, theme: data.theme, tone: data.tone, buildSeconds: data.build_seconds, createdAt: data.created_at, deployedUrl: data.deployed_url ?? null,
    };
  }

  async listByOwner(ownerId: string) {
    const { data, error } = await this.db.from("sites").select("*").eq("owner_id", ownerId).order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((d) => this.toSite(d));
  }

  async updateCopy(slug: string, copy: StoredSite["copy"]) {
    const { error } = await this.db.from("sites").update({ copy }).eq("slug", slug);
    if (error) throw error;
  }

  async setDeployedUrl(slug: string, url: string) {
    const { error } = await this.db.from("sites").update({ deployed_url: url }).eq("slug", slug);
    if (error) throw error;
  }

  async listSlugs() {
    const { data, error } = await this.db.from("sites").select("slug");
    if (error) throw error;
    return (data ?? []).map((r) => r.slug as string);
  }

  async recordView(slug: string) {
    const id = await this.idFor(slug);
    if (id) await this.db.from("events").insert({ site_id: id, type: "view" });
  }

  async addSubmission(slug: string, s: { name: string; email: string; message: string }) {
    const id = await this.idFor(slug);
    if (!id) return;
    await this.db.from("submissions").insert({ site_id: id, ...s });
    await this.db.from("events").insert({ site_id: id, type: "submission" });
  }

  async stats(slug: string) {
    const id = await this.idFor(slug);
    if (!id) return { views: 0, submissions: 0 };
    const count = async (type: string) =>
      (await this.db.from("events").select("*", { count: "exact", head: true }).eq("site_id", id).eq("type", type)).count ?? 0;
    return { views: await count("view"), submissions: await count("submission") };
  }
}

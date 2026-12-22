import type { SiteStore, StoredSite, Stats } from "./types";

export class MemoryStore implements SiteStore {
  private sites = new Map<string, StoredSite>();
  private counts = new Map<string, Stats>();

  async create(site: StoredSite) {
    this.sites.set(site.slug, site);
    this.counts.set(site.slug, { views: 0, submissions: 0 });
  }
  async getBySlug(slug: string) {
    return this.sites.get(slug) ?? null;
  }
  async updateCopy(slug: string, copy: StoredSite["copy"]) {
    const s = this.sites.get(slug);
    if (s) s.copy = copy;
  }
  async setDeployedUrl(slug: string, url: string) {
    const s = this.sites.get(slug);
    if (s) s.deployedUrl = url;
  }
  async listSlugs() {
    return [...this.sites.keys()];
  }
  async listByOwner(ownerId: string) {
    return [...this.sites.values()].filter((s) => s.ownerId === ownerId);
  }
  async recordView(slug: string) {
    const c = this.counts.get(slug);
    if (c) c.views++;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async addSubmission(slug: string, _s?: { name: string; email: string; message: string }) {
    const c = this.counts.get(slug);
    if (c) c.submissions++;
  }
  async stats(slug: string) {
    return this.counts.get(slug) ?? { views: 0, submissions: 0 };
  }
}

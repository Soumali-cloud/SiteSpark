import type { SiteCopy } from "../schema";

export const SECTIONS = ["hero", "about", "services", "cta"] as const;
export type Section = (typeof SECTIONS)[number];

const keys: Record<Section, (keyof SiteCopy)[]> = {
  hero: ["heroTitle", "heroSubtitle"],
  about: ["about"],
  services: ["services"],
  cta: ["ctaHeading", "ctaButton"],
};

// Take only one section from freshly generated copy and keep the rest as the user edited it.
export function mergeSection(current: SiteCopy, fresh: SiteCopy, section: Section): SiteCopy {
  const next: Record<string, unknown> = { ...current };
  for (const k of keys[section]) next[k] = fresh[k];
  return next as SiteCopy;
}

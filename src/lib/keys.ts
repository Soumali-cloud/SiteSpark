import { createHash, randomBytes } from "node:crypto";

// The owner's "edit key" is a random secret shown once. We only store its hash,
// so a database leak does not let anyone edit a site. (Real auth comes later.)
export const newEditKey = () => randomBytes(18).toString("base64url");
export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

export function slugify(name: string): string {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return `${base || "site"}-${randomBytes(2).toString("hex")}`;
}

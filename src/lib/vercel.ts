// Deploys a set of static files to Vercel with the REST API (no CLI, no git needed).
export type DeployFile = { file: string; data: string };

export async function deployStatic(opts: { name: string; files: DeployFile[]; token: string; teamId?: string }): Promise<string> {
  const qs = opts.teamId ? `?teamId=${encodeURIComponent(opts.teamId)}` : "";
  const res = await fetch(`https://api.vercel.com/v13/deployments${qs}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${opts.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: opts.name,
      target: "production",
      files: opts.files.map((f) => ({ ...f, encoding: "utf-8" })),
      projectSettings: { framework: null }, // plain static files, no build step
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Vercel error ${res.status}: ${body?.error?.message ?? "unknown"}`);
  return `https://${body.url}`;
}

export const projectName = (slug: string) => `site-${slug}`.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 90);

import type { CaseStudy } from "@/content/clients";

export function summarize(studies: CaseStudy[]) {
  const n = studies.length;
  if (n === 0) return null;
  const avg = studies.reduce((a, s) => a + s.buildMinutes, 0) / n;
  return { sites: n, avgBuildMinutes: Math.round(avg * 10) / 10, totalLeads: studies.reduce((a, s) => a + (s.leads ?? 0), 0) };
}

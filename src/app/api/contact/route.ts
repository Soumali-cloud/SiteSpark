import { corsJson, corsPreflight } from "@/lib/cors";
import { z } from "zod";
import { getStore } from "@/lib/store";
import { rateLimit } from "@/lib/rateLimit";
import { sendContactEmail } from "@/lib/email";

const bodySchema = z.object({
  slug: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  message: z.string().trim().min(5).max(2000),
  website: z.string().optional(), // honeypot: real people never fill this hidden field
});

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return corsJson({ error: "Please check your details" }, { status: 400 });
  const d = parsed.data;
  if (d.website) return corsJson({ ok: true }); // pretend success to bots

  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`contact:${ip}`, 3, 10 * 60_000)) return corsJson({ error: "Too many messages, try again later" }, { status: 429 });

  const site = await getStore().getBySlug(d.slug);
  if (!site) return corsJson({ error: "Unknown site" }, { status: 404 });

  await getStore().addSubmission(d.slug, { name: d.name, email: d.email, message: d.message });
  if (site.business.email) {
    try {
      await sendContactEmail({ to: site.business.email, fromName: d.name, replyTo: d.email, message: d.message, siteName: site.business.name });
    } catch (e) {
      console.error(e); // the lead is saved even if email fails
    }
  }
  return corsJson({ ok: true });
}

export const OPTIONS = corsPreflight;

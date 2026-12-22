import { z } from "zod";
import { businessSchema, copySchema, TONES } from "@/lib/schema";
import { generateCopy } from "@/lib/copy/generate";
import { mergeSection, SECTIONS } from "@/lib/copy/sections";

const bodySchema = z.object({
  business: businessSchema,
  tone: z.enum(TONES),
  section: z.enum(SECTIONS),
  copy: copySchema,
});

// Regenerate ONE section (optionally in a new tone); the user's edits elsewhere are kept.
export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: z.flattenError(parsed.error) }, { status: 400 });
  const { business, tone, section, copy } = parsed.data;
  const fresh = await generateCopy(business, tone);
  return Response.json({ copy: mergeSection(copy, fresh.copy, section), source: fresh.source });
}

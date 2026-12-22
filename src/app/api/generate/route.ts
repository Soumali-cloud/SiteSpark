import { z } from "zod";
import { businessSchema, TONES } from "@/lib/schema";
import { generateCopy } from "@/lib/copy/generate";

const bodySchema = z.object({ business: businessSchema, tone: z.enum(TONES).default("friendly") });

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: z.flattenError(parsed.error) }, { status: 400 });
  }
  const result = await generateCopy(parsed.data.business, parsed.data.tone);
  return Response.json(result);
}

import { copySchema, type BusinessInput, type SiteCopy, type Tone } from "../schema";
import { fallbackCopy } from "./fallback";
import { completeJson, pickProvider } from "./llm";
import { buildPrompt, extractJson } from "./prompt";

export async function generateCopy(
  business: BusinessInput,
  tone: Tone,
): Promise<{ copy: SiteCopy; source: "ai" | "fallback"; provider?: string }> {
  const provider = pickProvider();
  if (!provider) return { copy: fallbackCopy(business, tone), source: "fallback" };

  // Try twice: LLMs occasionally return malformed JSON; a retry usually fixes it.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const text = await completeJson(provider, buildPrompt(business, tone));
      return { copy: copySchema.parse(extractJson(text)), source: "ai", provider };
    } catch (err) {
      console.error(`AI generation attempt ${attempt + 1} failed (${provider}):`, err);
    }
  }
  return { copy: fallbackCopy(business, tone), source: "fallback" };
}

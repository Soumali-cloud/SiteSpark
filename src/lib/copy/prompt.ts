import type { BusinessInput, Tone } from "../schema";

const toneGuide: Record<Tone, string> = {
  friendly: "Warm, welcoming and conversational. Short sentences. Use 'we' and 'you'. Light personality, no slang.",
  professional: "Confident, clear and trustworthy. Precise wording, no exclamation marks, no hype.",
  playful: "Fun, upbeat and witty. Light wordplay is welcome. Still easy to read and never silly about services.",
  luxury: "Refined, calm and understated. Evocative, sensory words. Short, elegant sentences. No exclamation marks.",
};

const typeGuide: Record<string, string> = {
  restaurant: "Talk about food, atmosphere and the dining experience. Invite people to book a table.",
  cafe: "Talk about coffee, atmosphere and a relaxed place to meet. Invite people to drop by.",
  salon: "Talk about looking and feeling good, skilled stylists and a relaxing visit. Invite people to book.",
  barber: "Talk about sharp cuts, craft and a good chat. Invite people to book a chair.",
  gym: "Talk about progress, community and support for all levels. Invite people to try a session.",
  plumber: "Talk about reliability, fast response and honest work. Invite people to call for help.",
  dentist: "Talk about gentle care, healthy smiles and putting nervous patients at ease. Invite people to book.",
  bakery: "Talk about fresh baking, quality ingredients and local favourites. Invite people to visit or order.",
  shop: "Talk about choice, quality and friendly local service. Invite people to visit the shop.",
  other: "Talk about quality service and being a trusted local business.",
};

// The prompt is code: it lives in its own file so it can be reviewed, tuned and tested.
export function buildPrompt(b: BusinessInput, tone: Tone): string {
  return `You are an expert local-business copywriter. Write website copy for the business below.

BUSINESS
- Name: ${b.name}
- Type: ${b.type} in ${b.city}
- Services: ${b.services.join("; ")}
${b.hours ? `- Opening hours: ${b.hours}\n` : ""}
VOICE: ${toneGuide[tone]}
INDUSTRY ANGLE: ${typeGuide[b.type] ?? typeGuide.other}

RULES
- Mention the city once or twice, naturally (it helps local search).
- Be specific and concrete. Avoid clichés such as "one-stop shop", "second to none", "passionate team".
- NEVER invent facts: no awards, prices, years in business, owner names, reviews, statistics or guarantees.
- Highlights must be benefits that are safe to claim from the information above (e.g. convenience, range of services, local focus).
- FAQ answers must be generic and safe. If something depends on the business (prices, availability), tell people to get in touch.
- British or American spelling: keep it consistent.

Return ONLY valid JSON with exactly these keys:
{
 "heroTitle": string (max 8 words, no business name unless it reads naturally),
 "heroSubtitle": string (max 22 words),
 "about": string (3 sentences),
 "highlights": [ {"title": string (max 4 words), "text": string (max 18 words)} ] (exactly 3),
 "services": [ {"name": string (as given), "description": string (1 sentence, max 20 words, REQUIRED for every service)} ] (exactly one per service, same order),
 "faq": [ {"q": string, "a": string (max 30 words)} ] (exactly 3),
 "ctaHeading": string (max 7 words),
 "ctaButton": string (max 4 words)
}`;
}

// Models sometimes wrap JSON in ```fences``` or add chatter. Be forgiving.
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found in model output");
  return JSON.parse(text.slice(start, end + 1));
}

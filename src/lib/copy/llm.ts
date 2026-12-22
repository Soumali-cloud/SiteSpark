import Anthropic from "@anthropic-ai/sdk";

// One tiny interface over several providers, so the app works with a FREE key
// (Gemini or Groq) or a paid one (Anthropic). Plain fetch = no extra dependencies.
export type Provider = "gemini" | "groq" | "anthropic";

export function pickProvider(env: Record<string, string | undefined> = process.env): Provider | null {
  const forced = env.LLM_PROVIDER as Provider | undefined;
  if (forced && env[keyName(forced)]) return forced;
  if (env.GEMINI_API_KEY) return "gemini";
  if (env.GROQ_API_KEY) return "groq";
  if (env.ANTHROPIC_API_KEY) return "anthropic";
  return null;
}

const keyName = (p: Provider) => ({ gemini: "GEMINI_API_KEY", groq: "GROQ_API_KEY", anthropic: "ANTHROPIC_API_KEY" })[p];

export async function completeJson(provider: Provider, prompt: string): Promise<string> {
  const key = process.env[keyName(provider)]!;

  if (provider === "gemini") {
    // Free-tier models get busy (503) at times, so try a second model before giving up.
    // Model names change over time; override with GEMINI_MODEL if one is retired.
    const models = process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : ["gemini-flash-lite-latest", "gemini-3-flash-preview"];
    let lastError: unknown;
    for (const model of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.8 } }),
          signal: AbortSignal.timeout(25_000), // never hang the user's request on a slow model
        });
        if (!res.ok) throw new Error(`Gemini ${model} ${res.status}`);
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
      } catch (e) {
        lastError = e;
      }
    }
    throw lastError;
  }

  if (provider === "groq") {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.8,
      }),
    });
    if (!res.ok) throw new Error(`Groq ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? "";
  }

  const client = new Anthropic({ apiKey: key });
  const res = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });
  return res.content.map((c) => (c.type === "text" ? c.text : "")).join("");
}

// Deployed client sites live on other domains (xyz.vercel.app) and call our API,
// so the two public endpoints they use (contact + track) must allow cross-origin POSTs.
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const corsJson = (data: unknown, init: ResponseInit = {}) =>
  Response.json(data, { ...init, headers: { ...headers, ...(init.headers ?? {}) } });

export const corsPreflight = () => new Response(null, { status: 204, headers });

import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { getUser } from "@/lib/auth";
import { detectImageType, MAX_IMAGE_BYTES } from "@/lib/image";
import { rateLimit } from "@/lib/rateLimit";

const BUCKET = "site-photos";

export async function POST(req: Request) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return Response.json({ error: "Photo storage is not configured" }, { status: 503 });

  const user = await getUser(req);
  if (!user) return Response.json({ error: "Sign in to upload photos" }, { status: 401 });
  if (!rateLimit(`upload:${user.id}`, 20, 60 * 60_000)) return Response.json({ error: "Upload limit reached" }, { status: 429 });

  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  if (file.size > MAX_IMAGE_BYTES) return Response.json({ error: "Max 3 MB per photo" }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) return Response.json({ error: "Only JPG, PNG or WebP images" }, { status: 415 });

  const db = createClient(url, key, { auth: { persistSession: false } });
  const path = `${user.id}/${randomUUID()}.${type.ext}`; // folder per user keeps things tidy
  const { error } = await db.storage.from(BUCKET).upload(path, bytes, { contentType: type.mime });
  if (error) return Response.json({ error: "Upload failed" }, { status: 500 });
  return Response.json({ url: db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl });
}

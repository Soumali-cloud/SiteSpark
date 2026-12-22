import { createClient } from "@supabase/supabase-js";

export type AuthUser = { id: string; email: string | undefined };

export const authEnabled = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

// The browser sends its Supabase access token as "Authorization: Bearer <token>".
// We NEVER trust a user id sent in the body; we ask Supabase who the token belongs to.
export async function getUser(req: Request): Promise<AuthUser | null> {
  if (!authEnabled()) return null;
  const token = req.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) return null;
  const admin = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email };
}

import { createClient, type User } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase";

/**
 * Require a signed-in Supabase user on an API route.
 *
 * The browser sends `Authorization: Bearer <access token>` (see
 * `authFetch` in lib/supabase.ts). We ask Supabase who the token belongs
 * to; an anon-key client can only resolve the token's own user, so this
 * can't be used to impersonate anyone.
 *
 * Returns the user, or a 401 response to send back as-is.
 */
export async function requireUser(req: NextRequest): Promise<{ user: User } | { response: NextResponse }> {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    return { response: NextResponse.json({ error: "Please sign in to use this feature." }, { status: 401 }) };
  }
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) {
    return { response: NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 }) };
  }
  return { user: data.user };
}

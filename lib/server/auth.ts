// lib/server/auth.ts -- server-side check that a request comes from a
// signed-in user. Used at the top of every API route in app/api/ that costs
// money (Claude calls) or changes an account.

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
  // Header format: "Authorization: Bearer <token>". Take the part after "Bearer ".
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    return { response: NextResponse.json({ error: "Please sign in to use this feature." }, { status: 401 }) };
  }
  // A throwaway client for this one request: no session is stored on the
  // server, so one user's request can never leak into another's.
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // Supabase verifies the token's signature and expiry and returns its owner.
  // Forged or expired tokens come back as an error.
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) {
    return { response: NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 }) };
  }
  return { user: data.user };
}

import { createClient } from "@supabase/supabase-js";

// Public, browser-safe values. Set NEXT_PUBLIC_SUPABASE_URL and
// NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to use your own project
// (see README); the fallbacks point at the shared demo project so a
// fresh clone can sign in without setup. Data access is protected by
// row-level security, not by keeping these values secret.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xlizcyyuadwnmdqbkjfg.supabase.co";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_3BnSyxM0zyXudw2OZXF3wA_I0cuODRG";

// supabase-js 2.100+ coordinates session refreshes without the Web Locks
// API, so the old `lock` workaround for stuck sign-ins is no longer needed.
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * fetch() for our own API routes, with the signed-in user's access token
 * attached. The AI routes reject requests without a valid session.
 */
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const { data: { session } } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  if (session?.access_token) headers.set("Authorization", `Bearer ${session.access_token}`);
  return fetch(input, { ...init, headers });
}

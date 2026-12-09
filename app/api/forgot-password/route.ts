// app/api/forgot-password/route.ts -- sends a password-reset email.
//
// URL: POST /api/forgot-password   Called by: components/screens/AuthScreen.tsx
// Body: { email }   Returns: { success: true } (always, see below)
// This route works without sign-in (the user has forgotten their password),
// so it is rate-limited by email address and by IP address instead.

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabase'
import { clientIp, rateLimit, tooManyRequests } from '@/lib/server/rateLimit'
import { parseBody } from '@/lib/server/validate'

// Trim and lower-case the address, then require a valid email format.
const Body = z.object({ email: z.string().trim().toLowerCase().email().max(254) })

const WINDOW = 15 * 60 // 15 minutes

export async function POST(req: NextRequest) {
  try {
    const parsed = await parseBody(req, Body)
    if ('response' in parsed) return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    const { email } = parsed.data

    // Limit per address (3 / 15 min) and per IP (10 / 15 min) to stop email bombing
    const byEmail = await rateLimit('reset-email', email, { limit: 3, windowSec: WINDOW })
    const byIp = await rateLimit('reset-ip', clientIp(req.headers), { limit: 10, windowSec: WINDOW })
    if (!byEmail.ok || !byIp.ok) {
      return tooManyRequests(Math.max(byEmail.retryAfter, byIp.retryAfter), 'Too many reset attempts. Please wait 15 minutes.')
    }

    // resetPasswordForEmail sends Supabase's recovery email. The link signs
    // the user in and the app opens the Change Password form
    // (PASSWORD_RECOVERY event in app/page.tsx). No admin key is needed.
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: new URL(req.url).origin,
    })
    if (error) console.error('Forgot password:', error.message)

    // Always report success so the response doesn't reveal which emails have accounts
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Forgot password error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

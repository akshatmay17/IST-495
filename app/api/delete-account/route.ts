import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL } from '@/lib/supabase'
import { requireUser } from '@/lib/server/auth'
import { rateLimit, tooManyRequests } from '@/lib/server/rateLimit'

export async function POST(req: NextRequest) {
  try {
    // Only the signed-in user can delete their own account: the user id
    // comes from their verified access token, never from the request body.
    const auth = await requireUser(req)
    if ('response' in auth) return auth.response

    const rl = await rateLimit('delete-account', auth.user.id, { limit: 3, windowSec: 60 })
    if (!rl.ok) return tooManyRequests(rl.retryAfter)

    // Deleting an auth user needs the service-role key (server only). Every
    // data table references auth.users(id) with "on delete cascade", so this
    // one call removes all of the user's data too (see supabase/schema.sql).
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('SUPABASE_SERVICE_ROLE_KEY is not set -- add it to .env.local (see README)')
      return NextResponse.json({ error: 'Account management is not configured on this server.' }, { status: 500 })
    }
    const admin = createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { error } = await admin.auth.admin.deleteUser(auth.user.id)
    if (error) {
      console.error('Delete account error:', error)
      return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete account route error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

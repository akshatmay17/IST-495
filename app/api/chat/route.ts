// app/api/chat/route.ts -- server endpoint for the AI Advisor chat.
//
// URL: POST /api/chat      Called by: components/screens/Chat.tsx (via authFetch)
// Body: { messages: [{ role, content }, ...], systemPrompt?: string }
// Returns: { text, usedSearch } or { error } with an HTTP error status.
//
// It runs on the server so the Anthropic API key never reaches the browser.
// Every request goes through the same four checks, in this order:
//   1. signed in? (401)  2. under the rate limit? (429)
//   3. API key configured? (500)  4. body valid? (400)
// Only then is the conversation sent to Claude.

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireUser } from '@/lib/server/auth'
import { rateLimit, tooManyRequests } from '@/lib/server/rateLimit'
import { parseBody } from '@/lib/server/validate'

// 20 chat messages per user per minute
const LIMIT = { limit: 20, windowSec: 60 }

// The only body shape we accept: 1 to 40 messages of up to 8,000 characters
// each, plus an optional system prompt (the screen sends one describing the
// user's cards). Limits keep requests small and costs predictable.
const ChatBody = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().min(1).max(8_000),
  })).min(1).max(40),
  systemPrompt: z.string().max(20_000).optional(),
})

// Appended to every system prompt: tells Claude to look up current card
// offers on the web instead of trusting possibly outdated numbers.
const LIVE_DATA_INSTRUCTIONS = `

LIVE DATA RULE: Credit card APRs, sign-up bonuses, annual fees, and transfer ratios change throughout the year. Whenever the user asks about any of these for a SPECIFIC card -- the current bonus offer, the current APR, whether a fee changed, current transfer ratios, or "is this still accurate" -- use the web_search tool to look up the current, real information before answering. Don't rely on your training data or the static numbers from the app for these questions, since they may be outdated. After searching, clearly state what you found and approximately how recent your source is. If you search and still aren't sure, say so honestly rather than guessing. Do not search for general advice questions that don't need current data (e.g. "should I pay off debt or save" doesn't need a search).`

// Next.js calls this function for POST requests to /api/chat.
export async function POST(req: NextRequest) {
  try {
    // 1) Only signed-in users (lib/server/auth.ts).
    const auth = await requireUser(req)
    if ('response' in auth) return auth.response

    // 2) At most 20 messages per user per minute (lib/server/rateLimit.ts).
    const rl = await rateLimit('chat', auth.user.id, LIMIT)
    if (!rl.ok) return tooManyRequests(rl.retryAfter, `Too many requests. Please wait ${rl.retryAfter} seconds before trying again.`)

    // 3) The key comes from .env.local locally, or Vercel's settings in production.
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY is not set -- add it to .env.local (see README)')
      return NextResponse.json({ error: 'The AI service is not configured. Add ANTHROPIC_API_KEY to .env.local.' }, { status: 500 })
    }

    // 4) Validate the body against ChatBody (lib/server/validate.ts).
    const parsed = await parseBody(req, ChatBody)
    if ('response' in parsed) return parsed.response
    const { messages, systemPrompt } = parsed.data

    // Send only the last 20 messages so long chats don't grow the cost forever.
    const cappedMessages = messages.slice(-20)

    const fullSystemPrompt = (systemPrompt || 'You are WiseCard, an AI financial advisor specializing in credit card optimization.') + LIVE_DATA_INSTRUCTIONS

    // Call Claude's Messages API. The model can be changed with ANTHROPIC_MODEL.
    // The web_search tool lets Claude search the web on its own when it needs
    // current information (at most 3 searches per message).
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY!,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
        max_tokens: 1536,
        system: fullSystemPrompt,
        messages: cappedMessages,
        tools: [
          {
            type: 'web_search_20250305',
            name: 'web_search',
            max_uses: 3, // cap searches per request to control cost/latency
          },
        ],
      }),
    })

    const data = await response.json()

    // Pass Claude's error message on to the user (e.g. an invalid key).
    if (!response.ok) {
      console.error('Anthropic API error:', data)
      return NextResponse.json(
        { error: data.error?.message || 'AI service temporarily unavailable' },
        { status: response.status }
      )
    }

    // Response content can have multiple blocks: text, server_tool_use (the search call),
    // and web_search_tool_result (the raw results). We only want to display the text blocks.
    const usedSearch = Array.isArray(data.content) && data.content.some((b: any) => b.type === 'server_tool_use' && b.name === 'web_search')
    const text = Array.isArray(data.content)
      ? data.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('\n\n')
      : ''

    return NextResponse.json({
      text: text || 'Sorry, I could not generate a response.',
      usedSearch,
    })

  // Anything unexpected: log it on the server, return a generic message.
  } catch (error) {
    console.error('Chat route error:', error)
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 })
  }
}

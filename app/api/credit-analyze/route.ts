// app/api/credit-analyze/route.ts -- server endpoint for the Credit screen's
// "AI analysis" tab.
//
// URL: POST /api/credit-analyze   Called by: components/screens/CreditOptimizer.tsx
// Body: { profile: { utilization, age, late30, late60, late90, debtRatio,
//                    income, openLoans, realEstate, dependents } }
// Returns: { summary, recommendations[], insights[], three_month_plan }
//
// Flow: check sign-in and rate limit -> validate the profile -> score it with
// lib/creditModel.ts -> ask Claude to explain the result and suggest a plan
// -> return Claude's answer as JSON.

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { featureImpacts, riskLevelFor, scoreProfile } from '@/lib/creditModel'
import { requireUser } from '@/lib/server/auth'
import { rateLimit, tooManyRequests } from '@/lib/server/rateLimit'
import { parseBody } from '@/lib/server/validate'

// 10 AI analyses per user per minute
const LIMIT = { limit: 10, windowSec: 60 }

// Only the raw profile is accepted. The score, risk and factors are
// recomputed here with the same model the browser uses, so the prompt
// never contains numbers or text supplied by the client.
// Whole numbers 0-100, used for counts such as late payments.
const count = z.number().int().min(0).max(100)
const CreditBody = z.object({
  profile: z.object({
    utilization: z.number().min(0).max(10),
    age: z.number().int().min(18).max(120),
    late30: count, late60: count, late90: count,
    debtRatio: z.number().min(0).max(10),
    income: z.number().min(0).max(10_000_000),
    openLoans: count, realEstate: count,
    dependents: z.number().int().min(0).max(20),
  }),
})

// The SHAP-derived model knowledge baked into the prompt
// System prompt: tells Claude what the model learned (from the training and
// SHAP analysis in ml/) so its advice matches the model, and requires a plain
// JSON reply so the screen can display it in sections.
const MODEL_KNOWLEDGE = `You are WiseCard's Credit Score Optimizer AI. The score you are explaining comes from a logistic regression trained on the Kaggle "Give Me Some Credit" dataset (150,000 consumer records, 10 features, test AUC 0.84). The training pipeline is in ml/train_credit_model.py. A stronger XGBoost model trained on the same data (test AUC 0.87) was used with SHAP to study which features matter most.

MODEL FINDINGS (from the trained models):
1. Revolving utilization (card balance / limit) is the single strongest driver: about 25% of total SHAP importance in the XGBoost model, and the largest logistic-regression coefficient (+0.82 per standard deviation).
2. Delinquency and utilization interact: the engineered "total delinquencies x utilization" feature is the #2 SHAP feature (about 19%). High utilization AND late payments together is far worse than either alone.
3. Late payments of every length raise risk; 30-59 day (+0.30) and 90+ day (+0.27) lates carry the most weight per standard deviation, 60-89 day lates less (+0.12).
4. Age is protective: older borrowers have lower risk (-0.23 per standard deviation, about 15 years).
5. Higher monthly income lowers risk (-0.26 per standard deviation).
6. More open credit lines and real-estate loans slightly raise risk in this data (+0.15 and +0.08); dependents slightly raise it (+0.07).
7. Debt-to-income ratio, once capped to a realistic 0-300% range, has only a small independent effect (+0.02) after the other features are accounted for.

SCORE CALIBRATION (300-850 scale from score = 850 - 550 x p^0.4, where p = default probability; the training data's average default rate is 6.7%):
- 750-850: Excellent (default prob under 1.4%)
- 700-749: Good (1.4-3.9%)
- 650-699: Fair (3.9-8.0%)
- 600-649: Poor (8.0-13.9%)
- 300-599: Very Poor (over 13.9%)

RESPONSE FORMAT: You MUST respond with ONLY a raw JSON object. No markdown, no backticks, no text before or after the JSON. Start your response with { and end with }. This is critical — any text outside the JSON will break the parser.`

export async function POST(req: NextRequest) {
  try {
    const auth = await requireUser(req)
    if ('response' in auth) return auth.response

    const rl = await rateLimit('credit-analyze', auth.user.id, LIMIT)
    if (!rl.ok) return tooManyRequests(rl.retryAfter)

    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY is not set -- add it to .env.local (see README)')
      return NextResponse.json({ error: 'The AI service is not configured. Add ANTHROPIC_API_KEY to .env.local.' }, { status: 500 })
    }

    const parsed = await parseBody(req, CreditBody)
    if ('response' in parsed) return parsed.response
    const { profile } = parsed.data
    // Score the profile on the server with the exact same model as the browser.
    const { score, risk: defaultProb } = scoreProfile(profile)
    const riskLevel = riskLevelFor(defaultProb)
    const factors = featureImpacts(profile)

    // The request for Claude: the profile, the model's output, each factor's
    // impact in points, and the JSON structure to answer with.
    const userPrompt = `Analyze this credit profile and provide personalized recommendations:

PROFILE:
- Credit Utilization: ${(profile.utilization * 100).toFixed(1)}%
- Age: ${profile.age}
- 30-59 Day Late Payments: ${profile.late30}
- 60-89 Day Late Payments: ${profile.late60}
- 90+ Day Late Payments: ${profile.late90}
- Debt-to-Income Ratio: ${(profile.debtRatio * 100).toFixed(1)}%
- Monthly Income: $${profile.income.toLocaleString()}
- Open Credit Lines: ${profile.openLoans}
- Real Estate Loans: ${profile.realEstate}
- Dependents: ${profile.dependents}

MODEL OUTPUT:
- Estimated Credit Score: ${score}
- Risk Level: ${riskLevel}
- Default Probability: ${(defaultProb * 100).toFixed(1)}%

FACTOR IMPACTS (score points compared with a typical profile):
${factors.map((f) => `- ${f.feature} (current value ${f.value}): ${f.impact > 0 ? `costs ${f.impact} points` : f.impact < 0 ? `adds ${-f.impact} points` : 'no effect'}`).join('\n')}

Respond with this exact JSON structure:
{
  "summary": "2-3 sentence overall assessment of this person's credit health",
  "recommendations": [
    {
      "title": "specific actionable title",
      "priority": "HIGH" | "MEDIUM" | "LOW",
      "impact": "estimated score improvement e.g. +30-50 points",
      "why": "1-2 sentences explaining why this matters based on the SHAP analysis",
      "steps": ["step 1", "step 2", "step 3"],
      "timeframe": "how long this takes to show results"
    }
  ],
  "insights": [
    "interesting pattern or non-obvious finding from their profile"
  ],
  "three_month_plan": "a concise 3-month action plan prioritized by impact"
}`

    // Ask Claude. No web search here: everything it needs is in the prompt.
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
        system: MODEL_KNOWLEDGE,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('Claude API error:', data)
      return NextResponse.json({ error: 'AI service error' }, { status: 500 })
    }

    // Join the text blocks of Claude's reply into one string.
    const text = Array.isArray(data.content)
      ? data.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('')
      : ''

    // Robustly extract JSON from Claude's response
    try {
      // Strip markdown fences and any surrounding text
      let clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
      // If there's text before the first {, strip it
      const firstBrace = clean.indexOf('{')
      const lastBrace = clean.lastIndexOf('}')
      if (firstBrace !== -1 && lastBrace !== -1) {
        clean = clean.slice(firstBrace, lastBrace + 1)
      }
      const parsed = JSON.parse(clean)
      return NextResponse.json(parsed)
    // Claude occasionally adds text around the JSON despite the instructions.
    // Instead of failing, show what it said in the summary with generic next steps.
    } catch (parseErr) {
      // Fallback: generate a structured response from the raw text
      return NextResponse.json({
        summary: text.slice(0, 500) || 'AI analysis completed but response format was unexpected.',
        recommendations: [{
          title: 'Review your full analysis',
          priority: 'MEDIUM',
          impact: 'See details above',
          why: 'The AI provided insights in text format rather than structured data.',
          steps: ['Review the summary above', 'Check the SHAP Analysis tab for detailed factor breakdown', 'Adjust your profile sliders to explore what-if scenarios'],
          timeframe: 'Ongoing'
        }],
        insights: ['AI response was received but could not be fully structured. The SHAP analysis on the Results tab provides accurate factor-by-factor breakdown.'],
        three_month_plan: 'Focus on the highest-impact factors shown in your SHAP analysis: reduce utilization below 30%, eliminate late payments, and lower your debt-to-income ratio.'
      })
    }

  } catch (error) {
    console.error('Credit analyze error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

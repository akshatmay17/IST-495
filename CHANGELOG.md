# Changelog

Notable changes to WiseCard, newest first.

## 1.2.1 — December 2026

Add a card: search that works the way people type
- Type the bank and the card together ("amex blue cash everyday"), just the
  first few letters ("blu", "sapph"), a nickname ("bofa", "cap one", "csr")
  or with a small typo ("saphire"); the closest match is listed first
- Result count, a clear button and a friendly "no cards match" message
- Card thumbnails now look like real cards, with each card's colors and a chip
- Unit tests for the search (`tests/unit/cardSearch.test.ts`)

## 1.2.0 — December 2026

Design: an Apple-style redesign of the whole app
- New design system: Apple system type (SF Pro, with Inter as fallback),
  neutral grays with one blue accent, white tiles on a soft gray ground,
  iOS switches and segmented controls, pill buttons, calm motion, true-black
  dark mode, and support for reduced motion
- Removed the purple gradients, glow effects, grain overlay, shimmer sweeps
  and emoji used as icons
- Landing page rebuilt as a product page with real screenshots of the app;
  removed invented testimonials and user counts
- Credit: large score, the same score bands everywhere, factor list in points,
  sentence-case labels, and a computed "next milestone"
- Insights: Apple Card-style spending-by-category bar
- Cards show each card's own design (the Amex Gold card is gold)
- Removed "Pay now" and "Autopay" buttons that did nothing
- Honest copy: no invented score changes or "expiring" claims; dates
  formatted as "Dec 18"

## 1.1.0 — December 2026

Security
- AI and account routes now require a signed-in user; per-user rate limits
  (Upstash Redis when configured); zod validation on every request body
- Credit AI route recalculates the score server-side instead of trusting the
  browser's numbers (blocks fake scores and prompt injection)
- Content-Security-Policy and security headers; `X-Powered-By` removed
- Upgraded Next.js 14.1 → 15.5 and all dependencies: `npm audit` reports
  0 vulnerabilities (Next 14 had unpatched critical advisories)
- Dependabot, CodeQL code scanning, `npm audit` in CI

Fixes
- "Forgot password" now actually sends the reset email, and the link opens
  the Change Password form
- Risk level and score band always agree (a "Poor" score showed "Low" risk)
- Insights shows real logged spending with real dates; removed the generated
  chart, the invented "vs last month" change and the fixed "3x points"
- Rewards credits start at $0 used and can be updated (the usage was invented)
- Removed invented "+N this month" score changes and expired placeholder offers
- Smart picks choose the best multiplier for travel or dining from your cards
- Transactions are dated in your timezone instead of UTC
- Mobile tab bar was see-through in dark mode
- The error boundary existed but was never used; it now wraps the app
- Model labels in the UI say "logistic regression" (they said gradient boosting)

Engineering
- Split the 7,200-line `app/page.tsx` into one file per screen plus `lib/`
- Credit model moved to `lib/creditModel.ts` and shared by browser and server
- 37 unit tests (Vitest), including parity with scikit-learn predictions;
  16 browser tests (Playwright, desktop and mobile)
- Optional Sentry error tracking (not loaded unless configured)
- Accessible names on icon-only navigation buttons
- README screenshots, deployment guide, security and testing sections

## 1.0.0 — December 2026

Course submission release (IST 495).

- Reproducible setup: `.env.example`, Node version pin, clear "not configured"
  errors, `supabase/schema.sql`, rewritten README
- `ml/train_credit_model.py` reproduces the app's credit model exactly;
  `ml/check_parity.py` verifies the app and model match
- Full TypeScript checking enabled in builds (fixed all type errors)
- Fixed: the sidebar credit score always showed 740 instead of the user's range
- GitHub Actions CI, app icons, license, security notes
- Removed committed build output (`.next/`)

## 0.9 — August to October 2026

- Opportunities: resume analysis with an approved list of certification
  issuers, hobby-based income ideas, goal-based planning
- Hardened resume handling (prompt-injection guard, rate limiting)

## 0.8 — August 2026

- Replaced the placeholder credit math with a logistic regression trained on
  150,000 real borrower records (test AUC 0.84)

## 0.7 — July 2026

- Credit Score Optimizer with what-if scenarios and an AI action plan
- Spending predictor, card recommendation engine, score history, PDF export
- Full interface redesign: wallet carousel, Rewards, Insights, Goals with a
  job finder, new landing page

## 0.5 — June 2026

- Rebranded to WiseCard
- Supabase sign-in and real data persistence
- Advisor chat, analytics, card comparison, notifications, profile editing

## 0.1 — May 2026

- First version of the app

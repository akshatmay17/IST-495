# Changelog

Notable changes to WiseCard, newest first.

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

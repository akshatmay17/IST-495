<div align="center">

<img src="public/icon-192.png" width="88" alt="WiseCard icon" />

# WiseCard

**An AI credit card wallet and personal finance advisor.**

Know which card to use, why your credit score moves, and how to earn more.

[![CI](https://github.com/akshatmay17/IST-495/actions/workflows/ci.yml/badge.svg)](https://github.com/akshatmay17/IST-495/actions/workflows/ci.yml)
[![CodeQL](https://github.com/akshatmay17/IST-495/actions/workflows/codeql.yml/badge.svg)](https://github.com/akshatmay17/IST-495/actions/workflows/codeql.yml)
![Next.js 15](https://img.shields.io/badge/Next.js-15-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.13-3776ab?logo=python&logoColor=white)
![License](https://img.shields.io/badge/license-all%20rights%20reserved-lightgrey)

[**Live app**](https://ist-495.vercel.app) · [Features](#features) · [Quick start](#quick-start) · [Credit model](#the-credit-score-model) · [Security](#security) · [Testing](#testing)

<img src="docs/screenshots/home.webp" alt="WiseCard home dashboard" width="900" />

</div>

---

## Overview

People with several credit cards often don't know which card earns the most at
a given store, what is actually moving their credit score, or how to reach a
savings goal faster. WiseCard puts all of your cards in one wallet and answers
those questions with three tools:

- **A rewards optimizer.** It ranks your own cards for every spending category.
- **A credit score model** trained on 150,000 real borrower records. It shows
  your estimated score, what drives it and what would raise it.
- **Claude-powered advice:** an advisor that knows your cards, an AI credit
  action plan, and income ideas from your resume and hobbies.

Built by Akshat Agarwal as an IST 495 internship project at Penn State.

## Screenshots

| Credit Score Optimizer | What-if scenarios |
|---|---|
| <img src="docs/screenshots/credit.webp" alt="Credit score analysis with factor breakdown" /> | <img src="docs/screenshots/scenarios.webp" alt="What-if scenarios ranked by score gain" /> |
| **Spending insights** | **Rewards and credits** |
| <img src="docs/screenshots/insights.webp" alt="Spending chart and category breakdown" /> | <img src="docs/screenshots/rewards.webp" alt="Card credits and benefits tracker" /> |
| **Card wallet** | **Mobile** |
| <img src="docs/screenshots/cards.webp" alt="Card detail view" /> | <img src="docs/screenshots/mobile.webp" alt="Mobile home screen" width="260" /> |

<sub>Screenshots use a demo account with sample data.</sub>

## Features

| Area | What you can do |
|---|---|
| **Wallet** | Add cards from a catalog; track balance, limit, utilization, due dates and points |
| **Rewards** | Best card for each category; annual credits and benefits, with what's left to use |
| **Insights** | Log transactions; daily spending chart, category breakdown, next-month prediction |
| **Advisor** | Chat with Claude about your cards; it searches the web for current offers and APRs |
| **Credit Score Optimizer** | Live score from a trained model, factor-by-factor impact, what-if scenarios, AI 3-month plan, PDF export |
| **Card Optimizer** | Card recommendations based on your lifestyle and spending |
| **Travel** | Transfer partners and point values for each rewards program |
| **Goals** | Savings and purchase goals with progress tracking and a job finder |
| **Opportunities** | Upload a resume to get real certifications and freelance ideas; turn hobbies into income plans |
| **Tools** | Card application tracker (5/24), debt payoff planner (avalanche vs snowball), net worth, bill split |
| **Account** | Sign-in, password reset by email, data export, account deletion, light and dark themes |

## How it works

```mermaid
flowchart LR
    U[Browser<br/>components/screens/*] -->|sign-in, read/write own rows| S[(Supabase<br/>Postgres + Auth<br/>row-level security)]
    U -->|score computed locally| M[lib/creditModel.ts<br/>logistic regression]
    U -->|Bearer token| A[Next.js API routes<br/>auth · rate limit · validation]
    A -->|API key stays on server| C[Claude API]
    A -->|limits shared across servers| R[(Upstash Redis<br/>optional)]
    A -->|delete account| S
    T[ml/train_credit_model.py<br/>Kaggle dataset] -.->|coefficients + test fixtures| M
```

- **Secrets never reach the browser.** Anything that needs the Claude API key or
  the Supabase admin key goes through a server route in `app/api/`.
- **Every AI route requires a signed-in user**, is rate-limited per user, and
  validates its input with zod before anything is sent to Claude.
- **The credit score is calculated, not generated.** A logistic regression runs
  in the browser. The server recalculates it from the raw profile before
  asking Claude to explain it, so the AI never sees numbers a user could fake.
- **AI output is constrained.** Responses use fixed JSON shapes, certifications
  must come from an approved issuer list, and resume text is treated as data,
  never as instructions.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js 15 (App Router), React 18, TypeScript (strict), Tailwind CSS |
| Backend | Next.js route handlers (Node.js), zod validation |
| Data and auth | Supabase (Postgres, Auth, row-level security) |
| AI | Anthropic Claude API (messages, tool use, web search) |
| Machine learning | Python, pandas, scikit-learn; XGBoost and SHAP for analysis |
| Security | CSP and security headers, per-user rate limiting (Upstash Redis), CodeQL, Dependabot |
| Quality | Vitest unit tests, Playwright browser tests, ESLint, GitHub Actions CI, optional Sentry |

---

## Quick start

### Prerequisites

- **Node.js 20.9 or newer** (22 LTS recommended, see `.nvmrc`)
- **Git**
- An **Anthropic API key** for the AI features ([console.anthropic.com](https://console.anthropic.com))
- *Optional:* **Python 3.11+** to retrain the credit model

### Install and run

```bash
git clone https://github.com/akshatmay17/IST-495.git
cd IST-495
npm ci
cp .env.example .env.local        # Windows: copy .env.example .env.local
```

Open `.env.local` and add your key (no space after `=`):

```ini
ANTHROPIC_API_KEY=sk-ant-...
```

```bash
npm run dev
```

Open **http://localhost:3000**.

### Environment variables

| Variable | Required | Used for |
|---|---|---|
| `ANTHROPIC_API_KEY` | For AI features | Advisor, Credit AI tab, Opportunities |
| `ANTHROPIC_MODEL` | No | Override the Claude model (default `claude-sonnet-4-6`) |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Your own Supabase project (defaults to the shared demo project) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Same as above |
| `SUPABASE_SERVICE_ROLE_KEY` | For account deletion | Delete account (server only) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recommended in production | Rate limits shared across server instances |
| `NEXT_PUBLIC_SENTRY_DSN` | No | Error tracking; Sentry stays off and unloaded when blank |

Without an Anthropic key, the AI screens show a "not configured" message and
everything else keeps working.

### Using your own Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). It
   creates 7 tables with row-level security and is safe to run twice.
3. Copy the project URL, anon key and service-role key from
   **Project Settings → API** into `.env.local`.
4. Under **Authentication → URL Configuration**, add your site URL (for example
   `http://localhost:3000`) so password-reset links come back to the app.

### Deploying to Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Add the environment variables above in **Settings → Environment Variables**.
   For rate limiting, add the free Upstash integration under **Storage**. It
   fills in the two `UPSTASH_*` variables for you.
3. Deploy. Every push to `main` redeploys automatically.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright; needs `npm run build` first) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint (zero warnings allowed) |
| `npm run check` | Typecheck, lint, unit tests and build in one go |

---

## The credit score model

| Model | Test AUC | Used for |
|---|---|---|
| Logistic regression, 10 features | **0.843** | The live score in the app |
| XGBoost + 4 engineered features | 0.870 | Analysis only (SHAP feature importance) |

The model is trained on the Kaggle "Give Me Some Credit" dataset: 150,000
borrowers, with a 6.7% default rate. The pipeline cleans placeholder codes,
splits the data 80/20 with stratification, fills missing values from training
data only, and standardizes features. Revolving utilization is the strongest
driver of risk, and missed payments combined with high utilization are the next
strongest.

The default probability is mapped to a 300–850 scale, and the risk labels use
the same bands as the score, so a "Poor" score always shows "High" risk:

| Score | Band | Default probability |
|---|---|---|
| 750–850 | Excellent | under 1.4% |
| 700–749 | Good | 1.4–3.9% |
| 650–699 | Fair | 3.9–8.0% |
| 600–649 | Poor | 8.0–13.9% |
| 300–599 | Very Poor | over 13.9% |

Reproduce it:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r ml/requirements.txt
python ml/train_credit_model.py    # prints the exact numbers used in the app
python ml/check_parity.py          # confirms the app matches the trained model
python ml/train_credit_model.py --xgb   # optional: XGBoost + SHAP
```

The training script also writes `ml/parity_cases.json`: scikit-learn's
predictions for six reference profiles. The unit tests check that the browser
model gives the same answers. Full write-up: [docs/model-training.md](docs/model-training.md).

---

## Security

| Protection | Where |
|---|---|
| AI and account routes require a valid Supabase session | `lib/server/auth.ts` |
| Per-user rate limits (chat 20/min, credit AI 10/min, Opportunities 8/min); password reset 3 per email per 15 min | `lib/server/rateLimit.ts` |
| Every request body validated (types, ranges, sizes) | zod schemas in each `app/api/*/route.ts` |
| Credit score recalculated on the server; client numbers ignored | `app/api/credit-analyze/route.ts` |
| Content-Security-Policy, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` | `next.config.js` |
| Users can only read and write their own rows | `supabase/schema.sql` (row-level security) |
| Dependency and code scanning | Dependabot, CodeQL, `npm audit` in CI (0 known vulnerabilities) |

See [SECURITY.md](SECURITY.md) for how secrets are handled and how to report a problem.

## Testing

| Suite | What it covers |
|---|---|
| **Unit** (`tests/unit`, 37 tests) | Credit model matches scikit-learn on reference profiles; score bounds, monotonicity, risk bands, what-if scenarios; API routes reject unauthenticated, invalid and over-limit requests and never forward client-supplied scores to the AI |
| **Browser** (`tests/e2e`, 16 tests, desktop + mobile) | Landing page loads with no errors or CSP violations; sign-in screen; 404 page; security headers; protected routes return 401 |
| **Model** (CI) | Retrains from scratch and checks the app's coefficients still match |

GitHub Actions runs all of this on every push.

---

## Project structure

```
.
├── app/
│   ├── page.tsx                 # app shell: auth, data loading, screen routing
│   ├── layout.tsx               # HTML shell, fonts, error boundary
│   └── api/                     # server routes: chat, credit-analyze, opportunities,
│                                #   delete-account, forgot-password
├── components/
│   ├── screens/                 # one file per screen (Home, Cards, CreditOptimizer, ...)
│   ├── SkillsAdvisor.tsx        # Opportunities screen
│   ├── navigation.tsx           # sidebar + mobile tab bar
│   ├── ui.tsx                   # shared UI: icons, toasts, empty states, bars
│   └── ErrorBoundary.tsx
├── lib/
│   ├── creditModel.ts           # the trained model, factor impacts, what-if scenarios
│   ├── data.ts                  # card catalog, transfer partners, best-card picks
│   ├── format.ts, styles.ts, types.ts
│   ├── supabase.ts              # browser client + authFetch
│   └── server/                  # auth, rate limiting, request validation
├── ml/                          # training pipeline, parity check, model outputs
├── supabase/schema.sql          # tables + row-level security
├── tests/                       # unit/ (Vitest) and e2e/ (Playwright)
├── docs/                        # model write-up, screenshots
└── .github/                     # CI, CodeQL, Dependabot, issue templates
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm ci` fails | Check `node -v` is 20.9 or newer. Delete `node_modules` and retry. |
| AI screens say "not configured" | Add `ANTHROPIC_API_KEY` to `.env.local` (no space after `=`), then restart `npm run dev`. |
| AI screens say "Please sign in" | The AI features need a signed-in account. |
| AI error mentioning the model | Set `ANTHROPIC_MODEL` in `.env.local` to a current Claude model. |
| Sign-in stops working | The free Supabase project may be paused after inactivity. Restore it in the Supabase dashboard. |
| Port 3000 is busy | `npm run dev -- -p 3001` |
| Python `externally-managed-environment` | Use the virtual environment commands above. |

## Roadmap

- Automatic balance syncing through a bank data aggregator (for example, Plaid)
- Two-factor authentication and biometric sign-in
- A model card covering fairness (the model uses age, which US lending law restricts)
- Run the stronger XGBoost model in the browser via ONNX
- Due-date reminders as push notifications

## Limitations

- Balances and points are entered by hand.
- The 300–850 score is an estimate from a public dataset, not a FICO score.
- Freezing a card only changes it in WiseCard. It doesn't contact your bank.
- WiseCard is an educational project and is not financial advice.

## Changelog, security and license

- [CHANGELOG.md](CHANGELOG.md): what changed in each version
- [SECURITY.md](SECURITY.md): how secrets are handled and how to report issues
- [LICENSE](LICENSE): © 2026 Akshat Agarwal, all rights reserved. You may view
  the code and run it locally to evaluate the project.

## Acknowledgements

- Credit data: [Give Me Some Credit](https://www.kaggle.com/c/GiveMeSomeCredit) (Kaggle)
- AI: [Anthropic Claude](https://www.anthropic.com)
- Backend: [Supabase](https://supabase.com)
- Penn State IST 495

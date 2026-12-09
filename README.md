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

[**Live app**](https://ist-495.vercel.app) · [Run it on your computer](#run-it-on-your-computer) · [What is where](#what-is-where) · [Credit model](#the-credit-score-model) · [Security](#security) · [Testing](#testing)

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

## Run it on your computer

These steps were tested on fresh clones on Windows and Linux. You
do **not** need a database or any account set up: the app connects to a
shared demo database by default.

### 1. Install the prerequisites (once)

| Tool | Version | Check with | Download |
|---|---|---|---|
| **Node.js** | 20.9 or newer (22 LTS recommended) | `node -v` | [nodejs.org](https://nodejs.org) (the LTS installer also installs `npm`) |
| **Git** | any recent version | `git --version` | [git-scm.com](https://git-scm.com) |
| *Python (optional)* | 3.9 or newer | `python3 --version` (Windows: `python --version`) | Only to retrain the credit model, see [below](#the-credit-score-model) |

### 2. Download the code and install its packages

**a) Open a terminal and go to the folder where the project should live.**
These steps use the Desktop; any folder works.

**macOS:** press **Cmd + Space**, type `Terminal` and press **Enter**. Then run:

```bash
cd ~/Desktop
```

**Windows:** press the **Windows key**, type `cmd` and press **Enter** to open
Command Prompt. Then run:

```bat
cd %USERPROFILE%\Desktop
```

(If that says the path can't be found, your Desktop is synced by OneDrive:
run `cd %USERPROFILE%\OneDrive\Desktop` instead.)

**Linux:** open your Terminal app (**Ctrl + Alt + T** on most systems). Then run:

```bash
cd ~/Desktop
```

**b) Download the code and install its packages** (the same on every system):

```bash
git clone https://github.com/akshatmay17/IST-495.git
cd IST-495
npm ci
```

This creates an **IST-495** folder on your Desktop.

`npm ci` installs the exact package versions recorded in
`package-lock.json`, so everyone gets the same dependencies. It takes 1–2
minutes.

### 3. Create the settings file

On macOS or Linux:

```bash
cp .env.example .env.local
```

On Windows (Command Prompt):

```bat
copy .env.example .env.local
```

That's enough to run the app. **Optional:** to try the three AI features
(Advisor chat, the Credit screen's AI tab, Opportunities), open `.env.local`
in a text editor and paste an Anthropic API key after the `=` (no spaces):

```ini
ANTHROPIC_API_KEY=sk-ant-...
```

Keys are available at [console.anthropic.com](https://console.anthropic.com).
Without a key, those three screens show "The AI service is not configured"
and everything else works normally.

### 4. Start the app

```bash
npm run dev
```

Open **http://localhost:3000** in a browser. Click **Get started** and
create an account with any email address and a password of 8+ characters
(no confirmation email is needed: you are signed in straight away). Then
answer the short onboarding questions. Stop the app with **Ctrl + C** in the
terminal (**Control + C** on a Mac).

### 5. Check that everything works (optional)

```bash
npm run check
```

This runs the TypeScript type check, the linter, all 45 unit tests and a
production build. It should finish with **45 passed** and **Compiled
successfully**. See [Testing](#testing) for the browser tests.

Stop the app first (**Ctrl + C**), because the build and the running app
share the same `.next` folder. To keep the app running instead, open a second
terminal window, go to the **IST-495** folder as in step 2a (for example
`cd ~/Desktop/IST-495`) and run `npm test`, which runs only the unit tests.

### What works with and without extra setup

| Feature | Works out of the box | Needs |
|---|---|---|
| Sign-up, sign-in, wallet, rewards, insights, goals, travel, tools | Yes | — |
| Credit score model, factor impacts, what-if scenarios | Yes (runs in the browser) | — |
| AI Advisor, Credit AI tab, Opportunities | No | `ANTHROPIC_API_KEY` in `.env.local` |
| Delete account | No | `SUPABASE_SERVICE_ROLE_KEY` (only with your own Supabase project) |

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

Only needed if you want your own private database (or if the shared demo
database is ever unavailable):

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

On macOS or Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r ml/requirements.txt
python ml/train_credit_model.py
python ml/check_parity.py
```

On Windows (Command Prompt):

```bat
python -m venv .venv
.venv\Scripts\activate
pip install -r ml/requirements.txt
python ml/train_credit_model.py
python ml/check_parity.py
```

The first run downloads the dataset (about 7 MB). `train_credit_model.py`
prints the test AUC and the exact numbers used in the app;
`check_parity.py` confirms the app's numbers match the trained model.
Optionally, `python ml/train_credit_model.py --xgb` also trains XGBoost and
prints SHAP feature importance (on macOS this needs `brew install libomp`
first).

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
| **Unit** (`tests/unit`, 45 tests) | Credit model matches scikit-learn on reference profiles; score bounds, monotonicity, risk bands, what-if scenarios; card search (partial words, nicknames, typos); API routes reject unauthenticated, invalid and over-limit requests and never forward client-supplied scores to the AI |
| **Browser** (`tests/e2e`, 16 tests, desktop + mobile) | Landing page loads with no errors or CSP violations; sign-in screen; 404 page; security headers; protected routes return 401 |
| **Model** (CI) | Retrains from scratch and checks the app's coefficients still match |

Run them yourself:

```bash
npm test
```

runs the unit tests. The browser tests need a production build and a
one-time browser download first:

```bash
npm run build
npx playwright install chromium
npm run test:e2e
```

GitHub Actions runs all of this on every push.

---

## What is where

Every source file starts with a comment explaining what it does, where it
is used, and how it fits into the app; the code inside is commented too.

```
IST-495/
├── app/                          Next.js "App Router": pages and server routes
│   ├── page.tsx                  The app shell: sign-in state, loading and saving the
│   │                             user's data, and which screen is shown
│   ├── layout.tsx                HTML wrapper: title, metadata, font, error boundary
│   ├── not-found.tsx             404 page
│   └── api/                      Server-only routes (keep secret keys off the browser)
│       ├── chat/route.ts           AI Advisor chat -> Claude (with web search)
│       ├── credit-analyze/route.ts Credit screen's AI explanation -> Claude
│       ├── opportunities/route.ts  Resume and hobby analysis -> Claude
│       ├── forgot-password/route.ts Password-reset email
│       └── delete-account/route.ts  Permanently delete the signed-in account
│
├── components/
│   ├── screens/                  One file per screen, e.g.
│   │   ├── Landing.tsx             public landing page
│   │   ├── AuthScreen.tsx          sign in / sign up / forgot password
│   │   ├── Onboard.tsx             first-run questions
│   │   ├── Home.tsx                Overview
│   │   ├── Cards.tsx, AddCard.tsx  Wallet and adding a card
│   │   ├── Perks.tsx               Rewards (card credits)
│   │   ├── Analytics.tsx           Insights (spending)
│   │   ├── Chat.tsx                AI Advisor
│   │   ├── CreditOptimizer.tsx     Credit score model screen
│   │   ├── AIRecommender.tsx       Optimizer (which cards to get)
│   │   ├── Travel.tsx, Goals.tsx, Split.tsx
│   │   ├── ToolsHub.tsx, CardStrategy.tsx, DebtPlanner.tsx, NetWorth.tsx
│   │   └── Settings.tsx, Privacy.tsx, EditProfile.tsx, ...  account screens
│   ├── SkillsAdvisor.tsx         Opportunities screen
│   ├── navigation.tsx            Desktop sidebar and mobile tab bar
│   ├── ui.tsx                    Shared pieces: icons, toasts, titles, switches
│   ├── CardArt.tsx               Card thumbnails and chip
│   └── ErrorBoundary.tsx         "Something went wrong" fallback
│
├── lib/                          Logic shared by screens and server routes
│   ├── creditModel.ts            The trained credit model (runs in the browser)
│   ├── cardSearch.ts             Forgiving card search (nicknames, typos)
│   ├── data.ts                   Card catalog (50+ cards) and transfer partners
│   ├── supabase.ts               Database/sign-in client and authFetch()
│   ├── styles.ts                 Design system: colors, type, components (CSS)
│   ├── format.ts                 Number and date helpers
│   ├── types.ts                  Shared TypeScript types
│   └── server/                   Used only by app/api routes
│       ├── auth.ts                 Check the caller is signed in
│       ├── rateLimit.ts            Per-user request limits
│       └── validate.ts             Request body validation (zod)
│
├── ml/                           Credit model training (Python)
│   ├── train_credit_model.py     Download data, clean, train, evaluate, export
│   ├── check_parity.py           Check the app's numbers match the trained model
│   ├── requirements.txt          Python packages
│   └── *.json                    Model outputs (coefficients, metrics, test cases)
│
├── supabase/schema.sql           Database tables and row-level security rules
├── tests/
│   ├── unit/                     Vitest unit tests (npm test)
│   └── e2e/                      Playwright browser tests (npm run test:e2e)
├── docs/                         Model write-up and screenshots
├── public/                       Icons, app manifest, landing page images
├── .github/                      CI, keep-alive ping for the demo database, CodeQL,
│                                 Dependabot, issue templates
├── .env.example                  Template for .env.local (settings and keys)
├── next.config.js                Next.js settings and security headers
├── package.json                  Scripts and dependencies (package-lock.json pins versions)
└── tsconfig.json, vitest.config.mts, playwright.config.ts, tailwind.config.ts
```

### How a request flows through the code

1. The browser loads `app/page.tsx`, which checks the Supabase session
   (`lib/supabase.ts`) and shows the landing page, sign-in or the app.
2. After sign-in it loads the user's rows from the 7 tables in
   `supabase/schema.sql` and passes them to the screen being shown.
3. Edits (adding a card, logging a purchase) update the screen at once and
   are saved to Supabase by the handlers in `app/page.tsx`.
4. AI features call `app/api/...` with the user's sign-in token. The route
   checks the token (`lib/server/auth.ts`), the rate limit
   (`lib/server/rateLimit.ts`) and the input (`lib/server/validate.ts`)
   before calling Claude with the server's API key.

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm ci` fails | Check `node -v` is 20.9 or newer. Delete `node_modules` and retry. |
| `'npm' is not recognized` (Windows) | Install Node.js, then close and reopen Command Prompt. |
| AI screens say "not configured" | Add `ANTHROPIC_API_KEY` to `.env.local` (no space after `=`), then restart `npm run dev`. |
| AI screens say "Please sign in" | The AI features need a signed-in account. |
| AI error mentioning the model | Set `ANTHROPIC_MODEL` in `.env.local` to a current Claude model. |
| Sign-in says "Failed to fetch" | The shared demo database (a free Supabase project) can pause after a week without use; a scheduled job (`.github/workflows/keep-alive.yml`) pings it every 3 days to prevent this. If it still happens, ask the author to restore it, or follow [Using your own Supabase project](#using-your-own-supabase-project) (about 5 minutes). |
| Port 3000 is busy | `npm run dev -- -p 3001` |
| Python `externally-managed-environment` | Use the virtual environment commands above. |

## Project status

**Finished**
- Web app with sign-up, sign-in, password reset and private per-user data
- Wallet with 50+ real cards, forgiving search, rewards and credit tracking
- Spending insights, goals, travel transfer partners and planning tools
- Credit score model trained on 150,000 records and running in the browser,
  with factor impacts, what-if scenarios and an AI action plan
- AI Advisor and Opportunities, both protected by sign-in and rate limits
- Security headers, input validation, automated tests and CI

**Not finished yet, and why**
- **Automatic balance syncing** (e.g. Plaid): connecting to real bank
  accounts needs production approval and compliance work, so balances and
  points are entered by hand for now.
- **Live card offers and prices**: card details are a hand-checked 2026
  snapshot, and the experimental price comparator uses simulated prices.
  Keeping data current needs an automated updater with human review.
- **Official card images**: these are the banks' trademarked artwork and
  need an issuer or affiliate agreement; the app draws its own card art.
- **Push/email notifications, two-factor sign-in and a native mobile app**:
  outside the scope of this term.
- **Fairness review of the model**: the model uses age, which US lending law
  restricts; a version without age and a model card are planned.

## Limitations

- The 300–850 score is an estimate from a public dataset, not a FICO score.
- Freezing a card only changes it in WiseCard. It doesn't contact your bank.
- The Split screen and two of the notifications use example data.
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

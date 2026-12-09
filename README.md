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

This guide assumes no experience. Follow the steps in order; each one says
exactly what to type and what you should see. It takes about 15 minutes the
first time. You do **not** need a database or any account: the app connects
to a shared demo database by default.

You will type commands into a **terminal**, a window where you type
instructions instead of clicking. To run a command, type it (or copy it from
this page with the copy icon in the top-right corner of each grey box, then
paste it) and press **Enter**.

| | Open a terminal | Paste into it |
|---|---|---|
| **Mac** | Press **Cmd + Space**, type `Terminal`, press **Enter** | **Cmd + V** |
| **Windows** | Press the **Windows key**, type `cmd`, press **Enter** (this opens *Command Prompt*) | **Ctrl + V** or right-click |
| **Linux** | Press **Ctrl + Alt + T** (or open the *Terminal* app) | **Ctrl + Shift + V** |

On Windows, use **Command Prompt** as above, not PowerShell. (If the line in
your window starts with `PS`, you are in PowerShell: close it and open `cmd`.)

### Step 1. Install Node.js and Git (once per computer)

**Node.js** runs the app and **Git** downloads the code. Skip whatever you
already have: open a terminal and run `node -v` and `git --version`. A
version number means it is installed (Node.js must be **v20** or higher).

**On a Mac**

1. Go to [nodejs.org](https://nodejs.org), click the big **LTS** download
   button, open the downloaded `.pkg` file and click **Continue** /
   **Install** until it finishes.
2. For Git, open Terminal and run `git --version`. If Git is missing, a
   window offers to install the *command line developer tools*: click
   **Install** and wait for it to finish (5–10 minutes).

**On Windows**

1. Go to [nodejs.org](https://nodejs.org), click the **LTS** download button,
   open the `.msi` file and click **Next** through every screen. On the
   screen about "Tools for Native Modules", leave the box **unticked**.
2. Go to [git-scm.com/downloads](https://git-scm.com/downloads), choose
   **Windows**, download the installer, open it and click **Next** through
   every screen (the default options are fine).

**On Linux** (Ubuntu/Debian; other systems are similar)

```bash
sudo apt update
sudo apt install -y git curl
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

Close the terminal, open a new one, then run:

```bash
nvm install 22
```

(Installing Node.js through `nvm` gives a current version; the `nodejs`
package in many Linux distributions is too old.)

**Check:** close the terminal, open a new one, and run:

```bash
node -v
```

```bash
git --version
```

You should see something like `v22.x.x` (any version from v20 up is fine)
and `git version 2.x.x`. If you see "not recognized" or "command not found",
restart the computer and try again.

### Step 2. Go to your Desktop

The project will be downloaded into a folder on your Desktop.

**Mac or Linux:**

```bash
cd ~/Desktop
```

**Windows:**

```bat
cd %USERPROFILE%\Desktop
```

If Windows says *"The system cannot find the path specified"*, your Desktop
is in OneDrive; run this instead:

```bat
cd %USERPROFILE%\OneDrive\Desktop
```

### Step 3. Download the code and install it

Run these three commands (the same on every system). You can paste all three
at once; if the last one doesn't start by itself, press **Enter** again.

```bash
git clone https://github.com/akshatmay17/IST-495.git
cd IST-495
npm ci
```

- `git clone` downloads the project into a new **IST-495** folder.
- `cd IST-495` moves the terminal into that folder.
- `npm ci` installs the exact package versions the project needs (listed in
  `package-lock.json`). It takes 1–2 minutes.

**You should see** a line like `added 443 packages` and then the normal
prompt again. Yellow `npm warn` and `npm notice` lines are normal and can be
ignored. If you see the word **`ERR!`**, check
[Troubleshooting](#troubleshooting).

### Step 4. Create the settings file

**Mac or Linux:**

```bash
cp .env.example .env.local
```

**Windows:**

```bat
copy .env.example .env.local
```

This copies the example settings into the file the app reads. It prints
nothing on Mac and Linux and `1 file(s) copied.` on Windows. No changes to the
file are needed to run the app.

**Optional, for the three AI features** (Advisor chat, the Credit screen's
AI Insights, Opportunities): you need an Anthropic API key from
[console.anthropic.com](https://console.anthropic.com). Open the settings
file with one of these commands:

| Mac | Windows | Linux |
|---|---|---|
| `open -e .env.local` | `notepad .env.local` | `nano .env.local` |

Find the line `ANTHROPIC_API_KEY=`, paste your key right after the `=` with
no spaces, and save the file (in `nano`: **Ctrl + O**, **Enter**, then
**Ctrl + X**). Without a key, those three screens say "The AI service is not
configured" and everything else works normally.

### Step 5. Start the app

```bash
npm run dev
```

**You should see** `✓ Ready in` followed by a few seconds. The app is now
running. **Leave this terminal window open** while you use the app: closing
it stops the app.

Open a web browser (Chrome, Safari, Edge or Firefox) and go to:

**http://localhost:3000**

You should see the WiseCard page with "Every card. One wallet."

### Step 6. Create an account and use the app

1. Click **Get started**, then **Sign up**.
2. Enter a name, **any** email address and a password of at least 8
   characters. No confirmation email is sent: you are signed in straight away.
3. Answer the short onboarding questions (income, spending, goals).
4. You land on the **Overview**. Try **Cards → Add card** and search for
   `amex blue`, or open **Credit** and move the sliders.

### Step 7. Stop the app, and start it again later

- **Stop:** click the terminal window and press **Ctrl + C** (on a Mac:
  **Control + C**, not Cmd).
- **Start again later:** do *not* download it again. Open a terminal, go to
  the project folder and start it:

  Mac or Linux:

  ```bash
  cd ~/Desktop/IST-495
  npm run dev
  ```

  Windows:

  ```bat
  cd %USERPROFILE%\Desktop\IST-495
  npm run dev
  ```

### Step 8. Run the automated tests (optional)

**Quick: the unit tests only** (about 5 seconds; works while the app is
running, in a second terminal window inside the IST-495 folder):

```bash
npm test
```

**You should see** `Test Files  4 passed (4)` and `Tests  45 passed (45)`.

**Full check:** type check, code style, unit tests and a production build
(about a minute). Stop the app first (Step 7), because the build and the
running app share the same `.next` folder:

```bash
npm run check
```

**You should see** `Tests  45 passed (45)` and, at the end,
`✓ Compiled successfully`. See [Testing](#testing) for the browser tests.

### Step 9. Train the credit model yourself (optional)

This retrains the app's credit-score model from the raw data and proves the
numbers in the app match it. It needs **Python 3.9 or newer**. Check with
`python3 --version` (Mac/Linux) or `python --version` (Windows). If Python is
missing:

- **Mac or Windows:** download it from [python.org/downloads](https://www.python.org/downloads/)
  and run the installer. On Windows, tick **"Add python.exe to PATH"** on the
  first screen.
- **Linux:** `sudo apt install -y python3 python3-venv`

Then, in a terminal inside the **IST-495** folder (a second window is fine
while the app runs):

**a) Set up Python's packages** (once; about 1–2 minutes). This creates a
private `.venv` folder for them, so nothing else on your computer changes.

Mac or Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r ml/requirements.txt
```

Windows:

```bat
python -m venv .venv
.venv\Scripts\activate
pip install -r ml/requirements.txt
```

The start of your terminal line now shows `(.venv)`. In a new terminal
later, run only the middle line again (`source .venv/bin/activate`, or
`.venv\Scripts\activate` on Windows) before the commands below.

**b) Train the model** (same on every system):

```bash
python ml/train_credit_model.py
```

It downloads the 150,000-row dataset (about 7 MB) the first time, checks
that it is the exact same file, cleans it and trains the model. **You should
see** `Loaded 150,000 rows. Default rate: 6.68%`, then
`Logistic regression test AUC: 0.8435`, a table of each feature's mean, std
and coef, and `Wrote ml/model_coefficients.json and ml/metrics.json`.

**c) Check the app uses exactly this model:**

```bash
python ml/check_parity.py
```

**You should see** a line ending in `OK` for each feature and, at the end,
`App model matches the trained model.`

### What works with and without extra setup

| Feature | Works out of the box | Needs |
|---|---|---|
| Sign-up, sign-in, wallet, rewards, insights, goals, travel, tools | Yes | — |
| Credit score model, factor impacts, what-if scenarios | Yes (runs in the browser) | — |
| AI Advisor, Credit AI Insights, Opportunities | No | `ANTHROPIC_API_KEY` in `.env.local` (Step 4) |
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

Reproduce it: follow [Step 9](#step-9-train-the-credit-model-yourself-optional)
above. To also train XGBoost and print SHAP feature importance (on a Mac, run
`brew install libomp` first):

```bash
pip install -r ml/requirements-xgb.txt
```

```bash
python ml/train_credit_model.py --xgb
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
│   ├── requirements.txt          Python packages (requirements-xgb.txt: optional extras)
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
| `'node'`, `'npm'` or `'git'` is not recognized / command not found | It isn't installed yet, or the terminal was opened before installing. Do Step 1, then close and reopen the terminal (restart the computer if it still happens). |
| `npm.ps1 cannot be loaded because running scripts is disabled` (Windows) | You are in PowerShell. Close it and open **Command Prompt** (Windows key → `cmd`). |
| `destination path 'IST-495' already exists` | You already downloaded it. Skip Step 3's `git clone` and run `cd IST-495`, then `npm ci`. Or delete the old folder and download again. |
| `npm ci` fails with `ERR!` | Check `node -v` shows v20 or higher. Delete the `node_modules` folder inside IST-495 and run `npm ci` again. |
| `xcrun: error: invalid active developer path` (Mac) | Run `xcode-select --install`, click **Install**, then try again. |
| The browser says "This site can't be reached" at localhost:3000 | The app isn't running. Go back to the terminal and run `npm run dev` (Step 5), and keep that window open. |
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

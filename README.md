<div align="center">

<img src="public/icon-192.png" width="88" alt="WiseCard icon" />

# WiseCard

**An AI credit card wallet and personal finance advisor.**

Know which card to use, why your credit score moves, and how to earn more.

[![CI](https://github.com/akshatmay17/IST-495/actions/workflows/ci.yml/badge.svg)](https://github.com/akshatmay17/IST-495/actions/workflows/ci.yml)
![Next.js 14](https://img.shields.io/badge/Next.js-14-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.13-3776ab?logo=python&logoColor=white)
![License](https://img.shields.io/badge/license-all%20rights%20reserved-lightgrey)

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

## Features

| Area | What you can do |
|---|---|
| **Wallet** | Add cards from a catalog; track balance, limit, utilization, due dates and points; freeze a card |
| **Rewards** | See the best card for dining, groceries, travel, gas and more, plus benefits you're not using |
| **Insights** | Log transactions; spending by category and by card |
| **Advisor** | Chat with Claude about your cards; it searches the web for current offers and APRs |
| **Credit Score Optimizer** | Live score from a trained model, factor-by-factor impact, what-if scenarios, an AI 3-month plan |
| **Card Optimizer** | Card recommendations based on your lifestyle and spending |
| **Travel** | Transfer partners and point values for each rewards program |
| **Goals** | Savings and purchase goals with progress tracking and a job finder |
| **Opportunities** | Upload a resume to get real certifications and freelance ideas; turn hobbies into income plans |
| **Tools** | Card application tracker (5/24), debt payoff planner (avalanche vs snowball), net worth, bill split |

## How it works

```mermaid
flowchart LR
    U[Browser<br/>app/page.tsx] -->|sign-in, read/write own rows| S[(Supabase<br/>Postgres + Auth<br/>row-level security)]
    U -->|score computed locally| M[Logistic regression<br/>FEATURE_STATS]
    U -->|/api/chat<br/>/api/credit-analyze<br/>/api/opportunities| A[Next.js server routes]
    A -->|API key stays on server| C[Claude API]
    A -->|/api/delete-account<br/>/api/forgot-password| S
    T[ml/train_credit_model.py<br/>Kaggle dataset] -.->|coefficients| M
```

- **Secrets never reach the browser.** Anything that needs the Claude API key or
  the Supabase admin key goes through a server route in `app/api/`.
- **The credit score is calculated, not generated.** A logistic regression runs
  in the browser in about 15 lines of code. Claude only *explains* the result
  and plans next steps, using the model's real findings.
- **AI output is constrained.** Responses use fixed JSON shapes, certifications
  must come from an approved issuer list, and resume text is treated as data,
  never as instructions.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS |
| Backend | Next.js route handlers (Node.js) |
| Data and auth | Supabase (Postgres, Auth, row-level security) |
| AI | Anthropic Claude API (messages, tool use, web search) |
| Machine learning | Python, pandas, scikit-learn; XGBoost and SHAP for analysis |
| Quality | GitHub Actions: typecheck, lint, build, model retrain + parity check |

---

## Getting started

### Prerequisites

- **Node.js 18.17 or newer** (20 LTS recommended, see `.nvmrc`)
- **Git**
- An **Anthropic API key** for the AI features ([console.anthropic.com](https://console.anthropic.com))
- *Optional:* **Python 3.11+** to retrain the credit model

### Install and run

```bash
git clone https://github.com/akshatmay17/IST-495.git
cd IST-495
npm ci
```

Create your environment file and add your API key:

```bash
cp .env.example .env.local        # Windows: copy .env.example .env.local
```

```ini
ANTHROPIC_API_KEY=sk-ant-...
```

Start the app:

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
| `SUPABASE_SERVICE_ROLE_KEY` | For account tools | Delete account, Forgot password |

Without an Anthropic key, the AI screens show a "not configured" message and
everything else keeps working.

### Using your own Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). It
   creates 7 tables with row-level security and is safe to run twice.
3. Copy the project URL, anon key and service-role key from
   **Project Settings → API** into `.env.local`.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build (includes type checking) |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run check` | Typecheck, lint and build in one go |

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

Reproduce it:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r ml/requirements.txt
python ml/train_credit_model.py    # prints the exact numbers used in the app
python ml/check_parity.py          # confirms the app matches the trained model
python ml/train_credit_model.py --xgb   # optional: XGBoost + SHAP
```

The full write-up is in [docs/model-training.md](docs/model-training.md).

---

## Project structure

```
.
├── app/
│   ├── page.tsx                 # the client app: every screen is a function component
│   ├── layout.tsx, globals.css  # page shell, fonts, theme
│   └── api/
│       ├── chat/                # Advisor chat → Claude with web search
│       ├── credit-analyze/      # explains the model's output as structured JSON
│       ├── opportunities/       # resume / hobbies → Claude tool use, issuer allow-list
│       ├── delete-account/      # verifies the user's token, then deletes via admin API
│       └── forgot-password/
├── components/SkillsAdvisor.tsx # Opportunities screen
├── ml/
│   ├── train_credit_model.py    # reproducible training pipeline
│   ├── check_parity.py          # app ↔ model consistency check
│   ├── model_coefficients.json  # trained numbers
│   └── metrics.json             # AUCs and SHAP importance
├── supabase/schema.sql          # database tables + row-level security
├── docs/model-training.md       # model methodology
├── public/                      # icons and web app manifest
└── .github/workflows/ci.yml     # continuous integration
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm ci` fails | Check `node -v` is 18.17 or newer. Delete `node_modules` and retry. |
| AI screens say "not configured" | Add `ANTHROPIC_API_KEY` to `.env.local` (no space after `=`), then restart `npm run dev`. |
| AI error mentioning the model | Set `ANTHROPIC_MODEL` in `.env.local` to a current Claude model. |
| Sign-in stops working | The free Supabase project may be paused after inactivity. Restore it in the Supabase dashboard. |
| Port 3000 is busy | `npm run dev -- -p 3001` |
| Python `externally-managed-environment` | Use the virtual environment commands above. |

## Roadmap

- Automatic balance syncing through a bank data aggregator (for example, Plaid)
- Two-factor authentication and biometric sign-in
- Split `app/page.tsx` into one file per screen
- Unit tests for the scoring engine and API routes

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

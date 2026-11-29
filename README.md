# WiseCard: AI credit card wallet & personal finance advisor

IST 495 internship project. WiseCard is a web app that keeps your credit cards in
one place, tells you which card to use for each purchase, and adds AI tools for
credit-score improvement, goals and side income.

Built with **Next.js 14 (React, TypeScript)**, **Supabase** (sign-in + Postgres),
the **Anthropic Claude API** (AI features) and a **logistic-regression credit model**
trained in Python with scikit-learn.

---

## Quick start (any computer)

You need **Node.js 18.17 or newer** (20 LTS recommended, see `.nvmrc`) and Git.

```bash
git clone https://github.com/akshatmay17/IST-495.git
cd IST-495
npm ci                      # installs the exact versions in package-lock.json
cp .env.example .env.local  # Windows: copy .env.example .env.local
# open .env.local and paste your ANTHROPIC_API_KEY
npm run dev
```

Open **http://localhost:3000**.

To run the production build instead: `npm run build && npm start`.

### What needs which key

| Feature | Works with no keys? | Needs |
|---|---|---|
| Landing page, sign up / sign in, wallet, cards, goals, travel, split, tools | ✅ | nothing (uses the shared demo Supabase project) |
| Credit Score Optimizer: score, factors, what-if scenarios | ✅ | nothing (the model runs in the browser) |
| Advisor chat, Credit "AI" tab, Opportunities (resume + hobbies) | ❌ | `ANTHROPIC_API_KEY` |
| Delete account, Forgot password | ❌ | `SUPABASE_SERVICE_ROLE_KEY` |

Without the Anthropic key the AI screens show a clear "not configured" message;
the rest of the app keeps working.

### Using your own Supabase project (optional)

1. Create a free project at https://supabase.com.
2. In **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql)
   (creates the 7 tables with row-level security; safe to run twice).
3. Under **Project Settings → API**, copy the URL, the anon/publishable key and the
   service_role key into `.env.local`.

---

## Features

| Area | Screen | What it does |
|---|---|---|
| Money | Overview, Cards, Add Card | Wallet of cards with balance, limit, utilization, due dates, freeze |
| | Rewards (Perks) | Best card per spending category, benefits you're not using |
| | Insights (Analytics) | Log transactions, spending by category and card |
| Intelligence | Advisor | Claude-powered chat that knows your cards; searches the web for current APRs/bonuses |
| | Credit | **Credit Score Optimizer**: trained model, live score, factor impact, what-if scenarios, AI action plan |
| | Optimizer | Recommends cards for your lifestyle and spending |
| Plan | Travel | Transfer partners and point values for each rewards program |
| | Goals | Savings / purchase goals with progress and a job finder |
| | Opportunities | Upload a resume → certifications and freelance ideas; hobbies → ways to earn |
| | Split | Split a bill |
| Tools | Card Strategy, Debt Planner, Net Worth, Achievements | 5/24 tracker, avalanche vs snowball, assets minus debt |

---

## Project structure

```
app/
  page.tsx                  the whole client app (screens are functions: Home, Cards, CreditOptimizer, ...)
  layout.tsx, globals.css   page shell and global styles
  api/
    chat/route.ts           Advisor chat → Claude (with web search)
    credit-analyze/route.ts Credit "AI" tab → Claude explains the model's output as JSON
    opportunities/route.ts  Resume PDF / hobbies → Claude (structured tool output, issuer allow-list)
    delete-account/route.ts Verifies the user's token, then deletes via Supabase admin
    forgot-password/route.ts
components/SkillsAdvisor.tsx  Opportunities screen
ml/
  train_credit_model.py     reproduces the credit model's coefficients
  requirements.txt
docs/model-training.md      how the model was built and evaluated
supabase/schema.sql         database tables + row-level security
```

## Reproducing the ML model

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r ml/requirements.txt
python ml/train_credit_model.py          # prints the exact FEATURE_STATS used in app/page.tsx
python ml/train_credit_model.py --xgb    # also XGBoost (AUC ≈ 0.87) + SHAP importances
```

Logistic regression test AUC ≈ **0.843**. Details: [docs/model-training.md](docs/model-training.md).

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm ci` fails | Check `node -v` is ≥ 18.17. Delete `node_modules` and retry. |
| AI screens say "not configured" | `ANTHROPIC_API_KEY` missing from `.env.local`. Restart `npm run dev` after editing it. |
| AI error about the model | Set `ANTHROPIC_MODEL` in `.env.local` to a current Claude model name. |
| Port 3000 busy | `npm run dev -- -p 3001` |
| Python: `externally-managed-environment` | Use the venv commands above. |

# Credit score model: how it was trained

The Credit Score Optimizer runs a logistic regression in the browser
(`scoreProfile()` in `lib/creditModel.ts`; the server uses the same code).
Every number in its `FEATURE_STATS` table and `MODEL_INTERCEPT` comes from `ml/train_credit_model.py`, and running
that script prints exactly the same values.

## Reproduce it

Step-by-step commands for Mac, Windows and Linux are in the README
([Step 9](../README.md#step-9-train-the-credit-model-yourself-optional)).
In short, inside a Python virtual environment:

```bash
pip install -r ml/requirements.txt
python ml/train_credit_model.py
```

The logistic regression trains in about 10 seconds. For the XGBoost + SHAP
analysis (about 1 minute), install `ml/requirements-xgb.txt` instead and add
`--xgb`.

The script downloads the dataset to `ml/data/cs-training.csv` on first run and
checks its SHA-256, so everyone trains on the same file.

## Dataset

Kaggle "Give Me Some Credit" (`cs-training.csv`): 150,000 borrowers, 10 input
features, target `SeriousDlqin2yrs` (a 90+ day delinquency within two years).
The default rate is 6.7%, so the classes are imbalanced. We measure with AUC rather
than accuracy, because predicting "no default" for everyone would already be 93% accurate.

## Pipeline

| Step | What | Why |
|---|---|---|
| 1. Clean | Drop the single `age = 0` row | Impossible value |
| | Replace 96/98 in the three late-payment columns with that column's real max (13, 11, 17) | 96/98 are placeholder codes, not counts |
| | Clip utilization at its 99th percentile | Max was 50,708, which is data-entry noise |
| | Clip DebtRatio at 3 | Max was 329,664; the app's slider is 0–3, so the coefficient must be in the same units |
| 2. Split | 80/20, stratified on the target, `random_state=42` | Same default rate in both halves; reproducible |
| 3. Impute | Missing income (19.8%) and dependents (2.6%) filled with the **training** median | Using test data here would leak information |
| 4. Scale | `StandardScaler` fit on training data | Makes coefficients comparable across features |
| 5. Fit | `LogisticRegression(max_iter=1000)` | Simple enough to port to ~15 lines of JavaScript |

## Results

| Model | Test AUC | Used where |
|---|---|---|
| Logistic regression, 10 raw features | **0.843** | In the app (`calcScore`) |
| XGBoost + 4 engineered features | 0.870 | Analysis only (SHAP) |

XGBoost scores higher, but it is hundreds of trees and can't run as a few lines in
the browser. The logistic regression gives up about 0.03 AUC, and in exchange it is
instant, works offline and is easy to explain.

### Fitted coefficients (per one standard deviation)

| Feature | Coefficient | Reading |
|---|---|---|
| utilization | +0.816 | Strongest risk driver |
| income | −0.256 | Higher income → lower risk |
| late30 | +0.300 | |
| late90 | +0.267 | |
| age | −0.227 | Older → lower risk |
| openLoans | +0.148 | |
| late60 | +0.119 | |
| realEstate | +0.081 | |
| dependents | +0.072 | |
| debtRatio | +0.016 | Almost no independent effect once capped |

### SHAP (XGBoost, mean |SHAP| share)

Utilization comes first (about 25%), then the engineered **delinquency × utilization**
interaction (about 19%) and total delinquencies (about 16%). High utilization and missed
payments together are much worse than either one on its own.

## From probability to a 300–850 score

```
log_odds = intercept + Σ coef_i × (x_i − mean_i) / std_i
p_default = 1 / (1 + e^(−log_odds))
score = clamp(300, 850, round(850 − 550 × p_default^0.4))
```

The probability is the real model output. The mapping to 300–850 is our own design
choice, because FICO's formula isn't public. The 0.4 power spreads out the low-risk end,
where most people are. Risk labels use the same bands as the score
(`SCORE_BANDS` in `lib/creditModel.ts`):

| Score | Band | Risk label | Default probability |
|---|---|---|---|
| 750–850 | Excellent | Very Low | under 1.4% |
| 700–749 | Good | Low | 1.4–3.9% |
| 650–699 | Fair | Moderate | 3.9–8.0% |
| 600–649 | Poor | High | 8.0–13.9% |
| 300–599 | Very Poor | Very High | over 13.9% |

The training data's average default rate (6.7%) lands in "Fair".

## Updating the model

Change the cleaning or features in `ml/train_credit_model.py`, rerun it, and paste
the printed `FEATURE_STATS` block into `lib/creditModel.ts`. The script also writes
`ml/model_coefficients.json`, `ml/metrics.json` and `ml/parity_cases.json`
(scikit-learn's predictions for six reference profiles).

Two checks keep the app and the model in sync:

- `python ml/check_parity.py` compares the app's numbers with the retrained model.
- `npm test` checks that `scoreProfile()` gives the same default probability as
  scikit-learn for every profile in `ml/parity_cases.json` (within 0.001).

Small differences in the last decimal (for example an AUC of 0.8433 vs 0.8435) can
come from different scikit-learn versions. The coefficients are the same.

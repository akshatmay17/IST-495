// lib/creditModel.ts -- the credit score model that runs in the browser.
//
// Where it is used:
//   - components/screens/CreditOptimizer.tsx (the Credit screen: live score,
//     factor bars and what-if scenarios)
//   - app/api/credit-analyze/route.ts (the server recalculates the score
//     before asking Claude to explain it)
//   - tests/unit/creditModel.test.ts (checks it matches scikit-learn exactly)
//
// How the numbers get here: ml/train_credit_model.py trains the model in
// Python and prints the means, standard deviations and coefficients; they
// are pasted into FEATURE_STATS and MODEL_INTERCEPT below.

/* ── ML Scoring Engine ──────────────────────────────────────────────
   Real logistic regression trained on the "Give Me Some Credit" dataset
   (Kaggle, 150,000 consumer records, 10 features). Train/test split:
   80/20 stratified, random_state=42. Test-set AUC: 0.843.
   Coefficients below are the actual fitted weights (StandardScaler-
   normalized), not estimates. See docs/model-training.md and
   ml/train_credit_model.py for the full pipeline (cleaning, feature engineering, SHAP analysis). ── */
// For each input: its mean and standard deviation in the training data (used
// to standardize the input, exactly like scikit-learn's StandardScaler) and
// the weight ("coef") the logistic regression learned for it.
// A positive coef means a higher value raises the risk of default (e.g.
// utilization); a negative one lowers it (e.g. age, income).
export const FEATURE_STATS = {
  utilization: { mean: 0.3201, std: 0.3521, coef: 0.8158 },
  age:         { mean: 52.315, std: 14.7586, coef: -0.2269 },
  late30:      { mean: 0.2685, std: 0.8812, coef: 0.3002 },
  debtRatio:   { mean: 0.8864, std: 1.1056, coef: 0.0159 },
  income:      { mean: 6410.11, std: 10951.65, coef: -0.2555 },
  openLoans:   { mean: 8.4637, std: 5.1529, coef: 0.1476 },
  late90:      { mean: 0.1205, std: 0.8627, coef: 0.2665 },
  realEstate:  { mean: 1.0196, std: 1.1355, coef: 0.0808 },
  late60:      { mean: 0.0849, std: 0.5687, coef: 0.1187 },
  dependents:  { mean: 0.7362, std: 1.1076, coef: 0.0723 },
};
// The model's starting log-odds before any input is added (the bias term).
export const MODEL_INTERCEPT = -3.1815;

/** The ten inputs the model uses, in the app's units. */
export type CreditInputs = {
  utilization: number; // revolving balance / limit, 0-1+ (capped at 3)
  age: number;
  late30: number;      // count of 30-59 day lates (capped at 10)
  late60: number;
  late90: number;
  debtRatio: number;   // monthly debt / income as a fraction (capped at 3)
  income: number;      // monthly, USD
  openLoans: number;
  realEstate: number;
  dependents: number;
};

/**
 * Score a profile with the trained logistic regression.
 * Standardizes each input like sklearn's StandardScaler, sums
 * coefficient x z-score, applies the sigmoid to get the default
 * probability, then maps it onto 300-850. The probability is the real
 * model output; the 300-850 mapping is a design choice (FICO's formula
 * isn't public). The 0.4 power spreads out the low-risk range.
 */
export function scoreProfile(pr: CreditInputs): { score: number; risk: number } {
  // Standardize one input ((value - mean) / std) and multiply by its weight.
  // This is that feature's contribution to the log-odds.
  const z = (val: number, key: keyof typeof FEATURE_STATS) => {
    const s = FEATURE_STATS[key];
    return ((val - s.mean) / s.std) * s.coef;
  };
  // Log-odds = intercept + sum of every feature's contribution.
  // Extreme values are capped (Math.min) the same way the training data was
  // cleaned, so one silly input can't dominate the result.
  let logOdds = MODEL_INTERCEPT;
  logOdds += z(Math.min(pr.utilization, 3), "utilization");
  logOdds += z(pr.age, "age");
  logOdds += z(Math.min(pr.late30, 10), "late30");
  logOdds += z(Math.min(pr.debtRatio, 3), "debtRatio");
  logOdds += z(pr.income, "income");
  logOdds += z(pr.openLoans, "openLoans");
  logOdds += z(Math.min(pr.late90, 10), "late90");
  logOdds += z(pr.realEstate, "realEstate");
  logOdds += z(Math.min(pr.late60, 10), "late60");
  logOdds += z(pr.dependents, "dependents");

  // The sigmoid turns log-odds into a probability between 0 and 1: the chance
  // this borrower is 90+ days late within two years.
  const risk = 1 / (1 + Math.exp(-logOdds));
  // Map the probability onto the familiar 300-850 range: risk 0 -> 850,
  // risk 1 -> 300. Clamped so rounding can never leave that range.
  const score = Math.max(300, Math.min(850, Math.round(850 - 550 * Math.pow(risk, 0.4))));
  return { score, risk };
}

/** Score bands shown in the app, highest first. */
export const SCORE_BANDS = [
  { min: 750, label: "Excellent", risk: "Very Low" },
  { min: 700, label: "Good", risk: "Low" },
  { min: 650, label: "Fair", risk: "Moderate" },
  { min: 600, label: "Poor", risk: "High" },
  { min: 300, label: "Very Poor", risk: "Very High" },
] as const;

/** Default probability that maps to a given score (inverse of scoreProfile's mapping). */
export function riskAtScore(score: number): number {
  // Solve score = 850 - 550 * risk^0.4 for risk. The clamp keeps scores above
  // 850 or below 300 from producing NaN.
  return Math.pow(Math.max(0, Math.min(550, 850 - score)) / 550, 1 / 0.4);
}

/**
 * Risk label for a default probability, using the same cut-offs as the
 * score bands so a "Poor" score never shows as "Low" risk. For reference,
 * the training data's average default rate (6.7%) lands in "Fair".
 */
export function riskLevelFor(risk: number): string {
  // The first (best) band whose risk ceiling this risk fits under.
  const band = SCORE_BANDS.find((b) => risk <= riskAtScore(b.min)) ?? SCORE_BANDS[SCORE_BANDS.length - 1];
  return band.risk;
}

export type FactorImpact = { feature: string; impact: number; value: string };

/**
 * Per-feature impact by single-feature perturbation: start from a
 * typical baseline profile, swap in one of the user's values at a time,
 * and measure how far the score moves. A fast approximation of feature
 * attribution, not true Shapley values (those come from the XGBoost +
 * SHAP analysis in ml/train_credit_model.py --xgb).
 */
export function featureImpacts(pr: CreditInputs): FactorImpact[] {
  // A typical borrower used as the reference point for every comparison.
  const baseline: CreditInputs = { utilization: 0.3, age: 45, late30: 0, late60: 0, late90: 0, debtRatio: 0.35, income: 6000, openLoans: 8, realEstate: 1, dependents: 1 };
  const baseScore = scoreProfile(baseline).score;
  // [label shown in the app, input key, how to display the user's value]
  const pairs: [string, keyof CreditInputs, (v: number) => string][] = [
    ["Credit utilization", "utilization", v => `${(v * 100).toFixed(0)}%`],
    ["90+ days late", "late90", v => `${v}`],
    ["60–89 days late", "late60", v => `${v}`],
    ["30–59 days late", "late30", v => `${v}`],
    ["Debt-to-income", "debtRatio", v => `${(v * 100).toFixed(0)}%`],
    ["Age", "age", v => `${v}`],
    ["Monthly income", "income", v => `$${v.toLocaleString()}`],
    ["Open credit lines", "openLoans", v => `${v}`],
    ["Real estate loans", "realEstate", v => `${v}`],
    ["Dependents", "dependents", v => `${v}`],
  ];
  const features: FactorImpact[] = pairs.map(([label, key, fmt]) => ({
    feature: label,
    // Points this one value costs (positive) or adds (negative) compared with
    // the typical borrower.
    impact: baseScore - scoreProfile({ ...baseline, [key]: pr[key] }).score,
    value: fmt(pr[key]),
  }));
  // Biggest effect first, whether it helps or hurts.
  return features.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
}

export type Scenario = { label: string; current: number; improved: number; gain: number };

/** Counterfactual "what if" scenarios that raise the score, best gain first (max 6). */
export function whatIfScenarios(p: CreditInputs, score: number): Scenario[] {
  const scenarios: Scenario[] = [];
  // Score a changed copy of the profile and record how much it would gain.
  const add = (label: string, changed: CreditInputs) => {
    const ns = scoreProfile(changed).score;
    scenarios.push({ label, current: score, improved: ns, gain: ns - score });
  };
  // Only suggest changes that apply to this person, e.g. there is no point
  // suggesting "lower utilization to 30%" to someone already at 10%.
  if (p.utilization > 0.3) add("Reduce utilization to 30%", { ...p, utilization: 0.3 });
  if (p.utilization > 0.1) add("Drop utilization to 10%", { ...p, utilization: 0.1 });
  if (p.late90 > 0) add("Clear 90-day late payments", { ...p, late90: 0 });
  if (p.late30 > 0 || p.late60 > 0 || p.late90 > 0) add("Clear ALL late payments", { ...p, late30: 0, late60: 0, late90: 0 });
  if (p.debtRatio > 0.35) add("Lower debt ratio to 30%", { ...p, debtRatio: 0.3 });
  if (p.income < 8000) add("Increase income by 30%", { ...p, income: p.income * 1.3 });
  // Everything the user can realistically control, improved at once.
  const bestScore = scoreProfile({ ...p, utilization: 0.1, late30: 0, late60: 0, late90: 0, debtRatio: 0.2 }).score;
  if (bestScore > score + 20) {
    scenarios.push({ label: "Best achievable profile", current: score, improved: bestScore, gain: bestScore - score });
  }
  // Only show changes that actually help
  return scenarios.filter((s) => s.gain > 0).sort((a, b) => b.gain - a.gain).slice(0, 6);
}

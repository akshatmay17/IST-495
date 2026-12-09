// tests/unit/creditModel.test.ts -- tests for the credit model in
// lib/creditModel.ts.
// The most important test is the first: ml/parity_cases.json holds
// scikit-learn's predictions for six reference profiles (written by
// ml/train_credit_model.py), and the TypeScript model must give the same
// default probability for each one. This proves the app runs the trained
// model correctly. The other tests check sensible behavior: scores stay in
// 300-850, more utilization or late payments never raise the score, risk
// labels agree with score bands, and what-if scenarios only suggest helpful
// changes. Run with: npm test

import { describe, expect, it } from "vitest";
import cases from "@/ml/parity_cases.json";
import { featureImpacts, riskAtScore, riskLevelFor, SCORE_BANDS, scoreProfile, whatIfScenarios, type CreditInputs } from "@/lib/creditModel";

const typical: CreditInputs = {
  utilization: 0.35, age: 35, late30: 0, late60: 0, late90: 0,
  debtRatio: 0.4, income: 5000, openLoans: 8, realEstate: 1, dependents: 1,
};

describe("scoreProfile", () => {
  it.each(cases.map((c, i) => [i, c] as const))(
    "matches the Python model's default probability (case %i)",
    (_i, c) => {
      const { risk } = scoreProfile(c.input as CreditInputs);
      // The app rounds income mean/std to 2 decimals, so allow a tiny gap
      expect(Math.abs(risk - c.risk)).toBeLessThan(1e-3);
    },
  );

  it("always returns a score between 300 and 850", () => {
    const extremes: CreditInputs[] = [
      { ...typical, utilization: 0, late30: 0, late60: 0, late90: 0, income: 50_000, age: 100 },
      { ...typical, utilization: 3, late30: 13, late60: 8, late90: 13, debtRatio: 5, income: 0, age: 18 },
    ];
    for (const p of extremes) {
      const { score, risk } = scoreProfile(p);
      expect(score).toBeGreaterThanOrEqual(300);
      expect(score).toBeLessThanOrEqual(850);
      expect(risk).toBeGreaterThan(0);
      expect(risk).toBeLessThan(1);
    }
  });

  it("lowers the score as utilization rises", () => {
    const scores = [0.05, 0.3, 0.6, 0.9, 1.5].map((u) => scoreProfile({ ...typical, utilization: u }).score);
    for (let i = 1; i < scores.length; i++) expect(scores[i]).toBeLessThan(scores[i - 1]);
  });

  it("lowers the score for every kind of late payment", () => {
    const base = scoreProfile(typical).score;
    for (const key of ["late30", "late60", "late90"] as const) {
      expect(scoreProfile({ ...typical, [key]: 2 }).score).toBeLessThan(base);
    }
  });

  it("caps extreme inputs the same way training did", () => {
    expect(scoreProfile({ ...typical, utilization: 3 }).score).toBe(scoreProfile({ ...typical, utilization: 50 }).score);
    expect(scoreProfile({ ...typical, late90: 10 }).score).toBe(scoreProfile({ ...typical, late90: 98 }).score);
  });
});

describe("riskLevelFor", () => {
  it.each([
    [0.01, "Very Low"], [0.03, "Low"], [0.067, "Moderate"], [0.1, "High"], [0.3, "Very High"],
  ])("labels a %f default probability as %s", (risk, label) => {
    expect(riskLevelFor(risk)).toBe(label);
  });

  it("always agrees with the score band", () => {
    for (let score = 300; score < 850; score++) {
      const band = SCORE_BANDS.find((b) => score >= b.min)!;
      // a probability just inside this score's range
      expect(riskLevelFor(riskAtScore(score + 0.5))).toBe(band.risk);
    }
  });
});

describe("featureImpacts", () => {
  it("returns all ten factors, largest effect first", () => {
    const f = featureImpacts({ ...typical, utilization: 0.95, late90: 2 });
    expect(f).toHaveLength(10);
    const sizes = f.map((x) => Math.abs(x.impact));
    expect([...sizes].sort((a, b) => b - a)).toEqual(sizes);
    expect(f[0].feature).toMatch(/utilization|90\+/i);
  });

  it("reports zero impact for a profile equal to the baseline", () => {
    const baseline: CreditInputs = { utilization: 0.3, age: 45, late30: 0, late60: 0, late90: 0, debtRatio: 0.35, income: 6000, openLoans: 8, realEstate: 1, dependents: 1 };
    expect(featureImpacts(baseline).every((x) => x.impact === 0)).toBe(true);
  });
});

describe("whatIfScenarios", () => {
  it("suggests paying down utilization and clearing late payments, best first", () => {
    const p = { ...typical, utilization: 0.9, late90: 2 };
    const s = whatIfScenarios(p, scoreProfile(p).score);
    expect(s.length).toBeGreaterThan(0);
    expect(s.length).toBeLessThanOrEqual(6);
    expect(s.map((x) => x.label)).toEqual(expect.arrayContaining(["Reduce utilization to 30%", "Clear 90-day late payments"]));
    for (let i = 1; i < s.length; i++) expect(s[i].gain).toBeLessThanOrEqual(s[i - 1].gain);
    for (const x of s) {
      expect(x.improved - x.current).toBe(x.gain);
      expect(x.gain).toBeGreaterThan(0);
    }
  });

  it("suggests nothing to fix for an already excellent profile", () => {
    const p = { ...typical, utilization: 0.05, debtRatio: 0.1, income: 9000 };
    const labels = whatIfScenarios(p, scoreProfile(p).score).map((x) => x.label);
    expect(labels).not.toContain("Reduce utilization to 30%");
    expect(labels).not.toContain("Clear ALL late payments");
  });
});

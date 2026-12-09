# ml/train_credit_model.py -- see the docstring below. Steps, in order:
#   1. load   download the Kaggle data (once) and verify its checksum
#   2. clean  fix placeholder codes and extreme outliers
#   3. train  80/20 split, fill missing values, standardize, fit the model,
#             report test AUC, and write the numbers the app uses
#   4. write reference predictions the app's unit tests compare against
#   5. optional (--xgb): a stronger XGBoost model + SHAP feature importance

"""
WiseCard credit-score model: reproducible training script.

Trains the logistic regression that powers the Credit Score Optimizer
(`scoreProfile()` in lib/creditModel.ts) on the Kaggle "Give Me Some Credit" dataset,
then prints the exact numbers the app uses: per-feature mean, std,
coefficient, and the intercept.

Run from the repo root:
    python ml/train_credit_model.py                 # downloads data if missing
    python ml/train_credit_model.py --xgb           # also trains XGBoost + SHAP

Outputs:
    ml/model_coefficients.json   numbers to paste into FEATURE_STATS
    ml/parity_cases.json         sklearn predictions the JS unit tests compare against
    ml/metrics.json              test AUC and dataset facts
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
import urllib.request
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

HERE = Path(__file__).resolve().parent
DATA_PATH = HERE / "data" / "cs-training.csv"
DATA_URL = (
    "https://raw.githubusercontent.com/jalajthanaki/credit-risk-modelling/"
    "master/data/cs-training.csv"
)
# Fingerprint of the exact data file used, so anyone re-running this can
# tell whether they have the same data (and therefore the same numbers).
DATA_SHA256 = "1bd46da486a5708c58c7b01a034fae2a13b327f6f7b62ea7ba4fe3b5824b24ac"
# Fixed random seed: the split and the models come out identical every run.
RANDOM_STATE = 42

# The label: 1 if the borrower was 90+ days late within two years.
TARGET = "SeriousDlqin2yrs"
LATE_COLS = [
    "NumberOfTime30-59DaysPastDueNotWorse",
    "NumberOfTime60-89DaysPastDueNotWorse",
    "NumberOfTimes90DaysLate",
]

# Raw Kaggle column -> key used in lib/creditModel.ts FEATURE_STATS (same order as the app)
FEATURES = {
    "RevolvingUtilizationOfUnsecuredLines": "utilization",
    "age": "age",
    "NumberOfTime30-59DaysPastDueNotWorse": "late30",
    "DebtRatio": "debtRatio",
    "MonthlyIncome": "income",
    "NumberOfOpenCreditLinesAndLoans": "openLoans",
    "NumberOfTimes90DaysLate": "late90",
    "NumberRealEstateLoansOrLines": "realEstate",
    "NumberOfTime60-89DaysPastDueNotWorse": "late60",
    "NumberOfDependents": "dependents",
}


# ---------------------------------------------------------------- 1. Load
def load_data() -> pd.DataFrame:
    if not DATA_PATH.exists():
        DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
        print(f"Downloading dataset to {DATA_PATH} ...")
        urllib.request.urlretrieve(DATA_URL, DATA_PATH)
    # Compare the file's fingerprint with the expected one.
    digest = hashlib.sha256(DATA_PATH.read_bytes()).hexdigest()
    if digest != DATA_SHA256:
        print(f"WARNING: dataset checksum {digest[:12]}... differs from the expected file; "
              "results may not match the app exactly.")
    return pd.read_csv(DATA_PATH, index_col=0)


# ---------------------------------------------------------------- 2. Clean
def clean(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    # One impossible row: age 0
    # Each fix below is applied before the train/test split. They only use
    # fixed rules or the column's own distribution, not the target label.
    df = df[df["age"] > 0]
    # 96 and 98 in the late-payment columns are placeholder codes, not counts.
    # Replace them with the largest real count seen in that column (13 / 11 / 17).
    for col in LATE_COLS:
        real_max = df.loc[df[col] < 96, col].max()
        df.loc[df[col] >= 96, col] = real_max
    # Utilization has values up to 50,708 (data-entry noise): winsorize at the 99th percentile.
    util = "RevolvingUtilizationOfUnsecuredLines"
    df[util] = df[util].clip(upper=df[util].quantile(0.99))
    # DebtRatio has a huge outlier tail (max 329,664). The app collects it as a
    # 0-3 fraction, so cap it there so the coefficient is in the app's units.
    df["DebtRatio"] = df["DebtRatio"].clip(upper=3)
    return df


def impute(train: pd.DataFrame, test: pd.DataFrame):
    """Fill missing values using statistics from the training split only (no leakage)."""
    train, test = train.copy(), test.copy()
    for col in ["MonthlyIncome", "NumberOfDependents"]:
        med = train[col].median()
        for part in (train, test):
            # Remember which values were missing (these flags are not used by the
            # app's model, which only uses the ten features in FEATURES).
            part[col + "_was_missing"] = part[col].isna().astype(int)
            part[col] = part[col].fillna(med)
    return train, test


# ---------------------------------------------------------------- 3. Train
def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--xgb", action="store_true", help="also train XGBoost and run SHAP")
    args = ap.parse_args()

    raw = load_data()
    print(f"Loaded {len(raw):,} rows. Default rate: {raw[TARGET].mean():.2%}")
    print("Missing values:\n" + raw.isna().sum()[lambda s: s > 0].to_string())

    df = clean(raw)
    # 80% to train, 20% held back for testing. stratify keeps the default rate
    # (about 6.7%) the same in both parts.
    train, test = train_test_split(df, test_size=0.2, stratify=df[TARGET], random_state=RANDOM_STATE)
    train, test = impute(train, test)

    cols = list(FEATURES)
    # StandardScaler learns each feature's mean and standard deviation from the
    # training data; the model is then fitted on the standardized values. The
    # app repeats exactly this calculation (FEATURE_STATS in lib/creditModel.ts).
    scaler = StandardScaler().fit(train[cols])
    model = LogisticRegression(max_iter=1000).fit(scaler.transform(train[cols]), train[TARGET])
    # AUC on data the model never saw: the chance that a randomly chosen
    # defaulter is ranked riskier than a randomly chosen non-defaulter
    # (0.5 = guessing, 1.0 = perfect). This model scores about 0.84.
    auc = roc_auc_score(test[TARGET], model.predict_proba(scaler.transform(test[cols]))[:, 1])

    print(f"\nLogistic regression test AUC: {auc:.4f}")
    print(f"Intercept: {model.intercept_[0]:.4f}\n")
    print(f"{'app key':<12}{'mean':>12}{'std':>12}{'coef':>10}")
    stats = {}
    for col, mean, std, coef in zip(cols, scaler.mean_, scaler.scale_, model.coef_[0]):
        key = FEATURES[col]
        stats[key] = {"mean": round(float(mean), 4), "std": round(float(std), 4), "coef": round(float(coef), 4)}
        print(f"{key:<12}{mean:>12.4f}{std:>12.4f}{coef:>10.4f}")

    out = {"intercept": round(float(model.intercept_[0]), 4), "features": stats}
    (HERE / "model_coefficients.json").write_text(json.dumps(out, indent=2) + "\n")

    # Paste-ready block for lib/creditModel.ts
    print("\n// Paste into lib/creditModel.ts (replace FEATURE_STATS and MODEL_INTERCEPT)")
    print("const FEATURE_STATS = {")
    for k, s in stats.items():
        print(f"  {k + ':':<13}{{ mean: {s['mean']}, std: {s['std']}, coef: {s['coef']} }},")
    print("};")
    print(f"const MODEL_INTERCEPT = {out['intercept']};")

    write_parity_cases(scaler, model, cols)

    metrics = {"rows_raw": int(len(raw)), "rows_clean": int(len(df)), "default_rate": round(float(raw[TARGET].mean()), 4),
               "logreg_test_auc": round(float(auc), 4)}

    if args.xgb:
        metrics.update(train_xgb_and_shap(train, test))

    (HERE / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    print("\nWrote ml/model_coefficients.json and ml/metrics.json")
    return 0


# ------------------------------------------- 4. Reference predictions for tests
def write_parity_cases(scaler, model, cols) -> None:
    """Save sklearn's predictions for a few profiles. The JavaScript unit
    tests (tests/unit/creditModel.test.ts) check that the browser model gives
    the same default probability for each one."""
    # Six varied example borrowers, from very safe to very risky.
    profiles = [
        # utilization, age, late30, debtRatio, income, openLoans, late90, realEstate, late60, dependents
        [0.05, 55, 0, 0.20, 9000, 10, 0, 1, 0, 0],
        [0.35, 35, 0, 0.40, 5000, 8, 0, 1, 0, 1],
        [0.90, 28, 2, 0.80, 3200, 5, 1, 0, 1, 2],
        [1.50, 23, 5, 1.20, 1800, 3, 4, 0, 2, 3],
        [0.20, 70, 0, 0.10, 4000, 15, 0, 2, 0, 0],
        [0.60, 45, 1, 2.50, 12000, 20, 0, 3, 0, 4],
    ]
    frame = pd.DataFrame(profiles, columns=cols)
    probs = model.predict_proba(scaler.transform(frame))[:, 1]
    keys = [FEATURES[c] for c in cols]
    cases = [{"input": dict(zip(keys, map(float, row))), "risk": round(float(p), 6)} for row, p in zip(profiles, probs)]
    (HERE / "parity_cases.json").write_text(json.dumps(cases, indent=2) + "\n")


# ------------------------------------------- 5. Optional: XGBoost + SHAP
def train_xgb_and_shap(train: pd.DataFrame, test: pd.DataFrame) -> dict:
    """The stronger (non-portable) model used to study which features matter."""
    import shap
    from xgboost import XGBClassifier

    # Extra features that help a tree model find interactions, e.g. late
    # payments combined with high utilization.
    def engineer(d: pd.DataFrame) -> pd.DataFrame:
        d = d.copy()
        d["TotalDelinquencies"] = d[LATE_COLS].sum(axis=1)
        d["Delinquency_x_Utilization"] = d["TotalDelinquencies"] * d["RevolvingUtilizationOfUnsecuredLines"]
        d["IncomePerDependent"] = d["MonthlyIncome"] / (d["NumberOfDependents"] + 1)
        d["CreditLinesPerAge"] = d["NumberOfOpenCreditLinesAndLoans"] / d["age"]
        return d.drop(columns=[TARGET])

    Xtr, Xte = engineer(train), engineer(test)
    xgb = XGBClassifier(n_estimators=400, max_depth=4, learning_rate=0.05, subsample=0.8,
                        colsample_bytree=0.8, eval_metric="auc", random_state=RANDOM_STATE)
    xgb.fit(Xtr, train[TARGET])
    auc = roc_auc_score(test[TARGET], xgb.predict_proba(Xte)[:, 1])
    print(f"\nXGBoost test AUC: {auc:.4f}")

    sample = Xte.sample(5000, random_state=RANDOM_STATE)
    # SHAP values: how much each feature pushed each prediction up or down. The
    # average size per feature ranks which features matter most overall.
    sv = shap.TreeExplainer(xgb).shap_values(sample)
    imp = pd.Series(np.abs(sv).mean(axis=0), index=sample.columns)
    share = (imp / imp.sum()).sort_values(ascending=False)
    print("SHAP importance (share of total mean |SHAP|):")
    print((share.head(8) * 100).round(2).astype(str).add("%").to_string())
    return {"xgb_test_auc": round(float(auc), 4),
            "shap_share_top8": {k: round(float(v), 4) for k, v in share.head(8).items()}}


if __name__ == "__main__":
    sys.exit(main())

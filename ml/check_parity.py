# ml/check_parity.py -- see the docstring below. CI runs this after
# retraining the model from scratch (.github/workflows/ci.yml, "model" job).

"""
Check that the model numbers hard-coded in lib/creditModel.ts match the numbers
in ml/model_coefficients.json (written by train_credit_model.py).

Run from the repo root after training:
    python ml/train_credit_model.py
    python ml/check_parity.py

Exits with status 1 if anything differs, so CI fails if the app and the
model drift apart.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOLERANCE = 0.01  # the app rounds income mean/std to 2 decimals

app_src = (ROOT / "lib" / "creditModel.ts").read_text(encoding="utf-8")
trained = json.loads((ROOT / "ml" / "model_coefficients.json").read_text())

problems = []
# For each feature, find its line in FEATURE_STATS with a regular expression
# and compare the numbers within TOLERANCE.
for key, want in trained["features"].items():
    m = re.search(rf"{key}:\s*{{ mean: ([-\d.]+), std: ([-\d.]+), coef: ([-\d.]+) }}", app_src)
    if not m:
        problems.append(f"{key}: not found in FEATURE_STATS")
        continue
    got = dict(zip(("mean", "std", "coef"), map(float, m.groups())))
    for field in ("mean", "std", "coef"):
        if abs(got[field] - want[field]) > TOLERANCE:
            problems.append(f"{key}.{field}: app={got[field]} trained={want[field]}")
    print(f"  {key:<12} OK" if not any(p.startswith(key) for p in problems) else f"  {key:<12} MISMATCH")

m = re.search(r"const MODEL_INTERCEPT = ([-\d.]+);", app_src)
if not m or abs(float(m.group(1)) - trained["intercept"]) > TOLERANCE:
    problems.append(f"intercept: app={m.group(1) if m else 'missing'} trained={trained['intercept']}")
else:
    print("  intercept    OK")

if problems:
    print("\nApp and trained model differ:\n  " + "\n  ".join(problems))
    sys.exit(1)
print("\nApp model matches the trained model.")

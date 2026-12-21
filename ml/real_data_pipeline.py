#!/usr/bin/env python3
"""
PawMatch Fund — real-data ingestion pipeline (Phase 16).

Competition facts (checked 21 Dec 2026, official PetFinder.my page +
Kaggle listing): starter datasets ARE provided — PetFinder.my Adoption
Prediction (~14,993 listings, AdoptionSpeed label) and Pawpularity
(~9,912 labelled photos). Rules: no scraping/querying live PetFinder.my;
competition data for this competition only, not redistributed.

Access reality: downloading competition data needs the joined Kaggle
account (API token / notebook competition_sources). This workspace has
no Kaggle token and none was requested, so locally this pipeline reports
DATA NOT FOUND and produces NO real-data metrics. On Kaggle, attach the
competition data to the notebook and run this file unchanged: it finds
the CSVs under /kaggle/input, cleans them, maps features, splits by
shelter (leakage-safe), trains a logistic baseline for AdoptionSpeed<=1
(fast adoption) and reports metrics SEPARATELY from synthetic results.

AdoptionSpeed is a listing-outcome label, NOT adopter-pet compatibility:
a real-data model here predicts listing adoption speed, which must never
be presented as match compatibility or used as the app score without a
separately validated mapping.
"""
import glob, json, os, sys
import numpy as np

CANDIDATES = [
    "/kaggle/input/petfinder-ai-fur-good/**/train.csv",
    "/kaggle/input/**/petfinder-adoption-prediction/**/train.csv",
    os.environ.get("PAWMATCH_TRAIN_CSV", ""),
]

def find_csv():
    for pat in CANDIDATES:
        if not pat:
            continue
        hits = sorted(glob.glob(pat, recursive=True))
        if hits:
            return hits[0]
    return None

def load(path):
    import csv
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    return rows

# Feature mapping: only columns documented for the Adoption Prediction
# starter set; anything absent is skipped and reported, never invented.
NUMERIC = ["Age", "Quantity", "Fee", "VideoAmt", "PhotoAmt"]
CATEGORICAL = ["Type", "Gender", "MaturitySize", "FurLength", "Vaccinated",
               "Dewormed", "Sterilized", "Health", "Breed1", "Color1", "State"]

def build(rows):
    cols = set(rows[0].keys()) if rows else set()
    used_num = [c for c in NUMERIC if c in cols]
    used_cat = [c for c in CATEGORICAL if c in cols]
    missing = {c: sum(1 for r in rows if r.get(c) in ("", None))
               for c in used_num + used_cat}
    # one-hot categoricals capped at 20 levels each (rest -> other)
    levels = {}
    for c in used_cat:
        vals = {}
        for r in rows:
            vals[r[c]] = vals.get(r[c], 0) + 1
        levels[c] = [v for v, _ in sorted(vals.items(), key=lambda kv: -kv[1])[:20]]
    X, y, groups = [], [], []
    for r in rows:
        if r.get("AdoptionSpeed") in ("", None):
            continue
        feats = []
        for c in used_num:
            try:
                feats.append(float(r[c]))
            except (TypeError, ValueError):
                feats.append(0.0)
        for c in used_cat:
            feats += [1.0 if r[c] == lv else 0.0 for lv in levels[c]]
        X.append(feats)
        y.append(1 if int(float(r["AdoptionSpeed"])) <= 1 else 0)
        groups.append(r.get("RescuerID", "unknown"))
    return np.array(X), np.array(y), np.array(groups), used_num, used_cat, missing

def main():
    path = find_csv()
    if not path:
        print(json.dumps({
            "real_data": "NOT FOUND locally",
            "reason": "Competition starter data requires the joined Kaggle "
                      "account (notebook competition_sources or API token); "
                      "no token in this workspace, none requested.",
            "real_metrics": None,
            "next": "Attach petfinder-ai-fur-good data in the Kaggle "
                    "notebook and run this file unchanged.",
        }, indent=1))
        return 0
    rows = load(path)
    X, y, groups, used_num, used_cat, missing = build(rows)
    print(f"rows={len(rows)} usable={len(y)} features={X.shape[1]} "
          f"positive_rate={y.mean():.3f}")
    print("numeric:", used_num, "categorical:", used_cat)
    print("missing per column:", missing)
    # shelter-group split (no rescuer leakage), seed 42
    rng = np.random.default_rng(42)
    uniq = rng.permutation(np.unique(groups))
    test_g = set(uniq[: max(1, len(uniq) // 5)].tolist())
    te = np.array([g in test_g for g in groups]); tr = ~te
    mu, sd = X[tr].mean(0), X[tr].std(0) + 1e-9
    Xtr, Xte = (X[tr] - mu) / sd, (X[te] - mu) / sd
    w = np.zeros(X.shape[1]); b = 0.0
    for _ in range(400):
        p = 1 / (1 + np.exp(-(Xtr @ w + b))); g = p - y[tr]
        w -= 0.5 * (Xtr.T @ g / tr.sum() + 1e-3 * w); b -= 0.5 * g.mean()
    s = 1 / (1 + np.exp(-(Xte @ w + b)))
    order = np.argsort(s); ranks = np.empty(len(s))
    ranks[order] = np.arange(1, len(s) + 1)
    pos, neg = y[te].sum(), te.sum() - y[te].sum()
    auc = (ranks[y[te] == 1].sum() - pos * (pos + 1) / 2) / max(1, pos * neg)
    print(json.dumps({"real_data_file": path, "task": "AdoptionSpeed<=1",
                      "roc_auc": float(auc),
                      "note": "Listing adoption speed, NOT match compatibility."},
                     indent=1))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())

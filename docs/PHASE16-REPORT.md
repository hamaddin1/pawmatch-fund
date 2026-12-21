# PawMatch Fund Phase 16 — Real Data Validation + Competition Readiness (21 Dec 2026)

## Files inspected (11)
app/index.html, app/index-v2-backup.html, REPORT.md, ml/train_model.py,
ml/model_weights.json, ml/evaluation_results.json, ml/pawmatch_notebook.ipynb,
tests/qa.test.js, docs/AUDIT-SECURITY-IMPACT.md, docs/WRITEUP-SCRIPT-CHECKLIST.md,
+ official PetFinder.my competition page (web check).

## Step 2 — Model audit / reproduction
Re-ran ml/train_model.py independently: evaluation_results.json and
model_weights.json byte-identical to before. Reproduced exactly:
24,000 pairs, positive rate 0.331, 0 missing; learned ROC-AUC 0.889246,
PR-AUC 0.802775, F1 0.666189, ECE 0.077249, Precision@3 0.900,
Recall@3 0.160982, NDCG@3 0.909428, MAP@3 0.152887, coverage 0.867;
CV ROC-AUC 0.8936 ± 0.0086. Baselines: random 0.509, budget-only 0.614,
v2 hand weights 0.873. No discrepancy. These are synthetic-recovery
metrics, NOT real-world adoption performance. App weights match
model_weights.json (rounded to 4 dp in app).

## Step 3/4 — Real data
Official page confirms: "Your Choice Of Data — PetFinder.my starter
datasets, external or synthetic data, or any mix"; no scraping/querying
live PetFinder.my. Starter sets: Adoption Prediction (~14,993 listings,
AdoptionSpeed label) and Pawpularity (~9,912 labelled photos).
Limitation: downloading competition data requires the joined Kaggle
account (notebook competition_sources / API token). No token exists in
this workspace and none was requested; identity verification not done.
Therefore real-data results = NONE claimed yet. ml/real_data_pipeline.py
is ready: finds /kaggle/input CSVs, documented feature mapping, missing
report, shelter-group split (leakage-safe), logistic baseline for
AdoptionSpeed<=1. Locally it prints DATA NOT FOUND (verified); pipeline
logic proof-tested on a 200-row labelled fixture in /tmp (fixture only,
no metric claimed from it). AdoptionSpeed = listing speed, not match
compatibility — real and synthetic results stay separate. No labels or
attributes invented; no prohibited scraping.

## Steps 5–8 — Bugs found and fixed (9)
1. Sponsor claim only on top pet; other eligible top-3 pets had no
   eligibility/claim UI → per-pet eligibility + claim in each top-3 card,
   not-eligible note below 60%.
2. claimMeal accepted any pet id → unknown id rejected.
3. claimMeal accepted ineligible pets → score <60% rejected.
4. Claim record was a bare timestamp, no status → JSON record
   {pet, at, status:"simulated-claimed", mealRM}; claimStatus() added.
   localStorage is demo-only and cannot enforce real financial claims —
   server ledger with auth/fraud checks required before real money.
5. "اردو" button showed Roman Urdu, no RTL → three languages now:
   English / Roman Urdu / اردو (proper Urdu script), dir=rtl + lang=ur
   for Urdu script, aria-pressed on language buttons.
6. Pet kind/trait untranslated → kindUr/traitUr + kindUrd/traitUrd for
   all 6 pets, used in cards and table.
7. Inline onclick handlers forced CSP script-src 'unsafe-inline' →
   addEventListener + event delegation (data-claim); CSP now
   script-src 'sha256-<hash of inline script>' (hash verified by QA).
   style-src 'unsafe-inline' remains (single-file CSS; noted residual).
8. Score % rounded up (59.6% showed "60%" while ineligible) → floor.
9. Comparison table could overflow small phones → .tablewrap
   overflow-x:auto; RTL padding/text-align rules added.
Preserved: design, 6 pets, top-3, 6 inputs, explanations, warnings,
simulated sponsor labelling, local-only inference. Backup:
app/index-v3-backup.html.

## Step 9 — QA (executed)
tests/qa.test.js extended 28 → 43 tests: 43 passed, 0 failed.
New coverage: no inline handlers, CSP hash match, Urdu script + RTL
toggle, all-pet translations, invalid/ineligible/duplicate claims,
claim status, per-pet eligibility, boundary/missing inputs, table wrap.

## Step 10 — Deliverables updated
Notebook 4 → 6 cells (Phase 16 reproduction + real-data cell);
writeup/checklist QA numbers updated; this report added.

## Hosting / money / remaining
Hosting: NOT deployed (no external hosting claimed; local file only).
Expenditure: $0. No submission, no identity verification.
Remaining: free hosting link (user account tap), notebook upload to
Kaggle + attach competition data + run real_data_pipeline there,
identity verification (user's own ID), demo video, screenshots,
cost-per-1,000-users table, submit only with user approval.
Deadline 1 Mar 2027 04:59 PKT.

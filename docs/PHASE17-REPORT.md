# PawMatch Fund Phase 17 — Final Competition Readiness Audit (21 Dec 2026)

## Verdict
NOT competition-ready yet — critical tasks remain (real-data run on Kaggle,
notebook upload, demo video, identity verification, screenshots, final
writeup, submission approval). Nothing below claims otherwise.

## 1. ML — reproducibility verified again
Re-ran ml/train_model.py: evaluation_results.json + model_weights.json
byte-identical. Synthetic (seed 42, 24,000 pairs, positive 33.1%):
ROC-AUC 0.889246, PR-AUC 0.802775, F1 0.666189, ECE 0.077249,
Precision@3 0.900, Recall@3 0.160982, NDCG@3 0.909428, MAP@3 0.152887,
coverage 0.867; CV ROC-AUC 0.8936 ± 0.0086. Baselines: random 0.509,
budget-only 0.614, v2 hand weights 0.873. Synthetic-recovery metrics only —
NOT real adoption performance. No leakage path in synthetic pipeline
(features are fit scores, label generated before split, seed fixed).

## 2. Real data — NONE claimed
ml/real_data_pipeline.py re-run locally: prints real_data NOT FOUND,
real_metrics null (verified). Downloading starter data needs the joined
Kaggle account in a Kaggle notebook; upload/run needs user approval and
was not done. No scraping, no invented labels. Synthetic and real results
remain separate; AdoptionSpeed ≠ match compatibility.

## 3. App audit — 6 issues found, 6 fixed (local; deploy pending approval)
1. Roman Urdu set lang="ur" (implies Urdu script) → lang="ur-Latn".
2. Numeric inputs had no inputmode → decimal (hours) / numeric (budget)
   for Android keyboards.
3. No meta description / favicon (Pages 404 + blank share preview) →
   added both (inline SVG data-URI paw, CSP img-src data: already allows).
4. claimMeal returned true even if localStorage write failed (private
   mode) → now returns false; no false success, duplicate integrity kept.
5. Comparison table headers unscoped → scope="col" on all 6.
6. Dead t.strong strings (unused, raw HTML) in 3 languages → removed.
CSP script hash recomputed (sha256-b2MQJuAXSHH7GVHndazvxlB1p+NUEvlebN5B3h+KFPA=);
root index.html synced byte-identical with app/index.html.
Backup: app/index-phase16-backup.html.
Preserved: design, 6 pets, top-3, 6 inputs, 3 languages + RTL,
explanations/warnings, simulated sponsor labelling, local-only inference.
NOTE: fixes are local only. Pushing to GitHub Pages is externally visible
and needs user approval — live site still serves Phase 16 build.

## 4. Security / privacy
No external resources, no API keys, no network calls (CSP default-src
'none', script hash-pinned, no inline handlers). All pet fields esc()'d
before innerHTML; no user input reflected (XSS surface clean). Personal
data never transmitted — inputs stay in page memory; only demo claim
records in localStorage, which is NOT secure financial claim protection
(server ledger + auth required before real money). Residual: style-src
'unsafe-inline' (single-file CSS, accepted, noted since Phase 16).

## 5. QA — executed
tests/qa.test.js extended 43 → 53 tests: **53 passed, 0 failed, 0 skipped.**
New: meta/favicon, inputmode, th scope, ur-Latn tag, dead-string removal,
storage-failure claim honesty, root/app sync, all-language key parity,
warnings in 3 languages, simulated labelling all languages.
Notebook code cells (2) compile-checked OK; real_data_pipeline local run OK.

## 6. Hosting — live verified
https://hamaddin1.github.io/pawmatch-fund/ fetched 21 Dec 2026 12:00 UTC:
title "PawMatch Fund — AI Fur Good demo" served. Repo
https://github.com/hamaddin1/pawmatch-fund (public). Live build = Phase 16;
Phase 17 fixes await push approval. Cost per 1,000 users: $0 (checklist).

## 7. Kaggle deliverables status
Notebook: 6 cells, reproducible locally, NOT uploaded. Writeup draft +
boy-voice demo script + checklist + cost table in
docs/WRITEUP-SCRIPT-CHECKLIST.md (doc 780 words total; final writeup must
be ≤1,500 words on Kaggle). Deadlines: entry 21 Feb 2027, final
28 Feb 2027 23:59 UTC = 1 Mar 2027 04:59 PKT.

## 8. Remaining / exact next action
1. User approval → push Phase 17 fixes to GitHub Pages (1 command).
2. Notebook upload to Kaggle + attach starter data + real-data run.
3. Demo video (boy voiceover) + YouTube; screenshots/cover.
4. Identity verification (user's own ID — user step).
5. Final writeup; submit ONLY with user approval.
Expenditure: $0. No submission, no identity verification performed.

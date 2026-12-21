# PawMatch Fund — Kaggle Writeup Draft (≤1,500 words, judge-facing)

## Problem
Shelters face two linked problems: pets returned after poor-fit adoptions, and
unpredictable food funding. Adopters choose by photo; shelters cannot fund
meals on hope.

## Solution
PawMatch Fund ranks rescue pets by learned compatibility with the adopter's
home, activity, kids, budget, daily time and experience — with a plain-language
explanation and incompatibility warnings for every recommendation. A strong
match (≥60% compatibility) makes the shelter eligible for a sponsor-funded
meal. In this demo the sponsor meal is simulated; no partnership is claimed.

## How the AI works
Logistic regression over six interpretable fit features, trained offline and
shipped as six weights + bias inside a static page — inference runs on the
adopter's phone at RM0 cost. Because competition rules forbid scraping
PetFinder.my, training data is documented synthetic data (seed 42; 400 users ×
60 pets; user-level split, no leakage). The score is a compatibility estimate,
not an adoption probability.

## Evidence (synthetic test set)
Learned model ROC-AUC 0.889, Precision@3 0.900, NDCG@3 0.909, ECE 0.077,
beating hand-set weights (0.873 / 0.871 / 0.880 / 0.419) and budget-only and
random baselines. 5-fold CV ROC-AUC 0.894 ± 0.009. QA suite 43/43 passing (Phase 16).
These metrics measure recovery of the generative function, not real adoptions.

## Impact and cost
Budget Deployment: static hosting, zero inference cost, no paid APIs.
Community Engagement: every strong match visibly funds shelter food once a
real sponsor ledger exists. Projected impact is labelled projected; a shelter
pilot would measure strong-match rate, meal eligibility, confirmed adoptions
and 90-day returns.

## Limitations
Synthetic data; six sample pets; demo claim record is per-device; real money
needs a server ledger with auth and fraud checks; budget feature needs bias
monitoring so low-income adopters are never blocked — it only affects meal
eligibility and explanation, never the right to adopt.

## Scale
Swap synthetic training for shelter-provided outcome data, add the sponsor
ledger, keep the same zero-cost in-browser model.

---
# Demo voiceover script (boy voice, ~2.5 min, simple English)
[0:00] "Every year, good pets come back to shelters. Not because they are bad
pets — because the match was wrong."
[0:15] "This is PawMatch Fund. Tell it about your home, your activity, your
kids, your budget, your time, and your experience."
[0:35] "The AI ranks six rescue pets for you. Top three first — with the
reason for every score, and a warning when something does not fit."
[1:00] "See this strong match, over sixty percent? That makes the shelter
eligible for a sponsor-funded meal. In this demo, the meal is simulated —
we claim no sponsor we do not have."
[1:25] "The model learned from documented synthetic data, because the rules
say: never scrape PetFinder. It beat our hand-made scoring — and it runs on
your phone, so every match costs zero."
[1:50] "English, Roman Urdu, or Urdu script. One tap. No money asked from the adopter first."
[2:05] "Better matches. Fed shelters. Honest numbers. PawMatch Fund — AI,
fur good."

---
# Submission checklist (deadline 1 Mar 2027 04:59 PKT)
- [x] Kaggle account + competition joined (21 Dec 2026)
- [x] App v3 (Urdu/English, explanations, simulated sponsor, claim guard)
- [x] ML pipeline + notebook + evaluation (synthetic, honest)
- [x] QA 53/53 (Phase 17), security review, writeup draft, voiceover script
- [x] Phase 17 final audit: 6 fixes local, hosting live verified, real metrics NONE claimed (docs/PHASE17-REPORT.md)
- [ ] Push Phase 17 fixes to GitHub Pages (needs user approval — externally visible)
- [x] Phase 16: metrics reproduced identical, Urdu script+RTL, per-pet sponsor claim integrity, CSP script hash, real-data pipeline ready (docs/PHASE16-REPORT.md)
- [ ] Real-data run on Kaggle (attach competition starter data, run ml/real_data_pipeline.py; report separately from synthetic)
- [x] Free hosting live link — GitHub Pages https://hamaddin1.github.io/pawmatch-fund/ (repo https://github.com/hamaddin1/pawmatch-fund, verified live 21 Dec 2026 ~16:12 PKT, title "PawMatch Fund — AI Fur Good demo")
- [ ] Kaggle identity verification (user's own ID — user step)
- [ ] Notebook uploaded public on Kaggle + run end-to-end there
- [ ] Demo video recorded (boy voiceover) + YouTube upload
- [ ] Screenshots/cover, final writeup ≤1,500 words
- [x] Cost-per-1,000-users table (below, 21 Dec 2026)
- [ ] Submit — ONLY with user approval

---
# Cost per 1,000 users (Budget Deployment evidence, 21 Dec 2026)
| Item | Cost per 1,000 users | Basis |
|---|---|---|
| Static hosting (GitHub Pages) | $0 | Free public Pages hosting; single ~22 KB HTML file |
| AI inference | $0 | Logistic regression runs in-browser on the adopter's phone; no server, no paid API |
| Database / auth | $0 | Demo claim record is per-device localStorage (simulated sponsor, labelled) |
| Bandwidth | $0 | ~22 KB page; 1,000 loads ≈ 22 MB, inside free Pages limits |
| **Total** | **$0 / 1,000 users** | Real-money version would add a sponsor ledger server — not claimed in demo |
Live demo: https://hamaddin1.github.io/pawmatch-fund/

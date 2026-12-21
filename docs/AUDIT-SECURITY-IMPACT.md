# PawMatch Fund — Phase 1 Audit + Security + Impact (21 Dec 2026)

## Phase 1 audit of v2 (found, then fixed in v3)
1. Weights hand-set, not learned → replaced with logistic model trained in
   `ml/train_model.py` (seed 42, synthetic data, documented).
2. Only 4 inputs; no experience/time → added both (6 features).
3. No incompatibility warnings → warnings now shown per pet.
4. Sponsor meal implied real → now labelled SIMULATED in EN + Urdu; no
   partnership claimed.
5. Score wording risked reading as adoption probability → honesty note added.
6. No duplicate-claim protection → one claim per pet per device
   (localStorage record; demo-level, server ledger needed for real money).
7. English only → Urdu/English toggle.
8. No all-pets comparison → 6-pet table added.
9. No input clamping for NaN/huge → clampUser added, tested.
10. No CSP → strict CSP meta added; zero external resources.

## Security review (v3)
- Static single file; no backend, no auth, no API keys, no network calls.
- CSP `default-src 'none'`; all dynamic strings escaped via esc().
- Inputs clamped; no user data leaves the device (claims in localStorage).
- Residual risks for real deployment: sponsor ledger needs a server with
  auth, rate limiting, and fraud checks before any real money moves.

## Impact framework (measured vs projected — kept separate)
- Measured now: model metrics on synthetic test; QA 28/28; RM0 inference cost.
- Projected (NOT claimed): meals funded per strong match, match quality in a
  real shelter pilot. Indicators defined for a pilot: strong-match rate,
  meal eligibility rate, shelter-confirmed adoptions, 90-day return rate.
- No adoption increase is claimed without pilot evidence.

## Evaluation (executed 21 Dec 2026, synthetic test set, 80 users x 60 pets)
| Model | ROC-AUC | PR-AUC | F1 | ECE | P@3 | NDCG@3 | MAP@3 |
|---|---|---|---|---|---|---|---|
| Random | 0.509 | 0.336 | 0.412 | 0.270 | 0.317 | 0.312 | 0.034 |
| Budget only | 0.614 | 0.418 | 0.525 | 0.151 | 0.383 | 0.381 | 0.053 |
| v2 hand weights | 0.873 | 0.767 | 0.519 | 0.419 | 0.871 | 0.880 | 0.143 |
| Learned logistic | 0.889 | 0.803 | 0.666 | 0.077 | 0.900 | 0.909 | 0.153 |
5-fold CV ROC-AUC 0.894 ± 0.009. Positive rate 33.1%, 24,000 pairs, 0 missing.
Error analysis: false negatives have decent budget/time fit but weaker
home/energy fit — model correctly prioritises living fit over money.
These numbers describe synthetic-data recovery only.

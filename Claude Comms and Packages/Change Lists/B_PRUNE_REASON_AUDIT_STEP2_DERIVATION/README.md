# B-PRUNE-REASON-AUDIT — Step 2 derivation scripts

These thirteen scripts produce every number in `Scope Files/B_PRUNE_REASON_AUDIT_PRE_AUDIT.md` (§0, §2.1–§2.4, Appendix A). They are committed so the numbers can be re-derived rather than taken on report (C-3; Step 8).

**No data is committed here.** Every input is a git blob, extracted below. The scripts only read files from the folder you pass as their first argument (`<R>`) and write their outputs into it.

## 1. Inputs — extract into an empty folder `<R>`

Pin `be3322b7641d42e33f638420647f429585d846af`; build ref `0f6f445f3`; plan ref `9d80cd991`. Run from the repo root in Git Bash:

```bash
R=<an empty folder>; PIN=be3322b7641d42e33f638420647f429585d846af; SF="Claude Comms and Packages/Scope Files"
for f in items_v3 decisions manual_extra; do git show "$PIN:scripts/inventory/$f.json" > "$R/$f.json"; done
git show "$PIN:1-system-manual/RUNNING_ISSUES.md"        > "$R/RI_pin.md"
git show "0f6f445f3:1-system-manual/RUNNING_ISSUES.md"   > "$R/RI_0f6f.md"
git show "$PIN:$SF/PRE_LIVE_INVENTORY_DRAFT.md"           > "$R/draft.md"
for r in 9d80cd991 be3322b76; do
  git show "$r:1-system-manual/SPRINT_TO_LIVE_PLAN.md"   > "$R/stl_$r.md"
  git show "$r:$SF/PRE_LIVE_SPRINT.md"                    > "$R/pls_$r.md"
done
git show "9d80cd991:$SF/PRE_LIVE_INVENTORY_WORKING.md"    > "$R/working_9d.md"
for l in CC_A CC-INFRA CC_C; do git show "$PIN:$SF/PRE_LIVE_INVENTORY_$l.md" > "$R/lane_$l.md"; done
```

## 2. Run order (from this folder; `python -I` throughout)

| # | command | reads | writes | what to expect |
|---|---|---|---|---|
| 1 | `part.py <R>` | draft.md | table88.json | `rows 88 first line 794 last 881`; 74 word-match, 6 status-cell, 7 other, 1 prefix-other |
| 2 | `recon.py <R>` | items_v3, decisions, manual_extra, table88 | uc_recomputed.json | `recomputed UNCONFIRMED from items: 74 manual UNCONFIRMED: 3 table rows: 88` |
| 3 | `base.py <R>` | items_v3, decisions | — | decided by kind: status-cell 11, word-match 75; stayed-PRUNE line per kind |
| 4 | `pop.py <R>` | items_v3, decisions, manual_extra, table88 | — | `raw PRUNE 155` (word 138, cell 17), grouped by decision and citation |
| 5 | `popq3.py <R>` | items_v3, decisions, manual_extra, table88 | population_q3.json | `keys in population: 133`; P1 69, P2 5, P3 14, P4 3, P5 39, P6 14 (P5 = every raw-PRUNE key decided PRUNE, Step-2 C-1) |
| 6 | `recon88.py <R>` | items_v3, manual_extra, population_q3, table88 | recon88.json | `rows 88 unmapped 0`; 44 population keys behind no table row (P3 8, P5 34, P4 2) — matched by issue number; the pre-audit's §2.1 gives the heading-text correction for row `:881` |
| 7 | `appx.py <R>` | population_q3, recon88, items_v3, manual_extra, decisions | appendixA.md | `rows written 133` — Appendix A before the two hand corrections the pre-audit notes for `#662` / B-FILTER-DIAG-STANDARDIZE |
| 8 | `c3.py <R> <R>/RI_pin.md pin` | RI_pin, items_v3 | c3_pin.json | `520 over 511`; 353 issue-only: agrees 250, differs 26, gone 77; word-match (F,F) 179 (T,T) 85 (F,T) 10 (T,F) 2; 141 new numbers, 54 would word-match-prune |
| 9 | `c3b.py <R> <R>/RI_0f6f.md build` | RI_0f6f, items_v3 (and `c3.py` beside it) | c3_build.json | `agree 421 differ 0 unmatched 0`; (T,T) 138 (F,F) 215; `#947` control returns `('B-GOV-CLASS-PARSE', ['947'], ['withdrawn'], 'PRUNE')` |
| 10 | `diff.py <R>` | items_v3, decisions, manual_extra, table88, uc_recomputed | — | name-level table vs recompute: 88 vs 77, common 72 |
| 11 | `neither.py <R> 9d80cd991` then `neither.py <R> be3322b76` | uc_recomputed, stl_*, pls_* | neither_*.json | neither 54 at `9d80cd991`; neither 34 at the pin; `#947` control hits the plan |
| 12 | `neither2.py <R>` | uc_recomputed, table88, working_9d, lane_* | — | pin 74: no lane reply 43; r8 table 88: no lane reply 45 |
| 13 | `neither3.py <R> 9d80cd991` then `neither3.py <R> be3322b76` | population_q3, items_v3, manual_extra, stl_*, pls_* | neither3_*.json | over the 133 population: neither 91 of 133 at `9d80cd991`; neither **66** of 133 at the pin, and the other 67 at the pin are named by the plan only (43), the after-live list only (14) or both (10); the 34 of step 11 are a subset; `#947` control hits the plan |

## 3. Proof this folder reproduces the pre-audit

Run on 2026-12-06 into a fresh folder from the blobs above, and re-run the same day after the Step-2 C-1 change to `popq3.py` (P5 widened to all 39): every expectation in §2 was met, and `table88.json`, `uc_recomputed.json`, `population_q3.json`, `recon88.json` and `appendixA.md` were byte-identical to the files the pre-audit was written from.

## 4. What the scripts re-implement, and where the originals are

`c3.py` re-implements the matcher at `scripts/inventory/issues_deep.py:16-20` and its loop `:27-41`, the joins at `scripts/inventory/unify.py:72-81` (ALIAS / ISSUE_EQUIV), and the word-match PRUNE test in `scripts/inventory/bucket_rules.py`, all read at the pin. It is a re-implementation, not the original: step 9's 421 / 0 / 0 at the build ref is what shows it matches.

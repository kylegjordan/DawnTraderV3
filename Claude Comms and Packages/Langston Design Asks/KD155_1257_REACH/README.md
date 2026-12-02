# KD-155 — #1257 reach, measured (Infra Claude, 2026-12-02)

**Kyle's question (KD-155, PM `bd95b854a`):** is the socials-sweep cursor defect (#1257) near 16 tokens or near ~408,000?
**Answer: near 408,000. 410,507 tokens skipped for good; 5,651 tokens processed twice.**

## Object and population
- **Object:** staging `/var/lib/token-watch` — `state/promote.json` (saved cursors + attempts map, `checked_at` 2026-12-02T16:45:50Z), every `births/*.jsonl` (87 files), `study/social-checks.jsonl` read up to its size at start (876,666,953 bytes), `provenance/mint-corrections.jsonl` applied.
- **Taken:** 2026-12-02T19:23:15Z, read-only, as root, 32 s wall, 368 MB peak. A followup run (started 18:19:53Z) was appending checks during the read; the saved cursor is from 16:45:50Z, so rows the live run is consuming now count as "ahead", never as skipped.
- **Population:** every births row whose `follow_reason` is `deferred` (2,300,936 rows), classified by its position against its file's saved cursor: **behind** (row ends at or before the cursor), **straddle** (cursor falls inside the row), **ahead**.

## Definitions
- **SKIPPED FOR GOOD** = distinct tokens with a deferred births row that is behind or straddling the saved cursor AND whose last check record is still `deferred` (or that have no check record at all). Those rows are never read again (`promote.py` `run()`: cursor saved as `new.base + consumed`, ~:479; `consumed` advances only on finished rows; the only backward move is the shrink reset in `_read_new`).
  - A behind, last check deferred: 410,488 · B behind, never checked: 17 · C straddle, last check deferred: 2 · **total 410,507** (410,490 still hold an attempts-map key; map size 417,641).
  - By births file: almost all from 09-27 to 11-02, ~10k–18k a day; files from 09-18..09-26 and 10-19..10-26 contribute zero (whether those files exist or were fully consumed: not investigated).
- **PROCESSED TWICE** = tokens with a check record after one whose `becomes` was final. **5,651 tokens, 6,894 extra lookups, 2 tokens whose arm label changed.**
  - Rider (`ic_kd155_dup.py`): 5,255 of them (6,184 extra lookups) have exactly ONE deferred births row, so only a cursor re-read explains them; 396 have two or more rows, all inside one file, so for those a duplicate birth is an equal explanation.

## Second read (Langston `1577773034327244943`): CONFIRMED skipped leg; CONFIRMED-WITH-SCOPE twice leg
- **Bounds on SKIPPED (both overstate; neither moves the answer):**
  (1) the duplicate-birth confound is controlled on the TWICE leg only: a mint with a behind-deferred row AND a still-ahead row is reachable but counted skipped. Ceiling 3,013 rows (`ahead|deferred`); likely ~33 (row-multiplicity excess 429, of which the rider places 396 on post-final mints).
  (2) a token whose final record (incl. `unresolved`) was later re-deferred by a re-read reads as lost though its answer is on record. Ceiling 5,651.
  **Floor with both at their ceilings: 401,843.**
- **Excluding `behind|unresolved` (565,871 rows) from "skipped" rests on a CODE READ, NOT on the control.** The control never drives the 3-attempt → `unresolved` path. The read: `promote.py` :97-105 + :438-442 (three looks, a recorded disposition, row consumed); Langston concurs on his own read. NOT exercised by the control.
- **Snapshot:** the main script read 5,651 / 6,894; the rider read the growing checks file later and saw 5,652 / 6,895. Two reads, not one snapshot.
- **For framing to Kyle:** 410k is not the whole socials gap. 569,867 more mints are `unresolved` (recorded, excludable by name). No socials fact ≈ 980,355 in total; usable labels 632,122 = 39.1% of checked (trait carriers 3,321). Fixing #1257 recovers the silent half only. And 684,998 `ahead|None` rows have never been checked (the by-file table stops at 11-02): the count grows as the sweep reaches them. Why it stops there is a HYPOTHESIS (budget break in the file loop), NOT RE-READ.
- **PASS instrument for the fix:** `stats["skipped_lines"]` (`promote.py` :480-483) counts the mid-row fragment dropped at each pass start; after the fix it must be zero from this cause. How far back the run stats are kept: NOT checked.
- Live counts are RULED ON REPORTED FACT for Langston (state dir is root-only to him); mechanism, classification and arithmetic are his own re-read.

## What a skipped token loses
Only its socials resolution and its arm label. **Its price check-ins are not lost:** `store.py:461` calls `schedule_grid(mint, created_at)` for every launch at birth, independent of the sweep (Kyle 2026-09-01, "THE ARM IS NOW A LABEL, NOT A FILTER").

## Positive controls (both PASS)
- `ic_kd155_control.py` drives the REAL `promote.run` (stubbed `providers.token_state`) on a scratch root with a predicted answer written first: file 1 rows A(no pairs) B C D; file 2 rows F1, F2 (no pairs), G sized so the saved cursor lands INSIDE F2. Run 1 cursors {12-01: 420, 12-02: 180}, L = 140. After run 1: skipped 3, twice 0. After run 2 (+E appended ahead): skipped 3, twice 2, extra lookups 2, arm changes 0, E counted ahead. Matches the prediction.
- `ic_kd155_dup.py` on a copy of the control root: {"1": 2}; after adding a duplicate D row: {"1": 1, "2": 1}.

## Fresh reader (mechanism + absence)
`REVIEWER: claim-only · "name the objects; what other states of the world are consistent" · mechanism + single caller (follow_up.py:776) + shrink-only reset + grid-at-birth all consistent; one HIT: "a mid-line cursor is unreachable, the saved position is a sum of whole rows" · re-derived y — REFUTED by the control (the sum of non-contiguous finished rows is not a row boundary; control cursor 180 lands inside F2 by construction; live straddle = 2)`.
Reader caveats kept: stranding needs a finished row after the unfinished one in the same pass (that is the population measured); code outside `token-watch/` and hand edits of the state were not searched.

## Not re-read
- The 87-file / 57-cursor gap and the zero-skip windows (09-18..09-26, 10-19..10-26): NOT RE-READ, not investigated.
- Where the earlier "16" came from: NOT RE-READ here.

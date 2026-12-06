# B-ACCUMULATION-GATE (row 125) — Step 7 first-pass verification: reproduction of the Part A evidence

Read 2026-12-06 ~21:20Z by CC-B. Object: every committed Part A instrument in this folder, re-run unchanged.
Part A ships no code and no deploy (scope §1, "Part A = desk + dt-sql only"), so verification is reproduction:
the same instrument, run again, must return the committed result, and every difference must be explained.

## 1. Cut-bounded queries (`dt-sql --csv`, stdin), 18 files

Population: every top-level `.sql` here whose text contains the cut `2026-12-06` (18 of 37). A 19th, `o4/db_ids.sql`
in the subdirectory, also carries the cut and reproduced byte-identically on Langston's Step 8 re-run. Not all of the
other top-level queries are fixed: Langston's Step 8 re-run (~21:35Z) found six that read live counts or rolling
windows and moved — `ret`, `f2_defaults`, `pa_r2`, `hotmin`, `prov_lane`, `p4_hot_check`. `prov_lane` moves DOWN
(xStock `vts-runner` 943,597 → 756,535, `rtb-refresh` 2,848 → 1,809) because its window floor advanced while a closed
xStock venue added nothing at the head, so its committed figures cannot be re-derived later in either direction.
Step 10 checks that no published Part A finding cites a figure from those six without its read time.

| result | files |
|---|---|
| byte-identical to the committed `.csv` | 16: acc_eda5, acc_fee3, acc_fee4, acc_mode, active_reg17, cell_active, cell_vts, cov_7, cov_cls, cov_drop, cov_why, p5_controls, p6_other_ctl, p6_vts, p8_cost, step0_active |
| differs, explained | 2: step0_vts, vts_out |

- **step0_vts.** Two of 13 data rows differ (the file is 15 lines: `SET`, header, 13 rows), both in the crypto shadow bucket (`shadow=t, twin=f`), both `open_at_cut`:
  state `closed` 2 → 3 and state `open` 8 → 7. Total open at the cut is 10 both times. The query labels the
  lifecycle by the cut (`not closed or closed_at >= cut`) and the `state` column by the row's state now. The row
  that moved is `shadow_crypto_spot_1796506347449_vzbfhez`, opened 2026-12-05 21:32:27Z, closed
  2026-12-06 17:13:54Z (read 21:2xZ). The committed result therefore dates its own read to between 15:51:54Z
  (the latest close it holds) and 17:13:54Z; the file carries no read timestamp. No cut-bounded count moved.
- **vts_out.** One row differs: `hot_min,vts` count 8300 → 8306. That leg counts every `vts-runner` row in
  `exit_decision_archive` with no upper bound, so it grows with time; its `min(captured_at)` is unchanged
  (2026-11-01 00:05:32.395Z). The cut-bounded `cov7d` leg is identical.

## 2. Composers

| script | inputs | result |
|---|---|---|
| `p4_hot_check.py` | committed `p4_hot_check.csv`, `p4_partitions.csv` | byte-identical `p4_hot_states.csv` |
| `p4_hot_check.py` | both re-read now (input `read_at` differs) | byte-identical `p4_hot_states.csv`, six `hot_complete`; the one composer here whose inputs moved |
| `p6_states.py` | fresh `cell_active.csv`, `p6_vts.csv` + committed rest | byte-identical `p6_states.csv` — vacuous by construction: both fresh inputs are cut-bounded and were already identical |
| `p7_verdicts.py` | the above | byte-identical `p7_verdicts.csv`; prints 36 / 1 / 39 |
| `p3_update_reach.py` | `origin/migration/aws-supabase` at `612cf23a5` | byte-identical `p3_update_reach.csv` and `p3_instrument_reach.csv` (the latter deleted from the scratch copy first, so the match is a fresh write) |

Earliest hot-tier deadline in the re-read: `exit_decision_archive_2026_11` becomes sweep-eligible
2026-12-31T00:00Z (both VTS classes). Already in pre-audit §4.4; unchanged.

## 3. UI

**No UI surface.** Part A changes no component and nothing was deployed, so no staging page can show a
difference. The nearest page that displays the ACTIVE population (paper closed trades) is on the main
Dashboard, which is off-limits (Kyle 2026-10-19); the API-versus-`dt-sql` agreement for that population is
already proved at one cutoff (`kd159_recon`).

## 4. Not established here

Reproduction shows the instruments are deterministic on a fixed cut. It does not re-prove what they measure:
that rests on the controls (`p5_controls`, `p6_other_ctl`), which reproduced byte-identically above, and on
Langston's Step 4 review. One live count flows into a composed artifact: `p6_states.py` reads `f2_defaults.csv`, whose
CALIB `n` lands in `n_eligible`, so `p6_states.csv` would not be byte-identical on all-fresh inputs.

Step 8 (Langston, Discord `1579251017831284737`): all five claims PASS on his own re-run; the corrections above are his.

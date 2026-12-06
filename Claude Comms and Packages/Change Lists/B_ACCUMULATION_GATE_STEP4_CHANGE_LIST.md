# B-ACCUMULATION-GATE — STEP 4 CHANGE LIST (Langston code review)

Row 125 · study S-ACCUM-125 · owner CC-B (NEW Claude) · written 2026-12-06.

## Dispatch header (workflow-04, the three fields)

**(i) Declared change-class:** `non_architecture` (scope line 3, verbatim: `change-class: non_architecture`).

**(ii) The non_architecture document set, row by row, at the graded ref:**

| document | state at the ref |
|---|---|
| `SCOPE` | present: `Claude Comms and Packages/Scope Files/B_ACCUMULATION_GATE_SCOPE.md` |
| `PRE_AUDIT` | present: `Claude Comms and Packages/Scope Files/B_ACCUMULATION_GATE_PRE_AUDIT.md` (your Step-2 conditions and your 18:57Z folds carried, locations below) |
| `COMPLETION_REPORT` | absent: written at Step 11 |
| `BATCH_CATALOG.md` | absent: owed at Step 10 (0 lines name the batch at the ref; the same grep finds the SCOPE, `MASTER_PLAN` and `PM_BOARD`, so the instrument speaks) |
| `PHASE_HISTORY.md` | absent: owed at Step 10 (0 lines, same control) |
| `PHASE_19_PLAN.md` | absent: owed at Step 10 (0 lines, same control) |
| `SYSTEM_MANUAL.md` | judged, N/A for the diff: no architecture, strategy, regime, filter, pipeline or formula changes; the study reads only |
| `SYSTEM_IMPACT_MAP.md` | judged: SIM:2394 and SIM:393 owed at Step 10 (pre-audit §8) |
| `SPRINT_TO_LIVE_PLAN.md` row 125 (line 482) | present; the status cell still reads queued, owed at Step 10 |
| `ADJUSTMENT_FRAMEWORK.md` register row | owed at Step 10 |
| `GOVERNANCE_EXCEPTIONS.md` F-9 row | filed at the Part-A close (pre-audit §8 item 6), not now |
| shared + own memory, your memory | owed at Step 10 |

**(iii) Step-2 reference:** the pre-audit above; your ruling PROCEED WITH CORRECTIONS, Discord `1579204835285270589`; my fold reply `1579208524070920253`; your 18:57Z reply `1579210204669804685` (C-2..C-6 OK, C-1 re-fold, four disposition-1 folds). Step-2 CI 4/4: run 47685424267 at `1d812b4c5`.

**Graded ref:** `origin/migration/aws-supabase` at the commit that carries this list (it contains all eleven Step-3 commits below). **Full diff, all eleven commits:** `/home/langston/inbox/B-ACCUMULATION-GATE/STEP4_FULL_DIFF_1df739948_to_80c23e11a.diff` (2,888 lines, sha256 `1919c261…6fcb140`, built with `git show` per commit from the object store).

**Nature of the diff:** no server code. Every file is study instrumentation under `Claude Comms and Packages/Batch Completion/B_ACCUMULATION_GATE_EVIDENCE/` (SQL run through `dt-sql`, Python that composes committed CSVs) plus the pre-audit text. Nothing deploys. Part A is desk work and `dt-sql` reads only.

**One gate:** the diff review. Items for later steps are listed at the end only so you can see they are not claimed here.

## The eleven commits (since the Step-2 CI ref `1d812b4c5`)

| # | sha | what | stats |
|---|---|---|---|
| 1 | `1df739948` | C-1..C-6 folded into the pre-audit | 3 files, +51/−27 |
| 2 | `2f3f61b73` | P-1 register by id, long-format metrics, `ctl_stamp_gap`; P-2 | 6, +323/−39 |
| 3 | `4af253ee8` | P-5 zero controls, P-6 state table | 8, +380 |
| 4 | `3a60fe5b4` | P-8 paper non-never-filled cost cells | 2, +43 |
| 5 | `5db43fb7b` | P-3 `updateClosedTrade` field reach | 3, +247 |
| 6 | `d1f46a687` | P-4 hot-only check, first cut | 7, +128/−7 |
| 7 | `2737baf7f` | folds | 1, +253/−31 |
| 8 | `37d428fca` | P-4 made partition-aware (the C-1 re-fold) | 8, +186/−67 |
| 9 | `2f87c19fc` | P-5/P-6/P-8 results + your 18:57Z folds | 1, +162/−10 |
| 10 | `a93a1335e` | P-7 verdicts, P-9 header, P-11 placement | 3, +276/−3 |
| 11 | `80c23e11a` | #220 reach narrowed after a claim-only reader | 1, +7/−2 |

Merges in between (`933902753`, `0414c20d9`) carry no batch content. This list's own commit also pins one stale cite in the pre-audit (§4.1, the Step-2 `cell_active.sql:15-21` predicate is now cited at `1d812b4c5`, where it lived).

## Your 18:57Z folds — where each landed

| your item | location at the ref |
|---|---|
| C-1 re-fold: `vts_open_trades` IS archive-before-delete (`b75-retention-sweep.ts:271`); registered-not-exercised | pre-audit :21 (cite table) and :280 (retention row); P-4 hunk 3 below |
| `first_in_epoch` needs the register exclusion | `cell_active.sql:41` (hunk 1); pre-audit :557 |
| third stale `:1165` cite (`f-g-1-venue-price-grid-fence.test.ts:182`) | pre-audit §8 item 5, :1132 (all three, fixed at Step 10) |
| `acc_eda5`: the basis cannot be split from this source | pre-audit :1055 |
| maker cells are constants, not a distribution | pre-audit :1025 |

## Load-bearing hunks

### 1. ACTIVE cell instrument — `cell_active.sql:13-43`

Register excluded BY ID (19 ids from `active_register.sql`); epoch dated by DEPLOY, with the migration stamp carried only to drive a control. Every count prints beside its predicate.

```sql
e(cls, ep, stamp) as (values ('crypto_spot', timestamptz '2026-09-15 11:59:22+00', timestamptz '2026-09-15 11:59:22+00'),
                             ('xstock_spot', timestamptz '2026-11-07 19:06:27+00', timestamptz '2026-11-07 19:06:15.245+00')),
reg(id) as (values ('b58416d3-…'), … ,('b2a1dcd3-3696-4e66-9123-6ad3f2544166')),     -- 19 ids
b as (
 select t.*, …, (t.id in (select id from reg)) in_reg, (t.opened_at >= e.ep) in_ep, (t.opened_at >= e.stamp and t.opened_at < e.ep) in_gap
   from closed_trades t join e on e.cls = t.asset_class::text, c
  where t.mode='paper' and t.opened_at < c.cut and t.closed_at < c.cut
    and t.close_reason in ('target_hit','stop_hit','trailing_stop_hit','max_holding_period','guardrail','engine_stop_cleanup','manual_stop','reset')
)
   ('n_total_in_epoch','not in register, opened_at >= deploy boundary',             not b.in_reg and b.in_ep),
   ('w_net_pnl',       'not in register, in epoch, net_pnl is not null',            not b.in_reg and b.in_ep and b.net_pnl is not null),
   ('first_in_epoch',  'not in register, in epoch: min(opened_at)',                 not b.in_reg and b.in_ep),
   ('ctl_stamp_gap',   'opened between epoch stamp and deploy boundary (control, expect 0)', b.in_gap)
```

Result: re-run by id compared cell by cell with the Step-2 predicate run, 20 cells in both, 0 differing values. `ctl_stamp_gap` reads 0 in every cell, but the 12 crypto ACTIVE zeros are vacuous (the stamp equals the epoch start at `cell_active.sql:14`, so the gap is empty by construction). The control reaches only the 8 xStock ACTIVE cells and the 24 VTS cells; for xStock ACTIVE the stronger evidence is the earliest in-epoch open, 2026-11-09 15:06:16Z, about 44 h after the deploy boundary. *(Corrected at Step 10, Langston Step 4 C-3; it read "= 0 in all 20 cells".)*

### 2. The verdict rule — `p7_verdicts.py:55-66` and `p6_states.py:44-49`

```python
def state(n_el, n_wf):                    # p6_states.py
    if n_el == 0:  return 'zero_eligible'
    if n_wf == 0:  return 'missing_field'
    return 'observed'

    if st == 'zero_eligible':             # p7_verdicts.py
        verdict, proj = 'STRUCTURALLY UNOBSERVED', 'none (no eligible outcome in the window)'
    elif st == 'missing_field':
        verdict, proj = 'STRUCTURALLY UNOBSERVED', 'none (eligible rows, none field-present; rate zero)'
    elif st == 'observed':
        verdict = 'FLOOR NOT REGISTERED'
        proj = 'owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor'
        rate = f'{n_wf / days * 30:.2f}'
    else:
        raise SystemExit(f'unknown P-6 state {st!r}')
assert len(out_rows) == 76               # 38 cells x 2 populations, nothing dropped
```

`n_with_field` is `net_pnl is not null` for ACTIVE and "an `exit_decision_archive` row exists" (`n_linked`) for the VTS. Result (76 rows): ACTIVE 18 STRUCTURALLY UNOBSERVED (all zero_eligible) / 20 FLOOR NOT REGISTERED; VTS 21 zero_eligible + 1 missing_field = 22 STRUCTURALLY UNOBSERVED / 16 FLOOR NOT REGISTERED. The one missing_field cell is VTS crypto `sma_trend_ride`: 1 eligible row, 0 linked, unlinked reason `md_expiry`. **Dry run, pre-restart, NOT decision-grade. No floor is chosen (scope :101).**

### 3. P-4 hot-only check, partition-aware and fail-closed — `p4_hot_check.py:84-131`

Plain tables age rows on a day-floored cutoff; the partitioned `exit_decision_archive` ages whole children by NAME (`sweep-slicing.ts:97-131`, `:146-152`). A key that is absent or not a positive number, an unclassifiable child, a name/bound mismatch, or a catalog kind that differs from the sweep spec each REFUSES the cell.

```python
        if kind[t] != SWEEP[t]:            …'refused_kind'…;      continue
        if not d['key_name'] or d['key_type'] != 'number' or float(d['key_value']) <= 0: …'refused_key'…; continue
        if bad[t]:                          …'refused_partition'…; continue
            else:
                elig = [(c, eligible_from(c[1], c[2], c[3], days)) for c in ch]
                live = [c for c, x in elig if x > at]
                gone = [c for c, x in elig if x <= at]          # eligible but not yet dropped counts as GONE
                assert not live or not gone or max(c[2] for c in gone) < min(c[2] for c in live), 'not monotone'
                key_edge = min(c[2] for c in live) if live else at
                c, until = min(((c, x) for c, x in elig if c[3] > e0), key=lambda y: y[1])
            hot = max(key_edge, data_edge)
            state = 'hot_complete' if hot <= e0 and at < until else 'expired_hot_warm_read_owed'
        # POSITIVE CONTROL: one second before hot_until and at hot_until must flip
        ctl_before, ctl_at = decide(until - timedelta(seconds=1))[5], decide(until)[5]
        assert ctl_at == 'expired_hot_warm_read_owed'
```

Result: all six (population, class, table) rows `hot_complete`; every control flips. The binding expiry is the `exit_decision_archive_2026_11` child, hot until **2026-12-31 00:00Z**; the two trade tables run into 2027. So the VTS outcome read must happen before 2026-12-31 or it becomes a warm read.

## Judgement calls to attack

1. **missing_field → STRUCTURALLY UNOBSERVED.** Scope §3 item 5 names "no eligible outcome in its window". I apply it to a cell with eligible rows but none carrying the field, on the ground that the field-present rate is zero so a projection has the same empty denominator. One cell turns on this. Rule it, or give it its own verdict.
2. **FLOOR NOT REGISTERED as a fourth verdict.** The scope's three verdicts (MET, UNDERPOWERED, STRUCTURALLY UNOBSERVED) all need a floor, and no consuming row (126–154a) has registered one. I print the rate and withhold the verdict rather than borrow the KD-159 illustration of 30.
3. **Epoch by deploy, not by the stamp.** xStock: deploy 19:06:27Z vs migration stamp 19:06:15.245Z. `ctl_stamp_gap` shows 0 rows in the 12 s, so the choice moves no count today; the control exists so a future read sees it if it ever does.
4. **P-4 treats an eligible-but-not-dropped child as gone.** That is fail-closed: it can only make a cell report "warm read owed" early, never count from a child the next sweep may drop.
5. **The monotone assert.** The hot edge as one boundary depends on children becoming eligible oldest-first; the assert stops the run if they do not.
6. **#220 reach (commit 11).** Narrowed after a claim-only reader: the original window ended by 2026-04-03 11:37:46Z (`RUNNING_ISSUES.md:968`); its effect is on the COUNT of VTS rows (`:3157`), not on fields of written rows; in-window recurrence measured only for 10-02..10-08, 0 hits with an `Error` control (`:3159`); the rest owed at Part B. `#1178` is separate and touches the REJECTED population only. REVIEWER record at pre-audit :1064.

## Not claimed here

- The KD-163 warm read (no cell needs it at this cut).
- The VTS outcome read after 2026-12-31 00:00Z (P-4 says it becomes warm then).
- Part B: the serving build and restarts INSIDE each window, and the #220 daily error-file count with its `Error` control.
- P-10 (row 152's consumer of this study).
- Step 10 items listed in field (ii).

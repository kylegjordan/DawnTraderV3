# B-DISK-HEADROOM — COMPLETION REPORT

- **Batch:** `B-DISK-HEADROOM` · owner CC-INFRA (Infra Claude; INFRA Codex during the Codex shift) · `SPRINT_TO_LIVE_PLAN.md` row 6 · Kyle's decision 2026-09-28: the 1-minute bars keep 30 days hot instead of 365.
- **CHANGE-CLASS: non_architecture** (scope header).
- **Record:** `Scope Files/B_DISK_HEADROOM_SCOPE.md` · `Scope Files/B_DISK_HEADROOM_PRE_AUDIT.md` (Step 2 approved by Langston 2026-11-07 at `434d08731`) · `Change Lists/B_DISK_HEADROOM_CHANGE_LIST.md` (P5–P11, Step 9, Step 10 — the evidence record).
- **Live:** no app deploy belongs to this batch. The flip is three governed rows in the retention table, written 2026-11-11 08:34:12–14Z (`updated_by` "B-DISK-HEADROOM OBJ-4"), read back 30/30/30 at 2026-12-01 10:25:28Z. Reader gate passed at deployed ref `957b13fde` (P8); pre-flip ref `6a1c3f038`, CI `42987581088` 4/4.
- **Step 10:** governance at `c0d501003`. Langston ruled on the OBJ-1 figure 2026-12-01 10:50:06Z (Discord `1577275586005569537`): hold **DISCHARGED**, `Review = Approved`, re-derived by him (not ruled on reported fact), with five fixes folded in below.
- **Status: CLOSED 2026-12-01** on Langston's Step 11 confirmation (Discord `1577280250356961321`, conditional on Test Suite green — met).

> **No scaffolding.** The 30-day window is live and has already run two production sweeps (Nov 12 and Dec 1).

> Claims labelled **NOT RE-READ** were not handed to a fresh reader (one-pass rule); Langston is their second pass.

---

## 0. OPEN ITEMS — STATED FIRST, EACH WITH ITS HOME

| # | item | why it is open | home (owner) | closes when / fails when |
|---|---|---|---|---|
| 1 | **The floor-growth rate is a band from one 24-day interval, not a steady-state rate** | the four largest growing tables are each outside steady state (§2.2); Langston, Step 10 ruling fix 1–2 | carried on `SPRINT_TO_LIVE_PLAN.md` row 7 (`Install the context_bridge_log 14-day TTL job`, Infra Claude, QUEUED) — one line added there; disposition (2), no new slot | **closes** when the Jan 1 peak is read with the same family query and the second interval is published against this band; **fails** if that interval falls outside 1.72–2.26 GiB/mo without a named cause |
| 2 | **Why the Dec 1 peak landed ~31 GiB below the predicted range** (the OBJ-1 finding, §2.1) | part of the gap is B-DB-SIZE-RELIEF's separate `signal_eval_archive` cut, which is that batch's to measure | `B-DB-SIZE-RELIEF`'s Dec 2 comparison (its owner) | closes when that batch publishes its Dec 2 comparison; this report makes no claim about the split |

---

## 1. OBJECTIVES — YES / NO / PARTIAL

| objective | result | evidence |
|---|---|---|
| **OBJ-1** headroom in months, from the measured peak and the measured floor growth | **YES, with a finding** | Peak 116,629,998,739 B (108.620151 GiB) at 2026-12-01 02:05:03Z. Floor growth attributed by family (change list §Step 10) and re-derived by Langston at 10:40:53Z (residual 13,572,140,179 B; +507,904 B on mine in 715 s). Published as a **band**: **≈40–53 months against 200 GiB, ≈34–45 against 186.26 GiB** (§2). **Finding:** the peak is outside the pre-registered 139–151 GiB with-flip range — the scope says *"A peak outside the range is a finding"* (§2.1). |
| **OBJ-2** no reader needs more than 30 days of bars | **YES** | Reader census, pre-audit §1.6, with positive control `rolling_30d` (R1). P8 reader gate PASS at `957b13fde`: only two reader files changed since the census, neither adds a lookback. |
| **OBJ-3** archive-then-drop proven in two stages before the flip | **YES** | Stage A (P5, 2026-11-08): run `fa3742f3-d521-445e-abb0-50801f7b07af`, 7 of 7 dropped, 0 failed, 6,703,693,824 B freed exactly; manifests matched source counts; 208 sampler ticks, 0 lock waits; restored to 365. Stage B (P6, 2026-11-11): run `debd1b0e-a60b-4665-aac8-e778a9d7cb90`, 22 of 22, 0 failed, 28,351,709,184 B; 21 manifests, 3,000,011 rows; May 1 rehydrate 113,256 rows, checksum match; 515 ticks, 0 waits; restored to 365. Step 8: Coltrane CONFIRMED at `10d95d3f8d893f2baad034fa9e9e5d4064241a58` (P7). |
| **OBJ-4** the window set to 30 and proven in production | **YES** | Three rows at 30 on the six-column key, one row each, read back (P9). Production proof Nov 12 (P10): run `68a8acba-7a36-47d2-9a48-d3d109ec1590`, 19 of 19, 0 failed, 18,517,155,840 B; 14 manifests, 35,493,363 rows; dropped children absent with October controls present; 528 ticks, no waiters. Second sweep Dec 1: run `361cb843-f748-417b-9f86-1b525bdb948f`, 14 of 14 drops, 23,788,199,936 hot bytes freed, 104 of 104 manifests verified. |
| **OBJ-5** governance and the disk alert | **YES** | `STORAGE_POLICY.md` §3 bar row set to 30 and marked executed; System Manual bar row (Step 10, `c0d501003`). Disk alert `c0a0b00d-4868-41e5-b8b3-8c8adaff6724` was resolved 2026-11-11 07:32:15Z on measured size (evidence `5c5bfa516`, by codex-a) — resolved on measurement, never acked, as the objective requires. |

---

## 2. THE OBJ-1 RESULT IN FULL

### 2.1 The finding — the peak missed the predicted range, on the safe side
The pre-audit predicted a Dec 1 peak of about 139–151 GiB with the flip. The measured peak was **108.620 GiB**, about 31 GiB lower. The scope pre-registered *"A peak outside the range is a finding,"* so it is recorded as one.
- **Part of the cause is known and is not this batch's to measure:** B-DB-SIZE-RELIEF separately cut `signal_eval_archive` (39.535 → 19.524 GiB across the interval). Its Dec 2 comparison owns the split (item 0.2).
- **Why the months figure is still publishable today:** the miss is in the direction of *more* headroom. A peak above the range would have shrunk the months figure and held it; one below only widens it.

### 2.2 Floor growth — a band, and why it is not a steady-state rate
**Object and population:** the "floor" is the whole database less the **15** partitioned families listed in the Nov 7 baseline (pre-audit `:93`). Everything else — about 209 non-partitioned tables, plus `xstock_bar_aggregate_revision` (3.1 MB), which was not in the Nov 7 list — sits in the residual at both endpoints.

| window | residual change | rate | months vs 200 GiB | months vs 186.26 GiB |
|---|---|---|---:|---:|
| Nov 7 06:59Z → Dec 1 10:28:58Z (24.146 days) | 11.275 → 12.6396 GiB | 1.720 GiB/mo | 53.1 | 45.1 |
| Dec 1 02:05Z peak gap → 10:28:58Z (30,234.6 s; caveat-3 leg) | 12.614 → 12.640 GiB | 2.26 GiB/mo | 40.4 | 34.4 |
| Dec 1 10:28:58Z → 10:40:53Z (715 s; Langston's re-run) | +507,904 B | ≈1.74 GiB/mo | ≈52.5 | ≈44.6 |

**Published: ≈40–53 months against 200 GiB; ≈34–45 against 186.26 GiB.** The months formula is the scope's: (cap − measured peak) ÷ monthly floor growth. The two short windows are minutes-to-hours long, and the 2.26 figure rests on residuals rounded to three decimals, so they bound the spread rather than measure the rate.

> **PREVIOUSLY STATED** (Step 10, `c0d501003`): ≈53.1 months against 200 GiB and ≈45.1 against 186.26 GiB, as single figures. **NOW:** a band of ≈40–53 and ≈34–45. **REASON:** three windows give three rates (1.72–2.26 GiB/mo); Langston's Step 10 ruling, fix 1.

*(Reviewer note: the ruling gives the 24-day rate as 655 B/s; 1.3646 GiB over 24.146 days is ≈702 B/s, which is the 1.720 GiB/mo both of us confirmed. The band is unchanged by this.)*

**Why 1.720 GiB/mo is a correct measurement of the last 24 days but not a steady-state rate** (Langston measured each of these himself at 10:4xZ; fix 2):
- `xstock_qd_probe_history` (3,677,421,568 B): first rows 2026-09-02 04:10:02Z, flat at 135,072 rows a day, 90-day window ⇒ it was **filling** for the whole interval and reaches its window boundary about now, after which it should plateau.
- `amr_decision_ledger` (1,051,320,320 B): first rows 2026-09-02 02:36:39Z, 90-day prune (`STORAGE_POLICY.md:57`) ⇒ same position.
- `rtb_shadow_pool_members` (1,366,827,008 B): episodic (per-day 179,021 / 20,906 / 8 / 1,026; last write 2026-11-30 21:03:16Z) ⇒ not a rate.
- `context_bridge_log` (3,632,865,280 B): 2,743 rows a day on 2026-04-01 → 62,728 on 11-30, a 23× rise, and its TTL job was never scheduled (`STORAGE_POLICY.md:219`, `#169`) ⇒ **unbounded and accelerating.** This is the term that can break the band upward, which is why plan row 7 (its TTL job) carries the second interval.
So the rate holds two terms about to level off, one episodic and one accelerating.

### 2.3 Which families are steady-state evidence (corrects Step 10's "every fixed-window family held flat or shrank")
That sentence mixed two populations (fix 3). Split:
- **Unchanged window across the interval — five families, the steady-state evidence:** `crypto_perp_ticker_snap` −0.022, `crypto_perp_ohlc_1m` +0.078, `switch_on_shadow_evidence` −0.006, `macro_feed_archive` −0.005, `exit_decision_archive` −0.002 GiB. Largest move 0.078 GiB in 24 days.
- **Window moved inside the interval — eight families, attributed:** the three bar families (this batch's flip), `signal_eval_archive` (B-DB-SIZE-RELIEF), and `signal_eval_provenance`, `pair_scan_archive`, `crypto_spot_ticker_snap`, `xstock_perp_ticker_snap` (now at 17 leaves).
- **Two not attributed to a window change — `xstock_spot_ticker_snap` −1.505 and `xstock_bar_revision_event` −1.130 GiB.** Named cause, **consistent in sign and size but not proven:** both are daily-partitioned xStock families with a fixed day-count window, and the Dec 1 window holds fewer full xStock trading days than the Nov 7 one. Read 2026-12-01 per leaf (`dt-sql`):
  - `xstock_spot_ticker_snap` (window Nov 1 → Dec 1): 19 full weekdays at ≈0.85–0.97 GiB each, plus Thanksgiving Nov 26 (0.06 GiB), the half-day Nov 27 (0.62 GiB) and partial Dec 1 (0.14 GiB). The Nov 7 window (≈Oct 8 → Nov 7) held about 22 full weekdays and no market holiday. About two weekday-equivalents short ≈ 1.7–1.9 GiB, against −1.505 measured.
  - `xstock_bar_revision_event` (window Nov 23 → Dec 1): 4 full weekdays (≈0.69–0.80 GiB each), Thanksgiving 0.13 GiB, half-day 0.46 GiB, partial Dec 1 0.13 GiB. The Nov 7 window would have held about 6 full weekdays. About one weekday-equivalent short ≈ 0.7–0.8 GiB, against −1.130 measured.
  - **Not proven because Nov 7 has no per-leaf read**; the Nov 7 figures are the baseline's rounded per-table values. US market holidays do pause the xStock cadence (`CLAUDE.md` rule 17). **NOT RE-READ.**

### 2.4 Correction — 15 families, not 16
Step 10 said `xstock_bar_aggregate_revision` "sits in neither sum." It sits **in the Dec 1 residual** by construction — the sum is the 15 Nov 7 families, so a 16th family is residual at both endpoints, as it was at Nov 7 (fix 5).

---

## 3. CI — PER JOB

| commit | what | run | TypeScript Check | Test Suite | Build | Docker Build |
|---|---|---|---|---|---|---|
| `6a1c3f038` | pre-flip ref | `42987581088` | success | success | success | success |
| `c0d501003` | Step 10 governance | `46628464783` | success | success | success | success |
| `c84fc124a` | Step 11 close | `46632431063` | success | success | success | success |

---

## 4. GOVERNANCE FILES CHANGED — COPIED FROM THE STEP 10 TIER LEDGER

**CHANGE-CLASS: non_architecture**

| document | verdict | line |
|---|---|---|
| **Tier 1** | | |
| `BATCH_CATALOG.md` | done | Step 10 entry; updated to CLOSED in this commit |
| `PHASE_HISTORY.md` | done | Step 10 entry; updated to CLOSED in this commit |
| `SPRINT_TO_LIVE_PLAN.md` row 6 | done | CLOSED with this report linked; row 7 carries the second interval |
| `PHASE_19_PLAN.md` | N/A — no row there | not a `P19-*` batch |
| shared `MEMORY.md` | N/A | no shared truth changed |
| `MEMORY_CC_INFRA.md` | done | position updated at close |
| Langston's `MEMORY.md` | done | 139,315 → 139,305 B (ceiling 143,856), via `langston-memory-write` |
| the batch `SCOPE` | done earlier | Step 1 |
| the batch `PRE_AUDIT` | done earlier | Step 2 |
| `COMPLETION_REPORT` | done | this file |
| observation column | N/A | no observation window; the second interval is carried by plan row 7 |
| session task list — `CC_INFRA_SESSION_TASK_LIST.md` | done | closed in this commit |
| session task lists — CC_A / CC_B / CC_C | N/A — not mine | |
| **Tier 2** | | |
| `SYSTEM_MANUAL.md` | done | bar row under "Per-table hot retention" |
| `SYSTEM_IMPACT_MAP.md` | N/A | no component, feeder or consumer changed; the window is a governed value the map already points at |
| `RUNNING_ISSUES.md` | N/A | nothing opened or closed by this batch |
| `CHANGES_AND_FIXES.md` | done | FIX-2026-12-01-A |
| `POST_AUDIT_ROADMAP.md` | N/A | no roadmap change |
| `ADJUSTMENT_FRAMEWORK.md` | N/A | no trading setting |
| `AUTHORITY_BASELINE.md` | N/A | no authority change |
| `STORAGE_POLICY.md` | done | line 44 bar row; §2.5 entries |
| `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | |
| `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | no onboarding learning |
| `BUILD_METHOD_PLAYBOOK.md` | N/A | |
| `LANGSTON_ARCHITECTURE.md` | N/A | |
| `CLAUDE.md` / `CONDUCT.md` | N/A | |
| `CLAUDE_MD_RULE_HISTORY.md` | N/A | |
| `DELETED_COMPONENTS_LOG.md` | N/A | nothing deleted from code |
| `MISTAKE_PATTERNS.md` | N/A | |
| `GOVERNANCE_EXCEPTIONS.md` | done | line 44 flipped to `open-retired` in this commit |
| `ALERT_HANDLING_PROTOCOL.md` | N/A | |
| `DELIVERY_BOARD_PROTOCOL.md` | N/A | |
| `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | |

Also changed in this commit: the change list (Step 10 bullets corrected for fixes 3 and 5; a Step 11 note).

---

## 5. NEW FINDINGS
- **The peak miss** (§2.1) — recorded as the OBJ-1 finding; attribution homed to B-DB-SIZE-RELIEF (item 0.2).
- **`context_bridge_log` is unbounded and accelerating** (§2.2). Already homed: plan row 7, its TTL job, owner Infra Claude. No new work.

## 6. HONEST RESIDUAL
- One 24-day interval. The band is the spread of three windows, not a rolling measurement (`CLAUDE.md` rule 13). The second interval is item 0.1.
- The Nov 7 endpoint is built from the baseline's rounded per-table values (±~0.008 GiB on the residual) and has no per-table read of the residual, so attribution *within* the residual is Dec 1-only.
- Table bloat is included on both sides.
- The two xStock families' calendar explanation (§2.3) is consistent, not proven.
- Alerts `21cacc38-ef35-46e3-8e11-22f94f993a84` and `b178ed3d-f87b-4c17-ac19-50e5c29250f0` are resolved after this push, with its sha as evidence, `--by cc-infra`.

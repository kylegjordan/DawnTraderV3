# T-W20C-SCALAR-LEG — SCOPE r3 (CC-B, 2026-12-23) — r2 `d2d327740` sent back by Langston `1585374973722230895` (C-1..C-6); supersedes r1 (`6e97a8f1c`, 2026-09-13, never ruled)

**change-class: architecture**

> **r3 (Langston C-1):** `architecture` because the two documents it adds over `non_architecture` are
> both owed: the **System Impact Map** component 6 (`SYSTEM_IMPACT_MAP.md:2404`) still names the deleted
> W2.0b harness as provenance's consumer, which OBJ-R reconnects on a different read path; and the
> **System Manual**, which §3 commits to a lane-coverage statement over `:12362`. Decision weight was
> not the reason. `DELETED_COMPONENTS_LOG` is owed too: the `:1783` row's *"R: completed replay"* gets
> an amendment. The r1 appendix stays de-marked, so this header is the only class declaration.

**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 107 (batch id already leads its cell; `PHASE_19_PLAN` 2.4-FEE-c
is history, #1126) · **issue:** `#206` · **roadmap:** 25-12 · **owner:** CC-B · **reviewer:** Langston ·
**PM routing:** `1585371261494886542` (offline, Steps 1 and 2 only, no staging read) · alert `a3610acf`
was routed to this row and resolved 2026-09-28; this scope no longer cites it as live.

---

## 0. WHY r2 EXISTS — WHAT CHANGED IN THREE MONTHS (each read at `origin/migration/aws-supabase`, HEAD `2787f3869`)

| # | r1 assumed | NOW | evidence |
|---|---|---|---|
| Δ1 | extend `scripts/b5-w20c-provenance-replay.ts` | **the harness is RETIRED.** B-DB-HELPER-RETIRE (KD-100) removed it on 2026-11-24 with disposition *"R: completed replay; retire sole-input tsconfig"* (pre-audit row 45) because it opened its own database client (`new Client({ connectionString: process.env.DATABASE_URL })`, archived copy `:121`). Archived at `1-system-manual/_archive/deleted-code/b-db-helper-retire/2026-11-24/scripts__b5-w20c-provenance-replay.ts.removed` (409 lines). | `35c2c350c`; `DELETED_COMPONENTS_LOG.md:1783` |
| Δ2 | read the hot tables directly | **KD-100: crew database reads go only through installed `dt-sql` as `dt_reader`**, and a checked-in default-deny ledger owns every direct connection surface. A rebuilt harness may not add one. | MEMORY shared truths; `CLAUDE.md` §7 |
| Δ3 | window 2026-08-01 → 09-11 (C1) | **aged out.** `signal_eval_archive` hot horizon is now **15 d** (was 30 d; B-DB-SIZE-RELIEF OBJ-1, 2026-11-11), `signal_eval_provenance` 30 d, both daily-partitioned since 2026-12-01. An INNER join sees only the shorter horizon. Older days sit in the warm tier, readable only through `server/scripts/b75-rehydrate.ts`. | `STORAGE_POLICY.md:211`, `SYSTEM_MANUAL.md:12395-12398`, `hot-horizon.ts:1-12` |
| Δ4 | constraints C1-C6 | **all void as measurements** (they describe a population that no longer exists hot). Their RULES carry: dedup + per-(arm × era) rank stride, coverage reported apart from parity, stratum named in the sentence. | r1 §4 below |
| Δ5 | `admitted` stratum is VTS-only (C5) | **row 106 B-PAPER-LANE-PROVENANCE (#1059) adds paper-lane provenance with the same `ind_*` + `settled_window_hash` fields** (`server/tests/unit/b-paper-lane-provenance.test.ts:170-178`). It is Step 5 done, **not deployed** (deploys after the first staging release, after 99b and 99c). KD-207 r4: its fields are qualified for use only **after row 100**. | plan rows 106, 99; PM `1585371261494886542` |
| Δ6 | replay surface 163 commits / 73 of 254 files (C3) | **stale** — three months of detect-path change (VPG grid at birth, B-ENTRY-GATE, others). Re-census at Step 2. | — |

⭐ **THE FIND, AND ITS DISPOSITION:** the retirement was **correct under KD-100** (the old file could not survive as written), but *"completed replay"* is not what the harness's own introducing commit says — it named a **defined exit** (this row) that was still queued. **Not a defect: a capability removed on the governed rule, owed back on the governed path.** **DISPOSITION: folded into this batch** (OBJ-R below); a cross-reference goes on `#206` at Step 10.

## 1. WHAT THIS IS FOR

Before any swept calibration number from roadmap 25-12 is trusted, replaying recorded signal evaluations
through today's detect path must reproduce the live fire/no-fire decision on **≥ 99 %** of rows (Tier-1).
It has never cleared: 70.73 % (2026-07-06), 84.07 % (2026-08-06 interim) — **different populations from
anything this batch can now read; labels, never a trend.** This batch rebuilds the harness on the governed
read path and adds the two legs the 08-06 run proved missing: **hash-verify** (recompute `swh1:` over the
snapshot bars) and **fed-scalars** (feed the persisted indicator values instead of recomputing them),
which separates *drifted-window* rows from *recompute-divergence* rows.

## 2. PROVENANCE READ (1.b) — r2 additions; r1 §2 stands

**Corpora searched (r2):** `DELETED_COMPONENTS_LOG.md`, `B_DB_HELPER_RETIRE_SCOPE.md`/`_PRE_AUDIT.md`,
`B_DB_SIZE_RELIEF_SCOPE.md`/change list, `STORAGE_POLICY.md`, `RUNNING_ISSUES.md` `#206` (head `:2470`,
update `:7135`), `SYSTEM_IMPACT_MAP.md` component 6 (`:2404`), `SYSTEM_MANUAL.md` (`:11299`, `:12362`,
`:12395-12398`), the four `T_W20C_SCALAR_LEG_*` design asks, `git log` of the retired path.

| component | tier | intent | disposition |
|---|---|---|---|
| the replay harness (retired) | 1 | introduced `1284db5dc`, quoted verbatim in r1 §2: *"…defined exit = micro-batch after the switch-on adds a settled-window integrity leg (hash or the 5 decision-time indicators) + re-accrual alert"*. B-DB-SIZE-RELIEF OBJ-3 (`bc85346f3`) then taught it to print and refuse on the hot horizon. | **(3) disconnected, should be RECONNECTED** — rebuilt on `dt-sql` (OBJ-R) |
| `signal_eval_provenance` + archiver | 2 (read) | B-NEW-53 (`eab5cc37a`) forward capture; P19-B8.5b added the indicator scalars and hash, comment `signal-eval-archiver.ts:85-92`: *"Lifts decision-replay fidelity from the measured 70.73%."* | (1) still relevant and correct |
| `hot-horizon.ts` | 2 (read) | B-DB-SIZE-RELIEF OBJ-3: *"what can a by-hand reader of the HOT tables actually see?"*; one scope filter and value test shared with the retention sweep and *"the W20C replay"* (`:18`); refuses on a missing key. | (1) — the rebuilt extract reuses `HOT_HORIZON_SQL` and the era decision |
| `b75-rehydrate.ts` | 2 (read) | the only reader of warm-tier days. | (1) — Step 2 decides whether any window needs it |
| detect path (strategy engine) | 2 (imported, not changed) | today's code is the system under test. | (1) |

## 3. ARCHITECTURAL READ (1.a)

- **SIM** component 6 keeps the consumer rule *"coverage % is reported SEPARATELY from parity %"* (r1 §3). r2 keeps it.
- **System Manual** `:12362` still reads *"Today VTS path captures admitted + sqe + tcl + strategy_internal"* and is silent on the paper lane — the governance gap r1 flagged; row 106 closes the capture side, and this batch's Step 10 states the lane coverage the harness actually measured.
- **Ledger:** `#206` owns the thread; nothing here is a new issue.

## 4. STUDY PLAN RECORD (STUDY_FRAMEWORK §1) — frozen at Step 2, before any decision-grade read

| record | r2 |
|---|---|
| Question and decision | Does today's detect path reproduce recorded live decisions on ≥ 99 % of sampled rows (Tier-1), per lane? PASS unblocks 25-12; below 99 % is **INCONCLUSIVE**, never tuned on (System Manual discipline). Overturning evidence: a hash-matched row that still diverges points at the detect path, not the data. |
| Population and source | staging, paper mode and VTS, both classes; window = the hot join horizon at the Step-2 read (≤ 15 d) unless Step 2 justifies a rehydrated warm window; **xStock closure days (Dec 24 early close, Jan 1-4) excluded and named (KD-262)**; paper stratum exists only after row 106 is live and after row 100 (KD-207 r4) — until then reported **"not measurable — no provenance rows"**, never zero. |
| Design and controls | dedup + per-(arm × era) rank-space stride (design `ba5ec4d23`, Langston conditions 1-4) with the stride mutation-proved; corrupted-bar positive control for the hash leg; same-extract determinism control; over-horizon negative control. |
| Measures and rules | primary: Tier-1 parity per lane, split by hash status, denominator in the sentence; coverage separately; realised sampling fraction per cell. |
| Run and recovery | extract = the OBJ-R runner: horizon read, `decideEraWithWarmup`, then the window extract with absolute bounds, all through `dt-sql` (a refusal or a lock `busy` stops the run and is named as which); replay offline from content-addressed files; evidence store = the batch's change list with the extract manifest hashes. Run needs a PM-cleared read session (Step 7, not Steps 1-2). |

**Edge-finding method:** not loaded — this batch changes no threshold, gate or score; the 99 % gate is existing and unchanged. The method binds the 25-12 calibration this harness unblocks.

## 5. NUMBERED OBJECTIVES (r2), each with its verification

### OBJ-R — REBUILD ON THE GOVERNED READ PATH (new in r2; restated r3 per Langston D1-D3)
**(R-a) extract = a runner plus two `dt-sql` calls, in this order:** (1) `dt-sql --csv` runs `HOT_HORIZON_SQL` **imported** from `hot-horizon.ts` (no fourth copy of the predicate — D2; if any extract SQL needs the scope filter it imports `DATA_LIFECYCLE_SCOPE_SQL` and joins that unit fence in the same commit); (2) the runner **calls** `decideEraWithWarmup` (`hot-horizon.ts:106`) on the parsed horizons and the requested window, and stops on `{ok:false}` printing its message and remedy — it never re-expresses the comparison (D1); (3) only then `dt-sql --csv -f <extract.sql>` with the window as **absolute ISO bounds passed as parameters**, never `now() - interval` (D3). The manifest records: both bounds, the horizons that justified them, per-(arm × era × lane) cell counts, **the inner-join loss per cell against the left-join denominator** (C-4 — coverage is a manifest field, not a note), `completeness_basis` per warm object if any (C-5), and sha256 of each output file. **(R-b) replay:** offline, reads only the extract files, imports today's detect path, opens **no database client**.
**VERIFY:** (a) the KD-100 ledger validator (`scripts/db-helper-retire/validate.mjs`) passes with **no new connection surface**; (b) replaying the same extract twice gives byte-identical output; (c) an over-horizon window **refuses at step (2)**, and a `dt-sql` lock `busy` exit is reported as a lock refusal, distinct from the era refusal (C-5); (d) the manifest's per-cell counts equal the rows replayed; (e) the hot-horizon unit fence counts any new predicate copy.

### OBJ-0 — THE SAMPLER (r1 OBJ-0, re-measured on the new window)
**VERIFY:** as r1, against the Step-2 window: no arm confined to a sub-period it cannot explain; realised fraction per cell with its denominator; stride neutered to `WHERE true` moves the per-day histogram toward the densest days (direction pre-registered).

### OBJ-1 — HASH-VERIFY LEG (r1, unchanged)
Every sampled row lands in exactly one of {hash-match, hash-mismatch, hash-absent}; the three sum to the denominator; a deliberately corrupted bar flips a match to a mismatch.

### OBJ-2 — FED-SCALARS LEG (r1; the field list read at the ref)
Feed `ind_vwap`, `ind_atr`, `ind_sma`, `ind_high24h`, `ind_low24h`, `ind_current_volume` (`signal-eval-archiver.ts:93-98`) into the detect path. **VERIFY (r3, Langston C-3):** a presence check cannot see the live failure, a scalar fed in and then ignored (recomputed downstream or shadowed by the bar-derived value), which would inflate parity. **Discriminating control: perturb `ind_atr` (universal reach, `signal-eval-archiver.ts:85-92`) and show the replayed decision changes on at least one row whose gate depends on it**; repeat for each scalar that has a reader on the replayed rows, and name any scalar with no reader there. Parity reported split by hash status.

### OBJ-3 — THE GATE TEST, PER LANE (r1, lane rule widened)
Tier-1 against ≥ 99 %, **one figure per lane with the lane in the sentence**; coverage separately; below 99 % = INCONCLUSIVE. **A VTS-only PASS does not clear the gate for paper mode** (Langston r1; whether a VTS-only result is ever offered is Kyle's call).

### OBJ-4 — TRIPWIRE ON OUR OWN OUTPUT (r1)
Before the run, state each stratum's denominator and exclusions: closure days, any month the window cannot reach, the paper lane until row 106 + row 100, and the other stages' lane mix (unmeasured).

## 6. STEP-2 READS AND DECISIONS OWED (PM-cleared `dt-sql` reads — not taken in this offline scope)
the live horizons; the window pin and per-(arm × era × lane) cell counts; join loss per cell; the detect-path replay-surface census at today's ref; the KD-207 r4 declaration (**outcome-neutral** expected — a measurement harness writes no trade stream; Step 2 names the streams and cells).

**★ THE WARM DECISION — Step 2 answers it, it is not deferred (Langston C-5).** A ≤ 15-day hot window in late December, minus the KD-262 closure days and weekends, leaves the xStock arm thin, and the paper stratum is not measurable until rows 106 + 100, so a hot-only run likely yields a VTS-only figure that OBJ-3 says cannot clear the gate. **Whether this batch can produce any PASS turns on this.** Warm is a second extract SOURCE, not a second read channel: `hot-horizon.ts:44-55` emits the rehydrate command as the refusal's own remedy, and `b75-rehydrate.ts` restores to local files with a `<file>.completeness.json` sidecar (System Impact Map `:565`, `:2736`), which is the offline input R-b already reads. Conditions:
- **A13** (`RUNNING_ISSUES:11391`, rehydrate crashed on every cold-rotated label; folded into B-B75-EXPORT-COMPLETENESS, closed forward-only). At today's ref the header comment `b75-rehydrate.ts:36-38` reads that a `migrated`/`migrating` warm row *"is never a download"* and the label *"falls to its cold row"*; **a comment is not behaviour** — Step 2 confirms the selection code and, if run, one cold-rotated label end to end.
- **`completeness_basis`:** the closure left **568** `unverified-legacy` objects (plus 4 `gate-deployed-unrecorded`, row 125 F-D). The manifest carries each object's basis, and an `unverified-legacy` day may not carry a parity figure as though its coverage were proven.
- **Who runs it:** `b75-rehydrate.ts` is `RETAIN_GOVERNED_DIRECT` (ledger entry 72, `disposition-ledger.json:649`, a governed direct client at `:622`). A crew session may not open a direct login, so a warm extract needs an operator run under that governed surface; Step 2 names who and how, or records that warm is unavailable and states what the hot-only run can and cannot conclude.
- the `dt-sql` lock's `busy` exit is read as a lock refusal, never as the era refusal (verify (c)).

**At Step 10 (C-6):** the tier ledger names `SPRINT_TO_LIVE_PLAN.md` row 107 as the required plan row (`PHASE_19_PLAN` is N/A, `#1126`); if the batch enters observation on a progress report, the declared-`open` row lands in `GOVERNANCE_EXCEPTIONS.md` in the same turn, because a `*_PROGRESS_REPORT.md` does not satisfy the completion-report requirement.

## 7. OUT OF SCOPE (r1 §6 stands), plus
- supplying paper-lane provenance (row 106, built);
- running the harness against staging before Step 7.

---

# APPENDIX — r1 AS COMMITTED AT `6e97a8f1c` (kept verbatim except its title and class line, de-marked; superseded by r2 above)

## r1 title: T-W20C-SCALAR-LEG — SCOPE (CC-B, r1, 2026-09-13)

r1 class line (de-marked in r2 so the checker reads one declaration): non_architecture

> **The declaration, with its test stated rather than asserted.** The diff is confined to
> `scripts/b5-w20c-provenance-replay.ts` — a measurement harness. It adds no engine behaviour, no
> route, no schema, no constant, and touches no core engine path. ⚠️ **It is declared at Step 1 so
> Langston grades it before code exists, and I flag the one argument AGAINST:** the harness's output
> gates roadmap item **25-12**, so a wrong number here mis-routes a phase. **If Langston judges that
> decision-weight warrants `architecture`, I take the stricter class — I will not defend the lighter
> doc-set.** *(Standing note to myself: never declare a LOWER class at close than the header he graded.)*

**Plan row:** `PHASE_19_PLAN` 2.4-FEE-c · **issue/alert:** `a3610acf-69fc-4c5b-8eb6-4eb28e19c366`
(stays ACTIVE and owned — it is this leg's own gate) · **roadmap:** 25-12 · **owner:** CC-B

---

## 1. WHAT THIS IS FOR, IN ONE BREATH

The harness replays recorded signal evaluations through today's detect path and compares the
fire/no-fire decision against what actually happened. **Tier-1 parity must reach ≥99 % before any
swept calibration number from 25-12 is trusted.** It has never cleared: **70.73 %** (2026-07-06) →
**84.07 %** (2026-08-06, interim).

**This leg adds the two legs the 08-06 run proved were missing:** (a) a **hash-verify** leg
recomputing `swh1:` over the snapshot bars and comparing, and (b) a **fed-scalars** leg pushing the
persisted `ind_*` values into the detect path instead of recomputing them from bars — separating
*drifted-window* rows from *recompute-divergence* rows.

---

## 2. ⛔ MANDATORY 1.b — PROVENANCE READ

**Corpora searched:** `RUNNING_ISSUES.md` (`#206`, `#500`, `#498`, `#502`), `SYSTEM_IMPACT_MAP.md`
(component 6, line ~2071), `SYSTEM_MANUAL.md` (Ch 11 §1.5, line 10807; table line 11858),
`BATCH_CATALOG.md`, and `git log -S` **not path-limited** (survives renames).

**TIER 1 — the harness itself.** Introduced `1284db5dcd6c93d84abf621b566bf4b41aa78a42` (2026-07-06).
Quoted verbatim, not summarised:

> *"Replay-parity study: provenance-fed W2.0c harness + post-accrual findings — coverage 100.00 % of
> 1.648M decisions, Tier-1 70.73 % (gate not cleared), root cause = the settled-bar REFERENCE leg
> (snapshot table vs engine in-memory series; RI-a checksum 33 % exact / 64 % within 0.1 %); … defined
> exit = micro-batch after the switch-on adds a settled-window integrity leg (hash or the 5
> decision-time indicators) + re-accrual alert"*

⇒ ⭐ **THIS LEG IS THE INTRODUCING COMMIT'S OWN PRE-DEFINED EXIT.** Its two legs are precisely the
"hash **or** the 5 decision-time indicators" that commit named — and `P19-B8.5b` (2026-07-13) shipped
**both** sides of that either/or into the table. The harness was never updated to consume them.

**TIER 1 — `signal_eval_provenance`.** Introduced `eab5cc37a` (2026-06-07, B-NEW-53, roadmap 19-20).
Built as the forward fix for the backward-replay wall that **three** studies hit (W2.0a Mode-A, RI-a,
W2.0b). SIM records the writer design explicitly: *"the 4 xStock hooks are in
`xstock_spot/eval-cycle.ts` … crypto hooks are the 3 in `vts-runner.ts`."*

⭐ **THAT CORROBORATES TODAY'S LANE FINDING RATHER THAN CONTRADICTING IT.** Both named writers are
**VTS-lane** producers (`eval-cycle.ts` labels its own rows `source='vts-runner'`), and the
paper/active sites were never in the design. ⇒ the VTS-only `admitted` stratum is **outcome (2),
working as designed** — the gap is that no artifact said *partial coverage* means *the trading lane
is invisible*.

**DISPOSITION (of the five): (2) — relevant, needs updating to today's intent.** The harness is
correct for what it was built to do and is one revision behind the table it reads.

## 3. ⛔ MANDATORY 1.a — ARCHITECTURAL READ

- **SIM** component 6 (signal eval archiver) carries the full provenance component set and the
  standing consumer rule: **"coverage % is reported SEPARATELY from parity %"** (Langston C1 —
  independent drop-oldest buffers can desync). **This leg keeps them separate.**
- **System Manual** Ch 11 §1.5 + the `signal_eval_archive` table row, which states the governing
  discipline for exactly this work: *"report parity before any swept number; if it can't clear the
  bar, declare INCONCLUSIVE rather than tune on a low-fidelity reconstruction."*
- **Ledger (§9.5(b-ii)):** `#206` already owns this thread end-to-end. **Nothing here is filed as a
  new finding; today's three narrowings are recorded ON `#206`'s thread and in the leg's own record.**
- **Governance gap found, and flagged as one:** neither document says the provenance instrument is
  **VTS-lane only**. `SYSTEM_MANUAL:11858` says *"Today VTS path captures admitted + sqe + tcl +
  strategy_internal"* — true, and silent on the paper path's absence. **That silence is the gap.**

## 4. THE MEASURED CONSTRAINTS THIS SCOPE INHERITS (all settled 2026-09-13, all at a ref)

| # | constraint | evidence |
|---|---|---|
| C1 | **Window pinned:** `2026-08-01T00:00:00Z` → `2026-09-11T20:09:47Z` exclusive. First xStock row falls **08-03** — the Monday; all twelve Sat/Sun in the window are absent or near-zero (0/5/21/36) vs weekday 24,492–104,478. Rule 17. | histogram artifact |
| C2 | **`reject_stage` has ZERO NULLs** on both partitions ⇒ `<> 'strategy_internal'` excludes nothing silently. | archive census |
| C3 | **The replay surface is 163 commits / 25 days / 73 of 254 closure files**, not 3 days. `73/254` is an **UPPER BOUND** (compile-time reach ≠ executed lines). | `bed70e7e8` |
| C4 | **The old sampler's no-fire arm is 100 % August / 0 % September, by construction** — stride uniform (0.1259 % vs 1/797 = 0.1255 %), cap 1,500, August stride pool 2,032, `Append` scans August first. | `7612ffa64` |
| C5 | **The `admitted` stratum is 100 % VTS / 0 % paper**, 566 / 541+66, zero overlap, distinct-key confirmed (2,129,591 rows = 2,129,591 keys). | `38982b31f`, `4d702fb8a` |
| C6 | **66 deploy events inside the pin**, from the snapshotted reflog; one **9.4-day** no-deploy gap (08-07→08-16). | `be70ba2b8` |

---

## 5. NUMBERED OBJECTIVES, each with its verification criterion

### ⛔ OBJ-0 — FIX THE SAMPLER FIRST. Everything else is unidentified until this lands.
Replace both arms with: one dedup rule applied to **both** (`DISTINCT ON` leading its own `ORDER BY`),
ordering and striding **outside** the dedup on `(captured_at, archive_id)`, and a **rank-space stride
per (arm × era) cell** replacing the id-space modulo.
**VERIFY:** (a) the no-fire arm's day histogram is no longer confined to one month — September share
**> 0**; (b) realised sampling fraction published **per cell with its denominator**; (c) ⭐ **the
stride is MUTATION-PROVED** — neuter it to `WHERE true` and the per-day histogram **must move toward
the densest days**. *(Pre-registered with its expected direction before the run.)*
⚠️ **A global stride constant is refused by the data: 2,014,902 vs 114,689 = 17.6 : 1.**

### OBJ-1 — THE HASH-VERIFY LEG
Recompute `swh1:` over the snapshot settled bars and compare to the persisted `settled_window_hash`.
**VERIFY:** every sampled row lands in exactly one of {hash-match, hash-mismatch, hash-absent}, the
three sum to the denominator, and a **deliberately corrupted bar** flips a match to a mismatch
(positive control — the instrument is shown able to fail before its silence counts).

### OBJ-2 — THE FED-SCALARS LEG
Feed the persisted `ind_vwap/ind_atr/ind_sma/ind_high24h/ind_low24h/ind_current_volume` into the
detect path instead of recomputing from bars.
**VERIFY:** a presence-grep at the ref shows the six identifiers present in the harness (the 08-06
run's reach failure was exactly their **absence**); and parity is reported **split by hash-match
status**, which is the whole point — it separates drifted-window rows from recompute-divergence rows.

### OBJ-3 — THE GATE TEST, REPORTED HONESTLY
Re-run Tier-1 against ≥99 %.
**VERIFY:** ⛔ **the figure is published carrying its stratum IN THE SENTENCE, never a footnote:** on
the `admitted` stratum it describes **the `vts` lane only** and says nothing about paper-mode signal
quality. Coverage % reported **separately** from parity % (SIM C1). **A result below 99 % is declared
INCONCLUSIVE, not tuned on** (System Manual's own discipline for this work).

### ⛔ OBJ-4 — THE TRIPWIRE, APPLIED TO THIS LEG'S OWN OUTPUT
Per `MISTAKE_PATTERNS.md` `population-narrowed-by-construction`: **before the run, state each
stratum's denominator AND what it excludes.** Known exclusions to carry: the paper lane (C5), any
month the sampler still cannot reach (C4), and the lane mix of the other three stages, which is
**UNMEASURED — neither known-`vts` nor known-mixed.**

---

## 6. EXPLICITLY OUT OF SCOPE

- ⛔ **The era axis.** Langston's ordering ruling: with the sample August-only, era strata *are* the
  sampling defect relabelled, and **a stratifier collinear with the confound absorbs nothing.**
  Re-ask **after** OBJ-0 re-draws. When it returns it uses **deploy time from the reflog** (66 events),
  not commit time, and cuts boundaries on the `#1016` runtime predicate rather than a raw commit count.
- ⛔ **Supplying provenance at the three paper-lane sites** — that is `B-PAPER-LANE-PROVENANCE`
  (`#1059`), placed at 2.4-FEE-c-ii. **Rider: the three sites are necessary, NOT sufficient —
  `provenanceCaptureEnabled(assetClass)` gates the write too, and that failure is silent.**
- ⛔ **`scripts/**` type-check coverage** — `B-SCRIPTS-TSC-COVERAGE`, placed at 2.4-FEE-e.
- ⛔ **Clearing the ≥99 % gate on a `vts`-only result.** Langston: the answer is **no**, and whether
  it is ever offered is **Kyle's call**, not settled here.

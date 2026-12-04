# CLOSED — B-VTS-RESTART-REPLAY-PROOF (KD-121): completion report — B7 valid on restart 721 (Δ 604.1 s), confirmed by Langston with an amendment

**BATCH COMPLETION REPORT** (converted from the batch progress report of the same name, per `workflow-11-completion`) · owner CC-C (ANALYST Claude) · Kyle directive KD-121 · change-class `non_architecture` · written at Step 10 on 2026-12-03, converted at Step 11 on 2026-12-04
**Status: CLOSED 2026-12-04.** Steps 1–11 done. The pre-registered observation (B7, §4) came in VALID on restart 721 (2026-12-03); Langston CONFIRMED the measurement at Step 11 with a three-point wording amendment, now applied (§4 "Decision"). **Open, with homes, not blocking the close:** B5 capture proposals (Kyle's list, §6); A10-A12 (`#1024` follow-up 2, §6). The card moves to `Complete`.
**Placement:** `SPRINT_TO_LIVE_PLAN.md` row 17 return order; `B-COST-ENV-CAPTURE` (KD-142) follows it on the CC-C list.

> ⛔ **KD-121 APPROVES PROOF ONLY.** No old code removal, no reconnect, no storage build, no cost capture, no boot wiring. The KD-119 hold on the dormant January limbs stays exactly as placed. *(scope, verbatim)*

---

## 1. What the batch is for, and what shipped

**Purpose.** Prove — before anyone builds a restore path for the VTS pair-telemetry map — that the in-memory map the RTB ranking reads is a **pure function of the VTS ledger written since boot**, so that a replay of durable writes reproduces it exactly, and name every field that replay **cannot** reconstruct. This is the KD-119 row-2 replay proof (`RUNNING_ISSUES` #1263).

**What shipped (test and analysis only — no runtime file touched):**
| piece | ref |
|---|---|
| replay extractor `scripts/analysis/kd121_replay_extract.py` + `.sql` | `17854755c` |
| coverage check `scripts/analysis/kd121_coverage.py` | `85cf5fe8d` / `d26b57041` |
| fixture builder + committed harness `server/tests/unit/kd121-telemetry-replay.test.ts`, fixtures `server/tests/fixtures/kd121/` (restart 719) | `a6ac9ffe3`, `aade5273e` |
| CI fix | `2c19a6eaf` |
| Step-4 F-1 fold | `d23934833` |
| Step-7 restart-720 evidence `Change Lists/B_VTS_RESTART_REPLAY_PROOF_STEP7.md` + `…_STEP7_EVIDENCE/` | `d2b1ad6f2` |

---

## 2. Every step, with its evidence

| step | what happened | evidence |
|---|---|---|
| 1 Scope | `Scope Files/B_VTS_RESTART_REPLAY_PROOF_SCOPE.md` `037ad3693`; Langston r1 PROCEED with conditions | Discord `1577735891340890163`; conditions folded `0b7347165` |
| 2 Pre-audit + plan | `Scope Files/B_VTS_RESTART_REPLAY_PROOF_PRE_AUDIT.md` `0e24fe242`; cleared | Discord `1577760899517915160`; C-1..C-4 folded `6a9f8722f` (carries `MISTAKE: wrong-object [B-VTS-RESTART-REPLAY-PROOF]`) |
| 3 Implementation | extractor, coverage, builder, harness, CI fix | refs in §1 |
| 4 Code review | change list `Change Lists/` `a3fcbc3f8`; **sent back** (Discord `1577826092167860247`), round 2 `dd739f265`; **PROCEED at graded ref `ea897b7b2`** (Discord `1577856383078899733`); F-1 folded `d23934833` | — |
| 5 CI | run `47006458303` — TypeScript Check, Test Suite, Build, Docker Build all green | — |
| 6 Deploy | **N/A** — the diff touches no runtime file | — |
| 7 First-pass verification | restart-720 replay **13/13**; `DEPLOY_WINDOWS` row opened `7cc0726b0` (01:26:55Z) and closed `completed` 02:25:41Z; UI read in Claude-in-Chrome | `d2b1ad6f2`; `Change Lists/B_VTS_RESTART_REPLAY_PROOF_STEP7.md` |
| 8 Langston second pass | **PROCEED** | Discord `1577883834412826768` |
| 9 Iterate | nothing to iterate | — |
| 10 Governance | this report + the §7 ledger | this commit |

---

## 3. The six objectives (KD-119 pack §6) — results so far

| # | objective | result | evidence |
|---|---|---|---|
| 1 | a replay reader for the VTS ledger since boot | **YES** | extractor + coverage: **377 of 377** filled closes in the window are archived; the 52 unarchived closes are never-filled closes, which write no telemetry |
| 2 | exact reproduction of the live map | **YES, on two processes** | restart 719: harness **11/11** at `17854755c`; restart 720 (Step 7): **13/13** at `d2b1ad6f2` — snap1 44 samples / 40 pairs, snap2 51/45, snap3 52/46; 52 events = 2 crypto opens + 50 closes; one BILI/USD same-millisecond tie replayed in ledger append order |
| 3 | mutations that must break the replay | **YES — all four broke it** | M1 AERO/USD relabelled `xstock_spot` · M2 pre-boot XMR close injected · M3 MSTR winning close scored with the open formula · M4 BILL/USD `hybridScore` +0.01 |
| 4 | field table — what is and is not reconstructable | **YES** | pre-audit B4. NOT RECONSTRUCTABLE: the event-time write clock; `volZ`/`trendZ` and `pairZScoreHistory` (not ranking inputs); close-side `regimeScore` |
| 5 | capture proposals for the gaps, for Kyle, no home taken | **YES (proposed)** — placement is Kyle's, §6 | pre-audit B5 |
| 6 | the diff touches no runtime file | **YES** | Step 6 N/A |

**Langston's Step-8 magnitudes — the proof is exactly this wide, no wider:**
- **41 of 46** pairs carry 1 sample, **4** carry 2, **MRVL/USD** carries 3 — most pairs are single-sample, so the ordering test exercises little within-pair accumulation.
- `regimeScore` is asserted on **CCD/USD only**.
- The open path is **2 events** against **50** closes.
- The build gap between the running build and the graded ref is only the friction hunk at `telemetry-aggregator.ts:1357-1375`.
- Wording: the map is a **pure function of its durable writes on the asserted surface** — not "of the whole ledger" and not for fields outside that surface.

---

## 4. ⛔ PRE-REGISTERED CLOSE CRITERION — B7 (written before the data; do not data-mine)

Quoted verbatim from the pre-audit:

> **B7. Post-restart read — Δ and an entailment finding, NOT a pass/fail control** (← A2; condition 10; C-1). The empty map after a restart is **entailed**: boot builds a fresh service (`:1675`), flushes an already-empty map (`:1678`), and the rehydrate restores `cascadeHistory` only (`:1656-1669`). It has no failing branch on any build, so it is recorded as a **finding** tied to the System Impact Map §7.6 gap, never as a pass.
> - **Measured:** Δ = boot (PM2 `pm_uptime`) → the first VTS telemetry write after it (first post-boot crypto open in `vts_open_trades`, or close in the JSON ledger, whichever is earlier), read after the fact.
> - **Pre-registered reads:** `/api/telemetry/summary` and `/api/pairs/ranked?limit=1000` (unfiltered, no `pool=benchmark`), taken as soon as the restart is seen.
> - **Void condition (paper mode only — Step-4 C-3):** valid only if the summary's `totalSamples == 0`. … A non-zero read is **void (late)**, not failed.
> - **Slot:** the next restart (the 22:15–23:48Z deploy slot); fallback, the next restart of any origin.

**Window shape: a set QUANTITY — one valid read at the next restart.** Not a date.

**What has happened so far:** restart 720 (boot 2026-12-02T22:16:15.284Z) was the slot. The reads at 22:16:18–22Z were **refused — the port was not yet open** ("Connection refused"). No summary was obtained, so neither a valid nor a void read was taken. The watcher was re-armed with retry-until-answer at 22:29:17Z on baseline restart 720 / `pm_uptime` 1796249775284; it is re-armed each time its six-hour window lapses until a restart occurs. Since 2026-12-03T03:33Z it also records, per attempt, the first-answered-read stamp, the port-open log line and the boot identity at read time (Langston condition 2 below). **Restart 721 (cc-a deploy, boot 2026-12-03T07:39:17.978Z) produced the first answered read on attempt 1 — VALID, see the attempt record below. The count of voids-or-misses ended at zero.**

**Outcomes, fixed now:**
- **`totalSamples == 0` on the first answered read** → the entailment holds as a measured finding; record Δ; the System Impact Map §7.6 bullet written at this step stands. **Then Step 11.**
- **`totalSamples > 0`** → **void (late)**, not failed; take the next restart of any origin. ★ **Added at Step 10, before any data: after three consecutive void reads the question goes to Langston for a ruling (accept Δ alone, or change the read) rather than waiting further** — a quantity window must not wait forever.
- A refused read (port closed) is **not a read**; the watcher retries until the summary answers, and the first answered read is the one that counts.

**★ Langston's Step-10 ruling on this criterion (2026-12-03, Discord 1577889528515919964): APPROVED as pre-registered, the 3-void bound included, with three conditions — all folded here before any data.** His measured context: on restart 720 the port opened at boot +6.7 s and the earliest possible telemetry write is ≥ boot +663.9 s, so with retry-until-answer a void is very unlikely; the real risks are *no read* and *no restart*.
1. **A scheduled reminder carries the wait, and a missed restart counts.** Alert `d89a616a-4d6c-4364-984d-6df4794421cf` (dedupe `kd121-b7-read-outstanding-20261204`, scheduled 2026-12-04T03:30Z, read back `scheduled`) asks whether the read is still outstanding. Each firing adds the next +24h dated row first, reads it back, then resolves itself (`#1074`). **A restart that happens with no answered read taken is a MISS, counted the same as a void.** Three consecutive voids-or-misses go to Langston on the same terms.
2. **Every void or miss records its own timing:** boot `pm_uptime`, the `[express] serving on port` stamp, the first-answered-read stamp (none for a miss), and Δ. **A refusal or a missed restart does not reset the count — only a valid read ends it.**
3. **Open-state row filed** in the Governance Exceptions ledger (`open`, `review_by` 2026-12-10T04:00Z), because a progress report cannot satisfy the completion-report check. At close it flips to `open-retired` before any deadline alert is resolved.

**Attempt record** (one row per restart after 720):

| # | restart | boot `pm_uptime` | port-open stamp | first answered read | `totalSamples` | Δ boot→first write | outcome |
|---|---|---|---|---|---|---|---|
| 1 | **721** (cc-a deploy `a885776ab`, 2026-12-03) | 1796283557978 = 07:39:17.978Z | `[express] serving on port` 07:39:25 (out.log line 639916), boot +7.0 s | 07:39:25.327Z, boot +7.3 s, attempt 1 | **0** (summary stamp 07:39:25.797Z; ranked `pairs: []`) | **604.1 s** (first write 07:49:22.098Z) | **VALID — entailment holds as a measured finding** |

**B7 result (restart 721).** The first answered read returned `totalSamples == 0` and an empty ranked list; the boot log shows `Cleared 0 in-memory entries on restart`. **The first VTS telemetry write after boot was the JSON-ledger close of base trade `vts_COST_USD_1796284162098`** (xStock COST/USD, `stop_hit`, exitTime 07:49:22.098Z), priced and non-twin, so it reaches the close site `vts-runner.ts:4435` (unpriced closes `continue` at `:4306`; twins skip at `:4337` — its `_twin` sits at the same millisecond and writes nothing) ⇒ **Δ = 604.1 s.**
**No crypto open wrote first — the full read, unlimited, with its control** (`vts_open_trades`, `opened_at` in `[2026-12-03T07:39:17.978Z, 07:49:22.098Z)`, no row limit): **9 opens — 8 shadow** (HOOD/USD 07:40:25.71Z, COST/USD 07:40:30.189Z, HOOD/USD 07:41:23.984Z, COST/USD 07:41:27.511Z, PEARL/USD 07:43:57.479Z crypto, COST/USD 07:44:28.034Z, XMR/USDT 07:46:53.626Z crypto, COST/USD 07:47:27.554Z) **and exactly one non-shadow, ZS/USD `vts_xstock_spot_1796283775555_i4p9i8h` at 07:42:55.555Z; zero non-shadow crypto opens.** Positive control on the same table and filter, 06:00–08:00Z, `crypto_spot`, non-shadow: two rows, USELESS/EUR 06:21:20.455Z and INJ/USD 07:16:20.837Z — both before boot, so the query finds a non-shadow crypto open when one exists.
**Why no row of that shape means no open-site write — from the id shapes, not a caller census (Langston's argument, adopted):** the crypto cycle mints `vts_<SYM>_<strategy>_<ms>` (`vts-runner.ts:2381`) and inserts it to `vts_open_trades` *before* the in-memory set, aborting the open on `PERSIST_FAIL` (`:2690-2696`); the open-site write `:6164` is downstream of that return. So an open-site write strictly implies a persisted row of that shape, and there are none in the window. ZS/USD has the shape `vts_<assetClass>_<ms>_<rand>`, minted by `registerOpenVtsTrade` (`:5151`), which makes no telemetry call.
**Instruments:** both reads and the Δ parser were positive-controlled before trust (the parser returned the 2 post-boot closes it should; the open query is controlled as above). Capture files: summary, ranked list, port-open line and flush line, held in the session scratchpad and quoted here.
**Boot record, held here because the box no longer shows it:** restart 721's `pm_uptime` is **1796283557978** (07:39:17.978Z). PM2 moved to restart **722** at 22:05:46.350Z (`dt-deploy` of the same build `a885776ab`), so this number is the record, not a pointer to PM2.
**Stated plainly against Langston's restart-720 context:** he measured the earliest possible write at ≥ boot +663.9 s on restart **720**; this restart measured **604.1 s**. Different restart, different trade flow — the 663.9 s was a floor for 720 only, not a constant, and nothing in B7 depends on it.

If the answer to a third void is "change the read" and that needs new code (no route exposes `getRecordCount` today), it goes to Kyle's list; if it is "the gap needs a capture build", that is already B5 on his list (Langston's two named exits).

**The decision owed on the data (so the conversion has both halves):** CC-C + Langston confirm at Step 11 that the System Impact Map §7.6 wording matches the measured read (or amend it), and record Δ.

### Conversion at Step 11 — what data came in, and what was decided

**(a) What data came in, against the criterion as written.** Criterion: *"`totalSamples == 0` on the first answered read → the entailment holds as a measured finding; record Δ; the System Impact Map §7.6 bullet written at this step stands. Then Step 11."* **Outcome:** first answered read at boot +7.3 s on restart 721 returned `totalSamples: 0` and `pairs: []`; Δ = **604.1 s**. Voids-or-misses before it: **zero**. ⇒ the entailment holds as a measured finding.

**(b) What was decided, and by whom.** **Langston CONFIRMED the measurement** (Discord `1578188046858190964`, ruled at the bridge stamp `1fe3dc6dd`; he re-read `vts-runner.ts:2381, :2690-2696, :4306, :4337, :4435, :5151, :6164`, `telemetry-aggregator.ts:795-820, :1319-1331`, the 12-03 JSON ledger, `vts_open_trades` and `pm2 jlist` himself). **He AMENDED three points of wording, all applied in this commit:**
1. The re-derivation of "no crypto open first" truncated (`limit 5` stopped six minutes short of the boundary) — replaced above by the unlimited read and its control.
2. The exclusion rests on the id shapes, not the caller census — replaced above.
3. The System Impact Map §7.6 bullet: name the writer (`recordPairTelemetry`, at the close site `:4435`), name the second, SQL writer (`rehydrateTelemetryState()` at `telemetry-aggregator.ts:795`, mode hardcoded `'live'` — the mechanism behind "not restored in paper mode"), and stop asserting "roughly ten minutes with nothing to rank" for the FX5 pool: the empty interval is entailed for the whole class-spanning list (`getRankedPairs`, `:1319`, has no class filter), and when the list first returned non-empty was **not read**. His replacement text is in the System Impact Map verbatim.
**Close actions approved by him as listed:** convert this report; flip the Governance Exceptions row to `open-retired`; resolve reminder alert `d89a616a-4d6c-4364-984d-6df4794421cf` with **no successor** (the read is taken; its "if still 720" branch is moot); move the card. **B5 stays a decision for Kyle's list** — nothing in B7 changes it.

---

## 5. What is NOT proven — stated as unproven

- **Live mode.** In live mode the boot rehydrate refills the map (`telemetry-aggregator.ts:788-830`, up to 100 rows) and the paper-mode result does not transfer. Folded into `#1024` follow-up 2 (`SPRINT_TO_LIVE_PLAN` row 19, owner CC-A).
- **`volZ`, `trendZ`, close `regimeScore`** — never persisted, outside the asserted surface.
- **The restart-719 clock argument** — the 720 capture measured staging-minus-laptop at [550, 1220] ms and showed no event within ±1.5 s of a read window; the same was **not re-measured for 719** and rests on its exactness.
- **Durability of the VTS close ledger** — `logTrade` (`vts-service.ts:427-443`) is a non-atomic read-rewrite; any `readFile` rejection resets the day to `[]`. No loss occurred in either exactness window; that is not a proof it cannot happen (B5(b)).
- **Falsifier for the main claim:** any future capture where a correctly-built replay of the ledger since boot differs from the live map on an asserted field.

---

## 6. Open items with their homes

| item | disposition |
|---|---|
| **B5 capture proposals** — (a) telemetry write time `timestamptz`, stamped class/source/build/session; (b) an atomic, append-only close ledger | **decision required — Kyle's list.** Rows 103 and 123 are related contracts, not homes. Asked in the Step-10 post (🟥 block). |
| **A10, A11, A12** (pre-audit findings) | **added to `#1024` follow-up 2** — `SPRINT_TO_LIVE_PLAN` row 19, owner CC-A; `RUNNING_ISSUES` line 8948; CC-A acceptance Discord `1577785477640224769`; `48b51099f` |
| **B7** | **done** — this report, §4 (valid on restart 721; confirmed with amendment) |

---

## 7. Governance files changed (Step-10 tier ledger, updated at the Step-11 conversion)

CHANGE-CLASS: non_architecture

| document | verdict | line |
|---|---|---|
| the batch SCOPE | ✅ present | `Scope Files/B_VTS_RESTART_REPLAY_PROOF_SCOPE.md` |
| the batch PRE_AUDIT | ✅ present | `Scope Files/B_VTS_RESTART_REPLAY_PROOF_PRE_AUDIT.md` |
| COMPLETION_REPORT | ✅ | this file, converted from the progress report at Step 11 (2026-12-04) |
| BATCH_CATALOG | ✅ | entry heading → CLOSED 2026-12-04, report link updated |
| PHASE_HISTORY | ✅ | 2026-12-03 entry heading → CLOSED, close line added |
| SYSTEM_MANUAL | ✅ | §10: ranking formula; Pool-Level Aggregates struck; `getRankedPairs` added, `getPoolPerformanceComparison` removed; `finalScore` RETIRED; `volZ`/`trendZ` open-write only, not a ranking input |
| SYSTEM_IMPACT_MAP | ✅ | §7.6: the pair map after a restart is EMPTY in paper mode and a pure replay of the VTS ledger since boot; Step 11: the measured B7 sentence replaced with Langston's amended text, the `:795` SQL writer named |
| SPRINT_TO_LIVE_PLAN | ✅ | row 17 return-order line: CLOSED 2026-12-04, completion report linked |
| PHASE_19_PLAN | N/A | no row there |
| RUNNING_ISSUES | ✅ | `#1263` bullet: KD-121 result; CLOSED, report link updated |
| CHANGES_AND_FIXES | N/A | no fix shipped |
| POST_AUDIT_ROADMAP | N/A | no roadmap item moved |
| DELETED_COMPONENTS_LOG | N/A | nothing removed (A11 legacy goes to `#1024` fu2) |
| ADJUSTMENT_FRAMEWORK | N/A | no tunable or epoch touched |
| AUTHORITY_BASELINE | N/A | no authority change |
| STORAGE_POLICY | N/A | no storage built (KD-121 forbids it) |
| MULTI_ASSET_VTS_EXPANSION_PLAN | N/A | no class or VTS lane change; working list not affected |
| ASSET_CLASS_ONBOARDING_WORKFLOW | N/A | no onboarding learning |
| GOVERNANCE_EXCEPTIONS | ✅ | `open` row filed 2026-12-03 (Langston condition 3); flipped to `open-retired` at Step 11 in this commit, before `d89a616a` is resolved |
| ALERT_HANDLING_PROTOCOL | N/A | no alert change |
| MISTAKE_PATTERNS | N/A — judged | instances are `MISTAKE:` trailers in git (`6a9f8722f`; the Step-11 truncated-read trailer on the close commit); the weekly pass (CC-A) counts them |
| DELIVERY_BOARD_PROTOCOL | N/A | card moved, protocol unchanged |
| LANGSTON_ARCHITECTURE | N/A | reviewer build unchanged |
| BUILD_METHOD_PLAYBOOK | N/A | no method change |
| CLAUDE_CODE_FEATURE_WATCH | N/A | no feature watch item |
| CLAUDE.md / CONDUCT.md | N/A | no rule change |
| CLAUDE_MD_RULE_HISTORY | N/A | no rule change |
| shared MEMORY.md | N/A — judged | no project-consensus truth changed |
| own MEMORY_CC_C.md (+ mirror) | ✅ | position block: KD-121 CLOSED |
| Langston's MEMORY.md | ✅ | KD-121 CLOSED, pointer to this report |
| T1 · CC-C session task list | ✅ | KD-121 row: CLOSED, completion report linked |
| T1 · CC-A / CC-B / INFRA session task lists | N/A | not mine |
| board | ✅ | card moved Observation → Complete at close |

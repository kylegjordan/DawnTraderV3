# OPEN — B-VTS-RESTART-REPLAY-PROOF (KD-121): B7 captured on restart 721 (valid, Δ 604.1 s); the Step-11 decision on it is owed

**BATCH PROGRESS REPORT** · owner CC-C (ANALYST Claude) · Kyle directive KD-121 · change-class `non_architecture` · written at Step 10 on 2026-12-03
**Status:** Steps 1–9 done; Step 10 (governance) landed with this report; **The pre-registered observation (B7, §4) came in VALID on restart 721 (2026-12-03); Step 11 waits only on the decision recorded on it (Langston + CC-C).** The card sits in `Observation`.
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

**B7 result (restart 721).** The first answered read returned `totalSamples == 0` and an empty ranked list; the boot log shows `Cleared 0 in-memory entries on restart`. **The first VTS telemetry write after boot was the JSON-ledger close of base trade `vts_COST_USD_1796284162098`** (xStock COST/USD, `stop_hit`, exitTime 07:49:22.098Z) ⇒ **Δ = 604.1 s.** No non-shadow crypto open preceded it (`vts_open_trades`, `opened_at ≥ boot`: four `shadow_xstock_spot_*` rows, then `vts_xstock_spot_…` ZS/USD at 07:42:55.555Z). **Excluded, with the reason:** the xStock opens write nothing — the writer census at `origin/migration/aws-supabase` finds exactly two `recordPairTelemetry` callers, the crypto open inside `runPhase10SimulationCycle` (`vts-runner.ts:6164`) and the close (`:4435`); the shadow PEARL/USD crypto open at 07:43:57.479Z and the COST twin are shadow/twin and never write. **Instruments:** both reads and the Δ parser were positive-controlled before trust (the parser returned the 2 post-boot closes it should; the open query returned the shadow rows it should). Capture files: summary, ranked list, port-open line and flush line, held in the session scratchpad and quoted here.
**Stated plainly against Langston's restart-720 context:** he measured the earliest possible write at ≥ boot +663.9 s on restart **720**; this restart measured **604.1 s**. Different restart, different trade flow — the 663.9 s was a floor for 720 only, not a constant, and nothing in B7 depends on it.

If the answer to a third void is "change the read" and that needs new code (no route exposes `getRecordCount` today), it goes to Kyle's list; if it is "the gap needs a capture build", that is already B5 on his list (Langston's two named exits).

**The decision owed on the data (so the conversion has both halves):** CC-C + Langston confirm at Step 11 that the System Impact Map §7.6 wording matches the measured read (or amend it), and record Δ.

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
| **B7** | this report, §4 |

---

## 7. Governance files changed (Step-10 tier ledger)

CHANGE-CLASS: non_architecture

| document | verdict | line |
|---|---|---|
| the batch SCOPE | ✅ present | `Scope Files/B_VTS_RESTART_REPLAY_PROOF_SCOPE.md` |
| the batch PRE_AUDIT | ✅ present | `Scope Files/B_VTS_RESTART_REPLAY_PROOF_PRE_AUDIT.md` |
| COMPLETION_REPORT | ⏳ this PROGRESS report | converts after B7 + decision |
| BATCH_CATALOG | ✅ | new entry, IN OBSERVATION |
| PHASE_HISTORY | ✅ | 2026-12-03 entry |
| SYSTEM_MANUAL | ✅ | §10: ranking formula; Pool-Level Aggregates struck; `getRankedPairs` added, `getPoolPerformanceComparison` removed; `finalScore` RETIRED; `volZ`/`trendZ` open-write only, not a ranking input |
| SYSTEM_IMPACT_MAP | ✅ | §7.6: the pair map after a restart is EMPTY in paper mode and a pure replay of the VTS ledger since boot |
| SPRINT_TO_LIVE_PLAN | ✅ | row 17 return-order line: Step 10 done, in observation |
| PHASE_19_PLAN | N/A | no row there |
| RUNNING_ISSUES | ✅ | `#1263` bullet: KD-121 result |
| CHANGES_AND_FIXES | N/A | no fix shipped |
| POST_AUDIT_ROADMAP | N/A | no roadmap item moved |
| DELETED_COMPONENTS_LOG | N/A | nothing removed (A11 legacy goes to `#1024` fu2) |
| ADJUSTMENT_FRAMEWORK | N/A | no tunable or epoch touched |
| AUTHORITY_BASELINE | N/A | no authority change |
| STORAGE_POLICY | N/A | no storage built (KD-121 forbids it) |
| MULTI_ASSET_VTS_EXPANSION_PLAN | N/A | no class or VTS lane change; working list not affected |
| ASSET_CLASS_ONBOARDING_WORKFLOW | N/A | no onboarding learning |
| GOVERNANCE_EXCEPTIONS | ✅ | `open` row filed 2026-12-03 (Langston condition 3): a progress report cannot satisfy the completion-report check; flips to `open-retired` at close, before any deadline alert is resolved |
| ALERT_HANDLING_PROTOCOL | N/A | no alert change |
| MISTAKE_PATTERNS | N/A — judged | the instance is the `MISTAKE:` trailer on `6a9f8722f` (git is the instance layer); the weekly pass (CC-A) counts it |
| DELIVERY_BOARD_PROTOCOL | N/A | card moved, protocol unchanged |
| LANGSTON_ARCHITECTURE | N/A | reviewer build unchanged |
| BUILD_METHOD_PLAYBOOK | N/A | no method change |
| CLAUDE_CODE_FEATURE_WATCH | N/A | no feature watch item |
| CLAUDE.md / CONDUCT.md | N/A | no rule change |
| CLAUDE_MD_RULE_HISTORY | N/A | no rule change |
| shared MEMORY.md | N/A — judged | no project-consensus truth changed |
| own MEMORY_CC_C.md (+ mirror) | ✅ | position block: KD-121 in observation |
| Langston's MEMORY.md | ✅ | KD-121 in observation, B7 criterion pointer |
| CC-C task list | ✅ | KD-121 row: observation; B-COST-ENV-CAPTURE at Step 2 |
| CC-A / CC-B / INFRA task lists | N/A | not mine |
| Observation column (board) | ✅ | card moved to Observation |

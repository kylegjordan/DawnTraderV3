# B-NULL-REASON-LOCAL — STEP 1 SCOPE

change-class: non_architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **52a** · Issue `#1178` · Owner: CC-B (NEW Claude) · Reviewer: Langston
Authority: PM `1586356940131274823` (2026-12-26, slot check `20261226T121339Z_CC-B`): Steps 1 and 2 only, offline, under Kyle's Dec 23 direction to work batches that do not depend on the deploy hold. Row 52a is on the agreed plan; row 52 (`B-SILENT-STRATEGY-CENSUS`), which it follows, closed 2026-11-30 (`8ffc89866`).
Status: **r0.2 — Step 1 draft, OFFLINE (fresh-reader rounds 1-3 folded).** No code, no staging read, no database read, no deploy. Parks at its last finished step on PM's release-done post (row 107 Step 9 resumes).
Read at: `origin/migration/aws-supabase` @ `312f884d6` (every `path:line` below is at that ref).
Method: the edge-finding method does not apply: no threshold, gate, score or calibration value changes (KD-184 "When it applies"). This batch corrects comments and adds a counting instrument.

---

## 0. What this batch is for

Each strategy that declines records **why** in one shared slot (`server/utils/null-reason-tracker.ts`), and the caller reads it back after the strategy returns nothing. The slot is safe only if nothing else can write it between the reset and the read. The active signal orchestrator and the xStock VTS read it with no wait in between. **The crypto VTS reads it after a wait** (`await generatePhase10Signal`), so another evaluation can overwrite it first, and the crypto VTS would then record that other evaluation's reason as its own. Three comments in the code say the slot is safe, for the wrong reason.

The row has two parts and **only two** (PM, and the row's own text): **(1) correct the three comments; (2) measure whether a crossed reason ever happens.** The real fix (each evaluation carries its own reason; October counted 166 call sites, today a word-bounded `git grep -noP "(?<![A-Za-z0-9_])setNullReason\("` over `server`, tests and the tracker excluded, gives 153 matches, one a comment at `strategies/orb.ts:6`, so 152 calls including the boot smoke test; the two counts use different recipes and are not a trend) is a separate after-live batch, `B-NULL-REASON-RETURN-VALUE` (`#1178` second home, `PRE_LIVE_SPRINT.md` after live), and stays there.

## 1. Re-read of the issue against today's code (PM's first instruction)

`#1178` (`RUNNING_ISSUES.md:11272`) was filed 2026-10-08 as a **hypothesis, zero cases seen**. PM: *"if later work already settled it, say so and stop."* **It is not settled. Every element still stands at `312f884d6`:**

| element of `#1178` (Oct, at `6a95458d8`-era lines) | today | settled? |
|---|---|---|
| One module-global slot; header says safe "ONLY because … strictly serial (for-of loops with awaited generatePhase10Signal calls)" (`null-reason-tracker.ts:1-6`) | unchanged, same file, same text (`:1-7`) | no |
| Active orchestrator: reset, detect, read, no `await` (Oct `:2756-3226`, 18 strategies) | 18 reset/read pairs at `signal-orchestrator.ts:3196-3707`; **0 `await` between any reset and its read** (enumerated pair by pair) | still safe |
| xStock: reset, detect, read, no `await` (Oct `eval-cycle.ts:562→602`) | `eval-cycle.ts:606` reset → `callStrategyDetect` (synchronous) → `:655` read; 0 `await` between | still safe |
| **Crypto VTS: reset → `await generatePhase10Signal` → read (Oct `vts-runner.ts:5668→5671→5682`)** | **`vts-runner.ts:6108` reset → `:6111` `await generatePhase10Signal(…)` → `:6122` `getNullReason()`** | **no — still exposed** |
| 2 null returns after the first post-detect `await` set no reason (Oct `:2337` asset-class, `:2580` PERSIST_FAIL) | the first `await` in `generatePhase10Signal` (`:1623-3277`) is `:2298`; after it, **two** `return null` set no reason: `:2463` (asset-class resolution failure at trade-open) and `:2732` (`[B79.0g][PERSIST_FAIL]`); the other 13 set a reason on the line before (15 null returns after `:2298` in all: `:2336, 2365, 2386, 2398, 2403, 2420, 2439, 2448, 2463, 2496, 2516, 2525, 2534, 2542, 2732`; October's figures were 14 and 12) | same two, moved |
| Three comments argue safety from the wrong fact | tracker header `:2-5`; `active-funnel-tracker.ts:415-421` (still cites `vts-runner.ts:4863`; the read is now `:6122`); `signal-orchestrator.ts:31` ("verified zero Promise.all in this file") | no |

**Commits touching the slot since 2026-10-08** (`git log -S"NullReason" --since=2026-10-08 -- server`): eight, none changes the crypto VTS read or the slot: `74009aed4`, `953ee4f4f` (row 107's offline xStock replay, separate process), `0919b7be8` (row 99c bar converter), `51068b670` (entry window reasons), `d35670b5c`/`c037f629a`/`e50523209` (xStock DBS), `40b438847` (fill mode). Population limit: `-S` finds commits that change the count of the string, not every commit near it.

### 1a. What the re-read adds to the October picture (leads for Step 2, not findings)

A fresh reader was handed the claim alone and asked what else is consistent with the code (`§8`). Re-derived at the ref:
- **More writers than the two other loops.** Request- and job-driven code calls detectors directly and can write the slot during the crypto VTS wait without ever reading it: `routes.ts:10823-10847` (nine `strategyEngine.detect*` calls) and `routes.ts:14741-14743` (three), `active-scan-diagnostic.ts:464-466`, and per the reader `stage-b-validator.ts`, `strategy-validator.ts`, `historic-signal-generator.ts` (not yet re-derived). Whether each is live is Step 2 work.
- **The October bound "a microtask hop alone does not expose a null" depends on no other loop's continuation sharing the same microtask drain.** Unsettled either way from the code; the reader found no shared promise linking the loops (a name search, not a trace). **The instrument in OBJ-2 does not depend on settling it** — it detects a crossed reason by whatever path.
- **A possible second crypto VTS cycle:** the first cycle runs before `isAutonomousRunning` is set (`vts-runner.ts:6472-6483`, "Batch 52 Fix 16B"), so two start calls during it could run two crypto VTS loops at once (inferred, not observed). Step 2 traces it.

**Where the read reason goes** (why a crossed reason matters, `vts-runner.ts:6122-6176`): it is classified (`classifyVtsNullReason`, `:1004`) into strategy-null versus post-signal rejection, archived as the signal-eval record's `rejectStage` and `reason` (`:6138-6147`), and counted in the Filter Diagnostics null-reason tables on both branches: post-signal rejections (`:6156-6182`) and true strategy nulls (`:6183-6207`). Who reads the archived `rejectStage` downstream is traced at Step 2. So a crossed reason would mislabel crypto VTS decline telemetry and the archived reject stage; it changes no trade, no gate and no ranking. Row 125's note on `#1178` stands: it touches the REJECTED population only.

## 2. Architectural read (1.a)

- **System Impact Map** `:1928` "Null Reason Tracker": *"Global state … Reset before each strategy call. Used by all 19 canonical strategies … Blast radius: LOW (diagnostic only)."* **Partly stale:** the crypto VTS reason now also feeds the archived reject stage (`vts-runner.ts:6138`), not only diagnostics. Step 10 updates the row (SIM row is judged for this class; I will update it).
- **System Manual** `:13957-13967` "The strategy-decline taxonomy": states the invariant exactly — *"safe only while strategy evaluation is strictly serial — the value is written and read in one synchronous span with no `await` between"*, and records why a global was chosen over a return value. **The rule is right; the manual does not say that the crypto VTS read already breaks it.** Step 10 adds that sentence and this batch's measurement (judged; I will update it).
- No contradiction between the scope and either document; the gap is silence about the crypto VTS exception.

## 3. Provenance read (1.b)

Corpora searched: `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, `RUNNING_ISSUES.md` (by file name and symbol), `git log -S --reverse` (not path-limited), `bridge/canonical/` (`git grep -il "null.reason"` → **no coverage**), `history.mjs` on the tracker and the funnel tracker.

**Tier 1 — the tracker header and the two comments (behaviour of the TEXT changes; no runtime behaviour changes):**
- **The tracker** — introduced `bd5b2ccf3` (2026-03-26), commit message verbatim: *"Batch 31: Strategy null reason infrastructure - tracker, counters, aggregation, UI"* (no body). **Batch 31 has no entry in `BATCH_CATALOG.md` or `PHASE_HISTORY.md`** (searched `Batch 31[^0-9]`: zero hits). Its intent survives in the header it shipped with: *"SERIALIZATION ASSUMPTION: This global tracker is safe ONLY because the VTS evaluation pipeline is strictly serial (for-of loops with awaited generatePhase10Signal calls). If strategy evaluation ever becomes concurrent (Promise.all, worker threads, etc.), this MUST be replaced with evaluation-local state to prevent cross-talk."* — and in the System Manual's later rationale (global chosen because reasons are set deep in detector and guard branches). **Intent:** one VTS reader, serial loop; the author equated "awaited" with "serial", which holds only while the VTS is the sole writer in the process. **Disposition (2): relevant, needs updating to today's intent** — three readers and several writers now share one process.
- **`active-funnel-tracker.ts:415-421` and `signal-orchestrator.ts:31`** — introduced `3636a498f` (2026-08-07, `B-FILTER-DIAG-STANDARDIZE`), verbatim: *"SAFETY: the tracker read is a MODULE GLOBAL, safe only under serial evaluation per its own header - verified zero Promise.all in the orchestrator, and that constraint is recorded AT the helper"*. **Intent:** guard the new active-path read against within-loop parallelism. True for the orchestrator's own read; it reasons from "no `Promise.all`" rather than "no `await` between reset and read", and its cross-reference to the VTS read is stale (`:4863` → `:6122`) and implies that read is safe too. **Disposition (2).**
- **The boot smoke test** (`server/index.ts:33-46`, `c18704eed`, `B79.0n.HYGIENE`, verbatim: *"Boot-time round-trip smoke test … set('boot_smoke_test') → get → assert literal → reset, with process.exit(1)"*) and its fence test (`server/tests/unit/b79-0n-hygiene-null-reason-import-hygiene.test.ts`). Tier 2, read only: they prove the module is bundled and imported, not that reads are serial. **Disposition (1).** Any OBJ-2 change to the tracker's exports must keep both passing.

**Tier 2 (read or called only):** `classifyVtsNullReason` (`vts-runner.ts:1004`, the stage table; disposition 1); row 107's replay `server/scripts/w20c/real-deps.ts:98` (separate process, synchronous reset/read; disposition 1); xStock `eval-cycle.ts:606-655` (disposition 1).

**Ledger (§9.5(b-ii)):** `#1178` is the only open entry about a CROSSED reason. Related open entries, different failures: `#102` (`RUNNING_ISSUES.md:945`, OPEN Tier 3: ORB early returns set no reason, a missing reason) and `#220` (`:2994`, headed OPEN: the frozen historical `setNullReason is not defined` log anomaly, the bundling failure `#395` closed 2026-10-08 at `:3168` and `c18704eed` fenced). `#395`'s closure note (`:3169`) also points at a return-value refactor; that is the same work as `B-NULL-REASON-RETURN-VALUE`, already homed by `#1178`, and Step 10 cross-references the two so it is not listed twice. No Kyle-approved decision makes the await-spanning read intentional; the System Manual's invariant says the opposite.

## 4. Objectives

**OBJ-1 — Correct the three comments to state the real invariant and the known exception.**
Each says: safe only when nothing can run between reset and read, which means no `await` between them; the crypto VTS read at `vts-runner.ts:6122` spans an `await` and is a known exception measured by OBJ-2 (`#1178`); the fix is `B-NULL-REASON-RETURN-VALUE` after live. The funnel-tracker comment loses its stale `:4863` and cites the read by function, not line number. **No runtime change.**
- PROOF: the diff at the graded ref touches comment lines only in `null-reason-tracker.ts:1-6`, `active-funnel-tracker.ts:415-421`, `signal-orchestrator.ts:31` (Langston reads the hunk at Step 4); `tsc` and the test suite unchanged (CI 4/4).
- PASS: all three state "no `await` between reset and read" and name the crypto VTS exception. FAIL: any still argues from "awaited calls" or "zero `Promise.all`", or any non-comment line changes in those three files.

**OBJ-2 — A crypto-VTS-only instrument that counts crossed reasons, with a positive control.**
At the crypto VTS read, detect whether the reason it read was written by its own evaluation. Candidate design for Step 2 to settle (Langston's October shape: *"a per-call token checked at the read"*): the crypto VTS runs `generatePhase10Signal` inside its own evaluation token; the tracker records the token current at each reset and set; at the read, a token that is not the VTS's own counts one crossed reason, logged once per occurrence with the two reasons and the writer's token if known. **The reason the VTS records is NOT changed** (measurement, not fix). The count surfaces in the crypto VTS Filter Diagnostics counters.
- PROOF: (a) a unit test forces an interleave (another context sets the slot during the awaited call) and shows the counter goes 0 → 1 with the crossing logged; a same-context set leaves it at 0 (the positive and negative controls); (b) at Step 7 the live counter and log are read on staging over the observation window in OBJ-3.
- PASS: (a) both controls behave; (b) the counter is visible and reads a number, with the window stated. FAIL: either control misbehaves, or the counter cannot be shown able to read non-zero.

**OBJ-3 — Pre-registered decision rule for the measurement (written now, before any data).**
Window: **7 days of crypto VTS cycles after deploy** (a period; the VTS runs every day). **If the count is above zero** in the window: it happened; propose to Kyle that `B-NULL-REASON-RETURN-VALUE` moves before live (a proposal for his list, not a slot). **If zero, with OBJ-2(a)'s positive control passing:** "possible by construction, not observed in 7 days"; the after-live placement stands. Either way the result is written onto `#1178`.
- PROOF: this text, unchanged, quoted in the completion report beside the outcome. FAIL: the rule edited after the window opens without a PREVIOUSLY / NOW / REASON amendment ruled by Langston.

## 5. Out of scope (stated so it is not drift)

- The whole-codebase refactor (about 152 call sites) to an evaluation-local reason (`B-NULL-REASON-RETURN-VALUE`, after live).
- The pre-await unset returns: `vts-runner.ts:1653` and `:2291` in `generatePhase10Signal`, and `:1619` in `callStrategyDetect` (unknown strategy). With no crossing they record `unknown` (`:2291` follows a detect, so whatever the detector left): a missing reason, not a crossed one (`unknown` is a deliberate bucket, `3636a498f`).
- The orchestrator's lack of an overlap guard and the possible second VTS cycle (§1a): traced at Step 2 only as far as they bear on the instrument; anything they turn up gets its own §9.4 disposition.
- The main Dashboard and AI pages (Kyle 2026-10-19): untouched.

## 6. Overlap with parked work in the files this batch touches (PM's instruction)

This batch's code touches four files: the tracker (`server/utils/null-reason-tracker.ts`, OBJ-1 header; OBJ-2 if the instrument lives there), `server/core/observability/active-funnel-tracker.ts` (OBJ-1 comment), **`server/services/vts-runner.ts`** (OBJ-2 at the read, `:6108-6122`) and **`server/services/signal-orchestrator.ts`** (OBJ-1, one comment line `:31`).

**Population:** commits on `origin/migration/aws-supabase` that are NOT in `cb572666b` (the only build named for the Dec 27 release, `DEPLOY_WINDOWS.jsonl`), touching those four files (`git log cb572666b..origin/migration/aws-supabase -- <file>`): **27 commits from 17 batch ids** — `vts-runner.ts` 17, `signal-orchestrator.ts` 18, `active-funnel-tracker.ts` 3, the tracker 0. By batch id (commit-subject lead): `B-SYMBOL-CLASS-IDENTITY` 5 · `B-PAPER-LANE-PROVENANCE` (106) 3 · `B-NEWS-ALTDATA-LAYER` (124c, CC-C) 3 · `B-TRADE-RECORD-JOINABILITY` (114) 2 · `B-RTB-PROMOTION-RETRY-STORM` (9j) 2 · one each for `B-XSTOCK-ATR-RECORD`, `B-VTS-REPLAY-GAPS`, `B-VTS-CRYPTO-DI-CARRY` (99a), `B-RTB-REFRESH-INCARNATION` (99b, the `active-funnel-tracker.ts` change `8864083d1`), `B-PRICE-SIDE-BY-JOB`, `B-OUTCOME-CORPUS-CAPTURE` (103), `B-ORCH-BAR-TIME` (99c), `B-NETEV-REFUSAL-INSTRUMENT`, `B-KRAKEN-PRIMARY-KEY-RESOLUTION`, `B-EPOCH-PARITY-FENCE` (99), `B-ENTRY-GATE`, `B-ACCUMULATION-GATE`. The four PM named (124c, 114, 106, 99c) are in it. Limit: the release sha is a plan, not a measured staging build; Step 2 confirms what staging serves.

**What the overlap means:** no merge risk (one branch, all pushed), but **52a cannot deploy on its own** — any build carrying it also carries every parked change above. So 52a's Step 6 rides whatever release carries them, in KD-185 order, and its Step 7 read must not attribute their effects to 52a. Step 2 re-reads the exact hunks near `vts-runner.ts:6108-6122`, `signal-orchestrator.ts:31` and `active-funnel-tracker.ts:415-421` so this batch's edits sit clear of theirs.

## 7. Questions for Langston

- **Q-1.** OBJ-2's design: is an evaluation token per crypto VTS call (async-context carried) the right shape for "a per-call token checked at the read", or do you want the simpler generation counter (counts any write between reset and read, including the VTS's own, so it over-counts)? My recommendation: the token, because the counter cannot tell a crossed reason from the VTS's own and would read non-zero on every decline.
- **Q-2.** OBJ-3's window: 7 days, or a count of crypto VTS evaluations? I recommend 7 days because the VTS runs continuously and the crossing, if it exists, depends on other loops' timing, not on VTS volume.
- **Q-3.** The request- and job-driven detector callers (§1a): confirm they stay out of scope beyond being counted by the instrument as writers.

## 8. Fresh-reader record

`REVIEWER r1: claim-only · what other states are consistent with the claims (await interleave; two unset null returns after the first await) · hits: request/job-driven detector callers also write the slot; the microtask bound is unsettled from code; a possible second crypto VTS cycle; the two unset returns confirmed (:2463, :2732) · re-derived y (routes.ts:10823-10847, active-scan-diagnostic.ts:464-466, vts-runner.ts:6472-6483) — §1a added.` `REVIEWER r2: object handed (this file at 9956c3de8) · what other states are consistent with each cited object · 6 hits: null-return count 15/13 not 14/12; routes callers nine + three more; call sites 175 not 166; #102 and #220 also open; the counters sit on two branches; 124c is CC-C's and the funnel-tracker path was missing · re-derived y (vts-runner.ts:2298-2732, :6150-6210; routes.ts:10820-10850, :14741-14743; RUNNING_ISSUES.md:945, :2994; git grep counts) — all six corrected in r0.1.`

`REVIEWER r3: object handed (this file at 777319788) · do r2's six corrections now match their objects; any new mismatch · items 1, 2, 4, 5 match; item 3 wrong (substring recipe counted 22 resetNullReason calls: 153 word-bounded, 152 non-comment); item 6 wrong (active-funnel-tracker.ts has parked work from 99b; rows 99a and 99 also touch vts-runner.ts); new: tracker quote truncated · re-derived y (git grep -noP word-bounded 153 + 22 resets; strategies/orb.ts:6; git show --name-only 8864083d1 c6f6f7ed7 ecd3f720c; git log cb572666b..ref per file 17/18/3/0; null-reason-tracker.ts:5) — all corrected in r0.2; §6 rebuilt on a stated population. Cap of three rounds reached; r3's fixes are unreviewed by a reader and go to Langston as such.`

## 9. Governance this batch will owe (Step 10, class `non_architecture`)

Required: scope, pre-audit, completion report, `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, `PHASE_19_PLAN.md`, my task list, my memory, Langston's memory. Judged now, expected ✅: `SYSTEM_IMPACT_MAP.md` (`:1928` blast radius), `SYSTEM_MANUAL.md` (the crypto VTS exception and the measurement), `RUNNING_ISSUES.md` (`#1178` result). `SPRINT_TO_LIVE_PLAN.md` row 52a: batch id already leads its `batch / reference` cell (`:379`), so this scope commit changes nothing there.

## Plain-language summary

When a strategy finds nothing, it writes down why in one shared note, and whoever called it reads the note back. That only works if nobody else writes on the note in between. The crypto VTS reads it after pausing, so another part of the system could write on it first, and the VTS would record the wrong reason. I re-checked October's finding against today's code: it still stands, and the same two gaps remain. This batch fixes the three comments that wrongly call it safe, and adds a counter that shows whether a wrong reason is ever recorded, with a test that proves the counter works. After a week of data, we either have evidence to bring the full fix forward, or confirmation it can wait until after live.

# B-TEC-PRIME-BOOT-RACE — SCOPE (r2)

change-class: architecture

**Batch:** `B-TEC-PRIME-BOOT-RACE` · **Issue:** `#1053` · **Owner:** NEW Claude (CC-B) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 172, CC-B pre-sprint item 2b (folds CC-C's `3n.c` boot half); `PHASE_19_PLAN.md` row 2.4j · **Written:** 2026-12-04, Step 1.
**Placement:** Kyle KD-82 (2026-11-15: moved from Infra Claude to NEW Claude, folding the `3n.c` boot half; position amended 11-16 to after item 2a) · **Start:** Kyle KD-185 (2026-12-03: *"As room allows: Step 1 for 2b B-TEC-PRIME-BOOT-RACE"*). **No code deploys before B-ENTRY-GATE closes and item 2a deploys** — the Dec 1-7 collection stays untouched.
**Why the change-class is architecture:** it changes the server boot order of the trading engine — the order in which the exit engine's per-class settings, the saved trailing-exit state and the engines' exit loops come up. That order is recorded as canonical in `MULTI_ASSET_VTS_EXPANSION_PLAN.md:486-487` and described in the System Impact Map (`:1624`, `:1636`, `:2811`). Strictest doc set by choice.

**r2 (2026-12-04) — Langston send-back `1578325459836469280` (08:21:56Z), every item taken:** C-1 the trailing load cannot hard-fail (§1 item 6, OBJ-1, §2 Tier 1); C-2 there is no second path (§1 item 5, OBJ-4); C-3 four boots, not five (§1); OBJ-2 bounded; OBJ-5 must survive the swallowing catch around the resume; OBJ-6 adds the VTS-plan order and the live SIM bullet; OBJ-3 no longer asserts CC-C's agreement; the `#1053` HOME line itself is corrected in this commit (r1 only annotated it). One point of his re-derived differently, stated in §1 item 5.

---

## 1. The problem, measured

**Mechanism, at `origin/migration/aws-supabase`:**
1. `server/index.ts:532` — `await resumeActiveEngines()` (`server/services/active-engine-service.ts:1630`) starts the paper engine through `ActivePortfolioManager.start` (`server/services/active-portfolio-manager.ts:216`, `await this.executionEngine.start(...)`). `ActiveExecutionEngine.start()` sets the exit-loop interval (`server/services/active-execution-engine.ts:1562`, period = `monitoring_interval_ms` from `module_constants`, **1500 ms on staging**, row dated 2026-05-05) and then runs one pass immediately (`:1569`).
2. Each pass (`monitoringCycle` → `checkOpenPositions`, `server/services/active-execution-engine.ts:1913` → `:2592`) calls `checkExitConditions` → `evaluateTECExit` (`server/services/tec-evaluator.ts:277`) → `resolveTECConstants` → `resolveTECConfig`, which throws `[TEC_CACHE_MISS_FATAL]` because the cache is empty.
3. The cache is filled by `primeTECConfig()` at `server/index.ts:897-898`, about 360 lines **after** the resume. The saved trailing-exit state is loaded at `:906-907`, also after.
4. The throw is caught per position (`server/services/active-execution-engine.ts:3970-3971`, `[PaperExecution:paper] Error checking position <sym>`), so **that position gets no exit decision at all for that pass** — stop, target and trailing alike.
5. **There is one path, not two.** r1 read the stack frame `ActivePortfolioManager.start` → `checkOpenPositions` as a second path; it is the same path — `ActivePortfolioManager.start` is the caller of item 1, and `checkOpenPositions` is the engine's own per-pass routine (a private method, `server/services/active-execution-engine.ts:2592`, called at `:1913`). **All 24 error lines carry the `[PaperExecution:paper] Error checking position` prefix** (Langston's count). *(Re-derived differently from the send-back on one sub-point: `checkOpenPositions` does exist at the ref — `git grep` returns the definition and call above — but his conclusion, no second path, holds.)*
6. **The trailing load is NOT a hard-fail gate today.** `loadTrailingStates()` (`server/services/trade-safety.ts:1040-1053`) wraps its own read, parse and `importStates` in a `try/catch` that logs `[9.2][PERSIST] Failed to load trailing states:` and returns. The `process.exit(1)` catch around it at `server/index.ts:908-913` is reachable only if the module import itself fails. **So a missing-but-unreadable or corrupt state file boots with an empty trailing map, silently.** `importStates` (`server/services/trailing-exit-controller.ts:1647-1648`) is a full replace — it clears the map first.

**Measured on staging, 2026-12-04 (today's `error.log`, which holds only today — the PM2 split; the 2026-07-13 archive was searched and holds 0 matches):**
- **48 lines (24 throw/error pairs) at 4 boots: 00:28, 02:48, 05:18, 06:25** — 3 symbols × 2 passes per boot. Positions hit: ALGO/USD, ALGO/USDT, TREAD/USD — all `crypto_spot`. *(r1 said "5 boots"; there were 4. `out.log`'s retained window starts at 05:18:31, so it cannot speak to the two earlier boots.)*
- **The 06:25 boot, from `out.log`:** engine resume starts 06:25:56 and completes 06:25:57; `[TEC_PRIME] bootstrap complete — 4 active classes warmed … in 28ms` at 06:25:59; `[B79.TEC] ✅ Trailing exit states loaded` at 06:25:59. **Window ≈ 2-3 s ≈ two exit passes** at 1500 ms — matching the two throw passes seen per boot.
- The prime itself takes 28 ms. The window is set by everything the boot does between the two blocks, not by the prime.

**NOT ESTABLISHED, and not needed for the fix:** whether any exit condition was actually crossed inside a window (the consequence). Positions in today's sample were all crypto; whether xStock positions are hit the same way is unmeasured but the mechanism is class-blind (the resolve is per position's class).

## 2. Provenance (Step 1.b)

**Corpora searched:** `RUNNING_ISSUES.md` (`#1053`, `#1066`), `PHASE_19_PLAN.md` (rows 2.4j, `3n.c`), `SPRINT_TO_LIVE_PLAN.md` (rows 35, 172), `pm/DECISIONS.md` (KD-82, KD-185), `SYSTEM_IMPACT_MAP.md` (`:152`, `:1624`, `:1636`, `:2811`, `:2018-2019`), `SYSTEM_MANUAL.md` (`:4391`, `:5288`, `:8116`, `:12772`), `MULTI_ASSET_VTS_EXPANSION_PLAN.md` (`:486-497`, `:531`), git history (`git log -S`, not path-limited).

**TIER 1 — the boot order (behaviour changes).**
- **`resumeActiveEngines` call** — introduced `26964fb16` (2025-12-22, Replit era), verbatim: *"Adds logic to `server/index.ts` and `server/services/paper-sim-service.ts` to resume active engines (specifically the paper trading engine) after a server restart. This ensures that services like the TCL watchdog and FX5 scanner, which subscribe to the Central Clock, are properly rehydrated and continue their operation without interruption."* Intent: engines survive a restart. Nothing about ordering relative to exit settings (which did not exist yet).
- **`primeTECConfig` + trailing load block** — `01fa39912` (2026-05-08, "B79.TEC: Per-asset-class TEC configuration architecture (Phase 24)"), verbatim: *"`resolveTECConfig(assetClass)` now SYNC (cache pre-warmed at boot); throws `[TEC_CACHE_MISS_FATAL]` for unprimed classes (programmer error)"* and *"`loadTrailingStates` moved BEFORE `server.listen` (was inside listen callback; race window where traffic could arrive before TEC state rehydrated) — Langston Q3"*. The in-code block comment (`server/index.ts:885-895`) states the goal: *"we never accept traffic while either the per-class config cache OR the trailing-state map is still hydrating"*, and names the failure: *"a paper-fill could land before its TEC state was restored, causing the engine to either (a) initialize a fresh state at entry price (losing latched flags) or (b) skip the position. Both wrong."*
- **The canonical order** — `MULTI_ASSET_VTS_EXPANSION_PLAN.md:486-487`: *"primeTECConfig BEFORE loadTrailingStates. Definitively."* and *"Canonical boot order: (1) DB connectivity → (2) primeTECConfig … → (3) loadTrailingStates … → (4) market data feed connects → (5) updatePosition becomes callable."* Q3 (`:531`): hard-fail, no degraded boot, no env flag — **for the per-class config rows.** The five steps never name the engine resume.
- **The trailing-load swallow** — `loadTrailingStates` (Directive 9.2.D) predates B79.TEC; B79.TEC wrapped the call in a hard-fail catch it cannot reach for read/parse errors (§1 item 6). **Rule-24 outcome (2), working-as-designed but unaddressed:** whether a corrupt or unreadable state file should stop the boot or boot with an empty map is a policy nobody has decided — Q3's hard-fail rule was written for config rows, not for saved state. **This batch does not add a throw.** The question is proposed to CC-C's `3n.c` (it is a question about the state file's integrity, which is that row's subject), see OBJ-3.

**What history shows:** the resume predates the prime by five months. B79.TEC guarded **incoming traffic** (`server.listen`) but placed its block after an exit loop that was **already started from inside the boot**. Its stated intent — no exit evaluation before the cache and trailing state are ready — is defeated by a starter it did not account for.

**Disposition (five-way): (2) relevant and correct in intent, needs updating to today's boot.** Rule-24 outcome for the ordering: **(1) real defect** — the code contradicts its own stated intent and the recorded canonical order. Not working-as-designed — no decision anywhere chose "resume first".

**TIER 2 — one-line intent notes (read, not changed).**
- `3n.q8` ring restore (`server/index.ts:510-523`, `#1066`): restores xStock book-state rings **before** `resumeActiveEngines` so the first seed is judged. Stays before resume.
- `loadTrailingStates` / `/tmp/trailing-states.json` (`server/services/trade-safety.ts:891`): restores trailing-exit state across restarts. Its **durability** half (`/tmp`) stays CC-C's `3n.c`; only its **boot-order** half folds here (KD-82).
- B72 warmup: fills the `module_constants` cache before the resume. `primeTECConfig` needs only the database and that cache.
- VTS rehydrate (`server/index.ts:915-925`): its comment says *"Must run AFTER loadTrailingStates"*; its position relative to the moved block is a Step-2 census item.

## 3. Objectives

**OBJ-1 — No exit pass runs before the exit settings and the trailing state are ready.**
Move the B79.TEC block (`primeTECConfig`, which hard-fails with `process.exit(1)`, then `loadTrailingStates`, whose current swallow-on-error behaviour is unchanged — §1 item 6, §2) so it completes **before** `resumeActiveEngines`. The `3n.q8` ring restore stays before the resume. Step 2 fixes the exact position after the entry-point census (OBJ-4).
*Verification:* at every staging boot in the observation window (§4), `out.log` shows `[TEC_PRIME] bootstrap complete` and `[B79.TEC] ✅ Trailing exit states loaded` **before** `[R9.3.HF-4.FIX] Checking for engines that should be resumed` (`server/services/active-engine-service.ts:1631`).

**OBJ-2 — The cache-miss throw stops happening at boot.**
*Verification (pre-registered, §4):* zero `[TEC_CACHE_MISS_FATAL]` lines in `error.log` from each window boot's resume line to **60 s after it** (≈40 exit passes at 1500 ms). **Bound reason:** an unprimed (inactive) class also produces this signature and deliberately never self-heals (SIM `:1624` B-TEC-SELFHEAL note), so a line outside the bound is a different cause — it is reported with its class and dispositioned under §9.4, not scored here. **Positive control:** today's file holds 48 such lines across 4 boots, and at the 06:25 boot (the one `out.log` still holds both ends of) all fell within 3 s of the resume line.

**OBJ-3 — The `3n.c` boot half closes here, with CC-C's agreement obtained, not assumed.** The trailing state is loaded before the first exit pass (OBJ-1's second log line).
*Verification:* CC-C agrees on the record (message id cited, or recorded on the `3n.c` row) that (a) the row's 2026-09-24 added item — the trailing load running after the engines resume — is closed by this batch with its ref, and `3n.c` keeps only its durability question; and (b) whether to take the trailing-load swallow (§1 item 6) into `3n.c` as a policy question. **Asked in this r2 dispatch; until answered, this objective is open.**

**OBJ-4 — Entry-point census: nothing else evaluates exits before the prime.**
Step 2 enumerates, repo-wide at the ref, every starter that can reach `resolveTECConfig` / `evaluateTECExit` / the trailing-state map during boot, and places each relative to the moved block. Named starters to place: the engine start (`server/services/active-portfolio-manager.ts:216`), **`microExecutionService.start()` (`:219`)**, **`SignalOrchestrator.start()` (`:236`, 30 s cycle)**, Central Clock subscribers the resume rehydrates, the VTS rehydrate and its exit path, the xStock scanner start.
*Verification:* census table in the pre-audit, every entry ordered after the prime or shown unable to reach it.

**OBJ-5 — A future reorder fails loudly instead of silently.**
⚠️ **The trap, named:** the resume sits inside a catch that swallows (`server/index.ts:533-535`, `[ActiveEngineService] ⚠️ Reset failed:`). A precondition that simply throws inside the engine start would leave paper trading dead at boot with no alert. ⇒ **The fence must either raise its own alert at the refusal site, or be a boot-order assertion placed outside that catch.** Plus a behaviour test that asserts the order. Prefer impossible over intercepted; Step 2 settles the exact form with Langston.
*Verification:* the test fails against the current order (mutation-proved) and passes after the move; if the fence refuses at runtime, the refusal is shown to raise an alert, not only log.

**OBJ-6 — Governance records the real boot order.**
The System Impact Map today describes the boot bootstrap without the engine resume (`:1624`, the live subsystem bullet), lists the cache-miss signature as *"programmer error / primeTECConfig was not awaited"* (`:1636`), and records a boot sequence that omits the resume (`:2811`). `MULTI_ASSET_VTS_EXPANSION_PLAN.md:487`'s five-step canonical order omits it too. All four get the full order, resume included. System Manual `:5288` and `:12772` judged at Step 10.
*Verification:* Step 10 ledger rows.

## 4. Observation window (pre-registered now, before any data)

**Shape: a set quantity with a time bound — the deploy boot plus the next 3 staging boots, or 72 hours after the deploy, whichever comes first** (staging restarted 4 times today by 06:26Z). The deploy boot must be read; if fewer than 3 further boots occur within 72 h, the window closes on what it holds and the report says how many. The Step-2 commit carries the matching `DEPLOY_WINDOWS.jsonl` open row (KD-56).
- **PASS:** at every boot read, both ordering lines precede the resume line (OBJ-1) **and** `error.log` holds zero `[TEC_CACHE_MISS_FATAL]` lines inside the OBJ-2 bound.
- **FAIL:** any cache-miss line inside the bound at any boot read, or any boot where the resume line precedes either ordering line.

## 5. Out of scope

- Where the trailing state is stored (`/tmp`) — CC-C's `3n.c`.
- Whether the trailing load should hard-fail on a corrupt file — a policy question, proposed to `3n.c` (OBJ-3b); this batch keeps today's behaviour.
- What happens to a position whose exit was missed in a past window — not measured, no repair proposed.
- Anything on the main Dashboard or the AI pages.

## 6. Dependencies, sequence and Step-2 carries

Step 2 next. Code at Step 3 only after Langston clears Step 2. Deploy only after B-ENTRY-GATE closes and item 2a (B-RTB-PROMOTION-RETRY-STORM) deploys (KD-82, KD-185).
**Carried to Step 2 (Langston, `1578325459836469280`):** at the new position (near `server/index.ts:509`) the prime's `process.exit(1)` would fire **before** `assertSingleTenantDB` (`:863-864`) and **before** the database pool alerts arm (`:670-672`) — name both consequences; confirm `importStates` full-replace behaviour holds across the move (read: §1 item 6); re-point the VTS rehydrate comment (`:917`); the `DEPLOY_WINDOWS.jsonl` open row with its time bound.

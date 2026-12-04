# B-TEC-PRIME-BOOT-RACE — SCOPE (r1)

change-class: architecture

**Batch:** `B-TEC-PRIME-BOOT-RACE` · **Issue:** `#1053` · **Owner:** NEW Claude (CC-B) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 172, CC-B pre-sprint item 2b (folds CC-C's `3n.c` boot half); `PHASE_19_PLAN.md` row 2.4j · **Written:** 2026-12-04, Step 1.
**Placement:** Kyle KD-82 (2026-11-15: moved from Infra Claude to NEW Claude, folding the `3n.c` boot half; position amended 11-16 to after item 2a) · **Start:** Kyle KD-185 (2026-12-03: *"As room allows: Step 1 for 2b B-TEC-PRIME-BOOT-RACE"*). **No code deploys before B-ENTRY-GATE closes and item 2a deploys** — the Dec 1-7 collection stays untouched.
**Why the change-class is architecture:** it changes the server boot order of the trading engine — the order in which the exit engine's per-class settings, the saved trailing-exit state and the engines' exit loops come up. That order is recorded as canonical in `MULTI_ASSET_VTS_EXPANSION_PLAN.md:486-487` and described in the System Impact Map (`:1624`, `:2811`). Strictest doc set by choice.

⚠️ **Note on the ledger:** `#1053`'s HOME line says `PHASE_19_PLAN row 2.4h`; the row is actually **2.4j** (`PHASE_19_PLAN.md:574`). Corrected on `#1053` in the same commit as this scope.

---

## 1. The problem, measured

**Mechanism, at `origin/migration/aws-supabase`:**
1. `server/index.ts:532` — `await resumeActiveEngines()` starts the paper engine. `ActiveExecutionEngine.start()` sets the exit-loop interval (`active-execution-engine.ts:1562`, period = `monitoring_interval_ms`, read from `module_constants`, **1500 ms on staging**, row dated 2026-05-05) and then runs one pass immediately (`:1569`).
2. Each pass calls `checkExitConditions` → `evaluateTECExit` (`tec-evaluator.ts:277`) → `resolveTECConstants` → `resolveTECConfig`, which throws `[TEC_CACHE_MISS_FATAL]` because the cache is empty.
3. The cache is filled by `primeTECConfig()` at `server/index.ts:897-898`, about 360 lines **after** the resume. The saved trailing-exit state is loaded at `:906-907`, also after.
4. The throw is caught per position (`[PaperExecution:paper] Error checking position <sym>`), so **that position gets no exit decision at all for that pass** — stop, target and trailing alike.
5. A second path hits the same throw: the stack shows `ActivePortfolioManager.start` → `checkOpenPositions` inside `resumeActiveEngines`.

**Measured on staging, 2026-12-04 (today's `error.log`, which holds only today — the PM2 split; the 2026-07-13 archive was searched and holds 0 matches):**
- **48 lines (24 throw/error pairs) at 5 boots:** 00:28:22-24, 02:48:35-36, 05:18:32-34, 06:25:57-58, and one more. Positions hit: ALGO/USD, ALGO/USDT, TREAD/USD — all `crypto_spot`.
- **The 06:25 boot, from `out.log`:** engine resume starts 06:25:56 and completes 06:25:57; `[TEC_PRIME] bootstrap complete — 4 active classes warmed … in 28ms` at 06:25:59; `[B79.TEC] ✅ Trailing exit states loaded` at 06:25:59. **Window ≈ 2-3 s ≈ two exit passes** at 1500 ms — matching the two throw passes seen per boot.
- The prime itself takes 28 ms. The window is set by everything the boot does between the two blocks, not by the prime.

**NOT ESTABLISHED, and not needed for the fix:** whether any exit condition was actually crossed inside a window (the consequence). Positions in today's sample were all crypto; whether xStock positions are hit the same way is unmeasured but the mechanism is class-blind (the resolve is per position's class).

## 2. Provenance (Step 1.b)

**Corpora searched:** `RUNNING_ISSUES.md` (`#1053`, `#1066`), `PHASE_19_PLAN.md` (rows 2.4j, `3n.c`), `SPRINT_TO_LIVE_PLAN.md` (rows 35, 172), `pm/DECISIONS.md` (KD-82, KD-185), `SYSTEM_IMPACT_MAP.md` (`:152`, `:1624`, `:1636`, `:2811`, `:2018-2019`), `SYSTEM_MANUAL.md` (`:4391`, `:5288`, `:8116`, `:12772`), `MULTI_ASSET_VTS_EXPANSION_PLAN.md` (`:486-497`, `:531`), git history (`git log -S`, not path-limited).

**TIER 1 — the boot order (behaviour changes).**
- **`resumeActiveEngines` call** — introduced `26964fb16` (2025-12-22, Replit era), verbatim: *"Adds logic to `server/index.ts` and `server/services/paper-sim-service.ts` to resume active engines (specifically the paper trading engine) after a server restart. This ensures that services like the TCL watchdog and FX5 scanner, which subscribe to the Central Clock, are properly rehydrated and continue their operation without interruption."* Intent: engines survive a restart. Nothing about ordering relative to exit settings (which did not exist yet).
- **`primeTECConfig` + trailing load block** — `01fa39912` (2026-05-08, "B79.TEC: Per-asset-class TEC configuration architecture (Phase 24)"), verbatim: *"`resolveTECConfig(assetClass)` now SYNC (cache pre-warmed at boot); throws `[TEC_CACHE_MISS_FATAL]` for unprimed classes (programmer error)"* and *"`loadTrailingStates` moved BEFORE `server.listen` (was inside listen callback; race window where traffic could arrive before TEC state rehydrated) — Langston Q3"*. The in-code block comment (`index.ts:885-895`) states the goal: *"we never accept traffic while either the per-class config cache OR the trailing-state map is still hydrating"*, and names the failure: *"a paper-fill could land before its TEC state was restored, causing the engine to either (a) initialize a fresh state at entry price (losing latched flags) or (b) skip the position. Both wrong."*
- **The canonical order** — `MULTI_ASSET_VTS_EXPANSION_PLAN.md:486-487`: *"primeTECConfig BEFORE loadTrailingStates. Definitively."* and *"Canonical boot order: (1) DB connectivity → (2) primeTECConfig … → (3) loadTrailingStates …"*. Q3 (`:531`): hard-fail, no degraded boot, no env flag.

**What history shows:** the resume predates the prime by five months. B79.TEC guarded **incoming traffic** (`server.listen`) but placed its block after an exit loop that was **already started from inside the boot**. Its stated intent — no exit evaluation before the cache and trailing state are ready — is defeated by a starter it did not account for.

**Disposition (five-way): (2) relevant and correct in intent, needs updating to today's boot.** Rule-24 outcome **(1) real defect**: the code contradicts its own stated intent and the recorded canonical order. Not working-as-designed — no decision anywhere chose "resume first".

**TIER 2 — one-line intent notes (read, not changed).**
- `3n.q8` ring restore (`index.ts:510-523`, `#1066`): restores xStock book-state rings **before** `resumeActiveEngines` so the first seed is judged. Stays before resume.
- `loadTrailingStates` / `/tmp/trailing-states.json` (`trade-safety.ts:891`): restores trailing-exit state across restarts. Its **durability** half (`/tmp`) stays CC-C's `3n.c`; only its **boot-order** half folds here (KD-82).
- B72 warmup: fills the `module_constants` cache before the resume. `primeTECConfig` needs only the database and that cache.

## 3. Objectives

**OBJ-1 — No exit pass runs before the exit settings and the trailing state are ready.**
Move the B79.TEC block (`primeTECConfig` then `loadTrailingStates`, both still hard-fail with `process.exit(1)`) so it completes **before** `resumeActiveEngines`. The `3n.q8` ring restore stays before the resume. Step 2 fixes the exact position after the entry-point census (OBJ-4).
*Verification:* at every staging boot in the observation window (§4), `out.log` shows `[TEC_PRIME] bootstrap complete` and `[B79.TEC] ✅ Trailing exit states loaded` **before** `[R9.3.HF-4.FIX] Checking for engines that should be resumed`.

**OBJ-2 — The cache-miss throw stops happening at boot.**
*Verification (pre-registered, §4):* zero `[TEC_CACHE_MISS_FATAL]` lines in `error.log` across the deploy boot and the next boots in the window. **Positive control:** today's file holds 48 such lines across 5 boots, so the instrument is shown able to see them.

**OBJ-3 — The `3n.c` boot half closes here.** The trailing state is loaded before the first exit pass (OBJ-1's second log line). CC-C agrees the `3n.c` 2026-09-24 item is closed by this batch and `3n.c` keeps only its durability question.
*Verification:* CC-C's agreement recorded on the `3n.c` row; the row's added item marked closed with this batch's ref.

**OBJ-4 — Entry-point census: nothing else evaluates exits before the prime.**
Step 2 enumerates, repo-wide at the ref, every starter that can reach `resolveTECConfig` / `evaluateTECExit` / the trailing-state map during boot — engine resume, `ActivePortfolioManager.start`, Central Clock subscribers the resume rehydrates, the VTS rehydrate and its exit path, the xStock scanner start — and places each relative to the moved block.
*Verification:* census table in the pre-audit, every entry ordered after the prime or shown unable to reach it.

**OBJ-5 — A future reorder fails loudly instead of silently.**
Recommended: a precondition at the exit-loop start (engine `start()` and `ActivePortfolioManager.start`) that refuses with a named error and an alert when the exit-settings cache is not primed, plus a behaviour test that boots the order and asserts it. Prefer impossible over intercepted; Step 2 settles the exact form with Langston.
*Verification:* the test fails against the current order (mutation-proved) and passes after the move.

**OBJ-6 — Governance records the real boot order.**
The System Impact Map today lists the cache-miss signature as *"programmer error / primeTECConfig was not awaited"* (`:1636`) and records a boot sequence that omits the engine resume (`:2811`). Both get the full order, resume included. System Manual `:5288` and `:12772` judged at Step 10.
*Verification:* Step 10 ledger rows.

## 4. Observation window (pre-registered now, before any data)

**Shape: a set quantity — the deploy boot plus the next 3 staging boots** (staging restarts several times a day; 5 today by 06:26Z).
- **PASS:** at every one of those boots, both ordering lines precede the resume line (OBJ-1) **and** `error.log` holds zero `[TEC_CACHE_MISS_FATAL]` lines (OBJ-2).
- **FAIL:** any cache-miss line at any of those boots, or any boot where the resume line precedes either ordering line.

## 5. Out of scope

- Where the trailing state is stored (`/tmp`) — CC-C's `3n.c`.
- What happens to a position whose exit was missed in a past window — not measured, no repair proposed.
- Anything on the main Dashboard or the AI pages.

## 6. Dependencies and sequence

Step 2 next. Code at Step 3 only after Langston clears Step 2. Deploy only after B-ENTRY-GATE closes and item 2a (B-RTB-PROMOTION-RETRY-STORM) deploys (KD-82, KD-185).

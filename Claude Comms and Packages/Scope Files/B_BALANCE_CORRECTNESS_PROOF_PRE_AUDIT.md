# B-BALANCE-CORRECTNESS-PROOF — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

> **Batch:** B-BALANCE-CORRECTNESS-PROOF (`#614`, plan row 87a) · **owner** CC-C · **change-class: architecture** (unchanged from the scope header)
> **Scope:** `B_BALANCE_CORRECTNESS_PROOF_SCOPE.md` r0.3, approved by Langston (1586563802969940040 at `3082c3229`; recorded `23dbc1e6c`).
> **Terms of this step (PM, 1586572384281043075):** code, history and records only — no staging read, no database read, no deploy, no deploy-window row; main Dashboard and AI pages out; pushes done by 08:00Z or held to release-done; Step 3 waits for PM's word after Langston rules.
> **Audit ref:** working tree at `251020064530d425146baff241173bd0c1d6232e` (clean, `git status --porcelain --untracked-files=no` empty), equal to `origin/migration/aws-supabase` after `git fetch`. Every `path:line` below is at that ref.
> **The logs-and-database source (six-sources row 2) is DEFERRED to §D, after release-done, by PM's terms.** Every claim below that needs it says so.

---

## 0. PREVIOUSLY STATED → NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| Δ1 | Scope OBJ-2: engine-computed net vs persisted net is *"the one unchecked P&L hop"*; the work is to re-read the persisted net and pass it as `dbNetPnl`. | **That wiring already exists.** `84fb20b8f` (2026-07-31, *"A8 / #620: wire the engine-vs-persisted P&L check — the one invariant never checked"*) passes the close write's own returned row as `dbNetPnl`: `_persistedNetPnl` declared `active-execution-engine.ts:6561`, set from `_persistedTrade?.netPnl` at `:6784-6786`, passed at the C5 call `:7053`. The C5 check asserts it and logs `ROUND_TRIP_MISMATCH` / `ROUND_TRIP_OK` / `OBSERVED` (`c5-financial-diagnostics.ts:307-333`). **What is NOT done:** (i) the both-direction mutation proof `#620`'s SHAPE demanded (the commit touched two source files and no test; the only test naming `logPnlReconciliation` mocks it, `b-class-leg-fill-mode-engine.test.ts:142`); (ii) any runtime evidence the line is written — the hotfix's own record says *"Live firing NOT yet observed"* (`CHANGES_AND_FIXES.md:299`); (iii) **coverage:** it runs at ONE call site, the engine's main close (`active-execution-engine.ts:6761/:6772` → `:7053`). The engine-service close pass (`active-engine-service.ts:567/:572`) and the never-filled booking (`active-execution-engine.ts:3291`) write a close without it, so *"checked on every close"* is not true today; (iv) it compares `net_pnl` only, not the `pnl` column money held sums (`storage.ts` `HONEST_PNL`); (v) the issue head `RUNNING_ISSUES.md:2731` still reads `#620 OPEN`, and the C5 comment `:281-306` still describes the check as unwired. ⇒ OBJ-2 is re-cast (plan P5). | My Step-1 census searched the issue and the scope documents and did not run `git log -S _persistedNetPnl`. Langston and PM did not catch it either. `MISTAKE: wrong-object [B-BALANCE-CORRECTNESS-PROOF] — OBJ-2 scoped an already-wired check as unbuilt; the issue head was read as the code state.` |
| Δ2 | Scope O3 / OBJ-3 opened on *"all three re-anchor alerts carry the same mirror figure, $824.11, across 4.5 months — the strongest form of the (c) question"*, read by PM as a possible mirror fault. | **From the record, the constant figure is consistent with the mirror working correctly on an idle real account.** Two independent records put the real account at USDC 824.11 with no trading: the mirror's own header, written at the first live fetch (P19-B8.2, 2026-07-05), `kraken-mirror-balance.ts:13`; and Kyle's authenticated Kraken dialogs on 2026-09-06, *"30-day spot volume 0.00 USD … (824.11 USDC + 0.05576100 NVDAx)"*, `RUNNING_ISSUES.md:8504`. A stale-cache explanation is excluded across months: the balance cache is in-process with a 60 s life, and its stale-on-lockout return (`kraken.ts:453-457`) cannot survive a restart. **The 2026-11-20 account state is UNPROVEN beyond the v6 alert's own copy of the figure** — only a Kraken account read can confirm it, which is Kyle's, not this batch's. | PM's question, answered from the record as asked. It moves OBJ-3's emphasis from *"is the mirror wrong?"* to *"is resetting paper to an idle real account the intended behaviour?"* — which is §3's new finding. |
| Δ3 | Scope cites the audit cast at `active-execution-engine.ts:7774` and the engine's money-held call at `:9141`. | `:7907` and `:9276` at this ref. | Other batches landed in the engine between the scope ref and this one; location only, no content change. |

---

## 1. THE SIX SOURCES — WHICH WERE READ

| # | source | read? | what it covered |
|---|---|---|---|
| 1 | **Code** at the ref | **YES** | `guardrail-settings.ts:150-280` (retention reader, `getMoneyHeld`, settings builder) · `portfolio-anchor-service.ts` (reason set, `executeReanchor`, `reanchorToLive`) · `friction-divergence-evaluator.ts:1-380` and `core/math/friction-divergence.ts:120` · `kraken-mirror-balance.ts` · `kraken.ts:440-460` · `storage.ts:3830-3880` (`getRealizedPnlSince`, `getStraddleEntryCostAt`) · `c5-financial-diagnostics.ts:222-335` · `active-execution-engine.ts` (`:6561`, `:6784-6786`, `:7053`, `:7841`, `:7907`, `:9098-9111`, `:9276`) · the five producers' refusal catches · `trade-safety.ts:62-79` and `shared/schema.ts:252-279` · the block-reason enum fence test · `b75-retention-sweep.ts:327-380` and `data-archive/hot-horizon.ts:20-65` · `routes.ts:11095-11120` · `startup/portfolio-initializer.ts:18-60` · `scripts/paper-reset-3000.ts:255-275` · `c2_v6_reconstruction.sql` |
| 2 | **Runtime logs + database** | **DEFERRED to §D** (PM's terms) | nothing in this document rests on a log or database read; where a claim would, it is marked |
| 3 | **System Impact Map** | **YES** | `:143` P19-B8.2 balance-policy note (writers, reason set, mirror); `:145` the `measurement_override` addition; §9.15 money-held call sites |
| 4 | **System Manual** | **YES** | `:4403-4412` *Balance Policy & Anchor Events*; the money-held section |
| 5 | **Batch reports + ledger** | **YES** | `#620` (`RUNNING_ISSUES.md:2731-2735`), `#618` incl. its 2026-11-05 note on `reanchorToLive` (`:2855`), `#1171`, `#1080`, `#435`, `#1010` am. (`:8504`); P19-B8.2 scope; B-BALANCE-SESSION-PAIRING scope, pre-audit, change list, completion report |
| 6 | **`bridge/canonical/`** | **YES — no coverage** | `grep -il "re-anchor|reanchor|anchor_version"` over the corpus returns nothing. Expected: the anchor ledger is post-governance (P19-B8.2, 2026-07-05). Recorded as a finding of no coverage, per the recording rule. |

---

## 2. COMPONENT CENSUS (§9.5(a)) AND ENTRY POINTS

### 2.1 Entry points, repo-wide, before any trace
`census.mjs` searched 730 server files and 186 entry-point lines (bootstrap, timers, cron, PM2, systemd); **none of the components below is scheduled.** Every one is reached from a request or from the trading loop:
- **Engine open path** → `evaluateDivergenceAtOpen` (`active-execution-engine.ts:9098`, fire-and-forget, errors logged and swallowed `:9110`) → `reanchorToLive` (`friction-divergence-evaluator.ts:244`).
- **Start-new route** → `executeReanchor('start_new')` (`routes.ts:11117`).
- **Boot** → `initializePortfolioState` → `executeReanchor('launch_snap')` only when a mode's `portfolio_state` row is missing (`portfolio-initializer.ts:48-53`).
- **Hand-run script** → `executeReanchor('measurement_override')` (`scripts/paper-reset-3000.ts:263`, refuses unless flat).
- ⚠️ **The census cannot see `scripts/` or any `.mjs/.js`** (stated in §5); `paper-reset-3000.ts` was found by the code search because it sits under `server/scripts/`.

### 2.2 Per component

| component | writes / creates | reads | mutates | **deletes** | schedules |
|---|---|---|---|---|---|
| `portfolio_anchor_events` (table) | **exactly one writer: `executeReanchor`** (`portfolio-anchor-service.ts:152`), reached by the four callers in 2.1 | `getMoneyHeld` (newest event per mode); the proof (OBJ-1) | none (append-only; unique (mode, version)) | **none found** in the TypeScript programs | none |
| `portfolio_state.balance` | `executeReanchor` only, since P19-B8.5 (`347e9534b`, *"SINGLE-WRITER BALANCE"*) | `getMoneyHeld` fence (`guardrail-settings.ts:201-203`); **the divergence evaluator (`friction-divergence-evaluator.ts:245`)** | none | none | none |
| `getMoneyHeld` | — | anchor event, `getStraddleEntryCostAt`, `getRealizedPnlSince`, retention reader | — | — | **five callers**, each catching `MoneyHeldUnavailable` by name: `xstock_spot/active-dispatch.ts:285`, `signal-orchestrator.ts:2427`, `trade-safety.ts:770`, `active-execution-engine.ts:9276`, and the settings builder (`guardrail-settings.ts:272`, sets portfolio value to null with a warn line) |
| `reanchorToLive` | → `executeReanchor` + the re-anchor alert (a failed alert is swallowed, `:239-242`) | the Kraken mirror | — | — | **one caller: the divergence evaluator.** The scope's "used by the start-new flow" (SIM `:143`) is no longer true: start-new fetches the mirror itself and calls `executeReanchor` directly (`routes.ts:11095-11118`). SIM correction owed (plan P10). |
| `evaluateDivergenceAtOpen` | in-memory 24 h split samples per class | anchor balance, mirror balance, knobs | — | sample pruning, in-memory | **one caller**, the engine open seam |
| C5 `logPnlReconciliation` | error-stream lines only | — | — | — | **one caller** (`active-execution-engine.ts:7053`) |
| `closed_trades.hot_retention_days` key | — | **two readers with different scope filters:** the money-held reader (`guardrail-settings.ts:150-180`: module + name only, refuses on more than one row) and the B75 sweep (`b75-retention-sweep.ts:356-360`: the four `'*'` scopes via `DATA_LIFECYCLE_SCOPE_SQL`, plus a narrow-scope alert `:327-352`) | — | the sweep deletes rows past the horizon | the sweep (systemd, outside the repo's TypeScript; `cannot see` line 8) |
| audit `block_reason` | the promotion-choke-point writer, from `riskCheck.code` cast at `:7907` | — | — | — | — |

**Exactly-one claims above carry their evidence:** single writer of the ledger = `code-refs executeReanchor` (6 hits: 1 definition, 1 wrapper call, 3 callers, 1 import); one caller of `reanchorToLive` = `code-refs` (2 hits: definition + the evaluator's import); one caller of `evaluateDivergenceAtOpen` = `code-refs` (2 production hits: definition + the engine).

### 2.3 Deletion-time state-write census
No objective deletes a writer. OBJ-4 removes a cast (no state); OBJ-5 replaces one reader's query (the state it reads is unchanged). Recorded so the absence is checkable.

---

## 3. 🟨 NEW FINDING (hypothesis until §D and a fresh reader) — THE AUTO RE-ANCHOR TRIGGER MEASURES THE WRONG PAPER FIGURE SINCE SIZING MOVED TO MONEY HELD

**Symptom (observation, from Langston's measured alert rows, scope O3):** paper re-anchors to the mirror figure v4 (2026-08-12, $2,250 → $824.11, 30.8 bps) and v6 (2026-11-20, $820.00 → $824.11, −0.0 bps, 4 min-notional splits); none since.

**Mechanism, with lines:**
1. The trigger compares the paper order against a "live-equivalent" order scaled by **mirror ÷ persisted anchor**: `qLive = qPaper * (liveBalance / anchorState.balance)` (`friction-divergence-evaluator.ts:273`, anchor read `:245`, mirror read `:258`). Both arms derive from that ratio: the bps term from `qPaper` vs `qLive`, the split arm from `(qPaper < floor) !== (qLive < floor)` (`:320`).
2. After an auto re-anchor, the persisted anchor **is** the mirror figure (`reanchorToLive` writes `newBalance = mirror`). If the mirror then stays constant, the ratio is exactly 1, the bps term is 0 and a split is impossible ⇒ **the trigger cannot fire again until the real account moves.** (Arithmetic, not data: with ratio 1, `qLive === qPaper`.)
3. Its built intent was *"typicalOrder = risk%-sized order at each balance"* (P19-B8.2 scope line 19) and its comment states *"notional scales linearly with balance, so Q_live = Q_paper * liveBalance / paperBalance"* (`:11-13`). **The anchor was never exactly the sizing balance:** before November sizing read `getPortfolioBalanceV2` = anchor + realized since the engine session start (`guardrail-settings.ts:26-90`), so the gap existed from B8.2's first day as session P&L. **B-BALANCE-SESSION-PAIRING (`4b54a052b`, 2026-11-05) widened it** — sizing now reads money held (anchor + straddler entry cost + realized since the anchor). That batch's documents discuss `auto_divergence` re-anchors as WRITERS of the anchor (pre-audit :46; scope :35, :39) but never name the evaluator as a READER of it.
4. ⇒ **After any re-anchor, money held = mirror + straddlers + realized ≠ mirror, while the trigger reads parity.** Langston's 01:35Z read (a log read, re-taken at §D.0, not carried as mine): money held $874.31 against anchor $824.11.
   **Narrowings (fresh reader, re-derived at the ref):** (a) the count arm sums a rolling 24 h of in-memory split samples (`:334`) that a re-anchor does not clear, so "cannot fire" holds only once pre-anchor samples have aged out — the seeded cooldown is also 24 h, live value read at §D; (b) any other anchor writer (`start_new`, `measurement_override`, `launch_snap`) moves the anchor off the mirror; (c) "constant mirror" means constant free USD + admitted stablecoins — a deposit or conversion moves it without trading; (d) an xStock open with no liquidity figure skips the evaluator (`:185`), and xStock volume is recorded as zero (`#1268`), so in practice the trigger is crypto-only (inferred, not measured); (e) live mode has no money held (`guardrail-settings.ts:191-194`), so "the live sizing figure is the mirror" is itself an assumption.
5. And v6 itself fired on the count arm from a ~0.5% ratio (820 vs 824.11) — the borderline case the scope already named.

**Rule-24 reading (provisional):** most likely **(2) working as designed but unaddressed** — B8.2 chose the anchor as its paper figure while sizing already carried session P&L, and no batch since has decided whether parity should be judged on the anchor or on the sizing figure; November made the gap structural (straddlers persist for the anchor's life). **(3)** if the decision is that the anchor was a simplification that no longer fits. Not (1) until §D shows the figures.

**DISPOSITION: folded into this batch (1) — OBJ-3.** It is the same decision OBJ-3 already owns (what an `auto_divergence` anchor means); the options gain one axis, *which paper figure the trigger compares*, and the provenance pack for KD-34 carries this section. No new batch, no new slot.

`REVIEWER: claim-only (§3 mechanism + Δ1 completion claim) · "name the objects that would settle this; what other states are consistent?" · 2 hits on §3 (the gap predates 4b54a052b; the 24 h sample carry-over) + 4 narrowings; 3 hits on Δ1 (coverage = one call site; net_pnl only; no live firing recorded) · re-derived y — guardrail-settings.ts:26-90, evaluator :185/:334, active-engine-service.ts:567/:572, aee:3291, CHANGES_AND_FIXES.md:299`

---

## 4. PER-OBJECTIVE AUDIT

**A-1 (OBJ-1, the proof).** `c2_v6_reconstruction.sql` (30 lines) already computes, per paper anchor event, money held before and after from the ledger, straddler entry cost and realized P&L, using the same `never_filled`/`hard_reset` exclusions as `storage.ts:3830/:3855`. ⚠️ **Two spellings to align, not one:** the SQL uses `opened_at < t AND (closed_at IS NULL OR closed_at > t)` exactly as `getStraddleEntryCostAt` does, but the app's realized term uses `notNonOutcomeReason` — the exclusion list must be read from that helper at Step 3, not copied. `c2` has no I1 chain check, no I2 fills arithmetic, no I3 log comparison, no I4 attribution; those are additions. Q1 move: `git mv` to `scripts/analysis/balance_proof/` under a version-neutral name, forward pointer at `B_PAPER_STANDARD_REGISTRATION_PRE_AUDIT.md:113`, `pin_files.txt:9217-9218` untouched, `.out.csv` stays.
**A-2 (OBJ-1 I4 forward fix).** `executeReanchor` stores eight fields and no mirror snapshot; `reanchorToLive` holds the snapshot in hand (figure, per-asset breakdown, fetch time) and drops it after quoting it in the alert. A nullable jsonb column written only there is the smallest change. **A new column on an append-only ledger is a migration (tracked SQL + rollback in git + MANIFEST entry).** ⚠️ Finding §3 means the next auto anchor may not come while the account is idle, so the column's first real write is not a verification window — it is proven by unit test and migration readback.
**A-3 (OBJ-2).** See Δ1. The persisted net comes from the `.returning()` row of the close write, so it is the database's own stored value at zero extra read; that satisfies the scope's "re-read" intent without a second query. Residual: the mutation proof, runtime evidence (§D.9) and the issue closure.
**A-4 (OBJ-3).** Options stand as scoped plus §3's axis. KD-34: owner + Langston + Coltrane on a provenance pack; PM records.
**A-5 (OBJ-4).** The cast `riskCheck.code as InsertExecutionAttemptAudit['blockReason']` (`:7907`) hides a non-storable code from the compiler; the fence test (`b-balance-session-pairing-block-reason-enum.test.ts`) catches it at CI. The B-ENTRY-GATE conflict cited when removal was declined was a joint-deploy collision (SESSION-PAIRING change list r3 (c)); B-ENTRY-GATE is verified and closed (2026-11-24), so the conflict no longer holds. Inside `if (!riskCheck.ok)` the code is `TradeSafetyResultCode` (`trade-safety.ts:81-83`), so dropping the cast makes the assignment compile only if every code is in the enum's type. ⚠️ **Hypothesis until `tsc` shows it:** that `insertExecutionAttemptAuditSchema`'s inferred type carries the enum as a literal union, not `string`. If it is `string`, a type-level assertion is used instead. Proven either way by mutation at Step 3.
**A-6 (OBJ-5).** The two readers can disagree today: the money-held reader matches a narrower-scope row the sweep does not see (the sweep's own alert says *"a narrow row is not out-voted; it is unseen by the sweep"*, `b75-retention-sweep.ts:348`). `hot-horizon.ts:25-31` already exports the scope filter and `parseLifecycleNumber`; the money-held reader already imports the latter. One resolver there, used by both, keeps the more-than-one-row refusal.
**A-7 (OBJ-6).** The five producers each catch the refusal and return or null without any counter. The engine and orchestrator catches are the two that skip a cycle; a deduped alert with self-clear on the next success is new code in the money-held module, not in each producer.
**A-8 (OBJ-7).** Text and a query; no code reader.

---

## 5. AUDIT AIDS RUN

**Ref:** `git rev-parse HEAD` = `251020064530d425146baff241173bd0c1d6232e` on a clean tree (code search prints no ref). Census header for every symbol run: **`CENSUS <name> at 251020064 (working tree)`** (no change marker). History runs: `--ref origin/migration/aws-supabase` → `251020064530; no fetch performed` (a fetch was run by hand just before).

| component | command | result | hits followed |
|---|---|---|---|
| `getMoneyHeld` | `code-refs.mjs getMoneyHeld --file server/services/guardrail-settings.ts` · `census.mjs --symbol getMoneyHeld --file …` | 21 refs, 10 production; census: declared `:191`, 20 type-aware uses in 6 files, 4 reached, 2 not | all five producers read (§2.2); `active-dispatch.ts` "NOT REACHED" is a resolvable-import miss — it is reached via `eval-cycle.ts:77`; the other unreached file is the unit test |
| `evaluateDivergenceAtOpen` | same pair, `--file server/services/friction-divergence-evaluator.ts` | 19 refs, 2 production | engine `:9098` and the definition; 17 test hits not relevant to callers |
| `reanchorToLive` | same pair, `--file server/services/portfolio-anchor-service.ts` | 2 refs | the evaluator's import + definition (§2.2 one-caller claim) |
| `executeReanchor` | same pair | 6 refs | `routes.ts:11117`, `paper-reset-3000.ts:63/:263`, `portfolio-initializer.ts:48`, wrapper `:225`, definition `:152` — all read |
| `parseLifecycleNumber` | same pair, `--file server/services/data-archive/hot-horizon.ts` | 12 refs, 8 production | sweep `:56/:373`, money-held reader `guardrail-settings.ts:15/:172`, `hot-horizon.ts:64`, capacity-gate script `:35/:561` (not relevant: a different key) |
| `getStraddleEntryCostAt`, `logPnlReconciliation`, `evaluateReanchorTrigger` | same pair | **`ERROR: no top-level declaration`** — they are class methods / declared in another file | **not run as symbols — the tools take top-level declarations only (blind-spot 3).** Covered by repo grep instead: straddle `guardrail-settings.ts:209`, `storage.ts:753/:3855`; C5 `active-execution-engine.ts:7053`; trigger `core/math/friction-divergence.ts:120`, evaluator `:51/:345` |
| `portfolio_anchor_events` | `census.mjs --table portfolio_anchor_events` | `CENSUS portfolioAnchorEvents / portfolio_anchor_events at 251020064 (working tree)` | confirmed from the write site (`executeReanchor` insert), not by name match |
| history | `history.mjs <path> --ref origin/migration/aws-supabase` for `guardrail-settings.ts` (20 commits, 7 batches), `portfolio-anchor-service.ts` (4 commits: P19-B8.2, P19-B8.5, B-LOSS-WINDOW-OPERATOR-CLOSES, B-BALANCE-SESSION-PAIRING), `friction-divergence-evaluator.ts` (2: P19-B8.2, B-XSTOCK-VOLUME-CARRY), `c5-financial-diagnostics.ts` (8; B-BALANCE-TRUTH, A8 via `84fb20b8f` unattributed), `portfolio-initializer.ts` (3), `active-execution-engine.ts` (419) | ledger rows followed: `#618` note `:2855` (the unguarded automatic minter — already names the straddle half of §3; §3 adds the ratio half), `#1171`, `#1080`, `#1268`/KD-148 (volume input to the evaluator, not this batch) |

**Census "cannot see" lines, quoted:** *raw SQL strings (table and column names in sql`...` or text queries)* · *string-keyed access (obj[name], route strings, config keys, JSON)* · *dynamic import() with a computed path, require() of a computed path* · *JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files* · *TypeScript outside both tsconfig includes … scripts/ is the largest* · *routes reached by HTTP string* · *systemd units and cron on a host but not in this repo* · *entry points not using .start / setInterval / cron.schedule / … (setTimeout chains, event listeners, queue consumers)*. **And not stated by the tool: top-level `scripts/` is excluded** — `c2_v6_reconstruction.sql` and the crew tooling were read by hand.

**The eight blind-spot lines:**
1. **Two value lists agreeing (type vs database enum):** APPLIES — `TradeSafetyResultCode` (`trade-safety.ts:62-79`, 17 members) vs `execution_block_reason` (`shared/schema.ts:252-279`, 18 incl. historical `MAX_TRADES`), compared by hand: every code present. The fence test already compares them plus migrations.
2. **Literal copies of a list:** APPLIES — the non-outcome close reasons appear as a literal in `c2_v6_reconstruction.sql` (`never_filled`, `hard_reset`) and as `notNonOutcomeReason` in `storage.ts`; Step 3 reads the helper rather than trusting the SQL copy (A-1).
3. **Properties and fields:** APPLIES — three method symbols could not be run (table above); grep used.
4. **Sibling producers of one label or panel:** APPLIES — two producers of a re-anchor (the evaluator and the start-new route both fetch the mirror), confirmed by hand (§2.2).
5. **What a site MEANS:** APPLIES — `qLive` is a *scaled* notional, not a measured live order; and the C5 `OBSERVED` line means "not checked", not "checked green" (`c5-financial-diagnostics.ts:328-331`).
6. **Error paths:** APPLIES — `reanchorToLive` swallows a failed alert (`:239-242`), the evaluator seam swallows every error (`aee:9110`), each producer swallows the refusal (§2.2).
7. **A library's own behaviour:** APPLIES — drizzle-zod's inferred enum type for OBJ-4 (A-5, a hypothesis until `tsc`).
8. **Files outside the TypeScript programs (`scripts/`):** APPLIES — the c2 SQL, the B75 sweep's systemd schedule; read by hand or marked.

---

## 6. IMPLEMENTATION PLAN

Each item names the finding it falls out of. Nothing is `UNAUDITED`.

| P | what | from |
|---|---|---|
| **P1** | `git mv` `c2_v6_reconstruction.sql` to `scripts/analysis/balance_proof/balance_proof_reconstruction.sql`; forward pointer at `B_PAPER_STANDARD_REGISTRATION_PRE_AUDIT.md:113`; `pin_files.txt` untouched | A-1, Q1 |
| **P2** | Extend it into the proof: I1 chain (contiguous versions, `old(v)=new(v−1)`, v1 NULL arm); I2 per-close fills arithmetic in SQL mirroring `computeRealizedPnl`, to column precision; I3 comparison input (the `[MONEY_HELD]` lines exported to a CSV by a small read-only script); I4 within-epoch and across-boundary identity with reach (i)-(iii). Exclusion list read from `notNonOutcomeReason`. Separate populations reported separately (hot retention vs since-anchor). Fixtures: every one named in the scope, run red before the real-data PASS | A-1, OBJ-1 |
| **P3** | Mirror snapshot column on `portfolio_anchor_events` (nullable jsonb), migration + rollback in git + MANIFEST; written only by `reanchorToLive`; unit test that `executeReanchor` from the other three callers leaves it NULL and `reanchorToLive` fills it; the proof reads it when present (I4 total from the next mirror anchor) | A-2, Q2 |
| **P4** | OBJ-3 provenance pack (§3 + the measured ledger from §D.1/§D.6 + the add-back magnitude from §D.0) to owner + Langston + Coltrane under KD-34, options (a)/(b)/(c-bps)/(c-count) **plus the ratio basis (anchor vs money held)**. Code only after the recorded decision, then unit tests per reason/arm and the OBJ-1 re-run | §3, A-4 |
| **P5** | OBJ-2 re-cast: (a) a unit test driving `logPnlReconciliation` both ways (forced drift beyond tolerance → `ROUND_TRIP_MISMATCH`; equal → `ROUND_TRIP_OK`; `dbNetPnl` undefined → `OBSERVED`); (b) a fence that the engine still passes `_persistedNetPnl` at the C5 call; (c) **the coverage gap — the engine-service close pass (`active-engine-service.ts:567/:572`) and the never-filled booking (`aee:3291`) get the same check from their own returned rows, or are named in `#620`'s closure as deliberately out with the reason (a never-filled row books zero; Langston rules which)**; (d) compare `pnl` beside `net_pnl`; (e) §D.9 runtime count; (f) close `#620` with a cited closure naming `84fb20b8f` and the test, and correct the stale C5 comment | Δ1, A-3 |
| **P6** | OBJ-4: drop the cast at `:7907`; if inference is `string`, add a type-level assertion that `TradeSafetyResultCode` is assignable to the enum's union; mutation: add a fake code to the union only → `tsc` fails; tsc baseline via `--sync --batch B-BALANCE-CORRECTNESS-PROOF` | A-5 |
| **P7** | OBJ-5: one exported resolver in `data-archive/hot-horizon.ts` (four `'*'` scopes + `parseLifecycleNumber` + more-than-one-row refusal); the money-held reader and the sweep both call it; fixture with a narrower-scope row returns the same value from both | A-6 |
| **P8** | OBJ-6: a consecutive-refusal counter inside the money-held module, alert owner CC-C, deduped, self-clearing on the next success; fake-clock test (fires at N, not N−1; clears); N set from §D.8 | A-7 |
| **P9** | OBJ-7: method text in the System Manual's money-held section; the pause query shipped beside the proof and run on the SESSION-PAIRING window (2,413 decisions, `BOOK_FULL` separated) | A-8 |
| **P10** | System Impact Map `:143`: `reanchorToLive` has one caller (the evaluator); start-new calls `executeReanchor` directly. Cross-reference `:143` → `:145` (C1). System Manual `:4407`: add `measurement_override` to the reason set (C1, zero occurrences today) | §2.2, C1 |

**§D additions this audit makes:** **D.9** — the count of `[C5-PNL-RECON] ROUND_TRIP_OK` / `ROUND_TRIP_MISMATCH` / `OBSERVED` lines in the error stream (they are `console.warn`), with its reach read first (P5). **D.10** — the evaluator's own `[B8.2][divergence]` per-open lines since v6, to show the ratio is 1 and splits are 0 (§3 point 2, as data). All §D reads stay after release-done with PM clearance.

**Deploy window: none filed.** No objective's verification reads an observation window: OBJ-1 is read-only over existing rows; P3 is proven by unit test and migration readback (the next mirror anchor may never come, §3); P5's runtime evidence reads lines already written; P8 is a fake-clock test. Stated so the absence is a judgement, not a skip.

**Order:** P1 → P2 (needs §D for the PASS, not to write) → P5, P6, P7 (independent, small) → P3 → P8 (N from §D.8) → P9 → P4's code only after the KD-34 decision → P10 at Step 10.

---

## 7. PLAIN-LANGUAGE SUMMARY
The audit found three things. One of the jobs in the scope — checking that the profit the engine works out matches the profit saved in the database — was already built in July and simply never marked done, so that job shrinks to proving it works and closing it. The $824.11 figure the paper balance keeps resetting to looks like the real Kraken account sitting idle, not a fault: two separate records show that exact balance with no trading, though the November figure itself can only be confirmed from the account. And the automatic reset rule compares the real account against the reset point, not against the figure paper actually sizes trades from — a gap that has existed since the rule was built and grew in November — so right after a reset it sees a perfect match and stays silent while the real account is idle, even though paper is sizing from about $874 against the account's $824. That goes into the decision the batch already owns about what an automatic reset should mean.
The plan builds the proof from the existing reconstruction, adds a saved copy of the Kraken figure at each reset so the proof can check it later, and tidies three small items (a type check, one shared setting reader, an alert for repeated refusals). Database and log reads wait until after the release.

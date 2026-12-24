# B-NEWS-ALTDATA-LAYER — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture (declared for the batch in the scope; this document opens with increment 1, objective 6 only)
Owner: ANALYST Claude (CC-C). Scope: `B_NEWS_ALTDATA_LAYER_SCOPE.md`, r2, approved by Langston 2026-12-23 (Discord `1585405867514265754`). PM order 2026-12-23 21:31Z: objective 6 goes ahead offline, from its own Step 2, stopping before Step 6, and must leave the formula audit's use of the same service working. The capture objectives (1-5, 7) wait for Kyle's source choice (KD-207) and get their own increment sections here later.

## Previously stated vs now
- **PREVIOUSLY STATED (P4(c)): six remaining keys. NOW: seven.** **REASON:** `getDefaultFeatures` returns eight keys today, so seven after the cut (Langston, Step 2 ruling `1585418197526646875`).
- **PREVIOUSLY STATED (scope objective 6 FAIL line): "a surviving reader (route consumers, formula audit)". NOW: the formula audit is not a reader of the field.** It constructs the service three times and calls only `calculateRSI`, `calculateSMASlope` and `calculateVolumeDelta` (A3). **REASON:** read at the code; the scope named it as a place to check, not as a known reader.
- **PREVIOUSLY STATED: the formula audit lists RSI at line 69, SMA slope at 95, volume delta at 110 of `feature-enrichment.ts`. NOW: the code is at 71, 101, 116 (at `65ada5ded`), and after this cut it will be at 67, 97, 112.** **REASON:** the entries are labelled approximate and had already drifted; plan item P3 sets them exact.

---

## Increment 1 — objective 6: remove the constant sentiment stub

### A1. The code, at `65ada5ded` (source 1)
`server/services/feature-enrichment.ts` (215 lines):
- `:10` `sentimentScore: number;` in `export interface EnrichedFeatures`.
- `:43` `const sentimentScore = await this.calculateSentimentScore(symbol);` in `enrichFeatures`, returned at `:53`.
- `:66` `sentimentScore: 0.5,` in `getDefaultFeatures` (the insufficient-data return).
- `:143-145` `private async calculateSentimentScore(symbol: string): Promise<number> { return 0.5; }` — a constant. Every result this service has ever returned carries `sentimentScore = 0.5` on both paths.

### A2. Entry points, enumerated first, repo-wide (§9.5(a-ii))
- **Callers of `enrichFeatures` (the only writer of the field):** exactly one — the route `GET /api/learning/features/:symbol`, `server/routes.ts:16686`, which does `await import('./services/feature-enrichment')` at `:16689` and returns the whole result as `data` at `:16691-16695`. Evidence: code search `featureEnrichmentService` (2 hits: the route and the export at `:215`); census reach `server/index.ts:8 -> server/routes.ts:20 -> server/services/formula-audit.ts:3`; census "entry points touching the target (0)" — no timer, cron or `.start` reaches the file.
- **Constructors of the class:** `formula-audit.ts:307, 678, 726`, plus the module singleton at `:215`. No other.
- **Schedulers:** none touch this service. The formula audit's own job (`server/jobs/formula-auto-audit.ts`) reaches it only through `formula-audit.ts`, which does not read the field (A3).

### A3. The formula audit's use of the same service (PM's condition)
`formula-audit.ts` imports the class at `:3` and, at `:307-308`, `:678-679`, `:726-727`, does `new FeatureEnrichmentService()` then `(featureService as any).calculateRSI(...)`, `.calculateSMASlope(...)`, `.calculateVolumeDelta(...)` — three private methods reached through `as any`, so the type checker cannot see these calls. None touches `sentimentScore` or `calculateSentimentScore` (repo search for `sentiment` in `formula-audit.ts`: 0 lines; control: the same search hits `feature-enrichment.ts`, 5 lines). Its formula list at `:105-165` names `feature-enrichment.ts` three times (RSI `line: 69`, SMA slope `line: 95`, volume delta `line: 110`); those line fields are printed in its reports only (`:805`, `:862`), never checked.
⇒ **The risk to the formula audit is not the field; it is the `as any` calls.** Renaming or removing any of the three methods would compile and break the audit at run time. This cut touches none of them; P4's test pins them.

### A4. State-write census for the deletion (§9.5(a-ii))
The cut removes one written value: `sentimentScore` in the route's response body. Readers:
- **TypeScript programs:** `EnrichedFeatures` has 3 references, all inside `feature-enrichment.ts` (code search). `sentimentScore` appears nowhere else in `server`, `shared` or `client` (repo search; control: it hits `feature-enrichment.ts:10/43/53/66`).
- **HTTP consumers of the route:** no client code calls `/learning/features` (search over `client`, `scripts`, `docs`, `e2e`, `tests`: one hit, `docs/current_state/screeners_export/backend/routes.ts:9860`, a frozen export snapshot that is not served). **Staging access log, 2026-12-09 00:00:01Z → 2026-12-23 (all rotated files): 0 requests to `/learning/features`**, against 187,267 `/api/` requests and 83 `/api/learning/` requests in the same files (positive control: the log holds this route family).
- **Database:** none. The only database writer this service ever had, `saveEnrichedFeatures` → `feature_snapshots`, was deleted 2026-08-18 (`DELETED_COMPONENTS_LOG.md`, `#690`), and the table itself was dropped at `94f3869f6`.
⇒ **No surviving reader.** The route stays (it still serves RSI, SMA slope, volume delta, momentum index and sector correlation); only the constant leaves its payload.

### A5. Provenance (source 6 and history)
- Introduced at `49bdf09ad` (2025-10-06, Replit agent), commit message verbatim: *"Implements FeatureEnrichmentService class with methods to calculate RSI, SMA slope, volume delta, momentum index, sentiment score, and sector correlation using historical price and volume data from storage."* The method body was `return 0.5;` at birth and has never changed (`git log -S calculateSentimentScore --reverse`).
- The file's only later change is `fb4acdf8a` (2026-08-18, `#690` chronology fix, which also removed the dead `saveEnrichedFeatures`).
- `bridge/canonical/`: three documents mention "feature"; none mentions sentiment (search over the 14 files returned no line). Consulted, no coverage of this stub.
- **Disposition (scope §1.b): (5) disconnected and should be deleted.** It was named as a feature at birth, never implemented, and has emitted the same constant for fourteen months. Its real successor is this batch's news capture (objectives 1-5), which never routes through this service. Rule 18(a): delete now, through the workflow.

### A6. Logs and database (source 2)
No log line exists for this method; the route logs only on error (`routes.ts:16697`). No table involved (A4).

### A7. System Impact Map and System Manual (sources 3 and 4)
- **System Impact Map:** names `feature-enrichment` only inside the `#690` rider note (`:2583`). The service, its route and its formula-audit dependency have no component entry. **Governance gap, flagged:** Step 10 adds a short entry under the learning routes — the service, its one route, its three `as any` dependents in the formula audit, and that it has no database writer.
- **System Manual:** silent on this service. Correctly so — it is a display/diagnostic route, not architecture, strategy, regime, filter, signal pipeline or math. Step 10 judges N/A with that reason.

### A8. Ledger search (source 5)
`RUNNING_ISSUES.md`: `#690` only (the chronology fix; no decision about sentiment). `BATCH_CATALOG.md` and completion reports: no batch decided to keep the stub. `DELETED_COMPONENTS_LOG.md`: the 2026-08-18 method deletion (precedent: a single-method cut, archived as git history). No Kyle- or Langston-approved decision keeps it.

### AUDIT AIDS RUN
Tree clean (`git status --porcelain --untracked-files=no` empty); `git rev-parse HEAD` = `65ada5deddf0a3f7c2a991bab53f7be04fcdf6cb` for code search, which prints no ref.
| aid | command | result | every hit followed |
|---|---|---|---|
| code search | `node scripts/crew-tooling/code-refs.mjs calculateSentimentScore --file server/services/feature-enrichment.ts` | `error: No top-level declaration of "calculateSentimentScore" found` — it is a class method; the symbol modes take top-level declarations only | covered by repo text search, A4 |
| code search | `… EnrichedFeatures --file …` | 3 references, all in the file (`:3`, `:23`, `:58`) | A4 |
| code search | `… FeatureEnrichmentService --file …` | 6: `:14`, `:215`, `formula-audit.ts:3, 307, 678, 726` | A2, A3 |
| code search | `… featureEnrichmentService --file …` | 2: `routes.ts:16689`, `:215` | A2 |
| census | `node scripts/crew-tooling/census.mjs --path server/services/feature-enrichment.ts` | header `CENSUS feature-enrichment at 65ada5ded (working tree)`; reach via `routes.ts:20` and `formula-audit.ts:3`; 0 entry points | A2 |
| history | `node scripts/crew-tooling/history.mjs server/services/feature-enrichment.ts --ref origin/migration/aws-supabase` | 2 commits (`fb4acdf8a`, `49bdf09ad`); `RUNNING_ISSUES:4074` (#690); `DELETED_COMPONENTS_LOG:909, :916` | A5, A8 |

**Quoted "cannot see" lines.** Code search: raw SQL strings; string-keyed access (obj[name], route strings, config keys, JSON); computed `import()`/`require()`; JavaScript and shell/Python/systemd files; TypeScript outside both tsconfig includes (`scripts/` the largest). Census: type-aware uses; string-keyed access; routes reached by HTTP string; computed imports; entry points not using `.start`/`setInterval`/`cron.schedule`/`cron.createTask`/`cronRegistry.register`. **And not stated by the census output: files under `scripts/` are outside the TypeScript programs** — searched by text instead (A4).

**The eight blind-spot lines:**
1. Value lists agreeing (type vs enum vs literal list): N/A — no enum or value list; one interface field.
2. Literal copies of a list: the formula audit's file/line list (`:105-165`) is a literal copy of method locations — compared by hand, A3; P3 updates it.
3. Properties and fields: `sentimentScore` is a field — searched by text across `server`, `shared`, `client`, `scripts`, `docs`, `e2e`, `tests` (A4); `as any` method calls found by hand (A3).
4. Sibling producers of one label or panel: none — one producer (`enrichFeatures`) and its default (`getDefaultFeatures`), both edited.
5. What a site means: the route returns the whole object, so removing the field changes the payload shape only; no count or filter involved.
6. Error paths: the insufficient-data path (`getDefaultFeatures`) carries the field too — included in P1.
7. A library's own behaviour: N/A — no library involved.
8. Files outside the TypeScript programs (`scripts/`): searched by text, no hit; the one `docs/` hit is a frozen export (A4).

### Plan — increment 1
| # | item | from |
|---|---|---|
| P1 | Delete `sentimentScore` from `EnrichedFeatures` (`:10`), from `enrichFeatures` (`:43`, `:53`) and from `getDefaultFeatures` (`:66`); delete `calculateSentimentScore` (`:143-145`) | A1, A4, A5 |
| P2 | Rule 18: a `DELETED_COMPONENTS_LOG.md` entry (what, why, the A4 census with its access-log control, the A5 provenance) and the archived copy `1-system-manual/_archive/deleted-code/feature-enrichment.calculateSentimentScore.ts.removed` (the scope asks for one even though the 2026-08-18 precedent used git history alone) | A5, A8 |
| P3 | Set the formula audit's three `feature-enrichment.ts` line fields to the post-cut lines (RSI 67, SMA slope 97, volume delta 112), re-read after P1 | A3 |
| P4 | A unit test: (a) the service source has no `sentiment` token; (b) `FeatureEnrichmentService.prototype` still has `calculateRSI`, `calculateSMASlope`, `calculateVolumeDelta` as functions, and each returns a finite number on a fixed series (the formula audit's `as any` dependency); (c) `getDefaultFeatures` returns exactly the seven remaining keys, asserted by name (`symbol, timestamp, momentumIndex, rsi, smaSlope, volumeDelta, sectorCorrelation`), never a count; (a)'s failure message says the fence was written when the stub was cut. Mutation-proved: re-adding the field fails (a)/(c); renaming one method fails (b) | A3, A4 |
| P5 | `tsc` at baseline; the existing formula-health tests stay green | A3 |
| P6 | Step 7 (after the release slot, not now): one authenticated read of `/api/learning/features/BTC` through `dt-api` shows the payload without the field and with the other five values | A4 |
**No item is `UNAUDITED`.** No observation window, so no `DEPLOY_WINDOWS.jsonl` row. Not an edge-finding change: it removes a constant no decision reads. Outcome-neutral: no trading decision, gate, score or calibration stream reads this route.

### Step 10, owed for this increment (folded, Langston Step 2 ruling)
Class `architecture` requires scope, pre-audit, completion report, `BATCH_CATALOG`, `PHASE_HISTORY`, System Manual, System Impact Map; `DELETED_COMPONENTS_LOG` is conditional and applies.
- **This increment lands:** `DELETED_COMPONENTS_LOG.md` + the archived copy (P2), in the code push; the System Impact Map service entry (A7) at its Step 10.
- **Not due this increment, lands with objectives 1-5:** System Manual (this increment touches no architecture; a required document takes no N/A), `PHASE_HISTORY`, `BATCH_CATALOG`, completion report.
- **Plan row:** sprint row 124c, `SPRINT_TO_LIVE_PLAN.md:484`.
- **Declared open:** the batch stays open across increments, so the code push carries a `GOVERNANCE_EXCEPTIONS` open row in the same push.

In plain language: the "sentiment score" has been a fixed 0.5 since the day it was written, and nothing reads it — no screen, no script, and no request to that page in the last two weeks. Removing it changes only the shape of one diagnostic page's reply. The one thing to protect is the formula check, which reaches into the same service for three other calculations; this change leaves those alone and adds a test that would catch anyone breaking them.

### Step 2 ruling (Langston, Discord `1585418197526646875`): PROCEED, two corrections folded above
1. P4(c) seven keys by name, not six by count.
2. Step 10 list completed for the declared class (`PHASE_HISTORY` added; System Manual "not due this increment", never N/A); plan row cited; the `GOVERNANCE_EXCEPTIONS` open row ships with the code.
- **His attack answer (re-derived by him):** no stored payload is a reader; zero database columns match `%sentiment%`; `ai_audit_log` 0 of 4,874 rows carry the literal. Reach he did not close: 924 jsonb columns unscanned, database-stored prompt and config text unsearched.
- **The nginx figures, `RULED ON REPORTED FACT` and not load-bearing.** They were read as `root` on staging. **Corrected recipe (Step 4 find B, Langston `1585424996006625524`; re-run 2026-12-23 ~23:00Z, same figures, 15 files):** `zgrep -c` prints one count PER FILE and exits 0 whether or not a file was readable, so the recorded form could not reproduce one number. The reproducible form, as root: `ls -l /var/log/nginx/access.log*` (the census: `access.log`, `.1`, `.2.gz`-`.14.gz`, all `0640 www-data:adm`, so any non-root reader is denied every file and reads false zeros), then `zcat -f /var/log/nginx/access.log* | grep -a -F '<pattern>' | wc -l` for each of `/api/` (187,267), `/api/learning/` (83) and `learning/features` (0); the oldest line is `09/Dec/2026:00:00:01`. This leg does not carry the deletion: the carrier is that the value was a constant and the field is named in no other source file. The `deploy` account cannot read those files (`640 www-data:adm`), which is why his reading returned nothing for the control too.

### Step 4 ruling (Langston, Discord `1585424996006625524`): PROCEED at `75bc7e912` (code `5cfbcb37d`)
- Attack 1: line fields stay at the declarations. Attack 2: the formula-health timeout is NOT folded (row 59g1a closed; AI-page surface; cause unestablished) — a proposal for Kyle's list via PM.
- Find A (the formula registry's other seven file/line entries all point at unrelated lines; display-only, outcome 2): a proposal for Kyle's list via PM, not folded.
- Find B (the nginx recipe): folded above.
- Nit: a blank line before the class's closing brace (`feature-enrichment.ts:204`); no action.
- **Step 5:** shared CI `51456533821` all four green at `385fd4c84`, which contains `5cfbcb37d`. Step 6 PARKED behind the first staging release; PM's go-ahead returns it.

---

## Increment 2 — objectives 8, 9 and 10 (Half A remainder), r1 — FOR REVIEW

Scope r5, Step 1 approved by Langston (Discord `1585682621256695841`, at `0bec2ce43`); his two Step-2 conditions folded in the scope at `6416fdece` (`1585681055778607236`). **Ref read: `origin/migration/aws-supabase` at `13cbbbb68`** (clean tree). Method: `EDGE_FINDING_METHOD.md` Revision 4, amended 2026-12-23, loaded with the `edge-finding-method` skill. Half B (objectives 1-5, 7) stays gated on Kyle's source decision; this increment answers only the source-independent questions the scope binds to Step 2, and anything that depends on the chosen source is marked `UNAUDITED — PENDING OBJECTIVE 1`.

### Previously stated vs now (increment 2)
1. **PREVIOUSLY STATED:** "there are seven production calls of `computeNetExpectancyKernel`, and three are not `decideMakerTaker` callers" (scope §3f part 3). **NOW:** **five call expressions in four functions** — `decideMakerTaker` twice (`maker-taker-decision.ts:350` taker, `:375` maker), `computeFillEconomics` (`fill-economics.ts:155`), the VTS NetEV pre-filter inline (`signal-orchestrator.ts:3860`), `evaluateTradeExpectancy` (`expectancy.ts:600`) — reached from **twelve production call sites through four input types** (B2). **REASON:** the r5 count mixed two levels, the four `decideMakerTaker` input sites plus the three direct callers. The design is unchanged (the term lives inside the kernel); the input types that must carry the rating grow from three to four (item 2). *Amended after the fresh reader:* the carrier is the kernel input itself, populated at all five builds from four non-uniform upstream sources and two wrappers (B2).
2. **PREVIOUSLY STATED:** "`expectancy.ts` does not [carry the term], and Step 2 confirms" (scope §3f part 3). **NOW: it carries it.** `evaluateTradeExpectancy` is the RTB rank key whenever a signal has no carried `chosenNetEv` (`ready_to_buy_service.ts:2505-2510`: `r = result.netRewardToRisk`, replaced only when `chosenNetEv` is present), and it is the open gate's recorded taker NetEV (`active-execution-engine.ts:7851`, `:7878`, `:7992`, `:8002`); the open gate itself decides on the carried `_b72ChosenNetEv` (`:7908`). **REASON:** census at `13cbbbb68`. How often the rank fallback is reached is not measured; carrying the term in `TradeMeta` makes the question moot.
3. **PREVIOUSLY STATED:** "Step 2 reads `snapshot->>'lastSuccessAt'` across the six warm objects … stale beyond 300 s" and "gaps per day are a Step-2 read" (scope §3d). **NOW:** the database half (Nov 1 → now) is read at Step 2 (B4, read 2); the warm half (six objects, May 4 → Oct 31) is the study loader's **first output, before any feature is computed or any split opened** (plan P2-2). **REASON:** warm objects are archive-storage objects read through the app's storage client, not a database read, and the stale count must be the count over the minutes the study's features are built from; two readers would be two objects reported as one.
4. **PREVIOUSLY STATED:** the visibility margin's two legs "both measured at Step 2" (scope objective 3, §6). **NOW:** the clock leg at Step 2 (B4, read 4); the insert-transaction leg on the news store's own dry-run hour at Half B's Step 2. **REASON:** the store does not exist; another table's inserts would measure a different object.
5. **PREVIOUSLY STATED:** inference by day-block bootstrap (scope §3d). **NOW:** the 1-day-block interval stays primary and a 2-day-block interval is reported beside it; a retain needs both lower bounds above the hurdle (B5). **REASON:** a 24 h forward return sampled hourly overlaps the next UTC day, so 1-day blocks under-state the dependence; the added condition can only narrow a yes. Changed at Step 2, before any outcome is computed.

### B2. Kernel caller census (§9.5(a)) — every path that computes a Net Expectancy (at `13cbbbb68`, tests excluded)

| # | kernel call | enclosing function | production callers | input type that carries the rating |
|---|---|---|---|---|
| K1 | `maker-taker-decision.ts:350` (taker) | `decideMakerTaker` | birth `signal-orchestrator.ts:1233`; RTB refresh `ready_to_buy_service.ts:909`; VTS `vts-runner.ts:2194`; xStock eval cycle `eval-cycle.ts:871`; `fill-economics.ts:133` (in `computeFillEconomics`); `fill-economics.ts:247` (in `repriceAtAsk`) | `decideMakerTaker` input |
| K2 | `maker-taker-decision.ts:375` (maker) | `decideMakerTaker` | as K1 | as K1 |
| K3 | `fill-economics.ts:155` (taker leg at the fill) | `computeFillEconomics` | `repriceAtAsk` `fill-economics.ts:266` (called from `ready_to_buy_service.ts:1295`); open gate `active-execution-engine.ts:8278` (maker arm), `:8424` (taker), `:8426` (taker at plan) | `FillEconomicsInput` |
| K4 | `signal-orchestrator.ts:3860` | VTS NetEV pre-filter (inline, HF9) | itself | the inline call's own arguments |
| K5 | `expectancy.ts:600` | `evaluateTradeExpectancy` | RTB rank key `ready_to_buy_service.ts:2508` (decides when `chosenNetEv` is absent); open gate `active-execution-engine.ts:7851` (record only) | `TradeMeta` |

Exactly these five call expressions exist; the other hits of the name are imports, the definition, comments (`eval-cycle.ts:847`, `vts-runner.ts:2169`, `expectancy.ts:478`) and a governance-checker fixture. An input type that does not carry the rated items computes an unrated number with no error, which is why all four carry them.

**Corrected after the fresh reader (re-derived at `4e28699f4`):**
- **The carrier is the kernel's own input, `NetExpectancyKernelInput` (`net-expectancy-kernel.ts:32`), built separately at each of the five call expressions.** The last column names what each build draws from, and it is not uniform: `MakerTakerDecisionInput` (`maker-taker-decision.ts:113`) and `FillEconomicsInput` (`fill-economics.ts:58`) carry `costs` but each body composes its own friction (`maker-taker-decision.ts:346-374`, `fill-economics.ts:157-159`); `TradeMeta` (`expectancy.ts:74`) carries no cost field and `evaluateTradeExpectancy` fetches costs itself (`:584-594`); the HF9 pre-filter builds its arguments from the `signal` object inline (`signal-orchestrator.ts:3845-3850`). Two wrappers sit above `FillEconomicsInput`: `FillEconInputs` (built at `fill-econ-inputs.ts:30`) and `RepriceAtAskInput` (`fill-economics.ts:211`). So the follow-on adds the items to the kernel input and populates them at all five builds; a field on an upstream type does nothing until its build reads it.
- **Net-of-cost arithmetic outside the kernel, and why the term stays out of each:** `computeNetGeometry` (`cost-model.ts:323-338`, called at `signal-orchestrator.ts:2265` and `ready_to_buy_service.ts:871`) has no win probability, so a log-odds term on `pWin` cannot enter it by construction; `netEvAtMeasuredBase` (`fill-economics.ts:178`) is a watch-only shadow at a separately measured base `p` (`i.measuredBasePWin`), whose purpose is independence from the arm's `pWin`, so the term stays out and the follow-on records that; the post-kernel adjustments (`maker-taker-decision.ts:408-410`, `fill-economics.ts:166`, `:282`) act on the kernel's output and inherit the term.

# 🟨 FINDING — three old expectancy helpers have no callers
---
`isMathematicallyProfitable`, `calculateNetExpectancy` and `getExpectancyBreakdown` (`expectancy.ts:132`, `:150`, `:162`): `git grep` at the ref over `server`, `shared`, `client` and `scripts` returns only their declarations. Legacy net-of-cost formulas beside the kernel, the class rule 18 removes. **DISPOSITION: added to this batch's rule-18 removal as P9-10** (an agreed batch, disposition 2), with a type-aware census and the state-write check at Step 3 before the cut.

REVIEWER: claim-only · "what other states of the world are consistent with: five kernel calls, four input types, every production Net Expectancy goes through them?" · hits: no sixth call found; four carriers are not uniform (above); two out-of-kernel net-of-cost formulas and three no-caller helpers named · re-derived y (`4e28699f4`)

### B3. Objective 9 — the B67.1 retirement census (§9.5(a), (a-ii))

Sites at `13cbbbb68`, tests excluded: `market-regime.ts:226-235` (parameter), `:359` (multiply), `:360` (clamp); `macro-modifier.ts:194` `computeMacroModifier` (sole production caller `market-context-engine.ts:539`; code search 26 uses, 22 in tests), `:335` `buildB67_1Alternates` (sole production caller `factor-ablation-builders.ts:145`; 12 uses, 9 in tests); stand-in `1.0` sites `market-context-engine.ts:1132-1143`, `:1346-1360`; pass-through `:1159`, `:1410`, `:1588`, `signal-orchestrator.ts:2132`, `vts-runner.ts:3103`, `regime-age-factor.ts:138`, `:161`, `multi-tf-agreement.ts:146`, `factor-ablation-builders.ts:125`, `:209`; trade-record writers `active-execution-engine.ts:8751-8752`, `:8904-8905`, `eval-cycle.ts:1309-1311`, `:1381-1382`, `vts-runner.ts:2704-2706`, `:3255-3256`, `:3516-3518`, `:4623-4624`, `:5405-5407`, `:7079-7080`, `vts-service.ts:1035-1036`; VTS modulated chain `vts-runner.ts:3126-3134`, read back at `:3185`; record readers `trade-record-restore.ts:158-159`, `factor-replay-core.ts:230-231`, `:261-262`, `:380-381`, `export-csv.ts:149-150`, `:387-388`; replay `server/scripts/w20c/replay.ts:296`; scripts `server/scripts/b70-b62-relabel-runner.ts:167`, `server/scripts/diagnostic-11.4G.ts:152`.

**Classification (§9.5(a): who writes, reads, mutates, deletes, schedules), at `1c46fe4e6`:**

| class | sites | what removal does there |
|---|---|---|
| **producer** (computes the modifier) | `computeMacroModifier` (`macro-modifier.ts:194`), called once, from the MCE's macro refresh (`market-context-engine.ts:539`), which caches it for the scan | deleted (P9-4) |
| **mutator of recorded confidence** | the multiply `market-regime.ts:359`, then the clamp `:360` | multiply deleted, clamp kept (P9-1, B3.1) |
| **stand-in writers** (no data ⇒ `1.0`) | `macro-modifier.ts:216-224`, `:266-274`; `market-context-engine.ts:1132-1143`, `:1346-1360` | deleted with the producer; no number replaces them (P9-2) |
| **argument pass-through** | `market-context-engine.ts:1159`, `:1410`, `:1588`; `signal-orchestrator.ts:2132`; `vts-runner.ts:3103`; `regime-age-factor.ts:138` (parameter) and `:161` (forwards it to the classifier for the age re-classification); `multi-tf-agreement.ts:146` (passes a literal `1.0`, "no compounding"); `factor-ablation-builders.ts:125`, `:209` | the argument goes with the classifier parameter; tsc lists every caller, so none can be missed silently (P9-1) |
| **ablation (counterfactual) writer** | `buildB67_1Alternates` (`macro-modifier.ts:335`) via `factor-ablation-builders.ts:145`, `case 'b67_1'` | deleted with its emit hooks (P9-4) |
| **trade-record writers** | the eleven write sites listed above, active path, xStock eval cycle, VTS and VTS service | stop writing `macroModifierValue`; `regimeConfidenceRaw` is written from the classifier output, no longer back-derived by division (`active-execution-engine.ts:8625-8628`) (P9-3) |
| **VTS modulated chain** | `vts-runner.ts:3126-3134` (multiplies in the macro value, clamps, stores on the open VTS trade), read back at `:3185` into the signal-eval archive row | record-only: no VTS trade decision reads it (the read at `:3185` feeds `archiveSignalEval`); the macro factor leaves the chain and the 0.4 fallback goes (P9-6) |
| **record readers** | `trade-record-restore.ts:158-159` (restart re-hydration, `num()` of the stored value), `factor-replay-core.ts:230-231`, `:261-262`, `:380-381`, `export-csv.ts:149-150`, `:387-388` | read history; after deploy they read null on new rows. Each is checked to pass null through rather than default it (P9-7) |
| **scripts (outside the TypeScript programs)** | `server/scripts/w20c/replay.ts:296` (compares archived vs replayed `macro_modifier_value` as a REPORTED difference, never a divergence), `b70-b62-relabel-runner.ts:167`, `diagnostic-11.4G.ts:152` | the W20C replay is row 107's (OLD Claude, `T-W20C-SCALAR-LEG`, live work): it is told before the code lands, and its reported-difference line will show every post-deploy row as different by design. The other two are one-shot historical tools, left reading history and listed in the deletion log's "left intentionally" lines (P9-8) |
| **feed archive column** | `macro_feed_archive.modifier_value`: writer `macro-feed-archiver.ts:67` (`input.modifierValue ?? null`), whose only caller passes `undefined` (`external-macro-feed.ts:490`); column list `:19` | always NULL; kept, reason below (B8) |
| **who deletes** | nothing deletes modifier state: the MCE cache entry is overwritten each refresh; trade rows are never deleted by this path | none |
| **who schedules** | the MCE refresh is reached through the routes module's dynamic import (census reach: `server/routes.ts:2070`), no timer of its own found by census (0 entry points); the feed poll is `external-macro-feed.ts`'s 60 s loop, which stays | the feed loop is untouched; census "cannot see" setTimeout chains, so the refresh's own trigger is read by hand at Step 3 before the producer is cut |

**Decision-bearing readers of the modulated confidence: none found.** This repeats the scope's §2 census and is re-proved by objective 9(b)'s on/off run, which is the evidence, not this table. `NOT RE-READ` by a fresh reader.

### B3.1 The clamp bounds — reader census and read 1's expected use

Readers of the two bounds at the ref: the classifier clamp `market-regime.ts:360` (`[b67_5PostCompositionFloor, 1.0]`) and the VTS modulated chain's own clamp `vts-runner.ts:3126-3127` (`_floor = _fullRegimeConfig?.b67_5PostCompositionFloor ?? 0.4`).

# 🟨 FINDING — VTS clamp floor falls back to 0.4
---
`vts-runner.ts:3126` substitutes a hard-coded `0.4` when the regime config is missing, while the live seed is 0.45: a hard-coded fallback for a database-governed setting, on the chain objective 9 edits. **DISPOSITION: folded into this batch** (plan P9-6): the fallback goes, and a missing config refuses the modulated-chain write rather than inventing a floor.

**Read 1 — expected use, written and pushed before it runs (PM `1585688234090958889` item 4).** Read 1 counts, per asset class and UTC day over the last seven full days, pair-scan archive rows whose `regime_confidence` (written from `regimeResult.confidence` at `market-context-engine.ts:1569`, the classifier's post-multiply, post-clamp output) is exactly the floor (0.45) or exactly the ceiling (1.0), and the same on closed trades' `regime_confidence_raw` and `regime_confidence_modulated`. **Its only use is the "before" figure of objective 9(e).** After the multiply is removed, the same count on post-deploy rows is the "after"; the expected change is that the floor share goes to zero at the live seeds (scope §3c step 1: no raw branch reaches 0.45) and the ceiling share moves by however often the multiply pushed a value to 1.0. **It decides nothing**: no plan item, threshold or bound disposition depends on it. If the floor share is already zero, objective 9(e)'s floor half is recorded as vacuous, not as a pass.

### B4. Step-2 database reads — PM window 16:25-17:00Z, 2026-12-24 (START 16:25Z, FINISH 16:28Z; PM `1585688234090958889`)
Every read through `dt-sql` (database-enforced `dt_reader`), one statement at a time, on its default limits; read 1 one UTC day per statement (8-20 s each); the rest under 4 s each. No `Database connection waits on dawntrader_main` alert active at 16:25:02Z (instrument control: 472 resolved rows of that title in the file). One refused attempt (the reader could not open a file under `/root`) failed before connecting; `dt-sql --status` read `not locked` before and after. Query text: staging `/root/r124c/`.

**Read 1 — the objective 9(e) "before" (its use was pushed first at `e4b15b1fd`, B3.1).** Object: `pair_scan_archive.regime_confidence`, the classifier's post-multiply, post-clamp output (`market-context-engine.ts:1569`). Population: every row, Dec 17-23 UTC, per class. Live floor seed: `regime_classifier` `b67_5_post_composition_floor` = 0.45 for `*` (updated 2026-05-15 by `b-new-39-phase1-floor-revert`) and for `xstock_spot` (2026-05-25, `b79.0n.confidence-chain-seed`).

| day | crypto rows | at 0.45 | share | at 1.0 | below 0.45 | crypto max | xStock rows | xStock at 0.45 / 1.0 | xStock min-max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 12-17 | 164,748 | 6,369 | 3.87% | 0 | 0 | 0.995026 | 136,160 | 0 / 0 | 0.500044-0.882576 |
| 12-18 | 151,491 | 3,561 | 2.35% | 206 | 0 | 1.000000 | 140,465 | 0 / 0 | 0.500031-0.879714 |
| 12-19 | 141,033 | 4,975 | 3.53% | 1 | 0 | 1.000000 | 6,058 | 0 / 0 | 0.500491-0.872639 |
| 12-20 | 116,613 | 2,689 | 2.31% | 0 | 0 | 0.938108 | 0 (weekend) | — | — |
| 12-21 | 80,312 | 527 | 0.66% | 0 | 0 | 0.938189 | 136,396 | 0 / 0 | 0.500000-0.878989 |
| 12-22 | 93,450 | 6,428 | 6.88% | 0 | 0 | 0.938191 | 143,224 | 0 / 0 | 0.500135-0.884255 |
| 12-23 | 114,037 | 4,384 | 3.84% | 0 | 0 | 0.941101 | 145,272 | 0 / 0 | 0.500057-0.885861 |
| **week** | **861,684** | **28,933** | **3.36%** | **207 (0.024%)** | **0** | | **707,575** | **0 / 0** | |

Closed trades closed Dec 17-23 (`regime_confidence_raw`, `regime_confidence_modulated`, both `real`, compared within 1e-6): crypto 19 rows (raw non-null 15, range 0.561-0.926), xStock 114 (raw non-null 34, range 0.515-0.980) — **zero at 0.45 or 1.0, raw or modulated.**
**What it says for objective 9(e):** the floor half is **not vacuous for crypto** — 3.36% of crypto pair-scan rows sit exactly on the floor, and 207 rows on the ceiling (206 of them on 12-18). The xStock half is vacuous on both bounds (minimum 0.500000) and is recorded as such. The expected "after" (scope §3c step 1: no raw branch reaches 0.45, so the floor rows are raw × macro products below it) is the prediction 9(e) tests; this read decides nothing now.

**Read 2 — macro feed, database half (Nov 1 00:00Z → Dec 24 16:2xZ).** Object: `macro_feed_archive`; one source in the whole range, `coingecko-pro-global`. Per UTC day: 1,381-1,443 rows (1,440 is one a minute); `fallback_active` rows 18 in total (largest day 12-05, 5); **rows whose `snapshot.lastSuccessAt` is more than 300 s behind `captured_at`: 0**; rows with no usable `lastSuccessAt`: 0; **gaps over 300 s between rows: 2** — 11-04 (688 s) and 11-16 (3,660 s). Control for the zero: the largest age the same expression returned is 132 s (11-26 14:57:26Z, a fallback row), then 60 s, so the count sees real ages. `modifier_value` is NULL by design (`external-macro-feed.ts:490` passes `undefined`; scope §3d already flags the System Manual row). The warm half (May 4 → Oct 31) is the loader's first output (Previously-vs-now item 3).

**Read 3 — crypto trading universe.** `count(distinct symbol)` in `pair_scan_archive`, `asset_class = 'crypto_spot'`, last 24 h to ~16:27Z: **260** symbols over 138,528 rows, against the recorder universe of 357. Per day Dec 17-23 it ranged 119-273 (read 1's `syms` column).

**Read 4 — app-host-to-database clock.** Three brackets: host `date -u +%s.%N` before and after `dt-sql -c "select extract(epoch from clock_timestamp())"` on staging, which is the host the app runs on. The database time fell **inside every bracket** (widths 0.430, 0.394, 0.406 s). ⇒ **|host − database| ≤ 0.43 s**, bounded by the bracket width, not finer. The database time sits 0.167-0.185 s after each bracket midpoint, but the reader's connection setup comes before the query, so the bracket is asymmetric and the midpoint is not the offset. The margin's clock leg uses the 0.43 s bound unless a finer instrument is built at Half B's Step 2.

**Read 5 — macro modifier on xStock closed trades (the r3 mis-attribution, counted).** `closed_trades`, `asset_class = 'xstock_spot'`, `closed_at` not null, every month on file: **1,877 rows, 1,875 carry `macro_modifier_value` ≠ 1.0** (all but 2 in July), range 0.85-1.05 — the crypto modifier's range — while the xStock classifier output never touched either clamp (read 1). Objective 9's record change 3 removes this.

### B5. Objective 8 — the study plan record (`STUDY_FRAMEWORK.md` §1), registered here before any outcome is computed

**Study `S-124c-MACRO-RETEST` r1** · owner CC-C · reviewer Langston · registered by the commit that carries this section (its UTC commit time is the registration time) · decision it informs: whether each of the three crypto macro inputs goes to the scoring follow-on behind row 148a (scope §3d, method step 1).

| record | registered content |
|---|---|
| **Question and decision** | Does each input — BTC dominance, total-market-cap momentum, funding — sorted into tertiles, predict the next 24 h crypto return net of costs by more than +0.20 percentage points (top minus bottom tertile)? The baseline is the unconditional forward net return and each coin's own trailing 24 h return (§3d). Retain, park or retire per method step 7 (§3d). **What overturns a retain:** a sign flip between validation and final test, a failed control, or an absolute leg below zero. **Where it applies:** crypto spot, the recorded universe, this feed source and version, this period; not xStock. |
| **Outcomes already seen before this rule was frozen (§3)** | B-NEW-33's ten verdicts on these same three inputs (build `892da2f27`, 2026-05-15; scope §2 Tier 1) were read by the crew. No outcome of this design — any input against any forward return — has been computed. Reads 1-5 above contain no forward returns. |
| **Population and source** | **Feature source:** `macro_feed_archive`, one source label throughout (`coingecko-pro-global`); warm half 6 objects 2026-05-04 22:33Z → 10-31 (257,192 rows, scope §3d), database half 11-01 → cutoff (≈1,440 rows/day, read 2). **Epoch:** days before the B-NEW-32 Pro-tier deploy (dated by its deploy record at run time; scope gives 2026-05-15) are excluded and counted. **Unit:** coin-hour at the top of each UTC hour; **independent unit: the UTC day** (the inputs are one market-wide value per minute). **Coin universe:** coins with a 1-minute bar in `crypto_spot_ohlc_1m` in that hour (membership as of each hour — the recorder universe, 357 symbols today); the trading universe (260 in the last 24 h, read 3) has no hourly membership store known to reach May, so it is a sensitivity only if read 6 below finds one. **Data cutoff:** the UTC midnight before the run starts, written into the run index before the first feature is built. **Expected size at a Dec 24 cutoff:** 2026-05-15 → 12-23 = 223 days before gap exclusions. **Exclusions, each counted per split and per input:** stale minutes (`lastSuccessAt` more than 300 s behind; database half 0 so far, warm half the loader's first output, P8-2), the two database gaps (11-04 688 s, 11-16 3,660 s) and any warm gap, unknown-outcome hours (scope §3d r5), and synthetic rows. **Feature availability:** the latest archive row with `captured_at ≤ t − 1 s` (the visibility margin here is the clock leg, ≤ 0.43 s by read 4, rounded up; the poll is every 60 s). |
| **Design and controls** | Time-ordered split by day: first 50% train, next 25% validation, last 25% final test, opened once (≈111 / 56 / 56 days at a Dec 24 cutoff). Tertile bounds fitted on train only, then frozen. **Positive control:** a synthetic input equal to the forward return plus noise must be detected. **Negative control:** the real input shuffled in whole-day blocks must not be. A control that misbehaves voids the result (objective 8 FAIL). **Alternative explanations to separate:** a market-wide drift that all three inputs share (the drop-one refit, §3d step 6); a regime mix that differs between tertiles (the per-regime cells, descriptive); the cost assumption (the absolute leg and the fee level at which it turns positive). |
| **Measures and decision rules** | Primary: top-minus-bottom tertile mean 24 h forward net return, entry at the ask and exit at the bid, minus 0.80% per side (`#1010`). Retain only when the **98.3% day-block bootstrap lower bound exceeds +0.20 pp**, the sign agrees in validation and final test, **and** the absolute leg (top tertile's own net return) is positive; fee-blocked park, open park and retire exactly as §3d. **Added at Step 2 (PREVIOUSLY/NOW item 5):** the same interval with **2-day blocks** is reported beside the 1-day one, and a retain needs both lower bounds above the hurdle. **Minimum detectable gap:** with about 19 final-test days per tertile, the standard error of the difference is `σ_d × √(2/19)`, where `σ_d` is the day-level standard deviation of the equal-weighted 24 h forward net return. `σ_d` is measured on **training days only, feature-blind**, before validation is opened (P8-3), and the resulting gap is written into the run index before any tertile is scored. *Illustration only, not a measurement:* at `σ_d` = 3%, the gap detectable with 80% power at the 98.3% bound is about 2.9 pp above the hurdle — the scope's "power for a large effect only". **Inconclusive:** an interval touching or spanning the hurdle (park, open). **Inspection:** train freely; validation once the frozen rule is committed; final test once. |
| **Run and recovery** | **Code:** one read-only study script under `scripts/analysis/` (outside the app; no app code, objective 8), committed before the run with its ref in the run index. **Reads:** the warm objects through the archive storage read path (P8-1), the database half through `dt-sql` only, inside PM database windows. **Permissions:** none new. **Evidence:** the study record `Claude Comms and Packages/Scope Files/B_NEWS_ALTDATA_LAYER_STUDY_RECORD.md` (plan, run index, every look, dead ends included, amendments appended never rewritten); extracts on staging under the study id with each file's sha256 in the run index. **Who checks completeness:** Langston, at the Step 8 pass. **Who decides:** CC-C records each input's step-7 outcome; a retain hands the input to row 148a's owner. **Stop:** a failed control, a failed read, or a missing PM window pauses the run; the final test is not opened until train and validation are recorded. |

**Read 6 — DONE 2026-12-24 17:05-17:07Z** (PM window 17:05-17:20Z, PM 1585703534781792370 and its extension; `dt-sql`, three statements, files `/root/r124c/r6a-c.sql` on staging). (1) Catalog: both stores are daily/monthly-partitioned, 39 partitions each, oldest `…_2026_11`; both primary keys lead on `captured_at`. (2) Database floor: `crypto_spot_ticker_snap` 2026-11-01 00:00:00.129Z, `pair_scan_archive` 2026-11-01 00:00:01.063Z. (3) Archive index (`data_archive_manifest`, warm, `active`): `crypto_spot_ticker_snap` 36 objects, 2026-04-30 22:39:58Z → 10-31 23:59:58Z, 54,693,848 rows; `pair_scan_archive` 154 objects, 2026-05-04 22:40:49Z → 10-31 23:59:32Z, 32,142,741 rows. **Control:** the same statement returned `macro_feed_archive` as 6 objects, 05-04 22:33:16Z → 10-31 23:59:43Z, 257,192 rows — the figures the scope measured at ~13:10Z. **Consequence:** both reach the whole span (from 05-15), so the outcome is bid/ask from the ticker snapshots, and the trading universe has an hourly membership source; the close-plus-half-spread fallback is not needed. **Not established by an index read:** per-day coverage inside the warm span, and whether May rows carry populated `bid`/`ask` — both are the loader's first output (P8-2), before any feature. Opening objects is a separate read.

### B6. The family of looks — reconciled (scope "small" item)

The scope counts **15 looks** (12 overall table cells, 3 inputs × 2 horizons × 2 legs, plus 3 drop-one refits) and, separately, the **full family**: 3 inputs × {single-input tertile, drop-one refit} × {overall + 5 regimes} × {24 h, 4 h} × {two measures: spread and absolute for the tertile; error and top-tertile return for the refit} = **144 looks**. The 5 regimes are the canonical set (`canonical-regime-strategy-map.ts:64-69`), read per coin-hour from the regime label recorded at `t`. **The two counts are the same family at two resolutions:** the 15 are its overall subset, which objective 8's PASS line names; the record logs all 144, plus any variant added later (each added variant is logged and counted, never silent). **Three decide** — each input's overall, 24 h, single-input spread test, at 0.05/3. The absolute leg and the 2-day-block interval on those same three looks are further conditions that can only narrow a yes. **The other 141 spend no allowance**, carry unadjusted 95% intervals and the label `descriptive, not decision-bearing`. A regime cell under 20 days is shown and marked too thin to read.

### B7. KD-207 r4 declaration

- **Objective 9 (retire the multiplier) — `outcome-neutral` for every trading stream:** SQE verdicts, RTB ranks, sizes, entries and exits do not move (B3; proved by objective 9(b)'s on/off run before it ships). **It is a recorded-value boundary**, dated by the deploy sha, in four recorded streams: `pair_scan_archive.regime_confidence` (crypto values change by the removed factor, 0.85-1.05; the 3.36% at the floor will move, read 1), the trade records' `regime_confidence_raw` (no longer back-derived) and `macro_modifier_value` (no longer written), the VTS modulated chain, and `signal_eval_archive`'s chain value. A study reading any of these across the deploy splits at it. **No `calibration_epoch_boundaries` row is written**, because no calibration cell's outcome moves. **Named judgement call for Langston:** whether a recorded-value boundary with no outcome change still wants a row, so a later study finds it in the ledger instead of in this document.
- **Objective 8 (the study):** reads only; no stream touched.
- **Objective 6:** declared in increment 1.

### B8. Columns kept as data, and the one always-NULL column

- **`closed_trades.macro_modifier_value`, `regime_confidence_raw`, `regime_confidence_modulated` — kept.** Their history is evidence (read 5's 1,875 mis-attributed xStock rows are the defect's own record). After deploy `macro_modifier_value` has no writer; the System Manual and System Impact Map record it as history-only, with the deploy sha, and the deletion log lists it under "left intentionally".
- **`macro_feed_archive.modifier_value` — recommend DROP (P9-9).** Census: one writer, `macro-feed-archiver.ts:67`, writing `input.modifierValue ?? null`, whose only caller passes `undefined` (`external-macro-feed.ts:490`) — so every row is NULL by construction; other references to the table are the partition scripts, the retention sweep, the daily cutover, the warm export (`b70-table-export.ts:98`, `SELECT *`) and the archive-status panel's table list, none naming the column. A dropped column on the partitioned parent is a catalog change; the rollback adds the column back NULL, which loses nothing because nothing was ever in it. Warm objects already exported keep the NULL key; the study loader tolerates both shapes. **Named judgement call for Langston:** drop now (rule 18) versus keep with the reason recorded (objective 9(d) allows either).

### B9. Rule-18 plan — what is removed and how it is recorded

`computeMacroModifier`, `buildB67_1Alternates`, the `b67_1` ablation case and both emit hooks (signal orchestrator and VTS runner), the per-class switch and the 11 `macro_modifier` constants (their `module_constants` rows removed by migration with a rollback file in git; MANIFEST entry). Each gets a `DELETED_COMPONENTS_LOG.md` entry (what, why, the B3 census as blast radius, archive path, commit) and an archived copy under `1-system-manual/_archive/deleted-code/` with the `.removed` suffix. **Deletion-time state-write census (§9.5(a-ii)):** the producer writes the MCE's cached macro context; its readers are the B3 pass-through and ablation sites, all removed or re-pointed in the same change, and tsc proves no reference survives. The three "left intentionally" lines: the trade-record history columns (B8), and the two one-shot scripts (B3).

### B10. Half B — the source-independent answers the scope binds to Step 2

- **`readable_at` stamping (C-2):** each item version is inserted by a single-statement transaction that stamps `readable_at = clock_timestamp()` in the statement. The row becomes visible at commit, which follows the stamp by at most that transaction's duration, so the visibility margin is **clock leg (≤ 0.43 s, read 4) + the measured maximum insert-transaction duration** (measured on the store's own dry-run hour at Half B's Step 2, Previously-vs-now item 4). Not chosen: a later "publish" update after commit — it is still not the commit time and doubles the writes.
- **SEC EDGAR (source S3) terms, read from the SEC's public pages for this audit:** access is free with no account or key, including the `data.sec.gov` submissions API; automated access is capped at 10 requests per second and must declare a User-Agent; the SEC's website policy calls its information public and copyable without permission, asks for citation, and restricts the EDGAR name and logo (sources: `sec.gov/os/accessing-edgar-data`, `sec.gov/privacy`). **The pages say nothing about third-party material quoted inside filings**, so storing filing bodies is not assumed licensed; the store keeps metadata and the filing link unless Kyle's source decision adds a body licence. `NOT RE-READ`.
- Everything else in Half B depends on the source Kyle picks: `UNAUDITED — PENDING OBJECTIVE 1`.

### B11. AUDIT AIDS RUN

Census (header as printed): `CENSUS computeMacroModifier at 9e319459d (working tree)` — `node scripts/crew-tooling/census.mjs --symbol computeMacroModifier --file server/core/metrics/macro-modifier.ts`; 26 type-aware uses in 5 files, 2 files reached through `server/routes.ts:2070` (dynamic import), 0 entry points. `CENSUS buildB67_1Alternates at 9e319459d (working tree)` — 12 uses in 4 files, reached through `server/index.ts:995` → `vts-runner.ts:297`, 0 entry points. `CENSUS computeNetExpectancyKernel at 9e319459d (working tree)` — declared `net-expectancy-kernel.ts:91`, 33 uses in 9 files, 5 reached, 0 entry points. Every non-test hit is a row in B2 or B3. Code search: `node scripts/crew-tooling/code-refs.mjs <symbol>` on the same clean tree, `git rev-parse HEAD` = `9e319459d`; `refreshMacroContext` is a method, so code search returned no counts — its trigger is read by hand at Step 3 (B3, "who schedules"). History, `--ref origin/migration/aws-supabase` at `e4b15b1fd3b0`: `market-regime.ts` 20 commits / 10 batches, `macro-modifier.ts` 4 / 2 (B67.1, B79.0n.CONFIDENCE), `factor-ablation-builders.ts` 6 / 4, `expectancy.ts` 39 / 13, `maker-taker-decision.ts` 6 / 4, `fill-economics.ts` 8 / 2; 0 `RUNNING_ISSUES`, `DECISIONS` or deletion-log entries cite `macro-modifier.ts`.
Census "cannot see", quoted: raw SQL strings; string-keyed access; computed `import()`/`require()`; JavaScript, shell, Python and systemd files; TypeScript outside both tsconfig includes (`scripts/` largest); routes reached by HTTP string; host cron and systemd; entry points not using `.start`/`setInterval`/`cron.schedule`/`cron.createTask`/`cronRegistry.register`. History "not covered": batch ids only in commit bodies; issues citing the component by prose name; history before the path's first commit; phase-scoped sub-batch ids. **`scripts/` is outside the census, written in here:** the three script readers in B3 came from `git grep`, not the census.
The eight blind-spot lines:
1. **Two value lists agreeing:** the 11 `macro_modifier` constant names in code vs `module_constants` rows — compared by hand at Step 3 before the migration is written.
2. **Literal copies of a list:** `macro-feed-archiver.ts:19`'s column list vs the table — compared (B8).
3. **Properties and fields:** `macroModifierValue` / `regimeConfidenceRaw` are fields, invisible to the symbol census — found by `git grep` (B3 trade-record writers and readers).
4. **Sibling producers of one label:** the VTS modulated chain is a second producer of a modulated confidence beside the classifier — named (B3, P9-6).
5. **What a site means:** `:3185` read as record-only (feeds `archiveSignalEval`); `trade-record-restore.ts:158` read as re-hydration — read by hand.
6. **Error paths:** the stale and z-not-computable stand-ins are error paths — listed (B3, P9-2).
7. **A library's own behaviour:** Postgres dropping a column on a partitioned parent — stated as the plan's assumption (B8), checked on staging by the migration's own dry run.
8. **Files outside the TypeScript programs:** `scripts/` — the three script readers (B3); `scripts/kd266` and crew tooling do not touch these symbols (git grep, 0 hits outside B3).

### B12. The plan — increment 2 (each item points to its finding)

| item | what | from |
|---|---|---|
| **P8-1** | Study loader: read the six warm `macro_feed_archive` objects and the database half into one minute series, recording each object's id and checksum | B5, Prev/now 3 |
| **P8-2** | Loader's first output, before any feature: stale minutes beyond 300 s and gaps, per day, warm and database | B4 read 2, Prev/now 3 |
| **P8-3** | `σ_d` on training days, feature-blind, and the minimum detectable gap, into the run index before scoring | B5 |
| **P8-4** | Read 6 — DONE (both stores reach the span); per-day coverage and May `bid`/`ask` population read by the loader at P8-2 | B5 |
| **P8-5** | The study run and record, 144 looks logged, three decide | B5, B6 |
| **P9-1** | Remove the multiply at `market-regime.ts:359` and the classifier's macro parameter; tsc drives the pass-through edits; rewrite the `:352-358` comment so each bound has its own reason | B3, B3.1 |
| **P9-2** | Delete the three `1.0` stand-in sites with the producer | B3 |
| **P9-3** | Trade-record writers stop writing `macroModifierValue`; `regimeConfidenceRaw` = the classifier's output | B3, B4 read 5 |
| **P9-4** | Delete `computeMacroModifier`, `buildB67_1Alternates`, the `b67_1` case, both emit hooks, the switch; constants by migration with a rollback file | B3, B9 |
| **P9-5** | Objective 9(b) on/off run and 9(e) before/after (read 1 is the "before") | B3, B3.1, B4 read 1 |
| **P9-6** | VTS chain: the macro factor leaves `vts-runner.ts:3126-3134`; the 0.4 fallback goes and a missing config refuses the chain write | B3.1 finding, B3 |
| **P9-7** | Record readers pass null through, never default it | B3 |
| **P9-8** | Tell row 107's owner (OLD Claude) before P9-3 lands that W20C's reported difference on `macro_modifier_value` will show every post-deploy row | B3 |
| **P9-9** | Drop `macro_feed_archive.modifier_value` (pending Langston's call, B8) | B8 |
| **P9-10** | Delete the three no-caller helpers in `expectancy.ts` after a type-aware census | B2 finding |
| **P10-1** | §3f reaches Kyle with §3e through PM, one design | scope obj 10 |
| **Step 10** | System Impact Map: B67.1 section (`:2237` bound note, `:2242` strike), the trade-record fields; System Manual `:12368` and the four B67 lines; deletion log; KD-207 boundary text | B7, B8, B9, scope §3c |

**Observation windows:** none filed. Objective 9's checks read single post-deploy rows and an on/off run, not a window; the study reads history.
**Fresh reader:** one claim-only pass on the B2 kernel census, record in B2. Other load-bearing claims not routed to a reader carry `NOT RE-READ` where they stand.

### Plain-language summary (increment 2)

The audit confirms the old crypto multiplier feeds nothing that makes a trading decision: it only changes recorded numbers, and on xStock rows it records the crypto value by mistake. Removing it moves about 3% of crypto confidence readings off the bottom limit and changes nothing that trades. The retest of whether the three crypto inputs predict anything is now written down in full before anyone looks: about 223 days of data, decided on 3 tests with the rest descriptive, and with enough data only to catch a large effect.

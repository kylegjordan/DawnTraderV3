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

## Increment 2 — objectives 8, 9 and 10 (Half A remainder), r1 — IN PROGRESS, NOT YET FOR REVIEW

Scope r5, Step 1 approved by Langston (Discord `1585682621256695841`, at `0bec2ce43`); his two Step-2 conditions folded in the scope at `6416fdece` (`1585681055778607236`). **Ref read: `origin/migration/aws-supabase` at `13cbbbb68`** (clean tree). Method: `EDGE_FINDING_METHOD.md` Revision 4, amended 2026-12-23, loaded with the `edge-finding-method` skill. Half B (objectives 1-5, 7) stays gated on Kyle's source decision; this increment answers only the source-independent questions the scope binds to Step 2, and anything that depends on the chosen source is marked `UNAUDITED — PENDING OBJECTIVE 1`.

### Previously stated vs now (increment 2)
1. **PREVIOUSLY STATED:** "there are seven production calls of `computeNetExpectancyKernel`, and three are not `decideMakerTaker` callers" (scope §3f part 3). **NOW:** **five call expressions in four functions** — `decideMakerTaker` twice (`maker-taker-decision.ts:350` taker, `:375` maker), `computeFillEconomics` (`fill-economics.ts:155`), the VTS NetEV pre-filter inline (`signal-orchestrator.ts:3860`), `evaluateTradeExpectancy` (`expectancy.ts:600`) — reached from **twelve production call sites through four input types** (B2). **REASON:** the r5 count mixed two levels, the four `decideMakerTaker` input sites plus the three direct callers. The design is unchanged (the term lives inside the kernel); the input types that must carry the rating grow from three to four (item 2).
2. **PREVIOUSLY STATED:** "`expectancy.ts` does not [carry the term], and Step 2 confirms" (scope §3f part 3). **NOW: it carries it.** `evaluateTradeExpectancy` is the RTB rank key whenever a signal has no carried `chosenNetEv` (`ready_to_buy_service.ts:2505-2510`: `r = result.netRewardToRisk`, replaced only when `chosenNetEv` is present), and it is the open gate's recorded taker NetEV (`active-execution-engine.ts:7851`, `:7878`, `:7992`, `:8002`); the open gate itself decides on the carried `_b72ChosenNetEv` (`:7908`). **REASON:** census at `13cbbbb68`. How often the rank fallback is reached is not measured; carrying the term in `TradeMeta` makes the question moot.
3. **PREVIOUSLY STATED:** "Step 2 reads `snapshot->>'lastSuccessAt'` across the six warm objects … stale beyond 300 s" and "gaps per day are a Step-2 read" (scope §3d). **NOW:** the database half (Nov 1 → now) is read at Step 2 (B4, read 2); the warm half (six objects, May 4 → Oct 31) is the study loader's **first output, before any feature is computed or any split opened** (plan P2-2). **REASON:** warm objects are archive-storage objects read through the app's storage client, not a database read, and the stale count must be the count over the minutes the study's features are built from; two readers would be two objects reported as one.
4. **PREVIOUSLY STATED:** the visibility margin's two legs "both measured at Step 2" (scope objective 3, §6). **NOW:** the clock leg at Step 2 (B4, read 4); the insert-transaction leg on the news store's own dry-run hour at Half B's Step 2. **REASON:** the store does not exist; another table's inserts would measure a different object.

### B2. Kernel caller census (§9.5(a)) — every path that computes a Net Expectancy (at `13cbbbb68`, tests excluded)

| # | kernel call | enclosing function | production callers | input type that carries the rating |
|---|---|---|---|---|
| K1 | `maker-taker-decision.ts:350` (taker) | `decideMakerTaker` | birth `signal-orchestrator.ts:1233`; RTB refresh `ready_to_buy_service.ts:909`; VTS `vts-runner.ts:2194`; xStock eval cycle `eval-cycle.ts:871`; `fill-economics.ts:133` (in `computeFillEconomics`); `fill-economics.ts:247` (in `repriceAtAsk`) | `decideMakerTaker` input |
| K2 | `maker-taker-decision.ts:375` (maker) | `decideMakerTaker` | as K1 | as K1 |
| K3 | `fill-economics.ts:155` (taker leg at the fill) | `computeFillEconomics` | `repriceAtAsk` `fill-economics.ts:266` (called from `ready_to_buy_service.ts:1295`); open gate `active-execution-engine.ts:8278` (maker arm), `:8424` (taker), `:8426` (taker at plan) | `FillEconomicsInput` |
| K4 | `signal-orchestrator.ts:3860` | VTS NetEV pre-filter (inline, HF9) | itself | the inline call's own arguments |
| K5 | `expectancy.ts:600` | `evaluateTradeExpectancy` | RTB rank key `ready_to_buy_service.ts:2508` (decides when `chosenNetEv` is absent); open gate `active-execution-engine.ts:7851` (record only) | `TradeMeta` |

Exactly these five call expressions exist; the other hits of the name are imports, the definition, comments (`eval-cycle.ts:847`, `vts-runner.ts:2169`, `expectancy.ts:478`) and a governance-checker fixture. An input type that does not carry the rated items computes an unrated number with no error, which is why all four carry them. `NOT RE-READ` until the fresh-reader record below says otherwise.

### B3. Objective 9 — the B67.1 retirement census (§9.5(a), (a-ii)) — *classification in progress*

Sites at `13cbbbb68`, tests excluded: `market-regime.ts:226-235` (parameter), `:359` (multiply), `:360` (clamp); `macro-modifier.ts:194` `computeMacroModifier` (sole production caller `market-context-engine.ts:539`; code search 26 uses, 22 in tests), `:335` `buildB67_1Alternates` (sole production caller `factor-ablation-builders.ts:145`; 12 uses, 9 in tests); stand-in `1.0` sites `market-context-engine.ts:1132-1143`, `:1346-1360`; pass-through `:1159`, `:1410`, `:1588`, `signal-orchestrator.ts:2132`, `vts-runner.ts:3103`, `regime-age-factor.ts:138`, `:161`, `multi-tf-agreement.ts:146`, `factor-ablation-builders.ts:125`, `:209`; trade-record writers `active-execution-engine.ts:8751-8752`, `:8904-8905`, `eval-cycle.ts:1309-1311`, `:1381-1382`, `vts-runner.ts:2704-2706`, `:3255-3256`, `:3516-3518`, `:4623-4624`, `:5405-5407`, `:7079-7080`, `vts-service.ts:1035-1036`; VTS modulated chain `vts-runner.ts:3126-3134`, read back at `:3185`; record readers `trade-record-restore.ts:158-159`, `factor-replay-core.ts:230-231`, `:261-262`, `:380-381`, `export-csv.ts:149-150`, `:387-388`; replay `server/scripts/w20c/replay.ts:296`; scripts `server/scripts/b70-b62-relabel-runner.ts:167`, `server/scripts/diagnostic-11.4G.ts:152`.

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

### B5-B12 — *drafting:* study plan record (`STUDY_FRAMEWORK.md`), family-size reconciliation and the deciding three, KD-207 r4 declaration, Half-B source-independent answers, AUDIT AIDS RUN, the plan, observation windows, plain-language summary.

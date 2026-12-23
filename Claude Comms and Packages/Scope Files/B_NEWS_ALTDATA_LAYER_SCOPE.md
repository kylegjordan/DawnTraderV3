# B-NEWS-ALTDATA-LAYER — STEP 1 SCOPE (row 124c), r2

change-class: architecture

- **Batch:** `B-NEWS-ALTDATA-LAYER` · `SPRINT_TO_LIVE_PLAN.md` row 124c · owner CC-C (ANALYST Claude) · reviewer Langston (S10 crew, KD-254).
- **Started:** 2026-12-23, on PM Claude's order (early-start list, KD-215; `MASTER_PLAN.md` item 4 "124b audit then 124c capture", item 7 "Row 124c forward capture, under its own gates").
- **Ref read:** `origin/migration/aws-supabase` at `331fd2ece` (r2); r1 read at `4c26ec4d2`.
- **Why `architecture`:** a new external input, a new store, and a new point-in-time reading rule for decision records. Langston kept the class at r1 (2026-12-23 20:52Z, msg 1585399778248892467); it stays.
- **Edge-finding method:** loaded. This batch is the KD-216 exception ("working out which data to collect"): it captures inputs and changes no threshold, gate, score, rank or size. The scoring build is a later follow-on behind row 148a (plan row text; `P25_SCORING_STACK_PRESTUDY.md` §8), and that follow-on runs the full method.

## r2 — what changed from r1, and why (Langston SENT BACK r1, msg 1585399778248892467)

| r1 | r2 | reason |
|---|---|---|
| Objective 3 stamped `features.news` at "the four `archiveSignalEval` sites", copying `features.macro` | **No stamp on any decision record. News is captured into its own append-only store; any decision record in either lane is joined to it afterwards on (symbol, decision instant) against each item's `readable_at`.** | Langston's blocker, re-derived at `331fd2ece`: `buildMacroSnapshot` has one importer (`eval-cycle.ts:109`), so `features.macro` rides the VTS lane only; the engine (7 `archiveSignalEval` calls), the RTB (3) and row 152's refusal capture (1) pass no macro block. A stamp copied from it would give news beside VTS decisions and none beside paper ones (`#1059`'s shape). Carrying a stamp into the paper sites is a blast radius the capture does not need: a join reaches both lanes with zero changes to decision code. |
| "four sites" | four reject **stages**, eight **call sites** in `eval-cycle.ts` | Langston correction; moot under the join, kept so the count is right if a stamp is ever revisited |
| one receipt time per item | **`received_at` + `readable_at` + `ingest_path` (stream / poll / backfill) + `poll_cycle_id` with its start and end** | Langston (1): `#707`'s rule is reader-visible availability, not arrival, and one column cannot tell a stream receipt from an 8-minute poll or a post-restart backfill |
| §4: overlap with 112/113/152 is the decision id only | **Same table as row 152 (`signal_eval_archive`, which `refusal-capture.ts:316` writes), but under r2 this batch writes nothing to it. Row 152's paper stages are in the join denominator.** | Langston (3); the r2 design removes the shared write |
| Objective 6 inside Half B (behind Kyle's source approval) | **Objective 6 is its own increment, shipped regardless of objective 1** | Langston (2): otherwise a Kyle "no" leaves the stub lingering by accident |
| Objective 6 named `formula-audit.ts` sentiment references | `formula-audit.ts` has **0** `sentiment` references; it instantiates `FeatureEnrichmentService` only | Langston correction, re-derived (0 at `331fd2ece`) |
| Langston: the orphan is the whole `feature_snapshots` table | **That table was already dropped**: `94f3869f6` (2026-08-20, P19-B-PERPFEED close-out, "drop the orphaned feature_snapshots (table+schema+3 storage methods…)"); `to_regclass('public.feature_snapshots')` is null on staging 2026-12-23 | the remaining surface is the method and its response field only |
| route at `routes.ts:16668` | `routes.ts:16686` (import `:16689`, `enrichFeatures` `:16691`) | Langston correction, re-derived |
| Objective 5 on/off test only | **adds a contention arm** when Finnhub is the chosen source | Langston: news polling that delays universe discovery changes the universe and so the decisions |

---

## 0. What this batch is for, in one paragraph

Kyle asked (2026-10-02, quoted in the plan row) for *"a component to our confidence index or our ranking index that would look at the news from X stocks and for crypto."* Langston ruled (22:50Z, on the 25-7 precedent) that the **first objective is capture only**: record the news inputs so a later score can be tested against what was actually knowable at each decision, xStock first and crypto on-chain later. KD-207 (Kyle, 2026-12-06): **capture starts only when Kyle approves an input, its source and its cost.** This scope has two halves: **(A)** a short source list for Kyle, and **(B)** the capture design that runs once he approves one. **Both lanes are covered — paper mode and the VTS** — because the news is recorded on its own clock and joined to decisions afterwards, rather than written onto one lane's decision records.

## 1. What already exists — checked before scoping (workflow-01 "does it already exist")

Searched at `4c26ec4d2` (r1): `server/`, `shared/`, `drizzle/`, `client/src` for provider names (finnhub, polygon, benzinga, alphavantage, newsapi, marketaux, glassnode, cryptoquant, santiment, coinglass, lunarcrush, whale), `sentiment`, `headline`, `news feed`; `RUNNING_ISSUES.md` + `BATCH_CATALOG.md`; `bridge/canonical/` (14 files).

| what | where | bearing on 124c |
|---|---|---|
| **No news ingestion anywhere.** No provider client, no news table, no news field on any decision record. | the search above | new capability. **`NOT RE-READ`** (Langston ruled it on reported fact; not load-bearing on Step 1) |
| **A Finnhub key is already held** (`FINNHUB_API_KEY`, 2026-05-21, Q-PA-1), used for xStock universe discovery (`xstock-universe-discoverer.ts:15-16,52-53`) and quote/profile/search (`server/services/stocks.ts:49,113,225,272`). | code | a source needing **no new account**. ⚠️ one rate budget, shared with discovery (System Manual: "Finnhub leg dominant (~9m50s) because 479 symbols × 60 req/min ceiling"; `#127` open) |
| **P19-B5b `#94` `features.macro`** — capture-only decision-time macro snapshot, null-preserving, per-source freshness stamps, zero migrations. | System Impact Map P19-B5b section; `macro-snapshot.ts:37`; sole importer `eval-cycle.ts:109` | **VTS lane only** (above). r2 keeps its freshness-stamp idea and drops its delivery mechanism |
| **xStock decision records that exist today, by lane** (`signal_eval_archive`, `asset_class='xstock_spot'`, 24 h to 2026-12-23 ~21:00Z): paper `rtb_price_shadow` 1,384 rows / 169 symbols, `admitted` 167/125, `rtb_price` 56/45, `rtb_revalidate` 37/36, `fill_policy` 17/16, `entry_fill` 11/11, `sqe` 6/6; VTS `strategy_internal` 813,123/450, `sqe` 9,491/260, `tcl` 6,464/232, `admitted` 247/158. Each row carries `symbol`, `asset_class`, `mode`, `captured_at`. | staging via `dt-sql` | the join denominator. **Paper rejections before the SQE are not recorded** — that is KD-186's known xStock pre-filter gap, owned by row 124b, not this batch |
| **The shared decision key** (KD-186 r4 line 73; 124b capture decision §2, §5: one evaluation id per pair × cycle, field name settled at row 152's Step 2) | `1-system-manual/pm/decisions/2026-12-06_row124b-capture-scope.md` | when it lands, the join can key on it as well as on (symbol, instant) |
| **A legacy sentiment stub.** `calculateSentimentScore()` returns `0.5` (`feature-enrichment.ts:143-145`); read at `:10/:43/:53/:66` and served by `GET /learning/features/:symbol` (`routes.ts:16686`), which has no `client/src` caller (Langston's control: `client/src` returns 173 hits on `learning`). `formula-audit.ts` instantiates the service (RSI/slope/delta audit, fixed under `#690`) and reads no sentiment field. | code; `#690`; `DELETED_COMPONENTS_LOG` (saveEnrichedFeatures, Aug 18) | §5 objective 6 |
| `bridge/canonical/`: **no file mentions news or sentiment** (0 of 14; control: 10 of 14 match "regime"). | corpus | no pre-governance intent to honour |

## 2. Provenance (1.b)

- **Tier 1 — the capability being added.** `1-system-manual/STRATEGIC_DIRECTIONS_AND_AI_EDGE.md` item E, introduced by `6de2e9189` (2026-06-05) *"Roadmap: fold in strategic directions (AI-edge research) + VTS-standalone resequence + xStock calib resume scope"*. Item E's design: *"pull sources → AI/structured scoring → feed into signal scoring → re-weight by realized predictive value. xStock-first."* It names look-ahead bias as the known hazard. The plan row narrows the first objective to capture only (Langston 22:50Z) and gates it on KD-207. **Disposition (2): relevant, updated to today's intent.**
- **Tier 1 — `feature-enrichment.ts` `sentimentScore`.** Introduced by `49bdf09ad` (2025-10-06, Replit agent), verbatim: *"Implements FeatureEnrichmentService class with methods to calculate RSI, SMA slope, volume delta, momentum index, sentiment score, and sector correlation using historical price and volume data from storage."* Never given a source; `0.5` since. `#690` (2026-08-18) rebuilt the service's chronology and kept the file live for the route and the formula audit; it did not address sentiment. **Disposition (5): disconnected from any decision; a constant that would read as a real sentiment input beside the one this batch builds.**
- **Tier 2 — read only:** `signal_eval_archive` and its writers (`eval-cycle.ts`, `active-execution-engine.ts`, `ready_to_buy_service.ts`, `refusal-capture.ts`) — the decision records the join reads, unchanged; `macro-snapshot.ts` (freshness-stamp shape); `xstock-universe-discoverer.ts` (Finnhub budget).

## 3. Half A — the source list for Kyle (KD-207)

**Public documentation only. No account, key, trial, purchase or provider call was made, and no request named the project.** Prices and limits as the provider's page stated them on 2026-12-23; where a page did not say, this says so. Each must be re-confirmed on Kyle's own account page before money moves.

| # | source | what it covers | price | limits that matter | point-in-time quality |
|---|---|---|---|---|---|
| **S1** | **Alpaca News (Benzinga feed)** | US company news, ticker-tagged; REST history and a real-time stream (600–900 items a day per Alpaca's docs). Fields: id, headline, author, created_at, updated_at, summary, content, symbols, source, url. | Basic market-data plan **$0**; Algo Trader Plus **$99/month**. **Not stated on page whether news is in Basic.** | needs a **new Alpaca account (Kyle's step)**; REST 200 calls/min on Basic; no sentiment field | **best** — pushed as published |
| **S2** | **Finnhub company news** | North American company news, ~1 year history, per symbol | **$0** on the free plan (third-party sources; Finnhub's own pages would not render for a reader) | **key already held — no new account**; free plan ~60 calls/min, **shared with universe discovery**; real-time news stream is premium; free-plan commercial terms not read | **fair** — polled per symbol, ~480 symbols at 60/min ≈ 8 min a sweep, and blind while discovery runs |
| **S3** | **SEC EDGAR filings** (`data.sec.gov` submissions) | every filing (8-K material events, 10-Q, Form 4 insider trades) for the underlying US companies | **$0**, no key | 10 requests/second; automated clients identify themselves (a generic client name, never Kyle's details) | **good** — SEC states typical delay under one second |
| S4 | Massive (formerly Polygon) ticker news | ticker news with per-ticker sentiment | Basic $0 (5 calls/min); Starter $29; Developer $79; Advanced $199/month | page says **"Updated hourly" on all tiers** | **poor** for intraday decisions |
| S5 | Marketaux | multi-source news, entity tagging | Free $0 (25 requests/day); Basic $29; Standard $49; Pro $99/month | free tier far too small for ~480 symbols | fair (polled) |
| — | Crypto on-chain | — | — | **not priced here**; later increment with its own KD-207 list | — |

**MY RECOMMENDATION:**
1. **Approve S3 (SEC filings) now** — free, no account, best-documented timing.
2. **Headlines: S1 (Alpaca/Benzinga) if Kyle opens a free Alpaca account**, and only once the account page confirms news is in Basic. If not, $99/month is Kyle's call with the number in front of him.
3. **Without a new account, S2 (Finnhub) on the key we hold**, as a fallback: ~8-minute freshness and a deliberate pause while discovery runs, recorded as a visible gap.
4. **Not S4 or S5.**

**LANGSTON'S VIEW (2026-12-23 20:52Z, msg 1585399778248892467, his words for PM's list):** *"I agree with the order. Start with the free government filings feed — no account, nothing to pay, and it publishes within about a second, so the record of 'what we could have known' is honest. For headlines, the Alpaca feed is the one worth a free account, but the account page has to confirm headlines are actually included at no cost before any code is written; if they are not, the price is $99 a month and that is Kyle's call with the number in front of him. I would not make Finnhub the main headline source even though it is free on a key we already hold: it shares its allowance with the job that discovers which stocks we trade, so news collection would have to go deliberately blind for about ten minutes every morning — acceptable as a fallback, only if that blind stretch is recorded as a visible gap rather than hidden. Skip the other two: one only updates hourly, the other allows 25 requests a day against roughly 480 symbols."*

**Why buying history does not replace forward capture:** a provider's published time says when it says the item appeared, not when we could read it (`#707`). Only our own `readable_at` proves what was knowable at a decision. Backfilled items carry the `readable_at` of their backfill, so they can never count for a decision made before it.

## 4. Overlap with rows 112, 113, 152 and 124b

- **Rows 112 (exact quote at decision time) and 113 (exit rung stamp):** shared decision id only (Langston accepted, r1).
- **Row 152 (paper Net-EV refusal record):** writes `signal_eval_archive` through `refusal-capture.ts:316` (`archiveSignalEval({... features: input.features ...})`), with paper stages `fill_policy` and `rtb_revalidate` (System Impact Map: archiver carries *"the paper Net-EV refusal stages `fill_policy` + `rtb_revalidate` and the `signalId` identity since B-NETEV-REFUSAL-INSTRUMENT, 2026-12-07"*). **Same table and the same `features` column family r1 proposed to extend. Under r2 this batch writes nothing to `signal_eval_archive`**, so there is no shared write. **Row 152's xStock rows ARE in objective 3's denominator** (24 h: `rtb_revalidate` 37, `fill_policy` 17) and are joined, not stamped.
- **Row 124b:** the capture decision says *"Row 124c (news / on-chain) is separate and is not part of this decision"* (`2026-12-06_row124b-capture-scope.md` §4). Paper pre-filter rejections with no record are 124b's gap; when 124b records them, they join here with no change on this side.
- **Storage:** the news store is a new table with its own retention (objective 2), so it adds nothing to `signal_eval_archive`'s footprint. Step 2 measures its bytes in a dry-run hour and returns any tier we do not already pay for to Kyle.

## 5. Objectives (Half B runs only after Kyle approves a source; objective 6 does not wait)

| # | objective | verification (PASS / FAIL, written before any data) |
|---|---|---|
| **1** | **Kyle's source decision is recorded before any capture code ships.** PM takes §3 to Kyle; his approval names the source(s) and the monthly cost. | PASS: a PM decision row quoting Kyle's approval, cited in the Step-2 document. FAIL: any capture code reaches the shared branch without it |
| **2** | **Append-only news item store.** One row per item version: provider, vendor id, symbols, headline, source, filing type (SEC), vendor published and updated times, **`received_at`** (app clock, when our client got it), **`readable_at`** (database time the row became visible to readers), **`ingest_path`** (`stream` / `poll` / `backfill`), **`poll_cycle_id` with the cycle's start and end** (poll only). A vendor update writes a new version; nothing is overwritten. Own retention, recorded in the storage policy. No article body unless the source's licence allows it (Step 2 reads it). | PASS: on staging, items appear with all four time/path fields populated; a known filing or headline is found by vendor id (positive control); a forced restart produces `backfill` rows whose `readable_at` is after the restart. FAIL: any row missing `readable_at` or `ingest_path`, an overwritten row, or a backfill row whose `readable_at` precedes its insert |
| **3** | **Point-in-time join for both lanes.** A reviewed read (view or function) that, for any xStock decision record with (symbol, asset class, decision instant `t`), returns the items with `readable_at ≤ t − margin` and the source's health at `t` (objective 4). The margin covers app-to-database clock difference and is measured at Step 2, not assumed. Denominator: every xStock row in `signal_eval_archive` in a stated window, both modes, all stages present (§1 table), plus paper opens. | PASS: over a staging window, every denominator row returns a determined answer — items, or "none, source healthy", or "unknown, source down" — never silence; and a seeded item made readable at `T` appears for a decision at `T + margin + 1 s` and not for one at `T − 1 s` (both arms). FAIL: any row with no determined answer, or the seeded item counted before it was readable |
| **4** | **Source health tells "no news" from "source broken"**, on the `#994` principle: liveness from activity across many symbols, never one quiet name. Recorded as intervals per source (connected / disconnected; poll cycle completed / missed; deliberate pause, e.g. during universe discovery). A broken source raises an operator alert; a quiet market and a deliberate pause do not. | PASS: a forced disconnect raises the alert and marks the interval down; an empty news hour with a live source and a recorded pause do not alert and read as healthy / paused in the join. FAIL: any of the three misclassified |
| **5** | **Outcome-neutral.** No SQE verdict, RTB rank, size, entry or exit changes. **(a)** Census: no decision-path module imports the news module (r2 writes nothing in the decision path). **(b)** On/off: identical verdicts, ranks and sizes on the same inputs with capture on and off. **(c) Contention arm, only if S2 (Finnhub) is chosen:** universe discovery's run time and its output symbol set with news polling on equal those with it off, or polling is proven paused for the whole discovery run. | PASS: (a) zero importers; (b) zero differences; (c) as stated or N/A with S2 not chosen. FAIL: any importer, difference, or a discovery run that overlaps live news polling |
| **6** | **Remove the constant sentiment stub — its own increment, shipped whether or not Kyle approves a source.** Delete `calculateSentimentScore()` and the `sentimentScore` field from `FeatureEnrichmentService`'s result and the `/learning/features/:symbol` response; rule 18 (`DELETED_COMPONENTS_LOG.md` entry, archived copy). `feature_snapshots` needs nothing (dropped `94f3869f6`). | PASS: field and method gone, tsc at baseline, the §9.5(a-ii) census shows no surviving reader of the field (route consumers, formula audit). FAIL: a surviving reader |
| **7** | **First usable date and the lost forward window** per source (KD-186 r4 line 85): the first decision instant the join can answer with a healthy source, and the decisions since 124c's agreed start that never will. | PASS: both numbers in the Step-7 record with their populations |

**Out of scope:** any score, LLM call or model; any use in confidence or ranking (the follow-on, behind 148a); any change to a decision record or decision-path code; crypto on-chain (later increment, its own KD-207 list); the main Dashboard and AI pages (Kyle 2026-10-19).

## 6. Risks named now

- **Rate-budget collision (S2 only):** objective 5(c).
- **Look-ahead through timestamps:** objectives 2-3 key on `readable_at`, never vendor time or `received_at`. The follow-on scoring build inherits the join, so it inherits the rule.
- **Clock difference between the app and the database:** the margin in objective 3, measured at Step 2.
- **Restart:** the store and the health intervals are durable; a restart shows as a down interval plus `backfill` rows, both visible in the join.
- **Licence:** storing third-party headlines may be restricted by plan; Step 2 reads the chosen source's terms first.

## 7. Plan placement

Row 124c in `SPRINT_TO_LIVE_PLAN.md` leads with `B-NEWS-ALTDATA-LAYER` and cites this file. Objective 6 ships as its own increment under this batch (no new plan row, so no new slot; Langston (2)). Half B cannot start until objective 1 is met; Half A ends at this step with the list going to PM, then Kyle.

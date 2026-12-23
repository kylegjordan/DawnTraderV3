# B-NEWS-ALTDATA-LAYER — STEP 1 SCOPE (row 124c), r1

change-class: architecture

- **Batch:** `B-NEWS-ALTDATA-LAYER` · `SPRINT_TO_LIVE_PLAN.md` row 124c · owner CC-C (ANALYST Claude) · reviewer Langston (S10 crew, KD-254).
- **Started:** 2026-12-23, on PM Claude's order (early-start list, KD-215; `MASTER_PLAN.md` item 4 "124b audit then 124c capture", item 7 "Row 124c forward capture, under its own gates").
- **Ref read:** `origin/migration/aws-supabase` at `4c26ec4d2`.
- **Why `architecture`:** it adds a new external input, a new store and a new field on every xStock decision record. Under the precedent below, the System Manual could be judged N/A. The strictest document set is declared anyway, and Langston can lower it.
- **Edge-finding method:** loaded. This batch is the KD-216 exception ("working out which data to collect"): it captures inputs and changes no threshold, gate, score, rank or size. The scoring build is a later follow-on behind row 148a (plan row text; `P25_SCORING_STACK_PRESTUDY.md` §8), and that follow-on runs the full method.

---

## 0. What this batch is for, in one paragraph

Kyle asked (2026-10-02, quoted in the plan row) for *"a component to our confidence index or our ranking index that would look at the news from X stocks and for crypto."* Langston ruled (22:50Z, on the 25-7 precedent) that the **first objective is capture only**: record the news inputs beside each decision during the paper run, xStock first and crypto on-chain later. Then a later score can be tested against what was actually knowable at each decision. KD-207 (Kyle, 2026-12-06): **capture starts only when Kyle approves an input, its source and its cost.** So this scope has two halves: **(A)** a short source list for Kyle, and **(B)** the capture design that runs once he approves one.

## 1. What already exists — checked before scoping (workflow-01 "does it already exist")

Searched at `4c26ec4d2`: `server/`, `shared/`, `drizzle/`, `client/src` for provider names (finnhub, polygon, benzinga, alphavantage, newsapi, marketaux, glassnode, cryptoquant, santiment, coinglass, lunarcrush, whale), `sentiment`, `headline`, `news feed`; `RUNNING_ISSUES.md` + `BATCH_CATALOG.md`; `bridge/canonical/` (14 files). Result:

| what | where | bearing on 124c |
|---|---|---|
| **No news ingestion anywhere.** No provider client, no news table, no news field on any decision record. | the code search above | the capability does not exist; this is new. **`NOT RE-READ`** (an absence claim; the search terms are listed so Langston can re-run them) |
| **A Finnhub key is already held** (`FINNHUB_API_KEY`, provisioned 2026-05-21, Q-PA-1). It is used for xStock universe discovery (`/stock/profile2`, `xstock-universe-discoverer.ts:15-16,52-53`) and for quote/profile/search (`server/services/stocks.ts:49,113,225,272`). | code | a news source that needs **no new account**. ⚠️ It shares one rate budget: discovery already runs at the full free-plan pace for ~10 minutes a day (System Manual: "Finnhub leg dominant (~9m50s) because 479 symbols × 60 req/min ceiling"; `#127` open) |
| **The exact pattern to copy: P19-B5b `#94`**, the xStock decision-time macro snapshot. `features.macro` is stamped on every xStock decision record in `signal_eval_archive` at all four `archiveSignalEval` sites. It is capture-only for Phase-25 item 25-7, null-preserving, carries per-source freshness stamps, and needed zero migrations. | System Impact Map, P19-B5b section; `server/asset_classes/xstock_spot/macro-snapshot.ts:1-30` | 124c's per-decision stamp is `features.news`, built the same way |
| **The shared decision key.** KD-186 r4 line 73: *"Share the decision ID across the xStock pre-filter hooks, the 112–113 market data and row 152's refusal record."* The row 124b capture decision mints an evaluation id per pair × cycle; its field name is settled at row 152's Step 2. | `1-system-manual/pm/decisions/2026-12-06_row124b-capture-scope.md` §2, §5 | 124c joins on that id once it lands. Until then it rides the archive row itself, exactly as `features.macro` does |
| **A legacy sentiment stub.** `FeatureEnrichmentService.calculateSentimentScore()` returns a constant `0.5` (`server/services/feature-enrichment.ts:143-145`). It is served by one route, `GET /learning/features/:symbol` (`routes.ts:16668`), which has no caller in `client/src`, and it is instantiated by `formula-audit.ts`. Nothing in the trading path reads `sentimentScore`. | code; introducing commit below | a second "sentiment" that is a constant. §5 item 6 |
| `bridge/canonical/`: **no file mentions news or sentiment** (0 of 14; control: 10 of 14 match "regime"). | corpus | no pre-governance intent to honour; the intent is item E + Kyle 2026-10-02 + Langston 22:50Z |

## 2. Provenance (1.b)

- **Tier 1 — the capability being added.** `1-system-manual/STRATEGIC_DIRECTIONS_AND_AI_EDGE.md` item E, introduced by `6de2e9189` (2026-06-05) *"Roadmap: fold in strategic directions (AI-edge research) + VTS-standalone resequence + xStock calib resume scope"*. Item E's design: *"pull sources → AI/structured scoring → feed into signal scoring → re-weight by realized predictive value. xStock-first."* It names look-ahead bias as the known hazard for LLM-scored news. The plan row (124c) narrows the first objective to capture only (Langston 22:50Z) and gates it on KD-207. **Disposition (2): relevant, updated to today's intent** — capture first; scoring later behind 148a and the method.
- **Tier 1 — `feature-enrichment.ts` `sentimentScore`** (its behaviour changes only if §5 item 6 is approved). Introduced by `49bdf09ad` (2025-10-06, Replit agent), verbatim: *"Implements FeatureEnrichmentService class with methods to calculate RSI, SMA slope, volume delta, momentum index, sentiment score, and sector correlation using historical price and volume data from storage."* The sentiment method was never given a source and has returned `0.5` since then. **Disposition (5): disconnected from any decision; a placeholder that would read as a real sentiment input beside the one this batch builds.**
- **Tier 2 — read or called only:** `archiveSignalEval` and the four xStock eval-cycle sites (the decision record; #94 rides them); `macro-snapshot.ts` (the template); `amr-equity-feed.ts` (a sync in-memory feed snapshot, the shape a news feed snapshot copies); `xstock-universe-discoverer.ts` (the Finnhub key's current consumer — read only for the rate budget).

## 3. Half A — the source list for Kyle (KD-207)

**Public documentation only. No account, key, trial, purchase or provider call was made, and no request named the project.** Prices and limits are as the provider's page stated them on 2026-12-23; where a page did not state something, it says so. Each must be re-confirmed by Kyle's own account page before money moves.

| # | source | what it covers | price | limits that matter | point-in-time quality |
|---|---|---|---|---|---|
| **S1** | **Alpaca News (Benzinga feed)** | US company news, ticker-tagged; REST history and a real-time WebSocket stream (600–900 items a day per Alpaca's docs). Fields: id, headline, author, created_at, updated_at, summary, content, symbols, source, url. | Basic market-data plan **$0**; Algo Trader Plus **$99/month**. **Not stated on page whether news is in Basic.** | needs a **new Alpaca account (Kyle's step)**; REST 200 calls/min on Basic; no sentiment field | **best** — pushed as it is published, so our receipt time is close to real |
| **S2** | **Finnhub company news** | North American company news, about one year of history, per symbol | **$0** on the free plan (third-party sources; Finnhub's own pages would not render for a reader) | **uses the key we already hold — no new account**; free plan ~60 calls/min, **shared with universe discovery**; real-time news stream is premium; free-plan commercial terms not read | **fair** — we poll per symbol, so ~480 symbols at 60/min is ~8 minutes per sweep, longer while discovery runs |
| **S3** | **SEC EDGAR filings** (`data.sec.gov` submissions) | every company filing (8-K material events, 10-Q, Form 4 insider trades) for the underlying US companies | **$0**, no key | 10 requests/second per user; the SEC asks automated clients to identify themselves (a generic client name, never Kyle's details) | **good** — the SEC states a typical delay under one second from dissemination |
| S4 | Massive (formerly Polygon) ticker news | ticker news with per-ticker sentiment and reasoning | Basic $0 (5 calls/min, 2 years); Starter $29; Developer $79; Advanced $199/month | page says **"Updated hourly" on all tiers** | **poor** for intraday decisions — an hourly batch cannot show what was knowable within the hour |
| S5 | Marketaux | multi-source news, entity tagging | Free $0 (25 requests/day); Basic $29; Standard $49; Pro $99/month | free tier far too small for ~480 symbols; entity sentiment not stated on the pricing page | fair (polled) |
| — | Crypto on-chain (exchange flows, large-wallet tracking) | — | — | **not priced in this scope**: the plan row puts crypto later, and it gets its own KD-207 list at that increment | — |

**MY RECOMMENDATION (Langston's view to be added after his ruling):**
1. **Approve S3 (SEC filings) now.** It is free, needs no account, and has the best-documented timing. Material events (8-Ks) are the cleanest "news" there is.
2. **For headlines, S1 (Alpaca/Benzinga) if Kyle is willing to open a free Alpaca account**, on the condition that the account page confirms news is included on Basic. If it is not, the price is $99/month, and that becomes Kyle's call with the number in front of him.
3. **If Kyle does not want a new account, S2 (Finnhub) on the key we already hold**, at $0. The trade-off: ~8-minute polling freshness and one rate budget shared with universe discovery, so news polling must pause while discovery runs (Step 2 designs that).
4. **Not S4 or S5** for this purpose: hourly batching (S4) and a 25-a-day free cap (S5) cannot give a usable decision-time record.

**Why buying history does not replace forward capture:** a provider's published-time stamp says when it says the item appeared, not when we could have seen it. Same lesson as `#707` (xStock bar availability): only our own receipt time proves what was knowable at a decision. Forward capture is the point of this row; vendor history can only backfill a "published" view.

## 4. Overlap with rows 112, 113 and 152 (and 124b)

- **Row 112 (B-DECISION-INSTANT-QUOTE, the exact quote at decision time), row 113 (B-EXIT-DECISION-RUNG-STAMP, which price rung an exit used), row 152 (B-NETEV-REFUSAL-INSTRUMENT, the paper Net-EV refusal record):** all three write decision-time facts, and all share the one decision id (KD-186 r4 line 73). **124c shares the id and nothing else.** It writes none of their fields, they write none of its, and no table is shared. The 124b capture decision states it directly: *"Row 124c (news / on-chain) is separate and is not part of this decision"* (`2026-12-06_row124b-capture-scope.md` §4).
- **What KD-207 asked the 124b audit to return** (the scope of any capture shared with 112–113 and 152): for 124c there is none beyond the id. **Storage:** 124c's per-decision stamp rides the same `signal_eval_archive` xStock rows as `features.macro`, so its bytes add to that table's hot-tier footprint. Step 2 measures the bytes in a dry-run hour and returns any tier we do not already pay for to Kyle (the protocol §5 money rule).
- **Dependency, stated:** 124c does **not** wait for the shared id. Before it lands, the stamp lives on the archive row (as `features.macro` does). After it lands, the news record carries the id too.

## 5. Objectives (Half B runs only after Kyle approves a source)

| # | objective | verification (PASS / FAIL, written before any data) |
|---|---|---|
| **1** | **Kyle's source decision is recorded before any capture code ships.** PM takes §3 to Kyle; his approval names the source(s) and the monthly cost. | PASS: a PM decision row quoting Kyle's approval, cited in the Step-2 document. FAIL: any capture code reaches the shared branch without it |
| **2** | **News item store.** Each approved source's items are recorded once: provider, vendor id, symbols, headline, source, vendor published time, vendor updated time, **our receipt time**, plus a filing type for SEC. It has its own retention, recorded in the storage policy. No article body is stored unless the source's licence allows it (Step 2 reads the licence). | PASS: on staging, items appear with receipt times, and a known filing or headline is found by id (positive control). FAIL: an item without a receipt time, or a duplicate vendor id |
| **3** | **Per-decision stamp `features.news` on every xStock decision record** (the four `archiveSignalEval` sites, like `features.macro`). It counts only items **received at or before the decision instant**, so nothing from after the decision can enter. It carries item ids and counts over fixed look-backs, the latest receipt time, and the feed's own health (connected, age of last message). Explicit `null` when the feed is down, never `0`. | PASS: a staging read shows the stamp on every xStock decision row over a window, and on a seeded or known item the stamp's ids match the store by receipt time. FAIL: any row counting an item received after its decision instant, or a down feed reading as zero news |
| **4** | **Feed health tells "no news" apart from "feed broken"**, using the `#994` principle: liveness judged across symbols, not by one quiet name. A broken feed raises an operator alert; a quiet market does not. | PASS: a forced disconnect in a test produces the alert, and an empty news hour with a live feed does not. FAIL: either case misclassified |
| **5** | **Outcome-neutral.** No SQE verdict, RTB rank, size, entry or exit changes. | PASS: a test runs the same decision inputs with news capture on and off and gets identical verdicts, ranks and sizes. FAIL: any difference |
| **6** | **The constant sentiment stub is removed** (rule 18; §9.4 disposition 1, folded because this batch builds the real input and a constant `0.5` named `sentimentScore` would read as one). This covers the `feature-enrichment.ts` sentiment method and field, its `formula-audit.ts` references, a `DELETED_COMPONENTS_LOG.md` entry and the archived copy. **Langston rules whether to fold it here or name another home.** | PASS: the field is gone, tsc is at baseline, no surviving reader (state-write census at Step 2). FAIL: a surviving consumer |
| **7** | **First usable date and the lost forward window are reported** per source (KD-186 r4 line 85): the date the first decision carried a stamp, and the decisions since 124c's agreed start that will never have one. | PASS: both numbers in the Step-7 record with their populations |

**Out of scope:** any score, LLM call or model; any use in confidence or ranking (the follow-on, behind 148a); crypto on-chain (a later increment with its own KD-207 list); active-path **and** VTS use of the stamp beyond recording it; the main Dashboard and AI pages (Kyle 2026-10-19).

## 6. Risks named now

- **Rate-budget collision (S2 only):** news polling and universe discovery on one Finnhub key. Step 2 must show news polling yields while discovery runs, or the discovery run will slow or fail (`#127` is already open on its length).
- **Look-ahead through vendor timestamps:** handled by objective 3's receipt-time rule. The later scoring build must use receipt time, not published time. Recorded here so the follow-on inherits it.
- **Restart wipes in-memory feed state:** the receipt-time store is durable by design. The in-memory feed snapshot re-warms after a deploy, and the stamp reads `null` until it does (stated, not hidden).
- **Licence:** storing third-party headlines may be restricted by plan. Step 2 reads the chosen source's terms before any body text is kept.

## 7. Plan placement

Row 124c in `SPRINT_TO_LIVE_PLAN.md` already leads its batch cell with `B-NEWS-ALTDATA-LAYER`. This scope commit moves its status to `STEP 1 of 11`. Half B cannot start until objective 1 is met; Half A ends at this step with the list going to PM, then Kyle.

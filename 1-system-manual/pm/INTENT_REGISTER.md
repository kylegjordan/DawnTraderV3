# PM intent register

> One entry per agreed batch. Kyle's words are quoted only from the named source; PM explanations are labelled. Earlier intent is retained when superseded.

## Entry format

### `<BATCH-ID>` — `<plain name>`

- **Owner:**
- **Agreed date and source:**
- **Kyle's words:**
- **PM explanation:**
- **Done means to Kyle:**
- **Scope:**
- **Completion report:**
- **Supersedes / superseded by:** none

## B-PM-CLAUDE — PM coordination machinery

- **Owner:** PM Claude; PM Codex while the Codex crew is on duty
- **Agreed date and source:** 2026-11-04, `Claude Comms and Packages/PM_CLAUDE_STARTUP_PROMPT.md`; updated 2026-11-10 by Kyle's PM Codex chat instruction, KD-68
- **Kyle's words:** *"I need you to be my eyes, my ears, my voice, and to keep everything moving according to our pre-sprint and sprint task lists."*
- **PM explanation:** Give Kyle one project manager that can see the whole plan, keep each owner aligned to batch intent, route decisions and reviewer rulings, identify real stalls, and explain progress in the context of getting the foundational trading machinery and calibration evidence ready for profitable, risk-contained live operation.
- **Done means to Kyle:** The PM role, records, routine skills, transition tools and pruning work for both PMs; crew state is sourced and visible; stalls and drift are acted on within the agreed limits; no historical PM record is lost.
- **Scope:** `Claude Comms and Packages/Scope Files/B_PM_CLAUDE_SCOPE.md`
- **Completion report:** pending batch close
- **Supersedes / superseded by:** none

## R-SBT-XSTOCK-PUBLISHED-BASELINE — Defensible SBT xStock starting baseline

- **Owner:** NEW Claude for mechanism/current-setting provenance and plan integration; ANALYST Claude for published-practice and DawnTrader empirical comparison; Coltrane for transferability review
- **Agreed date and source:** Kyle's original question, PM Desktop transcript 2026-11-06 13:13Z; restored by Kyle in PM Codex chat 2026-11-12 after Coltrane's agreement, KD-73
- **Kyle's words:** *"look at industry standards, what reputable trading firms are doing, and seeing if there's anything that we could start with that we could provide sensible logic for a start on, and then we're monitoring that and have better data to then calibrate with later."*
- **PM explanation:** Reconcile the generic August target-geometry research with the narrower question it did not settle: whether reputable published 15-minute equity momentum/trend practice supplies a defensible starting range for strong_bull_trend on xStock after DawnTrader's much higher costs, operating balance, position sizes, slot limits and clean post-entry-gate outcomes are applied. This is evidence for later calibration, not permission to change a live value.
- **Done means to Kyle:** Each comparable source states its population, timeframe, holding and cost assumptions; the study proves what transfers and what does not; DawnTrader's actual fees, executable spread, volatility and portfolio constraints are applied; the result is a bounded starting range with a pre-stated falsifier, or an honest `not transferable / insufficient` verdict. No live SBT setting changes as part of this research.
- **Scope:** named prerequisite to sprint row 129 / roadmap 25-17; also gates any row 131 / roadmap 25-20 action touching SBT's xStock `min_rr`; does not gate B-SILENT-STRATEGY-CENSUS O3's four candidates
- **Completion report:** pending; the transferability verdict cannot close before the registered clean post-entry-gate SBT window ends or returns insufficient evidence
- **Supersedes / superseded by:** supplements rather than supersedes KD-57; reconciles `TARGET_GEOMETRY_STUDY_PLAN.md` and the generic August industry note in roadmap 25-17

## B-XSTOCK-HOLIDAY-CALENDAR — xStock holiday closures across VTS, paper and live

- **Owner** — NEW Claude, with NEW Codex while Codex is on duty. ANALYST verifies VTS behavior, OLD coordinates live integration with row 183 and INFRA supports operational verification.
- **Agreed date and source** — 2026-11-26, Kyle in the PM Codex chat, KD-122.
- **Kyle’s words** — *“we should fix the calendar altogether in all three modes: VTS paper and live”* and *“we should be able to find the days where the underlying assets will not be trading or the venues won't be open. Find the days when that is and we use the same shutdown procedure as the weekend shutdown procedure”*. *“There should be a batch that's inserted somewhere as opposed to something we work on now. And when I say inserted, I mean in the sprint”*.
- **PM explanation** — A scheduled market closure should trigger the same behavior as the weekend for the affected xStocks. An underlying exchange’s published market calendar and the execution venue’s product schedule establish the actual closure and reopening hours. When schedules differ, the owner verifies what the venue and subscribed feed support for that instrument and gets Coltrane to rule on how the closure applies. Verify against the [NYSE calendar](https://www.nyse.com/trade/hours-calendars), [Nasdaq calendar](https://www.nasdaq.com/holiday-trading-hours) and [Kraken xStock market hours](https://support.kraken.com/articles/market-hours-explained) as applicable.
- **Done means to Kyle** — VTS, paper and live apply the same verified weekend procedure to affected xStocks during a full or observed holiday or an applicable shortened session. Checks cover the last eligible interval, closure, reopening, open positions and working orders, and an ordinary open day with usable quotes. The calendar accounts for confirmed instrument exceptions and can be kept current. Expected closures and genuine feed failures remain distinguishable. Live integration is verified before live xStock enablement; the existing weekend posture work in row 166b governs any pre-close entry or position policy.
- **Scope** — [Sprint to Live Plan, Wave B2](../SPRINT_TO_LIVE_PLAN.md), row 166b1, and [Running Issues](../RUNNING_ISSUES.md), #392. The owner writes the scope at Step 1 when the sprint reaches the slot.
- **Completion report** — Due at the batch’s close, after the applicable three-mode verification.
- **Supersedes** — The September 3 parking of #392.

## #647(i) — watchdog alert write safeguard, KD-123

- **Owner** — NEW Codex / CC-B. Approved November 27, 2026 in the PM Codex chat.
- **Kyle's words** — *"Decision #1 - your recommendation is approved."* This answers the status report recommendation to advance only the watchdog safeguard, in gaps, ahead of #994 Step 3.
- **PM explanation** — A critical watchdog alert must survive a concurrent alert-history rewrite. Verifying this safeguard first lets NEW implement the paper Discord grouping without exposing those warnings to loss.
- **Done** — NEW and Coltrane verify that the watchdog obligation survives both forced write orderings and delivers once. The remaining 2.4b items keep their after-live place. See Sprint to Live §0a rows 3c1 and 3c2 and the Step 2 review at `167e37cef`.

## R-KRAKEN-OPENING-RANGE — Can the U.S. opening-range event transfer to Kraken?

- **Owner:** INFRA Codex, with Coltrane review
- **Agreed date and source:** Kyle, PM Codex desktop chat, 2026-11-29, KD-130
- **Kyle's words:** *"I'd like to commission a study on this where we backtest everything and we monitor over the next, I don't know, month to see whether or not it's something worth pushing to use when we go live."* *"We run the backtest. We also set up the ongoing observation and then just leave it alone. That's what I'd like to do now."*
- **PM explanation:** Compare the 09:30–09:45 New York cash opening range and the first qualifying one-minute event across CME ES/NQ reference contracts, Kraken SPYx/QQQx spot and perps, and a screened set of large equities including NVDAx, AAPLx, TSLAx and GOOGLx. Include established liquid crypto as a separate comparison and verify ANTx, SPCXx and OpenAI product/session availability before inclusion. Measure whether Kraken actually supplies enough fresh and executable depth during the signal and exit minutes for the intended order sizes. Compare the existing DawnTrader opening-range strategy or its recorded rules with the proposed event rules before requesting new machinery.
- **Done means to Kyle:** One reproducible historical result with data coverage, per-market event alignment, skip reasons, hypothetical fills and net outcomes after costs, plus a verified passive forward run of about a month that can operate unattended and has a named readout. Separate candle-only findings from results supported by real trades and quotes. State which instruments merit further validation, which fail, and where evidence is insufficient. Give a conditional integration plan and keep normal go-live work moving.
- **Scope:** INFRA writes the technical scope and uses Coltrane for review. Historical replay and passive capture are authorized under KD-130. Product activation and live orders are separate decisions.
- **Completion report:** Pending historical replay and forward readout.
- **Supersedes / superseded by:** Extends the Nov 29 proxy pilot. No separate ANALYST study assignment.

## B-TOKEN-WATCH — Keep the minimum research record running through go-live (KD-131)

- **Owner:** INFRA Codex and its continuing Infra counterpart.
- **Agreed date and source:** Kyle, PM Codex desktop chat, 2026-11-29.
- **Kyle's words:** *"My point was not to park this for after go live, but to keep the minimum study going that we were already doing."* *"And then we can analyze it after go live and decide whether or not there's anything we want to do with that."*
- **PM explanation:** Keep the existing capped launch sample and already-tracked follow-up observations inside the free limits. Data collection, safety checks and continuity stay active. The research readout and deferred investigations can wait until after go-live.
- **Done means to Kyle:** Birth and follow-up recording continue, collection gaps and consumption remain visible, and the recorded sample is preserved for the later readout.
- **Scope and completion evidence:** B-TOKEN-WATCH Step 7 scope and progress records, KD-90 free-tier cap, INFRA receipt and production evidence. The formal Step 7 readout is deferred. This clarification supersedes plan wording that implied the feed itself was parked.

## R-KRAKEN-OPENING-RANGE — Show research results inside DawnTrader (KD-132, expands KD-130)

- **Owner:** INFRA Codex, with Coltrane review.
- **Agreed date and source:** Kyle, PM Codex desktop chat, 2026-11-29.
- **Kyle's words:** *"I'd want a study page for this."* *"And then the daily updates and checks and results on this page."* *"I'd like us to pay attention to The attributes of or characters, characteristics of these tokens,"*
- **PM explanation:** The DawnTrader page should make it possible to follow the study without opening logs or building chats. The read-only page presents the exact enrolled instruments, source and coverage, historical results and daily forward checks. Spot, perpetuals, synthetic instruments, and reference markets have separate rows.
- **Done means to Kyle:** The page shows earliest/latest usable history and sample size per instrument, historical events and results, daily capture health, the first 15-minute range and trading activity, and hypothetical outcomes and skips. Separate candle proxies from liquidity and cost evidence. Show opening turnover, market activity, and traded size near the high and low where time-and-sales supports it. Record which characteristics carry to the holdout and can inform a later instrument screen. Unsupported results stay visibly unknown.
- **Scope and completion report:** Extend INFRA's `R_KRAKEN_OPENING_RANGE_KD130.md` scope. Data collection runs independently from app publication. Define the contract now, deliver a read-only page at the first safe independent slot, and record authenticated app proof. Backtest and first capture proof, page verification, and Dec 30 readout are separate evidence milestones. No trading activation or additional data spend.

## R-KRAKEN-OPENING-RANGE — Server operation and distinct markets (KD-134, updates KD-133)

- **Owner:** INFRA Codex, with Coltrane review.
- **Agreed date and source:** Kyle, PM Codex desktop chat, 2026-11-29.
- **Kyle's words:** *"I think that it has to be that we tie the asset class to them."* *"all of the processing and the calculations and everything should be running on Hetzner and not my laptop."*
- **PM explanation:** The study should operate through the server. Start with DawnTrader's recent database rows and verified warm archive. Judge coverage per real market and evidence type before supplementing any gaps. Display spot and perpetual separately even where their familiar labels match. The Dow Jones Industrial Average can be a comparison if INFRA verifies the source. Its DIA ETF and any hypothetical DIAx market are distinct.
- **Done means to Kyle:** Hetzner runs retrieval, capture, replay and daily publication unattended. Keep the study independent of Windows, preserve API and feed headroom, and date the completed month from the first verified server observation. Each result and page row traces to its venue, asset class and exact market ID. Existing Token Watch and study-page intent stay in force.
- **Scope and completion report:** Extend the existing plan order 19a and INFRA's Step 2 audit. This replaces the scheduled workstation operating plan and may move the first usable capture. Technical design and proof belong to INFRA and Coltrane.

## R-KRAKEN-OPENING-RANGE — Reuse staging and existing Kraken data (KD-135)

- **Owner:** INFRA Codex, with Coltrane review and OLD staging coordination.
- **Agreed date and source:** Kyle, PM Codex desktop chat, 2026-11-30.
- **Kyle's words:** *"It's in the Dawn Trader staging app that I'm saying to set all of this up."* *"We just add this additional page and these additional calculations all on Hetzner."* *"And I would like to get all this set up before we have the U.S. open so we can start observing right away"*
- **PM explanation:** The existing DawnTrader staging host is the target. Reuse the crypto, xStock spot and perpetual data already recorded there. This release adds calculations and a read-only page using that data, with zero extra Kraken requests. Preserve normal staging checks and verify the study workload does not disturb existing capture or trading. Warm history supports deeper backtest coverage separately from recording today's open.
- **Done means to Kyle:** Verify what the existing feeds record for the Nov 30 09:30 New York opening session and preserve the supported evidence. Start the forward month with the first session meeting the evidence standard. Record missing data honestly, including any part that cannot be reconstructed. Publish the approved read-only page on staging when ready, with distinct market histories and daily study evidence.
- **Scope and completion:** The governing host and source clarification for existing Infra order 19a. Technical proof and scope update belong to INFRA and Coltrane. Earlier KD-134 provenance is retained. No new server, collector or incremental Kraken API allowance is part of this cut.

### 2026-11-30 — Opening Range retained history and forward observation, follow-up to KD-134 and KD-135

- Owner: INFRA, existing study order 19a. Source: Kyle in PM Codex chat, “we should not only be able to have the database for the backtesting data, but we should have it for everything going forward from now is my understanding.”
- PM explanation: Use DawnTrader staging’s existing stored market data both for historical replay and for future daily observations. Identify actual retention, completeness and the clock at which inputs would have been available. Distinguish what complete candles show from what sampled quotes can establish about execution. Review ready artifacts promptly while scheduled evidence accumulates.
- Done: First protected open and subsequent daily retained coverage are verified per exact market identity. Archive bounds and gaps are documented. Calculations and the study page follow their existing review and staging safeguards. The registered Nov 30 observation uses existing feeds only. Scope and verification: R_KRAKEN_OPENING_RANGE_PRE_AUDIT.md A6, `e83c863b8` for KD-135, and `DECISIONS.md` KD-134 for retained warm history. The quotation above records Kyle's Nov 30 follow-up in the PM Codex chat.

## R-KRAKEN-OPENING-RANGE and Phase 25 — Search for durable after-cost edge (KD-137)

- **Owner:** INFRA Codex for the Opening Range research, with Coltrane review. PM carries the reviewed method into the existing Phase 25 calibration work.
- **Agreed date and source:** Kyle, PM Codex desktop chat, 2026-11-30.
- **Kyle's words:** *"if that shows stuff that is close or it shows promise in some areas or another, I don't want it to stop there."* *"even more importantly than win rate, I want it to trade profitably."*
- **PM explanation:** The public material and the described first-15-minute range give a starting rule. Measure where that mechanism helps or fails, then explore plausible changes with a reason for each. Keep the research open to useful partial findings and distinguish exploratory results from confirmed ones. Kyle's friend need not supply private rules.
- **Done means to Kyle:** A repeatable way to identify and test plausible sources of edge, with decision-time data verification, realistic fees and fills, after-cost expectancy, downside, and an independent historical and forward check. Honest evidence may keep one subset of variants or strategies, send a promising lead back to research, or find insufficient support. Preserve existing data boundaries, review gates and work order. No new data spend, live authority, credential change or batch placement is granted.
- **Research handoff:** [Opening Range and Phase 25 Calibration research framework](reviews/2026-11-30_OPENING_RANGE_AND_CALIBRATION_FRAMEWORK.md). INFRA acknowledged KD-137 and is carrying the directive into Opening Range Step 2.

## R-KRAKEN-OPENING-RANGE — One November 30 SPY/USD evidence sample (KD-139)

- **Owner:** INFRA Codex collects, OLD Codex keeps the protected copy, ANALYST Codex independently verifies, and Coltrane reviews.
- **Agreed date and source:** December 1, 2026, PM Codex Desktop chat, following the one-sample approval brief. Kyle's words were *"I approve."* The underlying [INFRA proposal](https://discord.com/channels/1517593423589282044/1517593423589282044/1577075947759210639) defines the one sample and the named roles.
- **PM explanation:** The retained history contained all 90 minutes for the opening sample. This check tries to establish which versions were available at the time the rule would have evaluated them, using the existing staging data for the B74 Kraken xStock spot SPY/USD tuple, Nov 30 14:30–16:00 UTC.
- **Done:** Coltrane clears the exact method, the crew verifies access boundaries and cleared timing, INFRA reads only the approved evidence once in a five-minute window before Dec 9 00:00 UTC, OLD keeps one isolated local write-once copy through Dec 11 00:00 UTC with reviewed disposition before expiry, and ANALYST independently verifies the copy and decision-time linkage during one five-minute read-only window before expiry. Record what the evidence can establish in the Opening Range pre-audit and return only a sanitized verification to Coltrane. The separate host witness and study-page publication keep their own gates.

## R-OPENING-RANGE-DEJABREW-EDGE (19c) — early edge read, then deeper in calibration (KD-236, KD-237, KD-238)
- **Agreed date and source:** 2026-12-13, PM Claude Desktop chat (~11:40Z and ~12:05Z; transcript C:/Users/kyleg/.claude/projects/C--DawnTraderV3-pm/994e6488-db2e-49a0-8e00-4d3635208c2d.jsonl).
- **Kyle's words:** *"I'd like to be able to talk to my colleague about what they're doing, what we tested, and what we see, and maybe by being able to have that discussion with him, we can exchange some more ideas, and I can help him with automation and he can help me with some other edge concepts."* and *"we at least have a baseline set for what we're trying to achieve and surpass if possible."*
- **Why:** see early where an edge can be found on these two strategies now, not only at calibration, so Kyle can compare notes with a practitioner.
- **Done:** a written practitioner baseline; a method-based early read of before-fee selection edge (and after Kraken fees) per instrument; a plain-language read-out labelled preliminary. Not a strategy setting change; calibration decides that later.
- **If skipped:** the two strategies wait for the calibration section with no early read, and Kyle has nothing to discuss with his colleague.

# R-KRAKEN-OPENING-RANGE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

Step 2 working record opened 2026-11-29 UTC. INFRA Codex. Coltrane approved Step 1 at 15:46:42Z on `c657ba0aac978e79c1805930f044aaac18720d10`, request `1576624813114663014`, exact CI `46278309609` four jobs passed. The repository read below is pinned to shared `10697d2d1f215973da723b35374f2a321e2870fe`. The recorded plan items are candidates for the merged Step 2 review.

## Previously stated vs now

| Earlier checkpoint | Current evidence |
|---|---|
| Registry of 40 records | Approved scope lists 50 records, including 23 armed public inputs and 20 B74 inputs. A registry record does not imply a distinct venue instrument. |
| Nov 2–27 initial public replay | Each of the six core perps has 127 complete 90-minute opening windows between May 29 and Nov 27. Those 762 price-only records contain 611 first strict events and 151 no-event windows. The separate BTC/ETH/SOL comparison has 381 windows on the same dates. The nine-session B74 `kraken-equities` proxy remains a separate control. |
| Public spot recent-trade coverage described by the full research window | Saved responses bracket all 32 tested product-dates over the 15-minute open and 30 of 32 over 90 minutes. Bracketing measures endpoint presence. Trade sequence continuity remains unverified. |
| An earlier B74 metadata slot lapsed | The replacement clearance was used once at 15:50Z. It establishes archive families and aggregate bounds. Pair-level availability still needs evidence. |

## Audit

### A1. Archive inventory and provenance

The authorized statement ran 15:50:11.455731029–15:50:11.951857420Z in the Nov 29 15:50–15:55Z slot (request `1576622618545492180`, OLD clearance `1576624836749299875`). Preflight and readback agreed on serving `8f97c294ed705fab920245762183632eec7bad71`, PID 1778615 and restart 717. The read used `dt-sql` and left the application and data unchanged. OLD/PM receipt `1576627088956461078`.

The population is verified manifest rows for eight named B74 families whose timestamp bounds overlap May 29 through Nov 27 UTC. `object_count` is the SQL row count. The SQL does not group by object key. Bounds below are full reported source-row bounds of matching manifests, so May 1 can occur when a manifest overlaps May 29. The families all had catalog-attached partitions, whose contents and dates were outside this read.

| B74 family | Warm/active manifest rows | Earliest and latest source row in the matching manifests UTC |
|---|---:|---|
| Crypto perp candles | 73 | Aug 18–Oct 29 |
| Crypto perp sampled top quotes | 73 | Aug 18–Oct 29 |
| Crypto spot candles | 5 | May 1–Sep 30 |
| Crypto spot sampled top quotes | 34 | May 1–Sep 30 |
| xStock perp candles | 5 | May 1–Sep 30 |
| xStock perp sampled top quotes | 35 | May 29–Sep 30 |
| xStock spot candles | 5 | May 29–Sep 30 |
| xStock spot sampled top quotes | 152 | May 29–Oct 29 |

All eight families returned verified warm/active rows, a positive control for the join and result transform. Of 382 matching manifest rows, 88 belong to candle families and 294 to sampled top quotes. The filter returned zero verified cold or non-active rows. This leaves open unverified records, other source names, records outside the overlap, and inaccessible or incomplete objects. The census establishes neither pair membership nor minute continuity, trade prints, multi-level depth, executable quote coverage, or fills. No payload was opened.

Receipt: local `kd133-b74-manifest-inventory-receipt-2026-11-29.json` and CSV under the KD-130 research directory. Statement SHA-256 `935377abf3a4b102e4a4e1327618f771467ad1a4b685d4c91bedf477a043e72b`. CSV SHA-256 `38f67bd51765b447312972a724f390de72407e398d749b26b4dc194b8c746db4`, 1,148 bytes. REVIEWER: independent fresh reader `b74_receipt_reader` · statement, CSV, and receipt · 382 manifest rows across eight families and limited tier/coverage scope · re-derived yes.

### A2. What B74 records

At the shared ref, `server/startup/passive-archive-bootstrap.ts:264–303` starts the four collector legs. B74's `kraken-equities` spot archiver subscribes to the minute-bar and ticker channels. The bar writer gets aggregate volume and trade count. The ticker writer gets price and displayed size on each available side at recorder receipt time. Inspect `server/services/passive-archive/equity-spot-archiver.ts:110–149,354–385,443–476` and `crypto-spot-archiver.ts:247–340` for the separate Kraken crypto spot path. The shared futures leg records REST candles with null trade count, alongside a public ticker with top prices, sizes and an optional funding rate (`kraken-futures-archiver.ts:108–224`). The writer throttles ticker rows per asset class and symbol before its insert (`ticker-batch-writer.ts:97–119`). That retained sample cannot establish continuous quote or trade coverage. The four-day exact-pair samples and separate public trade-response inventories in the approved scope remain the substantive content checks available today.

The B74 System Impact Map entry (`SYSTEM_IMPACT_MAP.md:2416` onward) gives original archive and writer boundaries and identifies recent live readers of recorder state. Its older three-universe count and xStock futures OHLC note describe earlier deployments. The four active writer mappings and six-month external examples now govern this audit's source labels. Follow the documented `B-NEW-35` duplicate-bar correction and `P19-B-PERPFEED` shared engine history before inheriting any early coverage claim. B74 also supplies the live xStock tick reader, so connecting this research to its feed or taking new staging queries would create operational coupling. The current design reads authorized evidence through existing paths.

### A3. DawnTrader read-only page precedent

`server/routes/token-watch.ts:30–87` reads one derived summary and distinguishes missing data, inaccessible data, malformed data, and staleness. `server/routes.ts:21102–21103` mounts its router on the API and `client/src/App.tsx:251` maps the separate study page within `RequireAuth`. The API mount has no token guard. `server/index.ts:206–207,477–480` mounts the single-tenant guard and the API, and `server/middleware/singleTenantGuard.ts` checks for forbidden request fields. The `/api/` proxy config forwards and rate-limits. The existing historical anonymous-response evidence is already recorded as `RUNNING_ISSUES.md` #1228, owner INFRA, sprint row 197a. The new study borrows the one-derived-file design and uses explicit API authentication before any file read (`server/routes.ts:183` and the guarded route mounts at `:21090–21100`). The approved opening-range contract additionally requires a fixed 2 MiB reader bound, strict schema, US-session-aware freshness, and a complete recoverable publication. Study host, publisher and reader ownership and acceptance proof remain open for Step 2 review. There is no change to the main dashboard in scope.

### A4. Strategy and market-source boundaries

The System Manual's bar-frequency study (`SYSTEM_MANUAL.md:12955`) distinguishes production bar frequency and ORB behavior. Canonical mapping (`bridge/canonical/DawnTrader_Regime_Strategy_Mapping.md:110,160`) documents the original xStock ORB as a fixed UTC range with ATR, volume and target gates. The current code (`server/strategies/orb.ts:70–137,151–209`) still anchors on 14:30 UTC, guards xStock spot and checks its own enabled flag and settings. The signal orchestrator and VTS invoke its detector through the strategy engine. The repository establishes those callers and clock, while the effective settings and runtime behavior remain unmeasured here. Cite the fixed UTC shift across US daylight time and the Long-only code when labeling the historical control. The KD-130 preregistration uses a 15-minute New York opening range plus an explicitly scoped one-minute continuation comparison. The frozen nine-session proxy and three exploratory cohorts retain their original source IDs, gaps and time bounds.

## Candidate plan and remaining verification

1. **Pair history and lineage (A1, A2, A4).** Design a bounded exact-row check for eligible known instrument IDs, source labels and U.S. opening intervals. Begin with already-authorized saved evidence, and bound any later object access by named object, expected bytes, checksum, disk reserve and transport authority. Report usable timed bars separately from displayed quotes and executable depth. Record missing source and lack of trade counts distinctly. No additional staging statement or payload access was included in the completed slot.
2. **Publication and page (A3).** Audit route ownership and permission chain, publication transport, persistent commit point, authenticated fixed-path reads, rejection of raw files and byte overflow, and an independent freshness check across the frozen 21 sessions. Verify anonymous denial at the production entry point with an available-file positive control. Preserve public research-source tier and honest unavailable states. Installation and staging verification follow the separate gates.
3. **Print sidecar and collector location (A2, A4).** Continue offline design within the approved scope. A print reconnect proof must bridge both edges of a disconnect using independent event fields and keep an unreconciled interval partial. Live rehearsal, joint same-egress rate budget, protected production windows, and a single-writer rollback all require their separate clearance. The local observer's 21 triggers carry the frozen schedule. Nov 30 14:28Z capture, first full receipt from 16:03Z, and final Dec 30 readout.

Owed before Step 2 review: complete the producer/reader/owner census, repo-wide entry point checks, runtime route and UI evidence, exact ledger and original ORB lineage, eight blind-spot lines, and staging-window accounting for any chosen staging verification. Any host cutover or collection change remains `UNAUDITED` until the corresponding evidence and clearance exist. The KD-133 plan rows from PM `25a2be2709a9209095eab54270ecc91720a000db` remain queued for their normal shared documentation boundary.

The archive gives us a map of where to look. The next audit checks which pairs actually have usable history and how the page can report what was collected or missed without touching trading.

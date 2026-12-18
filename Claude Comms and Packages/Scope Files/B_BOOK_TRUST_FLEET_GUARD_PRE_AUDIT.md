# B-BOOK-TRUST-FLEET-GUARD — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**#1226 · CC-B · Step 2 offline checkpoint · 2026-12-18 UTC.** Scope `9dfcbb1b1b0bff7d536f95981950a56b0e9fb914`, Coltrane PROCEED at 16:05:08 UTC on Discord dispatch `1583515070397423798`. Source read `41035cdbcf41ca3e19893eef391114bd16561090`. The `server/`, `scripts/` and `comms-infra/` paths have the same blobs as at the scope's baseline `0c5f29adef7489b4c3f8d4253b400fafede446ad`. Plan decisions and full Step 2 review are open. Plan Price Basis remains first in delivery order.

## Previously stated vs now

| Previously stated | Now | Reason |
|---|---|---|
| The fleet guard caps concurrent untrust episodes (#1220 completion report and #1226 description). | The approved scope keeps immediate per-member refusal and caps the work that attempts to recover refused books. | A member queued for recovery has the same integrity risk as one with a request on the wire. Capacity cannot confer trust. |
| A resync's 30 s timer measures how long the venue had to answer. | On the current path the timer starts before the helper sends anything. An unsubscribe-then-subscribe path has a 500 ms local delay, and a mapping miss can stop the helper before a send. | Adapter lines 1997–2017, 4409–4447. A received unverifiable snapshot can also end up under the no-snapshot reason. |
| A book re-check is refused while one is already out. | The refusal covers the current reservation and re-check fields before precision is awaited. Overlapping callers can both pass the pre-await checks. Proof of the accepted actor and exact request needs a post-await ownership check. | Adapter lines 4529–4556. The same guard is needed for overlap between single and bulk entry points. |
| A symbol left in an open alert is still being held. | A new process constructs empty trust maps. A persisted row and a prior in-memory hold have independent lifetimes. | Adapter construction and `getBookTrustState` compared with the alert ledger's independent persistence (A3). |

## Pre-implementation audit

### Six sources and evidence limits

| Source | Evidence used for #1226 |
|---|---|
| 1. Code at shared `41035cdbc` | Read the production call sites, timer and socket paths, alert writer and dispatcher, operator route, pair-map lookup, price readers, and probe in A1–A5. The fixture runs below use the same runtime blobs. |
| 2. Runtime logs, database and UI | Read retained #1220 runtime and browser receipts and traced the two alert stores and the System Alerts consumer. See the evidence boundaries below. |
| 3. System Impact Map | Read §§2.1, 2.1.1, 2.1.1.a and S29 for the Kraken adapter, price consumers, background recovery and the two alert stores. The documented crypto scope and held-book boundaries carry into P1–P5. |
| 4. System Manual | Read §§8 and 18.0.1 for reconnect and book-side selection, plus the Governed Database Map for the separate SQL alert table. The current material describes per-symbol recovery. Fleet admission, restart custody of unresolved aggregate members and first-delivery receipts are documentation gaps for this batch's design. |
| 5. Batch reports and ledger | Read #1220's Batch Catalog entry, pre-audit, Step 7/8 record and completion report, plus Running Issues #1220 and #1226. #1222 reconnect coverage and #1229 key disagreements have their own homes. #1240 retired a truncated raw frame log that could not reconstruct a checksum. The approved scope connects the five objectives to these records. |
| 6. Pre-governance canonical corpus | Consulted `bridge/canonical/` at `41035cdbc`. *System Architecture and Execution Flow* §§1.1 and 13.2 records separate Kraken REST/WS inputs, symbol canonicalization, ticker continuity, reconnection, subscription audits and rate compliance. *Core System Files Reference* §4.1 and *Complete Project History* §§8.1 and 9.2 corroborate that intent. *Current State Reference* §§2–3 records canonical symbols at boundaries and describes rate limits for the early price cache. *System Invariants and Design Guarantees* §2.7 requires real, traceable prices or explicit refusal. The Phase 11 checksum applies to stored archives and its thin-book mention describes a macro condition. The 14-file corpus gives the continuity and rate-control rationale and contains no direct design for the later #1220 checksum breaker, bulk re-check, shared AssetPairs precision, P-7e eligibility or operational alert custody. The historical price-cache limit has no standing as the current socket recovery budget. The exact introductions are `cdf74ab5d`, `2182b10fa`, `5c5abef81`, `92a78b05e`, and the separately traced operational alert writer `6a70b45c4`. Treat the corpus as original intent. The current behavior comes from A1–A5. |

**Runtime.** The retained Oct 20 #1220 Step 7/8 record identifies deployed `725a7f3f5`, stdout for subscription payloads, stderr for the withheld-book warning, and `/active-engine/book-integrity` for attempts, matches and trust counts. Those receipts describe the dated #1220 sample.

**Database.** The audited trust state is in the adapter and its operational alert is in the locked JSONL ledger (adapter 4461–4492, ledger 48–50 and 394–463). The System Manual's Governed Database Map lists a separate `system_alerts` table (11368). Its writer and upsert contract are in `alerts-service.ts` 47–58 and System Impact Map §2.1.1.a. SQL against that table cannot establish the fleet alert's membership, persistence or delivery.

**UI.** The October record shows a rendered GLMR/USD row on Paper Trading → Open Trades and the Crypto Filter Diagnostics tab. The `WS` label establishes what the page displayed. #1220's completion report records #1230, where a REST-priced crypto row also displayed `WS`. At the current source ref, System Alerts reads the operational queue via `GET /api/system-alerts` and renders state, title and body (`server/routes.ts` 6394–6441 and `client/src/pages/system-alerts.tsx` 88–102, 189–223). This source read establishes the UI consumer.

**Deferred under the approved offline scope.** No new #1226 PM2 log sample, staging SQL, or staging browser navigation was taken. The aggregate UI row, member evidence and delivery still need authorized verification at their respective sources.

**NOT RE-READ — historical sample as used by this plan.** The retained #1220 report records 19,507,455 checksum checks across 71 crypto symbols with zero mismatches before deployment. The later Step 8 read found 57,867 matches in 57,867 checks on seven symbols. The pre-deploy GLMR/USD loop produced 36 book re-subscribes in the report's 21:28:33–21:49:29 UTC interval. These are populations for healthy checksum matching and one historical repeat-subscribe episode. They cannot establish fleet recovery latency or the venue's concurrency budget. The 71-symbol count is used below to size a synthetic worksheet.

In the source references below, **adapter** is `server/exchanges/kraken/kraken-websocket-adapter.ts`, **ledger** is `server/services/system-alerts.ts`, **dispatcher** is `scripts/system-alerts.ts`, and **probe** is `server/services/market-data/book-ticker-disagreement.ts`.

### A1 — Book-only request admission, settlement and the price readers (OBJ-1)

**NOT RE-READ — independent review of the caller inventory, timer/send order, and trust and fallback boundaries.**

The exact-source search for `requestBookResync(` has four production callers and the declaration. First mismatch (adapter 4344) and fresh precision correction (4399) use unsubscribe then subscribe. Reopening the socket re-requests each suspect (885) by subscribe only. Operator re-check uses subscribe only (4549). There is one timer per symbol and no fleet budget (4409–4428). On close, the adapter cancels timers and clears re-check intent while retaining trust state (1738–1748). The delayed subscribe checks socket identity and readiness. It does not check whether that same symbol's reservation or episode has since ended. Rejection acknowledgements and exact subscribed symbols are tracked separately (1997–2017). Count an actual request at the send seam rather than at reservation; an empty mapped request has no outgoing frame.

Ordinary trusted book subscriptions (1879–1893) and the raw adaptive channel switch (3197–3226) also send book traffic. They bypass the recovery helper by design and share the socket. Confirmation and ordinary removal have book-unsubscribe writers of their own (1957, 4455), so a cap on in-flight recovery snapshots by itself says nothing about total control-frame rate. The checksum frame handler must still refuse immediately, even when waiting for a cleanup or recovery operation. Confirmed-member cleanup and venue refusal acknowledgements need separate accounting. The scope preserves ticker subscriptions throughout.

Production depth and touch consumers include the paper/live execution engine, the crypto touch and depth readers, signal orchestration and VTS. The common depth reader refuses a non-trusted book before returning levels (4117–4140); the touch selector rejects old `ws_book`-authored sides while a book is held (`touch-price.ts` 127–173). Fresh `ws_ticker` and `rest_poller` sides have distinct origins (adapter ticker producer and `price-cache.ts` 380). The integrity monitor is the one production caller of `getLatestPriceData`. That method exposes trust as data and the monitor checks it before using the book (monitor 154 onward). A generic timestamp or source label cannot prove which channel wrote the quote.

### A2 — Member evidence, durable alert and delivery (OBJ-2)

**NOT RE-READ — independent review of the dedupe/merge boundary, store versus delivery receipts, and reminder behavior.**

Confirmation writes state and cancels the book before asynchronous alert creation (adapter 4461–4492). It includes canonical symbol, episode start, reason, both CRCs, both precision values and mismatch, resync, subscribe rejection and unsubscribe rejection counters. The current dedupe key is per symbol and episode. Exact-key resolution happens asynchronously after trust restoration (4495–4514). Keep old unresolved records readable during migration to the aggregate. An anchor for one fleet episode must survive repeated callbacks, concurrent members and a process restart. A member can fail again while other members from the earlier episode remain open. Its old terminal evidence and its new identity have to coexist.

Ledger 498–542 returns an existing active dedupe row without merging evidence. Coalescing just by assigning a common key drops the second member. Ledger 909–929 supports an under-lock callback and durable metadata write for an existing row; it refuses a missing or resolved row. Existing standing-member and counter callers are source precedents. They do not prove that a new aggregate can create, merge and settle atomically. Use a single lock domain for creation and mutation and guard terminal resolution with the same current membership read (see P2). An app-local retry alone cannot account for restart after a failed first write.

Ledger 552–570 stamps `active` and `fired_at` before the Discord delivery attempt. Dispatcher 111–163 returns a boolean for webhook success, retries HTTP 429 within the invocation, and does not return a Discord message ID. Dispatcher 227–262 has a specialized watchdog first-receipt marker after success. A generic breakage alert does not get that receipt. The reminder path already revalidates the row before delivery and advances its backoff only on successful delivery (ledger 749–829). Preserve that behavior and its independent warnings. A successful store operation, first delivery, retried delivery, reminder, and failed sight of a receipt are different observations. Exercise both failure boundaries and ambiguous receipt recovery before selecting the policy. Without a persisted platform receipt or an idempotent sink, a crash between webhook success and local receipt persistence permits a repeat Discord post even with a single durable alert ID.

The tracked promotion and reminder caller is the `fire-due` CLI (`scripts/system-alerts.ts` 227–272, 393–394). The #987 verification script makes an explicit manual CLI invocation. The retained #647(i) pre-audit identifies a natural `system-alerts-dispatcher.timer` path and measured the separate #1191 containment bundle as its effective writer at that read. It retains the normal dispatcher as a distinct variant. That dated inventory establishes two applicable implementations to compare, and the CLI shows a second way to enter an invocation. This source checkpoint has no fresh installed-host census. P2 still owes the applicable runnable variant inventory and an overlap check for first delivery as well as retry.

### A3 — Restart, operator identity and exact recovery (OBJ-2 and OBJ-3)

The boot imports and starts the singleton (`server/index.ts` 1107–1111, 1138–1141; adapter 4732–4734). A new instance begins with empty trust and order-book maps (420, 474–478, 620–640), so an absent member defaults to trusted (4275–4282). The active alert remains in the locked JSONL ledger (ledger 49–50, 394–414, 498–542). This creates a reachable condition in which a persisted hold and the new instance disagree. Its first visible result may be no depth at all, since the depth reader still needs fresh two-sided data. A fresh ordinary book can also acquire an eligible stamp without a checksum with no hold present (adapter 1391–1524). Contrast the existing same-instance close/reopen path: it retains the hold. A same-process verified recovery with a failed asynchronous alert resolution can also leave an open alert and a trusted book.

REVIEWER: claim-only · Can a restart forget a held book while its durable alert remains open? · The new adapter has empty trust state and defaults to trusted, while the independent ledger retains an unresolved row. The same-instance `stop()` fixture preserves its hold. · re-derived y

The independent reader used `0c5f29ade`. The singleton start, trust reader, locked ledger and alert resolution were re-derived at `41035cdbc`. This is a reachable mechanism with a same-instance control. The historical staging read supplies no observed occurrence.

**NOT RE-READ — independent review of the operator overlap, actor attribution, route and socket-generation boundaries.**

The source census returned two production calls to `krakenWebSocketAdapter.start()`. The boot call reaches the same exported singleton as the active-execution-engine start at 2058–2065. Engine stop calls the same adapter at 2287–2290. The socket guard at adapter 763–795 refuses a second connecting or open socket and discards callbacks from replaced sockets. Boot custody and recovery admission must be shared by both start entry points. The existing per-socket guard cannot prove ownership of one asynchronous operator attempt.

The single route uses `authenticateToken` then `normaliseAlertActor`, normalizes the route symbol, and returns 202 for acceptance and 409 for refusal (`server/routes.ts` 13086–13102). An accepted API result describes the request, while restoration requires the matching snapshot. A failed/missing checksum snapshot is a separate outcome from a request that saw no snapshot. When an operator precision read spans socket replacement the current code looks at the current socket after the await and may send there; it does not bind that await to the original socket or reserve the caller's actor beforehand. Bulk must share the reservation and settlement path with single. Audit the final route's concrete path and order before implementation so the parameterized existing route cannot consume it.

### A4 — Local mapping and venue precision (OBJ-4)

**NOT RE-READ — independent Step 2 review of the pre-await membership check and cache projection.** The Step 1 fixture remains prior evidence.

Adapter 313–352 checks mapping membership before a shared axios request. The shared response is then projected onto the mapping as it exists after the await and cached by internal symbol for 30 s. The mapping service can replace its maps (`kraken-asset-pairs-service.ts` 336–340, 648). A member removed during the await can return venue-null for the old caller and a local mapping error for the new caller on the same response, even while a stable control still gets its precision. A newly added or rekeyed member can also inherit an obsolete projection while the snapshot is still fresh. These are source-level paths and bounded offline controls from the Step 1 review, without claims about live frequency. Existing tests 25–29 cover transport retry, answered null, shared response, initially missing mapping and positive precision. They do not check a mapping change during the await or cache reuse.

### A5 — P-7e eligibility and reporting (OBJ-5)

**NOT RE-READ — independent review of the probe's eligibility order, trust exclusion and diagnostics consumer.**

The adapter skips the probe for a held book before it passes the local and ticker values (1218–1241). Probe lines 69–106 classify invalid observations, unaligned observations, crossed or locked books and missing tick before judging agreement, disagreement or a fire. The crypto probe's statistics feed `bookTickerDisagreement` in the existing `GET /api/xstocks/filter-diagnostics` payload (routes 7341 and 7889–7892). The adjacent `tickerVsBookAgreement` field comes from a different instrument. The rendered Crypto Filter Diagnostics tab fetches `/api/vts/filter-diagnostics` (`client/src/components/vts/vts-tabs.tsx` 158–177). Its successful October rendering establishes no baseline for this counter. The P-7e arm remains false (probe 35). For a held pair, require a comparison eligible under today's predicates before counting a trust skip, without letting it alter the currently judged population, streak or fire count. Held invalid inputs must leave existing counters where they are today.

### Offline baseline validation

**NOT RE-READ — independent review of the local test and temporary fixture receipts.**

On the `41035cdbc` checkout ran `node_modules/.bin/vitest.cmd run server/tests/unit/b-book-checksum-circuit-breaker.test.ts server/tests/unit/b-price-side-p7e-book-ticker-disagreement.test.ts server/tests/unit/system-alerts-dedup.test.ts server/tests/unit/system-alerts-resurface.test.ts`. All 62 cases in those four suites passed: 39 breaker, 8 probe, 5 deduplication and 10 resurfacing. The breaker imports the broadcast logger, whose incidental local PostgreSQL connection was refused. The suite passed its assertions. These runs cover fixture-controlled adapter and alert behavior. They supply no evidence of local database persistence, new fleet behavior or a staging event.

At 16:17–16:19 UTC on Dec 18, seven additional temporary cases passed against the same source. Four adapter cases exercised timer-before-send, mapping removal during one shared reply, fresh-instance trust, and overlapping re-check acceptance. The overlap produced two accepted responses for one wire subscribe and settlement attributed to the second caller. Three real local JSONL cases exercised dedupe versus under-lock member merge, indistinguishable empty results for missing versus malformed input, and reminder retry with an independent warning as a control. The adapter cases used a fake socket, clock, transport and alert sink. The ledger cases used a temporary file and injected delivery result.

## Implementation plan under review

### P1 — Recovery admission and timer ownership (A1, A3)

Keep the admission owner in the existing crypto adapter. Use one canonical-member reservation from admission through precision, send and settlement. It carries the specific episode and adapter/socket generation. Record book held, queued (and reason), admitted, subscribe sent and terminal separately. Queue one entry per eligible member episode, retain a stable ordering (oldest eligible first), and revalidate eligibility on dispatch. Capacity release advances the next still-eligible member once. If the socket changes, retire the old wire attempt and keep applicable suspect work eligible to resume; stale operator records require a new authorization or an explicitly approved continuation policy. Keep routine trusted subscribes, ticker activity and book cancellation outside the recovery queue while counting their traffic as background load. The current 30 s per-send deadline is the replay reference. Start it at the actual book subscribe, distinguish snapshot without usable CRC from silence, and test that a delay or mapping refusal consumes no response timeout.

**Offline sensitivity, 71 synthetic deferred members per scenario. NOT RE-READ — independent reproduction of this worksheet.** The worksheet starts with every slot free at time zero. In FIFO order the next request goes out at the later of the earliest available slot and the preceding send plus 500 ms. Replace that slot's free time with send time plus occupancy. Every member sends once. The fast scenario occupies the slot for 1 s per request, the mixed scenario repeats 30 s, 1.5 s, and 7 s, and the silent scenario occupies 30 s for every request. Verified each run sends all 71 requests, spaces consecutive sends at least 500 ms apart and never exceeds its active-work cap. The table shows final send / final settlement in seconds:

| Cap | Fast success | Mixed completion | All timeout |
|---:|---:|---:|---:|
| 1 | 70 / 71 | 915.5 / 917 | 2,100 / 2,130 |
| 2 | 35 / 36 | 453.5 / 462.5 | 1,050 / 1,080 |
| 4 | 35 / 36 | 216 / 245 | 511 / 541 |
| 8 | 35 / 36 | 103.5 / 133 | 243 / 273 |

The model's 500 ms interval reuses an existing local pacing interval for comparison. It has no standing as a venue limit. Fast successes saturate this model at two active attempts. Slow work is sensitive to the cap, with a higher cap increasing simultaneous unresolved work. Use two and four as adjacent adapter fixture values to discriminate admission and queue behavior. The full replay must integrate three-read precision retry, repeated mismatch, fresh ticker, routine subscriptions, socket replacement and cleanup. Count outgoing control frames by type, simultaneous work across entry points, queue-age distribution and max time any eligible member waits. Compare to the original per-symbol-only behavior and inject a deliberate early timer and duplicate reservation as failure controls. Propose a production cap only after accounting for those bounds and the acceptable queue delay. October's healthy sample cannot justify a production number.

### P2 — Aggregate custody and recoverable alert receipt (A2, A3)

Use the existing system-alert ledger and dispatcher as the first design candidate. Keep one stable aggregate ID with explicit member episode identity, member outcomes and all current evidence. Nominate a typed create-or-merge-and-evaluate path using the existing lock so concurrent membership, successful recovery and a new episode cannot resolve against a stale member set. A prior member key remains a valid legacy hold until an exact verified settlement. Restore unresolved aggregate and recognized legacy holds before subscribing or serving depth. An unreadable custody source needs its own fail-closed boot disposition. The watchdog's existing `writeDurably` syncs a temporary file before rename and syncs the parent directory on Linux. Its pending-occurrence and receipt schema are watchdog-specific (`server/services/watchdog-alert-store.mjs`, `statePath`, `enqueueWatchdogAlert`, `isWatchdogReceiptAlert`, `hasWatchdogReceipt`). Reuse the durability primitive where applicable. Do not assign a fleet alert a watchdog key or source. The policy must cover a process dying between refusing a book and the first durable write, and a stale alert persisting after real recovery. If all writes fail before process death, preserving the exact member roster requires a preexisting durable conservative boot rule or another authorized carrier. A retry in process memory cannot settle that case.

Use the dispatcher to deliver reminders and reuse a same-ID first-delivery receipt only if its success and failure can be audited without rewriting unrelated alerts. Specify separate retries for store write failure and delivery failure. Exercise a crash after a durable row and before delivery, and a delivery success whose receipt write fails. With a fake clock and injected write and sink failures, prove exact final member evidence, one actionable alert, pending and retried delivery, next scheduled reminder, partial recovery across a fresh instance, and a later independent episode. Include an unrelated active warning in every dispatcher failure fixture. The durable first-write failure and ambiguous first-delivery policy remain open. Check the watchdog writer's current contract before reusing its mechanism. Keep its ownership and deployment sequence separate.

### P3 — Bulk request, same per-member recovery (A1, A3)

Use the existing authenticated route conventions and the adapter's single-member re-check mechanism. Candidate bulk route `POST /active-engine/book-rechecks` has a distinct path segment from `/active-engine/book-recheck/:symbol`. Verify router dispatch for both as a regression control. Bind normalized symbol and actor at reservation, before awaiting precision. Each continuation validates reservation, boot/socket and episode. Return per-member queued/accepted/refused outcomes and retain exact terminal evidence in current diagnostics and the aggregate. Compare one good checksum against mismatch, missing CRC, absence through timeout, rejection, disconnect and superseded ownership. Pair every refusal with a successful path for the same instrument. Test unknown members and unauthenticated/invalid-actor requests without venue sends. In the held cases require distinct fresh WS ticker and then fresh REST poll controls with exact selected sides and provenance. Old book-derived sides and depth stay refused.

### P4 — Shared precision without a stale mapping projection (A4)

Prefer one raw response keyed by Kraken pair over the current internal-symbol snapshot. Resolve against a captured pair identity and fence mapping change before using that answer. Require a specific local mapping refusal when the affected pair's identity changed or disappeared during the await. A stable member still returns the exact expected precision from that single response. A cache-hit add/rekey needs the correct live pair identity, a matching row in that raw answer, or a local refresh/refusal decision. Test a real absent venue row and out-of-range precision separately, and retain the current transport retry. This proposal keeps the mapping service as the existing owner and uses its records as the source for pair identity.

### P5 — P-7e trust accounting (A5)

Reuse the probe's eligibility predicates to decide whether a held pair would have been judged. Add one explicit trust-exclusion total to the existing stats and diagnostics payload. Use an otherwise identical trusted and held pair, missing data, unaligned, crossed, locked and unknown tick controls. Start from an existing nonzero streak to prove a held input neither extends nor resets it. A trusted three-disagreement sequence still fires once in record-only mode. The exact-name search returned only the route's `bookTickerDisagreement` writer and the adjacent `tickerVsBookAgreement` writer and unit mention. Neither literal occurs under `client/` or `shared/` at the source ref. Any broader payload consumer still needs a read before freezing the changed-file list.

## AUDIT AIDS RUN

Exact runtime reads use `41035cdbcf41ca3e19893eef391114bd16561090`. The symbol aids use the working tree at that ref. See follow-through below for manually traced cases the symbol search cannot resolve. Changed test paths and any additional owner or dispatcher files are to be pinned with the final design.

| Commands | Printed census header and disposition |
|---|---|
| `node scripts/crew-tooling/code-refs.mjs KrakenWebSocketAdapter` and `node scripts/crew-tooling/census.mjs --symbol KrakenWebSocketAdapter` | `CENSUS KrakenWebSocketAdapter at 41035cdbc (working tree)`. 43 uses in 10 files. One reached declaration and singleton in the adapter (A1, A3, A4). Nine test files contain type or adapter fixtures. Those are offline verification entry points and add no production recovery callers. |
| `node scripts/crew-tooling/code-refs.mjs observeBookTickerPair` and `node scripts/crew-tooling/census.mjs --symbol observeBookTickerPair` | `CENSUS observeBookTickerPair at 41035cdbc (working tree)`. 22 uses in the adapter, probe and probe test. The adapter supplies the production call, the probe supplies verdicts, and the test supplies offline controls (A5). |
| `node scripts/crew-tooling/code-refs.mjs mergeAlertMetadata` and `node scripts/crew-tooling/census.mjs --symbol mergeAlertMetadata` | `CENSUS mergeAlertMetadata at 41035cdbc (working tree)`. Nine uses in seven files. The ledger, active-execution-engine standing-member writer, xStock bar availability counter and VTS rail writer inform A2. Database pool alerts and paper no-trigger clear are independent writers whose behavior P2 preserves. The venue-quiet store test is another offline precedent. The out-of-program dispatcher is accounted for manually. |

`code-refs` emitted structured results without a text header. The working-tree SHA was verified independently. Both symbol aids report these limits:

> - raw SQL strings (table and column names in sql`...` or text queries)
> - string-keyed access (obj[name], route strings, config keys, JSON)
> - dynamic import() with a computed path, require() of a computed path
> - JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself
> - TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest (about 40 files), then docs/, e2e/, tests/, types/, chaplet/, diagnostics/ and the root config files (drizzle, vite, vitest, playwright, tailwind); and server/legacy and build output, excluded

The census also reports `import() with a computed path, and require() of a computed path (no edge in the reach graph)`. The routes are literal searches. Repository-wide working copies and a guessed route name cannot certify a route's precedence.

Ran `node scripts/crew-tooling/history.mjs <path> --ref 41035cdbcf41ca3e19893eef391114bd16561090` with each of these exact path arguments. Each header starts with `HISTORY` and the path, followed by `at 41035cdbcf41ca3e19893eef391114bd16561090 (41035cdbcf41; no fetch performed)`.

| Path | Header count and relevant history |
|---|---|
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | 86 commits. #1220 breaker and reread `cdf74ab5d`, `2182b10fa`, `5c5abef81`, P-7e `92a78b05e`. Preserve the later Price Feed Coverage recorder and #1085 depth guards. |
| `server/routes.ts` | 841 commits. The relevant route is from #1220 `cdf74ab5d`; the diagnostics field is from P-7e `92a78b05e`. |
| `server/services/market-data/book-ticker-disagreement.ts` | One commit, P-7e `92a78b05e`. The scope carries its full intent. |
| `server/services/system-alerts.ts` | 44 commits. Existing alert reminders and later durable/watchdog receipt work are compatibility controls (A2/P2). |
| `scripts/system-alerts.ts` | 16 commits. Dispatcher paths include B-ALERT-PROTOCOL `960b41e41`, B-TELEGRAM-DECOMM-2 `21c080208`, and B-ALERT-QUEUE-INTEGRITY `35fa803be`. The distinct watchdog first-receipt path is a precedent, not a new account of fleet custody. |

History's reported limitations include `batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path` and basename-based ledger matching. The full introductions in the accepted scope and A1–A5 are the evidence for intent and behavior. Additional component and final-file runs are owed when the candidate changes are pinned.

| Blind-spot class | Manual check |
|---|---|
| Two value lists that must agree | Compare canonical internal member, AssetPairs key and adapter frame normalization against the stable and rekeyed members (A4). Compare active alert actor names against the route helper (A3). |
| Literal copies of a list | Compare the explicit single-route path, its current alert text and any proposed bulk path once named. Existing route and alert copy are both present in A2/A3. |
| Properties and fields | Inspect `bookTrust`, `bookResyncInFlight`, the pending subscription request map and the persisted metadata (A1–A3). Symbol aids cannot prove their reads/writes. |
| Sibling producers of one label or panel | Compare book-produced `ws_book`, `ws_ticker` and `rest_poller`, and both diagnostics properties (A1, A5). |
| Meaning at the actual site | Compare a queued/reserved entry with the actual subscribe invocation, and `fired_at` with the delivery receipt (A1, A2). |
| Error paths | Read source for socket-close, no mapping, snapshot outcomes, failed lock/write and failed delivery. P1–P4 retain independent negative controls. |
| Library behavior | Final tests owe evidence at the WebSocket send seam and durable ledger write and webhook receipt boundaries. An in-memory mock cannot prove restart custody or receipt durability. |
| Files outside the TypeScript programs | Inspect `scripts/system-alerts.ts` directly for promotion, posting, first receipt and reminders. Include the exact runnable wrapper if P2 changes it. |

## Plain-language summary

The audit found that the recovery timer starts before the request goes out. Two operators can each be told a re-check request was sent when only one went out, and a restart can forget which books were held while their alerts remain open.

The plan keeps an unverified book out of pricing immediately and lets fresh ticker and poll prices continue. It gives book recovery a limited queue and keeps one alert with the history of every affected book. Step 2 still has to settle how many recoveries can run at once and how to prove a failed alert write or delivery was retried.

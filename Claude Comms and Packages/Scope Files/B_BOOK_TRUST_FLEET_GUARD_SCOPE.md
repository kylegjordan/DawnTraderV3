# B-BOOK-TRUST-FLEET-GUARD — SCOPE

change-class: architecture

Owner CC-B · `#1226` · locked pre-sprint item 5 · Step 1 review draft · 2026-12-18 UTC.
Baseline `0c5f29adef7489b4c3f8d4253b400fafede446ad`. The delivery board card is `PVTI_lAHODmulEM4BfQP4zhCPS5o`.

## 1. Decision and dependency

Keep the crypto checksum breaker's immediate per-symbol protection. A cluster of held books needs one operator alert, complete per-symbol evidence, a bounded book-only recovery workload, and one operator action to re-check the currently affected books. The guard must work while the rest of the feed is serving and must preserve usable ticker and poll fallback.

`RUNNING_ISSUES` #1226, the #1220 completion report (Open at the top and OBJ-6), and `87c567ee920297b9dd2496c194f21f72ecff1b49` establish the home, including the precision-map and probe omissions. `SPRINT_TO_LIVE_PLAN` §0a lists no technical prerequisite for item 5. #1220 closed Oct 20 at deployed `725a7f3f5`, which is an ancestor of the baseline. The objective entry points are the existing crypto adapter, alert service, operator re-check route, and the P-7e probe. The corresponding data already exists on those paths. No offline scope or audit input comes from Entry Gate D, the row 103 seed, Price Feed Coverage's held captures, or Plan Price Basis's A14. Item 4 Plan Price Basis still precedes delivery. `MASTER_PLAN` NEW item 5a at `e0bbf0d51` records Kyle's Dec 18 approval to start scope and audit during the wait. Release, staging, and the one-use Entry Gate D decision remain governed by their own records.

The original close recorded 0 mismatches in 19,507,455 checksum checks across 71 crypto symbols before deployment and 57,867 matches in 57,867 checks across seven symbols in the independent post-deploy read. Those populations describe the October evidence. The fleet scenario is an offline fault fixture. No venue fault, live mismatch, or current fleet size is assumed.

## 2. Numbered objectives and proof

1. **Keep the fail-closed book boundary and bound recovery work across the fleet.** A checksum refusal takes effect per symbol immediately. Cap concurrent recovery work and pause or queue excess book-only requests with explicit state and reason. A queued book remains refused, and waiting for capacity must stay distinct from a request that was sent and timed out. Treat the cap, queue admission, pause/release rule, and measurement basis as Step 2 decisions.
   - **Proof.** Replay a healthy socket, a single mismatch and a correlated failure larger than the proposed cap. Count deferred and sent requests separately. Release capacity and verify that each still-eligible deferred member advances once, with its request timeout starting only when sent. Check the bound through first resync, precision retry, operator overlap, disconnect and reconnect. With the same book held, select fresh WS ticker sides, then make the ticker unavailable and independently select fresh REST poll sides. Assert the selected values and `ws_ticker` and `rest_poller` provenance, continued refusal of held depth and old `ws_book` sides, and intact ticker subscriptions. Keep a trusted depth control. A stale completion, dropped deferred member, false timeout or admission above the bound fails.
2. **One aggregate operator alert per fleet episode, with every affected symbol accounted for.** Carry each member's exact symbol, episode identity, reason, transitions and outcome. Retain the existing local and venue CRCs, price and quantity precision, mismatch and resync counts, and subscribe and unsubscribe refusal counts. Preserve isolated confirmations, independent warnings and dispatcher reminders.
   - **Proof.** Drive isolated and concurrent confirmations, duplicate callbacks, partial recovery and a later fleet episode. Compare the exact per-member evidence to the one durable alert for that episode. Inject an alert-store write failure and a dispatcher delivery failure separately. Prove successful write recovery, delivery retry and the next due reminder without minting another alert or losing member evidence. Restart the adapter with an episode partly recovered. Verify from the open durable record that unresolved members are held before any book-depth or old book-side read, then release each member only on its own verified recovery. Verify that the episode retains recovered members' outcomes and that independent warnings still surface. The alert remains open while any member lacks a verified terminal outcome.
3. **Offer one authenticated, bounded operator re-check for affected crypto books.** Reuse the same per-symbol checksum-based recovery as the existing single-symbol route. Keep one reservation per member across both entry points, including while precision awaits. Distinguish accepted, refused and eventual terminal outcomes. Stale work must not restore a new episode or a replacement socket.
   - **Proof.** Exercise eligible and ineligible members and overlapping bulk and single requests with a blocked precision promise. Test a verified match, mismatch, a received snapshot without a usable checksum, and a timeout with no snapshot as separate cases. Change the socket while a request is pending. Assert exact book requests, per-member outcome and the OBJ-1 concurrency bound. For members still held after re-check, verify both fresh WS ticker and, with the ticker unavailable, fresh REST poll provenance as in OBJ-1. Held depth and old `ws_book` sides stay refused. Only a verified match releases trust or settles the member. Preserve canonical actor validation and test unauthenticated and invalid-actor refusals without venue requests.
4. **Preserve the distinction between local mapping and a venue precision answer.** Use a consistent pair mapping for lookup against the shared AssetPairs answer. A mapping refresh during the cache lifetime must yield the correct venue row or an explicit local refusal. Keep one shared fetch, the transport-failure path and actual venue no-precision outcomes distinct.
   - **Proof.** Exercise an add and a rekey with a cached venue answer. Separately block one stubbed fetch, start a lookup, remove or rekey that member before the answer, then start a second lookup for that member while the fetch remains in flight. Include a stable member sharing the response. Assert the mapping and venue row used, or a specific local mapping refusal, for both changed-member calls. Require one fetch for joined callers and the stable member's expected precision. Exercise a genuine absent venue row, out-of-range precision, and a failed fetch separately. A false venue-null attribution or a silently superseded mapping fails.
5. **Account for trust-excluded P-7e observations.** Report a non-trusted book's otherwise eligible comparison as an explicit skip. Preserve P-7e's record-only behavior and the existing judged population.
   - **Proof.** Supply the same valid ticker/book inputs with trusted and non-trusted state. Exercise missing book, unaligned, crossed, locked and no-tick inputs as controls. Only an otherwise judgeable held pair increases the trust-skip counter. It adds zero judged observations and leaves the streak and fire counts unchanged. Existing trusted agreements and disagreements stay visible, and the trusted consecutive-disagreement control records a fire without emitting an alert. Verify the counter through the existing diagnostics surface.

## 3. Architecture and provenance

Read `SYSTEM_IMPACT_MAP` §§2.1, 2.1.1 and S29, `SYSTEM_MANUAL` §8 (book maintenance and reconnect) and §18.0.1 (book-side selection), `BATCH_CATALOG` #1220, `RUNNING_ISSUES` #1220/#1226 and the #1220 completion, scope and pre-audit. Inspected the production snapshot, confirmation, restore, operator route, shared precision and P-7e gates at the baseline. Section 5 reproduces the full commit messages for the introduction, later review conditions and the #1226 placement directive.

| Component | Original intent and disposition |
|---|---|
| Per-symbol trust, book-only resync and episode alert (`kraken-websocket-adapter.ts`) | `cdf74ab5d74ac22d786dffbe27371c83d06421fd`, Plans 2 and 3. **(2) Update** fleet request admission and the alert's aggregate lifecycle while preserving immediate book refusal and member evidence. |
| Operator re-check (`routes.ts` and crypto adapter) | `cdf74ab5d74ac22d786dffbe27371c83d06421fd`, Plan 4. **(2) Update** entry and lifecycle for bounded bulk use. At baseline the single-symbol route uses `authenticateToken` and validates a canonical actor. Step 2 must audit the current mutating-route policy and exact route precedence. |
| Shared precision lookup (crypto adapter) | `cdf74ab5d74ac22d786dffbe27371c83d06421fd` introduces the precision re-read. `2182b10fa234e5747e47028b47acf2a6efb747e2` introduces the shared response and transport retry. `5c5abef819d6b65f538e862ec8bf01d4e31e0570` distinguishes a local mapping miss from a venue null. **(2) Update** snapshot provenance so membership and the result agree. Keep the existing REST sharing and retry intent. |
| P-7e (`book-ticker-disagreement.ts` and adapter ticker handler) | `92a78b05e474b5cf7d5a137d891efa5285700262`, Decision D3 and WHAT CHANGED items 1–3. **(2) Update** exclusion visibility at the adapter and the diagnostics consumer. The original judgement remains record-only. |
| Price readers, venue fallback, feed identity, pair mapping, alert and delivery services | **(1) Retain** crypto class identity, the trust-based read refusals and prices from independent ticker/poll sources. The adapter reads the existing `kraken-asset-pairs-service.ts` mapping inventory. Use alert storage and delivery surfaces where the audit proves they preserve exact membership, triggering and reconciliation. Record the original intent of each additional writer or service changed by the final plan before implementation. |

The trust check sits upstream of depth and touch selection. The blast radius includes crypto paper/live execution pricing, crypto VTS and operational alerts. xStock trust and routing, order placement policy, Entry Gate, RTB subscription coverage, pricing-plan formulae and existing deploy protections are outside this batch. The pre-audit must trace the actual writer and consumer populations, surface any cross-mode coupling, and show how own versus venue failure, deferred versus sent recovery, and a skip versus a successful comparison stay distinguishable.

## 4. Review and execution boundary

Scope and pre-audit are offline. Use synthetic fault/recovery cases, existing retained proof and exact-ref sources. Current breaker behavior is established by its code and dated evidence. No new market sample, forced reconnect, venue request, staging mutation or runtime release follows from this scope. Step 2 will derive or justify any proposed cap, timeout, aggregation/retry policy and counter compatibility. If later verification needs a staging observation, register the window with the Step 2 plan and obtain its independent release before collection. A missing natural fault is recorded as unexercised on staging; it cannot substitute for the witnessed offline controls.

## 5. Verbatim provenance from Git

The blocks below contain the complete commit messages, including their subjects and trailers.

### Checksum breaker, trust-based readers and operator re-check (cdf74ab5d74ac22d786dffbe27371c83d06421fd)

~~~~text
B-BOOK-CHECKSUM-CIRCUIT-BREAKER Step-3: one socket at a time, a per-symbol book trust breaker in place of the wipe-and-resubscribe loop, trust carried to every book reader, the operator re-check route, rule-18 removals (#1220)

Implements pre-audit plan items 1-10 (Langston Step-2 APPROVED at 11ac8817,
inbox 30915; both document conditions applied at a70f8fb1e).

Plan 1 - one socket: connect() refuses while this.ws is CONNECTING or OPEN
(CLOSING still proceeds); otherwise it detaches (removeAllListeners + a no-op
error listener) THEN terminates the old socket. handshakeTimeout 15 s bounds
CONNECTING. Every handler's first statement is the closure identity guard,
above the two liveness-clock writes. reconnectRetries resets in handleOpen.
The isConnecting zeroing in reconnectWithBackoff/softResubscribeAll is gone.

Plan 2 - the breaker: bookTrust map (trusted/suspect/untrusted) that no reset
path clears. A mismatch HOLDS the book (never wiped); a non-trusted book takes
only a snapshot (untrusted: only its re-check snapshot); one book-only resync
(sendBookUnsubscribe, 500 ms, book subscribe) de-duped by an in-flight entry
with a 30 s timeout; with the socket down nothing is sent and handleOpen
re-requests every suspect (subscribe only). A mismatching resync snapshot
triggers ONE REST AssetPairs precision re-read per episode: still mismatching
at the venue's precision => untrusted; matching => adopt the precision, one
fresh snapshot. A re-desync within 60 s of a restore confirms (a judgement).
Untrusted: book channel cancelled, no further book request, ticker untouched,
cache emit stopped, alert book_untrusted:<symbol>:<episode ISO> (breakage).

Plan 3 - doors: subscribeToSymbols sends the book for trusted symbols only;
switchToBookChannel gated; getBookForFill null for non-trusted; the four
bookEligible:true sites pass bookTrusted, a required declaration; a new
book_untrusted refusal (BookRefusal, FunnelRefusal, TickerAcceptBookVerdict,
LadderRefusal ticker_from_untrusted_book); the ticker rung refuses ws_book
sides on a non-trusted symbol; getLatestPriceData reports trust; the
integrity monitor skips a held book.

Plan 4 - POST /api/active-engine/book-recheck/:symbol {by}: canonical actor,
precision re-read, one book subscribe; a matching snapshot restores trust and
resolves the episode's alert (transport engine, #1220 evidence).
Plan 5 - the crossed-book detector runs above the checksum.
Plan 6 - instrument precision bounded to 0-18, refused and counted.
Plan 7 - counters per symbol (resyncsSent, confirmedUntrusted,
framesIgnoredUntrusted, subscribeRejected via req_id, bookUnsubRejected,
precisionRefused, skippedNoPrecision now published, trust); text
corrections (routes docblock, adapter counters docblock + note, level-basis,
price-cache sidesWriter no longer record-only, the eligible-by-construction
comments, the P-7b comment, p7b test header).
Plan 8 - rule 18: the 8.8.5 channel-watchdog cluster (5 methods, field,
metric, volume-classifier import), sentinelResets (6 sites), softResubscribe,
the monitor's triggerSoftResubscribe; DELETED_COMPONENTS_LOG entry + three
verbatim archives.
Plan 9 - the instrument subscribe goes once per socket open.
Plan 10 - new b-book-checksum-circuit-breaker.test.ts (32 tests, negatives
with twins); p7b tests 3/4/8 re-pointed onto the breaker's resync; b507,
inc2, obj8c, p7d, 8a-p3, rtb-retirement-ask fixtures declare trust.

tsc baseline 329 = 329. Every test file importing a touched module passes;
full suite 366/377 files, 4504 tests - the 10 failing files need a local
Postgres (AggregateError ECONNREFUSED) or hit the local .mjs SyntaxError, and
none imports a file this commit changes.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
~~~~

### Shared precision response and retry (2182b10fa234e5747e47028b47acf2a6efb747e2)

~~~~text
B-BOOK-CHECKSUM-CIRCUIT-BREAKER Step-4 r2: Langston BLOCKER-1 - a precision read that could not reach Kraken retries with backoff and confirms only after three transport failures (reason precision_reread_transport_failed); one shared, memoised all-pairs AssetPairs read for every caller; reject and null fenced separately; the judgement-6 key-agreement check; the re-check reports its precision; two comment corrections (#1220)

BLOCKER-1 (kraken-websocket-adapter.ts):
- readAssetPairsPrecision now reads ONE all-pairs AssetPairs answer shared by
  every caller (an in-flight promise joined by concurrent callers, reused for
  30 s, cleared on failure so a retry refetches). A Kraken error array (rate
  limit) throws: transport, not an answer. Returns null only when the venue
  answered and states no usable precision for the pair.
- rereadPrecisionAndJudge: a throw is a transport failure - counted
  (bookPrecisionTransportFailures, published), logged, the book stays held and
  suspect, and it retries after 2 s and 8 s. Only after three failures is it
  confirmed, reason precision_reread_transport_failed. A null answer is judged
  at the only precision held: snapshot_mismatch_no_venue_precision. A snapshot
  that settles the symbol during the wait ends the judging.
- Fences (b-book-checksum-circuit-breaker.test.ts 25-30): three rejects =>
  confirmed with the transport reason; one reject then an answer => judged on
  the answer; null => its own reason, no transport count; a matching snapshot
  during the wait => trusted, no later judgement; the production reader asks
  once for two concurrent symbols, reuses the answer, and throws on an error
  array and on a 503; the re-check response names its precision and source,
  and keeps the held value when the read fails.
Judgement 3 addition: requestBookRecheck returns precision, precisionSource
(asset_pairs | held_unchanged | none) and precisionReadError.
Judgement 6: checkSymbolKeyAgreement runs once per process at the first open
with the pair map loaded, compares mapKrakenPairToInternalSymbol(wsPair) with
normalizeToInternalSymbol(internal) over every mapped pair, logs
[#1220][SYMBOL_KEY_AGREEMENT], and serves the result on the book-integrity
counters. A check, never a guard.
Notes: the alert body now says the ticker feed and the price poll carry the
coin, and that its last book-written price is refused until the next ticker
update; price-cache's comment now says the ws_book leg is stale-good and is
refused on age grounds.
Ledger: FINDING-2 recorded on #1220 for this batch's Step 8 (disposition 1).
The fleet guard is #1226, SURFACED for Kyle's slot (his 2026-10-19 rule), not
placed. CC_B task list: the status board moved to OLD Claude.

tsc baseline 329 = 329; the breaker suite 38/38; all 30 affected test files,
461 tests, pass.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
~~~~

### Local mapping refusal (5c5abef819d6b65f538e862ec8bf01d4e31e0570)

~~~~text
B-BOOK-CHECKSUM-CIRCUIT-BREAKER Step-4 r3: Langston's r2 condition - a pair our own map cannot name (map not loaded, or symbol absent) throws as transport-class instead of reading as the venue's null, so it retries and never confirms as snapshot_mismatch_no_venue_precision; null now keyed on byInternal.has() and means only a venue answer (row absent, or precision outside 0-18); fence 28b plus the unmapped case in 28 (#1220)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
~~~~

### P-7e record-only decision and implementation (92a78b05e474b5cf7d5a137d891efa5285700262)

~~~~text
B-PRICE-SIDE-BY-JOB Step 3 P-7e: a record-only check that our order book still matches Kraken's own top of book

Decision D3 ("the book-versus-ticker disagreement alert is armed in the landing"); pre-audit A-9.7 as rewritten in r6
(Langston C1 and judgement 2): record-only until its first real fires are read, alert only, subject = local book
maintenance; scope §7 row 7e; pre-audit plan P-7e.

WHAT CHANGED
1. NEW services/market-data/book-ticker-disagreement.ts, pure state and counters. The rule is ported from the validated
   probe (scripts/analysis/book_ticker_alignment_probe.mjs r2): an aligned pair is a ticker frame compared with the book
   whose last update we received within 250 ms; a pair disagrees at one price tick or more on either side; a symbol
   fires once, on the third consecutive disagreeing aligned pair; an agreeing pair resets the streak, an unaligned frame
   neither extends nor resets it; crossed or locked books are excluded and counted; a symbol with no published tick is
   counted and not judged. BOOK_TICKER_ALERT_ARMED is false: a fire is logged and counted, and no alert is raised.
   The alert copy says the subject is OUR book maintenance, not a disagreement between venue feeds.
2. kraken-websocket-adapter.ts, handleV2TickerUpdate (the crypto trading ticker, best-bid/offer-triggered by P-7a):
   after the tick event, compares the frame's sides with the top of the book this adapter maintains (orderBooks,
   bookUpdatedAt) using the venue's published tick (resolveVenueGrid). A fire logs
   [P-7e][BOOK_TICKER_DISAGREE] RECORD-ONLY; the alert raise sits behind the arm switch.
3. routes.ts: the counts, with the rule attached, join tickerVsBookAgreement in the same diagnostics payload.
Crypto only: the instrument is not yet valid for xStock (A-9.7).

PROOF
- NEW b-price-side-p7e-book-ticker-disagreement.test.ts, 8 tests. The pre-audit's controls: a negative control on
  normal delivery (1,000 identical pairs: 0 disagreements, 0 fires) and the one-tick injection (+1 tick on every 5th of
  1,000 pairs: all 200 detected, 0 invented, 0 fires from isolated ones). Plus the consecutive rule, the unaligned rule,
  exclusions, float residue on a one-tick move, the unarmed copy, and a fence on the adapter hook.
- Positive control before the hook: only the adapter fence (test 8) fails; the module tests are structural.
- Mutation controls (scratch mutate_p7e.py, each restored): M1 fire on the first disagreement -> tests 2, 3;
  M2 unaligned frame resets the streak -> test 4; M3 a two-tick threshold -> test 2; M4 alert armed -> test 7;
  M5 the hook compares the ticker with itself instead of the book -> test 8 (tightened to require the book's top).
  All caught.
- Related suites (b-price-side-*, level-basis, p19-b8-9*, side-age, b-exit-provenance-fence,
  b-xstock-feed-sanity-fence, price-skip-alert-copy): 16 files, 213/213.
- tsc: 377 errors, identical file+code multiset to the post-P-7d baseline.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
~~~~

### #1226 placement directive (87c567ee920297b9dd2496c194f21f72ecff1b49)

~~~~text
Governance ledger: #1226 fleet guard slotted at CC-B pre-sprint item 5 on Kyle's delegation

Kyle 2026-10-20 evening: "slotted in where you think it is best slotted based on
its importance and need for it to be fixed". B-BOOK-TRUST-FLEET-GUARD goes after
the locked list's item 4 and before the reset work: the breaker fails safe and
has never fired live (Langston's read: 19,507,455 checks, 0 mismatches, 71
symbols), so it does not jump the entry gate or the freshness work; it lands
before live mode because one shared precision read can confirm the whole fleet
in about 10 s. Plan section 0a, the CC-B task list and #1226 (now OPEN, with
its HOME line) updated together.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
~~~~

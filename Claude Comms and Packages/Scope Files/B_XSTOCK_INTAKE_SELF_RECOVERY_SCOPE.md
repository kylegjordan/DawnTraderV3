# B-XSTOCK-INTAKE-SELF-RECOVERY — SCOPE

change-class: architecture

- **Owner:** CC-C (Analyst Claude). **Reviewers:** Langston and Coltrane (KD-34: technical design by consensus on a full provenance pack).
- **Directive:** KD-182 item 2 and KD-183 (`1-system-manual/pm/DECISIONS.md:206-207`, Kyle 2026-12-03 ~21:55Z and ~22:00Z).
- **Slot:** no new plan row. KD-182/KD-183 carry `no-slot-check: Kyle directed the fix now; work stays with the alert owner (fix-on-find)`. This batch is the fix-on-find (rule 23) for alert `51e2f701`, riding KD-182's slot.
- **Kyle's done-test (KD-183, verbatim):** *"a fail-stop clears without a manual restart, proven, and nothing is lost or double-written in the process."*
- **Kyle's sketch is NOT the design** (KD-183: *"Don't use my suggestion of a design"*). Its expectation is binding: the system itself detects the stop, brings intake back once it is safe, and escalates to its own recovery if that does not happen.

## 0. What happened, and why this is a batch

At 2026-12-03 21:14:47Z the xStock bar intake fail-stopped during the closing-bell burst while the database was slow (projection timeouts 21:12:43Z and 21:14:49Z; 69 pool waits over 1 s at 21:15:20Z). The writer emptied the holding area by 21:15:06Z — 19 seconds later — but no bar was accepted again until a deploy restarted the process at 22:05:56Z (KD-182 item 1). The xStock price feed stayed live throughout. Same alert, same shape, 2026-11-04 (`783de0b3`), cleared by a restart 10 minutes later.

**Loss measured on 2026-12-03 (`NOT RE-READ`):** about 2,376 one-minute bars for intervals 21:00–21:49 against reference day 2026-12-02 (2,795 bars that day; 419 on 2026-12-03). Bars resume from interval 21:50. Kraken delivers these bars about 15.5 minutes after the interval, which is why the lost intervals start before the 21:14:47Z stop. The restart's resubscription did not re-deliver the missing intervals.

## 1. Objectives — each with its verification criterion

| # | objective | verified by (PASS / FAIL) |
|---|---|---|
| 1 | **Self-reopen.** After an xStock intake fail-stop, intake resumes with no process restart and no person or session acting, once the condition that caused the stop has cleared. | A fault-injection test drives the real archiver and writer: the writer is slowed until the buffer reaches its bound, then recovers. **PASS:** intake accepts bars again within a bound fixed at Step 2, with the same process. **FAIL:** any accepted-count of zero after the bound, or any restart in the path. Staging proof under a governed drill designed at Step 2 (same pid before and after, bars landing in `xstock_spot_ohlc_1m`). |
| 2 | **Self-escalation.** If intake has not resumed within the bound, the system escalates to its own recovery without a person, and says so in an alert that names what it did. | A test in which the writer stays broken. **PASS:** the escalation fires once, is alerted, and does not loop. **FAIL:** silence, a loop, or an escalation that itself loses accepted frames (see `#918`, §3). |
| 3 | **Nothing lost.** Under the 2026-12-03 shape — closing-bell arrival rate with a slow database for the measured duration — no bar the feed delivered is discarded or refused. | A replay at the measured arrival rate and database latency. **PASS:** frames delivered = frames accepted = frames applied or superseded, per symbol and interval. **FAIL:** any delivered frame with no outcome. ⚠️ See design question D1: with no recovery source this can only be met by not refusing in the first place. |
| 4 | **Nothing double-written.** No reopen, retry or escalation path writes a bar revision or applied event twice. | A test that replays a flush across the recovery. **PASS:** zero duplicate revision identities and zero duplicate applied events, with the per-flush identity and the arrival rule exercised. **FAIL:** any duplicate. Staging read: duplicates per (symbol, interval, arrival) = 0 over the drill window. |
| 5 | **The ticker lane stays live throughout** (an existing property, preserved). | The same tests assert ticker frames keep updating prices during stop, reopen and escalation. **FAIL:** any ticker gap introduced by this batch. |
| 6 | **A real gap is still visible.** Any interval genuinely missed is still seen by the B-XSTOCK-BAR-AVAILABILITY continuity check and alerted, never smoothed over. | A test with an induced unrecoverable gap. **PASS:** the continuity check reports it. **FAIL:** a reopen that hides it. |
| 7 | **The System Impact Map and the System Manual state the recovery contract.** | Both documents carry the stop, reopen, escalation and loss rules at Step 10. |

## 2. Architectural read (1.a)

- **System Impact Map, line 536** (the xStock bar path, the only writer into `xstock_spot_ohlc_1m`) and **line 538** (*"`xstock_spot` BARS never shed, they fail-stop"*). Both describe the stop. **Neither says how intake comes back.**
- **System Manual:** no fail-stop or recovery text (search for fail-stop and the latch name returns nothing at the ref).
- ⛔ **GOVERNANCE GAP, flagged:** the most consequential property of the intake — that it stays down until a restart — is written in neither map. It lives only in a code comment (`equity-spot-archiver.ts:150-154`) and an alert body (`ohlc-batch-writer.ts:288-292`). Objective 7 closes it.

## 3. Provenance read (1.b)

**Corpora searched:** `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, the B-XSTOCK-BAR-AVAILABILITY progress report, change lists and pre-audit, the B-DB-POOL-GUARD and B-ARCHIVE-NETWORK-RETRY completion reports, `git log -S` on the latch name (not path-limited). `bridge/canonical/`: not consulted — the latch dates from 2026-10-15, well after the governance change.

### Tier 1 — behaviour this batch changes

**(a) The archiver intake latch** — `server/services/passive-archive/equity-spot-archiver.ts`. Set at `:155` when the writer refuses a bar; checked at `:449` (OHLC frames are skipped, ticker frames are not); cleared only at `:665`, inside `startEquitySpotArchiver()` (`:658`), whose only production caller is `server/startup/passive-archive-bootstrap.ts:264`. **Introduced by `4be3426e9`** (2026-10-15). Its message, verbatim and complete: *"B-XSTOCK-BAR-AVAILABILITY Step-9: instrument graded observation"* — the body is empty. The comment beside it gives the intent: *"The retained OHLC buffer continues retrying, ticker frames continue updating, and the archive gap makes the Step 9 continuity gate fail until restart."*
**(b) The writer's fail-stop bound and alert** — `server/services/passive-archive/ohlc-batch-writer.ts`. `RETRY_BUFFER_MAX = 50_000` (`:82`); refusal at `:576-582`; alert `alertXstockBufferFailStop` (`:278`), whose body instructs: *"Repair the writer, drain the preserved buffer, then restart the archive intake."* `xstockIntakeAccepting` (`:512`) is set true only in `startBatchWriter` (`:907`) and false only in the shutdown drain (`:965`) — a shutdown fence, not a recovery latch. The bound check at `:577` has no memory, so the writer side reopens by itself once the buffer drains.

**What the provenance shows:** the stop-until-restart was **designed for a broken writer** — the alert's own instruction is repair first, then restart. **No document records a reason to wait for a restart when the cause is transient**, and no self-reopen was ever considered; it appears only as a consequence (Step 3 change list line 292, the archiver comment, the alert body). The Step 9 gate only needs the stop to show as a gap, which it does whether or not intake comes back by itself (progress report lines 80-81: eight complete UTC days, five complete venue sessions, the 60-second head-gap rule).

**Rule-24 outcome:** (2) working as designed, but the design never addressed a transient overflow. Kyle has now made the decision (KD-183). **Disposition (five-way): (2) relevant, needs updating to today's intent.**

### Tier 2 — read or called, one line each

- **F-G-1** (bar write order): `arrivedAt` is stamped once in `bufferOhlcBar`; the database applies a revision only when `prior_arrived_at IS NULL OR prior_arrived_at <= in_arrived_at` (`2026-10-14-b-xstock-bar-availability-capture.sql:327`). This is the double-write guard objective 4 relies on.
- **B-XSTOCK-BAR-AVAILABILITY:** `apply_xstock_bar_revision_flush` is idempotent per flush identity (`2026-10-15-b-xstock-bar-availability-observation.sql:193+`) — a retried flush with a matching population returns the saved result.
- **B-DB-POOL-GUARD** (`BATCH_CATALOG.md:1746-1750`): statement timeout 25 s, idle-in-transaction 60 s, connection timeout 10 s, a diagnostics pool and pool alerts. This bounds how long one slow flush can hold the buffer full.
- **B-ARCHIVE-NETWORK-RETRY** (`BATCH_CATALOG.md:1738-1745`): refused connections are retried, not discarded. Its retain-then-recover path has not yet met a real refusal.
- **`#918`** (`RUNNING_ISSUES.md:5771`, OPEN): every restart discards the last flush window. The shutdown drain is now wired, but the "feed re-sends the open minute on reconnect" observation rests on four cases. **Any escalation by process restart inherits this.**
- **Recovery source — not established either way.** The archiver subscribes `{channel:'ohlc', symbol, interval:1}` with no snapshot parameter (`:465`), re-sent on every socket open (`:488-497`). `KNOWN_NONEXISTENT_NAMES` (`symbol-canonicalizer.ts:47-51`) records "Unknown asset pair" for the Kraken REST **Ticker** endpoint on xStocks; nothing records a test of the REST **OHLC** endpoint for them, and no xStock REST bar fetch exists in `server/`. The only code evidence on re-delivery (`ohlc-batch-writer.ts:945-951`) covers the one still-open minute after a reconnect, measured on four restarts. During a stop the socket stays connected, so no resubscription happens at all. ⇒ **Whether a re-subscribe snapshot, the REST OHLC endpoint or the `xstock_dbs_backfill*` tables can recover refused bars is OPEN, and is D1's first question.**
- **Single clear path, re-derived:** `startEquitySpotArchiver` has one non-test caller (`passive-archive-bootstrap.ts:264`, called once at boot with a `.catch` that logs and does not retry); the latch name appears only at `:45, :80, :155, :449, :665, :679` (`:679` is the test-patch type). The latch is also set if the writer refuses through its **shutdown fence** (`ohlc-batch-writer.ts:576`), not only at the bound — a reopen design must tell those two apart.

`REVIEWER: claim-only · what other states are consistent with (1) only the archiver latch persists and only a restart clears it, (2) no source can recover refused bars · (1) held, with one added case (shutdown-fence refusal also sets the latch); (2) NOT held — three unread candidates named (subscribe snapshot depth, REST OHLC endpoint, backfill tables) · re-derived y (caller census and Ticker-only scope of the nonexistent-name entry re-read at the ref)`

## 4. Design questions for Step 2 (Langston and Coltrane)

These are open, not decided here.
- **D1 — what "nothing lost" requires.** On 2026-12-03 the restart's resubscription did not re-deliver the lost intervals (`NOT RE-READ`). Three candidate recovery sources are untested (§3 Tier 2). If none holds, objective 3 is met only by never refusing a delivered bar under the measured load. A design that bounds the loss instead of eliminating it does not meet Kyle's done-test and goes back to him as a decision.
- **D2 — when intake is safe to reopen**, so a reopen does not refill and re-fail in a loop while the writer is still broken (the case the original design was built for).
- **D3 — what the escalation is**, given that a process restart today loses the last flush window (`#918`).
- **D4 — why the database was slow at 21:12–21:15Z.** OHLC reads of 23–29 s ran at 21:04–21:14Z; the database read log (`/var/lib/dt-sql/log.jsonl`) can name them. If a crew read pushed the writer over its bound, that is part of the cause, not background.
- **D5 — the running observation.** R2prime (B-XSTOCK-BAR-AVAILABILITY, final gate 2026-12-09 01:10Z) records every build that wrote into it. A deploy of this batch inside that window must be in its build census; the window is already holed (progress report line 68), and the 2026-12-03 gap is still owed to its record.

## 5. Does it already exist, and was it already decided?

- **Capability search:** no self-reopen, no hysteresis, no escalation exists for the xStock bar intake. The crypto and xStock-perp writers shed the oldest rows instead of stopping (`ohlc-batch-writer.ts:878-880`); xStock spot bars were deliberately made never to shed.
- **Ledger:** no `RUNNING_ISSUES` entry or completion report records a decision that intake should wait for a restart after a transient overflow. The two `RUNNING_ISSUES` fail-stop mentions (`:3973`, `:3983`) concern `#705` row drops on restart and refused connections, not this latch.

## 6. Out of scope

Crypto and xStock-perp writers; the shed policy; the ticker archive; `#918` beyond what an escalation by restart needs; changing the 50,000 bound as a stand-alone tuning.

## 7. Self-review

Every line number above was re-read at `origin/migration/aws-supabase` before writing. The two load-bearing mechanism and absence claims went through one claim-only reader (record in §3); claims labelled `NOT RE-READ` did not.

**Board:** card `B-XSTOCK-INTAKE-SELF-RECOVERY`, owner CC-C, column Scope, Blocked on Langston.

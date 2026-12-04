# B-XSTOCK-INTAKE-SELF-RECOVERY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

KD-183 · owner CC-C · rides KD-182 as fix-on-find (no new plan row) · change-class `architecture` (scope header, `B_XSTOCK_INTAKE_SELF_RECOVERY_SCOPE.md` at `2dbcf367e`) · Step-1 PROCEED Langston, Discord 1578228936964448318, four conditions (C1-C4, restated in §6).

Every code citation is `path:line` at `origin/migration/aws-supabase` as fetched 2026-12-04 (head `224f6e8d5`). Archiver = `server/services/passive-archive/equity-spot-archiver.ts`; writer = `server/services/passive-archive/ohlc-batch-writer.ts`.

**Kyle's done-test (verbatim):** "a fail-stop clears without a manual restart, proven, and nothing is lost or double-written in the process."

---

## 0. PREVIOUSLY STATED → NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Scope §0: about **2,376** bars lost on 12-03 (marked NOT RE-READ) | about **2,440** bars | Progress report §4 (`B_XSTOCK_BAR_AVAILABILITY_PROGRESS_REPORT.md:71`): 419 stored rows in the 21:00–21:49Z slots against a mean of 2,858 for the same slots on Dec 1 and Dec 2. The scope used a single reference day (2,795). |
| 2 | R2prime verdict "12-09" | stored grade **2026-12-10 00:15Z**; event `48fce948` 00:45Z | Langston Step-1 C3; DEPLOY_WINDOWS row for `B-XSTOCK-BAR-AVAILABILITY`. |
| 3 | 12-03 buffer at the stop "50,000 rows" (unsplit) | **50,000 = 919 stored winners + 49,081 superseded** (456+463 rows; 26,111+22,970 superseded) | Langston's conservation correction on alert `51e2f701`'s buffer readback. |
| 4 | Scope §3: "Recovery source — not established" (REST untested) | **REFUTED — there is no recovery source.** xStock REST is a dead path (`ACTIVE_PATH_FLOW.md:341`, `:345`; `equity-spot-archiver.ts:163-165` — cite corrected per Langston C-12; `:58` was the census-table header); the DBS backfill rebuilds FROM `xstock_spot_ohlc_1m` (System Impact Map line 1688), so it is circular. | Read at the ref. |
| 5 | Reconnect snapshot depth "not established" | **1 bar per symbol** — measured 2026-12-04T02:18:38Z (probe on `NVDA/USD`; the 12-03 restart's 21:00Z bucket independently shows 228 events on 219 symbols) | Depth probe + progress report §4. |

⇒ Rows 4 and 5 together make **objective 3a binding**: a frame the intake refuses is gone for good. Nothing downstream can refill it.

---

## 1. THE LEAD FINDING — THE WRITER REOPENED BY ITSELF; THE ARCHIVER'S LATCH DID NOT

On 12-03 the writer side had already recovered **19 seconds** after the stop, and the 50 minutes of loss came from a second, separate latch in the archiver that nothing clears except a process restart.

| time (Z) | event | source |
|---|---|---|
| 21:14:47 | writer refuses at the 50,000 bound (`writer:577`), raises alert `51e2f701` (`writer:278-302`); archiver sets its latch (`archiver:155`) | error log; alert |
| 21:14:49 | certificate repair statement timeout, 22,145 ms | error log |
| 21:14:56 | 755 pending certificates repaired | out log |
| **21:15:06** | **writer buffer empty** — from here `bufferOhlcBar` would have accepted again (its bound check is memoryless: `writer:577` tests `length >= RETRY_BUFFER_MAX` only) | progress report §4 |
| 21:15:06 → 22:05:56 | **no OHLC frame reaches the writer**: `archiver:447-450` breaks out of every OHLC batch while `ohlcIntakeFailStopped` is true | code; zero events labelled ≥21:00Z on boot `e814c65a` |
| 22:05:56 | restart → `startEquitySpotArchiver()` clears the latch (`archiver:665`) | deploy record |

**Mechanism, with lines:**
- The latch is set at exactly one site: `archiver:155`, when `bufferOhlcBar` returns `false`.
- It is cleared at exactly one production site: `archiver:665` inside `startEquitySpotArchiver()`, whose only production caller is `server/startup/passive-archive-bootstrap.ts:264` (boot).
- **A reconnect does NOT clear it.** `scheduleReconnect` (`archiver:516-527`) calls `connect()` (`archiver:474`) directly, not `startEquitySpotArchiver()`.
- **The stall watchdog cannot trip it either.** Ticker frames keep stamping `lastDataMsgAt` (`archiver:300`), so the data clock stays fresh while OHLC is latched.

**Provenance — rule-24 outcome (2), working as designed and unaddressed.** The comment at `archiver:149-154` states the intent: keep the socket open because it is "the sole xStock ticker source used by active exits", and let "the archive gap make[s] the Step 9 continuity gate fail until restart". The latch was introduced by `4be3426e9` (2026-10-15, B-XSTOCK-BAR-AVAILABILITY, empty commit body). The design deliberately chose **visible gap + human restart**. KD-183 is Kyle's decision to replace the human restart. This is not a defect fix, and the plan keeps both things the design protected: the ticker lane, and the visibility of the gap.

The same shape happened on **2026-11-04** (alert `783de0b3`, restart about 10 minutes later, resolved 18:25:38Z with evidence `#707`).

---

## 2. SIX SOURCES — WHAT WAS READ

| # | source | read | what it says for this batch |
|---|---|---|---|
| 1 | Code at the ref | ✅ archiver, writer, `xstock-bar-availability.ts`, `system-alerts.ts`, bootstrap | §1, §3, §4 |
| 2 | Runtime logs + DB | ✅ 12-03 sequence (progress report §4, re-derived on staging during Step 1); DB counts via `dt-sql` | 419 vs 2,858 mean; 0 uncertified events for Dec 3 |
| 3 | System Impact Map | ✅ lines 536, 538, 1688 | 536 names the only writer into `xstock_spot_ohlc_1m`; 538 says xStock bars "never shed, they fail-stop" — **it describes the stop and never the return**; 1688 makes the DBS backfill circular |
| 4 | System Manual | ✅ — **SILENT.** Zero lines match `fail-stop`, `50,000`, `RETRY_BUFFER_MAX` or `ohlcIntakeFailStopped`, against 366 lines that mention xStock (control) | ⛔ **GOVERNANCE GAP**: the intake's stop-and-recover contract has no home in the System Manual. Objective 7 closes it. |
| 5 | Ledger + reports | ✅ `RUNNING_ISSUES` (#918, #705, #704, #994, #1029, #1028), `BATCH_CATALOG` (F-G-1, B-DB-POOL-GUARD, B-ARCHIVE-NETWORK-RETRY), the bar-availability progress report | No prior decision about self-recovery. #918 (a restart discards the last flush window) is why restart is ruled out (C2). |
| 6 | `bridge/canonical/` | ✅ consulted — **no coverage**. The pre-governance corpus predates the 2026-10-15 latch and the B-XSTOCK-BAR-AVAILABILITY writer. That absence is itself the provenance finding: the only intent record is the code comment at `archiver:149-154`. | — |

---

## 3. CENSUS

### 3.1 Entry points that can deliver an xStock OHLC frame (enumerated first, repo-wide, tests excluded)
Exactly **one**: `handleMessage` → `channel === 'ohlc'` → `parseOhlcBar` (`archiver:447-450`), fed by the single WebSocket built in `connect()` (`archiver:474`). REST is a dead path (§0 row 4). **One entry point ⇒ no mutual-exclusion check is owed.**

### 3.2 The archiver latch `ohlcIntakeFailStopped`
| role | site | note |
|---|---|---|
| declared / default | `archiver:45`, `:80` | default `false` |
| **writes true** | `archiver:155` | only when `bufferOhlcBar` returns `false` — which happens on BOTH the 50,000 bound (`writer:577`) AND the shutdown fence (`writer:576`) |
| **writes false** | `archiver:665` | boot only (`startEquitySpotArchiver`) |
| test seam | `archiver:678-680` | `_setArchiverStateForTest` can set it |
| **reads** | `archiver:449` | the `break` |
| **deletes / resets on reconnect** | **none** | §1 |
| schedules | none of its own; boot via `passive-archive-bootstrap.ts:264` | |

### 3.3 The writer's intake gates
| gate | site | memory? | cleared by |
|---|---|---|---|
| shutdown fence `xstockIntakeAccepting` | `writer:512`, false at `:965` (shutdown drain), true at `:907` (`startBatchWriter`) | yes — process lifetime | boot |
| 50,000 bound | `writer:577` | **none** — recomputed per frame | the buffer draining |
| fail-stop alert latch `_xstockBufferFailStopAlerted` | `writer:197`, set `:280`, reset `:244` (`clearXstockFlushFailures`) and `:302` (raise failed) | yes | a successful flush (`writer:822-825`) or a PERMANENT drop (`writer:841-846`) |

### 3.4 Buffer-removal sites for `xstock_spot` (the only ways the buffer drains)
Exactly **two**, both `buf.splice(0, n)` where `n` is the pending flush's `rawCount` (`writer:756`):
- **success** `writer:822`;
- **PERMANENT** `writer:841` — rows dropped, never retried.

There is **no shed for xStock**: `writer:868-876` preserves and re-alerts instead.

### 3.5 State-write census (what each relevant path writes, and who reads it)
| written | by | reader |
|---|---|---|
| `acceptedInputFrames` | `writer:586`, successful push only | conservation check, `xstock-bar-availability.ts:245-246` |
| `bufferSuperseded` | `writer:765`, at snapshot | same identity |
| `cumulativeOhlcRows` ("scanned", every bar received) | `archiver:114`, inside `parseOhlcBar` | store-ratio denominator (#1029) — **blind to latched frames**, because the `break` stops `parseOhlcBar` from running |
| `ohlcFramesSkipped` | `archiver:130`, guard rejects only | `getEquitySpotStats` |
| refused-at-bound frames | **nothing** | — |
| refused-by-fence frames | **nothing** | — |
| latched-and-skipped frames | **nothing** | — |
| the frame whose refusal sets the latch | **nothing** (`archiver:155-156` returns before any counter) | — |

⇒ **Finding (3a): the conservation identity at `xstock-bar-availability.ts:245-246` covers only frames that were accepted.** A refused or skipped frame leaves no trace in any counter. That is why the 12-03 loss could only be measured afterwards by counting stored rows against other days.

### 3.6 Alert dedupe
`system-alerts.ts:523-529`: a new alert is suppressed while a row with the same `dedupe_key` exists and (`one_shot` OR `state !== 'resolved'`). The fail-stop alert uses one fixed key, `xstock-bar-availability-buffer-fail-stop` (`writer:299`). ⇒ **while one episode's row stays unresolved, the next episode's page is silenced.** It is resolved today only by hand (12-03's `51e2f701`). An app-side resolve exists and is already used by other writers: `resolveAlertsByDedupeKey` (`system-alerts.ts:859`), called from `server/db-pool-alerts.ts:543` with its own actor and evidence constants.

### 3.7 The PERMANENT branch is a second loss path (3a)
`writer:836-846` drops the snapshot on any error that is not admission-unconfirmed, not a projection statement timeout (`writer:216-220`) and not transient (`writer:144+`). For xStock the in-memory snapshot is the only copy of the payload (`writer:200-206`, Langston R5d). ⇒ **a PERMANENT classification on this lane loses bars**, and its comment "the drop drains the buffer below the cap and intake reopens" (`writer:844`) is true only on the writer side, for the reason in §1.

### 3.8 D4 — why the database was slow at 21:12–21:15Z on 12-03
**Not settleable from what we have.** The `dt-sql` log holds no query text or durations. This is a limit of the instrument's reach, not evidence that nothing happened. What is known: certificate repair hit a 22,145 ms statement timeout at 21:14:49Z, under the 25 s pool bound (B-DB-POOL-GUARD). This batch does not depend on D4: recovery must work whatever made the database slow.

---

## 4. D-QUESTIONS FROM THE SCOPE

| D | question | answer |
|---|---|---|
| D1 | What does "nothing lost" need? | **3a**: every delivered frame reaches a counted outcome: accepted, guard-rejected, refused at the bound, or refused by the fence. No silent skip. **3b**: whether a frame refused at the bound counts as "lost" in Kyle's sense — there is no recovery source, so it is permanent. That is a Kyle call (C1), priced in §7. |
| D2 | When is it safe to reopen without a refill-refail loop? | Reopen exactly when the writer accepts again. **No hysteresis band is needed** — conclusion stands, reason corrected per Langston C-5 (§10): the drain is `n = existingXstockFlush?.rawCount ?? buf.length` (`writer:753`), the count **reserved before the buffer grew**, with no lower bound (12-03 measured two splices, 26,567 + 23,433, not one step to near zero). A small reserved flush that fails for minutes can drain a sliver, reopen intake and re-hit the bound. What bounds that is the 5 s flush timer (`writer:37`) plus the next flush reserving the whole buffer. Hence P2 treats re-entry inside one fault as the same episode and P4 mints no fresh page on re-entry inside a short window. If the database stays down, the buffer stays full, every frame is refused and counted, and nothing loops. Mechanism claim — routed to the fresh reader (§8). |
| D3 | Escalation, given #918 | Restart is ruled out (C2; #918: a restart discards the last flush window). Escalation is the in-process reopen plus a page per episode. The page must not be suppressed by the previous episode's row (§3.6). |
| D4 | Why was the DB slow? | §3.8: not settleable; the batch does not depend on it. |
| D5 | R2prime build census | Any deploy before 2026-12-10 00:45Z crosses the R2prime window and must carry `--in-window B-XSTOCK-BAR-AVAILABILITY` (C3). The drill runs after 00:45Z, or under its own DEPLOY_WINDOWS row (C4, §6). |

---

## 5. OBJECTIVES (scope §1) → PLAN COVERAGE

| obj | statement | plan items |
|---|---|---|
| 1 | Self-reopen | P1 |
| 2 | Self-escalation: fires once, alerted, no loop | P4 |
| 3a | Nothing lost in recovery: every frame reaches a counted outcome | P2, P3 |
| 3b | The bound itself (Kyle) | P6 (decision only) |
| 4 | Nothing double-written | P1 (no replay), §6 note |
| 5 | Ticker lane stays live | P1 (socket untouched) |
| 6 | A real gap stays visible | P2, P4 |
| 7 | System Impact Map + System Manual state the recovery contract | P7 |

---

## 6. LANGSTON'S STEP-1 CONDITIONS — HOW THE PLAN MEETS THEM

| C | condition | met by |
|---|---|---|
| C1 | Split objective 3: 3a binding; 3b Kyle's call, priced, after the depth probe | §0 rows 4-5 (probe done), P2/P3 bind 3a, P6 prices 3b |
| C2 | Restart ruled out; escalation = in-process latch clear + page; the loop carrier must not suppress itself | P1 + P4 (the page is resolved by the writer on reopen, so the next episode's page is never deduped) |
| C3 | A deploy crossing the 12-10 00:15Z verdict carries `--in-window B-XSTOCK-BAR-AVAILABILITY` | P5 |
| C4 | Drill after 2026-12-10T00:45Z, or under its own DEPLOY_WINDOWS row filed in the Step-2 commit | P5 — **the row is filed in this commit** (`1-system-manual/DEPLOY_WINDOWS.jsonl`, batch `B-XSTOCK-INTAKE-SELF-RECOVERY`) |

**Double-write note (objective 4):** reopening replays nothing. Refused frames are gone and are not re-requested; the retained snapshot keeps its flush ID, and `apply_xstock_bar_revision_flush` is idempotent per flush ID (`writer:206-207`). A later frame for the same `(symbol, interval_begin)` is judged by the arrival rule at `2026-10-14-b-xstock-bar-availability-capture.sql:327`, as it is today. The plan adds no new write path.

---

## 7. IMPLEMENTATION PLAN

Each item names the finding it comes from.

**P1 — Self-reopen: remove the archiver's own latch and let the writer be the only authority.** *(from §1, §3.2, §3.3)*
- `bufferOhlcBar` returns a reason instead of a bare boolean: `'accepted' | 'bound' | 'shutdown'`.
- The archiver stops keeping `ohlcIntakeFailStopped` as remembered state. Every delivered frame is offered to the writer, and the writer decides on that frame. The bound is memoryless (§3.3), so intake reopens on the first frame after the buffer drains, with no timer and no restart.
- **The shutdown fence stays distinct.** A `'shutdown'` refusal is counted separately (P2) and is not an episode. Today it silently sets the same latch (§3.2).
- The `break` at `archiver:449` goes. Its only purpose was to skip work while latched.
- The socket and the ticker lane are untouched (objective 5).
- Delete the `ohlcIntakeFailStopped` field from the test seam `archiver:678-680`, with rule-18 handling: write it into `DELETED_COMPONENTS_LOG`, and check for state-write readers per §9.5(a-ii). Its only reader is `archiver:449`, which P1 removes.

**P2 — Count every frame's outcome, so the identity covers refusals.** *(from §3.5)*
- Add writer counters `refusedAtBound` and `refusedShutdown` beside `acceptedInputFrames`.
- Extend the identity so that delivered = `cumulativeOhlcRows` = accepted + guard-rejected (`ohlcFramesSkipped`) + refusedAtBound + refusedShutdown. With P1 every delivered frame reaches `parseOhlcBar`, so `cumulativeOhlcRows` becomes a true denominator.
- Each episode records its own refused count, first refused `(symbol, interval_begin)`, last refused `(symbol, interval_begin)`, start and end. That puts the gap on the record without a row count after the fact (objective 6).

**P3 — Close the xStock PERMANENT-branch loss under 3a.** *(from §3.7)*
- On `xstock_spot`, a PERMANENT classification must not silently splice the only copy of the payload.
- Proposed: on this lane keep the snapshot, and route the flush to the existing stuck-flush alert (`writer:222-235`), exactly as R5d does for projection timeouts. The bound then protects memory, and every frame arriving meanwhile is refused and counted (P2), so loss is counted instead of hidden.
- **Langston ruling wanted here:** this reverses the #705 "a permanent error does not retry" rule for one lane. The R5d reasoning at `writer:200-207` already makes that case for timeouts. The question is whether it extends to every non-transient error on this lane, or whether the snapshot is dropped and its frame count added to P2's episode as `droppedPermanent`. Either answer meets 3a, because both give the frame a counted outcome. Retaining it also protects the data.

**P4 — Self-escalation without self-suppression.** *(from §3.6, C2)*
- The page is raised once at the episode start (existing `alertXstockBufferFailStop`, critical).
- On reopen, the writer resolves it via `resolveAlertsByDedupeKey`, with its own actor constant and evidence that carries the episode's refused count and interval range. This is the same pattern as `db-pool-alerts.ts:543`.
- Because `resolved` does not block (`system-alerts.ts:523-529`), the next episode mints a fresh page.
- A stuck writer (no reopen) keeps the row open, and the existing stuck-flush alert fires at 12 failures of one flush ID (`writer:221`).
- **Open item for Step 3:** the actor must be canonical in `ALERT_ACTORS` or the resolve is refused (B-ALERT-ACTOR-ALLOWLIST). Whether to add an `xstock-archive-writer` actor or reuse an existing machine actor is decided in Step 3 and shown in the Step-4 diff.
- `_xstockBufferFailStopAlerted` resets on reopen, not only on a flush success, so an episode ended by a PERMANENT drop is also closed.

**P5 — Deploy and drill timing.** *(from C3, C4, D5)*
- The Step-6 deploy carries `--in-window B-XSTOCK-BAR-AVAILABILITY` if it lands before 2026-12-10 00:45Z.
- **The live drill** (force a fail-stop on staging and watch it clear by itself) runs after 2026-12-10T00:45Z, or inside this batch's own DEPLOY_WINDOWS row, filed in this commit.
- The drill must not touch the 11-30 R2prime partition.
- Drill design: lower the bound through a test-only override is NOT allowed in production. Proposed instead: drill through a staging-only env flag read at boot that sets a small bound, with the flag's absence failing safe to 50,000. **UNAUDITED** — the env-flag mechanism needs its own Step-3 audit line and Langston's ruling; the fallback is an end-to-end harness against a scratch schema plus the unit fixtures.

**P6 — 3b priced for Kyle (decision only, no code in this batch).** *(from C1, §0 rows 4-5)*
- With P1 in place, what is lost in a fail-stop is only the frames that arrive while the buffer is genuinely full. On 12-03 that window was about 19 s (21:14:47 → 21:15:06Z), instead of 50 minutes.
- A frame refused for minute M is lost only if no later frame for that `(symbol, M)` is accepted afterwards. So a short window loses at most about the bars whose last update fell inside it. **Estimate, NOT RE-READ** — P2's counters will give the real number on the next episode.
- Kyle's options:
  - (i) keep the 50,000 bound, with loss limited to the time the database is actually down, now counted and paged;
  - (ii) a disk spill behind the bound, i.e. a new storage component, its own batch and out of scope (scope §6).
- Recommendation: (i).

**P7 — Governance content.** *(from §2 row 4, scope §2)*
- System Manual: a new subsection stating the intake contract — stop at the bound, reopen when the writer accepts, the outcome identity, the episode page and its self-resolve, and the ticker lane staying live. This closes the silence found in §2.
- System Impact Map: line 538's "fail-stop" gains its return path, and the archiver row gains the counters.
- **C-11 (added at Step 3): what the Step-9 continuity gate does with the gap.** The gate is unchanged: it measures the largest gap between written bar events in a session and fails the session when that gap exceeds 60 seconds. Under the latch a fail-stop left a gap of about 100 minutes (until a restart), so the session always failed. Now the refusal lasts only until the writer drains below the bound and accepts again. A gap over 60 seconds still fails the session exactly as before. A gap of 60 seconds or less passes the gate, and the refused bars are then visible only in the episode record: the page raised at the first refusal (one per episode, C-5) and its resolve evidence (refused count, PERMANENT drops, first and last refused bar, start and end; C-7). So objective 6 loses no visibility: every refusal still produces a page, and the gate keeps its current threshold. The System Manual subsection states this.

**UNAUDITED items:** the P5 drill-flag mechanism (above). Everything else back-references a finding.

---

## 8. FRESH READER

Mechanism and absence claims routed claim-only (mode B): (1) the latch has one clearing site and it is boot-only; reconnect does not clear it; (2) the buffer drains only in flush-sized steps (D2); (3) refused frames have no counter; (4) a PERMANENT drop on the xStock lane loses the only copy of the payload (§3.7).

REVIEWER: claim-only · "what other states of the world are consistent with these objects?" · claims 1-3 held, with gaps named below; claim 4 drew a lead (the flush admission row might hold the payload) · re-derived y

What the pass called out, and what was done with each:
- **Claim 1 — gaps.** The reader did not read the bootstrap caller or check whether shutdown clears the latch. Re-read at the ref: `passive-archive-bootstrap.ts:264` calls `startEquitySpotArchiver()` once at boot; `stopEquitySpotArchiver` (`archiver:669-674`) sets `enabled = false` and closes the socket and does **not** touch `ohlcIntakeFailStopped`. Shutdown is not a recovery path either way. Claim stands.
- **Claim 2 — note.** `n` can equal the whole buffer, which is still one step. The no-other-mutation check was a read of the writer file, not a repo-wide search; P1 does not depend on it beyond the writer.
- **Claim 3 — widened.** The very first refused frame (`archiver:152-156`, where the latch is set) is also uncounted, not only those after the `:449` break. `ohlcFramesSkipped` counts validator rejects, a different population. P2's writer-side counter covers both, because every refusal now returns through `bufferOhlcBar`. Not read by the reader: `noteOhlcFrameRejected` and `ohlc-frame-skip-tracker.ts`; neither is a refusal counter by name, and P2 does not rely on them.
- **Claim 4 — lead re-derived, claim stands.** `writeXstockProjectionAttempts` (`xstock-bar-availability.ts:734+`) commits `admit_xstock_bar_projection_flush` (`:767`) before `apply_xstock_bar_revision_flush` (`:796`). The admission table (`drizzle/migrations/2026-10-15-b-xstock-bar-availability-observation.sql:10-23`) holds flush_id, boot and build identity, contract version, frame counts, `population_hash` (a sha256) and `admitted_at` — **no bar payload**. Control: the table name appears 14 times in that migration and once in its rollback; the only create/alter statements are its CREATE TABLE and CREATE INDEX, so no later migration adds a payload column. The admission proves which population was meant, not what it contained, so a PERMANENT drop after admission still loses the bars.

**NOT RE-READ (load-bearing, not routed):** P6's per-minute loss estimate; the 12-03 19 s window length (taken from progress report §4, not re-pulled).

---

## 9. PLAIN-LANGUAGE SUMMARY

The xStock bar recorder has two "stop" switches. On Dec 3 the database was slow for a few seconds. The first switch, in the writer, tripped and then reset itself 19 seconds later. The second switch, in the part that receives bars from Kraken, also tripped, and it only resets when someone restarts the app, which took 50 minutes. Those 50 minutes of bars are gone for good, because Kraken only resends the latest bar per symbol.

The plan has five parts:
- remove the second switch, so the receiver always asks the writer;
- count every bar that gets turned away, so a gap is measured instead of guessed;
- stop a rare error type from quietly throwing bars away;
- make the alarm close itself when intake recovers, so the next incident pages again;
- run the live test after the R2prime verdict on Dec 10.

Kyle's call is whether a few seconds of loss while the database is truly down is acceptable. The plan recommends yes, because the alternative is a new disk store.

---

## 10. LANGSTON'S STEP-2 RULING — PROCEED WITH CONDITIONS C-5 TO C-12 (Discord 1578242337719591003, at `3086780fb`)

Both open items are ruled; Step 3 starts with none open. The plan rows above are amended by this table, which governs where they differ.

| C | ruling | plan change |
|---|---|---|
| C-5 | No hysteresis: conclusion stands, reason was wrong (drain is the pre-reserved `rawCount`, `writer:753`, no lower bound). | D2 reason corrected (§4). **P2:** a re-entry to the bound inside one fault is the SAME episode. **P4:** no fresh critical page on a re-entry inside a short window. |
| C-6 | P3: **drop-and-count**; retention refused (a true PERMANENT fails forever, so retention pins the buffer at the bound and needs a restart — the exact condition KD-183 removes). | **P3 becomes:** keep the existing PERMANENT splice, add `droppedPermanent` (frame count) to the identity and to the episode record. No retention. |
| C-7 | P4 actor: a **new** machine actor in `ALERT_ACTORS` for `ohlc-batch-writer.ts`, transport `engine`; not `xstock-bar-repair`. `resolution_evidence` is the only durable per-episode record. | **P4:** new actor; evidence carries refused count, first/last refused `(symbol, interval_begin)`, start and end — checked in the Step-4 diff, not prose. |
| C-8 | Removing the latch makes the per-frame `console.error` at `writer:578` fire once per frame for a whole outage (measured floor 3.91 frames/s off-hours; derived ≈425/s in session). | **P1 adds:** throttle that line — first refusal, periodic, episode summary. |
| C-9 | P2 must not add a throw arm: `xstock-bar-availability.ts:245-246` throws; archiver state cannot be imported back into the writer (circular). | **P2:** every term writer-side — the archiver reports guard-rejects through a writer-side note function — or the extended reconciliation is reported, never thrown. |
| C-10 | P5 env-flag drill refused. Drill at the production bound by inducing the real cause: a conflicting lock on the projection target from a separate staging session → PROJECTION TIMEOUT past the 20 s `SET LOCAL` → buffer fills at the real rate → genuine refusal at 50,000 → release → flush succeeds → intake reopens, no restart. | **P5:** env flag struck (no longer UNAUDITED — refused). Step 3 audits the lock target, time-box and kill path. Drill after 2026-12-10T00:45Z. |
| C-11 | Shrinking the gap to seconds may stop the Step-9 continuity gate failing, which was the latch's stated visibility purpose (`archiver:149-154`). | **P7:** state what the continuity gate does with a short counted gap, so objective 6 ends with no less visibility than before. |
| C-12 | Cite fix for "xStock REST is a dead path". | Fixed in §0 row 4. |

Langston recorded as RULED ON REPORTED FACT (not load-bearing on this gate): P6's per-minute loss estimate, the 19 s window, §0 row 5's 1-bar reconnect depth, the 2,440-bar figure. P6 is decision-only and with PM for Kyle.


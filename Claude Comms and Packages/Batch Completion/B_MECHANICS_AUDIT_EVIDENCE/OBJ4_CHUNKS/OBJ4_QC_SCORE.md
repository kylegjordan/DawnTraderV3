# OBJ-4 Q-C scoring: catch disposition, readers 1 and 2 against the settled record

Pre-registration: `OBJ4_PREREG_AND_REACH.md` §6. Reader brief: `OBJ4_QC_BRIEF.md` (bb2c5bc41). Readers: `OBJ4_QC_READER_1.md` (rows 1-36, U3-U136), `OBJ4_QC_READER_2.md` (rows 37-71, U143-K37).
Every disagreement below was re-derived by OLD at pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded (clean checkout; `git rev-parse HEAD` = the pin, `git status --porcelain` empty), quoting the line that decides it.

Record text compared per row: the settled row's paths cell (T3, T5-T8), or reader A's paths cell (T1, T2, T4), plus the settled absorbers cell. That is the same text `obj4_qpop.py` read. The named sets (R, K-bal, K-priv, K-ohlc, K-pub) are compared against `OBJ4_T2_READER_A.md`.

**How a catch counts as named by the record:** by its line, or by an unmistakable description without a line ("catch just after", "retried once before rejecting"). In the second case, a reader line is a citation gain, not an omission.

## Scoring rules (from the pre-registration)
- (i) Both name the catch, with different dispositions: a disagreement.
- (ii) The reader names a catch the record does not: a record omission.
- (iii) The record names a catch the reader says the throw does not reach: a disagreement.
- (iv) A "no such leg" answer on a word-match row: excluded, listed by id.

## Rows 1-36 (reader 1)

### (i) Disagreements on disposition
| id | catch | record | reader | re-derived at the pin | effect |
|---|---|---|---|---|---|
| U131 | `server/services/active-engine-service.ts:1023` | "catch :1023 rethrows" | WRAPS (:1025) | `:1025 throw new Error(\`Failed to start trading engine: ${managerError.message}\`)`. The catch builds a new error, so it WRAPS. **Reader correct.** | No verdict change: both readings propagate to `:1073` (rethrows), then `:1110` absorbs. The resume path (`:1718` to `:1719` to `:1781`) does not pass through `:1023`, so the class-dependent rethrow at `:1781` is not affected by the wrap. Direction: neither. |

### (iii) The record names a catch the reader says is not reached
| id | catch | record | reader | re-derived at the pin | effect |
|---|---|---|---|---|---|
| U63 | `server/routes.ts:994` (the record cites `:995`, the catch's first body line) | Leg (1): `:978` in `POST /auth/login` to the catch, logs, HTTP 500. The same row adds that `:973-975` already returns 500 for a missing role. | NOT-ON-PATH. The throw cannot fire at `:978`. | The throw is `if (!user.role) throw` (`routes.ts:148`). `:974 if (!user.role) { return res.status(500)… }` comes first, and `:978` passes `role: user.role` read directly, with no write in between. So leg (1) is guard-unreachable: the value is checked 4 lines up. **Reader correct.** | No verdict change: leg (2), `:1036` to the catch at `:1043` (the record cites `:1044`), returns 401 on every call, because `:1036` passes no `role`. Direction: neither (an absorbing leg that cannot carry the throw is removed, and the remaining leg absorbs). |

### (ii) Record omissions
| id | catch the reader names | re-derived at the pin | effect |
|---|---|---|---|
| U124 | `server/services/trading-engine.ts:572` RETHROWS (`:595`), on the `:528` leg | `:572 } catch (error) {` … `:595 throw error; // Re-throw to let caller handle`. `placeStopAndTargetOrders` is awaited at `:286`, inside the `processSignal` try (`:231`), whose catch is `:290`. The U124 row says only that `:528` "sits under" the `:522` try. The record's own set K-priv does name `:572` as a rethrow. | None: the throw is absorbed at `:290` either way. Direction: neither. |
| U41, U42 (reader set ORD) | `server/services/trading-engine.ts:705`, via `closeTrade` called at `:703` | `:703 await this.closeTrade(trade.id, 'strategy_exit')` is in `checkTradeExitConditions` (`:688`), called only by `monitorActiveTrades` (`:677`). `monitorActiveTrades` has no reference outside its declaration. The search was `grep -rn monitorActiveTrades` over `server shared scripts` (tests excluded) and over the whole tree (`*.ts *.js *.json *.yml`). The control: the same search finds the declaration at `:677`. The record already excludes this host for `getTicker` (`:711`). For `closeTrade` it lists only `routes.ts:4646`. | An unreached leg: no verdict change. Direction: neither. |

### (iv) Excluded
None in rows 1-36.

### Agreements with a note (not scored as disagreements)
- **Unreached sub-legs listed without a reach note.** Reader 1 lists the catches the record places under "Excluded paths (no non-test entry point)" as ABSORBS, without saying they are unreached. These are `cost-metrics.ts:74`, `active-portfolio-manager.ts:642`, `risk-concentration.ts:308`, `strategy-features.ts:178/:342`, `trading-engine.ts:705`, `reb-2-14-historical-test.ts:501` and `stage-b-validator.ts:112`. The disposition is the same as the record's, and the record's exclusion stands; reader 1's "Cannot see" says so for the TradingEngine paths. Re-derived for `monitorActiveTrades`, as above.
- **Citation gains (the record describes the catch without a line):**
  - U35: `cron-occurrence-runner.ts:868` (the record says "catch just after `:861`").
  - U40: `kraken-websocket-adapter.ts:4382` and `:4543` (the record says "catch in the retry loop" and "catch in `requestBookRecheck`").
  - U70: `server/utils/operation-queue.ts:160`. Its retry is at `:164-175` and its reject at `:185`; the record says "a queued job is retried once before rejecting". Net disposition: the error reaches `active-engine-service.ts:1110`, which absorbs.
- **Line-cite drift, no disposition change.** The record sometimes cites a catch's first body line or the call line, not the `catch` line:
  - `routes.ts:995` vs `:994`;
  - `:1044` vs `:1043`;
  - `routes.ts:4646` (the call) vs `:4650` (the catch);
  - `routes.ts:10937` vs `:10939`.
- **The script-exit residual in reader 1's "Cannot see" (U41-U49) is closed at the pin.** Every script catch on these rows returns or falls back and the run continues:
  - `server/scripts/diagnostic-11.4G.ts:73` returns `[]`, and `:91` returns a fallback list. Top level: `runDiagnosticSweep(pairLimit).catch(console.error)` (`:305`).
  - `diagnostic-11.4G-2.ts:64` returns `null`, and `main()` ends `process.exit(0)` (`:269`).
  - `audit_friction_balance.ts:79` skips the pair, and `:87` uses simulated data. Top level: `main().catch(console.error)` (`:180`).
  - `audit_symbol_normalization.ts:80` falls back to the static map. Top level: `main().catch(console.error)` (`:216`).

  None of these sets a non-zero exit status, so under the exit ruling the `script` absorber kind holds.

### The starting list had wrong-file sites (an instrument defect, `obj4_qpop.py`)
On 14 of the 36 rows (U3-U11, U40, U121, U127, U131, U136) the handed list sent the reader to the wrong file:
- **Single-letter abbreviations.** The citation pattern takes an abbreviation of two or more characters (`[A-Z][A-Z0-9]{1,5}`). So the record's `S:495` and `C:423` (T1 legend: the prewarm script, and `xstock-ohlc-cache.ts`) fell through to "a bare line takes the last file named", which gave `availability-aggregator.ts`. Rows: U3-U11.
- **Bare lines after a change of file in the prose:**
  - U40: `:4539` went to `active-execution-engine.ts`; it belongs to `kraken-websocket-adapter.ts`.
  - U121: `:104-108` went to `routes.ts`; it belongs to `execution/position-close-latch.ts`.
  - U127: `:389`, `:412` and `:1922` went to `autonomy-scheduler.ts`; they belong to `market-context-engine.ts`.
  - U131: `:1781` went to `index.ts`; it belongs to `active-engine-service.ts`.
  - U136: `:383` and `:752` went to `vts-runner.ts`; they belong to `price-cache.ts`.

In every one of these rows reader 1 marked the handed site NO-CATCH-THERE or NOT-ON-PATH and derived the right catch in its own column. **No record catch was lost; the extension leg covered the defect.**
The defect does inflate reader 1's "not intercepting" count (128). That count also includes call lines, which the list carries by design: every citation in a clause that mentions a catch. **So 128 is not a count of disagreements.** The disagreements are the four rows above.

### Rows 1-36 tally
- Rows: 36.
- Disagreements: 2, (i) U131 and (iii) U63. Both re-derived, both resolved for the reader, neither moves a verdict.
- Record omissions: 2 (U124, and U41/U42 set ORD). Neither moves a verdict.
- Excluded: 0.
- Direction: toward absorption 0, away from absorption 0, neither 4.

## Rows 37-71 (reader 2)

**Direction convention used below.** Classes are ordered ABSORBED > PARTIAL > NOT ABSORBED. A move up is toward absorption and a move down is away. A move into UNREACHED-ASSERTED counts as away, as in Langston's count of the guard pass and the T4/T5 re-read (`1585399406155407371` item 4: 20 of 71 rows, "each move was away from ABSORBED").

### (i) Disagreements on disposition
None in rows 37-71.

### (iii) The record names a catch or leg the reader says is not reached
| id | leg | record | reader | re-derived at the pin | effect |
|---|---|---|---|---|---|
| U143 | every in-process `addAlert` leg (the module-load crash via `cron-occurrence-runner.ts:1058`, and the in-app, route and boot absorbing legs), plus the script legs `b-xstock-bar-availability-verdict-runner.ts:462/:481 -> :625` and `b-cron-missed-catchup-harness.ts:142 -> :341` | PARTIAL: absorbed in-app, route, boot; unabsorbed module-load crash and five script-exit sites | Only an operator-typed CLI category reaches the throw: `scripts/system-alerts.ts:211`/`:222 -> main().catch :414-417 exit(1)`. Every in-process caller passes an in-list literal or typed value. | The guard is `assertCategoryCreatable` (`system-alerts.ts:100-101`), applied at `:514`; the list is `:68-76`. Census of every `category` value in the 56 non-test files that call `addAlert` or build its options (`server shared scripts`, `.ts`): literals only, except `db-pool-alerts.ts:751` (`CATEGORY = 'health_check'`, `:34`), `b75-retention-sweep.ts:1533` (a parameter typed `AlertCategory`, default `'breakage'`) and `daily-loss-budget.ts:263` (a ternary of two literals). The cron runner passes `'breakage'` (`cron-occurrence-runner.ts:1206`); the verdict runner `'verification'` (`:337`, `:464`, `:491`); the harness `'breakage'` (`:144`). The only free value is the CLI flag, `scripts/system-alerts.ts:195 requireFlag(args, 'category')`. No `as AlertCategory` cast survives (`scripts/system-alerts.ts:191`, `:278` record its deletion). Control: the same census finds the CLI's `:195`. **Reader correct.** | **PARTIAL -> NOT ABSORBED.** The only reachable leg exits non-zero. Every in-process leg is `guard-unreachable (call-graph-today)`: a new caller passing a string variable reaches it with no compile error, because `AddAlertOptions.category` is typed `AlertCategory \| string` (`:474`). Direction: away. |
| U144 | `resolveReceivedWatchdogAlert` `system-alerts.ts:661 <- scripts/system-alerts.ts:223 -> :414 exit(1)` | listed as an unabsorbed script leg | NO-CATCH-THERE: constant in-list actor | `:661 const actor = assertAlertActor('staging-liveness-watchdog')`, and that value is on the actor list (`:250`). The guard cannot fire on this leg. **Reader correct.** | Unabsorbed set loses one leg. The other script legs stand (`scripts/system-alerts.ts:307`, `b-new-40-soak-verify.ts:225`, `restore-trade-record.ts:34 -> :51`, `b-cron-missed-catchup-harness.ts:341`), so the row stays PARTIAL. Direction: neither. |
| U145 | `b-xstock-bar-availability-verdict-runner.ts:616 <- :506 -> :625` | listed as an unabsorbed script leg | NOT-ON-PATH: constant actor | Both verdict-runner resolve calls pass `VERDICT_RUNNER_ACTOR` (`:100`, `'xstock-bar-verdict-runner'`; `:604-605`, `:616`), which is not `'staging-liveness-watchdog'` (`system-alerts.ts:627`). **Reader correct.** | Unabsorbed set loses one leg; the CLI legs (`scripts/system-alerts.ts:336`, `:366`) and the harness (`:341`, operator `args.by`, `:90`) stand. Still PARTIAL. Direction: neither. |
| U146 | `b-xstock-bar-availability-verdict-runner.ts:616 <- :506 -> :625`, and the harness `:276 -> :341` | "as U145 (same function, same paths)" | (the reader names neither leg) | `:506` passes evidence `` `verdict alert ${written.id} written on ${key}` ``: `written.id` is a uuid, which passes the uuid rule (`system-alerts.ts:199`). The harness passes `runId` (`:276-279`), which is `crypto.randomUUID()` (`:91`). Both legs carry valid evidence, so the guard is false on them. Scored here because the record names them as unabsorbed. | Unabsorbed set loses two legs; the CLI legs (`:336`, `:366`, operator-typed evidence) stand. Still PARTIAL. Direction: neither. |
| K1 | the record's whole path (a): `scripts/b-new-34b-prewarm-snapshot.ts:443-444` bind, catch `:495`, entries (a1) the in-app lifecycle controller and (a2) `npm run b-new-34b:prewarm` | ABSORBED: in-app and script, both at `:495` | UNREACHED from production on both paths | The bind (`:441-444`) and the call (`:484`) sit in `runAvailabilityPrewarm` (`:397`), not in `runPrewarm` (`:296`). `runPrewarm` uses `aggregateLegacySymbol` (`:126`), not the availability aggregator. Both entries reach `runPrewarm`: `session-lifecycle-controller.ts:148-149` and `main` `:570`. `runAvailabilityPrewarm` has no reference outside its own file. Search: `grep -rn 'runAvailabilityPrewarm\|prewarmAvailabilitySnapshot'` over the whole tree (`.ts .mjs .js .json .yml .sh`, `node_modules` and tests excluded). Control: the same search returns the declaration `:397` and the internal hits `:242`, `:441-444`, `:484`, `xstock-ohlc-cache.ts:448`. Path (b) is unreached already in the record's own reading. **Reader correct.** | **ABSORBED -> UNREACHED-ASSERTED / latent-absorber: `scripts/b-new-34b-prewarm-snapshot.ts:495`.** The day `runAvailabilityPrewarm` is wired, the catch at `:495` takes the error. Direction: away. |
| K34 | legs (c) `startup/portfolio-initializer.ts:52 -> :57-59` and (d) `server/scripts/paper-reset-3000.ts:263 -> :355-359` | PARTIAL: route, in-app, boot absorbed; (d) unabsorbed script exit | NOT-ON-PATH on both: the balance is already finite and above zero | (c): `:38 krakenBalance = Number.isFinite(parsed) && parsed > 0 ? parsed : null`, and `:43-46` returns on null before `:52`. (d): `BALANCE = parsePositiveArg(...)` (`:93`), which returns a value only if `Number.isFinite(v) && v > 0` (`:83-88`); `:166` refuses and exits when it is null, and `:170` binds it `const`. The guard at `portfolio-anchor-service.ts:154` is false on both legs. Leg (b) stays reachable: `reanchorToLive` passes `mirror.mirrorBalanceUsd` unchecked (`:222-227`), and `kraken-mirror-balance.ts:115` refuses only a negative figure, so a zero mirror reaches the throw and the evaluator catch absorbs it. Leg (a) reaches it only on a non-finite figure above zero (`routes.ts` `if (!(balance > 0))` before `:11034`). **Reader correct.** | **PARTIAL -> ABSORBED** (legs (c) and (d) are `guard-unreachable (call-graph-today)`, the T6 reachability rule). Direction: toward. |
| K35 | leg (d) `paper-reset-3000.ts:263 -> :355-359`, the only leg that can pass `measurement_override` | PARTIAL; the settled guard note concedes the guard is false, but keeps the verdict on the function | UNREACHED: no non-test caller passes values that satisfy the guard | `paper-reset-3000.ts:263-266` passes `mode: 'paper'` and `reason: 'measurement_override'`. The other callers pass `start_new` (`routes.ts:11034`), `launch_snap` (`portfolio-initializer.ts:52`) and `auto_divergence` (`friction-divergence-evaluator.ts:194`, the only caller of `reanchorToLive`). The guard needs `measurement_override` and `mode !== 'paper'` (`portfolio-anchor-service.ts:158-159`). **Reader correct.** | **PARTIAL -> UNREACHED-ASSERTED / guard-unreachable (call-graph-today): `mode: 'paper'` on the only `measurement_override` call.** Direction: away. |
| K36 | as K35 | as K35 | as K35 | The only `measurement_override` call passes a template note opening `` `Kyle-directed ${RESET_TAG} (2026-09-29; ...` `` (`:267-269`), far over 20 characters. The guard needs a note under 20 characters after trim (`:162`). **Reader correct.** | **PARTIAL -> UNREACHED-ASSERTED / guard-unreachable (call-graph-today): the note literal at `paper-reset-3000.ts:267-269`.** Direction: away. |

**Why T7 carries guard-unreachable moves now.** T6, T7 and T8 settled before Langston's 13:39Z field (12:48Z, 13:11Z and 13:24Z). The guard pass covered T1-T3 (`OBJ4_T13_GUARDPASS.md`) and the third-reader re-read covered T4 and T5. T6 applied the reachability rule at settle time (its "Reachability rule applied" line), and the prereg's split count reads "Across T1-T6". T7's own note on K35 and K36 kept the verdict on the function "as the brief directs". So T7 never had the field applied, and these three rows are the result. **T8 has not been checked for it either.** T8's settled verdicts are 12 NOT ABSORBED and 1 UNREACHED-ASSERTED, so a guard move there would go away from those classes, not toward ABSORBED. Langston ruled (`1586358628691222639` item 1) that T8 gets the guard check before Q-X, not a stated residual. Done the same day: K50 moved NOT ABSORBED -> UNREACHED-ASSERTED / guard-unreachable (call-graph-today); K38-K48 stay, because their guarded values are read from the database. Record: the T8 guard-pass note in `OBJ4_T8_SETTLED.md`.

### (ii) Record omissions
| id | catch the reader names | re-derived at the pin | effect |
|---|---|---|---|
| U146 | `server/scripts/b-xstock-bar-availability-verdict-runner.ts:413` ABSORBS (the reader marked it a hypothesis) | The older-window clear at `:410-411` passes evidence `` `governed window is now ${windowStart.toISOString()}; runner-failure rows of an older window are nobody's to clear` `` to `resolveAlertsByDedupePrefix` (`:604-605`), which calls `resolveAlert` per target row (`system-alerts.ts:897-898`). The actor passes (`'xstock-bar-verdict-runner'` is on the list, `:253`). The evidence rules (`system-alerts.ts:192-201`) were run on that string with three ISO dates: **false on all three.** Controls: a uuid evidence string and `server/foo.ts:42`, both true. Neither sentinel matches (`:169-172`). So whenever an older-window failure row exists, `resolveAlert` throws and `:413` logs `older-window clear failed` and continues. **Reader correct.** | No verdict change; it adds an absorbing leg to a row that stays PARTIAL. Direction: neither. **It is also a finding outside this row**, below. |

### (iv) Excluded
None in rows 37-71.

### Agreements with a note (not scored as disagreements)
- **Line-cite drift:** U145 `kraken-websocket-adapter.ts:4511` (reader B's set R names the call) against the reader's `:4513` (the `.catch`); U144 `routes.ts:6330`/`:6348` named as a pair, where only `:6330` takes the actor error (the inner catch rethrows anything else to `:6348`).
- **K4 leg (4), which the reader was sent to the wrong file for, closed at the pin:** `scripts/analysis/silent-strategy-adaptive-flow-pattern-replay.mjs:50-51` imports the map statically into the bundle; `:147` awaits the bundle inside the try at `:146`; the catch `:148-151` prints and sets `process.exitCode = 1`. Same as the record.
- **Rows that agree with no note:** U154, U155, U157, U160, U162, U165, U166, U168, U174, U176, K12, K13, K21, K23, K24-K33, K37. U167 and K13 agree once the wrong-file sites below are set aside.

### The starting list had wrong-file sites again (`obj4_qpop.py`, same defect as rows 1-36)
On 14 of the 35 rows the handed list sent the reader to the wrong file, every time by a bare line after the prose changed file:
- U167: `:4583`, `:4706`, `:4722`, `:5714`, `:5752` went to `active-portfolio-manager.ts` (879 lines); they belong to `active-execution-engine.ts`.
- K4: `:50`, `:147`, `:148-150` went to `b70-b62-relabel-runner.ts`; they belong to the replay `.mjs` above.
- K13: `:4539`, `:4543-4547` went to `server/index.ts`; they belong to `kraken-websocket-adapter.ts`.
- K24-K33 (10 rows): the script's `:56` and `:60-63` went to `universe-loader.ts`; they belong to `server/scripts/perpfeed-monthly-recompute.ts`.
- K34: `:225` went to `routes.ts`; it belongs to `portfolio-anchor-service.ts`.

Reader 2 derived the right catch on every one except K4's leg (4), which OLD closed above. **No record catch was lost.** Reader 2's "not intercepting" count (168) includes these and the call lines, so it is not a count of disagreements.

### Rows 37-71 tally
- Rows: 35.
- Disagreements: 8, all (iii): U143, U144, U145, U146, K1, K34, K35, K36. All re-derived, all resolved for the reader. **Five move a verdict class:** U143 PARTIAL -> NOT ABSORBED; K1 ABSORBED -> UNREACHED-ASSERTED; K34 PARTIAL -> ABSORBED; K35 and K36 PARTIAL -> UNREACHED-ASSERTED.
- Record omissions: 1 (U146, verdict-runner `:413`). No verdict change.
- Excluded: 0.
- Direction of the class moves: toward absorption 1 (K34), away 4 (U143, K1, K35, K36). The other four disagreements and the omission change no class.

## Q-C pass totals (rows 1-71)
- Disagreements: 10 (2 in rows 1-36, 8 in rows 37-71). All resolved for the reader at the pin.
- Record omissions: 3 (U124, U41/U42 set ORD, U146).
- Verdict-class moves: 5, all in rows 37-71: toward 1, away 4. The bias Langston named (moves away from ABSORBED) holds on this question too, 4 to 1.
- Instrument defect: the handed list was wrong-file on 28 of 71 rows (14 + 14). The extension leg recovered every catch, and OLD closed the one leg it did not (K4 (4)).

## Finding outside the Q-C rows
**The xStock bar-availability verdict runner can never clear an older window's runner-failure rows.** Its clear passes plain-English evidence that the alert service's evidence check refuses (re-derived above, with controls). The refusal is caught and logged at `:413`, and the run goes on. So any older-window failure row stays open until someone resolves it by hand. The unit test (`server/tests/unit/b-xstock-bar-availability-verdict-runner.test.ts:376-384`) replaces the clear with a stub, so it never meets the real check. History: the evidence check landed first (`c24599cfa`, 2026-07-10, B-GOV-INTEGRITY-1) and the clear came later (`38af683a6`, 2026-11-20, B-XSTOCK-BAR-AVAILABILITY R7c). So the clear was written against a check that already existed. **Status: CONFIRMED on mechanism, latent in effect (Langston `1586358628691222639` item 2, re-derived by him, not reported).** He ran the validator on the `:410-411` string with five windows (FAIL on all five; controls pass) and read the live staging queue (6,592 rows, 2026-05-17 to 2026-12-26): no row under the failure-key prefix in any state, and none ever acted on by actor `xstock-bar-verdict-runner`. Positive control: the runner's own verdict rows `ba8b42e2` and `ef6190ce` are in the file. So nothing is stranded today; the first superseded runner failure would leave a row only a hand-resolve can clear, and CI cannot catch it because the test stubs the clear. Rule-24 outcome (1), unexercised.
DISPOSITION: folded into B-XSTOCK-BAR-AVAILABILITY (sprint row 2, CC-C), its own R7c code at `38af683a6`; no new slot (Langston, same message). The fix shape is his note there. ANALYST Claude told directly (`1586357848882020383`).
REVIEWER: none spawned; Langston re-derived · mechanism and live-queue reach · confirmed · re-derived y.

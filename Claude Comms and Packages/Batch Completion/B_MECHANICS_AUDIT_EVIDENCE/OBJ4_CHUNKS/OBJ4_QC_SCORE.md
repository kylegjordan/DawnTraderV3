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
*(Scored when reader 2 lands.)*

# OBJ-4 Q-L scoring: caller completeness, readers 1 and 2 against the settled record

Pre-registration: `OBJ4_PREREG_AND_REACH.md` §6 (Q-L): every non-test caller reference the compiler walk returns that no reader cites is classed N / C / S / D / X, and OLD re-reads every D and X at the pin. Reader brief: `OBJ4_QL_BRIEF.md` (bcb382ab7, committed before reader 1 started; `a330f1b7d` was its local hash before the rebase). Readers: `OBJ4_QL_READER_1.md` (references 1-123), `OBJ4_QL_READER_2.md` (124-245). Pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded, clean checkout.

## Totals
| reader | N | C | S | D | X | TEST | NO-SITE-THERE | total |
|---|---|---|---|---|---|---|---|---|
| 1 (1-123) | 25 | 61 | 23 | 0 | 14 | 0 | 0 | 123 |
| 2 (124-245) | 14 | 38 | 4 | 0 | 66 | 0 | 0 | 122 |
| **both** | **39** | **99** | **27** | **0** | **80** | **0** | **0** | **245** |

Compare T4, classed earlier by the same rule: N 79, C 290, S 26, D 0, X 1 of 396.

## The 80 X: all one row, U41, and all absorbed
Every X is a caller of U41's throw (`server/exchanges/kraken/kraken.ts:102`, `checkMaintenanceMode`, reached through the public wrappers at `:179` and `:199`). U41's settled row in T2 is ABSORBED and names its paths only by kind ("in-app, route, boot, script"); the paths live in the chunk's reader file, which the brief did not let the Q-L readers open, so both readers marked every U41 X AMBIGUOUS. The walk diff (`walks/walkdiff_T2.txt`) had already established that no reader file cites these lines.

**Re-derived at the pin, every one.** The instrument is committed: `OBJ4_QL_X_CHECK.py` (predicate and "cannot see" in its header), output `OBJ4_QL_X_CHECK_OUT.txt`, run at pin 8c8b46bf6 (added 2026-12-26 on Langston 1586379978906402951 condition 1). Its result: 80 X rows, all U41; 119 cited catches; rows PASS 69, FLAG 6 (85, 90, 93, 204, 217, 218), NOCITE 5 (167, 175, 176, 177, 187). Every FLAG and NOCITE is disposed by hand below. Script files on the X paths: 5; one carries a `process.exit` token, `diagnostic-11.4G-2.ts:269` `process.exit(0)`, reached after the row-161 catch at `:64` returns null, so exit 0 and the leg absorbs. *Record of the first run:* an unsaved inline version of the same check flagged 21 rows, most because a bare `routes.ts` resolved to the wrong file; the committed version resolves an ambiguous name to its `server/` copy, which leaves one such case (row 93, `cache.ts:2510`, really `routes.ts:2510`). The hand reads below were done on the 21 and cover the 6. The flags were of two kinds:
- Most were the script attributing a `routes.ts` line to the file named just before it. The route catches all exist and none rethrows: `routes.ts:870`, `:2510`, `:4650`, `:6626`, `:6651`, `:6698`, `:10939`, `:11015`, `:13276`, `:18005`, `:20651`, `:18133`; also `fx5-scanner.ts:623`, `:1806`, `active-engine-service.ts:936-937` (a `.catch` on the un-awaited call).
- The rest were catches the script saw as rethrowing; each has an outer catch on the path that does not: `asset-capabilities.ts:151` -> route `:18133` (HTTP 500) or the `.catch` at `:234`; `kraken-mirror-balance.ts:79` (wraps) -> `routes.ts:10939` / `:11015` (502), `friction-divergence-evaluator.ts:117` and `:198`; `trading-engine.ts:572` (the reader says it rethrows after cancelling) -> `:290` (logs); `active-execution-engine.ts:2561`'s inner `throw err` (non-connection errors) -> the outer catch in `monitoringCycle`, then the interval callback's own catch (`:2196-2201`); `vts-runner.ts:6513` was a false flag (the word sits in a comment; the catch logs and the interval continues).
- The 5 rows citing no catch line (167, 175, 176, 177, 187) defer to sibling rows: `ohlc-cache.ts:91` and `:103` to rows 168-186, each with its own catch; 175-177 end at the `.catch` on `replayAndPersist(...)` (`vts-service.ts:1168`, catch `:1194`).
- Reader 1's 14 (rows 80-97) were read line by line: tries and catches at `reb-2-14-historical-test.ts:216/:227` (returns), `routes.ts:3458/:3475`, the three scripts (`audit_friction_balance.ts:62/:87`, `audit_symbol_normalization.ts:76/:80`, `diagnostic-11.4G.ts:85/:91`, each caught inside the script), `unified-filter-gateway.ts:140/:183`, `routes.ts:14526` (500), `fx5-scanner.ts:655/:1806` (returns null).

**Result: 80 of 80 end caught** (logged, a fallback, or an HTTP 500 or 502). U41 stays ABSORBED. These are 80 absorbed legs the record names only by kind; an absorbed leg added to an ABSORBED row changes nothing. A note is added on the U41 row in T2.

## Spot-check of the other classes (T4 checked five)
Re-read at the pin, all agree: #147 N (`engine-rest-fallback.ts:49`, an interface member type); #236 N (`vts-runner.ts:4934`, a type position); #17 N (`scripts/b-new-34b-prewarm-snapshot.ts:439`, the function selected as a value from a dynamic import); #60 N (`feed-integrity-auto-check.ts:383`, a registration call for another job); #228 S (`active-engine-service.ts:867`, the manager built at `:864` with `mode = 'paper'` from `:778`).

## Readers' "cannot see" (quoted in substance)
Both: the U41 paths in the chunk reader file were not openable, which is a limit of this brief, not of the code. Dynamic dispatch through stored dependencies, `any` receivers, and callbacks registered elsewhere were followed by name only.

## Q-L pass result
- D: 0. X: 80, all U41, all absorbed. **Verdict-class moves: 0.** Record omissions: 80 absorbed legs on one ABSORBED row (no verdict change).
- The record count after the Q-L pass is unchanged: ABSORBED 39 · PARTIAL 16 · NOT ABSORBED 31 · UNREACHED-ASSERTED 60.
- Instrument limit, stated (prereg §6, Langston's condition (b)): Q-L sees only uncited walker references; it cannot see an intervening try/catch on a path the record already cites. Only the Q-C extension leg covers that class.

REVIEWER: readers 1 and 2, object handed (settled record + input) · caller coverage per reference · 245 classed, D 0, X 80 · re-derived y (every X, plus 5 of the other classes).

# OBJ-2 class A — chunk Q12 settled (method r4 + amendments 1 and 2)

Pin `8c8b46bf6`. Inputs `inputs/Q12.tsv` (17 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q12_READER_B.md`; diff `python OBJ2_DIFF.py Q12`. Live-key legs from `OBJ2_DEPLOY_GAP.tsv` (deployed `bf656884c`, read 2026-12-26T16:09:38Z): 13 READABLE, 2 STAMPED (A212, A213), 1 UNREADABLE (A211, an agreement, so no tally effect), 1 ZERO-UNSEEDED (A203: hand-checked below). Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 10 (A197-A199, A206-A211, A213) |
| AGREE on class, marker differs (not tallied) | 3 (A200, A201, A203) |
| DISAGREE, settled for A | **2** (A204, A205) |
| DISAGREE, settled for B | **2** (A202, A212) |

**Running total (Q01-Q12, amendment 2 basis):** 5 for A : 92 for B, 1 neither, over 98 scored disagreements; 2 unreadable live-key legs excluded (A083, A085). Stop rule not triggered.

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A202 | A-CONFIRMED ("recomputes the membership; no literal supplied") | RECLASS-C logged | **RECLASS-C logged (for B)** | `universe-loader.ts:714-717`: an absent membership row triggers `recomputeCryptoPerpUniverse` and the freshly computed set is used and persisted, logged once. Nothing refuses and the archiver starts on the recomputed set, so it is not fail-closed; it is the documented first-start path (`:709-710`). Intent note for the write-up: by design, not a defect. |
| A204 | NOT-FAIL-CLOSED | RECLASS-C logged (flagged as a judgement call) | **NOT-FAIL-CLOSED (for A)** | `universe-loader.ts:727-734`: either classified set absent leaves both registries INCOMPLETE, logged (`console.warn`, "refuse path unarmed"). The refuse guard at `shared/asset-classes.ts:727-735` (UNCLASSIFIED throw) arms only when both registries are complete, so an unknown symbol is not refused. The shape fallback at `:739-740` is the resolver's pre-batch behaviour, not a value substituted for the classified set; the failure is the skipped guard. Even taking both readings as applicable, the least safe is NFC (brief: least safe first). |
| A205 | NOT-FAIL-CLOSED | RECLASS-C logged (same call) | **NOT-FAIL-CLOSED (for A)** | same branch and guard as A204 (equity set, `:728`). |
| A212 | A-CONFIRMED ("the DB read throws") | RECLASS-C logged | **RECLASS-C (for B)** | `signal-orchestrator.ts:432-434` reads the setting only when the constructor is given no interval; both production constructions pass the literal `30000` (`active-portfolio-manager.ts:229`, `trading-engine.ts:60`). So the read never runs and a missing row changes nothing: 30000 is used. Lead stopped at the expression. Marker not tallied. |

## Marker-only rows (class agrees)
A200, A201 (ticker snapshot interval, `:692-694` falls to the global row then `1000`), A203 (suspended set, `:719` `?? []`): reader A silent, reader B logged on a line that prints the resolved value without saying it was substituted. Recorded; not tallied. **A203 live-key leg (ZERO-UNSEEDED):** reader B names a writer, the hand-run `server/scripts/perpfeed-daily-probe.ts` (key at `:29`); zero rows is therefore an ordinary state (nothing suspended), not a missing seed. NOT RE-READ.

## Spot-check (amendment 1)
A199 (agreement, RECLASS-C silent): `:673` `?? []` feeds only the ADD/DROP diff log; the persisted membership does not depend on it. Holds.

## For the write-up
- **A212, DB-governed setting shadowed by a coded literal:** `signal_orchestrator.evaluation_interval_ms` has a live row but no production path reads it; both callers hard-code 30000 (one of them is the legacy `TradingEngine`, `#578`). Candidate for the coefficient sweep; no change proposed here.

## Losing readings, verbatim
| A204 | RECLASS-C | absent | absent=C; throw=A; wildcard=n/a | await | logged: console.warn UL:733 (stderr) | - | - | Site UL:727 `const classifiedCrypto = await getConstant<...>(..., PERP_CLASSIFIED_CRYPTO_KEY, WILDCARD_KEY);`, UL:729 `if (Array.isArray(classifiedCrypto) && Array.isArray(classifiedEquity)) {` register, else UL:733 "registries stay INCOMPLETE (refuse path unarmed)". The completeness flag stays at its coded `false` (`shared/asset-classes.ts:254`), and `resolveAssetClass` then takes the shape fallback instead of refusing (`shared/asset-classes.ts:727` `if (isXstockPerpRegistryComplete() && isCryptoPerpRegistryComplete())`, else `XSTOCK_PERP_RAW.test` / `return ASSET_CLASSES.CRYPTO_PERP;`). Judgement call: could also be read as NOT-FAIL-CLOSED (guard left unarmed); classed C because a coded fallback classification decides in its place. In the birth path UL:652-656 has already registered complete and written the row, so absent matters on a restart. throw: registration does not happen, archiver not started (`passive-archive-bootstrap.ts:308-310`). |
| A205 | RECLASS-C | absent | absent=C; throw=A; wildcard=n/a | await | logged: console.warn UL:733 (stderr) | - | - | Site UL:728 `const classifiedEquity = await getConstant<string[]>(..., PERP_CLASSIFIED_EQUITY_KEY, WILDCARD_KEY);`. Same branch UL:729-733 and same resolver fallback as A204 (one absent row leaves BOTH registries unregistered here). Same judgement call. throw as A204. |
| A202 | A-CONFIRMED | `services/passive-archive/universe-loader.ts:714` `let members = await getConstant<string[]>(PERP_UNIVERSE_MODULE, PERP_MEMBERS_KEY, WILDCARD_KEY);` ; `services/passive-archive/universe-loader.ts:716` `console.log('[perpfeed][universe] no persisted membership — performing birth recompute');` | recomputes the membership; no literal supplied | REACHED: services/passive-archive/crypto-perp-archiver.ts:30 |
| A212 | A-CONFIRMED | `services/signal-orchestrator.ts:433` `getCachedNumberRequired('signal_orchestrator', 'evaluation_interval_ms',` ; `services/module-constants-service.ts:498` `throw new Error(` | || is a constructor override ahead of the DB read; the DB read throws | REACHED: services/active-portfolio-manager.ts:227 .. index.ts:620 |

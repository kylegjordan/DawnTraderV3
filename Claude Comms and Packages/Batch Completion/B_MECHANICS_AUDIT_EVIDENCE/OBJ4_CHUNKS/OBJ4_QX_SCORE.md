# OBJ-4 Q-X scoring: exit legs, readers 1 and 2 against the settled record

Pre-registration: `OBJ4_PREREG_AND_REACH.md` §6. Reader brief: `OBJ4_QX_BRIEF.md` (d25be7c70). Readers: `OBJ4_QX_READER_1.md` (rows 1-28, U38-K18), `OBJ4_QX_READER_2.md` (rows 29-56, K19-K50).
Every disagreement is re-derived by OLD at pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded (clean checkout). Scoring rules (i)-(iv) and the direction convention are the same as in `OBJ4_QC_SCORE.md`.

## Before the readers: the T8 guard pass (Langston `1586358628691222639` item 1)
T8 settled before the guard-unreachable field and had not had it applied. It was applied on 2026-12-26 to T8's 12 rows that assert the throw can fire, before reader 2 (which holds every T8 row) started. One row moved: **K50 NOT ABSORBED -> UNREACHED-ASSERTED / guard-unreachable (call-graph-today)**. K38-K48 stay NOT ABSORBED, because their guarded values are read from the database. Record and searches: the T8 guard-pass note in `OBJ4_T8_SETTLED.md`. Counts after it: ABSORBED 39 · PARTIAL 18 · NOT ABSORBED 32 · UNREACHED-ASSERTED 57 (146).

**Deviation from Langston's wording, stated:** he asked for any move to be named in the Q-X brief. It is named here and in T8 instead, not in the brief. The brief was registered and committed (d25be7c70) before the guard pass, reader 1 was already running on it, and the brief asks reader 2, claim-only, whether the guard can fire on each leg (`GUARD-FALSE`). Naming K50's move there would hand reader 2 the answer for that row and spoil the one independent cross-check the T8 pass has.

## Langston's rider: the evidence argument at every automatic clearing call, by running the check
Langston `1586358628691222639` item 3: check each non-CLI `resolveAlert` / `resolveAlertsBy*` call's evidence argument by running the validator, not by eye.

**Population.** Every non-test call that clears alerts with a fixed transport word. Search 1: `git grep -nE "\b(resolveAlert|resolveAlertsByDedupeKey|resolveAlertsByDedupePrefix|resolveReceivedWatchdogAlert)\("` over `server shared scripts`, tests excluded. Search 1 cannot see calls made through an injected helper (`deps.resolveByKey`, `deps.resolveAlert`, `this.deps.resolveByKey`, `tryResolve`), so search 2 keys on the transport argument every clear must pass: `git grep -nE "'(engine|timer-script|cli|operator-cli)'\s*[,)]"` over the same folders. Search 2 found five more call sites (cron-occurrence-runner `:1122`, recorder-connection `:606`, `:626`, `:676`, venue-quiet `:297`). Positive control: both searches return the known verdict-runner calls `:604-605` and `:616`. **Cannot see:** a call whose transport is passed in a variable; the CLI paths (`scripts/system-alerts.ts:335`, `:365`, operator-typed evidence) and the heartbeat's CLI call (`scripts/governance-checker/heartbeat-check.mjs:207-210`, which substitutes a sentinel through `resolveEvidenceOrSentinel`), which are out of the rider's scope.

**Instrument.** `OBJ4_QX_EVIDENCE_CENSUS.mjs`: the four rules and the two sentinels copied verbatim from `server/services/system-alerts.ts:169-172` and `:192-204` at the pin, run under node on each site's evidence string. Dynamic parts are filled with the value's real form, each read at the pin: run and row ids are uuids (`b75-retention-sweep.ts:136`, `b-cron-missed-catchup-harness.ts:91`, `crypto_universe_refresh_runs.id` uuid `shared/schema.ts:116`, `scheduled_job_occurrences.id` uuid in `drizzle/migrations/2026-11-12-b-cron-missed-catchup.sql:9`, `moved-day-check.ts:84`); position and trade ids are `gen_random_uuid()` defaults (`shared/schema.ts:1341`, `:2128`); the venue-quiet `members` map is keyed by position id (`venue-quiet-alerting.ts:352`); `build.sha` must match `/^[0-9a-f]{40}$/` (`cost-environment-writer.ts:214`, `:224`). Controls: bare English FAIL, an ISO time alone FAIL, `server/foo.ts:42` PASS.

**Result: 32 evidence strings across 26 call sites. 31 pass; 1 fails: the verdict runner's older-window clear, `b-xstock-bar-availability-verdict-runner.ts:410-411`** (the finding already confirmed by Langston and folded into B-XSTOCK-BAR-AVAILABILITY). So U146 is one instance and the class has no other member among the automatic clears. Several sites pass only because of an id or an issue number inside English text (for example `#1220` at `kraken-websocket-adapter.ts:4512`); the check is a substring test, so that is passing by its design, not by luck.
Limit, stated: a dynamic id whose real value is not a uuid (for example a position row inserted with a hand-made id) would change that site's result; the defaults say uuid, and no non-uuid insert was looked for.

## Rows 1-28 (reader 1)

### (i) Disagreements on disposition
| id | exit leg | record | reader | re-derived at the pin | effect |
|---|---|---|---|---|---|
| K4 | every leg (module load at server and script start; the `await import` script leg) | PARTIAL: legs (1), (2), (4) unabsorbed | GUARD-FALSE on every leg | The throw (`server/config/canonical-regime-strategy-map.ts:461`) fires only when a strategy key handed to `findStrategyDefinition` (`:456`) is missing from the base map. Its only caller is `:478`, which maps the adds from the module constant `ASSET_CLASS_OVERRIDES` (`:415-444`, not exported, read only at `:452` and `:470`). The only add is `xstock_spot` `TREND_FRIENDLY_STABLE: ['orb']` (`:441`; crypto's adds are empty, `:426`), and `orb` is in the base map at `:335` and `:372`. **Reader correct.** | **PARTIAL -> UNREACHED-ASSERTED, guard-unreachable (call-graph-today).** An edit to the constant reaches the throw with no compile error, so it is call-graph-today, not type-impossible. |
| K12 | every leg (two module loads, two script legs) | PARTIAL: four legs unabsorbed | GUARD-FALSE on every leg | `server/db.ts:81-84`: `POOL_STATEMENT_TIMEOUT_MS = 25_000`, `POOL_QUERY_TIMEOUT_MS = 30_000`, then `if (!(POOL_STATEMENT_TIMEOUT_MS < POOL_QUERY_TIMEOUT_MS)) throw`. Both are module constants, so the guard is false at every load. **Reader correct.** | **PARTIAL -> UNREACHED-ASSERTED, guard-unreachable (call-graph-today).** |

### (iii) The record names a leg the reader says is not reached
| id | leg | re-derived at the pin | effect |
|---|---|---|---|
| K11 | (1) server boot | `server/index.ts:2` imports `./db-tls-boot-gate.js` first. On an unset `DATABASE_URL` the gate's check throws `url_missing` (`server/db-tls-boot-check.ts:77-78`); that file imports only `node:net` and `node:module`, so it throws before `db.ts` is evaluated. **Reader correct:** this throw is not reached on the boot leg; the process still exits, from the gate. | None. The script legs keep it NOT ABSORBED. Note added on the K11 row in T6. |
| U144 | `resolveReceivedWatchdogAlert :661` | `server/services/system-alerts.ts:660-661` passes the literal `staging-liveness-watchdog`, which is in the actor table. Q-C already removed this leg from the unabsorbed set; the reader reaches the same answer independently. | None (already recorded by Q-C). |
| U145 | verdict runner `:616 <- :506` | `VERDICT_RUNNER_ACTOR = 'xstock-bar-verdict-runner'` (runner `:100`), never the watchdog actor the guard at `system-alerts.ts:627` tests. Q-C already removed this leg; the reader agrees. | None (already recorded by Q-C). |

### Agreements (no change)
- NOT ABSORBED, every exit leg confirmed: U38, U61, U147, U159, U163, U164, U170, K2, K3, K6, K7, K8, K9, K10, K18.
- PARTIAL: U144, U145, U168 (after the notes above).
- ABSORBED or intercepted: U54, U90, U127.
- UNREACHED-ASSERTED: U150, U169, K1 (latent absorber `scripts/b-new-34b-prewarm-snapshot.ts:495`).
- U143: the reader's reading matches the Q-C correction (in-process legs guard false; the CLI is reachable). The reader cites the CLI at `:211` (cmdAdd) and `:222`, where the record says `:195`. The reader did not follow `server/index.ts:113` for module-load `addAlert`, but that leg is guard false: the cron runner passes the literal `category: 'breakage'` (`cron-occurrence-runner.ts:1202-1206`), which is in `ALERT_CATEGORIES` (`system-alerts.ts:70`).

### Reader 1 "cannot see" lines (quoted in substance)
The non-zero status on a module-load error is Node behavior, not a code line. Transitive script importers were not walked. U143's in-app `addAlert` sites were not walked one by one. Parents' handling of a non-zero child exit. U150's runtime catches. The K6-K8 `vts-service` try. K11's unhandled rejection is the Node default.

### Rows 1-28 tally
- Rows: 28.
- Disagreements: 5 (2 (i): K4, K12; 3 (iii): K11, U144, U145). All re-derived, all resolved for the reader. **Two move a verdict class:** K4 and K12 PARTIAL -> UNREACHED-ASSERTED.
- Record omissions: 0. Excluded: 0.
- Direction of the class moves: toward absorption 0, away 2.

## Rows 29-56 (reader 2)

### (i) Disagreements on disposition
| id | exit leg | record | reader | re-derived at the pin | effect |
|---|---|---|---|---|---|
| K22 | boot, via `level-build-config.ts:48` | NOT ABSORBED: the catch `:61-65` rethrows wrapped, then boot exit | INTERCEPTED at `:60` (wrap and rethrow; the new error still ends boot with exit 1), and GUARD-FALSE | The wrap: `catch (err) { throw new Error(\`[8c][warmup] ... (${message})\`) }` at `level-build-config.ts:61-65`. Both readings exit the process; the reader's INTERCEPTED is its convention for a wrapping catch, not an absorption. The guard: `getCachedModuleRowsForAssetClass` throws only on `!cached` (`module-constants-service.ts:393-394`). `LEVEL_BASIS_MODULE = 'level_basis'` (`level-build-config.ts:21`) is in `PREFETCH_MODULES` (`b72-warmup.ts:192`), prefetched at `:224-225` with a zero-row refusal at `:229-231`; `prefetchModule` sets the entry (`module-constants-service.ts:373-378`); the only non-test call is `b72-warmup.ts:433`, later in the same function. `clearModuleConstantsCache` (`:305`) has no non-test caller. **Reader correct on the guard.** | **NOT ABSORBED -> UNREACHED-ASSERTED, guard-unreachable (call-graph-today).** Removing `level_basis` from the prefetch list reaches the throw with no compile error. |

### (iii) The reader says a leg the record names does not exist
| id | record leg | reader | re-derived at the pin | effect |
|---|---|---|---|---|
| K24-K33 | PERP-ARCH, absorbed at `server/startup/passive-archive-bootstrap.ts:308-310` | Names only the script leg; for K31-K33 says "No other non-test caller" of `recomputeCryptoPerpUniverse` | `universe-loader.ts:717`: `loadCryptoPerpUniverse` calls `recomputeCryptoPerpUniverse('perpfeed-birth-recompute')` when no membership is persisted. `loadCryptoPerpUniverse` is the archiver's `loadUniverse` (`crypto-perp-archiver.ts:30`), awaited with no try in `start()` (`kraken-futures-archiver.ts:243-244`), reached from `startCryptoPerpArchiver` (`crypto-perp-archiver.ts:37-38`), whose rejection the bootstrap catches and logs (`passive-archive-bootstrap.ts:308-310`). **Record correct.** The reader's caller grep stopped at the throwing helper's own caller and did not walk up to the recompute's second caller. | None. All ten stay PARTIAL (script leg exits 1; archiver leg absorbed). |

### Agreements (no change)
- K50: the reader marks the script leg GUARD-FALSE (`RUN_ID` is the non-empty template at `paper-reset-3000.ts:80`; only non-test caller `:294`). This matches the T8 guard pass above, which reader 2 was not told about.
- K35, K36: GUARD-FALSE on the script and boot legs, matching the record's guard-unreachable (call-graph-today).
- K34: the script leg GUARD-FALSE and the boot leg caught at `portfolio-initializer.ts:57`, matching the record's ABSORBED (Q-C). The reader adds that the boot leg is also guard false (`parsed > 0 && isFinite`, else return); no class change.
- NOT ABSORBED, boot exit through the shared boot path: K38-K48 (11 rows).
- NOT ABSORBED, module-load crash: K19, K20. The reader marks `autonomy-controller.ts:21` NOT-ON-PATH for K20 (dynamic import after boot); the record lists it as a second static importer. No class change.
- K27: the reader names the second caller `crypto-universe-refresh.ts:287` and its catch `:288`, as the record does.

### Reader 2 "cannot see" lines (quoted in substance)
K19, K20: the module-load result rests on Node behavior; the production build is one esbuild bundle whose evaluation order was not inspected; the import closure was built by grep and may carry a false edge from a multi-line type-only import. K22: assumes nothing calls `clearModuleConstantsCache` between the prefetch and the assert (OLD checked: no non-test caller). K24-K33: whether the cron line is installed on the host and whether anything reads the script's exit status. K27: the cron runner's handling of a refused run was not walked. K34-K36, K50: the script guard at `:354` depends on `process.argv[1]`; the route-side try for `routes.ts:11034` was found from indentation; `getKrakenMirrorBalance`'s range was not read.

### Rows 29-56 tally
- Rows: 28.
- Disagreements: 2 (1 (i): K22, resolved for the reader; 1 (iii) set: K24-K33, resolved for the record).
- **One verdict-class move:** K22 NOT ABSORBED -> UNREACHED-ASSERTED.
- Record omissions: 0. Excluded: 0.
- Direction of the class moves: toward absorption 0, away 1.

## Q-X pass totals (rows 1-56)
- Disagreements: 7 (5 in rows 1-28, 2 in rows 29-56). Six resolved for the reader, one (K24-K33) for the record.
- Record omissions: 0.
- **Verdict-class moves: 3 (K4, K12, K22), all away from absorption, all into guard-unreachable (call-graph-today).** Counts after: ABSORBED 39 · PARTIAL 16 · NOT ABSORBED 31 · UNREACHED-ASSERTED 60 (call-graph-today 27). Re-run in `OBJ4_NORMALISED.md`.
- **The pattern behind all three moves:** T6 and T7 settled before Langston's guard-unreachable field (13:39Z, 2026-12-23), and the field was applied to their rows only as the Q-C pass touched them. K4, K12 and K22 are rows Q-C did not move. This is the same gap the T7 and T8 guard passes closed. Reach (corrected 2026-12-26 after Langston 1586379978906402951; instrument `OBJ4_QREACH.py`, output `OBJ4_QREACH_OUT.txt`). **Object:** the 146 records in `OBJ4_NORMALISED.json` after this pass. **Population:** the 86 whose class is not UNREACHED-ASSERTED. **Read by a Q reader:** the id is the first cell of a table row in a Q-C or Q-X reader file (a range such as K24-K33 expanded; a prose mention does not count). **Result: 85 of 86.** The one not read is U62 (T3, NOT ABSORBED), which has a row in the T1-T3 guard pass (`OBJ4_T13_GUARDPASS.md:107`, agrees with the record). U146 and U157 are read: rows at `OBJ4_QC_READER_2.md:10` and `:13`, scored in `OBJ4_QC_SCORE.md`. Control: the same test over the UNREACHED-ASSERTED rows finds 19, including K4, K12 and K22. *Superseded figure, kept as the record:* this line first said "of the 89 rows ... 88 were read"; 89 was the count before K4, K12 and K22 moved (146 - 57), not after (146 - 60 = 86). Not established: that a reader who read a row asked the guard question of every leg; a Q-C reader was asked about catches.
- The T8 guard pass was cross-checked blind: reader 2 reached K50 GUARD-FALSE without being told.

REVIEWER: claim-only readers 1 and 2 (`OBJ4_QX_BRIEF.md`) · which exit legs each throw reaches and how each ends · 7 disagreements, 3 class moves · re-derived y (every disagreement, at the pin).

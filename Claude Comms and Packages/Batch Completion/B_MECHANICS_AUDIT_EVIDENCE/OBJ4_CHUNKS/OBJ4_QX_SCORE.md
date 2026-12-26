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
*(Scored when reader 1 lands.)*

## Rows 29-56 (reader 2)
*(Scored when reader 2 lands.)*

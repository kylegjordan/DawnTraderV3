# OBJ-4 CONTRACT + CLEARED throws, chunk T3, SETTLED

Code: pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded. Readers: A (`OBJ4_T3_READER_A.md`) and B blind from the site (`OBJ4_T3_READER_B.md`, its own diff appended), both on brief r3. For every row the paths and evidence are reader A's row, which B matched; B's path-detail notes are in its diff table.

**No disagreement on any row** (kind, verdict and absorber kinds all agree). B's path notes change no row: U52/U53 `command-router.ts:213` is an unreached route (the `commandRouter` instance is dead, Langston re-derived 2026-12-23); U70 the operation queue retries a failed job once before AES:1110 (so the throw can fire twice, still absorbed); U83 AES:786 is a session check, the manager constructions are :864, :948, :1715.

| id | site | kind | settled verdict | absorber kinds / note | readers | losing reading (verbatim) |
|---|---|---|---|---|---|---|
| U50 | exchanges/kraken/kraken.ts:490 | CONTRACT: fail-closed, no data to serve | No reference to `getOpenOrders` outside its definition and log strings: `git grep -nw` over server, shared, scripts, client, comms-infra, package.json, configs, Dockerfile, .github; whole-tree `git grep -l` adds only text files under attached_assets, audit, diagnostics | UNREACHED-ASSERTED / no-catch | AGREE |  |
| U51 | exchanges/kraken/kraken.ts:521 | CONTRACT: fail-closed | No reference to `getClosedOrders` outside its definition and log strings (same search as U50) | UNREACHED-ASSERTED / no-catch | AGREE |  |
| U52 | exchanges/kraken/kraken.ts:551 | CONTRACT: unsupported value refused | ADDORDER-PATHS A1 to A4 reached; A5 unreached | **UNREACHED-ASSERTED / guard-unreachable (call-graph-today): `leverage` absent: no call site sets it (`venue-validate.ts:148` via `active-execution-engine.ts:8201`; `trading-engine.ts:327`, `:542`, `:554`, `:633`). 0-1 hops** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | AGREE |  |
| U53 | exchanges/kraken/kraken.ts:556 | CONTRACT: unsupported value refused | ADDORDER-PATHS A1 to A4 reached; A5 unreached | **UNREACHED-ASSERTED / guard-unreachable (call-graph-today): `oflags` absent: no call site sets it (same five calls as U52). 0-1 hops** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | AGREE |  |
| U54 | exchanges/kraken/obj5-reconnect-host.ts:31 | CONTRACT: input shape validation | `HOST:94` (sync) inside `poll`: inner try/finally `HOST:87-97` -> catch `HOST:105`: `recorder.localAction('host_grant_or_ack_failure')` if `handled` set or code is not ENOENT (our Error has no code); this seals an active recording as `incomplete`, and does nothing if none is active (`obj5-reconnect-recorder.ts:148-150, 179-182`); no rethrow. Entry: `void poll` in `setInterval` `HOST:117`, started by `start()` at `ADP:4734` (module load), with `createObj5HostRecorder()` at `ADP:4732`; adapter imported statically at `routes.ts:73`. Host wired only on linux with `DT_PFC_OBJ5_RECONNECT_RECORDER=1` (`HOST:54`) | ABSORBED | AGREE |  |
| U55 | exchanges/kraken/obj5-reconnect-host.ts:39 | CONTRACT: fail-closed check | All through `verifyPaths` (`HOST:69-73`, awaited): (1) `HOST:75` `void …then().catch(() => {})`: silent (recorder output callback). (2) `HOST:84` awaited in `poll` -> catch `HOST:105` (as U54). (3) `HOST:116` `void …then().then().catch(() => {})` at `HOST:117`: silent; `boot.json` is not written and the poll interval is never set | ABSORBED | AGREE |  |
| U56 | exchanges/kraken/obj5-reconnect-host.ts:90 | CONTRACT: fail-closed check | finally `HOST:95` closes the file -> catch `HOST:105` (as U54). Entry: timer `HOST:117` | ABSORBED | AGREE |  |
| U57 | exchanges/kraken/obj5-reconnect-host.ts:93 | CONTRACT: invariant broken | same as U56 | ABSORBED | AGREE |  |
| U61 | routes.ts:132 | CONTRACT: required env value absent | Runs at module load of `routes.ts`, imported statically at `index.ts:8` (bundled into `dist/index.js`; `ecosystem.config.cjs`, `Dockerfile:79`, `package.json` start). Also `startup/rate-limiter-reset.ts:2` (imported later, `index.ts:635`). No `uncaughtException` handler found; the `unhandledRejection` backstop is not a handler for a module-evaluation throw. PM2 `autorestart` restarts the process. A test imports it (`tests/unit/b-xstock-paper-reset-routes.test.ts:127`, not walked) | NOT ABSORBED | AGREE |  |
| U62 | routes.ts:141 | CONTRACT: required env value absent | same as U61 | NOT ABSORBED | AGREE |  |
| U63 | routes.ts:148 | CONTRACT: required value absent | (1) `routes.ts:978` in `POST /auth/login` (`routes.ts:946`) -> catch `routes.ts:995`: logs, HTTP 500 `Login failed`; `routes.ts:973-975` already returns 500 for a missing role before the call. (2) `routes.ts:1036` in `POST /auth/refresh` (`routes.ts:1021`) -> catch `routes.ts:1044`: HTTP 401, no log. The argument at 1036 is `{ id, username }` with no `role` property, so the guard is true on every execution that reaches that call | ABSORBED (Q-C note, `OBJ4_QC_SCORE.md`: leg (1) at `routes.ts:978` is guard-unreachable, because `:974` returns 500 on a missing role first; leg (2) absorbs at the catch `:1043`; class unchanged) | AGREE |  |
| U65 | routes.ts:4185 | CONTRACT: required DB value absent | callback -> `coalesce` returns `fn().finally(…)` (`services/cache.ts:73-85`) -> awaited `routes.ts:4170` -> route catch `routes.ts:4319`: logs, HTTP 500. A concurrent request on the same key awaits the same promise inside its own route try | ABSORBED | AGREE |  |
| U68 | routes.ts:8027 | CONTRACT: invariant broken | route catch `routes.ts:8070`: logs, HTTP 500 with the message | ABSORBED | AGREE |  |
| U69 | routes.ts:21680 | CONTRACT: required DB value absent | registered `routes.ts:1329` (`PUT /system/trading-pace`); no other caller -> catch `routes.ts:21732`: logs, HTTP 500. The `tradingPace` writes at `routes.ts:21664-21665` precede the throw | ABSORBED | AGREE |  |
| U70 | services/active-engine-service.ts:730 | CONTRACT: fail-closed refusal (message carries the caught write error's text) | only caller `AES:854` (awaited, inside the job closure) -> catch `AES:1073` rethrows -> queue or direct job -> catch `AES:1110` (START-PATHS S1): logs, returns `success:false`. Before the throw, `addAlert` is attempted (`AES:716-729`). A queued job is retried once before rejecting | ABSORBED | AGREE |  |
| U83 | services/active-portfolio-manager.ts:198 | CONTRACT: fail-closed check | START-PATHS S1 and S2 (`start()` is the holder itself). The constructors on those paths pass `'paper'` (`AES:786, 864, 948, 1715`); no live-mode construction found | **UNREACHED-ASSERTED / guard-unreachable (call-graph-today): `this.mode` = 'paper': set only in the constructor (`:91`), and all three constructions pass 'paper' (`active-engine-service.ts:864`, `:948` with `const mode = 'paper'` at `:778`; `:1715` literal). 1 hop** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | AGREE |  |
| U84 | services/active-portfolio-manager.ts:677 | CONTRACT: invariant broken | only caller on this class `routes.ts:12900` (awaited, `GET /active-engine/metrics`) -> route catch `routes.ts:12906`: logs, HTTP 500. `routes.ts:4931, 4961` call `PaperMetricsService.getPortfolioMetrics`, a different method | **UNREACHED-ASSERTED / guard-unreachable (call-graph-today): `startingCapital` > 0: it comes from `getStartingCapitalOrThrow` (`:671`), which returns the anchor balance only after checking it is > 0 (`:826-833`). 0 hops beyond that helper** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | AGREE |  |
| U85 | services/active-portfolio-manager.ts:838 | CONTRACT: invariant broken | only caller `APM:730` (`checkPortfolioHealth`) <- (1) `APM:186/194` awaited in `start()` -> START-PATHS S1, S2; (2) `routes.ts:12977` awaited (health route) -> route catch `routes.ts:12980`: logs, HTTP 500 | **UNREACHED-ASSERTED / guard-unreachable (call-graph-today): `startingCapital` > 0: sole call `:730`, value from the same helper at `:727`. 1 hop** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | AGREE |  |
| U86 | services/active-position-sizing.ts:353 | CONTRACT: value out of range | imported at `AEE:300` and never called there; no other reference to `validateActivePortfolioValue` (same `git grep -nw` search as U50) | UNREACHED-ASSERTED / no-catch | AGREE |  |

**Kind:** CONTRACT on all 19 by both readers.
**Counts:** ABSORBED 14 · NOT ABSORBED 2 (U61, U62: the `JWT_SECRET` and `JWT_REFRESH_SECRET` checks are top-level IIFEs in `routes.ts` (`:126-134`, `:135-142`, read by OLD at the pin), run when `index.ts:8` imports the module, so a missing secret stops the server at load; fail-closed by design, the message says "Server cannot start without it") · UNREACHED-ASSERTED 3, all `/ no-catch`: U50 `getOpenOrders` (KR:473), U51 `getClosedOrders` (KR:504), U86 `validateActivePortfolioValue` (`active-position-sizing.ts:343`, imported at AEE:300 and never called there).
**Counts after the guard pass (`OBJ4_T13_GUARDPASS.md`, 2026-12-23):** ABSORBED 9 · NOT ABSORBED 2 (U61, U62) · UNREACHED-ASSERTED 8: no-catch 3 (U50, U51, U86), guard-unreachable 5 (U52, U53, U83, U84, U85). Total 19. The line above is the count as settled before the 13:39Z `guard-unreachable` field, kept as the record of that reading. **Guard-unreachable split (Langston `1585399406155407371` item 1, 2026-12-23):** type-impossible 0; call-graph-today 5 (U52, U53, U83, U84, U85).
**Population for U50, U51, U86 (r3):** re-derived at the pin `8c8b46bf6` with exact commands and raw output in the last section below; that pinned read is the evidence. *(Dated note: the first search was `git grep -n` of each name at the `origin/migration/aws-supabase` head on 2026-12-23, over `server`, `shared`, `scripts`, `client`, `comms-infra`, `package.json`, `Dockerfile`, `.github` and `ecosystem*`, tests excluded. **The sha of that head was not recorded** (a branch name is not a ref, Langston 13:11Z, `1585283787355332609`; the origin reflog shows the head moving through many commits before this file's first commit `de3e5c096`), so that search cannot be reproduced and carries no weight. The pinned read is the evidence.)* Asserted absence, with the pinned search as its evidence; a computed method name would not show (reader A's cannot-see list).

**Compiler caller walk (supplied second, read after both readers):** `obj4_callwalk.mjs` at the pin over these 19 sites (`head 8c8b46bf6 program 1469 excluded 178`; sites 19, errors 0; stops: INSIDE TRY WITH CATCH 14, TEST FILE 5, SEEN 7, ANONYMOUS 7, NO REFERENCES 4, TOP LEVEL 1, INTERFACE MEMBER DECLARATION 1). This run predates the `count: 0` fix to `text_only_member_uses`. Diffed both ways:
- walk -> readers: 32 distinct non-test caller references, 27 cited by line in a reader file. The 5 uncited: `command-router.ts:128` (the dead instance, as above); `venue-validate.ts:110`, a type-position reference in the `addOrder` field of `VenueValidateRequest` (W5); `obj5-reconnect-host.ts:71/:72`, `verifyPaths` calls inside the chain the readers settled; `index.ts:566` `registerRoutes`, the registration above U69's handler, whose route catch the readers name. None changes a verdict.
- readers -> walk: **U84 is a live instance of the walk under-listing (W6 in `OBJ4_REWALK_RUN1.md`).** The walk reports NO REFERENCES for `ActivePortfolioManager.getPortfolioMetrics`; both readers find `routes.ts:12900`, `await manager.getPortfolioMetrics()` inside the try whose catch at `:12905-12907` logs and returns HTTP 500. OLD at the pin: `manager` comes from `getGlobalActiveEngineManager('paper')` (`routes.ts:12877`), declared `: any` at `active-engine-service.ts:344`, so the language service cannot resolve the call. The readers' verdict stands. Any `ActivePortfolioManager` method reached through that accessor is invisible to the walk; for U83 and U85 the readers' caller lists come from reading, and the walk can neither confirm nor contradict them there. Elsewhere the walk stops short where the readers continued: the four ANONYMOUS site functions (U61, U62 IIFEs; U65 `coalesce` callback; U68 `apiRouter.get` handler) and the SEEN repeats.

## Unreached exclusions and absences: the per-function basis, exact commands and raw output (Langston 12:23Z, applied to T3 before its review)

Run by OLD on 2026-12-23 in the checkout pinned at 8c8b46bf6 (the population line above ran the same search at `origin/migration/aws-supabase`). Paths under `server/`.

| claim | function | basis at the pin (tests excluded) |
|---|---|---|
| U50 unreached | `getOpenOrders` (`exchanges/kraken/kraken.ts:473`) | declaration and its own log lines (`:480`, `:487`, `:493`) only |
| U51 unreached | `getClosedOrders` (`:504`) | declaration and its own log lines (`:511`, `:518`, `:524`) only |
| U86 unreached | `validateActivePortfolioValue` (`services/active-position-sizing.ts:343`) | declaration and the import at `services/active-execution-engine.ts:300`, which no line of that file calls |
| U52/U53 path A5 unreached | `CommandRouter` methods reaching `addOrder` via `handleAction` (`services/command-router.ts:150`) | `handleAction` is called only at `:128` in `executeCommand` (`:124`), which is called only at `:83` and `:121` inside the same class. The class's only instance is `const commandRouter = new CommandRouter(...)` at `routes.ts:117`, and `commandRouter` has no other reference, so no method of it is ever called (the file's own comments `:290`, `:420` call it dead code). A5's other branch is `TE:703` in `checkTradeExitConditions` <- `monitorActiveTrades` (`services/trading-engine.ts:677`), which has no caller |

Positive control, same instrument: `getTicker` returns 35 non-test lines. A computed or string-keyed method name would not show (reader A's cannot-see list).

```
$ git grep -n -w getOpenOrders -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/exchanges/kraken/kraken.ts:473:  async getOpenOrders(userId: string = 'default', bypassCache: boolean = false): Promise<any> {
server/exchanges/kraken/kraken.ts:480:      console.log(`[Kraken] getOpenOrders (user: ${userId}) - Cache HIT (${ageSeconds}s old, TTL: ${this.OPEN_OR
server/exchanges/kraken/kraken.ts:487:        console.log(`[Kraken] getOpenOrders (user: ${userId}) - Returning stale cache due to rate limit lockout`
server/exchanges/kraken/kraken.ts:493:    console.log(`[Kraken] getOpenOrders (user: ${userId}) - Cache MISS, fetching from API`);
$ git grep -n -w getClosedOrders -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/exchanges/kraken/kraken.ts:504:  async getClosedOrders(userId: string = 'default', bypassCache: boolean = false): Promise<any> {
server/exchanges/kraken/kraken.ts:511:      console.log(`[Kraken] getClosedOrders (user: ${userId}) - Cache HIT (${ageSeconds}s old, TTL: ${this.CLOSE
server/exchanges/kraken/kraken.ts:518:        console.log(`[Kraken] getClosedOrders (user: ${userId}) - Returning stale cache due to rate limit lockou
server/exchanges/kraken/kraken.ts:524:    console.log(`[Kraken] getClosedOrders (user: ${userId}) - Cache MISS, fetching from API`);
$ git grep -n -w validateActivePortfolioValue -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/services/active-execution-engine.ts:300:import { validateActivePortfolioValue, nextBookFullLog, bufferedTradeNotional, type BookFullState, type
server/services/active-position-sizing.ts:343:export function validateActivePortfolioValue(balance: string | number | null | undefined, source: string
$ git grep -n -w commandRouter -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/routes.ts:117:const commandRouter = new CommandRouter(globalLiveEngine, globalPaperEngine);
$ git grep -n -w CommandRouter -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/routes.ts:35:import { CommandRouter } from "./services/command-router";
server/routes.ts:116:// Phase 27.F.15.B.3: CommandRouter uses global engines
server/routes.ts:117:const commandRouter = new CommandRouter(globalLiveEngine, globalPaperEngine);
server/services/command-router.ts:28:export class CommandRouter {
server/services/command-router.ts:142:      console.error('[CommandRouter] Error executing command:', error);
server/services/command-router.ts:290:        // portfolio value now comes from mode-level portfolio_state. CommandRouter is
server/services/command-router.ts:420:      // settings now derive from mode-level guardrails_v2. CommandRouter is dead code
$ git grep -n -w handleAction -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/services/command-router.ts:128:          return this.handleAction(intent, userId, warnings);
server/services/command-router.ts:150:  private async handleAction(intent: ParsedIntent, userId: string, warnings?: string[]): Promise<CommandResult> 
$ git grep -n -w executeCommand -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/services/command-router.ts:83:    return this.executeCommand(intent, userId, safety.warnings);
server/services/command-router.ts:121:    return this.executeCommand(pending.intent, userId);
server/services/command-router.ts:124:  private async executeCommand(intent: ParsedIntent, userId: string, warnings?: string[]): Promise<CommandResult
$ git grep -n -w monitorActiveTrades -- server shared scripts client comms-infra package.json Dockerfile .github 'ecosystem*' ':!server/tests'
server/services/trading-engine.ts:677:  async monitorActiveTrades(): Promise<void> {
$ git grep -n -w getTicker -- server ':!server/tests' | wc -l   # positive control, same instrument
35
```

**Computed-access probe (Langston 13:11Z, folded with its controls).** A name search cannot see `obj[name]()` with a computed name. Langston's probe for the two Kraken methods, re-run by OLD at the pin, with a positive control for each pattern so the empty results carry information:

```
$ git -C pin101m rev-parse HEAD
8c8b46bf6ca88ab29d0cc719d508b5a646192ded
$ git grep -n -F 'krakenService[' -- server shared scripts client
(exit 1)
$ git grep -n -E "['\"\`](getOpenOrders|getClosedOrders)['\"\`]" -- server shared scripts client
(exit 1)
$ git grep -n -F 'map[' -- server/services/strategy-features.ts   # control for the computed-access pattern
server/services/strategy-features.ts:357:  return map[tf] || 60;
$ git grep -n -E "['\"\`]getTicker['\"\`]" -- server shared scripts client   # control for the quoted-name pattern
server/index.ts:472:  //   and false in the dangerous direction — it made the load look safer than it is. `getTicker` →
server/services/monitoring/mini-book-integrity-monitor.ts:122:    // source): `getTicker` → `makePublicRequest` (kraken.ts:187) is a bare `fetch` with NO limiter.
server/tests/unit/b-kraken-price-source-diagnostics.test.ts:352:  const getTicker = vi.spyOn(cache.krakenService, 'getTicker').mockResolvedValue({
```

Both probes are empty (exit 1) while both controls hit, so no bracket access on `krakenService` and no quoted `getOpenOrders` / `getClosedOrders` exists in `server`, `shared`, `scripts` or `client` at the pin. A name assembled from pieces (string concatenation) would still not show.

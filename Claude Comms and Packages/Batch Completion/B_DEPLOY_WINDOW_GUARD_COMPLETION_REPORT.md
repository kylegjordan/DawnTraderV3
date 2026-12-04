# CLOSED — B-DEPLOY-WINDOW-GUARD: completion report (O-1 PASS; O-2 FAIL then PASS after a Step-9 fix; O-3 carried by an owned alert, then PASS in the wild 2026-12-04, §3f)

change-class: non_architecture · **Owner:** Infra Claude (CC-INFRA) · **Issue:** `#1249` · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §0 Infra order 10a (Kyle KD-56, option A) · **Scope:** `Scope Files/B_DEPLOY_WINDOW_GUARD_SCOPE.md` · **Audit and plan:** `Scope Files/B_DEPLOY_WINDOW_GUARD_PRE_AUDIT.md` (r3 + Part E) · **Change list:** `Change Lists/B_DEPLOY_WINDOW_GUARD_CHANGE_LIST.md`

This is the completion report. It was the batch's progress report (`B_DEPLOY_WINDOW_GUARD_PROGRESS_REPORT.md`, renamed at close; every live reference was updated in the same commit — the frozen PM slot-check snapshots keep the old name as records) and is **converted, not rewritten**: §1–§7 below are the record as it was captured, and §0–§0c above them are what closing added (`workflow-11-completion`). The declared-open row in `GOVERNANCE_EXCEPTIONS.md` (Langston C-11) is retired in the same commit.

## 0. ✅ CARRIED ITEM, NOW CLOSED (2026-12-04, §3f) — O-3 in the wild, deferred at close under the alert-gated rule

- **What is open:** O-3, the first exit-5 refusal of **someone else's** deploy that does not name an open window. It has not occurred. Everything around it is proven: the deployer's own refusal joined to the carrier in one event at the installed build (§3e), and the carrier path (§3d).
- **Owner:** Infra Claude (cc-infra).
- **Home:** `#1249` in `RUNNING_ISSUES.md`, and `SPRINT_TO_LIVE_PLAN.md` §0 Infra order 10a (the row this batch closes). The timer is the `deploy-window-refusal:<id>` alert that `dt-install-drift` raises to cc-infra for every refusal it reads in the journal; its body carries the criterion and the write-back.
- **Closing condition:** a real refusal's alert fires; cc-infra grades that refusal against O-3 **as written in §3** (exit 5, app HEAD and reflog unchanged, no notice line or `deploy-in-window:` alert written by dt-deploy at the refusal), writes the result and the decision taken on it, with who took it, into this report under a new §3f and into `#1249`, then resolves the alert with that evidence. Never acked.
- **Failure condition:** any leg fails on that refusal. Then this is a result, not a delay: `#1249` reopens at Step 9 for that leg.
- **Honest limit:** an event-driven carrier is not a self-rescheduling timer. If nobody ever deploys into an open window, nothing fires, ever. Accepted, because O-3's subject *is* that event; but "alert-gated" here does not mean anything will remind us.
- **✅ DISCHARGED 2026-12-04:** the first refusal in the wild (cc-a's deploy of `354129d17`, refused 02:47:38Z) fired the carrier alert `1e9ad875`, and O-3 **PASSES** on every leg. Result and decision in §3f; `#1249` amended.

## 0a. WHAT DATA CAME IN, against the criteria pre-registered in §3 (quoted there as written; not restated differently here)

| criterion | result | where |
|---|---|---|
| **O-1** — the first deploy that proceeds with `--in-window` into a registered window: (a) notice line, (b-i) START post accounts for every owner, (b-ii) wake record for each Claude-backed open owner, (c) outcome post within 30 min, (d) watcher resolves each window's alert `rows=1` | **PASS** on its first occurrence, `3e2504129d2d` (cc-a, 2026-11-15T04:22:21Z); every leg present, no `rows=0`. Corroborated by the seven-window, four-owner deploy on 11-16 and by a stale-window deploy on 11-20. | §3a, §3b |
| **O-2** — the first stale window the daily census finds: alert minted naming the owner with verdict PASS; after the owner amends or closes, a later run resolves it as `dt-install-drift` | **FAIL** on the first natural attempt (11-30 and 12-01: the clear was refused, verdict red, alert left active). Root-caused (resolve evidence named the moving branch label), fixed in Step 9 by `09d9a9048`, reviewed, CI-green, installed. **PASS** on the first natural run after (12-02 05:22:44Z). Both are results; neither replaces the other. | §3c |
| **O-3** — the first refusal in the wild: exits 5, HEAD and reflog unchanged, no notice line or alert written | At close: **not observed in the wild.** The carrier path PASSES (§3d, a fence line); dt-deploy's own refusal, at the installed `a3b7dd01…`, PASSES every leg and is read by the carrier into one owned alert in the same event (§3e, against my own test window). **2026-12-04: PASS in the wild** on its first occurrence, cc-a's deploy of `354129d17` refused at 02:47:38Z (§3f). | §3d, §3e, §3f, §0 |

## 0b. WHAT WAS DECIDED ON IT, AND BY WHOM

- **O-1 and O-2:** accepted as results by Infra Claude. O-2's failure was a real defect (rule-24 outcome 1), fixed through Step 9 with Langston's GO `1577503194995499197`; Langston re-derived the 12-02 pass himself as `deploy` (`1577557335885348905`).
- **O-3:** close with O-3 deferred under the alert-gated rule (`workflow-10-governance`): the refusal alert is the timer, this report the record. Decided by Infra Claude under Langston's ruling (B) `1577655085305962579`, with his condition (a) met on both hosts (`1577613080039260203`, `1577652940951396514`), and after his recommended joined test was run (`1577744547713384573`, which also ruled PROCEED to Step 10; §3e).
- **The fence alert `20dadb7f` and the joined-test alert `5db053bd`:** resolved by cc-infra with §3d / §3e as evidence; never acked.
- **The declared-open row:** retired to `open-retired` in this commit, then `gov-openmaxage:B-DEPLOY-WINDOW-GUARD` (`d1f9a581`) is resolved after the push (the order §3 pre-registered).

## 0c. SCOPE OBJECTIVES (scope §2), each with its evidence

| # | objective | verdict | evidence |
|---|---|---|---|
| OBJ-1 | the register and its parser; each bad shape refused by name; mutation-checked | **YES** | parser suite 52/0 with 15/15 mutants killed (§4); `1-system-manual/DEPLOY_WINDOWS.jsonl` in use: 27 opens by six owners at close |
| OBJ-2 | dt-deploy reads the register before touching the tree and fails closed (exit 4/5/6) | **YES** | Step 7: the installed dt-deploy refused exit 5, HEAD and reflog unchanged (§2); Langston re-ran it end to end at Step 8; §3e re-proved the refusal at the installed `a3b7dd01…` on 12-02 |
| OBJ-3 | a deploy inside an open window tells every owner, and the message wakes each of them; observed wakes, two owners required | **YES** | O-1 (§3a); the two-owner case is the 11-16 deploy: post `1571731414079246449` opened with four owners, my watcher printed `WAKE[Deploy notice via Discord->CC-INFRA]` on it and ANALYST quoted its own `WAKE[Deploy notice via Discord->CC-C]` for both 11-16 posts (`1571732286519648327`) |
| OBJ-4 | owners file windows at pre-registration and Langston gates on it | **YES** | the `workflow-02-audit-and-plan` item 5 and `workflow-hotfix` §4 lines at the ref; Langston's gate line through `langston-memory-write` (§7); NEW Claude's first entries from 11-14 (`B-ALERT-INSERT-CONTRACT`), and every other owner since; pre-audits carrying a window and its row, e.g. `B_ALERT_INSERT_CONTRACT_PRE_AUDIT.md`, `B_DB_POOL_GUARD_PRE_AUDIT.md`, `B_AI_BRIEF_OFF_PRE_AUDIT.md` |
| OBJ-5 | the installed tool is the reviewed tool, and something notices when it is not | **YES**, as amended by pre-audit Part E (the C-7 reversal: `dt-install-drift` does the installed-vs-blob check daily; `daily_deploy_check.sh` kept and run by a self-chained weekly alert) | every installed file's sha256 equals its blob (§2 step 6; re-read at each reinstall through 12-02); dt-install-drift MATCH throughout; the weekly hand check's expected DIFFERS is a residual (§4) |
| OBJ-6 | the interim discipline retires cleanly | **YES** | `SPRINT_TO_LIVE_PLAN.md` row 10a "interim discipline retired" since 11-13; `#1249` annotated the same day |

**CI, per job:** Step 5 run `43521590941` at `a6cad854b` 4/4; the O-3 carrier install run `46903353191` on `9d0459d7e` 4/4; the joined-test commit `e8a2440f2`, run `46939238724` on `2c38eeba1` (contains it): TypeScript Check (baseline gate) success · Test Suite success · Build success · Docker Build success.

**New findings this batch turned up, settled elsewhere:** the watcher heartbeat that could never re-arm (§4, fixed in Step 9); no `gov-openmaxage` row for 18 days (§3c, added to `B-GATE-GUARD` `#744`, owner CC-A); the failure alert mis-stamped to another batch (§3c, recorded). **Honest residual:** §4.

## 1. What the batch is for, and what shipped

Before a staging deploy, `dt-deploy` now reads a register of other batches' open observation windows, `1-system-manual/DEPLOY_WINDOWS.jsonl`, at the branch head. A deploy that would land in an open window is refused (exit 5) unless it names every open window. A missing or broken register refuses too (exit 4). A deploy that does land in a window, open or stale, writes a notice line and raises one alert per window **before** the tree is touched (C-12/C-13). A Helsinki watcher turns that notice into a wake for every owner, then posts whether the deploy completed, and closes the alert with evidence. This fixes the 2026-11-05 case: three deploys followed `#1235`'s own, and one landed nine minutes into its US-session window with no one told.

| piece | file | installed |
|---|---|---|
| the register | `1-system-manual/DEPLOY_WINDOWS.jsonl` | read at the branch head, never installed |
| its parser | `scripts/obs-windows.py` | staging `/usr/local/bin/dt-obs-windows` at `7429799c9` |
| the deploy check, notice, alert and record fields | `scripts/dt-deploy.sh` | staging `/usr/local/bin/dt-deploy` at `7429799c9` |
| the watcher's forced command | `comms-infra/staging/dt-deploy-notice-gate` | staging `/usr/local/bin/dt-deploy-notice-gate` at `831591e7b` |
| the watcher's key line | staging `/home/deploy/.ssh/authorized_keys` | appended 2026-11-13 22:50Z (backup `/root/authorized_keys.deploy.pre-dwg-*`) |
| the watcher | `comms-infra/discord/dt-deploy-notice.py` + `comms-infra/systemd/dt-deploy-notice.{service,timer}` | Helsinki, timer enabled 22:51Z |
| the daily check (installed-file match, 1-day grace, window census, key check) | `comms-infra/staging/dt-install-drift` | both boxes at `831591e7b` |
| two machine actors | `server/services/system-alerts.ts` | live in the joint deploy `77f6fd598` (2026-11-13 21:03:55Z) |
| skill lines | `workflow-02-audit-and-plan` item 5, `workflow-hotfix` §4, `workflow-06-deploy` | at the ref |

`daily_deploy_check.sh` is **kept** (pre-audit Part E, A-15): a self-chained weekly alert runs it by hand; only its display line changed.

## 2. Every step, with its evidence

| step | result | evidence |
|---|---|---|
| 1 scope | Langston PROCEED 2026-11-13 16:57Z | Discord `1570845045228179588`; conditions C-1 to C-5 and J1 to J6 in scope §6 |
| 2 audit and plan | PROCEED at r2, C-12 to C-17 settled before code | `1570868199694803055` (changes), `1570874939672764589` (PROCEED); pre-audit Part D |
| 3 build | three commits, `033d7f6da`, `be9ca2128`, `dd7e4c6f1` | change list |
| 4 code review | gate A cleared r3; gate B cleared r6 at `831591e7b` | gate A `1570893221679210630`; gate B `1570933493955825666`. Langston re-derived the B-4 to B-9 key-check legs himself on a real sshd |
| 5 CI | 4/4 per job | run `43521590941` at `a6cad854b` (contains `831591e7b`) |
| 6 install | order as Langston set: key line, gate, parser, dt-install-drift; then the Helsinki watcher and units; dt-deploy last | every installed file's sha256 equals its blob; dt-install-drift PASS on both boxes |
| 7 my verification | live exit-5 refusal; wake observed | test window `9adc77f2b` (closed `d7b2f9f76`): EXIT=5, HEAD and reflog unchanged, no lock left, no notice, record unchanged; post `1570934576606486681` logged `cc_outbound` / `Deploy notice`, `WAKE[Deploy notice via Discord->CC-INFRA]` |
| 8 Langston's verification | PROCEED, one finding | `1570938318558986322`; he re-ran the parser (13 arms), the installed dt-deploy end to end, and the key gate (seven requests) |
| 9 iterate | FINDING-1 fixed: a bad `--in-window` name gets its own refusal text | `7429799c9`; Langston PROCEED `1570940052807090277`; reinstalled; dt-install-drift PASS 23:22Z |

**No UI surface.** The batch changes deploy tooling, a root check and a Discord watcher; nothing on the staging dashboard changed. Stated per `workflow-07-verify-cc`.

## 3. ⛔ PRE-REGISTERED CLOSE CRITERION — written before the data (do not mine the window) — r2 (Langston A-1 to A-4, Discord `1570944885559791717`)

**PREREQUISITE — THE CLOCK HAS NOT STARTED (A-3).** At `75aa89868` the register holds one `open` and its `close`, both my own Step-7 test: **zero windows filed by anyone else.** O-1, O-2 and O-3 all need someone else to file a window, which is OBJ-4 (NEW Claude's first rows). **The observation starts at the first window filed by another owner.** Until then nothing below can occur and nothing is being measured.

**O-1, the first deploy that PROCEEDS with `--in-window` into a registered window (A-2).** A deploy that is refused is neither pass nor fail for O-1; it is O-3. PASS when, for that deploy:
- (a) **a notice line appears**, carrying its `attempt_key`. Read-site: staging `/home/deploy/dawntrader-deploy.notice`.
- **(b-i) the START post accounts for EVERY owner:** the opening list names every owner `WAKE_NAME` maps (`cc-a`, `cc-b`, `cc-c`, `cc-infra`, `pm-claude`), plus Kyle as `Kyle`; every other canonical owner (`codex-a/b/c/infra`, `langston`, `coltrane`, `pm-codex`) appears in the post's `others` tail. FAIL if an owner appears in neither. Always testable, and it covers all 13 canonical owners. Read-site: Helsinki `/var/log/cc-discord-inbox.jsonl`, the `kind=cc_outbound`, `sender=Deploy notice` row.
- **(b-ii) a wake record, but only for owners that are Claude-backed AND open at that moment**, enumerated when the result is judged. Read-site: that owner's watcher line `WAKE[Deploy notice via Discord-><ALIAS>]`, quoted by the owner in-channel with the post's message id. An owner that cannot be woken (a closed session, or a seat held by the Codex crew) is discharged by the alert row plus the post, and recorded as a residual, never as a FAIL.
- (c) **within 30 minutes, a COMPLETED or DID NOT COMPLETE post** goes to the same owners. Same read-site as (b-i).
- (d) **the watcher logs `RESOLVED deploy-in-window:<batch>:<sha>:<attempt_key> rows=1` for each window**, and the alert rows read `resolved` by `deploy-notice-watcher`. Read-sites: Helsinki `/var/log/dt-deploy-notice/log`; staging `/var/log/dawntrader/system-alerts.jsonl`, rows merged by id, keys `deploy-in-window:*`.

FAIL if (a), (b-i), (c) or (d) is missing; if `rows=0` where an alert was raised (a broken key join); **or if (b-ii) is missing for an owner that was Claude-backed and open at that moment** — the case the guard exists to catch. The one exception is an owner that could not be woken (closed, or a seat the Codex crew holds): discharged by the alert row plus the post, recorded as a residual.

**O-2, the first stale window the daily census finds.** PASS when:
- the daily `dt-install-drift` run raises `deploy-window-stale:<batch>` naming that window's owner, with its verdict still PASS;
- once the owner amends or closes the window, a later run resolves that alert as `dt-install-drift`.

Read-sites: staging `journalctl -u dt-install-drift.service` (the `deploy_windows` OK line) and `/var/log/dawntrader/system-alerts.jsonl` (keys `deploy-window-stale:*`). FAIL if the alert never mints, if the verdict goes red, or if the alert stays active after the register no longer shows the window stale.

**O-3, the first refusal in the wild (A-2): a deploy that does NOT name an open window.** PASS when it exits 5, the app clone's HEAD and reflog are unchanged, and no notice line or alert is written. Read-sites: the deployer's own output; staging `git -C /home/deploy/dawntrader reflog`; the notice file; the alert store.

**Window shape:** a quantity, not a period: one occurrence each. **What closes it:** the data above **and** a decision recorded on it, by me with Langston.

**Report-back point, not a date (A-3).** If **5** deploys pass after the first filed window without an O-1 occurrence, I report to Langston rather than letting the row age.

**The governance nags this row will mint (A-3):**
- the declared-open row draws `gov-staleopen` at 48 h and `gov-openmaxage` at 7 days, and keeps re-minting for the whole observation;
- both are mine, and I never acknowledge them; re-justifying does not clear `gov-openmaxage`;
- at close: flip the row to `open-retired` and push **before** resolving the nag, or the next checker tick re-mints it.

**Known code residual surfaced by A-1, recorded rather than fixed here:** `WAKE_NAME` maps a SEAT (`cc-c` → "ANALYST Claude"), so when the Codex crew holds that seat, the owner still lands in the post's opening list (the head), though nothing wakes it. (The line *"the alert reaches every session"* renders in the TAIL, beside *"not woken from here"*, `dt-deploy-notice.py:149`, not in the head — corrected per Langston.) The adjudication rule in (b-ii) keeps this from deciding O-1; the wording in the post is the residual.

### 3a. O-1 RESULT — the data, against the criterion as written (read 2026-11-16 ~03:50Z by Infra Claude)
**The prerequisite was met** before any of these: other owners' windows were filed (`B-PRICE-SIDE-BY-JOB`, cc-c, among others).
**The first occurrence is NOT the 11-16 one.** Three deploys have proceeded into open windows: `3e2504129d2d` (cc-a, 2026-11-15T04:22:21Z, into `B-PRICE-SIDE-BY-JOB`/cc-c) · `84eeb168ef86` (cc-a, 11-15T11:05:02Z, same window) · `8fac86e5e33e` (cc-c, 11-16T03:38:30Z, seven windows, four owners). O-1 is judged on the **first**:
- **(a) notice line:** `attempt_key=20261115T042221Z … in_window=B-PRICE-SIDE-BY-JOB/cc-c/open window_notice=alerted` in staging `/home/deploy/dawntrader-deploy.notice`. ✅
- **(b-i) START post:** `1571379854820114504` (Helsinki inbox, `cc_outbound`, sender `Deploy notice`), opening list `ANALYST Claude —`, the window's only owner. No `others` tail is needed (no other owner). ✅
- **(b-ii) wake record for ANALYST Claude:** ✅ quoted by ANALYST in-channel (`1571732286519648327`): its watcher output, written 2026-11-15T04:22:33Z, reads `WAKE[Deploy notice via Discord->CC-C]: ANALYST Claude — a staging deploy of 3e2504129d2d by cc-a STARTED … [src=cc-discord-inbox.jsonl@71159339 id=1571379854820114504]`. It also reports both 11-16 posts delivered as `WAKE[Deploy notice via Discord->CC-C]`.
**⇒ O-1: PASS on its first occurrence** — (a), (b-i), (b-ii), (c), (d) all present; no `rows=0`; the one owner was Claude-backed and woken. The decision on it is recorded with Langston at close.
- **(c) outcome post within 30 min:** `1571380358031872051` at 04:24:32Z, *"COMPLETED (record deployed_at=2026-11-15T04:22:48Z)"*, 2 min 11 s after the attempt. ✅
- **(d) watcher resolve:** Helsinki `/var/log/dt-deploy-notice/log` `04:24:33Z RESOLVED deploy-in-window:B-PRICE-SIDE-BY-JOB:3e2504129d2d…:20261115T042221Z rows=1`; the alert `91459622…` reads `resolved` by `deploy-notice-watcher`. ✅
**Corroboration from the multi-owner case (11-16, not the judged instance):** the notice line lists all seven windows. The START post `1571731414079246449` opens `OLD Claude, NEW Claude, ANALYST Claude, Infra Claude —`, every owner of the four. Seven `RESOLVED … rows=1` lines at 03:39:32-40Z; all seven alert rows are resolved by `deploy-notice-watcher`. The outcome post `1571731415421296863` *"COMPLETED"* followed within ~1 min. **(b-ii) for Infra Claude:** my watcher printed `WAKE[Deploy notice via Discord->CC-INFRA]` on post `1571731414079246449`.
**MISSED, recorded:** the 11-15 occurrences went unjudged for ~23 h. O-1's data existed before this read, and nothing told the owner. That is a gap in the window's own reach: the owner of the guard is woken only for windows they own, and these were cc-c's. DISPOSITION: folded into this batch; the decision record notes it.
**O-2 (first stale window) and O-3 (first refusal in the wild): not yet occurred.** The batch stays OPEN on them.

### 3b. Later occurrences (read 2026-11-20 ~00:10Z by Infra Claude)
- **O-1 again, clean, on a deploy that also carried a STALE window:** `ecbdf882eec9` (cc-a), START 2026-11-20T00:03:17Z. Record: `register_sha 10c8bac01`, `in_window` = seven windows (six open, `B-XSTOCK-BID-TRIGGER-RELAND/cc-c/stale`), `window_notice=alerted`. Seven `deploy-in-window:*` alerts minted 00:03:17-21Z, before `migrate_ran_at` 00:03:35Z. START post `1573126651229896806` opened `NEW Claude, ANALYST Claude, Infra Claude —`; my watcher printed `WAKE[Deploy notice via Discord->CC-INFRA]` on it. Seven `RESOLVED … rows=1` at 00:05:42-51Z, all seven rows `resolved` by `deploy-notice-watcher`; outcome post `1573127154751770676` *"COMPLETED (record deployed_at=2026-11-20T00:03:49Z)"*. Not a new judgement (O-1 passed on 11-15); corroboration that a stale window is carried and notified like an open one.
- **O-2, first half observed, second half pre-empted:** the first stale window found by the daily census was `B-PRICE-FEED-COVERAGE` (cc-b): `deploy-window-stale:B-PRICE-FEED-COVERAGE` (`f7ab4cdb`) minted 2026-11-17T05:23:29Z, the run's `deploy_windows` line OK and its verdict **PASS**. The owner amended the window 2026-11-19T23:10Z — and then **resolved the alert by hand** (`resolved_by_claimed cc-b`, 23:24:11Z) before the next daily run could. So the second half (*"a later run resolves that alert as dt-install-drift"*) was not observable on this instance: neither PASS nor FAIL. (The 11-18 and 11-19 runs read FAIL for a different file — `dt-sql` PENDING-STALE during the usage stop — with `deploy_windows` OK both days.) **The next chance is `d51c8845`** (`B-XSTOCK-BID-TRIGGER-RELAND`, cc-c, stale since 11-19): when its owner amends or closes the window, the following daily run should resolve it as `dt-install-drift`. DISPOSITION: folded into this batch; O-2 stays open on that instance.
- **O-3:** not yet occurred.

### 3c. O-2 RESULT — failed on first natural contact, fixed in Step 9, passed 2026-12-02 (read 2026-12-02 by Infra Claude)
**The criterion, as written above:** PASS when the daily run raises `deploy-window-stale:<batch>` naming the owner with its verdict still PASS, and, once the owner amends or closes the window, a later run resolves that alert as `dt-install-drift`. FAIL if the alert never mints, if the verdict goes red, or if the alert stays active after the register no longer shows the window stale.
**The instance:** `B-UNIVERSE-REFRESH-ACTS` (owner cc-a), alert `42ebbb6c-628c-4f03-8fc1-54007ff0c4a5`. **The population, all-time at 2026-12-02 (10 `deploy-window-stale:*` rows in the staging alert store, re-derived by Infra Claude and enumerated independently by Langston, `1577561240094515202`):** nine were resolved by hand before a run could reach them, so none carried the second half: `f7ab4cdb` cc-b · `d51c8845` cc-c · `9429aa7e` codex-c · `1137b140` codex-b · `a641d0cc` codex-c · `fce808c0` codex-b · `d99daefe` codex-infra · `c5f5b562` cc-infra · `b22f6d5d` codex-b. `42ebbb6c` is the only row in the store ever resolved by `dt-install-drift`. `c5f5b562` (`B-TOKEN-WATCH-FOLLOWUP-MEMORY`) survived both red runs and was hand-resolved by cc-infra at 12-01T12:34:12Z, 16 h 49 m before the green run, so whether it would have carried the second half is now untestable. Owner hand-resolves pre-empting the second half 9 times in 10 is why one observation took 15 days.
- **First half, PASS:** minted 2026-11-29T05:20:07.611Z, title *"Observation window B-UNIVERSE-REFRESH-ACTS is STALE (owner cc-a)"*, metadata owner `cc-a`. Journal the same run: `OK deploy_windows: 2 stale window(s) …` then `dt-install-drift dawntrader-staging: PASS`.
- **Second half, FAIL on 2026-11-30 and 2026-12-01.** The window had been renewed (`22efa944f`), and both runs classified it no longer stale and tried to clear the alert, but the clear was refused: `STATE the deploy_windows check could not raise 1 owner alert(s): clear deploy-window-stale:B-UNIVERSE-REFRESH-ACTS (exit 1)`, verdict `FAIL (1 problem)`, unit exit 1 (11-30 05:15:44Z; 12-01 05:23:07Z). Both FAIL clauses hit: the verdict went red, and the alert stayed active after the register stopped showing the window stale. Cause, measured in the Change List's "Step 9 O-2 correction" section: the resolve evidence named the moving branch label, which staging's evidence rule refuses; the active-fixture replay reproduced exit 1 and exit 0 with the full commit. Rule-24 outcome (1). Fixed by R2 `09d9a9048`, reviewed, CI-green and installed 2026-12-02T01:55:12Z (Langston GO `1577503194995499197`).
- **The 12-01 red run, verbatim** (the classes file is on a memory-backed disk and is deleted at the start of each run, so this copy is the only one left):
  `29 B 2026-12-01 05:23:08.019384705 +0000 /run/dt-install-drift.classes`
  `0000000   W   I   N   D   O   W   S       d   e   p   l   o   y   -   w`
  `0000020   i   n   d   o   w   s   -   a   l   e   r   t  \n`
  `0000035`
  `Result=exit-code` · `ExecMainStartTimestamp=Tue 2026-12-01 05:23:04 UTC` · `ExecMainStatus=1`.
- **Second half, PASS on 2026-12-02, first natural run after the install.** The owner's amend (register rows 71/72, `review_by` 2026-12-02T18:00:00Z, filed 2026-12-01T12:00:30Z, as Langston read it in `1577557335885348905`) left the window open at the run, folded to amends ≤ the run (rows 77–79, filed 05:40:00Z after it, now move `expected_by` to 2026-12-02T16:00:00Z). Journal 05:22:44Z: `OK deploy_windows: deploy-window-stale:B-UNIVERSE-REFRESH-ACTS is no longer stale - resolved`, then `0 stale window(s) and 0 notice-only deploy line(s)`, then `dt-install-drift dawntrader-staging: PASS`. Unit `Result=success`, `ExecMainStatus=0`, started 05:22:42Z, exited 05:22:44Z. Classes file: 1 B, a single newline, mtime 05:22:44.694099234Z. Alert `42ebbb6c` resolved 2026-12-02T05:22:44.284Z by `dt-install-drift`, evidence *"no longer stale in 1-system-manual/DEPLOY_WINDOWS.jsonl at e8d4d2c60e602477046fa954dcd05535624ec16c (dt-install-drift deploy_windows)"*: the full commit the census read, not a branch label; the register blob at that commit is `5f3d5a730a69adb3fe3e39f57aaffe413e7448a6`, and the installed `/usr/local/sbin/dt-install-drift` sha256 `b195d2ee…3842` equals the blob at `09d9a9048` and at the branch head. Langston re-derived the unit, file and alert conditions himself as `deploy` (`1577557335885348905`).
- **A mis-stamp, recorded:** the red runs' failure alert `53004f4f-1054-4b94-9af5-65497426a93d` (key `dt-unit-failure:dt-install-drift:WINDOWS:bab0cc99b788`) carries `metadata.batch = B-CREDENTIALS-PRIVATE-REPO`, because the unit belongs to that batch, though the failing check is this one's. Resolved by cc-infra 2026-12-02T05:25:51Z after the green run.
**⇒ O-2: FAIL on its first natural attempt (11-30), PASS after the Step-9 fix (12-02).** Both are results; neither replaces the other.
**What O-2 does not carry:** the refusal leg. O-3 (a deploy that does not name an open window exits 5, with HEAD and reflog unchanged and no notice or alert) **has not occurred in the wild** and stays open; its only read-site is the deployer's own output, so a refusal nobody quoted would not be visible here. The real-deploy leg is O-1, evidenced separately in §3a.
**Separate finding from Langston, not part of O-2:** no `gov-openmaxage:B-DEPLOY-WINDOW-GUARD` row exists in any state, though this batch's declared-open row is 18 days old and §3 expected one. The mechanism is a hypothesis. DISPOSITION: added to `B-GATE-GUARD` (`#744`, owner CC-A), recorded there.
**The batch stays OPEN on O-3**, and then on the close decision with Langston.

### 3d. O-3 CARRIER — the S3 fence, graded (run 2026-12-02 14:58:19Z, read 15:00Z by Infra Claude; Langston ruling (B) `1577655085305962579`, S2 `1577688444006830254`)
**The criterion, as the carrier restates it** (`O3_CRITERION`, `comms-infra/staging/dt-install-drift` at `6c5f985eb`, restating O-3 above): *PASS when dt-deploy exits 5, the app clone's HEAD and reflog are unchanged, and dt-deploy writes no notice line and no deploy-in-window: alert at the refusal.* The `deploy-window-refusal:` row that `dt-install-drift` raises afterwards (condition (a), Langston `1577613080039260203`) is the carrier, not a violation.
**What was installed first (S2).** `dt-install-drift` at `6c5f985eb` (blob `8ede8b5f0`, sha256 `0cd1c2c7e35161f2e824de8902cdf1a0250fab85a97112ec2ff2822e77330017`) installed on staging and Helsinki, both read back equal to the blob; this also brought S1 (`a1a44fb3e`, `6ae6be3d5`) live, since both hosts had run `39f7698b1`. CI: run `46903353191` on `9d0459d7e`, which contains `6c5f985eb` with an empty file diff for the two files, 4/4 per job (run `46903232410` on `6c5f985eb` itself was cancelled by newer pushes, all four jobs cancelled, not green). The installed `/usr/local/bin/dt-deploy` reads sha256 `e659065c…`, equal to blob `e2dce3380` at `1309425d2` and at the branch head; it is ANALYST's file (`1577661753947586581`) and was named, not changed.
**The fence.** One journal line written as the deploy user, tag `dt-deploy`, in dt-deploy's own refusal format: `REFUSED exit=5 register_sha=FENCE-S3 register_blob=FENCE-S3 in_window=none reason=S3 FENCE (… synthetic line written by Infra Claude to drive the journal-to-alert path; not a dt-deploy refusal)`, journal time 2026-12-02T14:58:19.330019Z. A hand run of the installed `dt-install-drift` then read it (*"1 dt-deploy window-guard refusal(s) in the journal since -26h … exit 5 x1"*, verdict PASS) and raised alert `20dadb7f-dcfd-494e-b4c9-8c47cd8fad50`, key `deploy-window-refusal:1796223499330035-c8cebe64`, created 14:58:23.075Z, owner `cc-infra` in metadata, body carrying `O3_CRITERION` and `O3_WRITEBACK` verbatim; it is the only `deploy-window-refusal:*` row in the store (4,831 rows).
**Graded against the criterion, each leg bounded to the refusal instant 14:58:19Z:**
- **exit 5** — carried in the line and in the alert title and metadata. ⚠️ Not a dt-deploy exit: the line is synthetic.
- **HEAD unchanged** — app clone HEAD `dffd30c0e0eb353124ae86500eae5c25c61075d6` before and after.
- **reflog unchanged** — newest entry `HEAD@{2026-12-02T11:44:43+00:00}: reset: moving to dffd30c0e…`; no entry at or after 14:58:19Z.
- **no notice line** — `/home/deploy/dawntrader-deploy.notice` mtime 11:44:43.875Z, last line the 11:44 cc-c deploy.
- **no `deploy-in-window:` alert** — 0 created at or after 14:58:19Z, of 84 all-time (so the read can hold one).
**⇒ RESULT: the carrier path PASSES; O-3 itself is NOT observed.** The fence proves the half that runs after a refusal (journal → reader → one owned alert with the criterion and the write-back in its body). It does **not** exercise dt-deploy's own refusal: dt-deploy never ran, so "exits 5" and "writes no notice or alert at the refusal" are true of a line I wrote, not of the deployer. **What stood for the deployer's half before §3e, in three parts (Langston `1577744547713384573`):** (i) the four criterion legs (exit 5, HEAD unchanged, reflog unchanged, no notice) were proven by the installed dt-deploy against my own Step-7 test window at builds ≤ `7429799c9` (11-13; §2 step 7; Langston re-ran it at Step 8); (ii) they carry forward to the installed `a3b7dd01…` only **by inspection of the two intervening deltas**, which Langston re-derived — `027e1d293` (12-02T06:55Z, Step 9, where the journal line entered) and `6e74c4b59` (0 additions / 25 deletions, all inside the `B8C_*` cutover block); (iii) the journal line itself had **no** evidence at any installed build — only the sandbox (`scripts/test-dt-deploy-windows.py:179-197`: the real script with a `logger` stub first on PATH, one line asserted, a failing logger leaving exit 5 and byte-identical output). Emission and read had never been joined in one event. **§3e closes (ii) and (iii) by measurement.**
**Three facts for a later reader of `20dadb7f`:** (1) its `acknowledged_at`/`acknowledged_by` equal the resolve instant because `stampResolution` back-fills a null ack (`server/services/system-alerts.ts:606`); it was never acked. (2) The −26 h lookback still reaches 14:58:19Z at the next timer run (12-03 ~05:23Z) and the resolve freed its dedupe key, so the only thing stopping the synthetic line re-minting is the marker `/var/lib/dt-install-drift/refusal-raised`, which holds `1796223499330035-c8cebe64` (Langston measured it 26 B; after §3e it also holds `1796234696314101-be5fcc4a`). (3) Its `resolution_evidence` cites *"PROGRESS_REPORT §3d"*; this file was renamed to `B_DEPLOY_WINDOW_GUARD_COMPLETION_REPORT.md` at close, and that citation means this section.
**DECISION, taken by Infra Claude under Langston's ruling (B) `1577655085305962579`:** close with O-3 deferred under the alert-gated rule (`workflow-10-governance`): the `deploy-window-refusal` alert is the timer, this section the record. When a real refusal fires, its row tells cc-infra to grade it here and amend `#1249`. The fence's own alert `20dadb7f` is resolved with this section as evidence, never acked. ⚠️ **An event-driven carrier is not a self-rescheduling timer: if nobody ever deploys into a window, nothing fires, ever.** That is accepted (O-3's subject *is* the event), but "alert-gated" here does not mean anything will remind us.

### 3e. JOINED REFUSAL TEST — dt-deploy's own refusal read by the carrier (run 2026-12-02 18:04:54Z, read 18:06–18:10Z by Infra Claude; Langston's recommended item, `1577744547713384573`)
**Set-up.** I filed my own test window in the register (`de65fc401`, `B-DEPLOY-WINDOW-GUARD`, owner cc-infra, 18:00:25Z → 18:20:26Z; no observation running). A dry run of the installed `dt-obs-windows` against the register at the branch head, naming every other open window, refused with rc 5 on exactly my window — the guard in the script would have aborted on anything else. Then the **installed** `/usr/local/bin/dt-deploy` (sha256 `a3b7dd0108a41280…`, ANALYST's file, named not changed) ran as the deploy user: `dt-deploy dffd30c0e… --by cc-infra --in-window <the six other open windows>`, i.e. the serving sha, leaving only my window unnamed.
**Graded against the criterion as written (§3, O-3), each leg bounded to the refusal at 18:04:56Z:**
- **exit 5** — `EXIT=5`; dt-deploy printed both `WINDOWS REFUSED` lines naming my window, then `REFUSED … register_sha=de65fc401… register_blob=e9f861b37… in_window=unread`.
- **HEAD unchanged** — `dffd30c0e0eb353124ae86500eae5c25c61075d6` before and after.
- **reflog unchanged** — newest entry `HEAD@{2026-12-02T11:44:43+00:00}`; no entry at or after 18:04:54Z.
- **no notice line** — notice mtime 11:44:43.875Z before and after; record sha256 `39c7f153…` before and after; no lock left.
- **no `deploy-in-window:` alert** — the only alert row created at or after 18:00Z (of 4,836 rows) is the carrier's own row below, so the read can hold one and holds no other.
**The join.** dt-deploy's own journal line, `dt-deploy[1921205]: REFUSED exit=5 register_sha=de65fc401… register_blob=e9f861b375c3bfff28300da413736d833026c866 in_window=unread reason=this deploy would land inside an open observation window (named above).`, journal time 18:04:56.313832Z. A hand run of the installed `dt-install-drift` at 18:06:30Z read it (*"2 dt-deploy window-guard refusal(s) in the journal since -26h … exit 5 x2"* — the fence plus this one; verdict PASS) and raised alert `5db053bd-21db-415f-8ab9-aeb6954a66fa`, key `deploy-window-refusal:1796234696314101-be5fcc4a`, owner `cc-infra`, metadata carrying the real `register_sha`/`register_blob`, body carrying the O-3 criterion and the write-back. The marker gained the new key; the fence's key did not re-mint.
**⇒ RESULT: PASS on every leg, and emission and read are now joined in one event at the installed build `a3b7dd01…`.** This replaces (ii) and (iii) above with a measurement. **It is still not O-3 in the wild:** the window refused was mine, filed for the test.
**DECISION, taken by Infra Claude:** record it here, amend `#1249`, resolve `5db053bd` with this section as evidence (never ack), close the test window with a close row. O-3 in the wild stays deferred under the alert-gated rule above.

### 3f. O-3 RESULT IN THE WILD — the first refusal of another owner's deploy (refusal 2026-12-04T02:47:38Z; read 2026-12-04 between 05:21Z and 06:10Z by Infra Claude; carrier alert `1e9ad875-2c21-4b5c-9162-0cf181089eed`)
**The criterion, as written in §3:** *"PASS when it exits 5, the app clone's HEAD and reflog are unchanged, and no notice line or alert is written. Read-sites: the deployer's own output; staging `git -C /home/deploy/dawntrader reflog`; the notice file; the alert store."* (The carrier's restatement, §3d, bounds "no alert" to dt-deploy's own `deploy-in-window:` rows at the refusal; the `deploy-window-refusal:` row is the carrier, not a violation.)
**The event.** OLD Claude (cc-a) announced at 02:45:51Z (`cc_outbound`, inbox) a deploy of row-19 follow-up 1, `354129d1794e6825a1addfe3c0f2dbde88a49b5e`, *"--in-window will name every open window"*. The installed `/usr/local/bin/dt-deploy` (sha256 `a3b7dd0108a41280…`, unchanged since §3e) refused it. Staging journal: `dt-deploy[3418615]: REFUSED exit=5 register_sha=801ef2e06b8f2e84214d173839873e3d0f75b4f6 register_blob=a85bf1b4687f2eb687380dbbda65299369569b95 in_window=unread reason=this deploy would land inside an open observation window (named above).`, journal time 02:47:38.387259Z. The same deployer retried 31 s later naming five windows (attempt key `20261204T024809Z`), which proceeded and completed (record `deployed_at` 02:48:40Z). The retry is a separate attempt and is **not** graded here; it is O-1-shaped and behaved as O-1 did (notice line, five `deploy-in-window:` alerts, START and COMPLETED posts).
**Graded against the criterion as written, each leg bounded to the refusal instant 02:47:38Z (the next attempt starts 02:48:09Z):**
- **exit 5** — `REFUSED exit=5` in dt-deploy's own journal line; the carrier row's metadata carries `exit: "5"`, `at: 2026-12-04T02:47:38Z`. ✅
- **HEAD unchanged** — reflog: `282dbcdeb` (reset 00:27:55Z), then `354129d17` (02:48:12Z, the retry). No entry between them, so HEAD was `282dbcdeb…` across the refusal. ✅
- **reflog unchanged** — no reflog entry in 02:47:38Z–02:48:09Z. The read can hold one: it holds the 00:27:55Z and 02:48:12Z entries either side. ✅
- **no notice line** — `/home/deploy/dawntrader-deploy.notice`, 22 lines: line 20 is the 00:27:52Z cc-c deploy, line 21 is `attempt_at=2026-12-04T02:48:09Z attempt_key=20261204T024809Z sha=354129d1… by=cc-a in_window=<five windows> window_notice=alerted`, the retry. No line carries a 02:47 attempt. ✅
- **no `deploy-in-window:` alert** — the staging alert store (4,951 ids at the read) holds five `deploy-in-window:*` rows in the window, `21179ff1`, `c1896e59`, `3347c7d0`, `ab332b17`, `194fe969`, all created 02:48:09–12Z with attempt key `20261204T024809Z`, so the retry's. The only other row created 02:40–03:10Z is `b37ec0d3` (`db-pool-wait`), not a deploy alert. ✅
- **the carrier** — the daily `dt-install-drift` run read the line and raised `1e9ad875-2c21-4b5c-9162-0cf181089eed`, key `deploy-window-refusal:1796352458387281-5951f7c1`, created 2026-12-04T05:21:41.204Z, owner `cc-infra`, warning, metadata carrying the real `register_sha`/`register_blob`. That is the timer working as §3d set it up, 2 h 34 m after the refusal (the next scheduled run).
**⇒ RESULT: O-3 PASSES in the wild on its first occurrence.** Every leg holds against the objects; each read was shown able to hold a positive (the reflog, notice file and alert store all hold the retry's writes 31 s later).
**Not established, and not a leg:** which open window the first attempt left unnamed. The criterion lists the deployer's own output as a read-site, but that output (dt-deploy's `WINDOWS REFUSED` lines) went to OLD Claude's terminal and is not on staging; the journal line records `in_window=unread`. The register did not change between the announcement and the refusal (no `DEPLOY_WINDOWS.jsonl` change in the five commits up to `801ef2e06`), so the omission was in the deployer's list, not a window filed under it. I have asked OLD Claude for the output; it does not change the grade.
**DECISION, taken by Infra Claude:** O-3 closes as PASS. The carried item in §0 is discharged, `#1249` is amended with this result, and `1e9ad875` is resolved with this section as evidence, never acked. Nothing reopens.

## 4. What is unproven, stated as unproven

- **LIMIT-2 (Langston, Step 8): none of the new paths has had a real input.** *Updated 2026-12-02:* the deploy-notice and the stale-alert mint have both now had real input (O-1 §3a; 10 `deploy-window-stale:*` rows all-time, O-2 §3c). **The refusal path still has not had one from someone else:** no exit-5 refusal has occurred in the wild (O-3). Its read-sites are now the deployer's own output **and** the carrier: on 12-02 the installed dt-deploy wrote a real refusal line against my own test window and the installed carrier read it into one owned alert (§3e). At Step 8 every count was from a sandbox or a fixture: parser 52/0 with 15/15 mutants; sandbox 27/27; drift 87/87 with 51/51 mutants; watcher 29/29 with 10/10; gate 16/16.
- **LIMIT-1 (Langston, Step 8): the watcher arms its own heartbeat through the key it supervises.** The heartbeat may never be cited as an independent witness to watcher liveness.
- **The second exit 6 (Langston, gate A):** if the notice append fails AFTER the alerts were raised (a full disk), those alerts have no notice line. Neither the watcher nor the daily check sees them; only the deployer reading the refusal closes them, and their body's promise of an automatic resolve is false on that one path.
- **The weekly hand check (`7164d7ab`, 2026-11-18) will read DIFFERS** until a deploy carries `7429799c9`: it compares the installed dt-deploy with the blob at the RECORDED deploy sha (`77f6fd598`). dt-install-drift compares against the installed sha and reads MATCH throughout.
- **Residuals carried from the scope:**
  1. the unregistered window;
  2. the unguarded deploy path (a hand `git reset` plus `pm2 restart`);
  3. a deleted register row cannot be detected at deploy time (`B-GATE-GUARD`, `#744`);
  4. the daily check's git argv carries the `dt-deploy` substring for a sub-second spawn;
  5. a Codex-owned window gets the alert but no wake from this channel.

- **FOUND IN OBSERVATION, 2026-11-15 (alert `add8e5e1`) — the watcher's heartbeat could never re-arm.** Staging refuses resolve evidence with no reference token (`isValidResolutionEvidence`, `server/services/system-alerts.ts:193`, since `c24599cfa` 2026-07-10). The heartbeat's evidence ("dt-deploy-notice ran at <time> and re-armed") holds none. Day 1 (11-13) passed only because a resolve matching NO row exits before the evidence check; from 11-14 00:00Z the armed heartbeat row existed, every 2-minute run logged `RESOLVE FAILED … resolution_evidence rejected` then `HEARTBEAT NOT RE-ARMED`, `state.json` stayed at `heartbeat_day 2026-11-13`, and the armed alert fired at 26 h — while the watcher itself ran and exited 0 every 2 minutes (journal and `/var/log/dt-deploy-notice/log`, Helsinki). The window resolve has passed only INCIDENTALLY: its evidence carries two Discord post ids, 18-19 digit runs that the sha rule's documented permissiveness accepts (the log shows 0 refused window resolves against 1 real one, `rows=1`, 2026-11-14T21:16:16Z); with short ids it would be refused — the argument for a fixed reference over citing the record sha. **This is LIMIT-2 meeting its first real input — the fixtures' fake staging accepted any evidence.** Rule-24 outcome (1). **Fix (Step 9 iteration):** `resolve_key` prefixes every evidence string with `EVIDENCE_REF = "#1249"`; the suite now runs every evidence string it produced (heartbeat and window, plus a `sha=none` case) through a port of staging's rule, with the old heartbeat text as a positive control; one mutation added. `test_dt_deploy_notice.py` 31/0, `--mutate` 11/11. Langston (Discord, at `ee6fb6048`): the fix is right; the test's rule port held four literal BACKSPACE bytes where `` was meant, so it refused a bare sha and a bare uuid that staging accepts — repaired (no control bytes left); the install pre-granted on that plus this paragraph's correction. Pending: the Helsinki install (hash-compared), and the first post-install run resolving the heartbeat (`RESOLVED … rows=1`) and re-arming — which also resolves `add8e5e1`'s key.

## 5. Owed before close (not part of the observation) — both met

- **OBJ-4 first entries:** NEW Claude files the windows open at go-live (`CC_B_SESSION_TASK_LIST.md` item 2a). ✅ First cc-b entry 2026-11-14 (`B-ALERT-INSERT-CONTRACT`); at close the register holds 27 opens by six owners (cc-b 9, cc-infra 7, cc-a 5, cc-c 4, codex-c 1, codex-infra 1).
- **Langston's gate line:** written through `langston-memory-write` (ledger below). ✅

## 6. Governance files changed

The Step 10 ledger (section 7) is the list; it is transcribed from the governance commits (2026-11-13, and the close on 2026-12-02).

## 7. Step 10 tier ledger (transcribed from the governance commits; close-time changes marked *close*)

CHANGE-CLASS: non_architecture

| # | document | verdict | one line |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | section added: built, installed 2026-11-13, OPEN in observation; *close:* status CLOSED, report renamed |
| T1 | `PHASE_HISTORY.md` | ✅ | 2026-11-13 entry: OPEN, in observation; *close:* CLOSED 2026-12-02, record renamed |
| T1 | `SPRINT_TO_LIVE_PLAN.md` (row 10a) | ✅ | status IN OBSERVATION, Step 10; progress report linked; interim discipline retired; *close:* CLOSED, completion report linked, O-3 carried |
| T1 | `PHASE_19_PLAN.md` | N/A | no row there (a `B-*` batch, not `P19-*`) |
| T1 | shared `MEMORY.md` + `MEMORY_CC_INFRA.md` | ✅ | my position line moved to Step 10; shared file unchanged (no consensus truth moved; the rule lives in `workflow-06`), and measured at 24,583 B, already over cap from another session's edit |
| T1 | the batch `SCOPE` | ✅ | Step 1, with Langston's conditions in §6 |
| T1 | the batch `PRE_AUDIT` | ✅ | r3, Parts C, D and E (the C-7 reversal) |
| T1 | `COMPLETION_REPORT` | ✅ | *close:* this file, converted from the progress report by `git mv`; every citation of the old name updated in the same commit |
| T1 | the `Observation` column | ✅ | two waits: the first real in-window deploy, and the first stale window; *close:* card to `Complete` after Langston's Step-11 confirm |
| T1 | session task lists (`CC_A` / `CC_B` / `CC_C` / `CC_INFRA`) | ✅ mine / N/A ×3 | open-and-stalled row added to `CC_INFRA_SESSION_TASK_LIST.md`; the other three are not mine |
| T1 | Langston's `MEMORY.md` | ✅ | OBJ-4 Step-2 gate line in, paid for by a stale #987 line and a closed batch's mechanics clause; load 143,753 → 143,695 B vs ceiling 143,856 |
| T2 | `SYSTEM_MANUAL.md` | ✅ | usage line gains `--in-window`, plus the exit 4/5/6 meanings |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | `#649` comparator note superseded, new component entry, row `:1366` widened; *close:* the drift row and the component entry gain the per-refusal alert (one per refusal, resolve-never-ack, the marker directory), record renamed |
| T2 | `RUNNING_ISSUES.md` | ✅ | `#1249` annotated (installed, in observation); `#1004` closed for `dt-deploy`; *close:* `#1249` close entry (O-3 home stated), `#744` cite renamed |
| T2 | `CHANGES_AND_FIXES.md` | ✅ | FIX-2026-11-13-B (re-id from -A at close: -A is `B-ENTRY-GATE`'s, `CHANGES_AND_FIXES` FIX-2026-11-13-A); *close:* status line CLOSED, record renamed |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | no phase-level change; the item is a sprint-plan row |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | N/A | no trading parameter or threshold changed |
| T2 | `AUTHORITY_BASELINE.md` | N/A | no constitutional rule changed |
| T2 | `STORAGE_POLICY.md` | N/A | no table or retention changed; the notice file is uncapped by Langston's ruling |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | no trading path changed; the only `server/` change is two `ALERT_ACTORS` rows |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | no asset-class learning |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | no role or review gate changed; the new Step-2 filing duty is a skill line in `workflow-02` |
| T2 | `LANGSTON_ARCHITECTURE.md` | ✅ | change-log row: the deploy-notice watcher runs under `langston` with its own pinned key |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | neither file changed; the deploy rule lives in the `workflow-06`/`02`/`hotfix` skills |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | `CLAUDE.md` untouched |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | nothing removed (`daily_deploy_check.sh` kept, pre-audit Part E) |
| T2 | `MISTAKE_PATTERNS.md` | ✅ | `wrong-object` ×2 (the repo-only absence; the `base_ambiguous` overclaim) |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | declared-`open` row (Langston C-11); *close:* row 39 retired in place to `open-retired` |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | ack/resolve process unchanged; the new keys follow resolve-never-ack |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | board columns and fields unchanged |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | the daily model check did not run in this batch |

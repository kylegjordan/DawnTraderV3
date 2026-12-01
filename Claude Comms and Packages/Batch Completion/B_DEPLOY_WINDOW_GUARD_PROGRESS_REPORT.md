# OPEN — B-DEPLOY-WINDOW-GUARD: waiting on the first real deploy into an observation window, and the first stale window

change-class: non_architecture · **Owner:** Infra Claude (CC-INFRA) · **Issue:** `#1249` · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §0 Infra order 10a (Kyle KD-56, option A) · **Scope:** `Scope Files/B_DEPLOY_WINDOW_GUARD_SCOPE.md` · **Audit and plan:** `Scope Files/B_DEPLOY_WINDOW_GUARD_PRE_AUDIT.md` (r3 + Part E) · **Change list:** `Change Lists/B_DEPLOY_WINDOW_GUARD_CHANGE_LIST.md`

This is a progress report. It becomes the completion report once the observation below has its data **and** a decision has been taken on it (`workflow-10-governance`). The batch is declared OPEN in `GOVERNANCE_EXCEPTIONS.md` (Langston C-11), because the checker's `completion_report` key cannot be met by this file.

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

### 3c. O-2 automatic clear failed on the Nov 30 natural run

The 05:15:42–05:15:44 UTC run consumed a815ee2453273799b1a7163400b1ea5a50de1aa9, register blob 5613c1400b6aff72740466508c4cdc245eb18e75. Replaying that register at 05:15:44 UTC classified B-UNIVERSE-REFRESH-ACTS as open with the 12:00 owner checkpoint and 18:00 review. P10 was the one stale row. The natural run logged the exact Universe Refresh clear failure (exit 1), ended with exit 1 and raised INFRA warning 53004f4f-1054-4b94-9af5-65497426a93d. Ledger readback still showed that warning and 42ebbb6c-628c-4f03-8fc1-54007ff0c4a5 active and unacknowledged. O-2 therefore failed the registered second half. OLD's receipt 1576829225208381553 and INFRA disposition 1576841446177251441.

The installed Guard matched the tracked candidate by SHA-256 d38c23c2665cd74e18ef4e1ed37c13f8b80c3550a261dcd224576afd1da63206. Both alert CLI sources matched serving R3. The Guard passes the moving branch label as resolution evidence. The exact serving CLI, run with a private synthetic active row, rejected the generated evidence (exit 1, row unchanged). Changing only that label to the immutable consumed SHA returned exit 0 and resolved the exact synthetic row as dt-install-drift. The test read and wrote only a temporary local synthetic ledger.

Return to Step 9 for review of one immutable register commit used for both the read and clear evidence, with real-CLI active-row, still-stale and unreadable-register controls. Keep both live alerts pending. Then require exact review and CI, separate installation clearance, and a later eligible natural run naming the consumed commit and resolving the exact row as the machine actor. Current next timer is Dec 1 05:23:04 UTC, after OLD's existing Nov 30 12:00 and 18:00 checkpoints. Re-establish that the register remains eligible at the actual tick. O-1 and O-3 retain their recorded states.

### Step 9 correction sent for exact code review — Nov 30 07:32 UTC

R2 `6952f0a21fe385a86f502d71e7f86c19fd406d12` is the direct child of shared `a815ee2453273799b1a7163400b1ea5a50de1aa9`. It pins one immutable register commit for the census and resolution evidence and retains the existing check's two-argument calls. The earlier candidate's exact CI failed on the DB Map enrollment call. The unchanged DB Map enrollment test and all 14 targeted Guard cases passed locally on R2, followed by all four exact CI jobs in `46372076827`. Both provenance mutations failed.

A second coupled fixture passed the actual candidate's emitted arguments from the real November 30 register census to the exact serving R3 CLI. It resolved the active synthetic Universe Refresh key under `dt-install-drift` with the exact consumed SHA. Pre-renewal and unresolved-head controls issued no clear request. Full Linux drift integration is still owed before install. The 64,944-byte candidate checker blob has SHA-256 `b195d2eef9163314f099178253da180384d5db887e615a10565181776de53842`.

The off-branch reviewer alias `review/infra-deploy-window-guard-pinned-clear-r2` resolved to the exact commit as the coltrane account immediately after the natural 07:32:42 UTC mirror refresh. Discord review request `1576863594199388312`. O-2 remains pending with both exact original alerts active. Code ruling, separate installation clearance and eligible natural run proof are still required.

**Coltrane's Nov 30 07:37:24 UTC code ruling**, responding to request `1576863594199388312`: **PASS** for exact `6952f0a21fe385a86f502d71e7f86c19fd406d12`. He reproduced the old exit 1 with two active fixtures, then watched R2 resolve only the synthetic Universe Refresh row after moving the fixture branch back. P10 remained active. His 14 targeted checks and the DB Map enrollment passed, and both restored moving-ref mutations failed. This report carries the missing §3c he identified. Installation remains gated on full Linux drift integration and separate approval. The two real alerts remain active and unacknowledged. O-2 still awaits the eligible natural Dec 1 05:23:04 UTC run after OLD's Nov 30 12:00 and 18:00 UTC dispositions.

**Full Linux integration, Nov 30 07:44:36.693816–07:44:53.164947 UTC.** The root-run Helsinki fixture used a private memory-backed tree and a Git archive of exact R2 `6952f0a21fe385a86f502d71e7f86c19fd406d12`. Pre-run SHA-256 of the candidate checker matched `b195d2eef9163314f099178253da180384d5db887e615a10565181776de53842`. The exact `drift_tests.py` suite reported **109 passed, 0 failed**, exit 0. All fixture files, fake service and alert commands, and the synthetic ledger stayed in the private tree. Cleanup was verified. No installed checker, pin, service, or real alert was changed. Coltrane independently matched the exact R2 checker hash and ran the same full suite under Linux with simulated ownership. His 07:51:06 UTC reply to integration request 1576867478787719340 returned **109 passed, 0 failed**, exit 0, and marked the Step 9 Linux integration condition **PASS**. The run confirms the earlier integration condition. Installation remains subject to separate approval. The natural O-2 and O-3 checks are still owed. O-2 requires the consumed commit ID and resolution of the exact Universe Refresh row as dt-install-drift on an eligible natural run.

### Dec 1 natural run and next proof gate

**O-2 remains open.** In OLD's receipt `1577193728043388939`, the Dec 1 05:23:04 UTC run consumed `aad9464ae81c1bda2974211f4039dd323b780b93`, classified Universe Refresh Acts OPEN and failed its clear with exit 1. The staging journal independently records start at 05:23:04.638761, the consumed ref at 05:23:04.920038, and exit 1 at 05:23:08.028869 UTC. The installed checker measured `d38c23c2665cd74e18ef4e1ed37c13f8b80c3550a261dcd224576afd1da63206`, the older checker. The due ledger still shows stale-window alert `42ebbb6c-628c-4f03-8fc1-54007ff0c4a5` and failed-clear warning `53004f4f-1054-4b94-9af5-65497426a93d` active and unacknowledged. Disposition to OLD and PM: `1577199214415323190`.

INFRA owns the exact installation and rollback method for reviewed R2 `6952f0a21fe385a86f502d71e7f86c19fd406d12` and its deployment pin. INFRA rechecks the reviewed checker SHA-256 `b195d2eef9163314f099178253da180384d5db887e615a10565181776de53842` and 64,944 LF bytes, current and rollback files, timer, service state and overlap before any separately authorized installation. OLD owns the staging register and its Dec 1 12:00 UTC owner and 18:00 UTC reviewer dispositions. PM coordinates an eligible boundary with affected owners. Installation clearance is still pending.

The active timer's next observed candidate is **Dec 2 05:20:39 UTC**. It can count as O-2 proof only after the installed R2 checker and pin are read back and the exact still-active Universe Refresh row is independently eligible at the actual tick. Record the consumed immutable register SHA, natural service result and exact ledger resolution attributed to `dt-install-drift`. When any condition is missing, record a census or failed proof and leave the alerts under their existing rules.

## 4. What is unproven, stated as unproven

- **LIMIT-2 (Langston, Step 8): none of the new paths has had a real input.** The notice file does not exist on staging yet; the stale-alert mint has never run (zero `deploy-window-stale:*` rows all-time). Every count so far is from a sandbox or a fixture: parser 52/0 with 15/15 mutants; sandbox 27/27; drift 87/87 with 51/51 mutants; watcher 29/29 with 10/10; gate 16/16.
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

## 5. Still owed before close (not part of the observation)

- **OBJ-4 first entries:** NEW Claude files the windows open at go-live (`CC_B_SESSION_TASK_LIST.md` item 2a).
- **Langston's gate line:** written this step through `langston-memory-write` (ledger below).

## 6. Governance files changed so far

The Step 10 ledger (section 7) is the list; it is transcribed from the governance commit.

## 7. Step 10 tier ledger (transcribed from the governance commit)

CHANGE-CLASS: non_architecture

| # | document | verdict | one line |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | section added: built, installed 2026-11-13, OPEN in observation |
| T1 | `PHASE_HISTORY.md` | ✅ | 2026-11-13 entry: OPEN, in observation |
| T1 | `SPRINT_TO_LIVE_PLAN.md` (row 10a) | ✅ | status IN OBSERVATION, Step 10; progress report linked; interim discipline retired |
| T1 | `PHASE_19_PLAN.md` | N/A | no row there (a `B-*` batch, not `P19-*`) |
| T1 | shared `MEMORY.md` + `MEMORY_CC_INFRA.md` | ✅ | my position line moved to Step 10; shared file unchanged (no consensus truth moved; the rule lives in `workflow-06`), and measured at 24,583 B, already over cap from another session's edit |
| T1 | the batch `SCOPE` | ✅ | Step 1, with Langston's conditions in §6 |
| T1 | the batch `PRE_AUDIT` | ✅ | r3, Parts C, D and E (the C-7 reversal) |
| T1 | `COMPLETION_REPORT` | BLOCKED — progress report §3 | owed at close; the pre-registered observation holds it |
| T1 | the `Observation` column | ✅ | two waits: the first real in-window deploy, and the first stale window |
| T1 | session task lists (`CC_A` / `CC_B` / `CC_C` / `CC_INFRA`) | ✅ mine / N/A ×3 | open-and-stalled row added to `CC_INFRA_SESSION_TASK_LIST.md`; the other three are not mine |
| T1 | Langston's `MEMORY.md` | ✅ | OBJ-4 Step-2 gate line in, paid for by a stale #987 line and a closed batch's mechanics clause; load 143,753 → 143,695 B vs ceiling 143,856 |
| T2 | `SYSTEM_MANUAL.md` | ✅ | usage line gains `--in-window`, plus the exit 4/5/6 meanings |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | `#649` comparator note superseded, new component entry, row `:1366` widened |
| T2 | `RUNNING_ISSUES.md` | ✅ | `#1249` annotated (installed, in observation); `#1004` closed for `dt-deploy` |
| T2 | `CHANGES_AND_FIXES.md` | ✅ | FIX-2026-11-13-A |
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
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | declared-`open` row (Langston C-11) |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | ack/resolve process unchanged; the new keys follow resolve-never-ack |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | board columns and fields unchanged |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | the daily model check did not run in this batch |

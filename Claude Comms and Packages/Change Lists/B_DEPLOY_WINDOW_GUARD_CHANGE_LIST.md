# B-DEPLOY-WINDOW-GUARD — CHANGE LIST (Step 4)

| field | value |
|---|---|
| **(i) declared change-class** | `non_architecture` (scope header) |
| **(ii) doc set for that class** | SCOPE — present, `Scope Files/B_DEPLOY_WINDOW_GUARD_SCOPE.md` · PRE_AUDIT — present, `Scope Files/B_DEPLOY_WINDOW_GUARD_PRE_AUDIT.md` (r3 + Part E) · COMPLETION_REPORT — absent, owed at Step 11 · BATCH_CATALOG, PHASE_HISTORY — absent, owed at Step 10 · SYSTEM_MANUAL, SYSTEM_IMPACT_MAP — judged at Step 10 (SIM `#649` and row `:1366` are applicable; System Manual only the usage line `:13448`) · `SPRINT_TO_LIVE_PLAN.md` row 10a — present, updated each step |
| **(iii) Step-2 reference** | `Scope Files/B_DEPLOY_WINDOW_GUARD_PRE_AUDIT.md` at the ref — Step 2 PROCEED (msg `1570874939672764589`), C-12 to C-17 settled in its Part D |

**Commits:** `033d7f6da` (1/3: register, parser, dt-deploy) · `be9ca2128` (2/3: dt-install-drift) · `dd7e4c6f1` (3/3: watcher, sandbox, skills, Part E). Nothing is installed. **Held, not pushed:** the one-line machine actor in `server/services/system-alerts.ts` (shown at the end). It is runtime code, and tonight's joint deploy would otherwise carry it before you have read it.

## GATE A — the deploy path: `scripts/dt-deploy.sh`, `scripts/obs-windows.py`, their tests

**`scripts/dt-deploy.sh`** (98 lines added, 3 removed against `700ea99b5`):
- `:49-58`, a marked CONSTANTS block (paths, branch, `REGISTER_PATH`, `OBS_WINDOWS=/usr/local/bin/dt-obs-windows`, `NOTICE=/home/deploy/dawntrader-deploy.notice`). It is the only part the sandbox swaps.
- `--in-window`, with the four existing refusal arms: missing value, flag-looking value, duplicate, and `--in-window=` (refused by the shared `=` arm).
- **The register check, right after the sha-on-branch check** (C-1, C-2):
```bash
REGISTER_SHA=$(git rev-parse "$BRANCH")
REGISTER_BLOB=$(git rev-parse --verify --quiet "$BRANCH:$REGISTER_PATH" || echo absent)
[ -x "$OBS_WINDOWS" ] || win_refuse 4 "... is not installed ..."
[ "$REGISTER_BLOB" != absent ] || win_refuse 4 "... does not exist at $BRANCH ..."
REGISTER_TEXT=$(git show "$BRANCH:$REGISTER_PATH") || win_refuse 4 "... could not be read."
set +e; WIN_OUT=$(printf '%s\n' "$REGISTER_TEXT" | "$OBS_WINDOWS" "${WIN_ARGS[@]}"); WIN_RC=$?; set -e
case "$WIN_RC" in 0) ;; 4) win_refuse 4 ...;; 5) win_refuse 5 ...;; *) win_refuse 4 ...;; esac
IN_WINDOW=$(... grep -E '^IN_WINDOW ' | cut -d' ' -f2 || true)   # || true: pipefail would trip set -e first
[ -n "$IN_WINDOW" ] || win_refuse 4 "... printed no IN_WINDOW line ..."
```
`win_refuse` prints `register_sha= register_blob= in_window=` on every refusal. Holds (C-4) print `becomes LIVE` / `stays NOT live` from `git merge-base --is-ancestor <landing_sha> "$SHA"`. They never refuse.
- **The notice and the alert, after the dirty-tree check, immediately before `DEPLOYED_SHA=` and `git reset --hard`** (C-12, C-13; reordered at r2 per C-18). **First** `{ : >> "$NOTICE"; } || win_refuse 6` secures the fail-closed leg, so the exit-6 path mints nothing. Then for each window landed in (open or stale): a best-effort `timeout -k 10 "$MINT_TIMEOUT_S" npm run -s system-alerts -- add ... --category governance --severity warning --dedupe-key deploy-in-window:$WB:$SHA:$ATTEMPT_KEY` (C-21; `MINT_TIMEOUT_S=60` in the CONSTANTS block). Its failure or timeout sets `WINDOW_NOTICE=notice-only` and prints `IN-WINDOW ALERT NOT RAISED`. Then:
```bash
printf 'attempt_at=%s attempt_key=%s sha=%s by=%s in_window=%s window_notice=%s register_sha=%s\n' ... >> "$NOTICE" \
  || win_refuse 6 "... although it was writable a moment ago. No deploy step ran, but the alert(s) above may exist ..."
```
- The record gains `register_sha=`, `register_blob=`, `in_window=`, `window_notice=` (12 lines). Every reader picks fields by name (pre-audit A-4).

**`scripts/obs-windows.py`** (new; installed as `/usr/local/bin/dt-obs-windows`): header required; append-only `open | amend | close | hold | release`; unknown keys refused; every window has `review_by`; stale = past `review_by`, `end` or `expected_by`, never blocking; `check` exits 0/4/5; a caller-typed name is never echoed. `OWNERS` is fenced to the derived deploy set and `DEPLOY_ACTOR_LIST` by `server/tests/unit/dt-deploy-actor-parity.test.ts` (12/12).

**Evidence, each with its command** (all re-runnable at the ref):
- `python3 scripts/test-obs-windows.py`: 52 cases, 0 failures. `--mutate`: 15 of 15 refusals removed one at a time, all killed (judged by exit code; my first run had one survivor, fixed with a case where `review_by` passes before `end`).
- `python3 scripts/test-dt-deploy-windows.py [--dt-deploy <path>] [--expect-sha256 <hex>]` (Linux; `TMPDIR` off shared /tmp): **25 of 25 at r3** (r1 was 18/18). Cases (a) absent, (b) malformed, (c) one open unnamed, (d) two open with one named, (e) **worktree copy has no window, HEAD has one ⇒ refused** (C-1); the `=` form; no windows + dirty tree ⇒ exit 3 with no notice; named window + dirty tree ⇒ exit 3, **no notice** (C-13); mint fails ⇒ `notice-only` and the deploy proceeds (C-12); mint succeeds ⇒ `alerted` with the per-attempt key; notice unwritable ⇒ **exit 6, HEAD unchanged, lock released, npm.log empty** (C-18); stale window ⇒ not blocking, `STALE WINDOW`, noticed; **an open window whose text says "stale" prints no `STALE WINDOW`** (C-19); **three holds: in the deploy ⇒ LIVE, side branch ⇒ NOT live, ghost sha ⇒ CANNOT BE DETERMINED** (C-20); **a mint that hangs 30 s is cut off at the 1 s test timeout ⇒ notice-only, run under 25 s** (C-21); parser absent ⇒ exit 4.
- **Mutants of `dt-deploy.sh` run through that sandbox, all killed (r3):** register read from the worktree · notice not secured before the mint (C-18) · bare `' stale '` (C-19) · ghost arm removed (C-20) · no timeout (C-21) · fail-closed mint (C-12) · `--in-window` ignored. Langston re-ran three of his own at r2 (C-18, C-19, C-20); all bit.

**Gate A CLEARED (Langston, r2, msg `1570893221679210630`).** His rulings on the three questions below: (1) stale keeps its notice and wake; (2) minting in the old tree with notice-only fallback is right, given C-18 and C-21; (3) no rotation cap; the watcher joins on the `attempt_key` FIELD (done). **Named limit, for the completion report:** on the SECOND exit 6 (the append fails after the mints, i.e. a full disk) the alerts exist with no notice line, so neither the watcher nor the daily check sees them, and their body's promise that the watcher resolves them is false on that one path. Only the deployer reading the refusal closes them. The questions as asked:
1. **`IN_WINDOW` lists every not-closed window, open and stale.** So a deploy into a stale window still writes a notice and wakes its owner. Is that the intent of your J3(ii), or should stale windows only alert?
2. **The alert runs `npm run system-alerts` in the OLD tree** (before the reset). A tree whose `system-alerts.ts` predates `--dedupe-key` would fail the mint and degrade to `notice-only`. Today's deployed tree has it. Is degrading to `notice-only` the right failure here?
3. **The notice file has no rotation.** One line per in-window attempt, so it grows slowly. The watcher reads the whole file over SSH every 2 min. Is this acceptable as stated, or does it need a cap now?

## GATE B — dispatched separately, after A: `dt-install-drift` and the Helsinki watcher
`comms-infra/staging/dt-install-drift` (staging manifest + per-file 1-day grace + the `deploy_windows` check off the verdict; Helsinki manifest gains the watcher) and `comms-infra/discord/dt-deploy-notice.py` + units. Evidence: drift suite 58/58 and mutations 40/40 (5 new) on Helsinki; watcher suite 22/22, mutations 8/8, every post parsed back through `address_list.opening_addressees`.

## Part E — a reversal to put in front of you, not bury
**C-7's answer was wrong.** A-14 said `daily_deploy_check.sh` had no live reference, but that searched the repo, never the alert store. **A self-chained weekly alert runs it by hand.** The next run is `7164d7ab`, due 2026-11-18T07:00Z; the last runs were resolved by cc-b and codex-b. **It is KEPT, disposition (1)**, with only its display fix. The install will happen right after a deploy whose sha carries the new `dt-deploy.sh`, so its check (3) reads MATCH.

## Held line (not pushed): `server/services/system-alerts.ts`
```ts
  { value: 'deploy-notice-watcher', tag: 'machine', why: 'comms-infra/discord/dt-deploy-notice.py (2-min timer on Helsinki): posts the start and the outcome ... then resolves the deploy-in-window:<batch>:<sha>:<attempt> alert dt-deploy raised, citing the record and the post ids. Also arms and resolves its own daily heartbeat. B-DEPLOY-WINDOW-GUARD #1249 (Langston C-14).' },
```
Actor-allowlist suite with it: 35/35.

## Step 9 O-2 correction, Nov 30

**CHANGE-CLASS:** `non_architecture`.

**READY-AT:** `origin/migration/infra-deploy-window-guard-pinned-clear-r2`. Grade the first child of `a815ee2453273799b1a7163400b1ea5a50de1aa9` on this branch. The dispatch pins the exact child.

| Document set | Record |
| --- | --- |
| Scope | [B_DEPLOY_WINDOW_GUARD_SCOPE.md](../Scope%20Files/B_DEPLOY_WINDOW_GUARD_SCOPE.md), O-2 natural clearing |
| Step 2 pre-audit | [B_DEPLOY_WINDOW_GUARD_PRE_AUDIT.md](../Scope%20Files/B_DEPLOY_WINDOW_GUARD_PRE_AUDIT.md), existing register, alert and writer inventory |
| Change list | This correction section and Gate B above |
| Observation | [B_DEPLOY_WINDOW_GUARD_COMPLETION_REPORT.md](../Batch%20Completion/B_DEPLOY_WINDOW_GUARD_COMPLETION_REPORT.md), §3c and Dec 1 natural return |

### Measured failure

The Nov 30 05:15 UTC natural check used register blob `5613c1400b6aff72740466508c4cdc245eb18e75` from shared commit `a815ee2453273799b1a7163400b1ea5a50de1aa9`. Replaying the actual committed parser at 05:15:44 UTC classified Universe Refresh Acts OPEN and Follow-up Memory STALE. The pre-renewal `22efa944f^` control at the same time classified both STALE. The check recorded `clear deploy-window-stale:B-UNIVERSE-REFRESH-ACTS (exit 1)`. It supplied the moving branch label as evidence.

An isolated active synthetic row in the exact serving R3 alert CLI (`8f97c294e:scripts/system-alerts.ts`) reproduced exit 1 and remained active with branch-label evidence. With the consumed, full commit in the same evidence string, the resolver returned exit 0 for the exact fixture ID `11111111-1111-4111-8111-111111111111` and the latest row was `resolved` as `dt-install-drift`. No-match success cannot prove the write path, so both fixture invocations started against an active matching row. Real staging rows `42ebbb6c-628c-4f03-8fc1-54007ff0c4a5` and `53004f4f-1054-4b94-9af5-65497426a93d` remain active and unacknowledged.

### Modified `comms-infra/staging/dt-install-drift`

`run()` already resolves the source branch to a commit for the installed-file check and run header. It now passes that same object through `check_extra` and `deploy_windows` into the census. If the head is unresolved, the census fails closed and cannot clear a stale alert. The alert class, owner routing and notice-only pass keep their existing behavior.

Before, condensed to the read and resolve statements

```python
def _deploy_windows(box):
    text, err = git(box, "show", "%s:%s" % (box["ref"], REGISTER_PATH))
    # The existing census populates stale and census_ok.
    if text is not None and census_ok:
        now_stale = {"deploy-window-stale:%s" % b for _, b, _, _ in stale}
        for key in sorted(open_alert_keys("deploy-window-stale:") - now_stale):
            why_ = resolve_alert_key(key, "no longer stale in %s at %s (dt-install-drift deploy_windows)" % (REGISTER_PATH, box["ref"]))
```

After, condensed to the same statements

```python
def _deploy_windows(box, head):
    if head:
        text, err = git(box, "show", "%s:%s" % (head, REGISTER_PATH))
    else:
        text, err = None, "branch head could not be pinned"
    # The existing census populates stale and census_ok.
    if text is not None and census_ok:
        now_stale = {"deploy-window-stale:%s" % b for _, b, _, _ in stale}
        for key in sorted(open_alert_keys("deploy-window-stale:") - now_stale):
            evidence = "no longer stale in %s at %s (dt-install-drift deploy_windows)" % (REGISTER_PATH, head)
            why_ = resolve_alert_key(key, evidence)
```

### Modified `comms-infra/staging/tests/drift_tests.py`

The existing deploy-window test section now models a different moving reference and rejects a register read through that ref. It also asserts that the resolver receives the exact pinned commit from the census and that an unresolved head does no register read or clear.

Before, existing positive and negative assertions

```python
_OPEN_KEYS.update({"deploy-window-stale:B-OLD", "deploy-window-stale:B-GONE"})
o = _win(_H + NL + _STALE + NL)
check("windows: an open stale-alert whose window is NO LONGER stale is resolved; the still-stale one is not",
      [k for k, _ in _RESOLVED] == ["deploy-window-stale:B-GONE"] and "no longer stale" in _RESOLVED[0][1], str(_RESOLVED))
o = _win(None)
check("windows: an UNREADABLE register clears no alert (control)", _RESOLVED == [], str(_RESOLVED))
```

After, new assertions following the same positive control

```python
check("windows: the census and resolution cite the same pinned commit, independent of the branch ref",
      _REGISTER_READS == ["%s:%s" % (_PINNED_HEAD, DM.REGISTER_PATH)]
      and _RESOLVED == [("deploy-window-stale:B-GONE", "no longer stale in %s at %s (dt-install-drift deploy_windows)"
                         % (DM.REGISTER_PATH, _PINNED_HEAD))], str((_REGISTER_READS, _RESOLVED)))
o = _win(_H + NL + _STALE + NL, head=None)
check("windows: an unresolved branch head reads no register and clears no alert",
      not _REGISTER_READS and not _RESOLVED and ("WINDOWS", "deploy-windows-register") in DM.CLASSES, o)
```

The 14 Guard cases passed on the workstation, running the committed test section and real parser with Python process launching and POSIX-open flags adapted for Windows. Both single-site regressions failed the new provenance assertion. The first candidate's CI exposed existing DB Map calls to `check_extra(name, box)`. R2 preserves that signature through an optional head parameter. The DB Map binary and Node drift enrollment test passes with its original calls. The exact serving CLI fixture above separately exercises the ledger writer. Full Linux drift integration remains due before any installation.

REVIEWER: guard_claim_review · claim-only · Independently found the evidence validator mechanism and pre-renewal STALE control. Re-derived locally at the two immutable register refs and with the exact R3 CLI fixture. Exit 1 alone also permits actor or ledger errors. The active fixture distinguishes the reproduced evidence error.

**Review ask:** Does the pinned commit carry O-2's register provenance through to the exact clear evidence while preserving the fail-closed behavior for missing or unusable input?

**Natural return:** Preserve both alert rows. After exact code review, all four CI jobs, approved installation and a matching installed digest, grade the Dec 1 05:23:04 UTC natural run only if OLD's Nov 30 12:00 and 18:00 dispositions make the Universe Refresh key eligible. Read the consumed commit and register blob, parser verdict, exact ledger resolution and machine actor. Preserve O-1 pass and the separate natural O-3 refusal requirement.

### Natural return, graded 2026-12-02 (Infra Claude)
The Dec 1 05:23:04 UTC run ran BEFORE the R2 install, so it is graded as the control, not the return: red, `clear deploy-window-stale:B-UNIVERSE-REFRESH-ACTS (exit 1)`, unit exit 1, 29-byte classes file `WINDOWS deploy-windows-alert`, quoted verbatim in the progress report §3c. The Universe Refresh key was eligible on Dec 1 and Dec 2: OLD's amends (register rows 65/66 at 11-30T12:07:04Z, rows 71/72 at 12-01T12:00:30Z) kept the window open through both runs.
The return is the Dec 2 05:22:42 UTC run, the first after R2 was installed (01:55:12Z):
- **Consumed commit:** `e8d4d2c60e602477046fa954dcd05535624ec16c`, quoted in the resolve evidence. Register blob there `5f3d5a730a69adb3fe3e39f57aaffe413e7448a6`.
- **Parser verdict:** `deploy-window-stale:B-UNIVERSE-REFRESH-ACTS is no longer stale - resolved`; `0 stale window(s) and 0 notice-only deploy line(s)`; run verdict PASS, unit exit 0, classes file one newline.
- **Ledger resolution:** `42ebbb6c-628c-4f03-8fc1-54007ff0c4a5` resolved 05:22:44.284Z, evidence `no longer stale in 1-system-manual/DEPLOY_WINDOWS.jsonl at e8d4d2c60e602477046fa954dcd05535624ec16c (dt-install-drift deploy_windows)`.
- **Machine actor:** `dt-install-drift`.
- **Installed digest:** `/usr/local/sbin/dt-install-drift` sha256 `b195d2eef9163314f099178253da180384d5db887e615a10565181776de53842`, equal to the blob at `09d9a9048`.
Langston re-derived the unit, file and alert conditions himself (`1577557335885348905`). O-2's record is therefore FAIL on 11-30 (and 12-01), PASS on 12-02 after this correction. O-1's PASS stands (progress report §3a). O-3, the natural refusal, has not occurred and stays open.

### O-3 carrier install, 2026-12-02 (Infra Claude)
Langston PROCEED `1577591304899268661` on `1309425d2` ("Install both in the same pass and record both"); CI run `46842166694` at `fb4229364` (contains `1309425d2`) 4/4 green per job (TypeScript Check, Test Suite, Build, Docker Build).
Installed in one pass at **2026-12-02T09:01:44Z**, after ANALYST's literal-A deploy (record sha `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016`, deployed_at 09:00:45Z) and with the deploy lock FREE. Both files were extracted from the governance-checker clone at `1309425d2379e74639ae8978876d77a5dd5bb2b3` and their sha256 checked against the expected blob hash before install.
| file | before (sha256) | after (sha256) | = blob at `1309425d2` | mode |
|---|---|---|---|---|
| `/usr/local/bin/dt-deploy` ← `scripts/dt-deploy.sh` | `8835871…` | `e659065cb20649dd8b318a6f1f91d0f405d6e4ae6cadc167ccd4650bececf2e8` | yes | 0755 root:root |
| `/usr/local/sbin/dt-install-drift` ← `comms-infra/staging/dt-install-drift` | `b195d2ee…` (= blob at `09d9a9048`) | `be54c280b260d52579e26a0785c220f2680a41197d6024625857d4749a812cc2` | yes | 0700 root:root |
Deltas installed: `dt-deploy.sh` `f288ca4ff→1309425d2` is only the five-line `logger` in `win_refuse`; `dt-install-drift` `09d9a9048→1309425d2` is +39 lines from `027e1d293` and `1309425d2` only.
`/var/lib/dt-install-drift/installed.sha` gained two override lines (backup `/root/ic_installed.sha.before-o3`):
```
1309425d2379e74639ae8978876d77a5dd5bb2b3 scripts/dt-deploy.sh
1309425d2379e74639ae8978876d77a5dd5bb2b3 comms-infra/staging/dt-install-drift
```
Hand run `systemctl start dt-install-drift.service`: rc 0, `dt-install-drift dawntrader-staging: PASS`, including the new label line `OK deploy_windows: 0 dt-deploy window-guard refusal(s) in the journal since -24h (tag dt-deploy, _UID=1000): none`. That zero is the honest baseline, not a positive control: no refusal has happened since install. O-3 (a natural refusal reaching the journal and the drift label) stays open until one occurs.

### O-3 condition (a): each refusal raises its own alert to cc-infra (Infra Claude, 2026-12-02)
Langston's Step-9 answer (`1577613080039260203`) let Step 10 proceed with O-3 carried, on one condition; he named option (a) as the better one: a non-zero refusal count raises its own alert key naming CC-INFRA, off the verdict, because a refusal is the guard working, not drift.
**What changed (`comms-infra/staging/dt-install-drift`):**
- `read_refusals()` reads the journal as `-o json` and returns one entry per window-guard refusal: `{id, rc, at, reason, fields}`. The id is the journal's microsecond timestamp plus the first 8 hex of sha256(MESSAGE), so the same refusal has the same id on every run that sees it. A journal line that is not JSON is a failed read (STATE `deploy-windows-refusals`), not a skipped line. A byte-array MESSAGE (journald's form for non-UTF-8 text) is decoded. The parse keeps `reason=` whole (it is the last field and holds spaces).
- `_deploy_windows` prints the same OK count line as before, then raises `deploy-window-refusal:<id>` for every refusal not already in `/var/lib/dt-install-drift/refusal-raised`, owner `cc-infra`, with exit, time, reason, register sha, register blob and in_window in the body and metadata. The id is written to that file only after a successful raise, so a resolved alert is never re-minted by the overlapping 24 h window, and a failed raise is retried on the next run. A failed raise is the only part on the verdict: STATE `WINDOWS` / `deploy-windows-alert`.
**Tests (`comms-infra/staging/tests/drift_tests.py`):** count line unchanged; argv pins `-o json`; three refusals give three alerts with distinct keys, each naming Owner cc-infra, exit, reason and register; run stays PASS; a second run raises nothing; the same text at a later time is a new alert; a raise failure is on the verdict, is not recorded, and is raised on the next run; an unrelated dt-deploy line raises nothing (control); a raw non-JSON line is a failed read; a byte-array MESSAGE is read; an empty journal is zero (control); journalctl failing, missing, and no deploy account are each on the verdict; with the register unreadable a refusal is still counted and raised.
**Run as root on Helsinki** (CI does not run this suite): 126 passed, 0 failed, exit 0. Mutants, each judged by exit code:
| mutant | what it breaks | failing checks | exit |
|---|---|---|---|
| M1 no-raise | never calls `raise_alert` | 7 | 1 |
| M2 no-tag | never writes `refusal-raised` | 2 | 1 |
| M3 tag-on-fail | records the id even when the raise failed | 2 | 1 |
| M4 on-verdict | puts each refusal on the verdict | 9 | 1 |
| M5 skip-bad-json | skips a non-JSON line instead of failing | 1 | 1 |
| M6 id-no-time | id from the message hash only | 3 | 1 |
| control | unmodified | 0 | 0 |
**Install plan (after Step-4 PROCEED and CI 4/4):** staging `/usr/local/sbin/dt-install-drift` from this commit's blob (sha256 checked against the blob, `installed.sha` override line moved to this sha, hand run must PASS); Helsinki's copy installed at the same sha in the same pass, before its PENDING-STALE fires on 2026-12-09T00:54:28Z. Both recorded here.

### Step 4 PROCEED on `9d49f9ab4`, and the one change folded in (Infra Claude, 2026-12-02)
Langston PROCEED `1577618509389635594`: condition (a) met; install plan approved as written, including Helsinki at the same sha before its PENDING-STALE (2026-12-09T00:54:28Z). One change to fold into the same install (§9.4 disposition 1), and two record notes.
**The change (`comms-infra/staging/dt-install-drift`, `read_refusals`):** the single `except (ValueError, KeyError, TypeError)` reported every bad line as "not a journal entry", including a line that IS valid journal JSON but lacks a field. The parse now names what it saw: `journal line N is not JSON` · `is JSON but not an object` · `has no MESSAGE` / `has no __REALTIME_TIMESTAMP` (both named if both missing) · `has an unreadable __REALTIME_TIMESTAMP`. Every case is still a failed read on the verdict (STATE `deploy-windows-refusals`), never a skipped line; nothing else in the function changed.
**Tests:** the raw-text check now asserts `is not JSON`; new checks for no MESSAGE (and that it does not say "not JSON"), no `__REALTIME_TIMESTAMP` on line 2 after a good line 1, a non-integer timestamp, and a JSON array. Run as root on Helsinki: **130 passed, 0 failed, exit 0.** Mutant reverting to the merged `except`: **exit 1, 5 checks fail** (all five of the above).
**Record note 1 — `triggers_at` skew (no code change, per Langston):** `raise_alert` stamps `--triggers-at` with the drift run's clock, not the refusal's, so a refusal alert's `triggers_at` can trail the refusal by up to ~24 h (the census window). The refusal's true time is in the alert body and `metadata.at`; a reader sorting on `triggers_at` sees run order, not refusal order.
**Record note 2 — per-refusal keys (Langston adopted them over his single census key):** one census key would let the second refusal be dedupe-swallowed while the first was unresolved. The consequence: a deployer who retries a refused deploy *n* times mints *n* rows, none self-clearing, and cc-infra may resolve such a burst together citing the one refusal they share.

### Condition-(a) install on staging and Helsinki, 2026-12-02 (Infra Claude)
Langston PROCEED on the fold `588a20999` (`1577621830645186711`, he measured both shas himself) and his docstring note, folded into the same install as `39f7698b1` (docstring now says "no MESSAGE key"; code body unchanged from `588a20999`). Pushed `39f7698b115da95282944c55ab4ac9b029de7889`; its own run 46864459319 had Test Suite **cancelled** by a later push, so it does not count. Installed off **CI 46869869766 at `c754efa3b`** (a descendant of `39f7698b1`): TypeScript Check, Test Suite, Build, Docker Build all success.
Blob `comms-infra/staging/dt-install-drift` at `39f7698b1`: sha256 `8cb05fea37efc48acde9b32b97730f709b81faef30ea3f00552705551457a663`. Both hosts held the commit before install (`git cat-file -t` = commit on the staging checker clone and the Helsinki mirror).
| host | before (sha256) | after (sha256) | mode | `installed.sha` override appended | hand run |
|---|---|---|---|---|---|
| staging | `be54c280…` (`1309425d2`) | `8cb05fea…` = blob | 0700 root:root | `39f7698b1… comms-infra/staging/dt-install-drift` | 11:40:47Z → 11:40:49Z, Result=success, exit 0, `dt-install-drift dawntrader-staging: PASS`; self-line `OK /usr/local/sbin/dt-install-drift = … at 39f7698b115d` |
| Helsinki | `d38c23c2…` (`4b7d06970`) | `8cb05fea…` = blob | 0700 root:root | `39f7698b1… comms-infra/staging/dt-install-drift` | 11:41:01Z → 11:41:02Z, Result=success, exit 0, `dt-install-drift dawntrader-agent: PASS` (head `c754efa3b831`, source refreshed 10 min before); self-line `… at 39f7698b115d` |
Staging's refusal census line on the hand run: `OK deploy_windows: 0 dt-deploy window-guard refusal(s) in the journal since -24h (tag dt-deploy, _UID=1000): none`. That zero shows nothing about the alert path; the path is evidenced by the mutation table above (M1–M6), not by this run. Helsinki is installed well before its PENDING-STALE (2026-12-09T00:54:28Z), so Langston's second condition is met. Before-copies kept at `/root/ic_dt-install-drift.before-39f7` and `/root/ic_installed.sha.before-39f7` on each host (rollback = reinstall that copy and drop the last `installed.sha` line).

### S2 install of `6c5f985eb` and the S3 fence, 2026-12-02 (Infra Claude; Langston ruling (B) `1577655085305962579`, S2 `1577688444006830254`)
**The fold.** Langston's S2 CHANGES NEEDED: the refusal lookback `-24h` → `-26h` (the timer fires 05:15Z with `RandomizedDelaySec=600` and `Persistent=true`, so two runs can be 24 h 10 m and more apart; overlap is free because the refusal id is window-independent and `REFUSAL_RAISED` dedupes). Committed `6c5f985eb`; `drift_tests.py` both literals moved. Rig on Helsinki 131 passed, 0 failed. Mutation controls, judged by exit code and restored by sha check: refusal body leg emptied → exit 1, 1 FAIL; window literal back to `-24h` → exit 1, 2 FAILs.
**CI.** Run `46903232410` on `6c5f985eb`: all four jobs **cancelled** by newer pushes, so not green. Run `46903353191` on `9d0459d7e` (contains `6c5f985eb`; empty diff for both files between them): TypeScript Check, Build, Test Suite, Docker Build all success.
**Blob:** `comms-infra/staging/dt-install-drift` at `6c5f985eb` = `8ede8b5f0`, sha256 `0cd1c2c7e35161f2e824de8902cdf1a0250fab85a97112ec2ff2822e77330017`. Both hosts held the commit before install (Helsinki at once; the staging checker clone after its 14:57:46Z fetch).
| host | before | after (sha256) | mode | `installed.sha` override appended | hand run |
|---|---|---|---|---|---|
| Helsinki | `8cb05fea…` (`39f7698b1`) | `0cd1c2c7…` = blob | 0700 root:root, mtime 14:53:34Z | `6c5f985eb… comms-infra/staging/dt-install-drift` | 14:53:35Z `dt-install-drift dawntrader-agent: PASS`, deactivated successfully |
| staging | `8cb05fea…` (`39f7698b1`) | `0cd1c2c7…` = blob | 0700 root:root, mtime 14:57:57Z | `6c5f985eb… comms-infra/staging/dt-install-drift` | 14:57:58Z `OK deploy_windows: 0 dt-deploy window-guard refusal(s) in the journal since -26h (tag dt-deploy, _UID=1000): none`, 14:57:59Z `PASS` |
This also brings S1 (`a1a44fb3e`, `6ae6be3d5`: the criterion and write-back in the refusal body) live; both hosts had run `39f7698b1`. Backups of the replaced file and `installed.sha` are kept as `/root/ic_*.before-6c5f` on each host until Step 11.
**The installed dt-deploy, named (not changed; ANALYST holds `scripts/dt-deploy.sh`, `1577661753947586581`):** staging `/usr/local/bin/dt-deploy` sha256 `e659065c…` = blob `e2dce3380`, the same at `1309425d2` and at the branch head.
**S3 fence.** One journal line as the deploy user (`_UID=1000`), tag `dt-deploy`, in dt-deploy's refusal format with `exit=5`, `register_sha=FENCE-S3`, `in_window=none` and a reason saying it is synthetic; journal time 14:58:19.330019Z. Hand run 14:58:22Z: `OK deploy_windows: 1 dt-deploy window-guard refusal(s) in the journal since -26h (tag dt-deploy, _UID=1000): exit 5 x1`, `PASS`. Alert `20dadb7f-dcfd-494e-b4c9-8c47cd8fad50`, key `deploy-window-refusal:1796223499330035-c8cebe64`, created 14:58:23.075Z, owner cc-infra, body carrying `O3_CRITERION` and `O3_WRITEBACK`; the only `deploy-window-refusal:*` row in the store. Graded legs, each bounded to 14:58:19Z: app HEAD `dffd30c0e` unchanged; newest reflog entry 11:44:43Z; notice file mtime 11:44:43Z; 0 `deploy-in-window:` alerts since, of 84 all-time. **The fence proves the carrier path only; dt-deploy's own refusal was not exercised.** Graded in the batch report §3d.

## Close — 2026-12-02 (Steps 10-11)

**dt-deploy's own refusal, joined to the carrier (Langston's recommended item, `1577744547713384573`).** Against my own test window (`de65fc401`) the installed dt-deploy (`a3b7dd01…`) refused a real deploy attempt: exit 5, app HEAD and reflog unchanged, no notice, no lock, no `deploy-in-window:` alert; its journal line `REFUSED exit=5` at 18:04:56Z was read by a hand run of the installed `dt-install-drift`, which raised alert `5db053bd` to cc-infra. Test window closed `e8a2440f2`. Graded in the completion report §3e.

**Close.** Progress report converted to `Batch Completion/B_DEPLOY_WINDOW_GUARD_COMPLETION_REPORT.md` by `git mv`; every live reference to the old name updated in the same commit (the frozen PM slot-check snapshots and the gitignored `out/` copies keep the old name as records). `GOVERNANCE_EXCEPTIONS.md` row 39 retired to `open-retired`; `BATCH_CATALOG`, `PHASE_HISTORY`, `CHANGES_AND_FIXES`, `SPRINT_TO_LIVE_PLAN` row 10a, `RUNNING_ISSUES` `#1249`, the System Impact Map and my task list carry the close. `5db053bd` resolved with §3e as evidence; `gov-openmaxage:B-DEPLOY-WINDOW-GUARD` (`d1f9a581`) resolved after the push. **Carried:** O-3 in the wild, on the `deploy-window-refusal` alert (report §0).

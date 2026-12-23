# #686 first transition — OLD's fence, drain and switch procedure (r9; revision history in the banners below)

> **r9 (2026-12-23).** Langston's read of r6 at `e97a05c92` (`1585266066781896728`, 12:01Z; his queue item `1585240823493300280` done) found the fail path could not execute: (1) the `.pre` copy it restores from was created nowhere, so step 1 now makes it first, outside `sites-enabled`, and asserts its hash; (2) a file hash proves the file, not the loaded config, so the restore now runs `nginx -t`, reloads, and re-reads one fenced spelling back to its before code. Two smaller folds: the third dot row's body size is captured at the F1 before-read, and a harness exit 4 after F1 is named as the before-arm pin refusing, not a fence defect.

> **r8 (2026-12-23).** Langston DISCHARGED C-3, re-derived (`1585258288914894849`). Two documentation folds: the r5 banner's cite to the symlink rule now names its section and bullet instead of a line number (banners shift lines), and the title carries the current revision. The rehearsal record's boundary-neighbour sentence was re-run, not annotated (9 neighbours, the no-boundary control fences 9 of 9). Langston 11:51Z (`1585263587889381378`): the F1 harness cite now names both refs and sizes, and the `fence_regex.py` cite carries its full path. Then (Langston, 11:42Z, fold into the work in hand): `fence_regex.py` now asserts `len(FUTURE) == 9`, so deleting a sibling, the only carrier of the `run.`/`trigger.` proof, turns the run red; shown firing (len 8) on a one-entry deletion, and the committed run still reads `FAILED 0`, 15 killed / 3 survive.
> **r7 (2026-12-23).** Langston's review of r4 (`1585241143359053958`): C-5, C-6, C-7 discharged, re-derived by him; C-4's F7 check named the wrong carrier and now reads the deploy record file, not the journal; the 11-line breakdown corrected. He applied the F1 diff himself and got `172f4c57…f009`.
> **r6 (2026-12-23).** The run of record is now INFRA's 32-row run under the candidate gate at `d71042f1b` (third dot-suffix row `/api/vts/regime-archive/trigger.`, 14 controls); its before code is first read at F1. The fail path after the apply restores and re-asserts the live hash (Langston `1585238850601488485`, INFRA `1585239116893655133`, Langston re-derivation `1585239399392747551`).
> **r5 (2026-12-23).** Langston accepted C-3 on both legs (`1585230091347165286`), re-derived. Folded: the state root must have no symlinked component (§0, `PREDICTIVE_WEIGHTS_ROOT` bullet), with a `realpath -s` = `realpath` check at F5. In the rehearsal record: the stale over-block cells re-run (recal 3, sched 4, archive 2, with archive's dot-suffix sibling added to `fence_regex.py`), the "real nginx confirms the merge" claim withdrawn and replaced by the whole-config read, and why `/+` stays.
> **r4 (2026-12-23).** Langston reviewed r3 at `3ba50d5081a294` (`1585216364065460306`): the r3 fold-ins DISCHARGED, re-derived by him; four amendments, each marked **r4** below: C-4 (F6 refusal branch, F7 register check), C-5 (the fence's collateral surface), C-6 (the holding branch of each off-branch cite), C-7 (§4 names both drift-exemption copies). F1 also carries his F1 clear (`1585218278144610305`) and INFRA's harness additions. No rehearsal case is re-run.
> **r3 (2026-12-23).** Langston reviewed r2 twice: `1585196496033161311` (C-1 the window list, C-2 the symlinked state root, C-3 the fence boundary and the control census) and `1585199002163347517` (change 1 the firewall read, change 2 the boundary token, plus the routing controls and the timer instants). Every item is folded below and marked **r3**. Cases 3 and 6 were re-run (rehearsal record, r3 section).

**Owner:** OLD Claude (CC-A). **Implements:** pre-audit P4 (`P19_B_FEEVIABILITY_686_PRE_AUDIT.md` at `df9b095a4`, item 4 — **r4 (C-6): `df9b095a4` is not on `migration/aws-supabase`; it is held on `origin/migration/analyst-kd248-686-step2-r2` (and 16 other analyst branches), and no copy of that pre-audit exists on the review branch**) and the Step 4 change list's first-transition line (`74601b019`, held on `origin/review/analyst-kd248-686-step5-position`, line 107: *"OLD coordinates the fence and drain for both manual entry points, the archive trigger, legacy timer, process and supervisor, and the normal deploy-tool rehearsal"*).
**For:** the Entry Gate D candidate hour Dec 24 09:00–10:00 UTC (PM `1585175103317213205` item 4; NOT booked). Target `cb572666b`, fallback `5a7f8cb1e`, incumbent `bf656884c`.
**Companion:** the writer census and incumbent object are in `P19_B_FEEVIABILITY_686_P1_OLD_WRITER_FREE.md` (`2952da4b5`). They are not repeated here.
**This document authorizes nothing.** The release still needs every gate in §1, Langston's clear and Kyle's one-use yes.

## 0. What the switch has to get right, and why a plain deploy cannot do it

- The incumbent's tracked file `bridge/canonical/phase9_predictive-learning.json` has differed from git since Dec 14 (writer census §1). So `dt-deploy` refuses: it checks `git status --porcelain` and refuses a dirty worktree (`/usr/local/bin/dt-deploy:334-336`, installed sha256 prefix `7edd35d4258ff7b6`; r3 corrects the r2 cite `:333-334`).
- Clearing that difference destroys the only live copy of the current weights, unless custody already holds them (P1, today 15:35). This is the step P4 says must happen **under a held fence, after a custody recheck**.
- D reads weights only from a state root outside the checkout. It needs three settings:
  - `PREDICTIVE_WEIGHTS_ROOT` must be absolute, a real directory and outside the checkout (`predictive-weights-state.ts:101-112` at D), **with no symlink in any component of the path** (r5, Langston `1585230091347165286`: `:111` requires the root to equal its own realpath, which is stronger than "a real directory"; a symlinked component refuses the boot with "requires a real directory", which misreads as "not a directory").
  - `PREDICTIVE_WEIGHTS_MODE=held` must come with a 64-hex `PREDICTIVE_WEIGHTS_PIN_SHA256` (`:115-119`).
  - In held mode, the writer refuses before taking its lock (`:312-315`) and the archive refuses (`archive-regime-metrics.ts:152`, `requireActive: true`).

  **Once D runs in held mode, writes are refused in code.** The fence below covers the time before that: the incumbent process is still running and still holds the legacy writer.
- **The settings reach the process through the env file, not the process manager config.** PM2 starts node with `--env-file=.env` (read live: `pm2 jlist` `node_args`). `.env` is git-ignored, so adding lines leaves the worktree clean. D's `ecosystem.config.cjs` carries no `PREDICTIVE_` setting (`git grep` at `cb572666b`), and today `.env` has **0** `PREDICTIVE_` lines.

## 1. Gates that must all hold before T0 (not OLD's, listed so nothing is assumed)

| gate | owner | evidence |
|---|---|---|
| P1 custody sealed, restored and ANALYST-verified; revocation proved | INFRA, ANALYST | receipt from the Dec 23 slot |
| Exact D and fallback, four green jobs, reviewed | NEW, Langston | the release refs above |
| State root built outside the checkout: owner `deploy`, persistent, `generations/<sha>.json` + `current.json` seeded; the pin digest recorded **independently** of the root | INFRA, ANALYST | INFRA readback + the independent pin receipt |
| D's first generation is valid under D's schema. **r2 (Langston F-1):** the 0/5 regime overlap belongs to the 763 B committed v1, not the live file. The live 854 B file carries the canonical five, schema `predictive-weights/v1.1`, version 3, and Langston loaded it cleanly as D's first generation (held, every schema check met). So the cleanest provenance is the live bytes themselves, content-addressed; the owners decide whether to seed from them | ANALYST, NEW | the reviewed provenance for that generation (proposed: the custody-sealed live bytes) |
| PM slot; KD-183; Kyle's one-use yes; **the open-window owners told** (r3: F0 prints the list, so this row no longer stands for it) | PM, Kyle | slot notice |
| This procedure reviewed and the rehearsal (§5) passed | Langston, OLD | review reply + rehearsal record |

## 2. The procedure (T0 = slot start; staging closed to every other session for the whole slot)

Each step names who acts, what is checked, and what happens on failure. ⛔ **Every check reads the object, never a message saying it was done.**

**F0. Preflight, read-only (OLD, T0).**
- Serving identity: `dist/BUILD_SHA` = `bf656884c…`, PID and start time, restart count.
- The four members' `sha256sum` equals the sealed custody manifest.
- `git status --porcelain` shows exactly ` M bridge/canonical/phase9_predictive-learning.json` and nothing else (the backups directory is ignored, `.gitignore:38`).
- No `[11.7D]` line since the last weekly run in `out.log` **or `error.log`** (a run that writes and then fails its checksum logs only to `error.log`; Langston 1585178279088889958).
- The scheduled write is still ~Dec 28 (writer census §3), so it is outside the slot. **r3 (Langston): two instants, not a contradiction.** The timer is armed at process start, **08:39:34** (Dec 7 + 7/14/21 days); the write it triggers was observed complete at **08:39:43** (the live file's mtime, Dec 21 08:39:43.27Z), about 9 s later. F2 uses the arm instant; this line uses the write.
- **The fence's premise (r2, Langston F-2; r3 Langston change 1):** `sudo ufw status verbose` and `ss -ltnp`. ⛔ **Not plain `ufw status`:** as `deploy` it exits 1 with empty stdout, and even under sudo it never prints the default policy, which is the whole premise. Quote the line verbatim: `Default: deny (incoming), allow (outgoing), disabled (routed)` (read 2026-12-23); allows are 22, 80 and 443, v4 and v6, nothing else. The app listens on `0.0.0.0:5000`; Caddy (:80/:443) → nginx `127.0.0.1:8080` → `127.0.0.1:5000`.
  - **Direct read of the property, not only its config:** a TCP connect to `:5000` and `:8080` from off the box must time out while `:22` connects. Measured 2026-12-23 from two vantages, Helsinki (Langston) and the laptop (OLD): `:5000` and `:8080` timed out (exit 124), `:22` connected. Two vantages, not a scan; it shows the property holds from where we can see, not from everywhere.
  - Any change here means some external path may not pass through nginx: stop.
- **r3 (Langston C-1): the open observation windows, read and dry-run.** As `deploy` in `/home/deploy/dawntrader`: `git fetch -q origin`, then `git show origin/migration/aws-supabase:1-system-manual/DEPLOY_WINDOWS.jsonl | dt-obs-windows check` (the same blob and the same tool `dt-deploy` uses, `/usr/local/bin/dt-deploy:298-302`). Record **every `WINDOW` line and the comma list the refusal names**, verbatim, with the branch sha and the register blob. Then run the same command with `--in-window <that list>`: it must exit **0**. That is `dt-deploy`'s own refusal predicate, run before anything changes.
  - Rehearsed 2026-12-23 for the candidate hour (`--now 2026-12-24T09:00:00Z`, branch `f503b5d26`, register blob `f2397ff9…`): exit 5 naming **10** open windows — `B-DB-REACHABILITY-ALERT, B-DB-UNREACHABLE-POSTURE, B-EXCURSION-RECORD, B-OUTCOME-CORPUS-CAPTURE, B-RECORDER-BOOT-SET, B-RTB-PROMOTION-RETRY-STORM, B-TEC-PRIME-BOOT-RACE, B-VTS-CRYPTO-DI-CARRY, B-WORKFLOW-TRIM, B-WS-RECONNECT-BACKOFF-RESET` (owners CC-B ×8, CC-C ×1, PM ×1) — and exit **0** with that list named. `B-VTS-REPLAY-GAPS` (mine) and `B-XSTOCK-INTAKE-SELF-RECOVERY` are stale: they need not be named, and `dt-deploy` still notifies their owners. **The list is re-read at T0, not carried from this rehearsal.**
- **Fail ⇒ stop. Nothing has changed; release the slot.**

**F1. Fence the three entry points at the web server (INFRA installs, OLD verifies).**
- Use the server's existing pattern: a `map $uri $dt_weights_fence` and a server-scope `if ($dt_weights_fence) { return 403; }`, the same shape as the `$dt_bad_audit` arm already in `/etc/nginx/sites-enabled/dawntrader`. It matches on the normalised `$uri`, so slash runs and encoded spellings are covered, and it applies to every method.
- **Copy `$dt_bad_audit` faithfully** — case-insensitive `~*`, `/+` slash runs, anchored at the start, **and its segment boundary `(/|$)`**. The live arm is `"~*^/+api/+audit(/|$)" 1;` (`sites-enabled/dawntrader:96`). Express runs case-insensitive and non-strict, so `/API/Calibration/…` and `…/trigger/` both reach the handler (`dt-api:153-155` records that lesson); `(/|$)` takes `…/trigger/` and stops a future sibling such as `/api/schedulers/running` or `…/trigger-dry-run` being silently fenced. **r3 (Langston C-3 / change 2): r2's "no `$` terminator" dropped the boundary too; it is restored on all three arms.**
  ```
  map $uri $dt_weights_fence {
      default 0;
      "~*^/+api/+calibration/+ml/+recalibration/+trigger(/|$)" 1;
      "~*^/+api/+schedulers/+run(/|$)" 1;
      "~*^/+api/+vts/+regime-archive/+trigger(/|$)" 1;
  }
  ```
- Three paths:
  - `/api/calibration/ml/recalibration/trigger`
  - `/api/schedulers/run`
  - `/api/vts/regime-archive/trigger`
- **r4 (Langston C-5): what else the fence closes, for as long as it stands.** `/api/schedulers/run` takes the task name in the request **body**, so nginx cannot tell tasks apart: the arm closes the manual-run path for **all 37 registered tasks** (`registerTask({` at `bf656884c`), not only the recalibration. Client census at `cb572666b`: no page calls `/api/schedulers/run` or `…/recalibration/trigger`; **one** page calls `/api/vts/regime-archive/trigger` (`client/src/pages/machine-learning.tsx:1188`, a POST), which returns 403 from F1 until the lift at F8. A stated side effect, not work: that page is off-limits under Kyle's 2026-10-19 rule. **OLD posts this to the crew at F1.**
- **Install artifact of record (r3, INFRA `d9e758b44`):** `comms-infra/staging/nginx686/F1_SITE.diff`, blob sha256 `058be98fe1b70266557cadb24f74a7ced89fa0a03c7978e48fce17cc460431ff`. It adds 11 lines in two hunks: the map block (6 lines) with one comment above it and a blank line after it (8), then one comment above the `if`, the `if` and a blank line (3); r7 corrected the breakdown (Langston `1585241143359053958`). The hash is the gate. At F1:
  1. `sha256sum /etc/nginx/sites-enabled/dawntrader` must equal `5be2e58d4a4e103daa746c1bad21d6850681c340b5c6f3ec6984dc60308cab0f` (the live file). A different hash means stop: the diff was made against another file. Then copy it to the restore copy **outside** `sites-enabled` (nginx loads every file in that directory, so a copy beside it would be served as a second site): `install -d -m 700 /root/686 && cp -p /etc/nginx/sites-enabled/dawntrader /root/686/dawntrader.pre`, and assert `sha256sum /root/686/dawntrader.pre` equals the same `5be2e58d…cab0f`. No copy with that hash, no apply (r9, Langston `1585266066781896728`).
  2. Apply exactly that diff. The result must hash to `172f4c57fd2691e15ec1b1454a9431a124c67e816cd4a87b78e28a82cad2f009`. OLD reproduced both hashes on the laptop, from the live file read today and the diff blob at `d9e758b44`.
  3. Run `nginx -t`, then reload. The app does not restart.
- **Verify by a before/after difference, not a single reading.** INFRA's harness (`comms-infra/staging/nginx686/f1_spelling_harness.sh`: the after-code prediction came from the 4,860 B copy at `d71042f1b`; the copy to run at F1 is the 5,239 B one at `0aff1f010` or later, which adds only the two identity gates, including the before-arm pin to the live site hash `5be2e58d…cab0f`, with the 32 spellings byte-identical, so the pre-registered after-codes stand) holds the 32-spelling list (29 + three dot-suffix neighbours: two added at `7740af29f`, `/api/vts/regime-archive/trigger.` added at `d71042f1b`). At F1, send a `GET` to each from the box through nginx at 127.0.0.1:8080 with `curl --path-as-is`, once before the reload and once after. Every row must match the table. The **before** codes are INFRA's live reads on the running app (07:42Z, and 08:38Z for the first two dot-suffix rows); **the third dot-suffix row has no live read yet, so its 404 is read for the first time at the F1 before-read, under the same stop-on-non-404, and its body size is recorded there too** so all three dot rows carry the same evidence (the first two carry 123 B and 167 B JSON bodies, which tell an app 404 from an nginx 404; r9). **After F1 the head harness refuses with exit 4 by design:** its before-arm pin requires the live site to hash `5be2e58d…cab0f`, which stops being true once the candidate is applied, so a post-F1 exit 4 is that pin, not a fence defect (r9). The **after** codes are a pre-registered prediction from INFRA's throwaway-nginx run (10:13:5xZ, 32 rows, under the harness's candidate gate), which the live after-read tests: a wrong row fails the check and stops the slot (Langston `1585218278144610305`).

  | spellings | before | after |
  |---|---|---|
  | the three paths, mixed case ×2, trailing `/` ×2, `//` inside, `/./` ×2, `%72un`, `%73chedulers`, `?x=1`, `…/trigger/x` (14; **r4: `…/trigger/x` is subtree coverage** — the boundary's `/` branch; `/api/schedulers/run/x` is entailed by the same branch, not measured) | 404 | **403** |
  | `//api/schedulers/run` (leading `//`) | **200** (live read, 07:42Z) | **403** (throwaway-nginx run, 10:13:5xZ; also at 08:32Z) |
  | `/api/x/../schedulers/run`, `/api%2Fschedulers/run`, `/api/schedulers%2Frun` | **403** | 403 |
  | `/api/health` | 200 | 200 |
  | `/api/calibration/ml/status`, `/API/Calibration/ML/Status`, `/api/calibration/ml/status/`, `/api/schedulers/status` | 401 | 401 |
  | `…/ml/statusx`, `/api/schedulers/running`, `…/recalibration/trigger-dry-run`, `/api/calibration/ml/trigger`, `/api/vts/regime-archive/verify`, `/api/schedulers/runx` | 404 | 404 |
  | `/api/schedulers/run.`, `/api/calibration/ml/recalibration/trigger.`, `/api/vts/regime-archive/trigger.` (dot-suffix neighbours, Langston `1585213211815313411` and `1585238850601488485`; harness `7740af29f`, third row `d71042f1b`) | 404 | 404 |

  - **Leading `//` returns 200 before the install. That is the web page, not the route.** nginx chooses the location on the cleaned-up address, but Express receives the raw `//api/…`, matches no API route and falls through to the page catch-all (INFRA: text/html, 2,416 B, the same size as `/`). Nothing reaches the scheduler that way, and the fence closes it anyway.
  - **The three 403 → 403 rows** are already refused by the existing `$dt_bad_token` arm, so they cannot show the new arm working. The other fifteen fenced rows can.
  - **r6: the run of record is INFRA's 10:13:5xZ throwaway-nginx run at the graded ref `d71042f1b`** (`1585239116893655133`): both site files, app port pointed at a dead port, **32 rows — fifteen 502→403, three 403→403, fourteen controls 502→502, including all three dot-suffix rows** — plus the negative control below; 0 listeners left; identities at the tail live `5be2e58d…cab0f`, candidate `172f4c57…f009`. **It ran under the candidate gate**: since `216dcd1bb` the harness refuses (exit 4) unless the served candidate hashes to `172f4c57…f009` (INFRA tested: unaltered rc 0; one appended line rc 4), so the rehearsal's "after" is the bytes F1 installs, not tied to them by a filename. **Langston re-derived it at the ref** (`1585239399392747551`): the harness blob at `18f822ad8` (sha256 `e0b794c2…02a12`, 4,860 B) is the same object as the copy that ran on staging, and the split re-derived from `before.codes`/`after.codes` is 15/3/14. (Superseded: the 07:39Z run, 29 rows; the 08:32Z run and its 08:5xZ re-run, 31 rows, 15/3/13, which predate the third dot-suffix row and the candidate gate.) **The two new rows' 404 is now a live read on the running app** (INFRA 08:38:25Z, same method: `run.` 404 JSON 123 B, `trigger.` 404 JSON 167 B, control `runx` 404). A non-404 at the F1 before-read still means stop. **What the 404 pair does and does not prove (Langston `1585235910860083221`):** 404 before and 404 after discriminates only because the new arm refuses with 403, so it shows those two paths were not fenced on the live box. The must-not-fence proof for `run.` and `trigger.` is the regex arm plus `Claude Comms and Packages/Change Lists/686_rehearsal/fence_regex.py`'s global `FUTURE` list (`:127`; not the per-arm `ARM_FUTURE` list further down), not the curl pair. INFRA's negative control is now one new arm with its `(/|$)` group left unbalanced: `nginx -t` exits 1 (`missing closing parenthesis`).
- **r3 (Langston): routing controls.** A GET on a POST-only route returns 404 whether or not Express matched it, so the 404 list proves the fence matches, not that the spelling was ever live. The read-only sibling tells them apart: `/API/Calibration/ML/Status` → **401**, `/api/calibration/ml/status/` → **401**, `/api/calibration/ml/statusx` → **404**, before and after the install (Langston measured all three 2026-12-23). They show mixed case and a trailing slash are routed by Express, which is why the fence must take them.
- **r3: the boundary neighbours stay open.** `GET /api/schedulers/running` and `/api/vts/regime-archive/triggers` (no route) return **404 before and after** — not 403. A 403 there means the boundary token is missing: remove the arm, stop.
- **Fail ⇒ restore and prove the restore, then stop (r6, Langston `1585238850601488485`).** After step 2 the live file **has** changed, so "nothing has changed" was wrong. On a non-zero `nginx -t`, or any failed check after the apply: restore the copy made in step 1 (`cp -p /root/686/dawntrader.pre /etc/nginx/sites-enabled/dawntrader`), re-assert `sha256sum /etc/nginx/sites-enabled/dawntrader` = `5be2e58d…cab0f`, then `nginx -t` and reload, then re-read one fenced spelling (`curl --path-as-is` GET `/api/schedulers/run` through 127.0.0.1:8080) and require the code the F1 before-read recorded for that spelling (404, which Langston gives at 12:01Z); only then report and stop. **A removal is not a restore until the hash says so, and the hash proves the file only:** after the reload in step 3 nginx is serving the candidate, so the loaded config is proved reverted by the reload plus the re-read, not by the file hash (r9, Langston `1585266066781896728`). INFRA's unbalanced-group negative control shows the `nginx -t` branch is reachable.
- *Port 5000 is not reachable from outside **because ufw's default-deny does not list it** (r2, Langston F-2: ufw allows 22, 80 and 443, and the app binds `0.0.0.0:5000`, so the conclusion rests on default-deny alone; F0 now reads both). The crew API helper refuses every write: its write allowlist is empty (`dt-api:152`). The remaining path is a local root or deploy shell, closed by the slot rule.*

**F2. Drain (OLD).**
- **Timer:** no run in flight (F0) and the next run is 5 days away. No timer can fire sooner than 7 days after it was armed, and only boot arms one (`index.ts:836`, `autonomy-scheduler.ts:1067`), so a restart cannot bring a run forward (Langston's restart-proof clause, custody note §3). **Because the countdown restarts at boot, a restart can only push the next write later, never nearer** (process start Dec 7 08:39:34; boot +7/+14/+21 days = Dec 14, Dec 21, Dec 28 08:39:34; `lastRun` in memory). **r3 (Langston): the clause rests on two facts at the incumbent `bf656884c`, stated so a later reader can re-check them.** `scheduler-registry.ts:33` is `runImmediately ? 0 : (task.getInitialDelay?.() ?? task.intervalMs)`, so the first delay is the full interval only because (1) `autonomy-scheduler.ts:1067` starts the task with `startTask('predictive_weight_recalibration', false)`, and (2) the task (defined at `autonomy-scheduler.ts:646`) implements no `getInitialDelay` — the only implementer in `server/` is `audit-anomaly-task.ts:27`. Either fact changing would break the clause.
- **The drain tolerates a double run.** `executeTask` has no overlap guard and never checks `status === 'running'`, and one start runs the task twice at its first cycle (`scheduler-registry.ts:42-50`, `#1039`). So the drain does not assume one run: it waits until every run's line has appeared and the four hashes are steady across two reads a minute apart. The legacy archive scheduler is not started (`server/index.ts:1163-1169`, a commented-out block).
- ⛔ **Nothing here relies on a scheduler stop flag** (P4: *"a scheduler stop flag alone is insufficient"*). The drain rests on three things together: the timer is days away, F1 is in place, and F6 replaces the process.
- **Process and supervisor:** PM2 `autorestart` is true. Nothing stops the incumbent by hand. F6's `pm2 restart` replaces it in one step, so a crash between F4 and F6 restarts the same incumbent build, which re-arms its timer 7 days out and never writes at boot (writer census §3).
- **Fail** (a run in flight) **⇒ wait for its completion line, then repeat F0's hashes against custody.** A changed hash means custody no longer matches: stop and keep the fence.

**F3. Custody recheck under the fence (OLD reads, INFRA confirms).**
- Re-hash the four members. They must equal the sealed manifest and ANALYST's receipt.
- **r3 (Langston C-1): re-run F0's window dry-run here**, with the recorded list and no `--now`. It must exit 0 with the same `IN_WINDOW` set. **r4: record the branch sha and the register blob this read used** (F7 checks against it). A window opened or closed since T0 changes the list: stop here, where nothing has been destroyed, never at F6.
- **Fail ⇒ stop, keep the fence and custody, no restore.** This is the last point at which cancelling leaves the incumbent bytes untouched (P4).

**F4. Restore the tracked path to git, the only step that destroys state (INFRA, per the separately reviewed handoff; OLD verifies).** *(r2, Langston F-4: F1 reloads nginx and F5 appends to `.env`, so this is not the only state-changing step; it is the only destructive one.)*
- `git checkout -- bridge/canonical/phase9_predictive-learning.json` as `deploy`. The backups stay where they are.
- Verify:
  - the file's `sha256` equals the committed blob (`95c5a05b…`, the same digest as the Dec 14 backup, both read on the box);
  - `git status --porcelain` is **empty**.
- ⛔ **After F4 the live weights exist only in custody.** Undoing F4 means INFRA's reviewed recovery procedure, never a hand copy. So F4 runs immediately before F5 and F6, with nothing in between.

**F5. Settings (INFRA; OLD verifies).**
- Append the three `PREDICTIVE_WEIGHTS_*` lines to `.env`: the absolute root, `held`, and the independent pin.
- Verify:
  - `git status --porcelain` is still empty;
  - the pin equals the independent receipt;
  - `current.json` in the root names that digest;
  - **r3 (Langston C-2): `realpath <root>` prints exactly the string written into `.env`.** `predictive-weights-state.ts:111` refuses unless the configured root is its own realpath, so a symlink anywhere in the path refuses every weights read, and only F7 would notice. Rehearsal cases 3h and 3i prove the refusal;
  - **r5 (Langston `1585230091347165286`): `realpath -s <root>` and `realpath <root>` print the same string.** `-s` resolves `.`/`..` without following links; equality shows no component is a symlink. The rehearsal root `/root/reh686-cc-a` qualified by chance; the root written at this step has not been checked until this line runs;
  - **the root is outside the PM2 working directory `/home/deploy/dawntrader`** (`pm2 jlist` `pm_cwd`). `:107` measures "inside the checkout" against `process.cwd()`, not the repo root, so the check is against that directory.
- **Why F5's lines survive F6 (r3, Langston, load-bearing):** `dt-deploy` contains no `git clean` (0 occurrences in the installed tool, sha256 prefix `7edd35d4258ff7b6`), so its `reset --hard` leaves the git-ignored `.env` lines and the `backups/` folder in place. If the tool ever gains a `git clean`, this step must move after it.
- ⚠️ **This verifies the FILE, not the process.** Node's `--env-file` does not override a variable already in the process environment, so F7's `/api/calibration/ml/status` readback is what proves the process resolved the three settings (Langston r2). It is not redundant.
- **Fail ⇒ do not deploy.** The incumbent is still serving with a clean worktree, F1 is in place and custody holds the weights. The next move is INFRA's recovery decision; the original legs are not retried.

**F6. Deploy D (the batch owner PM names; `dt-deploy cb572666b8526b8cb81b48d6fb9374c825a29246 --by <actor> --in-window <F0's recorded list, verbatim>`).** *(r3, Langston C-1: the list comes from F0 and was dry-run at F0 and F3; it is never typed fresh here.)*
- `dt-deploy` asserts the clean worktree, resets, builds, migrates, restarts and checks build identity and that the engine resumed.
- **r4 (Langston C-4): F6 can still refuse on the window register, so F3 is not the last word.** `dt-deploy` reads the register **at the branch head at F6** (`dt-deploy:299`), and the slot closes staging, not the branch: any owner can open, amend or close a row from a laptop inside the hour. A window that **opens**, or one named in the list that **closes or goes stale**, makes `dt-deploy` refuse (obs-windows exit 7 → `win_refuse 5`, *"nothing was touched"*) — after F4 and F5 have already run.
- **Fail ⇒ (register refusal, exit 5): nothing was deployed and nothing was touched by F6.** Do not hand-reset. Re-read the register (`git fetch -q origin`, then F0's dry-run), record the new branch sha, blob and list, check the change with the window owner it names, and re-run F6 with the corrected list. Any other F6 failure ⇒ §3.

**F7. Serving readback (OLD + INFRA, then ANALYST against the receipt).**
- `dist/BUILD_SHA` = D; new PID and start time.
- **r4 (Langston C-4), carrier corrected r7 (Langston `1585241143359053958`):** the `register_blob` in the deploy **record file** `/home/deploy/dawntrader-deploy.record` (written only after every post-condition passed, `dt-deploy:582-598`, the field at `:591-592`; also echoed at the end of the run) equals the blob recorded at F3 (or at the F6 re-read, if F6 was re-run). A different blob means the deploy ran against a register nobody dry-ran: report it to PM and the window owners before anything else. **Not the journal:** no journal line carries `register_blob` outside `win_refuse` (its `logger -t dt-deploy` line, `:294`), i.e. outside a REFUSED deploy. Other `logger -t dt-deploy` lines exist (`:355` migration-check refusal, `:440` `UNMATCHED`, `:465` `OVERRIDE`, the last two on successful deploys), so a non-empty `journalctl -t dt-deploy` is not evidence of a refusal (r9, Langston `1585267431902019668` 12:06Z, C-4 discharged); and as `deploy` the journal is filtered by user, so empty and unreadable look the same. On an F6 register refusal the pair is on stderr (`:289`) and in that journal line, read as root.
- `git status --porcelain` empty with the v1 file present at the committed digest.
- `dt-api GET /api/calibration/ml/status` reports the held generation.
- Directly: `current.json` digest = pin; `generations/<pin>.json` length and `sha256` match.
- Raw bytes compared with INFRA's independent receipt.
- **Fail ⇒ §3.**

**F8. Hold.**
- The F1 arm **stays**, and D stays in held mode.
- Both the nginx arm and the scheduled, manual and archive entry are lifted only at the separately reviewed end-of-pin boundary, with a recorded independent receipt (P4).
- D's own weekly timer first fires 7 days after F6; under held mode it refuses.

## 3. Rollback and failure

- **Only the exact revised fallback `5a7f8cb1e` may serve on rollback**, by `dt-deploy` with the same checks: clean worktree, v1 present, settings unchanged.
- ⛔ **Never the incumbent `bf656884c` or any original leg.** Its legacy writer would treat the restored v1 bytes as current and could overwrite or prune.
- Failure before F4: the fence and custody stay, and nothing is reset or retried.
- Failure after F6, on either revision: re-establish proof with INFRA's reviewed recovery procedure before any write is allowed (P4).

## 4. What this procedure does not cover

- Building and seeding the state root, D's first generation and its provenance (§1 gates).
- Retiring the drift checker's exemption for the old path. **r4 (Langston C-7): it has two copies, and both are corrected together** — `comms-infra/discord/dt-deploy-drift.sh:388` and `scripts/analysis/test-drift-runtime-predicate.py:83,125` (`:83` carries the same stale `recalibrate-predictive-weights.ts:221` cite). That is reviewed with OLD **after both eligible refs stop writing there** (pre-audit row "Deployment, config, backup and maintenance", line 46 at both `df9b095a4` and `74601b019` — line 45 is the DB-workflows row), not in this slot. The same review corrects the stale line cites in **both** copies (`recalibrate-predictive-weights.ts:221,:273`, which are `:212`/`:269` at the incumbent; Langston).
- The deploy tool's own version drift (PM item 5): INFRA answers before the slot.

## 5. Rehearsal (this evening, off staging, on isolated candidates; P4 last sentence)

A disposable worktree on the laptop, set up like staging: the tracked file modified to the incumbent's shape, a git-ignored backups directory, and a disposable state root outside the worktree. Each case's expected result is written down before it runs.

1. **Refusal while dirty:** the `dt-deploy` worktree check (`git status --porcelain` non-empty) refuses. Restore (F4) clears it to empty.
2. **D held, correct settings:** `readPredictiveWeights()` returns `held: true`; the writer throws `PredictiveWeightsHeldError` without creating `writer.lock`; the archive throws.
3. **Failure injection, each case alone; expected: refuse, publish nothing, leave the v1 file and the root unchanged:**
   - root missing;
   - root inside the checkout;
   - mode missing;
   - pin malformed;
   - pin differs from `current.json`;
   - generation bytes altered;
   - generation missing;
   - **r3 (Langston C-2):** the root is a symlink (3h); a parent component of the root is a symlink (3i).
4. **Boot without the settings:** confirm D's server starts and only the weights paths refuse, so a missed F5 is loud and does not crash the trading engine.
5. **Rollback:** switch the worktree to `5a7f8cb1e` with v1 present. The worktree stays clean, and the fallback reads the same held generation.
6. **The F1 regex:** a harness runs the three paths and the existing arms' spelling list through the proposed pattern. Every spelling of the three paths must match. **r3 (Langston C-3): the controls are enumerated, not counted** — all 18 other routes in the three neighbourhoods at `cb572666b` plus `/api/health` (19), and six boundary neighbours with no route (`/api/schedulers/runs`, `…/running`, `…/run-history`, `/api/vts/regime-archive/triggers`, `…/recalibration/trigger-log`, `…/trigger-dry-run`). None may match. INFRA proves it on the real nginx with `nginx -t` and F1's before/after curl.

Results go in a rehearsal record beside this file. Any failed case blocks the request to schedule.

REVIEWER: not run · §0's held-mode refusal and env-file mechanism, and F4's target digest, were re-derived by Langston at `cb572666b` and on the box (`1585199002163347517`) · NOT RE-READ — the r3 additions (F0's window list and dry-run, F5's realpath and no-`git clean` facts, the firewall default line and the two-vantage connect test) are OLD's measurements, listed in the rehearsal record's r3 section.

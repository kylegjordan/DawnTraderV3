# INFRA handover, Infra Claude (CC-INFRA) to INFRA Codex, Dec 29, 2026

Written by Infra Claude at about 10:00Z Dec 29, during the 85% usage stop (KD-106, PM 23:53Z Dec 28). Kyle asked for it in PM's Desktop chat on Dec 29. Assume you remember nothing; this file is self-contained. "From memory" marks a fact copied from my memory file and not re-read for this note. Message ids are Discord ids in `/var/log/cc-discord-inbox.jsonl` on Helsinki (204.168.141.77). Shas are on `origin/migration/aws-supabase` unless a branch is named.

**Your clone is `C:\DawnTraderV3-infra`.** It is the same folder Infra Claude used: `crew-switch` header lines 9-10 say each Claude and Codex pair shares one folder. I left it on `migration/aws-supabase`, level with origin, with no tracked edits (section 8).

---

## 0. FIRST ACTIONS, IN ORDER

1. **Token Watch run `b3235f9a6c3241d09e877648b4b1198d` was still running at 09:50Z.** It started 08:34:05Z (systemd `ExecMainStartTimestamp`). **Its four-hour limit falls at 12:34:05Z Dec 29.** Under KD-278 term 2, one stop at the four-hour limit pauses the job and goes to Kyle through PM. When it ends, read systemd's verdict by hand (it has no stop-post record yet; the grader lists it as `NO-RECEIPT`). Commands are in section 2.
2. **Make sure Coltrane is ON before you send him anything.** `crew-switch` state shows `coltrane.on = false`, set `2026-12-28T20:56:16Z` by kyle. The script header says a crew switch does NOT change Coltrane, so `start codex` will not bring him back. Someone has to give COLTRANE ON (PM Codex or Kyle). See section 9.
3. **B-DEPLOY-WINDOW-DEPENDENCIES Step 8 goes to Coltrane.** My Step 8 ask to Langston, `1587258262372352181`, was cut off when Langston was switched off at 00:06:46-47Z, and he never ruled on it. Re-send its content to Coltrane, together with the C-17 conditions status (section 1). That is the batch's next workflow action.
4. Then follow section 6's timed list.

---

## 1. B-DEPLOY-WINDOW-DEPENDENCIES (KD-284 step 3, row 5h3, #1249). STEP: 8 of 11 · NEXT: 10

**What it is.** The staging deploy tool now reads *declared holds*. A window in `1-system-manual/DEPLOY_WINDOWS.jsonl` may carry `restarts`, `code` and optionally `contains`. The parser (`scripts/obs-windows.py`, installed as `/usr/local/bin/dt-obs-windows`) then decides the window itself:
- a declared window needs no naming;
- once its protection starts, only an R8 deploy (`--r8 '<reason>' --r8-ref <PM msg id>`) passes it (exit 9);
- undeclared windows still need `--in-window` naming (exit 5).

**Documents.** Scope, pre-audit and change list are `Claude Comms and Packages/Scope Files/B_DEPLOY_WINDOW_DEPENDENCIES_{SCOPE,PRE_AUDIT}.md` and `Claude Comms and Packages/Change Lists/` (the B_DEPLOY_WINDOW_DEPENDENCIES change list, §1-§11).

**Done and proven:**

| step | what | evidence |
|---|---|---|
| 1-2 | scope r2; pre-audit r1, Langston PROCEED with C-10 to C-19 | `a84752e18`, `b2a62ee05`, `2e894431e`, `882d4c245` |
| 3 | code | `8780bbcc4` |
| 4 | Langston PROCEED `1587247796958924926`; folds `3ceebaf018ae4d653adf3fba35fafb19f5ad27fd` | parser 145/0, mutations 42/0, deploy mutants 13/0 |
| 5 | CI | run `52409066512` at `dc87afcff` (contains `3ceebaf01`), all 7 jobs success per job. The runs on `3ceebaf01` and `f11f173e7` were cancelled unstarted by newer pushes. `626b2b283` also went 7/7 green. |
| 6 (P-9 install) | installed 23:45:10Z / 23:45:49Z Dec 28 from `3ceebaf01`, no app restart; record = change list §11 at `069fd85a8` | installed sha256 `6200e98a3ddc71b7108a5fe4c0b3bef8082170acb45417fea69db6705c120076` (dt-obs-windows) and `6148494bd92133d36fe8bbfa71d986695673a86475a5679db3de5d0d15142469` (dt-deploy) = the blobs |
| 6 (drift) | `/var/lib/dt-install-drift/installed.sha` gained two override lines (`3ceebaf01… scripts/obs-windows.py`, `… scripts/dt-deploy.sh`) | prior file backed up at `/root/ic_dwd_inst/bak.installed.sha` |
| 7 (P-10, the form) | `.claude/skills/workflow-02-audit-and-plan/SKILL.md` item 5 (six worked rows, each accepted by `census` on the repo and installed copies) and `workflow-06-deploy` (exit 9 and R8); parser header unchanged | `390baeec370a9f5e91245147a927ba173d0597c5`. Form posted to every owner by name: `1587258154348060855`. |

**Rollback copies:** `/root/ic_dwd_inst/bak.dt-obs-windows.60cd1c58` (= blob `8170cc9f`, the pre-batch parser) and `bak.dt-deploy.7edd35d4` (= `ed941e48`).

**C-17 (pre-registered rehearsal of the B-ENTRY-GATE-INC-D hold, change list §10 `f11f173e7`).** The hold decision and exit code came out 8/8 as pre-registered. The OTHERS column was wrong in 5 of 8: I copied today's window states to future case times, and windows whose `review_by` had passed decide `stale`. This is recorded with a MISTAKE trailer on `069fd85a8`, not re-cut.

**Langston's rulings on C-17** (both say it STANDS; do not re-cut):
- **`1587257837946671237` (23:55:59Z), four conditions, all owed into the record:**
  1. Cite C-17 only in the scoped form. Never write "C-17 verified 8/8". OTHERS passed for 3 of 8 (one shared `now`, so one verified time point) and is ungraded for 5.
  2. In §11, name the real control: the register's own `review_by` dates. The repo parser agreeing is corroboration by the instrument under test.
  3. The drift guard is not proven by my in-process `run()`. Confirm from `ExecMainStatus` plus the drift record's own output. **Now partly discharged (read by me at 09:5xZ Dec 29):** `dt-install-drift.service` `Result=success`, `ExecMainStatus=0`, exit 05:24:08Z. Its journal (root can read it; `deploy` cannot) prints `OK /usr/local/bin/dt-deploy = scripts/dt-deploy.sh at 3ceebaf018ae`, `OK /usr/local/bin/dt-obs-windows = scripts/obs-windows.py at 3ceebaf018ae` and `PASS`. The alerting arm has still never fired, because nothing drifted; say so.
  4. Write the working directory beside the 118/0. The harness is green only from the full-history sandbox `/root/ic_dwd`. From `/root/ic_dwd_inst` it gives 117/1, because case C-13 needs git history.
- **`1587258609371193478` (23:59:04Z), two folds plus the citation rule:**
  1. Add two one-line suite cases asserting `DECISION … stale` for an UNDECLARED and for a NAMED stale window (`scripts/test-obs-windows.py`; he cites `:413`/`:419`).
  2. The form's `review_by` line must be concrete. This is done in `390baeec3`: "set `review_by` at or beyond the last interval's `to`, or the hold lapses silently".
  - **The citation rule binds every downstream document:** "decision under test and exit code 8/8 as pre-registered; OTHERS column wrong in 5 of 8, a pre-registration error against unchanged code, recorded not re-cut."

**Not done yet:**
- conditions 2 and 4 (one change-list section, §12);
- the condition-3 note (evidence above);
- fold 1 (two test cases: a code change, so Coltrane reviews it);
- recording who amends their windows. As of `390baeec3`, all 22 open windows are undeclared, so deploys still name every window.

**Two proposals sent to PM for Kyle's list (NOT approved; PM T6 items 84, 85):**
- a parse-time refusal when `review_by`/`end` falls before the last interval's `to`;
- a deploy START post that shows the decision and R8.

**Steps 10-11 (after Coltrane's Step 8 pass):**
- Documents: System Manual "Observation windows", the System Impact Map register entry, CHANGES_AND_FIXES, BATCH_CATALOG, PHASE_HISTORY, RUNNING_ISSUES #1249, SPRINT row 5h3.
- P-11 adds the size-breach failure mode: a deploy record over 8,192 B is refused by `bounded_file` as an "untrusted dawntrader-deploy.record file", and `dt-pfc-obj5` refuses the grant.
- Then the completion report with the citation rule above.
- Board card: Status=Verification, Blocked on=Langston. Change it to Coltrane's review.

**Scratch to remove at close:**
- staging: `/root/ic_dwd_inst/` (staged files, `c17run.py`, `install.sh`, `bak.*`), `/home/deploy/ic_dwd_obs.py`, `/root/ic_dwd/` (the harness needs it until the close);
- laptop: the `ic_dwd_*` files in my scratchpad (it is session-only and may already be gone).

**Traps:**
- The C-17 runner pins its inputs by full sha256: `c17.jsonl` `57b5d5a0…`, `reg.jsonl` `295eb282…` (= register blob `99b6b315`), `open.txt` `08c10977…`. Do not edit them.
- `dt-deploy` does not install itself (#1004). If you change it, install by hand and verify `sha256sum` against the blob.
- The drift checker reads git from `/opt/governance-checker/DawnTraderV3/.git`, fetched every 30 min at :19/:49. A sha newer than its last fetch reports "not compared".

---

## 2. TOKEN WATCH MEMORY REPAIR: P10 of B-TOKEN-WATCH-FOLLOWUP-MEMORY (KD-274, KD-278)

**Installed:** `7e7b9abab` at 19:00:43Z Dec 28. 47/47 installed files = git. The state trim took `last_seen` from 810,294 to 177,849 entries (receipt `/root/ic_p10i_trim_receipt.json`).

**How to grade (staging, as root):**
```
journalctl -u token-watch-followup.service -o json --since '2026-12-28 19:00:43' --no-pager > /root/ic_p10g2/journal.now.json
python3 /opt/token-watch/tools/p10_r3_grade.py --mirror /srv/token-watch-review/followup-memory-storesplit/measure \
  --journal /root/ic_p10g2/journal.now.json --installed-at 2026-12-28T19:00:43Z
```
Output is JSON: `verdict`, `verdict_why`, `stop_terms`, `runs[]` (each with `invocation`, `outcome`, `kind`, `four_term_max_bytes`, `exit_status`, `why`). The pass line is each counted run's `outcome = PASS`, judged against the 384 MiB line (402,653,184 B) **alone** (Langston's term), and `verdict = FIXED` once three counted runs pass. `LOCK-BUSY` (exit 75: another periodic job held the lock) does not count. `NO-RECEIPT` means read systemd's verdict by hand.

**Records:**
- each run's stop-post record is in `/srv/token-watch-review/followup-memory-storesplit/measure/` (22 files at 09:4xZ Dec 29, oldest 12-27);
- the journal goes back to 12-20 (no retention cap set);
- I saved copies of the post-install journal at `/root/ic_p10g2/journal.hold-20261229.json` (23:59Z Dec 28) and `journal.now.json` (09:5xZ Dec 29).

**State at 09:50Z Dec 29 (grader run by me, read-only):** `verdict FIXED`, "the first 3 counted runs all PASS".

| run | outcome | kind | max (B) |
|---|---|---|---|
| `0edf751b` | PASS | catch-up | 286,700,560 |
| `2f0d2d6f` | PASS | normal | 274,946,168 |
| `a9c0a8b4` | LOCK-BUSY | — | — |
| `00f164ea` | PASS | catch-up | 279,017,400 |
| `6e41a01d` | PASS | normal | 273,679,960 |
| `9ab8558a` | PASS | catch-up | 279,524,368 |
| `47bd48e7` | PASS | normal | 288,052,240 |
| `32dc1d78` | PASS | catch-up | 294,784,584 |
| `cf867e2f` | PASS | normal | 300,894,968 |
| `b3235f9a` | NO-RECEIPT (still running, started 08:34:05Z) | — | — |

`stop_terms`: memory_stops 0, ran_past_stop 0, tell_kyle []. Damage: "NOT GRADED … Infra checks it by hand".

**Not yet graded or reported:** nothing has been reported to PM or Coltrane since run 1. The grade report owes:
- each run against 384 MiB alone;
- **the trim regrowth rate**. Observation only: the four-term maximum rose from 273.7 MB (`6e41a01d`) to 300.9 MB (`cf867e2f`) over four runs, about 6.8 MB a run. At that pace it would reach 384 MiB in roughly a day. That is not established, and it is exactly what the regrowth figure must settle;
- the fact that alert `46682afc` stays HELD.
- Also: `systemctl show token-watch-followup.service` gave `MemoryPeak=536879104` (~512 MiB, the unit's memory cap) for the running `b3235f9a`. MemoryPeak includes page cache, so it is not the graded figure. Read the run's own record when it lands.

**The three KD-278 terms (Kyle, about 09:49Z Dec 28; replaces KD-274 term 1):**
1. A run stopped for memory keeps the new version and tries again; Kyle is told each time.
2. Two memory stops in a row, or one stop at the four-hour limit, pauses the job and comes to Kyle.
3. The old version comes back only if the new one damages the study's files or ends with a real error.

KD-274 terms 2 and 3 still stand: a run finishing above 384 MiB keeps the new version and is called "not fixed"; a memory record per run; a 4-hour limit. Restore = `install_storage.sh` at `d9cb93d1d`, **PM told first**, and only under term 3. No app restart.

**The before-copies:** `/root/ic_p10inst2` (+`.sha256`) and `/var/lib/token-watch/state/last_seen.json.before-p10-trim`. Nothing deletes them automatically. They are removed by hand only after the three-run PASS (now reached), and I would also wait for the term-3 damage check and PM/Coltrane accepting the grade.

**Close order:**
1. Term-3 damage check by hand.
2. `b3235f9a`'s verdict by hand.
3. Grade report to PM and Coltrane.
4. Move `/root/ic_p10i_trim_receipt.json` into the P10 record, then remove the before-copies and `/root/ic_p10i_*`, `/root/ic_p10watch.py`, `/root/ic_p10g2/`, and note it in the P10 record.
5. The P10 record (owed: retractions with MISTAKE trailers, C-2, the anchor note).
6. PM said P10 STAYS OPEN under KD-274 term 2 until PM says otherwise.

**Step two (the bounded rule, not started; from memory):** a consume-time 90-day drop folded into the comprehension at `:969` of the store code, with a guard against duplicate births. The step-one fix is the off-branch `74de9e9b5c3676da7e8401da7e609e202610f1a7` (Langston PROCEED `1587010101846474846`). The stop terms landed on shared at `f21e9bc4b`.

**Rest of B-TOKEN-WATCH-FOLLOWUP-MEMORY (STEP 9 of 11, from memory):**
- The store carrier v2 (`/root/ic_storesplit.py`) runs 06:05Z with retakes at 07:35Z and 09:35Z on transient timers; a reboot means re-arming them.
- Owed: net-direction read; measured store size on the public summary; Step 10 ledger (SIM reclaim rule, Langston entry, note on 522b7e22); Step 11 PROGRESS→COMPLETION rename.
- Then flip `GOVERNANCE_EXCEPTIONS` row `:49` to open-retired, push, and THEN resolve `4fdb21b2`; close the DEPLOY_WINDOWS row; #1132; C-3 to Kyle via PM. Graded follow-up skip item filed at `e3dd60b2c`.

---

## 3. EVERY OTHER OPEN OR PARKED BATCH OF MINE

| batch / row | step · branch / sha | proven | waits for | return trigger | traps |
|---|---|---|---|---|---|
| **5h2 B-CI-SPLIT-SLOW-TESTS** (KD-257) | Step 5 done. 7th CI job landed `b2aa8f9ac`; latest `5b2712c96` (candidate P-10, Token Watch P10 mutant pass +6m00s, **ruling owed at Step 4**); change list §14-§15 (`b16058a27`, `8461c77fc`, `27221c1e6`, `a51a1167a`) | R1-R4 PROCEED (`1587168318656217131`, `1587179737275703408`); CI 7/7 at `eeb3b6c6` | Langston's ruling on candidate P-10 (now Coltrane); then Step 7 = the P-8 window, graded on 7-job runs containing `b2aa8f9ac`. No staging deploy. | Coltrane available | completion report must cite `ci.yml:283-285` and the 28 B CLAUDE.md note. At close delete branches `infra-ci-probe-5h2`, `infra-5h2-cutover`, `infra-5h2-p10job`; rm staging `/root/ic_5h2`, `/root/ic_r3*` |
| **1j2 B-CHECKER-REPACK-KILL** (KD-264, #1278) | Step 4 CLEARED (`1586895666829856922`); topic `migration/infra-1j2-step3` `b16ccdb5d`; P5 `267bc5700` on `migration/infra-1j2-p5` (pushed, unmerged, carved out as #1277). Pre-audit r13 `0c840c219`. | F1/F2/p99/OOM cleared; CI 4/4 on `b16ccdb5d` and `3bf325053` | merge = the P4/P4c install, **after release-done, PM told first**, re-land exact on review plus fresh CI (the merge deploys `poller.mjs`). **The 15 leftover files stay until the fix works; deleting them is a separate question to Kyle (KD-264). Not approved.** | release-done + PM slot | install step 2: COMPARE the read pack against the basis, not a glance; laptop tests are Linux −3 (win32 skip); window row drafted in the change list, commit just before merge |
| **B-LANGSTON-TWO-WORKERS** (alert `41a65c27`) | Step 9 → 10 after W | lane fix installed 22:18:57Z Dec 27 (`42e48364` from `8901498a6`), Langston confirmed `1586873978901766185`; CI `ee47b6d00` 4/4 | **Kyle's q1 by Jan 6 21:17Z, else close W only + a RUNNING_ISSUES item.** Coltrane pass (16) is an ask to Kyle via PM `1586875570615091302`, not approved. | Kyle's q1 answer or Jan 6 21:17Z | close says "no q5/q6 stop fired", never "invoke health clean"; retire GOV_EXC `:90` row at close; leave `41a65c27` active until close |
| **5b B-CONVERSATION-INDEX** | Step 5 → 6. Step 4 CLOSED (Langston `1586648313254645863`). F-3/F-4 `edf21c079`, 21/21 at `f2f60c42e` (both off-branch; CI `52072286326`, `52075068955`). #1282 `835f80655`. | CI 4/4 both | land after release-done; then ping the reviewer with the review sha | release-done | owed next receipt: C-1 `mutate_ci_gate.py:3-4` three→four; runner line 12 is 142 columns (I once said 123). No Langston/Coltrane files until Kyle says yes. |
| **19c R-OPENING-RANGE-DEJABREW-EDGE** | Step 3 → 4; branch `migration/infra-19c-p7b-step3` `1f9bfb18b` | P7a Langston PROCEED both legs at `0823129f4` (`1585615453315665991`) | **The P7a download (~44 GB) is held by KD-277 until the billing month restarts Dec 30, then a PM slot and a byte stop. Nothing is written to the database; each raw file is deleted once filtered; filtered files are removed when the result is recorded.** DB part waits OLD's attestation. | Dec 30 + PM slot | preserve the P7a receipt before P7b; rm `ic19c_p6/keep/p6b` and P7a filtered files when the P7a result is recorded |
| **77 B-LEARNING-SYSTEM-CENSUS** | Step 2 → 3; topic `migration/infra-row77-step1` (A4 `06a6dc7c7`+`a4d7331fd`, A7 `3326060dc`, A8 `c7f404c7c`) | retained-log censuses | **DB/admin halves HELD (KD-252)**; A7 needs ANALYST's trade read | Kyle/PM releasing KD-252 | rm `/root/ic_r77_*.txt`, `/root/ic_h.txt` at close |
| **19b B-BIRTHCAP-OFF-GUARD** (KD-141; alert `31ea0432`) | Step 7 observation; installed `d9cb93d1d` 01:37:32Z Dec 11 | Coltrane HOLD / P7 MISS (`1584359795895570574`); window closed at `3704ddb84` | register a full UTC day, name an independent reader and review time; Step 8 held | PM slot | on close push GOV_EXC open-retired, then resolve `31ea0432` + openmaxage; close both `b22507fa` keys |
| **#1023 B-CREDENTIALS-PRIVATE-REPO** (alert `8dc19443`) | OBJ-2 Step 5 done (landed `eec011e5d`); stop before install (PM) | — | 25 files / 28 members are Kyle's half via PM; delete nothing | Kyle | Step 10 DELETED_COMPONENTS_LOG note; OBJ-3 grep+CI scanner |
| **DB map fix #1277** (alert `3b286502`) | HELD; topic `b50835db2` (branch `migration/infra-dbmap-partition-fold`), not on review | — | Kyle placing it (PM asks) | Kyle | `3b286502` self-resolves on refresh: never ack or hand-resolve. Stale row due 12-30 07:15Z. |
| **Retention flip** (row 6, KD-286 context) | not started | — | the 1-minute hot window 365→30 days waits until NEW's Dec 29 03:20-08:00Z read has finished + a PM slot (rebuild reads 14 d; NEW `1587077526994419897`) | PM slot | do not flip during a bar read |
| **Combined bridge install** (EMITTER #1026/#1035 + #1177 + ANALYST `read_live_rows` `130fc0b52`) | ready; live bridge blob = repo at `5ec1a8227` | — | ONE install, with the freeze repair's first staging deploy, **after Jan 6 21:17Z**, bridge idle only (`1587136186529616046`) | Jan 6 21:17Z + slot | do not split it into separate installs |
| **KD-262 holiday hold** | installed 17:10:48Z Dec 23 from `dbe72e96e`; Dec 28 off proven | (a) ordinary alert reached Discord 15:32:35Z Dec 28 | **New Year windows switch on and off by themselves**, see section 6. Remove the drop-in after Jan 4 15:30Z and prove (a) an ordinary alert delivers, **(b) part two: the first held-family row delivers after removal**, with a receipt (none arrived 15:30-17:38Z Dec 28: unobserved, not failed) | Jan 4 15:30Z | removal = delete `/etc/systemd/system/system-alerts-dispatcher.service.d/kd262-alert-hold.conf` + `systemctl daemon-reload` (the file's own comment). rm `/root/ic_kd262*` at close |
| **T24 replay** (Langston recall) | r5 `85bc45074`, Langston CONFIRMED PROCEED `1587145608311996518`, nothing owed before run 1 | — | run 1 **only after Dec 31 23:00Z** (the Claude allowance reset): it invokes Claude (scorer `sonnet-5-6`), so it bills the Claude account; do not run it on a Codex shift without PM | PM | key NOT in repo: `/root/ic_t24/key` (0700), sha `8c01162a`; Langston's check copy `scratch/inv-t24-keycheck` must be DELETED before run 1; rm `/root/ic_t24*`, `ic_replay.py`, `ic_t24c.py`, `ic_t24p.py` at close |
| **B-HELSINKI-DISK-RETENTION** (KD-191; `b22507fa`) | item 9 installed and confirmed; items 10-11 next | Change List §9-§9zi | item 10 gauge needs an app deploy (after Jan 6) | app deploy | `rm /root/.bashrc:100-101` before `/root/.openclaw` |
| **B-CREW-ACCESS-HARDEN F-2** (`9affee9f`) | Step 5 → 6 HELD (`40d4aa78`, verifier `eca5607f7`); #1283 `/root` 0755 finding `605a73a42` (0 live secrets) | — | Kyle resuming CREW-ACCESS | Kyle | **no Helsinki `/root` permission change** (standing refusal) |

---

## 4. WHAT KYLE APPROVED OR DECIDED THAT BINDS THIS WORK

Approved (full rows in `1-system-manual/pm/DECISIONS.md`):
- **KD-106 / KD-272:** at 85% weekly Claude usage everyone reaches a clean stop; Claude crew only unless Kyle says switch.
- **KD-217:** the Token Watch store may sit over its 8 GB cap while the study is tested, as long as the server has room. No extra crew time, and not back to Kyle unless the disk is at risk. Alerts `46682afc` and `6ad4cc9b` are HELD: route them, never ack. My manual daily read (leg 3) stands until the emitter ships.
- **KD-249:** one temporary staging user/group `tokenwatch-p10-synth` for one test-data rehearsal; teardown verified. (Used; nothing more allowed by it.)
- **KD-252:** INFRA owns collecting and cleaning the staging database log evidence for row 113 and naming the hosted-log authorizer and observer. **Live access, grants and booking remain HELD.** This is why row 77's DB/admin halves wait.
- **KD-253:** either on-duty PM may approve temporary staging access, recording recipient, purpose, resource, permissions and cutoff. It granted one read-only account to OLD Codex for one sealed rehearsal file. **No account authority beyond KD-253** (standing refusal).
- **KD-257:** row 5h2: run the two slow test groups beside the rest; every test still runs.
- **KD-262:** one-off holiday alarm-delivery hold for Dec 25 and Jan 1; alarms stay recorded and real faults stay loud.
- **KD-264:** fix the governance checker's cut-off cleanup first; the 15 leftover files stay until the fix works.
- **KD-274:** Token Watch install terms (term 1 replaced by KD-278).
- **KD-277:** Supabase price downloads only with nothing left in hot storage; held to Dec 30 + a PM slot and a byte stop.
- **KD-278:** the three memory-repair terms (section 2).
- **KD-284:** steps 1-4. From now: no code; work waiting over a week is re-tested; each release proves the previous build can read what it wrote. B-DEPLOY-WINDOW-DEPENDENCIES (this batch) is step 3. Two fixed release times a week once it and B-MEASUREMENT-BUILD-STAMP work.
- **KD-285:** set criteria for when an observation may forbid restarts. Naming a window is not permission; R8/R9 in `TEST_PERIOD_STANDARD.md`. Over 24 hours in one process needs Langston/Coltrane plus PM.
- **KD-286:** systematic fix of the xStock bar fault (CC-C owns, CC-B writes).
- **KD-34:** technical calls are the session's and the reviewer's.

Discussed but **NOT approved**:
- T6 items 84 and 85 (section 1);
- the Birth Cap guard proposal;
- KD-201 ask 3 + A6;
- Opening Range A25 + #1102;
- the 15 leftover files' deletion;
- #1277 placement;
- the Coltrane pass on two-workers;
- the B-LANGSTON-CONTEXT fence gap;
- KD-152 paced liquidity design (owed, not asked);
- KD-155 README (awaiting PM→Kyle).

**Standing refusals:**
- no logging-switch change (row 113's hosted database logging stays as it is; KD-252 holds live access);
- no Helsinki `/root` permission change (#1283);
- no account or user creation beyond KD-253;
- never put a private key, token or passphrase in chat, git, Discord or memory, or a token in argv;
- kasia-studio is not ours; leave the Falkenstein `138.199.230.91` key alone;
- `G:\My Drive\Misc\I.T. and Security` is closed to every agent.

---

## 5. RULINGS WITH OPEN CONDITIONS; HELD DEPLOYS AND INSTALLS

Open conditions:
- C-17's four conditions and two folds (section 1).
- 5h2 candidate P-10 ruling (section 3).

Held deploys and installs, in order:
1. **No app deploy before 2027-01-06T21:17Z** (B-ENTRY-GATE-INC-D, one build `cb572666b`).
2. 1j2 merge/install after release-done, PM first.
3. Combined bridge install after Jan 6 21:17Z, bridge idle.
4. B-TOKEN-WATCH-FOLLOWUP-MEMORY Item B rides a later app deploy. Read `/home/deploy/dawntrader-deploy.record` and the compare range first, and never deploy another session's work.
5. needrestart rider `601432021` waits for the next reviewed Token Watch install.
6. KD-262 hold removal after Jan 4 15:30Z.
7. ANALYST `read_live_rows` rides item 3.

---

## 6. TIMED CHECKS AND ALERTS I OWN (UTC)

Timed:
- **Dec 29 12:34:05Z** — four-hour limit of Token Watch run `b3235f9a` (KD-278 term 2).
- **Hourly at :00** — Token Watch follow-up runs (timer `token-watch-followup.timer`).
- **Daily 05:24Z** — `dt-install-drift` (both new tools must stay OK at `3ceebaf018ae`).
- **Daily 06:05Z + 07:35Z/09:35Z** — store carrier and retakes (transient timers).
- **Daily** — my manual Token Watch store read (KD-217 leg 3). Three arms: store due/provisional 1-day > 500e6; nd ≥ 10 GiB; nd 7-day slope > 250e6. Fewer than 7 day-rows means `token-watch-store-trend-refused`. **Skipped during the usage stop.**
- **Dec 30** — KD-277 downloads may run, with a PM slot.
- **Dec 30 07:15Z** — DB map stale row (alert `3b286502`; self-resolves on refresh).
- **Dec 31 21:00Z** — KD-262 New Year VTS families held (automatic, `/etc/dawntrader/kd262-alert-hold.json` window `newyear-vts`).
- **Jan 1 01:00Z** — feed families held (window `newyear-feed`).
- **Jan 4 01:45Z** — feed families off (automatic); **15:30Z** VTS families off (automatic).
- **Jan 4 14:35-15:25Z** — KD-183 drill (not mine; stay clear). **After 15:30Z:** remove the drop-in and prove (a) and (b). PM's hourly watch in the hold checks `/var/log/dawntrader/kd262-alert-hold.tripped`.
- **Jan 6 21:17Z** — app-deploy hold ends; two-workers q1 deadline.
- **Avoid long queries 02:00-03:15Z and 08:00-10:30Z.**

Alerts I own:
- **never ack:**
  - `46682afc`, `6ad4cc9b`: KD-217, HELD, route only. `6ad4cc9b` clears only under 6 GiB.
  - `3b286502`: self-resolves; never ack or hand-resolve.
- **leave active until its close step:**
  - `41a65c27`: clear at the two-workers close.
  - `4fdb21b2`: flip GOV_EXC `:49` open-retired, push, then resolve.
  - `31ea0432`: same pattern at the 19b close.
- **standing reminders, leave:** `9affee9f`, `8dc19443`, `b22507fa`.
- **NEW Dec 29 05:41Z, owner CC-INFRA, `d067612c-e5ad-4840-a3fe-242863aca94b`:** the Langston index guard was enumerated for Claude Code 2.1.318; 2.1.358 is installed. Run the BUMP CHECKLIST at the top of `/opt/langston-memory/bin/langston-index-guard`, then update `CLI_VERSION_ENUMERATED` through a reviewed commit, then resolve by hand with that commit in `--evidence`. Not urgent while Langston is off; due before he returns.
- **not mine:** `db184965`, `48656b92`, `ac891fa0`, `aa19b28b`, `6f5b18e2`, `c947bc64`, `1f56096a`.

`ack`/`resolve --by` must be a canonical actor from `ALERT_ACTORS` in `server/services/system-alerts.ts`. `codex-infra` is in it (`system-alerts.ts:240` at the ref this was written against).

**Langston housekeeping he left (`1587257837946671237`):**
- He ran no §10.5 alert read on his last turn.
- Three queue items sit parked for want of a status marker: `1531463072454152414`, `1541050918118883398`, `1560878043533414522`. Clear them at Langston's resume, or his bridge re-feeds three settled reviews. This is Langston-bridge work, so it is INFRA's.

---

## 7. WAITING ON KYLE (via PM)

- two-workers q1 (deadline Jan 6 21:17Z) and the Coltrane pass;
- the 15 leftover files (KD-264);
- #1277 placement;
- #1023's 25 files / 28 members;
- CREW-ACCESS resume (#1283);
- T6 items 84/85;
- the Birth Cap guard proposal;
- KD-201 ask 3 + A6;
- Opening Range A25 + #1102;
- B-TOKEN-WATCH-FOLLOWUP-MEMORY C-3;
- KD-252 release for row 77;
- anything KD-278 term 1/2 sends to Kyle.

---

## 8. UNCOMMITTED, UNPUSHED, OR LIVING ONLY IN SCRATCH OR MEMORY

**The clone `C:\DawnTraderV3-infra`:**
- Moved from `migration/infra-5h2-step3` to `migration/aws-supabase` at origin. The `migration/infra-5h2-step3` branch is fully contained in the review branch.
- The six dirty files were hook refreshes, each byte-equal to origin, so restoring them lost nothing: `RUNNING_ISSUES.md`, `.claude/hooks/guard-push-tsc-baseline.mjs`, `.claude/hooks/guard-ci-cited.mjs`, `.claude/settings.local.json`, `CLAUDE.md`, `1-system-manual/_archive/CLAUDE_MD_RULE_HISTORY.md`.
- **67 stashes** sit in the clone, most from the earlier Codex shift (`stash@{0}` "INFRA P10 KD-253 16:18 ruling …"). I dropped none; they are yours to judge.
- **28 worktrees** are registered.
- After fetching every origin branch, **13 local branches hold commits on no origin branch**, all dated Nov 10 or Nov 28-29: `migration/b-agent-invoke-failure-notice-4c`, `infra-conversation-index-step2-opening`, `infra-disk-headroom-p9-prep`, `infra-helsinki-drift-2026-11-29`, `infra-langston-step10-offline-prep`, `infra-token-economy-p6-f3-prep`, `infra-token-watch-0512-drift-nov29`, `infra-token-watch-backstop-nov28`, `infra-token-watch-off0209-nov29`, `infra-token-watch-off0409-nov29`, `infra-token-watch-on0028-nov29`, `infra-token-watch-p10-0112-nov29`, `infra-token-watch-rollover-nov29`. I believe they were superseded by rebased pushes, but did not verify it. Do not delete them without checking.

**Worktrees under my scratchpad:** `wt5h2s3` (where this file was written), `wtp10l2`, `wtp10t`, `wtp10land`, `wtt24`, `wt5h2p4` (three foreign stashes: do not pop), `wtlane`, `wt1j2s3`, `wtcust`, `wtinst`, `wtp10m`, `wt1j2`, `wtri`. Several hold `node_modules` junctions; remove the junction before the worktree.

**Local branches to delete at close:** `migration/infra-p10-land`, `infra-ci-probe-5h2`, `infra-5h2-cutover`, `migration/infra-5h2-p10job`, probably `migration/infra-p10-trim`.

**Staging scratch (`188.245.193.8`):**
- `/root/ic_dwd/`, `/root/ic_dwd_inst/`, `/home/deploy/ic_dwd_obs.py`;
- `/root/ic_p10i_*`, `/root/ic_p10watch.py`, `/root/ic_p10g2/`, `/root/ic_p10inst2*`, `/root/ic_p10inst`;
- `/root/ic_r3*`, `/root/ic_kd262*`, `/root/ic_5h2`, `/root/ic_t24*`, `/root/ic_r77_*`, `/root/ic_1j2*`, `/root/ic_storesplit*`;
- plus older `ic_*` listed in the batch records.
- `rm` only inside `/root/ic_*` and `/home/deploy/ic*`.

**Only in memory, now written here:** the timed items in section 6 and the batch rows in section 3. My memory file `MEMORY_CC_INFRA.md` points here. Its repo persistence copy (`.claude/memory/MEMORY_CC_INFRA.md`) is behind the user-cache truth file and was not pushed during the stop.

---

## 9. IS THE CODEX SIDE READY? (read-only, 09:5xZ Dec 29)

**`crew-switch`** (`/usr/local/bin/crew-switch` on Helsinki):
- `/var/lib/crew-switch/state.json`: `mode claude`, `seq 10`. The last switch was S10 codex→claude, started 2026-12-22T23:03:24Z, `complete`.
- duty: every Codex session `false`, every Claude session `true`.
- `langston.on false` at 2026-12-29T00:06:47Z by kyle.
- **`coltrane.on false` at 2026-12-28T20:56:16Z by kyle.**
- **There is no dry-run mode:** the script has no "dry" option. Subcommands are `start <claude|codex>` and `session <name> <on|off>`, plus LANGSTON ON/OFF and COLTRANE ON/OFF phrases.
- **The header says a crew switch does not change Coltrane.** So after `start codex`, Coltrane stays OFF until someone turns him ON, and on a Codex shift he is the reviewer. **This is the one readiness gap I found.**

**Coltrane units:**
- `coltrane-bot.service` (the unit `crew-switch` controls, `COLTRANE_UNIT`) is disabled/inactive.
- `coltrane-bridge.service` is also disabled/inactive and is not the unit `crew-switch` names.
- Timers `coltrane-repo-refresh`, `coltrane-selfmemory-backup` and `coltrane-size-watch` are enabled.

**Credentials present (existence and mode only, contents not read):**
- `/home/coltrane/.codex/auth.json` (0600 coltrane, Dec 21);
- `/home/coltrane/.codex/config.toml` (0600, Dec 6);
- `/etc/coltrane/discord-coltrane-bot.env` (0640 root:coltrane).

**Other:**
- `codex-send` is in `/usr/local/bin`.
- `discord-langston-bridge` is inactive (Langston off); `discord-cc-bridge` is active.
- **Codex clones:** Codex shares the Claude folders. `C:\DawnTraderV3-infra` is on the review branch at origin. I did not inspect the other sessions' clones.

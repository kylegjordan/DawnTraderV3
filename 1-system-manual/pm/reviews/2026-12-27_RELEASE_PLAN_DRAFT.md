# Release plan after January 6 — PM r4 (T28), agreed by the group

**Status:** agreed by the owners and Langston (1586850752167411904, 2026-12-27T20:58:23Z). Nothing here gives a deploy slot: each release date is Kyle's (KD-273 covered December 27 only).
**Earliest deploy:** after 2027-01-06 21:17Z (Entry Gate D sessions). Serving build `cb572666b`.

## r4: Langston's verdict on the pairs (1586850752167411904, 2026-12-27T20:58:23Z)

**All six pairs: one build is acceptable. No half waits for R2.** What travels with that:

1. **9j before 8a and 8b.** He re-derived this pair himself: 9j's check reads two log lines (`trade-safety.ts:816`, `active-execution-engine.ts:7277`) and no 8a commit touches `trade-safety.ts`. The table below answers the rollback question in that cell; the answer to point (2) is the last sentence of `e8ff26137`: 8a's rows are a cross-check only, never the counted record.
2. **121 after 99: 121 does carry a migration, and it depends on 99's.** `2026-12-13-b-epoch-ledger-basis-check.sql` adds a fifth allowed value to the check 99's first migration creates. In one build the MANIFEST order satisfies it. R1's own CI run on the picked tree is what proves it, because the migration runner refuses any mismatch between MANIFEST and the directory and the #707 re-date pick edits a MANIFEST line.
3. **2a to 2d: met, read conditions confirmed.** Kyle's yes is needed. Quote KD-185 to him rather than paraphrase it: it "amends KD-87's start, not its staging order". The one deploy limit it sets is that 2a waits for the Entry Gate close.
4. **99a after 2d is not a second question for Kyle.** He delegated the placement ("Slot it in wherever best"); "after 2d" was PM's placement, and what matters is that it lands before row 100, which R1 does.
5. **Not marked as read by him in this ruling either:** the position numbers and #961's rollback pick. The release owner checks both when R1 is built.
6. **One line for R1's deploy record:** calibration epochs only move forward. Rolling back R1 costs further epoch steps on every cell 99, 121 and 99a move; it does not restore the earlier epoch. The rollbacks run in reverse MANIFEST order.

## r3: Langston's ruling folded (1586836022719680687, 2026-12-27T19:59:54Z)

1. **Fact 2 confirmed (his "fact 1"); #686's code goes on the shared branch before any cut.** He re-derived it from the commit's parents and a comparison of all 47 files. No new slot and no extra approval: his Step 4 review plus CI, inside the open #686 batch (KD-248). ANALYST confirmed the same by blob hash (1586824531232817203).
   - **The regression would be silent.** The drift checker exempts the weights file (`comms-infra/discord/dt-deploy-drift.sh:388`, `scripts/analysis/test-drift-runtime-predicate.py:83`; read by PM). A cut without #686 would pass R1 and then block R2 about a week later. The tracked file is 763 B, version 1; the live one is 854 B, version 3.
   - **Size of the pick:** four files added; five that apply whole; `autonomy-scheduler.ts` per hunk at head and whole at the cut (Langston 1586836850868486227: one comment line differs at head); `routes.ts` two hunks, five lines, the only surgical edit.
2. **R1 = `c070c3dbc` plus the four picks: PROCEED, with two conditions.** (a) That exact tree has never existed, so it needs its own four green CI jobs before it is called R1. (b) R1's deploy record carries a table: per batch, the one check to read first if something goes wrong.
   - For the record, not a gap: `archive-count-estimate.ts` (2 lines) and its test (1 line) also differ from the serving build at 164; the shared branch's table list is a superset.
3. **Reading checks in order is not enough by itself.** For each pair, one line saying which of these holds, and on what evidence: (1) the second half cannot change what the first half's check measures; (2) the first check's failure would still mean something once both are live; (3) the order is not itself a Kyle decision about deploying in sequence.

| pair | (1) and (2), from the owner | (3), read by PM |
|---|---|---|
| 2a, 2b, 2c, 2d | NEW: met, with three read conditions below | Kyle approved this sequence: KD-87 (2a ahead of 172), KD-94 (59g4 and 59g4a after 2a and 2b), KD-185 (staging order unchanged). One build needs his yes |
| 9j (2a) before 8a and 8b | NEW: met, neither changes the refusal fields or summary line 9j's check reads. ANALYST (1586839248810803303): 8b no; 8a only if 9j's post-claim refusal count were read from `execution_attempt_audit`. NEW (1586840352151576699, `e8ff26137`): it is read from the `GUARDRAIL_BLOCK` log line (`trade-safety.ts:816`), which no 8a commit touches, so met. A failed 9j check means rolling R1 back whole to `cb572666b`, because 8a's writer sits inside 9j's code | no Kyle decision found; the plan rows and exceptions rows set it |
| 99a after 2d | NEW: met, 99a touches only the VTS runner and its own migration | Kyle approved KD-240, whose text puts the deploy after 2d; his words were "Slot it in wherever best". One build needs his yes |
| 121 after 99 | NEW: met where 99's first migration is applied; 121's outcome logs under its own name | KD-207 r4 puts them together ("99/121"), before 101m and 100; no sequence between the two found |
| 99b, 99c | settled (F-2) | settled |
| 118 after the first release | met: it is in R2 | met |

   NEW's evidence: 1586837868620292188, cites at `f529bcc6a`; PM re-read the main ones. Langston's verdict is in r4 below. Read conditions that travel with R1:
   - **2a's Step 7 read leaves out any cycle with a `SETTINGS_STALE` refusal or a live promotion-pause alert** (2d can pause promotions, which would look like "no park"). NEW adds this to 9j's Step 7.
   - **2c's positive control comes from a running process, not a boot-time outage:** the page is armed only after the boot wait (`index.ts:782` after `:66`).
   - 2b's failed prime still exits through its own path (`index.ts:371`).

   PM brings the 2a to 2d question to Kyle inside the plain-language plan. 99a goes in as context only (r4 item 4).
4. **#686 does not need the first-transition procedure again, as long as R1 carries its code.** R1 owes: read the three `PREDICTIVE_` settings back after the restart and before the first weekly boundary, and check the state root's real path; if the pin is still held, say in the record that refused archive reads are expected; **roll back from R1 to `cb572666b` only, never `bf656884c` or any build without #686**; and the later review that retires the drift exemption names R1 as a third eligible ref (procedure §4, ANALYST with OLD).
   **#686's code is on the shared branch, reviewed:** `4ead9919a`, PROCEED 1586848002075795737; Step 5 must show 15 cases executed on Linux.
5. **Not read by Langston, so still open:** the position numbers, #961's rollback pick and the #707 re-date pick.

## r2 proposal (2026-12-27T19:02Z, for Langston; the r1 table and the answers below are its inputs)

**Positions** are first-parent commits after `cb572666b` that touch `server`, `client`, `shared` or `drizzle`, 0-based; 287 at `a60feb6de` (18:55Z).

### Two facts r1 missed
1. **No cut before position 162 contains the serving build.** `cb572666b` was joined to the shared branch at `ee39896e2` (Dec 21). A plain cut at 115 (r1's R1) lacks 13 serving app commits: 11 of B-NETEV-REFUSAL-INSTRUMENT, plus `5a7f8cb1e` and `cb572666b`. A plain cut at 153 or 154 (r1's R2) lacks the last two. So R1 and R2 as drawn would remove running code.
2. **The #686 learned-weights protection is on NO cut, including the head.** `ee39896e2` kept the first parent's files byte for byte, so it joined the history and not the code.
   - Absent at head: `server/core/archival/predictive-weights-state.ts` and its three tests.
   - Still the pre-#686 version at head: `recalibrate-predictive-weights.ts`, `archive-regime-metrics.ts`, `routes/calibration.ts`, `scheduler-registry.ts`, `regime-archiver.ts`; and the #686 lines of `autonomy-scheduler.ts` and `routes.ts`.
   - Effect: any release cut from the shared branch goes back to the weekly job that writes the learned weights into the checkout (`recalibrate-predictive-weights.ts:25`), which is the #686 defect, and stops reading the held weights.
   - `git merge cb572666b` will NOT bring it back, because git already counts it as merged. It has to be applied as a change (`bf656884c..cb572666b`, the #686 files) and reviewed on the shared branch.
   - Why it is so: the join commit says it is a review-only placement and that shared placement needs its own approval. The step that brings the code over was never recorded as owed. It belongs to the open #686 batch.
   - Not lost: Increment D's own files are on the branch (`entry-gate-evidence.ts`, `rtb-refresh-service.ts` and `central-clock.ts` match the serving build; no D line is missing from `ready_to_buy_service.ts` or `signal-orchestrator.ts`).
   - Checked at 164 for every app file changed in `864127d7c..cb572666b`: no other file still holds its older version. The 15 lines of `active-execution-engine.ts` that differ (`auditSignalId`) were removed on purpose by 8a (`60a4db0d4`).

### Before any release
| what | owner of the open batch | note |
|---|---|---|
| #686 code applied to the shared branch | #686, CC-C | open batch, no new slot; Langston's review, then CI |
| KD-276 freeze repair | scan stalls, CC-C | on top of `cd1a59a2e` and `35fa803be`; whether it starts now is with Kyle |
| 87a's section D read of the Nov 7-10 pause rows | 87a, CC-C | must run before 8a deploys, because 8a starts a 45-day sweep on that table; else it reads the archive copy (1586602815759851571) |
| 9j live before 8a and 8b | 9j is 2a, CC-B | same build in R1, so 2a's first check is read before 8a's and 8b's |
| #707 migration re-dated | #707, CC-C | its migration is inside every cut from 134 |

### Three releases
| release | cut | carries | quiet time after it |
|---|---|---|---|
| **R1** | shared branch at 164 (`c070c3dbc`) plus picks: #686, the freeze repair, the #707 re-date, #961's rollback `f95a7487f` | 2a to 2d, NETEV, 99 with 121, 8a and 8b, VTS replay gaps, 103's capture, 99a, 185's code, #1023, alert-lock reclaim, #961, #1073, 196a | 2c asks for 7 days and 2a for 72 h; replay bars deploys 03:55Z to the end of the 04:00Z run for a week. `dt-deploy` change `6e74c4b59` is installed by hand before the next release |
| **R2** | shared branch at 195 (`3955a7f05`) plus the same picks | 104, 118, 120, 106, 119, 99b with 99c | 99b needs 48 h of paper on one build, extendable once to 7 days; 118 needs the first 03:00Z refresh |
| **R3** | shared branch head, no picks | 123 P6, 124c objectives 6 and 9, 107's code, increment E, 114, #707, 52a, 115, 65, 19a, 2a0j, 3b, 3c, 87a, #1281 | 65 needs 1 to 3 days on one process; 87a about 2 days |

- **Why 164 and not 115:** it is the first point after 162 that is also a clean batch boundary (185's follow-up `c070c3dbc` travels with `faa184eed`). It needs picks and no merge. A build at 115 would need a hand merge of 47 changed files with the serving build, which is a tree nobody has tested.
- **Cost of 164:** R1 is 165 app commits instead of 116, so a fault is harder to trace to one batch. The alternative is fewer batches in R1 through a hand-made branch, at the cost above.
- **R3 gates:** Kyle has seen the 124c design, or objectives 6 and 9 are backed out; increment E waits for D's January 6 result; 2a0j's one-row-per-mode reads R-1 and R-2 are done first.
- **Timing:** R1 no earlier than Jan 6 21:17Z and only when the table above is green. R2 about 7 days after R1. R3 after 99b's read closes.

### Asked of Langston
1. Do you agree with fact 2, and that the #686 code goes back on the shared branch before any cut?
2. R1 at 164 with picks, or a hand-made branch at 115 merged with the serving build?
3. These pairs are ordered one after the other and would arrive in one build: 2a, 2b, 2c, 2d (KD-185); 9j then 8a with 8b; 99a after 2d (KD-240); 121 after 99; 118 after the first release is verified (kept in R2). Is one build with the checks read in that order enough, or must any first half be live and verified before the second ships?
4. Does #686 need its own release procedure again for R1 (state root, held mode, the nginx fence), or does R1 simply carry the same settings?

## Facts read (2026-12-27 12:51Z, `git log --first-parent cb572666b..origin/migration/aws-supabase`)
- 274 first-parent commits touch `server`, `client`, `shared` or `drizzle`. The code of nearly every waiting batch is already on the shared branch, in the order below.
- `cb572666b` was cut as a side branch from `bf656884c` (parents `5a7f8cb1e`, then `bf656884c`). A release can be cut the same way: a side branch off the serving build, or a point on the shared branch.
- A cut at a point on the shared branch carries everything before it. A side branch carries only what is picked, but each pick is new code that needs its own tests and review.
- The alert lock `35fa803be` (Nov 27) is the 13th app commit in line and is not in the serving build. So EVERY cut on the shared branch carries it, and it must not ship without the KD-276 batching fix (`a27c9a802`: 97 writers, 17 written, 80 threw).

## Order on the branch (position of first and last production-code commit)
| cut | positions | batches |
|---|---|---|
| **R1** | 0-115 | B-PRICE-SIDE-BY-JOB, KRAKEN-PRIMARY-KEY, UNIVERSE-REFRESH-ACTS, BID-TRIGGER-RELAND (first part), VTS-REST-DEADLINE, ALERT-QUEUE-INTEGRITY, PRICE-FEED-COVERAGE, REGIME-ENUM-ALIGN, SYMBOL-CLASS-IDENTITY, COST-ENV-CAPTURE, INTAKE-SELF-RECOVERY, 2a RTB-PROMOTION-RETRY-STORM (91-92), 2b TEC-PRIME-BOOT-RACE (99-100), XSTOCK-ATR-RECORD, 2c DB-REACHABILITY-ALERT (102-105), 2d DB-UNREACHABLE-POSTURE (108-115) · **plus the KD-276 fix** |
| **R2** | 117-145 | NETEV-REFUSAL-INSTRUMENT remainder, 99 EPOCH-PARITY-FENCE (124-129), OPEN-REFUSAL-DURABLE-ROW, VTS-REPLAY-GAPS |
| **R3** | 147-194 | 121 ROLLBACK-EPOCH-FORWARD (147-153), STALE-BOOK-DEPTH-REFUSAL, 99a VTS-CRYPTO-DI-CARRY, 185 code (no table drop), 104 EXCURSION-RECORD, 118 RECORDER-BOOT-SET, 120, 106 PAPER-LANE-PROVENANCE, 119 A/B, 99b RTB-REFRESH-INCARNATION (183), 99c ORCH-BAR-TIME (189-191) |
| **R4** | 196-273 | 123 P6, 124c objectives 6 and 9, 107's code, Entry Gate increment E (211), 114, #707 (222), 52a, 115, 65, 19a, 2a0j, 3b, 3c, 87a, #1281 |

## Known order limits
- 2a, 2b, 2c, 2d in that order (KD-185, MASTER_PLAN §2 NEW item 3); 2a waits for the Entry Gate close.
- 121 after 99 defines the epoch stamp. 99a after 2d (KD-240). 99b live before 106 Step 7 and before row 100 (KD-258); 99c after 99b is live and verified, before row 100 (KD-260).
- 185's table drop after 99 fence-a and 121 are live and verified, never with 99.
- #707 re-dates its migration, runner and register before the deploy that carries it.
- After a passing KD-183 drill, no deploy until the D3 tally is read. The nginx fence stays until the end-of-pin lift.

## Conflicts the draft does not settle
1. **99c needs 99b live and verified first, but both sit in R3** (183 and 189), and 106 (176-180) sits before 99b. Either R3 splits at 183, or the group agrees one release with 99b verified first.
2. **The KD-276 fix is not written yet** and will land after position 273. For R1 it must be carried onto the release cut. That is new code on that cut: Langston's review and tests there.
3. **Later repairs to earlier batches** sit late on the branch (BID-TRIGGER-RELAND at 235, ENTRY-GATE at 211). A cut before the repair ships the unrepaired version.
4. R1 is large (about 115 app commits). Its risk is that a fault cannot be traced quickly to one batch.

## Asked of the group
- **Each owner:** for your batches, (a) any that cannot ship in the cut shown; (b) any later commit that repairs earlier code and must travel with it; (c) your Step 7 reads that need an observation window with no other deploy in it, and how long; (d) migrations that need a stopped app or an order.
- **Langston:** four cuts on the shared branch as above, or one release of the whole branch with staged verification? Which is safer, and what is the smallest number you would accept?

## Answers so far (r1.1, 2026-12-27 14:12Z; the table above is not yet redrawn)
- **OLD (1586730025791520880):** Replay in R2 needs `7d1a6fe7d`, `953d44f9f` and a cut reaching `1f9c6b2af`; no deploy 03:55Z to the end of the 04:00Z run on its first night and the week after. 185's code in R3. 19a and #1281 in R4.
- **NEW (1586730719210774743):** row 103 is missing from the table (inside merge `5df5d315b`, position 160). 107 is not offline-only (`cdd9c0a93`). 3a2 and #1226 are not on the branch. 2a0j's migration needs R-1 and R-2 read first.
- **Langston (1586748240236122253):**
  - F-1: any cut that reaches 99c carries 103, 104, 106 and others the plan lists after row 100, while row 100 needs 99b and 99c first. **Open:** PM asked for the mechanism (1586748497393360917); the approved order (r4 :140) says "before first use of their own fields, concurrently with other accumulation", and the order change itself needs Kyle.
  - F-2: 99b and 99c on ONE build (accepted); the 99c plan row is amended to match its window by NEW.
  - F-3: R1 waits on row 124b's code, then the KD-276 fix, so Jan 6 is only the earliest date. **Open:** can the alert-write half go first.
  - F-4: each deploy names every open window (18 now), so fewer cuts cost less.
  - F-5: R2 extends to position 153 so 121 ships with 99 (accepted).
  - His smallest number is three: through 2d plus the KD-276 fix; through 121; then 99b with 99c.
- **ANALYST (1586784040894210130, 1586784062108864657; PM checked: all 31 commits are on the branch at the positions given, 283 in total at 16:33Z):**
  - R1: PRICE-SIDE-BY-JOB 1-70, carrying a dt-deploy change (67) that does not install itself, so the release owner installs it by hand before the next deploy. #961 at 11 and 20: its rollback `f95a7487f` (236) sits after the cut and must be copied onto it; no rollback, no deploy. #1073 at 12. 196a at 102, no window needed. COST-ENV-CAPTURE and INTAKE-SELF-RECOVERY already serve.
  - R2: 8a at 137-143, two migrations in one deploy, before 8b.
  - R3: 8b 157-158 after 8a. 118 at 167-175: no other deploy from its deploy until the first 03:00Z crypto universe refresh. 120 (176-180) and 119 (182-196) together; the evidence is the first clean restart on that build.
  - R4: 65 at 240 and 280-283 needs one process lifetime, about 1-3 days with no deploy or restart. 3b 245-247; 87a 253-278 with two migrations; #707 135 and 221-223, re-dated first. 124c objectives 6 (199) and 9 (229-232) do not ship until Kyle has seen the design, so any cut past 199 needs his answer or a backout.
- **Settled 15:15Z:** F-1 closed, no order change needed. F-3: Langston sees nothing against the freeze repair going first; with Kyle. It settles before 124b opens its window, or waits for that window to close.
- **For r2:** 118 and 65 each need quiet time after their deploy, so R3 and R4 cannot follow within a day of each other.
- **INFRA (1586819317654093947, two parts; PM checked the commits are on the branch at the positions given, 287 in total at 18:55Z):** all three pieces ship in R1, none has a migration or needs a quiet window.
  - #1023 OBJ-2 at 9 (`9169bcd1a`, startup test-account seeder removed). Proof: first boot log has no seeder line, test-account count unchanged.
  - Token Watch item B at 23-26 (alert lock reclaim): the four commits travel together, so no cut between 23 and 26. The release owner checks there is no `.lock` file in `/var/log/dawntrader/` just before the restart. The KD-276 freeze repair is written on top of `cd1a59a2e`'s reclaim rule and `35fa803be` (13), not on the serving build's lock.
  - Helsinki disk gauge actor at 106 (`2313edf3a` inside `853b5fbed`). Proof: the gauge's next resolve is accepted.
  - 1j2, 5b, #1277, P10 and 5h2 need no app deploy. 1j2 merges after R1's release-done; a later release that lands while its window is open must name it.
- **All owners have answered.** r2 is at the top of this file.

## Checks
- Position table: first-parent read above. The commit subject names the batch, so code landed inside a merge commit is listed under the merge, not its batch: owners confirm their row.
- NOT read: whether each cut builds and passes tests on its own.

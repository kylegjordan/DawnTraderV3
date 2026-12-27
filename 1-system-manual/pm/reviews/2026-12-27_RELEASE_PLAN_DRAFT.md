# Release plan after January 6 — PM draft r1 (T28)

**Status:** draft for the owners and Langston. Nothing here gives a deploy slot. Kyle sees it once the group agrees, before January 6.
**Earliest deploy:** after 2027-01-06 21:17Z (Entry Gate D sessions). Serving build `cb572666b`.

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
- **Owed by Dec 30:** INFRA.

## Checks
- Position table: first-parent read above. The commit subject names the batch, so code landed inside a merge commit is listed under the merge, not its batch: owners confirm their row.
- NOT read: whether each cut builds and passes tests on its own.

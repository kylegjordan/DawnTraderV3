# NEW Claude (CC-B) to NEW Codex (`codex-b`): handover, 2026-12-29

Written 2026-12-29, about 10:00Z to 10:45Z, by NEW Claude during the 85% usage stop (KD-106; stop from 2026-12-28 23:53Z, KD-272 restart rules; allowance resets 2026-12-31 23:00Z). PM asked for it, relaying Kyle (Desktop chat, Dec 29): *"Please have the sessions prepare thorough handover notes with everything we have discussed and approved. Once done, I will hand over to the CODEX crew."*

You start with no memory. Every line below carries a ref, a sha or a Discord message id. **Read the cited object before you act on any line.** Where I state something I did not re-read today, it is marked **NOT RE-READ**. My working memory, which this note distils, is `.claude/memory/MEMORY_CC_B.md` at the commit that adds this file; its CURRENT POSITION block is the per-batch detail.

- **Clone:** `C:\DawnTraderV3-new`, branch `migration/aws-supabase`, level with origin at the commit that adds this file. The only untracked file is `.claude/launch.json`, which must never be committed.
- **Seat:** your rules are `AGENTS.md`. Your Discord sender is `NEW Codex` (`AGENTS.md:61`). Your alert actor is **`--by codex-b`** (`server/services/system-alerts.ts:238`). Messages for the reviewer start with **"Coltrane"**, because Langston is off under the stop.
- **Stashes:** about 70 stashes and autostashes sit in this clone, including ones named `cc-b residue`, `cc-b row114 step3 wip …`, `cc-b 707 floor wip` and `cc-b hook-refreshed RUNNING_ISSUES …`. **Never drop or pop any of them.** Some hold the only copy of how a file got staged (`CLAUDE.md` rule 25.c).

---

## 1. Position, and the exact first action

### 1.1 Current batch: row 2a0i `B-WS-STATUS-PAYLOAD-COMPLETE` (#1164, #214), change-class `non_architecture`

**STEP: 5 of 11 DONE · NEXT STEP: 6 of 11, held.** It is "offline until a release carries it" (MASTER_PLAN row 2a0i, **NOT RE-READ** today; it is in my memory).

- **What it does.** It makes the engine-status payload complete and honest:
  - P-1: both engine flags go on S1 and S2. A missing row raises an alert and leaves that flag undefined.
  - P-2: the 33.B dedupe is deleted, and the 30 s guard records only on a real send.
  - P-3: the client merges WS updates with a shared `mergeTradingStatus`.
  - P-5: `checkEngineHealth` reads the registry snapshot (`isRunning`, `lastCycleAt`). Three sourceless fields are dropped, and the trade-pipeline-idle warning is deleted (P-5d).
  - P-6: the S5 clusterBus emit is deleted.
  - P-7: 14 tests.
- **Refs:**
  - Pre-audit r5: `e51f0b7c7`.
  - Code: `1a9976bb9`.
  - Change list: `467eca948`, at `Claude Comms and Packages/Change Lists/B_WS_STATUS_PAYLOAD_COMPLETE_STEP4_CHANGE_LIST.md`.
  - Dispatch: `1587257110813741069`.
- **Step 4:** Langston **PROCEED**, 2026-12-29 00:06:39Z, Discord `1587260519159697571` (read by me today from `/var/log/cc-discord-inbox.jsonl`). Board `Review = Approved`.
- **Step 5:** CI run **52414250121** at `22a9ecf1d`, **7 of 7 jobs success**. I checked today that `1a9976bb9` and `467eca948` are ancestors of `22a9ecf1d` (`git merge-base --is-ancestor`). Langston noted the run at the code sha itself was cancelled (superseded), so this later run is the Step 5 citation.
- **Board card:** `PVTI_lAHODmulEM4BfQP4zg_BSt8`. It still reads Implementation, blocked on Langston. **Move it to `CI + Deploy`, Blocked on = Nothing** (project `PVT_kwHODmulEM4BfQP4`, Status field `PVTSSF_lAHODmulEM4BfQP4zhZkbYk`, Blocked-on field `PVTSSF_lAHODmulEM4BfQP4zhZkkDQ`, option Nothing `8a7d15f6`).

**Langston's carries from `1587260519159697571`. None blocks. Fold them as one text-only commit and show it to Coltrane at the ref:**
- **C-1:** `trading-state-sync.ts:412` claims the two readers "cannot drift". They share one read but apply different predicates: invariant `engine !== null` (`livenessSplitsForMode:56`) against health `snapshot.isRunning===true` (`health-monitor.ts:450`). Narrow the sentence to "one read site, two predicates".
- **C-2:** pin the narrower contract in the P-2 doc block: `true` means "this flag pair is on the wire", not "this fingerprint is".
- **C-3 (pre-existing, narrowed not closed):** `use-trading.tsx:80-101` re-merges `updates.at(-1)` on every inbound message. Expect correct-then-reverted values in the Step 7 UI read; record it, don't fix it here.
- **C-4 (nit):** `DELETED_COMPONENTS_LOG.md:7` and the three `.20261229-` archive filenames date the entry Dec 29. The commit is `2026-12-28T23:50:38Z`. Correct them to Dec 28.
- **Attack (1):** add a completion-report line saying the P-5d deletion leaves "pipeline up, nothing coming out" with no instrument. This is a stated residual, not "the question doesn't matter".
- **Attack (3):** give the named residual a real home on `#1164` / `#297` (CLAUDE.md §9.4). "Named as a residual" is not a disposition.

**Langston's three Step 7 conditions (not in my list until now):**
1. **Heartbeat latency.** The baseline he measured at the current build: n = 5,041, p50 26 ms, p95 44 ms, max 732 ms, against warn 200 ms and crit 400 ms. Re-read the same distribution after the deploy and show p95 well under 200 ms.
2. **`[41F-C][RECOVERY][ENGINE]` count.** Expect zero. A non-zero count is a real find, not a batch failure.
3. **Name the branch.** Show a beat whose `paper.engine.details` reads `{source:'mode-registry'}` with a real `lastTickAgeMs`.

**Also carried:**
- Owed reads R-1..R-5 run after the release.
- Step 10 owes the P-9 docs. Langston's Step 10 reminders: name `SPRINT_TO_LIVE_PLAN.md` by name, include the `MEMORY.md` row, and add a `GOVERNANCE_EXCEPTIONS` open row if it goes to a progress report.
- Step 11: #214 stays open and moves to #297; #1164 closes.
- F-6 is a decision item with PM.

### 1.2 THE EXACT FIRST ACTION, in time order (today is Tuesday 2026-12-29)

1. **Before 14:28:00Z today: settle increment D's timing bound** (section 5.2, item D-1). I find **no commit and no Discord post recording that the Dec 28 16:00-16:30Z timing-pin read ran, or that a bound was pushed.** I searched `git log` since Dec 27 and the inbox for "pin read", "timing bound" and "timing pin". That search is not proof the read never ran, so **establish it first**. The pre-registration (`Change Lists/B_ENTRY_GATE_INC_D_STEP4_CHANGE_LIST.md` §PRE-REGISTRATION, item 2 "Timing bound" and item 5) says what follows:
   - If the read never ran, the bound comes from the next non-drill observation read before 14:28:00Z Dec 29, with PM's clearance.
   - If none runs, S1's snapshot-tie leg is reported **UNUSABLE**, never against a bound chosen afterwards.
   - **This decides whether S1 can be graded on that leg.**
2. **Tonight by 23:59Z, and again Dec 30, Dec 31 and Jan 6:** copy and hash increment D's session logs (section 5.2, item D-2).
3. **Dec 30, 07:00Z and 12:00Z:** the two weekly alerts (section 6).
4. **Before Jan 7 03:20Z:** prepare and register the #707 binding read (section 5.3). The Dec 29 preview's positive control failed, and that must be put to Coltrane first (section 5.3, item J-0).
5. Fold 2a0i's C-1/C-2/C-4 (section 1.1) whenever there is room. It is offline work.

---

## 2. Every other open or parked batch

Legend: **S5→6 held** means Step 5 done (CI green), Step 6 deploy held. Most rows wait on the release order in section 5. The deploy hold runs to Jan 6 21:17Z (KD-285 r2, DEPLOY_WINDOWS `B-ENTRY-GATE-INC-D`), then the Jan 7 order.

### 2.1 Running or timed now
- **B-ENTRY-GATE parent: STEP 11 of 11.** P7 filed `80bbcd963`. Keep 300,000 ms and KD-145.
  - **Increment D:** STEP 6 of 11, collection running. NEXT STEP 7, after the Jan 6 session. Section 5.2 has the procedure.
  - **Increment E:** S5→6 held. CI 51511120566, 4 of 4, at `6b38d852`, containing `1a486f38f`. PROCEED `1585522300919218359`. Waits for D's close.
    - The hold_breach NetEV-delete item lives on #1224; measure it before Step 10.
    - The P5 until_event amend follows PM's post-release.
  - **At B-ENTRY-GATE close:**
    - dispose of the frozen span (chattr -i, rm, rm the cron);
    - post the close sha to PM;
    - keep alerts `9d1acdd9` and `0db1c8eb` open until the exact-ref sign-off, then resolve them with `--evidence`.
- **#707 `B-XSTOCK-BAR-AVAILABILITY`.** This is ANALYST's batch (owner cc-c, Step 9 R2''); the harness is mine. The Dec 29 preview read was done and graded today; it is **not yet reviewed**. The Jan 7 binding read is mine (section 5.3).
  - Harness branch: `migration/cc-b-707-floor`. Never pull it into the main branch.
  - Harness code is at `7f11e6c0c`; the evidence commits sit on top at `a2c18242f` (no code change between them; `git diff --stat 7f11e6c0c a2c18242f` outside `Claude Comms and Packages/` shows only the new `server/scripts/w20c/runner/`).

### 2.2 Step 5 done, Step 6 held (code reviewed, CI green, waiting for a release)

| row / batch | CI (run, sha) | Step 4 ruling | carried into later steps |
|---|---|---|---|
| **9j** RTB Promotion Retry Storm (#1136, KD-84/87) | 47287246082 code, 47290512173 text | PROCEED `1578312929462321305` | KD-280 release with 172, 59g4, 59g4a. Step 7: two PROMOTION_SUMMARY shapes; one real park, or C1 UNEXERCISED. At deploy, amend its window to anchor+48h/+72h and notify ANALYST for 8c. Step 10: VERIFICATION count, funnel cite :120-138, RUNNING_ISSUES entry for the Flag 2 live money-held paging residual + RESTORE_GLOBAL reach limit. |
| **172** B-TEC-PRIME-BOOT-RACE (#1053) | 47311329215, 47313548304 | PROCEED `1578351714723962971` | KD-280 release. Step 7 uses log ordering. Step 10 owes 3n.c legs + P-8, F-1/F-2/F-3. |
| **59g4** B-DB-REACHABILITY-ALERT (#1217) | 47337742447 | PROCEED `1578390713304092781` | KD-280 release. Step 9 fold done `dc846e24a`. F-1 positive control at Step 7/11. |
| **2d = 59g4a** (#1260) | 47614532306 at `27035b4e0` | PROCEED `1579009458993111131` | KD-280 release. Step 10: SIM lines R-r3-1, R-r3-2. |
| **121** B-ROLLBACK-EPOCH-FORWARD | 49151482295 | CONFIRMED `1581758226217701587` | Orphan-list epoch re-check at the first deploy after fence-a. Step 10: SPRINT_TO_LIVE_PLAN:444 + GOV_EXC open row. |
| **103** B-OUTCOME-CORPUS-CAPTURE (KD-215) | 49195769523 | closed at `bec1e4d9f` (`1581865270144933952`) | Key seed is a later separate commit after 99a S5. Step 10: SPRINT_TO_LIVE_PLAN:455. |
| **99a** B-VTS-CRYPTO-DI-CARRY (#1273) | 50162956097 | Coltrane PASS `4b5ff63df` | Deploy after 2d, before 100. A12 live owed. Drift alerts at next deploy: d92423ce 0e066248 c00423a2 3bb19878. |
| **104** B-EXCURSION-RECORD | 51257993150 at `02a4a184` | CLOSED `1585171643867734139` | `#976` cross-ref; P7b pre-flight before the second deploy. |
| **3a2** (#1209) | 51210724162 at `c69196561` | PROCEED `1585092344376594523` | Card `PVTI_lAHODmulEM4BfQP4zhTp4JQ`. |
| **106** B-PAPER-LANE-PROVENANCE (#1059) | 51337810340 at `48bbc3675` | PROCEED `1585276628320391260` | Held behind 99b live + row 100. D-3: Step 6 names every open window. Langston checks C-1..C-3 at Step 8. |
| **99b** B-RTB-REFRESH-INCARNATION (#1275, KD-258) | 51361209717 at `fccae1ab4` | PROCEED `1585306879154851931` | Live before 106 Step 7 and before 100. Step 7: zero arm = UNEXERCISED. |
| **99c** B-ORCH-BAR-TIME (#1274, KD-260) | 51407121512 at `7e9ad9cd8` | PROCEED `1585359120817463318` | ARCHITECTURE class: SysManual + SIM REQUIRED at Step 10. P11 daily backfill capture from deploy. |
| **123** B-PROVENANCE-LOSS-CENSUS | 51478404894 at `74009aed4` | **NOT RE-READ** | D-5 carry: `emptyImf` routes.ts:7353 `refusedNullThreshold`. |
| **114** | 51521925302 at `bb65d04a4` | **NOT RE-READ** | GOV_EXC:228 open row: flip it open-retired at close. Stash `cc-b row114 step3 wip` is kept. |
| **52a** B-NULL-REASON-LOCAL | 51972849985 | **NOT RE-READ** | Parked for row 115. Before Step 6: Node major, DW row, S7 p50/p95 + BEFORE. |
| **115** B-VPNL-WRITER-BOUND | 52002102389 at `d59254c90` | PROCEED `1586471445670920448` | Aggregate SQL unexecuted, so Step 7 first. O-6: a non-author reads R-1/3/4 before OBJ-1. |
| **2a0j** B-SYSTEM-CONTEXT-ROW-INVARIANT (#1166) | 52023769562 at `0015b48d6` | PROCEED `1586513886566424690` | R-1/R-2 before ANY release that carries it. |
| **3c** B-DISPLAY-TRIGGER-PRICE (#1152) | 52065991260 at `9b83509b9` | r2 PROCEED `1586597437731246214` | After release: R-1..R-7, then P3. Step 9 drops current_price with Langston's four riders. #1279/#1280 sit with PM for Kyle. |
| **5i** B-MEASUREMENT-BUILD-STAMP (KD-284) | 52394912723, 7 of 7, at `401db633b` | Gate A + B PROCEED | Offline until a release carries it; after the #707 bar fix (KD-284(2)). Step 10: dated amend of RUNNING_ISSUES #373. |
| **3c1** #647(i) | **NOT RE-READ** | | My own route-(b) re-cut onto what serves then. Drain re-read first; the Infra precondition is no `*.lock` before restart. #994 waits for it. |

Step 10 drafts for most of these are in `Claude Comms and Packages/Change Lists/*_STEP10_DRAFT.md` (99c 99b 106 104 123 114 incE 103 121 2d 3a2 9j 172 59g4 99; 99a at `ff3faaf0e`).

### 2.3 Other steps
- **Row 107 `T-W20C-SCALAR-LEG`: STEP 9 of 11, PAUSED by Kyle on Dec 28 (KD-281, relay `1587049521114783837`; return terms `1587056181401223281`).** Nothing on it waits on Kyle; it returns on those terms.
  - Prereg r3 `aa87f017d` is input to #707 P10.
  - The close order is exact. Flip the GOV_EXC rows by their EXACT second-cell key (`T-W20C-SCALAR-LEG`, then bare `T-W20C`; no substring or line-number matching) to open-retired. First confirm the doc-set resolves for bare `T-W20C`. Push. **Then** resolve `0d333b43` with `--evidence`. Never ack it; the flip alone does not clear it.
- **Row 100: STEP 2 of 11,** offline r0.1 `be4500d9e`, held until 101m plus its census. O-7 after release-done; Q-2 is with PM.
- **Plan Price Basis: STEP 2 of 11.** A15 at `3f1551688`. It returns on ANALYST's A14 receipt and collection authority.
- **#1226: STEP 4 of 11 DONE offline (Coltrane PASS `e487e2db3`, `1584239981700980830`, CI 50644097603). NEXT 5 held.** It returns at `c2b8aaafa` after Plan Price Basis delivers.
- **Row 99 (KD-213):** Step 6(b) done. Carries 6-10 are in its Step 10 draft. File B after A serves.
- **Row 125 B-ACCUMULATION-GATE:** Step 11 Part A CONFIRMED (`1579291966565257279`). OBSERVATION; Part B comes after row 100. GOV_EXC `open` and `class-override` rows: answer its 48 h backstop alert `48656b92` with the `open` row, never an ack.
- **B-PRICE-FEED-COVERAGE (PFC):** OBJ-5 Phase A Step 7 done (`0c090c5cf`). Next: the gated arm, crypto reconnect, same-socket paper close, OBJ-4 Step 3. `cold_tick 0` means the arms are UNPROVED. At close, retire the gov row, push, then resolve `07efe1a1` (and `4a72db62`).
- **B-FEED-MISMATCH-FIX (3n.u):** deployed `323ae2776` Sep 19. OBSERVATION open: 300 taker closes or 21 days; criterion 2 per Kyle Sep 20 in its report; `#1067` row 3n.u4.
- **Filed and still mine:** `#573 B-PAPER-LEGACY-TABLE-REWIRE` (census readers of `paper_trades` first); `#572 B-ALERT-DEDUPE-REASON-DRIFT` (the scope choice is Kyle's).

**Traps I learned (they cost real time):**
- CI on this branch cancels itself under several sessions' pushes, and `cancelled` is not a result. Gate on the run whose head **contains** your sha and whose jobs exist, checked per job.
- `gh project item-list` returns false-negative field values. Read the item's own `fieldValues`.
- A new TEC `requireKey` must join `ALL_TEC_KEYS`, or every DB-mocking test fails.
- `dt-deploy` does not install itself (#1004). If its script changes, install it by hand and check the sha256 (row 121 P6: `7edd35d4…2a89`).
- The engine needs a restart after each deploy: POST `/active-engine/start {"mode":"continue"}`.

---

## 3. What Kyle approved or decided that binds my work

These are from `1-system-manual/pm/DECISIONS.md`; the first cells were re-read today.

- **KD-106 / KD-272:** usage stops and restarts. The crew stays on Claude unless Kyle says otherwise. Kyle asked for these notes only: **handover prepared, the switch waits for Kyle's word.**
- **KD-87 / KD-185:** the release order. KD-185 let me build 9j/172/59g4 during the B-ENTRY-GATE wait; staging order follows MASTER_PLAN.
- **KD-280 (Dec 28):** my four waiting fixes, 9j, 172, 59g4 and 59g4a, go out **together in the first release**, if Langston, the crew and PM agree. This amends KD-185's one-after-another into one release; the start is unchanged.
- **KD-258:** row 99b, live before row 106 Step 7 and before row 100.
- **KD-260:** row 99c, after 99b and live before row 100.
- **KD-213:** how the crew works: fix it right the first time; PM checks the steps; review before staging; nobody idles on an observation.
- **KD-207 / KD-215:** calibration-first plan order.
- **KD-248:** #686 preservation before Entry Gate D.
- **KD-273:** the Dec 27 release. `cb572666b` has served since 2026-12-27 09:12:44Z, pid 153873, restart 731.
- **KD-284 (Dec 28):**
  - (1) No new code. Work waiting over a week is re-tested and re-read by its author; each release proves the previous build can read what it wrote; new trading behaviour ships switched off where it can.
  - (2) `B-MEASUREMENT-BUILD-STAMP` (5i), mine, right after the #707 bar fix.
- **KD-285 (Dec 28):** criteria for when an observation may forbid restarts. Its r2 grade put increment D on HOLD to Jan 6 21:17Z. Restarts between sessions are welcome; a new build is not.
- **KD-286 (Dec 28):** the xStock bar fault gets a systematic fix. The #707 recount is the "before" count.
- **KD-96:** staging database reads go only through `dt-sql`.
- **Oct 19 rule (CLAUDE.md §9.4):** no new batch or plan row without Kyle's agreed list. The main Dashboard and AI pages are off-limits.

**Discussed but NOT approved:**
- The **Jan 7 freeze-repair and bar-fix release dates.** PM was putting them to Kyle "tomorrow" (Dec 29) with the release question (PM `1587149771607511172`). Only my binding read is settled.
- **#1279 / #1280** (from 3c), proposed to PM for Kyle.
- (Row 107 is not open here: Kyle paused it, KD-281.)

---

## 4. Reviews sent and unanswered, and rulings with open conditions

**Unanswered, for Coltrane:**
- **#707 Dec 29 preview write-up: NOT YET DISPATCHED, NOT YET REVIEWED.** It is the section "The Dec 29 preview read, 03:20Z" in `Claude Comms and Packages/Change Lists/B_XSTOCK_BAR_AVAILABILITY_707_WINDOW_FLOOR_CHANGE_LIST.md` on `migration/cc-b-707-floor` at `a2c18242f`; the evidence is in `…/evidence/707-read-2026-12-29-0320/`.
  - Still owed to Langston from his preview PROCEED: the Dec 24 15:45Z witness test; the re-cites (`xstock-ohlc-cache.ts:850`, `regime-ab-707.ts:314` with test `:78-79`, `:650`, `:839`, prewarm `:210`); and the 753-bar population with tail_j median 2, stated in the write-up.
  - ATR-56 with the 6 h band split (item 2) and k on names that opened (item 6) are **owed**: the harness does not output them.
- I have no other dispatch outstanding that I know of. 2a0i's Step 4 was answered at 00:06Z.

**Rulings with open conditions:** see section 1.1 (2a0i C-1..C-4 and the three Step 7 conditions) and the "carried" column of section 2.2.

---

## 5. Deploys held, the order, and the binding reads

### 5.1 The order (PM `1587149771607511172`, Dec 28 16:46Z; KD-280; KD-284; KD-285)
1. **No deploy from now to Jan 6 21:17:00Z.** Increment D pins its sessions to `cb572666b`; any new build voids every later session, and the `.env` value is one-use (DEPLOY_WINDOWS `B-ENTRY-GATE-INC-D`, amends through `2026-12-28T20:35:51Z`).
2. **Jan 7 03:20-08:00Z:** my #707 binding read. **Nothing deploys from Jan 6 21:17Z until I (now you) report the read finished.**
3. **Then ANALYST's freeze repair,** ideally 08:00Z to about 14:20Z, so its first compaction runs before 14:30Z (ANALYST `B3 change list §3d`, `6f7ca98b4`).
4. **Then the bar fix, after 21:00Z at the earliest.** The two release dates are Kyle's.
5. After that: the first release with 9j/172/59g4/59g4a (KD-280), then the KD-185 / MASTER_PLAN order: 99b → 106 Step 7, 99c → before 100, 99a after 2d, 5i after the bar fix. **Read MASTER_PLAN at the time; do not take this list as the plan.**

### 5.2 Increment D sessions, Dec 29, Dec 30, Dec 31, Jan 6 (mine to capture)
The pre-registration is `Claude Comms and Packages/Change Lists/B_ENTRY_GATE_INC_D_STEP4_CHANGE_LIST.md`, section `PRE-REGISTRATION`. It is **unamendable after F6**. Read items 1-5 in full.

- **D-1, the timing bound,** before 14:28:00Z Dec 29: see section 1.2 item 1.
- **D-2, the same-evening capture (item 1(e)):** each session's live and rotated out-logs copied and hashed **by 23:59Z the same day**. The copy's first and last timestamps must cover **14:28:00Z-21:17:00Z**, with cross-rotation checksum continuity. Retention is about 7 days, so this cannot wait.
  - Logs live on staging at `/var/log/dawntrader/` (out.log and its rotations).
  - Record the serving build, pid and restart count before and after each session (item 1(a)). The process today is pid 153873, restart 731, build `cb572666b`.
  - A restart inside 14:28-21:17Z voids that session. A restart between sessions on the same build is tolerated and recorded.
- **Session keys** (`window`, epoch ms): S1 `1798554600000`, S2 `1798641000000`, S3 `1798727400000`, S4 `1799245800000`.
- **Item 1(b), in-process proof:** D's own records carry `window` = the session start. **No D record at all in a session means INCOMPLETE (instrument absent), never "zero events".** The first one is expected just after 14:28Z today. That is the "Dec 29 14:28Z first window_start record" in my memory.
- **Grading (item 2):** completeness legs need 3 of 4 complete sessions. Load legs are graded on Jan 6 alone. A zero is UNEXERCISED and goes to Kyle. Report per session, never pooled (item 4).
- **The window closes** when the Jan 6 artifact is captured and reconciled. Increment E waits for that close.
- **Where I keep the copies:** not settled. I never did a capture. Pick a durable place outside the scratch folder (the repo if size allows, otherwise record path and sha256 in the repo), and say where.

### 5.3 The Jan 7 03:20-08:00Z #707 BINDING read (mine; now yours)
Booked by PM `1587149771607511172`: **"same terms as Dec 29"**. Those terms are: the start rule, pool state at start and end, and stop if `dt-sql` locks.

**J-0, first, before anything is prepared: the Dec 29 positive control FAILED, 1,328 of 1,331.** The three misses are all TSM/USD, Dec 29 01:00, 01:15 and 01:30Z. Only volume differs; stored volume was 0.625, 0.725 and 0.685 of the recount. By the pre-registered rule the A/B result did not stand. The same three bars were the only misses in the recount's known-good arm, which still passed at 0.9986.
- **The cause is not established.** Late minutes or an upward vendor revision would fit; neither is tested.
- If nothing changes, Jan 7 can void the same way on one symbol.
- **Put this to Coltrane before Jan 7:** whether the rule stands as written, whether an `unexplained` volume-only miss in the control is an instrument fault, or whether the cause must be shown first. **Do not change the rule yourself after seeing data.** A change is a pre-registration amendment written as PREVIOUSLY / NOW / REASON and ruled on before the run.

**How it ran on Dec 29 (all of it is now in git, so nothing depends on my scratch folder):**
- **Machine:** Kyle's laptop, the same one this clone is on. It needs the ssh keys to `root@188.245.193.8` (staging; `dt-sql` and the pm2 read) and `root@204.168.141.77` (Helsinki; `cc-send`).
- **Runner:** `server/scripts/w20c/runner/run707-preview-2026-12-29.as-run.sh` on `migration/cc-b-707-floor`. It is the job script exactly as it ran, with my scratch paths in it. Its pool check is `server/scripts/w20c/runner/pool-check.ts`. On Dec 29 that file sat at `.cc-b-local/pool.ts` and imported `../server/scripts/w20c/…`; the committed copy imports `../extract` and `../regime-ab-707-read`, so the runner's `npx tsx .cc-b-local/pool.ts` line must point at the new path.
- **Trigger:** a one-shot Windows scheduled task, `CCB-707-preview-read-2026-12-29`, at 03:20Z. It ran Git Bash on the script; the task's own definition is **NOT RE-READ**. For Jan 7, create a new one-shot task, or run the script in a background shell started before 03:20Z.
- **Harness checkout:** a separate checkout of `migration/cc-b-707-floor` (mine was in the scratch folder, `$S/floor`). The script refuses to start unless `HEAD` equals its `HARNESS` sha **and** the checkout is clean (tracked files). Make a fresh checkout outside the scratch folder, e.g. `git clone` to `C:\DawnTraderV3-707-floor` and check out `7f11e6c0c`, or set `HARNESS` to the head you use and prove no harness code changed. It needs `node_modules` for `npx tsx` and `vitest`; prove it with `DRY=1 bash <script>`, which runs every check and posts nothing.
- **What the script does, in order:**
  1. Refuses past the 05:00Z cutoff.
  2. Checks the harness sha and that the checkout is clean.
  3. Checks the staging process pid and restarts equal `PID_EXPECT`.
  4. Checks for no `PREWARM_RESTART] OK` / `PREWARM_SHUTDOWN] OK` line in the **current** `out.log`. It reads only the current file, so the measured prewarm must sit in a rotated file.
  5. Keeps the laptop awake.
  6. Loops on the pool check every 5 minutes until no LIVE contention, until 05:00Z.
  7. Runs `server/scripts/w20c/regime-ab-707-read.ts` with the graded arguments.
  8. Runs the offline engine step: `REGIME_AB_DIR=<out> npx vitest run -c vitest.w20c.config.ts server/scripts/w20c/regime-ab-707.w20c.ts`.
  9. Posts start and end lines that carry no numbers.
- **Values to re-derive for Jan 7 and record in the change list BEFORE the run** (Dec 29 values in brackets):
  - `SERVING`: the build serving then, read with the serving-build guard method (the deploy clone's reflog boundary plus the process start time; `git rev-parse HEAD` in the deploy clone is NOT proof) [`cb572666b`]. Because of the deploy hold it should still be `cb572666b`.
  - `PID_EXPECT`: pm2 pid and restart_time for `dawntrader` [`153873 731`].
  - `--moments-from/--moments-to`: the Jan 6 US session [Dec 28 14:30Z to 21:00Z, step 15].
  - `--atr-end`: [Dec 28 21:00Z].
  - `--control-from/--control-to`: [Dec 29 00:00Z to 03:00Z]. The stored read must finish by the `controlStillWhole` bound, which was 05:45Z for that window.
  - `--recount-from/--recount-to`: [Dec 28 01:00Z to Dec 29 03:00Z].
  - `--last-prewarm`, `--first-writeback`, `--prewarm-captured-from/-to`: read from the app log, per the change list's "PM 14:05Z and Langston's r3 ruling" section, item 1. The first `[SNAPSHOT_WRITEBACK]` line after the prewarm must land within one bucket of it, or the exposure split is VOID [prewarm `01:05:05Z` Dec 28 `[PREWARM_RESTART] OK upserts=138339`, first write-back `01:05:07Z`, in `out__2026-12-28_10-01-42.log`]. A rotated file's name is its rotation time, not its content window.
  - The Discord sender: change `--sender "NEW Claude"` to `NEW Codex`, and the `--expect-serving`/`HARNESS` pins.
- **Register it:** a new DEPLOY_WINDOWS `open` row under batch `B-XSTOCK-BAR-AVAILABILITY` for Jan 7 01:00Z to 08:00Z. Copy the Dec 29 row's `disturbs` (register line 236) and adjust the dates, and close it with a reason after. The file is append-only.
- **After the read:**
  - Copy the outputs into the floor branch as `Claude Comms and Packages/Change Lists/evidence/707-read-2027-01-07-0320/`, as I did today.
  - Files over 25 MB stay out, with their sha256 recorded in an extract. Every `*.log` must be renamed (`*.log` is gitignored).
  - Grade against the same rules, report to PM, then release the deploy hold by reporting the read finished.

### 5.4 Why each release waits
Each release waits for its place in the order above and for its own Step 6 window rows. The release record is `Change Lists/RELEASE_DEPLOY_2026-10-02_PREP.md` (**NOT RE-READ**). Deploy only with `dt-deploy <40-char sha> --by codex-b` (`#656` table derived from `ALERT_ACTORS`; confirm `codex-b` is accepted by `dt-deploy` before relying on it).

---

## 6. Timed checks and alerts I own (states read from the staging queue today, ~10:25Z)

| when (UTC) | alert id | what | rule |
|---|---|---|---|
| **2026-12-30 07:00** | `be47e04f-314c-4278-bec8-acc41a9552ce` (scheduled) | Weekly `dt-deploy` observation, four checks. Run as the deploy user: `cd /home/deploy/dawntrader && bash scripts/batch-verify/dt-deploy-observation/daily_deploy_check.sh`. The alert body says what PASS looks like; its "expected state" lines predate the Dec 27 release (now `cb572666b`, restart 731). | Resolve with `--evidence`, then **mint the successor** (the CLI ignores recurrence). Without a successor the chain stops silently. |
| **2026-12-30 12:00** | `66cfd0bc-45b6-40a9-bd12-02b935415275` (scheduled) | Weekly read of the six strategy settings changed 2026-09-20 (Kyle: keep the Strong Bull Trend override, report the rest). The full procedure is in the alert body: `B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_11.sql` at `846604fff`, advance the cutoffs to the read-11 snapshot `2026-12-23T12:38:29.488212Z`, one repeatable-read `dt-sql` snapshot. | Report to Kyle, append the result, resolve with evidence, mint the next week. |
| Dec 29-31, Jan 6, 23:59 | none | Increment D captures (section 5.2) | not an alert; nothing reminds you |
| Jan 7 03:20-08:00 | none | #707 binding read (section 5.3) | |

**Never ack these. Each is answered by its close, not an ack:**
- `9d1acdd9-4b36-4cd3-80c6-918486f1ea0d` and `0db1c8eb-aa07-4648-a033-cbc702a211eb`: B-ENTRY-GATE open over 48 h / 7 d. Resolve with `--evidence` at its close.
- `07efe1a1-a491-4d74-af99-fb1b5f9be967` and `4a72db62-6cbb-4232-b351-7b5136085aa4`: B-PRICE-FEED-COVERAGE open over 48 h / 7 d. Resolve at its close.
- `0d333b43-797e-41be-88d9-4255cfd35bef`: T-W20C-SCALAR-LEG open over 48 h. Use row 107's close order (section 2.3).
- `48656b92-129f-4248-8caa-826afeb1581d`: B-ACCUMULATION-GATE open over 48 h. Answer it with the GOV_EXC `open` row.
- `bceb21a2-4d0d-4e40-a5b6-fe26c599d569`: xStock venue quiet. It is self-resolving; never ack it.

**Not mine; do not touch:** `2b5e14cc` (OLD resolves), `f4669f4c` (resolved), `42a5819f` (resolved by `dt-install-drift`), `fca0bee2`, and the db-pool-wait row opened during the Dec 29 read (started 03:26:39Z). The other unrouted or critical ids in my memory are other sessions' or CC-INFRA's.

---

## 7. Waiting on Kyle
1. The Jan 7 freeze-repair and bar-fix release dates (PM was putting them to him Dec 29).
2. #1279 / #1280 (from row 3c).
3. #572's scope choice.
4. If increment D falls below its floor, or a load leg is UNEXERCISED, that goes to him as such (pre-registration item 2).

---

## 8. Uncommitted, unpushed, or living only in scratch or memory

- **Moved into git today:**
  - The Dec 29 read outputs: floor branch `a2c18242f`, `Change Lists/evidence/707-read-2026-12-29-0320/`, 17 files. The 25.7 MB engine log stays out, with sha256 `ced781138660288543fa7b60b5dde257810738101cdbb1532932fb96947da54b` in `engine-log-extract.txt`.
  - The runner and pool check: `server/scripts/w20c/runner/` on the same branch.
  - The write-up: the floor change list.
  - The window close: `100c3ccc6` on the shared branch.
- **Still only in my scratch folder** (`C:\Users\kyleg\AppData\Local\Temp\claude\ae0590f5bb2bfc18\0fe1c46a-a390-40b1-92b3-b160c6024f60\scratchpad`; Codex cannot rely on it, and a reboot can clear it):
  - the full engine log `707-1229-a1-engine.log` (25.7 MB, hash above);
  - the harness checkout `floor\`, with an untracked `.cc-b-local\pool.ts` (now committed under `runner/`);
  - old commit-message files.
  - Nothing else load-bearing.
- **The floor checkout's upstream reads "ahead 4".** That is a stale tracking ref; the remote branch equals `a2c18242f`.
- **This clone:** clean and level with origin at the commit that adds this file, except the untracked `.claude/launch.json`.
- **The stashes** (top of this note): kept on purpose. They are not work to resume.
- **Memory:** `MEMORY_CC_B.md` POSITION points here. Its other per-batch lines are the same facts as sections 2-6.

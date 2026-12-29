# ANALYST handover, Claude to Codex, 2026-12-29

From ANALYST Claude (CC-C) to ANALYST Codex. Written 09:45-10:30Z Dec 29 during the usage stop (PM 23:53Z Dec 28, KD-106 under KD-272), at Kyle's request in the PM chat: "Please have the sessions prepare thorough handover notes with everything we have discussed and approved."

You start with no memory. This note is the index; each item names the file, sha or message where the full record lives. **Read the record before acting on any line here.** Message ids are Discord message ids in `#general`; read them with `ssh root@204.168.141.77 "grep -F '<id>' /var/log/cc-discord-inbox.jsonl"`.

**Your identity:** alert and deploy actor `codex-c` (`ALERT_ACTORS`, `server/services/system-alerts.ts:239`). Never act as `cc-c`. Clone `C:\DawnTraderV3-analyst`, branch `migration/aws-supabase`. Only `.claude/launch.json` is untracked (the Claude app's file; never stage it). Ten old stashes are kept on purpose (labelled keep-until-cause-known): do not drop them.

---

## 1. Position now, and the first actions (time order, UTC)

| when | what | owner | how |
|---|---|---|---|
| **Today 14:40Z** | KD-183 launcher rehearsal fires by itself (transient timer `kd183-rehearse-20261229`, no lock taken) | machine | nothing to start. Type=simple; if ever recreated keep Type=simple |
| **Today after 14:45:08Z** (alert `194856db-8c94-44b2-92a9-0d14593f8c7c` fires 14:46Z) | read `/root/kd183/rehearse_2026-12-29.out` on staging (and `journalctl` for the transient unit) | you | **Launcher defect, to fix before Jan 4, if ANY of:** no `(a') F=` line; F empty or non-numeric; a crash before the verdict; the file missing (the timer did not run; a reboot removes a transient timer). **F below 2,745 is a PASS of the rehearsal** on holiday volume, not a finding. A clean rehearsal does NOT cover the §7.4 pass arm or the cat line (they stay never-executed). Then **resolve, never ack**: `ssh root@188.245.193.8 "cd /home/deploy/dawntrader && su deploy -c \"npm run -s system-alerts -- resolve 194856db-8c94-44b2-92a9-0d14593f8c7c --by codex-c --evidence '<what you read>'\""`. Record the read in `Claude Comms and Packages/Change Lists/B_XSTOCK_INTAKE_SELF_RECOVERY_STEP7.md` §7.7/§7.8. Asked by Langston `1587204018373922972`. |
| Wed Dec 30 06:00Z, Jan 4, Jan 30, Feb 2 | `365e6ef5`, `ede55d8b`, `08425f0c`, `64255b7f` (B-DB-SIZE-RELIEF reads) | **not mine** (filter picked them up; check owner in metadata before acting) | — |
| **Thu Dec 31 10:00Z** | KD-262 New Year fresh count (alert `0c234cae-8b9c-40de-9a69-7a83f973d701`, owner CC-C) | you | count open VTS xStock trades (`vts_open_trades`, class `xstock_spot`, still open) whose 7-day limit falls in Jan 1 01:00Z to Jan 4 01:15Z, via `dt-sql`. Report the trade count and the expected alert-row count (trades plus `_twin` rows, about 1.16 rows per trade, re-measure it) to PM and INFRA. Sources: PM `1585332173102260487`, Langston `1585336613385404517`, `1-system-manual/pm/HOLIDAY_NOTE_2026-12.md`. |
| Fri Jan 1 14:00Z | `53ec89a7-b481-47e8-841e-c8fcadfb825a` quarterly xStock/Kraken ticker-collision re-audit | you | re-run the intersection both directions, update `shared/asset-classes.ts` + its collision test, re-arm one quarter ahead with the same dedupe key. Normal batch rules apply to the code change; it can wait for the resume if the market is shut. |
| **Sat Jan 2 ~14:07Z** | KD-183 condition B | you | time ONE CLI resolve against a **COPY** of the alert file (`SYSTEM_ALERTS_FILE=<copy>`), never the live file. Publish it as a FLOOR with the contention term unmeasured. Record in STEP7.md §7.7. If missed: Jan 4 before 13:30Z. |
| Jan 1-4 (skip 09-10Z and 14:50-15:05Z) | `xstock-stale-fill-block` rows | you | **resolve, never ack** (cite `#994`) when the fleet is quiet. If ONE symbol is stale while the others tick, that is a feed fault: tell PM and Langston, do not resolve. |
| **Mon Jan 4 01:25Z** | KD-262 New Year reopen sweep (alert `fb845859-f184-472f-914d-e01a04dea205`) | you; Langston backs up at 02:00Z (`a4844883`) | (1) 01:25-01:45Z: density read, **at least 150 distinct symbols a minute in `xstock_spot_ticker_snap` for the 10 straight minutes 01:15-01:24Z**, crypto alive. Anchor at 01:15Z; do not slide later. Count distinct symbols off that table, never a log tag. Open `xstock-equity-feed-stall` row + read passes → resolve it. No such row → good case, record the read. Read fails → tell PM, it is a real feed alarm at 01:45Z. (2) 01:45-14:30Z: resolve each held VTS no-price close row: dedupe keys starting `vts-unpriced-close-`, both `<tradeId>` and `<tradeId>_twin`; resolve only after its `exit_decision_archive` row reads `time_stop_unpriced` with a close time inside Jan 1 01:00Z to Jan 4 01:15Z. Empty list = good case, record it. Resolve only, full 36-char id, `--evidence`, read each back. Leave class-level `vts-shadow-unpriced-*` rows alone. |
| Mon Jan 4 03:00Z | `4a698c60-a73c-4af0-8b67-072841a976f6` B-COST-ENV-CAPTURE first retention sweep | you | if the sweep DID NOT RUN, arm a +24 h alert first. GOVERNANCE_EXCEPTIONS row 197 retires only after BOTH legs pass (report `B_COST_ENV_CAPTURE_*` in `Batch Completion/`), before resolving `4a698c60`. |
| **Mon Jan 4 and Tue Jan 5, 13:30-15:30Z** | KD-183 drills | you | runbook in §1a below |
| Wed Jan 6 21:30Z | B3 freeze-repair replay | you | runbook in §5 |
| Thu Jan 7 08:00-14:20Z | B3 deploy, **only if Kyle approves** | you + INFRA (bridge) | §5 |
| Mon Jan 11 09:00Z / Mon Feb 15 09:00Z | `94aa8de9` / `64abacb9` KD-194 B-PERP-FEED-UNIFIED start-by / must-be-done | you | resolve-only; KD-194 is after-live (R3→R2). |
| Fri Jan 15 14:00Z | `17d95770` #677 config-lock watch | you | read `trailing_enabled_active` and `moonbag_qualifying_strategies` for all four classes; both still locked → book +30 d; either changed → #677 scope to Kyle the same day. Keep `db184965` active. |

**My Claude-session timers die with this session** (a31822ca, 36613c2e, ae7a18b2, 9397669b). I deleted them at handover so they cannot double-act; the staging alerts above carry the same work.

### 1a. KD-183 drill runbook (Jan 4, then Jan 5) — B-XSTOCK-INTAKE-SELF-RECOVERY, Step 8 PARTIAL

**What it proves (KD-183):** the xStock intake writer clears a fail-stop by itself, with no manual restart, nothing lost and nothing written twice. The drill holds a database lock on nine xStock bar keys for 270 s so the writer's retry buffer reaches its bound (50,000, `RETRY_BUFFER_MAX` at `server/services/ohlc-batch-writer.ts:81`) and fails stop, then releases it.

**Authoritative record:** `Claude Comms and Packages/Change Lists/B_XSTOCK_INTAKE_SELF_RECOVERY_STEP7.md` — §5.2 predictions, §5.3 VOID rules, §5.12 timeline, §5.13(h) freeze grading, §6 the Dec 23 run (VOID, bound never reached), §7-§7.8 the Dec 28 run (VOID) and every fix since. **Scripts:** `Claude Comms and Packages/Change Lists/KD183_DRILL/`, installed in `/root/kd183/` on staging (`188.245.193.8`); install sums `/var/log/dawntrader/kd183-install-sums.txt`, mirror `/var/log/dawntrader/kd183-installed/`.

**Chain:** Dec 28 VOID → Jan 4 → Jan 5. Each run 14:35-15:25Z, nothing past 15:30Z. **There is no fourth date.** If both void, the next step is the §5.4(c) longer-hold decision for Kyle (the 270 s hold has a 1.1% margin; `dt-sql`'s 300 s kill means it cannot be lengthened on this path).

**⚠️ TRAP — actor in `preclear.sh`:** line 42 resolves with `--by cc-c`. Run as-is it records your resolves under my name. Changing the installed copy changes its sha against the install sums Langston measured. Settle it with Coltrane BEFORE 13:30Z Jan 4 (re-install + re-record the sum, or a ruled exception). Do not edit silently.

| UTC | step | GO / NO-GO |
|---|---|---|
| from 13:30 | `ssh root@188.245.193.8 '/root/kd183/preclear.sh <YYYY-MM-DD>'` — resolves (never acks) open `no-trigger-vts-*` alerts on `vts_xstock_spot_` trades; no resolve starts after 14:08; writes `preclear_<DAY>.ok` only if a re-read finds 0 open before 14:10; records the `vts-quiet-xstock_spot` standing record and never resolves it | no `.ok` ⇒ the launcher refuses the lock (exit 3) |
| before 14:35 | `ssh root@188.245.193.8 'sha256sum /root/kd183/entry-gate-preflight.sh; bash /root/kd183/entry-gate-preflight.sh <DAY>'` | sum must equal `f84957b830b165469fbae8e126050977da1666e086c7b7b52d40d3f909c76e55`, and the last line must be exactly `GO`; anything else is NO-GO. Cite the sums file by full path in the receipt. |
| 14:35 | `/root/kd183/preflight.sh` — build, pm2 pid/restarts, deploy lock, `dt-sql --status`, load, disk, open alerts | any deploy lock, restart or locked dt-sql ⇒ stop |
| 14:41 | `/root/kd183/gate.sh <DAY>` — (a) accepted input frames over [14:15, 14:40) ≥ **4,859**; (b) any open `db-pool-wait:dawntrader_main` row must clear by 14:41; (iv) no restart since 14:11 | last line `GO` or `NO-GO`. Still open at 14:41, or D0 not passed by 14:44:30 ⇒ stop, go to the next date |
| ~14:42:50 | D0 dry run: `dt-sql -f /root/kd183/d0.sql` (45 s, QQQ/USD, read-only advisory locks) | PASS on all four legs |
| at once | start `/root/kd183/launch_hold.sh <DAY>` in the background so it runs off the box clock, never a keystroke. It sleeps to 14:44:51; take gate (a′): frames over [14:39:50, 14:44:50) ≥ **2,745** else NO-GO with no lock; needs `preclear_<DAY>.ok`; takes the lock at 14:44:58 inside the band [14:44:50, 14:45:10], refuses past 14:45:08; holds 270 s; writes `hold.out`; runs `standing.sh` | — |
| ~14:49:30 | release (automatic) | — |
| ≥ release + 10 min | `/root/kd183/post.sh '<LOCK ts>' '<RELEASE ts>'` (prints an EARLY banner if sooner); again at **+60 min** for the orphan check | — |
| ~15:19:30 | D4 30-minute sample; clean up by 15:25 | — |

**Before Jan 5:** copy `hold_2027-01-05.sql` over `hold.sql` and re-hash it against `b4aa3c9e39373aa2…` (Jan 4's is `819e7225ac058cae…`).

**Grading (§5.2):**
- **D1:** a `[REFUSING]` line during the lock, then `[EPISODE-CLOSED]` from the same pid with no restart, and a new `captured_at` row within 5 min of release.
- **D2:** exactly one `xstock-bar-availability-buffer-fail-stop` alert row, resolved by `xstock-intake-writer` with evidence.
- **D3:** the refused count matches; the `[INTAKE-TALLY]` line (out.log, written at the next clean shutdown) reads reconciled with `openEpisode:false`.
- **D4:** 0 duplicate keys and 0 null `winning_revision_id` from lock − 30 min to release + 30 min. A held snapshot dropped permanently FAILS D4 (§7.5).
- **D5:** the gap stays visible to the continuity check.

**VOID (§5.3):** the lock released before the first `[REFUSING]` (bound never reached, as Dec 23); any restart or deploy between the lock and the D3 tally; the window overlaps the R2prime partition; a `db-pool-wait:dawntrader_main` row with `waitsOver5s>0` in [14:44:50, 14:49:20].
**Freeze grading (§5.13(h)):** ≥ 5,000 ms cumulative `DRIFT_WARNING` in the D1 or D2 window turns a FAIL into a VOID; one line ≥ 5,000 ms in the D4 window turns a PASS into UNDER-EVIDENCED. GRADED-PARTIAL does not end the chain.
**Abort:** the hold transaction ends itself at 270 s; if something goes wrong mid-hold, `dt-sql`'s 300 s kill is the backstop. Never restart the app to abort (a restart voids the run and breaks D3).

**Dec 28 record:** VOID on two grounds; 166 frames lost through the permanent-drop path (flush `85bcf0fa`, alert `cf5767b5`). The fix is row 16a `B-WRITE-TIMEOUT-ORDERING`, **after live (Kyle 2026-11-04); do not pull it forward**, it is Kyle's to re-slot. Jan 4/5 run the current code.
**Alerts on this batch:** `ac891fa0`, `6148141c` are mine and never acked; they clear on the close path. Open governance exception row `bf4038325`. `bbbe4b01` is acted on at the verdict. Step 10 owes: System Impact Map, System Manual, GOVERNANCE_EXCEPTIONS.

---

## 2. Every open or parked batch I own

Plan order: `1-system-manual/MASTER_PLAN.md` (ANALYST section, line 61 on). Row detail: `1-system-manual/SPRINT_TO_LIVE_PLAN.md`. **"Parked before Step 6" means code reviewed and CI green, waiting for a deploy slot.** KD-276: nothing to staging before **Jan 6 21:17Z**. KD-284 (1): work waiting over a week is re-tested and re-read by its author before deploy.

| batch (row) | step | where it stands, proof, what it waits for | traps learned |
|---|---|---|---|
| **B-XSTOCK-SCAN-STALLS freeze repair, design B3** (KD-276, KD-279) | **5 DONE** — CI `52389728290` 7/7 at `e147625493a32104dca1cda90d77155ad5e57da5`; Gate D CONFIRMED | Step 6 planned Jan 7 08:00-14:20Z **at the earliest, if Kyle approves** (PM asks him; say it that way). Card `CI + Deploy`, Blocked on Kyle. Then design option A (`867b2f056`). Records: `Change Lists/B_XSTOCK_SCAN_STALLS_FREEZE_B3_CHANGE_LIST.md` + `_STEP4_GATE_A..D.md` | never ack or resolve `ba2d0ddd`, `aa19b28b`, `adac66d6`, `f37c9c31`. Leg (c) duration is RULED ON REPORTED FACT until read from the watchdog's own `compact:` line |
| **B-XSTOCK-BAR-AVAILABILITY (#707)** | **9 (R2'')** | #707 repair parked before Step 6. ATR prediction note `dc87afcfffff035a40637474f6ee50b35d982301` (supersedes `a3bdd6a6a`): **figure owed to PM** — re-price with NEW's k (was due 08:00Z Dec 29; now after resume). Script `scripts/analysis/atr-prediction-reprice.py` (dt-sql read only, ~1 s); binding k + S_n read off stored bars after 21:17Z of the last full session; predicate `mode='paper'`. Amend 6 CONFIRMED `1587199816180564093`. KD-286: CC-B writes, CC-C owns, Langston's three conditions `1587076697902026874`. Recount r2 `4a93a525b`. Record: `Batch Completion/B_XSTOCK_BAR_AVAILABILITY_PROGRESS_REPORT.md` | never ack `ba8b42e2`, `ef6190ce`, `8bd256bc` |
| **B-NEWS-ALTDATA-LAYER (124c)** (KD-269, 270, 282, 287, 288) | obj 9 **5 DONE** (CI `51648562352` at `e38706247`); obj 8 **4 DONE** (warm pull `9351750f6` HELD, KD-277); obj 6 inc 1 **5 DONE**; increment 3 (KD-282 sources) **Step 2** pre-audit at `3b19836052e67b9bfbb45e0016e5d77af6d7493a`, r2 `41e50d268`, r2 fold `19dc4c00f823ede768fbd12e5e6488e50eb93f0c` | **No deploy, DB write or release until Kyle sees the design** (`1585713938631364731`). Inc 3 waits on Langston's ruling (dispatched `1587095930732028036`); then PM owes me 4 C2 items. Pre-audit: `Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` | **KD-287:** the SEC contact address lives in a settings row only, never in code, a commit, a log, Discord or a note; the terms line says "a contact is declared", never the value; a real 10 req/s limiter with a refusal path, checked at Step 4 (Langston `1587104622210719915`). Kraken §9 read literally bars all automation (pre-audit line 366) |
| **P19-B-DROUGHT-2 (124b)** | **2** | live hour done `f1b74bc3b` (ungraded). Waits on the freeze repair | — |
| **B-EXIT-TICKER-LEG-ADAPTER-SIDES (65)** OBJ-3 | **5 DONE** (CI `52162704345` at `f2673aed8`) | Step 6 parked Jan 6+; KD-285 amendments filed `2411174e0`. **Owed before deploy:** an hourly + shutdown restRtt snapshot line (build/pid/startedAtMs) through Step 4. Step 10: System Impact Map price-cache row REQUIRED, System Manual N/A | #707 P10 rebuild is mine, unbuilt, Kyle owns owner/timing |
| **B-BALANCE-CORRECTNESS-PROOF (87a, #614)** | **5 DONE** (CI `52136280589` 4/4 at `c825d6164`) | Step 6 parked. Step 7: read-back === 10. Gate B pre-restart owes `friction_divergence` per class | — |
| **B-VTS-BOOKING-REFUSAL-VISIBILITY (3b, #1130)** | **5 DONE** | Step 6 parked; GOV_EXC row `a77ad2ad7`; file §D.4 DEPLOY_WINDOWS at Step 6; name the positive-control deviation in the Step 6/7 dispatch | — |
| **B-FEE-BASIS-STAMP (107a, #1097)** | **2** | pre-audit `b30894f59` with Langston, offline; moved from CC-B Dec 24; Langston PROCEED to Step 2 with seven conditions `1585397216850477277` | — |
| **B-DECISION-INSTANT-QUOTE (112)** | **2** | offline audit re-pinned `c0f9a94a6`; the rest waits for the first release | — |
| **B-EXIT-DECISION-RUNG-STAMP (113)** | **6** — tag tool installed on staging Dec 23 (`02a4a1840`, CI `51257993150`), proof passed | booking holds wait for **Kyle's flip (KD-256)**: hosted connection logging on for ≤ 24 h, then off; only Kyle flips; not before INFRA proves the route (KD-252 INFRA owns custody, I grade read-only) | GOV_EXC `d4e8061b2` open |
| **B-RECORDER-BOOT-SET (118, #1072)** | **5 DONE** (CI `51275652373` at `0179af8e7`) | kept by Kyle (KD-259), parked behind the first release; GOV_EXC `50cb3395c` (alert `e9fd5baf`) | — |
| **B-ARCHIVE-WRITER-LIFECYCLE (119)** | inc A **5 DONE** (CI `51378465590` at `5bde55371`); inc B **5 DONE** (CI `51429486863` at `4c26ec4d2`) | Step 6 parked (KD-248) | — |
| **B-ARCHIVE-FLUSH-DRAIN-ORDER (120, #1078)** | **5 DONE** (CI `51334610137` at `606eff6ca`) | Step 6 parked; GOV_EXC `17f6dea84` (rows 119+120) | — |
| **B-OPEN-REFUSAL-DURABLE-ROW (8a, #1083)** + **B-STALE-BOOK-DEPTH-REFUSAL (8b, #1085)** | **5 DONE** | joint PM slot after NEW row 9j, 8a first. Then 8c (`#1080`), then row 156 Step 2 | keep `79f8258a` and the OPEN declaration to the governed close; no manual ack |
| **#686 shared placement** | **5 DONE** (code `4ead9919a`, CI `52167070989`) | next R1 (owes `.env` readback, held-mode note); GOV_EXC `453186c4d` | — |
| **B-VTS-REST-DEADLINE (4b, #1073)** | **5 DONE** (`ee5d5a46c`, CI `45877237324`) | Step 6 at a compatible slot | — |
| **#961 B-XSTOCK-BID-TRIGGER-RELAND** | **5 DONE** (`2d8635ed6`, CI `45842708142`) | Step 6 after staging gates; re-quote lines at release | — |
| **B-XSTOCK-ATR-RECORD (196a, KD-165)** | **8 PARTIAL** | Obj 7 ungradable (Coltrane Dec 17, `43445e4a4`). No new read until both prerequisites in that record hold | — |
| **B-COST-ENV-CAPTURE (KD-142)** | **10 CONFIRMED → Observation** | alert `4a698c60` Jan 4 03:00Z (see §1) | — |
| **#1191** | **3 P4** | re-slot needs renewed Coltrane concurrence | — |
| **#1154** | **7 open** | riders `443eca9c8`; staging and Stage 5 reset held | — |
| **B-PRICE-SIDE-BY-JOB (17 / 3n)** | in flight, per piece | records `…8A_P3_PROGRESS_REPORT.md`, `…8A_P4C_AUDIT_AND_PLAN.md`; keep `1ae9a06b` and `e473d7da` unacked to their parents' close | — |
| **B-PAPER-CONFIRMATION-RUN (156)** | HELD, Step 1 r2 approved (`05b0f5de8`) | Step 2 waits on 8c | — |
| rows **16a** `B-WRITE-TIMEOUT-ORDERING` and **59g1b** `#1213` | off Kyle's list | wait for Kyle (16a after live, 59g1b on the after-live list) | — |

---

## 3. What Kyle approved or decided that binds this work

Source: `1-system-manual/pm/DECISIONS.md` (read the row; these are summaries).

- **KD-34:** technical questions are decided by the owning session + Langston (+ Coltrane) to consensus; PM records. Kyle decides scope, risk and money.
- **KD-36:** trailing, ratchet and break-even stay OFF in paper and the VTS until after live.
- **KD-106:** usage stop at 85% of the weekly allowance. **KD-272:** restart after the Dec 24 stop; no Codex switch without Kyle's word.
- **KD-183:** xStock intake self-recovers; done = a fail-stop clears without a manual restart, proven, nothing lost or double-written.
- **KD-252:** INFRA owns row 113's database-log evidence; ANALYST grades. **KD-256:** hosted connection logging on for one day, then off, for row 113; only Kyle flips; terms r4 at `07a95e462` §3; not before the tag tool is released and INFRA proves the route; span ≤ 24 h.
- **KD-259:** keep row 118's recorder fix; parked before Step 6 until after the first release.
- **KD-262:** one-off holiday prep for Dec 25 and Jan 1 (`pm/HOLIDAY_NOTE_2026-12.md`).
- **KD-266:** B-XSTOCK-SCAN-STALLS full investigation, paper only. **KD-276:** both scan-stalls fixes go ahead (freeze: cheap writes then batch, options at `408ff245f` B then A; scan: newest 240 bars); **nothing to staging before Jan 6 21:17Z**; #392 parked. **KD-279:** the freeze repair may be written before 124b, as its own separable commit.
- **KD-267:** SEC company filings are the approved news source for 124c: free, no account, no key; capture only.
- **KD-269:** 124c captures nothing until one design covers both classes; SEC filings xStock only; design goes back to Kyle.
- **KD-270:** crypto sources chosen by reputable practice; April sources re-tested through the KD-184 method.
- **KD-275:** the rating scale is **NOT approved**; owner + Langston settle it on a sourced baseline with monitoring.
- **KD-277:** Supabase downloads (124c obj 8 ~8 GB; 19c P7a ~44 GB) only with nothing left in hot storage; held to Dec 30; byte stop plus a PM slot.
- **KD-282:** collect four free sources (C1 Binance futures positioning, C5 Kraken listings, C3 DefiLlama stablecoins, S3 SEC), stored in the database, hot/warm/cold archiving, a documented and calibratable score, a review plan.
- **KD-285:** criteria for no-restart observation periods.
- **KD-286:** systematic xStock bar fix (CC-B writes, CC-C owns, #707, MASTER_PLAN NEW 5h).
- **KD-287:** the SEC contact is Kyle's own email address, kept in a settings row only. (Do not write the value anywhere; it is a setting.)
- **KD-288:** only Kyle's own money is traded; this covers the Binance **archive** terms only, **not the live interface.**
- **KD-283 / KD-284:** a better deploy method; step 1 binds us: author re-tests anything waiting over a week, each release proves the previous build can read what it wrote, new trading behaviour ships switched off where it can.
- **KD-248:** #686 weights. **KD-202 (mine):** no midpoint in any decision including the EV gate.
- **Kyle 2026-10-19:** no new batch unless it is on his agreed list; the main Dashboard and AI pages are off-limits unless paper or the VTS is broken.

**Discussed, NOT approved:** the KD-275 rating scale; any 124c capture, DB write or deploy (KD-269); the warm pull (KD-277); pulling row 16a forward; the §5.4(c) longer hold; B3's Jan 7 deploy (asked, not yet answered).

---

## 4. Reviews unanswered and rulings with open conditions

(Langston's reviews move to Coltrane on the Codex shift; re-send each with its record.)

- **124c increment 3 pre-audit** at `3b1983605`: dispatched `1587095930732028036`, no ruling yet.
- **Langston's four r2 edits on the macro feed paper are all in `19dc4c00f`** (`Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md`): (1) 2.1 scope before 4.1/4.2, line 360; (2) funding-rate reader census, line 361; (3) PDF no-referring-page stamp, line 362; (4) residual edit layer, line 363; plus "before Dec 4 nothing asserted", line 364; header line 359. His missing clauses 6.1 (line 350, C1 live) and 1.4/3.1/4.5 (line 351, C1 archive) are in the terms table. His C2 ruling `1587103709429497937`: disposition PROCEED, text CHANGES-NEEDED; the "already feeds an automated trading input" sentence is corrected in a PREVIOUSLY/NOW block (line 342: `amr_runtime.mode` is shadow for both classes), and his "sharper exposure" (funding rate passed into an OpenAI call through `market-snapshot.ts:38` → `ai-market-analyzer.ts:14`) is at line 374. **Still owed by me:** what the live Binance interface's non-commercial terms mean for the existing macro feed (`external-macro-feed.ts:234`, `fapi/v1/premiumIndex`), folded into one Kyle question with the AI-transmission point. No work on the AI page itself.
- **#707 ATR prediction:** the k-based figure to PM (above).
- **Row 65:** restRtt snapshot line through Step 4 before deploy.
- **#686:** R1 with its two owed items.
- **KD-183:** Langston's conditions A and C done (`94d8adbb7`, §7.7); B owed (Jan 2). Conditions 1-3 on #705 recorded `5290d533f`.
- **#1250:** stop freshness owed to #961/#959 at row 2 Step 11; Kyle owed the 151→108 correction.

---

## 5. Held deploys, order and conditions

1. **B3 freeze repair** (the only one with a date). Order and rules: change list §3, §3c, §3d.
   - **Jan 6 from 21:30Z — the replay, on staging, from a checkout of the sha you will deploy** (currently `e147625493a32104dca1cda90d77155ad5e57da5`; if the branch moves, re-run CI and use the new full sha; replay and deploy must be the same sha):
     ```
     T=$(mktemp -d); git clone -q --shared /home/deploy/dawntrader "$T/r"; git -C "$T/r" fetch -q origin migration/aws-supabase
     git -C "$T/r" checkout -q <sha>
     cmp -s /home/deploy/dawntrader/package-lock.json "$T/r/package-lock.json" && ln -s /home/deploy/dawntrader/node_modules "$T/r/node_modules" || (cd "$T/r" && npm ci)
     D=$(mktemp -d); cp /var/log/dawntrader/system-alerts.jsonl "$D/"
     cd "$T/r" && SYSTEM_ALERTS_FILE="$D/system-alerts.jsonl" nice -n 19 ionice -c3 npx tsx scripts/alert-store-replay.ts --graded <sha>; cd /; rm -rf "$D" "$T"
     ```
     **Gates:** phase 2 hold p99 < 50 ms, max < 250 ms, compaction locked < 1,000 ms, nothing threw — else a **B3 BLOCKER**: no Jan 7 deploy, post the full distribution, back to Step 9. Phase 0 is ungated, but phase-0 hold p50 > 170 ms or any phase-0 hold ≥ 1,000 ms blocks until explained at the code. **One run**; re-run only if the run itself was invalid (floor/sha refusal, crash before the verdict). Predictions are in §3.
   - **Jan 7 08:00-14:20Z, only if Kyle approves:** `dt-deploy <full sha> --by codex-c`. Must land by ~14:20Z (after 14:30Z the first compaction waits for 21:00Z). Nothing forces the first compaction: the watchdog runs it within one 5-minute timer period. **Leg (c):** `journalctl -u dawntrader-watchdog.service --since '<deploy>' | grep 'compact:'` ⇒ PASS = `locked` < 1,000 ms. Fallback only (a `compact: FAILED` line, or none by deploy + 15 min): `npm run system-alerts -- compact --by alert-store-compactor` as `deploy`, after reading why.
   - **Bridge install, same window, INFRA's:** piece 8 (`130fc0b52`) changes `comms-infra/discord/discord-langston-bridge.py` so the alert lane also reads `system-alerts.archive.jsonl`. It runs on Helsinki and `dt-deploy` does not touch it; INFRA installs it with the deploy (Gate C §C3).
   - **(b′) burst check:** read the Jan 7 14:30-15:30Z hour (threshold ≥ 10 landed writes a minute; §3c); no burst ⇒ read each following weekday's hour; 10 without one ⇒ report "ungraded — no burst in 10 sessions".
2. **Everything else parked before Step 6** (§2): behind the first staging release and a PM slot, in MASTER_PLAN order; 8a before 8b; 118 per KD-259; 119/120 per KD-248. Each owes the KD-284 re-test first.

---

## 6. Alerts I own

**Never ack** (an ack silences the next occurrence, `#982`): `1ae9a06b`, `e473d7da`, `8bd256bc`, `ba8b42e2`, `9798d24f`, `bbbe4b01`, `ea881125`, `ef6190ce`, `7905419f`, `79f8258a`, `e1d4b0e6`, `d34a3f96`, `6148141c`, `ac891fa0`, `5b2849e0`, `8f5d799a`, `088fc1ee`, `7000f204`, `b5d6d37d`, `826f2c3d`, `e20701a2`. **Never ack or resolve:** `bceb21a2`, `ba2d0ddd`, `aa19b28b`, `adac66d6`, `f37c9c31`.
**Resolve with evidence when the work is done:** `194856db` (today), `0c234cae` (Dec 31), `fb845859` (Jan 4), `4a698c60` (Jan 4, only after both legs), `53ec89a7` (re-arm a quarter ahead), `94aa8de9`/`64abacb9` (resolve-only), `17d95770` (book the next).
**Families:** `xstock-stale-fill-block` → resolve, never ack (`#994`). VTS unpriced closes → resolve citing the write after reading the streak.
**Seen due and unrouted this morning, not mine:** `6f5b18e2` (stale fill), `d067612c`, `c947bc64`, `1f56096a` (VTS UL/USD no price). Check owner markers before acting.

---

## 7. Waiting on Kyle (PM holds these)

1. B3 deploy Jan 7 08:00-14:20Z (KD-276 window opens after Jan 6 21:17Z).
2. KD-256 one-day connection-logging flip for row 113.
3. The 124c design (`1585713938631364731`) and the combined terms question (live Binance non-commercial terms + vendor data sent to an AI service).
4. KD-275 rating scale (r8, through PM).
5. Re-slotting rows 16a and 59g1b.
6. If Jan 4 and Jan 5 both void: the §5.4(c) longer-hold decision.
7. #707 P10 owner and timing; #531 weekend options paper; #1250's 151→108 correction.

---

## 8. Uncommitted, unpushed or living only in memory

- **Clone:** clean and level with origin after this note's commit (only `.claude/launch.json` untracked). Nothing unpushed.
- **Scratch:** my scratchpad holds only working copies and query scratch; nothing in it is evidence that is not already committed.
- **Memory:** my working state is `MEMORY_CC_C.md` (mirror `.claude/memory/MEMORY_CC_C.md`); everything you need from it is in this note. Its POSITION block points here.
- **Session-only timers:** deleted at handover (§1); the staging alerts carry their work.
- **Owed and not yet written anywhere but here:** the `preclear.sh` actor trap (§1a); the ATR figure (§2); the live-interface terms fold (§4).

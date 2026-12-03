# MEMORY — PM Claude

> Per-session notebook (cap 10 KB; rules file + this ≤ 18 KB). Rules: `1-system-manual/PM_CLAUDE_RULES.md`. Startup prompt: `Claude Comms and Packages/PM_CLAUDE_STARTUP_PROMPT.md`. Clone: `C:\DawnTraderV3-pm`. Records: `1-system-manual/pm/` (DECISIONS.md, reviews/).

# ▶▶ CURRENT POSITION — READ FIRST
- **RETURN TO CLAUDE DEC 1 (KD-140, on Kyle's order):** `1-system-manual/pm/handovers/2026-12-01_codex-to-claude.md` is the resume list, including open KD receipts, reviewer work and Claude schedule restoration. Leave Codex hourly heartbeat paused after switch. Langston primary, Coltrane standby by name. Apply hourly `pm-crew-check` for all four plans and returns. Preserve KD-136 in the sheet for any later Codex return.
- Archived 2026-11-28 · ur-a-1128-canceled-slot → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · infra-nudge-1130-cleared → `1-system-manual/pm/archive/memory/2026-12.md`
- **Token Economy** OBJ-3, transition skill and P8 landed `7e1d83804`, CI 46145819606 4/4. P6 shadow passed 519 comparisons; activation needs review. OBJ-2 awaits Claude; P10/P11 and KD-118 open. Amd-1 F-3 approved `6c9437801`, recorded `9aacd05d4`; routing install and active observation remain open. KD-129 source `0d5b6c0e2`.
- Archived 2026-12-01 · alert-followup-1124 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-11-24 · db-helper-retire-step4-superseded → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-24 · old-green-ci-record-cleared-1124 → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-03 · prior-handover-1123 → `1-system-manual/pm/archive/memory/2026-12.md`
- **CLAUDE RESUMED DEC 1 09:0xZ (S8, usage stop cleared).** Re-enabled: wake-watcher-heartbeat, daily-claude-currency-check, freshness-log-review, transcript-bloat-check; guard cron 2baea955 (hourly :17; usage 85%, alert-followup --record, full crew check). Langston on. OBJ-2: all four builders read 250,000. All four picked up and match the sheet; INFRA pruned memory. KD-141 (Birth Cap guard = INFRA pre-sprint 19b) + KD-142 (#1263: cost capture CC-C list 2 after the KD-121 replay; January limb after-live) decided 12-01 at 8b59301e9, both ACKED (ANALYST 11:25Z, INFRA 11:26Z). CI fixed 1ee24b1dd, green. ENTRY GATE P7: Kyle ruled 12-01 ~20:00Z "Yes to both": KD-144 amend r6 approved, KD-145 Ask B after live as B-XSTOCK-REFUSAL-REASON-RECORD (CC-B), commit 064c13313 with slot record; relay to NEW + Langston, await NEW ACK. INFRA nudged 20:0xZ on Kyle's word (P10 r3 43e3d0ed8 committed 19:43Z, no Langston dispatch, idle since 19:48Z); Birth Cap hold RELEASED 19:39Z, P10 hold lifts after r3 clears + install + first clean run. Still for Kyle: 76-h unanswered-page finding (Infra, unplaced; slot check first), credit-exhaustion billing question, VTS Jul-Sep pull.
- **DEC 2 04:40Z OPEN:** Kyle owes #1257 (rec: after Birth Cap guard; slot rec 20261202T012246Z_CC-INFRA_..., corrected figures posted 02:23Z) and #1268 xStock zero volume (rec: after live; slot rec 20261202T032302Z_CC-A_...). Both records UNTRACKED: commit with the KD row. Literal-A return DONE 09:00Z (ANALYST readback 09:08Z clean, no HOLD); 8c Phase B awaits OLD release.
- Archived 2026-12-03 · kd149-156-relayed-1202 → `1-system-manual/pm/archive/memory/2026-12.md`
- **FOR KYLE after slot check (Langston 12-02 07:11Z):** O-3 successor, journal every dt-deploy refusal path (outside B-DEPLOY-WINDOW-GUARD O-3, owner CC-INFRA), unplaced.
- **USAGE STOP SENT 2026-12-03T10:48Z at 92% (KD-157 line 95%; Kyle 'pause until the reset'):** paused wake-watcher-heartbeat, daily-claude-currency-check, freshness-log-review, transcript-bloat-check; Langston crew-switch off (status inactive/disabled); guard cron 2baea955 deleted; OLD/NEW/ANALYST/INFRA(local_1a70b6ce) sent stop, stop lines pending. Resume = reverse this list on Kyle's word. cashflow-workbench-gardening (other project) left running. KD-165 (196a routes captured ATR to paper/shadow atr_at_open + exit atr_at_exit, Kyle) 4199da7fc, ACK pending CC-C. KD-166 (Opening Range backtest runs from stored records, ATR source named; Infra ACK after reset) + KD-167 (step-2 gaps) at 1fd29bc28; skill fix 104c45fed, Coltrane review asked 1578005446349037682 with KD-163 consolidation. LSP helper (~7 GB, rebuildable cache) off-switch awaits Kyle. RELAY CC-C at resume (KD-165 audit): TEC weekend freeze is redundant (weekend shutdown suspends xStock trades); real exit change = B-NEW-42b halt/split wait.
- **KD-157 (Kyle 12-02 ~19:55Z): THIS WEEK ONLY the stop line is 95%, until the reset 12-03 23:00Z; KD-106 85% returns after.**
- **USAGE RULE KD-106 (Kyle 11-20 ~10:15Z, replaces KD-99/98%):** at 85% weekly run pm-usage-stop (sessions finish, clean stop), all stopped by 90% (88-89% ok); rest reserved for PM+Kyle and his other projects. Guard cron 2baea955 (session-only, expires 7 days).
- Archived 2026-11-19 · resumed-1119 → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-20 · laptop-off-1120 → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · kd85-88-decided → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-20 · kd91-93-decided → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-19 · pointer-group-b → `1-system-manual/pm/archive/memory/2026-11.md`
- **DESKTOP COMPUTER USE DISABLE TEST — ACTIVE, DO NOT RESTORE WITHOUT KYLE (2026-11-12):** Both desktop Computer Use plugins remain disabled; `notify = []` and `SKY_CUA_NATIVE_PIPE_DIRECTORY = ""`; Browser and Chrome remain enabled. The Codex desktop host relaunched its Swift helper despite those settings. Kyle directed PM to leave the app running, leave the plugins disabled, and stop trying to kill the helper while the test continues. Non-UI work continues and staging checks are browser-scoped only. Exact restoration material: `C:\Users\kyleg\.codex\config.toml.computer-use-test-20261112T012821Z.restore.txt`.
- Archived 2026-11-19 · pointer-group-a → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · kd104-107-closed → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-11-20 · popup-closed-1120 → `1-system-manual/pm/archive/memory/2026-11.md`
- **Pushing:** CI idle check as its own call; commit and push in SEPARATE calls.
- Archived 2026-11-04 · done-today-2026-11-04 → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · nudge-0131-cleared → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · nudge-0201-cleared → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · nudge-0231-cleared → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · outage-resolved-0520z → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · nudge-0801-withdrawn → `1-system-manual/pm/archive/memory/2026-11.md`
- **FOR KYLE LIST (Infra 11-16 ~08:35Z, Discord 1571809848444584037):** B-TOKEN-WATCH-PACED-LIQUIDITY proposed after live (Infra): token study suspended pool-liquidity reads (AMENDMENT 18, credits); paced daily budget would restore part; primary outcome unaffected. Kyle may want sooner or paid. Birth-cap at Step 4 with Langston.
- Archived 2026-11-16 · nudge-0931-census-done → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · kd93-cause-found → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · nudge-11-16-1131z → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · kd-96-db-tool-recorded → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · kd-100-db-security-recorded → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · kd109-closed → `1-system-manual/pm/archive/memory/2026-12.md`
- **Small-items bundle +1 (ANALYST 11-16 ~16Z):** Settings "config snapshot" view 500s (route calls removed storage.getPortfolioBalance; repoint vs remove undecided). Not paper/VTS. Bundle ids in archive 2026-11: small-items-bundle-1/2-pending-kyle.
- Archived 2026-11-16 · nudge-11-16-1623z → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-16 · usage-87-safe-stop-superseded → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-22 · bte-amd1-step4-superseded → `1-system-manual/pm/archive/memory/2026-11.md`
- **B-TOKEN-ECONOMY STEP: 11 of 11 DONE — IN OBSERVATION (not complete).** Pushed c8b07e21f (progress report) + 9ee51c2d9 (Step 10). Langston memory pointer :113 (his set 5 B under ceiling). Board card -> Observation. Close waits: OBJ-2 (each session reads contextWindow 250000 at resume), OBJ-3 (Codex canary), P6 flip (--verify PASS >=50, check_failed 0/explained, separate commit, re-dispatch Langston). #1261 = decision for Kyle (proposed: CC-INFRA test repair after resume). 
- Archived 2026-12-01 · bte-legs-1121 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-11-22 · bwi-step11-1122 → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · bwi-closed-1122 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-11-22 · kd114-116-acked → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · kd117-closed → `1-system-manual/pm/archive/memory/2026-12.md`
- **Infra 11-22 ~20:20Z (Discord 1574166962525962435):** KD-115 item 2 installs after CI on bb141c124 + bridge idle. Folded into B-TOKEN-ECONOMY (PM leg, with P10/P11): alert-followup.mjs SESSIONS/SENDER_TO_ALIAS lack CC-PM, add + test row, Langston review. FOR KYLE next round: RIDER-3 guard-pm-slot SESSION_WORDS + inventory.py OWNER_PAT lack CC-PM; PM rec after live (KD-15); needs slot check first.
- Archived 2026-12-01 · row18-cover-1122 → `1-system-manual/pm/archive/memory/2026-12.md`


# OPEN
- Archived 2026-11-04 · stale-local-session-ids → `1-system-manual/pm/archive/memory/2026-11.md`
- Hourly "Wake watcher heartbeat" sessions pile up unarchived in the sidebar — ask Kyle whether to archive.
- Next analysis owed to Kyle: issues opened vs closed and batches opened vs closed per week since 2026-09-28.
- Archived 2026-11-05 · historical-pm-log → `1-system-manual/pm/archive/memory/2026-11.md`

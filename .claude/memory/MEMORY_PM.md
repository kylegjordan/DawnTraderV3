# MEMORY — PM Claude

> Per-session notebook (cap 10 KB; rules file + this ≤ 18 KB). Rules: `1-system-manual/PM_CLAUDE_RULES.md`. Startup prompt: `Claude Comms and Packages/PM_CLAUDE_STARTUP_PROMPT.md`. Clone: `C:\DawnTraderV3-pm`. Records: `1-system-manual/pm/` (DECISIONS.md, reviews/).

# ▶▶ CURRENT POSITION — READ FIRST
- **RETURN TO CLAUDE DEC 1 (KD-140, on Kyle's order):** `1-system-manual/pm/handovers/2026-12-01_codex-to-claude.md` is the resume list, including open KD receipts, reviewer work and Claude schedule restoration. Leave Codex hourly heartbeat paused after switch. Langston primary, Coltrane standby by name. Apply hourly `pm-crew-check` for all four plans and returns. Preserve KD-136 in the sheet for any later Codex return.
- Archived 2026-11-28 · ur-a-1128-canceled-slot → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · infra-nudge-1130-cleared → `1-system-manual/pm/archive/memory/2026-12.md`
- **Token Economy** OBJ-3, transition skill and P8 landed `7e1d83804`, CI 46145819606 4/4. P6 shadow passed 519 comparisons; activation needs review. OBJ-2 awaits Claude; P10/P11 and KD-118 open. Amd-1 F-3 approved `6c9437801`, recorded `9aacd05d4`; routing install and active observation remain open. KD-129 source `0d5b6c0e2`.
- **ALERT FOLLOW-UP 2026-11-24T09:20Z — routed; no new Kyle action.** INFRA resolved `07eba4b2` after 11 healthy hourly runs. `ba8b42e2` remains an ANALYST event-wait. OLD owns the `d92423ce` instrument; NEW owns eventual operational clear after a permitted deploy (`0765e6afa`); keep active/unacknowledged. Coltrane routed ownerless `9798d24f` to ANALYST: carrier B-XSTOCK-BID-TRIGGER-RELAND OBJ-12, fix home B-SHADOW-HOLD-CLOCK row 4c/#1144; keep active/unacknowledged until reviewed evidence.
- Archived 2026-11-24 · db-helper-retire-step4-superseded → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-24 · old-green-ci-record-cleared-1124 → `1-system-manual/pm/archive/memory/2026-11.md`
- **Prior handover:** `1-system-manual/pm/handovers/2026-11-23_claude-to-codex.md` (`14814384e`). KD-118 audit aids remain PM-owned. Preserve reconciled KD-114–117 receipts and carry unresolved questions in the new sheet.
- **CLAUDE RESUMED DEC 1 09:0xZ (S8, usage stop cleared).** Re-enabled: wake-watcher-heartbeat, daily-claude-currency-check, freshness-log-review, transcript-bloat-check; guard cron 2baea955 (hourly :17; usage 85%, alert-followup --record, full crew check). Langston on. OBJ-2: all four builders read 250,000. All four picked up and match the sheet; INFRA pruned memory. KD-141 (Birth Cap guard = INFRA pre-sprint 19b) + KD-142 (#1263: cost capture CC-C list 2 after the KD-121 replay; January limb after-live) decided 12-01 at 8b59301e9, both ACKED (ANALYST 11:25Z, INFRA 11:26Z). CI fixed 1ee24b1dd, green. ENTRY GATE P7: KD-143 (15:45Z) Kyle HOLDS the amend; NEW + Langston rework P7 to grade every xStock entering the RTB pool (busy/thin by pre-set rule), Discord 1577355839600328766; NEW ACKED 16:13Z; r6 Langston-confirmed (31ac48b14), put to Kyle 17:2xZ Discord 1577374627749953547, ruling due before Dec 8 21:00Z (Ask B open; slot rec 20261201T132252Z_CC-B still uncommitted). Still for Kyle: 76-h unanswered-page finding (Infra, unplaced; slot check first), credit-exhaustion billing question, VTS Jul-Sep pull.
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
- **11-21 ~11:35Z Kyle: batches must move, not sit.** Gate 3 RULED PROCEED; D-1/D-2 at 9285df148. TOKEN-ECONOMY PM legs: P8 alert-followup.mjs + P7 hook one-line at 0c79b6b34 (first live run: 3 CC-C unpriced VTS closes, ANALYST acting 1573665147829100566; repeat limit held); P4 tools list + CLAUDE.md rule 30 at 603c78710, PROOF MET: Infra 53,002 first-turn vs 92,974 control (tool list proves new def; context-restart, not fresh session; Discord 1573685684726800550). Guard cron now cc239f3f (usage + follow-up). Pushed 11-21 13:1xZ (head 8ec7ab0f1). Left: P10, P11. Gate-4 enum slot record FRESH (uncommitted), rec after live, to Kyle. Midpoint: no decision uses mid; residual fold into row 2 (CC-C) awaits Kyle.
- Archived 2026-11-22 · bwi-step11-1122 → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · bwi-closed-1122 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-11-22 · kd114-116-acked → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · kd117-closed → `1-system-manual/pm/archive/memory/2026-12.md`
- **Infra 11-22 ~20:20Z (Discord 1574166962525962435):** KD-115 item 2 installs after CI on bb141c124 + bridge idle. Folded into B-TOKEN-ECONOMY (PM leg, with P10/P11): alert-followup.mjs SESSIONS/SENDER_TO_ALIAS lack CC-PM, add + test row, Langston review. FOR KYLE next round: RIDER-3 guard-pm-slot SESSION_WORDS + inventory.py OWNER_PAT lack CC-PM; PM rec after live (KD-15); needs slot check first.
- **FOR KYLE, after Langston scope review of row 18 (OLD 11-22, Discord 1574099488753057973):** row 118 (#1072, crypto recorder frozen symbols / empty-start no-retry / ticker-batch omits) marked covered by row 18 B-UNIVERSE-REFRESH-ACTS (CC-A), #1072 closes with it; xStock frozen list stays row 31 (CC-C). Acked OLD.


# OPEN
- Archived 2026-11-04 · stale-local-session-ids → `1-system-manual/pm/archive/memory/2026-11.md`
- Hourly "Wake watcher heartbeat" sessions pile up unarchived in the sidebar — ask Kyle whether to archive.
- Next analysis owed to Kyle: issues opened vs closed and batches opened vs closed per week since 2026-09-28.
- Archived 2026-11-05 · historical-pm-log → `1-system-manual/pm/archive/memory/2026-11.md`

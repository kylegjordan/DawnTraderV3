# MEMORY — PM Claude

> Per-session notebook (cap 10 KB; rules file + this ≤ 18 KB). Rules: `1-system-manual/PM_CLAUDE_RULES.md`. Startup prompt: `Claude Comms and Packages/PM_CLAUDE_STARTUP_PROMPT.md`. Clone: `C:\DawnTraderV3-pm`. Records: `1-system-manual/pm/` (DECISIONS.md, reviews/).

# ▶▶ CURRENT POSITION — READ FIRST
- **RETURN TO CLAUDE DEC 1 (KD-140, on Kyle's order):** `1-system-manual/pm/handovers/2026-12-01_codex-to-claude.md` is the resume list, including open KD receipts, reviewer work and Claude schedule restoration. Leave Codex hourly heartbeat paused after switch. Langston primary, Coltrane standby by name. Apply hourly `pm-crew-check` for all four plans and returns. Preserve KD-136 in the sheet for any later Codex return.
- Archived 2026-11-28 · ur-a-1128-canceled-slot → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-01 · infra-nudge-1130-cleared → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-12-03 · token-economy-obj3-1201 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-12-01 · alert-followup-1124 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-11-24 · db-helper-retire-step4-superseded → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-11-24 · old-green-ci-record-cleared-1124 → `1-system-manual/pm/archive/memory/2026-11.md`
- Archived 2026-12-03 · prior-handover-1123 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-12-01 · claude-resumed-dec1 → `1-system-manual/pm/archive/memory/2026-12.md`
- **DEC 2 04:40Z OPEN:** Kyle owes #1257 (rec: after Birth Cap guard; slot rec 20261202T012246Z_CC-INFRA_..., corrected figures posted 02:23Z) and #1268 xStock zero volume (rec: after live; slot rec 20261202T032302Z_CC-A_...). Both records UNTRACKED: commit with the KD row. Literal-A return DONE 09:00Z (ANALYST readback 09:08Z clean, no HOLD); 8c Phase B awaits OLD release.
- Archived 2026-12-03 · kd149-156-relayed-1202 → `1-system-manual/pm/archive/memory/2026-12.md`
- **12-04 ~14:45Z Kyle's internet/laptop restart:** all four builders resumed clean, none mid-action (OLD 15:03Z, NEW 15:04Z, ANALYST 15:07Z on Discord; INFRA working). Guard cron must be re-created if the session lost it. **KD-194 (5 xStock perps + Unified feed, B-PERP-FEED-UNIFIED, after-live pinned before 2027-03-01) + KD-195 (DB outage modelled on feed-loss protocols, amends #1260 Step 1) recorded bc77dbd7a, relayed 15:1xZ. ACKs: KD-194 and KD-195 complete (OLD ACKed 15:08Z; R3 timing agreed with ANALYST 01-04..01-30). Item 5 residence answer (r3 5f5a54250, Langston stands) relayed to Kyle 12-04 ~15:40Z, Discord 1578434608972832871.** **KD-195 settled answer (paper r11 96764c586; Langston PROCEED 1578449062753992920, Coltrane r9 yes, r10 wording yes pending) put to Kyle 12-04 ~16:42Z, Discord 1578451363921133781: approve E1+X1(+X1b priced)+L1+T2-direction+R1? Record his pick as KD-196.**
- **OPEN 12-05 00:45Z, HEAD DEPLOY OWNER (crew decision, KD-34):** deploy-drift alerts d92423ce + 0e066248 clear only on a head deploy; staging head gap 1,129 commits / 119 runtime files of several owners' work (OLD 1578572268173267008; OLD deploys re-cut 27e33d6c9 only, will not ack). Asked the group 00:50Z (1578573049718906955). OLD cleared its part 00:47Z. Coltrane ~01:0xZ: HOLD the full head (KD-185 RTB off staging until B-ENTRY-GATE; TEC Prime after RTB); 03:15Z order OLD 27e33d6c9 first, ANALYST re-cuts KD-165 onto it; alerts stay active+unacked; asked NEW/ANALYST/Infra for clear-or-hold per batch to PM. NEW HOLD all 4 (1578574148672684083); Infra CLEAR 3, no migrations (1578574279635632130); ANALYST owed. Langston 1578575164843753514: FOUR rows (+c00423a2 rung-4, 3bb19878 rung-2), all stay active/unacked/unresolved, CC-A on the keys; 3 unapplied migrations in gap; register alone allows one head deploy >=03:15Z. PM 1578575346230624388 asked him to confirm KD-185 holds head until B-ENTRY-GATE closes. Next: his confirm + ANALYST, then record.
- **KD-189..193 (12-04) all ACKED.** FOR KYLE, bundle after slot checks (none urgent): (1) NEW 10:34Z critical alerts promote within a minute (pre-audit §5 cef00336b, owner open); (2) Infra/Langston 11:11Z Langston memory reader reads compressed transcripts (ex-OBJ-5 of KD-191, 8fcd3595f). Coming: NEW's DB-outage options paper (4 questions) once Langston clears it; KD-192 perps rec r1 at Langston/Coltrane changes. O-3 successor still unplaced. (3) Infra 18:44Z (1578482047679332403): Helsinki /tmp cleaner false failure alert after a reboot when both passes are due; rec (b) one-line 'already running = normal exit'; Change List §9i 9ae917023; not slotted.
- Archived 2026-12-03 · resumed-1203-reset → `1-system-manual/pm/archive/memory/2026-12.md`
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

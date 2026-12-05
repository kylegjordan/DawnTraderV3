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
- Archived 2026-12-02 · kd147-148-decided-1202 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-12-03 · kd149-156-relayed-1202 → `1-system-manual/pm/archive/memory/2026-12.md`
- Archived 2026-12-05 · kd196-acked-1205 → `1-system-manual/pm/archive/memory/2026-12.md`
- **TRACK EVERY HOURLY CHECK, PM DRIVES IT (Kyle 12-05: "you are the project manager... actively follow up"):** KD-197 (79e500603, Discord 1578824467805773947 ~17:25Z): Kyle checked KD-184 r2 (56d98f27f) + KD-186 r2 (df1569cf6), approves neither yet; 9 asks to Langston+Coltrane for r3 of both (offline simulator, parallel conflict check, keep/revert loop, item map, angles, unselected-strategy test, recorded-history baseline, KD-186 per-item calibration-quality review, 124b back to group, ANALYST owner). Relay Coltrane<->Langston by hand until A6 #1241 (Infra est 8-10h, start ~12-08..10 after disk fix; told Kyle 1578828982357590178). Chase each hour; consensus then back to Kyle. NEW #1260 Step 2 skill gaps (SM not re-read, SIM not per component, no git-history for new components, PL-5 boot exits partial, census cannot-see partial) sent 17:25Z, queued; expect one-line result. Board card PVTI_lAHODmulEM4BfQP4zhOsLlk. R12 addendum e18b6f61c relayed. r3 BOTH at Langston 1578830132712439980 (~18:00Z): review/kd-184-method-r3 c02fa4963, review/kd-186-calibration-order-r3 1dae18c93; chase ~18:10Z if silent. Answer to Kyle 1578825661144109139. KYLE OWES (#1260, NEW 1578825369958481922): X1b outage position file (NEW: yes); stop with no real book in outage, keep 3n.u (NEW: yes). Record as KD on his answer.
- **SETTLED 12-05 ~01:20Z, head deploy (crew consensus, KD-34):** full head stays off staging until B-ENTRY-GATE closes (KD-185; Coltrane confirmed, Langston PROCEEDed order 1578575797587943437). Tonight: OLD 27e33d6c9 at >=03:15Z + ENGINE RESUMED, then ANALYST re-cut 864127d7c (parent 27e33d6c9, own Step-4 first); no restart until ANALYST obj-4 read (+30 min), no build change until obj-5. Four drift rows (d92423ce, 0e066248, c00423a2, 3bb19878) stay active/unacked, CC-A keys; NEW follows through after head lands. Infra CLEAR 3, NEW HOLD 4. Nothing for Kyle.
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

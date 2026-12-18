# CC-INFRA (Infra Claude) — SESSION TASK LIST — plain language, as of 2026-12-06

> ⛔ **YOUR ORDER COMES FROM `MASTER_PLAN.md` §2, "Infra Claude (CC-INFRA)" (KD-218, Kyle 2026-12-06). PM owns and changes it; where this list and the master plan differ, the master plan wins. Ask PM for any change.**

> ★ **KD-229 (Kyle 2026-12-07): PM keeps this list and the master plan.** You work your next item from `MASTER_PLAN.md` §2 and record only your step inside the current batch (your POSITION step line). PM makes every order change, here and in the plan, and corrects a stale POSITION block itself. The older update-in-three-places duty below is now PM's. Tell PM when you close, park or switch.
> **Placed by PM 2026-12-07 (KD-230), from the row 1a hand-off; full HOME lines in `RUNNING_ISSUES.md` "PM PLACEMENTS 2026-12-07":** `#299` fold the re-provisioning mkdir/chown into provisioning: an after-live line in `PRE_LIVE_SPRINT.md`. Tell PM if one does not fit.

> 📁 **Lives in `1-system-manual/`** beside the other session lists (`workflow-10-governance` Tier-1 task-list row).
> ⚠️ **CREATED 2026-09-11 AT `B-WAKE-LEAD-NAME` STEP 10 — IT DID NOT EXIST BEFORE.** Only `CC_A_SESSION_TASK_LIST.md` was in this folder (control: the same listing showed that file), so every earlier close by this session had no list to update.
> *(Superseded 2026-12-07 by KD-229 and the working-order section below: `MASTER_PLAN.md` holds the order; `SPRINT_TO_LIVE_PLAN.md` holds row detail only.)*
> **UPDATED IN THREE PLACES, IN THE SAME TURN:** this file → `SPRINT_TO_LIVE_PLAN.md` → `POST_AUDIT_ROADMAP.md` where it is roadmap-level. **When:** every batch close, and every time a batch, sub-batch, hotfix or investigation is slotted.

---

## ▶ WORKING ORDER — copied from `MASTER_PLAN.md` §2 "Infra Claude (CC-INFRA)" (PM, 2026-12-07, KD-229)

> The master plan wins if this copy differs. Your rows not yet in §2 stay in `SPRINT_TO_LIVE_PLAN.md` under your owner tag until PM places them. The older order blocks this replaces (calibration-first r4 copy, the 2026-11-04 order, the pre-sprint list and the derived queue) are in git at `f18350544`.

1. Protected: `B-TOKEN-WATCH-FOLLOWUP-MEMORY` P10 Step 9 HOLD; Dec 18 07:02:01Z follow-up OOM and 07:12:01Z summary lock skip (HOLD 1583388934761750581). Next natural checks Dec 18 08:01:25 and 08:12 UTC. Return to 19c between checks (KD-217).
2. Protected: `B-HELSINKI-DISK-RETENTION` Step 6, item 9 window 12-11 05:38Z to 12-13 05:54Z.
3. Protected: `B-TOKEN-WATCH` free-tier capture; `R-KRAKEN-OPENING-RANGE` (19a) Step 2, acquisition by Dec 9 00:00Z. Opening Range is one of the two places the edge-finding method may be used now (KD-216).
4. 5h1 `B-MUTATION-ANCHOR-CHECK` (KD-214) — **closed** (`ee28c4aa5`).
5. 19b B-BIRTHCAP-OFF-GUARD — Step 7 observation after the confirmed Step 6 install at d9cb93d1d. OBS-2 due Dec 17. Grade through Dec 19, disposition due Dec 20, reviewer Dec 21. Return from 19c on its protected checkpoints.
5a. Row 19c `R-OPENING-RANGE-DEJABREW-EDGE` (KD-236, KD-237, KD-238) — early edge read on Opening Range and DejaBrew: practitioner baseline first, then early signs of a before-fee selection edge with the edge-finding method, and a plain-language read-out for Kyle. Starts now in waits; Infra's main item the moment 19b closes, ahead of row 78. Catalog passed (a70290d78). Coltrane passed the offline opening-volume receipt method Dec 18 (1583318153935462481); receipt implemented offline at 8ebf770e7 with four CI jobs green. Coltrane passed the exact offline code at 04:49:46 UTC (request 1583344455589822570, recorded at c3b323a93). Offline bar query-plan check ef9a0e1ed passed CI 50235215549. Coltrane approved the offline query plan at 06:50:48 UTC (request 1583374835185221714), recorded at a0c134c3f. Live planning needs installed dt_reader evidence, database-owner exclusion covering table and index changes, and a cleared slot. Separate staging reader, quote-planning and acquisition gates remain. Deep work stays in the calibration section. Research only.
6. Row 78 dead-code reachability census. EARLY, after 5a.
7. Row 77 `B-LEARNING-SYSTEM-CENSUS`; then rows 20, 27, 30, 71, 93, 95 timed to their consumers.
8. Row 1m `B-DT-REVIEW-SIDE-BRANCH` — deferred, gives way to 78.
- Also named for Infra by r4, to be confirmed into the piece: row 7 storage headroom, rows 162-164, 85.

## 0a. ⛔⛔ OPEN AND STALLED — WORK I STARTED AND HAVE NOT CLOSED

| batch | stalled at | waiting on | note |
|---|---|---|---|
| ✅ ~~`B-DEPLOY-WINDOW-GUARD`~~ (`#1249`, plan §0 Infra order 10a, KD-56) | **CLOSED 2026-12-02** (Steps 10-11; Step 11 confirm with Langston) | — (O-3 in the wild carried by the owned `deploy-window-refusal` alert; mine to grade when it fires) | report `Batch Completion/B_DEPLOY_WINDOW_GUARD_COMPLETION_REPORT.md` §0 states the carried item first |
| ✅ ~~`B-DTREVIEW-ABSENCE-PROVENANCE`~~ (`#1181`, plan row 1w1) | **CLOSED 2026-11-14** (Langston CONFIRMED Step 11) | — | record `Change Lists/B_DTREVIEW_ABSENCE_PROVENANCE_CHANGE_LIST.md`; the live by-id fetch is unproven until a real side-branch review lands in the sync gap |
| ✅ ~~`B-SIZE-WATCH-BREACH-ALARM`~~ (`#1215`, plan §0 Infra order 10, KD-50) | **CLOSED 2026-11-14** (Langston CONFIRMED Step 11) | — | breach/missing/archive/tamper each their own alert; none has fired live yet (fixtures + drill carry them) |
| ✅ ~~`B-TOKEN-WATCH-STORAGE`~~ (`#1132`, Kyle D-2 2026-11-04) | **CLOSED 2026-11-06** (installed; Langston CONFIRMED Step 11) | — | report `Batch Completion/B_TOKEN_WATCH_STORAGE_COMPLETION_REPORT.md`; warn row `7b19347d` standing → FOLLOWUP-MEMORY P10/P15; pager-failure gap P16; post-close leg 12-03: upload-retry fix `becd0f3fa`, `1cc09d63` resolved |
| ✅ ~~`B-WAKE-OPENING-LIST`~~ (`#1241`, Kyle KD-20 + KD-21, 2026-11-04) | **CLOSED 2026-11-06** (installed `f38220b83`; Langston CONFIRMED Step 11) | — | report `Batch Completion/B_WAKE_OPENING_LIST_COMPLETION_REPORT.md`; A6 (Coltrane cannot wake Langston) with Kyle via PM; bridge-error finding folded into B-AGENT-INVOKE-FAILURE-NOTICE (#1198) |
| ▶ **`B-LANGSTON-TWO-WORKERS`** (KD-44, Kyle 2026-11-05; plan §0a Infra order 4a) | **Step 9** — observation; W ruling carried out (`46eea8ab9`, `11334d68b`, `17060963e`); daily reader each qualifying day, `12875bf3` (Dec 12) is the guarantee | nothing (data) | two review workers with per-batch lanes; a wait AND review-quality window before vs after (Kyle) |
| ✅ ~~`B-LANGSTON-MEMORY-WRITE-FENCE`~~ (`#1234`, Kyle-placed 2026-11-04) | **CLOSED 2026-11-06** (installed `fe3c4ad1f`; Langston CONFIRMED Step 11) | — | report `Batch Completion/B_LANGSTON_MEMORY_WRITE_FENCE_COMPLETION_REPORT.md`; the fence's page never fired (drill offered to Kyle via PM); §10.b exit-8 floor + exit-6 wording → `B-LANGSTON-TWO-WORKERS` |
| ✅ ~~`B-TRANSCRIPT-ARCHIVE`~~ (KD-47, plan §0a Infra order 4b) | **CLOSED 2026-11-10** — all seven objectives green; Coltrane CONFIRMED Step 11 at `6d9535aa` | — | report `Batch Completion/B_TRANSCRIPT_ARCHIVE_COMPLETION_REPORT.md`; Codex/reviewer-history expansion remains after live under `#1238`; board Review-field access gap remains under B-CREW-ACCESS-HARDEN |
| ▶ **`B-CREDENTIALS-PRIVATE-REPO`** (`#1023`, plan §0 Infra order 6) | parent in flight; `#1117` diagnostic and GB-8 `#463` closed | nothing | Deployer pin and GB-8 verified by Coltrane. OBJ-2 is the next parent objective in plan order |
| ✅ ~~`B-DB-READ-TOOL`~~ (KD-96, `#1259`, plan Infra order 5a0) | **CLOSED 2026-11-19** (Langston CONFIRMED Step 11) | — | report `Batch Completion/B_DB_READ_TOOL_COMPLETION_REPORT.md`; the four follow-ons finish the ban protection |
| ✅ ~~`B-TOKEN-WATCH-BIRTH-CAP`~~ (KD-90, plan Infra order 5a) | **CLOSED 2026-11-27 — Step 11** | — | Coltrane confirmed `c00388244`; shared report `a1fcd6a3a`, CI `45941919558` 4/4. `Batch Completion/B_TOKEN_WATCH_BIRTH_CAP_COMPLETION_REPORT.md`; both evidence holds continue |
| ✅ ~~`B-TOKEN-WATCH-LIQ-SHED-HOTFIX`~~ (`#1247`, hotfix) | **CLOSED 2026-11-16** (Langston Review = Approved) | — | note `Batch Completion/B_TOKEN_WATCH_LIQ_SHED_HOTFIX_COMPLETION_NOTE.md`; superseded by BIRTH-CAP's carve 0 at its install |
| ▶ **`B-TOKEN-WATCH-FOLLOWUP-MEMORY`** (`#1132`, plan §0a Infra order 5) | **Step 9** — reopened 2026-12-04 for the re-file trim; trim `688a34d7e` installed 2026-12-04T10:14:50Z and its first run read back | the store grades of 12-08 and 12-12T06:00Z (the 12-12 grade decides P15), then Step 10, Step 11 and Langston's confirm | Item B Step 6 rides a later app deploy; the needrestart and `#1269` installer riders go as their own reviewed change; never enable Langston worker 2 |
| ✅ **`B-DISK-HEADROOM`** (plan row 6) | **CLOSED 2026-12-01** — report `Batch Completion/B_DISK_HEADROOM_COMPLETION_REPORT.md` | Langston: Step 11 confirm | headroom band ≈40–53 months vs 200 GiB (≈34–45 vs 186.26); second interval at the Jan 1 peak rides plan row 7; `21cacc38`/`b178ed3d` resolved after the close push |
| ✅ ~~`B-DB-READONLY-ROLE`~~ (KD-100, plan Infra order 5a1) | **CLOSED 2026-11-24** — Coltrane Step 11 CONFIRMED at `20541a639` | — | report `Batch Completion/B_DB_READONLY_ROLE_COMPLETION_REPORT.md`; `dt_reader` is the database-enforced crew-read boundary |
| ✅ **`B-DB-MAP`** (KD-101, plan Infra order 5a2) | **CLOSED 2026-11-24** | nothing | Coltrane Step 11 CONFIRMED `77516b4a5`; report `Batch Completion/B_DB_MAP_COMPLETION_REPORT.md`; reviewed R `13154e33e` / C `6d1b73329`; real weekly match verified |
| ✅ **`B-DB-HELPER-RETIRE`** (KD-100, plan Infra order 5a3) | **CLOSED 2026-11-25** | — | Coltrane Step 11 CONFIRMED `c38e3c23`; report `Batch Completion/B_DB_HELPER_RETIRE_COMPLETION_REPORT.md`; 33 checked-in surfaces retired, 53 reviewed live helpers removed, two reads use `dt-sql` and the B-XSTOCK-FEED-SANITY P6 owner hold remains |
| ⏳ **`#1237` + `#1238` `B-CODEX-CONVERSATION-BACKUP`** | after live (Kyle D-1, 2026-11-04) | me | one backed-up, searchable and restore-checked path for all five Claude sessions, all five Codex chats, Langston and Coltrane |
| ✅ ~~`B-LANGSTON-RELIEF`~~ (sprint §0 row, Kyle 2026-10-16) | **CLOSED 2026-11-05** (Langston CONFIRMED 2026-11-05T03:04:32Z) | — | report `Batch Completion/B_LANGSTON_RELIEF_COMPLETION_REPORT.md`; the ceiling carried to `B-LANGSTON-CLAUDEMD-RESIDUAL` (Kyle option A) |
| ✅ ~~`B-LANGSTON-CLAUDEMD-RESIDUAL`~~ (Kyle-slotted 2026-10-20; folds `#974`) | **CLOSED 2026-11-14** (Langston CONFIRMED Step 11) | — | kept-lines successor proposed to Kyle (not started); the guard's first live alert mints 11-15 05:41Z from my test row — resolve it by hand |
| ⏸ **`B-CREW-ACCESS-HARDEN`** (`#1092`, `#924`) | **Step 9**, paused | **Kyle** — stays paused until he says otherwise (2026-11-04) | P3a fixes at `ddf7eafac` unreviewed; disposable keys stay; **its three 2026-10-15 commits to `comms-infra/AGENT_AUTHORING_GUIDE.md` are not installed — both agents' home copies differ (`verify-agent-artifacts.py` at `d2f4b553a`: 23 match, these 2 differ), found by `B-LANGSTON-CLAUDEMD-RESIDUAL` P8, installs with this batch; add `C:\DawnTraderV3-pm` to the caller census on resume (#1092) |
| ⏳ **`B-LANGSTON-CONTEXT`** increment 2 (rows 2.8b / pre-audit §20-§21) | **chunk 1: Step 7** (Step 6 approved 16:53Z) · **chunk 2 part 1** (P-6a.1, P-6a.2) at Step 3, pushed `624cd1733` | tonight's SCHEDULED runs (04:10Z index, 05:40/05:51Z size watches, 06:00Z privacy) — Langston's condition 3 | then chunk 2's writer (P-6b), P-2, Langston's retrofit, P-1b |
| ⏳ **`B-WAKE-LEAD-NAME`** (row 4.51, `#1040`) | **Step 10** — Step 8 confirmed; FINDING-A approved; the FINDING-D hunk is with Langston | Langston's okay on `0df01c687` | then install the folded filter and write the completion report |
| ⏸ **`B-TOKEN-WATCH`** | **Step 7**, paused | me — Langston round 11 is owed; the Helius feed is not yet pointed at the endpoint | ⛔ the Alchemy switch is NOT cleared (pre-registration amendment 15) |
| ▶ **`R-KRAKEN-OPENING-RANGE`** (KD-130, KD-132, KD-133, KD-134, plan Infra order 19a) | **Step 2 — research audit and plan**. Workstation capture disabled. | exact Hetzner host, approved recent/warm source reads and combined Kraken headroom/continuity | Keep exact spot, perp and proxy identities separate. Begin with existing database rows and warm archive. Record the first verified server session, any missed dates and the end of the full forward month. Page follows publication review. |
| ⏳ **`B-BIRTHCAP-OFF-GUARD`** (Kyle KD-141 2026-12-01, plan Infra order 19b) | **Step 7 — observation** (Step 6 installed at d9cb93d1d) | 5h1 `B-MUTATION-ANCHOR-CHECK` built in 5h's wait (KD-214) | the token vendor kept delivering after a confirmed OFF for three nights: (a) re-send OFF and escalate, (b) page on a never-quiet OFF window, (c) disable the key's webhooks on that path, (d) replan on actual spend, (e) keep leak days out of the launch-rate average. Design from B-TOKEN-WATCH-BIRTH-CAP §9i (`cf59d886f`) |
| ✅ ~~`#974` `B-RULES-1E-LANGSTON-SLIM`~~ | folded 2026-10-20 | — | unparked into `B-LANGSTON-CLAUDEMD-RESIDUAL` (above) |
| ⏸ **`#670`** crew-status cold hand-off | open | me | warm tier grows unbounded; a policy item, not a capacity one |
| ⏸ **`B-CREW-STATUS-2`** remainder | parked | **Kyle** (parked 2026-08-26) | ⛔ the costly unbuilt piece: persist derived facts at observation time |

---

## 0b. OWNED BUT NOT YET PLACED — carried from the 2026-09-03 list during the task-list reconciliation (#1009)

> These are mine, named, but with no position in the running order — the exact `§9.4` gap ("naming is not placing"). Recorded here so the reconciliation loses nothing; placing them is a decision for Kyle or a Langston round, not a solo call.

| item | what it is FOR, plainly |
|---|---|
| **`#931` `B-REVIEWER-LOOP-AVAILABILITY`** | Four workflow steps require a fresh reader to check first — and in the session those steps govern, it could not fire. A rule that cannot run is worse than none: it reads as covered. |
| **`#924`** | Two access keys reach the staging deploy account that nobody governs or rotates — security housekeeping; remediation belongs with the security-hardening work. |
| **`#973`** | In the token study, part of how a launch is judged "interesting" is structurally dead — the limb can never be true, so it silently contributes nothing. |
| **`#989`** | A token can lose 99.8% of its liquidity and the study still counts it alive, because "alive" never had a liquidity figure to look at. |
| **the 11 GB conversation sweep** | Kyle asked for everything "discussed, lined up to work on, and not gotten back to." The Langston/plan sweep is done; the folder-by-folder pass over 11 GB of transcripts (dates read from inside records, not filesystem) is still owed. |

> **Reconciliation note (2026-09-13, Kyle-directed via OLD Claude — "two combined, one thrown out"):** this session had TWO task lists — this one (canonical, `1-system-manual/`) and a 48 KB `2026-09-03` file in `Scope Files/` that this listing never saw. Reconciled to ONE: the older file's live batches were already here; its unique owned rows are the table above; its Langston memory-growth analysis is in `B_LANGSTON_CONTEXT_PRE_AUDIT.md`; its owed 11 GB sweep is carried above; its `2026-09-03` searchability reference remains in git history. The 48 KB file was then **thrown out** (`git rm`) so there is exactly one CC-INFRA session task list, in `1-system-manual/`, and it is the one the ledger names. (`#1009` / `B-TASK-LIST-SLOT`.)

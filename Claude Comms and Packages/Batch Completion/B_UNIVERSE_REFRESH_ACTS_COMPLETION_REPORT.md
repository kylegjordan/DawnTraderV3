# B-UNIVERSE-REFRESH-ACTS — COMPLETION REPORT (CC-A / OLD Claude, 2026-12-03)

change-class: architecture · plan home: `SPRINT_TO_LIVE_PLAN.md` row 18 · `RUNNING_ISSUES` #1018 · Kyle directive KD-26 (owner moved to OLD Claude; starts after row 72; row 19 follows)

## ⚠️ LEFT OPEN — stated first

1. **`#1072` / plan row 118: the fold into this batch is still a PROPOSAL, not a ruling.**
   - This batch's code covers all three `#1072` legs: the frozen symbol set (OBJ-1), the empty-universe start (OBJ-4) and the silently short ticker fetch (OBJ-3).
   - The proposal was that row 118 is marked "covered by row 18" and `#1072` closes with this batch. CC-C had no objection (Discord `1574099964664090715`); Langston did not ratify a position on it at Step 11, so it stands only as a proposal to Kyle. PM carried it to Kyle (PM notebook, archive `pm/archive/memory/2026-12.md:33`), but no Kyle ruling is recorded.
   - ⇒ **This report does NOT close `#1072` and does NOT edit row 118.** Owner of the decision: Kyle, via PM Claude. If he agrees, CC-C (row 118's owner) marks the row covered and closes `#1072`, citing this report. If he keeps row 118, it shrinks to whatever this batch does not cover.
2. **OBJ-2, OBJ-3 and OBJ-4 are proven by tests and code fences only, not by a staging occurrence.**
   - No natural run has yet held a coin we own past a drop, refused a fetch, or started from an empty universe. Each is carried by the unit suites below, never by silence.
   - Langston's Step 8 recorded each as test-proven only (`1577662356715085915`). **They are never to be written as staging-proven.**
   - The discharging reads are the first `crypto_universe_refresh_runs` row with a non-empty pinned set past a drop (OBJ-2), the first `refused` row (OBJ-3), and the first boot log line where the refresh starts a recorder that began empty (OBJ-4).
   - Owner: CC-A. Home: this report. There is no observation window, so the batch closes.
3. **OBJ-5 is confirmed on its FAIL condition only.**
   - Across the first post-refresh hour on Nov 26, no false feed alarm fired: 12 of 12 Feed Health checks were Grade A, with zero new Feed Health alert rows.
   - The post-warm read at 04:35Z was also Grade A.
   - No run has yet shown the grace window absorbing a just-added coin that was slow to tick, so there is no positive control for the grace itself. Recorded as such by Langston at Step 8.
4. **OBJ-1 rests on a KD-34 evidence substitution.** The full-set proof comes from the Nov 29 natural occurrence on the diagnostic build R3 (`8f97c294e`). That build is absent from both today's shared ref and the serving ref. Coltrane accepted the substitution (Nov 30 00:17:56Z, checkpoint `910fa0b3d`), and Langston recorded the dependency at Step 8. **The serving build itself has never produced a full-set packet**, because the diagnostic was review-only by design.

No scaffolding: every objective below is functional on staging.

## What the batch is for

Every day at 03:00Z a separate script re-checked which coins pass the crypto universe filter, logged the answer to a file in `/tmp`, and changed nothing. The price-history recorder kept listening to whatever list it had at startup until the next restart. The volume floor it used was hard-coded, although a tunable row for it existed in the database.

After this batch:
- the refresh runs inside the app on the governed cron lane;
- it changes what the running recorder listens to without a restart;
- it keeps coins we hold, refuses a short or failed fetch, and starts a recorder that began empty;
- it keeps the feed alarm honest across a membership change;
- every run leaves a durable row;
- the floor has one source.

## Objectives

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | the daily refresh changes the running recorder without a restart | **YES — under KD-34** | Nov 29 natural occurrence `4402f500` on R3: 419→403, 40 adds, 56 drops, settled membership 403/403 set-equal to computed. Diagnostic JSON 43,536 B, sha256 `3f38fdd4…` (evidence export `B_UNIVERSE_REFRESH_ACTS_R3_2026-11-29_EVIDENCE.json`). Coltrane accepted it Nov 30 00:17:56Z (`910fa0b3d`). See LEFT OPEN 4. |
| OBJ-2 | a coin we hold is never dropped | **YES — test-proven only** | `decideRefresh` excludes pins from the drop set (`dropped = running − computed − pins`); pins read by `crypto-universe-pins.ts`, and a read failure propagates. Suites `b-universe-refresh-acts-refresh.test.ts` and `-recorder.test.ts`. See LEFT OPEN 2. |
| OBJ-3 | a partial or failed fetch never shrinks the list | **YES — test-proven only** | refusal arms `incomplete_fetch` and `degenerate`, plus a large-drop confirmation against an episode-scoped baseline; `(outcome='refused') = (refusal_reason IS NOT NULL)` CHECK constraint; a refusal never throws. Unit suites as above. See LEFT OPEN 2. |
| OBJ-4 | an empty universe at startup is not permanent | **YES — test-proven only** | the refresh starts a recorder that booted empty; suite `b-universe-refresh-acts-loader.test.ts`; the old one-way exit `stopCryptoSpotArchiver` archived as `.removed`. See LEFT OPEN 2. |
| OBJ-5 | the feed alarm stays honest across a membership change | **YES — FAIL condition only** | drops call `forgetSymbol` (age maps + denominator) before unsubscribing; adds start graced (`subscribedAtMs = null`). Nov 26 first hour: 12/12 Feed Health checks Grade A, 0 new alert rows; 04:35Z post-warm Grade A. See LEFT OPEN 3. |
| OBJ-6 | in-app on the governed cron lane; script, crontab line and `/tmp` cache retired | **YES** | in-app job: one natural `succeeded` occurrence daily, Nov 28 – Dec 2. Crontab line removed Dec 2 12:08:52Z (evidence `/root/evidence/1018/`); cache moved. **Dec 3 read (04:23:19Z):** the old log `/var/log/dawntrader/b74-refresh.log` is unchanged since Dec 2 03:00:02Z (1,392 lines, 174,902 B, the same 7 error blocks, sha256 `4247357586…cbc34`), so nothing tried to run the deleted script at 03:00Z. Neither the deploy nor the root crontab holds a refresh line. Positive control: the daily partition job in the same root crontab ran at 01:00Z (its log mtime is Dec 3 01:00). Script archived as `.removed`; `DELETED_COMPONENTS_LOG.md` entry 2026-11-22. |
| OBJ-7 | every run leaves a durable record | **YES** | `crypto_universe_refresh_runs` (migration `2026-11-22-b-universe-refresh-acts.sql`). Nov 26 occurrence `15980689` → run `7422a829`; Nov 28 R3 occurrence `d504d000` → applied run, ruled PASS by Coltrane 03:28:12Z (`2145f8541`). |
| OBJ-8 | the volume floor has one source | **YES** | the production path reads `module_constants` `b74_crypto_min_volume_24h_usd` via `getCachedNumberRequired` (`universe-loader.ts:266`) with no fallback; the JSON `minVolume24hUsd` field archived as `.removed`. |

## Deploys

- Literal A `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016`, 2026-11-26 02:32:16Z (restart 716).
- R3 diagnostic `8f97c294ed705fab920245762183632eec7bad71`, Nov 28 02:35Z (restart 717). It served the OBJ-1 occurrence.
- Literal A returned Dec 2 09:00Z (restart 718).
- ANALYST's `dffd30c0e`, deployed Dec 2 11:44:40Z (restart 719), contains this batch and is serving.

## CI

- Fix head `d4b2383fd`: run `45074378106`, 4/4 success per job (Build, Test Suite, TypeScript Check, Docker Build). The earlier `3a85372e5` run `45071468824` failed the sweep only, and `d4b2383fd` fixed it.
- Exact R3: run `45758155262`, 4/4 per job.
- Literal A: run `45589022150`, 4/4 per job.

## Reviews

- Step 4: Codex gates A `fecc618de`, B `bd4b0fa16` and C; the R3 code gate, Coltrane PROCEED Nov 27 05:05:20Z.
- Step 8: Langston CONFIRMED, Discord `1577662356715085915`.
- Step 11: CONFIRMED by Langston at `9ed99fd5d` (Discord `1577915743301927043`). He re-derived OBJ-6 himself at 05:09:20Z (log sha256 and mtime unchanged; root crontab enumerated, no refresh line; seven consecutive `applied` rows in `crypto_universe_refresh_runs`, Nov 27 to Dec 3) and verified the three CI runs per job. His caveat: "7 error blocks" is a line-match count; the frozen mtime and sha carry the claim.

## New findings

None that remain open. The Nov 25 occurrence absent from the ledgers was explained, not a defect: the new job was registered only on Nov 26, and the verifier's prior-date fallback surfaced a slot from before activation (change list, "Concurrent alert dispositions").

## Honest residual

- OBJ-1 is proven on a diagnostic build, not on the serving build (LEFT OPEN 4).
- OBJ-2, OBJ-3 and OBJ-4 have never fired on staging (LEFT OPEN 2).
- OBJ-5's grace has no positive control (LEFT OPEN 3).
- This batch does not answer `#596`'s question of "which coins were we recording on day D" before Nov 26. The run table starts with this batch.

## Governance files changed (copied from the Step 10 tier ledger, commit `e90bcf044`)

CHANGE-CLASS: architecture

| tier | document | verdict | note |
|---|---|---|---|
| T1 | BATCH_CATALOG.md | ✅ | new section; closed at Step 11 |
| T1 | PHASE_HISTORY.md | ✅ | 2026-12-02 Step-10 entry; Step-11 close entry |
| T1 | SPRINT_TO_LIVE_PLAN.md (rows 18, 19) | ✅ | row 18 closed with this report linked |
| T1 | PHASE_19_PLAN.md | ✅ | 3b.h-2 finished; 3b.h-4 owner → CC-A, row 19 |
| T1 | shared MEMORY.md + MEMORY_CC_A.md | ✅ | shared MEMORY.md N/A, no project-wide truth changed; MEMORY_CC_A.md updated |
| T1 | the batch SCOPE | ✅ | present |
| T1 | the batch PRE_AUDIT | ✅ | present |
| T1 | the COMPLETION_REPORT | ✅ | this file |
| T1 | the Observation column | N/A | no observation window |
| T1 | session task lists | ✅ | CC_A row 9 + summary row; others N/A — not mine |
| T1 | Langston's MEMORY.md | ✅ | part `00-legacy.md` c3345ac9 → dbb367cb; 140,829 B vs ceiling 143,856 B |
| T2 | SYSTEM_MANUAL.md | ✅ | |
| T2 | SYSTEM_IMPACT_MAP.md | ✅ | B74 rows 3, 7, 13, 13a, 13b, 15 |
| T2 | RUNNING_ISSUES.md | ✅ | #1018 closed |
| T2 | CHANGES_AND_FIXES | N/A | |
| T2 | POST_AUDIT_ROADMAP | N/A | |
| T2 | ADJUSTMENT_FRAMEWORK | N/A | |
| T2 | AUTHORITY_BASELINE | N/A | |
| T2 | STORAGE_POLICY | N/A | |
| T2 | MULTI_ASSET_VTS_EXPANSION_PLAN | N/A | |
| T2 | ASSET_CLASS_ONBOARDING_WORKFLOW | N/A | |
| T2 | BUILD_METHOD_PLAYBOOK | N/A | |
| T2 | LANGSTON_ARCHITECTURE | N/A | |
| T2 | CLAUDE.md / CONDUCT.md | N/A | |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY` | N/A | |
| T2 | DELETED_COMPONENTS_LOG.md | ✅ | |
| T2 | MISTAKE_PATTERNS | N/A | |
| T2 | GOVERNANCE_EXCEPTIONS.md | ✅ | row :31 retired (`open-retired`) |
| T2 | ALERT_HANDLING_PROTOCOL | N/A | |
| T2 | DELIVERY_BOARD_PROTOCOL | N/A | |
| T2 | CLAUDE_CODE_FEATURE_WATCH | N/A | |
| T2 | PRICING_DATA_ARCHITECTURE.md | ✅ | RESOLVED note |

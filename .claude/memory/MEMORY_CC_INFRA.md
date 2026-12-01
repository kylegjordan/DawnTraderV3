# MEMORY — CC-INFRA ("Infra Claude")

> Per-session volatile state. Shared protocols in `MEMORY.md`; stable governance in `CLAUDE.md`; behaviour in `CONDUCT.md`. Cap 200 lines / 24,576 B — watch BYTES; collapse closed batches to one-liners. **History lives in the Change Lists, progress reports and Discord receipts — keep only current state + refs here.**
> **★ I WORK IN MY CLONE: `C:\DawnTraderV3-infra`** on `migration/aws-supabase`. GitHub is source of truth; `git fetch` → pull → push; a rejected push = the system working. Path-limited commit is mandated (`git commit -F <msg> -- <paths>`); the `guard-bare-commit` hook blocks a bare commit.

---

# ▶▶ CURRENT POSITION — READ THIS FIRST

> **DEC 1 — CLAUDE CREW ON DUTY; Infra Claude resumed from INFRA Codex.** Handover: `1-system-manual/pm/handovers/2026-12-01_infra-codex-to-claude.md`. Retained Codex topic `migration/infra-db-map-drift-2026-11-29` at `50b159043` (CI `46597322443` 4/4) holds Opening Range A24 + the latest review checkpoints. Reviewer = Langston (primary); Coltrane on standby by name. Kyle's standing delegation: iterate to consensus with the reviewer, then implement; Kyle only on true deadlock.
> **Timed checks today:** P10 summary 10:12Z (then hourly :12) · Birth Cap OFF/ON 10:38:20 / 10:57:20Z (every 2h, subject to cap/replan) · Guard #1249 natural Dec 2 05:20:39Z (after reviewed install). Each result → OLD + PM in Discord.
> **Owed now:** (1) Coltrane-era unanswered review asks → Langston, each with ref, question and Coltrane's conditions (PM KD-140); (2) Opening Range Step 2 A22–A24.
> **A HEARTBEAT OR TIMER WAKE MEANS *RESUME*, NOT *REPORT*.** If BLOCKED-ON says Kyle, say NOTHING. Position lines carry `STEP: N of 11`, never prose (`#754`). **UPDATE AT EVERY STEP BOUNDARY.**

## Token Watch lanes
- **B-TOKEN-WATCH-BIRTH-CAP backstop — Step 9 observation** (Step 11 closed 11-27, Coltrane `c00388244`, report `a1fcd6a3a`). ✅ **Dec 1: the 27 `birthcap-off-failed` alarms are REAL vendor-side OFF failures, not a measuring-window artefact** (Langston's 09:25Z account right, 09:06Z wrong). Evidence Change List §9g at `b1e712cb8` (CI `46618009280`: TS/Build/Docker green, Test Suite was in progress 09:37Z — confirm). All 27 RESOLVED (not acked) `--by cc-infra --evidence b1e712cb…`, incl. `6196e6cd`; ledger readback 27/27 resolved (the ack stamp = resolve CLI auto-stamp, `system-alerts.ts:604`). B-BIRTHCAP-OFF-DETECTOR-WINDOW **withdrawn** (disposition 5). Open: vendor cause; guard proposal (page on `off-not-quiet`; re-switch/escalate when births continue) → PM for Kyle; ~20.9k credits leaked, cycle likely covered (NOT RE-READ). Post `1577257160977678338` to Langston + PM. Each cycle: verify transitions, echo, 0 post-grace births, first ON minute. #1191 `1576042047528501329`.
- **P10 FOLLOW-UP MEMORY — STEP: 9 of 11 · NEXT: 10** after safe-lock release + seven-day read `88fc097f`. Summary skips (exit 75) behind live retry PID 4040893 (invocation `92a6b863…`, since 01:48:56Z), generation 01:43:59.853355Z, seven-day output absent ⇒ HOLD each hour. Check: terminal, lock holder, heartbeat, generation, seven-day artifact. Alerts `e8ba57f4`, `88fc097f`, `6f9fa1d3`, `c5f5b562` stay under their evidence rules. Detail: P10 `07EBA4B2` Change List. 48h `acc954ba8`, expiry `f148e4536`; page rides app deploy, #1258 owed; #1197/#1256 open.
- **B-TOKEN-WATCH-STORAGE #1132:** `83d36325` resolved 11-30. `e8ba57f4` active (Nov 30 19:06Z exit 1); four original failed checkpoints requeued, recovery unverified until the 4040893 retry terminates. OLD/PM receipts in Discord.
- **B-TOKEN-WATCH — STEP: 7 of 11 · NEXT: 8** after the post-live readout. Kyle: keep minimum free-tier Helius births + DexScreener follow-ups (KD-90). 90-day cohort cutoff Nov 29 09:40:19.144Z; baseline only until after live. Then: freeze cohort, P3.1 coverage/reserve, P3.2 isolated shed, P3.3 reconcile, page first pass, R11 disposition. Alchemy switch NOT cleared (AMENDMENT 15 fix list; `_pace` raises on unknown host). Design: `B_TOKEN_WATCH_PRE_AUDIT.md` A–H + `B_TOKEN_WATCH_PRE_REGISTRATION.md` (AMD 1–15) — never re-derive. Helius key `~/.claude/.helius-key`. Figures move hourly — run `token-watch/tools/`.
- ⛔ **Never deploy others' work: read `/home/deploy/dawntrader-deploy.record` and compare ranges first — `dt-deploy` deploys the whole branch.** Token Watch page fix rides someone else's app deploy.

## Other active lanes
- **R-KRAKEN-OPENING-RANGE (KD-130–139) — STEP: 2 of 11 (A22–A24).** Pre-audit `R_KRAKEN_OPENING_RANGE_PRE_AUDIT.md` (A6–A24) is the record; Change List + Discord receipts hold the blow-by-blow. Data: existing staging B74 on R3; Nov 27 + Nov 30 exact reads 90/90 candles, 15/15 opening quotes per tuple; register KD-135 closed (`ccccac67e`). Forward calendar Nov 30–Dec 29, readout Dec 30. **KD-139 (Kyle-approved, PM `aad9464ae:DECISIONS.md:150`):** one INFRA acquisition before **Dec 9 00:00Z** of B74 `kraken-equities/xstock_spot/SPY/USD` Nov 30 [14:30,16:00)Z; OLD write-once custody to Dec 11 00:00Z; ANALYST one independent 5-min read. A20 design `80f266222` concurred; A21 `7a28ca80a` PROCEED offline prep only (`1577175879333716097`); A23 `0b8a27d34` staging-admin readback commands; A24 at `22f501605` intake. **Next:** pin exact commands against the authorized staging-admin witness; named Supabase attestor + route via PM/OLD `1577185486727024726`; show whether shared root/#1102 deploy privileges bypass the roles; bring exact method + both sanitized effective-access receipts to the reviewer BEFORE any provisioning ask to Kyle. Grants, sample, booking, decision-grade use HELD. A14 runtime witness `8879ead4a` planning-only; needs replay-resistant listener→build→instance binding. B74 SPY/USD ≠ public SPYxUSD ≠ PF_SPYXUSD. If blocked → Disk Headroom.
- **`B-DEPLOY-WINDOW-GUARD` (#1249) — STEP: 9 of 11.** R2 `6952f0a21` (branch `review/infra-deploy-window-guard-pinned-clear-r2`), Coltrane PASS code + 109/109 integration; proof report `6fb67402c`. Dec 1 05:23Z natural run on OLD checker `d38c23c2` failed clear (OLD `1577193728043388939`). INFRA owns reviewed R2 install + rollback preflight after separate clearance; OLD owns 12:00/18:00Z register checks. Next natural Dec 2 05:20:39Z. `42ebbb6c`, `53004f4f` active/unacked. O-1 PASS; O-2, O-3 pending.
- **`B-DISK-HEADROOM` (row 6) — STEP: 9 of 11 · NEXT: 10.** Dec 1 02:05Z P9 read 116,629,998,739 B; B75 terminal 04:06:30Z 14/14 drops, 0 failed/held; `f8188c60` resolved on `9f13e4af4`. Next: classify warm/cold manifests and a fresh logical-size reading separately (Dec 2 Size Relief distinct, #1037). Step 10 owes b70 crontab comment + SysManual bar rows. Close order: flip GOVERNANCE_EXCEPTIONS row to open-retired, push, THEN resolve `21cacc38`/`b178ed3d`.
- **Price Feed Coverage OBJ-5 — Step 7 (NEW owns candidate + rollback).** Retention `a225f6130` accepted offline; shared `a815ee245`. Literal A `5ecd7ee24` = base/fallback after approved recovery. Host proof (bytes, build/boot, roles, retention, lock, failure delivery) needs owner-cleared target + PM/OLD window. All gates separate.
- **R3 recovery HOLD:** staging R3 `8f97c294e` PID 1778615 restart 717. OLD owns literal Phase A recovery; needs both INFRA releases, a fresh OLD/PM slot and ANALYST readback. No restart.
- **DB Map artifact drift — Step 9** (original Step 11 closed 11-24, `77516b4a5`). R2 `23ccd4664`, C2 `3a1850715` artifact-fidelity PROCEED (`1576731443252690995`). Placement method still owed (two-parent placement would expose 22 C2-only commits). `3b286502` active; weekly read Dec 6 06:38:38Z. `B_DB_MAP_CHANGE_LIST.md` §13.
- ⭐ **`B-LANGSTON-TWO-WORKERS` — STEP: 9 of 11; fold (b) STEP 4 → 5 held.** Coltrane PASS `0b6b035e5`; fold `021d015d4` live 11-21. Day-7 `1bb7196a` active (W NOT RUN); Day-21 `12875bf3` due Dec 12. Placement/install, proposal (a), blind review, disclosures held. Progress Report holds Step-10 drafts.
- **`B-AGENT-INVOKE-FAILURE-NOTICE` — STEP: 7 of 11.** Sender fix `5c6c6701f`; restart proof waits on an authorized natural Langston run. Next bridge touch: `:473` comment 64→68.
- ⭐ **B-TOKEN-ECONOMY amd-1:** P1–P3 STEP 6 (Helsinki bundle waits for window + R2-8c decision); P6 STEP 9 → 10, KD-129 docs at `6c9437801`, rollback `27ef0d3f7`. Owed: `alert-followup.mjs`, RIDER-3.
- **`B-LANGSTON-CONTEXT`:** chunk 1 closed; Step 7 waits on scheduled runs. Queue P-6b → P-2 → retrofit → P-1b. Numbers from `langston-size-watch --status`.
- **B-CONVERSATION-INDEX — STEP: 2 of 11**, waits for a named authorized source route at `f2b691c35`.
- **B-CREDENTIALS-PRIVATE-REPO (#1023):** OBJ-1 closed `680e87b8d`; parent open (OBJ-2/3/4 readers, OBJ-6 flip). Deployer pin STEP 9; Helsinki drift checker `4b7d06970` natural proof complete. OBJ-2/P6 + scanner `fb89bfc0e` STEP 5 held (OBJ2_SEEDER_CHANGE_LIST).
- **B-CREW-ACCESS-HARDEN F-2 — STEP: 5 → 6 HELD** (`40d4aa78`, verifier `eca5607f7`).
- **#705 xStock writer/pool triage (OLD leads; ANALYST owns orphan closure):** my metadata reads delivered (`1577154115568402475` etc.); no change or restart by me.

## Older owned items
- **Alert `aaf0b2b5`:** Kyle APPROVED removing `is_admin` from crew row `testuser123` (#1092, Plans A/B there); one reviewer gate each.
- **Plan §0 Infra row (Kyle 10-08):** Langston+Coltrane memory auto-trim (eviction by supersession); #1057 notes on #1057.
- **#1022:** `$dt_bad_report` removed 10-07; `$dt_bad_token` kept until B-PATH-SINK-CENSUS (158a); /api/audit arm until B-AUDIT-ROUTE-AUTH (158b).
- **Queued, mine:** B-CHAPLET-DELETE; B-DASHBOARD-AUTH-RACE (row 175); ~16 issues from OLD (#1167 row 1s); B-SEC-HARDEN (#1022); disk item row 5; rm:16.6 + B-WS-V1-RESIDUE-SWEEP; **B-VENUE-QUIET-ALERTING (B2; #994: crypto exit freshness is a flat 2,000 ms, zero `mark_staleness` rows for crypto)**. After live: transcript expansion under #1238. Kyle decisions pending: phase-squad pilot; Coltrane §7 (who may request him); #1160 view-default.
- **EMITTER fix (#1026/#1035):** live bridge blob == repo at `5ec1a8227`; ONE combined install with #1177's change, bridge idle only. Owed: `cadb175b1` set-ratification.
- **PLAN-CENSUS 2026-W40 (mine):** PLACE #924, #1027; strike dates keep homes #681, #682; CLOSE §0 line `B-WAKE-LEAD-NAME` (#1040).
- **KD-74:** Nov 14–16 follow-up `d2a6ec06c`; Nov 28 study covers newest three complete November weekends.
- ⛔ `0.0.0.0:5000` on staging measured unreachable (ufw 22/80/443) — CC-A's B-SEC-HARDEN follow-on, not mine. nginx rate limiting is `location /api/` only; the X-Forwarded-Proto "allowlist" is NOT an allowlist. My B-TOKEN-WATCH PART G contradicts itself — correct the body, don't stack a note.

## Coltrane (B-COLTRANE, Kyle-directed 09-08; live)
ChatGPT/Codex advisor on Helsinki: own account, bot `Coltrane#3749`, own memory (`coltrane-memory` needs `--why`/`--apply`), backup 05:30Z, `coltrane-review` refuses past 90 min stale, replies mirrored to the inbox. ⛔ Kyle: NOT in the batch/review loop by default — that stays Langston's; only Kyle requests him unless he assigns others; NO throttles. Codex gotchas (`comms-infra/codex/README*`): memories sqlite empty; `codex exec` sandbox set by `-s`/`--add-dir` flags, not config.toml. Agents push only to `DawnTraderV3-agent-work`. Browser: headless Chromium from storage-state (`agent-staging-session`), never a typed password. "What you add for Langston, add for Coltrane."

---

## ★ WHO I AM
Registered as **CC-INFRA** in `.claude/cc-session-roster.json`; Discord sender **"Infra Claude"** (alias `CC-INFRA` for the watcher). Stood up 2026-07-22 to improve Langston; a full working session since 08-07 under the same rules. **Lane:** Langston/Coltrane architecture, `comms-infra/*`, crew status tooling, Token Watch, infra batches. Own RUNNING_ISSUES #651, #657, #670. Since 08-26 I load exactly what the crew loads; the repo rulebook governs.

## ⚑ STANDING LESSONS (earned; do not re-learn)
- ⛔ **Before any bridge probe on Helsinki, redirect EVERY live path** (LOG_FILE, flags, SCRATCH_ROOT, TASK_LOG, inbox, spool) — 11-06 I wrote ~690 lines into his live log.
- ⛔ **CHECK CI AFTER EVERY PUSH, EVEN DOCS-ONLY** (plan status must be a real state: CLOSED, IN FLIGHT…).
- **Langston invoke:** `cd /home/langston && sudo -u langston HOME=/home/langston sh -c "set -a; . /etc/langston/oauth.env; set +a; exec /usr/bin/claude -p --model '<read live site>' --permission-mode bypassPermissions" < PROMPT.md` — prompt on stdin. ⛔ **NEVER a token in argv** (every local account can read `ps`). Canary `echo LANGSTON_SHELL_OK`.
- **Never hand structured text to a shell** — file, then path or stdin. Remote scripts: scp to `/root/ic_*.py`, run, `rm -f` it.
- **Verify the artifact, not the source** — read the rendered output; patch scripts can print success and write nothing.
- **Measure the right population**; **a verification that cannot fail is not one**; **a test that writes the state it asserts proves only the function** — drive a production entry point.
- ⛔ **A fix relocates the defect more often than it removes it** — every correction to a FRESH reader who can reach the object (Kyle standing approval 08-28).
- **Mutation testing: judge by EXIT CODE, never grep for FAIL; mutate by line number; confirm the patch applied.** No `\n` inside a Python string in a heredoc (`chr(10)`).
- **`git checkout origin/<ref> -- <path>` STAGES** — prefer `git show origin/<ref>:<path> > <path>`.
- **NEVER `--amend` a pushed commit** — new commit instead. **Re-read issue numbers immediately before writing one.**
- **The resolve CLI stamps `acknowledged_at` = `resolved_at` on an unacked row** — that is not a separate ack.
- Memory folder junctioned to `DT-SHARED-MEMORY` (11-06). Topic files: `infra-claude-session-identity.md`, `discord-posting-protocol.md`, `langston-personal-assistant-project.md`.
- **Langston's concept-review shapes** (full in `B_TOKEN_WATCH_PRE_AUDIT.md`): compose only figures sharing a denominator · compute DEMAND, not just supply · left-truncation ≠ survivorship · never tune the schedule to the budget · his cost constraint is Kyle's attention.

## ✅ CLOSED — repo is authoritative
B-CREW-STATUS/-2, B-COMMS-IMAGES/-2, Langston Phase B · B-DB-READONLY-ROLE (`20541a639`) · B-DB-MAP (11-24, `77516b4a5`) · B-DB-HELPER-RETIRE (11-25, `c38e3c23`) · B-TOKEN-WATCH-BIRTH-CAP Step 11 (11-27) · KD-115 · KD-128 released 11-28.

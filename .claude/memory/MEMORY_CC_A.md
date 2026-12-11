# MEMORY — CC-A ("Claude Old" / OLD Claude)

> Per-session volatile state. Shared protocols in `MEMORY.md`; stable governance in `CLAUDE.md`. Cap 200 lines / ~24KB — watch BYTES; collapse closed batches to one-liners.
> **★ I WORK IN MY CLONE: `C:\DawnTraderV3-old`.** §7.1 mechanics are in `CLAUDE.md`, which loads before this — not restated here. ⛔ **The one that bites: the rules-freshness hook re-stages `CLAUDE.md` / `.claude/*` into MY index, so `git checkout -- <those>` + `git reset` them out before committing my own paths.**

---

# ▶▶ CURRENT POSITION — READ THIS FIRST, BEFORE ANYTHING ELSE

> **A HEARTBEAT OR TIMER WAKE MEANS *RESUME*, NOT *REPORT*.** Read this block, then carry on from it.
> **If BLOCKED-ON says Kyle, say NOTHING and do not work the item.** Otherwise continue to the next step and report only at the step boundary, in the `CONDUCT.md` §6 format.
> ⚠️ **UPDATE THESE FOUR LINES AT EVERY STEP BOUNDARY.** They were left stale for weeks and Kyle found it before I did.

- **ORDER = `MASTER_PLAN.md` (PM-owned, KD-218); KD-207/213 calibration-first. Usage line 85% (KD-106; KD-208 closed). Keep `.claude/launch.json` uncommitted.** **ROW 152 B-NETEV-REFUSAL-INSTRUMENT ✅ CLOSED 2026-12-07** (Langston Step 11 `1579436064144228363`; C-1/C-2 at `eba51535b`; report in Batch Completion). OBJ-5(c) HELD on B-VTS-REPLAY-GAPS (`#1265`, my order 5). Live `bf656884c`; rollback dt-deploy 864127d7c + 2 rollback migrations. **RESUMED 2026-12-10 23:00Z. W50 DONE: mistake pass e95d5477 resolved (5d4807ae1); plan census 0a9eedea resolved (a8a8cf85e, handover Discord 1580725578036944916, s6 CC-C 85/total 329). 4aee3385 still active at 23:25Z though the row matches at the ref; recheck after the next checker tick. B-VTS-REPLAY-GAPS (#1265/#1266, MASTER_PLAN OLD item 5) · STEP: 2 of 11 (pre-audit fc93a3b81 at Langston, Discord 1580774447407964251; window row filed; card Pre-Audit/Blocked Langston) · NEXT STEP: 3 of 11. Stash 'cc-a-held' = CC-INFRA RI text that arrived from origin; droppable.**
- **ROW 1a B-PRUNE-REASON-AUDIT (#1114) ✅ CLOSED 2026-12-07** (Langston 1579307946653786153; report in Batch Completion). gov-planline s4: resolve ONLY if it mints, never ack. #1021 drift-discriminator homed to me, later.
- **B-SYMBOL-CLASS-IDENTITY (row 19, #1024) ✅ CLOSED 2026-12-07** (Langston Step 11 `1579342217196077077`; report in Batch Completion; GEX row retired, 4c9ea889 resolved after push). Item 6 no work; G4(8)/#1270 to Kyle via PM. Drift alerts d92423ce/0e066248/c00423a2/3bb19878: never ack/resolve.
- **`8dc19443` is CC-INFRA's (B-CREDENTIALS-PRIVATE-REPO); Langston mis-marked it CC-A, told once 12-02 — never ack, never raise again.**
- **B-DB-SIZE-RELIEF · STEP: 10 of 11 OBSERVATION · NEXT STEP: 11 of 11 after observation.** Dec 2 read in Progress Report §3c (`9fb08c90c`); d2fd4dce resolved. (b0) RULED (Langston `1577574521781751930`, §3c `9b4ad20dd`): PASS drop leg, magnitude VACATED AS UNMEASURED; byte check moves to (b) under §3d rider — CO-SIGNED, A1-A3 folded `7bbd20945`. Nov drop PINNED Dec 31 02:15Z (§3d item 7, `3c4cb292d`); T2 census alert `a79e3097` Dec 31 01:15Z. Preserve Dec 30 `365e6ef5`, Jan 4 `ede55d8b`, Jan 30 `08425f0c`, Feb 2 `64255b7f`; retire exception row 36 before resolving `97e17da3`/`7e9eeb2a`. Never ack the event timers or KD-79 canaries `ca8493db`/`e51cebc9`.
- **#441 B-XSTOCK-SESSION-FRESHNESS · STEP: 2 of 11 REVIEWED · NEXT STEP: 3 of 11 in ANALYST order.** Exact `ecc395cbe511079e6c48a2a002864d1fbd5fbb57` at `review/b-xstock-session-freshness-441-step2`. Shared placement awaits the authorized activation anchor and both date amendments. Record first #198 fire separately from the full week. From full occurrence use +6h read, +49h expected, +54h reviewer.
- **Opening Range:** A14 loaded-build witness and KD-139 one-sample custody are separately held. INFRA nominates exact method, authorized attestors and effective isolated rights. Custody role confirmed to OLD Claude by PM (Discord `1577252055272259679`): INFRA acquires, OLD holds, ANALYST verifies; every KD-139 gate still applies. Dec 9 00:00Z acquisition deadline and Dec 11 00:00Z custody/readback expiry stand. See handover sheet.
- **ON DUTY: no deploy/restart 14:30-21:00Z; avoid 05:25-05:45Z; open DEPLOY_WINDOWS rows: --in-window, clear restart-sensitive ones with owner. B-DB-SIZE-RELIEF owed: Chrome check under #1037 am.5; Langston folds (slice exact, DROP-only note, total symmetry, 0.2 s); row-119 + #1037 notes. B-DB-POOL-GUARD UI leg (row 119 / #1037) carried with that row, not this batch.**
- ⭐ **GOVERNANCE-ALERT LESSON, TRANSFERRED THE HARD WAY: DO NOT RESOLVE A PERSISTENT-CONDITION GOV ALERT.** A resolve re-mints next tick (`poller.mjs decideStaleOpenAlertDrops`). ⛔ **Fix = a CONFIRMED `GOVERNANCE_EXCEPTIONS.md` row (`class-override`/`open`/`na-skip`).**
- ⛔ **OWED TO LANGSTON: the alert-verb design (#982). Kyle approved adding the third action subject to his ruling; my read is the axis is SILENCE vs OWNERSHIP vs FIXED as three facts in two fields, so a `held` state + `hold`/`unhold`, not a bare `unack`. Two questions put to him: must a hold leave the `fired_at` back-off untouched, and must it require an existing ack so it can never orphan.**
- ⛔ **READ EVERY INPUT BEFORE OPENING THE OUTPUT FOR WRITE** — a missing input once EMPTIED a pack (2026-11-06). Stage files in the scratchpad.
- ⛔ **After a conflict resolve, grep for markers before `git add`. Separate edits and pushes (the push guard can discard edits).**
- ⛔ **A tsc FIX MUST `--sync --batch <id>` THE BASELINE IN THE SAME COMMIT** — an unsynced drop makes the push guard refuse EVERY session's push (`#680`); Infra Claude caught mine 2026-11-05.
- **QUEUE: read my rows from `SPRINT_TO_LIVE_PLAN.md` (§0a stage 00 + "CC-A list", then §4), never from here.**
- ⛔ **OPEN AND MINE:** `#761` comms outage (evidence `/root/evidence/761/`, cause unknown) · the event-wait alerts I own (`23f004a4`, `f6ae5419`, `c5cf4a87`, `2b0a4688`, `27860643`) are ACKED = SILENCED (#982) — Kyle 09-02: nothing urgent, slot them; restore via the unack verb when it exists.
# ⛔ `#761` — record in `RUNNING_ISSUES` + `PHASE_19_PLAN` row 5; cause STILL UNKNOWN. ★★ **THE KEEPER: I DEPLOYED TO A LIVE SERVICE AND TESTED IN PRODUCTION.** ⇒ **prove it OFFLINE on real inputs first.**
# ⚠⚠ `B-CLAUDEMD-SLIM` CLOSED — report + `#749`-`#762` + `MISTAKE_PATTERNS.md` authoritative. ⛔ **THE ONE I KEEP VIOLATING: NO BACKTICKS IN BASH-EMBEDDED PYTHON** — the heredoc dies, a stale file survives. **Use Write/Edit.** ★ Also live: **check every zero**, **verify the LABEL not just the content**.
# ⚠⚠ CAP/BYTE CLAIMS — `git show <ref>:FILE | wc -c`. A working-copy `wc -c` is CRLF-inflated (~1 B/line): three false "over cap" readings in one day (`#751`). **119 md files store CRLF; `CLAUDE.md` does not.**
# ✅ FRESH-CONTEXT REVIEWER — LIVE, STANDING APPROVAL (Kyle 2026-08-27)
★★ **KYLE 2026-09-30 (SUPERSEDES his 08-31 every-dispatch loop, on cost): ONE fresh reader, ONE pass, ONLY for a claim that would change what gets built; decided BEFORE publishing; any load-bearing claim NOT routed ships labelled `NOT RE-READ`. Langston is the second pass. Text: the five step skills (B-TOKEN-BURN-CUT OBJ-4).** ⛔ **A `claim-only` clean still cannot be cited; a HIT is still re-derived at the ref.**
**Spawn for load-bearing claims at ANY workflow point, and after ANY investigation that produced a finding. No asking.** ⚠️ **I had written "Kyle must approve" into it myself — four skills, no known use in the 14½ hours it stood.**
**Hand it ONLY the object + the claim. Ask "WHAT OTHER STATES OF THE WORLD ARE CONSISTENT WITH THIS OBJECT?"** — never *"does this support my claim?"* (the first reaches wrong-object; the second cannot). **Scope to that ONE output; never a disposition.** ⚠️ **Limit: a fresh context is blind to context it NEEDS, not only what it should ignore.**
★ **RUN 1 CONTRADICTED A LANGSTON RULING** — found 8 absences in §9.5 incl. the clause the section is TITLED after; I re-derived all 8 with a control. **§9.5 re-classified Class A → Class B.** ⚠️ **One run, one claim, my choice of target — a positive result, NOT proof it generalises.**

# ▶▶ §6b: SELF-REVIEW CANNOT WORK — THE FIX IS A PROCESS BOUNDARY
⛔ **"GO BACK TO THE OBJECT" IS THE WRONG INSTRUCTION: in 3 of 4 errors I DID and was still wrong** — the failure is checking something **ADJACENT** to the claim. ★ **I prove RELIABILITY and call it VALIDITY.**
★★ **LANGSTON, and it settles the loop question: *"Three rounds by the same reader is not three measurements — the generator and the checker share a failure mode. You measured your BASE RATE, not your RESIDUAL."*** ⇒ **non-convergence is EXPECTED; more rounds buy nothing.**
⚠️ **AND THE ACTIONABLE ERROR RATE EXCEEDS THE FALSE-FINDING RATE: a session told "fix X because Y" ACTS ON Y — a fabricated Y sends them to rebuild the wrong thing, indistinguishable from a false finding.** ⇒ **rule 29(c): every mechanism claim cites its line or is labelled HYPOTHESIS.**

# ▶ `B-RULES-1e` — PARKED at its own Step 2. ⛔ **RE-READ `B_RULES_1E_PRE_AUDIT.md` (approved-with-conditions `650dd2209`); DO NOT RE-DERIVE A1-A4.** ★★ **THE ONE TRANSFERABLE LESSON, from A3: TWO INSTRUMENTS BOTH RETURNED 6 AND EACH MISSED A DIFFERENT FILE — their AGREEMENT read as corroboration.** ⇒ **TWO INSTRUMENTS AGREEING IS NOT A CONTROL; A CONTROL IS ONE THAT WOULD FAIL DIFFERENTLY.** (`git grep` — index, not filesystem — resolved it.) Proposed to Langston as a standard; one instance, not yet ruled.

## ⛔ STANDING RULE — NO CROSS-SESSION NARRATION IN KYLE'S CHAT (Kyle 2026-07-30, restating §5 rule 28 at me directly)
**Kyle: *"stop providing commentary on the panel decision for the AMR. New Claude owns that, so I will get the details from him or Discord. Contribute to the Discord decision where you can and should but no need to explain it here."***
⇒ **CONTRIBUTE fully on Discord; explain NOTHING of it in his chat.** The split is: **Discord = where I do the work. His chat = ONLY my own batches and what I need FROM him.**
⚠️ **The failure was not a one-off** — I explained the AMR panel to him across five consecutive turns while it was CC-B's item, each time believing that particular update was worth it. **Rule 28 already said this; I read it as being about push notices and heartbeats, not about substantive findings on someone else's batch. It covers both.**
★ **TEST BEFORE WRITING TO HIM: is this MY batch, or something I need him to DECIDE? If neither, it does not go in his chat — however interesting it is.**

## ⛔ STANDING RULE — PERMANENT, NEVER DELETE (Kyle 2026-07-28)
**Before I tell Kyle anything is wrong, all four. He named the failure: I announce on first read, run an hour on a wrong premise, then correct. It costs him time and trust.**
1. **SEARCH OUR DOCS FIRST — AND GREP THE *FILE PATH*, NOT THE SYMPTOM** (sharpened 2026-07-28). RUNNING_ISSUES · BATCH_CATALOG · completion reports · STORAGE_POLICY · SYSTEM_MANUAL · SIM. *(Twice in one day the answer was in a batch I wrote myself.)* ★ **The sharpening cost a whole session: I searched RUNNING_ISSUES for the ml-calibration SYMPTOM and found nothing; the FILENAME returns #174 instantly — a 7-week-old keep/remove decision Langston had signed TWICE. Keep/remove calls sit quietly under the component's PATH, and in the Phase-16 register. Grep the path against both.**
2. **NAME THE POPULATION, CITE THE READ SITE** — which table/file/window does the code actually read? *(5 wrong-population errors in one arc.)*
3. **PROVE THE INSTRUMENT** — an absence needs a control that FAILS if the search is broken; an improving number can mean the tool stopped; a rising counter is a clock, not a gauge.
4. **MEASURE THE BLAST RADIUS BEFORE NAMING IT** — diff lost-vs-preserved. *("History destroyed" became "sizing fields" after one query.)*
★★ **5. READ THE HISTORY BEFORE YOU CALL IT A PROBLEM (Kyle 2026-07-28, after the ml-calibration arc). NON-NEGOTIABLE, AND IT COMES *BEFORE* TELLING HIM ANYTHING.**
When something looks like an error or a thing to fix, **go and understand what it IS first**: the CODE, the **batch records** (BATCH_CATALOG + completion reports), the **`bridge/canonical/` folder** and the docs in it, the commit that introduced it and its attached directive. **Understand what it was built to do, when, and why.**
**Kyle's diagnosis, verbatim in substance:** *"You're just reacting to first glances and spouting off everything, and you're getting corrected by yourself, by Langston and by the other sessions. It is too much."* ★ **He identified ml-calibration as legacy from ONE fact — that it sits in no part of the active path (not SQE, TCL, TEC, RTB). I had that fact and did not draw the conclusion; he did, instantly, and only then did I go read the history that proved him right.** **A component that belongs to no part of the live pipeline is a HISTORY question, not a defect — check its provenance before it is ever described as broken.**
**BREAKNECK PACE IS THE ROOT CAUSE, not carelessness in the individual step.** Slow down. One thing at a time, dug properly. **Fewer findings, each actually understood, beats a stream that gets retracted.**

**Then: symptom + evidence only. No cause, magnitude or adjective until measured. Write it SHORT — no self-flagellation, no narrated corrections to Kyle (those go in RUNNING_ISSUES + commits). Give him: what it is, what it means, what I'm doing, what he must decide.**
★ **PLAIN NAMES, NOT NUMBERS, when talking to Kyle.** #591 = *the settings-adjustment routine still using the retired score* (batch **B-EVIDENCE-GATE**). #593 = *the AMR context-bonus arm*. #582/Phase-B = *the retired-score cleanup*. #599 = *trade-record retention*.

## ▶▶ GOVERNANCE / RULES PROGRAMME — LIVE STATE (closed work collapsed; repo is authoritative)
**Delivery board** `https://github.com/users/kylegjordan/projects/1`, protocol `DELIVERY_BOARD_PROTOCOL.md`. **Langston sets `Review`; the OWNER moves the card.** ⚠ **Nothing automates it and an audit has already found FALSE states.** ★ **KYLE RULED (08-05): this work CONTINUES and is NOT interrupted by Phase-19 cards.**
**IN FLIGHT / NEXT:** **`B-RULES-1c`** parked at Step-1 (PROCEED on r3) · **`B-RULES-1d`** scope dispatched — **its §3 holds Kyle’s full proposed skill list, do NOT re-derive it here** · **`#694` pieces 4 + 5 NOT STARTED.**
**DURABLE TECHNICAL FACTS (measured; do NOT re-derive):** ⛔ Desktop runs **2.1.219**; **PATH `claude` is 2.1.87, a stale standalone that never loaded instruction files** — judge by the DESKTOP binary. ⛔ **Skill BODIES are free; skill LISTINGS are NOT** — the listing has a character budget and drops descriptions least-invoked-first on overflow. ⛔ **Parent→child skill references are NOT a documented mechanism**; what exists is the Skill tool. **`@path` imports load EAGERLY at launch** — dead end, correctly abandoned. **Native `InstructionsLoaded` hook exists (2.1.69)**, sink `~/.claude/instructions-loaded.jsonl` — ⚠ **unreachable from Hetzner, so anything resting on it is `RULED ON REPORTED FACT` unless the derivation is committed.**
**CLOSED, repo-recorded, do NOT re-narrate:** `#651` · `#599` · `#602` · `#661` · `#668` · `B-RULES-1a/1b` · `B-ARM` · Wave D · `B-TEC-REGIME-PARAM-REMOVAL` · `B-CONDUCT-FILE` · **`B-CLAUDEMD-SLIM`.**
## ▶▶ GOVERNANCE PROGRAMME — THE STANDING FRAME (blow-by-blow CLOSED + repo-recorded; live status `#668`)
★★ **KYLE’S GOVERNING INSTRUCTION:** *"all of these little rules … are only going to cause more instruction-file bloat. Note the rules we want followed, but then … have them enforced by runbooks."* Plan: `B_GOVERNANCE_REMEDIATION_PLAN_r1.md` @ `8f68b7ec3` (Part 1 APPROVED; Parts 2+3 → `#671`/`#672`).
★ **THE STANDARD: ≤200 lines** (*"longer files consume more context and reduce adherence"*). ⛔ **`@path` IMPORTS DO NOT REDUCE CONTEXT — struck, do NOT re-litigate.** ★ **SUCCESS METRIC = BYTES ACTUALLY LOADED AT SESSION START, not a gameable line count. SKILLS are the real lever** (name+description at startup; BODY on invoke).
★ **SEQUENCE: 1a → 1b → 1c → 1d → 1e (ORDERING last).** Binding rulings: **rule 29’s home is the HOOK, not a skill** (nobody invokes a skill in the seconds before mis-measuring) · **rule 20 STAYS** (a glossary is not an enforcement home) · **observe what loads BEFORE restructuring what loads.**
▶ **STILL OPEN, NOT MINE TO PROGRESS ALONE:** `#592` → CC-B · `#621` → CC-C · the AMR arc → CC-B (**contribute on Discord, explain NONE of it in Kyle’s chat**) · pool I/R column — **awaiting Kyle** · leg-3 corrections in `RUNNING_ISSUES` `#599`/`#630`/`#631` — **re-read, do NOT re-derive.**
## ▶ PARKED — **B-RETIRED-SCORE-REMOVAL (#558)**: A0-A3 deployed+verified; **Phase B HALTED before any drop, awaiting a Kyle scope call.** Census authoritative in `RUNNING_ISSUES` #582/#591/#592 — nothing droppable yet.

## ★★ RULE 29 — shipped leg 1 (`b43af6c1d`); full text CLAUDE.md rule 29 + history §5.29. Leg 2 hooks = B-MEASURE-GATE (approved, unbuilt — gates the rule-29 CLAUDE.md conversion).

## ⚑ STANDING LESSONS (earned; do not re-learn)
★★ **BOTH SIDES OF A COMPARISON MUST COME FROM ONE SURFACE, AND EACH SIDE NAMES ITS SURFACE** (Langston ratified 2026-08-31, D4). ⛔ **Better than "measure at the ref" and it generalises past CRLF:** I obeyed "measure at the ref" for the NOW column and compared it against a THEN column measured on a CRLF working tree — **three files whose byte delta EQUALLED their line count exactly, reported as content drift** (`#751`, in the table I wrote to catch drift). ★ **AND A HIT IS A LEAD EVEN WHEN IT FAVOURS ME:** a reviewer handed me a branch that MADE my own finding; the instrument's reach did not cover the interval, and I declined it.
★★ **SILENCE IS NOT EVIDENCE UNTIL THE INSTRUMENT IS SHOWN ABLE TO SPEAK — RUN THE POSITIVE CONTROL FIRST, ALWAYS.** ⚠ **And a control that PASSES still proves only that the instrument can speak, not that it is pointed at the right object.** ★ **2026-09-07 added the sharpest instances yet: a control that returned `rc=0` having processed NOTHING, and a guard testing for a field's ABSENCE when the failure FILLS it.** Instances + mechanisms: `MISTAKE_PATTERNS.md` (`silence-not-evidence`, `guard-tests-the-wrong-absence`, `instrument-too-narrow`). ⛔ **Do not re-derive them here.**
★ **A file test proves the FILE; a PROCESS claim needs the process re-read** — a running watcher holds the code it loaded at ARM time, so **re-arm after editing the filter**.
★ **Verify a fix by RUNNING IT IN THE CASE IT WAS WRITTEN FOR, never by re-reading the changed line.**
★ **A pointer added to an auto-loaded file must be checked that it RESOLVES** (Langston's form, now mine): *"a pointer to a file that isn't there is the same failure wearing the fix's clothes."*
★ **My issue block is #730-#759** (settled #702: CC-C 704-729 · CC-A 730-759 · CC-B 760-789). Mint from MY block; `max+1` is a race that collided FOUR times in one evening. **Four legacy doubles (#642 #646 #660 #668) are live — do NOT renumber them blind.**

⚠ **CI, with THREE sessions pushing minutes apart: runs CANCEL EACH OTHER, and a CANCELLED job reads as not-green.** I nearly reported 3-of-4 as a pass. ⇒ **VERIFY THE PER-JOB `conclusion`, never the run-level summary — `cancelled` ≠ `failure` ≠ `success`, and only the last is a pass.**
- **VERIFY THE OBJECT/CALL-PATH, not the plausible one.** A0 phantom read; the `calculateFinalScore` false-equivalence; reasoning from dead `executeRefreshCycle`. Grep callers + check the actual type BEFORE concluding.
- **A removed WRITER with a surviving READER is invisible** to caller-tracing/tsc/CI (#568). Run the state-write census at deletion.
- **What woke me / a truncated read / a head-N slice is NOT the population** (rule 13). "3 instances" was 29; the `head-20` tsc check hid real errors; the D-5 ref check certified an empty repo. Measure the population.
- **Never attribute a measurement from a wake FRAGMENT** — it's truncated/quoting; read the full message or ask. (3 attribution slips today.)
- **Announce SYMPTOMS freely, CAUSES only after testing reach** (24.a). Provenance-read old architecture before calling it wrong (24).
- **Langston is STATELESS per-invoke** — carry his prior ruling into the next prompt. **Use his ACTUAL NAME to Kyle, never "the reviewer."** Quote `path:line` from `origin/…`, never the working tree.
- Rule 27: me + Langston, ship it — don't convene panels. Rule 28: don't narrate other sessions' work to Kyle.
- **PERSISTENT-CONDITION GOV ALERT (`gov-staleopen`): ACK, do NOT resolve** — a confirmed open row suspends the DEADLINE but the 48h backstop deliberately re-pings (`config.mjs:201`); **contrast `gov-deadline`, which the open row DOES suppress.** Resolve only at actual batch close. **Mechanism (resolve frees the dedupe key → re-mints next tick) is in `GOVERNANCE_EXCEPTIONS.md` — verified present at the ref.**

---

## 📌 OPEN THREADS
**KYLE'S CALIBRATION ANSWER (2026-08-20, delivered):** Drift Dashboard + factor/ablation tables are OBSERVATION lenses over VTS-only trade files, not a calibration mechanism.
**Rule 21 removal remains GATED** behind alert `9c3037f0`; it did NOT ride B-CONDUCT-FILE.

- **B-REGIME-INPUTS-LIVE (alert `8aa095a2`)** — shipped 07-20, Steps 4-11 never recorded; its #546 residual is P-7 item 1 of row 1a (goes to PM).
- **#582** — finalScore telemetry-reader retirement (`B-FINALSCORE-TELEMETRY-RETIRE`, Phase-B prereq). Owner CC-A. Langston Step-4 condition, homed.
- **#578** — legacy `TradingEngine` (runs in neither mode; paper never `.start()`ed, live Phase-21-gated-refuses; `active-execution-engine` is the real paper+live pipeline). Kyle-ruled legacy → its own removal batch `B-TRADING-ENGINE-REMOVAL`, owner CC-A. Not #558.
- **#580** — A0 predictiveConfidence-not-persisted seam; superseded-by-A1-removal; owner CC-A.
- **NOT MINE, do not re-triage:** `#570` → CC-C · `#579` → CC-B · the **xStock exit-check-skip staleness family** (`#566`) → CC-B — ack instances, do not chase.
- **#571** `B-WS-SUBSCRIBE-BOUNDARY-CLASS` (mine, Phase 19). Obligations **#44** (2026-08-01, alert `74a661e5`), **#45** (2026-08-30, alert `27860643`).
- Kyle: crypto uses VOLUME not order-book — confirm Phase 25, don't act. Other freshness consolidation (#526/#531/#548/#559) unstarted.

---

## ✅ B-CONDUCT-FILE — CLOSED 2026-08-20 (`0acb762d8`). Repo is authoritative. ⛔ **§7(a) alert `441abe49` still OPEN — do NOT close it on a direct-invocation test; state the OBSERVED session-start count from the sink and name #700 as the coverage caveat.**

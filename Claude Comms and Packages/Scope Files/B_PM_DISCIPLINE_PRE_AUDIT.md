# B-PM-DISCIPLINE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture (Langston, Step 1 ruling `1579148797542666271`: `CORE_ENGINE_PATHS` untouched; precedent `B_WORKFLOW_IMPROVE_SCOPE.md:3`, `B_GOV_REPORTING_SCOPE.md:3`)
owner: PM Claude · reviewer: Langston · plan place: `MASTER_PLAN.md` §2, PM Claude item 1
STEP: 2 of 11 · NEXT STEP: 3 of 11
Read at: `origin/migration/aws-supabase` = `6342686bb92e` (fetched 2026-12-06 ~15:20Z). Scope: `B_PM_DISCIPLINE_SCOPE.md` r2 (`f471594a1`), PROCEED with six must-fix items (Langston `1579148797542666271`).

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY (scope r2) | NOW | REASON |
|---|---|---|---|
| 1 | OBJ-6: "`CLAUDE.md` §4 gains `MASTER_PLAN` and the method" | §4 gains the method and `STUDY_FRAMEWORK` only; `MASTER_PLAN` is already there (`CLAUDE.md:116`, "MASTER_PLAN (order, PM-owned, KD-218)") | read at the ref |
| 2 | Reuse table: `db-map:drift` and `db-map:baseline-stale`, at `dt-db-map-policy.mjs:4-22` | **four** keys — `db-map:failure`, `db-map:drift`, `db-map:run-stale` (no successful receipt in 8 days; the only key that notices the watcher stopped), `db-map:baseline-stale` (reviewed extraction older than 35 days), all routed to CC-INFRA; file is `comms-infra/staging/dt-db-map-policy.mjs`, described at `SYSTEM_MANUAL.md:8778`/`:8784` | Langston Step 1 (b) |
| 3 | OBJ-7 PROOF: "fires on a fixture read of a retired order column and stays silent on a read of row detail" | fires on a fixture **Read/Grep of a retired plan file** and stays silent on other files. A hook sees the tool input (a path, a pattern), not which column a session goes on to use, so it cannot tell an order column from row detail | must-fix 4: the instrument is named in §5 below, and this is what it can see |
| 4 | OBJ-2 and OBJ-8 PROOF windows: "between Step 6 and Step 7" | nothing in this batch runs on staging, so **no deploy is owed** (precedent `B_WORKFLOW_IMPROVE_COMPLETION_REPORT.md:38`). "Step 6" for this batch = PM's clone pulled to the Step-4-PROCEED sha, recorded with `git rev-parse HEAD`. The window closes when the first hourly guard run, the first live board rewrite and the first live plan change after that pull have each happened (event-defined, not a date) | must-fix 5 |
| 5 | Tier-1 dispositions in prose | by number, §3 | must-fix 3 |
| 6 | plan-sync-check as built (`eea17cec1`) | four defects S1-S4 plus two minor items to fix (§4.1) | Langston Step 1 |

## 1. Sources read (workflow-02's six)

| source | read | what it gave |
|---|---|---|
| Scope + Langston ruling | `B_PM_DISCIPLINE_SCOPE.md` r2; `1579148797542666271` | the must-fix list this audit answers |
| SYSTEM_IMPACT_MAP | §9.16 "Crew audit tooling" (`SYSTEM_IMPACT_MAP.md:1353-1370`) | the natural home for PM's tooling; **finding F1**: the SIM is silent on `plan-sync-check` and the rest of `scripts/pm/` (0 hits for `plan-sync`; positive control `closeout.mjs`, 2 hits); only `slot-check.mjs` is mentioned (`:1331`) |
| SYSTEM_MANUAL | Governed Database Map (`:8778-8784`) | the database map's home and its four alerts (row 2 above) |
| History | `history.mjs --ref origin/migration/aws-supabase` on every file this batch changes | `plan-sync-check.mjs`: 1 commit (`eea17cec1`), unattributed (built before the scope; scope §"Why"). `PM_CLAUDE_RULES.md`: 25 commits, last batch-attributed B-CODEX-FAILOVER/B-TOKEN-ECONOMY/B-PM-CLAUDE. `CLAUDE.md`: 205 commits, 49 batches. `workflow-10-governance`: 46 commits, 9 batches (B-GOV-REPORTING the largest). `pm-step-compliance`, `pm-governance-compliance`: `6ead1503d` + `c3da29936` only. `.claude/settings.local.json`: 31 commits, 11 batches |
| `bridge/canonical/` | `git grep -i "project manager"` → `DawnTrader_Core_System_Files_Reference.md:2,:269` (positive control: the instrument finds PM text) | **finding F2**: canonical covers only a PM *reading order* for understanding the trading system; nothing on PM procedure, plan sync or a PM archive. Original intent for this batch is therefore Kyle's KD-222/223/224 words (scope §Intent), not the canonical corpus |
| Logs / database | N/A | nothing in this batch reads or writes the app, its logs or the database |

§1.a additions (must-fix 1): `1-system-manual/_archive/CLAUDE_MD_RULE_HISTORY.md` (T2, `workflow-10:165`, "MANDATORY IN THE SAME TURN as any CLAUDE.md rule add": the §2 move lands there as `P5-64`, and rule 31 gets its origin there) and `1-system-manual/BUILD_METHOD_PLAYBOOK.md` (T2, `workflow-10:162`: judged at Step 10 — this batch changes how PM works, not how the crew builds, so the expected answer is N/A citing that; the judgement is made against the final diff).

## 2. Tier-1 subjects, by disposition number (must-fix 3)

Dispositions per `CLAUDE.md` §9.4: 1 fold in · 2 add to existing batch · 3 own batch · 4 scheduled review · 5 no work.

| subject | disposition | note |
|---|---|---|
| `closeout.mjs` | **1** (reused as built, file unchanged) | `pm-governance-compliance` starts from its output |
| `prune-memory.mjs` pattern | **1** (pattern reused; file unchanged) | `snapshot.mjs` copies its append-then-verify discipline |
| `gov-planline` / `gov-plancensus` read `SPRINT_TO_LIVE_PLAN.md` | **2** → PM_TASK_LIST T9 (scope "Out of scope") | |
| Newly built governed documents not added to the ledger | **3**, proposal for Kyle's list, owner CC-A, beside `#744` (T6 item 10) | |
| Grading the governance ledger by machine | **5** for this batch — already placed: `#1099` (`RUNNING_ISSUES:10632`, HOME line `:10640`), B-GOV-LEDGER-GRADE, CC-A, after live | cited from `pm-step-compliance` (§4.2) |
| SIM silent on PM tooling (F1) | **1** | SIM §9.16 gains the rows at Step 10 |
| T1 active-plan row (`workflow-10:143`, names `SPRINT_TO_LIVE_PLAN`) | **1**, answered here (must-fix 6) | this batch has no `SPRINT_TO_LIVE_PLAN` row; its row is `MASTER_PLAN.md` §2 PM item 1, updated at each step (`3825cbd4c`→`6342686bb`); OBJ-6(b) adds the `MASTER_PLAN` ledger row so the next batch is graded against the right file |

## 3. Audit aids run

- **Census and code-refs: N/A by hand.** Every file this batch changes is outside the TypeScript programs (`scripts/pm/*.mjs`, `.claude/hooks/*.mjs`, `.md` skills and rule files, one JSON ledger, `ci.yml`), so `census` and `code-refs` cannot see them. The eight blind-spot classes (`workflow-02:96-97`), written in:
  1. value lists agreeing — `plan-sync-check` `SESSIONS` vs `cc-session-roster.json`: four builders listed; CC-PM absent (§4.1 item 6);
  2. literal copies of a list — `PM_CLAUDE_RULES` §5 vs the trigger table: six names duplicated, removed by the swap (§5.2);
  3. properties and fields — the move ledger's `id/destination/sha256/bytes/pointer` fields, copied from `B_TOKEN_ECONOMY_MOVE_LEDGER.json`'s P5-63 entry;
  4. sibling producers — two other writers of `PM_BOARD.md`'s now table: the scribe and PM by hand; both must call `snapshot.mjs` (§4.4);
  5. what a site MEANS — `plan-sync-check` check 3 `p.ids.some(...)` means "any id in a 220-char window is in the plan", not "the id at STEP" (S3);
  6. error paths — `snapshot.mjs` refusal branch (§4.4); `plan-sync-check` read failures stay `CHECK FAILED`;
  7. a library's own behaviour — `JSON.parse` of the hook's stdin; Node's `appendFileSync` on a directory throws `EISDIR` (the self-test's refusal case);
  8. files outside the TS programs — all of them; this list is the hand census.
- **History:** §1 row 4. **Code refs and census header sha:** `6342686bb92e`.

## 4. Implementation plan (each item back-references its finding)

### 4.1 `scripts/pm/plan-sync-check.mjs` (Langston Step 1, S1-S4 + minor)
1. **S1 — row regex truncates.** `ids` uses `/\brows?\s+\**(\d+[a-z]?\d?)/` and silently cuts `row 148c2b` style ids. Capture the whole token (`[0-9][0-9a-z.-]*`) and, when it does not match the plan's row grammar, emit `6|<session>|unparseable id <token>`. Same class as `#1116` B-BATCH-ID-ALIAS-GRAMMAR (cited in the code comment).
2. **S2 — an item in no plan part is invisible.** Check 4 compares only matched items. Add check 4b: every task-list item whose id is in no `MASTER_PLAN.md` part prints `4b|<session>|<id> not in the master plan`.
3. **S3 — window laundering.** Check 3 passes if *any* id in the 220-char window is in the plan. Change to: the id nearest `STEP:`; if more than one candidate, report every unmatched one.
4. **S4 — return-point form unchecked.** A parked or interrupted batch's return point must name a master-plan place, never a date (KD-220; `pm-plan-change:23`). Add check 7: a return point matching a date shape and no plan id prints `7|<session>|return point is a date`.
5. **Minor — `main()` at module scope (`:220`).** Guard with `if (import.meta.url === pathToFileURL(process.argv[1]).href)` so importing it for tests runs nothing.
6. **Minor — no CC-PM entry.** PM has no task list file of the builders' shape; add `CANNOT SEE: PM's own list (PM_TASK_LIST.md) — checked by pm-own-tasks, not here` to the header rather than a fake entry.
7. **Self-test:** one new case per item 1-4, each written with its expected line BEFORE it is run (a seeded fixture that must print, and its clean twin that must not). Existing 13 cases stay.

### 4.2 `pm-step-compliance` (Langston: `:16` reads the branch head)
Take the dispatched sha as an argument (`--ref <40-char sha>` in the agent brief, from the dispatch message) and read the document and the step skill at that sha; the branch head only if no sha was dispatched, and then say so. Add one line: "Grading the ledger by machine is `#1099`, B-GOV-LEDGER-GRADE, CC-A, after live — this skill does not do it."

### 4.3 `pm-governance-compliance`
Keep the grep leg plus the `closeout.mjs` range. When grep finds no mention of a required document but the range shows a change to it, the verdict is **UNATTRIBUTED**, never MISSING (`closeout.mjs` `not_covered`, `:224`). Line 12 repointed from "T12" to the ledger rows this batch adds.

### 4.4 `scripts/pm/snapshot.mjs` (OBJ-8, Langston (d))
- `node scripts/pm/snapshot.mjs --kind board|plan|register --file <path> --cause <KD-n|message id|check> [--section <heading>]`.
- Order, and the order is the point: (1) read the outgoing text at `HEAD` with `git show` and record the sha; (2) **append** it to `1-system-manual/pm/archive/<kind>/<YYYY-MM>.md` under `## <UTC> · <cause> · <sha>`; (3) **read the archive back and assert the outgoing bytes are present exactly once under that header**; (4) only then print `SNAPSHOT OK|<archive>|<sha>` and exit 0, which is the caller's licence to write the new text. Any failure prints `SNAPSHOT FAILED|<reason>|rewrite refused` and exits 2; the caller does not write.
- Self-test, expected output stated first (#1002): (a) happy path → `SNAPSHOT OK`, archive holds the payload once; (b) **failure branch against a real refusal**: the archive path is an existing directory → `appendFileSync` throws `EISDIR` → expected `SNAPSHOT FAILED|EISDIR ...|rewrite refused`, exit 2, target file unchanged; (c) a second run with the same payload appends a second dated entry (history, not dedupe).
- Callers: `pm-scribe` and `pm-plan-change` call it as their first step; the PM_CLAUDE_RULES trigger row (§5.2) covers PM's own hand edits. `1-system-manual/pm/INDEX.md` gains "How the plan evolved": the three archive folders, `SYNC_LEDGER.md`, `DECISIONS.md`.

### 4.5 OBJ-7 — warn-only check on retired plans (must-fix 4: the instrument)
- **Instrument:** a new PreToolUse hook `.claude/hooks/warn-retired-plan.mjs`, matcher `Read|Grep` (new) plus the existing `Bash` list. It fires when the tool input names `PHASE_19_PLAN.md` or `SPRINT_TO_LIVE_PLAN.md`, and prints once per session (`warn-dedupe` kind `retired-plan`): "Order comes from MASTER_PLAN.md (KD-218); this file is row detail only." Fail-open; never blocks.
- **Cost, stated:** there is no `Read` or `Grep` matcher today, so this adds one Node start to every Read and Grep in every session (not yet measured; Step 3 times it on 20 fixture calls and reports the median before Step 4). **Alternative for Langston to choose:** `Bash`-only (no new matcher; catches `grep`/`cat`/`git show` of the file but not the Read tool). PM recommends `Read|Grep|Bash`: the Read tool is how sessions open plans.
- **CANNOT SEE:** which column a session then uses; Codex (runs no hooks; it reaches the banners and `AGENTS.md` only); a read through another file that quotes the plan.
- **Proof:** a fixture `Read` of each retired file prints the warning once; a fixture Read of `MASTER_PLAN.md` and of an unrelated file prints nothing; a second Read in the same session prints nothing (dedupe); a malformed stdin exits 0 silently.

### 4.6 OBJ-5 — the edge-finding method and its crew skill
- `1-system-manual/EDGE_FINDING_METHOD.md`: KD-184 r4 copied whole, headed with its approval (KD-209; Langston `1578955125953798255`, `5d11caf57`), "Proposed amendment" wording removed. The design-ask file gets a redirect line; the 2026-11-30 framework review's method framing is marked superseded while its Opening Range application stays live for row 19a (KD-216 exception 2).
- `.claude/skills/edge-finding-method/SKILL.md` (crew skill; description leads with what it is for and what it is NOT for, no colon-space): load before calibrating or creating/changing any threshold, gate, strategy or regime setting, index, confidence score or other trading score; points to the method and to `STUDY_FRAMEWORK.md`; lists what the scope and pre-audit must show from them. No copy of the method.
- `pm-framework-compliance` repointed from T13 to the document and the skill; it checks the skill was used.

### 4.7 OBJ-6 — workflow-10 tier ledger rows
Three new rows: (a) database map — names `SYSTEM_MANUAL.md` "Governed Database Map — `B-DB-MAP`" and `docs/database-map/`, the batch's declared schema changes and refresh receipt, retention per `STORAGE_POLICY`, instrument = the **four** `db-map:*` alerts (row 2), no new document; (b) `MASTER_PLAN.md`; (c) `STUDY_FRAMEWORK.md` + `EDGE_FINDING_METHOD.md`. `closeout.mjs --compare` re-run; any difference is these rows, recorded.

## 5. The two one-in-one-out swaps (must-fix 2; Langston's five-field form)

Measured on the LF blobs at `6342686bb92e` with a script over `git show` output; exact before/after files kept for Step 3.

### 5.1 `CLAUDE.md` (77,930 B; warning line 78,000 at `claude-md-cap.mjs:25`)
| field | value |
|---|---|
| file + section | `CLAUDE.md` §2 (lines 58-59), §4 (line 116), §5 (new rule 31 after rule 30) |
| trigger | rule 31 fires when a session is about to calibrate or create/change a trading threshold, gate, strategy or regime setting, index or score; §4 is read when locating documents |
| text OUT | §2 lines 58-59 whole (712 B with both line endings; the moved passage is 711 B, the two lines joined by one newline, sha256 `ef0af063…4938e`): "⛔ **§2 held the long-form eleven-step workflow. Kyle removed it COMPLETELY: …** Every step's full text moved, VERBATIM, … (B-WORKFLOW-IMPROVE Q10). **Do NOT restate a step here.**" + "**This heading is a forwarding address — `§2` is cited across frozen reports, …** Batch naming and the change-class declaration moved intact to §3.0. *(`CLAUDE_MD_RULE_HISTORY.md` · `P5-06`)*" → moved verbatim to `CLAUDE_MD_RULE_HISTORY.md` as block `P5-64`, recorded in a new `Change Lists/B_PM_DISCIPLINE_MOVE_LEDGER.json`, checked `--dupes` by a new blocking line in `ci.yml` beside B-WORKFLOW-IMPROVE's |
| text IN | (i) §2 replacement line: "⛔ **Do NOT restate a step here** (Kyle: "there shouldn't be a second set of references to it"). **A forwarding address: "§2 step N" in a frozen report means the step-N skill.** Naming and change-class: §3.0. *(`CLAUDE_MD_RULE_HISTORY.md` · `P5-06`, `P5-64`)*" (264 B); (ii) §4: "EDGE_FINDING_METHOD + STUDY_FRAMEWORK (KD-184/224), " after MASTER_PLAN, and "SYSTEM_MANUAL (its Governed Database Map section is the database map)" (+108 B); (iii) rule 31: "31. **Before you calibrate, or create or change a threshold, gate, strategy or regime setting, index, confidence score or any other trading score, load the `edge-finding-method` skill** (KD-184, KD-224): it points to `EDGE_FINDING_METHOD.md`." (243 B) |
| byte delta | **−97 B: 77,930 → 77,833** (−712 + 264 + 108 + 243, each line counted with its ending; the total is measured on the rebuilt file), 167 B under the warning line. Cap numbers untouched |

Langston's fallback (§3.2 `:101-102`) is not needed. Same-turn RULE_HISTORY entry: `P5-64` block plus a one-line origin for rule 31 (KD-224).

### 5.2 `1-system-manual/PM_CLAUDE_RULES.md` (8,170 B; cap 8,192)
| field | value |
|---|---|
| file + section | trigger table (new row after `pm-own-tasks`, line 23); §5 (lines 64-65) |
| trigger | PM is about to rewrite the board's now table, a `MASTER_PLAN.md` part or a register row |
| text OUT | §5 heading + list (269 B): "## 5. Skills (load when the task starts; they hold the detail)" + the ten-name list. Six of the ten are already named elsewhere in this file (`pm-crew-check`, `pm-slotting`, `pm-status-report`, `pm-memory-prune`, `pm-transition-to-codex`, `pm-usage-stop`) |
| text IN | row: "\| before you rewrite the board's now table, a master-plan part or a register row \| `scripts/pm/snapshot.mjs` first (KD-224) \|" (126 B); §5 becomes "## 5. Other skills" + "`pm-nudge` · `pm-intent` · `pm-transition-to-claude` · `pm-codex-usage-stop`" (99 B) — the four named nowhere else, kept because PM Codex reaches skills only through this file |
| byte delta | **−44 B: 8,170 → 8,126**, 66 B under the cap |

## 6. What this batch cannot see, stated
- Codex runs no Claude hooks: OBJ-7 reaches it only through the banners and `AGENTS.md`.
- Skill-listing proof (OBJ-1, OBJ-5) needs a fresh session; it is read at Step 7 from a new session's listing, not asserted.
- `snapshot.mjs` protects only rewrites that go through it; a hand edit that skips it is caught by the board's own sha cells and `pm-sync-mismatch`, not prevented.
- DEPLOY_WINDOWS: N/A (no staging observation; nothing runs on staging).

## 7. Board
Card `B-PM-DISCIPLINE`: Pre-Audit; Blocked on is set to Langston in the same turn this document is sent to him.

## 8. Fresh reader
REVIEWER: fresh reader (Sonnet, no context of this batch), 2026-12-06 ~15:45Z, at `6342686bb92ef6476a9bec65e806eb5062f1b898`, 14 load-bearing claims. 12 CONFIRMED; 2 corrected here: F1 overstated the SIM's silence (it names `slot-check.mjs`), and `#1099`'s line was off by 10. Also fixed from its read: an unmeasured hook-cost figure removed, the §5.1 byte arithmetic made explicit. Absence claims each carry a positive control (SIM: `closeout.mjs`; canonical: "project manager"; settings: the Bash matchers).

## Plain-language summary
PM is turning its new working rules into checked machinery: a check that the crew's task lists match the one master plan (with four holes Langston found now closed), an archive so every old version of the plan and board is kept instead of overwritten, a warning when anyone reads the retired plans for order, and one canonical home for the edge-finding method that every session is sent to before it tunes anything that affects trading. Both always-loaded rule files end up smaller than today. Nothing here touches the trading system or staging.

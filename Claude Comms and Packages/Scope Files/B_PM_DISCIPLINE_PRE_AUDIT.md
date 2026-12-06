# B-PM-DISCIPLINE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture (Langston, Step 1 ruling `1579148797542666271`: `CORE_ENGINE_PATHS` untouched; precedent `B_WORKFLOW_IMPROVE_SCOPE.md:3`, `B_GOV_REPORTING_SCOPE.md:3`)
owner: PM Claude · reviewer: Langston · plan place: `MASTER_PLAN.md` §2, PM Claude item 1
STEP: 2 of 11 · NEXT STEP: 3 of 11
Read at: `origin/migration/aws-supabase` = `6342686bb92e` (fetched 2026-12-06 ~15:20Z). Scope: `B_PM_DISCIPLINE_SCOPE.md` r2 (`f471594a1`), PROCEED with six must-fix items (Langston `1579148797542666271`).
**Revision r2** (2026-12-06 ~15:30Z): Langston CHANGES-NEEDED `1579154795418099722` on r1 `d06267935`, four document-level items C-1..C-4; r2 changes are §0 rows 7-10, §1 SIM row, §2 T1 row, §4.5, §4.7, §8 and the summary. r2 measurements read at `d06267935`.
**Ruling on r2:** Langston **PROCEED to Step 3** `1579161595274330175` (15:44Z, re-derived at `0b691bd14`), four conditions, no further round. Conditions 2-4 are applied in this text (§0 row 9, §4.5, §5.2); condition 1 is the pre-registered threshold in §4.5. C-1 retracted by Langston; his "twelve aids" also retracted (ten rows).

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY (scope r2) | NOW | REASON |
|---|---|---|---|
| 1 | OBJ-6: "`CLAUDE.md` §4 gains `MASTER_PLAN` and the method" | §4 gains the method and `STUDY_FRAMEWORK` only; `MASTER_PLAN` is already there (`CLAUDE.md:116`, "MASTER_PLAN (order, PM-owned, KD-218)") | read at the ref |
| 2 | Reuse table: `db-map:drift` and `db-map:baseline-stale`, at `dt-db-map-policy.mjs:4-22` | **four** keys — `db-map:failure`, `db-map:drift`, `db-map:run-stale` (no successful receipt in 8 days; the only key that notices the watcher stopped), `db-map:baseline-stale` (reviewed extraction older than 35 days), all routed to CC-INFRA; file is `comms-infra/staging/dt-db-map-policy.mjs`, described at `SYSTEM_MANUAL.md:8778`/`:8784` | Langston Step 1 (b) |
| 3 | OBJ-7 PROOF: "fires on a fixture read of a retired order column and stays silent on a read of row detail" | fires on a fixture **Read/Grep of either older plan file** (`PHASE_19_PLAN.md`, flipping to history; `SPRINT_TO_LIVE_PLAN.md`, the live row detail) and stays silent on other files. A hook sees the tool input (a path, a pattern), not which column a session goes on to use, so it cannot tell an order column from row detail | must-fix 4: the instrument is named in §5 below, and this is what it can see |
| 4 | OBJ-2 and OBJ-8 PROOF windows: "between Step 6 and Step 7" | nothing in this batch runs on staging, so **no deploy is owed** (precedent `B_WORKFLOW_IMPROVE_COMPLETION_REPORT.md:38`). "Step 6" for this batch = PM's clone pulled to the Step-4-PROCEED sha, recorded with `git rev-parse HEAD`. The window closes when the first hourly guard run, the first live board rewrite and the first live plan change after that pull have each happened (event-defined, not a date) | must-fix 5 |
| 5 | Tier-1 dispositions in prose | by number, §3 | must-fix 3 |
| 6 | plan-sync-check as built (`eea17cec1`) | four defects S1-S4 plus two minor items to fix (§4.1) | Langston Step 1 |
| 7 | §1 F1 (r1): "only `slot-check.mjs` is mentioned (`:1331`)"; Langston C-1: "**zero** occurrences of `slot-check`, `scripts/pm`" | the SIM has **no row or entry for any PM tool**. It does carry **one passing mention**: `:1331`, inside the `census.mjs` row about the pre-sprint table's readers, names `scripts/pm/slot-check.mjs:16` as that table's second reader. Measured at `d06267935`: `grep -c -F` `slot-check` = 1 line, `scripts/pm` = 1 line (the same line), `plan-sync` 0, `alert-followup` 0; positive control `closeout.mjs` 2 | C-1. F1 stands as originally found (no entry for the PM tooling); the mention is a dependency note in another component's row, so both the r1 wording and the zero are corrected to this |
| 8 | §2 T1 active-plan row: "answered here" | the verbatim Step-10 cells are written (§2), and OBJ-6(b) **amends** `workflow-10:143`'s no-row clause rather than leaving two rows with conflicting predicates (§4.7) | C-2 |
| 9 | §4.5 cost: "one Node start to every Read and Grep" | that, **plus** one more Node start on every Bash call if a sixth Bash group were added. r2 adds **no** Bash group: the Bash leg rides inside the existing warn-only `guard-measurement-shape.mjs` (zero new processes; today 8 Bash commands in 5 Bash groups); only the new `Read|Grep` group costs a process | C-3 |
| 10 | §4.5: "retired plans" | `SPRINT_TO_LIVE_PLAN.md` is **not** retired: it is the active plan's row detail that every owner must read and update at close (`workflow-10:143`). The note is informational, never a prohibition, and is worded per file | C-4 |

## 1. Sources read (workflow-02's six)

| source | read | what it gave |
|---|---|---|
| Scope + Langston ruling | `B_PM_DISCIPLINE_SCOPE.md` r2; `1579148797542666271` | the must-fix list this audit answers |
| SYSTEM_IMPACT_MAP | §9.16 "Crew audit tooling" (`SYSTEM_IMPACT_MAP.md:1353-1370`) | the natural home for PM's tooling; **finding F1**: the SIM is silent on `plan-sync-check` and the rest of `scripts/pm/` (0 hits for `plan-sync`; positive control `closeout.mjs`, 2 hits); the SIM has no row or entry for any PM tool (§9.16's table, `:1359-1368`, has ten rows of crew audit aids and no PM aid). One passing mention: `:1331`, inside the `census.mjs` row, names `scripts/pm/slot-check.mjs:16` as the pre-sprint table's second reader (§0 row 7) |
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
| T1 active-plan row (`workflow-10:143`, names `SPRINT_TO_LIVE_PLAN`) | **1**, answered here (must-fix 6; C-2) | This batch has no `SPRINT_TO_LIVE_PLAN` row (`grep -c B-PM-DISCIPLINE` = 0 at `origin`; positive control `B-WORKFLOW-IMPROVE` = 2) and is not after-live, so neither of `:143`'s answers fits. Its place is `MASTER_PLAN.md` §2 PM Claude item 1 (`:70`). OBJ-6(b) amends `:143`'s no-row clause (§4.7), and the Step-10 cells will read, verbatim: **`SPRINT_TO_LIVE_PLAN.md`:** `N/A — no row there; ordered in MASTER_PLAN.md as B-PM-DISCIPLINE (PM Claude's part)`; **`MASTER_PLAN.md` (new row b):** `B-PM-DISCIPLINE item: status set to closed, completion report linked`. **No `gov-planline` exceptions row is needed, and none is to be filed:** the checker enrols a batch only once it has a completion report **and** its id is in the plan's §4 or §5 (`config.mjs:187-190`; keys per leg `gov-planline:<bid>:s4|s5`, `poller.mjs:377-390`), so no leg for this batch is ever opened (Langston's measurement, re-read by PM at `origin`) |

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

### 4.5 OBJ-7 — a once-per-session note on the two older plan files (must-fix 4: the instrument; r2: C-3, C-4)
- **The two files are different and are worded differently (C-4).** `PHASE_19_PLAN.md` is flipping to history (`workflow-10:144`, `#1126`): in-flight rows finish there. `SPRINT_TO_LIVE_PLAN.md` is **live**: it is the active plan's row detail, every owner is required to read and update its row at close (`workflow-10:143`), and `gov-planline` grades it. Neither note is a prohibition. Texts: `PHASE_19_PLAN.md` → "Note: this plan is flipping to history (#1126); finish in-flight rows here; the order of work is MASTER_PLAN.md (KD-218)." `SPRINT_TO_LIVE_PLAN.md` → "Note: row detail lives here and you update your row at close; the order of work is MASTER_PLAN.md (KD-218)." Warn-only, fail-open, never blocks; once per session per file via `warn-dedupe` (kinds `plan-note-p19`, `plan-note-s2l`).
- **One shared test, two callers.** `scripts/crew-tooling/plan-file-note.mjs` exports `planFileNote(text)` (returns the note for a path or command text naming either file, else null). **Bash leg: no new process (C-3).** It is called from inside the existing warn-only `guard-measurement-shape.mjs`, which already parses `tool_input` on every Bash call (`:315`), already imports `warn-dedupe` (`:303`), and has one exit, `process.exit(0)` at `:362`. **The new call goes inside `main()`'s try-wrapped region, so a throw lands on the `:362` catch** (Langston condition 2). PM prefers it to `guard-governed-read.mjs` (Langston's example) because that hook blocks (exit 2, `:36`): a warning added to a blocking hook is one bug away from blocking a read, while one added to this hook inherits its own narrower claim (`:8-11`): "no reachable path exits non-zero". PM does not claim more than the file claims about itself. **Read and Grep leg:** one new PreToolUse group, matcher `Read|Grep`, running `.claude/hooks/warn-plan-file.mjs` (a few lines: read stdin, call `planFileNote` on `file_path`/`path`/`pattern`, dedupe, exit 0).
- **Cost, stated with its population (C-3).** Today `PreToolUse` has **6** groups at `origin` (`.claude/settings.local.json`): **5** with matcher `Bash`, carrying **8** commands, and 1 with matcher `mcp__ccd_turn__wrap_up` (`guard-pm-slot.mjs`), which is not a Bash hook (Langston condition 3; PM re-counted the same at `origin`); r2 adds **0** processes to Bash. There is no `Read` or `Grep` matcher today, so the new group adds one Node start to every Read and Grep in every Claude session. Step 3 times the new hook on 20 fixture calls and reports the median, and times `guard-measurement-shape.mjs` on 20 Bash fixtures before and after the change, so the added in-process cost on Bash is measured, not assumed. **Pre-registered decision rule (Langston condition 1, set before any timing):** if the `Read|Grep` hook's median wall time over the 20 fixtures is **above 100 ms** per call on this laptop, the `Read|Grep` group is **not** shipped and the batch ships the Bash leg alone; the measured median and the rule are both written in the change list either way. The Bash leg's added in-process median must be **under 10 ms**, or the call moves out of the hook and the Bash leg is dropped too.
- **CANNOT SEE:** which column a session then uses; Codex (runs no hooks; it reaches the banners and `AGENTS.md` only); a read through another file that quotes the plan.
- **Proof:** (1) a fixture `Read` of each file prints its own note once; (2) a fixture Bash `grep` of each file prints the note once through `guard-measurement-shape.mjs`, whose existing self-test still passes; (3) **an owner's Step-10 Read of `SPRINT_TO_LIVE_PLAN.md` to update its row gets the note once, exit 0, no deny, and its follow-on Edit is untouched (the hook has no Edit matcher)** (C-4); (4) a fixture Read of `MASTER_PLAN.md` and of an unrelated file prints nothing; (5) a second Read in the same session prints nothing (dedupe); (6) malformed stdin exits 0 silently.

### 4.6 OBJ-5 — the edge-finding method and its crew skill
- `1-system-manual/EDGE_FINDING_METHOD.md`: KD-184 r4 copied whole, headed with its approval (KD-209; Langston `1578955125953798255`, `5d11caf57`), "Proposed amendment" wording removed. The design-ask file gets a redirect line; the 2026-11-30 framework review's method framing is marked superseded while its Opening Range application stays live for row 19a (KD-216 exception 2).
- `.claude/skills/edge-finding-method/SKILL.md` (crew skill; description leads with what it is for and what it is NOT for, no colon-space): load before calibrating or creating/changing any threshold, gate, strategy or regime setting, index, confidence score or other trading score; points to the method and to `STUDY_FRAMEWORK.md`; lists what the scope and pre-audit must show from them. No copy of the method.
- `pm-framework-compliance` repointed from T13 to the document and the skill; it checks the skill was used.

### 4.7 OBJ-6 — workflow-10 tier ledger rows
Three new rows: (a) database map — names `SYSTEM_MANUAL.md` "Governed Database Map — `B-DB-MAP`" and `docs/database-map/`, the batch's declared schema changes and refresh receipt, retention per `STORAGE_POLICY`, instrument = the **four** `db-map:*` alerts (row 2), no new document; (b) `MASTER_PLAN.md`: "every batch with an item in `MASTER_PLAN.md`: its status set at close, report linked", **and** `:143`'s no-row clause amended to add a third answer, `N/A — no row there; ordered in MASTER_PLAN.md as <the item's NAME>` (C-2), so the two T1 rows cannot conflict: a batch with a `SPRINT_TO_LIVE_PLAN` row answers both in full; one with only a `MASTER_PLAN` item answers `:143` with the new N/A and row (b) in full; (c) `STUDY_FRAMEWORK.md` + `EDGE_FINDING_METHOD.md`. `closeout.mjs --compare` re-run; any difference is these rows, recorded.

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

### 5.2 `1-system-manual/PM_CLAUDE_RULES.md` (8,170 B; limit 8,192)

The 8,192 B figure is the file's **own header limit** ("this file ≤ 8 KB"), kept by whoever writes it: **no script or hook checks it** (PM searched `scripts/` and `.claude/hooks/`: the two files that name it, `load-own-memory.mjs:46` and `reconcile-decisions.mjs:38`, only locate it; controls that do check a size exist, `claude-md-cap.mjs` for `CLAUDE.md` and `prune-memory.mjs --threshold 8192` for `MEMORY_PM.md`). Nobody should cite it as a gate (Langston condition 4). **Disposition: no work** — the limit holds today and this batch shrinks the file; a mechanical check would be a proposal for Kyle's list.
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
REVIEWER: fresh reader (Sonnet, no context of this batch), 2026-12-06 ~15:45Z, at `6342686bb92ef6476a9bec65e806eb5062f1b898`, 14 load-bearing claims. 12 CONFIRMED; 1 corrected here: `#1099`'s line was off by 10. Its second correction (F1, "it names `slot-check.mjs`") was half right and r1 over-applied it: the SIM has no entry for any PM tool, and has one passing mention inside another component's row (§0 row 7; Langston C-1 measured zero, PM re-measured one line at `d06267935`, quoted there). Also fixed from its read: an unmeasured hook-cost figure removed, the §5.1 byte arithmetic made explicit. Absence claims each carry a positive control (SIM: `closeout.mjs`; canonical: "project manager"; settings: the Bash matchers; plan: `B-WORKFLOW-IMPROVE`).

## Plain-language summary
PM is turning its new working rules into checked machinery: a check that the crew's task lists match the one master plan (with four holes Langston found now closed), an archive so every old version of the plan and board is kept instead of overwritten, a once-per-session note, when anyone opens the two older plan files, that the order of work lives in the master plan, and one canonical home for the edge-finding method that every session is sent to before it tunes anything that affects trading. Both always-loaded rule files end up smaller than today. Nothing here touches the trading system or staging.

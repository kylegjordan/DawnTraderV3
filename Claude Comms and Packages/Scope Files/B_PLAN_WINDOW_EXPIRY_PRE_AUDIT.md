# B-PLAN-WINDOW-EXPIRY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Batch:** B-PLAN-WINDOW-EXPIRY · sprint plan row 1d · `#1120` · owner CC-A · change-class: non_architecture
**Scope:** `Claude Comms and Packages/Scope Files/B_PLAN_WINDOW_EXPIRY_SCOPE.md`, r3 APPROVED with conditions. Langston's ruling reached the channel in two texts, and both bind: `1586840566539485390` (scope §6b) and `1586842463958728847` (scope §6c, folded after PM's Step 2 check `1586844525035520304`).
**Revision:** r4 of this document (Step 3, after Langston's PROCEED `1586851465023201305`). r2 added the fourth comparison arm (A-6), the list names (P-3) and Part F. r3 (`c622c5cd1`) recorded Part E as RULED, added the done/moved exclusion (A-6), the recognised-state class line (Part D), the A-10 residual and the `pastEnd` labels. r4 adds Part G (the Step 2 ruling and its three P-5 conditions), the full W40–W52 series (A-4), the fence's line citations (P-5) and the call-site correction below.
**Audit ref:** `5cffefa0a900f25b54b662704da67697ca64b864` (origin/migration/aws-supabase at the time of writing; working tree clean of tracked changes).
**Step:** 2 of 11. The audit comes first; every plan item in §B points back at the finding it comes from.

---

## PREVIOUSLY STATED vs NOW

- **PREVIOUSLY STATED (Langston's condition 1): the census body at maximum sizes is 992 of 1,000, a figure carried from 2026-10-21. NOW: 992 of 1,000, measured at `5cffefa0a` (`node scripts/governance-checker/census.test.mjs` prints `P45 lengths: body 992/1000`). REASON: re-measured as the condition asks; the figure has not moved.**
- **PREVIOUSLY STATED (scope OBJ-4): 7 observation rows, 2 with §5 lines, 5 missing, marked NOT RE-READ. NOW: 7, 2 and 5, derived by code (the census's own `parsePlan` and `mapStatus` at `5cffefa0a`, finding A-6). REASON: re-derived; same result. It is still my own instrument, so the label changes to "re-derived by code", not to "independently confirmed".**
- **PREVIOUSLY STATED (Part D, r3–r4): the `(w)` line would have shown in 6 of the 13 recorded weeks. NOW: 0 of 13. REASON: the six weeks at ≤ 916 were measured with examples already dropped; with three examples they were over 1,000 (Langston, Step 4 gate A F-1).**
- **PREVIOUSLY STATED (A-1 and P-1, r1–r3): "27 lines in `census.test.mjs`" call `runCensus`. NOW: 11 calls (27 is the number of lines that MENTION it, test names and the import included; `grep -c` against `grep -o 'runCensus('` at `5cffefa0a`). REASON: counted lines, not calls; found at Step 3.**
- **PREVIOUSLY STATED (scope OBJ-1 and r1 of this document): the list is "windows that ended". NOW: "§5 lines whose stated end has passed". REASON: Langston's second ruling text, condition 4. The census reads a date in plan text; it cannot know the window finished (B-FEED-MISMATCH-FIX is paused by Kyle).**
- **NEW NUMBER, NOT STATED BEFORE: the real census bodies are already 893 (W50), 984 (W51) and 961 (W52) characters, and a dry build at `5cffefa0a` gives 922.** This matters more than the maximum-size figure: in a real week a new clause competes for room (finding A-4).

---

# PART A — THE AUDIT

## A-1. What the census is and how it runs (sources 1 and 3: code and the System Impact Map)

- `runCensus` (`census.mjs:647`) reads the plan, the ledger, the after-live list, the roadmap and the report listing **at the graded ref**, and returns the lists. Its signature today is `{ ref, prevRef, readers, prevF, historyDepth, openScope }`. **It takes no clock.** Every census rule today is text at a ref, so none needed one.
- Its callers, by text search at the ref (the code-search aid cannot see `scripts/`, §C): `poller.mjs:1000` (the live weekly leg, inside `buildWeeklyIntent`), `census.mjs:937` (the P44 dry run) and 27 lines in `census.test.mjs`. `buildWeeklyIntent` already holds `nowMs` (`poller.mjs:993`, used for the box file's `generatedAt`), and `runWeeklyLeg` keys the week on `isoWeek(nowMs)` (`:1015`). The dry run sets `now` from the ref's commit time (`census.mjs:935`).
- The weekly leg builds three outputs from one result: the alert body (`censusAlert`), the metadata (`censusCounts` first, then `censusLists`), and the box file. **The box file names its fields explicitly** (`poller.mjs:1004-1005`: `a, b, c, d, e, f, g, ownerSources`), so a new list must be added there by hand; nothing copies it automatically.
- System Impact Map, "The governance checker's Monday gate" (`SYSTEM_IMPACT_MAP.md:1325`): the census runs on the first tick at or after Monday 09:00Z, reads the plan (§4, §5, §6) at the graded ref, and is owned by CC-A, who resolves each week. Its "reads" row names §5. It does not list a window check, because there is none.

## A-2. What a §5 line says today (source 1: the plan at the ref)

`SPRINT_TO_LIVE_PLAN.md:622-631`, five lines. A preview run at a pinned run time of 2026-12-28T09:45Z, using the census's own `parsePlan` and `cellClosed`:

| line | close cell, in short | verdict (P-3 names) | date taken | other legs |
|---|---|---|---|---|
| B-FEED-MISMATCH-FIX | 300 taker closes or 2026-10-10 (paused …, Kyle 2026-09-30) | pastEnd | 2026-10-10 | a count leg (unread), and a pause |
| B-XSTOCK-FEE-CONTRACT | 2026-10-02T20:09:47Z, not extended (Langston 2026-09-29) | pastEnd | 2026-10-02T20:09:47Z | — |
| B-INSTRUMENTS-OVER-RULES | ✅ CLOSED 2026-10-01 … | pastEnd (closed marker) | — | — |
| B-COST-ENV-CAPTURE | 2027-01-04 (…), after the 2026-12-05 weekend read (…) | running | 2027-01-04 | — |
| B-DB-SIZE-RELIEF | 2027-02-03 — reads 12-30 (…) … (line added 2026-12-04 — … since 2026-11-29 …) | running | 2027-02-03 | — |

**3 of 5 are past their stated end.** This matches scope §0 and Langston's own count.

**The attribution-date hazard (condition 3) is real at the ref, not hypothetical.** The full ISO dates in the whole cell include 2026-09-30, 2026-09-29, 2026-12-05, 2026-12-04 and 2026-11-29, and every one of them sits inside a parenthetical or after a later close date. "The latest date in the cell" gives the right answer today only because each close is later than its attributions. Removing parenthetical groups first leaves exactly one candidate per line, except COST-ENV-CAPTURE, which keeps 2027-01-04 and 2026-12-05 ("after the 2026-12-05 weekend read" is outside the parentheses). Taking the latest of the two is correct there: the window closes at its last leg.

**A matching hazard in the date pattern itself:** a plain `\d{4}-\d{2}-\d{2}\b` misses 2026-10-02 in the FEE-CONTRACT cell, because the `T` that follows is a word character. The preview's first pass showed this. The harvest must accept an optional `THH:MM[:SS]Z` tail.

## A-3. The disjunctive close (condition 4)

B-FEED-MISMATCH-FIX's close is "300 taker closes **or** 2026-10-10", with a pause by Kyle. The census cannot read the count leg (it is a staging count, not plan text), so a date-only verdict is all it can give. Langston: an owner reading "window ended" on a line Kyle paused will not act on it. ⇒ the entry must say which date it took, that another leg exists and is unread, and that the cell mentions a pause. At the ref, an ` or ` outside parentheses marks the disjunction, and the pause word sits inside the parenthetical. So the pause test reads the whole cell, and the disjunction test reads the close expression.

## A-4. The size budget (condition 1, blocking) — the finding that shapes the plan

**The body.** `censusAlert` (`census.mjs:778`, ladder `:817-822`) tries, in order: examples 3 → 2 → 1 → 0, then dropping the handover clause, then dropping the (b′) clause, then throws (`:817-822`). `CENSUS_BODY_MAX` is 1,000 (`config.mjs:496`).
- **At maximum sizes the P45 fixture lands on the LAST rung at 992 / 1,000** (measured; the body printed with every example, the handover clause and the (b′) clause gone). **There are 8 characters free and no rung left.**
- A `(w)` clause carrying counts only, `(w) §5 past stated end 999, undated 999; declared observation, no §5 line 999 [owner ? 999]`, is 92 characters with its newline (84 at today's counts; measured). **It does not fit at maximum sizes in any form, so Langston's fallback (counts only in the body) does not fit either.**
- **Real weeks are close to the cap too:** W50 893, W51 984, W52 961 (the `gov-plancensus` rows in `system-alerts.jsonl`). Langston re-derived the full series from the queue (`1586851465023201305`): W40 952 · W41 913 · W42 906 · W43 872 · W44 982 · W45 955 · W46 909 · W47 909 · W48 947 · W49 935 · W50 893 · W51 984 · W52 961 — two weeks, not one, within about 20 characters of the cap, and a dry build at `5cffefa0a` gives 922 with the handover and (b′) clauses still present and no examples. **The (w) line at today's counts is 84 characters with its newline, so 922 becomes 1,006: over the cap by 6 in a real week, not only at maximum sizes.** Under the existing ladder that would drop today's handover clause. (Re-checked at `11241ae`, origin having moved: same nine lines, same rung.)

**The counts.** `censusCounts` (`census.mjs:729`) is the first key in the metadata so that Discord's 300-character display slice shows it (`scripts/system-alerts.ts:92`, `JSON.stringify(alert.metadata).slice(0, 300)`). With every count at 9,999 the counts object ends at metadata character **282 / 300** (measured). `"w":[9999,9999,9999]` adds 21 characters, reaching 303, which is past the slice. `"w":9999` adds 9, reaching 291.

**What Langston's revert of `2b01ba513` teaches here (Q5, his answer):** that clause was a fixed 57 characters on a 992 body, and it would have thrown, so no census row would have been written at all. The same arithmetic now applies to a clause of about 65 characters. ⇒ **The `(w)` clause must be droppable, and the census must never throw because of it.**

## A-5. OBJ-2: a closed batch status with an open window

`BATCH_CATALOG.md:416` records the CLOSED-PENDING-VERIFY state (scope OBJ-2): a batch closed in §4 or §0a whose window is still open. The §5 close cell decides `pastEnd`, never the batch status. `cellClosed` is applied to the **§5 close cell only**, so a closed §4 row does not put its §5 line in `pastEnd`. Confirmed by reading `planLines` (`census.mjs:526-531`), which takes §5's `closed` from `r.closes` alone.

## A-6. OBJ-4: batches in observation with no §5 line

- A preview by code at `5cffefa0a`: §4 has 335 rows, **1** in `observation` (row 125, B-ACCUMULATION-GATE). §0a has 112 rows; **6** are not row-backed and in `observation` (B-XSTOCK-BAR-AVAILABILITY, B-DB-SIZE-RELIEF, B-COST-ENV-CAPTURE, B-MEASURE-GATE, B-TOKEN-ECONOMY, B-WORKFLOW-TRIM). Two have §5 lines (DB-SIZE-RELIEF, COST-ENV-CAPTURE), so **5 are missing**.
- **The blind spot this list carries:** **30 of the 112 §0a rows map to `unrecognised`.** A batch in observation whose status uses a word `STATUS_PREFIXES` does not know is invisible to OBJ-4. Stated as a residual (§D), not fixed here: the prefix list is `B-STATUS-BOARD`'s, and widening it changes the board.
- **The fourth comparison arm (Langston's second ruling text, condition 3).** `mapStatus` takes the longest declared prefix of the stripped cell, so this list sees cells that LEAD with observation, not every batch IN observation. Measured at `5cffefa0a` with the census's own `parsePlan` and `mapStatus`, pattern `/observ/i` on the status cell, row-backed §0a rows excluded:
  - §4: 2 cells contain it; 1 does not map to `observation`. That is row 2, B-XSTOCK-BID-TRIGGER-RELAND, mapped `in_progress` (its cell opens `⏳ OPEN`).
  - §0a: 8 contain it; 2 do not map. B-BALANCE-SESSION-PAIRING maps `done` (`✅ CLOSED`; correctly out). B-LANGSTON-TWO-WORKERS maps `in_progress` (its cell opens `IN FLIGHT` and reads "Step 9 observation").
  - **So 2 open batches mention observation without declaring it.** Langston re-derived the same two with the reviewed `checker.mjs`. The list does not chase them: free-text matching on "observ" would also catch closed rows and passing mentions. **If a "contains observation" arm is ever written, it must exclude the terminal states (`done`, `moved`); unfiltered it returns 3 at the ref, one of them a closed batch (Langston, `1586847663402520607`).** Instead it is named for what it holds (P-3), and the two are a stated residual (Part D). Each owner can make the status lead with `OBSERVATION` when the window is real.
- The preview's id pattern was a rough regex. The real list uses `canonIdsIn` (alias-aware, `census.mjs:84`) on both sides, so an aliased name on one side still matches.

## A-7. Who reads what this batch writes (§9.5(a) census over the new state)

The new state is a list `w` in four places: the alert body, `metadata.counts`, `metadata.lists`, and the box file.
- **Writers:** `buildWeeklyIntent` alone (`poller.mjs:993-1007`), plus the dry run, which prints and writes nothing.
- **Readers:** CC-A (the owner) and Langston (triage), by reading the alert. A text search at the ref for `CENSUS_BOX_DIR`, `governance-checker/census`, `gov-plancensus`, `lists.f` and `counts.f` outside `census.mjs` and its test finds only `poller.mjs`'s own tests and one manifest line (`mutation-anchor-manifest.json:1107`, a reject entry for `census.test.mjs` that names fixture text, not a source anchor). **No other code reads the census lists or the box file.** `NOT RE-READ`: an absence claim from my own search, with its pattern and population stated here; Langston is the second pass.
- **Deleters / mutators:** none. Each week writes a new box file and a new alert.
- **Schedulers:** one entry point, `maybeRunWeekly` → `runWeeklyLeg` in the poller tick; plus the dry run by hand. No second scheduler.
- **Downstream readers of the read-only helpers:** `cellClosed`, `mapStatus` and `presprintRows` are also read by `scripts/pm/slot-check.mjs`. This batch does not change them, so slot-check is unaffected.

## A-8. The System Manual (source 4)

`SYSTEM_MANUAL.md` has no section on the governance checker (`git grep -i "governance checker"` at the ref: 0 lines; positive control: `census` returns 18 lines there, all trading-side uses of the word). The checker is crew tooling, not trading architecture, so this silence is the System Manual's scope working as written (CLAUDE.md §9 rule 4), not a gap. **System Manual: N/A for this batch**, judged.

## A-9. The ledger, the reports and the pre-governance corpus (sources 5 and 6)

- `RUNNING_ISSUES`, searched by symbol (scope §5): 8 lines; none on windows. `#1120` is this batch's own issue.
- `BATCH_CATALOG` and completion reports, searched by file and symbol (scope §5): none of the six reports checks §5 against its windows. The one related ruling is `2b01ba513`, reverted by `767c25f3b`. Langston's answer to Q5 settles it: the revert was his, for the body-length budget (A-4).
- `bridge/canonical/`: 14 entries; `git grep -l -i "governance.checker\|observation window"` returns none (positive control: `RTB\|regime` returns 12 files). **No coverage, as expected:** the checker postdates that corpus.

## A-10. Observation window for this batch's own verification (skill item 5)

OBJ-6 reads the first live census after the change lands. That runs in the governance checker on staging (`/opt/governance-checker/DawnTraderV3`), which pulls the review branch itself; `dt-deploy` restarts the app, not the checker. **An app deploy cannot disturb this window**, so no `DEPLOY_WINDOWS.jsonl` row is filed (accepted by Langston, `1586847663402520607`). (The no-app-deploy hold to 2027-01-06T21:17Z is unaffected: this batch ships no app code.)
**Residual, which the register cannot guard:** a later push to the review branch reaches the checker's clone itself, so the census OBJ-6 reads may run on a ref newer than the one this batch ships. P-7 therefore compares the live census with a dry run at the live census's OWN ref (`metadata.ref` and the box file's `ref`), not at this batch's sha.

---

# PART B — THE IMPLEMENTATION PLAN

Every item names the finding it comes from.

- **P-1 — the clock is injected (A-1; condition 2).** `runCensus` gains a required `nowMs`; a non-finite value refuses the census, as a missing ref does today. The poller passes its `nowMs` (`poller.mjs:1000`). The dry run passes the ref's commit time, as it already uses for the week, with an optional `--now <iso>` override. No rule calls `Date.now()`. Every test fixture pins `nowMs`; the existing 27 test call sites are updated.
- **P-2 — the close date comes from the close expression (A-2; condition 3).** A new pure helper, `closeDate(cell)`:
  - strip every balanced parenthetical group;
  - collect the full ISO dates in what remains, with an optional `THH:MM[:SS]Z` tail;
  - return the latest one, or none.
  - A date with no time ends at **23:59:59Z that day**, so a window that closes "2027-01-04" is still running on the morning of the 4th.
  - Fixtures: each of the five real cells; a cell whose parenthetical attribution date is LATER than its close (it must still list as `pastEnd`); a cell with a datetime close; a cell with no date.
- **P-3 — list `w` (OBJ-1 to OBJ-4; A-2, A-5, A-6).** `listW(plan, nowMs)` returns three lists:
  - **`pastEnd` — §5 lines whose stated end has passed:** the close cell reads closed (`cellClosed`), or its `closeDate` is before `nowMs`. The §5 cell decides; the §4/§0a status is never read for this (OBJ-2, A-5). Named for what it measures (Langston's second text, condition 4): the census reads a date, not the window.
  - **`undated` — §5 lines with no date:** not closed, no date in the close expression.
  - **`declaredNoLine` — batches whose status cell declares observation and that have no §5 line:** a §4 row, or a §0a row that is not row-backed, whose status maps to `observation` (a cell that leads with it, A-6), and whose canonical ids are on no §5 line, matched with `canonIdsIn` on both sides.
  - Each entry carries `id`, `owner`, `where`, and for `pastEnd` lines `took` (the date, or `closed`).
  - Body wording: `(w) §5 past stated end N, undated N; declared observation, no §5 line N [owner ? N]` (84 characters with its newline at today's counts).
- **P-4 — say what a date-only verdict cannot see (A-3; condition 4).** A `pastEnd` entry also carries `otherLeg: true` when its close expression contains a standalone `or`, and `paused: true` when the cell contains `paused`. The body example and the box file both render them, for example `B-FEED-MISMATCH-FIX (took 2026-10-10; other leg unread; paused)`. For a paused line the owner's action is re-date, not remove.
- **P-5 — the size budget (A-4; condition 1).** The recommended design, with its alternatives in §E:
  - **counts:** one key, `w` = pastEnd + undated + declaredNoLine (+9 characters → 291 / 300 at nines). The three-way split lives in `lists.w` and the box file.
  - **body:** a `(w)` line placed after `(f)`, with counts and owner `?` count, and no examples. **The `(w)` body line is the FIRST thing the ladder drops when the body is over the cap, before any existing rung:** drop `(w)`, then examples 3→2→1→0, then handover, then (b′), then throw. Two reasons. (1) The `(w)` counts are never lost, because `counts.w` sits in the metadata slice Discord shows, and the lists are in `lists.w` and the box file. (2) Placing it last would buy its line by spending today's handover clause (A-4: 922 + 84 = 1,006), which changes what an existing list shows. Dropping it first leaves every existing week's body exactly as it is now. Consequence, stated: in today's real week the body would NOT show the `(w)` line; the owner reads `counts.w` at the top of the metadata.
  - **P45:** the fixture carries `w` at 999 per list. New assertions: at maximum sizes the body is ≤ 1,000 and contains no `(w)`, and every existing rung lands exactly where it does today (the body is byte-identical to today's P45 body); the counts object, `w` included, is recovered whole from the first 300 characters; and a small fixture with room shows the `(w)` line. The P45 lengths print line reports the new figures.
  - The end-of-file fence already requires every live counts and lists key in P45, so `w` cannot be shipped without P45 measuring it. It reaches `w` because `w` is UNCONDITIONAL (runCensus always sets it). Its stated limit (`census.test.mjs:26`, `:32` at `5cffefa0a`): a conditional key that no fixture triggers escapes the fence and the slice alike, and a green fence does not mean the slice is covered.
  - **Step 3 note on P-4:** the body `(w)` line is counts-only, as this item rules, so the `otherLeg` / `paused` flags render in `lists.w`, the box file and the dry run, not in a body example (P-4's "body example" clause is superseded by P-5's no-examples line).
- **P-6 — the box file and the dry run (A-1).** `buildWeeklyIntent` writes `w` into the box file (`poller.mjs:1004-1005`), and the dry run prints it with each entry's `took` and flags.
- **P-7 — the first live census carries `w` (OBJ-6, A-10).** At the first census after the change reaches the checker's checkout, read its body, `counts.w` and `lists.w`, and compare them with the dry run at the same ref and run time. The W53 census (2026-12-28) almost certainly runs before this ships. The target is the first census after the merge.
- **P-8 — governance (OBJ-7).**
  - System Impact Map: the Monday-gate table gains `w` in its keys and reads rows, and the "Sprint-to-Live Plan as a checker-graded artefact" row records that §5 is now read for windows.
  - `#1120` closes on a cited closure.
  - My own lines: B-INSTRUMENTS-OVER-RULES is removed from §5 when the first live list names it (scope F-3), and B-MEASURE-GATE gets the §5 line it lacks (scope F-1).
  - Other owners' finished lines are routed to them, never edited by me.
- **P-9 — what is not touched.** The §5 header, `PLAN_LINE`, `gov-planline`, list (f), `cellClosed`, `mapStatus`, `STATUS_PREFIXES` and `presprintRows` all stay as they are.
  - `scripts/pm/slot-check.mjs` reads three of those and is unaffected (A-7).
  - Step 3 re-runs `mutation-anchor-check.mjs`. `census.test.mjs` is a reject entry in its manifest, but the entry cites a line number (`:141`) that will move.

---

# PART C — AUDIT AIDS RUN

**Ref for code search:** `git rev-parse HEAD` = `5cffefa0a900f25b54b662704da67697ca64b864`, on a tree with no tracked changes.

**Code search** — `node scripts/crew-tooling/code-refs.mjs <symbol> --file <declaring file>` for each of `runCensus`, `censusCounts`, `censusAlert`, `planLines`, `cellClosed` (file `scripts/governance-checker/census.mjs`), and `presprintRows`, `mapStatus` (file `scripts/governance-checker/checker.mjs`).
- **Each run printed:** `"program_files": 1545`, `"unresolved_surfaces": 5`, `"error": "no top-level declaration of \"<symbol>\" found in <file>"`.
- **Every symbol is outside the TypeScript programs (`scripts/`), so the tool returned no hits.** Replaced by hand with `git grep -c -w <symbol> origin/migration/aws-supabase -- scripts/`. Result, in matching lines per file:
  - `runCensus`: census.mjs 6, census.test.mjs 27, poller.mjs 2.
  - `censusCounts`: 2 / 4 / 2.
  - `censusAlert`: 2 / 4 / 2.
  - `censusLists`: 1 / 7 / 2.
  - `planLines`: 4 / 9.
  - `listF`: 2 / 8.
  - `cellClosed`: 5 / 6, plus `scripts/pm/slot-check.mjs` 3.
  - `presprintRows`: census 3, census.test 5, checker 1, config 1, plan-table.test 4, slot-check 2.
  - `mapStatus`: census 2, census.test 2, checker 1, config 1, plan-table.test 4, slot-check 4.
  - Every file was followed into A-1 or A-7. slot-check.mjs reads unchanged helpers only, so it is not relevant to the change.

**Census** — `node scripts/crew-tooling/census.mjs --symbol runCensus --file scripts/governance-checker/census.mjs` printed `ERROR: code-refs: no top-level declaration of "runCensus" found in scripts/governance-checker/census.mjs` (same blind spot). `node scripts/crew-tooling/census.mjs --path scripts/governance-checker/census.mjs` printed the header `CENSUS census at 5cffefa0a (working tree)`, reach `0 reached, 1 not` ("NOT REACHED from any start file by a resolvable import - a test, a script run by hand, …"), and entry points touching the target `(0)`. That is correct: the checker is started by its own systemd unit on staging (`governance-checker.service` / `.timer` in the folder), which the census reads only for entry-point lines, and from `server/index.ts` it is unreachable by design. Its "cannot see" lines, quoted:
  - "type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)"
  - "string-keyed access (obj[name], route strings, config keys, JSON)"
  - "shell, Python and systemd files are read for entry-point lines only, never as importers"
  - "import() with a computed path, and require() of a computed path (no edge in the reach graph)"
  - "routes reached by HTTP string (an API path is reach by request, not by import)"
  - "systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption"
  - "entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)"
  - **The single entry point (the poller tick → `maybeRunWeekly`) was established by reading `poller.mjs` instead (A-7).**

**History** — `node scripts/crew-tooling/history.mjs scripts/governance-checker/<file> --ref origin/migration/aws-supabase` for each file:
- `census.mjs`: 22 commits, 7 batches, 1 unattributed.
  - The unattributed one is `767c25f3b`, the revert. Its reason came from Langston's answer to Q5 (A-9).
- `checker.mjs`: 20 commits, 9 batches, 0 unattributed.
- `poller.mjs`: 38 commits, 12 batches, 3 unattributed.
- `config.mjs`: 29 commits, 10 batches, 1 unattributed (`10c87997f`, #508, sub-batch deadline; not relevant here).
- `census.test.mjs`: 25 commits, 7 batches, 1 unattributed (the same revert).
- **Followed:** the `B-PLAN-CURRENCY-CHECK`, `B-STATUS-BOARD`, `B-AFTERLIVE-TOTAL-RULE` and `B-CENSUS-OWNERLESS-REMAINDER` documents for the body cap and the P45 fence (A-4).
- **Not followed:** `B-LEDGER-TAIL-DISPOSITION`, `B-CENSUS-OWNERLESS-TRIAGE`, `B-TASK-LIST-SLOT`, the `B-GOV*` batches and `B-BATCH-ID-ALIAS-GRAMMAR`. They touch other lists or other legs; the alias lookups this batch relies on come from the last of them, and are used unchanged.

**The eight blind-spot lines:**
1. **Two value lists agreeing (a type against an enum, or a literal list):** `STATUS_PREFIXES`' `observation` words against what OBJ-4 treats as observation. Compared by hand. OBJ-4 calls `mapStatus` itself, so there is one list, not two. The 30 `unrecognised` §0a rows are the residual (A-6).
2. **Literal copies of a list:** the box file's explicit field list (`poller.mjs:1004-1005`) against `censusLists`' keys. Compared by hand: the box file names its fields, so `w` is added there by hand (P-6). The P45 fence covers `counts` and `lists`, not the box file. That coverage gap is real, and P-6 names it.
3. **Properties and fields:** `metadata.counts.w` and `metadata.lists.w` are object keys the symbol modes cannot see. Their readers were traced by text search (A-7).
4. **Sibling producers of one label or panel:** the `(w)` line has one producer, `censusAlert`. The mistake pass has its own `counts.w` (the tripwire count, `census.mjs:856`), in a different alert's metadata. It is the same short key in a different object. Kept, and noted so nobody conflates the two.
5. **What a site means (counted before or after a filter; empty versus failed):** `undated` means not closed and no date in the close expression. It is not a failed read: a §5 read that fails refuses the whole census (`parsePlan` throws on an empty plan). A §5 section with zero lines is legitimate and gives empty lists.
6. **Error paths:** a non-finite `nowMs` refuses the census (P-1). The `(w)` line can never cause the throw, because it has its own rung before it (P-5).
7. **A library's own behaviour:** `Date.parse` on `YYYY-MM-DD` reads as UTC midnight. P-2 states end of day explicitly rather than relying on the parse.
8. **Files outside the TypeScript programs (`scripts/`):** every file this batch touches is in `scripts/governance-checker/`, so every code-search and census symbol run above was blind. All hits come from the hand `git grep` searches listed above.

---

# PART D — RESIDUALS (what this batch will not establish)

- A batch in observation whose status word maps to `unrecognised` (30 §0a rows at the ref) is invisible to the `missing` list.
- A close cell with an attribution date written OUTSIDE parentheses and later than the close (for example "2026-10-02, Kyle 2026-12-20") still reads as running. P-2's fixture covers the parenthetical form, which is the only form at the ref.
- The count leg of a disjunctive close is never read. The entry says so (P-4).
- **The class `declaredNoLine` cannot see: cells that map to a RECOGNISED non-observation state (`in_progress`, `queued`, …) but whose text says the batch is in observation.** The 30-`unrecognised` residual above is a different gap and cannot reach these. A batch in observation whose status cell mentions observation but does not lead with it is not in `declaredNoLine`. **Named case with a live consequence: B-LANGSTON-TWO-WORKERS (§0a row 4a, owner Infra Claude, cell "IN FLIGHT … Step 9 observation") is the batch tonight's `gov-openmaxage` row (`cb2e9172`, 20:19Z) nags for sitting open past 7 days, and `declaredNoLine` cannot see it.** That is the case for asking owners to lead the cell with `OBSERVATION` when a window is real. 2 open ones at the ref: §4 row 2 B-XSTOCK-BID-TRIGGER-RELAND, and B-LANGSTON-TWO-WORKERS (A-6).
- **The `(w)` body line shows only when the body with three examples is ≤ 916 characters, and over the 13 recorded weeks (W40–W52) that held in NONE: the seven at 935–984 are over 916, and the six at ≤ 916 carry no example clause, so their three-example body was over 1,000 (Langston, Step 4 gate A F-1, `1586866738086019399`; re-derived from the queue: 7 bodies carry the ` — ` example separator, 6 do not).** A missing line is NOT a quiet week: read `counts.w` at the top of the metadata, which is always present.

# PART E — THE DESIGN QUESTION FOR LANGSTON

Condition 1's fallback (counts only in the body) does not fit at maximum sizes, nor in today's real week (A-4). Four ways to handle that:
- **(A) Recommended: `(w)` is the first rung dropped.** Existing bodies are unchanged; the count always survives in `counts.w`, which is in the visible slice. The cost: the body line is absent in any week near the cap, today's included.
- **(A′) `(w)` is the last rung dropped** (the #1180 (b′) treatment). The line shows more often, but it spends the handover clause first, today included.
- **(B) Shorten existing fixed text** (the "Full lists: metadata.lists of this row …" line is about 150 characters) to make permanent room. That rewrites text other lists' tests match, for a gain that only matters at maximum sizes.
- **(C) Raise `CENSUS_BODY_MAX`.** That needs the Discord render at the second re-surface re-measured against 1,900, and it moves a cap three batches have built around.

**Counts:** a single `w` total (291/300), rather than a three-element array (303/300, past the slice). **RULED (Langston `1586847663402520607`): (A) approved — `(w)` drops FIRST, before the handover clause and (b′) — and the single `counts.w` total approved.** His real-body series: W47 909, W48 947, W49 935, W50 893, W51 984, W52 961. "A new list does not outrank incumbent signals."

# PART G — STEP 2 RULING (Langston `1586850167645151455`, 2026-12-27T20:56Z): PROCEED on (A), single `counts.w`, three conditions on P-5

All three bind Step 3:
1. **The byte-identical P45 assertion compares against a pinned literal (or its sha) captured at the pre-change ref**, never the new builder's own output.
2. **The nines slice assertion is widened deliberately**, as `census.mjs:728` instructs: `counts.w` recovered whole from the first 300 characters at 9,999s (ends at 291), not merely in a roomy fixture.
3. **The code's own narration changes in the same commit:** the drop-order comment above `:817`, the #1180 note at `:819-820`, and the slice warning at `:725-728`.

Also recorded: every budget figure is in CHARACTERS (`body.length`), not bytes. The real counts objects end at 188–190 of 300 (W52 188), so a single `w` lands at 197; 291 is the nines case, which binds. (A′) is strictly dominated: at maximum sizes it drops `(w)` anyway after spending every existing clause. 992/1,000 and 282/300 are recorded by Langston as RULED ON REPORTED FACT (my P45 run), and neither is load-bearing on the ruling.

# PART F — PLAIN-LANGUAGE SUMMARY

**What the audit turned up.** The plan's "running now" table lists five observation windows. Three of them passed their stated end weeks ago and are still listed. Five batches that say they are in observation have no line there at all. The weekly census, the Monday worklist that tells each session what in the plan needs its attention, reads that table and never notices either problem. The harder finding is space. The census message has a hard 1,000-character limit, and at its largest it already uses 992. Any new line has to be the first thing dropped when space runs out, or the whole weekly census fails to send. The census already lost an earlier addition this way, in October.

**The plan.** The weekly census gets one new list with three parts:
- table lines whose stated end has passed;
- table lines with no date;
- batches that declare observation but have no line in the table.

It reads the dates from the close wording itself, never from the notes around it. When a line has a second condition the census cannot check, or Kyle has paused it, the entry says so. The total always rides at the top of the message where Discord shows it, and the full lists always go into the saved worklist file. The one-line summary in the message body is dropped first if a week runs out of room. No trading code changes, and nothing needs deploying to the app.

---

*Fresh reader: not spawned for this document. The load-bearing numbers (992, 282, 922, 893/984/961, 3 of 5, 7/2/5) are each a printed instrument output, with the command stated above. The one absence claim (A-7) is labelled `NOT RE-READ`.*

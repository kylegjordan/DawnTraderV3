# B-PRUNE-REASON-AUDIT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture
**Owner:** CC-A (OLD Claude) · **Step:** 2 of 11 · **Written:** 2026-12-06 · **Issue:** `#1114` · **Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 1a (`:236`)
**Scope:** `B_PRUNE_REASON_AUDIT_SCOPE.md` (Step 1 r1 `54c9c12d5`; amended in this commit per the ruling below)
**Step 1 ruling:** Langston, Discord `1579212465894461511` (2026-12-06T19:06Z) — PROCEED with conditions C-1..C-7, answers Q1-Q3; re-read at `8582e19b6`.
**Step 2 ruling:** Langston, Discord `1579226245806424074` (2026-12-06T20:01Z) — PROCEED on `296531fd6` with conditions C-1..C-3, folded in this revision (r2): C-1 → §2.2, P-1, P-4, Appendix A; C-2 → P-12; C-3 → §2.4, P-5. Legs he marked **RULED ON REPORTED FACT**, outside the PROCEED and re-derived by him at Step 4 from the committed scripts: the §2.3 pin-side matcher numbers, P6's 14, the lane-reply counts.
**Pinned ref for every count and citation below:** `be3322b7641d42e33f638420647f429585d846af` (the pin). `origin/migration/aws-supabase` was `558ad8de8` at writing; the pin-to-head diff on every object this audit reads (`RUNNING_ISSUES.md`, `PRE_LIVE_INVENTORY_DRAFT.md`, `scripts/inventory/`, `scripts/governance-checker/`, `SYSTEM_IMPACT_MAP.md`) is one line, `#1272`'s Fix line at `RUNNING_ISSUES.md:11991`, outside the population.
**Observation window:** none. No `DEPLOY_WINDOWS.jsonl` row: nothing is deployed and nothing waits on data.
**Re-derivation:** every number below comes from the twelve scripts in `Change Lists/B_PRUNE_REASON_AUDIT_STEP2_DERIVATION/`; its `README.md` extracts each input from git and lists the run order and the expected output of each step. A fresh run from the blobs reproduced every number and the five generated files byte-for-byte.

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | the draft's UNCONFIRMED table has **87 rows** (scope `:29`) | **88 rows** (`PRE_LIVE_INVENTORY_DRAFT.md:794`–`:881`, header `:792`) — no 88/87 gap | I mis-counted the table; Langston C-1 re-read it. The header's 88 (`:28`, `:788`) was right. |
| 2 | **80** rows carry the word-match reason (scope `:29`) | **81** rows carry the prefix *"pruned only because the issue body contains a status word"*: 74 word-match + 1 word-match that the draft itself marks false (`#947`, `:837`) + 6 status-cell. The other **7** carry a different reason. **13** distinct reason strings over the 88. | Same mis-count; partition re-derived row by row (§2.1). |
| 3 | base rate *"31 of 75 word-match prunes held and 8 of 11 status-cell"* (scope `:9`) | unchanged in value, but the object is now named: **75 decided word-match prunes in `decisions.json`**, of which **31 stayed PRUNE** (27 of those without a verify flag); **11 decided status-cell prunes**, of which **8 stayed PRUNE**. This 75 is **not** the table's 75: they share **12** keys. | C-1: two populations with the same size read as one. |
| 4 | population = **74** (69 + 5), extra keys "added only if" (scope `:37`, Q3) | **133 keys** under a six-part predicate (§2.2, Appendix A), membership recorded per key. *(r1 said 110: P5 was 12 under a record-citation test.)* | Q3 ruling: the population is a predicate covering the 88, the 69+5 and the 14 verify keys; do not scope to 74. Applying it surfaced a sixth part, P5. Step-2 C-1: r1's P5 test was not reproducible, so P5 is now every raw-PRUNE key decided PRUNE — 39, adding 23 keys. |
| 5 | **14 more** decided keys carry "verify" (scope `:31`) | **74** decisions carry the verify flag overall; **14** of them sit on raw-PRUNE items, and those 14 are predicate P3 | the 14 was right but its object was unnamed. |
| 6 | **"47 found in neither list"** go first (scope `:33`, `:54`, from OBJ-7's text) | **unreproduced.** No pair of lists I can name gives 47 at any ref I tried (§2.4). Replaced by an ordering predicate: the keys in no plan row and no after-live line go first. | C-1/C-5: a number whose lists cannot be named is not a number to order work by. |
| 7 | ordering set = **34** "population keys" in no plan row and no after-live line at the pin (r1 §2.4, P-5) | **66** of the 133 at the pin; the 34 was over the 74 recompute set only, and all 34 are among the 66. Re-derived at the Step-4 ref before the reader pass starts. | r1 ran the predicate on the 74, not on the population it named; Step-2 C-3 asks for the re-derivation at the Step-4 ref. |

---

## 1. THE SIX SOURCES — WHICH I READ

| # | source | read? | what it gave |
|---|---|---|---|
| 1 | **Code at the ref** | yes — `scripts/inventory/issues_deep.py`, `unify.py`, `bucket_rules.py`, `draft.py`; `scripts/governance-checker/poller.mjs`, `checker.mjs` | the matcher (§2.3), the OBJ-6 mechanism (§2.6) |
| 2 | **Runtime logs + database** | N/A — this batch reads documents and the inventory's data files; it touches no running component, no table, no staging | — |
| 3 | **`SYSTEM_IMPACT_MAP.md`** | yes — the active-plan entry (`:1302`) | C-4 (§2.5): the SIM has no entry for `scripts/inventory/` |
| 4 | **`SYSTEM_MANUAL.md`** | yes — no coverage of the inventory | expected: crew tooling, not trading architecture; no silence gap |
| 5 | **Ledger + batch reports** | yes — `RUNNING_ISSUES.md` (`#1114` `:10754`, `#511` `:383`, homing pass 2 `:10626`–`:10632`), `pm/DECISIONS.md`, `BATCH_CATALOG.md`, the three lane replies, `PRE_LIVE_INVENTORY_WORKING.md` | §2.4, §2.7, §2.8 |
| 6 | **`bridge/canonical/`** | consulted at Step 1 — no coverage (scope §4, control `signal` hits three files) | the inventory postdates the corpus |

---

## 2. THE AUDIT

### 2.1 C-1 — the 88-row table, partitioned and reconciled

**Object:** `PRE_LIVE_INVENTORY_DRAFT.md` at the pin, the UNCONFIRMED table, header `:792`, data rows `:794`–`:881`. **Population:** all 88 data rows.

| class | rows | lines |
|---|---|---|
| word-match prefix, reason "issue body records it resolved / withdrawn / folded / superseded" | 74 | `:799`–`:879` less the rows below |
| word-match prefix, reason the draft itself marks FALSE (`#947`) | 1 | `:837` |
| status-cell prefix ("own status cell reads done/closed") | 6 | `:794`–`:798`, `:871` |
| other reason (no prefix) | 7 | `:810` `#555`, `:814` `#541`, `:821` `#511`, `:831` `#341`, `:847` `#617`, `:880` B-WAKE-LEAD-NAME, `:881` B-FILTER-DIAG-STANDARDIZE |
| **total** | **88** | 13 distinct reason strings |

**Reconciliation to the inventory's data (`scripts/inventory/items_v3.json` + `decisions.json`, re-implementing `draft.py`'s final bucket):**
- Recomputed UNCONFIRMED from the items: **74** = **69** undecided auto-prunes (**63** word-match + **6** status-cell) + **5** decided-UNCONFIRMED (`#555` B-RANKING-COMPONENT-CAPTURE, `#541`, `#511`, `#341` B-GOV-5, `#617` B-TRADE-RECORD-RETENTION). Plus **3** hand-added UNCONFIRMED in `manual_extra.json` = **77**.
- The 88 rows map to **90** key mappings and **89** distinct keys. Two rows carry two keys (`:861` → `#660` and B-STORAGE-CAP-RUNWAY; `:869` → a plan row and B-RULES). One key appears twice by number: `#662` — by heading text, row `:881`'s item is B-FILTER-DIAG-STANDARDIZE, a reused-number catch (scope OBJ-2's heading-text rule, applied).
- **75** keys are in both the table and the recomputed 77 by number matching; **76** once `:881` is matched by heading text.
- **Table only: 14 keys** — items decided since r8 (predicate P6): MERGE 5, AFTER 5, MUST 2, HELPFUL 1, PRUNE 1.
- **Recompute only: 2**, both hand-added (P4) — `#690` (why it is absent from the r8 table is not established; flagged, P-11) and B-FILTER-DIAG-STANDARDIZE (resolves with the `:881` reused-number fix).

**The base-rate population (row 3 of §0), stated separately:** `decisions.json` holds **86** decisions over raw-PRUNE items (of **155** raw PRUNE). Word-match: **75** decided, **31** stayed PRUNE; status-cell: **11** decided, **8** stayed PRUNE. Undecided: word **63**, cell **6** — the 69. The table's 75 word-match rows and the base rate's 75 decided word-match prunes overlap in **12** keys: different populations of the same size. The table's 6 status-cell rows sit against the base rate's 11 for the same reason (the 11 are the decided ones; the 6 are undecided).

### 2.2 Q3 — the population as a predicate

**Object:** `items_v3.json`, `decisions.json`, `manual_extra.json` and the 88-row table, at the pin. Every key that satisfies any of:

| predicate | rule | keys | first-listed reason |
|---|---|---|---|
| **P1** | raw bucket PRUNE, no decision (the 69: word 63 + cell 6) | 69 | 69 |
| **P2** | decided UNCONFIRMED (the 5, counted after the join — see below) | 5 | 5 |
| **P3** | raw PRUNE whose decision carries the verify flag (the 14) | 14 | 9 |
| **P4** | hand-added UNCONFIRMED (`manual_extra.json`) | 3 | 3 |
| **P5** | raw PRUNE, decided PRUNE (every one) | 39 | 35 |
| **P6** | key behind an r8 table row, decided since r8 | 14 | 12 |
| **union** | | **133** | |

- **P5 — Langston's Step-2 ruling C-1: keep it, made reproducible.** r1 took 12 keys by a record-citation regex; he showed the regex cut inconsistently (P19-B6.7's "(plan history row)" was in, B-EXIT-PROVENANCE's "(plan row 1)" was out) and that none of the 39 raw-PRUNE keys decided PRUNE cites a commit, report or ruling at the ref. **P5 is now all 39**, no text test: 4 also sit in P3, 1 in P6, 34 in P5 alone. The 23 keys r1 left out: `#1051`, `#236`, `#295`, `#300`, `#325`, `#462`, `#503`, `#512`, `#516`, `#520`, `#562`, `#595`, B-ALERT-ACTOR-ALLOWLIST, B-CLAUDEMD-SLIM, B-DEPLOY-LOCK, B-EXIT-PROVENANCE, B-FEED-WS-SUBERR, B-GOV-HEARTBEAT-REPAIR, B-MIN-STOP-DISTANCE, B-PROMOTION-RACE-FIX, P19-B6.8, P19-B6.9, `row:3n.x`. The full key list is Appendix A (`P5` in the predicate column).
- **A P5 read is bounded** (his C-1): produce the closing record at the ref — a commit, completion report or ruling — or give the row a full disposition like any other.
- **P2's 5 is post-join.** `decisions.json` carries **8** UNCONFIRMED decisions: `#555`, `#541`, `#511`, `#341`, `#617`, B-RANKING-COMPONENT-CAPTURE, B-GOV-5, B-TRADE-RECORD-RETENTION. `#555`, `#341` and `#617` are alias forms with no item row of their own; the items they name are the last three. After the join, 5 items.
- **44** population keys sit behind no table row when rows are matched by issue number (P5 34, P3 8, P4 2); **43** once `:881` is matched by heading text to B-FILTER-DIAG-STANDARDIZE (P4 1, `#690`).
- Issue numbers carried by two population keys: `660`, `662`, `739` — each resolved by heading text, never by number alone.
- Appendix A lists all 133 with the predicate(s) each rests on, the r8 table line(s) behind it and its decision at the pin.

### 2.3 C-3 — the matcher re-implemented and reconciled both ways

**Instrument:** my re-implementation of `scripts/inventory/issues_deep.py:16-20` and its `:27-41` loop (heading regex `^(?:#{2,4}\s+|-\s+\*\*|\*\*)\**#(\d{2,4})\b[*\s]*(.*)$`, OPEN/DEFERRED/IN PROGRESS/BLOCKED heads only, state precedence RESOLVED → WITHDRAWN → PARKED → FOLDED → SUPERSEDED → open, first match wins at `:40`), joined per `unify.py` (`ISSUE_EQUIV`, `ALIAS`) and tested with `bucket_rules.py`'s word-match rule (body states ⊆ {resolved-in-body, withdrawn, folded, superseded}, no "open", phases = issue only). **The original script cannot be re-run at any ref:** `issues_deep.py:11-12` hard-code NEW Claude's Windows path (`#1119`, row 1c). So the instrument is the re-implementation, and it is proved by reproduction first.

**Proof at the build ref** (`RUNNING_ISSUES.md` at `0f6f445f3`, the ref the inventory was built at): **421** items with RUNNING_ISSUES sources — **421 agree, 0 differ, 0 unmatched**. Issue-only items, word-match (old, new): (T,T) **138**, (F,F) **215**. The re-implementation reproduces the inventory exactly.
**`#947` control** (the prune already known false): the instrument returns `('B-GOV-CLASS-PARSE', ['947'], ['withdrawn'], 'PRUNE')` — it finds the known item and gives the known wrong reason. An absence it reports therefore counts.

**At the pin** — *RULED ON REPORTED FACT in the Step-2 ruling; `c3.py` (README step 8) is committed for his Step-4 re-run:* **520** OPEN-labelled entries over **511** numbers. Of the **353** issue-only items: state set agrees **250**, differs **26**, no OPEN-labelled entry any more **77**. Word-match (old, new): (F,F) **179**, (T,T) **85**, (F,T) **10**, (T,F) **2**.
- **F→T (10)** — would now word-match-prune but were not pruned at build: `#527`, B-RULES-1E-LANGSTON-SLIM, `#670`, B-DAILY-CUTOVER-SWEEP, B-PRICE-STALENESS-BOUND, B-GATE-GUARD, B-LIQUIDITY-UNIT-AUDIT, B-SEC-HARDEN, `#1039`, `#1043`. **Not in the population** — they were never pruned, so scope §6 ("re-bucketing items that were never pruned") keeps them out. Recorded so the drift is visible.
- **T→F (2)** — pruned at build, no longer word-match at the pin: `#642`, B-STORAGE-CAP-RUNWAY. Both stay in the population (they were pruned); the reader reads them like the rest.
- **141** OPEN-labelled numbers at the pin have no inventory item (filed after 09-23); **54** of them would word-match-prune today. Out of scope — this batch audits the inventory's prunes, and OBJ-4's rule is what stops the next tool repeating it.

### 2.4 C-5 — the "47", and the three lane replies

**The 47 is unreproduced.** Lists tried, each at the named ref, population = the 74 (69+5) unless stated:
| pair of lists | ref | "in neither" |
|---|---|---|
| plan rows (`SPRINT_TO_LIVE_PLAN.md`) × after-live lines (`PRE_LIVE_SPRINT.md`) | `9d80cd991` | 54 |
| same | the pin | 34 |
| same, over the **133** population (`neither3.py`) | `9d80cd991` / the pin | 91 / **66** |
| `PRE_LIVE_INVENTORY_WORKING.md`'s two bottom sections ("In a session task list" / "An OPEN issue with NO plan row") | `9d80cd991` (Step-4 pin, Langston `1579230766661902478`) | 45 of 74; 48 of 88 |
| no lane reply names the item | lane-reply rows at `10df5589e` and `ff9c884b6` (Step-4 pin, same message) | 43 of 74; 45 of 88 |

Control: `#947` is found in the plan at both refs, so the plan reader can hit. WORKING's two bottom sections are the likeliest source of 47 (C-5), and they give 45/48, not 47. **I stop here rather than fit a 47:** ordering does not need it.

**Ordering predicate (P-5), over the whole population (Step-2 C-3).** The **stable set** it reads is two documents: `1-system-manual/SPRINT_TO_LIVE_PLAN.md` (the plan rows) and `Claude Comms and Packages/Scope Files/PRE_LIVE_SPRINT.md` (the after-live list). A key goes first when neither names it, by issue number or by key/name (`neither3.py`, same matcher as `neither.py`). **Named by neither, at the pin (`be3322b76`): 66 of 133.** The other 67 are named by at least one (at the pin: plan only 43, after-live only 14, both 10; 43 + 14 + 10 = 67). r1's **34** (at the pin) was the same test over the 74 recompute set, not the population; all 34 are among the 66. **Named by neither, at `9d80cd991`: 91 of 133.** The 66-to-91 spread across two refs is why every neither figure carries its ref. Control: `#947` (B-GOV-CLASS-PARSE, a P1 member) hits the plan, so the plan reader can hit. **The set is re-derived at the Step-4 ref** before reading starts: between the pin and the graded ref the plan changed by one line (row 19b) and `RUNNING_ISSUES` by one (`#1272`, `:11991`), per Langston, so the count is expected to hold; the re-run is what says so.

**The three lane replies — leads, never verdicts** (scope §5 amended; the counts below are *RULED ON REPORTED FACT* in the Step-2 ruling, `neither2.py` committed for his re-run):
| reply | file | read at | population |
|---|---|---|---|
| CC-A | `Scope Files/PRE_LIVE_INVENTORY_CC_A.md` | draft at `10df5589e` (r4) | 44 rows (`:14`): 18 confirmed, 26 unsupported (22 open + 4 unconfirmed) |
| CC-C | `Scope Files/PRE_LIVE_INVENTORY_CC_C.md` | draft at `10df5589e` (r4), plus `PHASE_19_PLAN.md` and `RUNNING_ISSUES.md` | its lane's rows; not re-counted here |
| CC-INFRA | `Scope Files/PRE_LIVE_INVENTORY_CC-INFRA.md` | draft at `ff9c884b6` (r5) | its lane's rows; not re-counted here (Infra's "CLOSED per the entry" for `#947` was false) |
All three predate r6 (`3aaf8c70d`), where UNCONFIRMED was introduced; none read the 88 as a set.

### 2.5 C-4 — the System Impact Map has no entry for the inventory scripts

**Object:** `SYSTEM_IMPACT_MAP.md` at the pin. `:1302` is the active-plan entry's `what` cell; the entry says the plan is hand-maintained because the inventory generator was retired, and says nothing of the surviving scripts. `git show <pin>:1-system-manual/SYSTEM_IMPACT_MAP.md | grep -c "scripts/inventory"` returns **0** matching lines; the same read for `scripts/governance-checker` returns **8** (control: the instrument can hit). `draft.py` and `render.py` write governed documents (`PRE_LIVE_INVENTORY_DRAFT.md` and its siblings), which is SIM scope. **The gap is real.** Disposition per C-4 and Q1: the rule goes into `#1114`'s resolution in this batch; the SIM entry for `scripts/inventory/` rides **row 1c** (`:241`, B-INVENTORY-SCRIPT-ROOT-REDIRECT, mine, the batch that edits those files) together with the header note; this batch's ledger marks the SIM row **judged — rides row 1c**. If row 1c closes first, the note and the entry fold into this batch's commit 2.

### 2.6 OBJ-6 — `#511` rider (b) persists

**Claim:** a doc-gap alert minted while a batch looks closed is never cleared by the checker if the batch later stops looking closed.
**Code at the pin:**
- `poller.mjs:109-118` (`anchorClosedBatches`): `closed = completionAddTime != null`; `b.hasCompletionReport = closed`. Recomputed every tick, no latch. `:138-141`'s own comment: *"Delete the report and `closed` goes false."*
- `checker.mjs:216-219` (`completionReportCommitTime`) → `findGlobDoc` (`:172-178`, an `ls-tree` at the graded ref) → null on no match.
- `decideAlerts` (`:259-374`): a doc-gap alert is resolved or opened only inside `if (s.hasCompletionReport)` (`:345-352`). With the report gone, that block never runs, so the open alert is never resolved from there.
- `decideOrphanSweep` (`:184-193`) skips enforceable batches. Outside the window it resolves only if `verify(bid, doc)` is true. `verifyDoc` (`:1241-1250`) is true when the doc is present, N/A-confirmed, or not in the class-required set. Sweep call `:1255-1262`; `enforceableIds` set at `:1238`.
- `decideStaleOpenAlertDrops` (`:241-243`, tick `:1093`) drops the cache entry only, not the alert.
**Conclusion:** rider (b) persists at the pin. No other clearing path found inside `scripts/governance-checker/`.
**Home:** `B-ALERT-LIFECYCLE`, owner CC-C, after live — `Scope Files/PRE_LIVE_SPRINT.md:114`, `PHASE_19_PLAN.md:147` (row 10, `#912` + `#443` + `#508` RIDER-2), `RUNNING_ISSUES.md:10838`. INFERRED, not confirmed: `#511` is not named on the `PRE_LIVE_SPRINT.md:114` row. Its rider (b) persists at the ref; Commit 2 records it as OPEN with this inferred home and asks PM to name `#511` on that row (P-10, as amended by Langston's Step-4 ruling `1579247722912030913`).
`REVIEWER: claim-only · what states of the world are consistent with the docgap stranding claim · consistent; no other clearing path found in scripts/governance-checker (alertSink, the alerts server's TTL and uses outside that directory NOT checked; an in-window pin-lapse nuance is a lead) · re-derived y (the poller lines above read at the pin)`

### 2.7 C-2 and C-6 — the objects read, and the reading rule

**C-2: five rows carry no issue number** (positive control: 83 of 88 do). Each gets a stated object, and the table gets a column naming the object read:
| row | item | object |
|---|---|---|
| `:795` | 19.0.B Daily loss-budget service + kill-switch | `POST_AUDIT_ROADMAP.md:121` |
| `:796` | 16.1 Wave 6 | `POST_AUDIT_ROADMAP.md:468` |
| `:797` | 21.4.2 Comprehensive lever-to-module_constants | `POST_AUDIT_ROADMAP.md:974` |
| `:798` | 21.5.1 Kraken xStocks Integration | `POST_AUDIT_ROADMAP.md:1017` |
| `:880` | B-WAKE-LEAD-NAME `4.51` | `PHASE_19_PLAN.md:586` — it says the batch closes on Kyle's acknowledgement, which conflicts with Kyle's 2026-09-02 rule that a close needs none; the reader records it |
And `#662` at `:881` reads `PHASE_19_PLAN.md:242` (B-FILTER-DIAG-STANDARDIZE), by heading text.

**C-6: the reading rule** (also OBJ-4's positive form):
1. An entry runs from its heading to the next heading, over all three heading formats `issues_deep.py:15` accepts — never a fixed window. (`#1217`'s body sat inside `#1218`'s span.)
2. Its state is its **last dated amendment**, not its head and not the first status word.
3. Read `1-system-manual/pm/DECISIONS.md` first: a KD row overrides an older entry line. At the pin it has no inventory rows; KD-207, KD-213 and KD-225 are the control that the read finds rows.
4. A closure needs a **cited commit, completion report or ruling at the ref**. A status word is never one.

### 2.8 C-7 — what the three items ahead of row 1a wait on

Row 1a's cell (`SPRINT_TO_LIVE_PLAN.md:236`) makes it *"the first ordinary CC-A item to give way"* to row 152, and to row 119a if 119a becomes eligible first. Neither is runnable now, and row 19 waits on a timer, so row 1a runs in the gap:
| row | waits on | citation |
|---|---|---|
| **19** B-SYMBOL-CLASS-IDENTITY | the follow-up 2 Step-7 read 3 retake, 2026-12-07 02:30Z (alert `d743b700`); no restart before | `:329`; `DEPLOY_WINDOWS.jsonl:112` (open window, opened 2026-12-06T06:40Z) |
| **152** B-NETEV-REFUSAL-INSTRUMENT | its Step 6 deploy, which must follow row 19's retake (a deploy restarts) | `:521` — **stale**: reads "STEP 1 STARTED 2026-12-06" while Steps 4 and 5 are done (CI 4/4, run 47678698300). I own the row; fixed in its own commit (P-11). |
| **119a** B-TICKER-OUTAGE-HOLD | row 119 fixing `#1032` | `:469` (QUEUED) |
Row 1a gives way the moment row 152's deploy is due; its work is resumable at any table row.

### 2.9 Ledger search (§9.5(b-ii)) and homing pass 2

`#1114` is the only issue for this audit. Homing pass 2 (`RUNNING_ISSUES.md:10626`–`:10632`) covered CC-B's OPEN heads; rows it already settled cite it, and each closure is still re-derived. W40 (2026-09-30) closed `#511`'s main issue; cited, not redone. `#617` points at row 1e (`#1122`). No finding here re-reports a ruled decision.

### 2.10 Flags carried to the plan

- **P5** — ruled at Step 2 (C-1): kept, 39 keys, bounded read.
- **B-REGIME-INPUTS-LIVE** (P5): its decision says "closed", but Steps 4-11 were never recorded (my open thread; alert `8aa095a2`). Its row reads it as live, and its challenger read is **mandatory** (C-1), whatever the row's verdict.
- **Row 152's stale plan cell** (§2.8).
- **`#690`**: hand-added UNCONFIRMED (P4, `manual_extra.json`), absent from the r8 table; why is not established. Read as a population row.

---

## 3. AUDIT AIDS RUN

**N/A — no code touched.** This batch edits governance documents only and runs none of `scripts/inventory/`.
⚠️ **`scripts/` is outside the aids' TypeScript programs**, so code search and census could not have seen the inventory scripts or the governance checker even if run. Both were read by hand at the pin (§2.3, §2.6). History was run on `scripts/inventory/draft.py` at Step 1 (scope §4).
Blind-spot lines:
1. **Two value lists agreeing** — N/A: no type, enum or literal list is changed. (The matcher's state list was compared by hand against `bucket_rules.py`, §2.3.)
2. **Literal copies of a list** — N/A: none created or edited.
3. **Properties and fields** — N/A: no code.
4. **Sibling producers of one label or panel** — N/A: no label or panel. (The UNCONFIRMED section has one producer, `draft.py`, read.)
5. **What a site MEANS** — N/A for code; applied to the counts instead — every number in §2 names its object and population.
6. **Error paths** — N/A: no code.
7. **A library's own behaviour** — N/A: none relied on.
8. **Files outside the TypeScript programs (`scripts/`)** — the batch's whole object lives here; read by hand, cited by `path:line` at the pin.

---

## 4. THE IMPLEMENTATION PLAN

Every item points back at its finding. Nothing is `UNAUDITED`.

| # | item | falls out of |
|---|---|---|
| **P-1** | The population is the 133 keys of Appendix A, membership recorded per key. Every table row carries its key, predicate(s) and the r8 line(s) behind it. | §2.2 (Q3), §2.1 |
| **P-2** | Every row is read under the four-part reading rule: heading-to-heading span, last dated amendment, `DECISIONS.md` first, closure only on a cited record at the ref. | §2.7 (C-6) |
| **P-3** | The table gets an **object read** column: the `RUNNING_ISSUES` heading line (by heading text where the number is reused: `660`, `662`, `739`, and row 1f's list), the plan row or catalogue line for the five number-less rows. | §2.7 (C-2), §2.2 |
| **P-4** | **Readers.** Rows grouped by owner or area into about six groups. I read every group. One fresh challenger per group, claim-only, on every closure and every "no work" row. Each challenger hit is re-derived at the ref with a control. One `REVIEWER:` line per group. **P5 rows are bounded:** the reader produces the closing record at the ref (commit, completion report or ruling) or gives the row a full disposition. **B-REGIME-INPUTS-LIVE always gets its own challenger read**, whatever its verdict. | Q2 ruling; homing pass 2 method (scope OBJ-2); Step-2 C-1 |
| **P-5** | **Order:** the keys in no plan row and no after-live line over the stable set (`SPRINT_TO_LIVE_PLAN.md`, `PRE_LIVE_SPRINT.md`) go first — **66** at the pin, re-derived with `neither3.py` at the Step-4 ref before reading starts — then the rest by group. | §2.4; Step-2 C-3 |
| **P-6** | **Two commits.** Commit 1: `Claude Comms and Packages/Change Lists/B_PRUNE_REASON_AUDIT_TABLE.md`, then Langston at Step 4 re-derives the closures and every "no work" row. Commit 2, only after his ruling: the `RUNNING_ISSUES` heads flipped with their disposition lines, `#511` verified, `#1114` resolved. | Q2 ruling |
| **P-7** | A live item with no home in agreed work becomes **one** PM message proposing it for Kyle's list; the message id goes in the table and the entry. No new plan row. | scope OBJ-3; CLAUDE.md §9.4 (Kyle 2026-10-19) |
| **P-8** | `#1114`'s resolution carries the rule in both forms: the negative (a status word is never a prune reason) and the positive (the C-6 reading rule). Row 1c's plan cell gains the scripts' header note and the SIM entry for `scripts/inventory/` (disposition 2), in commit 2; if row 1c has closed, both fold into commit 2 here. | §2.5 (C-4), Q1 ruling |
| **P-9** | One marker line under the draft's UNCONFIRMED heading (`PRE_LIVE_INVENTORY_DRAFT.md:788`) naming the table and its ref. No other line of the draft changes. | scope OBJ-5 |
| **P-10** | `#511`'s entry: rider (b) verified with §2.6's citations and its home `B-ALERT-LIFECYCLE`. | §2.6 |
| **P-11** | Flags: P5 ruled at Step 2 (all 39, bounded read); B-REGIME-INPUTS-LIVE read as live, mandatory challenger; row 152's stale cell fixed in a separate owner commit; `#690` read as a row. | §2.10, §2.8 |
| **P-12** | Step 10 ledger per `non_architecture`: scope, pre-audit, completion report, `BATCH_CATALOG`, `PHASE_HISTORY`, plan row 1a REQUIRED; `RUNNING_ISSUES` touched (heads, `#511`, `#1114`); SIM **judged — rides row 1c**; System Manual N/A (no coverage, §1). **Also REQUIRED (Step-2 C-2):** shared `MEMORY.md` + `MEMORY_CC_A.md`; Langston's `MEMORY.md` (`/home/langston/MEMORY.md`, via `langston-memory-write`); my session task list as a completion-report ledger row (`workflow-10-governance`; `config.mjs:178-185`, `:132`). | scope OBJ-7; §2.5; Step-2 C-2 |

**Size.** 133 rows. The reader pass is the cost; the challengers are limited to closures and no-work rows. Row 1a gives way to row 152's deploy (§2.8) and resumes at the next unread row.

---

## 5. PLAIN-LANGUAGE SUMMARY

**What the audit turned up.** The list of items that were dropped as "done" only because a word like "resolved" sat somewhere in their write-up is bigger than the scope said: 133 items once every way an item can land on it is counted, not 74. The earlier "47 to do first" could not be reproduced from any two lists, so it is replaced by a count that can be: 66 items that sit in no plan anywhere go first. The tool that made the original drops was rebuilt and shown to reproduce its old output exactly, so its counts can be trusted. One alerting gap tied to this list is confirmed still present and already has a home in a later batch.

**The plan.** Read all 133 items one by one under a fixed reading rule, with a second reader checking every "this is finished" call. Langston reviews the results table before any issue's status is changed. Anything live with no home goes to Kyle as one proposal message, and the rule "a word alone never drops an item" is written down.

---

## APPENDIX A — THE 133-KEY POPULATION

Columns: key · issue number(s) · the predicate(s) its membership rests on (§2.2) · the r8 table line(s) behind it · its `decisions.json` decision at the pin (`/verify` = carries the verify flag). Produced by `appx.py` after `popq3.py` (README steps 5-7); `P5` in the predicate column is the full P5 key list (39). P2 is counted after the join: `decisions.json` holds 8 UNCONFIRMED decisions, three of them alias forms (`#555`, `#341`, `#617`) of the items B-RANKING-COMPONENT-CAPTURE, B-GOV-5 and B-TRADE-RECORD-RETENTION.

| # | key | issue(s) | predicate(s) | r8 table line(s) | decision at pin |
|---|---|---|---|---|---|
| 1 | `#170` | #170 | P1 | :844 | — |
| 2 | `#174` | #174 | P1 | :845 | — |
| 3 | `#200` | #200 | P1 | :846 | — |
| 4 | `#225` | #225 | P1 | :849 | — |
| 5 | `#236` | #236 | P5 | — | PRUNE |
| 6 | `#295` | #295 | P5 | — | PRUNE |
| 7 | `#299` | #299 | P1 | :850 | — |
| 8 | `#300` | #300 | P5 | — | PRUNE |
| 9 | `#325` | #325 | P5 | — | PRUNE |
| 10 | `#326` | #326 | P1 | :851 | — |
| 11 | `#327` | #327 | P1 | :852 | — |
| 12 | `#397` | #397 | P1 | :854 | — |
| 13 | `#422` | #422 | P1 | :830 | — |
| 14 | `#444` | #444 | P1 | :829 | — |
| 15 | `#445` | #445 | P1 | :825 | — |
| 16 | `#462` | #462 | P5 | — | PRUNE |
| 17 | `#498` | #498 | P1 | :822 | — |
| 18 | `#500` | #500 | P1 | :823 | — |
| 19 | `#503` | #503 | P5 | — | PRUNE |
| 20 | `#509` | #509 | P1 | :820 | — |
| 21 | `#511` | #511 | P2 · P3 | :821 | UNCONFIRMED/verify |
| 22 | `#512` | #512 | P5 | — | PRUNE |
| 23 | `#514` | #514 | P1 | :819 | — |
| 24 | `#516` | #516 | P5 | — | PRUNE |
| 25 | `#520` | #520 | P5 | — | PRUNE |
| 26 | `#522` | #522 | P3 | — | HELPFUL/verify |
| 27 | `#523` | #523 | P1 | :818 | — |
| 28 | `#524` | #524 | P1 | :817 | — |
| 29 | `#531` | #531 | P1 | :811 | — |
| 30 | `#536` | #536 | P1 | :816 | — |
| 31 | `#541` | #541 | P2 · P3 | :814 | UNCONFIRMED/verify |
| 32 | `#543` | #543 | P5 | — | PRUNE |
| 33 | `#550` | #550 | P1 | :813 | — |
| 34 | `#553` | #553 | P1 | :807 | — |
| 35 | `#562` | #562 | P5 | — | PRUNE |
| 36 | `#574` | #574 | P3 | — | HELPFUL/verify |
| 37 | `#576` | #576 | P1 | :805 | — |
| 38 | `#580` | #580 | P5 | — | PRUNE |
| 39 | `#582` | #582 | P1 | :804 | — |
| 40 | `#595` | #595 | P5 | — | PRUNE |
| 41 | `#599` | #599 | P5 | — | PRUNE |
| 42 | `#624` | #624 | P1 | :848 | — |
| 43 | `#632` | #632 | P6 | :843 | MUST |
| 44 | `#633` | #633 | P6 | :842 | MERGE:P19-B6.10 |
| 45 | `#634` | #634 | P6 | :841 | MUST |
| 46 | `#635` | #635 | P1 | :838 | — |
| 47 | `#639` | #639 | P1 | :855 | — |
| 48 | `#640` | #640 | P1 | :856 | — |
| 49 | `#644` | #644 | P3 · P6 | :840 | AFTER/verify |
| 50 | `#652` | #652 | P1 | :858 | — |
| 51 | `#653` | #653 | P1 | :859 | — |
| 52 | `#654` | #654 | P1 | :860 | — |
| 53 | `#659` | #659 | P1 | :839 | — |
| 54 | `#660` | #660 | P6 | :861 | AFTER |
| 55 | `#662` | #662 | P1 | :862 :881 | — |
| 56 | `#687` | #687 | P6 | :866 | AFTER |
| 57 | `#690` | #690 | P4 | — | — |
| 58 | `#696` | #696 | P1 | :865 | — |
| 59 | `#703` | #703 | P1 | :864 | — |
| 60 | `#705` | #705 | P1 | :863 | — |
| 61 | `#754` | #754 | P1 | :868 | — |
| 62 | `#756` | #756 | P5 | — | PRUNE |
| 63 | `#762` | #762 | P1 | :867 | — |
| 64 | `#945` | #945 | P1 | :873 | — |
| 65 | `#952` | #952 | P3 · P5 | — | PRUNE/verify |
| 66 | `#955` | #955 | P1 | :836 | — |
| 67 | `#957` | #957 | P6 | :835 | MERGE:B-DECIDED-INTENT-INDEX |
| 68 | `#962` | #962 | P5 · P6 | :834 | PRUNE |
| 69 | `#972` | #972 | P3 | — | HELPFUL/verify |
| 70 | `#979` | #979 | P1 | :832 | — |
| 71 | `#994` | #994 | P3 | — | MERGE:B-XSTOCK-SESSION-FRESHNESS/verify |
| 72 | `#997` | #997 | P5 | — | PRUNE |
| 73 | `#1021` | #1021 | P5 | — | PRUNE |
| 74 | `#1047` | #1047 | P1 | :877 | — |
| 75 | `#1051` | #1051 | P5 | — | PRUNE |
| 76 | `#1057` | #1057 | P6 | :876 | MERGE:B-LANGSTON-RECONCILE-VERB |
| 77 | `#1065` | #1065 | P1 | :878 | — |
| 78 | `#1075` | #1075 | P6 | :879 | MERGE:B-SYMBOL-CLASS-IDENTITY |
| 79 | `B-ALERT-ACTOR-ALLOWLIST` | #987 | P5 | — | PRUNE |
| 80 | `B-AMR-DOCTRINE-COMMENT-CORRECT` | #600 | P1 | :803 | — |
| 81 | `B-AMR-EVGAP-DROP-VISIBILITY` | #604 | P1 | :800 | — |
| 82 | `B-ATR-TRAILING-DECISION` | #556 | P1 | :812 | — |
| 83 | `B-BTC-HISTORY-SYMBOL-FIX` | #909 | P1 | :872 | — |
| 84 | `B-BURN-THRESHOLD-BASIS` | #932 | P6 | :875 | AFTER |
| 85 | `B-CALIBRATION-QUALITY-WEIGHT` | #591 | P1 | :802 | — |
| 86 | `B-CANONICAL-BRIDGE-CHURN` | — | P5 | — | PRUNE |
| 87 | `B-CLAUDEMD-PLACEMENT` | #564 | P1 | :809 | — |
| 88 | `B-CLAUDEMD-SLIM` | #749, #750 | P5 | — | PRUNE |
| 89 | `B-COMMS-RESTART-DURABILITY` | #565 | P1 | :808 | — |
| 90 | `B-DEPLOY-LOCK` | #649 | P5 | — | PRUNE |
| 91 | `B-EXIT-PROVENANCE` | #913 | P5 | — | PRUNE |
| 92 | `B-FEED-WS-SUBERR` | #396 | P5 | — | PRUNE |
| 93 | `B-FILTER-DIAG-STANDARDIZE` | #662 | P4 | — | — |
| 94 | `B-GOV-5` | #341 | P2 · P3 | :831 | UNCONFIRMED/verify |
| 95 | `B-GOV-CLASS-PARSE` | #947 | P1 | :837 | — |
| 96 | `B-GOV-CLASSOVERRIDE-WIRE` | #464 | P1 | :826 | — |
| 97 | `B-GOV-HEARTBEAT-REPAIR` | #637 | P5 | — | PRUNE |
| 98 | `B-GOV-INTEGRITY-1` | #448 | P1 | :828 | — |
| 99 | `B-GOV-ORPHAN-CLASS` | #352, #497 | P1 | :824 | — |
| 100 | `B-IMPLEMENTATION-SHORTFALL` | #603 | P6 | :801 | HELPFUL |
| 101 | `B-LATCH-DOC-DIVERGENCE` | #641 | P1 | :857 | — |
| 102 | `B-LIQUIDITY-UNIT-AUDIT` | #906, #907, #908 | P1 | :871 | — |
| 103 | `B-MAKER-PFILL-CALIBRATION` | #738 | P1 | :870 | — |
| 104 | `B-MIN-STOP-DISTANCE` | — | P5 | — | PRUNE |
| 105 | `B-OFFHOURS-BEHAVIOUR` | #569 | P3 · P5 | — | PRUNE/verify |
| 106 | `B-OPS-PM2-LOG` | #499 | P3 · P5 | — | PRUNE/verify |
| 107 | `B-PAPER-LEGACY-TABLE-REWIRE` | #573 | P1 | :806 | — |
| 108 | `B-PROMOTION-RACE-FIX` | #508 | P5 | — | PRUNE |
| 109 | `B-QUEUE-DEBT` | #482 | P1 | :827 | — |
| 110 | `B-RANKING-COMPONENT-CAPTURE` | #555 | P2 · P3 | :810 | UNCONFIRMED/verify |
| 111 | `B-REGIME-INPUTS-LIVE` | #546 | P5 | — | PRUNE |
| 112 | `B-REPO-RELOCATE` | #567 | P3 · P5 | — | PRUNE/verify |
| 113 | `B-RULES` | #739 | P1 | :869 | — |
| 114 | `B-STORAGE-CAP-RUNWAY` | #660 | P1 | :861 | — |
| 115 | `B-TASK-LIST-SLOT` | — | P5 | — | PRUNE |
| 116 | `B-TOKEN-WATCH` | #973, #989 | P1 | :833 | — |
| 117 | `B-TRADE-RECORD-RETENTION` | #617 | P2 · P3 | :847 | UNCONFIRMED/verify |
| 118 | `B-TRENDSTRENGTH-SOURCE` | #538 | P1 | :815 | — |
| 119 | `B-TSC-GUARD-NONCODE-EXEMPT` | #1025 | P1 | :794 | — |
| 120 | `B-UNIVERSE-BOUNDARY-FIAT` | #938 | P6 | :874 | MERGE:B-NONFIAT-QUOTE-DENOMINATION |
| 121 | `B-VTS-FRICTIONCOST-NAN` | #607 | P1 | :799 | — |
| 122 | `B-VTS-SETNULLREASON` | #395 | P1 | :853 | — |
| 123 | `B-WAKE-LEAD-NAME` | — | P4 | :880 | PRUNE |
| 124 | `B-WAKE-QUIET` | — | P5 | — | PRUNE |
| 125 | `P19-B6.7` | #301 | P5 | — | PRUNE |
| 126 | `P19-B6.8` | #302 | P5 | — | PRUNE |
| 127 | `P19-B6.9` | #398 | P5 | — | PRUNE |
| 128 | `rm:16.1` | — | P1 | :796 | — |
| 129 | `rm:19.0.B` | — | P1 | :795 | — |
| 130 | `rm:21.4.2` | — | P1 | :797 | — |
| 131 | `rm:21.5.1` | — | P1 | :798 | — |
| 132 | `row:1` | #739 | P6 | :869 | AFTER |
| 133 | `row:3n.x` | — | P5 | — | PRUNE |

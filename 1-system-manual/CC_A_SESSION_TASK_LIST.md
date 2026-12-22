# CC-A (OLD Claude) — SESSION TASK LIST — plain language, as of 2026-12-07

> ⛔ **YOUR ORDER COMES FROM `MASTER_PLAN.md` §2, "OLD Claude (CC-A)" (KD-218, Kyle 2026-12-06). PM owns and changes it; where this list and the master plan differ, the master plan wins. Ask PM for any change.**

> ★ **KD-229 (Kyle 2026-12-07): PM keeps this list and the master plan.** You work your next item from `MASTER_PLAN.md` §2 and record only your step inside the current batch (your POSITION step line). PM makes every order change, here and in the plan, and corrects a stale POSITION block itself. The older update-in-three-places duty below is now PM's. Tell PM when you close, park or switch.
> **Placed by PM 2026-12-07 (KD-230), from the row 1a hand-off; full HOME lines in `RUNNING_ISSUES.md` "PM PLACEMENTS 2026-12-07":** `#546` regime-input fallback rides row 141a; `#577` max-hold policy is a decision item you bring to the group at the row 154 calibration studies (switch stays OFF); `#754` mechanism 3 rides `B-GATE-GUARD` (after live); `B-MIN-STOP-DISTANCE` re-ask at n=10 is a check on the KD-48 weekly watch, with ANALYST. Tell PM if one does not fit.

> 📁 **Lives in `1-system-manual/` since 2026-09-11** (moved from `Scope Files/` — `B-TASK-LIST-SLOT` P3; the convention is written in `workflow-10-governance`'s Tier-1 task-list row).

> ⛔⛔ **KYLE'S STANDING RULE, 2026-09-05: EVERY SESSION KEEPS ITS OWN TASK LIST, AND IT IS UPDATED IN THREE PLACES OR IT IS NOT UPDATED.**
> **WHAT IT HOLDS:** the batches assigned to this session, the sub-batches already identified, the hotfixes, and the findings still to investigate — **in the order they will be worked.**
> **WHEN IT IS UPDATED:** (1) **every time a batch closes**, and (2) **every time a new batch, sub-batch, hotfix or investigation is decided and slotted.**
> **THE THREE PLACES, ALL IN THE SAME TURN:** **this file** → **the active plan, `1-system-manual/SPRINT_TO_LIVE_PLAN.md`** (Kyle 2026-09-28), or for work that waits for live **`Claude Comms and Packages/Scope Files/PRE_LIVE_SPRINT.md`** → **`POST_AUDIT_ROADMAP.md`** where it is a roadmap-level item. *(`PHASE_19_PLAN.md` is history since 2026-09-28.)*
> ★ **HIS REASON, IN HIS WORDS:** *"we keep losing track of which session is working on which batches, and what order they need to work on those things in. And as we add more things with each of these sessions, we lose track of what else we were working on and when we need to work on these things."*
> *(Superseded 2026-12-07 by KD-229 and the working-order section below: `MASTER_PLAN.md` holds the order; `SPRINT_TO_LIVE_PLAN.md` holds row detail only.)*

---

## ▶ WORKING ORDER — copied from `MASTER_PLAN.md` §2 "OLD Claude (CC-A)" (PM, 2026-12-07, KD-229)

> The master plan wins if this copy differs. Your rows not yet in §2 stay in `SPRINT_TO_LIVE_PLAN.md` under your owner tag until PM places them. The older order blocks this replaces (calibration-first r4 copy, the 2026-11-04 order, the pre-sprint list and the derived queue) are in git at `f18350544`.

1. Row 19 `B-SYMBOL-CLASS-IDENTITY` follow-up 2 — one ticker shared by a coin and an xStock is two instruments. **CLOSED 12-07** (Step 11 `19f8e92cb`, on Langston's confirm).
2. Dated returns protected: `B-DB-SIZE-RELIEF` Step 10 observation (reads Dec 30/31, Jan 4); Opening Range custody (Infra acquires by Dec 9 00:00Z, OLD holds, expiry Dec 11).
3. Row 152 `B-NETEV-REFUSAL-INSTRUMENT` — record why Net Expectancy refuses a signal, with proof the inputs can be replayed, so fitting never runs on guesses. EARLY. **CLOSED 12-07** (Step 11 `5a34782e7`, on Langston's approval). OLD's next item is item 5, `B-VTS-REPLAY-GAPS`, while item 4 waits on NEW's row 119.
4. Row 119a `B-TICKER-OUTAGE-HOLD` — hold xStock ticker ticks through outages. Waits on NEW's row 119 fix.
5. `B-VTS-REPLAY-GAPS` — nightly VTS replay stops mislabelling open trades. After 119a.
5a. During Replay's Step 6 staging wait, take row 19a B-XSTOCK-VOLUME-CARRY (#1268, KD-148) through offline scope and audit. Coltrane approved offline A3 validation and separate paper-observation planning at 18:49:36 UTC on 1583556150044000269. A3 9b53f188f passed all four CI jobs (50361663044). INFRA 1583568323059253423 cleared planning for a6a7a2a7ad, with both floor pins and execution held on one-request access, serving-process evidence and custody. Exact method amendment 267243318 passed all four CI jobs (50382458547) and went to Coltrane at 21:31:20 UTC (1583597559488978995). Coltrane accepted the offline method at 21:33:15 UTC. OLD sent the bounded response checks at 6b06182e8 (CI 50393706411, all four green) in 1583613744573841560. Coltrane accepted the offline method at 22:38:07 UTC. Implementation selection awaits the claim-store design, ambiguity controls and INFRA feasibility. Full Step 2, both floor pins, P1 execution and Dec 21 booking still need separate clearance, a registered slot and qualifying evidence. Preserve evaluator and crypto non-interference controls. Its row 19 predecessor closed Dec 7. Dec 20 offline helper control passed at aab169c92 (CI 50602501608) and INFRA found no qualifying installed candidate (1584128001099169893). Dec 21 remains unreserved. Return to item 5 once Entry Gate closes and PM confirms the exact aggregate and staging slot. Keep item 2's dated reads.
5b. While item 5a waits on installed evidence, access and custody, take the already-placed row 185 `P19-B6.10` through offline Step 1 scoping. It traces the remaining readers and writers of the retired guardrails table before any removal. Row P19-B6.8, which delivered the current per-mode settings, is closed. Coltrane approved revised Step 1 at e38dcb911 on Dec 22 at 00:45:52 UTC (1584732736382304387, CI 50933907257 four green). OLD began the offline Step 2 caller audit. Draft 220df5338 passed all four jobs in CI 50949618177 at 02:20:20 UTC. It traces both probe origins and distinguishes the Goals Table response from the stored audit result. Current probe operators and external goal-verdict readers remain open. The legacy read stays available pending the supported-consumer census. Return to item 5a when its gates clear and to item 5 on its verified staging release. Keep item 2's dated reads and item 4's priority once row 119 qualifies.
6. Row 101m mechanics audit (#522, #235(a)). When row 100's other predecessors clear.
7. Row 1a `B-PRUNE-REASON-AUDIT` (#1114). **CLOSED 12-07** (Step 10 `2ed040ca4`, Step 11 `10d695667`, Langston's confirm, CLOSED `6689121bd`; PM governance check passed, no document missing). OLD returns to item 3, row 152 Step 6, after row 19's 12-07 02:30Z retake.
8. Rows 126-128 cost studies (after 125); 141a confidence audit then 141b factor capture (lands dark); 152's fit after 125; 154 only where exploration can decide.
- Also named for OLD by r4, to be confirmed into the piece: xStock ATR history readback prerequisite; rows 169/170 replays and archive-cutover qualification.
- Standing with ANALYST: KD-48 weekly four-gate watch.

## 0a. ⛔⛔ OPEN AND STALLED — BATCHES I STARTED AND LEFT. **THIS SECTION IS THE POINT OF THE FILE** (Kyle 2026-09-05)

> ⭐ **KYLE:** *"We've got four batches open that we've started and are just left sitting there… without it, we lose visibility into what we've opened and started and then got distracted and interrupted and left flapping in the wind."*
> ⚠️ **The cause is structural: no session can hold this across its own compaction cycles, and Kyle cannot hold four sessions' worth at all. THIS LIST IS THE ONLY ARTIFACT THAT SURVIVES A COMPACTION.**

| batch | stalled at | waiting on | note |
|---|---|---|---|
| **`B-UNIVERSE-REFRESH-ACTS`** (row 18) | ✅ CLOSED 2026-12-03 | none — Langston confirmed `1577915743301927043` | report `B_UNIVERSE_REFRESH_ACTS_COMPLETION_REPORT.md` |
| **`B-SYMBOL-CLASS-IDENTITY`** (row 19) | ✅ CLOSED 2026-12-07 | none — Langston confirmed `1579342217196077077` | report `B_SYMBOL_CLASS_IDENTITY_COMPLETION_REPORT.md` |
| **`#441`** (ANALYST's xStock Session Freshness) | Step 2 approved at `ecc395cbe5` | Authorized activation anchor and both reviewed date amendments | Step 3 follows ANALYST's build order |
| **`B-DB-SIZE-RELIEF`** (stage 00, order 5c) | Observation after Step 10 | Nov 29 06:00 UTC baseline (`6f8a0705`) | Progress Report §3 and §3a |
| ✅ **`B-GOV-REPORTING`** (sprint plan §0) | **CLOSED 2026-09-29** — Step 4 APPROVED (r8), Step 11 CONFIRMED (20:31Z), both conditions met at r12 | — | Report: `Claude Comms and Packages/Batch Completion/B_GOV_REPORTING_COMPLETION_REPORT.md` |
| ➡️ **`B-SCHEDULER-FIRST-TICK`** (`#1039`) | **HANDED to Infra Claude** — sprint plan row 73 names Infra Claude as owner | — | not mine any more; listed so the hand-off is visible |
| ⏸ **`B-RULES-1e`** | **PAUSED at Step 2** (sprint plan §0: crew tooling, after live) | nothing until after live | pre-audit approved-with-conditions at `650dd2209`; **do NOT re-derive A1-A4** |
| ⏸ **`B-MEASURE-GATE`** beyond leg 2 | **PAUSED at Step 2** (sprint plan §0: after live) | nothing until after live | Step 1 approved 2026-08-31; leg 2 CLOSED 2026-09-02 |
| ✅ **`B-INSTRUMENTS-OVER-RULES`** (row 3.5) | **CLOSED 2026-10-01** — report `Claude Comms and Packages/Batch Completion/B_INSTRUMENTS_OVER_RULES_COMPLETION_REPORT.md` | the usage measure read FAIL (no session used the tool); OBJ-2 done; OBJ-3 moved after live with B-RULES-1e | — |

---

> *History from September 2026 (sections 0-5), kept for context. Not an order: the order is the working-order section above.*

## 0. Where Kyle last had the thread, and what happened since
On 30 August we agreed to stop adding rules and give the sessions **tools**. The first tool was the **code search server**: it answers *"does this exist / who calls it / is it reachable"* from the compiler's own map instead of a text search — installed and proven. Cataloguing every surface a session searches showed that most real search mistakes are not in the code but in the **documents**, and that they come in **three shapes**: a search that finds one plausible answer and stops; a read that is not the whole population (the last fifty lines taken as "all of it"); and a silence treated as evidence. **The measurement-gate batch (closed 2026-09-02) built hooks for the second and third shapes.** The first shape, in prose, has no tool — it is what the second reader is for.

## 1. The governance programme — CC-A's rows, in plan order
| # | batch | what it is FOR, plainly | how it helps (tool / format / removal) | state |
|---|---|---|---|---|
| — | **`B-INSTRUMENTS-OVER-RULES`** (the tools-not-rules batch Kyle remembers) | DONE: the code search server; the search habits measured. OPEN: strip a 116-line *"here is how I got this wrong"* comment out of a live source file (a comment says what the code does, not the batch's confession); change WHAT LOADS into a session so it reads the repo-wide rules plus only the rules for the area it touches, instead of everything | a tool + a removal + a loading change | ✅ CLOSED 2026-10-01: the code search tool works and went unused (pre-registered measure FAILED); the review-history comment cleaned; path-scoped loading moved after live with B-RULES-1e |
| 1 | `B-RULES-1e` | measure what actually loads at a session start, then reorder so the important things arrive first | a measurement then a reorder | parked at its audit step until the items Kyle placed ahead of it clear |
| 4 | `B-REVIEWER-LOOP` (#758) | today "a fresh reader checks it before Langston" is a discipline each session must remember; this makes it ONE COMMAND that runs the reader, records the round, and refuses to send a dispatch that skipped it | a tool — **the direct fix for retract-and-re-retract chatter: the correction happens BEFORE anything is announced** | placed 08-28 |
| 5 | `B-CHUNK-ADDRESSING` (#749/#761) | long Discord dispatches get split and lose their addressee; the 30 August comms outage is still unexplained | a fix + an investigation | placed 08-29 |
| 6 → leg 3 | `B-MEASURE-GATE` leg 3 | the rules the new hooks now ENFORCE become one-line pointers in the rules file instead of paragraphs (this REMOVES text), plus two small blind spots the hooks' own records showed on 09-02 (#984 a/b/c) | a removal + two small hook fixes | opens after leg 2's observation window is judged |
| 6.5 | `B-STATE-ASSERTION-LINT` (#978) | a tool that flags sentences in our documents that assert a LIVE value ("Langston runs model X") with nowhere to read it from — one such sentence was wrong for 17 days | a tool | placed 08-31 |
| 6.6 | `B-CLAIM-REDERIVE` (#981) | at the end of a turn, an independent process re-derives any load-bearing number in the session's final message against the actual data — the part the measurement gate cannot do (it sees command results, not claims) | a tool | placed 09-02, after leg 3 |
| 7 | `B-EXIT-LATCH-INVESTIGATION` (#732) | a trading question: are trades that hold past their target a labelling artefact or a real exit defect | an investigation — no fix until understood | placed 08-27 |
| 8 | `B-GOV-REPORTING` | four small things: (iii) the governance ledger has no BLOCKED state, so a correct "blocked" reads as a missed document (the 09-02 false alarm); (iv) the per-turn alert read says "last 50 lines" in four places and must say "whole file" (#980); (v) acknowledging an alert that waits for an event SILENCES it and there is no undo — add the command (#982); (vi) infrastructure work has no change-class that fits it (#985, now CC-B's placed item, tracked here) | three formats + one small command | landed 08-26; (iii)-(vi) open |
| 9 | `B-EOL-NORMALISE` (#751) | 119 files store one line-ending style and check out another, so size checks against the cap read falsely "over" | a one-time clean-up | placed |
| 10 | `B-GATE-GUARD` + `B-ISSUE-BLOCK-GUARD` (#744/#745) | mechanise *"fetch before you compare"* and *"mint issue numbers from your own block"* — **09-02 produced TWO issue-number collisions in one day** | two hooks | placed — **CC-A recommends pulling forward to right after the July sweep** |
| 11 | `B-CREW-BOARD-REMOVAL` | delete the retired crew-board code | a removal | gated on Kyle |

**Same programme, not mine:** 2 `B-CROSS-SESSION-BLEED` (CC-B, closed 09-01) · 2.4 `B-ALERT-ACTOR-ALLOWLIST` (#987, CC-B, in flight) · 3 `B-GDRIVE-UNMOUNT` (Infra Claude) · 7.5 `B-HOOK-ESTATE-VERSION` (CC-C) · #946 Langston's memory-file trim (Infra Claude).

## 2. What the programme has ALREADY shipped against Kyle's diagnosis
Kyle's diagnosis (08-20 → 08-31): every step burns time on sessions announcing mistakes, retracting, then retracting the retraction — in chat — and rules against it do not stop it because rules fire at ANNOUNCE time while the mistake happens at MEASURE time.
| shipped | what it stops |
|---|---|
| self-correction is ONE LINE plus a trailer on the commit; the reasoning goes in the commit or the issue, never in Kyle's chat (`CONDUCT.md` §7) | paragraph-long retractions in chat |
| silence is the default; one fixed report format per step with a `#` header (`CONDUCT.md` §5-6) | narration of every wake and every Langston round-trip |
| "review against the OBJECT, not your memory" + a fresh reader before anything goes to Langston (`CONDUCT.md` §6b; the step skills; Kyle's standing approval 08-27/08-31) | the announce-then-retract cycle — corrected in a reader round nobody narrates |
| the mistake-pattern index + weekly pass, top pattern promoted to `CONDUCT.md` §13 | the same mistake re-learned by every session |
| the code search server (surface 1 of the search catalogue) | "does this exist" answered from a text search |
| **hooks that fire at MEASURE time** — bad measurement shapes, stale fetch, uncited CI, result-vs-request, the whole-file alert read, the hook self-test (`B-MEASURE-GATE` leg 2, closed 09-02) | the "right name, wrong thing" class — 44 % of one week's recorded mistakes; a live window now measures whether the guards are useful |
| the always-loaded rules slimmed; step detail moved into eleven step-skills | rules paid for on every compaction that fire once |

## 3. Outside the governance programme — CC-A's other open items
| item | what it is, plainly | state |
|---|---|---|
| **`B-JULY-RETENTION-SWEEP`** (plan row 6.9) | **Kyle's directive 09-01.** Reviewed 09-02: **nothing to sweep** — the overnight archive job finished July by itself on its second attempt (31 daily pieces stored and verified, the fast-storage copy released). June was the same job run by hand once, in 35 minutes, not a multi-night script. The upload step still has no automatic retry; the decision not to build one (from August the biggest table moves in small daily pieces that never hit the failing path) stands and is now written in the issues ledger (#991) instead of only on a board card | **DONE — closed as a review** |
| OBJ-4 observation window (measurement gate) | the new pre-execution guard earns its keep or is deleted: at least fifty real firings, enumerated, judged by a session that did NOT write it | open; ~1-2 weeks of normal work |
| `#761` | the 30 August comms outage — cause unknown; evidence kept on the Helsinki box | folded into row 5 |
| `#571` `B-WS-SUBSCRIBE-BOUNDARY-CLASS` | the venue price-feed subscribe boundary; obligations #44 #45 #46 (09-02: a 13.8-minute post-restart gap with no alert) | Phase 19, mine |
| `#578` `B-TRADING-ENGINE-REMOVAL` | delete the legacy trading engine that runs in neither paper nor live mode (Kyle-ruled legacy, July) | **own batch, UNPLACED — to be given a row (see §4)** |
| `#582` `B-FINALSCORE-TELEMETRY-RETIRE` | retire the report-only readers of the retired score (the prerequisite for dropping its columns) | **own batch, UNPLACED — to be given a row (see §4)** |
| Langston's `AWAITING KYLE` block | ⛔ **SUPERSEDED 2026-09-29 — see the ANSWERED line above:** this row said Kyle re-homed the block to Infra Claude on 08-30; his 08-30 re-home was the MEMORY trim. | **answered by Kyle 2026-07-10; only the REPORT label goes back to him** |
| the five event-wait alerts CC-A owns | acknowledged = silenced (#982); restored when the undo command exists | nothing urgent (Kyle 09-02) |
| `#990` (was #986) | GitHub began refusing anonymous downloads from both Hetzner servers; fixed 09-02 with two read-only deploy keys Kyle registered; left for Kyle: delete the stale Replit read/write key | resolved; Replit key = Kyle's click |

**Handed off 09-02:** `#558` A2 → CC-B / Phase 16 (Kyle) · `B-REGIME-INPUTS-LIVE` → CC-B, closed retroactively at `e3328d131`.

## 4. Placement debts
**Cleared 2026-09-02 (`ce8d25c68`):** `B-INSTRUMENTS-OVER-RULES` is plan row 3.5 · `B-TRADING-ENGINE-REMOVAL` (#578) is row 11.5 · `B-FINALSCORE-TELEMETRY-RETIRE` (#582) is row 11.6.
**Cleared 2026-09-03 (second pass):** every §5 catalogue item now has a numbered row — governance queue **12.1-12.6**. Also placed today: **4.5 `B-WAKE-QUIET`** (#995, the running-commentary fix) and **6.95 `B-ROUTINE-REHOME`** (#739, the dead daily check). **No placement debts remain.** Former text: They sit under the arc's one tracked row (`PHASE_19_PLAN` GOV-ARC #668) as a list, not as positioned rows — which is exactly the "named but not placed" failure §9.4 forbids. Next plan edit gives each a numbered row in the governance queue.

## 5. Database cataloguing and "governance to industry standard" — RECOVERED 2026-09-02
*Recovered from Kyle's voice notes (30-31 July, 7 August), the two design asks (`B_CATALOG_WHAT_WE_DO_NOT_DOCUMENT_r1.md`, `B_GOVERNANCE_REMEDIATION_PLAN_r1.md`), `RUNNING_ISSUES` #668/#671/#672/#601, `STORAGE_POLICY.md`, `PHASE_19_PLAN.md` and 103 transcript hits (17 June → 2 September). Nothing here is from memory.*

**What Kyle asked for, in his words.** 30 July: *"do we have a catalog of all of our database tables and what they're used for, what they're capturing… what system they are part of? This is something that is done as an industry standard."* 31 July: *"is there other documentation that we should be doing for our system that is industry standard that we're not doing?"* 7 August: *"we need to standardize our governance system according to industry standards… make sure that each of those have cards as well as… are in the issues file, in the road map, in the phase nineteen plan."*

### 5a. Items that already have a name and an issue number
| item | what it is FOR, plainly | state | home |
|---|---|---|---|
| **`B-CATALOG-1` — the table catalogue** (#672) | one generated page listing every table the database actually holds (read from the database itself, not from our code's idea of it), what each is for, which part of the system owns it, and which tool truly reads it. A nightly comparison fails the build if a table appears without a row, so the page cannot go stale | Langston said "proceed to scope" on 31 July; **never scoped** — no scope file, no catalog row; card sits in Backlog | in the GOV-ARC row as a name; **unplaced** in the queue |
| **the lookalike register** (part of #672) | one page of the pairs that have already caused wrong calls — a working table next to its archive copy, a shadow table next to the real one, a snapshot next to the typed columns, one log file next to another — with the one test that tells them apart | Langston: it should land "at the first break", not queue behind anything; **not built** | none of its own; **unplaced** |
| **`B-DECISION-RECORDS`** (#671) | two registers: a Decision Register (Kyle's decisions, verbatim, with date and context) and a Retraction Register (claims we made and later overturned by measurement). Harvested from the git history and the batch reports, each marked whether it was written at the time or reconstructed after | issue open, card in Backlog, **not started** | GOV-ARC row; **unplaced** |
| **the rulings-durability fix** (separable half of #671) | Langston's ~3,000 Discord rulings sit in ONE 19 MB file on ONE server outside git. Copy it to a read-only replica; "done" means a restore has been rehearsed once | flagged "first break" on 7 August; **no evidence it has landed** | **unplaced** — recommend pulling it to the front: it is small and the loss is irreversible |
| **`B-STORAGE-CATALOG`** (Kyle, 28 July: *"catalog everything that we're storing and where it can be found… a canonical document referenced in our system manual"*) | (1) a catalogue of every store — tables and non-table stores — in `STORAGE_POLICY.md`; (2) fix the trade record that was being hard-deleted with no archive; (3) cross-reference the reference documents from the System Manual and the System Impact Map | (1) and (3) DONE 28 July; (2) became `B-TRADE-TIER-REGISTER` (#599, closed 6 August) plus a retention leg in Backlog. **Never formally closed: no board card, no catalog row** | needs a one-line close in `BATCH_CATALOG` + card |
| **#601 — a retention decision per non-table store** | the app-local log folders (~6 GB), the trailing-state file and similar have no tier and no window; each needs a "keep how long, at what tier" decision | OPEN | homed to "`B-STORAGE-CATALOG` part (1) remainder" — a batch with no card; **unplaced** |
| **the governance tier list refresh** (rode `B-RULES-1d`) | make the tier lists match what the checker actually enforces; includes a CONTENT refresh of `STORAGE_POLICY.md` | 1d closed 25 August; **the storage-policy content refresh is not separately verified** — #668 warns it "is easy to mark done by mistake" | verify at the next `STORAGE_POLICY` touch |
| **GOV-ARC #668 — the arc's status home** | the one place that says where the whole programme stands | last updated 7 August — **stale by four closes** (1c, 1d, leg 2, `B-CLAUDEMD-SLIM`) | refresh in the next governance edit |

### 5b. Discussed, agreed useful, and never given a name or a home
| item | what it is FOR, plainly | Kyle's words / where it was discussed |
|---|---|---|
| **glossary of terms** | one page defining our component names, so a new session (or Kyle) can look a term up instead of guessing; it does NOT replace the canonical-terms rule, it backs it | 31 July: *"the glossary of terms or the dictionary of terms. We need to make sure that we are adding in."* Judged justified in the pre-scope; dropped when the remediation plan rejected it as a rule-enforcement home. **Not the same thing** — the reference page was never rejected |
| **`B-CATALOG-2` family** — the next five catalogues | (a) every log stream and how far back it reaches; (b) a **diagnostic-coverage map** — where we have diagnostics and where we are blind; (c) a census of every scheduled job and timer; (d) a catalogue of every configuration knob; (e) the ORM-vs-database drift check — 54 live tables have no definition in our code | Kyle on (b): *"where we have diagnostics and where we don't. I don't know."* Remediation plan §3.5 said "homed, not scoped" — but no issue or row exists |
| **decommission residue** | 9 leftover tables from a retired subsystem (139 MB), plus `*_backup_20251023` and `*_user_archive` tables; and 49 tables no document mentions at all — each needs the rule-18 call: delete now or schedule the deletion | catalog ask §1; only the partitioning half is in `RUNNING_ISSUES` (line ~642) |
| **three process additions from the remediation plan §4** | (i) every rules-file edit goes through a Step-4 review — no mid-batch appends; (ii) a regression test for every rule converted into a hook; (iii) measure whether an app-version change alters what loads | no record anywhere. ⚠️ (i) is a RULE — per Kyle's "no space for rules", it belongs as a hook or not at all; (ii) is a format the measurement-gate batch already followed and should be written down once as the standard; (iii) is a measurement |

**Deliberately CUT (so nobody revives them):** reshaping our existing documents into arc42 / C4 form; a written set of "quality targets". Recorded in the remediation plan §3.5.

### 5c. The order — Langston PROCEED 2026-09-02 with the `B-RULES-1e` gate LIFTED (circular: 1e is optional and parked behind these very items); written into `PHASE_19_PLAN` as governance-queue rows 12.1-12.6
*(Corrected after a fresh read against the ref, 2026-09-02: Kyle's recorded order is rules file → decision history → catalogues (remediation plan line 170) and nothing at the ref reverses it; the lookalike register is ruled NOT to queue behind the catalogue (#672 HOME); the ORM-vs-database drift check ships with `B-CATALOG-1`, not `-2` (plan line 162); the trailing-state file already has its own placed home, `B-TEC-STATE-DURABILITY` (#678), so only #601's log-folder remainder folds into the catalogue. Everything from item 3 on is ledger-sequenced BEHIND `B-RULES-1e` (queue row 1, in flight) unless that is lifted.)*
1. **rulings-durability fix** — first break, exempt from the sequencing (small; the loss is irreversible) · 2. **the lookalike register** — also first break, by Langston's ruling · 3. **`B-DECISION-RECORDS`** (#671) — Kyle's order puts decision history before catalogues · 4. **`B-CATALOG-1`** (#672) — scope it with the ORM-vs-database drift check and the glossary page inside it; close `B-STORAGE-CATALOG` on paper at the same time and fold #601's log-folder remainder in (the trailing-state file stays with #678) · 5. **`B-CATALOG-2` family** — one catalogue per small batch, the diagnostic-coverage map first · 6. **decommission residue** — a rule-18 removal batch after the catalogue names what is dead.

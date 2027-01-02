# B-ISSUE-ID-COLLISION — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Row 1f · #1121 · CC-A · 2027-01-02 · Offline Step 2 draft.**
**Approved scope:** `debcb138934aba4e28d2f4049e1158b15dcbef13`, exact CI `53224199707` seven green, Coltrane 00:47:59 UTC in reply to `1588718373334679744`. His rider covers the row 1f Item cell. **Audit pin:** `6867de98e2dae1d6880ccca8b2a31fa32ea0d4a4`. PM cleared offline audit and plan in item 2b at `939bdb621` (08:44 UTC plan record). Step 1 is approved on its review ref. Shared placement follows its own coordinated CI gate.

## Previously stated vs now

- **PREVIOUSLY STATED:** nine confirmed collisions and three leads. **NOW:** eleven confirmed distinct-issue pairs in the same 68-key screening population. #410 and #433 are distinct on their filings and W40/W41 records (A2). #906 remains held on historical identity and attribution. **REASON:** all-status screen followed by repository history and final disposition reads.
- **PREVIOUSLY STATED:** 1,105 per-number line hits for the original nine at `ab2af3db`. **NOW:** 1,112 for those nine and 1,284 for the expanded twelve-number worklist at this pin (A3). **REASON:** whole tracked tree repinned and additions counted. A shared line can carry several issue numbers. Treat these hits as evidence to attribute before any edit.
- The parser's 956 recognized heads across 838 numeric keys, 68 repeated keys and eight keys with at least two OPEN heads reproduced. The nine Step 1 identities and their verification criteria remain in scope.

## Audit

### A1. Source boundary and consumers

Read System Impact Map, sections on the sprint plan, weekly census, batch grammar and pre-sprint list (around `SYSTEM_IMPACT_MAP.md:1311–1360`). The hand-maintained ledger, plan and after-live list feed the checker at the grader's Git ref. The 30-minute `governance-checker.timer` starts the service and `poller.mjs:984–1018` checks the weekly boundary before calling `runCensus`. The latter reads the source files, past handovers and reports (`census.mjs:704–741`). The CLI call at `:1026` is an offline entry point. This audit exercised parser functions directly. It made no claim about installed staging state.

`census.mjs:176–230` groups recognized spans and status words by numeric key. That grouped record drives placement, owner and filer precedence, dated HOME labels and handover status. A closing head can suppress an OPEN under the same key. A mixed record can retain unrelated HOME evidence. The stand-alone placement and placing-owner paths are distinct, and the same output label can conceal a different underlying source. The scheduled census emits a report/worklist. The repository's human-owned ledger and plan are the correction surfaces.

`SYSTEM_MANUAL.md:9–16,24–31` sends build governance out of the system architecture manual. The placement/identity contract belongs in the SIM and governance records. The SIM's broad “any mention” wording needs qualification if touched at close. The source distinguishes free matching in Item, Batch and several list surfaces from the named form in a §4 Note. The closed row 1b work governs batch aliases only. It stays distinct from numerical issue attribution.

**Other entry points and effects.** `census.mjs:235–283,330–354,730–758` reads owner, dated HOME and handover evidence by number. An old handover row can attach to the surviving number even when the row meant the remapped issue. The plan state checker reads the plan's batch IDs separately. `config.mjs:203` and `checker.mjs:208–213` use the ledger for batch-entry presence. The repo-only history aid (`history.mjs:79–92`), PM history search, and W41 one-off worksheet are evidence/navigation consumers. PM's `slot-check.mjs` also reads the §0a table shape. Keep headers and batch IDs stable. Systemd, application runtime, database, UI, alert mutations, code and staging are outside this audit.

**Provenance.** Step 2 re-read Q28 in the original Plan Currency Check pre-audit at :1408, the approved routing in `01c164c779`, the current #1121 entry (RI:10872), the row 1b close at `6ce005dc3` and catalogue entries at :1146 and :1942. The introducing census commit `fc2f88112d` states “Reused numbers are listed (Q28 (b)).” Its list was a reach warning. The numbering rule at `.claude/memory/MEMORY.md:89` preserves the older issue number. The available `bridge/canonical/` architecture/history files were searched for the issue ledger and weekly governance census. No contract for these later components was found there. Use the Q28 ruling and introducing Git objects for intent.

### A2. Identity screen and filing evidence

`parseLedger` yielded 186 recognized headings in the 68 repeated keys. Blame with whitespace ignored follows the October ledger rewrite past `415c290e0`. Filing or disposition objects were then checked for the distinct candidate records. The row at the top of the ledger is not evidence that it was filed first. The evidence below is for attribution. Owner consent, filing-order confirmation and any replacement number remain pending. For #648 in particular, the August RTB entry was committed before the July issue was moved under the reused key. Determine which issue keeps the key from the original filing lineage and its explicit renumber receipt, with owner agreement.

| Key | Identity and pinned evidence (RI = RUNNING_ISSUES.md) | Attribution and pending owner check |
| --- | --- | --- |
| #341 | Shadow-log nit RI:645 (`f0caaf7cd`); lowercase batch grammar RI:640 (`48a535294`, close `6ce005dc3`). | CC-A owned grammar. Confirm custody and disposition of the legacy shadow-log nit. Keep the row 1b close attached to the grammar identity. |
| #559 | Websocket boundary RI:203 (`3a7d07e7c`); tooling slow-read proof RI:220 (`0e98a0738`). RI:202 is the boundary's OBJ-2 close (`3f85a607b`), with OBJ-1 continuing as #571. | CC-A and CC-B, with ANALYST provenance for the tooling filing. These are two July 22 commits. Order must be confirmed on the filings, not ledger position or later wording `1319a56a2`. |
| #561 | Open Trades display RI:199 (`74fc6b671`); xStock exit depth question RI:201 (`060195952`). | INFRA holds plan row 97, CC-A filed the depth question. Row 97a depends on the display issue. |
| #642 | Scheduled-gate evidence RI:3320 (`bfb13694f`); alert ownership transfer RI:3349 (`e595c74b7`). | CC-A/CC-B and CC-B respectively. Same-day filing commits are 33 seconds apart by recorded author time. Confirm ordering with the owners. |
| #646 | Written alert blind spot RI:3377 (`e9ccc5ecf`); manual resolution/actor RI:2051 (`582e4aaff`). RI:2043 retracts the latter premise (`70a1c8102`). | CC-B and ANALYST. Preserve the retraction with the exact actor issue and trace its active after-live bullet before any edit. |
| #648 | July strategy reachability RI:24 and :40 (filed as #594, rerouted by `b7471a28c`); August RTB RI:1987 (`62b8bebbb`), its retraction RI:1977 (`70744c235`), and the later #1063 follow-up RI:10172. | CC-B for July strategy. Confirm August ownership and the July filing lineage with CC-B and ANALYST before assigning any new key. |
| #660 | Strategy-scoped Trade History window RI:1927 (`1b26cf3ac`); database capacity RI:3446 (`99cc5327a`), forecast redo RI:3479 (`86a1459ff`). | CC-A filed the retention question and CC-B filed the capacity forecast. ANALYST and INFRA flagged the capacity alert as unowned. Confirm both dispositions and retain distinct homes. |
| #741 | Book-exit provenance RI:4155 (`e73121110`); review timeout RI:4183 (`ce4e09c2b`). | ANALYST filed book-exit provenance and CC-A filed the review timeout. The retained inventory identifies the bare parked entry as the CC-A issue (A3a). Confirm its current disposition before any edit. |
| #921 | INFRA disk mount RI:5842 (`42abd1a5f`); pre-SQE reporting RI:5885 (`83ecde5cb`). | INFRA and ANALYST. Preserve the active after-live mount and historical reporting references with their own identities. |
| #410 | Maker haircut RI:406 (`6d4d334d2`); resting-exit mirror-route symmetry RI:425 (`d8d5fdc27`). W41 recorded both decisions separately (`9763073f7`). | Confirm the owner and filing order. Row 191 houses the resting-exit lifecycle, haircut calibration stays in Phase 25 and row 158 is route symmetry. Two placements need two attributed receipts. |
| #433 | Volume-diagnostic soak RI:473 (`7527841b7`, close `4f926cc51`); archive settings RI:451 (`8b4bf0bcd`, withdrawn by `d1b1632ac`). The W40 handover records the withdrawal. | Confirm distinct historical closure and retraction with their owners. No reopening follows from the screen. |
| #906 | Original filing `0f1805774` raised the volume-unit theory and a BTC trace. The withdrawal names #909. Scanner normalization closed under `fc00437398`. Its scope :61 calls liquidity objective 1 of #906, traces the BTC strand at :131 and ties the later correction back to that strand at :215–231. The completion report :164 says it closed #906. | Hold as possible continuation of one strand while its other premise was withdrawn. Ask ANALYST to confirm the exact lineage, including row 14b. Do not assign a replacement number. |

Eleven distinct pairs emerged from the filing evidence. The following five historical repeated keys show explicit renumbering or rehoming and are excluded from new renumbering at this checkpoint. #85 moved exit plausibility to #567 while the TEC entry retained #85. The strategy #594 was rerouted to #648 and the feed-liveness #594 remains distinct. #401 was rehomed from #400 and has continuation and resolution under one number. #508 at RI:383 is the promotion race filed under `14d05ddc0`. The checker issue was renumbered to #511 (RI:389), but its rider still carries #508 at RI:382 and in the homing pass at RI:10700. Confirm that historical rider attribution with its owners against the recorded B-ALERT-LIFECYCLE home before proposing a citation repair. #669 carries an explicit double renumber and continuing notes.

The other 51 repeated keys were screened by heading and provisionally classified as continuations, umbrella notes or grouped text. Body, owner and citation checks remain open for any doubtful classification. This set is 162, 164, 167, 206, 297, 340, 443, 449, 451, 453, 455, 482, 483, 488, 489, 495, 496, 526, 531, 571, 581, 624, 640, 643, 647, 656, 675, 680, 684, 690, 698, 753, 907, 908, 925, 928, 942, 949, 951, 959, 965, 966, 969, 971, 976, 977, 994, 1016, 1051, 1191 and 1213. Spot checks covered the #340 cluster and its original, the #640 original and withdrawal, the narrower #1051 retraction, the #206 evidence-accrual update and the #925 superseding disposition.

**NOT RE-READ** — remaining body-level classifications, filing priority and cross-owner attribution. This screen does not authorize edits to the eleven pairs or deferred keys.

### A3. Reference worklist and early attribution

At the audit pin, `git grep -n -I -E '#(341|410|433|559|561|642|646|648|660|741|906|921)([^0-9]|$)' <pin> -- .` supplies the reproducible worklist. Count each number once per matched line. In the sprint plan, pre-live list, roadmap, master plan, Phase 19 plan and owner task lists there are 41 per-number line hits. The full tree findings by key are below. The worklist includes historical quotes, logs, tests, and planning entries. All prospective citation edits still need a disposition keyed to the intended ledger identity.

| Key | Line hits / files / planning hits | References pinned or held |
| --- | --- | --- |
| #341 | 60 / 22 / 1 | Sprint row 1b pins grammar. Verify other citations against the nit and original grammar separately. |
| #410 | 57 / 29 / 7 | Sprint rows 158 and 191 and the W41 handover distinguish route symmetry, lifecycle and the deferred haircut. Confirm Phase 19 references individually. |
| #433 | 26 / 15 / 3 | Phase 19 :240 and :443 concern the soak. Phase 19 :474 and the W40 handover concern archive settings. Retain the withdrawal with that filing. |
| #559 | 117 / 68 / 1 | Row 1f is explanatory. Row 35 is the tooling batch home. Trace the WS continuity to #571 and keep any quoted historical receipts. |
| #561 | 139 / 98 / 2 | Sprint rows 97 and 97a are the display and its dependent, not the exit-depth issue. |
| #642 | 92 / 63 / 3 | After-live :225 points to the scheduled gate. Phase 19 :479 points to the alert register. The row 1f example gives neither a home. |
| #646 | 98 / 61 / 2 | After-live :226 uses `resolved_by` wording. The inventory links it to the retracted actor premise. The current after-live disposition needs owner confirmation. |
| #648 | 202 / 134 / 6 | Sprint rows 137–139 are July reachability. Phase 19 :90 concerns August RTB and :481 the July instrument. Confirm correction of the row 139 link to 1f when admitted. |
| #660 | 75 / 32 / 2 | After-live :227 is Trade History retention. Keep the forecast and capacity evidence linked to the other filing. |
| #741 | 243 / 126 / 9 | Phase 19 :39, :44, :108 and roadmap :665, :689 concern book-exit provenance. Phase 19 :558, :621 concern review timeouts. Pre-live :325 is a bare parked marker. The predecessor inventory identifies its intended CC-A issue. |
| #906 | 89 / 35 / 1 | Hold the two heads and row 14b pending evidence of the original filing, retraction, and closure lineage. |
| #921 | 86 / 59 / 4 | After-live :248 and Phase 19 :262 are the mount. Phase 19 :100 is pre-SQE reporting. |

Row 1f's Item contains seven collision examples and #1121. The seven examples are #559, #642, #646, #648, #660, #741 and #921. The plan should retain explanatory labels outside placement-matching forms, with pinned links that contain no bare duplicate token if links are used. Replay the chosen wording before proposing the exact edit. Do the same for the July/August note in row 139.

**NOT RE-READ** — per-occurrence attribution outside the named references and any unresolved routing, closure or owner meanings in the table. Preserve verbatim historical quotes, reports and handovers. If a number-keyed historical reader misattributes a preserved row, hold the affected pair until owners and Coltrane agree on a bounded disposition.

#### A3a. First citation pass — active planning surfaces

The 41 per-number line hits contain 47 literal occurrences when each token is counted, including repeated mentions on the same line. Read all 47 in context in the four files below. This table records author attribution for review. Owner confirmation and approval to edit remain separate.

| File and occurrences | First-pass attribution and disposition |
| --- | --- |
| Sprint plan :243, :244, :324 | :243 #341 is the grammar issue, preserve its completed decision. All seven tokens on :244 are examples of both identities, so use hash-free descriptions in the eventual placement cell. :324 #906 is the dated provenance request for row 14b. The exact filing lineage is held. |
| Sprint plan :445, :446 | Both :445 #561 tokens and the single :446 token refer to the Open Trades display identified by the row 97 purpose and row 97a's explicit dependency. Keep that relationship. |
| Sprint plan :509, :510, :512 | :509 and :510 #648 tokens are the July reachability dependencies. On :512, three #648 tokens are July (Item, Batch and first Note occurrence). The second Note occurrence is August RTB. Retain that distinction and keep August from acquiring placement through the note. |
| Sprint plan :549, :607 | The #410 in :549 is W41 route symmetry. The #410 in :607 is W41's resting-exit lifecycle home. The July haircut remains Phase 25. Preserve both W41 placements independently. |
| Phase 19 :39, :44, :108, :558, :621 | The first three #741 tokens concern book-exit provenance. :44 is struck original wording under the later withdrawal, with historical context intact. :558's suffixed and :621's bare #741 are the review timeout via `B-RULES-1e` and the single-review dispatch condition. Retain their intended references and test the suffix against the real placement reader. |
| Phase 19 :90, :481 | All three #648 tokens on :90 refer to August RTB and the #1063 correction. :481 points to July's six-strategy instrument, corroborated by the filter diagnostics scope at :43. The instrument and August correction remain separate. |
| Phase 19 :240, :244, :440, :442, :451 | :240 and :440 tie #410 to maker haircut calibration. :244 and :451 repeat a historical “RESOLVED” statement about mirror/balance shim work. That narrative is distinct from the W41 resting-exit and route-symmetry HOME receipts. :442 is a bare bundled governance citation. Hold the exact #410 attachment of :244, :442 and :451 pending original disposition and owner confirmation. :240 also cites the separate #433 soak. |
| Phase 19 :443, :474, :100, :262, :479 | :443 #433 is the soak. :474 #433 is the archive settings follow-up, with withdrawal retained in its filing and W40. :100 #921 compares to the pre-SQE reporting problem. :262 #921 is the storage mount. :479 #642 is the ownership register. |
| Pre-live :225–227, :248, :325 | :225 #642 is the scheduled-gate evidence. :226 #646 refers to the manual actor field; its retained after-live outcome stays held against the retraction. :227 #660 is the Trade History window. :248 #921 is the mount. Pre-live :325 #741 is the CC-A review timeout per the retained source. Confirm the current disposition before any edit. |
| Roadmap :665, :689 | Both #741 tokens refer to the book-exit provenance rather than the review timeout. |

**Retained inventory cross-check.** The :325 wording appeared without its owner label in `4f3668af2`. `PRE_LIVE_INVENTORY_DRAFT.md:506` at `0f6f445f3` labels that same parked statement CC-A. `PRE_LIVE_INVENTORY_CC_A.md:77` at `6bd85f5ee` distinguishes the parked CC-A item from the active CC-C one. For #646, `PRE_LIVE_INVENTORY_DRAFT.md:508,540` labels the manual actor field CC-C and the written procedure CC-B. This pins the meaning of the :226 actor-field citation. Its surviving after-live status still needs an owner disposition because the ledger premise was retracted.

**NOT RE-READ** — this first pass and its held references require independent exact review. The corpus outside these planning surfaces remains a separate attribution pass.

#### A3b. Source and fixture references

In the same pinned worklist, read the 46 per-number hits in `server/` and `shared/` and the ten in `scripts/governance-checker/`. In application source, #741 points to book-exit provenance (30), #559 to WS class filtering (6), #561 to xStock depth (4), #410 to P19-B8.2 route parity (3), #433 to the maker soak (1), and #906 to a separate cc-inbox receipt namespace (2). The two #741 script-fixture lines are frozen historical book evidence. The #648 script comment explicitly records the prior renumber. Seven test lines use synthetic #906, #561 or #559 keys. Keep these as source evidence in the mapping. The offline documentation scope leaves source and fixture text intact. **NOT RE-READ** — this source pass still awaits independent exact review.

#### A3c. Actual handover references

At the audit pin, 10 of 11 matching weekly handover files parsed. Of the twelve worklist keys, the parser returned only #410 and #433 in its recognized dated tables. W40 handed both over on 2026-09-30. W41 carried #410 on 2026-10-06. The W40 graded ledger at `13fa6bbce` already contains both heads of each pair. The sealed W40 worklist reports one U2 row per merged key and W41 retains the W40 date for #410. Keep both reports verbatim and use their graded ledger pin to resolve the underlying records. Treat the bare report rows as number-level observations until owners confirm which evidence can follow each identity. The unrecognized W53 file remains a separate dependency. **NOT RE-READ** — exact dated attribution and final handover replay remain open.

### A4. Replay and regression gates

At the pin, `node --test scripts/governance-checker/census.test.mjs scripts/governance-checker/plan-table.test.mjs` passed both files, covering 267 census and seven plan assertions. Existing local fixtures and in-memory text substitutions were used. No repository source input was changed.

| Control | Observed result and implication |
| --- | --- |
| Remove only collision examples and #1121 from row 1f Item in memory | #559 changed from numeric placement to the row 35 HOME. #741 became parked. #1121 retained the row 1f HOME. The other five collision examples remained numeric placements elsewhere. The first-placing-owner fallback for #559, #646, #648, #660 and #921 changed from CC-A to CC-INFRA, CC-C, CC-B, undefined and CC-INFRA respectively. Fallback owners are mechanical values. They are checked separately from recorded owner and filer. |
| Keep #1121 and use hash-free descriptions in 1f and 139 | Against all 533 OPEN keys at the audit pin, replacement wording in memory changed just #559 (numeric to row 35 HOME) and #741 (numeric to parked). July #648 and #1121 retained numeric placement. The same five first-placing-owner fallback changes remained. This controlled test changes two plan cells only and does not settle the #741 parked identity. |
| Synthetic split at the August #648 head | A plain dated row 139 note left the new synthetic key #9999 unplaced (U6). A named `with #9999` note or moving the row 1f Item example to #9999 gave the new key numeric placement. July #648 kept its intended placement. Step 1 compared 532 other placements without a change. |
| Placement syntax controls | The fresh reader reproduced numeric hits in §4 Item/Batch, named Note and §0a, with plain Note and longer adjacent number controls. A separate local fixture placed both `#9001` and `#9001-CC-A`. It left both `#90010` and hash-free “issue 9001” unplaced (U1). |
| Historical status | A synthetic OPEN filed by CC-A and a separate CLOSED with an explicit CC-B owner shared #9001. The combined key was absent from OPEN and took owner CC-B. Splitting the CLOSED head made #9001 OPEN with filer CC-A. The unchanged historical handover still returned #9001, even though its row meant the closed case. This control establishes the risk. Repeat against the final mapping. |
| Weekly reports | W53's handover recognition defect is tracked separately (PM receipt `1588715340014293267`). The author confirmed the untouched W53 file fails the required handed-over date check. A harness-only input adaptation cannot support authoritative weekly report parity. Record exact current recognition proof, or hold the full report comparison with that dependency named. |

**REVIEWER:** fresh reader, claim only. Checked which plan surfaces give explanatory references numeric placement. Re-derived by the author against `census.mjs:485–524` and the real row 1f controls above. **NOT RE-READ** — final before/after status, ownership and dated-handover replay on the eventual citation mapping.

## Proposed implementation plan and gates

1. **A2 — establish the pair and keeper.** Confirm the observed filing order from the original entries and owner receipts. Preserve the earlier number under the numbering rule. Reserve a new unused number only through the agreed workflow. Publish a candidate mapping with both exact source heads, owners, status, scope and home. Hold any pair with an unsettled identity, filing order or destination.
2. **A1/A3 — attribute every hit before deciding any edit.** At the current plan-and-ledger pin, make the per-occurrence worklist. Each record needs a path and anchor, exact context, intended identity, disposition (follow replacement, keep earlier, retain verbatim or defer) and authority. Require owner confirmation for bare, shared, historical or conflicting citations. Keep row 1f as #1121's home and remove duplicate examples from placement carriers in the proposed document delta. Handle row 139 and any names in active notes under the same test. Defer the whole affected pair if preserving a historical quotation would still misroute machine inference.
3. **A4 — require two offline replays of the exact document delta.** Grade actual changed entries and run the complete checker against two sets of inputs pinned to the same date, parser and recognized handovers. Compare per issue `closed`, eligible state, owner, home, placement source and placing-owner fallback plus handover outcomes and census disposition. Assert the intended positive for each replacement, the explicit negative for unrelated references and unchanged output for unrelated records. For each intentional change account for the exact old and new identity. Keep the synthetic suffix, neighbor, closed/open and dated handover controls. Do not waive weekly parity if W53 is unrecognized. Hold mapped edits when the bounded document-only plan cannot prove the required attribution.
4. **Review and sequencing.** Complete the owner and citation receipts before requesting approval of the merged plan. Return unresolved #906, the current disposition of the #741 parked bullet, the #646 after-live disposition and any timing or scope conflict to the owning roles. Shared placement, implementation, ledger or plan edits and new observation remain separate decisions. The next eligible offline work is to continue the per-occurrence classification and replay controls using the pinned corpus. The Jan 4 06:00 UTC Database Size Relief Step 10 read and the first cleared VTS Replay Gaps Step 6 slot retain precedence.

## AUDIT AIDS RUN

Documentation and data scope. The pinned evidence is the census parser results, tracked-text worklist, history and whitespace-insensitive blame, existing tests and the synthetic parser controls in A1–A4. No type-aware code search or DB catalogue run was required for these document surfaces.

- **Two value lists agreeing.** Compared Step 1 and current collision keys and source populations in A2/A3. Placement comparisons use the existing alias-aware reader.
- **Literal copies of a list.** Diffed the current copies in the master and CC-A plans. Row 1f examples, row 139 notes and the parked list have their own reading rules.
- **Properties and fields.** Read Item, Batch, Note, row owner, report date and issue key explicitly in the reader.
- **Sibling producers.** Checked numbered sprint, pre-sprint, after-live, parked and roadmap sources plus HOME evidence.
- **Site meaning.** Distinguished recognized heads, unique keys, open numbers, matching lines, placement labels and actual attribution.
- **Error paths.** Verified recognition refuses the original W53 file when the date marker is absent. A failed parse gives no weekly parity result.
- **Library behavior.** N/A — the audit exercises the project's parser logic and Git object reads directly.
- **Files outside TypeScript programs.** Read the JavaScript census and checker, governance timer and poller, and the Markdown source surfaces directly. TypeScript symbol/census aids do not cover the scripts corpus.

## Plain-language result

Two more repeated numbers were confirmed to refer to separate issues. One plan cell can also make unrelated issues appear assigned to the collision cleanup, even when they have a real home elsewhere. The next audit pass must tie every reference affected by a proposed change to its original issue and prove on the exact edits that the weekly checker will preserve the intended ownership, placement and history.

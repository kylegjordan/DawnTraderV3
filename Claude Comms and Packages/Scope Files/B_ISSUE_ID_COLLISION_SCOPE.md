# B-ISSUE-ID-COLLISION — Step 1 scope

**change-class: non_architecture**
**Owner:** CC-A (OLD Codex on S11) · **Issue:** #1121 · **Plan:** sprint row 1f, OLD item 2b · **Date:** 2027-01-02
**Authority:** KD-298, offline Step 1. Row 1b closed at `6ce005dc307345bb37a78e59b0bbf9ecaebdcbb3`. **Evidence pin:** `ab2af3db68d84728c6dfafb027a89c90b021a649`.

One issue number should identify one issue. Today distinct ledger entries share numbers, so the weekly census can combine their placement, owner and status signals. Row 1f measures how far this reaches before any renumbering. This pickup is scope and read-only evidence. The Jan 4 06:00 UTC Database Size Relief Step 10 read and the cleared Replay Gaps Step 6 slot take precedence.

## 1. Objectives and verification

1. **Establish the collision set before assigning replacement numbers.** At a pinned ref, inventory repeated ledger heads across all statuses. Read each candidate with its surrounding entries, original filing history and subsequent dispositions. Label distinct primary entries, amendments/retractions of the same entry, explicit historical renumbers, and ambiguous cases. **Pass:** each candidate in the declared population has a pinned identity/disposition or an owner-held gap. **Fail:** using the weekly OPEN-word count as the full population, treating an amendment as a new issue, or guessing which same-day filing was later.
2. **Trace affected references and get owner confirmation.** For each confirmed pair, record the filing ref and owner, and inventory every in-scope reference to both sides. Classify live placement/dependency, current explanatory reference, dated evidence and unresolved ambiguity. **Pass:** each active reference has a pinned intended issue and owner disposition, with explicitly retained historical references and a separate list of held ambiguities. **Fail:** a global number replacement, a citation assigned only by digit match, or an unexplained difference between the census and the final map.
3. **Plan a safe repair for later review.** Preserve the older entry's number and, with each owner, reserve a fresh number for the later entry from current shared. Map changes before they land, including old-to-new navigation for immutable evidence. Keep issue-number identity distinct from the existing batch-id alias file. **Pass:** an offline before/after replay at one evidence pin gives the two issues separate results, leaves unaffected controls intact, and every changed reference resolves to the intended entry or is explicitly held. **Fail:** a changed issue condition/owner without authority, a missing active citation, or approval inferred from a mechanical dedupe. KD-298 does not authorize applying the repair in this pickup.

## 2. First scope read

Read the original Q28 in `B_PLAN_CURRENCY_CHECK_PRE_AUDIT.md:1408`, the Step 2 part 4 ruling, `RUNNING_ISSUES.md:10871` (#1121), plan row 1f, the W52/W53 handovers and the row 1b completion report. The initial local collision control used the checked-in `parseLedger` against the pinned ledger and the same-ref alias map for `placement`. It read 956 recognized heads across 838 issue numbers. There are 68 numbers with multiple recognized heads across all statuses. That is a screening population and includes continuations. The same reader reports these eight for two or more OPEN heads: #559, #561, #642, #646, #648, #660, #741 and #921. The original #1121 addendum names #341 separately.

Primary heads read at the pin appear below. The final column counts lines containing the exact hash-prefixed number and distinct files across the tracked tree. These are textual leads, including the ledger, historical records and copies. They are the worklist for attribution and are not counts of edits.

| Number | First identity in the comparison | Other identity in the comparison | Matching lines / files |
| --- | --- | --- | ---: |
| #341 | RI:640, checker id-pattern defect, completed by row 1b | RI:645, B-GOV-3 shadow-log rotation | 60 / 22 |
| #559 | RI:203, crypto websocket subscription boundary, CC-A | RI:220, governed-read guard on a slow mount, CC-B filing after ANALYST's read | 116 / 67 |
| #561 | RI:199, Open Trades volume/order-book display, plan row 97 owned by INFRA | RI:201, xStock depth-gate question about trading thin names, CC-A filing | 139 / 98 |
| #642 | RI:3320, discredited scheduled-gate evidence, CC-A and CC-B | RI:3349, alert ownership has no transfer path, CC-B | 91 / 62 |
| #646 | RI:2051, manual alert resolution provenance, CC-C | RI:3377, written per-turn alert-instruction blind spot, CC-B | 97 / 60 |
| #648 | RI:24, six strategies never traded, plan row 139 owned by CC-B | RI:1987, promoted RTB signals fail to open, CC-C | 200 / 132 |
| #660 | RI:1927, trade-table hot-retention basis, CC-A | RI:3446, database cap and tiering schedule, CC-B | 75 / 32 |
| #741 | RI:4155, book-price provenance for simulated exits, CC-C | RI:4183, silent timeout of reviewer dispatch, CC-A | 242 / 125 |
| #921 | RI:5842, wedged Helsinki Drive mount detection, CC-INFRA | RI:5885, hidden pre-SQE rejection reporting, CC-C | 85 / 58 |

This is a confirmed floor of nine by author read. The table order does not designate filing order. For example, RI:202 is a #559 closeout continuation, RI:2043 and RI:1977 are preserved retractions, and RI:3479 is a correction to the CC-B #660 forecast. The next pass must associate them with the correct head and recover introducing refs where filing dates tie. The broad screening read also surfaced #410 (RI:406 and :425), #433 (RI:451 and :473) and #906 (RI:5344 and :6813) for owner/history classification. The last is a withdrawn explanation and a later corrective batch about a related symptom, so confirm whether its history needs a distinct number before any edit. #1121's one-head result is a clean control. #594's explicitly labelled as-filed entry is a historical-renumber control.

**Affected reference proof.** The current reader produces one `number` placement result for each of #561 and #648 although each has two OPEN heads. Plan row 97 names the Open Trades display issue and row 97a depends on that display work. Plan rows 137–139 concern strategy reachability/starvation, and row 139 explicitly places the July 28 #648 only. RI:10172 (#1063) cites the separate August 1 RTB issue. The after-live list names the CC-A #642 scheduled-gate and CC-C #646 resolution-provenance entries and the trade-window #660. PHASE_19_PLAN.md:39 uses #741 for book provenance, while :558 distinguishes #741-CC-A. The after-live list's `B-GDRIVE-UNMOUNT` reference and PHASE_19_PLAN.md:262 refer to the INFRA #921. Row 1b's #341 names the id-pattern issue. These references can be kept distinct even while the numbers are reused.

**Reproduction.** At the stated pin, read `parseLedger` from `scripts/governance-checker/census.mjs`, load `loadAliasesAt(ref)` from `checker.mjs` before calling `placement`, and compare the two OPEN heads with the explicit plan-row text. For the reference lead counts, use `git grep -n -I -E '#(341|559|561|642|646|648|660|741|921)([^0-9]|$)' <pin> -- .`, then count one matching line per number per tracked path. Exclude self-citations in this scope by keeping the original pin. A whole-census run at this pin separately refuses at the W53 handover date field. The pinned ledger and placement controls run independently. A one-line in-memory W53 date control allowed the full census to reproduce the same eight numbers. Route that handover format finding separately. **NOT RE-READ:** independent confirmation is due on the initial classifications and reference attributions.

## 3. Architecture and original intent

Read SYSTEM_IMPACT_MAP.md:1311–1348 (plan, weekly ledger consumer, batch-id aliases) and SYSTEM_MANUAL.md:9–16 (build-governance documentation boundary). Q28, the issue ledger, the batch catalogue, row 1b's completion report, the W52/W53 handovers and Git introduction history supplied the intent beyond the runtime manual. The scoped repair touches governed references and the ledger after review. The checker and alias configuration are read-only sources for this scope.

| Surface | Original intent and disposition |
| --- | --- |
| Issue ledger and row 1f (Tier 1) | The standing numbering rule says `collision → newer entry renumbers` (`.claude/memory/MEMORY.md:89`, wording carried by `48e766d16fc289c258b07d3a19a1ee218a4b26b3`). Introducing ruling commit `01c164c7795095b18b5440101fcb329ee93a7577` states verbatim: “Q28: reused issue numbers recorded as a reach limit now and renumbered as their own batch - CC-A, sprint row 1b2 after row 1b, #1121.” `f74da135bab52293576b3868b3ca304ab8c1d689` gives the active row number 1f. **(2) Relevant, updates needed** to separate the ledger identities and their active citations after review. |
| Plan rows, owner records and dated evidence (Tier 1 for affected citations) | SYS Impact Map's plan entry defines the active named home. Plan row 139 and RI #1121 preserve the P12 repair for the strategy issue. **(2) Relevant, updates needed** where a current reference would otherwise point to the wrong issue. Dated evidence keeps its historical meaning with a disambiguating reference map. |
| Weekly census and alias contract (Tier 2) | The introducing census commit `fc2f88112d62077e94fd33db19d22d367e47760e` says verbatim: “Reused numbers are listed (Q28 (b)).” Its list is a reach-limit signal. Row 1b's completed alias work joins equivalent **batch ids**. **(1) Both remain relevant and correct for those purposes.** The existing parser is a read-only comparison for this scope. |

## 4. Review boundary

Step 1 asks Coltrane to confirm the bounded measurement, reference attribution and owner-consent criteria. Step 2, once approved, completes candidate classification and produces the owner-reviewed mapping and offline verification plan. This governance scope requires no protected staging observation and changes no trading thresholds, issue numbers, code, staging state or database state. Keep Replay's Entry Gate and exact deploy/rollback/slot chain and the Jan 4 Database Size Relief return.

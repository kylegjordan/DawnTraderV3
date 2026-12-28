# B-PLAN-CURRENCY-CHECK — 2026-W53 census handover

Alert `f883ead4-9684-47c3-97dc-ef84f9f3724a`, graded `605a73a42f67fa19e8c09a5e713245b30ab373d0`, generated 2026-12-28T09:19:04.348Z. The sealed census had 537 open issues and placed 528 of them: 345 by issue number, 178 by HOME batch, none parked and five on the roadmap. Nine were unplaced. Of the 176 issues handed over before, 3 are still unplaced, 96 are placed and 77 are closed. This is the first week with list (w), added by row 1d `B-PLAN-WINDOW-EXPIRY`. A replay at the graded ref and run time reproduced every list except (f), which shows 5 NEW against 0 because a dry run has no prior list (Langston, row 1d Step 8, `1587049630661611602`).

## THE SETS — unplaced (b)

| Issue | Code | Recipient | Disposition |
| --- | --- | --- | --- |
| `#237` | U5 | NEW Claude (CC-B) | Carried from W52: keep the Phase 19 B8.5 umbrella and the OBJ-6 gate. |
| `#1256` | U4 | Infra Claude | Carried from W52: fold the size-watch correction into the next agreed batch covering either watch. |
| `#1270` | U1 | PM Claude | Carried: Kyle's slot decision on the price-tick observability follow-up. CC-A is the proposed owner if it is slotted. |
| `#1276` | U6 | NEW Claude (CC-B) | New. The HOME line is the cleanup phase (Phase 16 legacy register `#136`) and names no batch id, so the census cannot place it. Langston ruled no work and no slot request before then. CC-B decides whether the line names the register row. |
| `#1277` | U6 | Infra Claude | New. HOME is a proposal to Kyle with the place pending (PM T6 item 33). With PM for Kyle. |
| `#1279` | U1 | NEW Claude (CC-B) | New. The entry has no HOME line. CC-B writes one, or proposes a slot to Kyle through PM. |
| `#1280` | U1 | NEW Claude (CC-B), PM Claude | New. A decision item proposed to PM for Kyle's list. It stays unplaced until Kyle slots or declines it. |
| `#1281` | U1 | CC-A | **Fixed.** The item was taken on `B-DB-SIZE-RELIEF` at Step 9 (`8788b5675`), but the entry carried only Langston's DISPOSITION line. A HOME line was added at `ed1e3432e`, and the census at that head places it: unplaced 8. |
| `#1282` | U1 | Infra Claude, PM Claude | New. A proposal for Kyle's list, owner CC-INFRA, through PM. |

**Placed but ownerless:** `#1261`, carried from W52 (PM and Infra; the residual slot decision stands).

## (w) — §5 lines past their stated end, and observation with no §5 line

| Batch | Leg | Owner | Disposition |
| --- | --- | --- | --- |
| `B-FEED-MISMATCH-FIX` | past stated end (2026-10-10; the other leg is unread; paused) | NEW Claude (CC-B) | Kyle paused it. CC-B decides whether the line stays as written or is restated. |
| `B-XSTOCK-FEE-CONTRACT` | past stated end (2026-10-02T20:09:47Z) | NEW Claude (CC-B) | CC-B closes the line or restates the window. |
| `B-INSTRUMENTS-OVER-RULES` | past stated end (closed) | CC-A | **Fixed.** The line was removed at `b56599171`. The closed record stays in §0a. |
| `B-ACCUMULATION-GATE` | observation, no §5 line (§4 row 125) | NEW Claude (CC-B) | CC-B adds the §5 line. |
| `B-XSTOCK-BAR-AVAILABILITY` | observation, no §5 line (§0a) | ANALYST Claude (CC-C) | CC-C adds the §5 line. |
| `B-MEASURE-GATE` | observation, no §5 line (§0a) | CC-A | **Fixed.** A quantity-window line was added at `b56599171`, and the batch now lists as undated. |
| `B-TOKEN-ECONOMY` | observation, no §5 line (§0a, "clear the plates (PM Claude)") | PM Claude | PM adds the §5 line, or restates the status. |
| `B-WORKFLOW-TRIM` | observation, no §5 line (§0a, "clear the plates (PM Claude)") | PM Claude | PM adds the §5 line. Its window already has an open `DEPLOY_WINDOWS` row. |

## Other worklist items

- **(a), (d), (f):** no new items. (f)'s five standing report keys are unchanged.
- **(b) reused numbers:** the same eight as W52 (#559, #561, #642, #646, #648, #660, #741, #921). The self-contradiction list is empty.
- **(c) dated homes: `#1119` (CC-A).** No work, and the item is withdrawn. The line the census matches is the 2026-12-27 Step 10 entry, which gives the OBJ-6 alert `7d01ae6b`'s due time beside "owner cc-a". That is the alert's timer, not a home. The HOME line (`RUNNING_ISSUES.md`, `#1119`) names row 1c and has no date. The match repeats each week until OBJ-6 closes the issue, at the first database-map refresh after 2027-01-03.
- **(e):** two of 210 references are on the list, both carried. Row 78's `19b` (Infra Claude) and row 99's "row 100" (NEW Claude) keep their earlier dispositions.
- **(g) §6 tally: fixed in the commit that carries this file.** The census recount gave CC-B 99, CC-C 88 and CC-INFRA 55, against 100, 85 and 54 in the table: rows were added or removed without a recount. The cells are corrected, the stated Total goes from 330 to 333, and `recountS6` on the edited plan agrees on every cell and on the total.

Resolve the W53 census alert after the owners have their items and the edits above are pushed. Every unfixed row has a named owner and a stated disposition.

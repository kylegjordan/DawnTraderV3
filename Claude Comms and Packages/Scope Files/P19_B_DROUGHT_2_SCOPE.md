# P19-B-DROUGHT-2 (row 124b) — SCOPE HEADER

change-class: architecture

**Why this file exists (2026-12-28, CC-C):** the governance checker reads a batch's change-class only from a file in `Scope Files/` whose name carries the batch id and the word SCOPE. Row 124b never had one: its Step 1 record is the KD-197 ask 9 registration, and its read-only audit said the class "is declared at its Step 1". With no marker the checker graded it as `architecture` and raised `gov-classundeclared:P19-B-DROUGHT-2` (alert `89bd7b59`, routed to CC-C by Langston 1587164512019153088).

**The class, and why:** `architecture`. The row's later work fixes learning-data defects on the decision path (what each decision records), which can touch core engine files; the read-only audit builds nothing. Declaring the strictest class now matches what the checker already grades and cannot under-declare. It is amendable: if the fix half lands as a separate batch, this row re-declares.

**The Step 1 and Step 2 records (this file adds no scope of its own):**
- Plan row: `1-system-manual/SPRINT_TO_LIVE_PLAN.md` row 124b; `PHASE_19_PLAN.md:23`; roadmap `25-5`.
- Registration (Step 1): `Claude Comms and Packages/Langston Design Asks/KD-197_ask9_row124b_analyst.md`, amendments 1-11.
- Read-only audit (Step 2): `Claude Comms and Packages/Scope Files/P19_B_DROUGHT_2_ROW124B_READONLY_AUDIT.md` (frozen 2026-12-06 at `2c07b205a`).
- Live hour: `f1b74bc3b`.

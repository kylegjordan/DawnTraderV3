# B-MECHANICS-AUDIT OBJ-4: the one normalised enumeration (OBJ4_PREREG_AND_REACH section 5, "Counts")

**Object:** the eight chunk tables `OBJ4_T1_SETTLED.md` .. `OBJ4_T8_SETTLED.md`, read into one schema by `../obj4_normalise.py`; output `OBJ4_NORMALISED.json` (one record per id: chunk, id, site, function, kind, the settled verdict cell verbatim, class, reach, absorbers, paths, readers, losing reading). The LOUD leg (`OBJ4_L1/L2_SETTLED.md`, 41 rows) answers a different question with its own classes and is not in this count.

**The three defects Langston found in reading the tables by position, and what the script does about each:**
- rows split on escaped pipes: cells split on unescaped `|` only;
- T3's header does not describe its rows: T3 is read with its row schema `[id, site, kind, paths/note, verdict, readers, losing]`, and the run prints that the override applied;
- repeated-id continuation rows (the 3-column guard tables: T6 U177, K5, K14-K17; T8 K49): the first row per id counts, a later one is kept as `continuation` and never counted (7 ids).
Columns are mapped by header name, never by position. A row whose class cannot be read prints as UNREADABLE; this run has none, and no row was refused for a cell-count mismatch (`problems 0`).

**Run:** `python obj4_normalise.py OBJ4_CHUNKS OBJ4_CHUNKS/OBJ4_NORMALISED.json` → `rows 146 problems 0 continuation-ids 7`.

| chunk | ABSORBED | PARTIAL | NOT ABSORBED | UNREACHED-ASSERTED | total |
|---|---|---|---|---|---|
| T1 | 0 | 0 | 0 | 19 | 19 |
| T2 | 12 | 0 | 1 | 6 | 19 |
| T3 | 9 | 0 | 2 | 8 | 19 |
| T4 | 7 | 3 | 2 | 7 | 19 |
| T5 | 6 | 3 | 4 | 6 | 19 |
| T6 | 1 | 0 | 9 | 9 | 19 |
| T7 | 4 | 10 | 2 | 3 | 19 |
| T8 | 0 | 0 | 11 | 2 | 13 |
| **all** | **39** | **16** | **31** | **60** | **146** |

UNREACHED-ASSERTED by reach: no-catch 21 · latent-absorber 11 · guard-unreachable 28 (call-graph-today 27, type-impossible 1).

**Re-run after the T8 guard pass (2026-12-26, `OBJ4_T8_SETTLED.md`):** K50 NOT ABSORBED -> UNREACHED-ASSERTED, guard-unreachable (call-graph-today). Before it: NOT ABSORBED 33 · UNREACHED-ASSERTED 56 (call-graph-today 23). T8's hand-written "after the T8 guard pass" count line agrees with its row.

**Re-run after the Q-C pass (`OBJ4_QC_SCORE.md`, 2026-12-26):** five rows changed class (U143 PARTIAL -> NOT ABSORBED; K1 ABSORBED -> UNREACHED-ASSERTED, latent-absorber; K34 PARTIAL -> ABSORBED; K35, K36 PARTIAL -> UNREACHED-ASSERTED, guard-unreachable). Before it: ABSORBED 39 · PARTIAL 22 · NOT ABSORBED 32 · UNREACHED-ASSERTED 53 (latent-absorber 10, guard-unreachable 22, call-graph-today 21). The T4, T6 and T7 hand-written "after the Q-C pass" count lines agree with this table, class by class.

**Re-run after the Q-X pass (`OBJ4_QX_SCORE.md`, 2026-12-26):** three rows changed class, all into UNREACHED-ASSERTED, guard-unreachable (call-graph-today): K4 PARTIAL, K12 PARTIAL, K22 NOT ABSORBED. Before it: ABSORBED 39 · PARTIAL 18 · NOT ABSORBED 32 · UNREACHED-ASSERTED 57 (call-graph-today 24). T6 and T7 carry an "after the Q-X pass" count line that agrees with their rows.

**Control:** each chunk file's own latest hand-written count line (the "after the guard pass" or "after the re-read" line where one exists) agrees with its row of this table, class by class, 8 of 8; the reach totals agree with the guard-split lines (1 + 21 = 22). Because those hand counts were written row by row before this script existed, a parser that misread a column would have disagreed with at least one of them; T3 did disagree (19 UNREADABLE) until its row schema was applied, which is the case the control exists for.

**What 146 is, for any Step 10 or Kyle-facing restatement** (Langston `1585414410954874881`): this enumeration proves the **fidelity of the table read** (every settled row read once, in the right column), not the **completeness of the site census** behind it. The U numbering has 81 gaps between U1 and U177. A claim that 146 is "every throw site" is the earlier census's claim, not this one's; say which is meant. Approved by Langston as the one published count, re-run by him at `65ada5de` byte-identical, with four controls of his own (153 id rows by a looser pattern, 0 missed; no id in two chunks; reader A within settled per chunk; 96 U + 50 K = 96 CONTRACT + 50 CLEARED). The script now refuses if an id ever appears in two chunks.

**Status: this is the count as the records stand at this commit, after the Q-C pass, the T8 guard pass, the Q-X pass and the Q-L pass (section 6; Q-L moved no row, `OBJ4_QL_SCORE.md`).** Those passes can move rows; the count published at Step 10 is this script re-run after them.

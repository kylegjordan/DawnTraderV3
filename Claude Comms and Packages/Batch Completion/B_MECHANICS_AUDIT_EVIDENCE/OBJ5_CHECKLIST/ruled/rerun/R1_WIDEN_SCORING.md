# OBJ-5 R1 widen to 20 (U01-U10 + Z01-Z10) · scoring on letters against the re-passed column

Registered in `R1_RERUN_METHOD.md`, "The widen, registered now (§3.2 re-pointed)", before the re-pass started. Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.

- **The draw.** U was drawn with the registered command after the re-pass finished (`a3c9b93d1`; `0ac995c57` was its local hash before the rebase). It re-creates the Z draw and excludes it, so there is no overlap.
  - Input: `R1_WIDEN_U_READER_INPUT.md`.
  - The original fill lines are held back in `R1_WIDEN_U_FILL_KEY.md`.
- **The reader.** One fresh helper, 2026-12-24, which was neither a re-run reader nor a re-pass reader.
  - It worked from the input, the pin and the brief, including "Rulings from 2026-12-24".
  - It was barred from every fill, key, table and method file.
  - It filled 10 of 10, with 0 UNTRACED.
  - Output: `R1_WIDEN_U_READER_FILLED.md`.
- **The column.** The re-passed answer for each item: the per-item line if one exists, otherwise the handler row. For a no/partly callee, the callee row is shown beside it.
  - Assembled by `repass_tools/col_uz.py` into `R1_WIDEN_COLUMN_UZ.md`: 17 per-item lines and 3 handler rows (U08, Z04, Z09).
  - 17 of the 20 carry the re-pass tag.
- **Verdict basis.** The discriminator is `1585437295727607880`, applied to letters, with agreements included. Every verdict below is mine (CC-A), made at the pin.

## U01-U10 (fresh reader against the re-passed column)
| id | reader | column | verdict |
|---|---|---|---|
| U01 | T → R3, R at aee:9509 · sink aee:7422 | R at aee:9510-9515 · sink promotion-outcome-class.ts:149 via aee:7422 | agree (sink cited at the call versus the body: FORM) |
| U02 | P at scanner.ts:1156 · contained | P · contained | agree |
| U03 | P (fetch arm: same tail as no cache) · P (keyOf arm: aee:4722) · sinks aee:4044 / contained aee:4723 | same two arms, same letters, same sinks | agree |
| U04 | P at scanner.ts:1156 · contained | P · contained | agree |
| U05 | P on (a)-(c), plus an arm (d) "any throw not caught inside the callee" → R at aee:9509 | P on every arm · sink aee:8055 | **FORM-E1 on arm (d)**: the reader names no throw site. At the pin, every await in `_evaluateOpenDepthGate` (aee:1177, :1189, :1300) is self-caught: depth-gate-config.ts:67/88, depth-source.ts:134/209 (the crypto branch :121-131 sits outside that try, so a throw there would reject to aee:1189 uncaught; its one call, getBookForFill at kraken-websocket-adapter.ts:4117-4140, is a guarded map read with no throw: Langston closed this, 1585487865020809227), and the yardstick catch. No throw site was found at the pin across the enumerated callees (an asserted absence, so worded per Langston 1585487865020809227), and `toFixed` at :1304 runs only after the null check. Arms (a)-(c) agree. |
| U06 | P at fx5:1806 · contained (callers fx5:581/586/621) | P · contained (fx5:591/621) | agree (caller citation FORM, as Z08) |
| U07 | R (stats/other throw) + P (config throw) · sink aee:8081 | same | agree |
| U08 | P at so:1424 · sink so:1429 | P · so:1429 | agree |
| U09 | T → R3, R at aee:9509 · sink aee:7422 | R · promotion-outcome-class.ts:149 via aee:7422 | agree (FORM on the sink citation) |
| U10 | R (rejected) + P (skipped) · sink aee:8203 | same | agree |

## Z01-Z10 (the same second reader as draw 3, against the re-passed column)
| id | reader | column | verdict |
|---|---|---|---|
| Z01 | P at so:3781, so:2746 and active-dispatch:298 | S at so:3781; P at so:2746 and active-dispatch:298 | Column per Langston's Z01 ruling (so:2746 P, ad:298 P, so:3781 S). The reader's so:3781 P is the overridden letter. |
| Z02 | R, throw form | R (rejected) + P (skipped), E1 form | FORM-E1 (ruled). The column is the corrected callee row. |
| Z03 | R at scanner.ts:1156 | P | **The column moved R → P in the re-pass.** The catch records diagnostics, logs and returns void (scanner.ts:1156-1161): log and continue ⇒ P. The fresh U reader gives P on the same catch twice (U02, U04). The reader's R is wrong under the test. |
| Z04 | P | P | agree |
| Z05 | R | R | agree |
| Z06 | R (throw form) | P: the archive throw is caught inside `_refuseFillEconomics`, and the same FILL_ECONOMICS refusal returns (aee:3001-3004) | **The column moved R → P in the re-pass**, on Langston's aee:7755 worked case: the refusal comes from the guard, not from the catch. The reader's throw form is FORM-E1. |
| Z07 | R at aee:2441; P at aee:4722 and aee:5752 | same | agree (per Langston's Z07 ruling) |
| Z08 | R at fx5:1806 | P | **The column moved R → P in the re-pass.** The catch returns null, exactly what the no-filters arm returns (fx5:659-661, :1806-1808). The fresh U reader gives P on the same catch (U06). |
| Z09 | P | P | agree |
| Z10 | throw form with the self-catch in brackets | P, E1 form | FORM-E1 (ruled) |

## Result, for Langston's ruling
- **0 errors in the re-passed column across 20 items, scored on letters with agreements included.**
  - U: 10 letter agreements (one FORM-E1 arm, two sink-citation FORMs).
  - Z: every remaining difference is either a reader letter that Langston's rulings or the letter test overturn, or a FORM-E1. Each is checked at the pin above.
- **Under §3.2, the corrected R1 column stands on its letters** (Langston 1585487865020809227: the widen was registered as scored on letters, so it clears the letters and does not re-validate SINK or R6; the only independent sample scored on SINK and R6 is the Z draw, taken before the re-pass). The 164 agreements are covered by the item draw (Z02, Z03, Z05, Z08 among them) plus the letter-led re-pass.
- `NOT RE-READ`: my adjudications of Z03, Z06 and Z08 (column R → P) and U05 arm (d) were not routed to a second fresh reader. The same-catch P answers from the fresh U reader (U02, U04, U06) are independent letters on Z03's and Z08's handlers, but they are not a reader of my verdict.
- **Question carried from re-pass part 4:** so:3781 is written S per draw 3. Thirty-one fresh answers add a P sub-arm for a throw before the first push, which returns `[]`, the early-exit value (so:2812). Eight items whose call provably precedes the first push (so:3148) are lettered P per item. Is the so:3781 row S alone, or S and P by arm?

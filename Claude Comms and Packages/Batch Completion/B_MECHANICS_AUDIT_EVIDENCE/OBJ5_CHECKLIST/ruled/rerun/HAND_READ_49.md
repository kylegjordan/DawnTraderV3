# B-MECHANICS-AUDIT OBJ-5: hand-read of the 49 not-reached clauses the census rules cannot judge

CC-A, 2026-12-24. Read against the code at the pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, cards as at `8e55d51e6`.
The list comes from `HAND_READ_LIST.py <pin>`: 49 clauses (38 `head-outside`, 11 `other`). At census time it was 57;
8 were re-anchored in `75b5dda5e`.

**Why these need a person.** For all 49, path_check returns `not-entered`, `guard-arm` or `terminator`. That verdict
is lexical. `not-entered` treats an if/else or try/catch chain as one construct (`_construct_end`). It therefore
passes whether the read sits in the cut's own arm or in a sibling arm, and **it cannot check which way the card says
the test goes** (condition true or false). Each row below was read by hand for that direction: given the fork's
stated PATH, is the read's arm the one that is not taken?

**Result: 49 of 49 correct.** No card change is owed. One note (C7.9#2) is about how precise the anchor is, not
about whether the claim is right.

| card · reads · fork | cut (stated direction) | where the reads are | verdict |
|---|---|---|---|
| C1.3#1 A3-A10, A13-A15 · F1/F2 (11, `other`) | fx5 `:724` `patternDbRow ? {...} : undefined` and `:768` `patternConfigValid ? {...} : null`; the row-absent member takes the `undefined` / `null` arm | in the truthy arm of the ternary. `patternConfigValid` is set false only when the row is absent (`:764-:766`) | ✓ |
| C3.3#2 A6-A11 · F1 | so `:808` `if (_decision.action === 'passthrough')`, taken on F1 | in the `:838` reject arm and the `:859` else arm, both siblings of `:808` | ✓ |
| C6.5#1 A2, A3 · F7 | rtb `:1898` `if (_p11 === 'off')`, taken (absent plan-age row gives `off`) | in the `:1904` and `:1907` sibling arms (`:1905` etc.) | ✓ |
| C7.9#2 A5, A6 · F24 | aee `:8117` `if (_entryFillPolicy === 'maker_preferred')`; F24 is "open succeeds" | `:8121-:8122`, in the `:8120` else arm, which ends `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED' }` at `:8123` | ✓ (note) |
| C10.3#2 A2, A3 · F1/F2; C10.3#3 A2-A8 · F1/F2 | aee `:6142` `if (options?.outageCapture)`, taken; for the `:6151` cut, "no book walked" taken | in the `:6151` / `:6154` / `:6156` sibling arms (`:6152`, `:6153` etc.) | ✓ |
| X2.9#1 A7-A9 · F2/F14 | eval-cycle `:783` `rr_below_min \|\| unreachable` tag arm, taken per PATH | in the `:788` else arm (`:790`, `:797`, `:804`) | ✓ |
| X3.9#2 A2 · F2 | so `:1429` `if (!sqeResult.passed && !_exploAdmit)`, taken ("the SQE refuses first") | `:1702`, after the arm. The arm closes at `:1511` and leaves with `return null;` at `:1510`, at its top level | ✓ (`guard-arm`) |
| X4.8#1 A1-A3 · F5 | aee `:3631` `if (!_bs.ok)`, true per PATH | in the `:3665` else arm (`:3779`, `:3788`, `:3881`) | ✓ |
| X4.8#1 A4, A5 · F5 | aee `:4060` `if (_venueMarkOk && _exitAgeOk)`, the mark branch, taken | in the `:4071` REST-fallback else arm (`:4117` etc.) | ✓ |

**C7.9#2 note.** `:8117` runs only when maker mode was chosen (`:8110`) and the limit is marketable (`:8112`). On F24
it may never run. The claim still holds both ways: either `:8117` is not reached, or it takes the
`maker_preferred` arm. Any path through `:8121` returns `opened: false` at `:8123`, which cannot be F24's E24 (open
succeeds). The anchor names the test that selects the arm, which is what the `not-entered` form expects. No change.

**Wording nit, not a defect.** X4.8#1 A1 reads "no frame leaves the guard not ok". The PATH has `:3631` true, so the
reads sit in the else arm. The meaning is right; the phrase is hard to parse.

**Two rows the old function finder had sorted `other-function` (listed, unchecked):** X2.9#1 A9 (`:804` read as
inside `archiveSignalEval`) and X4.8#1 A3 (`:3881` read as inside `advanceBookStateComparator`). Both are
same-function and are checked lexically since `8e55d51e6`.

**What this does not establish.** The direction gap in `not-entered` is general. These 49 are only the clauses the
census rules flagged. The 237 `cell not reached not-entered` clauses checked lexically at pc82 have the same blind
spot, and the P-4 sample (stratified by card, over `guard-arm` and `not-entered`) is what reaches them.

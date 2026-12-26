# P-4 form leg: hand-read of the matcher's un-read disagreements

The matcher at 8a0821f64 disagreed with the census on 59 rows never hand-read (`OBJ5_CHECKLIST/ruled/rerun/FORM_MATCHER_POPULATION_COUNT.md`,
count committed at ac6a6fc42 before any of this was read). They are three clauses. Pin 8c8b46bf6.
Error definitions `P4_SAMPLE_OBJ5_FORM.md`:32-39; a wrong census class with a holding clause counts as a form error,
recorded with its right class (`P4_SAMPLE_OBJ5_FORM_R2.md`).

| clause | rows | matcher | form | clause | right class |
|---|---|---|---|---|---|
| C3.2#1 F1, cut `signal-orchestrator.ts:676` | 56 | arm-does-not-leave | **holds** (matcher wrong) | holds | guard-arm-terminates (census right) |
| C6.5#2 A8 F2, cut `active-execution-engine.ts:7400` | 1 | jump-misses-read | **error** | holds | not-entered: the catch at :7488 |
| C9.1#2 A1 and A3, F1 "read throws other error", cut `active-execution-engine.ts:3270` | 2 | other-function | **error** | holds | call-throw |

## C3.2#1 F1, :676 (56 rows): the census holds; the matcher misreads a one-line try/catch
`:676` is `try { _cbKnobs = readCryptoLevelBuildKnobs(); } catch { return _cbRefuse('knobs_unreadable'); }` on one line.
F1 is "knobs unreadable": PATH `:676 → E1`, and E1 is that `return` at `:676` (card SHAPE-EXITS). The return leaves the
function, so every later read in it (:706 to :1315, the 56 cells; the matcher placed all 56 in the same innermost
function as the cut) is not reached. The census's `guard-arm-terminates` is right.
**The matcher's defect:** on a line that starts a construct it takes the leftmost one, here the `try`, and its try block
as the arm; the try block has no exit, so it says arm-does-not-leave. The catch arm on the same line is never considered.
It fails safe (a disagreement goes to a hand read), but it is a wrong class. I have not changed the matcher after
seeing this: a fix chosen on the data it was found in would make its next run look better for that reason alone.
It is recorded as a known false-disagreement shape: **a try and its catch on the cut line.**

## C6.5#2 A8 F2, :7400 (1 row): form error, wrong census class
F2 is "rows absent, limits off, claim succeeds", PATH `:7400 false → E2`. So the arm at `:7400` (which does `continue`
at `:7408`) is **not taken** on F2, and cannot be why the read is not reached. The read `:7489` is in the outer
`catch (error)` at `:7488`, entered only on a throw. The clause's own text gives the real reason: the refusal is a value,
never a throw, so the catch does not run. The clause holds; the class does not. Right class: not-entered (the catch).
Contrast G2-5 and R1-G6 (C6.5#2 A8, forks F1 and F3), where the claim is refused and the `:7400` arm is taken, which I
read as holding. The matcher disagreed on all three for the same reason (the `continue` cannot reach a read in the
outer catch). On F2 that disagreement points at a real error; on F1 and F3 it is stricter than the registered definition.
**This is my judgement against the definitions, offered for Langston's ruling:** the exemption "an anchor naming a higher
selecting test" does not apply, because `:7400` does not select whether the catch runs.

## C9.1#2 A1 and A3 F1, :3270 (2 rows): form error, cut and read in different functions
`:3270` (`if (!isDbConnectionClassError(readErr)) throw readErr;`) is in `_outageFallbackPositions`; the reads `:3332`
and `:3339` are in `checkOpenPositions` (from `:3317`). The call is at `:3329`, inside the `catch` at `:3328`, with no
enclosing try, so the rethrow leaves `checkOpenPositions`. The clause holds; the class is call-throw. This is the same
clause as R1-G9 (A2) and G2-8 (A4), already hand-read as form errors: one clause, four cells.

## What this gives the form leg
- Of the census's 795 G/H rows, the matcher passed 711; every hand-read row in that set held.
- Of the 84 it disagreed on, every one is now hand-read. They split as follows (8 + 12 + 4 + 1 + 59 = 84):

| disagreement rows | form | source of the hand verdict |
|---|---|---|
| 8 G-same-line (C1.6#1 A2 F2/F3/F4 at fx5:1342; C3.2#1 A1 F2/F3/F4/F19 at so:676; C3.2#1 A2 F19 at so:706), G0/G1 among them | errors: the read is inside the arm | round 1 (`P4_SAMPLE_OBJ5_FORM_RESULT.md`, scoring and defect shapes) |
| 12 H one-line guards (H5, H11 and 10 more) | errors: the read is not inside the construct | round 1, same |
| 4 cells of the :3270 clause (R1-G9, G2-8, and A1/A3 above) | errors: cut and read in different functions | round 1 corrected, round 2, this file |
| 1: C6.5#2 A8 F2 at :7400 | error: wrong census class | this file, for Langston's ruling |
| 59 holding (NOT the never-read 59 of line 3, which is 56 + 1 + 2 and holds 3 errors): the 56 rows at :676 F1, G2-5, R1-G6, R1-H3; G2-5 and R1-G6 were already hand-read as holding (`FORM_MATCHER_POPULATION_COUNT.md`:24), so this set is not the never-read set (label fixed per Langston `1586394319273730169`) | hold: matcher false disagreements, 0 errors | this file; rounds 1 and 2 |

- **Distinct erroneous clauses: 5 shapes.** Same-line G reads, one-line H guards, the :3270 cross-function clause, and
  the :7400 F2 class error. The clause text holds in every case: the errors are in the class or the anchor, not the reason.
- **The matcher's false-disagreement shapes: 3.** A try and its catch on the cut line (56 rows); a `continue` arm with the
  read in an outer catch (G2-5, R1-G6, stricter than the definition); a read that is a chained `else if` head (R1-H3).
- Not established here: whether any matcher PASS is wrong in a way no control exercised. The controls (65 rows; seed set 2,
  8 seeds, 6 caught and 2 missed into a fail-safe class) found none, which is not proof there are none.

## Langston's ruling (1585754425438380144, re-read at the pin and at 4116a49be)
- C6.5#2 A8 F2: the exemption is not in play. `:7400` is not on the selection chain of the outer catch (`aee.ts:7062` try,
  `:7488` catch), so it is not a higher selector. Form error, class not-entered. The F1/F3 contrast stands: there the
  clause names the tested value, which is what `:7400` tests.
- so:676 (56 rows) census holds; aee:3270 form error, call-throw. Counts re-derived: 25 errors in 5 shapes, 59 false in 3.
- **What the form leg concludes.** The full re-read the acceptance demanded is discharged for coverage: all 795 G/H rows
  went through a second, independent method at the pin, and all 84 disagreements are hand-read. In all 84 the stated
  reason holds; every error is in the class or the anchor. Two bounds travel with it:
  1. The 711 PASSes rest on agreement, not verification. Seeds: **8 of 8 produced a DISAGREE** (what the PASS set rests on);
     **6 of 8 in the pre-registered class** (what the class labels rest on). Report both.
  2. The matcher is a FORM instrument and cannot see a wrong reason. The leg claims a 25/795 class-or-anchor error rate,
     and a zero wrong-reason rate **over the hand-read set only**, never over 795.
- The two seed misses: moving the read onto a one-line arm's cut line made inside-arm unreachable by construction, so
  same-line was the correct location fact. 6/8 stands as recorded. Disposition: folded into the direction leg's seed
  design (check each expected class is reachable for the row's geometry before registering it).
- **Direction-leg method, as ruled:** (a) prediction and stop integer in one commit before the count prints; (b) not a
  second syntactic matcher: mechanise the selector (the cited construct's arms and which one the stated condition picks),
  hand-read the verdict; (c) seed in the PASS direction too: invert the clause's stated branch with form intact; an
  instrument that passes that measures nothing; (d) the reachability check above.

## Limits Langston added (1585754589666484396, his reply to 1585746828257657084, re-derived at the ref)
- **Two matcher builds.** `FORM_MATCHER.mjs` differs between ac6a6fc42 (the 795-row run) and 431b6addd (the seed-set-2
  run): 36 lines, all in the seed block and usage comment; the classifier is untouched, and `FORM_MATCHER_ALL_OUT.txt` is
  byte-identical at ac6a6fc42, 431b6addd and 579972218. So the seed evidence transfers to the census output. I should have
  stated this; he hashed it.
- **The H2R hand-read was not blind:** `FORM_MATCHER_ALL_OUT.txt` predates it. The protection on the reader side is only my
  attestation in `P4_SAMPLE_OBJ5_FORM_R2H_RESULT.md`; the ordering guarantee covers the matcher side only. Not re-drawn.
- His prediction for the 56 rows (clause holds, matcher wrong, the earliest-head tie-break taking the try block) matches
  the hand-read above; the hand-read was committed at 4116a49be before his prediction was posted, so it is a match, not a test.
- **Settled (Langston 1586315490505134201, 2026-12-26).** The two messages were composed 39 s apart (1585754425438380144 at 20:21:56.917Z, 1585754589666484396 at 20:22:36.072Z), so neither saw the other and neither is "later". The claim the re-seed was to prove is already exercised: set 1 moved a read into the arm twice and both landed `inside-arm` (`FORM_MATCHER_CONTROLS_OUT.txt:81-82`, G2-10 `:1234 -> :896`, G2-12 `:1702 -> :1262`), at a classifier byte-identical to the census build (`classify`, `pass` and the class set are unchanged between 8a0821f64/ac6a6fc42 and 431b6addd/579972218; the 36-line delta is the usage comment, the `--seedset` parse, `expect` plumbing and the seed lists). The label itself has a current-build control: `FORM_MATCHER_SEEDS2_OUT.txt:77-79`, H2-5/H2-9/H2-11 originals `inside-arm (PASS)`. **What was not done is `inside-arm` under pre-registration** — a discipline gap that the form-leg bound already carries. **No re-seed** (disposition 5, citing the above). The seed figures are three, not two: **8/8 DISAGREE; 6/8 in the pre-registered class; 2/2 read-in mutants landed `inside-arm` at an identical classifier (set 1, not pre-registered).** The two set-2 misses were geometry: G2-1 cuts `signal-orchestrator.ts:706` and G2-6 cuts `active-execution-engine.ts:1206`, one-line guards whose only arm statement is the cut line, so `same-line` was the correct location. The `readIn` guard is installed in the direction leg under ruling item (d), generalised per mutation and loud in the output (`P4_DIRECTION_LEG_METHOD.md`).

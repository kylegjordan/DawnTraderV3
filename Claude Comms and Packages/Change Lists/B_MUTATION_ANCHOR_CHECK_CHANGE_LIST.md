# B-MUTATION-ANCHOR-CHECK — CHANGE LIST (Step 3 → Step 4)

change-class: non_architecture · row 5h1 · KD-214 · owner CC-INFRA
STEP: 3 of 11 done · NEXT STEP: 4 of 11 (Langston code review at the ref that carries this file)
Scope `B_MUTATION_ANCHOR_CHECK_SCOPE.md` r3 (`124c7f53e`, PROCEED `1579097927937167493`) · Pre-audit `B_MUTATION_ANCHOR_CHECK_PRE_AUDIT.md` (`c41da272e`, Step-2 PROCEED `1579108512233951343`, conditions C-1..C-4) · Langston `1579109338222694471`: no gate until the diff is pushed; C-1..C-4 fold here as Step-3 amendments; the first-run stdout is pasted whatever it says.

---

## 0. PREVIOUSLY STATED vs NOW (deltas since the pre-audit)

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Pre-audit §4: **49** harnesses | **50** rows in the manifest (48 in class, 2 out of class) | row 50 `scripts/analysis/langston-p2-rename-test.py` (B-LANGSTON-CONTEXT, `3a43d1086`) was not in the pre-audit census. The checker's discovery flagged it as unlisted (its `# ── MUTANTS:` comment at `:362` matches the content pattern); it mutates source text through `mutant(find, replace, name)` call sites and asserts each mutant's effect, so it was added as a harness in a new `calls` form rather than rejected |
| 2 | Pre-audit §4 row 20: **48** arms | **59** arms (48 EXACTLY-ONCE, 11 pinned UNCHECKED) | the census counted the literal tuples; the extractor also reaches the `drop_shape` arms built at run time, which it cannot resolve and so pins as UNCHECKED with reason |
| 3 | Pre-audit §4 row 46: *"9 literal + 16 object-path"*, partly in class | **out of class**, whole file | its 9 "literal" arms build their anchors from module variables at run time; there is no literal source-anchor arm to count. Reason recorded on the manifest row |
| 4 | P-2: discovery = names + content patterns + *"test files carrying the JS `.replace('` shape"* | the same, over `git ls-files` (10,308 tracked files), JS and TS included | the vitest hits it now finds are listed on the committed reject list with a reason each (§6) |
| 5 | P-1: *"exit non-zero on ZERO, MULTIPLE, an unpinned UNCHECKED, or a stale EXCEPTED"* | as stated, plus: exit **2** = could not run (bad args, unreadable manifest, extractor failure); `--ci` prints each finding ALSO as a `::warning::` annotation and keeps the exit code | so a CI step can tell "found drift" (1) from "the checker is broken" (2) |
| 6 | P-2 / P-8: the EXCEPTED list starts **empty** (a prediction, Langston scope condition) | **4 entries** — the prediction was wrong | the first whole-repo run found 4 broken arms (§1). Each is a finding with its own disposition (`#1271`), recorded in `excepted` with its home, never silently |
| 7 | P-4: the **green arm over the whole in-scope population** is one of the proofs | the whole-population green run is the **second CI step** (advisory until P-6); the proofs carry per-form green fixtures built from the real harnesses (C-2) | the proofs must stay blocking and hermetic (temp-dir fixtures); the whole-repo run depends on every other batch's files and is the thing P-6 flips. §5 |
| 8 | P-4: proofs = 7 cases | **28** cases, all PASS | C-1 (4 JS cases), C-2 (6 real-harness cases), pins and exceptions (6), discovery (2) |

---

## 1. FIRST RUN — stdout pasted verbatim (Langston: "whatever it says")

Run at the working tree on 2026-12-06 ~13:47 local, before any `excepted` entry existed. Exit 1.

```
#20 comms-infra/laptop/transcript-archive/mutate_dt_transcript.py: entries 59/59 · EXACTLY-ONCE 48 · UNCHECKED 11
#35 token-watch/tests/mutate_p10_tier_tail.py: entries 14/14 · EXACTLY-ONCE 13 · UNCHECKED 1
#37 token-watch/tests/mutate_p2b_fixes.py: entries 15/15 · EXACTLY-ONCE 14 · ZERO 1
#42 token-watch/tests/mutate_sampler.py: entries 12/12 · EXACTLY-ONCE 12 · ZERO 1
#45 scripts/analysis/kraken_fee_ladder_mutation_test.py: OUT OF CLASS — mutates a parsed payload by object path, not source text; no find-anchor exists to count
#46 scripts/db-map/tests/mutations.test.mjs: OUT OF CLASS — anchors are built from module variables at run time or are object paths; no literal source-anchor arm
#47 scripts/measure-gate/test-guard-result-shape.mjs: entries 21/21 · EXACTLY-ONCE 20 · UNCHECKED 1
#48 scripts/measure-gate/test-guards-obj23.mjs: entries 20/20 · EXACTLY-ONCE 18 · UNCHECKED 2
#49 scripts/measure-gate/test-guard-measurement-shape.mjs: entries 11/11 · EXACTLY-ONCE 7 · UNCHECKED 4
#50 scripts/analysis/langston-p2-rename-test.py: entries 8/8 · EXACTLY-ONCE 6 · ZERO 1 · MULTIPLE 1
discovery blind spot: a harness that matches none of these patterns is found only by adding it to the manifest.
FAIL #37 token-watch/tests/mutate_p2b_fixes.py:50 ZERO in token-watch/follow_up.py — find "            stats[\"errors\"] += 1\n        for entry in _entries_across(buckets):"
FAIL #42 token-watch/tests/mutate_sampler.py:17 ZERO in token-watch/tools/measure_followup_memory.py — find "                if count % 1000 == 0:\n                    sampler.mark(\"loop\", entries=cou"
FAIL #50 scripts/analysis/langston-p2-rename-test.py:446 MULTIPLE (2 matches) in comms-infra/langston-memory/bin/langston-memory-write — find "rm = [m.start() for m in re.finditer(retractions_pattern, body)]"
FAIL #50 scripts/analysis/langston-p2-rename-test.py:478 ZERO in comms-infra/langston-memory/bin/langston-memory-write — find "    if reader_status != \"ok\":"
RESULT: 50 harnesses (48 in class), 1294 arms: EXACTLY-ONCE 1271, ZERO 3, MULTIPLE 1, UNCHECKED 19, EXCEPTED 0; discovery over 10307 tracked files: found 50 of 50 listed, 0 unlisted; 4 finding(s)
```

**What it measured:** 4 arms across 3 harnesses no longer match exactly once. **None of the three runs in CI**, so nothing went red; each would now report a kill or a survivor for a mutant it never applied. Origins (`git log -S` on each anchor): rows 37 and 42 broken by `e4cb4ab82` (2026-12-01, P10 run bound, my own batch); row 50 by `3856f06f9` (2026-10-16, B-LANGSTON-RELIEF ledger split). P-8 makes each a finding, not a silent row: **`#1271`**, disposition 2 (§7).

## 2. CURRENT RUN — at this ref, with the four recorded in `excepted`

Exit 0.

```
#20 comms-infra/laptop/transcript-archive/mutate_dt_transcript.py: entries 59/59 · EXACTLY-ONCE 48 · UNCHECKED 11
#35 token-watch/tests/mutate_p10_tier_tail.py: entries 14/14 · EXACTLY-ONCE 13 · UNCHECKED 1
#37 token-watch/tests/mutate_p2b_fixes.py: entries 15/15 · EXACTLY-ONCE 14 · EXCEPTED 1
#42 token-watch/tests/mutate_sampler.py: entries 12/12 · EXACTLY-ONCE 12 · EXCEPTED 1
#45 scripts/analysis/kraken_fee_ladder_mutation_test.py: OUT OF CLASS — mutates a parsed payload by object path, not source text; no find-anchor exists to count
#46 scripts/db-map/tests/mutations.test.mjs: OUT OF CLASS — anchors are built from module variables at run time or are object paths; no literal source-anchor arm
#47 scripts/measure-gate/test-guard-result-shape.mjs: entries 21/21 · EXACTLY-ONCE 20 · UNCHECKED 1
#48 scripts/measure-gate/test-guards-obj23.mjs: entries 20/20 · EXACTLY-ONCE 18 · UNCHECKED 2
#49 scripts/measure-gate/test-guard-measurement-shape.mjs: entries 11/11 · EXACTLY-ONCE 7 · UNCHECKED 4
#50 scripts/analysis/langston-p2-rename-test.py: entries 8/8 · EXACTLY-ONCE 6 · EXCEPTED 2
discovery blind spot: a harness that matches none of these patterns is found only by adding it to the manifest.
RESULT: 50 harnesses (48 in class), 1294 arms: EXACTLY-ONCE 1271, ZERO 0, MULTIPLE 0, UNCHECKED 19, EXCEPTED 4; discovery over 10308 tracked files: found 50 of 50 listed, 0 unlisted; 0 finding(s)
```

The tracked-file count moved 10,307 → 10,308 between the two runs because the proofs file was added in between.

## 3. PROOFS — `node scripts/crew-tooling/test-mutation-anchor-check.mjs`, judged by exit code

Every red case is built from a green base in the same run; every fixture is a temp directory with its own `git init` (`core.autocrlf=false`); nothing in the repo is mutated.

```
PASS green — every anchor matches once: exit 0, want 0
PASS red zero — the target line was rewritten: exit 1, want 1
PASS red duplicate — the anchor now matches twice: exit 1, want 1
PASS red unparseable — the harness no longer parses: exit 1, want 1
PASS red line-number anchor, unpinned: exit 1, want 1
PASS line-number anchor, pinned — green: exit 0, want 0
PASS red stale pin — a pin that matches no arm: exit 1, want 1
PASS EXCEPTED that applies — green: exit 0, want 0
PASS red EXCEPTED that no longer applies — the anchor matches again: exit 1, want 1
PASS red stale not_harnesses entry: exit 1, want 1
PASS red unlisted harness — discovery finds a mutate_* file not in the manifest: exit 1, want 1
PASS red declared count (C-1) — manifest declares 3, harness has 2: exit 1, want 1
PASS JS green: exit 0, want 0
PASS JS red duplicate — String.replace would mutate only the first: exit 1, want 1
PASS O-3 control base — drift_mutations.py at this ref is green: exit 0, want 0
PASS O-3 positive control — the 12-02 anchor restored reads ZERO: exit 1, want 1
PASS CRLF base — guard-result-shape target as LF: exit 0, want 0
PASS CRLF — the same target as CRLF, harness unchanged: exit 0, want 0
PASS C-2 fixed target, edited in place and restored — #9 comms-infra/langston-memory/bin/mutate_memory_retry.py at this ref: exit 0, want 0
PASS C-2 identifier-mapped targets, edited in place and restored — #4 comms-infra/discord/mutate_bridge_two_workers.py at this ref: exit 0, want 0
PASS C-2 per-arm path under the harness base, edited in place and restored — #38 token-watch/tests/mutate_p4_lock.py at this ref: exit 0, want 0
PASS C-2 per-arm path under the harness base, scratch copy, several edits in one arm — #27 token-watch/tests/mutate_birthcap.py at this ref: exit 0, want 0
PASS C-2 per-arm path under the harness base, scratch copy, several edits in one arm — red: the SECOND edit of a two-edit arm (mutate_birthcap.py:137-138) no longer matches: exit 1, want 1
PASS C-2 call-site form, each helper mapped to its own file — #50 scripts/analysis/langston-p2-rename-test.py at this ref: exit 0, want 0
PASS C-1 JS single, double and no-substitution template anchors all counted: exit 0, want 0
PASS C-1 JS red — the double-quoted anchor no longer matches: exit 1, want 1
PASS C-1 JS red — a template with a substitution is UNCHECKED and unpinned: exit 1, want 1
PASS C-1 JS — the same substitution template, pinned as UNCHECKED: green: exit 0, want 0
RESULT: 28 passed, 0 failed
```

## 4. FILES

| file | what |
|---|---|
| `scripts/crew-tooling/mutation-anchor-check.mjs` (new, 272 lines) | P-1 entry point: loads the manifest, runs the extractor, counts each anchor in its target (target normalised CRLF→LF, `eol`, `match:"line"`; the anchor is never normalised), reports per harness, applies pins/exceptions, runs discovery, prints the blind spot and the RESULT line. Exit 0 clean · 1 findings · 2 could not run |
| `scripts/crew-tooling/mutation-anchor-extract.py` (new, 378 lines) | Python side, run as `python3 -I`: walks the harness `ast` (no import, no execution) for the literal tuples, the `replace(a, b)` helper calls, row 29's whole-line form, and the `calls` call-site form; decodes literals as Python does; anything non-literal → UNCHECKED with reason |
| `scripts/crew-tooling/mutation-anchor-manifest.json` (new) | P-2, the authority: 50 harness rows (target form, declared arm count, owning batch, introducing commit, CI line or null), `not_harnesses` (22 rejects with reasons), `unchecked` (10 pins, by id+line+count+reason), `excepted` (4, by id+line+target+status, each with its home) |
| `scripts/crew-tooling/test-mutation-anchor-check.mjs` (new, 205 lines) | P-4 proofs, 28 cases |
| `.github/workflows/ci.yml` (+11) | P-5: two steps after the move-ledger step (§5) |
| `1-system-manual/SYSTEM_IMPACT_MAP.md` (+1) | §9.16 row for the checker, after `move-ledger-check.mjs` |
| `1-system-manual/SYSTEM_MANUAL.md` (+8 −9) | C-4 (b): Chapter 10 "No CI/CD pipelines" bullet removed; §14.2 rewritten as "CI Integration"; ToC line names the CI gates (`#1272`) |
| `1-system-manual/RUNNING_ISSUES.md` (+19) | `#1271` OPEN, `#1272` CLOSED |
| `Claude Comms and Packages/Scope Files/B_MUTATION_ANCHOR_CHECK_PRE_AUDIT.md` (±1) | STEP line |

## 5. CI SHAPE (C-3) — and the two things Langston said he will check

```yaml
      - name: Mutation anchor check (advisory until its green arm passes) — proofs
        if: ${{ !cancelled() }}
        run: node scripts/crew-tooling/test-mutation-anchor-check.mjs
      - name: Mutation anchor check (advisory until its green arm passes)
        if: ${{ !cancelled() }}
        continue-on-error: true
        run: node scripts/crew-tooling/mutation-anchor-check.mjs --ci
```

- **`!cancelled()` survives a move-ledger failure in the same job.** A step with no `if` carries the implicit `success()`, which is false once any earlier step in the job has failed, so it would be skipped. `!cancelled()` is true after a failure and false only on cancellation. Both new steps carry it, so a red move-ledger step above them does not hide them. **NOT RE-READ** against a live failing run: the claim rests on GitHub's documented status-function semantics and on the sibling steps in the same job, which use the same form for the same reason; the first CI run at this ref will show it only if something above fails.
- **Both outputs reach stdout; the first failure cannot mask the second.** They are two steps, not one `run:` with two commands, so a red proofs step cannot stop the whole-repo run, and each step's log holds its own full output. The proofs step is blocking (a broken checker is not a warning — `198e6ddcb` precedent, pre-audit §3.3); the whole-repo step is `continue-on-error` until P-6.
- **P-6** (a second commit removing `continue-on-error` and renaming to `(blocking)`) follows the first CI run at this ref that shows both steps green, and is reviewed with this diff per the pre-audit.

## 6. STEP-2 CONDITIONS, FOLDED

- **C-1 — JS first-argument forms.** The JS extractor accepts a single-quoted, double-quoted or no-substitution template first argument; a template with `${…}` → UNCHECKED, which fails unless pinned. P-4 asserts the extracted arm count per harness against the manifest's `declared` (proof *"red declared count (C-1)"*). Four JS cases in §3: all three quote forms counted; red on the double-quoted anchor; red on an unpinned substitution template; green once pinned.
- **C-2 — every distinct target-resolution form has a green arm from a REAL harness.** Each case copies the real harness at this ref and the targets the extractor resolves for it into a fixture, and expects exit 0:

  | form in the manifest | runtime mechanic | real harness |
  |---|---|---|
  | fixed `target` | edited in place, restored in a `finally` | #9 `mutate_memory_retry.py` |
  | `targets` identifier map | edited in place and restored | #4 `mutate_bridge_two_workers.py` |
  | `base` + per-arm relative path | edited in place and restored | #38 `mutate_p4_lock.py` |
  | `base` + per-arm path, several edits in one arm (`(label, suite, [(path, find, replace), …])`, rows 27 and 35–40) | scratch copy (copytree, edit the copy) | #27 `mutate_birthcap.py`, plus a red case breaking only the SECOND edit of a two-edit arm (`:137-138`) |
  | `calls` call-site form | each helper mapped to its own file | #50 `langston-p2-rename-test.py` |

  In both runtime mechanics the anchor is counted against the checkout file, which is what the harness edits or copies. The row-50 case needed the harness's real `excepted` entries in the fixture (its two broken arms); the fixture builder now copies them.
- **C-3 — two CI steps, proofs blocking, new steps `!cancelled()`.** §5.
- **C-4 (b) — edit the body, do not stack a correction.** System Manual rewritten in place; the error and the dates recorded in `#1272` and in this commit message.

## 7. FINDINGS AND DISPOSITIONS

- **`#1271` OPEN** — the four broken arms of §1. DISPOSITION: added to existing batches (2), owner CC-INFRA: rows 37 and 42 → `B-TOKEN-WATCH-FOLLOWUP-MEMORY` Step 9 (re-aim, re-prove the kills); row 50 → `B-LANGSTON-CONTEXT` (re-aim before the harness next runs). While they sit in `excepted`, the CI step stays green on these four and fails on any new break; once an anchor is re-aimed the exception stops applying and fails as stale, which forces its removal (proof *"red EXCEPTED that no longer applies"*).
- **`#1272` CLOSED** — the System Manual said there was no CI from Batch 40 (`02e18f208`, 2026-03-30) until now. DISPOSITION: folded into this batch (1), C-4 (b).

## 8. JUDGEMENT CALLS THE REVIEWER SHOULD SEE

- **CRLF (scope condition 2, target-only).** The proof uses row 47 (`test-guard-result-shape.mjs` → `guard-result-shape.mjs`). Its arm at `:122` carries `\n` as a **source escape** inside the anchor; the harness is left byte-for-byte unchanged and only the target is converted to CRLF. With target normalisation the run stays 20/20 EXACTLY-ONCE + 1 pinned, exit 0 — the measure-gate instance-1 artefact of `#1261` reproduced and closed. Normalising the anchor too would have hidden a real CR in an anchor; it is deliberately not done.
- **`scripts/measure-gate/test-hook-selftest.mjs` — reconsidered at Step 3 as the pre-audit promised: still not a harness.** It breaks a fixture by writing a changed settings object or deleting a hook file in a temp clone-shaped directory; it holds no find-anchor to count. The discovery patterns do not match it, so it needs no reject entry.
- **vitest fences.** Four vitest tests mutate source text and run in CI (`ci.yml:156`); each asserts the mutant differs from the original, so a ZERO anchor (a no-op replace) turns the test red on its own. They are on the reject list with that reason. **The residual is stated in the reason itself: a MULTIPLE anchor does not self-detect there** (the replace mutates the first match and the mutant still differs). Bringing them in would need a TS extractor; not in this scope. Eight further vitest hits build test input with `.replace` and are rejected as not mutations. `scripts/db-helper-retire/tests/validator.test.mjs` is rejected on the same self-detection argument.
- **Out-of-class rows 45 and 46** print `OUT OF CLASS` with their reason on every run, so they stay visible instead of silently uncounted.

## 9. HONEST RESIDUAL

- The checker proves each anchor matches **exactly once**; it does not prove the mutant is killed. A harness can still mutate the right line and assert nothing.
- **Blind spot, printed with every result:** a harness that matches none of the discovery patterns is found only by adding it to the manifest.
- UNCHECKED arms (19 at this ref, 10 pins — several pins cover more than one arm via `count`) are pinned, not counted: a regex, a run-time-computed anchor or a helper-built mutation can drift unseen.
- The proofs run under the CI runner's Python and Node; no other interpreter version was exercised.

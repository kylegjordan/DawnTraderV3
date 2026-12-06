# B-MUTATION-ANCHOR-CHECK — CHANGE LIST (Step 3 → Step 4, re-landed after CHANGES-NEEDED)

change-class: non_architecture · row 5h1 · KD-214 · owner CC-INFRA
STEP: 4 of 11 — CHANGES-NEEDED `1579126729166032977` folded (§10) · NEXT STEP: 4 of 11 re-review at the re-landed sha + fresh CI there, then 5 of 11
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
| 9 | this file §3 at `ee77386aa`: **28** proof cases | **35**, all PASS, exit 0 | Step-4 F-1: the two CRLF cases are replaced by nine F-1 cases (§3, §10) |
| 10 | §2 at `ee77386aa`: whole-repo run **0 findings over 10,308 files** | **0 findings over 10,314 files**, exit 0; arms unchanged at **1,294** | the files added since by other sessions; and at `ee77386aa` the run in fact reported 3 unlisted harnesses — the checker's own three files — which §2 did not show (next row) |
| 11 | manifest `not_harnesses`: **22** | **25** | discovery nominated `mutation-anchor-check.mjs`, `mutation-anchor-extract.py` and `test-mutation-anchor-check.mjs` (they carry the patterns they search for); each now rejected with that reason |
| 12 | manifest row 11: `"eol": "crlf"` | **no `eol` field anywhere** — a row carrying one now FAILS as stale | F-1: a target's line ending is read from `.gitattributes` through git, never asserted by the manifest |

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

## 2. CURRENT RUN — at the working tree (not a ref), with the four recorded in `excepted`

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
RESULT: 50 harnesses (48 in class), 1294 arms: EXACTLY-ONCE 1271, ZERO 0, MULTIPLE 0, UNCHECKED 19, EXCEPTED 4; discovery over 10314 tracked files: found 50 of 50 listed, 0 unlisted; 0 finding(s)
```

Re-run at the re-landed working tree after the F-1 fold (2026-12-06). The tracked-file count was 10,307 at the first run, 10,308 at `ee77386aa` (the proofs file) and 10,314 then (other sessions' files). **These are working-tree runs, not runs at a ref:** the discovery count reads the index, which carries whatever had been pulled. Re-run again with P-6/P-7 in the tree (§11): same arm counts, exit 0, discovery over 10,338 tracked files. **The run of record at a ref is the CI step in §11.**

## 3. PROOFS — `node scripts/crew-tooling/test-mutation-anchor-check.mjs`, judged by exit code plus output shape (since §11)

Every red case is built from a green base in the same run; every fixture is a temp directory with its own `git init` (`core.autocrlf=false`) and a copy of the repo's real `.gitattributes`, so the attribute the checker reads in a fixture is the one it reads in the repo; nothing in the repo is mutated.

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
PASS F-1 base — guard-result-shape target as LF, attribute lf: exit 0, want 0
PASS F-1 — the same target written CRLF, attribute still lf: the bytes on disk do not decide: exit 0, want 0
PASS F-1 red (iv) — target attributed crlf: the :122 LF-only anchor reads ZERO: exit 1, want 1
PASS F-1 red (iii) — no eol attribute on a target whose anchor spans a line break: exit 1, want 1
PASS F-1 red — a manifest row still carrying the retired `eol` field: exit 1, want 1
PASS F-1 — #11 keyholder .ps1 resolve crlf from .gitattributes; the literal-CRLF arms match: exit 0, want 0
PASS F-1 red — the same .ps1 pinned lf: the literal-CRLF arms read ZERO: exit 1, want 1
PASS F-1 — #29 match:"line" green at lf: exit 0, want 0
PASS F-1 — #29 match:"line" with its target attributed crlf: whole lines still counted (split on CRLF or LF): exit 0, want 0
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
RESULT: 35 passed, 0 failed
```

## 4. FILES

| file | what |
|---|---|
| `scripts/crew-tooling/mutation-anchor-check.mjs` (new, 302 lines) | P-1 entry point: loads the manifest, runs the extractor, counts each anchor in its target (target normalised to the `eol` git reports for it — one batched `git check-attr -z --stdin eol` — and `match:"line"` split on CRLF or LF; the anchor is never normalised), reports per harness, applies pins/exceptions, runs discovery, prints the blind spot and the RESULT line. Exit 0 clean · 1 findings · 2 could not run |
| `scripts/crew-tooling/mutation-anchor-extract.py` (new, 378 lines) | Python side, run as `python3 -I`: walks the harness `ast` (no import, no execution) for the literal tuples, the `replace(a, b)` helper calls, row 29's whole-line form, and the `calls` call-site form; decodes literals as Python does; anything non-literal → UNCHECKED with reason |
| `scripts/crew-tooling/mutation-anchor-manifest.json` (new) | P-2, the authority: 50 harness rows (target form, declared arm count, owning batch, introducing commit, CI line or null), `not_harnesses` (25 rejects with reasons), `unchecked` (10 pins, by id+line+count+reason), `excepted` (4, by id+line+target+status, each with its home) |
| `scripts/crew-tooling/test-mutation-anchor-check.mjs` (new, 230 lines) | P-4 proofs, 35 cases |
| `.gitattributes` (+13) | F-1 (i): `comms-infra/laptop/ssh-keyholder/*.ps1 text eol=crlf`, `.claude/hooks/** text eol=lf`, and lf pins for the three remaining targets whose anchors span a line break (`transcript-archive/*.py`, `cc-wake-filter.py`, `scripts/obs-windows.py`). The blobs are already LF, so no blob changes |
| `Change Lists/B_TOKEN_WATCH_FOLLOWUP_MEMORY_CHANGE_LIST.md` (+11) | F-2: rows 37/42 named as OPEN AT CLOSE in the receiving batch |
| `Batch Completion/B_LANGSTON_CONTEXT_PROGRESS_REPORT.md` (+1) and `SPRINT_TO_LIVE_PLAN.md` row 8 | F-2: row 50's two arms named in the receiving batch's record and on its plan row |
| `.github/workflows/ci.yml` (+11) | P-5: two steps after the move-ledger step (§5) |
| `1-system-manual/SYSTEM_IMPACT_MAP.md` (+1) | §9.16 row for the checker, after `move-ledger-check.mjs` |
| `1-system-manual/SYSTEM_MANUAL.md` (+8 −9) | C-4 (b): Chapter 10 "No CI/CD pipelines" bullet removed; §14.2 rewritten as "CI Integration"; ToC line names the CI gates (`#1272`) |
| `1-system-manual/RUNNING_ISSUES.md` (+19) | `#1271` OPEN, `#1272` CLOSED |
| `Claude Comms and Packages/Scope Files/B_MUTATION_ANCHOR_CHECK_PRE_AUDIT.md` (±1) | STEP line |

## 5. CI SHAPE (C-3) — and the two things Langston said he will check

```yaml
      # SUPERSEDED BY §11 (P-6, d2204525f): continue-on-error is removed and both steps are named
      # "Mutation anchor check (blocking)". This block is the Step-3 shape, kept as the record of what was reviewed then.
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
- **P-6** (a second commit removing `continue-on-error` and renaming to `(blocking)`) follows the first CI run at the reviewed ref whose whole-repo step has **`outcome: success`** — read from the step, not the job: with `continue-on-error` a failed step reads `outcome: failure` but `conclusion: success`, so the job colour is green whatever the checker did. The P-6 commit cites that run id and the step's `outcome`. **The same flag also swallows exit 2** — a checker that cannot run would show green until P-6. (Langston Step 4, accepted.)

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

- **Line endings (scope condition 2) — CORRECTED at Step 4 (F-1).** At `ee77386aa` the checker stripped CRLF from every target and re-added it only where a manifest row said `eol: "crlf"`; nothing measured the checkout, and the CRLF proof's `want 0` on row 47 was a false pass (the harness reads with no newline translation, so its `:122` LF-only anchor does not apply to a CRLF target). **Now:** the property lives on the target and is read from git (`git check-attr eol`); an anchor containing `\r` or `\n` makes its target's line ending load-bearing, and a load-bearing target with no `eol` attribute fails; a manifest `eol` field fails as stale. The anchor is still never normalised (a real CR in an anchor stays visible). The row-47 CRLF case is now red (iv).
- **`scripts/measure-gate/test-hook-selftest.mjs` — reconsidered at Step 3 as the pre-audit promised: still not a harness.** It breaks a fixture by writing a changed settings object or deleting a hook file in a temp clone-shaped directory; it holds no find-anchor to count. The discovery patterns do not match it, so it needs no reject entry. **And it cannot have one:** the checker fails any non-glob `not_harnesses` path that discovery never nominates (`staleRejects`, `mutation-anchor-check.mjs:191`), so **the manifest structurally cannot record "we looked and it is not one" about a file the patterns do not reach.** That is an enumerator blind spot in the register, not in the checker; the next reader who tries to add it will see the entry fail as STALE.
- **vitest fences.** Four vitest tests mutate source text and run in CI (`ci.yml:156`); each asserts the mutant differs from the original, so a ZERO anchor (a no-op replace) turns the test red on its own. They were on the reject list with that reason. **The residual was stated in the reason itself: a MULTIPLE anchor did not self-detect there** (the replace mutates the first match and the mutant still differs). P-7 closed it inside the four tests (§11) and the four rows came off the reject list. Bringing them into this checker would need a TS extractor; not in this scope. Eight further vitest hits build test input with `.replace` and are rejected as not mutations. `scripts/db-helper-retire/tests/validator.test.mjs` is rejected on the same self-detection argument.
- **Out-of-class rows 45 and 46** print `OUT OF CLASS` with their reason on every run, so they stay visible instead of silently uncounted. Langston re-read both at Step 4 and confirmed the reasons (row 46's `catalog.sql` arm self-detects a ZERO).

## 9. HONEST RESIDUAL

- The checker proves each anchor matches **exactly once**; it does not prove the mutant is killed. A harness can still mutate the right line and assert nothing.
- **Blind spot, printed with every result:** a harness that matches none of the discovery patterns is found only by adding it to the manifest.
- UNCHECKED arms (19 at this ref, 10 pins — several pins cover more than one arm via `count`) are pinned, not counted: a regex, a run-time-computed anchor or a helper-built mutation can drift unseen.
- The proofs run under the CI runner's Python and Node; no other interpreter version was exercised.
- **The checker reads a target's line ending from its git attribute, not from how each harness opens the file.** A harness that reads in Python text mode translates CRLF to LF, so on a crlf-attributed target it could apply an LF anchor the checker reports as ZERO (a false red, never a false green). Only row 11 has a crlf target today, and its harness reads binary. Stated, not fenced.
- **Glob entries in `not_harnesses` are never checked for staleness** — only exact paths are (`mutation-anchor-check.mjs:196` at `d2204525f`: `const staleRejects = rejects.filter((x) => !x.path.includes('*') && !used.has(x.path))`; it read `:191` before P-7's commit moved it).
- **vitest fences — a MULTIPLE anchor went unseen by both instruments (CLOSED by P-7, §11; what is still unreached is at the end of this bullet).** In the four vitest tests then on the reject list, a find-anchor that matches twice mutates only the first match; the mutant still differs, the fence passes, and this checker does not count TS anchors. That is the class this checker exists for. **DISPOSITION: (2) added to an existing batch — THIS batch, as item P-7:** each of the four fences (`b8c-off-removal`, `b-orchestrator-routes-removal`, `b-symbol-class-identity-duplicate-gate`, `b-symbol-class-identity-fu2`) gains an exactly-once assertion on its anchor before it mutates, so a MULTIPLE turns that test red on its own, as a ZERO already does. A test-only change inside the four files, no TS extractor; reviewed with the P-6 commit, after this re-review and before Step 10. Langston ruled it in scope (PROCEED `1579144116846071824`); done in §11. **Still unreached:** this checker reads no TS, so a NEW vitest fence is in view only if its first `.replace(` / `.replaceAll(` argument is one of the three shapes discovery matches since F-A — a string literal, a call to `once(`, or a bare identifier followed by a comma (then discovery reports it unlisted); a member-expression or otherwise computed first argument, or a fence that mutates through a helper, is found only by hand. The four P-7 asserts guard only the four files they are in, and since F-G (§13) each of the six self-asserting rows is re-checked for still holding its assertion. *(Amended in place by F-F; it read "only if it uses a literal-first-argument `.replace(`", which F-A made false.)*
- **`b8c-off-removal`: a MULTIPLE anchor reds through a non-collision, not directly.** Its three `once()` calls sit inside `expect(() => …).toThrow(/OFF/ | /midpoint/ | /sided result/)`, so the `expected N to be 1` assertion error is caught by the outer `toThrow` and reds as a regex mismatch. It is deterministically red only because none of those three regexes can match `expected N to be 1` (Langston, Step 5 PROCEED `1579158576293744651`, item 3).
- **The blocking arm has never failed a job, and the `::error::` path has no case.** The whole-repo step has only ever run at 0 findings, and no proof invokes `--ci`; the red arms are proved by the suite on synthetic inputs, never by a red Test Suite job. **This green may not be cited as evidence that a real finding fails Test Suite** (Langston item 4).
- **The four `excepted` arms** carry free-text homes the checker never validates, with no deadline. They are now named in both receiving records (§10 F-2); the exception clears only by going stale and failing, never by going quiet.


## 10. STEP-4 CHANGES-NEEDED (`1579126729166032977`) — FOLDED

| Langston item | what changed | where |
|---|---|---|
| **F-1 (i)** pin the load-bearing line endings in git | `.gitattributes` +13: keyholder `*.ps1` crlf, `.claude/hooks/**` lf, and lf for the three other targets the predicate found | `.gitattributes` tail |
| **F-1 (ii)** resolve each TARGET's eol through git; fail on disagreement | `eolAttrs()` — one batched `git check-attr -z --stdin eol` over all targets; a path git cannot answer throws ⇒ exit 2 "could not run". The manifest `eol` field is retired and fails as stale, so there is nothing left to disagree | `mutation-anchor-check.mjs` |
| **F-1 (iii)** an anchor with `\r`/`\n` makes eol load-bearing; load-bearing must be pinned | `eolLoadBearing()`; a load-bearing target whose attribute is not `lf` or `crlf` is a finding | same |
| **F-1 (iv)** `:144` becomes red | the row-47 crlf case now expects exit 1 | proofs |
| **F-1 latent** `match:"line"` + crlf | split on `/\r?\n/`; green proof at crlf | `countAnchor`, proofs |
| **F-2** name the excepted arms in the RECEIVING records | rows 37/42 → `B_TOKEN_WATCH_FOLLOWUP_MEMORY_CHANGE_LIST.md` "Step 9 — OPEN AT CLOSE"; row 50 → `B_LANGSTON_CONTEXT_PROGRESS_REPORT.md` §4 and `SPRINT_TO_LIVE_PLAN.md` row 8. Each states the arm has not run since it broke and cannot be discharged unexercised (`#661` leg 3) | the three records |
| **P-6 reads `outcome`**, and exit 2 is swallowed until then | §5 | this file |
| **(b) vitest MULTIPLE** to §9 with an explicit disposition | §9 | this file |
| **(c)** rows 45/46 | confirmation recorded | §8 |
| **(d)** register blind spot | §8 | this file |
| **Housekeeping** — deadline | declared-`open` row filed in `GOVERNANCE_EXCEPTIONS` at `2ae6fd5c5`; retired in place at Step 11 | — |

**Measured at the re-landed working tree:** proofs 35/35, exit 0; whole repo 1,294 arms, 0 findings, exit 0 (§2, §3). The five new attribute lines cover the targets the (iii) predicate marked load-bearing and that no existing rule reached; proof *F-1 red (iii)* shows an unpinned load-bearing target fails. **NOT RE-READ:** the whole-repo run was not repeated with the new pins removed.

## 11. P-6 + P-7 + STEP-4 RE-REVIEW FINDINGS (PROCEED `1579144116846071824`) — ONE COMMIT

| item | what changed | where |
|---|---|---|
| **P-6** the whole-repo run blocks | `continue-on-error` removed; step renamed `Mutation anchor check (blocking)`; both steps keep `if: ${{ !cancelled() }}` so a red proofs step does not hide the whole-repo result | `.github/workflows/ci.yml` |
| **P-6** findings print as errors | `::warning::` → `::error::` under `--ci` | `mutation-anchor-check.mjs` |
| **P-7** exactly-once in the four vitest fences | 12 mutating arms now assert their anchor occurs once before replacing: `b8c-off-removal` 3, `b-orchestrator-routes-removal` 1, `b-symbol-class-identity-duplicate-gate` 5, `b-symbol-class-identity-fu2` 3 | the four test files |
| **P-7** duplicate-gate scoping | its three F-1/F-2 anchors occur 4, 3 and 1 times in the whole of `storage.ts`, so a whole-file assert would be red on a correct tree. Those arms are scoped to the `hasActivePair` body that `gateFindings` grades (the body is itself asserted once) and the mutated body is spliced back at its one position | `b-symbol-class-identity-duplicate-gate.test.ts` |
| **P-7** manifest | the four `not_harnesses` rows are **REMOVED, not reworded** — deviation from condition 1 ("update the four reject reasons"), stated here: once the fences call `.replace(once(...))` they no longer match discovery's literal-first-argument pattern, so the checker reported all four rows STALE (exit 1). A reworded row would still fail as stale. 21 rows remain | `mutation-anchor-manifest.json` |
| **finding (a)** crash class exits 2 | `typescript` is imported dynamically; `run()` throws `typescript could not be loaded: …` and main maps it to exit 2 `could not run`. Before, the static import failed at module link time: exit 1, no output — indistinguishable from a finding | `mutation-anchor-check.mjs` |
| **finding (b)** red cases check their output | `judge()` requires, besides the exit code: exit 0 → a `RESULT:` line; exit 1 → a `RESULT:` line AND a `FAIL ` line; exit 2 → `could not run` | `test-mutation-anchor-check.mjs` |

**Measured (working tree, 2026-12-06):**
- **Proofs:** `RESULT: 37 passed, 0 failed`, exit 0 — the 35 before plus two: a control (the fixture the isolated copy reads is green through the real checker) and the crash class (the checker copied to a temp directory with no `node_modules` above it: exit 2, `could not run`, names typescript).
- **P-7 mutation proof:** in each of the four fences an anchor was duplicated in its source; each test went red with `expected 2 to be 1`. Restored; 4 files / 26 tests pass.
- **Finding (b) mutation proof:** the harness run against a stub checker that only does `process.exit(1)`. Suite exit 1; 14 `FAIL` lines, 10 of them `want 1, output lacks /^RESULT: /m and /^FAIL /m` — red cases that the old exit-code-only judge would have scored PASS. The run then stopped with `ENOENT … comms-infra/staging/tests/drift_mutations.py`: the O-3 cases read real repo files, absent under the temp copy's root. That is an artefact of where the mutant was run, after the synthetic red cases had been judged; it is not a case the proof covers.
- **Whole repo:** exit 0, `1294 arms: EXACTLY-ONCE 1271, ZERO 0, MULTIPLE 0, UNCHECKED 19, EXCEPTED 4; discovery over 10338 tracked files: found 50 of 50 listed, 0 unlisted; 0 finding(s)`.
- **CI at the ref:** run id and both step outcomes are in the Step-4 dispatch for this commit (they cannot be written into the commit they grade).

**Row-11 residual (named on `B-CREW-ACCESS-HARDEN`'s record at Step 10):** the keyholder `*.ps1` blobs hold 0 CR bytes and are now attributed `eol=crlf`. A laptop working copy checked out before the attribute keeps LF until it is re-checked-out or renormalised; on such a copy the literal-CRLF mutants do not apply while this checker (which reads the attribute) reads green.

## 12. STEP-8 FINDINGS F-A + F-C (`1579161135335342141`) — ONE INCREMENT, ONE CI RUN

| item | what changed | where |
|---|---|---|
| **F-A** discovery sees the P-7 fences | `JS_CONTENT_RX` matches three first-argument shapes of `.replace(` / `.replaceAll(`: a string literal (P-2), a call to the exactly-once helper `once(`, and a bare identifier followed by a comma (an anchor held in a variable) | `mutation-anchor-check.mjs:168` |
| **F-A** the fences become exact rows | nine exact `not_harnesses` rows, each one a file the widened pattern now discovers (an exact row that discovery does not hit fails as STALE, so each row is its own positive control) — P-7 self-asserting fence: `b8c-off-removal`, `b-symbol-class-identity-fu2`, `b-symbol-class-identity-duplicate-gate`, `b-orchestrator-routes-removal`; self-asserting by its own count: `b-symbol-class-identity-g1-readers` (`swap()` asserts the count is 1), `system-alert-file-lock` (split length 2); fixture text, not a source file: `governance-checker/poller.test.mjs`; path-stripping, not mutation: `b-sizing-legacy-deletion-fence`, `b79-0n-hygiene-null-reason-import-hygiene` | `mutation-anchor-manifest.json` |
| **F-C** no out-of-class lane | harness rows 45 (`kraken_fee_ladder_mutation_test.py`) and 46 (`db-map/tests/mutations.test.mjs`) move to `not_harnesses`, each keeping its reason plus "(was harness row N, out-of-class lane retired by F-C)"; a harness row whose `lang` is not `py` or `js` is now a finding; the summary drops "(N in class)" | checker `:242`, `:291`; manifest |
| **F-C** the schema is asserted | `MANIFEST_SCHEMA = 'mutation-anchor-manifest/1'`; `run()` throws on any other value, so a manifest of another shape exits 2 `could not run` and is never half-read | checker `:169`, `:213` |
| proofs | six cases: `.replace(once(` unlisted (red) · `.replace(<identifier>,` unlisted (red) · the same listed (green) · a member-expression first argument not discovered (green — the stated limit, pinned so a widening shows) · an `out-of-class` row (red) · a manifest of schema `/0` (exit 2) | `test-mutation-anchor-check.mjs` |

**Correction to Langston's count (re-derived at the code):** three of the four P-7 fences call `.replace(once(...))`; the fourth, `b-orchestrator-routes-removal.test.ts:102-105`, asserts the count inline and then calls `src.replace(anchor, …)` with the anchor in a variable. The `once(` shape alone would have left its exact row STALE; the identifier shape is what reaches it. The same shape also reaches the other five files above, which is why there are nine rows, not four.

**Measured (working tree, 2026-12-06):**
- **Proofs:** `RESULT: 43 passed, 0 failed`, exit 0 — the 37 before plus the six above.
- **F-A mutation proof:** `JS_CONTENT_RX` put back to the string-literal shape only; suite exit 1, `RESULT: 40 passed, 3 failed` — the two unlisted cases read exit 0 (`0 unlisted`) and the listed case read STALE. Restored; 43 pass.
- **Whole repo:** exit 0, `RESULT: 48 harnesses, 1294 arms: EXACTLY-ONCE 1271, ZERO 0, MULTIPLE 0, UNCHECKED 19, EXCEPTED 4; discovery over 10348 tracked files: found 48 of 48 listed, 0 unlisted; 0 finding(s)`. *(Corrected by F-E: this line first read 10,344, the count in my working tree; at `83085305b` the tracked-file count is 10,348, which is what Langston measured and what CI reads.)*

**PREVIOUSLY STATED: 50 harnesses (48 in class), 21 `not_harnesses` rows. NOW: 48 harnesses, 32 `not_harnesses` rows. REASON: F-C moved rows 45 and 46 to `not_harnesses`; F-A added nine exact rows.** The arm count is unchanged (1,294): rows 45 and 46 never contributed arms.

**Superseded in this file:** §8's "Out-of-class rows 45 and 46 print `OUT OF CLASS` …" (that lane no longer exists). §1-§3 and §11 keep their outputs as run at the time.

**Residuals added:**
- **Discovery's JS content pattern does not match a member-expression first argument** (`src.replace(cfg.anchor, …)`) or any other computed one. A JS test written that way is found only by its filename or by being listed. The proof pins this as green so a later widening shows as a changed case.
- **F-D (Langston, Step 8): a JS row's `declared` counts container ENTRIES, not mutating arms.** On the one row where it is set today (id 47) the two are 1:1; a JS harness whose entry makes two edits would read 1 against 2 arms. Recorded here; not changed in this increment.

## 13. STEP-4 DELTA REVIEW FINDING F-G (`1579181027576914108`) — ONE INCREMENT

Langston PROCEED on F-A + F-C at `83085305b`, re-derived in his own clone (43 proofs, F-A mutation red 3, whole repo 0 findings, CI of record `47672844525`). He added F-G as an item on this batch: **six `not_harnesses` rows are excused because the file counts its own anchor, and nothing re-checked that the count is still there.** Delete the count and the row stays green while the fence loses exactly the MULTIPLE protection this checker exists to give.

| item | what changed | where |
|---|---|---|
| **F-G** a row names the text its reason rests on | optional `requires` on a `not_harnesses` row: strings the file must still contain. Re-checked in discovery every run, on the file's LF-normalised text; a missing string is a finding (`no longer contains its required text … (F-G)`) | checker `:171-177`, `:192`, `:207-212`, `:317` |
| **F-G** the field is validated before discovery | `requires` must be a non-empty list of non-empty strings; it is refused on a glob row (a glob names no one file); a reason matching `/self-asserting/i` with no `requires` is a finding | checker `:300-308` |
| **F-G** the six rows | `b8c-off-removal` (`:114`), `b-symbol-class-identity-fu2` (`:175`), `b-symbol-class-identity-duplicate-gate` (`:74`) — each its whole `once` helper line; `b-orchestrator-routes-removal` (`:104`) — its inline `expect(src.split(anchor).length - 1).toBe(1);`; `b-symbol-class-identity-g1-readers` — its `count` helper (`:28`) AND the assertion that uses it (`:86`); `system-alert-file-lock` (`:208`) — `expect(source.split(comparison)).toHaveLength(2);`. Every string verified present exactly once at `origin/migration/aws-supabase` with `git grep -n -F` before it was written | `mutation-anchor-manifest.json` |
| poller row reason (Langston's offer) | the `governance-checker/poller.test.mjs` row now cites why it is a fixture: the replaced value is `H5 = PLAN_LINE.s5Header` (`:1032`) and the text it edits is built by `planFixture()` (`:1034`) from that same H5. Reason text only; it claims no in-file count, so it carries no `requires` | manifest |
| proofs | five cases, each red judged on its own F-G message as well as its exit code (a new optional `also` list on `judge()`/`expect()`, so a red cannot pass by failing for another reason): a self-asserting row whose file holds its text (green) · the same file with the assertion deleted (red) · a self-asserting reason with no `requires` (red) · `requires` on a glob row (red) · `requires: []` (red). The F-A listed-identifier case's reason changed from `self-asserting fence` to `builds test input, mutates nothing` — under F-G the old wording would itself have been a finding | `test-mutation-anchor-check.mjs` |

**Measured (working tree, 2026-12-06, before the commit — an index equal to `83085305b`'s tree, 10,348 files; see the F-G review note below):**
- **Proofs:** exit 0, `RESULT: 48 passed, 0 failed` — the 43 before plus the five above.
- **Whole repo:** exit 0, `RESULT: 48 harnesses, 1294 arms: EXACTLY-ONCE 1271, ZERO 0, MULTIPLE 0, UNCHECKED 19, EXCEPTED 4; discovery over 10348 tracked files: found 48 of 48 listed, 0 unlisted; 0 finding(s)`.
- **Real-file control:** `b-orchestrator-routes-removal.test.ts` copied aside, its line 104 (`expect(src.split(anchor).length - 1).toBe(1);`) deleted, whole repo run: exit 1, one finding — `FAIL discovery: not_harnesses entry server/tests/unit/b-orchestrator-routes-removal.test.ts no longer contains its required text "expect(src.split(anchor).length - 1).toBe(1);" — the reason it is not a harness is no longer true (F-G)`. Restored by copy; `git diff --quiet` on the file clean.
- **Mutation of the checker:** the `d.unmet` reporting line (`:317`) commented out; proofs exit 1, `RESULT: 47 passed, 1 failed` — exactly `F-G red — the same row after the in-file assertion is deleted: exit 0, want 1`. Restored by copy; `cmp` identical.

**PREVIOUSLY STATED: proofs 43. NOW: 48. REASON: the five F-G cases.** Harness, arm and file counts unchanged.

**Residual added (Langston's limit, stated):** `requires` proves the assertion is still WRITTEN in the file — **including written inside a comment** (Langston's probe P5: the required text present only in a `//` line, the live assertion deleted, is green) — not that it runs or that every mutating arm CALLS it. An arm that stops going through `once(` — or a new arm added without it — leaves the row green. Presence only, by design; closing that would need a TS reader, which this checker does not have (§9).

### 13a. Langston's F-G review (`1579194308358185073`) — PROCEED, three notes

PROCEED on F-G at `db2de07ce`, re-derived himself (six `requires` strings each exactly once at the cited lines; nine probes of his own; the `:317` mutant kills exactly the deletion case; a row whose file stops being discoverable goes red as `STALE`). Card `Review = Approved`. His three notes, none blocking Step 10:

1. **The file count.** He measured **10,350** tracked files at `db2de07ce` (review tree and GitHub tree API agree). My §13 figure of 10,348 was measured BEFORE the commit, on an index equal to `83085305b`'s tree; the pull that rebased F-G brought in `91001451d`, which added two files (`1-system-manual/pm/decisions/2026-12-06_row124b-scan-cycle-done-…txt.gz` and `…scan-eval-done-…txt.gz`). Re-measured at `db2de07ce` in my clone (HEAD = `db2de07ce`; `git ls-tree -r` = `git ls-files` = 10,350): **exit 0, `48 harnesses, 1294 arms: EXACTLY-ONCE 1271, ZERO 0, MULTIPLE 0, UNCHECKED 19, EXCEPTED 4; discovery over 10350 tracked files: found 48 of 48 listed, 0 unlisted; 0 finding(s)`**; proofs `48 passed, 0 failed`. So it was Langston's first reading: the quoted run was not at this ref. Discovery's population at the reviewed ref is the full tree. **PREVIOUSLY STATED: 10,348. NOW: 10,350 at `db2de07ce`. REASON: §13's run was at the pre-pull base; the two added files are `.txt.gz` and outside discovery's patterns.** §12's 10,348 stands — it is stated for `83085305b`, and that tree holds 10,348.
2. **Presence survives commenting-out** — folded into the residual above and into the checker comment.
3. **The obligation is opt-in by wording.** The checker comment at `:171-174` stated a broader rule (any reason resting on a file property names it) than the code enforces (the word `self-asserting`), and 26 of the 32 `not_harnesses` rows carry no `requires`: eight of them (rows 2, 3, 4, 8, 10, 30, 31 and 32) cite a specific line or construct in the excused file, and the eight vitest rows (11-18) rest on a file property ("its .replace builds test input") without citing a line, so how many rows "rest on a file property" depends on the predicate used. Narrowed the comment to the self-asserting COUNT claim and stated the wording limit there; no code change. Widening the gate would need a reason vocabulary the manifest does not have.

# B-CONVERSATION-INDEX — Step 4 change list: the Step 6 offline code (laptop only; nothing installed)

**Ref.** Topic `migration/infra-convindex-step3`, review range `a3361b78a5cff12b62c6c3ebd74806dc9391438b..a01c0b730f4438b4db3973b033380d06d0449fed` (base = the commit carrying your r13 PROCEED, `1585609391669780504`). **OFF-BRANCH:** not on `migration/aws-supabase`; read it with `dt-review show <sha> <path>`. It stays off the review branch until PM's release-done and Kyle's go for installs; landing it installs nothing (the laptop copy is written only by `install_bin.py` from a reviewed sha).

## Dispatch header
| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `architecture` (scope header, line 3) |
| ii | DOC SET (architecture) | SCOPE present `Scope Files/B_CONVERSATION_INDEX_SCOPE.md` · PRE_AUDIT present `Scope Files/B_CONVERSATION_INDEX_PRE_AUDIT.md` (both on the review branch) · COMPLETION_REPORT absent, Step 11 · BATCH_CATALOG absent, Step 10 · PHASE_HISTORY absent, Step 10 · SYSTEM_MANUAL absent, Step 10 (owed: the capture, the redactor digest, the C-4 fallback) · SYSTEM_IMPACT_MAP absent, Step 10 (owed: Transcript Archive entry gains the Codex capture leg, the run lock module, the open set, the installer) · CHANGES_AND_FIXES judged at Step 10 · RUNNING_ISSUES judged at Step 10 · PHASE_19_PLAN N/A, no row there · SPRINT_TO_LIVE_PLAN row 5b, REQUIRED at close · MEMORY files REQUIRED at close · task list REQUIRED at close |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_CONVERSATION_INDEX_PRE_AUDIT.md`; the Step 6 build plan r1-r18 is `Change Lists/B_CONVERSATION_INDEX_STEP6_PLAN.md` |

**Gate run (BLOCKER-6, C-21, C-24):** `Change Lists/B_CONVERSATION_INDEX_STEP6_RECEIPTS.md`, last section, at `a01c0b730f4438b4db3973b033380d06d0449fed`: 17 gates exit 0, 34 graded files hashed before and after and equal to the blob, VERDICT PASS (capture mutants 44/44, run 51/51, trigger 56/56, archive 83/83, transcript 60/60, secret hashes 35/35, fences 5/5, class6 11/11; all suites 0 failed). The commit carrying this file changes only the two Change List files, so the code tree it carries equals `a01c0b730f4438b4db3973b033380d06d0449fed`. Re-derive any FILE line with `dt-review show a01c0b730f4438b4db3973b033380d06d0449fed <path> | sha256sum`.

**Delivery: four parts, one gate each** (your 15-minute ceiling). Each part is a self-contained diff; nothing in a later part changes an earlier part's ruling except Part 4's change to the capture's readable check (named there).

## Part 1 — capture inside the archive run, under its lock (`fdc088680`, `41b821ec4`, `232f8feb7`)
Production files: `conversation-index/ci_codex_capture.py`, `transcript-archive/dt_runlock.py` (new), `dt_archive_run.py`, `dt_archive.py`, `dt_transcript.py`.
- Readable copy durable (tmp + fsync + rename; manifest the commit marker, C-3); manifest records `readable_sha256`; an unchanged unit is checked under four named reasons (missing / damaged / render changed / unrecorded).
- `dt_runlock.py` leaf (imports os, time only): `take_lock`, `drop_lock`, `utc`, `holds_run_lock` with C-8's fail-closed arms. `run()` raises unless this process holds `<root>/.run.lock` (C-40(a)); `main` takes it in every mode incl. `--dry-run`, exit 11 on a held lock (C-3).
- `fingerprints_unusable(red)` is the one layer-(c) usability predicate (C-38).
- `run()` captures after `archive_all`, before the index build, with the run's redactor; returns `(code, line, capture)`; capture never changes the exit code; four-state clause on the OK line. `capture()` refuses without the run lock (C-2); standalone `capture` command refuses before parsing (C-38(b)).
**Attack:** (a) a capture failure cannot change the exit code — is that the right asymmetry, given Part 2 alerts on it? (b) `holds_run_lock` (`dt_runlock.py`) compares the lock's first field to this pid only. `main` takes the lock with O_EXCL first, so a stale lock stops a normal run at exit 11 before `run()`; the door matters only for a caller that skips `main`, where a stale lock naming a reused pid would read as held.

## Part 2 — the nightly trigger turns the capture record into alerts (`6187a2fe3`)
Production file: `transcript-archive/dt_archive_trigger.py`.
- Three item keys (refused / unmapped / headerless): add when the night names items; resolve only when the night names none, read a population that could have named one (BLOCKER-2), and re-read clean every item named while open (C-9).
- Open set `<root>/.capture-open.json` written before any add (tmp + replace), cleared per key after its resolve succeeds. Six degraded arms add only the state key, exit 10, leave the file byte-identical. `reseed-open` keeps the damaged file; `seed_open` refuses to overwrite.
- Order: arm -> capture adds -> success resolves -> capture resolves (BLOCKER-8).
**Departures for you to rule on:** C-44 — the reseed lives in the trigger, not `ci_codex_capture` (the open set is the trigger's file; C-20 forbids a module-scope `ci_*` import). C-45 — the record gains `read` and `items`, and a manifest-repaired session counts in `checked`.

## Part 3 — the fences and the installer (`b9c139a6f`, `b99bd4421`)
Files: `test_step6_fences.py`, `mutate_step6_fences.py`, `install_bin.py`, `test_install_bin.py`.
- Fence legs 1-3: every `runner` classified by callee; runtime-observed shapes under a profiler; controls. Legs 4-6: the AST closure of `dt_archive_trigger.py` (with function-level imports) plus files read by path equals `install_bin`'s frozen list, equals the mutator's copied set, equals a real temporary install's record; `sys.modules` after a fresh `import ci_build, ci_codex_capture` equals their closure (C-37).
- `install_bin.py`: every file read as the git blob at a full 40-char sha, never the working tree; refuses short/unknown sha, missing `--by`, a held run lock; builds beside, re-reads against blobs, then swaps (old bin kept as `<bin>.<sha9>`); `INSTALLED_FROM.txt`; seeds the open set with the INSTALLED trigger's `seed_open` (`-B`); registers no task (`schtasks` stays a human step); `verify` and `list`.
**Attack:** the swap is two `os.replace` calls (`install_bin.py:144-145`); a crash between them leaves no `<bin>`, with the old copy at `<bin>.<sha9>` and the new one beside. Is a named recovery step in `verify` owed, or is the human re-run enough? NOT RE-READ: what the scheduled task prints when the bin is missing.

**Part 3a outcome (Langston 1586544816660029501, 1586545970374639728, 1586553619644289067):** folded at `b8f3ef57d` and round 3; `mutate_install_bin.py` (manifest #64, 22 arms) is a gate. Round 4 (1586565529139675217): the probe and seed verdict lines carry a per-run nonce and exactly one must appear (closes the import-side and exit-side spoof class, not only one side). **PROCEED** at `7178a0d9b` (Langston 1586576032675274773, linux 22/22 re-run). CI coverage for round 4 is the run on `adcfd4eea`, not 52040861507 (that one carries round-3 bytes).
**Step 6 items carried from 3a (owner CC-INFRA, at the install slot):** (1) read back what Task Scheduler does with a missing `<WorkingDirectory>` (Langston's hypothesis: no launch, no `hidden-run.log` line); (2) a run-time check that no first-party module resolves outside the bin: `ci_build.py:15` and `ci_codex_capture.py:38` insert `<parent of bin>/transcript-archive` (= the archive root under the default paths) ahead of the bin. The install probe names it; nothing checks it per run. Rule 24 outcome (1), no live instance. The close does not lean on the +26 h deadman. (3) the seed-side refusal names only stderr; with returncode 0 and a missing or duplicated SEED line stderr is empty, so the message ends at the colon — add the reason clause next time in that block (Langston 1586576032675274773, disposition 2).

## Part 4 — the redactor digest, the C-4 fallback and the gate runner (`22ef99b40`, `ad247d67e`, `b2ad5b7a9`, `2a16446b0`, `a01c0b730`)
Files: `ci_codex_capture.py` (digest; readable check), `run_step6_gates.py`, `measure_render_c4.py`, tests and mutants.
- Digest (C-37/C-42), restamp and value-change limit: already ruled PROCEED (`1586447225905615071`); here for the code-level read. **Changes Part 1's readable check:** a matching digest skips the render.
- `run_step6_gates.py`: derived gate list; per-file sha256 before and after, each equal to the blob at HEAD; refuses a dirty `comms-infra/laptop`.
- C-4 figure is reported fact (your ruling); the receipt's gate results are what you re-derive here.

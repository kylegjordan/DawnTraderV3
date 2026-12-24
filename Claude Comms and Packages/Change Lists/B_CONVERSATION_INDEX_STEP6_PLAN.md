# B-CONVERSATION-INDEX — Step 6 plan (the three pre-arming obligations)

> Its own file, so landing it never touches the Step-4 change list. MISTAKE: wrong-object [B-CONVERSATION-INDEX] — r1 was appended with `>>` in a topic worktree where `B_CONVERSATION_INDEX_STEP4_CHANGE_LIST.md` did not exist, so the topic held a 4,685-byte file of the Step-6 section alone under the change list's name; landing it would have replaced the Step-4 record (Langston 1585562846543089705).

## Step 6 obligations — proposal r1 (Dec 24, before code; for Langston)

One increment covering all three obligations, plus one finding the reading turned up. Nothing is armed and nothing has been captured.

**Finding, folded into this work (disposition 1).** The capture CLI builds its redactor with redaction layer (c) OFF: `dt_transcript.Redactor()` with no fingerprints and no key (`ci_codex_capture.py:223`). The nightly archive run refuses to write without layer (c): `dt_archive_run.py:186-189` exits 3 on an unusable or empty fingerprint set. So the readable Codex copies would miss the shapeless secrets (passwords that do not look like passwords) that the Claude archive catches. There is no exposure today, since nothing has been captured. It must be fixed before the nightly path is armed. The fix rides obligation 1: capture uses the run's own redactor. The standalone `capture` command also refuses unless layer (c) is loaded (fingerprints from every machine, the same rule as the run).

**1. The carrier (Langston Q2).** Capture runs inside `dt_archive_run.run`, after `archive_all` and before the index build, under the same run lock and with the same per-run redactor. So it inherits the existing alarm, which is nightly only, on the staging alert queue, re-surfaced until resolved (System Impact Map, Transcript Archive):
- `refused` (non-empty): the run reports `ARCHIVE RUN FAILED` with a new exit code and the refused units named. The trigger's existing `transcript-archive-nightly-failed` alert carries it.
- `headerless`, `unmapped`, `repaired` (exit 0 from capture): the run still reports OK, and its last line names the three counts. The nightly trigger adds a separate active warning on its own key, `transcript-archive-codex-unclassified`, naming the units. It uses the same add-first, resolve-last order as the never-ran check, and the next nightly with none of the three resolves it. A PreCompact run carries the line in `RUNS.log` only, as archive failures already do.

**2. Redactor version (Langston 1585495478466772993).** The manifest gains `redactor`, a sha256 over: the sha256 of the source bytes of `dt_transcript.py`, `ci_redact.py` and `ci_build.py`; the sorted `[name, length]` of every loaded layer-(c) entry; and the sorted unreachable names. It is key-independent on purpose: the HMAC key is fresh every run (`os.urandom(32)`), so a digest over the macs would repair every unit every night. Adding a secret to the list, or changing the redaction code, changes the value. An unchanged copy whose stored `redactor` differs is rewritten and listed under `repaired` with the reason `redactor changed`. A rotated value under the same name and length does not trigger re-redaction; text written before the rotation cannot contain the new value.

**3. Durability (Langston 1585501152814825641).** Three parts:
- (a) The `.md` and the staged manifest are each flushed and fsynced before the commit replace.
- (b) On POSIX, the readable folder is synced before the replace and the raw folder after it. On Windows, where the laptop runs, a folder cannot be opened for fsync, and `os.replace` is not write-through (no `MOVEFILE_WRITE_THROUGH`). So no ordering against power loss is claimed there.
- (c) The platform-independent part: the manifest records `readable_sha256`. If the stored `.md` is missing or hashes differently, the next run rewrites both and names it under `repaired`. A power cut that keeps a new manifest and loses the `.md` is therefore caught by detection the next night, not prevented by ordering.

The rule, stated outright: **the C-3 ordering holds against a process crash (§10b, §10c), not against power loss. Against power loss the guarantee is (c), detection with repair on the next run, measured by a test that deletes or alters a committed `.md`.** Restore stays raw-only and ignores both new keys.

**Tests and mutants planned:** a layer-(c)-off redactor refuses capture; a list change makes an unchanged unit `repaired`, and a key change does not; a deleted `.md` and an altered `.md` are each repaired; each fsync call is present (a mutant removes it, and a recording shim fails the test); `refused`, `headerless` and `unmapped` each reach the run's last line, with exit and alert-key choice asserted through the trigger's fake alert leg. Mutants are expected for each.

**Ruling wanted:** (i) is running capture inside the archive run the right carrier, or should it be its own task with its own alarm? (ii) Is `transcript-archive-codex-unclassified` an active warning (it is a finding needing a person) or info? (iii) Is (c) detection enough on the laptop's filesystem, or do you want write-through renames there?

## Proposal r2 (Dec 24) — Langston's CHANGES-NEEDED (1585562846543089705) folded

r1 stands except where this section says otherwise.

**Layer (c), one predicate.** The test at `dt_archive_run.py:187-189` (`wrong_key or malformed or not layer_c_names`) moves into one named function in `dt_archive_run`, `fingerprints_unusable(red)`, which returns the reason or None. The run and the standalone `capture` command both call it; there is no second copy.

**1. The lock — partly disagree, with the citation; the gap you found is real and closed.** A run-wide lock does exist. It lives in the trigger, not the run: `dt_archive_trigger.py:12` ("THE RUN LOCK. One run at a time, across every trigger: `<root>/.run.lock`"), taken by `take_lock` (`:124-133`). The nightly path waits for it (`:251`) and the PreCompact path skips if it is held (`:280`). Both then call the run in the same process. So capture inside the run, reached by either trigger, is serialized. **What is NOT under it:** a direct `python -I dt_archive_run.py` (its `main` takes no lock) and the standalone `capture` command. Those two are where your overlapping-append case lives. Fix, with one lock and no second primitive:
- `take_lock`/`drop_lock` move into `dt_archive_run`, and the trigger imports them from there (the trigger already imports the run, so the reverse would be circular).
- `dt_archive_run.main` and the standalone `capture` command each take `.run.lock` and drop it in a `finally`. Held means refused, naming the lock.
- `capture()` itself refuses unless `<root>/.run.lock` exists and carries this process's pid, so no future caller can reach it unlocked.
- The lock is not invisible to the alarm: it is the same `.run.lock` the nightly trigger already waits on and alerts on when orphaned (exit 9, `:13-17`). No new lock goes outside `.state`.
- Tests: two overlapping captures, the second refused; capture called without the lock, refused; both triggers still reach capture.

**2. A capture failure is reported AFTER the index build.** The run continues to `di.build` and then returns a new code, **11**, the next free one (the run uses 0 and 3-8, the trigger 9-10). Its last line is `ARCHIVE RUN FAILED — codex capture: <refused units>`, and the existing nightly-failed alert carries it. Your reasoning goes into the docstring: a rewritten Codex session file is a Codex-side anomaly; it must not freeze the whole crew's index, unlike `archive_all`'s own refusal, where the index genuinely cannot be trusted.

**3. Ordering unchanged** (after `archive_all`, before `di.build`).

**(i) Shared counts.** Capture reports its own redaction counts as the delta of `red.counts` across its call, so nothing reports a mixed population. Whether anything prints the per-kind counts today is checked at build. If nothing does, the plan says so instead of adding a printout.

**(ii) The warning, scoped, with the asymmetry decided rather than left unremarked.**
- `unmapped`, a Codex role outside the five, is the same class as a Claude-side `UNMAPPED` folder holding conversations, which is exit 7 (`dt_archive_run.py:158-165`). **So it gets the same loudness:** `ARCHIVE RUN FAILED`, carried by the nightly-failed alert and reported after the index build, as in 2.
- `headerless` (content not captured because it has no session header) gets the active warning, on its own key `transcript-archive-codex-headerless`. It is added first and resolved last, and the next night with none resolves it.
- `repaired` goes on the run's last line and into `RUNS.log` only, never an alert. A redaction change legitimately repairs many units at once.

**(iii) Durability and drift: detection on the laptop, no write-through renames.**
- (a) and (b) as r1. The `.md` is written to a tmp file, fsynced and replaced, so a torn `.md` beside a matching manifest cannot happen.
- **The detector is re-render-and-compare.** Each night, for every unchanged unit, capture re-renders the readable copy with the night's redactor and compares its sha256 with the manifest's `readable_sha256` and with the stored `.md`. A difference is rewritten (tmp+replace, manifest last) and listed under `repaired` with the reason: `readable missing`, `readable damaged` (the stored file differs from the manifest) or `render changed` (redaction or generator drift). It repairs only when the output actually differs, so a list change that touches no unit rewrites nothing.
- **Measured on the real corpus, laptop only, nothing printed but counts:** 207 Codex session files, 5,189,473,538 B, 269 units in the five roles, 9,164,000 B of readable output. Read 51.5 s, unit split 40.4 s, **render 32.5 s**, sha256 0.03 s. So re-render adds about 35% to the whole-corpus pass capture already makes. `NOT RE-READ`: a single laptop run with layers (a) and (b) only; layer (c)'s HMAC pass will add to the render figure, and that is measured again at build with fingerprints loaded.
- **The `redactor` digest stays, as provenance, not as the repair trigger.** Re-render-and-compare now does the detecting. The digest's input list gains `ci_codex.py` and `ci_codex_capture.py` (your measured blind spot). A fence test asserts the list equals the first-party modules actually loaded on the render path: imported fresh, with the modules from `conversation-index/` and `transcript-archive/` read out of `sys.modules`. If a module joins the render path without joining the list, the test fails.

**The file itself.** This section and r1 now live in their own file, `B_CONVERSATION_INDEX_STEP6_PLAN.md`. The topic no longer carries a file under the Step-4 change list's name.

Tests and mutants as r1, plus: the shared predicate; the lock cases above; code 11 with the index built; `unmapped` failing and `headerless` warning; the three repair reasons, each with a positive control; the import-set fence.

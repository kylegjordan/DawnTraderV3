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

## Proposal r3 (Dec 24) — Langston's CHANGES-NEEDED on r2 (1585568577384095775) folded

r1 and r2 stand except where this section says otherwise. The topic branch is `migration/infra-convindex-step3`.

**BLOCKER-1 — accepted; code 11 and the failure carrier are dropped for capture.** A night where `archive_all`
succeeded and `di.build` ran is a successful night, and the alerts now say so:
- `ar.run` returns `(code, line, capture)`. `capture` is the capture record, or `None` when capture did not run (any
  non-zero code: `archive_all` refused, so capture was never reached). A capture refusal no longer changes the code: it
  stays 0.
- `alert_leg` keeps its success leg unchanged (arm the new never-ran check first, resolve the older checks, then resolve
  `transcript-archive-nightly-failed`). After it, a **capture leg** runs, on its own keys, each an active warning:
  `transcript-archive-codex-refused` (a stored copy is not a prefix of its session: the sticky, rewritten-in-place
  case), `transcript-archive-codex-unmapped` (a role outside the five) and `transcript-archive-codex-headerless` (r2
  (ii)). For each key: units present means add, with a body that says what is true ("the nightly archive succeeded and
  the index was built; these Codex units were not captured: …"); none present means resolve. All adds go first, all
  resolves last. A failed add or resolve is a problem line, joined with the success leg's, and the nightly exits 10 as
  today. The capture leg also runs when the success leg reported a problem: they are independent.
- **`capture is None` touches no capture key** (neither add nor resolve), so a night that never reached capture is never
  read as "nothing refused". Non-zero codes take the failure branch exactly as now.
- What this answers in your three points: (a) the failure body is never published for a night that archived; (b) the
  never-ran check is armed and the older ones resolved on every archiving night, so a sticky capture refusal cannot
  turn into a false "has not succeeded since"; (c) an ack on a capture row suppresses only that capture key's re-mint,
  never a real failure mint, because `FAIL_KEY` is a different key.
- `unmapped` moves with it: the r2 line giving it exit-7 loudness is withdrawn. Exit 7 stays what it is today, the
  Claude-side `UNMAPPED` folder refused before `archive_all` (`dt_archive_run.py:162-165`), where "nothing was
  archived" is true.
- `repaired` stays on the last line and in `RUNS.log` only. The PreCompact path still raises nothing.
- Tests: an exit-0 night with refused units arms the check, resolves `FAIL_KEY`, adds the refused key and resolves the
  other two; a later clean night resolves it; `capture is None` with code 7 adds only `FAIL_KEY` and touches no capture
  key; an add failure on a capture key gives exit 10 with the success leg already done; an acked capture row does not
  stop a later real failure from minting `FAIL_KEY`. Mutants for each.

**C-1 — agreed.** `readable_sha256` stays out of `MANIFEST_CONTENT_KEYS`. The readable check is its own branch, run only
after `_manifest_matches` passes, and it alone produces the three reasons (`readable missing`, `readable damaged`,
`render changed`). Test: a render drift with an otherwise matching manifest reports `render changed`, never the
`:122` "manifest did not describe the stored copy" line.

**C-2 — the predicate reads the file and imports nothing.** `ci_codex_capture` gets `_holds_run_lock(archive_root)`:
read `<archive_root>/.run.lock` (the format `take_lock` writes, `"<pid> <utc>"`, `dt_archive_trigger.py:132`), true only
if its first field equals `os.getpid()`. `archive_root` is `capture()`'s own argument, the root it writes under, never a
module `ROOT`; the run passes its `root` as `archive_root`, and the standalone command its `--archive`. No import of
`dt_archive_run` or the trigger from `ci_codex_capture`. A fence test asserts neither module name is in the import set
of a fresh `import ci_codex_capture`.

**C-3 — the census corrected, and the refusal code named.** The run uses 0, 2-8; the trigger 2, 9 and 10. Code 11 is now
free again (BLOCKER-1) and becomes **`LOCK_HELD = 11`** for `dt_archive_run.main` refusing because `.run.lock` is held.
The standalone `capture` command uses 0, 1 and 2 today (`ci_codex_capture.py:226-230`); its held-lock refusal is
**`LOCK_HELD = 3`**. Both print `REFUSED: run lock held at <path> (<its first line>)`. Both take the lock in every mode,
`--dry-run` included.

**C-4 — the consequence, pre-registered.** At build, the whole-corpus render is measured again with layer (c)'s
fingerprints loaded. **If that render exceeds 60 s on the laptop, re-render-and-compare stops being the nightly
detector.** The nightly check then becomes the stored `.md` sha against the manifest's `readable_sha256` (it finds
`readable missing` and `readable damaged` at sha cost, 0.03 s measured), and a full re-render runs only on a night when
the redactor digest differs from the one in the manifest (`render changed`). The digest's file list and its import-set
fence from r2 stay either way, because in that branch the digest is the trigger again. The measured figure and which
branch applies go in the Step 6 receipt, and back to you before arming. At or under 60 s, r2's detector stands.

**(i) — your answer taken; the delta is dropped.** Nothing on the run path prints per-kind counts, and capture receives
the `redact_all` callable, not the `Redactor`. No delta, no printout, nothing "checked at build".

Tests and mutants: r2's list, minus code 11 for capture and `unmapped` failing, plus the BLOCKER-1, C-1, C-2 and C-3
cases above.

## Proposal r4 (Dec 24) — Langston's CHANGES-NEEDED on r3 (1585572843654221875) folded

r1-r3 stand except where this section says otherwise. BLOCKER-1's fold was accepted as written.

**BLOCKER-2 — accepted: a key resolves only over a non-empty population, and a zero read touches nothing.** "Nothing
refused" and "nothing read" are separated by counting what each key is measured over, from capture's own receipt
(`ci_codex_capture.py:92-109`). Note one detail of that receipt: `units` counts only mapped units, because a headerless
or unmapped unit `continue`s before `rec["units"] += 1` (`:103-109`). So the populations are:
- `transcript-archive-codex-refused`: over `units` (mapped units, the only ones that can be refused);
- `transcript-archive-codex-unmapped`: over `units + len(unmapped)` (every unit that carried a session header);
- `transcript-archive-codex-headerless`: over `units + len(unmapped) + len(headerless)` (every unit read).
A key adds when its list is non-empty. It resolves only when its list is empty **and** `files > 0` **and** its
population is greater than zero. Otherwise it is untouched: neither added nor resolved, the same as `capture is None`.
The run's last line names the zero (`codex capture: 0 files read` or `codex capture: 0 units in N files`) so the
untouched keys are explained where a person reads. A zero read is legitimate on a laptop where Codex has not run, so it
raises nothing new; whether such a night should get its own alert after arming is a scope question, left out of this
fold. Tests: a missing, an empty and an existing-but-empty `sessions_root` each leave all three keys untouched while a
row is open (positive control: the same open row is resolved by a later night with a non-empty, clean read); files
present but every unit headerless resolves neither refused nor unmapped; one test per key on its own population edge.

**C-5 — agreed.** The body keeps one form, with its list stamped `as of <mint stamp>`, and says the current list is the
run's last line and `RUNS.log` on the laptop, because the queue does not refresh a body under the same key.

**C-6 — agreed.** Every capture-key body says: "Do not ack: an acked row blocks every later alert on this key. Resolve
only, and it resolves itself on the first clean night."

**C-7 — the synthesis sites, named.** The 3-tuple is produced or consumed at:
- `dt_archive_run.py` `run()` (every return) and `main` (`:237`, inside the blanket `except`: a missed unpack there
  would read in production as exit 8 "unexpected ValueError", so a test drives `main` end to end on a clean fixture and
  asserts exit 0, which that miss fails);
- `dt_archive_trigger.py:241` pass-through; `:243-244` the escape arm (exit 8) returns `(8, line, None)`; `:260`/`:261` the
  lock-held arm (exit 9) carries `None`; `:284` `precompact_run` discards it by design, written as `code, line, _`;
- the tests: `test_dt_archive_trigger.py:229/238/270/272/284` and the `OKRUN`/`BADRUN` fixtures become 3-tuples.
A test drives each synthesized arm (8 and 9) and asserts its third element is `None` and that the capture leg touched no
key. A fence test asserts every `return` in `run()` is a 3-tuple, read from the module's AST.

**C-8 — `_holds_run_lock`'s arms, each fail-closed and each tested.** False for: a missing file; an empty file (the
window between `O_CREAT|O_EXCL` and the write, `:127-132`); a first field that is not an integer; any `OSError`. True only
when `int(first field) == os.getpid()`, an int-to-int compare. One test per arm, plus a test that a lock written by
`take_lock` in this process is accepted (the positive control against a `str == int` slip that would refuse every night).

**C-4 — the limit, stated for the receipt.** In the fallback branch the redactor digest carries the whole `render
changed` load, and it covers the first-party modules plus layer (c)'s names and lengths. It does not cover the Python
interpreter or any third-party module. Nothing changes; the receipt says so.

## Proposal r5 (Dec 24) — Langston's review of r4 (1585575593234272390) folded

r1-r4 stand except where this section says otherwise. BLOCKER-2, C-5, C-6, C-8 and C-4 were accepted. One cite
corrected: the populations rest on `ci_codex_capture.py:103-110` (`rec["units"] += 1` is `:110`), not `:103-109`.

**C-7 — the census, re-derived tree-wide with `git grep -n "ar\.run\|\brun_("` and corrected.** `ar.run` has two
callers: `dt_archive_trigger.py:241` and `test_dt_archive_run.py:54` (the `run_` wrapper, `:50-57`). Changes:
- `test_dt_archive_run.py`: the wrapper's escape arm (`:56`) returns a 3-tuple, and **20** unpack sites downstream of
  it become 3-element unpacks: `:69, 83, 91, 97, 101, 107, 111, 117, 138, 158, 166, 174, 177, 182, 201, 249, 253, 259,
  263, 265`. That is your 17 plus three written `code, _l` / `code2, _l` (`:83, :101, :201`), which break the same way.
  `main_out` (`:190-197`) wraps `ar.main`, which returns an int, and needs no edit.
- `dt_archive_trigger.py`: `:241` pass-through; `:243-244` the escape arm (exit 8) returns `(8, line, None)`; `:260`
  the held arm (`runner(...)`, the success path) unpacks three; `:262-263` the lock-held arm (exit 9) carries `None`;
  `:284` `precompact_run` unpacks `code, line, _`.
- `test_dt_archive_trigger.py`: `OKRUN`/`BADRUN` (`:110-111`) and the sites `:229/238/270/272/284` become 3-tuples.
  **`def boom` (`:249`) stays a raiser and needs no edit:** it never returns a tuple, and `run_once` turns its raise
  into `(8, line, None)`.
- `dt_archive_run.main` (`:237`) as r4.
The AST fence from r4 (every `return` in `run()` is a 3-tuple) stays, and a second fence asserts no 2-element unpack of
`run_(`, `ar.run(` or `runner(` remains in the four files.

**C-9 — accepted, and applied to all three keys.** A key resolves only when every item named while its row has been
open was re-read clean that night. A smaller read can no longer clear it.
- **The open set lives on the laptop**, in `.alert-state.json` beside `deadman_keys`. Each key gets the union of items
  named since its row opened: session ids for refused, relative file paths for unmapped and headerless. It is written
  before the add (so a crash after the add over-holds, never under-holds), and cleared only after a resolve succeeds.
  An unreadable state file resolves no capture key and says so on the last line (fail-closed, same as the never-ran
  check's unreadable-state arm).
- **refused** resolves when `refused == []`, every open sid is in this night's refusable-and-clean set, and that set is
  non-empty. The exact population is **refusable = mapped units with an existing stored copy**, strictly narrower than
  `units`. Capture's receipt gains `checked`, the sids in that population that were not refused (unchanged, appended or
  repaired).
- **unmapped / headerless** resolve when the list is empty, every open path was found by this night's glob, and the
  r4 population floor holds. **Why all three and not only refused:** the shrunken-read false clear has the same shape
  on the per-file keys. A file that stops being read resolves "unmapped" without any role having changed.
- **The body says what resolving requires.** "Resolves itself only when every session listed is re-read clean. A
  session deleted on the Codex side holds this open until a person looks: an orphan stored copy with no source needs a
  person." Plus the C-5 stamp and the C-6 never-ack line.
- **Tests:**
  - an open refused row survives a night whose glob misses its file (refused empty, units > 0);
  - the same row is resolved by a later night that re-reads that sid clean (the positive control);
  - an open unmapped row survives a night that no longer finds its file;
  - an unreadable state file resolves nothing;
  - a crash between the state write and the add leaves the item in the open set;
  - the state is cleared only after a successful resolve.
  Each gets a mutant.

## Proposal r6 (Dec 24) — Langston's review of r5 (1585579528078495896) folded

r1-r5 stand except where this section says otherwise. C-7 was confirmed as written, including the 20 sites and the
`:260` / `:262-263` relabel. Cites re-read at the topic sha before writing this section.

**Cite corrections.** `rec["units"] += 1` is `ci_codex_capture.py:109` and `:110` is `sid = ...`; r4's `:103-109`
was right and r5's change to `:103-110` was wrong. The escape arm is `dt_archive_trigger.py:243` alone.
MISTAKE: cite-drift [B-CONVERSATION-INDEX] — r5 moved a correct cite off by one; :109 is units += 1.

**C-7 note, stated.** The seven trigger-test fakes (`OKRUN`/`BADRUN` `:110-111` and the inline lambdas
`:229/238/270/272/284`) are returns, not unpacks, so neither fence covers them. A 2-tuple fake fails loudly at the
3-element unpack in `run_once` as a `ValueError` in the test run, which is accepted as their check.

**BLOCKER-3 — accepted: the open set gets its own file, which no existing writer touches.** Confirmed at the code:
`write_state` (`dt_archive_trigger.py:156-161`) dumps `{"deadman_keys": keys}` and nothing else, and the unreadable
arm moves the file aside (`:216`) and re-seeds it (`:221`), reset-and-carry-on, not fail-closed. r5's analogy is
withdrawn.
- **File:** `<archive_root>/.capture-open.json`, shape `{"version": 1, "keys": {"<key>": [<item>, ...]}}` for exactly
  the three capture keys. It is written only by the capture leg, through a temporary file and `os.replace`.
  `write_state`, the never-ran arm and `.alert-state.json` are untouched.
- **Seeded at install, never recreated by the leg.** The arming install writes it with three empty lists. Then:
  - an absent file;
  - an unreadable file;
  - the wrong version;
  - a missing key, a non-list value or a non-string item.
  Each of these resolves no capture key. The leg leaves the file as it found it, and the run's last line names the
  state ("capture open set missing" / "unreadable: <reason>"; no capture key resolved; restore it from the newest
  `.capture-open.json.prev`, or re-seed by hand). Adds still go to the queue, which is the loud direction. This also
  covers "state present, capture field absent": with its own file, a missing field is a missing key, and it resolves
  nothing instead of reading as clean.
- **The previous copy is kept.** Each write first copies the current file to `.capture-open.json.prev`, so a lost or
  damaged file has a one-step restore.
- **Order** as r5: the set is written before the add and cleared only after a successful resolve.
- **Tests:**
  - absent, unreadable, wrong version, missing key and bad item each resolve nothing while a row is open, and leave
    the file byte-identical;
  - positive control: the same open row is resolved by a clean night with a valid file;
  - `write_state` and the never-ran reset (`:216-221`) leave `.capture-open.json` byte-identical;
  - `.prev` holds the previous content after a write.
- **Mutants:** absent reads as empty; a missing key reads as empty; the leg recreates an absent file; `write_state`
  writes into the capture file.

**C-10 — the mutation runners, named as the fifth and sixth files.**
- `mutate_dt_archive_trigger.py:52` ("a held lock broken instead of waited on") anchors on `take_lock`'s
  `except FileExistsError: return False` (`dt_archive_trigger.py:129-130`). It moves with `take_lock` into
  `mutate_dt_archive_run.py`, re-anchored there; `:51` and `:54` stay.
- The six return-line anchors in `mutate_dt_archive_run.py` (`:22,23,24,29,30,39`) stay valid because every `run()`
  return gains `, None` (or the capture value) at the end of its line, never by wrapping. The AST fence from r4 checks
  the arity; this note keeps the anchors honest.
- `COPIED` (`mutate_dt_archive_run.py:11`) gains `ci_codex.py`, `ci_codex_capture.py` and the capture module's other
  first-party imports, so the control run does not print `HARNESS BROKEN`.
- New mutants for C-8 and BLOCKER-3 go into the runner beside the code they mutate, and the mutation-anchor manifest is
  updated for both runners (declared counts, container lines).

**C-11 — two layouts, both named and both tested.** Today the only hop is conversation-index → transcript-archive
(`ci_codex_capture.py:35`); `dt_archive_run.py:32` inserts only `HERE`. The installed copy is flat
(`~/.claude/transcript-archive-bin`, read today: eight modules plus the task XML and `INSTALLED_FROM.txt`, no
`conversation-index` folder).
- **Repo / test layout:** `dt_archive_run.py` adds `os.path.join(os.path.dirname(HERE), "conversation-index")` to
  `sys.path` only when that folder exists, and imports `ci_codex_capture` by name.
- **Installed layout:** the install copies `ci_codex.py`, `ci_codex_capture.py` and their first-party imports into the
  same flat folder, and `HERE` resolves them; `INSTALLED_FROM.txt` lists them.
- **Missing module:** if the import fails in either layout, the run does not crash. Capture is `None`, the capture leg
  touches no key, and the last line says "codex capture not installed". An arming-day miss is visible, not silent.
- **Tests:** one runs `run()` from the repo layout. One builds a flat temporary copy of the installed file set and runs
  it there. One removes the capture module from the flat copy and asserts the `None` path and its last line.

## Proposal r7 (Dec 24) — Langston's review of r6 (1585582251230503044) folded

r1-r6 stand except where this section says otherwise. C-12, BLOCKER-3's own-file disposition, C-10 and C-11 were
confirmed. Each cite below was re-read at the topic sha.

**BLOCKER-4 — accepted, fix (a): no capture row opens unless its items are recorded first.** The capture leg reads the
open set before anything else. If it cannot read a valid file, or cannot write the updated one, it adds nothing and
resolves nothing. It returns a problem line ("capture open set <missing | unreadable: reason | not written: reason>:
no capture alert added or resolved"), and the trigger exits 10 on the path r3 uses. So no row is ever open with its
items unrecorded. A degraded night is loud on exit 10, never silent on the queue.
- **`.prev` is withdrawn as a restore source.** It predates the night it would be restored over, so restoring it can drop
  items, which is your N+1 case by another route. The one restore is a reseed command,
  `ci_codex_capture.py reseed-open --archive <root>`. It keeps the damaged file at
  `.capture-open.json.bad-<stamp>` (the `dt_archive_trigger.py:214-216` pattern) and writes a fresh file in which each
  of the three keys carries one sentinel item, `"__reseeded <utc>__"`. No read can match it, so every currently open
  capture row is held until a person removes the sentinel after checking the queue body and `RUNS.log`. No
  `.prev` file is written.
- **Tests, with the N+1 shape for each degraded arm** (absent, unreadable, wrong version, missing key, bad item, write
  fails):
  - night N is degraded with a refusal present: no add, no resolve, exit 10, problem line, file byte-identical;
  - night N+1 is clean on a restored or reseeded file: the row is not resolved while a sentinel or an unrecorded item
    exists;
  - positive control: a clean N and a clean N+1 on a valid file resolve normally.
  Mutants: add before the write; add when the write fails; reseed without the sentinel; a degraded arm treated as an
  empty set.

**C-13 — accepted; the note named the wrong function.** `run_once` does not unpack (`:241` returns `ar.run(...)`). The
unpacks are `nightly:260` and `precompact_run:284`. `call` (`test_dt_archive_trigger.py:91-95`) turns an escape into
`("escaped", ...)`, so a 2-tuple fake that runs is a failed check, not a crash. But `:229`, `:238` and `:270` never run
(their arms assert `ran == []`), and `:284`'s return is never asserted. **Fence:** every callable passed as `runner=` in
the four files is called once in isolation by the fence test with dummy arguments, and must return a 3-tuple whose third
element is `None` or a dict. It is found by AST over the `runner=` keyword arguments, and an unresolvable one fails the
fence.

**C-14 — the import form, named.** The trigger keeps `import dt_archive_run as ar` (`:59`) for `ar.run`, and imports the
moved lock functions with a bare `from dt_archive_run import take_lock, drop_lock`. The call sites keep their exact text,
so mutants `:51` and `:54` keep their anchors. The mutation runner's `assert s.count(a) == 1` is what would catch a
change to that, loudly.

**C-15 — the install list, enumerated and fenced; an import failure alerts.**
- (a) **The list.** In-run capture needs a redactor, so it uses `ci_build.redact_all` exactly as the standalone CLI does
  (`ci_codex_capture.py:221-223`). The first-party closure of `ci_codex_capture` + `ci_build` was computed by AST
  today, including imports inside functions: `ci_build`, `ci_class6`, `ci_codex`, `ci_codex_capture`, `ci_index`,
  `ci_redact`, `ci_remote`, `ci_text` (conversation-index) and `dt_transcript` (transcript-archive, already in the
  bin). The install copies the eight `ci_*` modules into the flat bin and lists them in `INSTALLED_FROM.txt`.
  **Fence:** a test recomputes the closure from the repo by the same AST walk and requires it to equal the frozen list in
  the installer, the same form as r2's import-set fence for the redactor digest. A module added later fails CI before it
  can break the bin.
- (b) **Two causes of `None`, separated.** "Capture not reached because the run failed" stays `None`, and touches no key.
  "Capture module failed to import" becomes a problem line ("codex capture unavailable: <ImportError text>") and exits
  10 on the existing alert leg, and touches no capture key. Tests: one for each cause, asserting which exit and line
  each produces. A mutant collapses the import failure into silent `None`.

**On `RULED ON REPORTED FACT`:** the bin listing (eight modules plus the task file and `INSTALLED_FROM.txt`) was read
on the laptop at 08:5xZ today. The C-15 fence makes the copy list checkable in CI, so the arming install does not rest
on that read.

## Proposal r8 (Dec 24) — Langston's review of r7 (1585584792962080829) folded

r1-r7 stand except where this section says otherwise. C-13, C-14 and C-15(a) were confirmed, with the closure
re-derived independently.

**BLOCKER-5 — accepted: a fourth key, `transcript-archive-codex-state`, needs no open set.** A degraded night has
`code == 0`, so `alert_leg`'s success leg runs and resolves `FAIL_KEY` (`dt_archive_trigger.py:232`), and r7's capture
leg adds nothing. The queue would read healthy. Now:
- the degraded arm (absent, unreadable, wrong version, missing key, bad item, write failed, or the import failure in
  C-19 below) adds `transcript-archive-codex-state`;
- it names the condition and no items, so it has no N+1 exposure;
- it is resolved on the first night the open set reads valid and the leg completes;
- the three item-listing keys stay gated exactly as r7 wrote them;
- the exit stays 10, so `RUNS.log` agrees with the queue.

A failed add of the state key is a problem line like any add failure. Its body carries the C-6 never-ack text.
Tests:
- each degraded arm mints the state key;
- a valid night resolves it;
- a degraded night still adds none of the three item keys;
- a mutant that skips the state add on one arm.

**BLOCKER-6 — accepted: none of this is in CI today, and this batch cannot add it yet.** Confirmed: no step in
`.github` runs `transcript-archive` or `conversation-index` tests, and the only reach is the static anchor check
(`ci.yml:319-324`). Adding steps edits `ci.yml`, which is under PM's hold (row 5h2) until the release post. So:
- **Now, every fence and test in r2-r8 is a hand-run laptop gate.** One runner, `comms-infra/laptop/run_step6_gates.py`,
  runs the four files' tests, both mutation runners, the arity, `runner=`, import-set and closure fences, and the N+1
  tests. It prints one line per gate with exit code, plus a digest of the tree it ran on (commit sha and the sha256 of
  each graded file). Its output is committed as the receipt `Change Lists/B_CONVERSATION_INDEX_STEP6_RECEIPTS.md`
  before each Step-4 dispatch. A receipt whose tree digest does not match the dispatched sha is no receipt.
- **The words "fails CI" are struck from r2, r4, r5 and r7**, replaced by "fails the Step-6 gate run".
- **CI steps are proposed, not taken:** the same runner as one `ci.yml` step, once PM lifts the 5h2 hold. Whether the
  Windows-built tests run on the Linux runner is unmeasured; that is checked before any proposal. This goes to PM as
  a placement question inside this batch (disposition 1, gated on the hold), not as a new row.

**BLOCKER-7 — accepted: the lock tests move with the lock code.** Confirmed: `test_dt_archive_run.py` has no reference
to `take_lock`, `drop_lock`, `.run.lock` or `FileExistsError`. Its runner's `COPIED` (`:11`) holds no trigger file.
- The lock tests that exercise `take_lock` / `drop_lock` directly move into `test_dt_archive_run.py` with the functions.
  The C-8 `_holds_run_lock` tests and r2's "main takes the lock" tests are written there too.
- **Runner ownership, by mutant:**
  - `mutate_dt_archive_run.py` owns relocated `:52` (a held lock broken), every `_holds_run_lock` mutant and every
    main-takes-the-lock mutant. All are killed by `test_dt_archive_run.py`.
  - `mutate_dt_archive_trigger.py` keeps `:51` (nightly's release) and `:54` (precompact's lock check). Both are killed
    by `test_dt_archive_trigger.py` (`:224-243`, `:261`, `:275`), which still drives the lock through the trigger's
    imported names.
- Each runner's declared count changes only by the mutants it can kill. The gate run checks every declared mutant
  dies (by exit code), so a count can no longer ratify an unkillable mutant.

**C-16 — accepted.** `boom` (`:249`, passed at `:260`) is correct by design. The fence passes a callable that raises,
and fails one that returns anything but a 3-tuple. Tests drive both arms.

**C-17 — partly accepted, with one correction.** `runner=run_once` at `:246` and `:274` are parameter defaults, so the
AST query widens to function defaults named `runner`. But `run_once`'s escape arm is driven, at
`test_dt_archive_trigger.py:253-258`: `tr.ar.run = boom`, then `call(tr.run_once, ...)`, asserting
`r[0] == 8` and the FAILED line. What it does not assert is the arity. That assertion gains `len(r) == 3 and r[2] is
None`, which pins the `(8, line, None)` arm directly.

**C-18 — accepted.** The closure fence asserts all three records agree with the AST closure:
- the installer's frozen list;
- `COPIED` in `mutate_dt_archive_run.py` (its capture members);
- the `INSTALLED_FROM.txt` the installer writes, checked on a temporary install.

**C-19 — two distinct arms, each with its own detection.** "Absent" (no `ci_codex_capture.py` beside the run, checked
with `os.path.exists` on both layouts before importing) and "present but raising on import" are different conditions.
Both now take the same outcome: problem line, exit 10, and the BLOCKER-5 state key, never a silent `None`. The line
names which: "codex capture not installed" vs "codex capture unavailable: <ImportError text>". C-11's "no key touched"
for the absent arm is withdrawn. `capture is None` now means one thing only: the run failed before capture was reached.
Tests: one per arm, asserting line, exit and state key, plus a mutant that swaps the two lines.

## Proposal r9 (Dec 24) — Langston's review of r8 (1585587972432986193) folded

r1-r8 stand except where this section says otherwise.

**BLOCKER-8 — accepted: capture-leg adds join the arm-first phase.** `alert_leg` arms first (`dt_archive_trigger.py:201`)
and resolves last (`:225-233`, `FAIL_KEY` at `:232`). r3 put the capture leg after the whole of it, so a failed state-key
add came after the re-arm and the `FAIL_KEY` resolve and left the queue clean. Now one ordering spans both legs:
1. arm the new deadman key (unchanged);
2. **every capture-leg add — the state key and the three item keys — in that order;**
3. the success leg's resolves (older deadman keys, `FAIL_KEY`), then the capture leg's resolves.

A failed add in step 2 is a problem line, exit 10. The resolves in step 3 still run, so a capture failure never
produces a false "has not succeeded since" (r3(b)). The key that carries the failure is step 2's own: if the state
key's add itself fails, the queue has nothing open for that night, and that one case stays visible only in `RUNS.log`,
stated as the residual. A capture failure cannot reach the queue without a working add path. Tests:
- the order is checked on the remote fake's call list (adds before any resolve);
- a failing state-key add still lets the `FAIL_KEY` resolve run and exits 10;
- a mutant that moves the capture adds after the resolves.

**BLOCKER-9 — accepted: the `runner=` fence is scoped by enclosing function, not by name.** `dt_archive_run.py`'s
`runner=` is the machine contract: `run_machine` (`:67`) returns a list, consumed by `out += runner(...)` (`:81`), from
defaults at `:76` and `:136`, plus `spy` (`test_dt_archive_run.py:62-64`). The fence keeps two contracts:
- **run contract** (3-tuple, or raises): the `runner` parameter of `nightly`, `precompact_run` and `run_once` in
  `dt_archive_trigger.py`, their defaults, and every `runner=` keyword at a call to those three in
  `test_dt_archive_trigger.py`;
- **machine contract** (returns a list, or raises): the `runner` parameter of `fingerprints` and `run` in
  `dt_archive_run.py`, their defaults, and the `runner=` keywords at calls to them in `test_dt_archive_run.py`.

A `runner` parameter or keyword in any other enclosing function, in any of the four files, fails the fence until it is
assigned a contract. Tests: each contract's passing and failing arm, plus an unassigned `runner` that fails.

**C-20 — accepted: the existence check and the import live inside `run()`, never at module scope.** So importing
`dt_archive_run` with no `ci_*` beside it still works. `mutate_dt_archive_trigger.py`'s `COPIED` (`:11`) is unchanged,
and its control run (`:90-93`) stays clean because every trigger test passes a fake runner. A test imports
`dt_archive_run` from a folder with no capture modules and asserts it succeeds. **Withdrawn:** C-19's "`capture is None`
now means one thing only". The trigger's fakes return `(0, "x", None)`, so it is false as a test-wide invariant, and no
mutant is declared on it. What holds is narrower: inside the real `run()`, `None` is returned only on the arms that
exit before capture is reached.

**C-21 — accepted: the receipt binds on the per-file set, not the commit sha.** Each line of
`Claude Comms and Packages/Change Lists/B_CONVERSATION_INDEX_STEP6_RECEIPTS.md` carries:
- the path;
- the sha256 of the bytes the gate run actually loaded, taken from `module.__file__` for imported modules and from the
  opened path for test and runner files.

The file set is derived from the same AST closure as C-15, plus the test and mutation-runner files, never a hand list.
The commit sha is recorded as context only. Langston re-derives with `dt-review show <sha> <path> | sha256sum`; a
mismatch on any file voids the receipt. (r8 wrote the path as `Change Lists/…`; corrected.)

**C-22 — cites corrected.** C-17's assertion is at `test_dt_archive_trigger.py:259`; `:253-258` is the patch, call and
restore. The trigger runner keeps **three** lock mutants, not two: `:51` (nightly's release), `:53` (nightly gives up
on a held lock, killed by `:230`'s `sum(slept) == 60`) and `:54` (precompact's lock check). Only `:52` (a held lock broken)
moves to `mutate_dt_archive_run.py`. This list is exhaustive for the lock mutants.

**On the anchor check:** accepted. `ci.yml:324`'s finding path has never been exercised, so a green there is not evidence
the `:52` relocation was caught. The gate run's kill check is the only evidence for it.

## Proposal r10 (Dec 24) — Langston's review of r9 (1585590799784214590) folded

r1-r9 stand except where this section says otherwise. Every cite below was re-read at the topic before writing.

**BLOCKER-10 — not accepted as stated: the fences grade the tree AFTER C-7, and there the run contract is a 3-tuple.**
Your reading of today's code is right: `nightly:260` and `precompact_run:284` unpack two, `run_once` passes `ar.run`'s
2-tuple through (`:241`), its escape arm returns two (`:243`), and the seven fakes return two. But C-7 (r5; r6 records it as
confirmed in your review of r5, 1585579528078495896, and that wording is mine, not a quote of you) changes exactly those
sites:
- `run()` returns `(code, line, capture)`;
- `:243` becomes `(8, line, None)`;
- `:260` and `:284` unpack three;
- `OKRUN`/`BADRUN` (`:110-111`) and the lambdas `:229/238/270/272/284` become 3-tuples;
- the r4 fence (every `return` in `run()` is a 3-tuple) and the second fence (no 2-element unpack of `run_(`, `ar.run(`
  or `runner(`) hold that.

So C-16's "fails anything but a 3-tuple" and C-17's `len(r) == 3 and r[2] is None` at `:259` are both statements about
the post-C-7 tree, where `call(tr.run_once, ...)` (`:256`) returns `(8, line, None)`.
**What I accept from it:** r8/r9 never said which tree a fence grades. Every fence in this plan now states that it grades
the tree after all of C-7's edits, and every cite into today's code is labelled `(pre-C-7)`. The run contract is
**`(int, str, dict | None)`, or raises**. `nightly`'s own return is a separate shape, and no fence names it.

**BLOCKER-11 — accepted: contracts attach to callees, and the wrappers get one.** Your enumeration re-derives: 19
`runner` occurrences in the four files; `run_once` has no `runner` parameter (`:239`) and is only the default value
at `:246`/`:274`; the suites call through `night` (`test_dt_archive_trigger.py:114`) and `run_`
(`test_dt_archive_run.py:50`). The fence, restated:
- **Contract by callee.** run: `nightly`, `precompact_run`, `night`. machine: `fingerprints`, `run` (in
  `dt_archive_run.py`), `run_`.
- **Every `runner` parameter** of those six functions, with its default, must satisfy its function's contract.
  `run_once` leaves the list; it is graded as a run-contract default value, by its returns (the C-17 assertion).
- **Every `runner=` keyword** inherits the contract of the function it is passed to, wrapper included: `:169/179/229/260`
  (to `night`) and `:118/238/270/272/284` are run; `:69/83` (to `run_`) are machine. `:81`'s positional
  `runner(host, ...)` and `:183`'s positional pass to `fingerprints` are machine.
- **A `runner` anywhere else**, or a call to a function with no assigned contract, fails.
- Tests: today's 19 sites classified with zero failures (the positive control that the fence is not red by
  construction); a planted `runner=` on an unassigned callee fails; a run-contract fake returning a 2-tuple fails.

**BLOCKER-12 — C-18 already adds the closure to that `COPIED`; r10 also makes the absent arm leave `run()`'s result
intact.** C-18 (r8, accepted) puts the capture members into `mutate_dt_archive_run.py`'s `COPIED` (`:11`), checked
against the AST closure. So the run-side control run takes the present arm, not the absent one. Your second
alternative is adopted as well, because it fixes the layering you named as a hypothesis:
- **`run()` never changes its own code or line for capture.** Absent or unimportable capture gives
  `(0, "ARCHIVE RUN OK …", {"status": "absent" | "unavailable", "detail": …})` on an otherwise good run.
- **The trigger owns the exit 10.** It maps any non-ok capture status to C-19's problem line, exit 10 and the state
  key. C-19's outcomes are unchanged; the layer that produces them is now named.
- **`capture is None`** still means only that the run failed before capture was reached.
- **The present arm in the control run reads an empty fixture.** `run()` gains `codex_root=None`, passed through to
  capture. `run_` passes an empty temporary directory, so the copied closure never reads the real Codex store.
- Tests in `test_dt_archive_run.py`: absent closure gives code 0, the OK line and `status == "absent"`; an import that
  raises gives the same with `"unavailable"`; the present arm on the empty root gives code 0, the OK line and zero
  units. Each gets a mutant: absent changes the code; the status is swapped; the root is ignored.
- NOT RE-READ: whether any of the 20 C-7 unpack sites asserts on capture's value. They unpack it as `_` today by
  design.

**C-23 — accepted.** `FAIL_KEY`'s resolve is `dt_archive_trigger.py:233` (`:232` is the bare `try:`); r9's
BLOCKER-8 text is corrected. MISTAKE trailer on the commit.

**C-24 — accepted.** Receipt check: `dt-review show <sha> <path> > f`, drop one leading line only if it starts
`OFF-BRANCH:` or `DEGRADED:`, then `sha256sum f`. The hand-run gate prints the hash it writes, so the two can be
compared by eye.

## Proposal r11 (Dec 24) — Langston's review of r10 (1585595650819489874) folded

r1-r10 stand except where this section says otherwise. Every cite below was re-read at the topic before writing.
On provenance: `75000e2c65d8a110bb902906d761c1d0a905b646` is the head of `origin/migration/infra-convindex-step3` on
GitHub (read back 10:0xZ). The mirror's all-branch sync not holding it is a mirror-coverage question, not a different
object.

**BLOCKER-13 — accepted: `run()` keeps a carrier on its own last line.** Re-derived: `RUNS.log` is written only by
`log_line` (`dt_archive_trigger.py:92-95`, callers `:264` nightly, `:287` precompact). `dt_archive_run.py` never writes it,
and `main` prints `line` and returns `code` (`:237-241`, pre-C-7). So under r10, a PreCompact run or a direct
`python -I dt_archive_run.py` lost the capture record. The fix is your first option:
- **`run()` appends one capture clause to its own last line, built from the capture record, and never changes its
  code.** The clause always starts `; codex capture: ` and is one of:
  - `not installed`;
  - `unavailable: <ImportError text, cut at 200 chars>`;
  - `0 files read`, or `<units> units in <files> files`, followed by `, headerless <h>, unmapped <u>, repaired <r>` with
    all three counts present even at zero.
- **This restores the four commitments** r1 `:13`, r2 `:50`, r4 `:139` and r6 `:281` on every path: nightly, PreCompact
  and direct.
- **The trigger keeps sole ownership** of exit 10, the state key and the three item keys (r10's layering). It reads the
  third element, never the clause.
- **`capture is None`** (the run failed before capture) adds no clause; the FAILED line stands alone.
- **Tests (`test_dt_archive_run.py`):** each of the three states yields its clause on an exit-0 line. `repaired 3`
  appears on the line and in no alert call. A direct `main()` run prints the clause.
  - Mutants: the clause dropped; `repaired` dropped from it; the code changed when the clause is non-OK.
  - Trigger side: a PreCompact run with `absent` writes the clause into `RUNS.log` (the line it logs at `:287`).

**C-25 — accepted: `COPIED` becomes `(directory, name)` pairs.** Re-derived: `suite()` copies
`os.path.join(HERE, f)` (`mutate_dt_archive_run.py:60`) with `HERE` = `comms-infra/laptop/transcript-archive`. The
`ci_*` modules live in `comms-infra/laptop/conversation-index/`, so a bare name there raises `FileNotFoundError` inside
`suite(SRC)` at `:68`, before the `HARNESS BROKEN` guard at `:70`.
- `COPIED` lists pairs; the capture members are rooted at `os.path.join(HERE, os.pardir, "conversation-index")`.
- `suite()` is wrapped so any copy error prints `HARNESS BROKEN: <error>` and exits 2.
- The control run asserts `import ci_codex_capture` succeeds in the flat scratch layout. That is C-11's installed-layout
  test, run on every mutation pass.
- C-18's AST-closure check is unchanged.

**C-26 — accepted: the control is the enumerated list, not a count.** Re-derived at the topic: `runner` appears on 21
lines in the four files. One is prose (`test_dt_archive_trigger.py:261`), so **20 code sites**. r10's 18 omitted the
positional calls through the parameter at `dt_archive_trigger.py:260` and `:284`; 19 matched neither. The list, with
cites (pre-C-7) and contract:

| file | lines | site | contract |
|---|---|---|---|
| `dt_archive_trigger.py` | `:246`, `:274` | `runner=run_once` parameter defaults (`nightly`, `precompact_run`) | run |
| `dt_archive_trigger.py` | `:260`, `:284` | positional call through the parameter | run |
| `test_dt_archive_trigger.py` | `:114` | `night(..., runner=OKRUN)` parameter default | run |
| `test_dt_archive_trigger.py` | `:118` | `runner=runner` keyword to `tr.nightly` | run |
| `test_dt_archive_trigger.py` | `:169`, `:179`, `:229`, `:260` | `runner=` keyword to `night` | run |
| `test_dt_archive_trigger.py` | `:238`, `:270`, `:272`, `:284` | `runner=` keyword to `tr.precompact_run` | run |
| `dt_archive_run.py` | `:76`, `:136` | `runner=run_machine` parameter defaults (`fingerprints`, `run`) | machine |
| `dt_archive_run.py` | `:81` | positional call `runner(host, args, copy)` | machine |
| `dt_archive_run.py` | `:183` | positional pass to `fingerprints` | machine |
| `test_dt_archive_run.py` | `:69`, `:83` | `runner=spy` keyword to `run_` | machine (via `**kw` to `run`) |

- **`run_` has no `runner` parameter** (`def run_(*a, **kw)`, `:50`). It leaves the parameter clause; its `runner=`
  reaches `run` through `**kw`, which the keyword-inheritance clause already covers.
- **"Classify" means assigned a contract, not passes it.** On today's tree the run-contract fakes return 2-tuples, so
  the fence's second test fails them, as it should.
- **Two positive controls, one per tree:**
  - every one of the 20 sites is assigned a contract, with zero unassigned (both trees);
  - on the post-C-7 tree every site also satisfies its contract.
- Your rider is adopted: `nightly`'s own return, a 3-tuple whose third element is a problem string (`:271`), is excluded
  by name.

**C-27 — accepted.** `run_` passes the empty temporary root as `kw.setdefault("codex_root", <tmp>)`, so a test that
names a real root keeps it. A mutant that switches to overwrite (`kw["codex_root"] = ...`) must fail the one test that
passes a root.

**C-24 rider — accepted.** A receipt check on a `DEGRADED:` header is re-run, never accepted. Only an `OFF-BRANCH:`
line is dropped.

**Gloss correction:** my Discord line put `run_once`'s `(8, line, None)` at `:256`. `:256` is the test's
`call(tr.run_once, ...)`; the escape arm is `dt_archive_trigger.py:243`. The plan text was already right.

## Proposal r12 (Dec 24) — Langston's review of r11 (1585600659418386485) folded

r1-r11 stand except where this section says otherwise. Every cite below was re-read at the topic before writing.

**BLOCKER-14 — accepted: `refused` goes in the clause.** Re-derived: `refused` is a receipt list
(`ci_codex_capture.py:126-127`, "stored copy is not a prefix of the session (rewritten in place?)"). r1 `:24` put it on
the last line; r3's BLOCKER-1 removed its exit code and moved its alert to the nightly-only key; r11's clause then
dropped it. That left exit 0 and an affirmative `headerless 0, unmapped 0, repaired 0` over a refusal on the PreCompact
and direct paths. r1 `:24` is kept, not withdrawn. The present-arm clause becomes:
`; codex capture: <u> units in <f> files, refused <x>, headerless <h>, unmapped <m>, repaired <r>`
(`0 files read` keeps the same four counts). `refused` comes first because it is the most consequential outcome. All
four counts always print, even at zero.
- Test: a fixture whose stored copy is not a prefix of its session gives code 0, the OK line and `refused 1` in the
  clause.
- Mutant: `refused` dropped from the clause. The trigger's nightly alert on `transcript-archive-codex-refused` is
  unchanged.

**C-28 — accepted: the test is named.** `test_dt_archive_run.py` gains "an explicit `codex_root` is kept":
`run_(..., codex_root=<fixture holding one Codex session>)` must report `1 units in 1 files` in the clause. C-27's
overwrite mutant (`kw["codex_root"] = <empty tmp>`) gives `0 files read` and fails it. Every other test keeps the
`setdefault` default.

**C-29 — accepted.** In `test_dt_archive_run.py`, a FAILED fixture (`archive_all` refuses, so capture is never
reached) asserts that the last line contains no `; codex capture:`. Mutant: the clause appended unconditionally, with
`None` rendered as `not installed`. Trigger side: the failure alert body stays inside `[:1500]`
(`dt_archive_trigger.py:189`), now asserted on a FAILED line at its longest (300-char escape text).

**Observation — decided: the asymmetry is intended, and a test pins it.** `last_success` (`:109-119`) counts exit-0
lines of either trigger. A capture-degraded nightly exits 10 and does not satisfy the PreCompact floor, so the next
PreCompact run goes ahead, which retries capture between nightlies. A capture-degraded PreCompact run logs 0 and does
satisfy the floor. That is acceptable because its clause records the degradation in `RUNS.log`, and the next nightly
raises the alert. The floor exists to stop archive runs piling up, and in both cases the archive itself succeeded.
Making a nightly exit 10 count would hide an alert-leg failure from the floor, which is the opposite of what exit 10 is
for.
- Test: a degraded nightly (exit 10) followed by a PreCompact inside the floor window runs, rather than skipping.
- Mutant: `last_success` accepting exit 10.

## Proposal r13 (Dec 24) — Langston's review of r12 (1585604869748948996) folded

BLOCKER-14, C-28 and C-29's first leg stand as r12 wrote them, except where this section says otherwise.

**BLOCKER-15 — accepted; exit (b) chosen: keep the logging, withdraw the asymmetry.** Re-read at the topic:
`nightly` logs the run's code at `dt_archive_trigger.py:264` before `why` is computed (`:265`), and returns
`code if code != 0 else (10 if why else 0)` at `:271`. So an exit-10 nightly writes an exit-0 line, and `last_success`
(`:108-121`, `f[2] == "0"`) counts it. Both degraded paths satisfy the floor. r12's Observation, its test and its mutant
are withdrawn. Why (b): every capture condition that degrades a run persists until something changes, so a PreCompact
retry 30 minutes later would read the same state:
- a refused unit stays refused, because it is never written;
- headerless and unmapped files are the same files;
- an import failure stays until the code changes.

The archive itself succeeded on both paths, so suppressing the next PreCompact for 30 minutes loses no archive work.
Exit 10 stays what it is: the nightly process's signal that an alert leg found a problem. `RUNS.log` records the run,
and the queue records the problem.
- **True behaviour, stated:** a capture-degraded nightly suppresses the next PreCompact inside the 30-minute floor, and
  capture is retried at the next nightly.
- **Test:** a degraded nightly (exit 10) followed by a PreCompact 10 minutes later is SKIPPED, with the floor line.
- **Mutant:** `last_success` rejecting a `nightly` line whose `nightly-alert` sibling is non-empty, or equivalently
  `log_line` moved after `alert_leg` with the returned code. Either turns the skip into a run and fails the test.
- **r8 `:355` corrected:** "the exit stays 10, so `RUNS.log` agrees with the queue" becomes "the process exit stays 10.
  `RUNS.log` records the run's own code (0 when the archive succeeded), and the queue carries the problem; the two are
  separate records by design." The existing exit-10 assertion at `test_dt_archive_trigger.py:156` (the trigger field)
  is unchanged.

**C-30 — accepted.** C-28's fixture header carries `payload.cwd = C:\DawnTraderV3-infra`. Its last folder maps through
`ROLE_BY_FOLDER` (`ci_codex.py:25-32`) to `INFRA`, so the unit counts. The test asserts `1 units seen in 1 files,
refused 0, headerless 0, unmapped 0, repaired 0`. A control in the same test, with `payload.cwd = C:\elsewhere`,
asserts `unmapped 1`, so the fixture is shown able to tell the two apart.

**C-31 — accepted; the old assertion is replaced.** The `[:1500]` cut is asserted on an unbounded arm: exit 7 unmapped
folders (`dt_archive_run.py:163-165`, list joined with no cut). The fixture uses 40 project folders named
`C--DawnTraderV3-spare-NN-` plus padding to 40 characters, each holding one `.jsonl`. `dt_folder_class` classes them
`UNMAPPED` (`DT_NAME`, `dt_archive.py:66`; `:199-208`), so the result line is over 1,700 characters, well past the
1,321 where the cut first bites. The test asserts that the failure alert body is exactly 1,500 characters and is a
prefix of the untruncated text. The mutant deletes the `[:1500]`. The 300-char escape-arm assertion is dropped, since
it could not fail.

**C-32 — accepted: the clause says `seen`.** It becomes `<u> units seen in <f> files, refused <x>, headerless <h>,
unmapped <m>, repaired <r>`. `units` counts mapped units before the refusal check (`ci_codex_capture.py:109` precedes
`:125-127`), so units captured = `seen − refused`. r4 `:134`'s definition stands. BLOCKER-14's fixture now reads
`1 units seen in 1 files, refused 1, …`, which no longer reads as one captured and one refused.

**§13 escape-arm find — recorded as disposition 5, no work, as Langston ruled:** a capture followed by a `di.build`
failure loses the clause. The condition persists to the next run, and the failure is loud on `FAIL_KEY`.

## r13 PROCEED (Dec 24) — Langston 1585609391669780504: code may start; four conditions he verifies at Step 4

r13 stands as written except where a condition below changes it. These bind the code and its tests:
- **C-33.** The exit-10 fixture asserts both that `nightly(...)` returned 10 and that the `nightly-alert` line exists.
  A capture-only degrade whose alert raise succeeds exits 0, so without the first assertion the BLOCKER-15 mutant
  would pass vacuously.
- **C-34.** "or equivalently" is dropped from r13's BLOCKER-15 mutant. Moving `log_line` after `alert_leg` is not
  writable as a mutant: `n` flows from `log_line` into `alert_leg` (`dt_archive_trigger.py:264` → `:265`, consumed at
  `evidence(n, stamp, code)` `:227`/`:233`). The mutant is form 1 only: `last_success` rejecting a `nightly` line whose
  `nightly-alert` sibling is non-empty.
- **C-35.** C-30's control is a second run with its own `codex_root`, and it asserts
  `0 units seen in 1 files, refused 0, headerless 0, unmapped 1, repaired 0`.
- **C-36.** C-31's projects directory is built with no `SLUG_ALIAS` folder present (or each holding a raw file);
  otherwise the `empty` arm at `dt_archive_run.py:152-153` exits 7 first with a short line. Langston's arithmetic: the
  cut first bites at a 1,321-character line; the 40×40 fixture gives a 1,874-character line and a 2,054-character body.

Confirmed by him: BLOCKER-15 exit (b), C-30, C-31, C-32.

## r14, Dec 24: six gaps found consolidating r1-r13 before code, each with the reading I will build unless ruled otherwise

A fresh consolidation of r1-r13 at `a3361b78a` listed what the plan leaves open or contradicts. None changes a ruling; each needs one line so the code does not pick silently.

- **C-37 digest module list (r1 L15, r2 L56 vs r2 L57).** r1/r2 name five files; r2 L57 requires the list to equal the first-party modules loaded on the render path, and a fresh `import ci_build` also loads `ci_class6`, `ci_index`, `ci_text`, `ci_remote`. **Reading: L57 governs; the digest covers the modules the fence finds (the nine of r7 L327-328 that load), and the five-file wording is superseded.**
- **C-38 where the lock and predicate live (r2 L32-36, L35 vs r3 L103).** Standalone capture needs `fingerprints_unusable`, `take_lock`, `drop_lock`, all planned for `dt_archive_run`, but r3 L103 forbids `ci_codex_capture` importing it, and a function-local import still enters C-15's closure. **Reading: the three move to a new leaf module `dt_runlock.py` (no first-party imports), imported by RUN, TRIG and CAP; it joins the installer list, the closure fence and MR `COPIED`. MR's relocated `:52` mutant anchors there.**
- **C-39 C-33's fixture (L693 vs r8 L355, r10 L511).** "A capture-only degrade whose alert raise succeeds exits 0" reads as refused/unmapped/headerless units (exit 0), while every degraded arm exits 10. **Reading: test 35's degraded nightly is a state-key arm (exit 10), asserting `nightly(...) == 10`; L693's sentence is corrected to say units, not degrade.**
- **C-40 the lock when tests call `run()` directly, and what a raising capture does (r2 L37; r6, r10 L516-518).** `capture()` refuses without this pid's lock, `run()` does not take it. **Reading: tests that call `run()`/`run_` take the lock in setUp via `take_lock`. Any exception from `capture()` (including `CaptureRefused`) is caught inside `run()`: code unchanged (r10 L509-512), `capture = {"status": "failed", "detail": <text, 200 chars>}`, clause `failed: <text>`, and the trigger treats it like a non-ok status (problem line, exit 10, state key). Test + mutant per arm.**
- **C-41 gate runner scope (r8 L368).** **Reading: the gate runner also runs `test_ci_codex_capture.py` and `mutate_ci_codex_capture.py`; CAP's new tests and mutants live there.**
- **C-42 small values the plan never fixed.** Standalone capture with unusable fingerprints exits **4** (0 ok, 1 refused, 2 error, 3 lock held are taken); default `codex_root` stays `~/.codex/sessions`; ok status string `"ok"`; capture adds still run when the deadman arm fails (`TRIG:211` early return is moved below them, keeping r9's order otherwise); in the C-4 fallback the stored digest is rewritten only on a re-render.
- **C-43 the installer (C-15, C-18).** `git grep` finds no installer in the repo writing `INSTALLED_FROM.txt` from a frozen list. **Reading: Step 6 writes it (`comms-infra/laptop/transcript-archive/install_bin.py`, frozen list, `INSTALLED_FROM.txt` with source sha256s), and the closure fence reads its list.**
- **Cite corrections:** the exit-10 assertion is `test_dt_archive_trigger.py:155` (r13 L665 said `:156`); `log_line` is also called at TRIG `:267,:277,:281,:299,:308` (r11 L537-538 named two; "RUNS.log is written only by `log_line`" still holds); `last_success` is `:108-121` (r12 L632).

## r15, Dec 24: Langston's rulings on C-38 and C-40 (`1585625920075726902`), taken as he ruled

- **C-38 → option (b).** The standalone `capture` command is **not a layer-(c) entry point in Step 6**: it refuses with one line naming the archive run (`REFUSED: layer (c) needs every machine's fingerprints; run dt_archive_run.py, which captures Codex inside its lock`), exit 2. It therefore needs neither the lock nor the predicate; C-3's `LOCK_HELD = 3` and C-42's exit 4 are **retired for that command**. Fingerprint acquisition stays in RUN; no `dt_fingerprints.py`.
- **C-38 predicate:** `fingerprints_unusable(red)` goes in `dt_transcript.py` beside `Redactor` (stdlib-only, already in CAP's closure and the bin): no new closure member, no new install-list entry. RUN's `:186-189` calls it.
- **C-38 lock:** `dt_runlock.py` holds the lock only: `take_lock`, `drop_lock`, `_holds_run_lock`, and `utc()`, which **moves** there; the trigger imports `utc` back (one format string, read by `_holds_run_lock`, `last_success` and RUNS.log). Conditions kept: (a) `utc` moves, never duplicated; (b) the C-2 fence gains a positive leaf assertion, `dt_runlock`'s own import set ∩ first-party == ∅; (c) the relocated `:52` mutant stays in `mutate_dt_archive_run.py`, killed by `test_dt_archive_run.py` (no seventh runner), with an anchor-manifest row naming `dt_runlock.py` as the mutated file.
- **C-40(a):** `run()` checks `_holds_run_lock(root)` at its own door and raises when false; `main` catches it as exit 8. Tests take the lock in setUp to meet that stated precondition. Test: unlocked `run()` raises. Mutant: guard removed.
- **C-40(b), four conditions:** (1) the clause is `; codex capture: failed: <text, 200 chars>`, a fifth clause form in the fence; (2) `failed` is a dict, never `None`, asserted on that arm; (3) `di.build` still runs after a caught capture raise and the line still carries `shared index <n> bytes`, asserted; (4) one run that both refuses a unit (`rec["refused"]`, data → item key with the open set) and raises (`CaptureRefused("unsafe session id")` → the BLOCKER-5 state key, no items), asserting the two key sets are disjoint; the `failed` arm touches none of the three item keys.
- **C-42 rider:** moved below the capture adds, TRIG `:211`'s returned string **joins** the arm failure with any capture-add problems, tested on an arm-failure night with a failing capture add.
- **C-37 rider:** two lists, two fences that coincide today at nine: the render-path fence is over modules actually loaded (`sys.modules`, r2 L57); the C-15/C-18 closure fence is the static AST closure. Each fence names which it is.
- **Provenance:** the plan revisions sit on topic `migration/infra-convindex-step3`, off the graded ref, until they land with the Step 6 code.

## r16, Dec 26: the trigger capture leg as built, and two places it departs from r15 (C-44, C-45)

Built on topic `migration/infra-convindex-step3` (the commit carrying this section). Nothing installed; no open set exists on the laptop until the arming install seeds it (`seed_open`, C-43).

- **C-44 (departure): the reseed lives in the trigger, not in `ci_codex_capture`.** r7 put the restore beside capture. The open set is the trigger's own file and the trigger may not import `ci_*` at module scope (C-20), so a reseed in capture would need a second copy of the file format. It is `dt_archive_trigger.py reseed-open` (`reseed_open`), keeping the damaged file as `.capture-open.json.bad-<UTC stamp>` and writing the sentinel `__reseeded <utc>__` into each key. `seed_open` (install only) refuses to overwrite a file that exists.
- **C-45 (addition): the capture record gains `read` and `items`.** The trigger needs bare names, not the human lines: `items.refused` = session ids, `items.unmapped`/`items.headerless` = archive-relative file paths, and `read` = every path the night's glob read (the clean set for the two per-file keys, r5 C-9). `checked` now also carries a session repaired after a manifest mismatch (it was re-read and now matches), so a repair is clean for `refused`.
- **As built, against the rulings:** BLOCKER-2 populations (refused over `units`, unmapped over `units + len(unmapped)`, headerless over all three) and the `files > 0` floor; C-9 every open item re-read clean, with `checked` non-empty for refused; BLOCKER-3/4 six degraded arms (missing, unreadable, wrong version, missing key, bad item, write failed) each add only the state key, exit 10 and leave the file byte-identical; BLOCKER-5 state key for not installed / unavailable / failed / an unreadable record, resolving on the first night capture ran and its open set read valid; BLOCKER-8 order arm → capture adds → success resolves → capture resolves, the open set written before any add and a key's list cleared only after its resolve succeeds; C-42 adds still run on an arm failure and the returned string joins both; C-5/C-6/C-9 body text, cut to 1,500 with the never-ack line kept last.
- **Residual, stated:** if the state key's own add fails, that night is in RUNS.log only. A corrupt `.alert-state.json` night returns before the capture resolves (over-holds by one night, never under-holds). C-40(b)(4) is tested as two nights (a refusing night, then a raising one, whose key sets are disjoint), not as one run, because a raising capture returns no record to carry a refusal.
- **Evidence (laptop, win32):** trigger suite sections 10-10f, 143 checks, 0 failed; trigger mutants 56/56 caught, 25 of them new (every BLOCKER above and the C-34 form-1 `last_success` mutant), none by a crash; capture suite PASS with three new checks that fail against the committed capture module (`KeyError: 'items'`); run suite 0 failed, run mutants 49/49, capture mutants 28/28; mutation-anchor check 0 findings with row 14 declared 56.
- **Still to build (r15 list):** the runner= contract fence, the closure fence, C-37's two lists, `run_step6_gates.py` with its receipts file, `install_bin.py` (C-43), and the C-4 render measure.

## r17, Dec 26: the fences, the installer and the redactor digest, as built (offline; nothing installed)

- **The runner= contract fence (C-13, C-17, BLOCKER-9, BLOCKER-11, C-26)** is `test_step6_fences.py` legs 1-3, at `b9c139a6f034c1081eecb564faf8748605d82caa`. Contracts attach to callees; the suite's `call(fn, ...)` wrapper inherits `fn`'s. Each suite runs under a profiler in its own process; every recorded runner is then called once with dummy arguments (machine: host `None`, so local, never ssh); every `runner=` keyword site must be seen at runtime. The two real runners are named, not called. Today: 44 sites; trigger suite 46 recorded + 1 default; run suite 2 recorded. `mutate_step6_fences.py` 5/5, a catch counting only when the suite itself still passed (manifest row 63).
- **C-43 `install_bin.py`** (at `b99bd4421eeecfbd2b162436478a3afd9504f371`): one frozen list, every file the blob at a full reviewed sha, `.run.lock` refuses, old bin kept as `<bin>.<sha9>`, `INSTALLED_FROM.txt` with one sha256 line per file, the open set seeded by the INSTALLED trigger's `seed_open` (kept byte-identical if present). It registers nothing: `schtasks /create /xml` stays a named human step. `test_install_bin.py` 22 checks, 0 failed.
- **The closure fence (C-15, C-18)** is legs 4 and 6: the AST closure of `dt_archive_trigger.py` with function-level imports (14 modules), the `.py` files it opens by path (`dt_secret_hashes.py`), `COPIED`'s eight `ci_*` members and a real temporary install's record (16 files) each equal the frozen list; controls show a planted function-level import and a planted path-read script are found.
- **C-37** is leg 5: `sys.modules` after a fresh `import ci_build, ci_codex_capture` equals their AST closure, and equals `ci_codex_capture.RENDER_MODULES`. **Departure: ten modules, not the nine of r7 L327-328.** `dt_runlock` joined the render path with the lock door (`41b821ec4`); r2 L57 (the list equals what loads) governs, so it is in. It cannot change a render, so the only cost is a digest that also moves when the lock module changes.
- **The redactor digest (r1 item 2, r2 L56):** `redactor_digest(red)` = sha256 over the sha256 of each `RENDER_MODULES` source, read from the file the loaded module came from; the sorted `[name, length]` of layer (c)'s loaded entries; the sorted unreachable names. A listed module not loaded refuses (`failed` record in the run). The run passes its own redactor (`red=red`); capture stamps the receipt and each manifest it writes. **Two readings, stated:** (1) "unreachable names" is the text before ` (` in the stored `"<name> (<reason>)"`, so a changed reason does not move the digest; (2) per C-42 an unchanged unit keeps the digest of the write that produced it - tonight's digest reaches a manifest only when that unit is written. Evidence: capture suite section 13 (key independence, order independence, each input moves it, a source change moves it, an unloaded module refuses, the C-42 keep); capture mutants 37/37 (nine new); run suite two new checks (a 64-hex digest in receipt and manifest, not an empty redactor's); run mutants 51/51 (two new). Manifest rows 13 (43), 54 (37), 62 (line 99).
- **`--runner-only`** runs legs 1-3: the fence's own mutator works in a non-git copy where leg 4's temporary install has no commit to read. The gates run the whole file.
- **Still to build:** `run_step6_gates.py` with its receipts file (C-21, C-24), and the C-4 render measure on the laptop corpus (no Langston or Coltrane files), whose figure and branch go in the receipt and back to Langston before arming.

## r18, Dec 26: C-4 measured over 60 s, so the fallback is built; the gate run and its receipt

- **The C-4 figure (plan r3 L112-118), laptop, 17:28-17:37Z Dec 26, `measure_render_c4.py`, streamed one file at a time as capture reads:** 207 session files, 5,189,473,538 B, 269 units in the five roles, 9,164,000 B of readable output (the r2 L55 corpus, unchanged). Fingerprints built as the run builds them (3 machines, 30 layer-(c) names loaded, 5 unreachable, 0 short). Pass 0, layers (a)(b) only: split 40.2 s (r2: 40.4 s, so this pass is comparable), render 45.9 s (r2: 32.5 s). With layer (c), three passes: **render 66.1 s, 103.0 s, 55.9 s; median 66.1 s**, sha256 0.04-0.08 s. The split, which layer (c) does not touch, also rose to 79.0 s on the 103 s pass, so that pass carried other load on the machine; the median and two of three passes are still over 60 s. **Verdict by the pre-registered rule: FALLBACK.** A first version of the tool held the whole corpus in memory and read 109 s; it measured paging, not rendering (its (a)(b) render was 4x r2's on the same corpus), and is superseded, not used.
- **The fallback, as built (`ci_codex_capture._readable_state`):** an unchanged unit whose manifest carries tonight's redactor digest is not re-rendered; `readable missing` and `readable damaged` are still found every night at sha cost. A different digest re-renders: different bytes are `render changed` and rewritten (as r2); **the same bytes are `restamped`** — the copy rewritten with identical bytes and the manifest given tonight's digest, counted in the receipt's new `restamped` field, not in `repaired`. **Reading of C-42, stated:** "the stored digest is rewritten only on a re-render" — a byte-identical re-render is a re-render, and without the restamp every unit would re-render every night after any redactor change, which is r2's cost forever. With no `red` there is no digest and r2's every-night render stands. **The r16/r17 statement that an unchanged unit keeps the digest of its last write is superseded** for the fallback (section 13's old check replaced by section 14).
- **The limit (r4 L167-169), for the receipt:** in this branch the digest carries the whole `render changed` load; it covers the ten first-party render modules and layer (c)'s names and lengths, not the Python interpreter or any third-party module. **Second limit (Langston, C-42 PROCEED `1586447225905615071`):** the digest keys on layer (c)'s names and lengths, not its values, so a value corrected at the same name and length does not move it and stored copies are not re-rendered against it; the comment at `redactor_digest` now says so. Close = a producer-side revision per entry folded into the digest; flagged, not built.
- **Stability of the unreachable set (Langston's before-arming question):** unreachable is a property of the VALUE (a separator character or under 12 characters, `dt_secret_hashes.entries`), not of reach, and a machine that fails refuses the whole run (`dt_archive_run.fingerprints`), so it cannot flap with network state. Measured on the live transcript archive, laptop, 2026-12-26: all 2,369 readable files whose state line records layer (c) ON (written 2026-11-06 to 2026-12-26) carry ONE unreachable name set, {B2_COLD_KEY, CC_WEBHOOK_URL, DATABASE_URL, TELEGRAM_BOT_TOKEN}; the loaded count moved once, 28 to 30, between the runs at 2026-11-20T23:18:40Z and 23:55:58Z (`RUNS.log`: 106 runs at 28, 426 at 30). Population limit: a file's state line is the state at its last write, not every night's; `RUNS.log` has every run's count but not the names. The C-4 tool's "5 unreachable" is the entry count (one name from two machines); the digest keys on the 4 distinct names.
- **Evidence:** capture suite section 14 (same digest: no render; `--dry-run`: re-render and count, write nothing; new digest, same bytes: one render, restamp, copy bytes unchanged; the next night: no render; damaged and missing found under a matching digest; new digest, different bytes: `render changed`; no redactor: render every run); capture mutants 44/44 (M37-M43 new; M21-M23 re-anchored to the three-part return; M39 is caught first by section 11); anchor check 0 findings with row 54 declared 44.
- **The gate run (`run_step6_gates.py`, BLOCKER-6, C-21, C-24):** derived gate list (closure modules and the data file they read, each with its `test_`/`mutate_` files, plus the three Step-6 files); per-file sha256 before and after, each checked against the blob at HEAD by the runner itself; refuses on any change under `comms-infra/laptop`. The receipt is `B_CONVERSATION_INDEX_STEP6_RECEIPTS.md`, written by the run at the commit it names.

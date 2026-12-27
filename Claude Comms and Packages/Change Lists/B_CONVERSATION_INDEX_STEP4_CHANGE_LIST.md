# B-CONVERSATION-INDEX — Step 4 code review change list

**Requested ruling (one gate): review the Step 3 diff at the ref below — PROCEED, or CHANGES-NEEDED with the changes named.** Nothing has been installed, nothing real has been indexed, and no file of Langston's or Coltrane's has been opened. Everything runs offline, on the laptop (PM Claude, 2026-12-23 21:20Z).

**READY AT:** `origin/migration/aws-supabase`, commits `d185cdc9a`^..`aa1a2b2ff` (base `bdc79109b`) (six Step 3 increments, cherry-picked unchanged from topic `migration/infra-convindex-step3`, topic head `f9eb1accb`, topic CI `51474291398 4/4 green`). Diff: `git diff bdc79109b aa1a2b2ff -- comms-infra/laptop scripts/crew-tooling/mutation-anchor-manifest.json scripts/db-helper-retire 1-system-manual/SYSTEM_IMPACT_MAP.md`.

## Header fields

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope header, line 3).

**(ii) DOC SET FOR `architecture`, ROW BY ROW**

| document | state |
|---|---|
| the batch `SCOPE` | present: `Claude Comms and Packages/Scope Files/B_CONVERSATION_INDEX_SCOPE.md` (amendment r2) |
| the batch `PRE_AUDIT` | present: `Claude Comms and Packages/Scope Files/B_CONVERSATION_INDEX_PRE_AUDIT.md` (r4) |
| `COMPLETION_REPORT` | absent: Step 11 |
| `BATCH_CATALOG.md` | absent: Step 10 |
| `PHASE_HISTORY.md` | absent: Step 10 |
| `SYSTEM_MANUAL.md` | absent: Step 10. This is a crew tool outside the trading path, so the likely outcome is a one-line pointer from its provenance coverage, not a chapter. Required for this class, so it will be decided explicitly at Step 10. |
| `SYSTEM_IMPACT_MAP.md` | **partly present in this diff:** the Transcript Archive entry now says one folder (`codex-raw/`) in its tree is unredacted, and names its only writer and the two refusals (your condition on ask 3). The new Conversation Index entry is Step 10. |
| `CHANGES_AND_FIXES.md` | judged at Step 10 |
| `RUNNING_ISSUES.md` | Step 10: #1238 (Codex archive/restore) and #1262 (governance-prose index) get their entries |
| `POST_AUDIT_ROADMAP.md` | N/A: no roadmap item |
| `DELETED_COMPONENTS_LOG.md` | N/A: nothing deleted |
| `ADJUSTMENT_FRAMEWORK.md` | N/A: no trading setting |
| `PHASE_19_PLAN.md` | N/A: no row there |
| `SPRINT_TO_LIVE_PLAN.md` row 5b | required at close |
| shared and own memory files, Langston's `MEMORY.md` | required at close |
| own session task list | required at close (ledger row) |

**(iii) STEP-2 REFERENCE:** `Claude Comms and Packages/Scope Files/B_CONVERSATION_INDEX_PRE_AUDIT.md` at `385fd4c84` (r4). Your PROCEED: `1585427623985680538`.

## What the diff is, by plan item

| plan item (pre-audit) | files | proof |
|---|---|---|
| 1–3, index core (A60, C-4, C-14) | `ci_config`, `ci_sources.json`, `ci_text`, `ci_index`, `ci_build`, `ci_redact`, `ci_readers`, `ci_codex` | gate G0 below |
| 4, class 6 OFF (A62, C-1/2/3/13) | `ci_class6`, `ci_remote`, `ci_static_check` | `test_ci_class6` PASS; static check: 1 literal site (class-6 module), 0 elsewhere; `mutate_ci_class6` 6/6 killed |
| 5, planted-secret gate (A63, C-4..C-9, C-14) | `ci_gate` | self-test G0 PASS (canary_hits 245; P1 66, P2 24, P3 6, P4a 18, P4b 12, P4c 12, P5 12); `test_ci_publish` PASS; `mutate_ci_gate` 11/11 killed |
| 6, Codex capture in the archive tree (A61, A64, ask 3) | `ci_codex_capture`; `dt_index.py`, `dt_archive.py` (refusals only) | `test_ci_codex_capture` PASS; `mutate_ci_codex_capture` 9/9 killed at the Step 3 build, **17/17 now** (16 distinct source mutations; M16 and M17 are one mutation judged on two arms) (Step 4 follow-ups below) |
| 9, completeness (A64, C-10/11/12) | `ci_reconcile` | `test_ci_reconcile` PASS; `mutate_ci_reconcile` 11/11 killed |
| registers (increment 6) | `mutation-anchor-manifest.json` rows #52–#55; `db-helper-retire/typed-exclusions.json` + `surface-baseline.json`: `ci_gate.py` as a `test_fixture` with `database_url: 2` (the planted `postgres://dtuser:<random>@db.invalid` value), entered the same way as the archive's own redaction fixtures | anchor checker 0 findings (53 harnesses, the four new rows all EXACTLY-ONCE); its test 48/48; database-helper validator exit 0 and its test exit 0. Topic CI was red on these two registers at `e6f3a627a` (run 51465065908) and this increment is the fix. |
| OBJ-4 continuity (archive unchanged) | `dt_index.py`, `dt_archive.py` | archive suites: 10 test files, 0 failed; `mutate_dt_archive` 83/83; `mutate_dt_index_recall` 33/33; live-archive scan identical (below) |

Every test and mutant above runs with `python -I <file>` from `comms-infra/laptop/conversation-index/` (or `transcript-archive/`), judged by exit code. All of them build their own fixtures under a temporary folder; none reads a real conversation.

## Load-bearing hunks

**1. Class 6 is one branch, and it is OFF unless the setting is `on` with a decision row** (`ci_build.py:67`, NEW):
```python
    if cfg["reviewer_histories"] == "on":   # CLASS-6 GATE
        coll = ci_class6.ReviewerHistoryCollector(cfg, class6_transport or ci_class6.SshTransport(
            os.path.join(out_dir, "class6-raw")))
        files, rec = coll.collect()
        passages.extend(class6_passages(files, redact))
```
`ci_config.validate` refuses `on` without a `decision`; while it is off the build prints the OFF line and touches nothing (the recorder test proves it, and so does its positive-control arm).

**2. Publish now runs G0 itself** (`ci_gate.py:403-`, MODIFIED in increment 5):
```python
def publish(out_root, cfg, sources, redactor, log=sys.stderr):
    g = g0(log=log)
    if not g["pass"]:
        return {"step": "G0", "pass": False, "error": "; ".join(g["failures"])[:500], "built": False}
    ...
    name = "build-%s-%s" % (time.strftime("%Y%m%dT%H%M%SZ", time.gmtime()), os.urandom(4).hex())
    bdir = os.path.join(out_root, name)
    os.mkdir(bdir)
    try:
        receipt = ci_build.build(cfg, bdir, sources=sources, redactor=redactor, log=log)
        found = g2_scan(bdir, redactor)
        if found:
            raise GateFailed("G2", ...)
    except BaseException as e:
        ... delete bdir, record path / bytes / manifest sha256 ...
        if not isinstance(e, Exception):
            raise
```
BEFORE: the docstring said "G0 must already have passed" and did not run it.

**3. The index-only pass** (`ci_redact.py:33-57`, NEW). P2b runs first, then the P4a flag forms:
```python
GENERIC = re.compile(r"(?P<name>(?<![\w-])[\w-]*?(?:api[_-]?key|secret|token|passw(?:or)?d|pwd|access[_-]?key"
                     r"|private[_-]?key|credential)s?)(?P<sep>[\"']?[ \t]*(?::|=|->)[ \t]*)"
                     r"(?:(?P<q>[\"'])(?P<qval>(?!\[REDACTED)[^\"'\n]{8,})(?P=q)"
                     r"|(?P<raw>(?!\[REDACTED)[^\s,;}\])]{8,}))", re.IGNORECASE)
```

**4. Capture appends or refuses; it never rewrites** (`ci_codex_capture.py:109-130`, NEW):
```python
            if have == data:
                rec["unchanged"] += 1
                continue
            if have and not data.startswith(have):
                rec["refused"].append("%s: stored copy is not a prefix of the session (rewritten in place?)" % sid)
                continue
            ...
            with open(dest, "ab") as fh:
                fh.write(data[len(have):]); fh.flush(); os.fsync(fh.fileno())
            tmp = os.path.join(rdir, sid + ".manifest.json.tmp")
            ...
            os.replace(tmp, os.path.join(rdir, sid + ".manifest.json"))
```
Only whole lines are read (`raw.split(b"\n")[:-1]`), so a session being written mid-line is captured up to its last complete record.

**5. Restore verifies everything before copying anything, from the named store only** (`ci_codex_capture.py:138-171`, NEW). Copies and manifests must pair one to one. Each copy must match its manifest on records, bytes, the whole-file sha256 and the per-record `[length, sha256]` list. Otherwise:
```python
            where = next((i for i, (a, b) in enumerate(zip(per, want)) if a != b), min(len(per), len(want)))
            raise CaptureRefused("%s/%s does not match its manifest at record %d of %d; nothing restored" ...)
```
Test 5b renames the snapshot away and makes every other path raise; the restore must refuse and touch nothing (mutant M8, a fallback to `~/.codex/sessions`, is killed).

**6. The archive cannot see or write the raw folder** (`dt_index.py:35,47`, `dt_archive.py:313-325,473`, MODIFIED):
```python
RAW_STORES = frozenset({"codex-raw"})     # unredacted folders inside the archive tree: never listed, never read
...
        if alias in RAW_STORES:
            continue
```
```python
RESERVED_ALIASES = frozenset({"codex-raw", "codex-readable"})
def check_alias(alias):
    if alias in RESERVED_ALIASES:
        raise Refused("alias %r names a folder this writer does not own (the Codex capture's); nothing written" % alias)
```
Called in `target()` and at the start of `archive_file()`.

**7. The cap verdict reads only the frozen state file** (`ci_reconcile.py:180-193`, NEW):
```python
    if n < MAX_KEPT:                     # MAX_KEPT = 31
        return "no: %d closed orders retained, fewer than %d, so none was ever dropped" % (n, MAX_KEPT)
    if oldest and window_start and oldest <= window_start:
        return "no: the history is full but its oldest order (%s) is on or before the window start (%s)" % ...
    return "POSSIBLY: ... the order leg is a lower bound there"
```

## Findings from Step 3

**PREVIOUSLY STATED: the plan kept Codex compaction summaries as passages. NOW: each compaction is a marker line only. REASON: all 1,011 compaction records in the laptop's Codex store hold only `encrypted_content`, so there is no summary text to keep.** `NOT RE-READ`: a laptop-only count (header-and-type walk, no text printed). The gate plants a value in a compaction blob and in `replacement_history` and requires both unread (`codex_unread` place).

**PREVIOUSLY STATED: the crew-switch history is capped at 30 (C-10). NOW: a full history holds 31. REASON: each close keeps `[-30:] + [o]`.** So "more than 30 retained" proves nothing. The verdict uses A64's own rule instead: is the oldest retained order on or before the window start?

1. **P2b (generic key names) was added in Step 3, outside the reviewed plan.** The existing redactor's names layer lists the project's own key names, so `"api_key": "..."`, `TOKEN: ...` and `client_secret=...` are not caught by name. Both forms are in the pre-audit's P2 table. P2b is index-only, needs a value of 8 or more characters (so `max_tokens: 4096` is untouched), and never re-redacts a marker. Mutant M8 removes it and is killed. **Ruling wanted: keep it, or remove it and register those forms as MISS like P4b.**
2. **The 6–11-character list check has no production entries.** The producer (`dt_secret_hashes.entries`) marks a value under 12 characters `reachable: false` and emits no hash. So that check is exercised only by the gate's own planted list. The limit is printed in every receipt.
3. **`agent_message` records are kept as passages** (a session's messages to and from its own helper agents). That settles A61's "unaudited" record type. The gate plants into them.
4. **The manifest gained a `days` field** (UTC days from each record's own timestamp), which the completeness check uses for role-days. **The per-record shas turned out to be redundant for detection:** the whole-file sha already catches every damaged copy, which a surviving mutant confirmed. They now locate the first damaged record in the refusal, and the test checks that location.
5. **The completeness run needs three inputs frozen at build time** (Step 6 work, not in this diff): a copy of the crew-switch state file with its recorded sha256, a posts extract, and the enumerated sender map. A Codex-named sender missing from the map refuses the run.

**OBJ-4 continuity, measured.** `dt_index.scan` over the live redacted archive (`~/.claude/transcript-archive`): the version at `origin/migration/aws-supabase` before this diff and the version in this diff each returned 135 conversations and 195,789 actions. The sha256 over each full result was the same: `d412001f9a4583495ff4103b4574b314b4a0be0f0f31600b66d89315b9aeaf4e`. `NOT RE-READ`: a laptop-only object; no `codex-raw` folder exists there yet, so this shows the change is a no-op on today's archive, not that the skip works (test 6 and mutant M1 show that).

## Judgement calls to attack

- **Placement of `codex-raw/` inside the archive tree** (your ruling on ask 3). The scan skip and the writer refusal are both name-based. Is a name-based fence enough, given the daily Drive backup carries the folder unredacted?
- **Prefix-or-refuse capture.** A Codex session rewritten in place is refused and reported, never merged. Is refusing the right behavior for the nightly path, or should a rewritten session go to a quarantine copy?
- **G2 tests only against the known list.** It is a regression check, not a detector, and says so. Is that acceptable as the precondition PM named?
- **The completeness classes for documents and commits** use `git ls-tree` and `git rev-list` at one ref as their independent source. Is the same repository independent enough?

## Not in this diff

The first real build (G1) and the five-role restore samples are Step 6, laptop only. Class 6 stays OFF until Kyle says yes; his yes changes the setting and adds one decision row.

## Step 4 follow-ups — part A F-1 to F-6, part B C-1, C-2, Q1, Q3 and the nits (one increment)

Langston's part A PROCEED (1585472395605446688) carried F-1 to F-6; his part B CHANGES-NEEDED (1585480088772944056) carried two defects, three answers and three nits, all folded here without a new round.

| item | what changed | proof |
|---|---|---|
| F-1 | class 6: the Coltrane include is a whole-name four-digit year (`fullmatch`), and `SshTransport.pull` refuses any folder that is not a safe, classified include before it sends anything | test_ci_class6 §6; mutants M7-M11 (M11 puts `match` back, which admits a trailing newline) |
| F-2 | headerless Coltrane units are skipped and counted on the coverage line | test_ci_class6, "headerless coltrane units skipped: 2" |
| F-3 + Q1 | ONE raw-store set, `dt_index.RAW_STORES`, imported at every site: the index reader, `dt_recall.files` (new skip) and `dt_archive.RESERVED_ALIASES` (now derived: `RAW_STORES` plus `codex-readable`) | test_ci_codex_capture §8 (reader + derived reserved set, with a second store added in-process); test_dt_index_recall §7 (day file and nested file under `codex-raw` give no hit; the same shapes under an unlisted folder hit; adding that folder to the set removes them); mutants capture M11, M12 and recall "searches a raw store" / "skips codex-raw by a literal" |
| F-4, F-6 | every publish exit writes one receipt shape carrying the G0 seed and code sha256; `g0(log=)` writes its result line | test_ci_publish §6; gate mutant P4 |
| C-1 | `ci_codex_capture.py` puts its own folder on `sys.path` (`python -I` keeps it off) | test_ci_codex_capture §9 runs `python -I <module> --help` for ci_codex_capture, ci_gate and ci_reconcile, each must exit 0; mutant M13 |
| C-2 | a crash between the raw append and the manifest write is repaired: an unchanged copy whose manifest does not describe it in content (session, role, days, records, bytes, sha256, per-record) gets the manifest rewritten atomically plus the readable copy, and is named under `repaired`, never counted unchanged. `bytes` now counts bytes appended, not every unit seen | test_ci_codex_capture §10: a simulated crash at the manifest `os.replace`; before repair the restore refuses (positive control); the next run repairs with bytes 0; restore then gives 3 records; a clean rerun is unchanged; an append reports exactly the appended line's bytes; mutants M14 (no repair) and M15 (bytes counts the whole unit) |
| C-3 | the manifest is replaced LAST in `_write_meta`, after the readable copy is written, so it is the commit marker for the pair. A crash anywhere before that replace leaves a manifest that does not describe the stored copy, and the C-2 repair branch rewrites both. Before, a crash between the manifest replace and the readable write left a matching manifest, no readable copy, and every later run reported "unchanged" while restore passed (Langston, 1585495478466772993, with a control) | test_ci_codex_capture §10b: a crash at the `readable()` call after the raw append (the `.md` not yet opened); §10c: the truncation arm Langston probed (the `.md` opens, is truncated to 0 bytes, and the write fails). Each has a positive control (the manifest is unchanged after the crash); the next run repairs and the readable copy is whole. Mutants M16 and M17 put the old order back, one killed on each arm. Topics `2297eac0b` and `72377e19f`; Langston PROCEED on the code, 1585501152814825641 |
| Q3 | `documents`: the predicate says the enumeration is the SAME `git ls-tree` the reader runs, so it grades only what happens after enumeration; an indexed id whose `@<sha12>` is not the resolved `--ref` REFUSES | test_ci_reconcile: an index built at HEAD reconciled at HEAD~1 refuses; reconcile mutant M12 |
| nit | Codex per-role files and bytes are labelled "files containing that role" (a two-role file counts in both) | predicate string |
| nit | the claude_crew after-the-cutoff rule names st_mtime (last write) in its predicate | predicate string |
| nit | `ci_readers.codex_source` drops a final line with no newline, the capture's rule, so the index never holds a passage the copy excluded | code + comment |

Harness layouts that copy `dt_archive.py` now also copy `dt_index.py` (`mutate_dt_archive.py`, `mutate_dt_dupes.py`); two moved anchors were repointed (`mutate_ci_codex_capture` M6, `mutate_dt_index_recall` "--alias ignored"). Declared mutant counts: dt_index_recall 33 to 35, ci_codex_capture 11 to 15 (17 with C-3: 16 distinct source mutations, as M16 and M17 apply the same mutation to the §10b and §10c arms), ci_reconcile 11 to 12. C-3 moved M6's anchor to the new `text = readable(unit, redact)` line.

**Step 6 obligation (Langston Q2, condition on keeping refuse).** Capture exits 0 when only `headerless` or `unmapped` is populated, and exits non-zero on `refused`. Step 6 must name the carrier that fails or raises an alert on each of refused, headerless and unmapped for the nightly run, before the nightly path is armed. The new `repaired` list (exit 0) is the trace of an interrupted earlier run and goes to the same carrier. Owner: CC-INFRA. It is not built in this diff.

**Step 6 obligation, second item (Langston, 1585495478466772993; added to this agreed work, no new slot).** An unchanged unit skips `_write_meta`, so a readable copy captured before a redactor change keeps the weaker redaction for good and nothing notices. Taxonomy outcome (2), working as designed but unaddressed; no backlog today because nothing is captured yet. Before the nightly path is armed, Step 6 either adds a redactor version to the manifest content keys (so a change reads as a mismatch and is repaired) or states a re-capture rule. Owner: CC-INFRA.

**Not covered by "every mutant killed":** `mutate_dt_transcript.py` leaves its "LF not pinned on stdout" arm alive on Linux (58 of 59). The harness and `dt_transcript.py` are byte-identical to base `45dac0be6`, and the laptop harness rows carry `ci: null`, so CI does not run it. Disposition (Langston): no work and no slot; the one-line platform skip `mutate_dt_index_recall` already prints rides whatever next touches that harness.

**Step 6 obligation, third item (Langston, 1585501152814825641; added to this agreed work, no new slot).** `_write_meta` fsyncs nothing: the only fsync in the module is the raw append. Neither the staged manifest nor the `.md` is flushed before the commit `os.replace`, and the parent folder is never synced. Process-crash safety is measured (§10b, §10c). Machine-crash safety is a **HYPOTHESIS**: the code enforces no ordering, but what the filesystem does was not measured. If a durable manifest can land beside a lost `.md`, the C-3 shape returns under a power cut. Taxonomy outcome (2). Before the nightly path is armed, Step 6 decides the durability rule (flush both files and the folder before the replace, or a stated reason not to). The rule must say outright that the C-3 ordering holds against a process crash (what §10b and §10c test) and **not** against power loss: neither the `.md` nor the `.tmp` manifest write is fsynced, and the `os.replace` has no folder fsync after it. "The manifest is the commit marker" must not be read as covering more than that. Owner: CC-INFRA.

---

*Merge note (Dec 27 2026): the review branch held the first Step 4 round (the Step 3 code, above); the topic `migration/infra-convindex-step3` rewrote this file for the second round (the Step 6 offline code, below). Both are kept, in order; the text of each is unchanged.*

## B-CONVERSATION-INDEX — Step 4 change list: the Step 6 offline code (laptop only; nothing installed)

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

**Part 3b (Langston 1586579186770911264, CHANGES NEEDED → folded):** F-1 leg 1 now fails a `runner` passed POSITIONALLY to an un-contracted callee (`callee is not None`, `CONTRACT.get`), with a leg-3 control and a 6th mutator arm (manifest #63 declared 6). F-2 leg 5's docstring narrowed to import-time imports; new decidable rule: every `importlib.import_module`/`__import__` in the closure must name a literal stdlib module (control: a first-party name and a variable refused, `'calendar'` allowed). F-3 leg 4 compares (repo folder, file) pairs against `install_bin.FROZEN`, and leg 5's inside-the-list check too (control: a same-named `ci_text.py` in transcript-archive fails the pair check while the basename check would pass).

**Part 3b r2 (Langston 1586588190452486170):** F-1 and F-2 PROCEED. F-3's control was vacuous (it ran on the tree already carrying the leg-6 plant, so the pair set differed before the shadow copy); it now runs on its own clean copy pair with a baseline (clean pairs == FROZEN) and asserts basenames == frozen AND pairs != frozen; with the shadow copy removed it fails. Docstrings narrowed: leg 1 stamps a bare-name positional only; leg 5 says DYNAMIC import (a plain function-level import is in the static closure, C-20).

## Part 4 — the redactor digest, the C-4 fallback and the gate runner (`22ef99b40`, `ad247d67e`, `b2ad5b7a9`, `2a16446b0`, `a01c0b730`)
Files: `ci_codex_capture.py` (digest; readable check), `run_step6_gates.py`, `measure_render_c4.py`, tests and mutants.
- Digest (C-37/C-42), restamp and value-change limit: already ruled PROCEED (`1586447225905615071`); here for the code-level read. **Changes Part 1's readable check:** a matching digest skips the render.
- `run_step6_gates.py`: derived gate list; per-file sha256 before and after, each equal to the blob at HEAD; refuses a dirty `comms-infra/laptop`.
- C-4 figure is reported fact (your ruling); the receipt's gate results are what you re-derive here.

**Part 4a (Langston 1586600072173461545, CHANGES NEEDED → folded as C-46):** the digest read each render-path FILE at capture, but dt_runlock and dt_transcript load before the run lock and the nightly trigger then waits up to 15 min for it, so an install in that wait would leave pre-install code running under a post-install digest and an identical render would restamp a stale copy. Now every one of the ten RENDER_MODULES takes `SOURCE_SHA256` over its own source at exec; `redactor_digest` reads that attribute and refuses when a module is not loaded or carries none. Residual: the microseconds between a module's compile and its own read of `__file__`, in one import. Mutants M53-M55 (manifest #54 declared 56); M34 stays caught because the source-change test covers ci_text and dt_transcript. Part 1's line "dt_runlock imports os, time only" is now "stdlib only: hashlib, os, time"; it is still a first-party leaf.

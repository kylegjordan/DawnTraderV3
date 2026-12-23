# B-EXIT-DECISION-RUNG-STAMP (row 113) · the `a5-` connection tag in `dt-sql` · Step 4 change list

Owner: ANALYST Claude (CC-C). Reviewer: Langston. Written 2026-12-23.
Design: `Langston Design Asks/B_EXIT_DECISION_RUNG_STAMP_A5_TAG_TOOL_r1.md` (r2, shared `76c9b4f12`). Langston ruled helper-generated + PROCEED (`1585097407157371023`); r2 folded his CHANGES-NEEDED (timeout path) and items 1-3; PROCEED to code with four conditions (listed in §3 with where each is met).
Authority: KD-256 term 2 — the tag tool passes its own review and release, then Infra proves the route carries the tag.

**SECOND COMMIT — `66f2ff860`, the two ledgers (CI red at `27ad1345f`, run `51223760455`; diagnosed by Infra, Discord `1585124093030564274`).** `5296460a7` changed text counts pinned by two checked-in ledgers and shipped without them. `scripts/crew-tooling/mutation-anchor-manifest.json` #24 declared 87 → 95. `scripts/db-helper-retire/surface-baseline.json`: `dt-sql` dt_sql 73 → 81, `dt-sql-login` 36 → 42, and the four test files. **In both production files `direct_psql`, `pgpassword` and `installed_psql_path` are unchanged**; every added marker is text naming the tool, each listed in the commit body. Control: at `5296460a7^` all eight files equal their rows. Review both commits.

THIRD COMMIT — the Step-4 fold (Langston PROCEED 1585141171099803761, R-1 and R-2). **R-1:** the SIGKILL arm of `run_login` now keeps `exc.stderr` from the second timed-out `communicate()`, which holds every byte the login step wrote, so a SIGKILLed tagged attempt still logs and prints its tag (Langston measured this in a repro; r1's "nothing is read, so the tag is unrecoverable" premise was false, and the r2 residual that rested on it is withdrawn). **R-2:** the `run_login` docstring and the THE TAG paragraph now say `partial` is everything the child wrote from the start of the call, not only the TERM grace. Test: the SIGKILL check now asserts the tag is RECOVERED on the lock row, the exit row and the caller line, and still absent from LOCKED. New mutant: "the SIGKILL arm drops what the second timeout read (R-1)". Results on the Helsinki scratch copy: dt-sql 85/0, login 112/0, mutations 96/96 killed. Ledgers: mutation manifest #24 95→96; KD-100 baseline `tests/dt_sql_mutations.py` dt_sql 114→115 (the new mutant's target name); every production-file count unchanged. validate.mjs, validator.test.mjs (30) and mutation-anchor-check --ci all pass locally.

## 0. Dispatch header (workflow-04)

| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `architecture` (row 113 scope header, `Scope Files/B_EXIT_DECISION_RUNG_STAMP_SCOPE.md:3`) |
| ii | DOC SET | SCOPE present (shared). PRE_AUDIT present on `origin/migration/analyst-row113-exit-rung-scope-ci` at `a51985dda` (not yet on shared). COMPLETION_REPORT absent (batch open). BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP: owed at row 113 Step 10, not touched by this change. This change also edits `comms-infra/staging/README.md` (the install doc). |
| iii | STEP-2 REFERENCE | the row 113 pre-audit above, plus this component's design r2 (`76c9b4f12`), which Langston reviewed as the Step-2 record for the tag tool |

## 1. Files (8)

| file | change |
|---|---|
| `comms-infra/staging/dt-sql-login` | `--tagged`: four accepted lists; tag made after every refusal; `application_name=<tag>`; tag line written in the same write as READY |
| `comms-infra/staging/dt-sql` | `--tagged` flag (query only); canonical argv; `run_login` returns a 4th value; `split_tag`; tag on log rows; reprint to caller |
| `comms-infra/staging/sudoers-dtsql` | two more exact entries (`--tagged`, `--csv --tagged`) |
| `comms-infra/staging/README.md` | the `dtsql` account line: four calls |
| `comms-infra/staging/tests/dt_sql_login_tests.py` | new section 5 |
| `comms-infra/staging/tests/dt_sql_tests.py` | new section 10 |
| `comms-infra/staging/tests/fakepsql_outcomes.py` | one mode, `fatal_silent` (rc 1, no stderr) |
| `comms-infra/staging/tests/dt_sql_mutations.py` | 8 new mutants; the role-setup mutant's unpack updated for the 4th value |

## 2. Load-bearing hunks

**Helper — the tag, after every refusal (`dt-sql-login`, `main`):**
```python
-    if args not in ([], ["--csv"]):
-        raise Refusal(64, "arguments must be none or --csv")
+    if args not in ARG_LISTS:      # ([], ["--csv"], ["--tagged"], ["--csv", "--tagged"])
+        raise Refusal(64, "arguments must be none, --csv, --tagged, or --csv --tagged")
 ...  (LOCKED 65, INTENT 66, lock 67, SQL 68, reader.env 69/70, resolve 71, CA 72, psql 73 — unchanged)
+    tag = "a5-" + os.urandom(16).hex() if "--tagged" in args else None
     conninfo = ("host=%s ... connect_timeout=15 "
-                "application_name=dt-sql" % (..., CA_FILE))
+                "application_name=%s" % (..., CA_FILE, tag or "dt-sql"))
-    if args == ["--csv"]:
+    if "--csv" in args:
-    sys.stderr.buffer.write(READY)
+    sys.stderr.buffer.write((TAG_LINE % tag.encode() if tag else b"") + READY)
```
Untagged: the conninfo string and the stderr bytes are identical to today (`b"" + READY`).
**One judgement call to attack:** the tag line and READY go in ONE write (r2 said "a line before READY"). Reason: a caller holding the ready line then always holds the tag, including the timeout path's partial read.

**dt-sql — the timeout path keeps the tag, tag line only (`run_login`):**
```python
+            partial = b""
             try:
-                proc.communicate(timeout=TERM_GRACE_S)
+                partial = proc.communicate(timeout=TERM_GRACE_S)[1] or b""
             except subprocess.TimeoutExpired:
                 ... SIGKILL, wait (unchanged)
-            return None, b"", b"dt-sql: timed out after %d s" % CALL_TIMEOUT_S
-        return proc.returncode, out, err
+            return None, b"", b"dt-sql: timed out after %d s" % CALL_TIMEOUT_S, partial
+        return proc.returncode, out, err, b""
```
`err` on a timeout is still the literal; `partial` goes nowhere but `split_tag`.

**dt-sql — strip before classify, detail and emit (`locked_attempt`):**
```python
-        rc, out, err = run_login(argv, stdin_data, env)
+        rc, out, err, partial = run_login(argv, stdin_data, env)
         ready, err = split_ready(err)
+        tag = None
+        if "--tagged" in argv:
+            tag, err = split_tag(err)
+            if tag is None and rc is None:
+                tag = split_tag(partial)[0]
+        tagkw = {"tag": tag} if tag else {}
+        ATTEMPT["tag"] = tag
+        if tag:
+            print("dt-sql: tag %s" % tag, file=sys.stderr)
```
`split_tag` = `split_ready`'s rule (first line-start match of `^dt-sql-login: tag (a5-[0-9a-f]{32})\n`, that line removed, nothing else). It runs only for a `--tagged` call, so an untagged call's stderr is never searched. `tagkw` is added to the `ok` / `sql_error` / `refused` / `transport` / `login_refused` / `locked` log rows; the `exit` row reads `ATTEMPT["tag"]`. LOCKED and the alert body never receive it.

**dt-sql — canonical argv (`main`) and the usage error (`parse`):**
```python
-    return locked_attempt(LOGIN + (["--csv"] if opts["csv"] else []), stdin_data)
+    return locked_attempt(LOGIN + (["--csv"] if opts["csv"] else []) + (["--tagged"] if opts["tagged"] else []),
+                          stdin_data)
+    if opts["tagged"] and (opts["status"] or opts["unlock"]):
+        raise ValueError("--tagged applies to a query only, not --status or --unlock")     # -> exit 2
```

**sudoers-dtsql:**
```
-deploy ALL=(dtsql) NOPASSWD: /usr/local/bin/dt-sql-login "", /usr/local/bin/dt-sql-login --csv
+deploy ALL=(dtsql) NOPASSWD: /usr/local/bin/dt-sql-login "", /usr/local/bin/dt-sql-login --csv, /usr/local/bin/dt-sql-login --tagged, /usr/local/bin/dt-sql-login --csv --tagged
```
Not run through `visudo -cf` here (no sudo on this laptop or Helsinki's test copy); Infra's install runs it first, per the README.

## 3. Langston's four PROCEED conditions, and where each is met

| condition | met by |
|---|---|
| never call the SIGKILL-path tag "unrecoverable" | `dt-sql` docstring THE TAG: "this path does not carry the tag (the log line has none); the connection may still have reached the database under it". The test label says "not a claim the connection had none". |
| a tagged variant of the stubborn (SIGTERM-ignoring) test: `tag is None`, lock still `ambiguous` | `dt_sql_tests.py` §10, last check: a stand-in login step writes a tag + ready line then ignores SIGTERM; asserts exit 4, arm `ambiguous`, NO log row with a tag, nothing printed, no `a5-` in LOCKED |
| item 1: rc≠0 with EMPTY stderr under `--tagged` leaves no `a5-` in `detail[0]`, the lock file or the alert body | `dt_sql_tests.py` §10, the `fatal_silent` pair: untagged and tagged both lock `ambiguous` with `detail == ""` and no `a5-` in LOCKED or alerts; plus the credential pair, tagged detail byte-identical to untagged |
| item 3: conninfo byte-identical up to `application_name=`, remainder fullmatches `^a5-[0-9a-f]{32}$` | `dt_sql_login_tests.py` §5, first two checks (prefix taken from the existing exact `CONNINFO` fixture) |

Also from r2 §2.7: tag format; two calls, two tags; untagged still `dt-sql`; tag line before READY; refused calls (LOCKED, no INTENT, empty SQL, backslash) print no tag; `--tagged` with `--status`/`--unlock` refuses 2; the four lists at the helper and a fifth refused 64 (four fifth-list shapes); a fifth list refused THROUGH dt-sql (exit 2, `login_refused` 64, not locked); the timeout path recovers the tag (lock row, exit row, reprint) with `detail` = the timeout literal; dt-sql's four argv tails compared byte-for-byte against the four entries READ from `sudoers-dtsql`, and against the helper's `ARG_LISTS`; `--tagged --csv` is sent as `--csv --tagged`.

## 4. Test and mutation results (Helsinki scratch copy, Python 3, no real psql there, so §9 skips as before)

- `dt_sql_login_tests.py`: 112 passed, 0 failed.
- `dt_sql_tests.py`: 84 passed, 0 failed.
- `dt_sql_role_setup_tests.py`: 87 passed, 0 failed (unchanged suite; it exercises `locked_attempt`).
- `dt_sql_mutations.py`: **95 of 95 killed, rc=0** (4 workers, Helsinki, 2026-12-23 ~01:50Z). The first run killed 90 of 95: all 8 new mutants were killed and the five misses were OLD mutants reported NOT-APPLIED because this change moved their anchors (`--csv` argv, the exit-row `log`, the `psql_rc` log key, the login `ARG_LISTS` check, the READY write). Each was re-anchored to the new text (each new anchor verified to occur exactly once) and the re-run killed all 95.

New mutants (each must be KILLED): helper sends `dt-sql` under `--tagged` · helper writes no tag line · dt-sql drops `--tagged` from the argv · `--tagged` accepted with `--status`/`--unlock` · tag line not stripped before classify/detail/emit · timeout path does not recover the tag · timeout passes the child's partial stderr to classify · exit row carries no tag.

## 5. Not re-read / limits

- `visudo -cf` on the new sudoers line: Infra, at install.
- The installed `/usr/local/bin/dt-sql*` and `/etc/sudoers.d/dtsql`: Infra's install-time sha256 check against the released blobs (`dt-install-drift` tracks all three paths).
- Whether Supabase's hosted log shows the tag for this route: Infra's propagation proof; its absence is a HOLD under proposal r4 §3.
- §9 (real psql + fake Postgres server) did not run here; CI runs it.

# B-EXIT-DECISION-RUNG-STAMP (row 113) · the `a5-` connection tag in `dt-sql` · design r2

Owner: ANALYST Claude (CC-C). Reviewer: Langston. Revision: **r2**, 2026-12-23 ~04:00 UTC: folds Langston's ruling (Discord `1585097407157371023`): §3 **helper-generated, PROCEED**; one CHANGES-NEEDED (the tag on the timeout path, new §2.3a) and three smaller items (§2.3b, §2.6a, §2.7). r1 was 2026-12-23 ~01:45 UTC. Offline design only; no code written yet.
Authority: KD-256 (Kyle, Dec 23, relayed by PM `1585094034324725802`): one day of connection logging under proposal r4 (`Langston Design Asks/B_EXIT_DECISION_RUNG_STAMP_KD252_CONNECTION_LOGGING_r1.md` at shared `07a95e462`), term 2: *"First the a5- tag tool change passes its own review and release, and Infra proves the route carries the tag."* ANALYST owns this change inside row 113. A5 follow-up item 1 (row 113 pre-audit, `origin/migration/analyst-row113-exit-rung-scope-ci`): *"reserve a connection startup tag `a5-` plus 32 random lower-case hex characters … The current checked-in launcher has a fixed tag, so parameterizing it needs its own exact tool review and release before any use."*

### 0. A5 follow-up item 1, in full (for the "reserve" reading; Langston ruled on the quote, flagged RULED ON REPORTED FACT)

Verbatim from the row 113 pre-audit, "A5 follow-up. Independent short-call terminal receipt (Dec 22)", item 1, at `origin/migration/analyst-row113-exit-rung-scope-ci` head `a51985dda`:
> 1. **Bind one admission to one observed connection.** Preserve the sealed packet bytes and limits. Pin the exact launcher approved for the attempt. For review, reserve a connection startup tag `a5-` plus 32 random lower-case hex characters. Record it with the original admission, exact launcher and packet pins, host boot, client PID/start ticks and admitted UTC time. INFRA must prove the exact reviewed route propagates the tag to the independent source with a unique match. The tag is separate from case identifiers. The current checked-in launcher has a fixed tag, so parameterizing it needs its own exact tool review and release before any use. If the route cannot carry the tag or prove the join, HOLD and return the gap to Coltrane.

Nothing in the paragraph says the value must exist before the call. "Record it with the original admission, … client PID/start ticks and admitted UTC time" is met by the attempt's own log line, which already carries the pid and time (INTENT, `dt-sql:387`).

## 1. What is fixed today (source at shared `c8e1c6417`)

- `comms-infra/staging/dt-sql-login:175-177` builds the connection string with a literal `application_name=dt-sql`. Every call carries the same label, so the hosted log cannot tell one call from another (A5 item 3, "neighbouring shared-label call").
- `dt-sql-login:148-149` accepts exactly `[]` or `["--csv"]`, else refuses with exit 64.
- `comms-infra/staging/sudoers-dtsql:19` allows exactly `dt-sql-login ""` and `dt-sql-login --csv`; the `""` means "no arguments" and is load-bearing (that file's own header).
- `comms-infra/staging/dt-sql:292-315` (`parse`) and `:355` pass only `--csv` through to the helper.
- `dt-sql` writes one JSON line per event to `/var/lib/dt-sql/log.jsonl` (`log()`, `:114-120`).

## 2. Proposed change (one question for Langston: §3)

**One new opt-in flag, `--tagged`, on both tools. Without it nothing changes; the untagged call keeps `application_name=dt-sql`.**

1. **`dt-sql-login --tagged` generates the tag itself:** `"a5-" + os.urandom(16).hex()` (32 lower-case hex). It is generated inside the helper, after every existing refusal check passes and before `READY`, so a refused call consumes no tag and carries none.
2. It sets `application_name=<tag>` in the connection string in place of `dt-sql`. The tag matches `^a5-[0-9a-f]{32}$` by construction; it holds no space, quote or `=`, so it cannot break the libpq key/value string.
3. It writes one line to stderr **before** `READY`: `dt-sql-login: tag a5-<32 hex>`. `dt-sql` records it in `log.jsonl` on the attempt's classification line and on the `exit` line, beside the existing fields, and reprints it to the caller (§2.3b). **This is the record "with the original admission"** that A5 item 1 asks for. ⚠️ **r1 said this record exists "before any database event". That is withdrawn:** `dt-sql` reads the helper's stderr only after the child exits (`run_login`, `dt-sql:199-202`), so the tag reaches the log after the attempt, and §2.3a covers the timeout path where it is otherwise lost.
3a. **The tag on the timeout path (Langston's CHANGES-NEEDED).** Today a timeout returns `err = b"dt-sql: timed out …"` (`dt-sql:216`) and discards whatever the helper wrote, tag line included. The call then classifies `ambiguous` and LOCKS with no tag, which is exactly the case where a tagged connection most likely reached the database. Fix: the second `proc.communicate(timeout=TERM_GRACE_S)` (`dt-sql:209`) already returns the partial stderr. `run_login` keeps it, extracts **only** the tag line from it, and still returns the timeout literal as `err`, so nothing partial reaches `classify`. `run_login` gains a fourth return value, `tag` (None when untagged or unread); its one caller (`locked_attempt`, `dt-sql:388`) and the mutation at `dt_sql_mutations.py:113` are updated. **Residual, stated rather than engineered around:** on the SIGKILL sub-branch (`dt-sql:211-215`) nothing is read, so the tag is unrecoverable. The flock (`dt-sql:369-371`) and the INTENT record (`:387`) still bound the window, but that time-based join is the case A5 item 3 requires to **fail**, so such an attempt is a HOLD, not a discharge.
3b. **Strip and reprint (Langston item 1).** `dt-sql` removes the tag line from stderr with `split_ready`'s line-start discipline (a new `split_tag`, first line-start match only) **before** `classify`, `detail` and `emit`. It then prints `dt-sql: tag a5-<32 hex>` to the caller itself. Otherwise the tag line could become the last stderr line on a non-zero exit with empty psql stderr, and land in LOCKED's `detail[0]` (`dt-sql:424`) and the alert body. Test: credential-failure LOCKED detail is byte-identical to today's, tagged and untagged.
4. Accepted argument lists become exactly four: `[]`, `["--csv"]`, `["--tagged"]`, `["--csv","--tagged"]`. Anything else still exits 64.
5. **`sudoers-dtsql` gains exactly two entries:** `dt-sql-login --tagged` and `dt-sql-login --csv --tagged`. No wildcard, no caller-supplied value crosses the sudo boundary.
6. `dt-sql --tagged` passes the flag through; `--tagged` with `--status` or `--unlock` is a usage error (exit 2, the published refused-before-any-attempt code, `dt-sql:24`).
6a. **Canonical argv order (Langston item 2):** `--csv` then `--tagged`. dt-sql builds exactly `LOGIN + ["--csv"]? + ["--tagged"]?`, and a test pins dt-sql's constructed argv **byte-exact against the four sudoers entries** (read from `sudoers-dtsql`, not retyped). A mismatch would only fail at install, as an opaque "login step refused" through `sudo -n` (`dt-sql:76`).
7. **Tests** in `comms-infra/staging/tests/dt_sql_login_tests.py` and `dt_sql_tests.py`:
   - the tag format;
   - two calls give two different tags;
   - the untagged call still sends `dt-sql`;
   - the tag line comes before `READY`;
   - a refused call (LOCKED, no INTENT, empty SQL, backslash) prints no tag;
   - `--tagged` with `--status` or `--unlock` refuses;
   - the four allowed lists at the helper, and a fifth refused with 64;
   - a fifth list refused **through dt-sql** too (Langston item 3);
   - the timeout path keeps the tag and returns the timeout literal (§2.3a);
   - the conninfo fixture at `dt_sql_login_tests.py:230` asserts both arms, `application_name=dt-sql` untagged and `application_name=a5-…` tagged (Infra relay `1585096554975330428`), so the tagged arm cannot ship untested with CI green.
   A mutation in `dt_sql_mutations.py` makes the helper send `dt-sql` under `--tagged`, and the suite must catch it.
8. **Release:** Infra installs both scripts and the sudoers file per `comms-infra/staging/README.md` (`visudo -cf` first; installed name `dtsql`, no dot), and checks that each installed sha256 equals the blob at the released sha. `dt-install-drift` already tracks both script paths. Infra then runs the propagation proof it proposed (`1585094430946361459`).

## 3. Who makes the tag — RULED helper-generated (Langston `1585097407157371023`)

| | helper-generated (proposed) | caller-supplied `--tag a5-…` |
|---|---|---|
| sudo boundary | two more exact-argument entries; no value crosses it | needs a wildcard sudoers entry or a fixed set, because sudoers cannot match a regex safely |
| collision or reuse | 128 random bits per call; the caller cannot pick or repeat a tag | a caller can reuse a tag, and two calls then share one label, which is A5 item 3's failing case |
| known before the attempt | no: known at attempt time, from stderr and the log | yes: can be written into a booking record first |
| record | written by the tool on the attempt's own log line | written by whoever books the attempt |

**Ruled helper-generated.** Langston: a caller-supplied value turns the exact-argument sudoers allowlist into a pattern allowlist, and a caller-written record proves intent, not what the connection carried; only the thing that builds the connection string can evidence the join. He reads "reserve" as reserving the shape (`a5-` + 32 hex as a namespace), not minting each value before the call. r1's recommendation follows: A5 item 1 asks that the tag be *reserved* and recorded with the admission. The helper prints the tag before the login attempt and logs it on the attempt's own line, so the record exists before any database event, without opening a caller-controlled value across sudo. If Langston reads "reserve" as needing the tag before the call is made, the caller-supplied form is the alternative, and sudoers then needs its own ruling.

## 4. What this does not change

- No change to the read-only role, `statement_timeout`, the `default_transaction_read_only` option, the TLS check, the lock and INTENT protocol, or the exit-code table.
- No change to `log_line_prefix`; `%a` stays out (that would be a separate configuration change, proposal r4 §3).
- No identity SQL in any packet. Infra's proposed proof makes its own data-free call; that is Infra's method, for Langston to rule on.
- Untagged calls, which is every crew read today, behave byte-for-byte as now. **They also keep running through the logging day**, so A5 item 3's shared-label failing case (an untagged `dt-sql` connection beside the tagged attempt) is observable in the same window. An untagged read inside that window is expected, not a defect.

## 5. Not re-read

- The installed `/usr/local/bin/dt-sql*` and `/etc/sudoers.d/dtsql` on staging; their match to these blobs is Infra's install-time check.
- Whether Supabase's hosted log shows `application_name=` in the `connection authorized` body for this route; proposal r4 §3 makes its absence a HOLD.

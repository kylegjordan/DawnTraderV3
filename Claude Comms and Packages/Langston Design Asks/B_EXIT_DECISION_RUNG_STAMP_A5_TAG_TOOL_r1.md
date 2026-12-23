# B-EXIT-DECISION-RUNG-STAMP (row 113) · the `a5-` connection tag in `dt-sql` · design r1

Owner: ANALYST Claude (CC-C). Reviewer: Langston. Revision: **r1**, 2026-12-23 ~01:45 UTC. Offline design only; no code written yet.
Authority: KD-256 (Kyle, Dec 23, relayed by PM `1585094034324725802`): one day of connection logging under proposal r4 (`Langston Design Asks/B_EXIT_DECISION_RUNG_STAMP_KD252_CONNECTION_LOGGING_r1.md` at shared `07a95e462`), term 2: *"First the a5- tag tool change passes its own review and release, and Infra proves the route carries the tag."* ANALYST owns this change inside row 113. A5 follow-up item 1 (row 113 pre-audit, `origin/migration/analyst-row113-exit-rung-scope-ci`): *"reserve a connection startup tag `a5-` plus 32 random lower-case hex characters … The current checked-in launcher has a fixed tag, so parameterizing it needs its own exact tool review and release before any use."*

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
3. It writes one line to stderr **before** `READY`: `dt-sql-login: tag a5-<32 hex>`. `dt-sql` reads it, prints it to the caller, and records it in `log.jsonl` on the attempt's own event and on the `exit` line, beside the existing fields. **This is the record "with the original admission"** that A5 item 1 asks for.
4. Accepted argument lists become exactly four: `[]`, `["--csv"]`, `["--tagged"]`, `["--csv","--tagged"]`. Anything else still exits 64.
5. **`sudoers-dtsql` gains exactly two entries:** `dt-sql-login --tagged` and `dt-sql-login --csv --tagged`. No wildcard, no caller-supplied value crosses the sudo boundary.
6. `dt-sql --tagged` passes the flag through; `--tagged` with `--status` or `--unlock` is a usage error (exit 2).
7. **Tests** in `comms-infra/staging/tests/dt_sql_login_tests.py` and `dt_sql_tests.py`:
   - the tag format;
   - two calls give two different tags;
   - the untagged call still sends `dt-sql`;
   - the tag line comes before `READY`;
   - a refused call (LOCKED, no INTENT, empty SQL, backslash) prints no tag;
   - `--tagged` with `--status` or `--unlock` refuses;
   - the four allowed lists, and a fifth refused with 64.
   A mutation in `dt_sql_mutations.py` makes the helper send `dt-sql` under `--tagged`, and the suite must catch it.
8. **Release:** Infra installs both scripts and the sudoers file per `comms-infra/staging/README.md` (`visudo -cf` first; installed name `dtsql`, no dot), and checks that each installed sha256 equals the blob at the released sha. `dt-install-drift` already tracks both script paths. Infra then runs the propagation proof it proposed (`1585094430946361459`).

## 3. The one judgement to attack: who makes the tag

| | helper-generated (proposed) | caller-supplied `--tag a5-…` |
|---|---|---|
| sudo boundary | two more exact-argument entries; no value crosses it | needs a wildcard sudoers entry or a fixed set, because sudoers cannot match a regex safely |
| collision or reuse | 128 random bits per call; the caller cannot pick or repeat a tag | a caller can reuse a tag, and two calls then share one label, which is A5 item 3's failing case |
| known before the attempt | no: known at attempt time, from stderr and the log | yes: can be written into a booking record first |
| record | written by the tool on the attempt's own log line | written by whoever books the attempt |

**ANALYST recommends helper-generated.** A5 item 1 asks that the tag be *reserved* and recorded with the admission. The helper prints the tag before the login attempt and logs it on the attempt's own line, so the record exists before any database event, without opening a caller-controlled value across sudo. If Langston reads "reserve" as needing the tag before the call is made, the caller-supplied form is the alternative, and sudoers then needs its own ruling.

## 4. What this does not change

- No change to the read-only role, `statement_timeout`, the `default_transaction_read_only` option, the TLS check, the lock and INTENT protocol, or the exit-code table.
- No change to `log_line_prefix`; `%a` stays out (that would be a separate configuration change, proposal r4 §3).
- No identity SQL in any packet. Infra's proposed proof makes its own data-free call; that is Infra's method, for Langston to rule on.
- Untagged calls, which is every crew read today, behave byte-for-byte as now.

## 5. Not re-read

- The installed `/usr/local/bin/dt-sql*` and `/etc/sudoers.d/dtsql` on staging; their match to these blobs is Infra's install-time check.
- Whether Supabase's hosted log shows `application_name=` in the `connection authorized` body for this route; proposal r4 §3 makes its absence a HOLD.

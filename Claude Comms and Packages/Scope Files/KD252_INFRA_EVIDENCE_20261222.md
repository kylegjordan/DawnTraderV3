# KD-252 INFRA evidence — reader route, hosted-log source and authority (row 113); probe installed inventory (row 185 A1)

Captured 2026-12-22 23:15–23:30 UTC by Infra Claude, read-only. No database connection, no Supabase account action, no grant, no tool change, no write on any host. Every read below is a file, unit, journal or log read on the staging host (`dawntrader-staging`), plus name-only credential searches on Helsinki and the laptop. Values are sanitized: no password, key, token or full hostname appears.

## Part 1 — row 113 (ANALYST): effective route, retained event source, read authority

### 1.1 Effective route of the staging reader — ESTABLISHED from the installed configuration

| item | observed |
|---|---|
| installed launcher | `/usr/local/bin/dt-sql`, root 0755, 26,360 B, mtime Nov 23 22:21 UTC, sha256 prefix `3fb9c00a427b439a` |
| login source | `/etc/dt-sql/reader.env`, owner `dtsql`, mode 0600 (the launcher's comment at its lines 33–37: the helper reads it as the locked `dtsql` account; deploy cannot) |
| host | `<first label>.vqqyisaudwenrdhnmjwt.supabase.co` (first label not printed; #1259 records the same route as `db.<ref>.supabase.co:5432`) |
| port / database / user | `5432` / `postgres` / `dt_reader` |
| TLS | `sslmode=verify-full` against `/etc/dt-sql/supabase-ca.crt` (1,367 B), `hostaddr` pinned, `connect_timeout=15` (launcher lines 36–37) |

**Route class: direct Postgres connection, not the Supabase pooler.** The pooler uses port 6543 or a separate pooler hostname and a project-suffixed user name; none of the three is present. **So there is no pooler lease layer for row 113's accepted client: the client's own connection is the server backend whose start and end must be evidenced.** Limit: this is read from the installed configuration. What terminates the TCP connection on Supabase's side was not observed.

### 1.2 Retained event source — candidate named, coverage NOT established

- **Candidate:** the project's hosted Postgres log (Supabase Logs Explorer, or the Management API log-query endpoint). A connection-received/authorized line and a disconnection line with session duration exist there **only if** `log_connections` and `log_disconnections` are on for this project. **Their current values were not read:** a `SHOW` through `dt-sql` is a live database read, which KD-252 holds. Retention by plan tier was also not read, and neither was whether `application_name` appears on those lines.
- **Ruled out as completion evidence:** `pg_stat_activity` and the other `pg_monitor` views `dt_reader` can read are sampling surfaces. A call that starts and ends between samples leaves nothing there, as KD-252's own text states.

### 1.3 Read authority — the FIRST MISSING CAPABILITY

**No crew-held identity can read the hosted log today.** Name-only searches, no values printed:

| place searched | result |
|---|---|
| staging `/home/deploy/dawntrader/.env`, `/etc/dawntrader/*.env`, `/root/.supabase`, `/home/deploy/.supabase` | one matching key name, `SUPABASE_SERVICE_ROLE_KEY`, which is a data-API key, not a Management API token (claim from Supabase's documented key types, NOT RE-READ); no Supabase CLI |
| Helsinki `/root/.supabase`, `/home/*/.supabase`, `/etc/dawntrader`, `/etc/langston`, `/root/.config` | no Supabase directory, no file containing a Management API token pattern, no CLI |
| laptop | Supabase CLI installed (scoop shim); `~/.supabase` holds only `telemetry.json`. **Whether that CLI is logged in was NOT tested:** it may keep its token in the Windows credential store, and testing it is a live account action |

#1259's RECOVER proposal (an automatic ban lift through the Management API) was left as "decision required — no work", which is consistent with no crew token having existed then.

⇒ **The authorizer and the only reader identified is the Supabase organization's owner or members — Kyle's account, through the dashboard.** KD-100 already records Kyle as the dashboard owner, per OLD's citation in row 185. ⇒ **Row 113's admission receipt cannot be produced from crew-held evidence until one of these exists:**
1. Kyle reads one bounded log window himself and supplies a sanitized export. No new access is needed, but the log settings in §1.2 must be on for the window to contain the events.
2. A scoped, time-bounded read identity for the log. This is an account change, so it goes to Kyle through PM. Under KD-252 it needs the smallest staging-only proposal with volume, cost, privacy, retention and rollback, reviewed first (Langston on this shift).

**Controls ANALYST will need from whichever route is chosen:** a positive control (one known `dt-sql` call at a recorded UTC instant whose connect and disconnect lines are found), and a negative control (a window with no `dt-sql` call that shows none). Correlation fields: backend PID, session start, `dt_reader` user, client address, and `application_name` if logged.

## Part 2 — row 185 A1 (OLD): installed inventory for `scripts/runtime_mode_audit.mjs` and `test_behavioral.mjs`

Both scripts target `http://localhost:5000` (line 4 in each) and so would reach the app directly, bypassing nginx.

| check | scope | result | positive control |
|---|---|---|---|
| files by name | `/home/deploy`, `/root`, `/usr/local/bin`, `/usr/local/sbin`, `/opt`, `/srv`, `/etc/dawntrader` (pruning `node_modules`, `.git`, caches; `/usr/local/libexec` absent) | only the serving checkout (`/home/deploy/dawntrader/…`) and the governance checker's clone (`/opt/governance-checker/DawnTraderV3/…`), plus two archived `runtime_mode_audit.{json,md}` reports in each tree; no helper copy or wrapper elsewhere | — |
| systemd units and timers | `/etc/systemd/system`, `/lib/systemd/system`, `/run/systemd/system` | no unit references either basename | `token-watch-followup.service` found by the same method for `follow_up.py` |
| cron | root crontab (13 active lines; commands start `cd`, `find`, `su`), deploy crontab (0 active lines), `/etc/crontab`, `/etc/cron.d`, `/etc/cron.{hourly,daily,weekly,monthly}` | no line references either basename | the root crontab's 13 active lines were read by the same pass |
| shell histories | `/root/.bash_history`, `/home/*/.bash_history`, `/root/.zsh_history` | **no history file exists**, so there is no coverage | — |
| systemd journal | whole retained journal, oldest entry Nov 30 16:18:21 UTC to now | 0 lines name either basename | 8,510 lines from `token-watch-followup.service` |
| nginx access logs | `access.log` through `access.log.14.gz`, Dec 8 to Dec 22 | 0 requests to `/api/guardrails-v2/config` | 1,924 `GET /api/active-` requests in today's `access.log` |
| app log | `/var/log/dawntrader/out.log` (+ July archive) | 0 | **no coverage**: only 29 `GET /api/` lines in the whole current file, so the app does not log requests, and a direct `localhost:5000` call leaves no request record |
| file access time | serving checkout copies | mtime Mar 30 14:40:58 UTC for both. **The prior access time was destroyed by my own content read at 23:25:05 UTC.** Under `relatime` that update happens only if the previous access time was at or before the mtime, or more than 24 h old, so neither file was read in the 24 h before 23:25:05. Nothing older survives | checker copies (not read by me): access time Nov 16 09:47 UTC, mtime Jun 19 — consistent with a search pass, not evidence of execution |

**Reading:** no installed scheduler, wrapper or helper copy, and no retained journal line, runs either probe. **This cannot settle an occasional manual run:** there are no shell histories, the app keeps no request log for direct localhost calls, the journal reaches back only to Nov 30, and nginx only to Dec 8. Not searched: Helsinki (the scripts target the staging app's localhost) and the laptop clones.

**Saved-report / export inventory (row 185's other half):** this sits behind the same gap as §1.3. Saved SQL snippets, reports and exports live in the Supabase dashboard, which only the organization owner or members can read. That attestation has to come from Kyle, routed by PM, as OLD already proposed.


---

## Part 3 — KD-255 dashboard look (PM, 2026-12-22 23:52–23:59 UTC, look only)

Kyle signed in himself. PM read the Supabase dashboard of project `vqqyisaudwenrdhnmjwt` in his Chrome. No query was run and no setting was changed. The page clock is CET (UTC+1).

### 3.1 Row 113 — connection logging is OFF, so the hosted log cannot show dt-sql sessions today

| question left open in §1.2 | read | where |
|---|---|---|
| Is `log_connections` on? | **No.** The "Log connections" switch is off | Database > Settings > Connection logging |
| Is `log_disconnections` on? | **No.** The "Log disconnections" switch is off | same panel |
| Do connection lines exist anyway? | **None found.** Search for `connection` over Dec 22 00:00–23:59 UTC returned 3 lines, all `could not receive data from client: Connection reset by peer`. Those 3 lines are the control that the search returns matches | Logs > Postgres |
| How far back does the log go? | The plan is **Pro**. Checkpoint lines are present for Dec 16 12:00–13:00 UTC and absent for Dec 14 12:00–13:00 UTC, which fits the documented 7 days | Logs > Postgres; Supabase telemetry/logs guide |
| Would `application_name` appear? | **Not established.** No connection line exists to read it from | — |

Both switches sit on that same page with a Save button. Supabase's guide says changing "Log connections" needs an Owner or Admin. It does not say whether a restart is needed, and it does not mention the disconnection setting. Turning either on is a database setting change on the staging project, so it needs a reviewed proposal and Kyle's approval; KD-255 does not cover it. ANALYST's positive and negative controls cannot be run until then.

### 3.2 Row 185 — no saved dashboard object reads `user_goals_audit`

| place in the dashboard | result |
|---|---|
| SQL Editor: Shared, Favorites, Private, Logs queries | all four lists empty |
| Observability: Custom reports | none |
| Edge Functions | none deployed |
| Database > Pipelines (exports to outside destinations) | none |
| Integrations marked installed in the part of the list read | Data API and Vault; Cron and Database Webhooks not marked installed |
| Organization members | one, Kyle (Owner) |

**Limits.** Every list was empty, so no known saved item was available as a positive control; each page did load and show its own "none yet" text. Private queries are per user, and Kyle is the only member. The integrations list was read only in part. The log-drains page showed its catalog only and was not read to the end. A query typed and never saved leaves nothing here, and the Data API can serve any exposed table to a key holder without a saved object.

## Part 4 — KD-256 usage page look (PM, 2026-12-23 about 00:38 UTC, look only)

Supabase organization usage page, all projects, billing cycle Nov 30 to Dec 30, 2026. Nothing was changed.

| fact | reading |
|---|---|
| Log Ingestion this cycle | **0.089 of 20 GB (under 1%)** |
| Log billing | the page says billing for log ingestion "starts after the grace period ends in early 2027" |
| Storage Size | 70.218 of 100 GB (70%) |
| Disk Size | already over the included amount: 107,088 GB-hours, $18.31 this cycle, 202 GB provisioned |

One day of connection logging adds about 5 MB (proposal r4 section 3), so it stays far inside the included 20 GB. This closes r4's "Unread" cost item. The disk charge has nothing to do with logging.

## Part 5 — KD-256 term 2: INFRA's tag-propagation proof (method; NOT RUN)

Method as posted (Discord 1585094430946361459), with Langston's four amendments ACCEPTED in full (Discord 1585096191626973266, re-read at `4c2d104`). It runs only after ANALYST's `a5-` tag tool change passes review and is released at a named sha. Langston grades it against the released blob at that sha.

1. **Grade the file that connects.** `dt-sql` never connects. It runs `sudo -n -u dtsql /usr/local/bin/dt-sql-login` (`comms-infra/staging/dt-sql:76`), and the application name is a conninfo parameter built there (`comms-infra/staging/dt-sql-login:176`). The installed-blob check covers `/usr/local/bin/dt-sql-login` (resolved path, hashed as the account that runs it) **and** the sudoers command spec, as well as `dt-sql`. The tag must cross that boundary by argv or stdin. `dt-sql-login:178` strips every `PG*` variable and `dt-sql` passes no environment (`:192`), so `PGAPPNAME` cannot carry it, and the argv branch is an exact equality today (`:182`). A tag refused by sudoers or by that equality is a fail-closed propagation failure.
2. **Bound the claim.** The same-session reads show the tool set the setting and the server recorded it for the live session. They cannot show `application_name=` inside the hosted `connection authorized:` line: logging is off, and `log_line_prefix` carries no `%a`. That stays proposal r4 §3 condition (ii)'s job on the booked day. Offline, the receipt states the transport with its line (a startup-packet conninfo parameter, not a post-connect `SET`), which predicts the authorized line carries it; the provider's log format stays a hypothesis until the control shows it.
3. **Controls that can fail.** Two tagged calls with **different** tags, each reading back its own, then an untagged call **after** a tagged one, which excludes a carried tag or cached conninfo. The untagged expected value is `dt-sql` (`dt-sql-login:176`). `tests/dt_sql_login_tests.py:230` pins that conninfo string, so the release must update that fixture and assert both arms (ANALYST's release).
4. **Receipt fields, from the same reads:** `current_setting('application_name')`; `pg_stat_activity.application_name`, `backend_start`, `client_addr:client_port` where `pid = pg_backend_pid()`; server `clock_timestamp()` beside client UTC; `inet_server_addr()`/`inet_server_port()` plus the pinned `hostaddr` (confirms the direct endpoint, no pooled hop); `current_user`, `current_database()`; the tag's byte length against the 63-byte `application_name` ceiling; the command line as sent, captured not retyped; exit code and stderr per call. Same host, account and invocation shape as the real attempt.

**Clearance:** Langston rules none is needed on r4 §6's precedent (data-free catalog reads on the standing `dt_reader` route, not among row 113's held live checks). His one condition: the proof's tags are distinct from the attempt's, and the receipt is marked **CONTROL**, so it can never be read as the sealed attempt. PM's KD-256 amendment item 4 (1585095054337253427) said to ask PM for a time after the release. INFRA will ask PM for a time anyway, so the stricter reading governs.

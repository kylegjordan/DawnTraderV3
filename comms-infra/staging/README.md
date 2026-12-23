# comms-infra/staging — the crew login (B-CREDENTIALS-PRIVATE-REPO OBJ-1, #1023)

**What it is:** one authenticated staging API call for every session and Langston, and a signed-in
browser for both agents, **with no password held by any of them.** The password lives in one file
readable only by the `dtapi` account; `dt-api` makes the call; `dt-api mint` hands the agents'
browsers a 7-day token through a forced-command key. Design: scope §2.1, pre-audit §2.2 (r4) and
Langston's Step-2 conditions C1–C11 (pre-audit §6). This file, and each script's own header, are
the operating record; nothing here depends on a review document.

⚠️ **An accident guard, not a boundary.** The CC sessions reach staging as root, both agents hold the
minted token, and `deploy` has `NOPASSWD: ALL` until `#1102` (`B-SEC-HARDEN`). Writes are
default-deny (an EMPTY allowlist); reads are default-allow against a denylist built from a census
that followed each handler one level deep (C11).

## How to call it
```
sudo -u dtapi /usr/local/bin/dt-api GET /api/settings                 # as root (a CC session)
sudo -n -u dtapi /usr/local/bin/dt-api GET /api/settings              # as deploy (Langston's `ssh staging`)
sudo -u dtapi /usr/local/bin/dt-api GET --mode live /api/guardrails-v2?mode=live
```
Exit 0 = the app answered 2xx (body on stdout) · 1 = it answered otherwise · 2 = dt-api refused
(nothing sent) · 3 = no working login (nothing sent), or no answer · 5 = PAGE for Infra Claude.
**No write is reachable** (decision 19): trip the kill switch from the website or a root shell.

## Install map
| repo | staging path | mode owner |
|---|---|---|
| `staging/dt-api` | `/usr/local/bin/dt-api` | 0755 root:root |
| `staging/dt-api-set-crew-password` | `/usr/local/sbin/dt-api-set-crew-password` | 0700 root:root |
| `staging/sudoers-dtapi` | `/etc/sudoers.d/dtapi` (**no dot in the name** — sudo skips it) | 0440 root:root |
| `staging/dtmint-authorized_keys` | `/home/dtmint/.ssh/authorized_keys` | 0640 root:dtmint |
| `staging/dt-install-drift` | `/usr/local/sbin/dt-install-drift` | 0700 root:root |
| `staging/dt-unit-failure-alert` | `/usr/local/bin/dt-unit-failure-alert` | 0755 root:root |
| `staging/dt-sql` (B-DB-READ-TOOL; the one hand-run database read) | `/usr/local/bin/dt-sql` | 0755 root:root |
| `staging/psql-wrapper` (**shadows** `/usr/bin/psql` in root's and deploy's PATH) | `/usr/local/bin/psql` | 0755 root:root |
| `staging/dt-sql-login` (B-DB-READONLY-ROLE; runs as `dtsql`, logs in as the read-only role) | `/usr/local/bin/dt-sql-login` | 0755 root:root |
| `staging/dt-sql-role-setup` (makes, re-keys or recovers the read-only role's password) | `/usr/local/sbin/dt-sql-role-setup` | 0700 root:root |
| `staging/supabase-ca.crt` (what `sslmode=verify-full` checks the server against) | `/etc/dt-sql/supabase-ca.crt` | 0644 root:root |
| `staging/sudoers-dtsql` | `/etc/sudoers.d/dtsql` (**no dot in the name**) | 0440 root:root |
| `staging/systemd/dt-install-drift.{service,timer}`, `dt-unit-failure@.service` | `/etc/systemd/system/` | 0644 |
| `staging/systemd/dt-install-drift.service.d/onfailure.conf` | `/etc/systemd/system/dt-install-drift.service.d/` | 0644 |
| `staging/logrotate-dawntrader-app.conf` (B-DISK-FILE-TIERING P9 — **not** in `/etc/logrotate.d/`, so the distribution's daily logrotate never runs it) | `/etc/dawntrader/logrotate-app.conf` | 0644 root:root |
| `staging/systemd/dawntrader-logrotate.{service,timer}` | `/etc/systemd/system/` | 0644 |
| `staging/systemd/dawntrader-logrotate.service.d/onfailure.conf` | `/etc/systemd/system/dawntrader-logrotate.service.d/` | 0644 |
| *(the install seeds it; logrotate keeps it)* | `/var/lib/logrotate/dawntrader-app.status` — the P9 rotation's own state file | 0644 root:root |
| *(no file)* | `/etc/dt-api/` 0750 root:dtapi · `/var/lib/dt-api/` 0700 dtapi:dtapi · `/home/dtmint/` **0750 root:dtmint** · `/home/dtmint/.ssh/` 0750 root:dtmint · `/etc/dt-sql/` 0750 root:dtsql · `/var/lib/dt-sql/` 0755 deploy:deploy | |
| *(the setter writes it)* | `/etc/dt-api/staging-api.env` | 0600 dtapi:dtapi |
| *(the role setup writes it)* | `/etc/dt-sql/reader.env` — the read-only role's login | 0600 dtsql:dtsql |
| *(the install writes it, both boxes)* | `/var/lib/dt-install-drift/installed.sha` — line 1 the reviewed sha installed from; then optionally `<sha> <repo path>` for a file another flow installed later (the last line for a path wins) | 0644 root, dir 0755 |

| repo | Helsinki path | mode owner |
|---|---|---|
| `agent-staging-session` | `/usr/local/bin/agent-staging-session` | 0750 root:root |
| `systemd/agent-staging-session.{service,timer}` | `/etc/systemd/system/` | 0644 |
| `systemd/onfailure.conf` (drop-in, twice) | `/etc/systemd/system/agent-staging-session.service.d/onfailure.conf` and `/etc/systemd/system/dt-install-drift.service.d/onfailure.conf` | 0644 |
| `staging/dt-install-drift` + `staging/systemd/dt-install-drift.{service,timer}` | as on staging | as on staging |
| `systemd/agent-unit-failure@.service`, `tools/agent-unit-failure-alert` (the paging chain, already installed) | `/etc/systemd/system/`, `/usr/local/bin/` | 0644, 0755 |

⚠️ **Two install flows own some of the Helsinki files** — this one and `comms-infra/systemd/README.md` (the paging chain, `onfailure.conf`, the agent-staging-session units). Whichever flow installs one of them appends `<sha> <repo path>` to `installed.sha`, so neither reads as the other's drift.
| *(no file)* | `/root/.ssh/dtmint_ed25519` (the mint key; its public half is `staging/dtmint-authorized_keys`) | 0600 root:root |
| *(no file)* | root's `known_hosts` must hold staging's host key (the mint uses `StrictHostKeyChecking=yes`) | |

`dt-install-drift` checks exactly these, **daily**, on each box, against their blobs **at the recorded
installed sha** (so a change in review is not drift): staging reads the governance checker's clone
(fetched every 30 min), Helsinki the backup mirror. It also checks the units are loaded, reloaded,
carry only the expected drop-ins and the timers are enabled and active, that no other sudoers file
names dtapi/dtmint/dtsql, that dtmint has no `authorized_keys2`, the three accounts' shells and password
fields, the mint key's pairing and root's known_hosts. A committed change not yet installed is
PENDING, and fails once it is over a week old. A source is fresh only if its stamp has CONTENT: a
failed `git fetch` empties `FETCH_HEAD` and still refreshes its time (measured, git 2.43).
**Order: install → `daemon-reload` → run the setter → write `installed.sha` (0644 root) → `systemctl enable --now` the timer → run `dt-install-drift`
by hand: its PASS is the install's verification** (before the setter the env file is MISSING).
⚠️ **Wait for the source to hold the installed sha before that hand run** — staging's checker clone fetches every 30 minutes and Helsinki's mirror every 15. Until then the run reports `SOURCE … not in the source yet` and compares nothing; that is the source catching up, not a failed install.

## Accounts
- `dtapi` — system account, shell `/usr/sbin/nologin` (sudo runs dt-api directly, never a shell).
- `dtsql` (B-DB-READONLY-ROLE) — system account, shell `/usr/sbin/nologin`, no usable password (`*` or locked `!`). Among
  non-root accounts it alone reads `/etc/dt-sql/reader.env`; `deploy` cannot, while root remains able. It is reached only through `sudoers-dtsql`'s four calls
  (`dt-sql-login` with no arguments, `--csv`, `--tagged`, or `--csv --tagged`; `--tagged` takes no value, the helper makes the
  `a5-` connection tag itself — B-EXIT-DECISION-RUNG-STAMP, KD-256); dt-sql makes that call. Recovery, re-keying and
  unlocking: `1-system-manual/DT_SQL_RUNBOOK.md`.
- `dtmint` — shell **`/bin/sh`** (a `nologin` shell would break the forced command), password
  field `*` (no password, not locked — so pubkey login is allowed). **What actually confines it is the
  forced command:** its one key carries `restrict,command=…,from=…`, so a dtmint login can run only
  `dt-api mint`. Its home and `.ssh` are both **root-owned**, so even a shell could not replace that
  command — with a dtmint-owned home it could rename `.ssh` away and bring its own (the README said
  "root-owned `.ssh`" alone was enough; it was not). Staging's sshd has no `AllowUsers`/`AllowGroups`/`Match`
  (`sshd -T -C user=dtmint,addr=204.168.141.77`, measured 2026-09-29). None of the three may belong to
  any supplementary group (a `%group` sudoers rule would reach it); the daily check says so if one does.

## Setting the password (the setter)
The operator — a root CC session — makes a **run-only** PGPASSFILE (root 0600, outside /home) from
the app's `DATABASE_URL` without printing it, then runs the setter, which reads it and REMOVES it:
```
PGPASSFILE=/root/dtapi-pgpass-<run> /usr/local/sbin/dt-api-set-crew-password
```
It refuses if the shared login ledger records any loopback login in the last 900 s (the limiter's
window is FIXED per key, 5 attempts), or if a psql from an earlier run is still connected. A killed
run leaves a marker; **re-running reconciles it** (no earlier than 900 s after the killed run's own
login). It ignores SIGHUP (a dropped ssh does not stop it); SIGTERM/SIGINT are acted on only at a
checkpoint before the commit point (it restores what it changed and exits 3) — after that point the
run finishes. It logs every step to `/var/lib/dt-api-setter/run.log`. Worst case it runs ~20 minutes
(a wait of up to 900 s for the login bucket before step (6)). **It removes only a PGPASSFILE it
accepted:** a second run refused because the first holds the lock, or a file it refused (wrong mode,
wrong content), is left in place — remove your own copy. If an interrupted run finds the crew row
changed by someone else, it touches nothing, raises a page and exits 4. Steps and failure rules: its header.

## Pages
- `dt-api` exit 5 writes `/var/lib/dt-api/page.json`. **While it exists dt-api makes NO login** (calls
  on a still-good cached token continue). The daily `dt-install-drift` FAILS while it exists →
  `dt-unit-failure@` → a system alert naming Infra Claude, one per failure — deduped per class AND
  subject, so a new failure on another file or a new page kind is always a new alert. If raising the
  alert itself fails, the unit retries every 10 minutes (the journal records each try). A page's
  KIND is its worst cause: a sticky cause (a wrong password, a missing row) replaces a standing
  non-sticky one, and later causes are listed under it. **Fix the cause, then remove page.json; the
  setter removes it when it succeeds.**
- The agents' mint pages through Helsinki's `agent-unit-failure@` (crew channel) when it fails.

## Tests (run on Helsinki as root)
`tests/dt_api_tests.py` · `tests/dt_api_mutations.py` · `tests/setter_tests.py` ·
`tests/setter_mutations.py` · `tests/drift_tests.py` · `tests/alert_tests.py` · `tests/staging_session_tests.py` · `tests/drift_mutations.py` · `tests/dt_sql_tests.py` · `tests/dt_sql_login_tests.py` · `tests/dt_sql_role_setup_tests.py` · `tests/dt_sql_mutations.py` (B-DB-READ-TOOL, B-DB-READONLY-ROLE; these four also run in CI, the mutation runner runs ALL THREE dt-sql suites against every mutant, and the one-attempt check against `tests/fakepg_server.py` runs wherever `psql` and `openssl` exist). Each runs a copy of the committed file that
differs ONLY in its CONSTANTS block (asserted). The mutation runners refuse to report unless the
unmutated suite passes, and count a crash as a problem, never as a kill. `dt_sql_mutations.py` and
the repo-root `token-watch/tests/mutate_birthcap.py` run their mutants CONCURRENTLY, each in its own scratch copy
(`MUTANT_WORKERS` sets the pool, default the CPU count; `1` = serial). The one resource the copies
share is `dt_sql_tests.py` section 9's TCP port (picked free, then bound a process later) — see the
comment in `dt_sql_mutations.py`.
`tests/c10_express_variants.js` runs on staging (as deploy) against the installed Express.

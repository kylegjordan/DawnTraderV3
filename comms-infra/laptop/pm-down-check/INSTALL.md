# PM down check (T18): install and removal

Design: `1-system-manual/pm/reviews/2026-12-11_T18_PM_DOWN_FALLBACK_r2.md`. Run plan: `2026-12-11_T18_REPORT_ONLY_PREREGISTRATION.md`. Both legs stay report-only (send nothing) until Langston rules on the count.

## Before installing
`bash self-test.sh` must end `SELF-TEST PASS: baseline green, every mutation caught`.

## Laptop leg (Kyle's user, no elevation)
- Install, report-only: `powershell -NoProfile -File register-task.ps1`. It copies `pm-down-check.py` to `~/.claude/pm-down-check/`, refuses if the copy's sha256 differs from the repo copy, registers the one task "DawnTrader PM down check" (every 30 min, only while Kyle is logged on), and appends the hash to `install-record.txt`.
- Sending version (only after Langston's ruling): `register-task.ps1 -Send`.
- Remove: `powershell -NoProfile -File unregister-task.ps1`. Removes that one task and prints `REMOVED`; the installed script and logs stay for the record.

## Helsinki leg (root)
```
install -m 755 comms-infra/helsinki/pm-down-check-age /usr/local/bin/pm-down-check-age
sha256sum /usr/local/bin/pm-down-check-age      # must equal the committed blob's
install -m 644 comms-infra/helsinki/pm-down-check-age.cron /etc/cron.d/pm-down-check-age
mkdir -p /var/lib/pm-down-check
```
`/var/log/pm-down-check.log` is in no logrotate rule; keep it that way (the age watch reads its last stamped line).
Remove: `rm /etc/cron.d/pm-down-check-age` (the script and state may stay).

## Hand-installed (`#1004` class)
Nothing redeploys these. After any change to the committed copies, reinstall and re-check the hashes. Recorded in the System Impact Map, wake-watcher section.

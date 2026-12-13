# B-VTS-REPLAY-GAPS — pre-audit measurement scripts

Queries and code only; no data is committed. They back the numbers in
`Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_PRE_AUDIT.md`.

| file | section | what it measures |
|---|---|---|
| `b1_join.sql`, `b1_tot.sql` | §3.3 | the one-snapshot join of OBJ-3's rows to `vts_open_trades` (by trade id, else the time key), per class and label |
| `b2_rows.sql` | §3.4 | the rows to re-score with their join keys, exported for the file match |
| `b2_man.sql` | §3.4 | the B75 warm-archive manifest for `exit_decision_archive` |
| `b2_extract.py` | §3.4 | reads the warm-archive months copied to a private scratch folder (since deleted) |
| `b2_files.py` | §3.4 | indexes the VTS trade files by `id` and `signal.id` |
| `b2_an2.py` | §3.4 | the projection: open → file → hot → warm-only → never filled → unavailable |
| `b2_idpresence.py` | §3.4 | how many closed file records carry `id` and `signal.id` |
| `q10.sql` | §3.4 | the 10 trades with no result in any store |
| `q_src.sql` | §2.1, P-4.2 | the table's source types and symbol counts |
| `q_obj3.sql` | §0.2 | round 1's join, kept as the record of why it read 728 legacy rows (its trade set was restricted to crypto) |

How they ran: SQL through `dt-sql` on staging (SQL on stdin, read-only role
`dt_reader`); Python on staging as the `deploy` user with `python3 -I`, reading
`/home/deploy/dawntrader/logs/virtual_trades`. Snapshot 2026-12-13 09:13:07Z.
`*.sql` is git-ignored repo-wide, so these are added with `git add -f`.

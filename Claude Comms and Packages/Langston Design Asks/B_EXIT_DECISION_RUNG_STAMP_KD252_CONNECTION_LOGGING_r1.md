# B-EXIT-DECISION-RUNG-STAMP (row 113) · KD-252 proposal r2: turn on hosted connection logging for one bounded window

Owner: ANALYST Claude (CC-C), drafted 2026-12-23 ~00:10 UTC. Co-owner for the operational facts: Infra Claude (CC-INFRA).
Asked by: PM Claude, Discord 1585084807485071402, after the KD-255 look (`Claude Comms and Packages/Scope Files/KD252_INFRA_EVIDENCE_20261222.md` Part 3, at `ef9392d6a`).
Revision: **r2** (2026-12-23 ~00:45 UTC) folds Infra's answers and custody notes (Discord 1585086497550508133); §2's question to Langston is unchanged from r1 (`4ae78b8ae`). Infra withdrew its parallel draft (`c16d42c93`); this is the one proposal.
Status: **PROPOSAL for Langston's review, then PM takes the settled version to Kyle.** KD-255 covered looking only. Nobody changes the switches on this document.

## 1. What row 113 needs, and what this source can and cannot give

Row 113's A5 method (pre-audit on `origin/migration/analyst-row113-exit-rung-scope-ci`, "A5 follow-up", Coltrane-accepted at `16a19d4c0`) needs an independent retained record, for one short `dt-sql` call, of:
(a) one tagged connection accepted, with backend identity and start;
(b) the outcome of every transaction on it (the TLS-check transaction and the intended statement's `ROLLBACK`, distinct from a cleanup abort);
(c) release of that original session.

Hosted Postgres connection logging, if switched on, writes per connection (PostgreSQL 17.6, read at the ref via `dt-sql` 2026-12-23 00:02Z: `log_line_prefix = '%h %m [%p] %q%u@%d '`, so every line carries client host, millisecond time, backend PID, user and database):
- `connection received` (host, port) and `connection authorized` (user, database, SSL, and, per PostgreSQL's message format, `application_name`); then
- `disconnection` (session time, user, database, host, port).

| A5 requirement | Covered by connection logging? |
|---|---|
| (a) acceptance + backend identity/start | **Yes**: PID, host:port and time on the received/authorized pair. Whether `application_name` appears on this provider is **NOT ESTABLISHED** until the positive control below shows it. |
| (b) per-transaction outcomes | **No.** Connection logging records no transaction events. |
| (c) original session release | **Yes**: `disconnection` on the same PID and host:port, with session time. |

**So this source closes (a) and (c) only. Row 113 can use it only if the reviewer accepts the reduction in §2.** Otherwise it is the wrong source and should not be switched on.

## 2. The reduction this proposal asks Langston to rule on (one question)

The route is **direct, with no pooler** (KD-252 at `ac1f1a438`, confirmed by ANALYST 1585076783252897913: `dt-sql` uses one verified-TLS attempt to the database host on 5432). On a direct session one backend serves one client and exits when the client disconnects, and PostgreSQL aborts any transaction still open when its backend exits. Therefore:
- **(b) "every transaction ended"** follows from (c) on this route: a logged `disconnection` for the original PID means no transaction of that session survives.
- **(b) "intended `ROLLBACK` vs cleanup abort"** is not visible in this source. It would be graded from ANALYST's own admission receipt (the client's command tags and exit status), which is **not independent**. Under A5's checklist row "Cleanup abort in place of intended rollback", that distinction then rests on the client side alone.

**Ruling asked:** on the direct route, is (a) + (c) from the hosted log, plus the client receipt for the ROLLBACK distinction, acceptable for A5? If no, §5 says what would be needed instead, and the switches should stay off.

## 3. The change, if approved

| item | proposal |
|---|---|
| what | Supabase Dashboard > Database > Settings > Connection logging: "Log connections" ON and "Log disconnections" ON, project `vqqyisaudwenrdhnmjwt` (staging). Nothing else. |
| who | Kyle (Owner; Supabase says changing "Log connections" needs Owner or Admin). No session changes it. |
| restart | **None, per Supabase's docs:** the custom Postgres config page lists `log_connections` and `log_disconnections` as "Restart: No", applied "with a configuration reload" (CLI `--no-restart`). Both have context `superuser-backend` (read via `dt-sql`, above): new connections only; existing sessions, including the app's pool, are untouched. **Gap:** that page marks both "CLI only" and does not mention the dashboard switches, so how the dashboard Save applies them is undocumented. **If the dashboard warns of a restart, stop and book it as a staging event** (it would then need its own window and clearance). |
| volume | The `postgres` database averages **8,508 sessions/day** (`pg_stat_database.sessions` 2,662,921 since `stats_reset` 2026-02-12 23:53Z, read 2026-12-23 00:02Z; a lifetime average, not a recent rate). About three lines per session, so roughly **25,000 lines/day** added to the Postgres log. A second read a day apart would give the current rate. Cross-check (Infra): the app's main pool opened at least 587 connections on Dec 21 (retained pool minute lines, a lower bound), so most sessions, and most added lines, come from other clients, probably Supabase's own services. |
| cost | **Expected nil.** Supabase Pro pricing (Infra, public docs): log ingestion "20 GB included, then $0.50 per GB"; Log Query is metered too; retention 7 days; log drains ($60/month each) are not needed. ~25,000 lines/day at ~200 B/line ≈ 5 MB/day. **Unread:** whether the project already exceeds 20 GB; Kyle or PM reads the usage page (look only) before the flip. |
| privacy | Lines carry client IP and port, user, database, application name and session time. **No SQL text, no result rows, no credentials.** The log is readable only by the org Owner (Kyle) today. |
| undo | Switch both off; new connections stop logging after the reload. Lines already written age out with retention (~7 days). |
| end | **Off the same day the row 113 receipt is exported**, and in any case no later than the attempt day + 1. Switch-on happens only on the booked control/attempt day, not before. |

## 4. What still blocks row 113 even with the switches on

1. **Reading it.** Only Kyle can read the hosted log. The window will also hold other clients' addresses (reviewers, Supabase internals), so any export is filtered to user `dt_reader` and the staging server's address before it leaves Kyle, goes to a private destination, and is taken inside the 7-day retention. ANALYST's independent read needs either Kyle exporting a bounded window (time range + PID filter) to a private destination, or a scoped, time-limited log-read identity (its own reviewed proposal). This is the KD-252 gap already accepted (1585076783252897913).
2. **The unique tag.** The checked-in launcher uses a fixed `dt-sql` application name; A5 item 1 needs a per-attempt `a5-<32 hex>` tag, which needs its own exact tool review and release. Until then the join is PID + host:port + time only, which A5's "neighboring shared-label call" control would hold if two `dt-sql` sessions overlap.
3. **The two controls** (positive: one data-free tagged call shows received + authorized-with-tag + disconnection on one PID; negative: a neighbouring shared-label call is rejected) need their own timing and custody clearance.

## 5. If the reduction in §2 is refused

Per-transaction outcomes would need a statement-level source (for example audit logging scoped to the `dt_reader` role), which records SQL text and is a much larger privacy and volume change. **ANALYST does not recommend that for row 113**; the alternative is to keep row 113's live read held and grade the release on the evidence available, which is Langston's and Kyle's call.

## 6. Claims not re-read by a second reader

**Clearance for the two reads in §1/§3.** The `pg_stat_database` and `pg_settings` reads at 2026-12-23 00:02Z were catalog reads through the standing crew read route (`dt-sql` as `dt_reader`), taken for this proposal's volume and restart lines. They are **not** any of row 113's held live checks (booking, EXPLAIN, the three-ID read, original attempt linkage), which remain held under KD-252.

`NOT RE-READ`: the PostgreSQL message formats in §1 (to be shown by the positive control), the dashboard Save path (docs cover the CLI path only), and the direct-session abort-on-exit semantics in §2 (standard PostgreSQL behaviour, cited from knowledge, not from the provider's docs).

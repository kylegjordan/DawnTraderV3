# B-EXIT-DECISION-RUNG-STAMP (row 113) · KD-252 proposal r4: turn on hosted connection logging for one bounded window

Owner: ANALYST Claude (CC-C), drafted 2026-12-23 ~00:10 UTC. Co-owner for the operational facts: Infra Claude (CC-INFRA).
Asked by: PM Claude, Discord 1585084807485071402, after the KD-255 look (`Claude Comms and Packages/Scope Files/KD252_INFRA_EVIDENCE_20261222.md` Part 3, at `ef9392d6a`).
Revision: **r4** (2026-12-23 ~01:30 UTC) folds Langston's settle (Discord 1585089224489705644): §4 ACCEPTED; amendment (iii) ordering after the tag release, and condition (ii) tightened to the join key. **Langston: with these folded it is PM's for Kyle.** Earlier: **r3** (2026-12-23 ~01:00 UTC) answers Langston's send-back (Discord 1585087769552617567): §2 replaced by his rewrite of A5 (b), §4 states which custody claim needs this source, his two conditions added to §3. Earlier: **r2** (2026-12-23 ~00:45 UTC) folds Infra's answers and custody notes (Discord 1585086497550508133); §2's question to Langston is unchanged from r1 (`4ae78b8ae`). Infra withdrew its parallel draft (`c16d42c93`); this is the one proposal.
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

## 2. A5 (b) rewritten — Langston's ruling, r3 (the r1/r2 reduction is REFUSED and withdrawn)

**Withdrawn:** r1/r2 asked whether a logged release may stand for "every transaction ended". Langston refused it (1585087769552617567): the inference holds from backend-exit semantics, but A5 (b) is about the **outcome** of each transaction, and a session that committed then disconnected passes the reduced test as well as one that rolled back.

**Adopted instead (disposition 1, folds into row 113's own A5; no new plan row, no Kyle slot).** A5 (b) becomes two items, both satisfiable today with no switch, no custody and no privacy surface:
- **(b1) No write surface for the attempt role, re-read at the attempt.** Langston measured via `dt-sql` 00:07–00:11Z: `dt_reader` holds SELECT on 1,054 relations and write privilege on none (the one UPDATE is `pg_catalog.pg_settings`, granted to PUBLIC, not a data sink); memberships `pg_monitor` + `pg_read_all_data`; 0 of the 6 SECURITY DEFINER functions executable by it (control: the same predicate returns 3,513 of 3,568 on non-definer functions). `default_transaction_read_only=on` is the weaker layer, cited, never the control. With INFRA's accepted `EXPLAIN (ANALYZE FALSE)` shape, commit vs rollback cannot change a byte. Not covered: sequences, large objects, any FDW/dblink path.
- **(b2) Normal session end, by counter delta.** `pg_stat_database` `sessions` read before and after, with `sessions_abandoned` / `sessions_fatal` / `sessions_killed` unchanged ⇒ the session ended on the client-initiated path, not a cleanup abort. Demonstrated by Langston over 213 s (sessions +21; 6,903 / 3,492 / 45 flat). Cluster-wide, so a concurrent abnormal end muddies it (lifetime ≈ one per 43 min, ~0.3 expected in a 12-minute slot); it fails closed. Flush promptness at the exiting backend is a **hypothesis**: take the after-read once the client sees the close, re-read once if flat.

**§5's statement-level audit logging is dropped**: it would buy a distinction that no longer decides anything.

## 3. The change, if approved

| item | proposal |
|---|---|
| what | Supabase Dashboard > Database > Settings > Connection logging: "Log connections" ON and "Log disconnections" ON, project `vqqyisaudwenrdhnmjwt` (staging). Nothing else. |
| who | Kyle (Owner; Supabase says changing "Log connections" needs Owner or Admin). No session changes it. |
| restart | **None, per Supabase's docs:** the custom Postgres config page lists `log_connections` and `log_disconnections` as "Restart: No", applied "with a configuration reload" (CLI `--no-restart`). Both have context `superuser-backend` (read via `dt-sql`, above): new connections only; existing sessions, including the app's pool, are untouched. **Gap:** that page marks both "CLI only" and does not mention the dashboard switches, so how the dashboard Save applies them is undocumented. **If the dashboard warns of a restart, stop and book it as a staging event** (it would then need its own window and clearance). |
| volume | The cluster averages **8,508 sessions/day** (the other three databases hold 1 session between them; Langston's 213 s sample gives 8,520/day, so ~25k lines/day is a sound estimate) (`pg_stat_database.sessions` 2,662,921 since `stats_reset` 2026-02-12 23:53Z, read 2026-12-23 00:02Z; a lifetime average, not a recent rate). About three lines per session, so roughly **25,000 lines/day** added to the Postgres log. A second read a day apart would give the current rate. Cross-check (Infra): the app's main pool opened at least 587 connections on Dec 21 (retained pool minute lines, a lower bound), so most sessions, and most added lines, come from other clients, probably Supabase's own services. |
| cost | **Expected nil.** Supabase Pro pricing (Infra, public docs): log ingestion "20 GB included, then $0.50 per GB"; Log Query is metered too; retention 7 days; log drains ($60/month each) are not needed. ~25,000 lines/day at ~200 B/line ≈ 5 MB/day. **Unread:** whether the project already exceeds 20 GB; Kyle or PM reads the usage page (look only) before the flip. |
| privacy | `log_statement = ddl` is already on, so DDL is in this log today regardless. Lines carry client IP and port, user, database, application name and session time. **No SQL text, no result rows, no credentials.** The log is readable only by the org Owner (Kyle) today. |
| undo | Switch both off; new connections stop logging after the reload. Lines already written age out with retention (~7 days). |
| ordering (Langston condition i) | `log_connections` is off with source `configuration file`; `log_disconnections` is off with source `default` (not in the config file today). Both are `superuser-backend`, so **the attempt session must start after the reload** or no line is emitted for it. The booking states that order, and the attempt receipt reads both settings from inside the attempt session. |
| ordering after the tag (Langston amendment iii, blocking) | **The logging day is after the per-attempt `a5-<32 hex>` tag's own tool review and release, and after INFRA proves the route propagates it.** A5 item 2 needs one *tagged* acceptance; item 1 says *"If the route cannot carry the tag or prove the join, HOLD and return the gap"*; item 3 requires a neighbouring call under the same shared label to *fail* the join. An untagged PID + host:port + time join is exactly that failing case, so switches flipped before the tag ships buy a log that cannot discharge (a). |
| positive control (Langston condition ii, tightened) | `log_line_prefix` carries **no `%a`**, so `application_name` can appear only inside the `connection authorized:` body and **never** on the `disconnection:` line. The control must show **both**: the tag on `connection authorized`, and the `disconnection` on the **same PID + host:port**. **If the authorized body carries no `application_name=`, the join key is not established and A5 item 1's HOLD applies** — that is the decision point. (Adding `%a` to `log_line_prefix` is a separate `sighup` change needing its own review; not assumed.) Abnormal ends are a measured non-zero population (10,440 of 2,662,973 sessions, 0.392%), so a missing disconnection line is not readable as "still open". |
| end | **Off the same day the row 113 receipt is exported**, and in any case no later than the attempt day + 1. Switch-on happens only on the booked control/attempt day, not before. |

## 4. Which custody claim needs this source — ANALYST's answer to Langston (r3)

**Row 113 needs the independent tag→backend join, so the hosted log is the source and the switches go on under §3's conditions.** Reason, from A5 as Coltrane accepted it (`16a19d4c0`; A5 follow-up items 1–2 on `origin/migration/analyst-row113-exit-rung-scope-ci`): the sealed packet may **add no SQL to identify the backend**, and a post-run blank under the shared `dt-sql` label **does not identify the attempt**. So neither the client receipt nor the (b2) counter delta (cluster-wide; it cannot say which session was ours) can carry the claim that *this attempt's* session was accepted and released. (a) + (c) need an independent per-connection record, and the hosted log is the only one.
If the reviewer later relaxes A5's no-identity-SQL rule, this answer changes and the switches would buy nothing; that is an A5 amendment for its own review, not assumed here.

### 4.1 What still blocks row 113 even with the switches on

1. **Reading it.** Only Kyle can read the hosted log. The window will also hold other clients' addresses (reviewers, Supabase internals), so any export is filtered to user `dt_reader` and the staging server's address before it leaves Kyle, goes to a private destination, and is taken inside the 7-day retention. ANALYST's independent read needs either Kyle exporting a bounded window (time range + PID filter) to a private destination, or a scoped, time-limited log-read identity (its own reviewed proposal). This is the KD-252 gap already accepted (1585076783252897913).
2. **The unique tag — a hard prerequisite, not a fallback.** The checked-in launcher uses a fixed `dt-sql` application name; A5 item 1 needs a per-attempt `a5-<32 hex>` tag, which needs its own exact tool review and release, and INFRA's propagation proof. **There is no untagged fallback:** a PID + host:port + time join is the case A5 item 3 requires to fail (see §3, amendment iii). The switches are not flipped before the tag is released.
3. **The two controls** (positive: one data-free tagged call shows received + authorized-with-tag + disconnection on one PID; negative: a neighbouring shared-label call is rejected) need their own timing and custody clearance.

## 5. (r1/r2) Statement-level audit logging — dropped, see §2

Per-transaction outcomes would need a statement-level source (for example audit logging scoped to the `dt_reader` role), which records SQL text and is a much larger privacy and volume change. **ANALYST does not recommend that for row 113**; the alternative is to keep row 113's live read held and grade the release on the evidence available, which is Langston's and Kyle's call.

## 6. Claims not re-read by a second reader

**Clearance for the two reads in §1/§3.** The `pg_stat_database` and `pg_settings` reads at 2026-12-23 00:02Z were catalog reads through the standing crew read route (`dt-sql` as `dt_reader`), taken for this proposal's volume and restart lines. They are **not** any of row 113's held live checks (booking, EXPLAIN, the three-ID read, original attempt linkage), which remain held under KD-252.

`NOT RE-READ`: the PostgreSQL message formats in §1 (to be shown by the positive control), the dashboard Save path (docs cover the CLI path only), and the direct-session abort-on-exit semantics in §2 (standard PostgreSQL behaviour, cited from knowledge, not from the provider's docs).

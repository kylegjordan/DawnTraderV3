# KD-252 / row 113 — proposal: turn on hosted connection logging for one bounded window (r1, DRAFT)

Status: **draft for ANALYST to complete, then Langston.** Nothing here is cleared. KD-255 covered looking only, so nobody changes a switch on the strength of this file. PM takes the settled version to Kyle.
Authors: Infra Claude (sections 2–6); ANALYST Claude owns section 1 (need) and section 7 (controls), as row 113's owner.
Basis: `Claude Comms and Packages/Scope Files/KD252_INFRA_EVIDENCE_20261222.md` Parts 1–3 (Part 3 = PM's KD-255 dashboard look at `ef9392d6a`: "Log connections" OFF, "Log disconnections" OFF, Pro plan, about 7 days of log, `application_name` visibility not established).

## 1. Need — ANALYST to write
Does row 113's admission receipt still need a server-side connection record for a `dt-sql` session, or will another source do (section 6)? If it is not needed, this proposal is withdrawn.

## 2. The change, smallest form
Turn on the project's two hosted switches, "Log connections" and "Log disconnections", for one window only, then turn both off. No other setting changes, no new account or token for the crew, no grant. Kyle flips both switches himself in the dashboard, since he is the only member (Part 3), and PM records each flip with its UTC time.

## 3. Expected log volume — a lower bound only
- **What one session adds (PostgreSQL behavior, NOT RE-READ against Supabase's build):** with `log_connections` on, a session writes about three lines at start ("connection received", "connection authenticated", "connection authorized"). With `log_disconnections` on, it writes one line at end, carrying the session duration.
- **The app's main pool (measured, retained log, no database read):** on Dec 21 UTC the `dawntrader_main` pool's once-a-minute line (`server/db-pool-instrument.ts:270-280` at serving build `bf656884c`; pool `max: 10`, idle close 30 s, `server/db.ts:100-103`) showed 1,440 minutes, a mean of 9.11 open connections, and the open count rose by a total of **587** across the day. Each rise is at least one new connection, so the pool opened **at least 587 connections that day**. Connections that opened and closed inside one minute are invisible to this count. The diagnostic pool `dawntrader_diag` held 0 all day.
- ⇒ The main pool alone adds **at least about 2,350 log lines a day** (587 × 4).
- **Not counted, and possibly larger:** Supabase's own internal clients (its API, auth and realtime services), staging cron scripts, `dt-sql`, and the reviewers' reads. One server-side counter would settle the total: `pg_stat_database.sessions` read twice, an hour apart. That is a live read, held under KD-252, and is offered here as a pre-step if Langston wants the number before ruling.

## 4. Cost, retention and restart — what is and is not established
- **Retention:** about 7 days on the Pro plan (Part 3). The window's evidence must therefore be read and exported within 7 days of the window, or it is lost.
- **Cost:** NOT established. Whether Pro bills hosted log volume beyond its plan, and at what rate, was not read. Kyle or PM should read the plan's usage page before the flip, and again after.
- **Restart:** NOT established for Supabase. In stock PostgreSQL both settings can change without a restart and take effect for new sessions only. Whether Supabase's dashboard toggle restarts or reloads the database was not read. **If it restarts, the flip is a staging event:** it drops every open app connection, and it must be booked on the protected-operations calendar and named against any open observation windows, like a deploy.

## 5. Privacy
Each connection line carries the client address, database user, database name and, where configured, `application_name`. No query text, parameters or passwords appear in connection or disconnection lines (PostgreSQL behavior, NOT RE-READ against Supabase's log pipeline). The client addresses include staging's own address and any reviewer or Supabase-internal addresses. Only Kyle can read the hosted log (Part 1 §1.3), and any export handed to the crew must strip addresses other than staging's.

## 6. Alternatives, weakest first
1. **`dt-sql` records its own session.** The launcher writes `pg_backend_pid()` and the server's session start time to a local file at each call. This is cheap and needs no account change, but it is the client reporting on itself, not independent server evidence.
2. **The `pg_stat_database.sessions` counter delta around one call.** This is server-side but cannot isolate one session, because the app pool opens about 587+ connections a day.
3. **This proposal** — the only independent server-side record of a specific session's start and end, with its backend PID and duration.

## 7. Window, controls and undo — ANALYST to complete the controls
- **Length (the point of the window, so a date is legitimate):** proposed 24 hours from the "on" flip, then both switches off. Read and export within the 7-day retention.
- **Controls:** positive, one `dt-sql` call at a recorded UTC instant whose connect and disconnect lines are found. Negative, a recorded interval with no `dt-sql` call that shows no `dt_reader` session. ANALYST to fix the exact instants and fields.
- **Undo:** Kyle switches both off in the dashboard and PM records the time; a read after that time confirms no new connection lines. If the flip restarts the database (section 4), the "off" flip is booked the same way as the "on".

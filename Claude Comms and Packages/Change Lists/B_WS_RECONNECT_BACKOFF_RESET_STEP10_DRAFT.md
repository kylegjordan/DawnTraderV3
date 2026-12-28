# B-WS-RECONNECT-BACKOFF-RESET (row 3a2, #1209) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after 3a2 is live (parked behind the first staging release) and its Step 7 read is done.** Written offline 2026-12-24 at PM's request. Code cited per the Step 4 change list; **re-read line numbers at the deploy ref.** Change-class: **architecture** (System Manual and System Impact Map REQUIRED). The completion report's doc-set row (ii) names the shared ref `5b9e0afe4`, where the scope and pre-audit (with its Step 3 record) live; they are not in the graded topic tree.

## 1. System Manual — SPLIT AUTHORITY stated in both places that now say "env-configurable"

**(a) The feed-health status lines (currently `:8060`), last sentence replaced:**
"The reconnect status thresholds are DB-governed since B-WS-RECONNECT-BACKOFF-RESET (row 3a2, live <DEPLOY SHA, DATE>): `feed_health` `warning_reconnects` (3) and `critical_reconnects` (5) for `crypto_spot` at the exact key (exchange, strategy and regime `*`). The A–D letter rungs and the alert cooldown remain env-configurable (`FEED_*`) — **split authority: the cutoffs are governed, the rungs and cooldown are not** — see the grading table below."

**(b) §16 "Configuration" (currently `:8124`), the reconnect sentence replaced:**
"The reconnect status thresholds are read every report from one `feed_health` class snapshot for `crypto_spot`, **exact key only** — a wildcard-class or exchange- or strategy-specific row is not used, since a 3/5 result alone could not tell an exact seed from fallback rows. Absent, non-integer, unsafe or not `1 ≤ warning < critical` ⇒ the reconnect term is **NOT GRADED** with its reason (`config_cold`, `config_missing`, `config_invalid`), never healthy, and the report says so in its issue lines and summary. A ring with no measured interval yet is `baseline_only` (information, not a fault). The seed moved the authority, not the numbers: 3/5 were the values serving (env overrides absent). The A–D rungs and the cooldown stay env (`FEED_*`)."

**(c) Add after (b) — the alert clear is now conditional:** "The healthy-cycle clear of `feed_health` episodes runs only when the reconnect term was GRADED and the aggregate is healthy. An ungradable pair **holds** existing episodes (they are not cleared) while independent liveness warnings can still fire, and a settings problem raises one crew alert per episode, `feed-health-reconnect-config-unusable` (warning, breakage), which has no in-app clear and is resolved by hand after the rows are fixed. **Known consequence:** while a settings problem persists, a dismissed held episode stays silent on an identical recurrence, because a held episode is never closed."

**(d) Heartbeat backoff:** the accepted-open handler resets both backoff counters, so a later heartbeat-timeout episode starts again from the first delay rather than the 60 s cap. ⚠️ **State as tested only by counter values;** the exact first delay of a later episode has no timing assertion (pre-audit PREVIOUSLY/NOW row 1). Re-check at Step 7 before writing "verified".

## 2. System Impact Map — S21 and the feed-integrity entry (currently `:377`)
- **S21:** add the two `feed_health` rows (`warning_reconnects`, `critical_reconnects`, `crypto_spot`, exact key, seeded by `2026-12-23-b-ws-reconnect-thresholds.sql`, rollback deletes only its own unchanged rows); the snapshot's `measured` and `reconnectGraded` fields; the in-process page latch.
- **Downstream:** add the crew alert `feed-health-reconnect-config-unusable` (via `addAlert`, one per episode, hand-resolved) and the **held clear** (`acknowledgeFeedHealthAlerts` gated on a graded reconnect term).
- **Upstream:** the module-constants cache (`getCachedModuleRowsForAssetClass('feed_health','crypto_spot')`).

## 3. Other rows
- Drop: the Feed Health card edits were narrowed out (the card is on the AI Transparency page, off-limits under Kyle's 2026-10-19 rule); say so in the completion report, not as a gap.
- `PHASE_19_PLAN` and `SPRINT_TO_LIVE_PLAN` row 3a2: live state. `RUNNING_ISSUES` `#1209`: close at Step 11.
- `DEPLOY_WINDOWS` row for 3a2 (filed at Step 2): amend `until_event` and dates at the deploy turn.
